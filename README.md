# AgriAI Pro v4.6 — Autonomous Agronomic OS & Digital Twin

AgriAI Pro v4.6 is a professional, modular, full-stack agricultural technology platform built around a **Raspberry Pi 4 Central Computing & Communication Gateway** with USB-connected **Arduino Uno** and **Arduino Mega 2560** microcontrollers, closed-loop autonomous agronomic actuation algorithms, an interactive WebGL 3D Farm Studio (Minecraft / Tinkercad style), multi-farm management with IndexedDB persistence, multimodal Google Gemini AI plant health diagnostics, a comprehensive 171-crop database, and predictive soil moisture depletion analytics.

---

## 1. Key Completed Upgrades & Platform Features

### 🧪 1. Bidirectional Simulation Mode & Live Hardware Isolation
- **Instant Mode Switching**: Switch freely between **Simulation Data Mode** (synthetic drift, scenario testing, editable sliders) and **Live Hardware Mode** (physical Raspberry Pi 4 + Arduino Uno/Mega USB telemetry, drift completely halted, hardware offline warning banner).
- **Persistent State**: The operating mode is saved to `localStorage` (`agri_simulation_mode`) and preserved across page reloads.
- **Strict Data Provenance**: Every metric card unambiguously displays its origin tag:
  - `⚡ REAL HARDWARE DATA` (from verified microcontroller serial/WiFi stream)
  - `🧪 SIMULATED DATA` (from deterministic software engine)
  - `⭕ UNAVAILABLE DATA` (when in Live Hardware mode with no physical hardware connected)
- **Actuator Hardware Protection**: In simulation mode, physical microcontroller relay firing is blocked in software to prevent accidental dry-pumping or chemical overdosing.

### 🌿 2. Master 171-Crop Library & Sowing Calendar
- **171 Total Cultivars**: 121 vegetables + 50 field crops (Cereals & Millets, Pulses, Oilseeds, Cash & Fiber, Fodder & Green Manure).
- **Photographic Imagery**: High-resolution agricultural photography for all crops with category fallbacks.
- **Dynamic Category Chips**: Real-time counts on filter chips (`All (171)`, `Cereals (8)`, `Pulses (8)`, `Oilseeds (7)`, etc.).
- **Multi-Parameter Filtering**: Filter by category, water requirement (Low, Moderate, High), season (Kharif, Rabi, Zaid, Year-round), country, and sowing month.
- **Modal Agronomic Guide**: Complete guide modal displaying soil prep, sun requirements, 12-month calendar matrix, pest deterrence, and companion planting.
- **1-Click AI Retuning**: Click **"Apply to AI"** on any crop to immediately retune all irrigation thresholds, soil acidity targets, and NPK dosing setpoints.

### 🏗️ 3. Minecraft / Tinkercad-Style 3D Farm Studio
- **Interactive Workplane**: 120m ground plane with configurable snap-to-grid (`1m`, `2m`, `5m`, or `Off/Free`).
- **5-Category Building Palette Dock**:
  1. *Terrain & Beds*: Soil Voxel, Grass Voxel, Tilled Furrow Bed, Raised Planting Bed, Water Canal/Trench, Gravel Path, Boundary Fence.
  2. *Crops & Flora*: Wheat Field patch, Corn Stalk row, Tomato Trellis, Rice Paddy terrace, Potato Mound, Fruit Tree, Berry Shrub.
  3. *Irrigation & Hydraulics*: Water Storage Tank (translucent reservoir with level indicator), Submersible Pump, Drip Pipe segment, Solenoid Valve, Sprinkler Head.
  4. *Structures*: Polyhouse Greenhouse, Tool Shed, Shade Net Canopy.
  5. *IoT Sensors*: Dual-MCU IoT Mast (with solar panel and antenna), Soil Moisture Probe, Weather Anemometer.
