# 🏗️ Architecture & Workflow Diagrams

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                   Image Enhancement Evaluation                   │
│                                                                   │
│  ┌────────────────────┐              ┌────────────────────┐     │
│  │   Project A        │              │   Project B        │     │
│  │   (Baseline)       │              │   (Enhanced)       │     │
│  │                    │              │                    │     │
│  │  • HTML/CSS/JS     │              │  • Next.js/React   │     │
│  │  • Basic Upload    │              │  • Enhancement     │     │
│  │  • Single View     │              │  • A/B/A|B Views   │     │
│  │  • ~15KB           │              │  • ~250KB          │     │
│  └────────┬───────────┘              └────────┬───────────┘     │
│           │                                   │                  │
│           └───────────┬───────────────────────┘                  │
│                       │                                          │
│              ┌────────▼────────┐                                 │
│              │  Playwright     │                                 │
│              │  Test Suite     │                                 │
│              │                 │                                 │
│              │  • 15 Scenarios │                                 │
│              │  • JSON Results │                                 │
│              │  • Text Logs    │                                 │
│              └────────┬────────┘                                 │
│                       │                                          │
│              ┌────────▼────────┐                                 │
│              │ Compare Report  │                                 │
│              │  Generator      │                                 │
│              │                 │                                 │
│              │  Metrics &      │                                 │
│              │  Analysis       │                                 │
│              └─────────────────┘                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Project A Architecture (Baseline)

```
┌─────────────────────────────────────────────┐
│          Browser (Client-Side)              │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │        index.html               │       │
│  │  ┌──────────────────────────┐   │       │
│  │  │   Upload Button          │   │       │
│  │  │   <input type="file">    │   │       │
│  │  └──────────┬───────────────┘   │       │
│  │             │                    │       │
│  │  ┌──────────▼───────────────┐   │       │
│  │  │   script.js              │   │       │
│  │  │                          │   │       │
│  │  │  • File validation       │   │       │
│  │  │  • FileReader API        │   │       │
│  │  │  • Display logic         │   │       │
│  │  │  • Error handling        │   │       │
│  │  └──────────┬───────────────┘   │       │
│  │             │                    │       │
│  │  ┌──────────▼───────────────┐   │       │
│  │  │   Image Display          │   │       │
│  │  │   <img> element          │   │       │
│  │  └──────────────────────────┘   │       │
│  │                                  │       │
│  │  styles.css (Basic Styling)     │       │
│  └─────────────────────────────────┘       │
│                                             │
└─────────────────────────────────────────────┘

Server: Python HTTP Server (Static Files)
```

---

## Project B Architecture (Enhanced)

