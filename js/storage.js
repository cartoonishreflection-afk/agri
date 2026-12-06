/**
 * AgriAI Pro v4.5 - IndexedDB Enterprise Persistence Layer
 * Provides robust multi-farm data isolation, historical telemetry logging,
 * disease records, 3D layouts, and JSON export/import.
 */

const DB_NAME = "AgriAI_Pro_v45_DB";
const DB_VERSION = 2;

let dbInstance = null;

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (dbInstance) return resolve(dbInstance);

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // 1. Farms store
      if (!db.objectStoreNames.contains("farms")) {
        const farmStore = db.createObjectStore("farms", { keyPath: "id" });
        farmStore.createIndex("name", "name", { unique: false });
        farmStore.createIndex("createdAt", "createdAt", { unique: false });
      }

      // 2. Farm 3D/2D layouts
      if (!db.objectStoreNames.contains("farm_layouts")) {
        db.createObjectStore("farm_layouts", { keyPath: "farmId" });
      }

      // 3. Telemetry history (per farm)
      if (!db.objectStoreNames.contains("telemetry_history")) {
        const histStore = db.createObjectStore("telemetry_history", { keyPath: "id", autoIncrement: true });
        histStore.createIndex("farmId", "farmId", { unique: false });
        histStore.createIndex("timestamp", "timestamp", { unique: false });
      }

      // 4. Irrigation history
      if (!db.objectStoreNames.contains("irrigation_history")) {
        const irrStore = db.createObjectStore("irrigation_history", { keyPath: "id", autoIncrement: true });
        irrStore.createIndex("farmId", "farmId", { unique: false });
        irrStore.createIndex("timestamp", "timestamp", { unique: false });
      }

      // 5. Smart alerts
      if (!db.objectStoreNames.contains("alerts")) {
        const alertStore = db.createObjectStore("alerts", { keyPath: "id", autoIncrement: true });
        alertStore.createIndex("farmId", "farmId", { unique: false });
        alertStore.createIndex("severity", "severity", { unique: false });
      }

      // 6. AI Crop Doctor diagnosis records
      if (!db.objectStoreNames.contains("disease_records")) {
        const docStore = db.createObjectStore("disease_records", { keyPath: "id", autoIncrement: true });
        docStore.createIndex("farmId", "farmId", { unique: false });
        docStore.createIndex("timestamp", "timestamp", { unique: false });
      }

      // 7. User preferences and dashboard layouts
      if (!db.objectStoreNames.contains("preferences")) {
        db.createObjectStore("preferences", { keyPath: "key" });
      }

      // 8. Field intelligence reports
      if (!db.objectStoreNames.contains("reports")) {
        const repStore = db.createObjectStore("reports", { keyPath: "id", autoIncrement: true });
        repStore.createIndex("farmId", "farmId", { unique: false });
      }

      // 9. Custom user-uploaded wallpaper backgrounds (IndexedDB blob/dataUrl persistence)
      if (!db.objectStoreNames.contains("custom_backgrounds")) {
        db.createObjectStore("custom_backgrounds", { keyPath: "id" });
      }
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };

    request.onerror = (event) => {
      console.error("IndexedDB error:", event.target.error);
      reject(event.target.error);
    };
  });
}

// Generic Storage Helpers
async function getStore(storeName, mode = "readonly") {
  const db = await openDatabase();
  const tx = db.transaction(storeName, mode);
  return tx.objectStore(storeName);
}

