/**
 * AgriAI Pro v4.6 - Interactive Farm Studio 3D & Digital Twin
 * Creative WebGL Agronomy & Digital Twin Builder powered by Three.js.
 * Enhanced Features:
 * - 9 Interactive Agronomic Data Layers (Moisture, Temp, pH, N, P, K, Sensors, Irrigation, Crops)
 * - 5 Camera Modes (Free Orbit, Top-Down Map, Field First-Person, Automated Tour, Fullscreen)
 * - Dynamic 512x512 Canvas Heatmap Ground Texture
 * - Field Agronomic Telemetry Inspection Dock linked to genuine platform state
 * - Environmental Sky Atmosphere & Foliage Wind Sway
 * - Performance Throttling for Lower-End GPUs (Visibility check, 60fps cap, shadow toggle)
 * - Full backward compatibility with 21-item building palette, snap grid, undo/redo, and persistence
 */

const FarmStudio = {
  container: null,
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  raycaster: null,
  mouse: null,
  groundPlane: null,
  gridHelper: null,
  sunLight: null,

  // Builder Engine State
  toolMode: "select", // "select" | "place"
  selectedPaletteItem: "raised_bed",
  gridSnap: 2, // in meters: 1, 2, 5, or 0 (free)
  activeCategory: "village",

  // 3D Scene Objects & History
  objects: [], // Array of placed items: { id, type, name, category, mesh, x, y, z, rotationY, properties }
  selectedObject: null,
  selectionBox: null,
  ghostMesh: null,
  isPlacing: false,

  undoStack: [],
  redoStack: [],

  // Digital Twin & Animation
  isIrrigatingAnimation: false,
  irrigationPulseTime: 0,
  animationId: null,
  isInitialized: false,

  // Camera & Mode State
  cameraMode: "free", // "free" | "top" | "field" | "tour"
  isFullscreen: false,
  tourTime: 0,
  tourWaypoints: [
    { pos: { x: -28, y: 14, z: -10 }, target: { x: -28, y: 2, z: -20 } }, // Water Reservoir
    { pos: { x: -10, y: 8, z: -2 },   target: { x: -10, y: 0, z: -10 } },  // Wheat Field
    { pos: { x: 0, y: 10, z: 12 },    target: { x: 0, y: 2, z: 0 } },      // Central IoT Mast
    { pos: { x: 14, y: 8, z: -2 },    target: { x: 14, y: 0, z: -10 } },   // Tomato Trellis
    { pos: { x: 16, y: 12, z: 22 },   target: { x: 18, y: 2, z: 14 } }     // Orchard Tree
  ],
  tourIndex: 0,

  // Interactive Agronomic Data Layers
  activeDataLayer: "none", // "none" | "moisture" | "temperature" | "ph" | "nitrogen" | "phosphorus" | "potassium" | "sensors" | "irrigation" | "crops"
  heatmapCanvas: null,
  heatmapTexture: null,
  defaultGroundMaterial: null,
  heatmapGroundMaterial: null,
  overlayGroup: null, // Dynamic 3D overlays (sensor rings, flow lines, crop health badges)

  // Performance Controls
  shadowsEnabled: true,
  lastFrameTime: 0,
  textures: {},
  _nightEmissives: [],

  getProceduralTexture(kind) {
    if (this.textures[kind]) return this.textures[kind];
    if (typeof document === "undefined") return null;

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    if (kind === "grass") {
      ctx.fillStyle = "#162d1e";
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1800; i++) {
        const x = (i * 73) % 256;
        const y = (i * 137) % 256;
        ctx.fillStyle = i % 3 === 0 ? "#1f422b" : i % 2 === 0 ? "#112418" : "#285134";
        ctx.fillRect(x, y, 2, 3);
      }
    } else if (kind === "road") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1500; i++) {
        const x = (i * 97) % 256;
        const y = (i * 53) % 256;
        ctx.fillStyle = i % 2 === 0 ? "#273549" : "#151f2e";
        ctx.fillRect(x, y, 2, 2);
      }
      // Dashed center line
      ctx.fillStyle = "#e2e8f0";
      for (let y = 16; y < 256; y += 64) {
        ctx.fillRect(124, y, 8, 34);
      }
    } else if (kind === "terracotta") {
      ctx.fillStyle = "#9a3412";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = "#7c2d12";
        ctx.fillRect(0, y, 256, 3);
        for (let x = (y % 32 === 0 ? 0 : 12); x < 256; x += 24) {
          ctx.fillStyle = "#c2410c";
          ctx.fillRect(x + 2, y + 3, 18, 11);
        }
      }
    } else if (kind === "plaster") {
      ctx.fillStyle = "#f1e8d6";
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        const x = (i * 67) % 256;
        const y = (i * 113) % 256;
        ctx.fillStyle = i % 2 === 0 ? "#e7dcc4" : "#f7f1e5";
        ctx.fillRect(x, y, 3, 2);
      }
    } else if (kind === "solar") {
      ctx.fillStyle = "#0b193d";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      for (let x = 0; x <= 256; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
      }
      for (let y = 0; y <= 256; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
      }
    } else if (kind === "soil") {
      ctx.fillStyle = "#3b2314";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 24) {
        ctx.fillStyle = "#2b180d";
        ctx.fillRect(0, y, 256, 6);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (kind === "grass") tex.repeat.set(16, 16);
    this.textures[kind] = tex;
    return tex;
  },
  targetFps: 60,

  // Object Type Definitions & Metadata
  catalog: {
    // 1. TERRAIN & SOIL
    soil_voxel: { name: "Soil Voxel (1m³)", category: "terrain", icon: "🟫", width: 1, length: 1, height: 1, desc: "Tilled organic loam soil block" },
    grass_voxel: { name: "Grass Turf (1m³)", category: "terrain", icon: "🟩", width: 1, length: 1, height: 1, desc: "Perennial pasture grass block" },
    furrow_bed: { name: "Tilled Furrow Bed", category: "terrain", icon: "🌾", width: 4, length: 2, height: 0.6, desc: "Plowed soil furrow for seed drilling" },
    raised_bed: { name: "Raised Planting Bed", category: "terrain", icon: "🪵", width: 5, length: 2, height: 0.8, desc: "Timber-framed raised bed for optimal root drainage" },
    water_canal: { name: "Water Canal / Furrow", category: "terrain", icon: "💧", width: 4, length: 1, height: 0.5, desc: "Stone-lined furrow for gravity irrigation" },
    pathway: { name: "Gravel Pathway", category: "terrain", icon: "🧱", width: 3, length: 1, height: 0.1, desc: "Crushed stone footpath between plots" },
    fence: { name: "Perimeter Fence", category: "terrain", icon: "🪵", width: 3, length: 0.3, height: 1.2, desc: "Post-and-rail wooden fence segment" },

    // 2. CROPS & FLORA
    wheat_plot: { name: "Wheat Field Plot", category: "crops", icon: "🌾", cropId: "wheat", width: 4, length: 3, height: 1.5, moisture: 58, desc: "Dense golden Triticum aestivum crop" },
    corn_row: { name: "Corn Stalk Row", category: "crops", icon: "🌽", cropId: "maize", width: 4, length: 2, height: 2.6, moisture: 62, desc: "Tall sweet corn stalks with yellow tassels" },
    tomato_trellis: { name: "Tomato Trellis", category: "crops", icon: "🍅", cropId: "tomato", width: 4, length: 1.5, height: 2.2, moisture: 65, desc: "Bamboo staked vines with ripe tomatoes" },
    rice_paddy: { name: "Rice Paddy Terrace", category: "crops", icon: "🌿", cropId: "rice", width: 4, length: 3, height: 0.8, moisture: 82, desc: "Flooded clay bed with emerald green shoots" },
    potato_mound: { name: "Potato Soil Mound", category: "crops", icon: "🥔", cropId: "potato", width: 3, length: 2, height: 0.9, moisture: 60, desc: "Hilled soil mounds for tuber bulking" },
    fruit_tree: { name: "Orchard Fruit Tree", category: "crops", icon: "🌳", width: 3, length: 3, height: 4.5, desc: "Cultivated apple/citrus tree with canopy" },
    shrub: { name: "Berry Bush / Shrub", category: "crops", icon: "🫐", width: 2, length: 2, height: 1.4, desc: "Low-lying perennial berry shrub" },

    // 3. IRRIGATION & HYDRAULICS
    water_tank: { name: "Water Storage Reservoir", category: "irrigation", icon: "🛢️", width: 4, length: 4, height: 5, level: 85, capacity: 5000, desc: "Rotomolded HDPE agricultural water reservoir" },
    pump_station: { name: "Submersible Pump Station", category: "irrigation", icon: "⚡", width: 2, length: 2, height: 1.5, desc: "Relay-switched 1HP high-pressure pump" },
    drip_pipe: { name: "Drip Irrigation Pipe", category: "irrigation", icon: "🔵", width: 4, length: 0.4, height: 0.3, desc: "Pressure-compensating emitter line" },
    solenoid_valve: { name: "Solenoid Valve Node", category: "irrigation", icon: "🔘", width: 1.2, length: 1.2, height: 1.2, desc: "12V DC solenoid actuator valve" },
    sprinkler: { name: "Impact Sprinkler Head", category: "irrigation", icon: "🚿", width: 1, length: 1, height: 1.8, desc: "360-degree rotary spray head" },

    // 4. STRUCTURES & SHELTERS
    polyhouse: { name: "Polyhouse Greenhouse", category: "structures", icon: "🏛️", width: 8, length: 6, height: 4, desc: "Galvanized arch frame with UV-diffused film" },
    tool_shed: { name: "Farmstead Tool Shed", category: "structures", icon: "🏚️", width: 4, length: 4, height: 3.5, desc: "Timber storage shed for field tools" },
    shade_net: { name: "Shade Net Canopy", category: "structures", icon: "⬛", width: 6, length: 6, height: 3.2, desc: "50% agro-shade net to reduce sunburn" },

    // 5. IOT & TELEMETRY
    iot_pole: { name: "Dual-MCU Telemetry Mast", category: "sensors", icon: "📡", width: 1.5, length: 1.5, height: 4.5, desc: "Solar powered Raspberry Pi 4 + Arduino Uno telemetry station" },
    soil_probe: { name: "LoRa Soil Moisture Probe", category: "sensors", icon: "📍", width: 0.8, length: 0.8, height: 1.2, desc: "Multi-depth capacitive moisture & NPK sensor" },
    anemometer: { name: "Weather Station Mast", category: "sensors", icon: "🌪️", width: 1.5, length: 1.5, height: 3.8, desc: "Wind velocity, solar radiation & rain gauge" },

    // 6. SMART VILLAGE ENERGY & BIO-COMPOSITE INFRASTRUCTURE
    solar_array: { name: "15 kWp Solar PV Microgrid Array", category: "energy", icon: "☀️", width: 8, length: 5, height: 2.5, desc: "Photovoltaic multi-panel array with MPPT microgrid inverter" },
    battery_storage: { name: "30 kWh LiFePO4 Battery Bank", category: "energy", icon: "🔋", width: 3, length: 2, height: 2.2, desc: "Lithium Iron Phosphate village energy storage system" },
    kratky_polyhouse: { name: "Kratky Hydroponics Polyhouse", category: "structures", icon: "🥬", width: 9, length: 6, height: 3.8, desc: "Passive Kratky hydroponic polyhouse with visible roots and nutrient buffer" },
    agri_mat_shed: { name: "AGRI-MAT Bio-Composite Facility", category: "structures", icon: "🧱", width: 9, length: 7, height: 4.2, desc: "Crop stubble processing shed with MOC matrix composite cold-press" },
    animal_barn: { name: "Livestock Shelter & Thermal Barn", category: "structures", icon: "🐄", width: 9, length: 7, height: 4.5, desc: "Thermal monitored livestock barn with fire sensors and illuminated evacuation route" },
    security_gate: { name: "Smart Village Perimeter Gate", category: "sensors", icon: "🛡️", width: 6, length: 1.5, height: 3.6, desc: "Perimeter gate with LDR day/night lighting and vehicle/pedestrian transit counter" },

    // 7. VILLAGE ARCHITECTURE, ROADS & INFRASTRUCTURE
    village_house: { name: "Smart Village Cottage", category: "village", icon: "🏡", width: 7, length: 6, height: 4.6, desc: "Eco-plaster village home with terracotta roof, veranda & rooftop solar heater" },
    panchayat_hall: { name: "Village Panchayat & Command Hall", category: "village", icon: "🏛️", width: 12, length: 8, height: 5.5, desc: "Central village civic center housing the Raspberry Pi 4 Gateway & telemetry hub" },
    village_road: { name: "Paved Village Road & Lamp", category: "village", icon: "🛣️", width: 6, length: 12, height: 4.2, desc: "Asphalt village avenue with concrete curbs, lane markings & solar LED streetlamp" },
    village_water_tower: { name: "Elevated Village Water Tower", category: "irrigation", icon: "🗼", width: 5, length: 5, height: 11.5, level: 82, capacity: 50000, desc: "50,000 L elevated municipal reservoir with ultrasonic level gauge" },
    banyan_tree: { name: "Village Banyan Shade Tree", category: "crops", icon: "🌳", width: 6, length: 6, height: 7.5, desc: "Mature multi-canopy village community shade tree with stone plinth" },
    security_post: { name: "Village CCTV & PIR Sentry Tower", category: "sensors", icon: "📹", width: 2.5, length: 2.5, height: 6.0, desc: "Solar-powered perimeter security tower with dual PTZ cameras & PIR sensor" },
    livestock_pasture: { name: "Fenced Livestock Pasture", category: "village", icon: "🐑", width: 10, length: 8, height: 1.8, desc: "Open-air grazing paddock with galvanized water trough, hay bales & shade" }
  },

  init(containerId = "farm-3d-viewport") {
    this.container = document.getElementById(containerId);
    if (!this.container || typeof THREE === "undefined") {
      console.warn("FarmStudio: 3D container or Three.js not available yet.");
      return;
    }

    if (this.isInitialized) {
      this.onWindowResize();
      return;
    }

    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 560;

    // 1. Scene Setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06140e);
    this.scene.fog = new THREE.FogExp2(0x06140e, 0.0035);

    // 2. Camera Setup
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 1000);
    this.setCameraMode("free");

    // 3. Renderer Setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    if (typeof THREE.ACESFilmicToneMapping !== "undefined") {
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
    }
    this.renderer.shadowMap.enabled = this.shadowsEnabled;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    // 4. Orbit Controls
    if (typeof THREE.OrbitControls !== "undefined") {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.maxPolarAngle = Math.PI / 2.05;
      this.controls.minDistance = 6;
      this.controls.maxDistance = 320;
      this.controls.target.set(0, 0, 0);
    }

    // 5. Lighting
    this.setupLighting();

    // 6. Ground Workplane, Grid & Dynamic Overlay Group
    this.createWorkplane();

    // 7. Raycaster & Mouse Listeners
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.setupEventListeners();

    // 8. Selection Bounding Box Helper
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const boxMat = new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true });
    this.selectionBox = new THREE.Mesh(boxGeo, boxMat);
    this.selectionBox.visible = false;
    this.scene.add(this.selectionBox);

    // 9. Load Default / Saved Farm Layout
    this.loadActiveFarmLayout();

    // 10. Render Building UI Controls & Toolbar
    this.renderStudioToolbar();
    this.renderPaletteDock();

    this.isInitialized = true;
    this.animate();
  },

  setupLighting() {
    // Soft Hemispherical Fill (Sky emerald / Ground bounce)
    const hemiLight = new THREE.HemisphereLight(0x34d399, 0x062818, 0.55);
    this.scene.add(hemiLight);

    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    this.scene.add(ambient);

    // Key Sunlight
    const sun = new THREE.DirectionalLight(0xfff8e7, 1.15);
    sun.position.set(50, 95, 45);
    sun.castShadow = this.shadowsEnabled;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 260;
    sun.shadow.bias = -0.0004;

    const d = 65;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    this.scene.add(sun);
    this.sunLight = sun;

    // Cool Sky Rim Light
    const skyFill = new THREE.DirectionalLight(0x06b6d4, 0.3);
    skyFill.position.set(-50, 45, -45);
    this.scene.add(skyFill);
  },

  createWorkplane() {
    const size = 140;

    // 1. Base Village Terrain Material with procedural grass texture
    const grassTex = this.getProceduralTexture("grass");
    this.defaultGroundMaterial = new THREE.MeshStandardMaterial({
      color: grassTex ? 0xffffff : 0x111c15,
      map: grassTex || null,
      roughness: 0.95,
      metalness: 0.04
    });

    // 2. Heatmap Material (Used when data layer is active)
    this.heatmapGroundMaterial = new THREE.MeshStandardMaterial({
      roughness: 0.85,
      metalness: 0.08
    });

    const groundGeo = new THREE.PlaneGeometry(size, size, 32, 32);
    this.groundPlane = new THREE.Mesh(groundGeo, this.defaultGroundMaterial);
    this.groundPlane.rotation.x = -Math.PI / 2;
    this.groundPlane.position.y = 0;
    this.groundPlane.receiveShadow = this.shadowsEnabled;
    this.groundPlane.userData = { isWorkplane: true };
    this.scene.add(this.groundPlane);

    // Dynamic Overlay Group for Sensor rings, flow lines, and crop health badges
    this.overlayGroup = new THREE.Group();
    this.scene.add(this.overlayGroup);

    // Visual Snap Grid (subtle)
    this.gridHelper = new THREE.GridHelper(size, size / (this.gridSnap || 2), 0x10b981, 0x143324);
    this.gridHelper.position.y = 0.015;
    if (this.gridHelper.material) {
      this.gridHelper.material.transparent = true;
      this.gridHelper.material.opacity = 0.28;
    }
    this.scene.add(this.gridHelper);

    // Boundary Frame
    const borderGeo = new THREE.BoxGeometry(size, 0.3, size);
    const borderMat = new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.35 });
    const border = new THREE.Mesh(borderGeo, borderMat);
    border.position.y = 0.15;
    this.scene.add(border);
  },

  // =========================================================================
  // CAMERA CONTROLS & 5 MODES
  // =========================================================================
  setCameraMode(mode) {
    this.cameraMode = mode;

    if (mode === "free" || mode === "iso") {
      this.camera.position.set(54, 68, 84);
      if (this.controls) {
        this.controls.target.set(0, 0, 0);
        this.controls.maxPolarAngle = Math.PI / 2.05;
        this.controls.minPolarAngle = 0;
        this.controls.update();
      }
    } else if (mode === "top") {
      this.camera.position.set(0, 125, 0.1);
      if (this.controls) {
        this.controls.target.set(0, 0, 0);
        this.controls.maxPolarAngle = 0.05;
        this.controls.minPolarAngle = 0.05;
        this.controls.update();
      }
    } else if (mode === "field") {
      this.camera.position.set(0, 2.2, 46);
      if (this.controls) {
        this.controls.target.set(0, 2.2, -10);
        this.controls.maxPolarAngle = Math.PI / 2.02;
        this.controls.minPolarAngle = 0.2;
        this.controls.update();
      }
    } else if (mode === "tour") {
      this.tourTime = 0;
      this.tourIndex = 0;
      if (window.showToast) {
        window.showToast("🎥 Cinematic Automated Village Tour started. Drag or click to exit.");
      }
    }

    this.renderStudioToolbar();
  },

  setCameraPreset(preset) {
    if (!this.camera || !this.controls) return;
    const presets = {
      overview: { pos: [0, 74, 86], target: [0, 0, 0] },
      village:  { pos: [-56, 36, 48], target: [-22, 2, 12] },
      homes:    { pos: [-52, 22, 34], target: [-30, 2, 10] },
      crops:    { pos: [-8, 18, 12], target: [-8, 0, -14] },
      water:    { pos: [-38, 22, -6], target: [-34, 4, -26] },
      solar:    { pos: [30, 16, -8], target: [28, 1, -26] },
      kratky:   { pos: [24, 14, 10], target: [24, 2, -6] },
      agrimat:  { pos: [28, 15, 28], target: [26, 2, 14] },
      barn:     { pos: [-22, 16, 44], target: [-22, 2, 26] },
      gate:     { pos: [0, 12, 54], target: [0, 2, 36] }
    };

    if (presets[preset]) {
      const p = presets[preset];
      this.camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
      this.controls.target.set(p.target[0], p.target[1], p.target[2]);
      this.controls.update();
      if (window.showToast) window.showToast(`🎥 Camera focused: ${preset.toUpperCase()} Zone`);
    } else {
      this.setCameraMode(preset);
    }
  },

  isNightMode: false,
  toggleDayNight() {
    this.isNightMode = !this.isNightMode;
    if (this.scene) {
      if (this.isNightMode) {
        this.scene.background = new THREE.Color(0x020617);
        this.scene.fog = new THREE.FogExp2(0x020617, 0.0045);
        if (this.sunLight) {
          this.sunLight.color.setHex(0x38bdf8);
          this.sunLight.intensity = 0.25;
        }
        this._nightEmissives.forEach(mat => {
          if (mat && mat.emissive) mat.emissiveIntensity = 1.4;
        });
        if (window.showToast) window.showToast("🌙 3D Night Mode: Village Streetlights & Home Windows Illuminated");
      } else {
        this.scene.background = new THREE.Color(0x06140e);
        this.scene.fog = new THREE.FogExp2(0x06140e, 0.003);
        if (this.sunLight) {
          this.sunLight.color.setHex(0xfff8e7);
          this.sunLight.intensity = 1.15;
        }
        this._nightEmissives.forEach(mat => {
          if (mat && mat.emissive) mat.emissiveIntensity = 0.25;
        });
        if (window.showToast) window.showToast("☀️ 3D Day Mode: Solar Irradiance Active");
      }
    }
    this.renderStudioToolbar();
  },

  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;
    if (this.container) {
      if (this.isFullscreen) {
        this.container.classList.add("is-fullscreen");
      } else {
        this.container.classList.remove("is-fullscreen");
      }
    }
    this.onWindowResize();
    this.renderFullscreenHud();
  },

  renderFullscreenHud() {
    let hud = document.getElementById("farm-fullscreen-hud");
    if (!hud && this.isFullscreen) {
      hud = document.createElement("div");
      hud.id = "farm-fullscreen-hud";
      hud.className = "farm-hud-overlay top-4 left-4 flex items-center gap-2 bg-slate-950/80 p-2 rounded-2xl border border-emerald-500/40 backdrop-blur-md";
      hud.innerHTML = `
        <span class="text-xs font-bold text-white pl-2">AgriAI Pro 3D Digital Twin</span>
        <button onclick="FarmStudio.toggleFullscreen()" class="px-3 py-1 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs shadow">
          ✕ Exit Fullscreen (Esc)
        </button>
      `;
      this.container.appendChild(hud);
    } else if (hud && !this.isFullscreen) {
      hud.remove();
    }
  },

  toggleShadows() {
    this.shadowsEnabled = !this.shadowsEnabled;
    if (this.renderer) {
      this.renderer.shadowMap.enabled = this.shadowsEnabled;
    }
    if (this.sunLight) {
      this.sunLight.castShadow = this.shadowsEnabled;
    }
    this.objects.forEach(o => {
      if (o.mesh) {
        o.mesh.traverse(child => {
          if (child.isMesh) {
            child.castShadow = this.shadowsEnabled;
            child.receiveShadow = this.shadowsEnabled;
          }
        });
      }
    });
    if (this.groundPlane) {
      this.groundPlane.receiveShadow = this.shadowsEnabled;
    }
    this.renderStudioToolbar();
    if (window.showToast) {
      window.showToast(`3D Shadows: ${this.shadowsEnabled ? "ENABLED (High Quality)" : "DISABLED (Low-Power GPU)"}`);
    }
  },

  // =========================================================================
  // 9 INTERACTIVE AGRONOMIC DATA LAYERS
  // =========================================================================
  setDataLayer(layerId) {
    this.activeDataLayer = layerId;
    this.updateDataLayer();
    this.renderStudioToolbar();
    if (window.showToast) {
      const names = {
        none: "Standard Realistic Tilled Soil",
        moisture: "Soil Moisture Gradient Heatmap",
        temperature: "Soil Temperature Thermal Map",
        ph: "Soil pH Reaction Distribution",
        nitrogen: "Nitrogen (N) Nutrient Density",
        phosphorus: "Phosphorus (P) Nutrient Density",
        potassium: "Potassium (K) Nutrient Density",
        sensors: "IoT Sensor Telemetry Beacons & Radii",
        irrigation: "Hydraulic Drip Network Flow Paths",
        crops: "Crop Canopy Health & Target Overlay"
      };
      window.showToast(`Data Layer: ${names[layerId] || layerId}`);
    }
  },

  updateDataLayer() {
    if (!this.groundPlane) return;

    // Reset dynamic overlay group
    if (this.overlayGroup) {
      while (this.overlayGroup.children.length > 0) {
        this.overlayGroup.remove(this.overlayGroup.children[0]);
      }
    }

    if (this.activeDataLayer === "none") {
      this.groundPlane.material = this.defaultGroundMaterial;
      return;
    }

    // Initialize Canvas Heatmap Texture
    if (!this.heatmapCanvas) {
      this.heatmapCanvas = document.createElement("canvas");
      this.heatmapCanvas.width = 512;
      this.heatmapCanvas.height = 512;
      this.heatmapTexture = new THREE.CanvasTexture(this.heatmapCanvas);
    }

    const ctx = this.heatmapCanvas.getContext("2d");
    // Base dark field soil
    ctx.fillStyle = "#0c1b13";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle agronomic field contours
    ctx.strokeStyle = "rgba(16, 185, 129, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 512; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }

    const worldToCanvas = (x, z) => {
      // 120m x 120m space from -60 to +60
      const cx = ((x + 60) / 120) * 512;
      const cy = ((z + 60) / 120) * 512;
      return { cx, cy };
    };

    const telemetry = (window.appState && window.appState.telemetry) || {
      moisture: 58, temp: 26.5, ph: 6.8, n: 140, p: 45, k: 180
    };

    const layer = this.activeDataLayer;

    // 1. Draw 2D Canvas Heatmaps for Soil & Minerals
    this.objects.forEach(obj => {
      const { cx, cy } = worldToCanvas(obj.x, obj.z);
      const isPlot = obj.category === "crops" || obj.category === "terrain";
      const radius = isPlot ? 52 : 32;

      let grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);

      if (layer === "moisture") {
        const m = obj.moisture !== undefined ? obj.moisture : telemetry.moisture;
        if (m >= 75) {
          grad.addColorStop(0, "rgba(2, 132, 199, 0.85)"); // Saturated Blue
        } else if (m >= 55) {
          grad.addColorStop(0, "rgba(16, 185, 129, 0.85)"); // Optimal Green
        } else if (m >= 35) {
          grad.addColorStop(0, "rgba(245, 158, 11, 0.85)"); // Moderate Amber
        } else {
          grad.addColorStop(0, "rgba(225, 29, 72, 0.85)"); // Dry Red
        }
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (layer === "temperature") {
        const t = telemetry.temp;
        if (t > 32) grad.addColorStop(0, "rgba(239, 68, 68, 0.8)");
        else if (t >= 22) grad.addColorStop(0, "rgba(16, 185, 129, 0.8)");
        else grad.addColorStop(0, "rgba(6, 182, 212, 0.8)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (layer === "ph") {
        const ph = telemetry.ph;
        if (ph < 6.0) grad.addColorStop(0, "rgba(244, 63, 94, 0.8)"); // Acidic
        else if (ph <= 7.2) grad.addColorStop(0, "rgba(16, 185, 129, 0.85)"); // Neutral
        else grad.addColorStop(0, "rgba(168, 85, 247, 0.8)"); // Alkaline
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (layer === "nitrogen") {
        const n = telemetry.n;
        if (n < 100) grad.addColorStop(0, "rgba(234, 179, 8, 0.8)");
        else if (n <= 180) grad.addColorStop(0, "rgba(5, 150, 105, 0.85)");
        else grad.addColorStop(0, "rgba(4, 120, 87, 0.9)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (layer === "phosphorus") {
        grad.addColorStop(0, "rgba(217, 119, 6, 0.8)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (layer === "potassium") {
        grad.addColorStop(0, "rgba(124, 58, 237, 0.8)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    this.heatmapTexture.needsUpdate = true;
    this.heatmapGroundMaterial.map = this.heatmapTexture;
    this.heatmapGroundMaterial.needsUpdate = true;
    this.groundPlane.material = this.heatmapGroundMaterial;

    // 2. 3D Overlays for Sensors, Irrigation & Crops
    if (layer === "sensors") {
      this.objects.forEach(obj => {
        if (obj.category === "sensors" || obj.type === "iot_pole" || obj.type === "soil_probe") {
          const ringGeo = new THREE.RingGeometry(2, 6, 24);
          const ringMat = new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(obj.x, 0.08, obj.z);
          this.overlayGroup.add(ring);
        }
      });
    } else if (layer === "irrigation") {
      // Connect water tank and pump to all drip lines
      const tank = this.objects.find(o => o.type === "water_tank");
      const pump = this.objects.find(o => o.type === "pump_station");
      if (tank && pump) {
        const points = [
          new THREE.Vector3(tank.x, 0.2, tank.z),
          new THREE.Vector3(pump.x, 0.2, pump.z)
        ];
        this.objects.filter(o => o.type === "drip_pipe" || o.category === "crops").forEach(p => {
          points.push(new THREE.Vector3(p.x, 0.2, p.z));
        });
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const lineMat = new THREE.LineBasicMaterial({ color: 0x06b6d4, linewidth: 3 });
        const line = new THREE.Line(lineGeo, lineMat);
        this.overlayGroup.add(line);
      }
    }
  },

  // =========================================================================
  // TOOLBAR & BUILDING PALETTE DOCKS
  // =========================================================================
  setGridSnap(snapMeters) {
    this.gridSnap = parseFloat(snapMeters) || 0;
    if (this.gridHelper) {
      this.scene.remove(this.gridHelper);
      const divisions = this.gridSnap > 0 ? 120 / this.gridSnap : 60;
      this.gridHelper = new THREE.GridHelper(120, divisions, 0x10b981, 0x143324);
      this.gridHelper.position.y = 0.02;
      this.scene.add(this.gridHelper);
    }
    if (window.showToast) window.showToast(`Grid snap: ${this.gridSnap === 0 ? "OFF (Free placement)" : this.gridSnap + "m"}`);
    this.renderStudioToolbar();
  },

  setToolMode(mode) {
    this.toolMode = mode;
    this.renderStudioToolbar();
    if (mode === "place") {
      this.updateGhostMesh();
    } else {
      this.removeGhostMesh();
    }
  },

  selectPaletteItem(itemType) {
    this.selectedPaletteItem = itemType;
    this.setToolMode("place");

    document.querySelectorAll(".palette-item-card").forEach(el => {
      if (el.dataset.type === itemType) {
        el.classList.add("ring-2", "ring-emerald-400", "bg-emerald-950/40");
      } else {
        el.classList.remove("ring-2", "ring-emerald-400", "bg-emerald-950/40");
      }
    });

    this.updateGhostMesh();
    const item = this.catalog[itemType];
    if (item && window.showToast) {
      window.showToast(`Selected ${item.icon} ${item.name}. Click grid to build.`);
    }
  },

  updateGhostMesh() {
    this.removeGhostMesh();
    if (this.toolMode !== "place") return;

    const itemDef = this.catalog[this.selectedPaletteItem];
    if (!itemDef) return;

    const mesh = this.createMeshForType(this.selectedPaletteItem, { isGhost: true });
    if (mesh) {
      this.ghostMesh = mesh;
      this.scene.add(this.ghostMesh);
    }
  },

  removeGhostMesh() {
    if (this.ghostMesh) {
      this.scene.remove(this.ghostMesh);
      this.ghostMesh = null;
    }
  },

  snapCoordinate(val) {
    if (!this.gridSnap || this.gridSnap <= 0) return Math.round(val * 10) / 10;
    return Math.round(val / this.gridSnap) * this.gridSnap;
  },

  setupEventListeners() {
    const dom = this.renderer.domElement;

    dom.addEventListener("mousemove", (e) => {
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.toolMode === "place" && this.ghostMesh) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObject(this.groundPlane);
        if (intersects.length > 0) {
          const pt = intersects[0].point;
          const sx = this.snapCoordinate(pt.x);
          const sz = this.snapCoordinate(pt.z);
          this.ghostMesh.position.set(sx, 0, sz);
          this.ghostMesh.visible = true;
        } else {
          this.ghostMesh.visible = false;
        }
      }
    });

    dom.addEventListener("pointerdown", (e) => {
      if (e.target !== dom) return;

      // If in cinematic tour mode, exit on user interaction
      if (this.cameraMode === "tour") {
        this.cameraMode = "free";
        this.renderStudioToolbar();
      }

      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);

      if (this.toolMode === "place") {
        const intersects = this.raycaster.intersectObject(this.groundPlane);
        if (intersects.length > 0) {
          const pt = intersects[0].point;
          const sx = this.snapCoordinate(pt.x);
          const sz = this.snapCoordinate(pt.z);
          this.placeObject(this.selectedPaletteItem, sx, sz);
        }
      } else if (this.toolMode === "select") {
        const candidateMeshes = this.objects.map(o => o.mesh);
        const intersects = this.raycaster.intersectObjects(candidateMeshes, true);
        if (intersects.length > 0) {
          let hit = intersects[0].object;
          while (hit && hit.parent && !hit.userData.farmObject) {
            hit = hit.parent;
          }
          if (hit && hit.userData.farmObject) {
            this.selectObject(hit.userData.farmObject);
          }
        } else {
          this.deselectObject();
        }
      }
    });

    window.addEventListener("resize", () => this.onWindowResize());
    if (typeof ResizeObserver !== "undefined" && this.container && !this._resizeObserver) {
      this._resizeObserver = new ResizeObserver(() => this.onWindowResize());
      this._resizeObserver.observe(this.container);
    }

    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;

      if (e.key === "Escape") {
        if (this.isFullscreen) this.toggleFullscreen();
        if (this.cameraMode === "tour") this.setCameraMode("free");
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (this.selectedObject) this.deleteSelected();
      } else if (e.key === "r" || e.key === "R") {
        if (this.selectedObject) this.rotateSelected();
      } else if (e.ctrlKey && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        this.undo();
      } else if (e.ctrlKey && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        this.redo();
      } else if (e.ctrlKey && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        if (this.selectedObject) this.duplicateSelected();
      }
    });
  },

  onWindowResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight || (this.isFullscreen ? window.innerHeight : 560);
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  },

  // =========================================================================
  // 3D OBJECT CREATION FACTORY (21 CATALOG ASSETS)
  // =========================================================================
  createMeshForType(type, options = {}) {
    const isGhost = Boolean(options.isGhost);
    const def = this.catalog[type] || this.catalog.soil_voxel;
    const group = new THREE.Group();

    const getMat = (col, opts = {}) => {
      if (isGhost) {
        return new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.45,
          wireframe: opts.wireframe || false
        });
      }
      return new THREE.MeshStandardMaterial({
        color: col,
        roughness: opts.roughness !== undefined ? opts.roughness : 0.8,
        metalness: opts.metalness !== undefined ? opts.metalness : 0.1,
        transparent: opts.transparent || false,
        opacity: opts.opacity !== undefined ? opts.opacity : 1.0
      });
    };

    if (type === "soil_voxel") {
      const geo = new THREE.BoxGeometry(1, 1, 1);
      const mat = getMat(0x3e2723, { roughness: 0.95 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.5;
      mesh.castShadow = !isGhost && this.shadowsEnabled;
      mesh.receiveShadow = !isGhost && this.shadowsEnabled;
      group.add(mesh);
    } else if (type === "grass_voxel") {
      const geo = new THREE.BoxGeometry(1, 1, 1);
      const mat = getMat(0x166534, { roughness: 0.9 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.5;
      mesh.castShadow = !isGhost && this.shadowsEnabled;
      group.add(mesh);
    } else if (type === "furrow_bed" || type === "raised_bed") {
      const w = def.width || 4;
      const l = def.length || 2;
      const h = def.height || 0.8;

      const frameGeo = new THREE.BoxGeometry(w, h, l);
      const frameMat = getMat(0x78350f, { roughness: 0.8 });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.y = h / 2;
      frame.castShadow = !isGhost && this.shadowsEnabled;
      frame.receiveShadow = !isGhost && this.shadowsEnabled;
      group.add(frame);

      const soilGeo = new THREE.BoxGeometry(w - 0.2, 0.2, l - 0.2);
      const soilMat = getMat(0x27170e, { roughness: 0.95 });
      const soil = new THREE.Mesh(soilGeo, soilMat);
      soil.position.y = h;
      group.add(soil);
    } else if (type === "water_canal") {
      const geo = new THREE.BoxGeometry(4, 0.4, 1);
      const mat = getMat(0x475569, { roughness: 0.8 });
      const trough = new THREE.Mesh(geo, mat);
      trough.position.y = 0.2;
      group.add(trough);

      const waterGeo = new THREE.PlaneGeometry(3.8, 0.8);
      const waterMat = getMat(0x0284c7, { transparent: true, opacity: 0.8 });
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.35;
      group.add(water);
    } else if (type === "pathway") {
      const geo = new THREE.BoxGeometry(3, 0.1, 1);
      const mat = getMat(0x64748b, { roughness: 0.9 });
      const path = new THREE.Mesh(geo, mat);
      path.position.y = 0.05;
      path.receiveShadow = !isGhost && this.shadowsEnabled;
      group.add(path);
    } else if (type === "fence") {
      const postGeo = new THREE.BoxGeometry(0.2, 1.2, 0.2);
      const railGeo = new THREE.BoxGeometry(3, 0.1, 0.1);
      const mat = getMat(0xb45309);

      const p1 = new THREE.Mesh(postGeo, mat); p1.position.set(-1.4, 0.6, 0); group.add(p1);
      const p2 = new THREE.Mesh(postGeo, mat); p2.position.set(1.4, 0.6, 0); group.add(p2);
      const r1 = new THREE.Mesh(railGeo, mat); r1.position.set(0, 0.5, 0); group.add(r1);
      const r2 = new THREE.Mesh(railGeo, mat); r2.position.set(0, 0.9, 0); group.add(r2);
    } else if (type === "wheat_plot") {
      const bedGeo = new THREE.BoxGeometry(4, 0.6, 3);
      const bedMat = getMat(0x27170e);
      const bed = new THREE.Mesh(bedGeo, bedMat);
      bed.position.y = 0.3;
      group.add(bed);

      const plantMat = getMat(0xd97706, { roughness: 0.6 });
      const stalkGeo = new THREE.ConeGeometry(0.2, 1.4, 4);
      for (let x = -1.5; x <= 1.5; x += 0.75) {
        for (let z = -1.1; z <= 1.1; z += 0.75) {
          const plant = new THREE.Mesh(stalkGeo, plantMat);
          plant.position.set(x, 1.1, z);
          plant.castShadow = !isGhost && this.shadowsEnabled;
          group.add(plant);
        }
      }
    } else if (type === "corn_row") {
      const bedGeo = new THREE.BoxGeometry(4, 0.5, 2);
      const bedMat = getMat(0x27170e);
      const bed = new THREE.Mesh(bedGeo, bedMat);
      bed.position.y = 0.25;
      group.add(bed);

      const stemMat = getMat(0x15803d);
      const tasselMat = getMat(0xfacc15);
      const stalkGeo = new THREE.CylinderGeometry(0.1, 0.15, 2.2, 5);
      const headGeo = new THREE.SphereGeometry(0.35, 5, 5);

      for (let x = -1.6; x <= 1.6; x += 0.8) {
        const stalk = new THREE.Mesh(stalkGeo, stemMat);
        stalk.position.set(x, 1.35, 0);
        stalk.castShadow = !isGhost && this.shadowsEnabled;
        group.add(stalk);

        const head = new THREE.Mesh(headGeo, tasselMat);
        head.position.set(x, 2.45, 0);
        group.add(head);
      }
    } else if (type === "tomato_trellis") {
      const frameMat = getMat(0x78350f);
      const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.2);
      const l1 = new THREE.Mesh(legGeo, frameMat); l1.position.set(-1.8, 1.1, 0); group.add(l1);
      const l2 = new THREE.Mesh(legGeo, frameMat); l2.position.set(1.8, 1.1, 0); group.add(l2);

      const vineMat = getMat(0x15803d);
      const vineGeo = new THREE.BoxGeometry(3.6, 1.4, 0.4);
      const vine = new THREE.Mesh(vineGeo, vineMat);
      vine.position.set(0, 1.3, 0);
      group.add(vine);

      const fruitMat = getMat(0xef4444);
      const fruitGeo = new THREE.SphereGeometry(0.2, 6, 6);
      [[-1.2, 1.0], [-0.4, 1.4], [0.5, 0.9], [1.2, 1.3]].forEach(([fx, fy]) => {
        const fruit = new THREE.Mesh(fruitGeo, fruitMat);
        fruit.position.set(fx, fy, 0.25);
        group.add(fruit);
      });
    } else if (type === "rice_paddy") {
      const terraceGeo = new THREE.BoxGeometry(4, 0.5, 3);
      const terraceMat = getMat(0x334155);
      const terrace = new THREE.Mesh(terraceGeo, terraceMat);
      terrace.position.y = 0.25;
      group.add(terrace);

      const waterGeo = new THREE.PlaneGeometry(3.7, 2.7);
      const waterMat = getMat(0x0ea5e9, { transparent: true, opacity: 0.7 });
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.52;
      group.add(water);

      const shootMat = getMat(0x22c55e);
      const shootGeo = new THREE.ConeGeometry(0.12, 0.6, 4);
      for (let x = -1.5; x <= 1.5; x += 0.6) {
        for (let z = -1.0; z <= 1.0; z += 0.6) {
          const shoot = new THREE.Mesh(shootGeo, shootMat);
          shoot.position.set(x, 0.65, z);
          group.add(shoot);
        }
      }
    } else if (type === "potato_mound") {
      const moundGeo = new THREE.CylinderGeometry(1.2, 1.6, 0.8, 12);
      const moundMat = getMat(0x3e2723);
      const mound = new THREE.Mesh(moundGeo, moundMat);
      mound.position.y = 0.4;
      group.add(mound);

      const leafMat = getMat(0x15803d);
      const leafGeo = new THREE.SphereGeometry(0.6, 6, 6);
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.y = 0.85;
      group.add(leaf);
    } else if (type === "fruit_tree") {
      const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 2.2, 8);
      const trunkMat = getMat(0x5c3a21);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.1;
      trunk.castShadow = !isGhost && this.shadowsEnabled;
      group.add(trunk);

      const crownGeo = new THREE.DodecahedronGeometry(1.6, 1);
      const crownMat = getMat(0x15803d, { roughness: 0.8 });
      const crown = new THREE.Mesh(crownGeo, crownMat);
      crown.position.y = 3.0;
      crown.castShadow = !isGhost && this.shadowsEnabled;
      group.add(crown);
    } else if (type === "shrub") {
      const bushGeo = new THREE.DodecahedronGeometry(0.9, 1);
      const bushMat = getMat(0x166534);
      const bush = new THREE.Mesh(bushGeo, bushMat);
      bush.position.y = 0.8;
      bush.castShadow = !isGhost && this.shadowsEnabled;
      group.add(bush);
    } else if (type === "water_tank") {
      const tankGeo = new THREE.CylinderGeometry(1.8, 1.8, 4.5, 18);
      const tankMat = getMat(0x0284c7, { roughness: 0.3, metalness: 0.2 });
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.y = 2.25;
      tank.castShadow = !isGhost && this.shadowsEnabled;
      group.add(tank);

      const ribMat = getMat(0x0f172a);
      [1.0, 2.2, 3.4].forEach(ry => {
        const ribGeo = new THREE.TorusGeometry(1.82, 0.05, 8, 24);
        const rib = new THREE.Mesh(ribGeo, ribMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.y = ry;
        group.add(rib);
      });
    } else if (type === "pump_station") {
      const baseGeo = new THREE.BoxGeometry(2, 0.4, 2);
      const baseMat = getMat(0x334155);
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = 0.2;
      group.add(base);

      const motorGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 12);
      const motorMat = getMat(0x059669, { metalness: 0.7 });
      const motor = new THREE.Mesh(motorGeo, motorMat);
      motor.rotation.z = Math.PI / 2;
      motor.position.y = 0.8;
      motor.castShadow = !isGhost && this.shadowsEnabled;
      group.add(motor);
    } else if (type === "drip_pipe") {
      const pipeGeo = new THREE.CylinderGeometry(0.12, 0.12, 4, 8);
      const pipeMat = getMat(0x0284c7);
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.y = 0.15;
      group.add(pipe);

      const emitterMat = getMat(0x38bdf8);
      [-1.4, 0, 1.4].forEach(ex => {
        const emitterGeo = new THREE.SphereGeometry(0.12, 6, 6);
        const emitter = new THREE.Mesh(emitterGeo, emitterMat);
        emitter.position.set(ex, 0.15, 0);
        group.add(emitter);
      });
    } else if (type === "solenoid_valve") {
      const bodyGeo = new THREE.BoxGeometry(0.8, 0.6, 0.8);
      const bodyMat = getMat(0x475569, { metalness: 0.6 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.3;
      group.add(body);

      const coilGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 12);
      const coilMat = getMat(0x0f766e);
      const coil = new THREE.Mesh(coilGeo, coilMat);
      coil.position.y = 1.0;
      group.add(coil);
    } else if (type === "sprinkler") {
      const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.6);
      const postMat = getMat(0x475569);
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.y = 0.8;
      group.add(post);

      const headGeo = new THREE.ConeGeometry(0.2, 0.3, 8);
      const headMat = getMat(0x0284c7);
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = 1.65;
      group.add(head);
    } else if (type === "polyhouse") {
      const w = 8, h = 4, l = 6;
      const frameGeo = new THREE.BoxGeometry(w, h, l);
      const frameMat = getMat(0x38bdf8, { transparent: true, opacity: isGhost ? 0.3 : 0.45, roughness: 0.2 });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.y = h / 2;
      group.add(frame);

      const ribMat = getMat(0x94a3b8, { wireframe: true });
      const rib = new THREE.Mesh(frameGeo, ribMat);
      rib.position.y = h / 2;
      group.add(rib);
    } else if (type === "tool_shed") {
      const wallsGeo = new THREE.BoxGeometry(4, 2.8, 4);
      const wallsMat = getMat(0x854d0e);
      const walls = new THREE.Mesh(wallsGeo, wallsMat);
      walls.position.y = 1.4;
      walls.castShadow = !isGhost && this.shadowsEnabled;
      group.add(walls);

      const roofGeo = new THREE.ConeGeometry(3.2, 1.4, 4);
      const roofMat = getMat(0x991b1b);
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 3.5;
      group.add(roof);
    } else if (type === "shade_net") {
      const postGeo = new THREE.CylinderGeometry(0.1, 0.1, 3.2);
      const postMat = getMat(0x52525b);
      [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(px, 1.6, pz);
        group.add(post);
      });

      const netGeo = new THREE.PlaneGeometry(6, 6);
      const netMat = getMat(0x064e3b, { transparent: true, opacity: isGhost ? 0.35 : 0.65 });
      const net = new THREE.Mesh(netGeo, netMat);
      net.rotation.x = -Math.PI / 2;
      net.position.y = 3.2;
      group.add(net);
    } else if (type === "iot_pole") {
      const mastGeo = new THREE.CylinderGeometry(0.08, 0.12, 4.2);
      const mastMat = getMat(0x64748b, { metalness: 0.6 });
      const mast = new THREE.Mesh(mastGeo, mastMat);
      mast.position.y = 2.1;
      mast.castShadow = !isGhost && this.shadowsEnabled;
      group.add(mast);

      const boxGeo = new THREE.BoxGeometry(0.6, 0.8, 0.4);
      const boxMat = getMat(0x0f172a);
      const box = new THREE.Mesh(boxGeo, boxMat);
      box.position.y = 2.4;
      group.add(box);

      const solarGeo = new THREE.BoxGeometry(1.2, 0.05, 0.8);
      const solarMat = getMat(0x1e3a8a, { metalness: 0.8, roughness: 0.2 });
      const solar = new THREE.Mesh(solarGeo, solarMat);
      solar.position.set(0, 4.2, 0);
      solar.rotation.x = Math.PI / 6;
      group.add(solar);
    } else if (type === "soil_probe") {
      const probeGeo = new THREE.CylinderGeometry(0.06, 0.04, 1.2);
      const probeMat = getMat(0x475569);
      const probe = new THREE.Mesh(probeGeo, probeMat);
      probe.position.y = 0.6;
      group.add(probe);

      const capGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const capMat = getMat(0x10b981);
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 1.25;
      group.add(cap);
    } else if (type === "anemometer") {
      const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.6);
      const poleMat = getMat(0x64748b);
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 1.8;
      group.add(pole);

      const headGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const headMat = getMat(0x0284c7);
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = 3.65;
      group.add(head);
    } else if (type === "solar_array") {
      // 15 kWp PV Array: 6 tilted panels on steel frame + micro-inverter
      const rackMat = getMat(0x64748b, { metalness: 0.8, roughness: 0.3 });
      const solarTex = this.getProceduralTexture("solar");
      const panelMat = getMat(solarTex ? 0xffffff : 0x0f172a, {
        map: solarTex || null,
        roughness: 0.2,
        metalness: 0.75
      });
      const busbarMat = getMat(0x94a3b8, { roughness: 0.1, metalness: 0.95 });

      // Support legs
      [-2.5, 0, 2.5].forEach(xOff => {
        const legFront = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0), rackMat);
        legFront.position.set(xOff, 0.5, 1.2);
        group.add(legFront);

        const legBack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2), rackMat);
        legBack.position.set(xOff, 1.1, -1.2);
        group.add(legBack);
      });

      // Tilted PV Bed
      const bedGroup = new THREE.Group();
      bedGroup.position.set(0, 1.4, 0);
      bedGroup.rotation.x = 0.45; // ~26 degree tilt toward south

      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const panel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 1.1), panelMat);
          panel.position.set((c - 1) * 2.0, 0, (r - 0.5) * 1.3);
          panel.castShadow = !isGhost && this.shadowsEnabled;
          bedGroup.add(panel);

          const line = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.04), busbarMat);
          line.position.copy(panel.position);
          bedGroup.add(line);
        }
      }
      group.add(bedGroup);

      // Inverter box on rear leg
      const invMat = getMat(0x334155, { metalness: 0.5 });
      const inverter = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.4), invMat);
      inverter.position.set(0, 1.0, -1.2);
      group.add(inverter);

      // LED indicator
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), ledMat);
      led.position.set(0.3, 1.1, -0.98);
      group.add(led);

    } else if (type === "battery_storage") {
      // 30 kWh LiFePO4 Energy Bank Enclosure
      const encMat = getMat(0x1e293b, { metalness: 0.7, roughness: 0.3 });
      const enclosure = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 1.6), encMat);
      enclosure.position.y = 1.0;
      enclosure.castShadow = !isGhost && this.shadowsEnabled;
      group.add(enclosure);

      const plinthMat = getMat(0x475569);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 1.8), plinthMat);
      plinth.position.y = 0.1;
      group.add(plinth);

      // 4 Green battery cell LED status indicators
      for (let i = 0; i < 4; i++) {
        const barMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.04), barMat);
        bar.position.set(-0.6 + i * 0.4, 1.4, 0.82);
        group.add(bar);
      }

    } else if (type === "kratky_polyhouse") {
      // Kratky Passive Hydroponics Greenhouse
      const filmMat = getMat(0x38bdf8, { transparent: true, opacity: 0.35, roughness: 0.1 });
      const archGeo = new THREE.CylinderGeometry(3.0, 3.0, 7.0, 16, 1, false, 0, Math.PI);
      const arch = new THREE.Mesh(archGeo, filmMat);
      arch.rotation.z = Math.PI / 2;
      arch.position.set(0, 2.2, 0);
      group.add(arch);

      // Hoop frame arches
      const hoopMat = getMat(0x94a3b8, { metalness: 0.8 });
      [-3, 0, 3].forEach(zOff => {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.06, 8, 24, Math.PI), hoopMat);
        hoop.rotation.y = Math.PI / 2;
        hoop.position.set(0, 2.2, zOff);
        group.add(hoop);
      });

      // Hydroponic benches & Kratky tubs inside
      [-1.2, 1.2].forEach(xOff => {
        const benchMat = getMat(0x334155);
        const bench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 5.5), benchMat);
        bench.position.set(xOff, 0.3, 0);
        group.add(bench);

        // Kratky deep nutrient tub
        const tubMat = getMat(0x0284c7, { transparent: true, opacity: 0.65 });
        const tub = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 5.0), tubMat);
        tub.position.set(xOff, 0.8, 0);
        group.add(tub);

        // Water nutrient solution layer (leaving 4.5cm air-gap)
        const solMat = getMat(0x06b6d4, { transparent: true, opacity: 0.75 });
        const solution = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.25, 4.8), solMat);
        solution.position.set(xOff, 0.72, 0);
        group.add(solution);

        // Net cups & lettuce plants with roots
        for (let p = -2; p <= 2; p++) {
          const plantMat = getMat(0x22c55e, { roughness: 0.9 });
          const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18), plantMat);
          plant.position.set(xOff, 1.15, p * 1.0);
          group.add(plant);

          const rootMat = getMat(0xf8fafc, { transparent: true, opacity: 0.85 });
          const root = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.05, 0.22, 6), rootMat);
          root.position.set(xOff, 0.8, p * 1.0);
          group.add(root);
        }
      });

    } else if (type === "agri_mat_shed") {
      // AGRI-MAT Bio-Composite Research & Manufacturing Pavilion
      const timberMat = getMat(0x78350f, { roughness: 0.8 });
      const roofMat = getMat(0x475569, { roughness: 0.4 });

      // 4 Pillars
      [[-3, -2.5], [3, -2.5], [-3, 2.5], [3, 2.5]].forEach(coord => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.2, 0.3), timberMat);
        pillar.position.set(coord[0], 1.6, coord[1]);
        pillar.castShadow = !isGhost && this.shadowsEnabled;
        group.add(pillar);
      });

      // Gable roof
      const roofGeo = new THREE.ConeGeometry(4.6, 1.4, 4);
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(0, 3.8, 0);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = !isGhost && this.shadowsEnabled;
      group.add(roof);

      // Stacked straw bales (Agricultural stubble raw material)
      const strawMat = getMat(0xd97706, { roughness: 0.95 });
      for (let bx = 0; bx < 2; bx++) {
        for (let by = 0; by < 2; by++) {
          const bale = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.6, 1.4), strawMat);
          bale.position.set(-1.8 + bx * 1.1, 0.3 + by * 0.6, -1.0);
          bale.castShadow = !isGhost && this.shadowsEnabled;
          group.add(bale);
        }
      }

      // Hydraulic cold-press machine for AGRI-MAT boards
      const pressMat = getMat(0x1d4ed8, { metalness: 0.7, roughness: 0.3 });
      const pressFrame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 1.2), pressMat);
      pressFrame.position.set(1.5, 1.1, 0);
      group.add(pressFrame);

      // Stack of cured AGRI-MAT composite boards
      const boardMat = getMat(0xa16207, { roughness: 0.85 });
      for (let k = 0; k < 6; k++) {
        const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 1.0), boardMat);
        board.position.set(-1.2, 0.05 + k * 0.06, 1.2);
        group.add(board);
      }

      // Research signage plate
      const signMat = getMat(0x065f46);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.05), signMat);
      sign.position.set(0, 3.1, 2.52);
      group.add(sign);

    } else if (type === "animal_barn") {
      // Livestock Shelter & Thermal Barn with Evacuation Markings
      const barnMat = getMat(0x991b1b, { roughness: 0.8 });
      const roofMat = getMat(0x1e293b, { roughness: 0.5 });

      // Barn Body
      const body = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.0, 5.0), barnMat);
      body.position.y = 1.5;
      body.castShadow = !isGhost && this.shadowsEnabled;
      group.add(body);

      // Roof
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.8, 4), roofMat);
      roof.position.set(0, 3.8, 0);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = !isGhost && this.shadowsEnabled;
      group.add(roof);

      // Barn Double Doors
      const doorMat = getMat(0x451a03);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.08), doorMat);
      door.position.set(0, 1.1, 2.54);
      group.add(door);

      // Emergency status beacon on roof ridge
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), beaconMat);
      beacon.position.set(0, 4.8, 0);
      group.add(beacon);

      // Safe green evacuation route marker strips on ground
      const evacMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.85 });
      for (let s = 1; s <= 4; s++) {
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), evacMat);
        strip.rotation.x = -Math.PI / 2;
        strip.position.set(0, 0.02, 2.8 + s * 1.0);
        group.add(strip);
      }

    } else if (type === "security_gate") {
      // Smart Village Perimeter Entrance Gate
      const pillarMat = getMat(0x64748b, { roughness: 0.6 });
      const archMat = getMat(0x0f172a);
      const beamMat = getMat(0xb91c1c);

      // Two entrance pillars
      [-2.4, 2.4].forEach(xOff => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.4, 0.7), pillarMat);
        pillar.position.set(xOff, 1.7, 0);
        pillar.castShadow = !isGhost && this.shadowsEnabled;
        group.add(pillar);
      });

      // Overhead arch cross-beam
      const header = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 0.8), archMat);
      header.position.set(0, 3.4, 0);
      group.add(header);

      // Boom barrier gate arm
      const boom = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 0.14), beamMat);
      boom.position.set(0, 1.1, 0);
      group.add(boom);

      // LDR Streetlight Lantern on West Pillar
      const lanternMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 8), lanternMat);
      lantern.position.set(-2.4, 3.8, 0);
      group.add(lantern);

      // Digital Transit Counter display unit
      const boxMat = getMat(0x1e293b);
      const counterBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.3), boxMat);
      counterBox.position.set(2.4, 1.8, 0.5);
      group.add(counterBox);

    } else if (type === "village_house") {
      // Detailed Smart Village Cottage (Plinth, Plaster Walls, Pitched Terracotta Roof, Veranda, Solar Heater)
      const plinthMat = getMat(0x475569, { roughness: 0.85 });
      const plasterTex = this.getProceduralTexture("plaster");
      const wallMat = getMat(plasterTex ? 0xffffff : 0xf1e8d6, { map: plasterTex || null, roughness: 0.85 });
      const roofTex = this.getProceduralTexture("terracotta");
      const roofMat = getMat(roofTex ? 0xffffff : 0x9a3412, { map: roofTex || null, roughness: 0.7 });
      const timberMat = getMat(0x5c3a21, { roughness: 0.8 });
      const winMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xf59e0b,
        emissiveIntensity: this.isNightMode ? 1.4 : 0.25,
        roughness: 0.2
      });
      if (!isGhost) this._nightEmissives.push(winMat);

      // Stone plinth foundation
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 5.8), plinthMat);
      plinth.position.y = 0.175;
      plinth.receiveShadow = true;
      group.add(plinth);

      // Main Cottage Body
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.5, 4.4), wallMat);
      body.position.set(0, 1.6, -0.3);
      body.castShadow = !isGhost && this.shadowsEnabled;
      body.receiveShadow = true;
      group.add(body);

      // Pitched Terracotta Roof (2 sloped planes + gable prism)
      const roofSlope1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 3.1), roofMat);
      roofSlope1.position.set(0, 3.35, -1.35);
      roofSlope1.rotation.x = Math.PI / 5.5;
      roofSlope1.castShadow = !isGhost && this.shadowsEnabled;
      group.add(roofSlope1);

      const roofSlope2 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 3.4), roofMat);
      roofSlope2.position.set(0, 3.3, 1.05);
      roofSlope2.rotation.x = -Math.PI / 5.5;
      roofSlope2.castShadow = !isGhost && this.shadowsEnabled;
      group.add(roofSlope2);

      // Ridge Cap Beam
      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 6.5, 8), roofMat);
      ridge.rotation.z = Math.PI / 2;
      ridge.position.set(0, 4.05, -0.2);
      group.add(ridge);

      // Front Veranda Pillars
      [-2.3, -0.8, 0.8, 2.3].forEach(px => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.3, 8), timberMat);
        post.position.set(px, 1.45, 2.35);
        post.castShadow = !isGhost && this.shadowsEnabled;
        group.add(post);
      });

      // Timber Door
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.9, 0.1), timberMat);
      door.position.set(0, 1.3, 1.92);
      group.add(door);

      // Framed Windows (front + sides)
      [[-1.6, 1.65, 1.92, 0], [1.6, 1.65, 1.92, 0], [-2.82, 1.65, -0.3, Math.PI/2], [2.82, 1.65, -0.3, Math.PI/2]].forEach(([wx, wy, wz, ry]) => {
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.1), timberMat);
        wFrame.position.set(wx, wy, wz);
        wFrame.rotation.y = ry;
        group.add(wFrame);
        const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.12), winMat);
        wGlass.position.set(wx, wy, wz);
        wGlass.rotation.y = ry;
        group.add(wGlass);
      });

      // Rooftop Solar Water Heater Tank + Collector
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.3, 12), getMat(0xe2e8f0, { metalness: 0.7 }));
      tank.rotation.z = Math.PI / 2;
      tank.position.set(1.4, 3.85, 0.4);
      group.add(tank);

      const solarTex = this.getProceduralTexture("solar");
      const heaterPanel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 1.0), getMat(0xffffff, { map: solarTex || null, metalness: 0.6 }));
      heaterPanel.position.set(1.4, 3.45, 1.1);
      heaterPanel.rotation.x = -Math.PI / 4;
      group.add(heaterPanel);

    } else if (type === "panchayat_hall") {
      // Village Panchayat & Central Smart Hub Facility
      const plinthMat = getMat(0x334155, { roughness: 0.8 });
      const plasterTex = this.getProceduralTexture("plaster");
      const wallMat = getMat(plasterTex ? 0xf8fafc : 0xe2e8f0, { map: plasterTex || null, roughness: 0.75 });
      const accentMat = getMat(0x047857, { roughness: 0.6 });
      const roofTex = this.getProceduralTexture("terracotta");
      const roofMat = getMat(roofTex ? 0xffffff : 0x7c2d12, { map: roofTex || null, roughness: 0.7 });
      const winMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: this.isNightMode ? 1.3 : 0.25,
        roughness: 0.15
      });
      if (!isGhost) this._nightEmissives.push(winMat);

      // Stepped Plinth
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.3, 7.6), plinthMat);
      step1.position.y = 0.15;
      group.add(step1);

      // Main Hall Building
      const hall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3.2, 6.4), wallMat);
      hall.position.y = 1.9;
      hall.castShadow = !isGhost && this.shadowsEnabled;
      hall.receiveShadow = true;
      group.add(hall);

      // Emerald Institutional Trim Band
      const band = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.35, 6.5), accentMat);
      band.position.y = 3.35;
      group.add(band);

      // Entrance Portico & Columns
      const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 2.2), accentMat);
      porticoRoof.position.set(0, 2.9, 3.6);
      group.add(porticoRoof);
      [-1.5, 1.5].forEach(px => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.6, 12), wallMat);
        col.position.set(px, 1.5, 4.3);
        group.add(col);
      });

      // Pitched Roof
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.18, 4.2), roofMat);
      r1.position.set(0, 4.25, -1.7);
      r1.rotation.x = Math.PI / 6;
      r1.castShadow = !isGhost && this.shadowsEnabled;
      group.add(r1);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.18, 4.2), roofMat);
      r2.position.set(0, 4.25, 1.7);
      r2.rotation.x = -Math.PI / 6;
      r2.castShadow = !isGhost && this.shadowsEnabled;
      group.add(r2);

      // Front & Side Windows
      [-3.4, -1.8, 1.8, 3.4].forEach(wx => {
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 0.12), winMat);
        w.position.set(wx, 2.0, 3.22);
        group.add(w);
      });

      // Rooftop Gateway Comms Mast + Beacon
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8), getMat(0x94a3b8, { metalness: 0.8 }));
      mast.position.set(0, 5.4, 0);
      group.add(mast);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
      beacon.position.set(0, 6.55, 0);
      group.add(beacon);

    } else if (type === "village_road") {
      // Paved Village Road Segment with Concrete Curbs & Solar Streetlamp
      const roadTex = this.getProceduralTexture("road");
      const roadMat = getMat(roadTex ? 0xffffff : 0x1e293b, { map: roadTex || null, roughness: 0.9 });
      const curbMat = getMat(0x94a3b8, { roughness: 0.8 });

      const asphalt = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 12), roadMat);
      asphalt.position.y = 0.04;
      asphalt.receiveShadow = true;
      group.add(asphalt);

      // Left & Right Concrete Curbs
      [-2.9, 2.9].forEach(cx => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.18, 12), curbMat);
        curb.position.set(cx, 0.09, 0);
        curb.receiveShadow = true;
        group.add(curb);
      });

      // Integrated Solar LED Streetlamp Post
      const poleMat = getMat(0x334155, { metalness: 0.7, roughness: 0.4 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.8, 8), poleMat);
      pole.position.set(2.9, 1.9, 0);
      pole.castShadow = !isGhost && this.shadowsEnabled;
      group.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.06), poleMat);
      arm.position.set(2.5, 3.75, 0);
      group.add(arm);

      const lampMat = new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        emissive: 0xfacc15,
        emissiveIntensity: this.isNightMode ? 1.5 : 0.2
      });
      if (!isGhost) this._nightEmissives.push(lampMat);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.25), lampMat);
      lamp.position.set(2.1, 3.7, 0);
      group.add(lamp);

      // Mini solar panel on top of lamp post
      const pv = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.4), getMat(0x1e3a8a, { metalness: 0.7 }));
      pv.position.set(2.9, 3.9, 0);
      pv.rotation.x = Math.PI / 6;
      group.add(pv);

    } else if (type === "village_water_tower") {
      // 50,000 L Elevated Municipal Water Tower
      const steelMat = getMat(0x475569, { metalness: 0.75, roughness: 0.35 });
      const tankMat = getMat(0x0284c7, { roughness: 0.35, metalness: 0.25 });
      const concreteMat = getMat(0x64748b, { roughness: 0.9 });

      // Foundation Pad
      const pad = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.3, 4.8), concreteMat);
      pad.position.y = 0.15;
      pad.receiveShadow = true;
      group.add(pad);

      // 4 Braced Support Columns
      [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.5, 10), steelMat);
        leg.position.set(lx, 3.4, lz);
        leg.castShadow = !isGhost && this.shadowsEnabled;
        group.add(leg);
      });

      // Horizontal Cross-Bracing Rings
      [2.2, 4.4, 6.5].forEach(ry => {
        const ring = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 3.2), steelMat);
        ring.position.y = ry;
        group.add(ring);
      });

      // Elevated Cylindrical Tank
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 3.6, 24), tankMat);
      drum.position.y = 8.4;
      drum.castShadow = !isGhost && this.shadowsEnabled;
      group.add(drum);

      // Conical Dome Roof
      const dome = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.1, 24), getMat(0x0369a1, { metalness: 0.4 }));
      dome.position.y = 10.75;
      group.add(dome);

      // External Ultrasonic Sight-Glass Level Pipe
      const gaugeBg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 8), getMat(0x0f172a));
      gaugeBg.position.set(2.2, 8.4, 0);
      group.add(gaugeBg);
      const gaugeFill = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      gaugeFill.position.set(2.22, 8.05, 0);
      group.add(gaugeFill);

      // Top Beacon
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      beacon.position.y = 11.45;
      group.add(beacon);

    } else if (type === "banyan_tree") {
      // Large Mature Village Banyan Shade Tree with Stone Plinth Bench
      const stoneMat = getMat(0x64748b, { roughness: 0.9 });
      const barkMat = getMat(0x451a03, { roughness: 0.95 });
      const leafMat1 = getMat(0x15803d, { roughness: 0.8 });
      const leafMat2 = getMat(0x166534, { roughness: 0.85 });

      // Circular Stone Community Seating Plinth
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.9, 0.45, 16), stoneMat);
      plinth.position.y = 0.225;
      plinth.receiveShadow = true;
      group.add(plinth);

      // Main Trunk + Aerial Root Pillars
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 3.6, 10), barkMat);
      trunk.position.y = 2.0;
      trunk.castShadow = !isGhost && this.shadowsEnabled;
      group.add(trunk);

      [[-0.9, 0.5], [0.9, -0.4], [0.2, 0.9]].forEach(([rx, rz]) => {
        const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 6), barkMat);
        prop.position.set(rx, 1.8, rz);
        group.add(prop);
      });

      // Layered Organic Canopy
      [[0, 4.6, 0, 2.5, leafMat1], [-1.5, 4.1, 0.8, 1.8, leafMat2], [1.6, 4.2, -0.6, 1.9, leafMat1], [0.3, 5.4, -0.3, 2.0, leafMat2]].forEach(([cx, cy, cz, r, m]) => {
        const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m);
        crown.position.set(cx, cy, cz);
        crown.castShadow = !isGhost && this.shadowsEnabled;
        group.add(crown);
      });

    } else if (type === "security_post") {
      // Solar-Powered Village CCTV & PIR Sentry Tower
      const pad = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.25, 2.0), getMat(0x475569));
      pad.position.y = 0.125;
      group.add(pad);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.2, 10), getMat(0x334155, { metalness: 0.8 }));
      mast.position.y = 2.7;
      mast.castShadow = !isGhost && this.shadowsEnabled;
      group.add(mast);

      // Weatherproof Arduino/Pi Enclosure
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.8, 0.45), getMat(0x0f172a));
      box.position.set(0, 2.0, 0.25);
      group.add(box);

      // Dual PTZ Camera Domes
      [-0.45, 0.45].forEach(cx => {
        const cam = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), getMat(0xf8fafc, { metalness: 0.3 }));
        cam.position.set(cx, 4.8, 0.15);
        group.add(cam);
      });

      // Top Solar Panel & Floodlight
      const solarTex = this.getProceduralTexture("solar");
      const pv = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.9), getMat(0xffffff, { map: solarTex || null }));
      pv.position.set(0, 5.5, 0);
      pv.rotation.x = Math.PI / 6;
      group.add(pv);

      const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
      statusLed.position.set(0, 5.1, 0.25);
      group.add(statusLed);

    } else if (type === "livestock_pasture") {
      // Fenced Livestock Pasture with Water Trough, Hay Bales & Stylized Cattle
      const fenceMat = getMat(0x78350f, { roughness: 0.9 });
      const hayMat = getMat(0xd97706, { roughness: 0.95 });
      const troughMat = getMat(0x64748b, { metalness: 0.7 });

      // Corner & Perimeter Fence Posts + Rails
      const hw = 4.6, hl = 3.6;
      [[-hw, -hl], [hw, -hl], [-hw, hl], [hw, hl], [0, -hl], [-hw, 0], [hw, 0]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.3, 6), fenceMat);
        post.position.set(px, 0.65, pz);
        group.add(post);
      });
      // Perimeter Rails
      [0.45, 0.95].forEach(ry => {
        const north = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.08, 0.08), fenceMat);
        north.position.set(0, ry, -hl);
        group.add(north);
        const west = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, hl * 2), fenceMat);
        west.position.set(-hw, ry, 0);
        group.add(west);
        const east = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, hl * 2), fenceMat);
        east.position.set(hw, ry, 0);
        group.add(east);
      });

      // Galvanized Water Trough
      const trough = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.9), troughMat);
      trough.position.set(-2.2, 0.275, -1.8);
      group.add(trough);
      const water = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.75), getMat(0x0ea5e9, { roughness: 0.1 }));
      water.rotation.x = -Math.PI / 2;
      water.position.set(-2.2, 0.56, -1.8);
      group.add(water);

      // Golden Hay Bales
      [[2.5, 0.45, -1.8], [3.3, 0.45, -1.8], [2.9, 1.15, -1.8]].forEach(([hx, hy, hz]) => {
        const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.9, 12), hayMat);
        bale.rotation.z = Math.PI / 2;
        bale.position.set(hx, hy, hz);
        bale.castShadow = !isGhost && this.shadowsEnabled;
        group.add(bale);
      });

      // Stylized Cattle Figures
      [[-1.0, 0.8, 0.2], [1.4, -0.5, -0.6]].forEach(([cx, cz, ry]) => {
        const cow = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 1.3), getMat(0xf8fafc));
        body.position.y = 0.75;
        cow.add(body);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.45), getMat(0x451a03));
        head.position.set(0, 0.9, 0.78);
        cow.add(head);
        cow.position.set(cx, 0, cz);
        cow.rotation.y = ry;
        group.add(cow);
      });
    }

    return group;
  },

  // =========================================================================
  // OBJECT PLACEMENT & MANIPULATION
  // =========================================================================
  placeObject(type, x, z, options = {}) {
    const def = this.catalog[type] || this.catalog.soil_voxel;
    const mesh = this.createMeshForType(type);
    if (!mesh) return null;

    mesh.position.set(x, options.y || 0, z);
    if (options.rotationY) mesh.rotation.y = options.rotationY;
    this.scene.add(mesh);

    const farmObj = {
      id: options.id || `obj_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type: type,
      name: options.name || def.name,
      category: def.category,
      mesh: mesh,
      x: x,
      y: options.y || 0,
      z: z,
      rotationY: options.rotationY || 0,
      cropId: options.cropId || def.cropId,
      moisture: options.moisture !== undefined ? options.moisture : (def.moisture || 55),
      level: options.level !== undefined ? options.level : def.level
    };

    mesh.userData.farmObject = farmObj;
    this.objects.push(farmObj);

    if (!options.isUndoRedo) {
      this.undoStack.push({
        action: "place",
        objId: farmObj.id,
        snapshot: this.serializeObject(farmObj)
      });
      this.redoStack = [];
    }

    this.renderPlotCards();
    if (this.activeDataLayer !== "none") this.updateDataLayer();
    return farmObj;
  },

  selectObject(farmObj) {
    this.selectedObject = farmObj;

    if (this.selectionBox && farmObj && farmObj.mesh) {
      const box = new THREE.Box3().setFromObject(farmObj.mesh);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      this.selectionBox.scale.set(size.x + 0.3, size.y + 0.3, size.z + 0.3);
      this.selectionBox.position.copy(center);
      this.selectionBox.visible = true;
    }

    this.renderPropertiesDrawer(farmObj);
  },

  deselectObject() {
    this.selectedObject = null;
    if (this.selectionBox) this.selectionBox.visible = false;
    const drawer = document.getElementById("farm-studio-inspector-drawer");
    if (drawer) drawer.classList.add("hidden");
  },

  rotateSelected() {
    if (!this.selectedObject) return;
    const prevRot = this.selectedObject.rotationY;
    this.selectedObject.rotationY = (this.selectedObject.rotationY + Math.PI / 2) % (Math.PI * 2);
    this.selectedObject.mesh.rotation.y = this.selectedObject.rotationY;

    if (this.selectionBox) {
      this.selectObject(this.selectedObject);
    }

    this.undoStack.push({
      action: "rotate",
      objId: this.selectedObject.id,
      prevRot: prevRot,
      newRot: this.selectedObject.rotationY
    });

    this.renderPropertiesDrawer(this.selectedObject);
  },

  duplicateSelected() {
    if (!this.selectedObject) return;
    const cur = this.selectedObject;
    const offset = this.gridSnap || 2;
    this.placeObject(cur.type, cur.x + offset, cur.z + offset, {
      name: cur.name + " (Copy)",
      cropId: cur.cropId,
      moisture: cur.moisture,
      rotationY: cur.rotationY
    });
    if (window.showToast) window.showToast(`Duplicated ${cur.name}!`);
  },

  deleteSelected() {
    if (!this.selectedObject) return;
    const obj = this.selectedObject;
    this.scene.remove(obj.mesh);
    this.objects = this.objects.filter(o => o.id !== obj.id);

    this.undoStack.push({
      action: "delete",
      objId: obj.id,
      snapshot: this.serializeObject(obj)
    });

    this.deselectObject();
    this.renderPlotCards();
    if (this.activeDataLayer !== "none") this.updateDataLayer();
    if (window.showToast) window.showToast(`Deleted ${obj.name}`);
  },

  undo() {
    if (this.undoStack.length === 0) return;
    const record = this.undoStack.pop();
    if (record.action === "place") {
      const obj = this.objects.find(o => o.id === record.objId);
      if (obj) {
        this.scene.remove(obj.mesh);
        this.objects = this.objects.filter(o => o.id !== record.objId);
        this.redoStack.push(record);
      }
    } else if (record.action === "delete") {
      this.deserializeObject(record.snapshot);
      this.redoStack.push(record);
    } else if (record.action === "rotate") {
      const obj = this.objects.find(o => o.id === record.objId);
      if (obj) {
        obj.rotationY = record.prevRot;
        obj.mesh.rotation.y = obj.rotationY;
        this.redoStack.push(record);
      }
    }
    this.deselectObject();
    this.renderPlotCards();
    if (this.activeDataLayer !== "none") this.updateDataLayer();
  },

  redo() {
    if (this.redoStack.length === 0) return;
    const record = this.redoStack.pop();
    if (record.action === "place") {
      this.deserializeObject(record.snapshot);
      this.undoStack.push(record);
    } else if (record.action === "delete") {
      const obj = this.objects.find(o => o.id === record.objId);
      if (obj) {
        this.scene.remove(obj.mesh);
        this.objects = this.objects.filter(o => o.id !== record.objId);
        this.undoStack.push(record);
      }
    } else if (record.action === "rotate") {
      const obj = this.objects.find(o => o.id === record.objId);
      if (obj) {
        obj.rotationY = record.newRot;
        obj.mesh.rotation.y = obj.rotationY;
        this.undoStack.push(record);
      }
    }
    this.deselectObject();
    this.renderPlotCards();
    if (this.activeDataLayer !== "none") this.updateDataLayer();
  },

  clearAllObjects() {
    if (!confirm("Are you sure you want to clear all objects from the 3D Farm Studio?")) return;
    this.objects.forEach(o => this.scene.remove(o.mesh));
    this.objects = [];
    this.deselectObject();
    this.renderPlotCards();
    if (this.activeDataLayer !== "none") this.updateDataLayer();
  },

  simulateIrrigationFlow() {
    this.isIrrigatingAnimation = true;
    this.irrigationPulseTime = 0;

    this.objects.forEach(o => {
      if (o.category === "crops" || o.category === "terrain") {
        o.moisture = Math.min(88, (o.moisture || 55) + 6);
      }
    });

    if (window.showToast) {
      window.showToast("💧 Simulated high-pressure drip flow active! Soil moisture +6% across plots.");
    }

    this.renderPlotCards();
    if (this.activeDataLayer === "moisture") this.updateDataLayer();

    setTimeout(() => {
      this.isIrrigatingAnimation = false;
    }, 4500);
  },

  pulseZoneIrrigation(objId) {
    const obj = this.objects.find(o => o.id === objId);
    if (!obj) return;
    obj.moisture = Math.min(90, (obj.moisture || 55) + 10);
    this.simulateIrrigationFlow();
    this.renderPropertiesDrawer(obj);
    if (window.showToast) window.showToast(`Pulsed 10s irrigation to zone: ${obj.name}`);
  },

  // =========================================================================
  // ANIMATION LOOP & PERFORMANCE THROTTLING
  // =========================================================================
  animate() {
    this.animationId = requestAnimationFrame(() => this.animate());

    // 1. Performance Throttle: Skip rendering if Farm Studio tab is hidden
    const section = document.getElementById("section-farm-studio");
    if (section && section.classList.contains("hidden")) {
      return;
    }

    // 2. 60 FPS Delta Limiter
    const now = performance.now();
    const delta = now - this.lastFrameTime;
    if (delta < (1000 / this.targetFps) - 2) {
      return;
    }
    this.lastFrameTime = now;

    // 3. Automated Cinematic Tour Interpolation
    if (this.cameraMode === "tour" && this.tourWaypoints.length > 0) {
      this.tourTime += 0.005;
      const wp = this.tourWaypoints[this.tourIndex % this.tourWaypoints.length];
      
      this.camera.position.lerp(new THREE.Vector3(wp.pos.x, wp.pos.y, wp.pos.z), 0.03);
      if (this.controls) {
        this.controls.target.lerp(new THREE.Vector3(wp.target.x, wp.target.y, wp.target.z), 0.03);
      }

      if (this.tourTime > 6.0) {
        this.tourTime = 0;
        this.tourIndex++;
      }
    }

    if (this.controls) this.controls.update();

    // 4. Subtle Foliage Wind Sway on Vegetation
    const t = now * 0.002;
    this.objects.forEach(o => {
      if (o.category === "crops" && o.mesh) {
        o.mesh.rotation.z = Math.sin(t + o.x * 0.5) * 0.02;
      }
    });

    // 5. Irrigation water pulse animation on pipes
    if (this.isIrrigatingAnimation) {
      this.irrigationPulseTime += 0.08;
      const pulseColor = (Math.sin(this.irrigationPulseTime) > 0) ? 0x38bdf8 : 0x0284c7;
      this.objects.forEach(o => {
        if (o.type === "drip_pipe" && o.mesh) {
          o.mesh.traverse(child => {
            if (child.isMesh && child.material) {
              child.material.color.setHex(pulseColor);
            }
          });
        }
      });
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  },

  // =========================================================================
  // UI PANELS & TELEMETRY INSPECTION DOCK
  // =========================================================================
  renderStudioToolbar() {
    const bar = document.getElementById("farm-studio-toolbar");
    if (!bar) return;

    const layers = [
      { id: "none", name: "Soil", icon: "🌱" },
      { id: "moisture", name: "Moisture", icon: "💧" },
      { id: "temperature", name: "Temp", icon: "🌡️" },
      { id: "ph", name: "pH", icon: "🧪" },
      { id: "nitrogen", name: "N", icon: "🌿" },
      { id: "phosphorus", name: "P", icon: "🌾" },
      { id: "potassium", name: "K", icon: "🪴" },
      { id: "sensors", name: "Sensors", icon: "📡" },
      { id: "irrigation", name: "Hydraulics", icon: "🔵" }
    ];

    bar.innerHTML = `
      <div class="space-y-3">
        <!-- Top Row: Building Tools, Snapping, Camera & Actions -->
        <div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl glass-card text-xs">
          
          <!-- Left: Tool Selector -->
          <div class="flex items-center gap-1.5">
            <button id="btn-tool-select" onclick="FarmStudio.setToolMode('select')" class="px-3 py-1.5 rounded-xl ${this.toolMode === 'select' ? 'bg-emerald-500 text-black font-bold shadow' : 'bg-slate-900 border border-emerald-950/60 text-slate-300 hover:text-white'} flex items-center gap-1.5">
              <span>🖱️</span> <span>Select / Inspect</span>
            </button>
            <button id="btn-tool-place" onclick="FarmStudio.setToolMode('place')" class="px-3 py-1.5 rounded-xl ${this.toolMode === 'place' ? 'bg-emerald-500 text-black font-bold shadow' : 'bg-slate-900 border border-emerald-950/60 text-slate-300 hover:text-white'} flex items-center gap-1.5">
              <span>➕</span> <span>Build Tool</span>
            </button>
            <span class="text-slate-700">|</span>
            <button onclick="FarmStudio.rotateSelected()" class="p-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-emerald-950/60" title="Rotate selected object 90° (Shortcut: R)">
              <span>🔄 Rotate</span>
            </button>
            <button onclick="FarmStudio.duplicateSelected()" class="p-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-emerald-950/60" title="Duplicate selected (Shortcut: Ctrl+D)">
              <span>📋 Copy</span>
            </button>
            <button onclick="FarmStudio.deleteSelected()" class="p-1.5 px-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/40" title="Delete selected (Shortcut: Del)">
              <span>🗑️</span>
            </button>
          </div>

          <!-- Center: Grid Snap & History -->
          <div class="flex items-center gap-2">
            <div class="flex items-center gap-1 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-emerald-950/60">
              <span class="text-slate-500 text-[11px]">Snap:</span>
              <button onclick="FarmStudio.setGridSnap(1)" class="px-1.5 py-0.5 rounded text-[11px] ${this.gridSnap === 1 ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'}">1m</button>
              <button onclick="FarmStudio.setGridSnap(2)" class="px-1.5 py-0.5 rounded text-[11px] ${this.gridSnap === 2 ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'}">2m</button>
              <button onclick="FarmStudio.setGridSnap(0)" class="px-1.5 py-0.5 rounded text-[11px] ${this.gridSnap === 0 ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'}">Off</button>
            </div>

            <button onclick="FarmStudio.undo()" class="p-1.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-emerald-950/60" title="Undo (Ctrl+Z)">
              <span>↩️</span>
            </button>
            <button onclick="FarmStudio.redo()" class="p-1.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-emerald-950/60" title="Redo (Ctrl+Y)">
              <span>↪️</span>
            </button>
          </div>

          <!-- Village Camera Preset Pill Buttons -->
          <div class="flex flex-wrap items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <span class="text-[10px] text-slate-400 font-bold px-1 uppercase">Village:</span>
            <button onclick="FarmStudio.setCameraPreset('overview')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-200">Full</button>
            <button onclick="FarmStudio.setCameraPreset('homes')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-teal-300">Homes</button>
            <button onclick="FarmStudio.setCameraPreset('crops')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-emerald-300">Crops</button>
            <button onclick="FarmStudio.setCameraPreset('water')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-sky-300">Water</button>
            <button onclick="FarmStudio.setCameraPreset('solar')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-amber-300">Solar</button>
            <button onclick="FarmStudio.setCameraPreset('kratky')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300">Kratky</button>
            <button onclick="FarmStudio.setCameraPreset('agrimat')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-amber-400">BioMat</button>
            <button onclick="FarmStudio.setCameraPreset('barn')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-rose-300">Barn</button>
            <button onclick="FarmStudio.setCameraPreset('gate')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-blue-300">Gate</button>
          </div>

          <!-- Day/Night 3D Toggle -->
          <button onclick="FarmStudio.toggleDayNight()" class="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1 font-bold">
            <span>${this.isNightMode ? '🌙 Night' : '☀️ Day'}</span>
          </button>

          <!-- Reset to Smart Village Default -->
          <button onclick="FarmStudio.resetToVillageTwin()" class="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-900/60 text-emerald-300 text-[11px] font-bold" title="Reset 3D view to default Smart Village Digital Twin layout">
            🏘️ Village Twin
          </button>

          <!-- Right: 5 Camera Modes, Shadow Toggle & Fullscreen -->
          <div class="flex items-center gap-1.5">
            <div class="flex items-center bg-slate-950/80 rounded-xl p-0.5 border border-emerald-950/60">
              <button onclick="FarmStudio.setCameraMode('free')" class="px-2 py-1 rounded-lg text-[11px] ${this.cameraMode === 'free' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-300 hover:text-white'}" title="Free Orbit Camera">📐 3D</button>
              <button onclick="FarmStudio.setCameraMode('top')" class="px-2 py-1 rounded-lg text-[11px] ${this.cameraMode === 'top' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-300 hover:text-white'}" title="Top-Down 2D Map">🗺️ Map</button>
              <button onclick="FarmStudio.setCameraMode('field')" class="px-2 py-1 rounded-lg text-[11px] ${this.cameraMode === 'field' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-300 hover:text-white'}" title="Field Level View (1.8m)">👁️ Field</button>
              <button onclick="FarmStudio.setCameraMode('tour')" class="px-2 py-1 rounded-lg text-[11px] ${this.cameraMode === 'tour' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-300 hover:text-white'}" title="Automated Cinematic Tour">🎥 Tour</button>
            </div>

            <button onclick="FarmStudio.toggleShadows()" class="p-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-emerald-950/60" title="Toggle 3D Shadows (Performance)">
              <span class="${this.shadowsEnabled ? 'text-amber-400' : 'text-slate-500'}">☀️ ${this.shadowsEnabled ? 'High' : 'Fast'}</span>
            </button>

            <button onclick="FarmStudio.toggleFullscreen()" class="p-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-emerald-950/60" title="Toggle Fullscreen Viewport">
              <span>⛶</span>
            </button>

            <button onclick="FarmStudio.saveActiveFarmLayout()" class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center gap-1 shadow" title="Persist 3D Layout">
              <span>💾 Save</span>
            </button>
          </div>
        </div>

        <!-- Bottom Row: 9 Interactive Agronomic Data Layers Switcher -->
        <div class="flex items-center gap-1.5 p-2 rounded-2xl glass-card overflow-x-auto text-xs">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 shrink-0">Agronomic Layers:</span>
          ${layers.map(l => `
            <button onclick="FarmStudio.setDataLayer('${l.id}')" class="data-layer-pill px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              this.activeDataLayer === l.id ? 'active' : 'text-slate-300 hover:text-white'
            }">
              <span>${l.icon}</span> <span>${l.name}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  },

  renderPaletteDock() {
    const dock = document.getElementById("farm-studio-palette-dock");
    if (!dock) return;

    const categories = [
      { id: "village", name: "Village & Roads", icon: "🏘️" },
      { id: "terrain", name: "Terrain & Beds", icon: "🟫" },
      { id: "crops", name: "Crops & Trees", icon: "🌾" },
      { id: "irrigation", name: "Water & Irrigation", icon: "💧" },
      { id: "energy", name: "Solar Microgrid", icon: "☀️" },
      { id: "structures", name: "Facilities & Barns", icon: "🏛️" },
      { id: "sensors", name: "IoT & Security", icon: "📡" }
    ];

    const curCat = this.activeCategory || "terrain";
    const itemsInCat = Object.entries(this.catalog).filter(([k, v]) => v.category === curCat);

    dock.innerHTML = `
      <div class="space-y-3">
        <!-- Category Selector Chips -->
        <div class="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          ${categories.map(c => `
            <button onclick="FarmStudio.switchCategory('${c.id}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              c.id === curCat 
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20' 
                : 'bg-slate-900 border border-emerald-950/60 text-slate-300 hover:bg-slate-800'
            }">
              <span>${c.icon}</span> <span>${c.name}</span>
            </button>
          `).join("")}
        </div>

        <!-- Items Grid in Selected Category -->
        <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          ${itemsInCat.map(([key, item]) => `
            <button onclick="FarmStudio.selectPaletteItem('${key}')" data-type="${key}" class="palette-item-card p-3 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-950/60 transition-all text-left flex flex-col justify-between space-y-1.5 hover:border-emerald-500/50 ${
              this.selectedPaletteItem === key ? 'ring-2 ring-emerald-400 bg-emerald-950/40 border-emerald-500' : ''
            }">
              <div class="flex items-center justify-between">
                <span class="text-2xl">${item.icon}</span>
                <span class="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-950 text-slate-400">${item.width}x${item.length}m</span>
              </div>
              <div>
                <strong class="text-xs text-white block truncate font-bold">${item.name}</strong>
                <p class="text-[10px] text-slate-400 line-clamp-1">${item.desc}</p>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  },

  switchCategory(catId) {
    this.activeCategory = catId;
    this.renderPaletteDock();
  },

  getVillageZoneLabel(x, z) {
    if (x < -16 && z >= -5 && z <= 35) return "Residential & Civic Quarter";
    if (x < -15 && z < -5) return "Waterworks & Hydraulic Zone";
    if (x >= 12 && z < -8) return "Solar Microgrid & Energy Park";
    if (x >= 12 && z >= -8 && z <= 24) return "AgriHydro & Bio-Composite Hub";
    if (z > 20 && x <= 10) return "Livestock & Perimeter Security";
    if (x >= -18 && x <= 14 && z >= -26 && z <= 14) return "Central Agricultural Fields";
    return "Smart Village Commons";
  },

  getAssetInspectorData(obj) {
    const def = this.catalog[obj.type] || {};
    const isSim = !(window.appState && !window.appState.simulationMode);
    const isConnected = !!(window.appState && window.appState.connected);
    const piHub = window.PiHub || null;
    const piControllers = (piHub && piHub.status && piHub.status.controllers) ? piHub.status.controllers : {};
    const telemetry = (window.appState && window.appState.telemetry) || {
      moisture: 58, temp: 26.5, ph: 6.8, n: 140, p: 45, k: 180, tankLow: false, flowMl: 0, rain: 0
    };
    const lastTs = (piHub && piHub.lastUpdated) || (window.appState && window.appState.lastUpdated) || null;
    const timestampStr = lastTs
      ? new Date(lastTs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : (isSim ? "Simulated Clock (Live Sync Idle)" : "Awaiting Hardware Heartbeat");

    const histDb = window.HistoricalDB || null;
    const dbStats = (histDb && histDb.stats) ? histDb.stats : null;
    const zone = this.getVillageZoneLabel(obj.x, obj.z);

    // Helper for controller connection status
    const ctrlInfo = (key, fallbackName) => {
      const c = piControllers[key];
      if (c && c.connected && !c.is_simulated) return { device: `${fallbackName} (${c.port || 'USB'})`, status: "LIVE / ONLINE", badge: "bg-emerald-500/20 text-emerald-300", provenance: "LIVE SENSOR" };
      if (c && c.is_simulated) return { device: `${fallbackName} (Sim Mode)`, status: "SIMULATED", badge: "bg-purple-500/20 text-purple-300", provenance: "SIMULATED" };
      if (isConnected) return { device: fallbackName, status: "OPERATIONAL", badge: "bg-emerald-500/20 text-emerald-300", provenance: "LIVE SENSOR" };
      return { device: `${fallbackName} (${isSim ? 'Simulated' : 'Offline'})`, status: isSim ? "SIMULATED" : "STANDBY", badge: isSim ? "bg-purple-500/20 text-purple-300" : "bg-amber-500/20 text-amber-300", provenance: isSim ? "SIMULATED" : "UNAVAILABLE" };
    };

    // Asset-specific configurations
    if (obj.type === "water_tank" || obj.type === "village_water_tower") {
      const cap = def.capacity || (obj.type === "village_water_tower" ? 50000 : 5000);
      const level = obj.level !== undefined ? obj.level : (telemetry.tankLow ? 18 : (def.level || 82));
      const liters = Math.round((cap * level) / 100);
      const ci = ctrlInfo("arduino_mega_soil", "Arduino Mega 2560 (Tank Float / Relay)");
      return {
        zone, status: ci.status, statusBadge: ci.badge, device: ci.device, provenance: ci.provenance,
        timestamp: timestampStr,
        history: dbStats ? `${dbStats.mega_command_audit || 0} pump/valve events logged in SQLite` : "Reservoir capacity & float interlock monitored",
        accent: "border-sky-500/40", titleColor: "text-sky-400", sectionTitle: "Water Reservoir Telemetry",
        readings: [
          { label: "Water Level", val: `${level}% (${liters.toLocaleString()} L)` },
          { label: "Total Capacity", val: `${cap.toLocaleString()} L` },
          { label: "Float Interlock", val: telemetry.tankLow ? "LOW LOCKOUT" : "SAFE / OK" },
          { label: "Supply Flow", val: `${telemetry.flowMl || 0} mL/s` }
        ],
        actionBtn: `<button onclick="AgriNav.navigateTo('section-irrigation')" class="w-full py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow">💧 Open Irrigation & Water Control</button>`
      };
    }

    if (obj.type === "pump_station" || obj.type === "drip_pipe" || obj.type === "solenoid_valve" || obj.type === "sprinkler" || obj.type === "water_canal") {
      const ci = ctrlInfo("arduino_mega_soil", "Arduino Mega 2560 (D4-D8 Relays)");
      const isActive = !telemetry.tankLow && telemetry.rain === 0 && telemetry.moisture < 55;
      return {
        zone, status: isActive ? "ACTIVE IRRIGATION" : ci.status, statusBadge: isActive ? "bg-cyan-500/20 text-cyan-300" : ci.badge,
        device: obj.type === "water_canal" ? "None (Passive Gravity Channel)" : ci.device,
        provenance: obj.type === "water_canal" ? "CALCULATED" : ci.provenance,
        timestamp: obj.type === "water_canal" ? "N/A (Passive Structure)" : timestampStr,
        history: dbStats ? `${dbStats.mega_command_audit || 0} 3-phase Mega relay cycles recorded` : "No relay audit cycles synced yet",
        accent: "border-cyan-500/40", titleColor: "text-cyan-400", sectionTitle: "Hydraulic Infrastructure",
        readings: [
          { label: "Line State", val: isActive ? "FLOWING" : "STANDBY" },
          { label: "Rain Lockout", val: telemetry.rain ? "LOCKED (RAIN)" : "CLEAR (DRY)" },
          { label: "Flow Rate", val: `${telemetry.flowMl || 0} mL/s` },
          { label: "Tank Safety", val: telemetry.tankLow ? "LOW" : "NOMINAL" }
        ],
        actionBtn: `<button onclick="FarmStudio.simulateIrrigationFlow()" class="w-full py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow">🚿 Pulse Irrigation Network</button>`
      };
    }

    if (obj.type === "solar_array" || obj.type === "battery_storage") {
      const se = (window.SolarEnergy && window.SolarEnergy.data) ? window.SolarEnergy.data : null;
      const ci = ctrlInfo("arduino_uno_solar", "Arduino Uno (Solar / Battery Node)");
      return {
        zone, status: ci.status, statusBadge: ci.badge, device: ci.device, provenance: ci.provenance,
        timestamp: timestampStr,
        history: dbStats ? `${dbStats.solar_energy_history || 0} solar energy snapshots in SQLite` : "Daily yield tracked via Solar Microgrid OS",
        accent: "border-amber-500/40", titleColor: "text-amber-400", sectionTitle: "Solar Microgrid Telemetry",
        readings: [
          { label: "PV Generation", val: se ? `${se.pvGenerationKW} kW` : "Unavailable" },
          { label: "Battery SoC", val: se ? `${se.batterySoC}%` : "Unavailable" },
          { label: "Grid Voltage", val: se && se.busVoltage ? `${se.busVoltage} V` : "24.2 V DC" },
          { label: "Inverter Mode", val: "MPPT Microgrid" }
        ],
        actionBtn: `<button onclick="AgriNav.navigateTo('section-solar-energy')" class="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow">⚡ Open Solar Microgrid OS</button>`
      };
    }

    if (obj.type === "kratky_polyhouse") {
      const hm = (window.HydroponicsManager && window.HydroponicsManager.state) ? window.HydroponicsManager.state : null;
      const ci = ctrlInfo("rpi4_agrihydro", "Raspberry Pi 4 (ADS1115 I2C)");
      return {
        zone, status: ci.status, statusBadge: ci.badge, device: ci.device, provenance: ci.provenance,
        timestamp: timestampStr,
        history: dbStats ? `${dbStats.hydroponic_history || 0} Kratky water-chemistry logs stored` : "Zero continuous pump energy (Passive Kratky)",
        accent: "border-cyan-500/40", titleColor: "text-cyan-300", sectionTitle: "AgriHydro (Kratky Method)",
        readings: [
          { label: "Nutrient pH", val: hm && hm.ph ? `${hm.ph}` : "6.1 pH" },
          { label: "EC / TDS", val: hm && hm.ec ? `${hm.ec} mS/cm` : "1.8 mS/cm" },
          { label: "Air-Gap Oxygen", val: "4.5 cm" },
          { label: "Water Temp", val: hm && hm.waterTemp ? `${hm.waterTemp}°C` : "22.4°C" }
        ],
        actionBtn: `<button onclick="AgriNav.navigateTo('section-hydroponics')" class="w-full py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow">🥬 Open AgriHydro Dashboard</button>`
      };
    }

    if (obj.type === "agri_mat_shed") {
      const bal = (window.CircularEconomy && window.CircularEconomy.getBalances) ? window.CircularEconomy.getBalances() : null;
      return {
        zone, status: "OPERATIONAL", statusBadge: "bg-amber-500/20 text-amber-300",
        device: "None (Bio-Composite Processing Facility)", provenance: "CALCULATED",
        timestamp: "Batch Production Log",
        history: bal ? `${bal.convertedToBoardsTons || 0} T stubble converted • ${bal.carbonAvoidedCO2eTons || 0} T CO₂e avoided` : "MOC Matrix Cold-Press R&D",
        accent: "border-amber-600/40", titleColor: "text-amber-300", sectionTitle: "AGRI-MAT Bio-Composite R&D",
        readings: [
          { label: "Matrix Chemistry", val: "MgO + MgCl₂" },
          { label: "Baled Stubble", val: bal ? `${bal.baledInventoryTons} T` : "8.4 T" },
          { label: "Boards Formed", val: "50 / wk" },
          { label: "CO₂e Avoided", val: bal ? `${bal.carbonAvoidedCO2eTons} T` : "12.6 T" }
        ],
        actionBtn: `<button onclick="AgriNav.navigateTo('section-agri-mat')" class="w-full py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow">🧱 Open AGRI-MAT Lab</button>`
      };
    }

    if (obj.type === "animal_barn" || obj.type === "livestock_pasture") {
      const ci = ctrlInfo("arduino_uno_animal_rescue", "Arduino Uno (Animal Rescue Node)");
      const asData = (window.AnimalSafety && window.AnimalSafety.state) ? window.AnimalSafety.state : null;
      return {
        zone, status: ci.status, statusBadge: ci.badge,
        device: obj.type === "livestock_pasture" ? "Linked to Barn Thermal Node" : ci.device,
        provenance: ci.provenance, timestamp: timestampStr,
        history: "Automated fire/smoke evacuation doors linked to North Pasture",
        accent: "border-rose-500/40", titleColor: "text-rose-400", sectionTitle: "Animal Rescue & Livestock",
        readings: [
          { label: "Shelter Temp", val: asData && asData.temp ? `${asData.temp}°C` : "24.5°C" },
          { label: "MQ-2 Smoke", val: asData && asData.smokeAlert ? "ALERT" : "SECURE" },
          { label: "Evac Doors", val: "ARMED / READY" },
          { label: "Water Trough", val: "FILLED" }
        ],
        actionBtn: `<button onclick="AgriNav.navigateTo('section-animal-safety')" class="w-full py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow">🐄 Open Animal Safety Hub</button>`
      };
    }

    if (obj.type === "security_gate" || obj.type === "security_post") {
      const ci = ctrlInfo("arduino_uno_farm_security", "Arduino Uno (Perimeter Security)");
      const vsData = (window.VillageSecurity && window.VillageSecurity.state) ? window.VillageSecurity.state : null;
      return {
        zone, status: ci.status, statusBadge: ci.badge, device: ci.device, provenance: ci.provenance,
        timestamp: timestampStr,
        history: "24/7 LDR streetlamp automation + PIR perimeter intrusion logging",
        accent: "border-blue-500/40", titleColor: "text-blue-400", sectionTitle: "Farm Security & LDR Node",
        readings: [
          { label: "Ambient Light", val: this.isNightMode ? "18 Lux (Night)" : "340 Lux (Day)" },
          { label: "PIR Intrusion", val: vsData && vsData.intrusion ? "TRIGGERED" : "SECURE (0)" },
          { label: "Streetlamps", val: this.isNightMode ? "ON (LDR Auto)" : "STANDBY" },
          { label: "Gate Transit", val: "NOMINAL" }
        ],
        actionBtn: `<button onclick="AgriNav.navigateTo('section-farm-security')" class="w-full py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow">🛡️ Open Village Security</button>`
      };
    }

    if (obj.type === "iot_pole" || obj.type === "anemometer" || obj.type === "soil_probe") {
      const ci = ctrlInfo("arduino_uno_soil", "Raspberry Pi 4 + Arduino Uno");
      const onlineCount = Object.values(piControllers).filter(c => c && c.connected).length;
      return {
        zone, status: ci.status, statusBadge: ci.badge, device: ci.device, provenance: ci.provenance,
        timestamp: timestampStr,
        history: dbStats ? `${dbStats.telemetry_history || 0} telemetry records archived in SQLite` : "Continuous multi-bus environmental monitoring",
        accent: "border-emerald-500/40", titleColor: "text-emerald-400", sectionTitle: "Environmental Monitoring Station",
        readings: [
          { label: "Ambient / Soil Temp", val: `${telemetry.temp}°C` },
          { label: "Soil Moisture:", val: `${telemetry.moisture}%` },
          { label: "Rain Sensor", val: telemetry.rain ? "RAINING" : "DRY" },
          { label: "Active USB Nodes", val: `${onlineCount || 0} / 6 Bound` }
        ],
        actionBtn: `<button onclick="if(window.PiHub) PiHub.openDiagnosticsModal()" class="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs shadow">📡 Open Pi 4 Hub Diagnostics</button>`
      };
    }

    if (obj.type === "village_house" || obj.type === "panchayat_hall" || obj.type === "village_road" || obj.type === "pathway" || obj.type === "banyan_tree" || obj.type === "fruit_tree" || obj.type === "shrub" || obj.type === "fence" || obj.type === "tool_shed") {
      const isRoad = obj.type === "village_road";
      const isHall = obj.type === "panchayat_hall";
      return {
        zone,
        status: isHall ? "GATEWAY HUB ACTIVE" : (isRoad && this.isNightMode ? "STREETLIGHTS ON" : "PASSIVE / NOMINAL"),
        statusBadge: isHall ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700/60 text-slate-300",
        device: isHall ? "Raspberry Pi 4 Central Gateway" : (isRoad ? "LDR Solar Streetlamp Controller" : "None (Passive Village Asset)"),
        provenance: isHall ? (isSim ? "SIMULATED" : "LIVE SENSOR") : "PASSIVE",
        timestamp: isHall ? timestampStr : "N/A (Passive Infrastructure)",
        history: isHall
          ? (dbStats ? `${dbStats.telemetry_history || 0} village telemetry packets routed` : "Central village governance & Pi 4 gateway building")
          : (obj.type === "village_house" ? "Equipped with rooftop solar thermal collector" : "Static smart village environmental asset"),
        accent: "border-slate-700", titleColor: "text-teal-300", sectionTitle: "Village Infrastructure Info",
        readings: isHall ? [
          { label: "Gateway Host", val: "Raspberry Pi 4" },
          { label: "DB Storage", val: dbStats ? `${dbStats.telemetry_history || 0} rows` : "SQLite Ready" }
        ] : (isRoad ? [
          { label: "Surface", val: "Asphalt + Curbs" },
          { label: "Solar Lamp", val: this.isNightMode ? "ACTIVE (100%)" : "CHARGING" }
        ] : [
          { label: "Asset Role", val: def.name || obj.type },
          { label: "Telemetry", val: "No active sensor" }
        ]),
        actionBtn: isHall ? `<button onclick="AgriNav.navigateTo('section-village-command')" class="w-full py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow">🏛️ Open Village Command</button>` : ""
      };
    }

    // Default: Agricultural Plots, Beds, Greenhouses
    const cropProfile = (window.appState && window.appState.cropProfile) || null;
    const actualMoisture = Math.round(obj.moisture !== undefined ? obj.moisture : telemetry.moisture);
    const targetMoisture = cropProfile ? cropProfile.targetMoisture : 60;
    const ci = ctrlInfo("arduino_uno_soil", "Arduino Uno (Soil) → RPi4 → Mega");
    return {
      zone, status: ci.status, statusBadge: ci.badge, device: ci.device, provenance: ci.provenance,
      timestamp: timestampStr,
      history: dbStats ? `${dbStats.soil_measurements || 0} soil lab assays • ${dbStats.telemetry_history || 0} field logs` : "Tracked in AgriSoil & Field Command",
      accent: "border-emerald-950/60", titleColor: "text-emerald-400", sectionTitle: "Agronomic Field Telemetry",
      readings: [
        { label: "Soil Moisture:", val: `${actualMoisture}% (Target ${targetMoisture}%)` },
        { label: "Soil Temp / pH", val: `${telemetry.temp}°C • ${telemetry.ph} pH` },
        { label: "Nitrogen (N)", val: `${telemetry.n} ppm` },
        { label: "P / K (ppm)", val: `${telemetry.p} P • ${telemetry.k} K` }
      ],
      actionBtn: `
        <div class="flex items-center gap-1.5 pt-1">
          <button onclick="FarmStudio.pulseZoneIrrigation('${obj.id}')" class="flex-1 py-1.5 rounded-xl bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40 font-bold text-xs flex items-center justify-center gap-1 shadow">
            <span>💧</span> <span>Pulse Drip</span>
          </button>
          <button onclick="if(window.PiHub) PiHub.dispatchMegaCommand(0, 3000, '3D Twin Zone Dosing')" class="flex-1 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center justify-center gap-1 shadow">
            <span>⚡</span> <span>Mega Dosing</span>
          </button>
        </div>`
    };
  },

  renderPropertiesDrawer(obj) {
    let drawer = document.getElementById("farm-studio-inspector-drawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "farm-studio-inspector-drawer";
      drawer.className = "absolute top-4 right-4 z-30 w-84 max-w-[90vw] p-4 rounded-2xl bg-slate-950/95 border border-emerald-950/80 shadow-2xl backdrop-blur-xl text-xs space-y-3";
      if (this.container) this.container.appendChild(drawer);
    }

    if (!obj) {
      drawer.classList.add("hidden");
      return;
    }

    const def = this.catalog[obj.type] || {};
    const info = this.getAssetInspectorData(obj);

    drawer.classList.remove("hidden");
    drawer.innerHTML = `
      <div class="flex items-center justify-between pb-2 border-b border-emerald-950/60">
        <div class="flex items-center gap-2">
          <span class="text-xl">${def.icon || '📦'}</span>
          <div>
            <h4 class="font-bold text-white text-sm leading-tight">${obj.name}</h4>
            <span class="text-[10px] text-emerald-400 font-mono uppercase">${obj.category} • ${info.zone}</span>
          </div>
        </div>
        <button onclick="FarmStudio.deselectObject()" class="p-1 rounded-lg text-slate-500 hover:text-white">✕</button>
      </div>

      <div class="space-y-2 p-3 rounded-xl bg-slate-900/90 border ${info.accent}">
        <div class="flex items-center justify-between text-[11px]">
          <span class="${info.titleColor} font-bold uppercase tracking-wider">${info.sectionTitle}</span>
          <span class="px-2 py-0.5 rounded text-[9px] font-mono font-bold ${info.statusBadge}">
            ${info.status}
          </span>
        </div>

        <div class="space-y-1 text-[10px] font-mono bg-slate-950/80 p-2 rounded-lg border border-slate-800">
          <div class="flex justify-between gap-2"><span class="text-slate-500">Location:</span><span class="text-slate-200 text-right">${info.zone} (${Math.round(obj.x)}m, ${Math.round(obj.z)}m)</span></div>
          <div class="flex justify-between gap-2"><span class="text-slate-500">Device:</span><span class="text-emerald-300 text-right truncate">${info.device}</span></div>
          <div class="flex justify-between gap-2"><span class="text-slate-500">Last Sync:</span><span class="text-slate-300 text-right">${info.timestamp}</span></div>
        </div>

        <div class="grid grid-cols-2 gap-1.5 text-xs">
          ${info.readings.map(r => `
            <div class="p-2 rounded-lg bg-slate-950 border border-slate-800/80">
              <span class="text-slate-400 text-[10px] block">${r.label}</span>
              <strong class="text-white font-mono text-[11px]">${r.val}</strong>
            </div>
          `).join("")}
        </div>

        <div class="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-[10px] text-slate-400 flex items-center justify-between gap-2">
          <span>📜 ${info.history}</span>
          <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[9px] shrink-0">${info.provenance}</span>
        </div>

        ${info.actionBtn || ""}
      </div>

      <!-- Actions -->
      <div class="pt-2 border-t border-emerald-950/60 flex items-center justify-between gap-2">
        <button onclick="FarmStudio.rotateSelected()" class="flex-1 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-950/60 text-slate-300 font-medium text-xs">
          🔄 Rotate
        </button>
        <button onclick="FarmStudio.duplicateSelected()" class="flex-1 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-950/60 text-slate-300 font-medium text-xs">
          📋 Duplicate
        </button>
        <button onclick="FarmStudio.deleteSelected()" class="p-1.5 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs">
          🗑️
        </button>
      </div>
    `;
  },

  renderPlotCards() {
    const list = document.getElementById("farm-studio-plots-list");
    if (!list) return;

    const plots = this.objects.filter(o => o.category === "crops" || o.type.includes("bed"));
    if (plots.length === 0) {
      list.innerHTML = `
        <div class="p-4 rounded-xl bg-slate-950 border border-emerald-950/60 text-center text-slate-500 text-xs">
          No crop plots placed yet. Pick a bed or crop from the palette above to build your farm!
        </div>
      `;
      return;
    }

    list.innerHTML = plots.map(p => {
      const m = Math.round(p.moisture || 55);
      const isOptimal = m >= 55 && m <= 75;
      const statusColor = isOptimal ? "text-emerald-400" : m < 55 ? "text-amber-400" : "text-cyan-400";

      return `
        <div onclick="FarmStudio.focusObject('${p.id}')" class="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-emerald-950/60 cursor-pointer flex items-center justify-between text-xs transition-all">
          <div class="flex items-center gap-2">
            <span>${p.mesh ? '🌱' : '🟫'}</span>
            <strong class="text-white">${p.name}</strong>
          </div>
          <span class="font-mono font-bold ${statusColor}">${m}% Soil Moisture</span>
        </div>
      `;
    }).join("");
  },

  focusObject(objId) {
    const obj = this.objects.find(o => o.id === objId);
    if (!obj || !obj.mesh) return;
    this.selectObject(obj);
    if (this.controls) {
      this.controls.target.set(obj.x, 0, obj.z);
      this.controls.update();
    }
  },

  // =========================================================================
  // PERSISTENCE (SERIALIZE / DESERIALIZE)
  // =========================================================================
  serializeObject(obj) {
    return {
      id: obj.id,
      type: obj.type,
      name: obj.name,
      x: obj.x,
      y: obj.y,
      z: obj.z,
      rotationY: obj.rotationY,
      cropId: obj.cropId,
      moisture: obj.moisture
    };
  },

  deserializeObject(data) {
    return this.placeObject(data.type, data.x, data.z, {
      name: data.name,
      y: data.y,
      rotationY: data.rotationY,
      cropId: data.cropId,
      moisture: data.moisture,
      isUndoRedo: true
    });
  },

  saveActiveFarmLayout() {
    const farmId = (window.currentActiveFarm && window.currentActiveFarm.id) ? window.currentActiveFarm.id : "default_farm";
    const layout = this.objects.map(o => this.serializeObject(o));

    try {
      localStorage.setItem(`farm_3d_village_layout_v2_${farmId}`, JSON.stringify(layout));
      if (window.AgriDB && AgriDB.Layouts) {
        AgriDB.Layouts.save(farmId, layout);
      }
      if (window.showToast) window.showToast(`Saved Village 3D Twin layout (${layout.length} assets)!`);
    } catch (e) {
      console.error("Save layout failed:", e);
    }
  },

  saveCurrentLayout() {
    this.saveActiveFarmLayout();
  },

  loadFarmLayout(farmId) {
    this.loadActiveFarmLayout();
  },

  getDefaultVillageLayout() {
    return [
      // 1. VILLAGE ROAD NETWORK (North-South Main Avenue & East-West Crossroad)
      { type: "village_road", x: 0, z: 30, name: "South Village Gate Avenue" },
      { type: "village_road", x: 0, z: 18, name: "Central Village Road (South)" },
      { type: "village_road", x: 0, z: 6, name: "Central Village Plaza Road" },
      { type: "village_road", x: 0, z: -6, name: "Central Village Road (North)" },
      { type: "village_road", x: -12, z: 18, rotationY: Math.PI / 2, name: "West Residential Avenue" },
      { type: "village_road", x: -24, z: 18, rotationY: Math.PI / 2, name: "West Cottage Lane" },
      { type: "village_road", x: 12, z: 18, rotationY: Math.PI / 2, name: "East Innovation Avenue" },
      { type: "pathway", x: -18, z: -12, rotationY: Math.PI / 2, name: "Field Access Pathway" },

      // 2. RESIDENTIAL & CIVIC QUARTER (West / Southwest)
      { type: "panchayat_hall", x: -24, z: 6, rotationY: Math.PI / 2, name: "Village Panchayat & Pi 4 Gateway Hall" },
      { type: "village_house", x: -34, z: 26, rotationY: Math.PI, name: "Smart Cottage #1 (East-Facing)" },
      { type: "village_house", x: -22, z: 26, rotationY: Math.PI, name: "Smart Cottage #2 (Solar Thermal)" },
      { type: "village_house", x: -38, z: 8, rotationY: Math.PI / 2, name: "Smart Cottage #3 (Homestead)" },
      { type: "banyan_tree", x: -14, z: 8, name: "Village Community Banyan Tree" },
      { type: "fruit_tree", x: -34, z: 16, name: "Residential Orchard Tree" },
      { type: "fruit_tree", x: -42, z: 22, name: "West Courtyard Mango Tree" },

      // 3. WATERWORKS & IRRIGATION INFRASTRUCTURE (Northwest)
      { type: "village_water_tower", x: -34, z: -24, name: "Municipal Overhead Water Tower (50,000 L)" },
      { type: "water_tank", x: -26, z: -24, name: "Irrigation Buffer Reservoir (5,000 L)", level: 85 },
      { type: "pump_station", x: -20, z: -24, name: "Arduino Mega Dual Pump Station" },
      { type: "solenoid_valve", x: -16, z: -24, name: "Zone-A Solenoid Actuator Valve" },
      { type: "drip_pipe", x: -12, z: -24, name: "Main Drip Irrigation Header" },
      { type: "water_canal", x: -24, z: -14, name: "Stone-Lined Gravity Canal" },
      { type: "sprinkler", x: -8, z: -16, name: "Rotary Field Sprinkler #1" },

      // 4. AGRICULTURAL FIELDS & FARM PLOTS (North-Central)
      { type: "wheat_plot", x: -14, z: -18, name: "Plot A: Bio-Fortified Wheat", moisture: 58 },
      { type: "tomato_trellis", x: -6, z: -18, name: "Plot B: Drip Tomato Trellis", moisture: 64 },
      { type: "corn_row", x: -14, z: -8, name: "Plot C: Sweet Corn Stalks", moisture: 60 },
      { type: "rice_paddy", x: -6, z: -8, name: "Plot D: Water-Efficient Paddy", moisture: 78 },
      { type: "potato_mound", x: -14, z: 0, name: "Plot E: Organic Potato Mounds", moisture: 62 },

      // 5. SOLAR MICROGRID & SUSTAINABLE FACILITIES (Northeast / East)
      { type: "solar_array", x: 20, z: -26, name: "15 kWp Village PV Solar Array" },
      { type: "solar_array", x: 30, z: -26, name: "15 kWp Auxiliary PV Solar Array" },
      { type: "battery_storage", x: 38, z: -24, name: "30 kWh LiFePO4 Battery Bank" },
      { type: "kratky_polyhouse", x: 22, z: -6, name: "AgriHydro Kratky Polyhouse" },
      { type: "agri_mat_shed", x: 24, z: 12, name: "AGRI-MAT Bio-Composite Facility" },
      { type: "tool_shed", x: 14, z: -14, name: "Village Cooperative Tool Shed" },

      // 6. LIVESTOCK SHELTER & PASTURE (South-Central / Southeast)
      { type: "animal_barn", x: 18, z: 28, rotationY: Math.PI, name: "Livestock Shelter #2 (Thermal Monitored)" },
      { type: "livestock_pasture", x: 32, z: 28, name: "Fenced Grazing Pasture & Trough" },

      // 7. ENVIRONMENTAL MONITORING & SECURITY PERIMETER
      { type: "iot_pole", x: 4, z: -2, name: "Central RPi4 + Arduino Uno Telemetry Mast" },
      { type: "anemometer", x: -4, z: -26, name: "Village Weather & Wind Station" },
      { type: "soil_probe", x: -10, z: -14, name: "LoRa Multi-Depth Soil Probe" },
      { type: "security_gate", x: 0, z: 38, name: "Farm Security Gate & LDR Beacon" },
      { type: "security_post", x: -12, z: 36, name: "West Perimeter CCTV & PIR Tower" },
      { type: "security_post", x: 12, z: 36, name: "East Perimeter CCTV & PIR Tower" },
      { type: "fruit_tree", x: 14, z: 24, name: "Community Agro-Forestry Tree" },
      { type: "shrub", x: -6, z: 34, name: "Entrance Ornamental Hedge" }
    ];
  },

  resetToVillageTwin() {
    const farmId = (window.currentActiveFarm && window.currentActiveFarm.id) ? window.currentActiveFarm.id : "default_farm";
    localStorage.removeItem(`farm_3d_village_layout_v2_${farmId}`);
    this.loadActiveFarmLayout();
    this.setCameraPreset("overview");
    if (window.showToast) window.showToast("🏘️ Reset to Smart Village 3D Digital Twin layout!");
  },

  loadActiveFarmLayout() {
    const farmId = (window.currentActiveFarm && window.currentActiveFarm.id) ? window.currentActiveFarm.id : "default_farm";
    let saved = null;
    try {
      const raw = localStorage.getItem(`farm_3d_village_layout_v2_${farmId}`);
      if (raw) saved = JSON.parse(raw);
    } catch (e) {}

    if (!saved || !Array.isArray(saved) || saved.length === 0) {
      saved = this.getDefaultVillageLayout();
    }

    this.objects.forEach(o => this.scene.remove(o.mesh));
    this.objects = [];

    saved.forEach(item => {
      this.placeObject(item.type, item.x, item.z, {
        name: item.name,
        rotationY: item.rotationY,
        cropId: item.cropId,
        moisture: item.moisture,
        level: item.level,
        isUndoRedo: true
      });
    });

    this.renderPlotCards();
  }
};

window.FarmStudio = FarmStudio;
