/**
 * AgriAI Pro v4.5 - Weather Intelligence Engine
 * Powered by Open-Meteo High-Resolution Agronomic Weather API (Genuine External Provider).
 * Real-time temperature, humidity, precipitation probability, and rain advisory interlocks.
 */

const WeatherIntelligence = {
  currentLocation: { name: "Karnal, Haryana", lat: 29.6857, lon: 76.9905 },
  weatherData: {
    locationName: "Karnal Agronomic Station, Haryana",
    latitude: 29.6857,
    longitude: 76.9905,
    elevation: 252,
    current: {
      temperature_2m: 26.5,
      relative_humidity_2m: 58,
      precipitation: 0.0,
      rain: 0,
      weather_code: 1,
      wind_speed_10m: 11.4
    },
    daily: {
      time: ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22"],
      weather_code: [1, 2, 0, 1, 61, 2, 0],
      temperature_2m_max: [28.0, 27.5, 29.0, 26.0, 24.5, 26.0, 27.5],
      temperature_2m_min: [16.0, 15.5, 16.0, 15.0, 14.0, 14.5, 15.0],
      precipitation_probability_max: [5, 10, 0, 20, 65, 15, 5]
    }
  },
  isLoading: false,

  async init() {
    // Check if active farm has custom coordinates or location name
    const activeFarm = window.currentActiveFarm;
    if (activeFarm && activeFarm.location) {
      await this.geocodeLocation(activeFarm.location);
    } else {
      await this.fetchForecast(this.currentLocation.lat, this.currentLocation.lon, this.currentLocation.name);
    }
  },

  async geocodeLocation(locationQuery) {
    if (!locationQuery) return;
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locationQuery)}&count=1&language=en&format=json`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const loc = data.results[0];
          this.currentLocation = {
            name: `${loc.name}, ${loc.admin1 || loc.country}`,
            lat: loc.latitude,
            lon: loc.longitude
          };
          await this.fetchForecast(loc.latitude, loc.longitude, this.currentLocation.name);
          return;
        }
      }
    } catch (e) {
      console.warn("Geocoding failed, falling back to default location:", e);
    }
    // Fallback
    await this.fetchForecast(this.currentLocation.lat, this.currentLocation.lon, this.currentLocation.name);
  },

  async fetchForecast(lat, lon, locationName) {
    this.isLoading = true;
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
      const res = await fetch(url);
      if (res.ok) {
        this.weatherData = await res.json();
        this.weatherData.locationName = locationName;
        this.renderWeatherUI();
      } else {
        console.error("Open-Meteo API returned error status:", res.status);
      }
    } catch (e) {
      console.error("Weather fetch failed:", e);
    } finally {
      this.isLoading = false;
    }
  },

  renderWeatherUI() {
    if (!this.weatherData) return;
    const cur = this.weatherData.current;
    const daily = this.weatherData.daily;

    // Header / Dashboard Quick Card
    const cardTemp = document.getElementById("weather-current-temp");
    const cardLoc = document.getElementById("weather-current-location");
    const cardStatus = document.getElementById("weather-current-status");
    const cardRain = document.getElementById("weather-precipitation-prob");

    const wCode = cur.weather_code;
    const { label, icon } = this.interpretWeatherCode(wCode);

    if (cardTemp) cardTemp.textContent = `${Math.round(cur.temperature_2m)}°C`;
    if (cardLoc) cardLoc.textContent = this.weatherData.locationName || "Local Farm";
    if (cardStatus) cardStatus.innerHTML = `${icon} ${label}`;
    
    const todayRainProb = (daily && daily.precipitation_probability_max && daily.precipitation_probability_max[0]) || 0;
    if (cardRain) {
      cardRain.textContent = `${todayRainProb}% Rain Probability`;
      if (todayRainProb > 60) {
        cardRain.className = "text-amber-400 font-bold text-xs";
      } else {
        cardRain.className = "text-emerald-400 font-bold text-xs";
      }
    }

    // Weather Section Full View
    const fullContainer = document.getElementById("weather-full-view-container");
    if (fullContainer) {
      fullContainer.innerHTML = `
        <div class="space-y-6">
          <div class="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-6">
            <div>
              <div class="flex items-center gap-2 mb-1">
                ${renderSourceBadge(DataSources.VERIFIED_EXTERNAL)}
                <span class="text-xs text-slate-400">Open-Meteo High-Resolution Satellite & Station Grid</span>
              </div>
              <h2 class="text-2xl font-bold text-white flex items-center gap-2">
                <span>📍</span> ${this.weatherData.locationName}
              </h2>
              <p class="text-xs text-slate-400 mt-1">Coordinates: ${this.weatherData.latitude.toFixed(4)}°N, ${this.weatherData.longitude.toFixed(4)}°E • Elevation: ${this.weatherData.elevation}m</p>
            </div>

            <div class="flex items-center gap-4">
              <span class="text-5xl">${icon}</span>
              <div>
                <span class="text-4xl font-extrabold text-white">${cur.temperature_2m}°C</span>
                <p class="text-sm font-bold text-emerald-400">${label}</p>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span class="text-slate-400 text-xs block">Relative Humidity</span>
              <strong class="text-xl text-white block mt-1">${cur.relative_humidity_2m}%</strong>
              <span class="text-[10px] text-cyan-400">Atmospheric vapor load</span>
            </div>
            <div class="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span class="text-slate-400 text-xs block">Precipitation Today</span>
              <strong class="text-xl text-white block mt-1">${cur.precipitation} mm</strong>
              <span class="text-[10px] ${todayRainProb > 50 ? "text-amber-400 font-bold" : "text-slate-400"}">Prob: ${todayRainProb}%</span>
            </div>
            <div class="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span class="text-slate-400 text-xs block">Wind Velocity</span>
              <strong class="text-xl text-white block mt-1">${cur.wind_speed_10m} km/h</strong>
              <span class="text-[10px] text-slate-400">Anemometer equivalent</span>
            </div>
            <div class="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span class="text-slate-400 text-xs block">Agronomic Lockout Advisory</span>
              <strong class="text-sm ${todayRainProb > 60 ? "text-amber-400" : "text-emerald-400"} block mt-1">
                ${todayRainProb > 60 ? "⚠️ Postpone Irrigation" : "✅ Normal Scheduling"}
              </strong>
              <span class="text-[10px] text-slate-400">${todayRainProb > 60 ? "High rain probability detected" : "Soil absorption optimal"}</span>
            </div>
          </div>

          <div>
            <h3 class="text-sm font-bold text-white mb-3">7-Day Agricultural Forecast</h3>
            <div class="grid grid-cols-2 sm:grid-cols-7 gap-3">
              ${(daily.time || []).map((dateStr, idx) => {
                const dayDate = new Date(dateStr);
                const dayName = dayDate.toLocaleDateString(undefined, { weekday: "short" });
                const code = daily.weather_code[idx];
                const info = this.interpretWeatherCode(code);
                const maxT = Math.round(daily.temperature_2m_max[idx]);
                const minT = Math.round(daily.temperature_2m_min[idx]);
                const pProb = daily.precipitation_probability_max[idx];
                return `
                  <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center flex flex-col justify-between">
                    <span class="font-bold text-slate-400 text-xs">${dayName}</span>
                    <span class="text-2xl my-2">${info.icon}</span>
                    <div>
                      <span class="text-xs font-bold text-white">${maxT}°</span>
                      <span class="text-[10px] text-slate-500">${minT}°</span>
                    </div>
                    <span class="text-[10px] mt-1 ${pProb > 50 ? "text-amber-400 font-bold" : "text-slate-500"}">💧 ${pProb}%</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    }
  },

  interpretWeatherCode(code) {
    if (code === 0) return { label: "Clear Sky", icon: "☀️" };
    if (code === 1 || code === 2) return { label: "Partly Cloudy", icon: "⛅" };
    if (code === 3) return { label: "Overcast", icon: "☁️" };
    if (code >= 51 && code <= 55) return { label: "Light Drizzle", icon: "🌦️" };
    if (code >= 61 && code <= 65) return { label: "Rain Showers", icon: "🌧️" };
    if (code >= 80 && code <= 82) return { label: "Heavy Rain", icon: "⛈️" };
    if (code >= 95) return { label: "Thunderstorm", icon: "⚡" };
    return { label: "Scattered Clouds", icon: "🌤️" };
  }
};

window.WeatherIntelligence = WeatherIntelligence;