- **Creative Building Tools**:
  - 🖱️ **Select / Inspect Tool**: Click any 3D object to highlight it with a wireframe box and open the floating Properties & Telemetry Drawer.
  - ➕ **Place Tool**: Hover mouse over ground to view snapped ghost placement preview; click to build.
  - 🔄 **Rotate 90°** (`R` key): Rotate selected object on the Y-axis.
  - 📋 **Duplicate** (`Ctrl+D`): Clone selected item offset by the grid snap step.
  - 🗑️ **Delete** (`Del` or `Backspace`): Remove selected item.
  - ↩️ **Undo** (`Ctrl+Z`) & ↪️ **Redo** (`Ctrl+Y`): Step-by-step history stack.
  - 📐 **Camera Presets**: Isometric Perspective Orbit, Top-Down Bird's Eye Map, Front View, Side View.
  - 💧 **Simulate Irrigation Flow**: Animates water wave pulses through drip pipes and raises soil moisture by +5% with real-time green/amber/blue color shifts.
  - 💾 **Save Layout**: Persists layout per active farm in IndexedDB / localStorage.

### 🤖 4. Lightning-Fast Gemini AI Assistant & Crop Doctor
- **Sub-2-Second Latency**: Optimized backend integration with `gemini-3.1-flash-lite`, returning verified agronomic responses in ~1.2s.
- **Zero-Dependency Local Fallback**: Seamless fallback to the built-in local agronomic rule engine if offline or on network error.
- **Strict Anti-Hallucination Grounding**: Context includes only verified dashboard telemetry, active crop parameters, and real weather data.
- **AI Crop Doctor**: Camera viewfinder snapshot or photo upload to diagnose plant pathologies, pathogen identification, and organic remediation remedies.

### 🧭 5. Resilient Navigation & Zero Blank Pages
- All 19 navigation views have complete markup, fallbacks, and rendering routines.
- Inner tab containers (`tab-content-crops`, `tab-content-field`, `tab-content-hardware`) are fully unblocked.
- Offline baseline data ensures Weather Intelligence, Growth Tracker, and Alerts render rich content even before network calls finish.

---

## 2. Directory Structure

```
AgriAI-Pro/
├── index.html                   # Master single-page app (19 responsive sections)
├── package.json                 # Project configuration
├── .env                         # Server environment (GEMINI_API_KEY, GEMINI_MODEL)
├── .env.example                 # Environment template
├── .gitignore                   # Git exclusions
├── README.md                    # Platform documentation
├── css/
│   ├── 3d-farm.css              # Farm Studio 3D canvas, dock & toolbar styles
│   ├── agribot.css              # AgriBot floating chat panel & speech UI
│   ├── animations.css           # Hardware relay clicks, pulse glow, transitions
│   ├── cards.css                # Polished glassmorphism cards & metric badges
│   ├── custom-themes.css        # Dark / Light theme variables
│   ├── layout.css               # Responsive sidebar, drawer & grid layouts
│   ├── style.css                # Base stylesheet
│   └── widgets.css              # Customizer widget layout
├── js/
│   ├── data-integrity.js        # Early global appState & provenance tagging
│   ├── storage.js               # IndexedDB farm & telemetry store
│   ├── api.js                   # Gemini backend client with timeouts
│   ├── crop-database.js         # 171-crop database, photos, filters, guides
│   ├── sensors.js               # Dashboard cards, sparklines, gauges & provenance
│   ├── esp32.js                 # Web Serial API & Pi 4 Gateway WebSocket protocol
│   ├── irrigation.js            # Closed-loop autonomous dosing & soak timers
│   ├── simulation.js            # Bidirectional simulation engine & scenarios
│   ├── farm-manager.js          # Multi-farm CRUD & switching
│   ├── disease-detection.js     # Multimodal AI Crop Doctor (Camera/File)
│   ├── farm-3d.js               # Interactive Minecraft/Tinkercad 3D Farm Studio
│   ├── dashboard.js             # Target display updates & history snapshots
│   ├── dashboard-customization.js # Drag/toggle dashboard widgets
│   ├── theme-gallery.js         # Blogger-style 19-theme gallery & visual customizer
│   ├── analytics.js             # Chart.js telemetry trends & CSV exports
│   ├── weather.js               # Open-Meteo weather intelligence & frost warnings
│   ├── predictions.js           # Soil moisture evapotranspiration decay forecast
│   ├── growth-tracker.js        # Stage timeline & harvest countdown
│   ├── alerts.js                # Safety lockout & nutrient stress alerts
│   ├── voice-assistant.js       # Web Speech API speech-to-text
│   ├── agri-bot.js              # Conversational assistant (Gemini + Local rule)
│   ├── navigation.js            # 20-section routing & sidebar controls
│   └── app.js                   # Application bootstrap & 1s heartbeat loop
└── server/
    ├── server.py                # Fast Python ThreadingHTTPServer (reverse DNS bypassed)
    └── server.js                # Optional Node.js Express server
```