```
┌──────────────────────────────────────────────────────────────┐
│                    Browser (Client-Side)                     │
│                                                              │
│  ┌────────────────────────────────────────────────────┐     │
│  │              pages/index.js (Main)                 │     │
│  │  ┌──────────────────────────────────────────┐     │     │
│  │  │        Component Hierarchy               │     │     │
│  │  │                                          │     │     │
│  │  │  ┌────────────────────────────┐         │     │     │
│  │  │  │    UploadPanel             │         │     │     │
│  │  │  │  • File input              │         │     │     │
│  │  │  │  • Validation              │         │     │     │
│  │  │  │  • Progress bar            │         │     │     │
│  │  │  └──────────┬─────────────────┘         │     │     │
│  │  │             │ onUpload(file)            │     │     │
│  │  │  ┌──────────▼─────────────────┐         │     │     │
│  │  │  │    Main Page State         │         │     │     │
│  │  │  │  • originalImage            │         │     │     │
│  │  │  │  • enhancedImage            │         │     │     │
│  │  │  │  • viewMode (A/B/A|B)      │         │     │     │
│  │  │  │  • isLoading                │         │     │     │
│  │  │  │  • error                    │         │     │     │
│  │  │  └──────────┬─────────────────┘         │     │     │
│  │  │             │                            │     │     │
│  │  │  ┌──────────▼─────────────────┐         │     │     │
│  │  │  │  imageEnhancement.js       │         │     │     │
│  │  │  │  • Canvas API              │         │     │     │
│  │  │  │  • Brightness/Contrast     │         │     │     │
│  │  │  │  • Saturation              │         │     │     │
│  │  │  │  • Sharpening              │         │     │     │
│  │  │  └──────────┬─────────────────┘         │     │     │
│  │  │             │ enhanced data             │     │     │
│  │  │  ┌──────────▼─────────────────┐         │     │     │
│  │  │  │    ControlPanel            │         │     │     │
│  │  │  │  • View mode buttons       │         │     │     │
│  │  │  │  • A / B / A|B             │         │     │     │
│  │  │  └──────────┬─────────────────┘         │     │     │
│  │  │             │ onViewChange(mode)        │     │     │
│  │  │  ┌──────────▼─────────────────┐         │     │     │
│  │  │  │    ResultPanel             │         │     │     │
│  │  │  │  ┌───────────────────┐     │         │     │     │
│  │  │  │  │ If viewMode=A     │     │         │     │     │
│  │  │  │  │ Show original     │     │         │     │     │
│  │  │  │  └───────────────────┘     │         │     │     │
│  │  │  │  ┌───────────────────┐     │         │     │     │
│  │  │  │  │ If viewMode=B     │     │         │     │     │
│  │  │  │  │ Show enhanced     │     │         │     │     │
│  │  │  │  └───────────────────┘     │         │     │     │
│  │  │  │  ┌───────────────────┐     │         │     │     │
│  │  │  │  │ If viewMode=A|B   │     │         │     │     │
│  │  │  │  │ ComparisonView    │     │         │     │     │
│  │  │  │  │  • Slider control │     │         │     │     │
│  │  │  │  │  • Clip-path mask │     │         │     │     │
│  │  │  │  └───────────────────┘     │         │     │     │
│  │  │  └────────────────────────────┘         │     │     │
│  │  └──────────────────────────────────────────┘     │     │
│  │                                                    │     │
│  │  Styling: Tailwind CSS (Utility Classes)          │     │
│  └────────────────────────────────────────────────────┘     │
│                                                              │
└──────────────────────────────────────────────────────────────┘

Server: Next.js Dev Server (React SSR/SSG)
```

---

## Image Enhancement Pipeline

```
┌──────────────┐
│ User uploads │
│  image file  │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ File validation  │
│ • Type check     │
│ • Size check     │
└──────┬───────────┘
       │ Valid
       ▼
┌──────────────────┐
│  FileReader API  │
│  Read as DataURL │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Load as Image   │
│  Check corrupt   │
└──────┬───────────┘
       │ OK
       ▼
┌──────────────────┐     ┌─────────────────────────┐
│ Store original   │────▶│ Display original (A)    │
└──────┬───────────┘     └─────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│     Enhancement Pipeline             │
│  ┌────────────────────────────┐      │
│  │ 1. Create Canvas           │      │
│  │ 2. Draw image              │      │
│  │ 3. Get pixel data          │      │
│  └────────┬───────────────────┘      │
│           ▼                          │
│  ┌────────────────────────────┐      │
│  │ 4. Apply Brightness (+10%) │      │
│  │ 5. Apply Contrast (+15%)   │      │
│  └────────┬───────────────────┘      │
│           ▼                          │
│  ┌────────────────────────────┐      │
│  │ 6. Apply Saturation (+20%) │      │
│  └────────┬───────────────────┘      │
│           ▼                          │
│  ┌────────────────────────────┐      │
│  │ 7. Apply Sharpening        │      │
│  │    (Convolution kernel)    │      │
│  └────────┬───────────────────┘      │
│           ▼                          │
│  ┌────────────────────────────┐      │
│  │ 8. Export to DataURL       │      │
│  └────────┬───────────────────┘      │
└───────────┼──────────────────────────┘
            │
            ▼
    ┌───────────────┐
    │ Store enhanced│
    │    image      │
    └───────┬───────┘
            │
            ▼
    ┌───────────────────────┐
    │ Enable view controls  │
    │ • A (original)        │
    │ • B (enhanced)        │
    │ • A|B (comparison)    │
    └───────────────────────┘
```

---

## Comparison View (A|B) Implementation

