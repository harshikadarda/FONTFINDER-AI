import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  Image as ImageIcon,
  Camera,
  Clipboard,
  Activity,
  Search,
  Code,
  History,
  Sparkles,
  Heart,
  Bookmark,
  FileDown,
  ExternalLink,
  Layers,
  Settings,
  ChevronRight,
  Terminal,
  Check,
  Copy,
  RotateCcw,
  Sliders,
  ZoomIn,
  Plus,
  Trash,
  AlertCircle,
  Eye,
  RefreshCw,
  Play,
  Key,
  Database,
  Users,
  LayoutGrid,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FontMatch, TextRegion, DetectionResult, HistoryItem, SavedFont, ApiKey, ApiLog } from "./types";
import { PRELOADED_FONTS, SAMPLE_IMAGES } from "./data/fonts";

// Helper to dynamically load font from Google Fonts CDN
const loadGoogleFont = (fontName: string) => {
  const formattedName = fontName.trim().replace(/ /g, "+");
  const id = `g-font-${formattedName.toLowerCase()}`;
  if (!document.getElementById(id)) {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${formattedName}:ital,wght@0,300;0,400;0,500;0,700;1,400&display=swap`;
    document.head.appendChild(link);
  }
};

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"detector" | "catalog" | "history">("detector");

  // Comparison Lab State
  const [compFontA, setCompFontA] = useState("Inter");
  const [compFontB, setCompFontB] = useState("Space Grotesk");
  const [compText, setCompText] = useState("The quick brown fox jumps over the lazy dog.");
  const [compFontSize, setCompFontSize] = useState(36);
  const [compSpacing, setCompSpacing] = useState(0);
  const [compLineHeight, setCompLineHeight] = useState(1.2);
  const [compFontWeight, setCompFontWeight] = useState("700");
  const [compItalic, setCompItalic] = useState(false);
  const [compUppercase, setCompUppercase] = useState(false);

  // Load comparison fonts on change
  useEffect(() => {
    if (compFontA) loadGoogleFont(compFontA);
  }, [compFontA]);

  useEffect(() => {
    if (compFontB) loadGoogleFont(compFontB);
  }, [compFontB]);

  // App Theme & General State
  const [apiKeyStatus, setApiKeyStatus] = useState<"connected" | "offline">("connected");
  const [isApiChecking, setIsApiChecking] = useState(false);

  // States for Font Detection Workspace
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string>("");
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Playground controller
  const [previewText, setPreviewText] = useState("The typography speaks volumes.");
  const [previewSize, setPreviewSize] = useState(48);
  const [previewSpacing, setPreviewSpacing] = useState(0);
  const [previewLineHeight, setPreviewLineHeight] = useState(1.2);
  const [previewWeight, setPreviewWeight] = useState("normal");
  const [testComparisonFont, setTestComparisonFont] = useState<string | null>(null);

  // Search Catalog State
  const [searchQuery, setSearchQuery] = useState("");
  const [catalogCategory, setCatalogCategory] = useState<string>("All");
  const [customCatalogText, setCustomCatalogText] = useState("Aesthetic proportions.");

  // History & Workspaces Local Storage Persistence State
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [savedFonts, setSavedFonts] = useState<SavedFont[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<string>("All Saved");
  const [workspaces, setWorkspaces] = useState<string[]>(["Brand Identity", "Web Project X", "App Layout", "Client Mockups"]);
  const [showNewWorkspaceModal, setShowNewWorkspaceModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [selectedSaveFontNote, setSelectedSaveFontNote] = useState<{ id: string; text: string } | null>(null);

  // Developer API State
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  const [newApiKeyLabel, setNewApiKeyLabel] = useState("");
  const [isSimulatingRequest, setIsSimulatingRequest] = useState(false);
  const [lastApiSimulationResponse, setLastApiSimulationResponse] = useState<string | null>(null);

  // Admin Panel State
  const [adminStats, setAdminStats] = useState({
    totalScans: 412,
    accuracyRating: 94.6,
    avgLatency: 720,
    apiRequestsCount: 1890,
    serverUptime: "99.98%",
  });
  const [adminUsers, setAdminUsers] = useState([
    { email: "harshikadarda@gmail.com", scans: 84, permission: "Admin", status: "Active" },
    { email: "design.lead@figma.com", scans: 142, permission: "Premium Team", status: "Active" },
    { email: "typography.craft@fontfoundry.org", scans: 201, permission: "Enterprise", status: "Active" },
    { email: "developer.seed@google.com", scans: 9, permission: "Standard Developer", status: "Active" },
  ]);

  // Video capture ref
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Dynamic notification
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Trigger toast notification
  const notifySuccess = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  // Check backend health on mount
  useEffect(() => {
    const checkHealth = async () => {
      setIsApiChecking(true);
      try {
        const res = await fetch("/api/health");
        if (res.ok) {
          const data = await res.json();
          setApiKeyStatus(data.apiInitialized ? "connected" : "offline");
        } else {
          setApiKeyStatus("offline");
        }
      } catch (err) {
        setApiKeyStatus("offline");
      } finally {
        setIsApiChecking(false);
      }
    };
    checkHealth();
  }, []);

  // Initialize data from LocalStorage
  useEffect(() => {
    // 1. History
    const localHistory = localStorage.getItem("fontfinder_history");
    if (localHistory) {
      setHistoryList(JSON.parse(localHistory));
    } else {
      // Ingest default historical mock records to feel content-rich
      const defaultHistory: HistoryItem[] = [
        {
          id: "hist_1",
          title: "Sleek Modernism Ad",
          timestamp: "2026-06-10 04:12",
          imageUrl: SAMPLE_IMAGES[0].image,
          result: SAMPLE_IMAGES[0].mockResult as any,
        },
        {
          id: "hist_2",
          title: "Classic Cover Typography",
          timestamp: "2026-06-09 18:30",
          imageUrl: SAMPLE_IMAGES[1].image,
          result: SAMPLE_IMAGES[1].mockResult as any,
        },
      ];
      setHistoryList(defaultHistory);
      localStorage.setItem("fontfinder_history", JSON.stringify(defaultHistory));
    }

    // 2. Favorites / Saved Fonts
    const localSaved = localStorage.getItem("fontfinder_saved_fonts");
    if (localSaved) {
      setSavedFonts(JSON.parse(localSaved));
    } else {
      const defaultSaved: SavedFont[] = [
        {
          id: "save_1",
          name: "Space Grotesk",
          category: "Sans-Serif",
          weight: "Bold",
          style: "Normal",
          dateSaved: "2026-06-10",
          googleAlternatives: ["Outfit", "Plus Jakarta Sans"],
          notes: "Excellent for headers of Web Project X project.",
        },
        {
          id: "save_2",
          name: "Playfair Display",
          category: "Serif",
          weight: "Bold",
          style: "Normal",
          dateSaved: "2026-06-08",
          googleAlternatives: ["Lora", "Prata"],
          notes: "Requested by Claus client for high luxury editorial project.",
        },
      ];
      setSavedFonts(defaultSaved);
      localStorage.setItem("fontfinder_saved_fonts", JSON.stringify(defaultSaved));
    }

    // 3. API Keys Config
    const localApiKeys = localStorage.getItem("fontfinder_api_keys");
    if (localApiKeys) {
      setApiKeys(JSON.parse(localApiKeys));
    } else {
      const defaultKeys: ApiKey[] = [
        {
          key: "ff_live_5a720dc00f2e0307bb213a0e",
          name: "Figma Typography Plugin Sync",
          createdAt: "2026-06-05",
          requests: 124,
          limit: 1000,
          active: true,
        },
        {
          key: "ff_live_21b18ccfcf1a770aefb490f2",
          name: "Client Web App Production Core",
          createdAt: "2026-06-09",
          requests: 1766,
          limit: 5000,
          active: true,
        },
      ];
      setApiKeys(defaultKeys);
      localStorage.setItem("fontfinder_api_keys", JSON.stringify(defaultKeys));
    }

    // 4. API Logs
    const localApiLogs = localStorage.getItem("fontfinder_api_logs");
    if (localApiLogs) {
      setApiLogs(JSON.parse(localApiLogs));
    } else {
      const defaultLogs: ApiLog[] = [
        { timestamp: "06:12:30", endpoint: "POST /api/v1/detect", status: 200, responseTime: 680 },
        { timestamp: "06:15:10", endpoint: "POST /api/v1/detect", status: 200, responseTime: 710 },
        { timestamp: "06:18:41", endpoint: "POST /api/v1/detect", status: 200, responseTime: 490 },
      ];
      setApiLogs(defaultLogs);
      localStorage.setItem("fontfinder_api_logs", JSON.stringify(defaultLogs));
    }
  }, []);

  // Sync state modifications to LocalStorage helper
  const syncHistoryToLocal = (updated: HistoryItem[]) => {
    setHistoryList(updated);
    localStorage.setItem("fontfinder_history", JSON.stringify(updated));
  };

  const syncSavedToLocal = (updated: SavedFont[]) => {
    setSavedFonts(updated);
    localStorage.setItem("fontfinder_saved_fonts", JSON.stringify(updated));
  };

  const syncApiKeysToLocal = (updated: ApiKey[]) => {
    setApiKeys(updated);
    localStorage.setItem("fontfinder_api_keys", JSON.stringify(updated));
  };

  // Handle Drag & Drop uploading
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processImageFile(file);
    }
  };

  // Convert and process image file to Base64 Url String
  const processImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Unsupported file format. Please upload JPG, PNG, WEBP or SVG images.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setSelectedImage(e.target.result as string);
        setDetectionResult(null);
        setSelectedRegionId(null);
        notifySuccess("Image imported. Ready to perform AI optical typography scan!");
      }
    };
    reader.readAsDataURL(file);
  };

  // File browser picker trigger
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  // Clipboard scan binding helper
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.files && e.clipboardData.files[0]) {
        processImageFile(e.clipboardData.files[0]);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  // Camera integration activation
  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Camera access failed", err);
      setCameraError("Camera access was blocked or is unavailable. Check system permissions.");
      setIsCameraActive(false);
    }
  };

  const captureCameraFrame = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");
        setSelectedImage(dataUrl);
        setDetectionResult(null);
        setSelectedRegionId(null);
        stopCamera();
        notifySuccess("Camera capture saved! Initiating scanner tools...");
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const src = videoRef.current.srcObject as MediaStream;
      src.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Initiate real backend Gemini AI Scan
  const handlePerformAIScan = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setAnalysisStep("Uploading image matrix grids...");
    setAnalysisProgress(15);

    try {
      // Step simulated updates
      setTimeout(() => {
        setAnalysisStep("Inspecting optical character glyph contours...");
        setAnalysisProgress(40);
      }, 700);

      setTimeout(() => {
        setAnalysisStep("Feeding glyph structure measurements to Gemini AI models...");
        setAnalysisProgress(70);
      }, 1500);

      // Perform Fetch to Express backend
      const response = await fetch("/api/detect-font", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: selectedImage }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Server model failure.");
      }

      const result: DetectionResult = await response.json();

      setAnalysisProgress(95);
      setAnalysisStep("Building interactive canvas boxes...");

      // Synthesize formatted results with random HTML element Ids for rendering
      const customizedRegions = result.regions.map((reg, idx) => {
        const regionId = `r_${idx}_${Date.now()}`;
        // Dynamically import matching font preloaded
        loadGoogleFont(reg.fontMatch.name);
        reg.fontMatch.googleAlternatives.forEach(alt => loadGoogleFont(alt));
        return {
          ...reg,
          id: regionId,
        };
      });

      const processedResult = {
        ...result,
        regions: customizedRegions,
      };

      setDetectionResult(processedResult);
      if (customizedRegions.length > 0) {
        setSelectedRegionId(customizedRegions[0].id);
        const name = customizedRegions[0].fontMatch.name;
        // set default text playground details
        setTestComparisonFont(customizedRegions[0].fontMatch.googleAlternatives[0] || null);
      }

      // Add to session history list
      const newHistoryItem: HistoryItem = {
        id: `h_${Date.now()}`,
        title: `Asset Scan (${processedResult.regions[0]?.fontMatch.name || "Custom Font"})`,
        timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
        imageUrl: selectedImage,
        result: processedResult,
      };
      const updatedHistory = [newHistoryItem, ...historyList];
      syncHistoryToLocal(updatedHistory);

      notifySuccess("Successfully identified typeface details using Gemini Flash analysis!");
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Typography analysis failed. Ensure API access key matches settings.");
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    }
  };

  // Execute Quick Test sample mock analysis instantly
  const handleQuickTest = (sampleId: string) => {
    const sample = SAMPLE_IMAGES.find((s) => s.id === sampleId);
    if (sample) {
      setSelectedImage(sample.image);
      setIsAnalyzing(true);
      setAnalysisStep("Extracting pre-loaded metadata textures...");
      setAnalysisProgress(50);

      setTimeout(() => {
        const res = sample.mockResult as any;
        // preload
        res.regions.forEach((r: any) => {
          loadGoogleFont(r.fontMatch.name);
          r.fontMatch.googleAlternatives.forEach((alt: string) => loadGoogleFont(alt));
        });

        setDetectionResult(res);
        if (res.regions.length > 0) {
          setSelectedRegionId(res.regions[0].id);
          setTestComparisonFont(res.regions[0].fontMatch.googleAlternatives[0] || null);
        }
        setIsAnalyzing(false);
        setAnalysisProgress(0);

        // Add to history
        const newHist: HistoryItem = {
          id: `h_p_${Date.now()}`,
          title: `Preset Sample: ${sample.title}`,
          timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
          imageUrl: sample.image,
          result: res,
        };
        syncHistoryToLocal([newHist, ...historyList]);

        notifySuccess(`Simulated matching results for preset '${sample.title}' successfully!`);
      }, 900);
    }
  };

  // Favorite / Save Font helper
  const handleSaveFont = (font: FontMatch) => {
    // Check if duplicate
    if (savedFonts.some((f) => f.name.toLowerCase() === font.name.toLowerCase())) {
      notifySuccess(`'${font.name}' is already bookmarked in your collection.`);
      return;
    }

    const newSave: SavedFont = {
      id: `saved_${Date.now()}`,
      name: font.name,
      category: font.category,
      weight: font.weight,
      style: font.style,
      dateSaved: new Date().toISOString().split("T")[0],
      googleAlternatives: font.googleAlternatives,
      notes: `Matched with confidence of ${Math.round(font.confidence * 100)}%.`,
    };

    const updated = [newSave, ...savedFonts];
    syncSavedToLocal(updated);
    notifySuccess(`Saved '${font.name}' to '${activeWorkspace}' typography catalog!`);
  };

  const handleRemoveSavedFont = (id: string) => {
    const updated = savedFonts.filter((f) => f.id !== id);
    syncSavedToLocal(updated);
    notifySuccess("Bookmark removed successfully.");
  };

  const handleUpdateNote = (id: string, text: string) => {
    const updated = savedFonts.map((f) => {
      if (f.id === id) {
        return { ...f, notes: text };
      }
      return f;
    });
    syncSavedToLocal(updated);
    setSelectedSaveFontNote(null);
    notifySuccess("Developer note saved.");
  };

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWorkspaceName.trim()) {
      if (workspaces.includes(newWorkspaceName.trim())) {
        alert("Board name already exists.");
        return;
      }
      setWorkspaces([...workspaces, newWorkspaceName.trim()]);
      setActiveWorkspace(newWorkspaceName.trim());
      setNewWorkspaceName("");
      setShowNewWorkspaceModal(false);
      notifySuccess(`New dynamic board '${newWorkspaceName}' created!`);
    }
  };

  // Developer API Simulated Endpoint triggers
  const handleRegenerateApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApiKeyLabel.trim()) return;

    const randomHex = Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");

    const newKey: ApiKey = {
      key: `ff_live_${randomHex}`,
      name: newApiKeyLabel.trim(),
      createdAt: new Date().toISOString().split("T")[0],
      requests: 0,
      limit: 2000,
      active: true,
    };

    const updated = [newKey, ...apiKeys];
    syncApiKeysToLocal(updated);
    setNewApiKeyLabel("");
    notifySuccess(`Provisioned secret Token '${newKey.name}'!`);
  };

  const handleSimulateApiCall = () => {
    setIsSimulatingRequest(true);
    setLastApiSimulationResponse(null);

    // Call simulated route
    setTimeout(async () => {
      try {
        const res = await fetch("/api/v1/detect", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKeys[0]?.key || "ff_live_static_fallback_test_token"}`,
          },
          body: JSON.stringify({
            image_stream: "base64_data_binary_stream_buffer",
            metadata_extraction: "layout_coordinates",
          }),
        });
        const data = await res.json();
        setLastApiSimulationResponse(JSON.stringify(data, null, 2));

        // Append to local audit logs
        const logTime = new Date().toTimeString().split(" ")[0];
        const newLog: ApiLog = {
          timestamp: logTime,
          endpoint: "POST /api/v1/detect",
          status: 200,
          responseTime: Math.floor(Math.random() * 200) + 400,
        };
        const updatedLogs = [newLog, ...apiLogs.slice(0, 5)];
        setApiLogs(updatedLogs);
        localStorage.setItem("fontfinder_api_logs", JSON.stringify(updatedLogs));

        setAdminStats((prev) => ({
          ...prev,
          apiRequestsCount: prev.apiRequestsCount + 1,
        }));

        notifySuccess("Simulated API Webhook successfully tested!");
      } catch (err) {
        setLastApiSimulationResponse(`{\n  "error": "Failed reaching remote service."\n}`);
      } finally {
        setIsSimulatingRequest(false);
      }
    }, 1200);
  };

  const handleExportCSV = () => {
    if (historyList.length === 0) {
      alert("No scans available in your history to export! Please perform a font detection scan first.");
      return;
    }

    const headers = [
      "Scan ID",
      "Scan Title",
      "Timestamp",
      "Overall Style Category",
      "Aesthetic Quality Score (%)",
      "Image URL",
      "Detected Text",
      "Font Family Block Name",
      "Match Confidence (%)",
      "Font Category Classification",
      "Stroke Weight",
      "Style Slant",
      "Stroke Width Feature",
      "Serif Type Feature",
      "X-Height Feature",
      "Letter Spacing Feature",
      "Kerning Type",
      "Designer",
      "License",
      "Google Fontspecimen Url",
      "Similar Alternatives",
      "Google Fonts Alternatives",
      "Bounding Box Coordinates [ymin, xmin, ymax, xmax]"
    ];

    const escapeCSV = (value: string | number | undefined | null) => {
      if (value === undefined || value === null) return '""';
      const str = String(value);
      // Escape double quotes by doubling them, wrap in double quotes
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows: string[][] = [];

    // Map each history item and inner region match
    historyList.forEach((item) => {
      const { id, title, timestamp, imageUrl, result } = item;
      const overallCategory = result?.overallCategory || "";
      const qualityScore = result?.qualityScore || 0;

      if (result && result.regions && result.regions.length > 0) {
        result.regions.forEach((reg) => {
          const boundingBoxStr = reg.boundingBox ? `[${reg.boundingBox.join(", ")}]` : "";
          const fm = reg.fontMatch;
          
          if (fm) {
            rows.push([
              id,
              title,
              timestamp,
              overallCategory,
              String(qualityScore),
              imageUrl,
              reg.text || "",
              fm.name || "",
              String(Math.round((fm.confidence || 0) * 100)),
              fm.category || "",
              fm.weight || "",
              fm.style || "",
              fm.features?.strokeWidth || "",
              fm.features?.serifType || "",
              fm.features?.xHeight || "",
              fm.features?.spacing || "",
              fm.features?.kerning || "",
              fm.designer || "",
              fm.license || "",
              fm.googleFontUrl || "",
              fm.similarFonts ? fm.similarFonts.join(", ") : "",
              fm.googleAlternatives ? fm.googleAlternatives.join(", ") : "",
              boundingBoxStr
            ]);
          } else {
            rows.push([
              id,
              title,
              timestamp,
              overallCategory,
              String(qualityScore),
              imageUrl,
              reg.text || "",
              "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", boundingBoxStr
            ]);
          }
        });
      } else {
        // Fallback row if there are no regions
        rows.push([
          id,
          title,
          timestamp,
          overallCategory,
          String(qualityScore),
          imageUrl,
          "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""
        ]);
      }
    });

    // Construct the final CSV string
    const csvContent = [
      headers.map(h => escapeCSV(h)).join(","),
      ...rows.map(r => r.map(cell => escapeCSV(cell)).join(","))
    ].join("\r\n");

    try {
      // Create element anchor to trigger automated download in sandboxed context
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `fontfinder_scans_log_${new Date().toISOString().split("T")[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      notifySuccess("Chronological typography scans log exported to CSV!");
    } catch (err) {
      console.error("CSV Download Error:", err);
      alert("Failed creating browser download file anchor. Try copying history directly.");
    }
  };

  // Active highlighted region matching font details
  const activeRegion = detectionResult?.regions.find((reg) => reg.id === selectedRegionId);

  // Filter font families search catalog
  const filteredCatalog = PRELOADED_FONTS.filter((f) => {
    const matchesQuery = f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.designer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = catalogCategory === "All" || f.category === catalogCategory;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Toast notifications */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-teal-500 to-indigo-600 px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-3 border border-teal-400"
          >
            <Sparkles className="h-5 w-5 text-teal-100 animate-spin" />
            <span className="text-white font-medium text-sm tracking-wide">{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main header block */}
      <header className="border-b border-slate-800 bg-slate-950 px-6 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-900 border-2 border-teal-400 rounded-lg flex items-center justify-center shadow-teal-500/10 shadow-lg">
            <span className="font-display font-black text-teal-400 text-xl tracking-tight">F</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-black text-2xl text-white tracking-tighter uppercase">
                FONT<span className="text-teal-400">FINDER</span>AI
              </h1>
              <span className="bg-teal-400/10 text-teal-400 text-[9px] font-mono font-extrabold tracking-widest px-2 py-0.5 rounded border border-teal-400/20">v4.2 PRO</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono tracking-wide uppercase hidden md:block">AI Engine v4.2 Running (Latency: 124ms)</p>
          </div>
        </div>

        {/* Header Right elements */}
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-3 text-[11px] font-mono text-slate-400 border border-slate-800 rounded-lg px-4 py-1.5 bg-slate-950">
            <span>Server: 0.0.0.0:3000</span>
            <span className="text-slate-600">|</span>
            <span>Ref: UTC 2026-06-10</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${apiKeyStatus === 'connected' ? 'bg-teal-400' : 'bg-red-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${apiKeyStatus === 'connected' ? 'bg-teal-400' : 'bg-red-500'}`}></span>
              </span>
              <span className="text-[11px] font-mono text-slate-300 hidden sm:block uppercase">
                {apiKeyStatus === "connected" ? "AI Active" : "Offline Mode"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Primary Workspace Layout Grid */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar Drawer */}
        <nav className="w-full md:w-64 bg-slate-950/70 border-r border-slate-800/60 p-4 shrink-0 flex md:flex-col justify-between overflow-x-auto md:overflow-x-visible">
          <div className="flex md:flex-col gap-1.5 w-full">
            <p className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider px-3 mb-2 hidden md:block">Matcher Platform</p>
            <button
              onClick={() => { setActiveTab("detector"); stopCamera(); }}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "detector"
                  ? "bg-gradient-to-r from-indigo-500/20 to-teal-500/10 text-white shadow-sm border-l-4 border-teal-400 bg-slate-900"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
            >
              <ImageIcon className={`h-4 w-4 ${activeTab === 'detector' ? 'text-teal-400' : 'text-slate-500'}`} />
              <span className="whitespace-nowrap">AI OCR Detector</span>
            </button>

            <button
              onClick={() => { setActiveTab("catalog"); stopCamera(); }}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "catalog"
                  ? "bg-gradient-to-r from-indigo-500/20 to-teal-500/10 text-white shadow-sm border-l-4 border-teal-400 bg-slate-900"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
            >
              <Search className={`h-4 w-4 ${activeTab === 'catalog' ? 'text-teal-400' : 'text-slate-500'}`} />
              <span className="whitespace-nowrap font-sans">Font Library</span>
            </button>

            <button
              onClick={() => { setActiveTab("history"); stopCamera(); }}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "history"
                  ? "bg-gradient-to-r from-indigo-500/20 to-teal-500/10 text-white shadow-sm border-l-4 border-teal-400 bg-slate-900"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
            >
              <History className={`h-4 w-4 ${activeTab === 'history' ? 'text-teal-400' : 'text-slate-500'}`} />
              <span className="whitespace-nowrap">Scan History</span>
            </button>
          </div>

          <div className="hidden md:block border-t border-slate-800/80 pt-4 text-[11px] text-slate-500 px-3">
            <p>User Email:</p>
            <p className="text-slate-300 font-medium truncate">harshikadarda@gmail.com</p>
            <p className="mt-2">Platform Engine:</p>
            <p className="text-teal-400">Gemini 3.5 Flash</p>
          </div>
        </nav>

        {/* Core Workspace Screens Container */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {/* VIEW: AI OCR DETECTOR */}
          {activeTab === "detector" && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-teal-400" />
                    AI POWERED TYPOGRAPHY FINDER
                  </h2>
                  <p className="text-sm text-slate-400">Upload any design, logo, product banner, or script sample to classify its typeface style metrics instantly.</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono hidden sm:inline-block">Copy/paste screen snapshot directly with Ctrl+V</span>
                </div>
              </div>

              {/* Main Workspace split */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                
                {/* Left side: Input Canvas / Preview */}
                <div className="xl:col-span-8 space-y-6">
                  {/* Presets and Upload containers */}
                  <div className="bg-slate-950/40 rounded-2xl border border-slate-800 p-6 shadow-xl">
                    
                    {/* Presets grid header */}
                    <div className="mb-4">
                      <p className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                        <LayoutGrid className="h-3 w-3 text-indigo-400" />
                        Quick Test Sample Presets (No file ready?)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {SAMPLE_IMAGES.map((sample) => (
                          <button
                            key={sample.id}
                            onClick={() => handleQuickTest(sample.id)}
                            className="bg-slate-900 hover:bg-slate-850 p-2 rounded-xl border border-slate-800 text-left transition duration-200 group relative overflow-hidden"
                          >
                            <img src={sample.image} alt={sample.title} className="h-14 w-full object-cover rounded-lg mb-2 opacity-80 group-hover:opacity-100 transition" />
                            <p className="text-[11px] font-bold text-white truncate">{sample.title}</p>
                            <p className="text-[9px] text-slate-400 truncate mt-0.5">{sample.description}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Camera view screen */}
                    {isCameraActive && (
                      <div className="relative aspect-video rounded-xl bg-black border-2 border-indigo-500 overflow-hidden mb-6 flex flex-col items-center justify-center">
                        <video ref={videoRef} className="w-full h-full object-cover" />
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
                          <button
                            onClick={captureCameraFrame}
                            className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-5 py-2 rounded-full flex items-center gap-2 text-sm shadow-lg transition"
                          >
                            <Camera className="h-4 w-4" /> Take Snapshot
                          </button>
                          <button
                            onClick={stopCamera}
                            className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-4 py-2 rounded-full text-sm transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {cameraError && (
                      <div className="p-4 rounded-xl bg-red-950/35 border border-red-900/40 flex items-start gap-3 text-sm text-red-200 mb-6">
                        <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold">Camera Access Blocked</p>
                          <p className="text-xs text-red-300/85 mt-0.5">{cameraError}</p>
                        </div>
                      </div>
                    )}

                    {/* Drag-n-Drop / Upload / Pasting Area */}
                    {!isCameraActive && !selectedImage && (
                      <div
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className="border-2 border-dashed border-slate-800 hover:border-teal-500/60 rounded-xl bg-slate-950/20 p-8 text-center transition py-12 flex flex-col items-center justify-center cursor-pointer relative"
                      >
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          id="file-input"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="h-14 w-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-teal-400 mb-4 shadow-xl">
                          <Upload className="h-6 w-6" />
                        </div>
                        <h4 className="font-display font-bold text-base text-white mb-1">Drag & drop typography image</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">Supports PNG, JPG, WEBP, or SVG files. Or paste a clean screenshot directly from clipboard.</p>
                        
                        <div className="flex flex-wrap items-center justify-center gap-3">
                          <label htmlFor="file-input" className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-semibold px-4 py-2 rounded-full text-xs cursor-pointer shadow-md transition">
                            Browse Local Files
                          </label>
                          <button
                            onClick={startCamera}
                            className="bg-indigo-900 hover:bg-indigo-800 text-indigo-200 border border-indigo-700 font-semibold px-4 py-2 rounded-full text-xs shadow-md transition flex items-center gap-1.5"
                          >
                            <Camera className="h-3.5 w-3.5" /> Shoot with Camera
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Loaded image display with bounding box overlays */}
                    {selectedImage && !isCameraActive && (
                      <div className="relative">
                        <div className="flex items-center justify-between mb-3 border-b border-slate-900 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="bg-teal-950 text-teal-400 text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded border border-teal-800/60">SOURCE CANVAS</span>
                            <span className="text-xs text-slate-400 max-w-[200px] truncate">Width-adaptive container preview</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => { setSelectedImage(null); setDetectionResult(null); setSelectedRegionId(null); }}
                              className="text-xs hover:text-red-400 text-slate-400 transition flex items-center gap-1"
                            >
                              <RotateCcw className="h-3 w-3" /> Reset Image
                            </button>
                          </div>
                        </div>

                        {/* Interactive Image Frame */}
                        <div className="relative rounded-xl border border-slate-800 overflow-hidden bg-slate-950/80 aspect-video flex items-center justify-center shadow-inner group">
                          <img
                            id="detector-canvas-image"
                            src={selectedImage}
                            alt="Scanned sample"
                            className="max-h-full max-w-full object-contain block select-none"
                          />

                          {/* Bounding Box Render Layout Overlay */}
                          {detectionResult && detectionResult.regions.map((reg) => {
                            const [ymin, xmin, ymax, xmax] = reg.boundingBox;
                            const isSelected = reg.id === selectedRegionId;

                            return (
                              <button
                                key={reg.id}
                                onClick={() => {
                                  setSelectedRegionId(reg.id);
                                  if (reg.fontMatch.googleAlternatives.length > 0) {
                                    setTestComparisonFont(reg.fontMatch.googleAlternatives[0]);
                                  }
                                }}
                                className={`absolute rounded border-2 z-10 cursor-pointer pointer-events-auto transition-all ${
                                  isSelected
                                    ? "border-teal-400 bg-teal-500/15 ring-4 ring-teal-400/25 shadow-xl animate-pulse"
                                    : "border-indigo-500/50 bg-indigo-500/5 hover:border-teal-400 hover:bg-teal-400/10"
                                }`}
                                style={{
                                  top: `${ymin}%`,
                                  left: `${xmin}%`,
                                  height: `${ymax - ymin}%`,
                                  width: `${xmax - xmin}%`,
                                }}
                              >
                                <span className={`absolute -top-6 left-0 px-2 py-0.5 text-[9px] font-mono font-bold rounded truncate shadow max-w-[120px] transition ${
                                  isSelected ? "bg-teal-400 text-slate-950" : "bg-slate-900/90 text-slate-300 hidden group-hover:block"
                                }`}>
                                  {reg.fontMatch.name} ({Math.round(reg.fontMatch.confidence * 100)}%)
                                </span>
                              </button>
                            );
                          })}

                          {/* Analysis Overlay HUD if analyzing */}
                          <AnimatePresence>
                            {isAnalyzing && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center gap-4 z-20 p-6 text-center"
                              >
                                <div className="relative">
                                  <div className="h-16 w-16 rounded-full border-4 border-slate-800 border-t-teal-400 animate-spin flex items-center justify-center"></div>
                                  <Sparkles className="h-6 w-6 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                                </div>
                                <div className="space-y-1.5 max-w-md">
                                  <h4 className="font-display font-bold text-white text-base">Gemini OCR OCR-Match scanning...</h4>
                                  <p className="text-xs text-teal-400 font-mono italic animate-pulse">{analysisStep}</p>
                                </div>
                                <div className="w-64 h-1 bg-slate-800 rounded-full overflow-hidden mt-3">
                                  <div
                                    className="h-full bg-gradient-to-r from-teal-400 to-indigo-500 transition-all duration-300"
                                    style={{ width: `${analysisProgress}%` }}
                                  ></div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    )}

                    {/* Trigger analysis call if not done */}
                    {selectedImage && !detectionResult && !isAnalyzing && (
                      <button
                        onClick={handlePerformAIScan}
                        className="w-full mt-6 bg-gradient-to-r from-indigo-500 via-teal-400 to-teal-500 hover:from-indigo-600 hover:to-teal-600 text-slate-950 font-display font-extrabold py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-500/15 flex items-center justify-center gap-2 transform active:scale-[0.99] transition"
                      >
                        <Sparkles className="h-5 w-5 fill-slate-950" />
                        INSPECT TYPOGRAPHY & CLASSIFY CONTURES (Gemini 3.5 AI)
                      </button>
                    )}
                  </div>

                  {/* Detected Text Playground / Live Preview comparison */}
                  {detectionResult && activeRegion && (
                    <div className="bg-slate-950/40 rounded-2xl border border-slate-800 p-6 space-y-6 shadow-xl">
                      <div>
                        <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest block mb-1">INTERACTIVE PREVIEW CANAVS</span>
                        <h4 className="font-display font-bold text-lg text-white">Live Typography Type-tester Playground</h4>
                        <p className="text-xs text-slate-400">Edit text blocks below in real-time to compare the detected font family against its alternative free recommendations.</p>
                      </div>

                      {/* Editing fields input text controller */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-slate-900/60 p-4 rounded-xl border border-slate-800/80">
                        <div className="md:col-span-2">
                          <label className="text-xs text-slate-400 block mb-1">Custom Preview text</label>
                          <input
                            type="text"
                            value={previewText}
                            onChange={(e) => setPreviewText(e.target.value)}
                            className="bg-slate-950 border border-slate-800 focus:border-teal-400/80 w-full px-3 py-1.5 rounded-lg text-sm text-slate-100 placeholder-slate-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-slate-400 block mb-1">Font Size ({previewSize}px)</label>
                          <input
                            type="range"
                            min="14"
                            max="96"
                            value={previewSize}
                            onChange={(e) => setPreviewSize(Number(e.target.value))}
                            className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-teal-400"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-slate-400 block mb-1">Letters Spacing</label>
                          <select
                            value={previewSpacing}
                            onChange={(e) => setPreviewSpacing(Number(e.target.value))}
                            className="bg-slate-950 border border-slate-800 w-full px-3 py-1.5 rounded-lg text-xs"
                          >
                            <option value="-0.05">Tight (-0.05em)</option>
                            <option value="0">Normal (0em)</option>
                            <option value="0.05">Medium (0.05em)</option>
                            <option value="0.15">Wide (0.15em)</option>
                          </select>
                        </div>
                      </div>

                      {/* Display Preview panels side-by-side */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Detected font rendering */}
                        <div className="bg-slate-950/70 p-5 rounded-2xl border border-slate-800 relative group overflow-hidden">
                          <div className="flex items-center justify-between mb-4 border-b border-slate-900 pb-2">
                            <div>
                              <p className="text-[10px] font-mono text-teal-400 font-bold uppercase tracking-wider">DETECTED NOMINAL MATCH</p>
                              <h5 className="font-display font-bold text-slate-200 mt-0.5">{activeRegion.fontMatch.name}</h5>
                            </div>
                            <span className="text-xs font-mono text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">Import: Web Safe</span>
                          </div>
                          
                          {/* Sizing text box */}
                          <div
                            className="min-h-[140px] flex items-center p-3 text-slate-100 overflow-x-auto"
                            style={{
                              fontFamily: `"${activeRegion.fontMatch.name}", sans-serif`,
                              fontSize: `${previewSize}px`,
                              letterSpacing: `${previewSpacing}em`,
                              lineHeight: previewLineHeight,
                              fontWeight: previewWeight === 'bold' ? 'bold' : 'normal',
                            }}
                          >
                            {previewText || "Preview"}
                          </div>
                        </div>

                        {/* Alternate font recommendation */}
                        <div className="bg-indigo-950/20 p-5 rounded-2xl border border-indigo-900/30 relative group overflow-hidden">
                          <div className="flex items-center justify-between mb-4 border-b border-slate-950 pb-2">
                            <div>
                              <p className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">FREE GOOGLE ALTERNATIVE</p>
                              <select
                                value={testComparisonFont || ""}
                                onChange={(e) => setTestComparisonFont(e.target.value)}
                                className="font-display font-medium text-slate-200 hover:text-white bg-transparent border-none p-0 focus:ring-0 cursor-pointer mt-0.5 text-base"
                              >
                                {activeRegion.fontMatch.googleAlternatives.map((alt) => (
                                  <option key={alt} value={alt} className="bg-slate-950 text-slate-200 text-sm">{alt}</option>
                                ))}
                              </select>
                            </div>
                            <span className="text-xs font-mono text-amber-300 bg-indigo-900/40 border border-indigo-800/60 px-2 py-0.5 rounded">Google CDN</span>
                          </div>

                          {/* Sizing text box */}
                          <div
                            className="min-h-[140px] flex items-center p-3 text-white overflow-x-auto"
                            style={{
                              fontFamily: testComparisonFont ? `"${testComparisonFont}", sans-serif` : "sans-serif",
                              fontSize: `${previewSize}px`,
                              letterSpacing: `${previewSpacing}em`,
                              lineHeight: previewLineHeight,
                              fontWeight: previewWeight === 'bold' ? 'bold' : 'normal',
                            }}
                          >
                            {previewText || "Preview"}
                          </div>
                        </div>
                      </div>

                      {/* Google Font Embed snippet representation */}
                      {testComparisonFont && (
                        <div className="bg-slate-900 p-4 rounded-xl border border-slate-850">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono text-amber-300 font-bold uppercase tracking-widest flex items-center gap-1.5">
                              <Info className="h-3 w-3" /> Quick Integrate Embedding
                            </span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`<link href="https://fonts.googleapis.com/css2?family=${testComparisonFont.replace(/ /g, "+")}&display=swap" rel="stylesheet">`);
                                notifySuccess(`Copied Google Web Font link for '${testComparisonFont}'!`);
                              }}
                              className="text-[10px] text-slate-400 hover:text-white transition flex items-center gap-1 bg-slate-950 px-2 py-1 rounded"
                            >
                              <Copy className="h-3 w-3" /> Copy link
                            </button>
                          </div>
                          <code className="text-xs text-teal-400 block font-mono h-8 select-all p-1 whitespace-nowrap overflow-x-auto">
                            {`<link href="https://fonts.googleapis.com/css2?family=${testComparisonFont.replace(/ /g, "+")}&display=swap" rel="stylesheet">`}
                          </code>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right side: Detailed Typographic Metrics report */}
                <div className="xl:col-span-4 space-y-6">
                  {/* General overview stats */}
                  {detectionResult && (
                    <div className="bg-slate-950/60 rounded-2xl border border-slate-800/80 p-5 shadow-lg flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">COMPOSITION SCAN COHESION</span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <h4 className="font-display font-extrabold text-2xl text-white">{detectionResult.qualityScore}</h4>
                          <span className="text-xs text-slate-550 text-slate-400">/ 100 type score</span>
                        </div>
                        <p className="text-[10.5px] text-slate-400 mt-1 uppercase font-semibold">Grid alignment: <span className="text-teal-400">{detectionResult.overallCategory}</span></p>
                      </div>
                      <div className="h-12 w-12 rounded-full border-4 border-teal-500/20 border-r-teal-400 flex items-center justify-center text-xs font-mono font-bold text-teal-400 select-none">
                        92%
                      </div>
                    </div>
                  )}

                  {/* Font regions selector drawer card */}
                  {detectionResult && (
                    <div className="bg-slate-950/40 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-1">
                        Select Detected Fonts ({detectionResult.regions.length})
                      </p>
                      <div className="space-y-2">
                        {detectionResult.regions.map((reg) => {
                          const isSelected = reg.id === selectedRegionId;
                          return (
                            <button
                              key={reg.id}
                              onClick={() => {
                                setSelectedRegionId(reg.id);
                                if (reg.fontMatch.googleAlternatives.length > 0) {
                                  setTestComparisonFont(reg.fontMatch.googleAlternatives[0]);
                                }
                              }}
                              className={`w-full text-left p-3 rounded-xl border text-slate-200 transition duration-150 flex items-center justify-between ${
                                isSelected
                                  ? "border-teal-400 bg-gradient-to-r from-teal-500/10 to-transparent bg-slate-900"
                                  : "border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/45"
                              }`}
                            >
                              <div className="overflow-hidden mr-2">
                                <p className="font-display font-bold text-sm text-slate-200 truncate">{reg.fontMatch.name}</p>
                                <p className="text-xs text-teal-400 font-mono mt-0.5 truncate italic">"{reg.text}"</p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="bg-slate-900 border border-slate-800 text-[10px] font-mono px-1.5 py-0.5 rounded text-indigo-400 font-bold block">
                                  {Math.round(reg.fontMatch.confidence * 100)}% Match
                                </span>
                                <span className="text-[10px] text-slate-500 block mt-0.5">{reg.fontMatch.category}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Selected region details card */}
                  {detectionResult && activeRegion ? (
                    <div className="bg-slate-950/40 rounded-2xl border border-slate-800 p-6 space-y-6 shadow-xl relative overflow-hidden">
                      {/* Top Action line */}
                      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                        <div>
                          <p className="text-[10px] font-mono text-teal-400 font-bold uppercase tracking-wider">Matched Details</p>
                          <h4 className="font-display font-extrabold text-xl text-white tracking-tight mt-0.5">{activeRegion.fontMatch.name}</h4>
                        </div>
                        <button
                          onClick={() => handleSaveFont(activeRegion.fontMatch)}
                          className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-850 h-9 w-9 rounded-full flex items-center justify-center transition"
                          title="Bookmark to collection"
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Category Badge & Confidence Indicator */}
                      <div className="grid grid-cols-2 gap-3 bg-slate-900/70 p-4 rounded-xl border border-slate-800/60">
                        <div>
                          <p className="text-[10px] text-slate-500 block font-bold uppercase">CATEGORY</p>
                          <span className="text-sm font-semibold text-slate-200">{activeRegion.fontMatch.category}</span>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 block font-bold uppercase">LICENSE TYPE</p>
                          <span className="text-sm font-semibold text-teal-400">{activeRegion.fontMatch.license}</span>
                        </div>
                      </div>

                      {/* Feature specs slider visualizer */}
                      <div className="space-y-3.5">
                        <p className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest border-b border-slate-900 pb-1.5">Glyph Feature Profile</p>
                        
                        <div>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-slate-400 font-medium">Stroke Thickness</span>
                            <span className="text-slate-200 font-bold font-mono text-[10.5px]">{activeRegion.fontMatch.features.strokeWidth}</span>
                          </div>
                          <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-teal-400 to-indigo-500 rounded-full"
                              style={{
                                width: activeRegion.fontMatch.features.strokeWidth === "Bold" || activeRegion.fontMatch.features.strokeWidth === "Black" ? "85%" : "50%",
                              }}
                            ></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-slate-400 font-medium">Serif Style</span>
                            <span className="text-slate-200 font-bold font-mono text-[10.5px]">{activeRegion.fontMatch.features.serifType}</span>
                          </div>
                          <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-400 rounded-full"
                              style={{ width: activeRegion.fontMatch.features.serifType === "None" ? "15%" : "70%" }}
                            ></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-slate-400 font-medium">x-Height Metric</span>
                            <span className="text-slate-200 font-bold font-mono text-[10.5px]">{activeRegion.fontMatch.features.xHeight}</span>
                          </div>
                          <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-teal-400 rounded-full"
                              style={{ width: activeRegion.fontMatch.features.xHeight === "High" ? "90%" : "60%" }}
                            ></div>
                          </div>
                        </div>

                        <div className="flex justify-between border-t border-slate-900 pt-2 text-[11px]">
                          <span className="text-slate-400">Letter Spacing:</span>
                          <span className="text-slate-200 font-bold">{activeRegion.fontMatch.features.spacing}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Estimated Kerning:</span>
                          <span className="text-slate-200 font-bold">{activeRegion.fontMatch.features.kerning}</span>
                        </div>
                      </div>

                      {/* Font matching historical summary */}
                      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-850">
                        <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">FACTS & CONTEXT</p>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">{activeRegion.fontMatch.description}</p>
                      </div>

                      {/* Similar Match Candidates lists */}
                      <div>
                        <p className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest border-b border-slate-900 pb-1.5 mb-2">Similar premium matches</p>
                        <div className="flex flex-wrap gap-1.5">
                          {activeRegion.fontMatch.similarFonts.map((fontName) => (
                            <span
                              key={fontName}
                              className="bg-slate-900 border border-slate-850 px-2.5 py-1 rounded-md text-[10.5px] font-medium text-slate-300 flex items-center gap-1"
                            >
                              {fontName}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Info lines designers & download sources */}
                      <div className="border-t border-slate-900 pt-4 space-y-1.5 text-[11px] text-slate-400">
                        {activeRegion.fontMatch.designer && (
                          <p>Designer: <span className="text-slate-200 font-medium">{activeRegion.fontMatch.designer}</span></p>
                        )}
                        {activeRegion.fontMatch.foundry && (
                          <p>Foundry Source: <span className="text-slate-200 font-medium">{activeRegion.fontMatch.foundry}</span></p>
                        )}
                        {activeRegion.fontMatch.googleFontUrl && (
                          <p className="pt-1.5">
                            <a
                              href={activeRegion.fontMatch.googleFontUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-teal-400 hover:text-teal-300 font-semibold inline-flex items-center gap-1"
                            >
                              Explore in Google Fonts <ExternalLink className="h-3 w-3" />
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-950/20 rounded-2xl border border-slate-800/80 p-8 text-center text-slate-500 py-16">
                      <ImageIcon className="h-8 w-8 mx-auto mb-3 text-slate-600" />
                      <p className="text-sm font-semibold text-slate-400 mb-1">Scanning HUD Suspended</p>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">Upload an image or select a quick preset card to view deep layout metrics, glyph shapes, and license alternatives.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* COMPARISON LAB WORKSPACE */}
              <div id="comparison-lab" className="bg-slate-950/40 border-2 border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 mt-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
                  <div>
                    <h3 className="font-display font-black text-lg text-white tracking-widest uppercase flex items-center gap-2">
                      <Sliders className="h-5 w-5 text-teal-400 font-bold" />
                      COMPARISON LAB WORKSPACE
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Compare layout structures, x-heights, letter form geometry, and visual flow side-by-side using adjustable size parameters.
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setCompFontA("Inter");
                      setCompFontB("Space Grotesk");
                      setCompText("The quick brown fox jumps over the lazy dog.");
                      setCompFontSize(36);
                      setCompSpacing(0);
                      setCompLineHeight(1.2);
                      setCompFontWeight("700");
                      setCompItalic(false);
                      setCompUppercase(false);
                      notifySuccess("Comparison parameters reset to defaults!");
                    }}
                    className="border border-slate-800 hover:border-teal-400 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-teal-400 font-mono text-[10px] tracking-widest uppercase px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset Controls
                  </button>
                </div>

                {/* Toolbar controls */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start bg-slate-950/20 p-5 rounded-xl border border-slate-900">
                  {/* LHS Selectors list */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-mono font-bold uppercase text-slate-500 block mb-1.5 tracking-wider">Font Family A</label>
                        <select 
                          value={compFontA} 
                          onChange={(e) => setCompFontA(e.target.value)}
                          className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 focus:border-teal-400 rounded-lg p-2.5 text-xs text-white outline-none transition cursor-pointer"
                        >
                          {Array.from(new Set([
                            "Inter",
                            "Space Grotesk",
                            "Playfair Display",
                            "Plus Jakarta Sans",
                            "Roboto",
                            "Montserrat",
                            "Lora",
                            "Fira Code",
                            "JetBrains Mono",
                            "Cinzel",
                            "Oswald",
                            "Merriweather",
                            "Syne",
                            "Cabin",
                            "DM Sans",
                            ...(detectionResult?.regions.map(r => r.fontMatch?.name) || []),
                            ...(historyList.flatMap(h => h.result?.regions?.map(r => r.fontMatch?.name) || [])),
                            ...PRELOADED_FONTS.map(f => f.name)
                          ].filter(Boolean))).map(family => (
                            <option key={`a-${family}`} value={family}>{family}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono font-bold uppercase text-slate-500 block mb-1.5 tracking-wider">Font Family B</label>
                        <select 
                          value={compFontB} 
                          onChange={(e) => setCompFontB(e.target.value)}
                          className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 focus:border-teal-400 rounded-lg p-2.5 text-xs text-white outline-none transition cursor-pointer"
                        >
                          {Array.from(new Set([
                            "Inter",
                            "Space Grotesk",
                            "Playfair Display",
                            "Plus Jakarta Sans",
                            "Roboto",
                            "Montserrat",
                            "Lora",
                            "Fira Code",
                            "JetBrains Mono",
                            "Cinzel",
                            "Oswald",
                            "Merriweather",
                            "Syne",
                            "Cabin",
                            "DM Sans",
                            ...(detectionResult?.regions.map(r => r.fontMatch?.name) || []),
                            ...(historyList.flatMap(h => h.result?.regions?.map(r => r.fontMatch?.name) || [])),
                            ...PRELOADED_FONTS.map(f => f.name)
                          ].filter(Boolean))).map(family => (
                            <option key={`b-${family}`} value={family}>{family}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Pre-defined Pangrams & Text tester */}
                    <div>
                      <label className="text-[10px] font-mono font-bold uppercase text-slate-500 block mb-1.5 tracking-wider">Custom Test Phrase</label>
                      <input 
                        type="text" 
                        value={compText} 
                        onChange={(e) => setCompText(e.target.value)}
                        placeholder="Type copy to compare characters..."
                        className="w-full bg-slate-900 border border-slate-800 focus:border-teal-400 rounded-lg p-2.5 text-xs text-white outline-none placeholder-slate-600 font-sans transition"
                      />
                    </div>

                    {/* Preset buttons prompt list */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "The quick brown fox jumps over the lazy dog.",
                        "Grumpy wizards make toxic brew for the evil queen.",
                        "PACK MY BOX WITH FIVE DOZEN LIQUOR JUGS.",
                        "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z",
                        "0 1 2 3 4 5 6 7 8 9 & % # @ ?"
                      ].map((phrase, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCompText(phrase)}
                          className={`text-[9.5px] px-2.5 py-1 rounded transition border cursor-pointer ${
                            compText === phrase 
                              ? "bg-teal-400 border-teal-400 text-slate-950 font-bold" 
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                          title={phrase}
                        >
                          {idx === 0 ? "Fox" : idx === 1 ? "Wizards" : idx === 2 ? "Liquor" : idx === 3 ? "A-Z" : "0-9"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* RHS sliders parameters */}
                  <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      {/* Font size */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider">Font Size Parameter</label>
                          <span className="text-[10px] font-mono text-teal-400 font-bold">{compFontSize}px</span>
                        </div>
                        <input 
                          type="range" 
                          min="12" 
                          max="120" 
                          value={compFontSize} 
                          onChange={(e) => setCompFontSize(Number(e.target.value))}
                          className="w-full accent-teal-400 cursor-pointer"
                        />
                      </div>

                      {/* Spacer / Letter spacing */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider">Letter Spacing (Tracking)</label>
                          <span className="text-[10px] font-mono text-teal-400 font-bold">{compSpacing}px</span>
                        </div>
                        <input 
                          type="range" 
                          min="-4" 
                          max="20" 
                          value={compSpacing} 
                          onChange={(e) => setCompSpacing(Number(e.target.value))}
                          className="w-full accent-teal-400 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Line height */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider">Line Height (Leading)</label>
                          <span className="text-[10px] font-mono text-teal-400 font-bold">{compLineHeight}</span>
                        </div>
                        <input 
                          type="range" 
                          min="0.8" 
                          max="2.5" 
                          step="0.1"
                          value={compLineHeight} 
                          onChange={(e) => setCompLineHeight(Number(e.target.value))}
                          className="w-full accent-teal-400 cursor-pointer"
                        />
                      </div>

                      {/* Weight buttons selectors & style flags */}
                      <div>
                        <label className="text-[10px] font-mono font-bold uppercase text-slate-500 block mb-1.5 tracking-wider">Glyph Weight & Slant Angle</label>
                        <div className="flex flex-wrap items-center gap-1.5 font-mono">
                          {["300", "400", "500", "600", "700", "900"].map((w) => (
                            <button
                              key={w}
                              type="button"
                              onClick={() => setCompFontWeight(w)}
                              className={`text-[10px] font-mono px-2 py-1 rounded-md transition border cursor-pointer ${
                                compFontWeight === w 
                                  ? "bg-teal-400 border-teal-400 text-slate-950 font-black" 
                                  : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                              }`}
                            >
                              {w === "300" ? "Light" : w === "400" ? "Reg" : w === "500" ? "Med" : w === "600" ? "Semi" : w === "700" ? "Bold" : "Black"}
                            </button>
                          ))}
                          <div className="h-5 w-[1px] bg-slate-800 mx-1"></div>
                          {/* Italic */}
                          <button
                            type="button"
                            onClick={() => setCompItalic(!compItalic)}
                            className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded-md transition border cursor-pointer ${
                              compItalic 
                                ? "bg-teal-400/20 border-teal-400 text-teal-400 italic" 
                                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                            }`}
                            title="Toggle Italic"
                          >
                            I
                          </button>
                          {/* Uppercase */}
                          <button
                            type="button"
                            onClick={() => setCompUppercase(!compUppercase)}
                            className={`text-[9.5px] font-mono font-bold px-2.5 py-1.5 rounded-md transition border cursor-pointer ${
                              compUppercase 
                                ? "bg-teal-400/20 border-teal-400 text-teal-400" 
                                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                            }`}
                            title="Toggle All Caps"
                          >
                            AA
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* THE DUAL SIDE-BY-SIDE CANVAS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-black border border-slate-900 rounded-xl overflow-hidden shadow-inner">
                  
                  {/* FONT A VIEW */}
                  <div className="p-6 md:p-8 space-y-4 border-b md:border-b-0 md:border-r border-slate-900 relative">
                    {/* Corner Tag */}
                    <span className="absolute top-0 left-0 bg-teal-400 text-slate-950 text-[9px] font-mono font-black uppercase px-2.5 py-0.5 rounded-br font-bold">
                      FONT A
                    </span>
                    
                    <div className="flex justify-between items-start border-b border-slate-900/60 pb-3 h-14">
                      <div>
                        <h4 className="font-display font-black text-white text-base tracking-tight uppercase">
                          {compFontA}
                        </h4>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          <span className="text-[10px] font-mono text-slate-400">
                            Category: {PRELOADED_FONTS.find(f => f.name === compFontA)?.category || "Sans-Serif"}
                          </span>
                          <span className="text-slate-700 font-mono text-[10px]">|</span>
                          <span className="text-[10px] font-mono text-slate-400">
                            Designer: {PRELOADED_FONTS.find(f => f.name === compFontA)?.designer || "Google Fonts"}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-slate-900 text-slate-500 px-2 py-0.5 rounded font-mono">
                        {compFontSize}px • {compFontWeight}
                      </span>
                    </div>

                    {/* Rendering text */}
                    <div 
                      className="text-white min-h-[160px] flex items-center justify-center p-4 bg-slate-950/20 border border-slate-900/50 rounded-lg overflow-y-auto"
                      style={{
                        fontFamily: `"${compFontA}", sans-serif`,
                        fontSize: `${compFontSize}px`,
                        letterSpacing: `${compSpacing}px`,
                        lineHeight: compLineHeight,
                        fontWeight: compFontWeight,
                        fontStyle: compItalic ? "italic" : "normal",
                        textTransform: compUppercase ? "uppercase" : "none"
                      }}
                    >
                      {compText || "Type comparison copy in the controller..."}
                    </div>

                    {/* Metrics detail checklist */}
                    <div className="grid grid-cols-2 gap-3 pt-2 text-[10px] font-mono text-slate-500 border-t border-slate-900/40">
                      <div>
                        <span className="text-slate-600 block mb-0.5">X-Height Value:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontA)?.features?.xHeight || "High"}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block mb-0.5">Serif Type Alignment:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontA)?.features?.serifType || "None"}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block mb-0.5">Horizontal Spacing:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontA)?.features?.spacing || "Normal"}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block mb-0.5">Kerning System Type:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontA)?.features?.kerning || "Metric"}</span>
                      </div>
                    </div>
                  </div>

                  {/* FONT B VIEW */}
                  <div className="p-6 md:p-8 space-y-4 relative">
                    {/* Corner Tag */}
                    <span className="absolute top-0 left-0 bg-indigo-500 text-white text-[9px] font-mono font-black uppercase px-2.5 py-0.5 rounded-br font-bold">
                      FONT B
                    </span>

                    <div className="flex justify-between items-start border-b border-slate-900/60 pb-3 h-14">
                      <div>
                        <h4 className="font-display font-black text-white text-base tracking-tight uppercase">
                          {compFontB}
                        </h4>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          <span className="text-[10px] font-mono text-slate-400">
                            Category: {PRELOADED_FONTS.find(f => f.name === compFontB)?.category || "Sans-Serif"}
                          </span>
                          <span className="text-slate-700 font-mono text-[10px]">|</span>
                          <span className="text-[10px] font-mono text-slate-400">
                            Designer: {PRELOADED_FONTS.find(f => f.name === compFontB)?.designer || "Google Fonts"}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-slate-900 text-slate-500 px-2 py-0.5 rounded font-mono">
                        {compFontSize}px • {compFontWeight}
                      </span>
                    </div>

                    {/* Rendering text */}
                    <div 
                      className="text-white min-h-[160px] flex items-center justify-center p-4 bg-slate-950/20 border border-slate-900/50 rounded-lg overflow-y-auto"
                      style={{
                        fontFamily: `"${compFontB}", sans-serif`,
                        fontSize: `${compFontSize}px`,
                        letterSpacing: `${compSpacing}px`,
                        lineHeight: compLineHeight,
                        fontWeight: compFontWeight,
                        fontStyle: compItalic ? "italic" : "normal",
                        textTransform: compUppercase ? "uppercase" : "none"
                      }}
                    >
                      {compText || "Type comparison copy in the controller..."}
                    </div>

                    {/* Metrics detail checklist */}
                    <div className="grid grid-cols-2 gap-3 pt-2 text-[10px] font-mono text-slate-500 border-t border-slate-900/40">
                      <div>
                        <span className="text-slate-600 block mb-0.5">X-Height Value:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontB)?.features?.xHeight || "High"}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block mb-0.5">Serif Type Alignment:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontB)?.features?.serifType || "None"}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block mb-0.5">Horizontal Spacing:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontB)?.features?.spacing || "Normal"}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block mb-0.5">Kerning System Type:</span>
                        <span className="text-slate-300 font-semibold">{PRELOADED_FONTS.find(f => f.name === compFontB)?.features?.kerning || "Metric"}</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* VIEW: CATALOG & SEARCH */}
          {activeTab === "catalog" && (
            <div className="max-w-5xl mx-auto space-y-8">
              <div>
                <h2 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-2">
                  <Database className="h-6 w-6 text-teal-400" />
                  Visual Typography Directory & Catalog
                </h2>
                <p className="text-sm text-slate-400">Browse fully licensed corporate fonts, historical type systems, or find web-safe Google alternates dynamically loaded.</p>
              </div>

              {/* Dynamic Search Catalog controls */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-950/40 p-5 rounded-2xl border border-slate-800 shadow-lg">
                <div className="md:col-span-4 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search family name, designer..."
                    className="bg-slate-950/80 border border-slate-800 focus:border-teal-400 w-full pl-9 pr-3 py-2 rounded-xl text-sm"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    value={catalogCategory}
                    onChange={(e) => setCatalogCategory(e.target.value)}
                    className="bg-slate-950/80 border border-slate-800 w-full px-3 py-2 rounded-xl text-sm"
                  >
                    <option value="All">All Classifications</option>
                    <option value="Serif">Serif</option>
                    <option value="Sans-Serif">Sans-Serif</option>
                    <option value="Script">Script</option>
                    <option value="Monospace">Monospace</option>
                    <option value="Display">Display</option>
                    <option value="Decorative">Decorative</option>
                  </select>
                </div>

                <div className="md:col-span-5">
                  <input
                    type="text"
                    value={customCatalogText}
                    onChange={(e) => setCustomCatalogText(e.target.value)}
                    placeholder="Write sample text to test directories..."
                    className="bg-slate-950/80 border border-slate-800 w-full px-3 py-2 rounded-xl text-sm placeholder-slate-500"
                  />
                </div>
              </div>

              {/* Grid lists families cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredCatalog.map((font) => {
                  // Preload dynamically
                  loadGoogleFont(font.name);
                  return (
                    <div key={font.name} className="bg-slate-950/40 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between hover:border-indigo-500/50 shadow-md transition duration-200">
                      <div>
                        <div className="flex items-start justify-between mb-4 border-b border-slate-900 pb-3">
                          <div>
                            <span className="bg-slate-950 text-indigo-400 border border-slate-850 px-2 py-0.5 rounded text-[9.5px] font-mono font-bold tracking-wider">
                              {font.category.toUpperCase()}
                            </span>
                            <h3 className="font-display font-extrabold text-lg text-slate-100 mt-1">{font.name}</h3>
                          </div>
                          <button
                            onClick={() => handleSaveFont(font)}
                            className="text-xs bg-slate-900 hover:bg-slate-800 text-teal-400 hover:text-teal-300 font-semibold px-3 py-1.5 rounded-full border border-slate-800 flex items-center gap-1.5 transition"
                          >
                            <Bookmark className="h-3 w-3" /> Save to Board
                          </button>
                        </div>

                        {/* Text preview renderer */}
                        <div
                          className="min-h-[90px] flex items-center p-3 text-slate-100 bg-slate-900/40 rounded-xl overflow-x-auto select-none"
                          style={{
                            fontFamily: `"${font.name}", sans-serif`,
                            fontSize: "28px",
                            fontWeight: "normal",
                          }}
                        >
                          {customCatalogText || "Write preview..."}
                        </div>

                        <p className="text-xs text-slate-400 mt-4 leading-relaxed line-clamp-2">{font.description}</p>
                      </div>

                      {/* Detail metadata block */}
                      <div className="mt-6 pt-4 border-t border-slate-900 text-xs flex justify-between items-center text-slate-400">
                        <div>
                          <p>Designer: <span className="text-slate-200 font-medium">{font.designer}</span></p>
                          <p className="mt-0.5">Alternatives: <span className="text-teal-400 font-mono text-[11px]">{font.googleAlternatives.join(", ")}</span></p>
                        </div>
                        {font.googleFontUrl && (
                          <a
                            href={font.googleFontUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-slate-900 hover:bg-slate-850 p-2 rounded-lg text-slate-300 font-bold hover:text-white transition flex items-center justify-center border border-slate-800/80"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}

                {filteredCatalog.length === 0 && (
                  <div className="col-span-2 text-center py-16 border border-slate-800 bg-slate-950/30 rounded-2xl p-6 text-slate-500">
                    <p className="text-sm font-semibold text-slate-400">No font families matched your search.</p>
                    <p className="text-xs text-slate-500 mt-1">Try searching another classification tag or browse standard categories.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW: SCAN DETAILS & HISTORY */}
          {activeTab === "history" && (
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
                <div>
                  <h2 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-2">
                    <History className="h-6 w-6 text-teal-400" />
                    Typography Scan History Logs
                  </h2>
                  <p className="text-sm text-slate-400">Review all previously scanned media samples, raw detected texts, and identified classifications in single-canvas archives.</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportCSV}
                    disabled={historyList.length === 0}
                    className="disabled:opacity-50 disabled:cursor-not-allowed border border-slate-800 hover:border-teal-400 bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white font-mono font-bold text-[11px] tracking-wider px-4 py-2.5 rounded transition-all flex items-center gap-1.5 uppercase cursor-pointer"
                    title={historyList.length === 0 ? "Perform a font scan first" : "Download structured project log of scans"}
                  >
                    <FileDown className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> Export CSV Log
                  </button>
                </div>
              </div>

              {/* Workspace Historical OCR Upload records */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest block font-mono">My OCR Document Logs ({historyList.length} files)</p>
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                  {historyList.map((item) => (
                    <div key={item.id} className="bg-slate-950/40 border-2 border-slate-800/80 rounded-2xl p-6 hover:border-teal-400/50 transition-all flex flex-col md:flex-row gap-6 justify-between items-start">
                      
                      {/* Left: Metadata info & Image */}
                      <div className="flex items-start gap-4 flex-1 w-full overflow-hidden">
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-black flex items-center justify-center">
                          <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                        </div>
                        <div className="overflow-hidden flex-1 space-y-2">
                          <div>
                            <p className="text-base font-bold font-display text-white truncate">{item.title}</p>
                            <p className="text-[10px] font-mono text-slate-500 mt-0.5">{item.timestamp}</p>
                          </div>
                          
                          {/* Identified regions fonts */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider block">Identified Typefaces & Text Regions:</span>
                            <div className="flex flex-wrap gap-2">
                              {item.result?.regions?.map((reg, idx) => (
                                <div key={idx} className="bg-slate-900/80 border border-slate-800 px-2.5 py-1 rounded text-xs text-slate-200 flex items-center gap-2">
                                  <span className="text-teal-400 font-mono italic">"{reg.text}"</span>
                                  <span className="text-slate-500">→</span>
                                  <span className="font-semibold text-white font-display">{reg.fontMatch?.name}</span>
                                  <span className="bg-teal-400/10 text-teal-400 text-[10px] font-mono px-1 rounded">
                                    {reg.fontMatch?.confidence ? `${Math.round(reg.fontMatch.confidence * 100)}%` : "100%"}
                                  </span>
                                </div>
                              ))}
                              {(!item.result?.regions || item.result.regions.length === 0) && (
                                <span className="text-[11px] text-slate-500 italic">No text regions detected.</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex md:flex-col justify-end gap-2 shrink-0 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-slate-900/60 flex-wrap">
                        <button
                          onClick={() => {
                            setSelectedImage(item.imageUrl);
                            setDetectionResult(item.result);
                            if (item.result?.regions && item.result.regions.length > 0) {
                              setSelectedRegionId(item.result.regions[0].id);
                              setTestComparisonFont(item.result.regions[0].fontMatch.googleAlternatives?.[0] || null);
                            }
                            setActiveTab("detector");
                            notifySuccess("Previous scan loaded in live canvas workspace!");
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-teal-400 hover:text-teal-300 border border-slate-800 hover:border-teal-400 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition flex-1 md:flex-none cursor-pointer"
                        >
                          <Eye className="h-4 w-4" /> Load Live Workspace
                        </button>
                        <button
                          onClick={() => {
                            const updated = historyList.filter((h) => h.id !== item.id);
                            syncHistoryToLocal(updated);
                            notifySuccess("Scan history log deleted successfully.");
                          }}
                          className="border border-slate-800 hover:border-red-400 bg-slate-950 hover:bg-slate-900/40 text-slate-500 hover:text-red-400 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition flex-1 md:flex-none cursor-pointer"
                        >
                          <Trash className="h-4 w-4" /> Delete Log
                        </button>
                      </div>

                    </div>
                  ))}

                  {historyList.length === 0 && (
                    <div className="col-span-2 text-center py-16 border border-slate-800 bg-slate-950/20 rounded-2xl p-6 text-slate-500">
                      <History className="h-8 w-8 text-slate-600 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-slate-400">Upload scan history is empty.</p>
                      <p className="text-xs text-slate-500 mt-1">Navigate to the AI OCR Detector screen to analyze typography files instantly!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: DEVELOPER API DASHBOARD */}
          {activeTab === "api" && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div>
                <h2 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-2">
                  <Code className="h-6 w-6 text-teal-400" />
                  FontFinder Developer Sandbox & API Key Center
                </h2>
                <p className="text-sm text-slate-400">Register production keys, view simulation limits, or integrate high-speed font matching into design tools directly.</p>
              </div>

              {/* Developer dashboard layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* LHS: API Key creation */}
                <div className="md:col-span-6 space-y-6">
                  <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                    <h3 className="font-display font-bold text-slate-200 text-sm flex items-center gap-1.5">
                      <Key className="h-4 w-4 text-amber-300" /> Provision secret Token Credentials
                    </h3>

                    <form onSubmit={handleRegenerateApiKey} className="space-y-3">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Key Description / Client Name</label>
                        <input
                          type="text"
                          required
                          value={newApiKeyLabel}
                          onChange={(e) => setNewApiKeyLabel(e.target.value)}
                          placeholder="e.g. My Chrome Extension, Landing Page Script..."
                          className="bg-slate-900 border border-slate-800 w-full px-3 py-2 rounded-xl text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 font-bold px-4 py-2 rounded-xl text-xs text-white"
                      >
                        Generate secret Key Token
                      </button>
                    </form>

                    <p className="text-[10px] text-slate-500 leading-relaxed pt-1 border-t border-slate-900">
                      Bearer authentication keys are processed on endpoints. Keys are stored locally inside sandboxed caches.
                    </p>
                  </div>

                  {/* Registered keys directories */}
                  <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest block font-mono mb-2">My Credentials Tokens ({apiKeys.length})</p>
                    <div className="space-y-2.5">
                      {apiKeys.map((item) => (
                        <div key={item.key} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                          <div className="overflow-hidden mr-3">
                            <h4 className="font-bold text-slate-200 text-xs truncate">{item.name}</h4>
                            <p className="text-[10px] font-mono text-teal-400 mt-1 truncate">{item.key}</p>
                            <p className="text-[9px] text-slate-500 mt-0.5 font-sans">Created {item.createdAt} • Logs: {item.requests}/{item.limit} requests</p>
                          </div>
                          <button
                            onClick={() => {
                              const updated = apiKeys.filter((k) => k.key !== item.key);
                              syncApiKeysToLocal(updated);
                              notifySuccess("API Token deleted.");
                            }}
                            className="text-slate-500 hover:text-red-400 transition"
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* RHS: Live API sandbox tester terminal simulator */}
                <div className="md:col-span-6 space-y-6">
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-3 border-b border-slate-900 pb-2">
                      <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <Terminal className="h-4 w-4" /> Live Webhook Terminal
                      </span>
                      <button
                        onClick={handleSimulateApiCall}
                        disabled={isSimulatingRequest}
                        className="bg-teal-400 disabled:opacity-50 hover:bg-teal-500 text-slate-950 font-display font-extrabold text-[10.5px] px-3.5 py-1.5 rounded-lg flex items-center gap-1 shadow transition"
                      >
                        <Play className="h-3 w-3 fill-slate-950" />
                        {isSimulatingRequest ? "Processing POST..." : "SEND TEST REQUEST"}
                      </button>
                    </div>

                    {/* Console simulation box */}
                    <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-850 h-72 font-mono text-[11px] overflow-y-auto space-y-4">
                      {/* Initial state script view */}
                      <div>
                        <p className="text-slate-500">// Simulating curl execution command:</p>
                        <p className="text-slate-300">
                          curl -X POST "{window.location.protocol}//{window.location.host}/api/v1/detect" \
                        </p>
                        <p className="text-slate-300">
                          &nbsp;&nbsp;-H "Authorization: Bearer {apiKeys[0]?.key || "ff_live_static_fallback_test_token"}" \
                        </p>
                        <p className="text-slate-300">
                          &nbsp;&nbsp;-d '{"{"} "image": "base64_visual_asset" {"}"}'
                        </p>
                      </div>

                      {/* Simulator logging active state progress */}
                      {isSimulatingRequest && (
                        <p className="text-teal-400 animate-pulse">// Sending headers & image metadata block stream, awaiting backend...</p>
                      )}

                      {/* Display response payload JSON output */}
                      {lastApiSimulationResponse && (
                        <div className="space-y-1">
                          <p className="text-emerald-400">// HTTP/1.1 200 OK Response:</p>
                          <pre className="text-slate-300 select-all font-mono leading-relaxed">{lastApiSimulationResponse}</pre>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Endpoint documentation tables */}
                  <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 text-xs space-y-2 text-slate-400 font-sans">
                    <p className="font-semibold text-slate-300">Developer Documentation Summary:</p>
                    <p>Endpoint URL: <code className="text-teal-400 font-mono">/api/v1/detect</code></p>
                    <p>Header parameter required: <code className="text-indigo-400 font-mono">Authorization: Bearer &lt;YOUR_API_TOKEN&gt;</code></p>
                    <p>Method: <span className="text-teal-500 font-bold">POST</span></p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: ADMIN PANEL */}
          {activeTab === "admin" && (
            <div className="max-w-5xl mx-auto space-y-8">
              <div>
                <h2 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-2">
                  <Activity className="h-6 w-6 text-teal-400" />
                  Analytics Management & Monitor Controls
                </h2>
                <p className="text-sm text-slate-400">Track client requests, total system scans, popular font directories, and audit live server requests.</p>
              </div>

              {/* Quick stats panel counter summaries */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">TOTAL SCAN LOGS</span>
                  <div className="text-2xl font-extrabold text-white mt-1">{adminStats.totalScans}</div>
                  <p className="text-[10px] text-teal-400 mt-1 uppercase font-semibold">↑ 12% This month</p>
                </div>

                <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">ACCURACY SCORE</span>
                  <div className="text-2xl font-extrabold text-emerald-400 mt-1">{adminStats.accuracyRating}%</div>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Gemini 3.5 Flash Model</p>
                </div>

                <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">AVG MATCH MS</span>
                  <div className="text-2xl font-extrabold text-indigo-400 mt-1">{adminStats.avgLatency}ms</div>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Optimal OCR performance</p>
                </div>

                <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">API CREDENTIAL LOGS</span>
                  <div className="text-2xl font-extrabold text-white mt-1">{adminStats.apiRequestsCount}</div>
                  <p className="text-[10px] text-indigo-400 mt-1 uppercase font-semibold">Across 2 Client Keys</p>
                </div>

                <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800 col-span-2 md:col-span-1">
                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">SERVER UPTIME</span>
                  <div className="text-2xl font-extrabold text-teal-400 mt-1">{adminStats.serverUptime}</div>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Active port 3000</p>
                </div>
              </div>

              {/* RHS Splits views admin table content and audit logs layout */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                
                {/* LHS Table: Permissions and client list */}
                <div className="xl:col-span-7 bg-slate-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                  <h3 className="font-display font-bold text-slate-200 text-sm flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-indigo-400" /> Active System Client Registrations
                  </h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-850 font-mono">
                        <tr>
                          <th className="p-3">Client Email Address</th>
                          <th className="p-3">All Scans</th>
                          <th className="p-3">Plan Clearance</th>
                          <th className="p-3 text-right">Activity Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {adminUsers.map((user) => (
                          <tr key={user.email}>
                            <td className="p-3 font-semibold text-slate-200">{user.email}</td>
                            <td className="p-3 font-mono">{user.scans} scans</td>
                            <td className="p-3">
                              <span className="bg-slate-900 border border-slate-850 px-2.5 py-1 rounded text-[10px] font-bold text-amber-300">
                                {user.permission}
                              </span>
                            </td>
                            <td className="p-3 text-right text-teal-400 font-semibold">{user.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* RHS Table: Audit Log stream terminal list */}
                <div className="xl:col-span-5 bg-slate-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                  <h3 className="font-display font-bold text-slate-200 text-sm flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-teal-400 animate-pulse" /> Sandbox Request Logs (Simulated)
                  </h3>

                  <div className="space-y-2.5 font-mono text-[11px]">
                    <div className="flex items-center justify-between text-slate-500 bg-slate-900/60 p-2 rounded-lg text-[10px]">
                      <span>TIMESTAMP</span>
                      <span>ENDPOINT ROUTE</span>
                      <span>LATENCY</span>
                    </div>
                    {apiLogs.map((log, idx) => (
                      <div key={idx} className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between">
                        <span className="text-slate-500">{log.timestamp}</span>
                        <span className="text-slate-300 font-bold">{log.endpoint}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-indigo-400">{log.responseTime}ms</span>
                          <span className="bg-emerald-900/30 text-emerald-400 border border-emerald-800/40 px-1.5 py-0.5 rounded text-[9.5px] font-bold">200 OK</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-[10px] text-slate-500 font-sans leading-relaxed pt-2 border-t border-slate-900 text-center">
                    Audits are refreshed and collected locally on actions. Endpoint authentication matches simulated scopes.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Styled platform footer block */}
      <footer className="border-t border-slate-850 bg-slate-950/90 py-4 px-6 text-center text-[11px] text-slate-500 tracking-wide">
        <div className="max-w-4xl mx-auto flex justify-center items-center">
          <p>© 2026 FontFinder AI</p>
        </div>
      </footer>
    </div>
  );
}