---

## 3. Dashboard Template Gallery & Visual Customisation

AgriAI Pro v4.5 features a complete Blogger/Wix-style **Theme & Template Gallery** (`section-templates`) with 19 genuinely distinct agricultural dashboard designs:

### Theme Categories:
1. **Solid Colour Templates (5)**:
   - *Nordic White & Field Green*: Minimalist white aesthetic with emerald accents and high-contrast typography.
   - *Charcoal & Vivid Emerald*: Substantial dark slate panels with luminescent green buttons.
   - *Oceanic Deep Navy & Sapphire*: Maritime navy backdrop with electric cyan telemetry.
   - *Organic Linen & Forest Pine*: Organic warm parchment and earth-toned pine panels.
   - *Imperial Obsidian & Sovereign Gold*: Deep black obsidian with metallic gold accents.
2. **Gradient Templates (4)**:
   - *Emerald Aurora Borealis*: Atmospheric polar twilight green-to-slate gradient.
   - *Oceanic Teal & Electric Cyan*: Deep undersea blue-to-teal cybernetic gradient.
   - *Golden Harvest Twilight*: Evocative sunset with violet twilight horizons and warm orange buttons.
   - *Modern Morning Mist & Sage*: Atmospheric dawn mist flowing into slate and sage green.
3. **Graphic & Pattern-Based Templates (3)**:
   - *Precision CAD Agri-Grid*: Blueprint grid with coordinate subdivisions and monospace CAD font.
   - *Botanical Leaf Structure*: Organic chlorophyll cell motif with deep foliage tones.
   - *Agronomic Honeycomb Matrix*: Hexagonal cell telemetry overlay reminiscent of soil porous matrices.
4. **Photography-Based Templates (4)**:
   - *Golden Wheat Sunset Landscape*: Full-bleed golden hour landscape photography of ripe cereal fields.
   - *Automated Hydroponic Polyhouse*: Modern greenhouse architecture with automated LED arrays.
   - *Fertile Loam Soil & Seedling*: Macro focus photography of rich organic topsoil and young sprouts.
   - *Drone Aerial Pivot Irrigation*: High-altitude drone photography of circular pivot irrigation fields.
5. **Premium Dark Templates (3)**:
   - *Midnight Obsidian Glassmorphism*: Deep obsidian neutrals, frosted 20px blur glass panels, and vibrant emerald accents.
   - *Carbon Matrix & Electric Cyan*: Aerospace carbon weave with high-voltage cyan glow.
   - *Midnight Canopy & Luminescent Lime*: Ultra-deep forest canopy backdrop with luminescent lime accents.

### Visual Customizer Studio:
- **Interactive Live Previews**: Mini-dashboard visual representations of the actual dashboard layout.
- **Preview Mode**: One-click preview with a sticky banner showing "Apply Theme" and "Cancel Preview".
- **Color Token Customizer**: HTML5 color pickers for primary, secondary, alert accents, and background colors.
- **Dimming Contrast Overlay Slider (0%–95%)**: Guarantees high-contrast WCAG readability of all sensor metrics over photographic backgrounds.
- **Curated Background Presets & Custom File Upload**: Upload personal aerial or greenhouse photography stored locally.
- **Typography & Font Scales**: Modern Sans, Technical Monospace, Editorial Serif, and Agronomic Clean.
- **Card Spacing Density & Corner Curvature**: Compact, Comfortable, Spacious density options with Sharp to Pill curvature.
- **Import / Export Theme JSON**: Export bespoke configurations as JSON and share across farming nodes.