```
┌────────────────────────────────────────────┐
│         Comparison Container               │
│                                            │
│  ┌──────────────────────────────────────┐ │
│  │      Enhanced Image (Background)     │ │
│  │  (Full width, always visible)        │ │
│  └──────────────────────────────────────┘ │
│                                            │
│  ┌──────────────────────────────────────┐ │
│  │   Original Image (Overlay)           │ │
│  │   clip-path: inset(0 X% 0 0)        │ │
│  │   (Clipped based on slider position) │ │
│  └──────────────────────────────────────┘ │
│                    ▲                       │
│                    │                       │
│         ┌──────────┴──────────┐           │
│         │   Slider Handle     │           │
│         │   position: X%      │           │
│         │   • Draggable       │           │
│         │   • Keyboard ←→     │           │
│         │   • Touch support   │           │
│         └─────────────────────┘           │
│                                            │
└────────────────────────────────────────────┘

Effect: Reveals original on left, enhanced on right
        Slider moves to adjust reveal percentage
```

---

## Test Execution Flow

```
┌────────────────────┐
│   run_all.sh       │
│  (Master script)   │
└─────────┬──────────┘
          │
          ├───────────────────┐
          │                   │
          ▼                   ▼
┌──────────────────┐  ┌──────────────────┐
│  Project A       │  │  Project B       │
│  run_tests.sh    │  │  run_tests.sh    │
└─────────┬────────┘  └─────────┬────────┘
          │                     │
          ▼                     ▼
    ┌──────────┐          ┌──────────┐
    │ Install  │          │ Install  │
    │   deps   │          │   deps   │
    └────┬─────┘          └────┬─────┘
         │                     │
         ▼                     ▼
    ┌──────────┐          ┌──────────┐
    │  Start   │          │  Build   │
    │  HTTP    │          │ Next.js  │
    │  server  │          └────┬─────┘
    └────┬─────┘               │
         │                     ▼
         │                ┌──────────┐
         │                │  Start   │
         │                │   dev    │
         │                │  server  │
         │                └────┬─────┘
         │                     │
         ▼                     ▼
    ┌──────────┐          ┌──────────┐
    │ Wait for │          │ Wait for │
    │  ready   │          │  ready   │
    └────┬─────┘          └────┬─────┘
         │                     │
         ▼                     ▼
    ┌──────────┐          ┌──────────┐
    │   Run    │          │   Run    │
    │Playwright│          │Playwright│
    │  tests   │          │  tests   │
    └────┬─────┘          └────┬─────┘
         │                     │
         ▼                     ▼
    ┌──────────┐          ┌──────────┐
    │  Save    │          │  Save    │
    │ results_ │          │ results_ │
    │  pre     │          │  post    │
    └────┬─────┘          └────┬─────┘
         │                     │
         ▼                     ▼
    ┌──────────┐          ┌──────────┐
    │Shutdown  │          │Shutdown  │
    │ server   │          │ server   │
    └────┬─────┘          └────┬─────┘
         │                     │
         └──────────┬──────────┘
                    │
                    ▼
            ┌────────────────┐
            │  Aggregate     │
            │  results/      │
            └───────┬────────┘
                    │
                    ▼
            ┌────────────────┐
            │ generate_      │
            │  report.js     │
            └───────┬────────┘
                    │
                    ▼
            ┌────────────────┐
            │  compare_      │
            │  report.md     │
            └────────────────┘
```

---

## Data Flow: Upload to Display

### Project A (Simple)
```
File → Validate → FileReader → Image → Display
       ↓
     Error → Show Message
```

### Project B (Complex)
```
File → Validate → FileReader → Load Image
       ↓                           ↓
     Error                      Check Valid
       ↓                           ↓
  Show Message                Store Original
                                   ↓
                            Enhance (Canvas)
                                   ↓
                              Store Enhanced
                                   ↓
                            Show View Controls
                                   ↓
                        User Selects View Mode
                                   ↓
                          ┌────────┴────────┐
                          ▼                 ▼                 ▼
                      Display A         Display B      Display A|B
                     (original)        (enhanced)     (comparison)
```

---

## State Management (Project B)

```
┌──────────────────────────────────────┐
│        Main Component State          │
│                                      │
│  originalImage: string | null        │
│  enhancedImage: string | null        │
│  viewMode: 'A' | 'B' | 'A|B'        │
│  isLoading: boolean                  │
│  error: string | null                │
│  uploadProgress: number (0-100)      │
└──────────────────────────────────────┘
         │
         ├─────────────────┐
         ▼                 ▼
    UploadPanel       ControlPanel
    • isLoading       • viewMode
    • error           • onViewChange
    • onUpload        
         │                 │
         └────────┬────────┘
                  ▼
             ResultPanel
             • originalImage
             • enhancedImage
             • viewMode
             • isLoading
             • error
                  │
                  └──→ ComparisonView
                       (if viewMode === 'A|B')
```

