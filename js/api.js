/**
 * AgriAI Pro v4.5 - Client API Layer
 * Communicates with backend endpoints (/api/*) to access Gemini AI securely.
 * Features automated error recovery, timeout protection, and transparent offline fallback.
 */

const AgriAPI = {
  baseUrl: (typeof window !== "undefined" && (window.AGRI_API_BASE_URL || (typeof localStorage !== "undefined" && localStorage.getItem("agri_api_url"))))
    || (window.location.origin.includes("http") ? window.location.origin : "http://localhost:3000"),
  backendStatus: null,

  async checkStatus() {
    try {
      const res = await fetch(`${this.baseUrl}/api/status`, { method: "GET", signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        this.backendStatus = await res.json();
        return this.backendStatus;
      }
    } catch (e) {
      this.backendStatus = { status: "offline", geminiConfigured: false, error: e.message };
    }
    return this.backendStatus;
  },

  async sendChatMessage(message, history = [], farmContext = "", language = "en") {
    try {
      const res = await fetch(`${this.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, farmContext, language }),
        signal: AbortSignal.timeout(30000)
      });

      if (res.ok) {
        return await res.json();
      } else {
        const errJson = await res.json().catch(() => ({}));
        return {
          error: errJson.error || `Server responded with status ${res.status}`,
          isFallback: true
        };
      }
    } catch (e) {
      return {
        error: `Backend unreachable (${e.message}). Switching to local agricultural rules.`,
        isFallback: true
      };
    }
  },

  async diagnosePlant(imageBase64, mimeType = "image/jpeg", cropName = "Unknown", symptomsNote = "") {
    try {
      const res = await fetch(`${this.baseUrl}/api/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType, cropName, symptomsNote }),
        signal: AbortSignal.timeout(35000)
      });

      if (res.ok) {
        return await res.json();
      } else {
        const err = await res.json().catch(() => ({}));
        return { error: err.error || `Diagnosis failed (${res.status})` };
      }
    } catch (e) {
      return { error: `Connection to AI Doctor backend failed: ${e.message}` };
    }
  },

  async generateReport(farmData, dateRange = "Recent") {
    try {
      const res = await fetch(`${this.baseUrl}/api/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farmData, dateRange }),
        signal: AbortSignal.timeout(30000)
      });
      if (res.ok) return await res.json();
      const err = await res.json().catch(() => ({}));
      return { error: err.error || `Report generation failed (${res.status})` };
    } catch (e) {
      return { error: `Report service unavailable: ${e.message}` };
    }
  },

  async explainSimulation(scenario, baseline, modified) {
    try {
      const res = await fetch(`${this.baseUrl}/api/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario, baseline, modified }),
        signal: AbortSignal.timeout(25000)
      });
      if (res.ok) return await res.json();
      const err = await res.json().catch(() => ({}));
      return { error: err.error || `Simulation explanation failed (${res.status})` };
    } catch (e) {
      return { error: `AI explanation service offline: ${e.message}` };
    }
  }
};

window.AgriAPI = AgriAPI;
