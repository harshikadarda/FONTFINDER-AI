export interface FontMatch {
  name: string;
  confidence: number;
  category: "Serif" | "Sans-Serif" | "Script" | "Display" | "Handwritten" | "Monospace" | "Decorative";
  weight: string;
  style: string;
  features: {
    strokeWidth: "Thin" | "Light" | "Regular" | "Medium" | "Bold" | "Black";
    serifType: "None" | "Adnate" | "Abrupt" | "Slab" | "Glyphic" | "Hairline";
    xHeight: "Low" | "Medium" | "High";
    spacing: "Tight" | "Normal" | "Wide";
    kerning: string;
  };
  designer?: string;
  foundry?: string;
  license: string;
  downloadUrl?: string;
  description: string;
  googleFontUrl?: string;
  similarFonts: string[];
  googleAlternatives: string[];
}

export interface TextRegion {
  id: string;
  text: string;
  // Bounding box: ymin, xmin, ymax, xmax (0-100 percentage values)
  boundingBox: [number, number, number, number];
  fontMatch: FontMatch;
}

export interface DetectionResult {
  regions: TextRegion[];
  summary: string;
  qualityScore: number; // Typography quality score (1-100)
  overallCategory: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  timestamp: string;
  imageUrl: string;
  result: DetectionResult;
}

export interface SavedFont {
  id: string;
  name: string;
  category: string;
  weight: string;
  style: string;
  dateSaved: string;
  googleAlternatives: string[];
  notes?: string;
}

export interface ApiKey {
  key: string;
  name: string;
  createdAt: string;
  requests: number;
  limit: number;
  active: boolean;
}

export interface ApiLog {
  timestamp: string;
  endpoint: string;
  status: number;
  responseTime: number;
}
