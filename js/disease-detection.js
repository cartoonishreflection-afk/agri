/**
 * AgriAI Pro v4.5 - AI Crop Doctor (Camera & Multimodal Gemini Vision)
 * Real-time leaf/stem/crop photography, image capture, and structured agronomic diagnostic reasoning.
 */

const CropDoctor = {
  stream: null,
  currentImageBase64: null,
  isAnalyzing: false,

  init() {
    this.setupListeners();
    this.loadHistory();
  },

  setupListeners() {
    const fileInput = document.getElementById("crop-doctor-file-input");
    if (fileInput) {
      fileInput.onchange = (e) => this.handleFileSelect(e);
    }
  },

  async startCamera() {
    const video = document.getElementById("crop-doctor-video");
    const container = document.getElementById("crop-doctor-camera-container");
    const placeholder = document.getElementById("crop-doctor-placeholder");
    const preview = document.getElementById("crop-doctor-preview-container");

    if (preview) preview.classList.add("hidden");
    if (placeholder) placeholder.classList.add("hidden");
    if (container) container.classList.remove("hidden");

    try {
      if (this.stream) {
        this.stream.getTracks().forEach(t => t.stop());
      }
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      if (video) {
        video.srcObject = this.stream;
        video.play();
      }
    } catch (err) {
      console.error("Camera access error:", err);
      alert(`Unable to access camera: ${err.message}. You can still upload plant photographs directly.`);
      this.stopCamera();
    }
  },

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    const container = document.getElementById("crop-doctor-camera-container");
    const placeholder = document.getElementById("crop-doctor-placeholder");
    if (container) container.classList.add("hidden");
    if (placeholder) placeholder.classList.remove("hidden");
  },

  captureSnapshot() {
    const video = document.getElementById("crop-doctor-video");
    if (!video || !this.stream) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const b64 = canvas.toDataURL("image/jpeg", 0.85);
    this.stopCamera();
    this.displayImagePreview(b64);
  },

  handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (JPEG, PNG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      this.displayImagePreview(event.target.result);
    };
    reader.readAsDataURL(file);
  },

  displayImagePreview(dataUrl) {
    this.currentImageBase64 = dataUrl;
    const previewContainer = document.getElementById("crop-doctor-preview-container");
    const previewImg = document.getElementById("crop-doctor-preview-img");
    const placeholder = document.getElementById("crop-doctor-placeholder");
    const cameraContainer = document.getElementById("crop-doctor-camera-container");
    const resultBox = document.getElementById("crop-doctor-result-box");

    if (cameraContainer) cameraContainer.classList.add("hidden");
    if (placeholder) placeholder.classList.add("hidden");
    if (previewContainer) previewContainer.classList.remove("hidden");
    if (previewImg) previewImg.src = dataUrl;
    if (resultBox) resultBox.classList.add("hidden");
  },

  retakePhoto() {
    this.currentImageBase64 = null;
    const previewContainer = document.getElementById("crop-doctor-preview-container");
    const placeholder = document.getElementById("crop-doctor-placeholder");
    const resultBox = document.getElementById("crop-doctor-result-box");

    if (previewContainer) previewContainer.classList.add("hidden");
    if (resultBox) resultBox.classList.add("hidden");
    if (placeholder) placeholder.classList.remove("hidden");
  },

  async runDiagnosis() {
    if (!this.currentImageBase64) {
      alert("Please capture or upload a plant photograph first.");
      return;
    }

    const activeFarm = window.currentActiveFarm || { id: "farm_default", name: "Default Farm" };
    const activeCrop = (typeof appState !== 'undefined' && appState.cropProfile) ? appState.cropProfile.name : "Unknown Crop";
    const userNotes = document.getElementById("crop-doctor-symptoms-input") ? document.getElementById("crop-doctor-symptoms-input").value : "";

    const btnAnalyze = document.getElementById("btn-run-diagnosis");
    const spinner = document.getElementById("crop-doctor-spinner");
    const resultBox = document.getElementById("crop-doctor-result-box");
    const resultContent = document.getElementById("crop-doctor-result-content");

    if (btnAnalyze) btnAnalyze.disabled = true;
    if (spinner) spinner.classList.remove("hidden");
    if (resultBox) resultBox.classList.add("hidden");

    try {
      const resp = await AgriAPI.diagnosePlant(this.currentImageBase64, "image/jpeg", activeCrop, userNotes);

      if (resp && resp.reply) {
        // Format markdown to HTML
        const formattedHtml = this.formatDiagnosisMarkdown(resp.reply);
        if (resultContent) resultContent.innerHTML = formattedHtml;
        if (resultBox) resultBox.classList.remove("hidden");

        // Save to IndexedDB
        await AgriDB.Disease.saveDiagnosis(activeFarm.id, {
          cropName: activeCrop,
          symptomsNote: userNotes,
          imageThumb: this.currentImageBase64,
          diagnosisText: resp.reply,
          farmName: activeFarm.name
        });

        this.loadHistory();
      } else {
        const errMsg = resp.error || "Unable to complete plant analysis. Please ensure Gemini API is online.";
        if (resultContent) resultContent.innerHTML = `<div class="p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs">⚠️ ${errMsg}</div>`;
        if (resultBox) resultBox.classList.remove("hidden");
      }
    } catch (e) {
      console.error("Diagnosis error:", e);
      if (resultContent) resultContent.innerHTML = `<div class="p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs">⚠️ Diagnostic error: ${e.message}</div>`;
      if (resultBox) resultBox.classList.remove("hidden");
    } finally {
      if (btnAnalyze) btnAnalyze.disabled = false;
      if (spinner) spinner.classList.add("hidden");
    }
  },

  formatDiagnosisMarkdown(text) {
    let html = escapeHtml(text)
      .replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-emerald-400 mt-3 mb-1">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 class="text-base font-bold text-white mt-4 mb-2">$1</h3>')
      .replace(/^# (.*$)/gim, '<h2 class="text-lg font-bold text-white mt-4 mb-2">$1</h2>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong class="text-white font-bold">$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em class="text-slate-300">$1</em>')
      .replace(/^\- (.*$)/gim, '<li class="ml-4 text-xs text-slate-300 list-disc">$1</li>')
      .replace(/^\d+\. (.*$)/gim, '<li class="ml-4 text-xs text-slate-300 list-decimal">$1</li>');

    return `
      <div class="space-y-2 leading-relaxed text-xs">
        <div class="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
          ${renderSourceBadge(DataSources.AI_ESTIMATE)}
          <span class="text-[10px] text-slate-400">Multimodal Gemini Vision</span>
        </div>
        ${html}
        <div class="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
          <button onclick="CropDoctor.askAgriBotAboutThis()" class="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-black font-bold text-xs transition-all flex items-center gap-1.5">
            <span>💬</span> Ask AgriBot Follow-Up
          </button>
          <span class="text-[10px] text-slate-500 italic">Field scouting & lab tests recommended</span>
        </div>
      </div>
    `;
  },

  askAgriBotAboutThis() {
    const activeCrop = (typeof appState !== 'undefined' && appState.cropProfile) ? appState.cropProfile.name : "my plant";
    if (window.toggleAgriBot) window.toggleAgriBot(true);
    if (window.sendAgriBotMessage) {
      window.sendAgriBotMessage(`Please provide detailed prevention and organic remediation treatments for the disease symptoms observed on ${activeCrop}.`);
    }
  },

  async loadHistory() {
    const historyContainer = document.getElementById("crop-doctor-history-list");
    if (!historyContainer) return;

    const farmId = window.currentActiveFarm ? window.currentActiveFarm.id : "farm_default_1";
    const records = await AgriDB.Disease.getDiagnoses(farmId);

    if (records.length === 0) {
      historyContainer.innerHTML = `
        <div class="py-6 text-center text-slate-500 text-xs">
          No diagnostic history for this farm yet.
        </div>
      `;
      return;
    }

    historyContainer.innerHTML = records.slice(0, 10).map(rec => {
      const dateStr = new Date(rec.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
      return `
        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex items-center gap-3 transition-all">
          <img src="${rec.imageThumb}" class="w-12 h-12 rounded-lg object-cover border border-slate-700 shrink-0" alt="Plant sample" />
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between">
              <span class="font-bold text-white text-xs truncate">${rec.cropName || "Plant Sample"}</span>
              <span class="text-[10px] text-slate-500">${dateStr}</span>
            </div>
            <p class="text-[11px] text-slate-400 line-clamp-1 mt-0.5">${rec.symptomsNote || "AI Photographic Diagnosis"}</p>
          </div>
        </div>
      `;
    }).join("");
  }
};

window.CropDoctor = CropDoctor;
