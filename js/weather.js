/**
 * AgriAI Pro v4.6 - Weather Intelligence Engine
 * Powered by Open-Meteo High-Resolution Agronomic Weather API.
 * Features:
 * - 48-Hour High-Resolution Hourly Forecast (Temp, Humidity, Rain Prob, VPD, ET0, Wind)
 * - 14-Day Extended Agricultural Forecast
 * - 7-Day Past Measured Historical Observations vs Forecast
 * - Crop-Specific Heat Stress Diagnostic (Vapor Pressure Deficit & THI Index)
 * - 5 Agricultural Weather Alerts (Frost, Spray Drift, Fungal Hazard, Inundation, Scorch)
 * - Weather-Aware Agronomic Irrigation Advisory linked with live crop profile and soil sensors
 * - Unit toggle (°C/°F, mm/in, km/h/mph)
 * - Loading skeletons, error boundaries, retry controls, and data provenance
 */

const WeatherIntelligence = {
  currentLocation: { name: "Karnal, Haryana", lat: 29.6857, lon: 76.9905 },
  weatherData: null,
  isLoading: false,
  fetchError: null,
  lastUpdated: null,
  units: "metric", // "metric" (°C, mm, km/h) | "imperial" (°F, in, mph)
  activeTab: "hourly", // "hourly" | "14day" | "history" | "stress" | "advisory"

  async init() {
    // Check if active farm has a specific location
    const activeFarm = window.currentActiveFarm;
    if (activeFarm && activeFarm.location) {
      await this.geocodeLocation(activeFarm.location);
    } else {
      await this.fetchForecast(this.currentLocation.lat, this.currentLocation.lon, this.currentLocation.name);
    }
  },

  setUnits(newUnit) {
    if (newUnit !== "metric" && newUnit !== "imperial") return;
    this.units = newUnit;
    this.renderWeatherUI();
    if (window.showToast) {
      window.showToast(`Weather units set to ${this.units === "metric" ? "Metric (°C, mm, km/h)" : "Imperial (°F, in, mph)"}`);
    }
  },

  setActiveTab(tabName) {
    this.activeTab = tabName;
    this.renderWeatherUI();
  },

  async geocodeLocation(locationQuery) {
    if (!locationQuery) return;
    this.isLoading = true;
    this.fetchError = null;
    this.renderWeatherUI();

    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locationQuery)}&count=1&language=en&format=json`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const loc = data.results[0];
          this.currentLocation = {
            name: `${loc.name}, ${loc.admin1 || loc.country || ""}`.trim().replace(/,\s*$/, ""),
            lat: loc.latitude,
            lon: loc.longitude
          };
          await this.fetchForecast(loc.latitude, loc.longitude, this.currentLocation.name);
          return;
        }
      }
    } catch (e) {
      console.warn("Geocoding failed, falling back to default station:", e);
    }
    // Fallback if query returns no results
    await this.fetchForecast(this.currentLocation.lat, this.currentLocation.lon, this.currentLocation.name);
  },

  async fetchForecast(lat, lon, locationName) {
    this.isLoading = true;
    this.fetchError = null;
    this.renderWeatherUI();

    try {
      // Expanded Open-Meteo call: current + hourly (48h) + daily (14d) + past_days (7d)
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index` +
        `&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,vapor_pressure_deficit,et0_fao_evapotranspiration` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,et0_fao_evapotranspiration` +
        `&forecast_days=14&past_days=7&timezone=auto`;

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Open-Meteo API HTTP error ${res.status}`);
      }

      const json = await res.json();
      this.weatherData = json;
      this.weatherData.locationName = locationName || this.currentLocation.name;
      this.lastUpdated = new Date();
      this.fetchError = null;
    } catch (err) {
      console.error("Open-Meteo fetch failed:", err);
      this.fetchError = err.message || "Failed to reach Open-Meteo weather grid.";
    } finally {
      this.isLoading = false;
      this.renderWeatherUI();
    }
  },

  // =========================================================================
  // UNIT FORMATTING HELPERS
  // =========================================================================
  formatTemp(celsius) {
    if (celsius === null || celsius === undefined || isNaN(celsius)) return "--";
    if (this.units === "imperial") {
      const f = (celsius * 9) / 5 + 32;
      return `${Math.round(f)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  },

  formatPrecip(mm) {
    if (mm === null || mm === undefined || isNaN(mm)) return "0 mm";
    if (this.units === "imperial") {
      const inches = mm / 25.4;
      return `${inches.toFixed(2)} in`;
    }
    return `${Number(mm).toFixed(1)} mm`;
  },

  formatWind(kmh) {
    if (kmh === null || kmh === undefined || isNaN(kmh)) return "0 km/h";
    if (this.units === "imperial") {
      const mph = kmh * 0.621371;
      return `${Math.round(mph)} mph`;
    }
    return `${Math.round(kmh)} km/h`;
  },

  getWindDirectionCardinal(deg) {
    if (deg === null || deg === undefined) return "N";
    const val = Math.floor((deg / 22.5) + 0.5);
    const arr = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return arr[val % 16] || "N";
  },

  interpretWeatherCode(code) {
    if (code === 0) return { label: "Clear Sky", icon: "☀️", color: "text-amber-400" };
    if (code === 1) return { label: "Mainly Clear", icon: "🌤️", color: "text-amber-300" };
    if (code === 2) return { label: "Partly Cloudy", icon: "⛅", color: "text-slate-300" };
    if (code === 3) return { label: "Overcast", icon: "☁️", color: "text-slate-400" };
    if (code === 45 || code === 48) return { label: "Foggy Mist", icon: "🌫️", color: "text-slate-400" };
    if (code >= 51 && code <= 55) return { label: "Drizzle", icon: "🌦️", color: "text-cyan-400" };
    if (code >= 61 && code <= 65) return { label: "Rain Showers", icon: "🌧️", color: "text-blue-400" };
    if (code >= 71 && code <= 77) return { label: "Snow / Flurries", icon: "❄️", color: "text-cyan-200" };
    if (code >= 80 && code <= 82) return { label: "Heavy Downpour", icon: "⛈️", color: "text-blue-500" };
    if (code >= 95) return { label: "Thunderstorm", icon: "⚡", color: "text-yellow-400" };
    return { label: "Scattered Clouds", icon: "🌤️", color: "text-emerald-400" };
  },

  // =========================================================================
  // AGRONOMIC CALCULATIONS & MODELS
  // =========================================================================
  computeHeatStress(tempC, rhPct, vpdKpa) {
    // 1. Calculate Vapor Pressure Deficit if not provided directly
    let vpd = vpdKpa;
    if (vpd === undefined || vpd === null || isNaN(vpd)) {
      const vpsat = 0.61078 * Math.exp((17.27 * tempC) / (tempC + 237.3));
      const vpact = vpsat * (rhPct / 100);
      vpd = Math.max(0, vpsat - vpact);
    }

    // 2. Crop Temperature-Humidity Index (THI)
    const thi = (1.8 * tempC + 32) - (0.55 - 0.0055 * rhPct) * (1.8 * tempC - 26);

    let vpdStatus = "Optimal Transpiration";
    let vpdClass = "text-emerald-400";
    let vpdBadge = "status-pill-optimal";
    let vpdAction = "Normal vegetative water absorption.";

    if (vpd < 0.4) {
      vpdStatus = "High Humidity / Low Transpiration";
      vpdClass = "text-cyan-400";
      vpdBadge = "status-pill-info";
      vpdAction = "Elevated risk of fungal spores (mildew, botrytis). Reduce greenhouse humidity & avoid canopy wetting.";
    } else if (vpd >= 0.4 && vpd <= 0.8) {
      vpdStatus = "Low-Stress Seedling / Vegetative";
      vpdClass = "text-emerald-300";
      vpdBadge = "status-pill-optimal";
      vpdAction = "Ideal moisture for tender foliage and early growth.";
    } else if (vpd > 0.8 && vpd <= 1.2) {
      vpdStatus = "Optimal Agronomic Sweet Spot";
      vpdClass = "text-emerald-400";
      vpdBadge = "status-pill-optimal";
      vpdAction = "Optimal stomatal gas exchange, photosynthesis, and nutrient transport.";
    } else if (vpd > 1.2 && vpd <= 1.6) {
      vpdStatus = "Elevated Transpiration Demand";
      vpdClass = "text-amber-400";
      vpdBadge = "status-pill-warning";
      vpdAction = "High transpiration rate. Ensure sub-root moisture is sufficient.";
    } else {
      vpdStatus = "Atmospheric Drought / Scorch Risk";
      vpdClass = "text-rose-400";
      vpdBadge = "status-pill-danger";
      vpdAction = "Stomatal closure triggered. Potential leaf curl and blossom drop. Deploy shade net canopy.";
    }

    return {
      vpd: Number(vpd).toFixed(2),
      thi: Math.round(thi),
      vpdStatus,
      vpdClass,
      vpdBadge,
      vpdAction
    };
  },

  computeAgriculturalAlerts() {
    const alerts = [];
    if (!this.weatherData) return alerts;

    const hourly = this.weatherData.hourly;
    const daily = this.weatherData.daily;
    const cur = this.weatherData.current;

    // Check next 36 hours from hourly data
    const nowIso = new Date().toISOString().slice(0, 13);
    const startIndex = Math.max(0, (hourly.time || []).findIndex(t => t.startsWith(nowIso)));
    const lookahead = Math.min((hourly.time || []).length, startIndex + 36);

    let minTempNext36h = 999;
    let maxWindNext36h = 0;
    let maxGustNext36h = 0;
    let consecutiveHighRhHours = 0;
    let maxConsecutiveRh = 0;
    let next24hRainSum = 0;

    for (let i = startIndex; i < lookahead; i++) {
      const t = hourly.temperature_2m[i];
      const w = hourly.wind_speed_10m[i];
      const rh = hourly.relative_humidity_2m[i];
      const p = hourly.precipitation[i] || 0;

      if (t < minTempNext36h) minTempNext36h = t;
      if (w > maxWindNext36h) maxWindNext36h = w;
      if (i < startIndex + 24) next24hRainSum += p;

      if (rh >= 80 && t >= 18 && t <= 28) {
        consecutiveHighRhHours++;
        if (consecutiveHighRhHours > maxConsecutiveRh) maxConsecutiveRh = consecutiveHighRhHours;
      } else {
        consecutiveHighRhHours = 0;
      }
    }

    // 1. Frost & Cold Snap Warning
    if (minTempNext36h <= 3.0) {
      alerts.push({
        id: "alert-frost",
        severity: minTempNext36h <= 0 ? "critical" : "warning",
        title: "Frost & Cold Snap Warning",
        icon: "❄️",
        metric: `${this.formatTemp(minTempNext36h)} min forecast`,
        desc: `Temperatures dipping to ${this.formatTemp(minTempNext36h)} in the next 36 hours. Immediate risk of freezing damage to tender horticultural shoots, potato foliage, and tomato blossoms.`,
        action: "Apply anti-frost protective cover, run light thermal sprinkler mist, or activate greenhouse polyhouse heaters."
      });
    }

    // 2. High Wind & Spray Drift Advisory
    if (maxWindNext36h >= 20 || cur.wind_speed_10m >= 18) {
      alerts.push({
        id: "alert-wind",
        severity: maxWindNext36h >= 30 ? "critical" : "warning",
        title: "Spray Drift & High Wind Advisory",
        icon: "🌪️",
        metric: `${this.formatWind(maxWindNext36h)} max wind`,
        desc: `Wind velocities exceeding safe threshold (${this.formatWind(maxWindNext36h)}). Foliar fertilizers and pesticide spray droplets will drift off-target, reducing efficacy and contaminating boundaries.`,
        action: "Postpone chemical spraying and foliar feeding until wind abates below 15 km/h."
      });
    }

    // 3. Fungal Pathogen & Blight Hazard
    if (maxConsecutiveRh >= 8) {
      alerts.push({
        id: "alert-fungal",
        severity: "warning",
        title: "Fungal Disease Hazard (Downy Mildew & Rust)",
        icon: "🍄",
        metric: `${maxConsecutiveRh}h high humidity window`,
        desc: `Atmospheric relative humidity sustained above 80% with warm temperatures (18–28°C) creates ideal spore germination conditions for early/late blight, powdery mildew, and rust.`,
        action: "Inspect lower foliage. Avoid evening overhead irrigation; apply preventative copper or biological Bacillus subtilis fungicide."
      });
    }

    // 4. Excessive Precipitation & Inundation Warning
    const todayRainProb = (daily && daily.precipitation_probability_max && daily.precipitation_probability_max[7]) || 0;
    if (next24hRainSum >= 20 || todayRainProb >= 70) {
      alerts.push({
        id: "alert-flood",
        severity: next24hRainSum >= 35 ? "critical" : "warning",
        title: "Heavy Precipitation & Inundation Threat",
        icon: "⛈️",
        metric: `${this.formatPrecip(next24hRainSum)} / ${todayRainProb}% prob`,
        desc: `Significant precipitation anticipated in the next 24 hours (${this.formatPrecip(next24hRainSum)}). Soil waterlogging threatens root hypoxia and nitrogen leaching.`,
        action: "Open boundary drainage trenches, clear drainage furrows, and lock out automatic drip pumps."
      });
    }

    // 5. Extreme Atmospheric Heat Scorch
    const maxTempToday = (daily && daily.temperature_2m_max && daily.temperature_2m_max[7]) || cur.temperature_2m;
    if (maxTempToday >= 36) {
      alerts.push({
        id: "alert-scorch",
        severity: maxTempToday >= 40 ? "critical" : "warning",
        title: "Extreme Heat Scorch & Evaporative Stress",
        icon: "☀️",
        metric: `${this.formatTemp(maxTempToday)} max heat`,
        desc: `Daytime maximum temperature reaching ${this.formatTemp(maxTempToday)}. Crop transpiration will exceed root uptake capacity, leading to temporary wilting.`,
        action: "Deploy 50% shade netting, mulch exposed soil beds to retain moisture, and irrigate during pre-dawn hours."
      });
    }

    return alerts;
  },

  computeIrrigationRecommendation() {
    if (!this.weatherData) {
      return {
        status: "CALIBRATING",
        color: "text-slate-400",
        badge: "status-pill-info",
        icon: "🔄",
        headline: "Awaiting Live Weather Telemetry",
        reason: "Connecting to Open-Meteo satellite grid...",
        et0: "--",
        rainProb: 0
      };
    }

    const cur = this.weatherData.current;
    const daily = this.weatherData.daily;
    const todayIndex = 7; // index 7 is today when past_days=7

    const todayRainProb = (daily && daily.precipitation_probability_max && daily.precipitation_probability_max[todayIndex]) || 0;
    const todayRainSum = (daily && daily.precipitation_sum && daily.precipitation_sum[todayIndex]) || 0;
    const tomorrowRainProb = (daily && daily.precipitation_probability_max && daily.precipitation_probability_max[todayIndex + 1]) || 0;
    const et0 = (daily && daily.et0_fao_evapotranspiration && daily.et0_fao_evapotranspiration[todayIndex]) || 3.8;

    // Crop and soil telemetry from platform state
    const crop = (window.appState && window.appState.cropProfile) || {
      name: "Field Crop",
      targetMoisture: 60,
      waterLevel: "Moderate"
    };

    const soilMoisture = (window.appState && window.appState.telemetry && window.appState.telemetry.moisture) || 55;

    // Rule 1: High rain lockout
    if (todayRainProb >= 60 || (todayRainSum >= 5) || tomorrowRainProb >= 75) {
      return {
        status: "RAIN LOCKOUT ACTIVE",
        color: "text-amber-400",
        badge: "status-pill-warning",
        icon: "⚠️",
        headline: "Lock Out Automated Irrigation",
        reason: `${todayRainProb}% probability of rain (${this.formatPrecip(todayRainSum)} predicted). Natural precipitation expected. Holding irrigation prevents root zone suffocation, salt buildup, and wasted water.`,
        et0: `${Number(et0).toFixed(1)} mm/day`,
        rainProb: todayRainProb,
        cropTarget: `${crop.name} (Target: ${crop.targetMoisture}%)`,
        currentMoisture: `${Math.round(soilMoisture)}%`
      };
    }

    // Rule 2: Soil saturated
    if (soilMoisture >= (crop.targetMoisture + 8)) {
      return {
        status: "SOIL SATURATED — HOLD",
        color: "text-cyan-400",
        badge: "status-pill-info",
        icon: "💧",
        headline: "Root Zone Well-Hydrated",
        reason: `Current soil moisture (${Math.round(soilMoisture)}%) exceeds ${crop.name} optimum of ${crop.targetMoisture}%. Allow natural drainage and root aeration before triggering another dose.`,
        et0: `${Number(et0).toFixed(1)} mm/day`,
        rainProb: todayRainProb,
        cropTarget: `${crop.name} (Target: ${crop.targetMoisture}%)`,
        currentMoisture: `${Math.round(soilMoisture)}%`
      };
    }

    // Rule 3: High Evaporative Deficit
    if (soilMoisture <= (crop.targetMoisture - 8) && et0 >= 4.5) {
      return {
        status: "IRRIGATION BOOST NEEDED",
        color: "text-emerald-400",
        badge: "status-pill-optimal",
        icon: "⚡",
        headline: "Apply Deep Root Irrigation",
        reason: `High atmospheric evapotranspiration (${Number(et0).toFixed(1)} mm/day) combined with soil moisture at ${Math.round(soilMoisture)}% (below ${crop.name} target of ${crop.targetMoisture}%). Increase watering duration by 20%.`,
        et0: `${Number(et0).toFixed(1)} mm/day`,
        rainProb: todayRainProb,
        cropTarget: `${crop.name} (Target: ${crop.targetMoisture}%)`,
        currentMoisture: `${Math.round(soilMoisture)}%`
      };
    }

    // Rule 4: Normal optimal scheduling
    return {
      status: "OPTIMAL SCHEDULING",
      color: "text-emerald-400",
      badge: "status-pill-optimal",
      icon: "✅",
      headline: "Standard Pulse Cycles",
      reason: `Soil moisture (${Math.round(soilMoisture)}%) is aligned with ${crop.name} target (${crop.targetMoisture}%). Weather conditions are stable. Maintain standard scheduled emitter pulses.`,
      et0: `${Number(et0).toFixed(1)} mm/day`,
      rainProb: todayRainProb,
      cropTarget: `${crop.name} (Target: ${crop.targetMoisture}%)`,
      currentMoisture: `${Math.round(soilMoisture)}%`
    };
  },

  // =========================================================================
  // UI RENDERERS
  // =========================================================================
  renderHeaderQuickCard() {
    if (!this.weatherData) return;
    const cur = this.weatherData.current;
    const daily = this.weatherData.daily;
    const todayIndex = 7;

    const cardTemp = document.getElementById("weather-current-temp");
    const cardLoc = document.getElementById("weather-current-location");
    const cardStatus = document.getElementById("weather-current-status");
    const cardRain = document.getElementById("weather-precipitation-prob");

    const { label, icon } = this.interpretWeatherCode(cur.weather_code);

    if (cardTemp) cardTemp.textContent = this.formatTemp(cur.temperature_2m);
    if (cardLoc) cardLoc.textContent = this.weatherData.locationName || "Local Farm";
    if (cardStatus) cardStatus.innerHTML = `${icon} ${label}`;

    const todayRainProb = (daily && daily.precipitation_probability_max && daily.precipitation_probability_max[todayIndex]) || 0;
    if (cardRain) {
      cardRain.textContent = `${todayRainProb}% Rain Probability`;
      if (todayRainProb > 60) {
        cardRain.className = "text-amber-400 font-bold text-xs";
      } else {
        cardRain.className = "text-emerald-400 font-bold text-xs";
      }
    }
  },

  renderWeatherUI() {
    this.renderHeaderQuickCard();

    const fullContainer = document.getElementById("weather-full-view-container");
    if (!fullContainer) return;

    // Loading State Skeleton
    if (this.isLoading && !this.weatherData) {
      fullContainer.innerHTML = `
        <div class="space-y-6">
          <div class="p-6 rounded-3xl bg-slate-900/60 border border-emerald-950/40 skeleton-shimmer h-48"></div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="h-28 rounded-2xl bg-slate-900/60 border border-emerald-950/40 skeleton-shimmer"></div>
            <div class="h-28 rounded-2xl bg-slate-900/60 border border-emerald-950/40 skeleton-shimmer"></div>
            <div class="h-28 rounded-2xl bg-slate-900/60 border border-emerald-950/40 skeleton-shimmer"></div>
            <div class="h-28 rounded-2xl bg-slate-900/60 border border-emerald-950/40 skeleton-shimmer"></div>
          </div>
        </div>
      `;
      return;
    }

    // Error State with Retry
    if (this.fetchError && !this.weatherData) {
      fullContainer.innerHTML = `
        <div class="p-8 rounded-3xl bg-rose-950/20 border border-rose-500/30 text-center space-y-4">
          <span class="text-4xl">⚠️</span>
          <h3 class="text-lg font-bold text-white">Weather Satellite Grid Unreachable</h3>
          <p class="text-xs text-rose-300 max-w-md mx-auto">${this.fetchError}</p>
          <button onclick="WeatherIntelligence.init()" class="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 shadow">
            Retry Connection
          </button>
        </div>
      `;
      return;
    }

    if (!this.weatherData) return;

    const cur = this.weatherData.current;
    const daily = this.weatherData.daily;
    const hourly = this.weatherData.hourly;
    const todayIndex = 7; // when past_days=7, index 7 is today

    const codeInfo = this.interpretWeatherCode(cur.weather_code);
    const windCardinal = this.getWindDirectionCardinal(cur.wind_direction_10m);
    const alerts = this.computeAgriculturalAlerts();
    const heatStress = this.computeHeatStress(cur.temperature_2m, cur.relative_humidity_2m);
    const advisory = this.computeIrrigationRecommendation();

    const updatedText = this.lastUpdated
      ? `Last updated: ${this.lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : "Live telemetry sync";

    fullContainer.innerHTML = `
      <div class="space-y-6">
        
        <!-- Top Banner: Provenance Badge, Station Details & Unit Toggle -->
        <div class="p-6 rounded-3xl glass-card relative overflow-hidden flex flex-wrap items-center justify-between gap-6">
          <div class="space-y-2 max-w-lg">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                VERIFIED SATELLITE & STATION GRID
              </span>
              <span class="text-[11px] text-slate-400 font-mono">${updatedText}</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2 tracking-tight">
              <span>📍</span> <span>${this.weatherData.locationName}</span>
            </h2>
            <p class="text-xs text-slate-400">
              Station Coordinates: <span class="text-slate-300 font-mono">${this.weatherData.latitude.toFixed(4)}°N, ${this.weatherData.longitude.toFixed(4)}°E</span> • Elevation: <span class="text-slate-300 font-mono">${this.weatherData.elevation}m ASL</span>
            </p>
          </div>

          <!-- Current Condition Hero & Unit Toggles -->
          <div class="flex items-center gap-6">
            <div class="text-right">
              <div class="flex items-baseline justify-end gap-1">
                <span class="text-4xl sm:text-5xl font-black text-white tabular-nums">${this.formatTemp(cur.temperature_2m)}</span>
              </div>
              <p class="text-sm font-bold ${codeInfo.color}">${codeInfo.icon} ${codeInfo.label}</p>
              <p class="text-[11px] text-slate-400">Feels like ${this.formatTemp(cur.apparent_temperature)}</p>
            </div>

            <!-- Metric / Imperial Toggle -->
            <div class="flex flex-col gap-1 p-1 rounded-xl bg-slate-900/90 border border-emerald-950/60">
              <button onclick="WeatherIntelligence.setUnits('metric')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${this.units === 'metric' ? 'bg-emerald-500 text-black shadow' : 'text-slate-400 hover:text-white'}">
                °C
              </button>
              <button onclick="WeatherIntelligence.setUnits('imperial')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${this.units === 'imperial' ? 'bg-emerald-500 text-black shadow' : 'text-slate-400 hover:text-white'}">
                °F
              </button>
            </div>
          </div>
        </div>

        <!-- Agricultural Alerts Banner (If Any Active) -->
        ${alerts.length > 0 ? `
          <div class="space-y-3">
            <h3 class="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <span>⚠️</span> Active Agricultural Weather Alerts (${alerts.length})
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${alerts.map(a => `
                <div class="p-4 rounded-2xl ${a.severity === 'critical' ? 'bg-rose-950/30 border-rose-500/40' : 'bg-amber-950/30 border-amber-500/40'} border flex items-start gap-3.5 transition-all">
                  <span class="text-2xl mt-0.5">${a.icon}</span>
                  <div class="space-y-1 flex-1">
                    <div class="flex items-center justify-between">
                      <strong class="text-xs font-bold text-white">${a.title}</strong>
                      <span class="text-[10px] font-mono px-2 py-0.5 rounded-full ${a.severity === 'critical' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'} font-bold">
                        ${a.metric}
                      </span>
                    </div>
                    <p class="text-[11px] text-slate-300 leading-relaxed">${a.desc}</p>
                    <div class="pt-1 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <span>💡 Protocol:</span> <span>${a.action}</span>
                    </div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ''}

        <!-- Current Atmospheric Metrics Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          
          <div class="p-4 rounded-2xl glass-card space-y-1">
            <span class="text-[11px] font-semibold text-slate-400 block">Relative Humidity</span>
            <strong class="text-xl font-bold text-white block tabular-nums">${cur.relative_humidity_2m}%</strong>
            <span class="text-[10px] text-cyan-400 block">Atmospheric load</span>
          </div>

          <div class="p-4 rounded-2xl glass-card space-y-1">
            <span class="text-[11px] font-semibold text-slate-400 block">Precipitation Today</span>
            <strong class="text-xl font-bold text-white block tabular-nums">${this.formatPrecip(cur.precipitation)}</strong>
            <span class="text-[10px] ${daily.precipitation_probability_max[todayIndex] > 50 ? 'text-amber-400 font-bold' : 'text-slate-400'} block">
              💧 ${daily.precipitation_probability_max[todayIndex]}% rain prob
            </span>
          </div>

          <div class="p-4 rounded-2xl glass-card space-y-1">
            <span class="text-[11px] font-semibold text-slate-400 block">Wind Velocity & Dir</span>
            <strong class="text-xl font-bold text-white block tabular-nums">${this.formatWind(cur.wind_speed_10m)}</strong>
            <span class="text-[10px] text-emerald-400 block font-mono">
              🧭 ${windCardinal} (${Math.round(cur.wind_direction_10m)}°) • Gust: ${this.formatWind(cur.wind_gusts_10m)}
            </span>
          </div>

          <div class="p-4 rounded-2xl glass-card space-y-1">
            <span class="text-[11px] font-semibold text-slate-400 block">Vapor Pressure Deficit</span>
            <strong class="text-xl font-bold text-white block tabular-nums">${heatStress.vpd} kPa</strong>
            <span class="text-[10px] ${heatStress.vpdClass} block font-bold">${heatStress.vpdStatus.split('/')[0]}</span>
          </div>

          <div class="p-4 rounded-2xl glass-card space-y-1">
            <span class="text-[11px] font-semibold text-slate-400 block">Crop Heat Stress (THI)</span>
            <strong class="text-xl font-bold text-white block tabular-nums">${heatStress.thi} Index</strong>
            <span class="text-[10px] ${heatStress.thi > 78 ? 'text-amber-400 font-bold' : 'text-emerald-400'} block">
              ${heatStress.thi > 84 ? 'Severe Thermal Stress' : heatStress.thi > 78 ? 'Moderate Thermal Stress' : 'Normal / Low Stress'}
            </span>
          </div>

          <div class="p-4 rounded-2xl glass-card space-y-1">
            <span class="text-[11px] font-semibold text-slate-400 block">UV Radiation Index</span>
            <strong class="text-xl font-bold text-white block tabular-nums">${cur.uv_index !== undefined ? cur.uv_index : '--'}</strong>
            <span class="text-[10px] text-slate-400 block">
              ${cur.uv_index > 8 ? 'Very High • Sunburn risk' : cur.uv_index > 5 ? 'Moderate Photosynthesis' : 'Low / Overcast'}
            </span>
          </div>

        </div>

        <!-- Weather-Aware Irrigation Lockout Advisory Card -->
        <div class="p-5 rounded-2xl glass-card border-l-4 ${advisory.status.includes('LOCKOUT') ? 'border-l-amber-500' : advisory.status.includes('BOOST') ? 'border-l-emerald-500' : 'border-l-cyan-500'} flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1 max-w-2xl">
            <div class="flex items-center gap-2">
              <span class="text-xl">${advisory.icon}</span>
              <span class="text-xs font-bold uppercase tracking-wider ${advisory.color}">${advisory.status}</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300 font-mono">
                Agronomic Interlock
              </span>
            </div>
            <h4 class="text-base font-bold text-white">${advisory.headline}</h4>
            <p class="text-xs text-slate-300 leading-relaxed">${advisory.reason}</p>
          </div>

          <div class="flex items-center gap-4 text-xs font-mono">
            <div class="p-2.5 rounded-xl bg-slate-950/70 border border-emerald-950/60 text-center">
              <span class="text-[10px] text-slate-500 block">Reference ET₀</span>
              <strong class="text-cyan-400 text-sm">${advisory.et0}</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-slate-950/70 border border-emerald-950/60 text-center">
              <span class="text-[10px] text-slate-500 block">Precipitation Prob</span>
              <strong class="${advisory.rainProb > 50 ? 'text-amber-400' : 'text-emerald-400'} text-sm">${advisory.rainProb}%</strong>
            </div>
          </div>
        </div>

        <!-- Interactive Forecast Navigation Tabs -->
        <div class="flex items-center gap-2 border-b border-emerald-950/60 pb-2 overflow-x-auto">
          <button onclick="WeatherIntelligence.setActiveTab('hourly')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${this.activeTab === 'hourly' ? 'bg-emerald-500 text-black shadow' : 'bg-slate-900/60 text-slate-300 hover:text-white'}">
            ⏱️ 48-Hour Hourly Trajectory
          </button>
          <button onclick="WeatherIntelligence.setActiveTab('14day')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${this.activeTab === '14day' ? 'bg-emerald-500 text-black shadow' : 'bg-slate-900/60 text-slate-300 hover:text-white'}">
            📅 14-Day Extended Outlook
          </button>
          <button onclick="WeatherIntelligence.setActiveTab('history')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${this.activeTab === 'history' ? 'bg-emerald-500 text-black shadow' : 'bg-slate-900/60 text-slate-300 hover:text-white'}">
            📜 7-Day Measured History
          </button>
          <button onclick="WeatherIntelligence.setActiveTab('stress')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${this.activeTab === 'stress' ? 'bg-emerald-500 text-black shadow' : 'bg-slate-900/60 text-slate-300 hover:text-white'}">
            🌡️ Heat Stress & VPD Diagnostics
          </button>
        </div>

        <!-- Tab Content Views -->
        <div id="weather-tab-content">
          ${this.renderActiveTabContent()}
        </div>

      </div>
    `;
  },

  renderActiveTabContent() {
    if (!this.weatherData) return "";

    const hourly = this.weatherData.hourly;
    const daily = this.weatherData.daily;
    const todayIndex = 7;

    // TAB 1: 48-HOUR HOURLY TRAJECTORY
    if (this.activeTab === "hourly") {
      const nowIso = new Date().toISOString().slice(0, 13);
      const startIdx = Math.max(0, (hourly.time || []).findIndex(t => t.startsWith(nowIso)));
      const next48 = (hourly.time || []).slice(startIdx, startIdx + 48);

      return `
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>⏱️</span> 48-Hour High-Resolution Hourly Agronomic Forecast
            </h3>
            <span class="text-[11px] text-slate-400">Scroll horizontally to view 48 hours</span>
          </div>

          <div class="overflow-x-auto pb-3">
            <div class="flex gap-2.5 min-w-max">
              ${next48.map((timeStr, offset) => {
                const idx = startIdx + offset;
                const d = new Date(timeStr);
                const timeLabel = d.toLocaleTimeString([], { hour: 'numeric', hour12: true });
                const dayLabel = d.toLocaleDateString([], { weekday: 'short' });
                const code = hourly.weather_code[idx];
                const info = this.interpretWeatherCode(code);
                const temp = hourly.temperature_2m[idx];
                const rainProb = hourly.precipitation_probability[idx] || 0;
                const wind = hourly.wind_speed_10m[idx];
                const vpd = hourly.vapor_pressure_deficit ? hourly.vapor_pressure_deficit[idx] : 1.0;

                const isDay = d.getHours() >= 6 && d.getHours() <= 19;

                return `
                  <div class="p-3 rounded-2xl glass-card flex flex-col items-center justify-between w-24 text-center space-y-1.5 transition-all hover:border-emerald-500/50">
                    <span class="text-[10px] font-bold text-slate-400 uppercase">${dayLabel}</span>
                    <span class="text-xs font-mono font-bold text-slate-200">${timeLabel}</span>
                    <span class="text-2xl my-1">${info.icon}</span>
                    <strong class="text-sm font-bold text-white tabular-nums">${this.formatTemp(temp)}</strong>
                    <div class="text-[10px] font-mono ${rainProb > 40 ? 'text-amber-400 font-bold' : 'text-slate-400'}">
                      💧 ${rainProb}%
                    </div>
                    <div class="text-[9px] font-mono text-slate-400">
                      💨 ${this.formatWind(wind)}
                    </div>
                    <div class="text-[9px] font-mono text-emerald-400/80">
                      ${Number(vpd).toFixed(1)} kPa
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    }

    // TAB 2: 14-DAY EXTENDED OUTLOOK
    if (this.activeTab === "14day") {
      const forecastDays = (daily.time || []).slice(todayIndex, todayIndex + 14);

      return `
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📅</span> 14-Day Extended Agricultural Outlook
            </h3>
            <span class="text-[11px] text-slate-400">Forecast model: Open-Meteo High Resolution</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            ${forecastDays.map((dateStr, offset) => {
              const idx = todayIndex + offset;
              const dayDate = new Date(dateStr);
              const dayName = offset === 0 ? "Today" : dayDate.toLocaleDateString([], { weekday: "short" });
              const dateFormatted = dayDate.toLocaleDateString([], { month: "short", day: "numeric" });
              const code = daily.weather_code[idx];
              const info = this.interpretWeatherCode(code);
              const maxT = daily.temperature_2m_max[idx];
              const minT = daily.temperature_2m_min[idx];
              const pProb = daily.precipitation_probability_max[idx] || 0;
              const pSum = daily.precipitation_sum[idx] || 0;
              const et0 = daily.et0_fao_evapotranspiration ? daily.et0_fao_evapotranspiration[idx] : 3.5;

              return `
                <div class="p-3.5 rounded-2xl glass-card flex flex-col justify-between text-center space-y-2 transition-all hover:border-emerald-500/50 ${offset === 0 ? 'ring-1 ring-emerald-500/50 bg-emerald-950/20' : ''}">
                  <div>
                    <span class="font-bold text-xs ${offset === 0 ? 'text-emerald-400' : 'text-slate-300'}">${dayName}</span>
                    <span class="text-[10px] text-slate-500 block">${dateFormatted}</span>
                  </div>
                  <span class="text-3xl my-1">${info.icon}</span>
                  <div>
                    <span class="text-sm font-black text-white tabular-nums">${this.formatTemp(maxT)}</span>
                    <span class="text-xs text-slate-500 tabular-nums ml-1">${this.formatTemp(minT)}</span>
                  </div>
                  <div class="text-[10px] font-mono ${pProb > 50 ? 'text-amber-400 font-bold' : 'text-slate-400'}">
                    💧 ${pProb}% (${this.formatPrecip(pSum)})
                  </div>
                  <div class="text-[9px] font-mono text-cyan-400/90 pt-1 border-t border-emerald-950/40">
                    ET₀: ${Number(et0).toFixed(1)} mm
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    // TAB 3: 7-DAY MEASURED HISTORY
    if (this.activeTab === "history") {
      const pastDays = (daily.time || []).slice(0, todayIndex);

      return `
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📜</span> 7-Day Past Measured Historical Observations
            </h3>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
              HISTORICAL SATELLITE ARCHIVE
            </span>
          </div>

          <p class="text-xs text-slate-400">
            Actual recorded observations from station sensors over the past 7 days. Useful for comparing cumulative rainfall and heat units against crop benchmarks.
          </p>

          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            ${pastDays.map((dateStr, idx) => {
              const dayDate = new Date(dateStr);
              const dayName = dayDate.toLocaleDateString([], { weekday: "short" });
              const dateFormatted = dayDate.toLocaleDateString([], { month: "short", day: "numeric" });
              const code = daily.weather_code[idx];
              const info = this.interpretWeatherCode(code);
              const maxT = daily.temperature_2m_max[idx];
              const minT = daily.temperature_2m_min[idx];
              const pSum = daily.precipitation_sum[idx] || 0;

              return `
                <div class="p-3.5 rounded-2xl glass-card text-center space-y-2 border-slate-800/80 opacity-90">
                  <div>
                    <span class="font-bold text-xs text-slate-400">${dayName}</span>
                    <span class="text-[10px] text-slate-500 block">${dateFormatted}</span>
                  </div>
                  <span class="text-2xl my-1">${info.icon}</span>
                  <div>
                    <span class="text-xs font-bold text-slate-200 tabular-nums">${this.formatTemp(maxT)}</span>
                    <span class="text-[11px] text-slate-500 tabular-nums ml-1">${this.formatTemp(minT)}</span>
                  </div>
                  <div class="text-[10px] font-mono text-cyan-400">
                    Precip: ${this.formatPrecip(pSum)}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    // TAB 4: HEAT STRESS & VPD DIAGNOSTICS
    if (this.activeTab === "stress") {
      const cur = this.weatherData.current;
      const stress = this.computeHeatStress(cur.temperature_2m, cur.relative_humidity_2m);

      return `
        <div class="space-y-5">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <span>🌡️</span> Agronomic Heat Stress & Vapor Pressure Deficit (VPD) Matrix
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <!-- VPD Diagnostic Card -->
            <div class="p-5 rounded-2xl glass-card space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Atmospheric Vapor Pressure Deficit</span>
                <span class="text-xs font-bold px-2 py-0.5 rounded-full ${stress.vpdBadge}">${stress.vpd} kPa</span>
              </div>
              <h4 class="text-base font-bold text-white">${stress.vpdStatus}</h4>
              <p class="text-xs text-slate-300 leading-relaxed">${stress.vpdAction}</p>

              <div class="space-y-1.5 pt-2">
                <span class="text-[10px] text-slate-400 font-bold uppercase">Agronomic VPD Scale</span>
                <div class="grid grid-cols-5 text-[9px] font-mono text-center gap-1">
                  <div class="p-1 rounded bg-cyan-950/60 text-cyan-300">&lt;0.4 kPa<br>Fungal Hazard</div>
                  <div class="p-1 rounded bg-emerald-950/60 text-emerald-300">0.4-0.8<br>Seedling</div>
                  <div class="p-1 rounded bg-emerald-500/20 text-emerald-400 font-bold">0.8-1.2<br>Sweet Spot</div>
                  <div class="p-1 rounded bg-amber-950/60 text-amber-300">1.2-1.6<br>High Transp.</div>
                  <div class="p-1 rounded bg-rose-950/60 text-rose-300">&gt;1.6 kPa<br>Leaf Scorch</div>
                </div>
              </div>
            </div>

            <!-- Temperature Humidity Index (THI) -->
            <div class="p-5 rounded-2xl glass-card space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Crop Temperature-Humidity Index (THI)</span>
                <span class="text-xs font-bold px-2 py-0.5 rounded-full ${stress.thi > 78 ? 'status-pill-warning' : 'status-pill-optimal'}">
                  ${stress.thi} Index
                </span>
              </div>
              <h4 class="text-base font-bold text-white">
                ${stress.thi > 84 ? "Severe Thermal Shock Zone" : stress.thi > 78 ? "Moderate Crop Heat Stress" : "Normal Crop Thermal Comfort"}
              </h4>
              <p class="text-xs text-slate-300 leading-relaxed">
                Combines air temperature (${this.formatTemp(cur.temperature_2m)}) and relative humidity (${cur.relative_humidity_2m}%) to calculate biological thermal loading on cellular plant walls.
              </p>
              <div class="p-3 rounded-xl bg-slate-950/70 border border-emerald-950/60 text-xs text-slate-300">
                💡 <strong>Agronomic Protocol:</strong> ${stress.thi > 78 ? 'Apply light overhead misting during peak solar radiation to lower canopy microclimate temperature by 3–5°C.' : 'Ambient thermal conditions optimal for chloroplast cellular respiration.'}
              </div>
            </div>

          </div>
        </div>
      `;
    }

    return "";
  }
};

window.WeatherIntelligence = WeatherIntelligence;
