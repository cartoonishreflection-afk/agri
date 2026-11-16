/**
 * AgriAI Pro v4.5 - Voice Assistant Engine
 * Bidirectional Speech-to-Text & Text-to-Speech in English and Hindi.
 * Hardware safety isolation: Voice recognition is strictly advisory.
 */

const VoiceAssistant = {
  recognition: null,
  isListening: false,
  isSpeaking: false,
  synth: window.speechSynthesis || null,
  lang: "en-IN",

  init() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("SpeechRecognition not supported in this browser.");
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = "en-IN";

    this.recognition.onstart = () => {
      this.isListening = true;
      this.updateMicUi(true);
    };

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      this.updateMicUi(false);
      this.isListening = false;

      // Feed into AgriBot
      if (window.sendAgriBotMessage) {
        if (window.toggleAgriBot) window.toggleAgriBot(true);
        window.sendAgriBotMessage(transcript);
      }
    };

    this.recognition.onerror = (event) => {
      console.warn("Speech recognition error:", event.error);
      this.updateMicUi(false);
      this.isListening = false;
    };

    this.recognition.onend = () => {
      this.updateMicUi(false);
      this.isListening = false;
    };

    // Bind mic button in chat and header
    const micBtn = document.getElementById("btn-agribot-mic");
    if (micBtn) {
      micBtn.onclick = () => this.toggleListening();
    }
    const headerMicBtn = document.getElementById("btn-header-voice-assistant");
    if (headerMicBtn) {
      headerMicBtn.onclick = () => this.toggleListening();
    }
  },

  toggleListening() {
    if (!this.recognition) {
      alert("Speech recognition is not supported in this browser context. Please use Chrome/Edge on localhost or HTTPS.");
      return;
    }
    if (this.isListening) {
      this.recognition.stop();
    } else {
      try {
        this.recognition.start();
      } catch (e) {
        console.error(e);
      }
    }
  },

  speakText(text, lang = "en-IN") {
    if (!this.synth) return;
    this.synth.cancel(); // Stop ongoing speech

    // Strip markdown formatting for cleaner audio
    const cleanText = text.replace(/[*#_`>\[\]\(\)]/g, '').replace(/https?:\/\/\S+/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => { this.isSpeaking = true; };
    utterance.onend = () => { this.isSpeaking = false; };
    utterance.onerror = () => { this.isSpeaking = false; };

    this.synth.speak(utterance);
  },

  updateMicUi(listening) {
    const micBtn = document.getElementById("btn-agribot-mic");
    const headerMicBtn = document.getElementById("btn-header-voice-assistant");
    const indicator = document.getElementById("voice-listening-indicator");

    [micBtn, headerMicBtn].forEach(btn => {
      if (!btn) return;
      if (listening) {
        btn.classList.add("bg-rose-500", "text-white", "animate-pulse");
        btn.classList.remove("bg-slate-800", "text-slate-400");
      } else {
        btn.classList.remove("bg-rose-500", "text-white", "animate-pulse");
        btn.classList.add("bg-slate-800", "text-slate-400");
      }
    });

    if (indicator) {
      if (listening) indicator.classList.remove("hidden");
      else indicator.classList.add("hidden");
    }
  }
};

window.VoiceAssistant = VoiceAssistant;
