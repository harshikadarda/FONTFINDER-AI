# FONTFINDER-AI
FontFinder AI is an intelligent, side-by-side typography comparison and font matching workstation built for designers, developers, and typography enthusiasts. At its core, the platform features an advanced optical text and font detection engine that lets users upload graphic files, logos.
# AI Powered Typography Finder

The **AI Powered Typography Finder** (FontFinder AI) is an advanced, full-stack visual analysis application designed to identify, categorize, and preview typography patterns from raw images, designs, logos, or screenshots. Powered by custom server-side Google Gemini visual-intelligence models, it instantly parses uploading or camera-scanned documents to perform high-fidelity optical character recognition (OCR), isolate individual font regions, map precise typeface metrics (such as weight, serif alignment, and relative x-height), and pair them with exact or high-similarity Google Font alternatives. Built with fluid, modern animations and a robust dual-view Comparison Lab, the application provides designers and developers with an immersive utility to test letterform geometries, evaluate side-by-side spacing flow, and review full optical scan logs in real-time.

### Live Working Application
You can preview and test the live production application here:
👉 **[AI Powered Typography Finder Live Link](https://ais-pre-ki22bwojz3ngzs4zwdgvea-840660729846.asia-southeast1.run.app)**

---

## 🛠️ Tech Stack & Tools Used

The application utilizes a robust, performance-optimized, and type-safe modern full-stack development environment:

### Core Frameworks & Runtime
* **React 19 & TypeScript**: Powers a fast, declarative component-based reactive user interface with strict compile-time type checking.
* **Vite 6**: Functions as the next-generation frontend toolchain to provide ultra-fast modular builds.
* **Node.js & Express**: Drives the backend server architecture, managing secure, server-side APIs and routing.
* **Esbuild & Tsx**: Packages the TypeScript backend cleanly into a optimized standalone bundle (`dist/server.cjs`) for containerized execution.

### AI & Typography Intelligence
* **Google GenAI SDK (`@google/genai`)**: Interacts directly with advanced server-side Gemini models to classify visual assets, read embedded layout details, map spatial bounding boxes, and match typography properties.
* **Google Fonts API Integration**: Dynamically injects and renders identified Google Font files inside the browser client without requiring local installation.

### UI Styling & Animations
* **Tailwind CSS v4**: Serves as the utility-first CSS engine, enabling beautiful, responsive layouts, spacious negative padding, and custom premium palettes without external stylesheet overhead.
* **Motion (`motion/react`)**: Implements hardware-accelerated micro-interactions, spring-physics page transitions, and elegant fading animations.
* **Lucide React**: Provides simple, clean vector icon guides throughout the dashboards and sidebars.