---

## File Structure Visualization

```
chatWorkspace/
│
├── 📄 README.md                    ← Start here
├── 📄 QUICK_START.md               ← Quick reference
├── 📄 IMPLEMENTATION_SUMMARY.md    ← Complete overview
├── 📄 ARCHITECTURE.md              ← This file
├── 📄 test_scenarios.json          ← Test definitions
├── 🔧 run_all.sh                   ← Run everything
├── 🔧 generate_report.js           ← Report generator
├── 📊 compare_report.md            ← Generated output
│
├── 📁 results/                     ← Test outputs
│   ├── results_pre.json
│   ├── results_post.json
│   ├── log_pre.txt
│   └── log_post.txt
│
├── 📁 Project_A_BaselineImagePanel/
│   ├── 📄 README.md
│   ├── 🔧 setup.sh / setup.ps1
│   ├── 🔧 run_tests.sh
│   ├── 🌐 index.html              ← Main page
│   ├── 🎨 styles.css              ← Styling
│   ├── ⚙️ script.js               ← Logic
│   ├── 📦 package.json
│   ├── ⚙️ playwright.config.js
│   ├── 📁 tests/
│   │   └── 🧪 image-panel.spec.js
│   ├── 📁 results/
│   └── 📁 logs/
│
└── 📁 Project_B_ImprovedImageEnhancementPanel/
    ├── 📄 README.md
    ├── 🔧 setup.sh / setup.ps1
    ├── 🔧 run_tests.sh
    ├── 📦 package.json
    ├── ⚙️ next.config.js
    ├── ⚙️ tailwind.config.js
    ├── ⚙️ playwright.config.js
    ├── 📁 pages/
    │   ├── _app.js
    │   ├── _document.js
    │   └── 🌐 index.js            ← Main page
    ├── 📁 components/
    │   ├── ⚛️ UploadPanel.js
    │   ├── ⚛️ ControlPanel.js
    │   ├── ⚛️ ResultPanel.js
    │   └── ⚛️ ComparisonView.js
    ├── 📁 utils/
    │   └── 🖼️ imageEnhancement.js  ← Processing
    ├── 📁 styles/
    │   └── 🎨 globals.css
    ├── 📁 tests/
    │   └── 🧪 image-enhancement.spec.js
    ├── 📁 results/
    └── 📁 logs/
```

---

## Technology Stack Comparison

### Project A Stack
```
┌─────────────────────┐
│     Frontend        │
│  ┌───────────────┐  │
│  │ HTML5         │  │
│  │ CSS3          │  │
│  │ JavaScript    │  │
│  │ ES6+          │  │
│  └───────────────┘  │
└─────────────────────┘
         ↓
┌─────────────────────┐
│    Server           │
│  ┌───────────────┐  │
│  │ Python        │  │
│  │ http.server   │  │
│  │ (Static)      │  │
│  └───────────────┘  │
└─────────────────────┘
         ↓
┌─────────────────────┐
│    Testing          │
│  ┌───────────────┐  │
│  │ Playwright    │  │
│  │ Chromium      │  │
│  └───────────────┘  │
└─────────────────────┘
```

### Project B Stack
```
┌─────────────────────┐
│     Frontend        │
│  ┌───────────────┐  │
│  │ React 18      │  │
│  │ Next.js 14    │  │
│  │ Tailwind CSS  │  │
│  └───────────────┘  │
└─────────────────────┘
         ↓
┌─────────────────────┐
│    Server           │
│  ┌───────────────┐  │
│  │ Next.js       │  │
│  │ Dev Server    │  │
│  │ (SSR/SSG)     │  │
│  └───────────────┘  │
└─────────────────────┘
         ↓
┌─────────────────────┐
│   Processing        │
│  ┌───────────────┐  │
│  │ Canvas API    │  │
│  │ Client-side   │  │
│  └───────────────┘  │
└─────────────────────┘
         ↓
┌─────────────────────┐
│    Testing          │
│  ┌───────────────┐  │
│  │ Playwright    │  │
│  │ Chromium      │  │
│  └───────────────┘  │
└─────────────────────┘
```

---

This architecture demonstrates a clear progression from a simple static application to a sophisticated modern web app with comprehensive features and testing.