// Farms Operations
const FarmStorage = {
  async getAllFarms() {
    const store = await getStore("farms");
    return new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  },

  async getFarm(id) {
    const store = await getStore("farms");
    return new Promise((resolve, reject) => {
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  },

  async saveFarm(farm) {
    farm.updatedAt = Date.now();
    if (!farm.createdAt) farm.createdAt = Date.now();
    const store = await getStore("farms", "readwrite");
    return new Promise((resolve, reject) => {
      const req = store.put(farm);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async deleteFarm(id) {
    const store = await getStore("farms", "readwrite");
    return new Promise((resolve, reject) => {
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }
};

// 3D Layout Operations
const LayoutStorage = {
  async getLayout(farmId) {
    const store = await getStore("farm_layouts");
    return new Promise((resolve, reject) => {
      const req = store.get(farmId);
      req.onsuccess = () => resolve(req.result ? req.result.layout : null);
      req.onerror = () => reject(req.error);
    });
  },

  async saveLayout(farmId, layoutData) {
    const store = await getStore("farm_layouts", "readwrite");
    return new Promise((resolve, reject) => {
      const req = store.put({ farmId, layout: layoutData, updatedAt: Date.now() });
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }
};

// Telemetry History Operations
const HistoryStorage = {
  async recordTelemetry(farmId, telemetryData, source) {
    const store = await getStore("telemetry_history", "readwrite");
    return new Promise((resolve) => {
      const item = {
        farmId,
        timestamp: Date.now(),
        source: source || "SIMULATED DATA",
        data: { ...telemetryData }
      };
      store.add(item);
      resolve(item);
    });
  },

  async getHistory(farmId, limit = 50) {
    const store = await getStore("telemetry_history");
    return new Promise((resolve) => {
      const index = store.index("farmId");
      const req = index.getAll(farmId);
      req.onsuccess = () => {
        const results = req.result || [];
        resolve(results.slice(-limit));
      };
      req.onerror = () => resolve([]);
    });
  }
};

// Disease Records Operations
const DiseaseStorage = {
  async saveDiagnosis(farmId, record) {
    const store = await getStore("disease_records", "readwrite");
    return new Promise((resolve, reject) => {
      record.farmId = farmId;
      record.timestamp = Date.now();
      const req = store.add(record);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async getDiagnoses(farmId) {
    const store = await getStore("disease_records");
    return new Promise((resolve) => {
      const index = store.index("farmId");
      const req = index.getAll(farmId);
      req.onsuccess = () => resolve((req.result || []).reverse());
      req.onerror = () => resolve([]);
    });
  }
};

// Preferences Operations
const PrefStorage = {
  async get(key, defaultValue = null) {
    const store = await getStore("preferences");
    return new Promise((resolve) => {
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : defaultValue);
      req.onerror = () => resolve(defaultValue);
    });
  },

  async set(key, value) {
    const store = await getStore("preferences", "readwrite");
    return new Promise((resolve, reject) => {
      const req = store.put({ key, value, updatedAt: Date.now() });
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }
};

// Full Database Export and Import
async function exportAllDataAsJSON() {
  const farms = await FarmStorage.getAllFarms();
  const db = await openDatabase();
  
  const readAll = (storeName) => new Promise(res => {
    const tx = db.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => res(req.result || []);
    req.onerror = () => res([]);
  });

  const exportObj = {
    exportedAt: new Date().toISOString(),
    version: "4.5.0",
    farms: farms,
    farm_layouts: await readAll("farm_layouts"),
    disease_records: await readAll("disease_records"),
    telemetry_history: await readAll("telemetry_history"),
    preferences: await readAll("preferences")
  };

  const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `AgriAI_Pro_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

async function importDataFromJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data.farms || !Array.isArray(data.farms)) {
      throw new Error("Invalid backup format: missing farms array.");
    }
    for (const f of data.farms) {
      await FarmStorage.saveFarm(f);
    }
    if (data.farm_layouts) {
      for (const l of data.farm_layouts) {
        await LayoutStorage.saveLayout(l.farmId, l.layout);
      }
    }
    if (data.preferences) {
      for (const p of data.preferences) {
        await PrefStorage.set(p.key, p.value);
      }
    }
    return { success: true, farmCount: data.farms.length };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

const BackgroundStorage = {
  async saveCustomImage(dataUrl, meta = {}) {
    const store = await getStore("custom_backgrounds", "readwrite");
    return new Promise((resolve, reject) => {
      const req = store.put({
        id: "active",
        dataUrl,
        fileName: meta.fileName || "custom-background",
        mimeType: meta.mimeType || "image/jpeg",
        fileSize: meta.fileSize || 0,
        updatedAt: Date.now(),
      });
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  },
  async getCustomImage() {
    try {
      const store = await getStore("custom_backgrounds", "readonly");
      return await new Promise((resolve) => {
        const req = store.get("active");
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  },
  async deleteCustomImage() {
    try {
      const store = await getStore("custom_backgrounds", "readwrite");
      return await new Promise((resolve) => {
        const req = store.delete("active");
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      });
    } catch (e) {
      return false;
    }
  },
};

window.AgriDB = {
  openDatabase,
  Farms: FarmStorage,
  Layouts: LayoutStorage,
  History: HistoryStorage,
  Disease: DiseaseStorage,
  Preferences: PrefStorage,
  Backgrounds: BackgroundStorage,
  exportAllDataAsJSON,
  importDataFromJSON
};
