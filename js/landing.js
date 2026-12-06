/* ============================================================================
   AgriAI Pro v4.6 — Public Landing Page, About & Features Views (js/landing.js)
   Unauthenticated entry experience aligned with Unified Global Design System
   Implements all 14 required landing sections with zero fabricated claims.
============================================================================ */

(function () {
  const LANDING_CAPABILITIES = [
    {
      num: "02",
      id: "landing-platform-intro",
      badge: "Platform Introduction",
      title: "One Agricultural Operating System From Sensor Pin to 3D Digital Twin",
      desc: "AgriAI Pro unifies physical Arduino & Raspberry Pi 4 field gateways, agronomic crop science, live weather intelligence, AI reasoning, and customizable workspace control inside a single browser-based operating system.",
      highlights: ["Offline-capable PWA shell", "SQLite telemetry & assay historian", "Six global visual themes with account sync"],
    },
    {
      num: "03",
      id: "landing-ai-agriculture",
      badge: "AI Agriculture",
      title: "Grounded Gemini Agronomic Reasoning Without Telemetry Hallucination",
      desc: "Powered by the official Google GenAI SDK server-side proxy, AgriBot, Crop Doctor vision analysis, Field Reports, and What-If Simulation Explainers reason strictly over measured farm context and mark every missing measurement transparently.",
      highlights: ["Multimodal Crop Doctor photo triage", "Server-side rate limiting & key isolation", "Clear separation of measured data vs AI advice"],
    },
    {
      num: "04",
      id: "landing-smart-irrigation",
      badge: "Smart Irrigation",
      title: "Safety-First Automated Watering & Nutrient Dosing",
      desc: "Automated pump and solenoid actuation evaluates soil moisture targets, crop water needs, tank float safety interlocks (Pin D2), precipitation lockout (> 15% rain probability), and 3-second nutrient absorption soak cycles.",
      highlights: ["Hardware emergency stop interlock", "Relay transaction tracking (D4–D8)", "Moisture & cumulative flow monitoring"],
    },
    {
      num: "05",
      id: "landing-soil-intelligence",
      badge: "Soil Intelligence",
      title: "AgriSoil Lab Diagnostics & Automated Amendment Logic",
      desc: "Track soil pH, electrical conductivity (EC), organic carbon, and primary macronutrients (N-P-K) alongside persistent SQLite soil assay certificates and lime/fertilizer maintenance schedules.",
      highlights: ["Laboratory & rapid kit provenance", "Target range variance diagnostics", "Automated Soil Maintenance controller bridge"],
    },
    {
      num: "06",
      id: "landing-crop-management",
      badge: "Crop Management",
      title: "171-Crop Agronomic Knowledge Base & Growth Stage Tracker",
      desc: "Inspect crop-specific moisture bands, pH windows, N-P-K demand profiles, heat/frost tolerances, and sowing-to-harvest stage progression across multiple managed farm plots.",
      highlights: ["Multi-farm plot switching", "Crop suitability matching", "Planting-date phenology timeline"],
    },
    {
      num: "07",
      id: "landing-weather-intelligence",
      badge: "Weather Intelligence",
      title: "Hyper-Local Microclimate, VPD & Spray Window Forecasting",
      desc: "Open-Meteo meteorological integration calculates Vapor Pressure Deficit (VPD), Livestock Heat Stress THI, evapotranspiration pressure, and 14-day field spray & irrigation timing.",
      highlights: ["7-day past + 14-day forecast", "Fungal risk & heat stress indices", "Automatic rain-lockout coordination"],
    },
    {
      num: "08",
      id: "landing-3d-twin",
      badge: "3D Farm Twin",
      title: "Interactive Three.js Spatial Farm & Village Digital Twin",
      desc: "Explore crop plots, elevated reservoirs, pump manifold telemetry, moisture contours, and solar microgrid geometry inside real-time 3D WebGL Farm Studio and Village views.",
      highlights: ["Volumetric moisture & NDVI layers", "Live node inspection dock", "Interactive OrbitControls camera"],
    },
    {
      num: "09",
      id: "landing-smart-village",
      badge: "Smart Village Ecosystem",
      title: "Unified Rural OS Beyond the Single Plot",
      desc: "Coordinate Village Command Hub insights alongside Solar Microgrid load shedding, Animal Rescue ultrasonic deterrence, Farm Security perimeter alerts, and Kratky passive hydroponics.",
      highlights: ["Village-wide telemetry overview", "Autonomous hydroponic pH/EC tracking", "Per-subsystem controller mapping"],
    },
    {
      num: "10",
      id: "landing-sustainable-ag",
      badge: "Sustainable Agriculture",
      title: "Circular Economy & Water Stewardship Instrumentation",
      desc: "Measure fertilizer waste avoidance, irrigation conservation ratios, renewable solar offset shares, and regenerative residue loops across ACET and VSS scoring modules.",
      highlights: ["Deterministic conservation ratios", "Circular residue value tracking", "Explainable sustainability breakdowns"],
    },
  ];

  function renderPublicShellHTML() {
    const isAuthed = Boolean(window.AgriAuth && window.AgriAuth.isAuthenticated());
    const user = isAuthed ? window.AgriAuth.getUser() : null;

    return `
      <!-- Top Glassmorphic Public Navigation Bar -->
      <header class="sticky top-0 z-40 public-glass-nav">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button type="button" onclick="AgriLanding.showPublicView('landing')" class="flex items-center gap-2.5 text-left">
            <span class="w-9 h-9 rounded-xl bg-[var(--ds-accent-soft)] border border-[var(--ds-border-strong)] flex items-center justify-center text-lg">🌱</span>
            <span>
              <span class="font-extrabold tracking-tight text-sm sm:text-base block leading-none">AgriAI Pro</span>
              <span class="text-[10px] font-mono text-[var(--ds-accent)] uppercase tracking-wider">Agronomic OS v4.6</span>
            </span>
          </button>

          <nav class="hidden md:flex items-center gap-1 text-xs font-semibold">
            <button type="button" onclick="AgriLanding.showPublicView('landing')" class="px-3.5 py-2 rounded-full hover:bg-[var(--ds-bg-subtle)]">Overview</button>
            <button type="button" onclick="AgriLanding.showPublicView('public-features')" class="px-3.5 py-2 rounded-full hover:bg-[var(--ds-bg-subtle)]">Features</button>
            <button type="button" onclick="AgriLanding.showPublicView('public-about')" class="px-3.5 py-2 rounded-full hover:bg-[var(--ds-bg-subtle)]">About</button>
          </nav>

          <div class="flex items-center gap-2">
            <button id="public-theme-toggle" type="button" onclick="toggleAppTheme()" title="Toggle Light/Dark Theme"
              class="w-9 h-9 rounded-full border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] flex items-center justify-center text-sm">☀️</button>
            ${isAuthed ? `
              <button type="button" onclick="AgriLanding.enterWorkspace()" class="px-4 py-2 rounded-full text-xs font-bold lime-pill-btn">
                Open Workspace (${user ? user.name.split(" ")[0] : "Dashboard"})
              </button>
            ` : `
              <button type="button" onclick="AgriAuth.openAuth('signin')" class="px-3.5 py-2 rounded-full border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] text-xs font-semibold">
                Sign In
              </button>
              <button type="button" onclick="AgriAuth.openAuth('signup')" class="px-4 py-2 rounded-full text-xs font-bold lime-pill-btn">
                Sign Up with Google
              </button>
            `}
          </div>
        </div>
      </header>

      <!-- VIEW 1: 14-SECTION LANDING PAGE -->
      <div id="public-view-landing" class="space-y-16 pb-20">
        <!-- Section 1: Cinematic Agricultural Hero -->
        <section id="landing-hero" class="relative overflow-hidden border-b border-[var(--ds-border)]">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div class="lg:col-span-7 space-y-6">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--ds-border-strong)] bg-[var(--ds-accent-soft)] text-xs font-semibold text-[var(--ds-accent)]">
                <span>🌿</span>
                <span>AgriAI Pro · Autonomous Agronomic Operating System</span>
              </div>
              <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Smarter Agriculture.<br/>
                <span class="text-[var(--ds-accent)]">Intelligent Decisions.</span>
              </h1>
              <p class="text-base sm:text-lg text-[var(--ds-text-secondary)] max-w-2xl leading-relaxed">
                An integrated agricultural operating system combining AI, automation, environmental intelligence and digital twins to make farming more intelligent and sustainable.
              </p>
              <div class="flex flex-wrap items-center gap-3 pt-2">
                <button type="button" onclick="AgriLanding.handleExploreClick()" class="px-6 py-3 rounded-full text-sm font-bold lime-pill-btn shadow-lg">
                  Explore AgriAI Pro →
                </button>
                <button type="button" onclick="AgriLanding.showPublicView('public-features')" class="px-6 py-3 rounded-full text-sm font-semibold border border-[var(--ds-border-strong)] bg-[var(--ds-bg-card)] hover:bg-[var(--ds-bg-subtle)]">
                  Discover Features
                </button>
              </div>
              <div class="grid grid-cols-3 gap-3 pt-4 max-w-xl">
                <div class="ds-card p-3">
                  <div class="text-xs text-[var(--ds-text-muted)]">Crop Database</div>
                  <div class="text-lg font-extrabold font-mono mt-0.5">171+ Crops</div>
                </div>
                <div class="ds-card p-3">
                  <div class="text-xs text-[var(--ds-text-muted)]">Gateway Nodes</div>
                  <div class="text-lg font-extrabold font-mono mt-0.5">Pi 4 + 5 Arduinos</div>
                </div>
                <div class="ds-card p-3">
                  <div class="text-xs text-[var(--ds-text-muted)]">Visual System</div>
                  <div class="text-lg font-extrabold font-mono mt-0.5">6 Master Themes</div>
                </div>
              </div>
            </div>

            <!-- Hero Visual Preview Panel (AgrixAI Aesthetic) -->
            <div class="lg:col-span-5">
              <div class="ds-card p-5 space-y-4">
                <div class="relative rounded-2xl overflow-hidden border border-[var(--ds-border)] aspect-[16/10]">
                  <img src="assets/backgrounds/emerald-fields.svg" alt="AgriAI Pro agricultural terraced valleys" class="w-full h-full object-cover"/>
                  <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-4 flex flex-col justify-end">
                    <div class="flex items-center justify-between text-xs text-emerald-300 font-semibold">
                      <span>3D Farm Twin &amp; Telemetry Preview</span>
                      <span class="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/40">Architecture Showcase</span>
                    </div>
                    <p class="text-xs text-white/90 mt-1">Unified control over field sensors, safety-interlocked pumps, weather VPD, and soil maintenance.</p>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-3 text-xs">
                  <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)]">
                    <div class="text-[var(--ds-text-muted)]">Safety Protocol</div>
                    <div class="font-bold mt-0.5">D2 Float + &gt;15% Rain Lockout</div>
                  </div>
                  <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)]">
                    <div class="text-[var(--ds-text-muted)]">AI Architecture</div>
                    <div class="font-bold mt-0.5">Official google-genai SDK</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Sections 2–10: Core Agricultural Pillars -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Complete System Architecture</p>
              <h2 class="text-2xl sm:text-3xl font-extrabold mt-1">Nine Core Pillars of the Operating System</h2>
            </div>
            <button type="button" onclick="AgriLanding.showPublicView('public-features')" class="text-xs font-semibold text-[var(--ds-accent)] hover:underline">
              Explore Full Capability Matrix →
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${LANDING_CAPABILITIES.map((cap) => `
              <article id="${cap.id}" class="ds-card p-5 flex flex-col justify-between gap-4">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-[var(--ds-accent)]">${cap.badge}</span>
                    <span class="text-xs font-mono text-[var(--ds-text-muted)]">${cap.num}</span>
                  </div>
                  <h3 class="text-base font-bold leading-snug">${cap.title}</h3>
                  <p class="text-xs text-[var(--ds-text-secondary)] leading-relaxed">${cap.desc}</p>
                </div>
                <ul class="pt-3 border-t border-[var(--ds-border)] space-y-1 text-[11px] text-[var(--ds-text-muted)]">
                  ${cap.highlights.map((h) => `<li class="flex items-center gap-1.5"><span class="text-[var(--ds-lime)]">●</span><span>${h}</span></li>`).join("")}
                </ul>
              </article>
            `).join("")}
          </div>
        </section>

        <!-- Section 11: Hardware & Automation Architecture -->
        <section id="landing-hardware-automation" class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="ds-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-6 space-y-4">
              <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Section 11 · Hardware &amp; Automation</p>
              <h2 class="text-2xl sm:text-3xl font-extrabold">Raspberry Pi 4 Central Gateway &amp; Deterministic Field Controllers</h2>
              <p class="text-xs sm:text-sm text-[var(--ds-text-secondary)] leading-relaxed">
                Physical field automation runs deterministically inside dedicated microcontroller nodes and the Raspberry Pi 4 central gateway. Visual layout edits and UI theme switching are strictly isolated and never transmit actuator commands.
              </p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div class="p-3 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)]">
                  <div class="font-bold">Arduino Mega Soil Maintenance</div>
                  <div class="text-[var(--ds-text-muted)] mt-0.5">Relays D4–D8 (Water, N, P, K, Lime) + Tank Float D2</div>
                </div>
                <div class="p-3 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)]">
                  <div class="font-bold">Distributed Village Nodes</div>
                  <div class="text-[var(--ds-text-muted)] mt-0.5">Solar MPPT, Animal Ultrasonic, Security PIR, Kratky Pi Zero</div>
                </div>
              </div>
            </div>
            <div class="lg:col-span-6">
              <div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-input)] font-mono text-xs space-y-2.5">
                <div class="text-[var(--ds-text-muted)] font-sans text-[11px] font-bold uppercase">Gateway Telemetry &amp; Safety Flow</div>
                <div class="p-2.5 rounded-xl border border-[var(--ds-border)] flex items-center justify-between">
                  <span>Arduino Sensors (A0–A2, DHT, D2 Float)</span>
                  <span class="text-[var(--ds-accent)]">USB 9600 baud →</span>
                </div>
                <div class="p-2.5 rounded-xl border border-[var(--ds-border)] flex items-center justify-between">
                  <span>Raspberry Pi 4 Central Hub (pi_hub.py)</span>
                  <span class="text-[var(--ds-lime)]">SQLite WAL Log</span>
                </div>
                <div class="p-2.5 rounded-xl border border-[var(--ds-border)] flex items-center justify-between">
                  <span>Safety Interlock Check (Rain ≤15%, Tank OK)</span>
                  <span class="text-amber-400">3-Phase ACK</span>
                </div>
                <div class="p-2.5 rounded-xl border border-[var(--ds-border)] flex items-center justify-between">
                  <span>Browser Cockpit (Web Serial / REST / RBAC)</span>
                  <span class="text-cyan-400">Role Verified</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Section 12: Interactive Platform Demonstration (Live Theme & UI Preview, No Hardware Writes) -->
        <section id="landing-platform-demo" class="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div class="text-center max-w-2xl mx-auto space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Section 12 · Live Platform Demonstration</p>
            <h2 class="text-2xl sm:text-3xl font-extrabold">Try the Unified Design System Live</h2>
            <p class="text-xs sm:text-sm text-[var(--ds-text-muted)]">Switch between all six master themes right here — every page, chart, card, and panel adapts simultaneously with zero hardware side effects.</p>
          </div>

          <div class="ds-card p-5 space-y-5">
            <div class="flex flex-wrap items-center justify-center gap-2">
              ${(window.AgriTheme ? window.AgriTheme.getCoreThemes() : []).map((t) => `
                <button type="button" onclick="AgriTheme.applyTheme('${t.id}', false)"
                  class="px-3.5 py-2 rounded-full border border-[var(--ds-border)] hover:border-[var(--ds-accent)] text-xs font-semibold flex items-center gap-2 transition-all bg-[var(--ds-bg-subtle)]">
                  <span class="w-3 h-3 rounded-full" style="background:${t.accent}"></span>
                  <span>${t.name}</span>
                </button>
              `).join("")}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] space-y-2">
                <div class="font-bold text-sm">6 Dashboard Presets</div>
                <p class="text-[var(--ds-text-muted)]">Smart Farmer, Scientific Research, Automation Control, Premium Natural, Smart Village &amp; Minimal Comfort presets configure both theme &amp; widget layout.</p>
              </div>
              <div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] space-y-2">
                <div class="font-bold text-sm">Drag-and-Drop Builder</div>
                <p class="text-[var(--ds-text-muted)]">Reorder widgets, resize grid spans, add modules across 7 categories, save custom named workspace layouts and export backups.</p>
              </div>
              <div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] space-y-2">
                <div class="font-bold text-sm">Protected Google OAuth &amp; RBAC</div>
                <p class="text-[var(--ds-text-muted)]">Sign in via Google Identity Services to sync personal themes and access protected agronomic modules according to your assigned role.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Section 13: About AgriAI Pro -->
        <section id="landing-about" class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="ds-card p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div class="space-y-2 max-w-2xl">
              <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Section 13 · About AgriAI Pro</p>
              <h2 class="text-2xl font-extrabold">Built for Transparent, Field-Safe Agronomic Engineering</h2>
              <p class="text-xs sm:text-sm text-[var(--ds-text-secondary)] leading-relaxed">
                AgriAI Pro separates deterministic microcontroller control from cloud AI reasoning and UI presentation. No simulated metrics or AI guesses are ever mislabelled as measured hardware telemetry.
              </p>
            </div>
            <div class="flex flex-wrap gap-3 shrink-0">
              <button type="button" onclick="AgriLanding.showPublicView('public-about')" class="px-5 py-2.5 rounded-full border border-[var(--ds-border-strong)] text-xs font-semibold hover:bg-[var(--ds-bg-subtle)]">Read Architecture Note</button>
              <button type="button" onclick="AgriAuth.openAuth('signup')" class="px-5 py-2.5 rounded-full text-xs font-bold lime-pill-btn">Get Started with Google</button>
            </div>
          </div>
        </section>
      </div>

      <!-- VIEW 2: PUBLIC ABOUT PAGE -->
      <div id="public-view-about" class="hidden max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <button type="button" onclick="AgriLanding.showPublicView('landing')" class="text-xs font-semibold text-[var(--ds-accent)] hover:underline">← Back to Landing</button>
        <div class="ds-card p-6 sm:p-8 space-y-4">
          <h1 class="text-3xl font-extrabold">About AgriAI Pro (v4.6)</h1>
          <p class="text-sm text-[var(--ds-text-secondary)] leading-relaxed">
            AgriAI Pro is an integrated agricultural operating system combining physical Raspberry Pi 4 and Arduino sensor/actuator gateways, deterministic soil and irrigation safety rules, Open-Meteo weather telemetry, Three.js 3D digital twins, and grounded Google Gemini AI assistance.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
            <div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] space-y-1.5">
              <div class="font-bold text-sm">Hardware Isolation Guarantee</div>
              <p class="text-[var(--ds-text-muted)]">Pin assignments (D2 float safety, D4–D8 relays, A0–A2 analog channels), irrigation lockouts, and Automatic Soil Maintenance rules remain strictly separated from UI layouts and visual themes.</p>
            </div>
            <div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] space-y-1.5">
              <div class="font-bold text-sm">Data Provenance &amp; Honesty</div>
              <p class="text-[var(--ds-text-muted)]">Live gateway packets, SQLite logs, weather API responses, simulation scenarios, and AI recommendations are labeled distinctly so operators always know the origin of every number.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- VIEW 3: PUBLIC FEATURES PAGE -->
      <div id="public-view-features" class="hidden max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button type="button" onclick="AgriLanding.showPublicView('landing')" class="text-xs font-semibold text-[var(--ds-accent)] hover:underline">← Back to Landing</button>
            <h1 class="text-3xl font-extrabold mt-2">Platform Feature Catalog</h1>
            <p class="text-xs sm:text-sm text-[var(--ds-text-muted)]">Sign in with Google to launch any module inside the interactive OS workspace.</p>
          </div>
          <button type="button" onclick="AgriLanding.handleExploreClick()" class="px-5 py-2.5 rounded-full text-xs font-bold lime-pill-btn">Launch Workspace →</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          ${LANDING_CAPABILITIES.map((cap) => `
            <div class="ds-card p-5 space-y-2.5">
              <span class="text-[11px] font-bold uppercase text-[var(--ds-accent)]">${cap.badge}</span>
              <h3 class="font-bold text-base">${cap.title}</h3>
              <p class="text-xs text-[var(--ds-text-secondary)] leading-relaxed">${cap.desc}</p>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- VIEW 4: AUTH VIEW (SIGN IN / SIGN UP WITH GOOGLE) -->
      <div id="public-view-auth" class="hidden px-4 sm:px-6 py-14">
        <div id="auth-view-root"></div>
      </div>

      <!-- Section 14: Clean Architectural Footer -->
      <footer id="landing-footer" class="border-t border-[var(--ds-border)] py-8 mt-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ds-text-muted)]">
          <div class="flex items-center gap-2 font-semibold text-[var(--ds-text-primary)]">
            <span>🌱</span>
            <span>AgriAI Pro v4.6 · Autonomous Agronomic OS &amp; Digital Twin</span>
          </div>
          <div class="flex flex-wrap items-center gap-4">
            <button type="button" onclick="AgriLanding.showPublicView('landing')" class="hover:text-[var(--ds-accent)]">Home</button>
            <button type="button" onclick="AgriLanding.showPublicView('public-features')" class="hover:text-[var(--ds-accent)]">Features</button>
            <button type="button" onclick="AgriLanding.showPublicView('public-about')" class="hover:text-[var(--ds-accent)]">About</button>
            <button type="button" onclick="AgriAuth.openAuth('signin')" class="hover:text-[var(--ds-accent)]">Sign In</button>
            <button type="button" onclick="AgriAuth.openAuth('signup')" class="hover:text-[var(--ds-accent)]">Sign Up</button>
          </div>
        </div>
      </footer>
    `;
  }

  window.AgriLanding = {
    init() {
      const shell = document.getElementById("public-shell");
      if (!shell) return;
      shell.innerHTML = renderPublicShellHTML();
      const currentMode = document.documentElement.getAttribute("data-color-mode") || "dark";
      const pubBtn = document.getElementById("public-theme-toggle");
      if (pubBtn) pubBtn.textContent = currentMode === "light" ? "🌙" : "☀️";
    },

    showPublicView(viewId) {
      const publicShell = document.getElementById("public-shell");
      const appWorkspace = document.getElementById("app-workspace");
      if (publicShell && appWorkspace) {
        publicShell.classList.remove("hidden");
        appWorkspace.classList.add("hidden");
      }

      const views = {
        landing: document.getElementById("public-view-landing"),
        "public-about": document.getElementById("public-view-about"),
        "public-features": document.getElementById("public-view-features"),
        "auth-signin": document.getElementById("public-view-auth"),
        "auth-signup": document.getElementById("public-view-auth"),
      };
      Object.values(views).forEach((el) => el && el.classList.add("hidden"));
      const target = views[viewId] || views.landing;
      if (target) target.classList.remove("hidden");
      if ((viewId === "auth-signin" || viewId === "auth-signup") && window.AgriAuth) {
        window.AgriAuth.renderAuthCard(viewId === "auth-signup" ? "signup" : "signin");
      }
      if (viewId && !window.location.hash.includes(viewId)) {
        window.location.hash = `#${viewId}`;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    handleExploreClick() {
      if (window.AgriAuth && window.AgriAuth.isAuthenticated()) {
        this.enterWorkspace();
      } else if (window.AgriAuth) {
        window.AgriAuth.openAuth("signin", "#section-dashboard");
      }
    },

    enterWorkspace() {
      const publicShell = document.getElementById("public-shell");
      const appWorkspace = document.getElementById("app-workspace");
      if (publicShell && appWorkspace) {
        publicShell.classList.add("hidden");
        appWorkspace.classList.remove("hidden");
      }
      if (window.showSection) window.showSection("dashboard");
    },
  };
})();
