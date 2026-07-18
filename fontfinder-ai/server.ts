import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up JSON parsing with size limit for base64 images
app.use(express.json({ limit: "20mb" }));

// Initialize Gemini SDK with User-Agent headers
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  } else {
    console.warn("⚠️ GEMINI_API_KEY is not defined in the environment variables!");
  }
} catch (err) {
  console.error("Failed to initialize Gemini AI client:", err);
}

// ---------------------- API ENDPOINTS ----------------------

// 1. App Health check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", apiInitialized: !!ai });
});

// 2. Main Font Detection Route using Gemini
app.post("/api/detect-font", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image content provided." });
    }

    if (!ai) {
      return res.status(503).json({
        error: "FontFinder AI is currently offline. Please configure your GEMINI_API_KEY inside the Secrets panel.",
      });
    }

    // Process base64 image
    let mimeType = "image/png";
    let base64Data = image;

    if (image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        base64Data = match[2];
      }
    }

    const promptText = `
You are an expert graphic designer and professional typographer specializing in Font shape recognition (optical character recognition paired with style matching).
Analyze the attached image and identify the font or multiple distinct fonts used.

For each distinct typography/text element you find:
1. Estimate its bounding box coordinates in the image as percentages: [ymin, xmin, ymax, xmax] relative to the image canvas, where:
   - each value is an integer from 0 to 100.
   - ymin represents the top edge, xmin the left edge, ymax the bottom edge, and xmax the right edge.
2. Transcribe the spelling text accurately.
3. Determine the closest commercial or popular free font family name (e.g., "Helvetica Neue", "Garamond", "Futura", "Playfair Display", "Times New Roman").
4. Compute your confidence (a decimal between 0.1 and 1.0) of this font match.
5. Identify the Font Category (Must be one of: Serif, Sans-Serif, Script, Display, Handwritten, Monospace, Decorative).
6. Detail features: stroke width (Thin, Light, Regular, Medium, Bold, Black), serif type (None, Adnate, Abrupt, Slab, Glyphic, Hairline), x-height (Low, Medium, High), spacing (Tight, Normal, Wide), and kerning.
7. Provide an informative, historical typographic summary description of this font.
8. Suggest similar fonts and free Google Fonts alternatives, along with a Google Font directory URL if an alternative exists (e.g. "https://fonts.google.com/specimen/Montserrat").

Ensure you return a single high-quality structured JSON matching the requested response schema coordinates.
Do not hallucinate coordinates; make sure the boxes tightly wrap the identified word or text region.
If multiple fonts are detected, include a separate region for each distinct font typeface you find. If the image is low-resolution, do your best based on stroke structures and serifs.
`;

    // Make Gemini generate content with structured output
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        { text: promptText },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["regions", "summary", "qualityScore", "overallCategory"],
          properties: {
            regions: {
              type: Type.ARRAY,
              description: "List of identified text regions with distinct typography",
              items: {
                type: Type.OBJECT,
                required: ["text", "boundingBox", "fontMatch"],
                properties: {
                  text: { type: Type.STRING, description: "The transcribed letters from this region" },
                  boundingBox: {
                    type: Type.ARRAY,
                    description: "Percentage coordinates: [ymin, xmin, ymax, xmax] from 0 to 100",
                    items: { type: Type.INTEGER },
                  },
                  fontMatch: {
                    type: Type.OBJECT,
                    required: [
                      "name",
                      "confidence",
                      "category",
                      "weight",
                      "style",
                      "features",
                      "license",
                      "description",
                      "similarFonts",
                      "googleAlternatives",
                    ],
                    properties: {
                      name: { type: Type.STRING, description: "Name of matching font family" },
                      confidence: { type: Type.NUMBER, description: "Confidence decimal from 0 to 1.0" },
                      category: {
                        type: Type.STRING,
                        description: "Must be Serif, Sans-Serif, Script, Display, Handwritten, Monospace, or Decorative",
                      },
                      weight: { type: Type.STRING, description: "Style weight, e.g., Regular, Semi-Bold, Bold" },
                      style: { type: Type.STRING, description: "Style slant, e.g., Normal, Italic" },
                      features: {
                        type: Type.OBJECT,
                        required: ["strokeWidth", "serifType", "xHeight", "spacing", "kerning"],
                        properties: {
                          strokeWidth: { type: Type.STRING },
                          serifType: { type: Type.STRING },
                          xHeight: { type: Type.STRING },
                          spacing: { type: Type.STRING },
                          kerning: { type: Type.STRING },
                        },
                      },
                      designer: { type: Type.STRING },
                      foundry: { type: Type.STRING },
                      license: { type: Type.STRING, description: "License type, e.g., SIL Open Font License, Commercial" },
                      downloadUrl: { type: Type.STRING },
                      description: { type: Type.STRING, description: "Quick facts and descriptions about this typeface" },
                      googleFontUrl: { type: Type.STRING, description: "Direct link to Google Fonts or similar free foundry" },
                      similarFonts: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "Recommended close match typefaces",
                      },
                      googleAlternatives: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "Alternative free Google Fonts options",
                      },
                    },
                  },
                },
              },
            },
            summary: { type: Type.STRING, description: "Overall layout and typographic balance recap" },
            qualityScore: { type: Type.INTEGER, description: "Score out of 100 for font matches and composition" },
            overallCategory: { type: Type.STRING, description: "Primary visual alignment, e.g., Modernist, Classicist" },
          },
        },
      },
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error("Empty response received from typography model.");
    }

    // Return the parsed JSON directly
    const data = JSON.parse(textResult);
    res.json(data);
  } catch (error: any) {
    console.error("Font detection error:", error);
    res.status(500).json({
      error: error.message || "An unexpected error occurred during image typography analysis.",
    });
  }
});

// 3. Simulated Dev API endpoint
app.post("/api/v1/detect", (req, res) => {
  // Mock API Key checker
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing Bearer Token" });
  }

  // Just return a wonderful static responsive JSON for test webhooks
  res.json({
    status: "success",
    timestamp: new Date().toISOString(),
    api_endpoint: "/api/v1/detect",
    mock_active: true,
    result: {
      regions: [
        {
          text: "FontFinder AI",
          boundingBox: [20, 15, 45, 85],
          fontMatch: {
            name: "Space Grotesk",
            confidence: 0.94,
            category: "Sans-Serif",
            weight: "Bold",
            style: "Normal",
            features: {
              strokeWidth: "Bold",
              serifType: "None",
              xHeight: "High",
              spacing: "Normal",
              kerning: "Metric",
            },
            designer: "Florian Karsten",
            license: "SIL Open Font License",
            description: "A highly-styled, tech-oriented grotesque typeface optimized for headings and digital interfaces.",
            googleFontUrl: "https://fonts.google.com/specimen/Space+Grotesk",
            similarFonts: ["Syne", "Outfit", "Grotesque"],
            googleAlternatives: ["Outfit", "Plus Jakarta Sans"],
          },
        },
      ],
      overallCategory: "Neo-Grotesque Tech",
      qualityScore: 92,
    },
  });
});

// 4. Mount Vite middleware for Static Asset resolution and SPA Routing fallback
async function setupViteServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🤖 FontFinder AI server running on http://localhost:${PORT}`);
  });
}

setupViteServer().catch((error) => {
  console.error("Vite setup failure:", error);
});
