/**
 * AgriAI Pro v4.5 - Interactive Farm Studio 3D (Minecraft / Tinkercad Style)
 * Creative WebGL Agronomy & Digital Twin Builder powered by Three.js.
 * Features:
 * - Workplane grid with configurable snap (1m, 2m, 5m, Off)
 * - Categorized building palette (Terrain, Crops, Irrigation, Structures, IoT Sensors)
 * - Click-to-place with live ghost preview
 * - Object selection, transform (move, rotate 90°, duplicate, delete)
 * - Undo / Redo history stack
 * - Camera presets: Perspective Orbit, Top-Down (Map), Front, Side
 * - Live digital twin telemetry sync and interactive irrigation simulation
 * - Persistence per active farm in IndexedDB / localStorage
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

  // Builder Engine State
  toolMode: "select", // "select" | "place"
  selectedPaletteItem: "raised_bed",
  gridSnap: 2, // in meters: 1, 2, 5, or 0 (free)
  activeCategory: "terrain",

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
    iot_pole: { name: "Dual-MCU Telemetry Mast", category: "sensors", icon: "📡", width: 1.5, length: 1.5, height: 4.5, desc: "Solar powered ESP32 + Uno telemetry station" },
    soil_probe: { name: "LoRa Soil Moisture Probe", category: "sensors", icon: "📍", width: 0.8, length: 0.8, height: 1.2, desc: "Multi-depth capacitive moisture & NPK sensor" },
    anemometer: { name: "Weather Station Mast", category: "sensors", icon: "🌪️", width: 1.5, length: 1.5, height: 3.8, desc: "Wind velocity, solar radiation & rain gauge" }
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
    const height = this.container.clientHeight || 540;

    // 1. Scene Setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090d14);
    this.scene.fog = new THREE.FogExp2(0x090d14, 0.0035);

    // 2. Camera Setup
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 1000);
    this.setCameraPreset("iso");

    // 3. Renderer Setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    // 4. Orbit Controls
    if (typeof THREE.OrbitControls !== "undefined") {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.maxPolarAngle = Math.PI / 2.05;
      this.controls.minDistance = 10;
      this.controls.maxDistance = 300;
      this.controls.target.set(0, 0, 0);
    }

    // 5. Lighting
    this.setupLighting();

    // 6. Ground Workplane & Grid
    this.createWorkplane();

    // 7. Raycaster & Mouse Listeners
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.setupEventListeners();

    // 8. Selection Bounding Box Helper
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const boxMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
    this.selectionBox = new THREE.Mesh(boxGeo, boxMat);
    this.selectionBox.visible = false;
    this.scene.add(this.selectionBox);

    // 9. Load Default / Saved Farm Layout
    this.loadActiveFarmLayout();

    // 10. Render Building UI Controls
    this.renderStudioToolbar();
    this.renderPaletteDock();

    this.isInitialized = true;
    this.animate();
  },

  setupLighting() {
    // Ambient Soft Fill
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambient);

    // Key Sunlight
    const sun = new THREE.DirectionalLight(0xfff7e6, 1.1);
    sun.position.set(50, 90, 40);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 250;
    const d = 60;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    this.scene.add(sun);

    // Cool Sky Bounce
    const skyFill = new THREE.DirectionalLight(0x38bdf8, 0.35);
    skyFill.position.set(-50, 40, -40);
    this.scene.add(skyFill);
  },

  createWorkplane() {
    const size = 120;

    // Base Land Terrain
    const groundGeo = new THREE.PlaneGeometry(size, size);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x111927,
      roughness: 0.95,
      metalness: 0.05
    });
    this.groundPlane = new THREE.Mesh(groundGeo, groundMat);
    this.groundPlane.rotation.x = -Math.PI / 2;
    this.groundPlane.position.y = 0;
    this.groundPlane.receiveShadow = true;
    this.groundPlane.userData = { isWorkplane: true };
    this.scene.add(this.groundPlane);

    // Visual Snap Grid
    this.gridHelper = new THREE.GridHelper(size, size / (this.gridSnap || 2), 0x059669, 0x1e293b);
    this.gridHelper.position.y = 0.02;
    this.scene.add(this.gridHelper);

    // Boundary Frame
    const borderGeo = new THREE.BoxGeometry(size, 0.4, size);
    const borderMat = new THREE.MeshBasicMaterial({ color: 0x059669, wireframe: true });
    const border = new THREE.Mesh(borderGeo, borderMat);
    border.position.y = 0.2;
    this.scene.add(border);
  },

  setCameraPreset(preset) {
    if (!this.camera) return;
    if (preset === "iso") {
      this.camera.position.set(45, 65, 75);
      if (this.controls) this.controls.target.set(0, 0, 0);
    } else if (preset === "top") {
      this.camera.position.set(0, 95, 0.1);
      if (this.controls) this.controls.target.set(0, 0, 0);
    } else if (preset === "front") {
      this.camera.position.set(0, 15, 80);
      if (this.controls) this.controls.target.set(0, 5, 0);
    } else if (preset === "side") {
      this.camera.position.set(80, 20, 0);
      if (this.controls) this.controls.target.set(0, 5, 0);
    }
    if (this.controls) this.controls.update();
  },

  setGridSnap(snapMeters) {
    this.gridSnap = parseFloat(snapMeters) || 0;
    if (this.gridHelper) {
      this.scene.remove(this.gridHelper);
      const divisions = this.gridSnap > 0 ? 120 / this.gridSnap : 60;
      this.gridHelper = new THREE.GridHelper(120, divisions, 0x059669, 0x1e293b);
      this.gridHelper.position.y = 0.02;
      this.scene.add(this.gridHelper);
    }
    if (window.showToast) window.showToast(`Grid snap: ${this.gridSnap === 0 ? "OFF (Free placement)" : this.gridSnap + "m"}`);
  },

  setToolMode(mode) {
    this.toolMode = mode;
    const btnSelect = document.getElementById("btn-tool-select");
    const btnPlace = document.getElementById("btn-tool-place");

    if (btnSelect) {
      btnSelect.className = (mode === "select")
        ? "px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 shadow"
        : "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5";
    }
    if (btnPlace) {
      btnPlace.className = (mode === "place")
        ? "px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 shadow"
        : "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5";
    }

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
      window.showToast(`Selected ${item.icon} ${item.name} for placement. Click on grid to build.`);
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
      // Ignore if clicking UI elements
      if (e.target !== dom) return;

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
        // Collect candidate meshes
        const candidateMeshes = this.objects.map(o => o.mesh);
        const intersects = this.raycaster.intersectObjects(candidateMeshes, true);
        if (intersects.length > 0) {
          // Find root object in FarmStudio.objects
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

    // Keyboard Shortcuts: Delete, Ctrl+Z (Undo), Ctrl+Y (Redo), R (Rotate)
    window.addEventListener("keydown", (e) => {
      // Don't intercept if user is typing in an input
      if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;

      if (e.key === "Delete" || e.key === "Backspace") {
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
    const height = this.container.clientHeight || 540;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  },

  // =========================================================================
  // 3D OBJECT CREATION FACTORY
  // =========================================================================
  createMeshForType(type, options = {}) {
    const isGhost = Boolean(options.isGhost);
    const def = this.catalog[type] || this.catalog.soil_voxel;
    const group = new THREE.Group();

    // Material Helper: translucent ghost material or solid material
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
      mesh.castShadow = !isGhost;
      mesh.receiveShadow = !isGhost;
      group.add(mesh);
    } else if (type === "grass_voxel") {
      const geo = new THREE.BoxGeometry(1, 1, 1);
      const mat = getMat(0x166534, { roughness: 0.9 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.5;
      mesh.castShadow = !isGhost;
      group.add(mesh);
    } else if (type === "furrow_bed" || type === "raised_bed") {
      const w = def.width || 4;
      const l = def.length || 2;
      const h = def.height || 0.8;

      // Wooden Frame
      const frameGeo = new THREE.BoxGeometry(w, h, l);
      const frameMat = getMat(0x78350f, { roughness: 0.8 });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.y = h / 2;
      frame.castShadow = !isGhost;
      frame.receiveShadow = !isGhost;
      group.add(frame);

      // Soil Top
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
      path.receiveShadow = !isGhost;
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
      // Soil Bed
      const bedGeo = new THREE.BoxGeometry(4, 0.6, 3);
      const bedMat = getMat(0x27170e);
      const bed = new THREE.Mesh(bedGeo, bedMat);
      bed.position.y = 0.3;
      group.add(bed);

      // Golden wheat stalks
      const plantMat = getMat(0xd97706, { roughness: 0.6 });
      const stalkGeo = new THREE.ConeGeometry(0.2, 1.4, 4);
      for (let x = -1.5; x <= 1.5; x += 0.75) {
        for (let z = -1.1; z <= 1.1; z += 0.75) {
          const plant = new THREE.Mesh(stalkGeo, plantMat);
          plant.position.set(x, 1.1, z);
          plant.castShadow = !isGhost;
          group.add(plant);
        }
      }
    } else if (type === "corn_row") {
      const bedGeo = new THREE.BoxGeometry(4, 0.5, 2);
      const bedMat = getMat(0x27170e);
      const bed = new THREE.Mesh(bedGeo, bedMat);
      bed.position.y = 0.25;
      group.add(bed);

      // Tall corn stalks with tassels
      const stemMat = getMat(0x15803d);
      const tasselMat = getMat(0xfacc15);
      const stalkGeo = new THREE.CylinderGeometry(0.1, 0.15, 2.2, 5);
      const headGeo = new THREE.SphereGeometry(0.35, 5, 5);

      for (let x = -1.6; x <= 1.6; x += 0.8) {
        const stalk = new THREE.Mesh(stalkGeo, stemMat);
        stalk.position.set(x, 1.35, 0);
        stalk.castShadow = !isGhost;
        group.add(stalk);

        const head = new THREE.Mesh(headGeo, tasselMat);
        head.position.set(x, 2.45, 0);
        group.add(head);
      }
    } else if (type === "tomato_trellis") {
      // Timber frame
      const frameMat = getMat(0x78350f);
      const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.2);
      const l1 = new THREE.Mesh(legGeo, frameMat); l1.position.set(-1.8, 1.1, 0); group.add(l1);
      const l2 = new THREE.Mesh(legGeo, frameMat); l2.position.set(1.8, 1.1, 0); group.add(l2);

      // Foliage & Red Tomatoes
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

      // Water surface
      const waterGeo = new THREE.PlaneGeometry(3.7, 2.7);
      const waterMat = getMat(0x0ea5e9, { transparent: true, opacity: 0.7 });
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.52;
      group.add(water);

      // Young shoots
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
      // Trunk
      const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 2.2, 8);
      const trunkMat = getMat(0x5c3d2e);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.1;
      trunk.castShadow = !isGhost;
      group.add(trunk);

      // Canopy
      const canopyGeo = new THREE.SphereGeometry(1.6, 12, 12);
      const canopyMat = getMat(0x15803d, { roughness: 0.8 });
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.y = 2.8;
      canopy.castShadow = !isGhost;
      group.add(canopy);

      // Fruit dots (Red Apples/Oranges)
      const appleGeo = new THREE.SphereGeometry(0.16, 6, 6);
      const appleMat = getMat(0xf43f5e);
      [[0.8, 2.6, 0.8], [-0.7, 2.4, 0.9], [0, 3.2, 1.3], [0.9, 2.8, -0.7]].forEach(([ax, ay, az]) => {
        const apple = new THREE.Mesh(appleGeo, appleMat);
        apple.position.set(ax, ay, az);
        group.add(apple);
      });
    } else if (type === "shrub") {
      const bushGeo = new THREE.SphereGeometry(0.8, 8, 8);
      const bushMat = getMat(0x166534, { roughness: 0.8 });
      const bush = new THREE.Mesh(bushGeo, bushMat);
      bush.position.y = 0.7;
      bush.scale.set(1.2, 0.8, 1.2);
      group.add(bush);
    } else if (type === "water_tank") {
      const r = 2.0;
      const h = 4.5;

      // Tank Body
      const tankGeo = new THREE.CylinderGeometry(r, r, h, 24);
      const tankMat = getMat(0x0284c7, { metalness: 0.3, roughness: 0.4, transparent: true, opacity: isGhost ? 0.4 : 0.85 });
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.y = h / 2;
      tank.castShadow = !isGhost;
      group.add(tank);

      // Water Level Indicator Band
      const ringGeo = new THREE.TorusGeometry(r + 0.08, 0.1, 8, 24);
      const ringMat = getMat(0x38bdf8);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = h * 0.8;
      group.add(ring);
    } else if (type === "pump_station") {
      const boxGeo = new THREE.BoxGeometry(2, 1.4, 2);
      const boxMat = getMat(0xd97706, { metalness: 0.4 });
      const box = new THREE.Mesh(boxGeo, boxMat);
      box.position.y = 0.7;
      group.add(box);

      // Intake / Outlet pipe
      const pipeGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.2, 12);
      const pipeMat = getMat(0x0284c7);
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(1.0, 0.7, 0);
      group.add(pipe);
    } else if (type === "drip_pipe") {
      const pipeGeo = new THREE.CylinderGeometry(0.12, 0.12, 4, 12);
      const pipeMat = getMat(0x06b6d4, { metalness: 0.2 });
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.y = 0.15;
      group.add(pipe);

      // Connectors
      const connGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 12);
      const connMat = getMat(0x0f172a);
      [-1.9, 0, 1.9].forEach(cx => {
        const conn = new THREE.Mesh(connGeo, connMat);
        conn.rotation.z = Math.PI / 2;
        conn.position.set(cx, 0.15, 0);
        group.add(conn);
      });
    } else if (type === "solenoid_valve") {
      const bodyGeo = new THREE.BoxGeometry(1, 0.8, 1);
      const bodyMat = getMat(0xca8a04, { metalness: 0.6 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.4;
      group.add(body);

      const coilGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.6, 12);
      const coilMat = getMat(0x0f172a);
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
      // Arched greenhouse
      const w = 8, h = 4, l = 6;
      const frameGeo = new THREE.BoxGeometry(w, h, l);
      const frameMat = getMat(0x38bdf8, { transparent: true, opacity: isGhost ? 0.3 : 0.45, roughness: 0.2 });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.y = h / 2;
      group.add(frame);

      // Steel Ribs
      const ribMat = getMat(0x94a3b8, { wireframe: true });
      const rib = new THREE.Mesh(frameGeo, ribMat);
      rib.position.y = h / 2;
      group.add(rib);
    } else if (type === "tool_shed") {
      // Shed Walls
      const wallsGeo = new THREE.BoxGeometry(4, 2.8, 4);
      const wallsMat = getMat(0x854d0e);
      const walls = new THREE.Mesh(wallsGeo, wallsMat);
      walls.position.y = 1.4;
      walls.castShadow = !isGhost;
      group.add(walls);

      // Roof
      const roofGeo = new THREE.ConeGeometry(3.2, 1.4, 4);
      const roofMat = getMat(0x991b1b);
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 3.5;
      group.add(roof);
    } else if (type === "shade_net") {
      // 4 Corner Posts
      const postGeo = new THREE.CylinderGeometry(0.1, 0.1, 3.2);
      const postMat = getMat(0x52525b);
      [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(px, 1.6, pz);
        group.add(post);
      });

      // Dark Green Mesh Canopy
      const netGeo = new THREE.PlaneGeometry(6, 6);
      const netMat = getMat(0x064e3b, { transparent: true, opacity: isGhost ? 0.35 : 0.65 });
      const net = new THREE.Mesh(netGeo, netMat);
      net.rotation.x = -Math.PI / 2;
      net.position.y = 3.2;
      group.add(net);
    } else if (type === "iot_pole") {
      // Vertical Mast
      const mastGeo = new THREE.CylinderGeometry(0.08, 0.12, 4.2);
      const mastMat = getMat(0x64748b, { metalness: 0.6 });
      const mast = new THREE.Mesh(mastGeo, mastMat);
      mast.position.y = 2.1;
      mast.castShadow = !isGhost;
      group.add(mast);

      // Electronics Enclosure Box
      const boxGeo = new THREE.BoxGeometry(0.8, 1.0, 0.5);
      const boxMat = getMat(0x0f172a, { metalness: 0.3 });
      const box = new THREE.Mesh(boxGeo, boxMat);
      box.position.set(0, 2.2, 0.3);
      group.add(box);

      // Solar Panel
      const panelGeo = new THREE.BoxGeometry(1.2, 0.08, 0.8);
      const panelMat = getMat(0x1e3a8a, { metalness: 0.7, roughness: 0.2 });
      const panel = new THREE.Mesh(panelGeo, panelMat);
      panel.rotation.x = Math.PI / 6;
      panel.position.set(0, 3.8, 0.2);
      group.add(panel);

      // Heartbeat LED
      const ledGeo = new THREE.SphereGeometry(0.08, 8, 8);
      const ledMat = getMat(0x10b981);
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(0, 2.5, 0.56);
      group.add(led);
    } else if (type === "soil_probe") {
      const probeGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.2);
      const probeMat = getMat(0x38bdf8, { metalness: 0.7 });
      const probe = new THREE.Mesh(probeGeo, probeMat);
      probe.position.y = 0.6;
      group.add(probe);

      const headGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3);
      const headMat = getMat(0x0f172a);
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = 1.1;
      group.add(head);
    } else if (type === "anemometer") {
      const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.6);
      const poleMat = getMat(0x94a3b8);
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 1.8;
      group.add(pole);

      const topGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const topMat = getMat(0xf59e0b);
      const top = new THREE.Mesh(topGeo, topMat);
      top.position.y = 3.6;
      group.add(top);
    }

    return group;
  },

  // =========================================================================
  // ACTIONS: PLACE, SELECT, ROTATE, DUPLICATE, DELETE, UNDO/REDO
  // =========================================================================
  placeObject(type, x, z, options = {}) {
    const def = this.catalog[type] || this.catalog.soil_voxel;
    const mesh = this.createMeshForType(type, { isGhost: false });
    mesh.position.set(x, options.y || 0, z);
    if (options.rotationY) mesh.rotation.y = options.rotationY;

    const farmObj = {
      id: "obj_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      type: type,
      name: options.name || def.name,
      category: def.category,
      x: x,
      y: options.y || 0,
      z: z,
      rotationY: options.rotationY || 0,
      cropId: options.cropId || def.cropId || null,
      moisture: options.moisture !== undefined ? options.moisture : (def.moisture || 55),
      mesh: mesh
    };

    mesh.userData = { farmObject: farmObj };
    this.scene.add(mesh);
    this.objects.push(farmObj);

    // Record in Undo History
    if (!options.isUndoRedo) {
      this.undoStack.push({ action: "place", objId: farmObj.id, snapshot: this.serializeObject(farmObj) });
      this.redoStack = [];
    }

    if (window.playRelayClick) window.playRelayClick(800);
    this.selectObject(farmObj);
    this.renderPlotCards();
    return farmObj;
  },

  selectObject(farmObj) {
    this.selectedObject = farmObj;

    // Highlight bounding box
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
    if (!this.selectedObject) {
      if (window.showToast) window.showToast("Click an object in 3D first to rotate it.");
      return;
    }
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

    if (window.playRelayClick) window.playRelayClick(650);
    this.renderPropertiesDrawer(this.selectedObject);
  },

  duplicateSelected() {
    if (!this.selectedObject) return;
    const cur = this.selectedObject;
    const offset = this.gridSnap || 2;
    const newObj = this.placeObject(cur.type, cur.x + offset, cur.z + offset, {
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
    if (window.showToast) window.showToast(`Deleted ${obj.name}`);
  },

  undo() {
    if (this.undoStack.length === 0) {
      if (window.showToast) window.showToast("Nothing to undo.");
      return;
    }
    const record = this.undoStack.pop();
    if (record.action === "place") {
      const obj = this.objects.find(o => o.id === record.objId);
      if (obj) {
        this.scene.remove(obj.mesh);
        this.objects = this.objects.filter(o => o.id !== record.objId);
        this.redoStack.push(record);
      }
    } else if (record.action === "delete") {
      const restored = this.deserializeObject(record.snapshot);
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
    if (window.showToast) window.showToast("↩️ Undo performed.");
  },

  redo() {
    if (this.redoStack.length === 0) {
      if (window.showToast) window.showToast("Nothing to redo.");
      return;
    }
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
    if (window.showToast) window.showToast("↪️ Redo performed.");
  },

  clearAllObjects() {
    if (!confirm("Are you sure you want to clear all objects from the 3D Farm Studio?")) return;
    this.objects.forEach(o => this.scene.remove(o.mesh));
    this.objects = [];
    this.deselectObject();
    this.renderPlotCards();
    if (window.showToast) window.showToast("Workplane cleared.");
  },

  // =========================================================================
  // DIGITAL TWIN SIMULATION & ANIMATION LOOP
  // =========================================================================
  simulateIrrigationFlow() {
    this.isIrrigatingAnimation = true;
    this.irrigationPulseTime = 0;

    // Raise moisture in all crop beds by +5%
    this.objects.forEach(o => {
      if (o.category === "crops" || o.category === "terrain") {
        o.moisture = Math.min(88, (o.moisture || 55) + 5);
      }
    });

    if (window.showToast) {
      window.showToast("💧 Simulated high-pressure drip flow active! Soil moisture +5% across plots.");
    }

    if (window.playRelayClick) window.playRelayClick(750);
    this.renderPlotCards();

    setTimeout(() => {
      this.isIrrigatingAnimation = false;
    }, 4500);
  },

  animate() {
    this.animationId = requestAnimationFrame(() => this.animate());

    if (this.controls) this.controls.update();

    // Irrigation water pulse animation on pipes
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
  // UI PANELS & DOCK RENDERING
  // =========================================================================
  renderStudioToolbar() {
    const bar = document.getElementById("farm-studio-toolbar");
    if (!bar) return;

    bar.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs">
        
        <!-- Left: Tool Selector -->
        <div class="flex items-center gap-1.5">
          <button id="btn-tool-select" onclick="FarmStudio.setToolMode('select')" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 shadow" title="Select, inspect & edit objects (Shortcut: Click)">
            <span>🖱️</span> <span>Select / Edit</span>
          </button>
          <button id="btn-tool-place" onclick="FarmStudio.setToolMode('place')" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5" title="Click grid to place selected palette item">
            <span>➕</span> <span>Place Tool</span>
          </button>
          <span class="text-slate-700">|</span>
          <button onclick="FarmStudio.rotateSelected()" class="p-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white" title="Rotate selected object 90° (Shortcut: R)">
            <span>🔄 Rotate 90°</span>
          </button>
          <button onclick="FarmStudio.duplicateSelected()" class="p-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white" title="Duplicate selected object (Shortcut: Ctrl+D)">
            <span>📋 Duplicate</span>
          </button>
          <button onclick="FarmStudio.deleteSelected()" class="p-1.5 px-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/40" title="Delete selected object (Shortcut: Del)">
            <span>🗑️ Delete</span>
          </button>
        </div>

        <!-- Center: Grid Snap & History -->
        <div class="flex items-center gap-2">
          <div class="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
            <span class="text-slate-500 text-[11px]">Snap:</span>
            <button onclick="FarmStudio.setGridSnap(1)" class="px-1.5 py-0.5 rounded text-[11px] ${this.gridSnap === 1 ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'}">1m</button>
            <button onclick="FarmStudio.setGridSnap(2)" class="px-1.5 py-0.5 rounded text-[11px] ${this.gridSnap === 2 ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'}">2m</button>
            <button onclick="FarmStudio.setGridSnap(5)" class="px-1.5 py-0.5 rounded text-[11px] ${this.gridSnap === 5 ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'}">5m</button>
            <button onclick="FarmStudio.setGridSnap(0)" class="px-1.5 py-0.5 rounded text-[11px] ${this.gridSnap === 0 ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'}">Off</button>
          </div>

          <button onclick="FarmStudio.undo()" class="p-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300" title="Undo (Ctrl+Z)">
            <span>↩️</span>
          </button>
          <button onclick="FarmStudio.redo()" class="p-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300" title="Redo (Ctrl+Y)">
            <span>↪️</span>
          </button>
        </div>

        <!-- Right: Camera Presets & Actions -->
        <div class="flex items-center gap-1.5">
          <div class="flex items-center bg-slate-950 rounded-xl p-0.5 border border-slate-800">
            <button onclick="FarmStudio.setCameraPreset('iso')" class="px-2 py-1 rounded-lg text-[11px] text-slate-300 hover:text-white font-medium" title="Isometric 3D Orbit">📐 3D</button>
            <button onclick="FarmStudio.setCameraPreset('top')" class="px-2 py-1 rounded-lg text-[11px] text-slate-300 hover:text-white font-medium" title="Top-Down Bird's Eye Map">🗺️ Map</button>
            <button onclick="FarmStudio.setCameraPreset('front')" class="px-2 py-1 rounded-lg text-[11px] text-slate-300 hover:text-white font-medium" title="Front View">👁️ Front</button>
          </div>

          <button onclick="FarmStudio.simulateIrrigationFlow()" class="px-3 py-1.5 rounded-xl bg-cyan-600/30 text-cyan-300 hover:bg-cyan-600/50 border border-cyan-500/40 font-bold flex items-center gap-1 shadow" title="Animate pipe flow & moisture recharge">
            <span>💧 Flow Test</span>
          </button>
          <button onclick="FarmStudio.saveActiveFarmLayout()" class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center gap-1 shadow" title="Persist 3D Layout to Farm Profile">
            <span>💾 Save</span>
          </button>
          <button onclick="FarmStudio.clearAllObjects()" class="p-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400" title="Reset workplane">
            <span>🧹</span>
          </button>
        </div>
      </div>
    `;
  },

  renderPaletteDock() {
    const dock = document.getElementById("farm-studio-palette-dock");
    if (!dock) return;

    const categories = [
      { id: "terrain", name: "Terrain & Beds", icon: "🟫" },
      { id: "crops", name: "Crops & Flora", icon: "🌾" },
      { id: "irrigation", name: "Irrigation", icon: "💧" },
      { id: "structures", name: "Structures", icon: "🏛️" },
      { id: "sensors", name: "IoT Sensors", icon: "📡" }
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
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }">
              <span>${c.icon}</span> <span>${c.name}</span>
            </button>
          `).join("")}
        </div>

        <!-- Items Grid in Selected Category -->
        <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          ${itemsInCat.map(([key, item]) => `
            <button onclick="FarmStudio.selectPaletteItem('${key}')" data-type="${key}" class="palette-item-card p-3 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-all text-left flex flex-col justify-between space-y-1.5 hover:border-emerald-500/50 ${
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

  renderPropertiesDrawer(obj) {
    let drawer = document.getElementById("farm-studio-inspector-drawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "farm-studio-inspector-drawer";
      drawer.className = "absolute top-4 right-4 z-30 w-80 p-4 rounded-2xl bg-slate-950/95 border border-slate-800 shadow-2xl backdrop-blur-xl text-xs space-y-3";
      if (this.container) this.container.appendChild(drawer);
    }

    if (!obj) {
      drawer.classList.add("hidden");
      return;
    }

    const def = this.catalog[obj.type] || {};

    drawer.classList.remove("hidden");
    drawer.innerHTML = `
      <div class="flex items-center justify-between pb-2 border-b border-slate-800">
        <div class="flex items-center gap-2">
          <span class="text-xl">${def.icon || '📦'}</span>
          <div>
            <h4 class="font-bold text-white text-sm leading-tight">${obj.name}</h4>
            <span class="text-[10px] text-emerald-400 font-mono uppercase">${obj.category}</span>
          </div>
        </div>
        <button onclick="FarmStudio.deselectObject()" class="p-1 rounded-lg text-slate-500 hover:text-white">✕</button>
      </div>

      <!-- Coordinates & Orientation -->
      <div class="space-y-2">
        <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Placement Coordinates (Meters)</span>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="p-2 rounded-xl bg-slate-900 border border-slate-800">
            <span class="text-slate-500 block text-[10px]">Position X</span>
            <input type="number" step="1" value="${Math.round(obj.x)}" onchange="FarmStudio.updateObjectPos('${obj.id}', 'x', this.value)" class="w-full bg-transparent text-white font-mono font-bold focus:outline-none">
          </div>
          <div class="p-2 rounded-xl bg-slate-900 border border-slate-800">
            <span class="text-slate-500 block text-[10px]">Position Z</span>
            <input type="number" step="1" value="${Math.round(obj.z)}" onchange="FarmStudio.updateObjectPos('${obj.id}', 'z', this.value)" class="w-full bg-transparent text-white font-mono font-bold focus:outline-none">
          </div>
        </div>
      </div>

      <!-- Crop & Moisture Controls (For Plots/Beds) -->
      ${(obj.category === "crops" || obj.category === "terrain") ? `
        <div class="space-y-2 pt-2 border-t border-slate-800">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Soil Moisture Digital Twin</span>
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-300">Moisture:</span>
            <span class="text-xs font-bold text-emerald-400 font-mono">${Math.round(obj.moisture || 55)}%</span>
          </div>
          <input type="range" min="15" max="95" value="${Math.round(obj.moisture || 55)}" oninput="FarmStudio.updateObjectMoisture('${obj.id}', this.value)" class="w-full accent-emerald-500 cursor-pointer">
        </div>
      ` : ''}

      <!-- Actions -->
      <div class="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
        <button onclick="FarmStudio.rotateSelected()" class="flex-1 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-xs">
          🔄 Rotate 90°
        </button>
        <button onclick="FarmStudio.duplicateSelected()" class="flex-1 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-xs">
          📋 Duplicate
        </button>
        <button onclick="FarmStudio.deleteSelected()" class="p-1.5 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs">
          🗑️
        </button>
      </div>
    `;
  },

  updateObjectPos(objId, axis, val) {
    const obj = this.objects.find(o => o.id === objId);
    if (!obj || !obj.mesh) return;
    const n = parseFloat(val) || 0;
    if (axis === "x") {
      obj.x = n;
      obj.mesh.position.x = n;
    } else if (axis === "z") {
      obj.z = n;
      obj.mesh.position.z = n;
    }
    this.selectObject(obj);
  },

  updateObjectMoisture(objId, val) {
    const obj = this.objects.find(o => o.id === objId);
    if (!obj) return;
    obj.moisture = parseFloat(val);
    this.renderPlotCards();
    this.renderPropertiesDrawer(obj);
  },

  renderPlotCards() {
    const list = document.getElementById("farm-studio-plots-list");
    if (!list) return;

    const plots = this.objects.filter(o => o.category === "crops" || o.type.includes("bed"));
    if (plots.length === 0) {
      list.innerHTML = `
        <div class="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center text-slate-500 text-xs">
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
        <div onclick="FarmStudio.focusObject('${p.id}')" class="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 cursor-pointer flex items-center justify-between text-xs transition-all">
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
      localStorage.setItem(`farm_3d_layout_${farmId}`, JSON.stringify(layout));
      if (window.AgriDB && AgriDB.Layouts) {
        AgriDB.Layouts.save(farmId, layout);
      }
      if (window.showToast) window.showToast(`Saved 3D layout (${layout.length} objects) for this farm!`);
    } catch (e) {
      console.error("Save layout failed:", e);
    }
  },

  loadFarmLayout(farmId) {
    this.loadActiveFarmLayout();
  },

  loadActiveFarmLayout() {
    const farmId = (window.currentActiveFarm && window.currentActiveFarm.id) ? window.currentActiveFarm.id : "default_farm";
    let saved = null;
    try {
      const raw = localStorage.getItem(`farm_3d_layout_${farmId}`);
      if (raw) saved = JSON.parse(raw);
    } catch (e) {}

    // Default template layout if no saved data exists
    if (!saved || !Array.isArray(saved) || saved.length === 0) {
      saved = [
        { type: "water_tank", x: -28, z: -20, name: "Reservoir Alpha", level: 85 },
        { type: "pump_station", x: -22, z: -20, name: "Main Drip Pump" },
        { type: "drip_pipe", x: -16, z: -20 },
        { type: "wheat_plot", x: -10, z: -10, name: "North Plot (Wheat)", moisture: 60 },
        { type: "tomato_trellis", x: 12, z: -10, name: "East Plot (Tomato)", moisture: 65 },
        { type: "raised_bed", x: -10, z: 12, name: "South Raised Bed", moisture: 58 },
        { type: "fruit_tree", x: 18, z: 14, name: "Orchard Tree" },
        { type: "iot_pole", x: 0, z: 0, name: "Central IoT Mast" }
      ];
    }

    // Clear existing objects
    this.objects.forEach(o => this.scene.remove(o.mesh));
    this.objects = [];

    saved.forEach(item => {
      this.placeObject(item.type, item.x, item.z, {
        name: item.name,
        rotationY: item.rotationY,
        cropId: item.cropId,
        moisture: item.moisture,
        isUndoRedo: true
      });
    });

    this.renderPlotCards();
  }
};

window.FarmStudio = FarmStudio;