---

## 4. Quick Start & Execution

### 1. Start the Backend Server
```bash
python server/server.py
```
*The server starts at `http://127.0.0.1:3000` with static asset delivery and Gemini proxying.*

### 2. Open the Application
Navigate to `http://127.0.0.1:3000` in any modern web browser (Edge, Chrome, Brave, Firefox).

---

## 5. Production Cloud Deployment (Public HTTPS URL)

AgriAI Pro v4.5 includes ready-to-use production descriptors for instant cloud deployment:

### Deployment Files Included:
- `Dockerfile`: Multi-stage Python 3.11 container with health check.
- `docker-compose.yml`: Local & production container compose spec.
- `Procfile`: PaaS web entrypoint (`web: python server/server.py`).
- `render.yaml`: Render 1-click infrastructure blueprint.
- `railway.json`: Railway Nixpacks deployment descriptor.
- `vercel.json`: Vercel SPA rewrite specification.

### 1-Click / Git Deployment on Render:
1. Push repository to GitHub.
2. In [Render Dashboard](https://dashboard.render.com/), create a new **Web Service**.
3. Select this repository. Set runtime to **Python**, build command to `pip install -r requirements.txt`, and start command to `python server/server.py`.
4. Under Environment Variables, add:
   - `GEMINI_API_KEY`: *(Your key from https://aistudio.google.com/)*
   - `GEMINI_MODEL`: `gemini-3.1-flash-lite`
5. Click **Create Web Service**. Render provisions a shareable HTTPS URL: `https://<your-service-name>.onrender.com`.

### Deploy with Docker:
```bash
docker build -t agriai-pro:v4.5 .
docker run -d -p 3000:3000 -e GEMINI_API_KEY="your_key" agriai-pro:v4.5
```

---

## 6. Hardware Connectivity Reference (Raspberry Pi 4 Central Architecture)

### Controller Topology & USB Serial Communication
- **Raspberry Pi 4**: Central computing, SQLite database, agronomic decision-making, and dashboard gateway.
- **Automatic Soil Maintenance**:
  - **Arduino Uno (`arduino_uno_soil`)**: Sensor acquisition → USB Serial → Raspberry Pi 4.
  - **Arduino Mega 2560 (`arduino_mega_soil`)**: Relay & actuator control ← USB Serial ← Raspberry Pi 4 (`D4–D8` relays).
- **Farm Animal Rescue**:
  - **Arduino Uno (`arduino_uno_animal_rescue`)**: Local sensing, decision logic, and servo control → USB Serial → Raspberry Pi 4.
- **Farm Security**:
  - **Arduino Uno (`arduino_uno_farm_security`)**: Local motion detection, environmental monitoring, voice playback, and bulb control → USB Serial → Raspberry Pi 4.
- **Stable Controller Identification**: Ports are resolved dynamically via `/dev/serial/by-id/`, USB hardware serial numbers, `server/controller_map.json`, or `IDENTIFY` serial handshake rather than assuming `/dev/ttyUSB0` or `/dev/ttyACM0` never change.

### Arduino Mega 2560 / Soil Uno Pinout Reference
- **Pin D2**: Float switch (Water Supply Tank empty interlock)
- **Pin D4**: Relay 1 — Main Irrigation Water Pump
- **Pin D5**: Relay 2 — High-Yield Nitrogen (N) Dosing Pump
- **Pin D6**: Relay 3 — High-Yield Phosphorus (P) Dosing Pump
- **Pin D7**: Relay 4 — High-Yield Potassium (K) Dosing Pump
- **Pin D8**: Relay 5 — Lime (CaCO3) Neutralization Solenoid Valve
- **Pin A0**: Capacitive Soil Moisture Sensor (Analog: 0–1023)
- **Pin A1**: Analog Rain Sensor (Precipitation threshold: >15%)
- **Pin A2**: Soil pH Glass Electrode (0–14 pH)


## 7. Unified Global Design System & Dashboard Studio

AgriAI Pro v4.6 unifies styling across the Public Landing Page, Authentication flows, Live Dashboard, Crop Lab, Soil Intelligence, Irrigation, Weather, AgriBot, 3D Farm Twin, Smart Village OS, Reports, and Settings through central CSS custom properties (`css/design-system.css`) and `AgriTheme` (`js/design-system.js`).

### Six Master Visual Themes
1. **Agri Emerald** (Dark) — Deep emerald forest surfaces, frosted glassmorphism & lime highlights.
2. **Natural Earth** (Light) — Warm loam beige, forest olive & sage agricultural contrast.
3. **Minimal Comfort** (Light) — Botanical off-white, teal accents & generous spacing.
4. **Midnight Farm OS** (Dark) — Low-glare nocturnal command console for automated polyhouses.
5. **Premium Glass** (Dark) — High-blur frosted layers over terraced agricultural landscapes.
6. **Scientific Intelligence** (Dark) — Precision GIS cyan contours & compact tabular density.

### Dashboard Studio & Presets (`js/dashboard-customization.js`, `js/widgets.js`)
- **Six Ready-Made Presets**: *Smart Farmer*, *Scientific Research*, *Automation Control*, *Premium Natural*, *Smart Village*, and *Minimal Comfort* synchronize both visual theme and tailored widget configurations.
- **Drag-and-Drop Builder**: Toggle *Edit Layout* on the dashboard or open *Dashboard Studio* to drag-reorder widgets, resize 12-column spans, pick modules across 7 categories, save/rename/duplicate/delete named workspace layouts, and restore defaults.

---

## 8. Google Authentication & Server-Side RBAC Setup

All workspace routes (`Dashboard`, `Crops`, `Soil`, `Irrigation`, `Weather`, `AgriBot`, `Crop Doctor`, `Farm Studio`, `Smart Village`, `Reports`, `Settings`) are protected behind genuine Google authentication (`server/auth.py`, `js/auth.js`), while Landing, About, Public Features, Sign In, and Sign Up remain publicly accessible.

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Create an OAuth 2.0 Web Client in **Google Cloud Console -> APIs & Services -> Credentials**:
   - **Authorized JavaScript origins**: `http://localhost:3000` (and your production HTTPS origin)
   - **Authorized redirect URIs**: `http://localhost:3000/api/auth/google/callback` (and your production callback)
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, and a strong random `AUTH_SESSION_SECRET` inside `.env`.
4. **Role Security**: New Google accounts always receive `General User`. `Administrator`, `Farm Manager`, `Operator`, and `Researcher` privileges are never granted automatically on sign-up. Administrators manage roles inside `#section-settings` (`/api/admin/users/role`).

---

## 9. Gemini AI Configuration (`google-genai` SDK)

AgriAI Pro integrates Gemini exclusively server-side via the official `google-genai` Python SDK (`server/gemini_service.py`) using the Interactions API (`gemini-4-hydrogen` default).
1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Set `GEMINI_API_KEY` inside `.env` (never place keys in frontend JavaScript or Git commits).
3. Optional tuning in `.env`:
   - `GEMINI_MODEL=gemini-4-hydrogen`
   - `AI_RATE_LIMIT_PER_MIN=30`
   - `AGRIAI_REQUIRE_API_AUTH=true`

AI endpoints (`/api/chat`, `/api/diagnose`, `/api/report`, `/api/explain`, `/api/ai/insight`) enforce anti-hallucination system prompts so measured sensor data, simulated values, and AI-generated recommendations stay clearly separated.
