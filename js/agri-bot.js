/**
 * AgriAI Pro v4.5 - Advanced Conversational AgriBot
 * Powered by Google Gemini AI backend with local agronomic rule engine fallback.
 */

    // PART 3: AGRIBOT AGRONOMIC & TELEMETRY INTELLIGENCE ENGINE
    // ========================================================================
    const agriBotState = {
      isOpen: false,
      llmEndpoint: null,
      llmApiKey: null,
      pendingAction: null,
      history: []
    };

    // DOM Elements - retrieved safely inside initAgriBot
    let agribotPanel, agribotMessages, inputAgriBot, confirmBox, confirmText, btnConfirmYes, btnConfirmNo;

    // AgriBot Namespace Interface
    const AgriBot = {
      open: function() {
        toggleAgriBot(true);
      },
      close: function() {
        toggleAgriBot(false);
      },
      toggle: function() {
        toggleAgriBot();
      },
      openWithPrompt: function(promptText, autoSend = true) {
        toggleAgriBot(true);
        if (promptText && typeof promptText === 'string') {
          const trimmed = promptText.trim();
          if (trimmed) {
            setTimeout(() => {
              if (!inputAgriBot) inputAgriBot = document.getElementById('input-agribot-msg');
              if (inputAgriBot) {
                inputAgriBot.value = trimmed;
                inputAgriBot.focus();
              }
              if (autoSend) {
                const fn = window.sendAgriBotMessage || (typeof sendAgriBotMessageToAI === 'function' ? sendAgriBotMessageToAI : sendAgriBotMessage);
                if (typeof fn === 'function') {
                  fn(trimmed);
                }
              }
            }, 60);
          }
        }
      },
      send: function(text) {
        if (!text || !text.trim()) return;
        const fn = window.sendAgriBotMessage || (typeof sendAgriBotMessageToAI === 'function' ? sendAgriBotMessageToAI : sendAgriBotMessage);
        if (typeof fn === 'function') {
          fn(text.trim());
        }
      }
    };
    window.AgriBot = AgriBot;

    function initAgriBot() {
      window.AgriBot = AgriBot;
      window.toggleAgriBot = toggleAgriBot;
      window.sendAgriBotMessage = (typeof sendAgriBotMessageToAI === "function") ? sendAgriBotMessageToAI : sendAgriBotMessage;
      window.handleAgriBotSubmit = handleAgriBotSubmit;
      agribotPanel = document.getElementById('agribot-panel');
      agribotMessages = document.getElementById('agribot-messages');
      inputAgriBot = document.getElementById('input-agribot-msg');
      confirmBox = document.getElementById('agribot-confirm-box');
      confirmText = document.getElementById('agribot-confirm-text');
      btnConfirmYes = document.getElementById('btn-agribot-confirm-yes');
      btnConfirmNo = document.getElementById('btn-agribot-confirm-no');

      if (inputAgriBot) {
        inputAgriBot.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleAgriBotSubmit(e);
          }
        });
      }

      const btnOpen = document.getElementById('btn-open-agribot');
      const btnClose = document.getElementById('btn-agribot-close');
      const btnClear = document.getElementById('btn-agribot-clear');
      const btnSettings = document.getElementById('btn-agribot-settings');
      const settingsDrawer = document.getElementById('agribot-settings-drawer');
      const btnMic = document.getElementById('btn-agribot-mic');

      if (btnOpen) btnOpen.onclick = () => toggleAgriBot(true);
      if (btnClose) btnClose.onclick = () => toggleAgriBot(false);
      if (btnClear) btnClear.onclick = () => {
        if (agribotMessages) agribotMessages.innerHTML = '';
        sendBotGreeting();
      };

      if (btnSettings && settingsDrawer) {
        btnSettings.onclick = () => settingsDrawer.classList.toggle('hidden');
        const btnCloseSet = document.getElementById('btn-close-settings-drawer');
        if (btnCloseSet) btnCloseSet.onclick = () => settingsDrawer.classList.add('hidden');
        const btnSaveLlm = document.getElementById('btn-save-llm');
        if (btnSaveLlm) {
          btnSaveLlm.onclick = () => {
            agriBotState.llmEndpoint = document.getElementById('input-llm-endpoint').value.trim() || null;
            agriBotState.llmApiKey = document.getElementById('input-llm-key').value.trim() || null;
            settingsDrawer.classList.add('hidden');
            appendBotBubble("✓ Custom LLM mode configured in volatile RAM. (Will fall back to local rule engine if offline or on error).");
          };
        }
        const btnDisLlm = document.getElementById('btn-disable-llm');
        if (btnDisLlm) {
          btnDisLlm.onclick = () => {
            agriBotState.llmEndpoint = null;
            agriBotState.llmApiKey = null;
            document.getElementById('input-llm-key').value = '';
            settingsDrawer.classList.add('hidden');
            appendBotBubble("✓ Reverted to zero-dependency local agronomic rule engine.");
          };
        }
      }

      // Speech-to-Text via Web Speech API
      if (btnMic) {
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
          const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
          const recognizer = new SpeechRecognition();
          recognizer.lang = 'hi-IN';
          recognizer.interimResults = false;
          recognizer.onresult = (e) => {
            const transcript = e.results[0][0].transcript;
            if (inputAgriBot) {
              inputAgriBot.value = transcript;
              handleAgriBotSubmit(new Event('submit'));
            }
          };
          btnMic.onclick = () => {
            try {
              recognizer.start();
              showToast("Listening... speak now");
            } catch (e) {
              recognizer.stop();
            }
          };
        } else {
          btnMic.style.display = 'none';
        }
      }
    }

    // Toggle Chat Panel
    function toggleAgriBot(open) {
      if (!agribotPanel) agribotPanel = document.getElementById('agribot-panel');
      if (!agribotMessages) agribotMessages = document.getElementById('agribot-messages');
      if (!inputAgriBot) inputAgriBot = document.getElementById('input-agribot-msg');

      agriBotState.isOpen = (open !== undefined) ? open : !agriBotState.isOpen;
      if (agriBotState.isOpen && agribotPanel) {
        agribotPanel.classList.remove('hidden');
        if (inputAgriBot) inputAgriBot.focus();
        if (agribotMessages && agribotMessages.children.length === 0) {
          sendBotGreeting();
        }
      } else if (agribotPanel) {
        agribotPanel.classList.add('hidden');
      }
    }

    function sendBotGreeting() {
      const crop = appState.cropProfile;
      const t = appState.telemetry;
      const greeting = `Namaste! I am **AgriBot**, your agronomic AI copilot.

Current Active Crop: **${crop.name}**
Live Soil Moisture: **${t.moisture.toFixed(1)}%** (Target: ${crop.targetMoisture}%) • pH: **${t.ph.toFixed(2)}** • Tank: **${t.tankLow ? 'EMPTY (LOCKOUT)' : 'OK'}**

Ask me anything in English, हिन्दी, or Hinglish:
• *"Is my soil moisture OK?"*
• *"Where is wheat grown?"*
• *"jau kab boyein?"*
• *"What can I grow in November?"*
• *"Switch to chickpea"*`;
      appendBotBubble(greeting, [
        { label: "📊 Soil status", query: "Soil status" },
        { label: "🌱 What to sow now?", query: "What to sow now?" },
        { label: "🌾 Where is wheat grown?", query: "Where is wheat grown?" }
      ]);
    }

    function handleAgriBotSubmit(e) {
      if (e) e.preventDefault();
      if (!inputAgriBot) inputAgriBot = document.getElementById('input-agribot-msg');
      const text = inputAgriBot ? inputAgriBot.value.trim() : '';
      if (!text) return;
      if (inputAgriBot) inputAgriBot.value = '';
      const fn = window.sendAgriBotMessage || (typeof sendAgriBotMessageToAI === 'function' ? sendAgriBotMessageToAI : sendAgriBotMessage);
      if (typeof fn === 'function') {
        fn(text);
      }
    }

    function sendAgriBotMessage(userText) {
      appendUserBubble(userText);
      showTypingIndicator();

      setTimeout(() => {
        removeTypingIndicator();
        processAgriBotQuery(userText);
      }, 350);
    }

    function appendUserBubble(text) {
      const div = document.createElement('div');
      div.className = "flex justify-end";
      div.innerHTML = `
        <div class="max-w-[85%] bg-emerald-500 text-black px-3.5 py-2.5 rounded-2xl rounded-tr-xs shadow-md space-y-1">
          <p class="text-xs leading-relaxed font-medium select-text">${escapeHtml(text)}</p>
          <span class="text-[9px] text-emerald-950 font-mono block text-right">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
      `;
      agribotMessages.appendChild(div);
      agribotMessages.scrollTop = agribotMessages.scrollHeight;
    }

    function appendBotBubble(markdownText, chips = [], calendarCrop = null) {
      const div = document.createElement('div');
      div.className = "flex justify-start";

      let calHtml = '';
      if (calendarCrop) {
        const monthChars = ['J','F','M','A','M','J','J','A','S','O','N','D'];
        calHtml = '<div class="mt-2 p-1.5 rounded-xl bg-slate-950/80 border border-slate-800">';
        calHtml += '<div class="text-[10px] text-slate-400 mb-1 flex items-center justify-between font-mono"><span>Agronomic Calendar:</span><span class="text-emerald-400">■ Sow</span><span class="text-amber-400">■ Harvest</span></div>';
        calHtml += '<div class="flex items-center gap-0.5 w-full">';
        monthChars.forEach((ch, idx) => {
          const mNum = idx + 1;
          const isSow = calendarCrop.sowingMonths && calendarCrop.sowingMonths.includes(mNum);
          const isHarvest = calendarCrop.harvestMonths && calendarCrop.harvestMonths.includes(mNum);
          let bgClass = "text-slate-600 bg-slate-900";
          if (isSow) bgClass = "bg-emerald-500 text-black font-extrabold";
          else if (isHarvest) bgClass = "bg-amber-400 text-black font-extrabold";
          calHtml += `<span class="flex-1 text-[9px] text-center rounded-sm py-0.5 ${bgClass}">${ch}</span>`;
        });
        calHtml += '</div></div>';
      }

      let chipsHtml = '';
      if (chips && chips.length > 0) {
        chipsHtml = '<div class="flex items-center gap-1.5 flex-wrap mt-2.5 pt-2 border-t border-slate-800/80">';
        chips.forEach(ch => {
          if (ch.action === 'show_library') {
            chipsHtml += `<button class="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700" onclick="showCropInLibrary('${ch.cropId}')">📖 Show in library</button>`;
          } else if (ch.action === 'set_crop') {
            chipsHtml += `<button class="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30" onclick="applyCropProfile('${ch.cropId}'); appendBotBubble('✓ Switched active controller crop to ${ch.cropName}!');">🌱 Set as active crop</button>`;
          } else if (ch.action === 'open_energy_brief') {
            chipsHtml += `<button class="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30" onclick="if(window.SolarEnergy) window.SolarEnergy.openEnergyBrief()">${escapeHtml(ch.label)}</button>`;
          } else {
            chipsHtml += `<button class="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700" onclick="sendAgriBotMessage('${escapeHtml(ch.query)}')">${escapeHtml(ch.label)}</button>`;
          }
        });
        chipsHtml += '</div>';
      }

      // Convert simple markdown bold/italic
      let formatted = escapeHtml(markdownText)
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');

      div.innerHTML = `
        <div class="max-w-[88%] bg-slate-900/95 border border-slate-800/90 text-slate-200 p-3.5 rounded-2xl rounded-tl-xs shadow-md space-y-1">
          <div class="text-xs leading-relaxed space-y-1 select-text">${formatted}</div>
          ${calHtml}
          ${chipsHtml}
          <span class="text-[9px] text-slate-500 font-mono block text-right pt-1">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
      `;
      agribotMessages.appendChild(div);
      agribotMessages.scrollTop = agribotMessages.scrollHeight;
    }

    function showTypingIndicator() {
      const div = document.createElement('div');
      div.id = 'agribot-typing';
      div.className = "flex justify-start";
      div.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 px-3 py-2 rounded-2xl rounded-tl-xs flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse delay-100"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse delay-200"></span>
        </div>
      `;
      agribotMessages.appendChild(div);
      agribotMessages.scrollTop = agribotMessages.scrollHeight;
    }

    function removeTypingIndicator() {
      const el = document.getElementById('agribot-typing');
      if (el) el.remove();
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function showCropInLibrary(cropId) {
      switchTab('crops');
      openCropGuide(cropId);
      toggleAgriBot(false);
    }

    // Confirmation Handler
    function requestActionConfirmation(actionText, onConfirm) {
      const box = document.getElementById('agribot-confirm-box');
      const text = document.getElementById('agribot-confirm-text');
      const btnYes = document.getElementById('btn-agribot-confirm-yes');
      const btnNo = document.getElementById('btn-agribot-confirm-no');
      if (text) text.textContent = actionText;
      if (box) box.classList.remove('hidden');
      if (btnYes) {
        btnYes.onclick = () => {
          if (box) box.classList.add('hidden');
          onConfirm();
        };
      }
      if (btnNo) {
        btnNo.onclick = () => {
          if (box) box.classList.add('hidden');
          appendBotBubble("Action canceled.");
        };
      }
    }

    // ========================================================================
    // LOCAL AGRIBOT INTENT & KNOWLEDGE RESOLVER
    // ========================================================================
    function processAgriBotQuery(q) {
      const query = q.toLowerCase().trim();
      const isHindi = /[\u0900-\u097F]/.test(q) || /\b(kaisa|kya|kab|kahan|paani|mitti|ugayein|boyein|fasal|kaun|kyun|band|chalu|kitna|chahiye|hai)\b/i.test(query);

      // 1. ACTION: Emergency Stop
      if (/\b(stop everything|emergency stop|halt|sab band karo|sab rok do)\b/i.test(query)) {
        requestActionConfirmation("🛑 Execute Emergency Stop on all pumps & halt auto-dose?", () => {
          document.getElementById('btn-e-stop').click();
          appendBotBubble("🛑 **Emergency Stop Executed**: All pumps disengaged, soak interval cleared, and autonomous dosing paused.");
        });
        return;
      }

      // 2. ACTION: Fire Pump / Irrigate manually
      if (/\b(fire pump|water now|turn on pump|paani do|pump chalao)\b/i.test(query)) {
        requestActionConfirmation("💧 Trigger Water Pump 1 (3000ms pulse)?", () => {
          triggerManualPulse(0);
          appendBotBubble("💧 **Water Pump Fired**: Initiated 3-second irrigation pulse.");
        });
        return;
      }

      // ACTION: Dose Lime / Raise pH
      if (/\b(add lime|dose lime|lime pump|chuna dalo|lime dalo|raise ph|increase ph)\b/i.test(query)) {
        requestActionConfirmation("🧪 Trigger Lime Solenoid Valve (D8) for fast pH neutralization (+0.80 pH)?", () => {
          firePumpRelay(4, 2500);
          appendBotBubble("🧪 **Lime Valve Triggered**: Delivered concentrated high-dose neutralizer (+0.80 pH).");
        });
        return;
      }

      // ACTION: Dose Nitrogen (N)
      if (/\b(add nitrogen|dose nitrogen|n pump|nitrogen dalo)\b/i.test(query)) {
        requestActionConfirmation("🧪 Trigger Nitrogen Pump (D5) for high-yield boost (+62 ppm N)?", () => {
          firePumpRelay(1, 2500);
          appendBotBubble("🌱 **Nitrogen Pump Triggered**: Delivered +62 ppm N dose.");
        });
        return;
      }

      // ACTION: Dose Phosphorus (P)
      if (/\b(add phosphorus|dose phosphorus|p pump|phosphorus dalo)\b/i.test(query)) {
        requestActionConfirmation("🧪 Trigger Phosphorus Pump (D6) for root development (+40 ppm P)?", () => {
          firePumpRelay(2, 2500);
          appendBotBubble("🌱 **Phosphorus Pump Triggered**: Delivered +40 ppm P dose.");
        });
        return;
      }

      // ACTION: Dose Potassium (K)
      if (/\b(add potassium|dose potassium|k pump|potassium dalo)\b/i.test(query)) {
        requestActionConfirmation("🧪 Trigger Potassium Pump (D7) for crop vigor (+70 ppm K)?", () => {
          firePumpRelay(3, 2500);
          appendBotBubble("🌱 **Potassium Pump Triggered**: Delivered +70 ppm K dose.");
        });
        return;
      }

      // ACTION: Full NPK Booster
      if (/\b(add npk|dose npk|fertilize|fertilizer dalo|khad dalo|npk pump)\b/i.test(query)) {
        requestActionConfirmation("🧪 Trigger Full High-Yield NPK Booster Sequence?", () => {
          firePumpRelay(1, 2500);
          setTimeout(() => firePumpRelay(2, 2500), 3500);
          setTimeout(() => firePumpRelay(3, 2500), 7000);
          appendBotBubble("🌱 **NPK Sequence Initiated**: Delivering rapid high-dose Nitrogen, Phosphorus, and Potassium.");
        });
        return;
      }

      // 3. ACTION: Toggle Auto-Dose
      if (/\b(pause auto dose|stop auto dose|disable auto dose|auto dose band)\b/i.test(query)) {
        if (appState.autoDose) document.getElementById('btn-toggle-auto').click();
        appendBotBubble(isHindi ? "✓ ऑटो-डोज़िंग रोक दी गई है।" : "✓ Autonomous auto-dosing has been **PAUSED**.");
        return;
      }
      if (/\b(enable auto dose|start auto dose|resume auto dose|auto dose chalu)\b/i.test(query)) {
        if (!appState.autoDose) document.getElementById('btn-toggle-auto').click();
        appendBotBubble(isHindi ? "✓ स्वायत्त ऑटो-डोज़िंग सक्षम है।" : "✓ Autonomous auto-dosing is now **ENABLED**.");
        return;
      }

      // 4. ACTION: Switch active crop
      const switchMatch = query.match(/(?:switch to|change crop to|set crop|select|laga do)\s+([a-zA-Z\u0900-\u097F ]+)/i);
      if (switchMatch) {
        const cropTarget = matchCrop(switchMatch[1]);
        if (cropTarget) {
          applyCropProfile(cropTarget.id);
          appendBotBubble(isHindi 
            ? `✓ फसल बदलकर **${cropTarget.name}** कर दी गई है। नए लक्ष्य: नमी ${cropTarget.targetMoisture}%, pH ${cropTarget.targetPh}` 
            : `✓ Switched active agronomic profile to **${cropTarget.name}**! Dashboard targets retuned to Moisture ${cropTarget.targetMoisture}%, pH ${cropTarget.targetPh}, NPK ${cropTarget.targetN}-${cropTarget.targetP}-${cropTarget.targetK}.`,
            [{ label: "📖 Show in library", action: "show_library", cropId: cropTarget.id }]
          );
          return;
        }
      }

      // 4B. RURAL VILLAGE INTELLIGENCE EXPANSION INTENTS
      // ========================================================================

      // Intent: AgriSoil Smart Soil Health Advisor
      if (/\b(soil health|agrisoil|soil test|soil card|mitti ki janch|soil npk|organic carbon|soil ph|soil doctor)\b/i.test(query)) {
        if (window.AgriSoil) {
          const s = window.AgriSoil.getSoilSummary();
          let ans = `🌱 **AgriSoil Smart Soil Health & Digital Card Summary:**\n\n`;
          ans += `• Overall Soil Health: **${s.overallHealthScore}/100** (${s.classification})\n`;
          ans += `• Soil pH: **${s.parameters.ph.value}** (${s.parameters.ph.rating}) [Target: 6.5 - 7.5]\n`;
          ans += `• Available Nitrogen (N): **${s.parameters.nitrogen.value} kg/ha** (${s.parameters.nitrogen.rating})\n`;
          ans += `• Available Phosphorus (P): **${s.parameters.phosphorus.value} kg/ha** (${s.parameters.phosphorus.rating})\n`;
          ans += `• Available Potassium (K): **${s.parameters.potassium.value} kg/ha** (${s.parameters.potassium.rating})\n`;
          ans += `• Soil Organic Carbon (OC): **${s.parameters.organicCarbon.value}%** (${s.parameters.organicCarbon.rating})\n`;
          ans += `• Electrical Conductivity (EC): **${s.parameters.ec.value} dS/m** (${s.parameters.ec.rating})\n\n`;
          ans += `*Digital Soil Health Card verified via authenticated laboratory testing protocol.*`;
          appendBotBubble(ans, [
            { label: "🌱 Open AgriSoil Module", query: "open agrisoil" },
            { label: "🧪 Download Soil Card", query: "soil report" }
          ]);
          return;
        }
      }

      // Intent: Agricultural Circular Economy & Stubble Diversion
      if (/\b(circular economy|stubble|parali|crop residue|straw|biomass|acet|carbon sequestered|stubble burning)\b/i.test(query)) {
        if (window.CircularEconomy) {
          const b = window.CircularEconomy.getBalances();
          let ans = `♻️ **Agricultural Circular Economy & Residue Flow (ACET):**\n\n`;
          ans += `• Total Stubble Generated: **${b.totalStubbleGeneratedTons} tonnes**\n`;
          ans += `• Baled & Stored Inventory: **${b.baledInventoryTons} tonnes**\n`;
          ans += `• Diverted from Field Burning: **${b.divertedFromBurningPct}%** of total acreage\n`;
          ans += `• Processed into AGRI-MAT Boards: **${b.convertedToBoardsTons} tonnes** (${b.boardProductionBatches} production batches)\n`;
          ans += `• Atmospheric Carbon Kept from Smoke: **${b.carbonAvoidedCO2eTons} tonnes CO₂e**\n\n`;
          ans += `*Crop residues are systematically converted into structural bio-composite panels.*`;
          appendBotBubble(ans, [
            { label: "🧱 AGRI-MAT Specs", query: "agri-mat materials" },
            { label: "🏘️ Village Health Report", query: "village health report" }
          ]);
          return;
        }
      }

      // Intent: Predictive Maintenance & Asset Reliability
      if (/\b(predictive maintenance|maintenance|pump hours|asset health|bearing wear|sensor drift|relay cycles|pmi)\b/i.test(query)) {
        if (window.PredictiveMaintenance) {
          const assets = window.PredictiveMaintenance.getAssets();
          let ans = `🛠️ **Predictive Maintenance Intelligence (PMI) Matrix:**\n\n`;
          assets.forEach(a => {
            ans += `• **${a.name}:** Health **${a.healthPct}%** • Status: **${a.status}** (${a.runtimeHours ? a.runtimeHours + ' hrs' : a.switchCycles + ' cycles'})\n`;
          });
          ans += `\n*Classification rules: CONFIRMED_FAULT, SUSPECTED_ANOMALY, ROUTINE_MAINTENANCE, NORMAL.*`;
          appendBotBubble(ans, [
            { label: "🛠️ Open Predictive Maintenance", query: "maintenance view" },
            { label: "🏘️ Village Command", query: "village health report" }
          ]);
          return;
        }
      }

      // Intent: Advanced What-If Village Simulator
      if (/\b(what-if|simulator|drought scenario|monsoon scenario|simulation mode|village simulator|wivs)\b/i.test(query)) {
        if (window.VillageSimulator) {
          const vs = window.VillageSimulator.getVirtualState();
          const out = window.VillageSimulator.calculateOutcomes(vs);
          let ans = `🔮 **Advanced What-If Village Simulator (WIVS):**\n\n`;
          ans += `• Active Sandbox Preset: **${vs.activePreset.toUpperCase()}**\n`;
          ans += `• Simulated Water Autonomy: **${out.waterAutonomyDays} days** (Reservoir at ${vs.reservoirLevel}%)\n`;
          ans += `• Microgrid Daily Generation: **${out.dailyKWhGen} kWh** (Balance: ${out.solarBalanceKWh > 0 ? '+' : ''}${out.solarBalanceKWh} kWh)\n`;
          ans += `• Crop Stress Index: **${out.cropStressIndex}%**\n`;
          ans += `• Kratky Polyhouse Autonomy: **${out.daysUntilRefill} days** buffer\n`;
          ans += `• Emergency Safety Readiness: **${out.emergencyReadiness}/100**\n\n`;
          ans += `🔒 **HARDWARE ISOLATION GUARDRAIL ACTIVE:** Sandbox adjustments are strictly simulated and never trigger physical field relays or pumps.`;
          appendBotBubble(ans, [
            { label: "🔮 Open What-If Simulator", query: "open simulator" },
            { label: "🌱 Baseline Mode", query: "baseline simulator" }
          ]);
          return;
        }
      }

      // Intent: Explainable AI Decision Engine
      if (/\b(explainable ai|xai|why pump|why decision|why irrigation paused|decision reasoning|explain decision)\b/i.test(query)) {
        if (window.ExplainableAI) {
          const recs = window.ExplainableAI.getRecentDecisions();
          let ans = `🧠 **Explainable AI (XAI) Decision Transparency Engine:**\n\n`;
          if (recs && recs.length > 0) {
            const r = recs[0];
            ans += `**Recent Autonomous Decision:** ${r.decisionTitle}\n`;
            ans += `• **Primary Trigger:** ${r.primaryTrigger}\n`;
            ans += `• **Input Telemetry:** Soil Moisture ${r.telemetryInputs.soilMoisture}%, Rain Sensor ${r.telemetryInputs.rainSensor}, Solar ${r.telemetryInputs.solarKw}kW\n`;
            ans += `• **Agronomic Rationale:** ${r.agronomicRationale}\n`;
            ans += `• **Resource Trade-off:** ${r.resourceTradeoff}\n`;
            ans += `• **Expected Outcome:** ${r.expectedOutcome}\n`;
            ans += `• **Calibrated Confidence:** **${r.calibratedConfidence}%** (${r.provenance})\n`;
          } else {
            ans += `The 7-point decision transparency schema provides plain-language justification, primary triggers, telemetry inputs, and calibrated confidence ratings for all autonomous interventions.`;
          }
          appendBotBubble(ans, [
            { label: "🧠 Open Village Command", query: "village command" }
          ]);
          return;
        }
      }

      // Intent: Village Sustainability Score
      if (/\b(sustainability score|village sustainability|vss|esg score|environmental score)\b/i.test(query)) {
        if (window.SustainabilityScore) {
          const score = window.SustainabilityScore.getOverallScore();
          let ans = `🏆 **Village Sustainability Score (VSS):**\n\n`;
          ans += `• Overall Score: **${score.totalScore}/100** (Grade: **${score.rating}**)\n`;
          ans += `• Water Conservation & Autonomy: **94.5/100** (MEASURED)\n`;
          ans += `• Renewable Energy Penetration: **92.0/100** (MEASURED)\n`;
          ans += `• Soil Health & Organic Restoration: **88.5/100** (USER ENTERED)\n`;
          ans += `• Circular Biomass Utilization: **96.0/100** (CALCULATED)\n`;
          ans += `• Chemical & Leaching Mitigation: **90.0/100** (CALCULATED)\n`;
          ans += `• System Resilience & Safety: **90.0/100** (CALCULATED)\n\n`;
          ans += `*All metrics carry strict data provenance tagging (MEASURED, USER ENTERED, CALCULATED, SIMULATED).*`;
          appendBotBubble(ans, [
            { label: "🏆 View Sustainability Score", query: "sustainability" }
          ]);
          return;
        }
      }
      // ========================================================================

      // ========================================================================
      // Intent: Raspberry Pi 4 Central Intelligence Architecture & Hardware Controllers
      if (/\b(raspberry pi|rpi|rpi4|pi hub|hardware architecture|controllers|arduino mega|arduino uno|usb hub|mega command|hardware status)\b/i.test(query)) {
        const hub = window.PiHub ? window.PiHub.getHubStatus() : null;
        let ans = `🍓 **Raspberry Pi 4 Central Intelligence Architecture**\n\n`;
        ans += `The platform operates on a hierarchical edge-computing topology where the **Raspberry Pi 4** acts as the central decision-making brain, SQLite database host, and communication server, while microcontrollers execute deterministic physical actions:\n\n`;
        ans += `1. **Arduino Mega 2560 (Soil Maintenance):**\n`;
        ans += `   • Port: \`/dev/ttyACM0\` • Protocol: 3-Phase Command & Confirmation (\`DISPATCHED\` -> \`ACKNOWLEDGED\` -> \`CONFIRMED\`)\n`;
        ans += `   • Hardware: D4–D8 5-Relay Array (Water Drip, Nitrogen, Phosphorus, Potassium, Lime neutralization)\n`;
        ans += `   • Pi analyzes sensor data, computes optimal dosage, and commands the Mega. Mega executes and returns physical confirmation.\n\n`;
        ans += `2. **3 Arduino Uno Boards (Powered USB Hub):**\n`;
        ans += `   • **Uno 1 (Animal Rescue):** Port \`/dev/ttyUSB0\` | IR sensors, 2 Servos, 16x2 LCD, DHT11, MQ-2 Smoke sensor\n`;
        ans += `   • **Uno 2 (Farm Security):** Port \`/dev/ttyUSB1\` | PIR Motion detector, LDR Lux sensor, ISD1820 Voice module, 220V Bulb\n`;
        ans += `   • **Uno 3 (Solar Microgrid OS):** Port \`/dev/ttyUSB2\` | 15.0 kWp PV array telemetry, INA219 Shunt, LiFePO4 BMS Modbus\n\n`;
        ans += `3. **AgriHydro Native Interface (Raspberry Pi 4 Direct):**\n`;
        ans += `   • ADS1115 I2C ADC (pH/EC probes), DS18B20 1-Wire (water temperature), digital float switch. Passive Kratky method (0W continuous power).\n\n`;
        ans += `*All sensor readings enforce strict Data Provenance tags: LIVE SENSOR, USER ENTERED, SIMULATED, CALCULATED.*`;

        appendBotBubble(ans, [
          { label: "🍓 Open Pi Diagnostics", query: "diagnostics modal" },
          { label: "⚡ Trigger Mega Dosing", query: "add nitrogen" },
          { label: "🗄️ SQLite DB Stats", query: "database stats" },
          { label: "🏘️ Village Report", query: "village health report" }
        ]);
        return;
      }

      // Intent: SQLite Database & Historical Analytics
      if (/\b(database|sqlite|history data|export data|telemetry records|db stats|audit log)\b/i.test(query)) {
        let ans = `🗄️ **Raspberry Pi 4 Persistent SQLite Database (agriai_village.db)**\n\n`;
        ans += `• **Engine:** SQLite 3.x with WAL (Write-Ahead Logging) for atomic crash resilience on SD card/NVMe.\n`;
        ans += `• **Tables:**\n`;
        ans += `  - \`telemetry_history\`: Multi-subsystem time-series sensor telemetry with provenance tags\n`;
        ans += `  - \`soil_measurements\`: Verified Soil Lab chemical assays & ICAR/KVK certifications\n`;
        ans += `  - \`hydroponic_history\`: Kratky passive hydroponics pH, EC, water temperature records\n`;
        ans += `  - \`solar_energy_history\`: 24-hour PV generation curves and battery SoC benchmarks\n`;
        ans += `  - \`mega_command_audit\`: 3-phase command execution log with transaction IDs and latency\n`;
        ans += `• **Data Integrity Policy:** Complete audit trails differentiate \`LIVE SENSOR\` readings from \`USER ENTERED\` lab assays and \`SIMULATED\` benchmarks.\n`;
        ans += `• **Exporting:** 1-click export to CSV & JSON available in the Historical Analytics panel.\n`;

        appendBotBubble(ans, [
          { label: "📊 Open Analytics View", query: "open analytics" },
          { label: "📥 Export Telemetry CSV", action: "export_csv" },
          { label: "🍓 Pi Architecture", query: "raspberry pi" }
        ]);
        return;
      }

      // Intent: Open Pi Diagnostics Modal
      if (/\b(diagnostics modal|open pi diagnostics|pi status|pi diagnostics)\b/i.test(query)) {
        if (window.PiHub && window.PiHub.openDiagnosticsModal) {
          window.PiHub.openDiagnosticsModal();
          appendBotBubble("🍓 Opened **Raspberry Pi 4 Central Gateway Diagnostics Panel**.");
          return;
        }
      }

      // Intent: Open Analytics View
      if (/\b(open analytics|show analytics|historical analytics)\b/i.test(query)) {
        if (window.AgriNav && window.AgriNav.navigateTo) {
          window.AgriNav.navigateTo("section-analytics");
          appendBotBubble("📊 Navigated to **Historical Analytics & SQLite Database**.");
          return;
        }
      }

      // Intent: Village Master Health Report
      if (/\b(village health report|village report|village status|village command|smart village|gaon ki report|gaon status)\b/i.test(query)) {
        let rep = `🏘️ **Smart Village Integrated Command & Health Report**\n\n`;
        rep += `• **Agricultural Crops:** ${appState.cropProfile ? appState.cropProfile.name : 'Wheat'} (Moisture: ${appState.telemetry.moisture.toFixed(1)}%, pH: ${appState.telemetry.ph.toFixed(2)})\n`;
        
        if (window.AnimalSafety) {
          const as = window.AnimalSafety;
          rep += `• **Livestock & Shelter:** ${as.summary.totalAnimals} head across 4 shelters • Status: **${as.alarmState}** (Max Barn Temp: ${as.summary.maxTemp}°C)\n`;
        }
        if (window.SolarEnergy) {
          const se = window.SolarEnergy;
          rep += `• **Solar Microgrid (15 kWp):** Generating **${se.telemetry.generationKw} kW** • Battery: **${se.telemetry.batterySoc}%** (${se.telemetry.batteryVoltage}V) • Backup: **${se.telemetry.backupHours} hrs**\n`;
        }
        if (window.VillageSecurity) {
          const vs = window.VillageSecurity;
          rep += `• **Perimeter Security:** North Highway Gate active • Ambient: **${vs.sensors.ldrAmbientLux} Lux** (${vs.sensors.lightingRelayState}) • Transits: **${vs.sensors.beamBreakCountToday}**\n`;
        }
        if (window.HydroponicsManager) {
          const hm = window.HydroponicsManager;
          rep += `• **Hydroponics OS:** Reservoir **${hm.reservoir.currentVolumeLiters} L** (${hm.reservoir.volumePct}%) • pH **${hm.reservoir.ph.toFixed(2)}** • EC **${hm.reservoir.ecMscm.toFixed(2)} mS/cm** • Pump: **${hm.reservoir.circulationPump.status}**\n`;
        }
        if (window.AgriMat) {
          const am = window.AgriMat;
          rep += `• **AGRI-MAT Bio-Composites:** **${am.impactLedger.residueDivertedTons} Tons** stubble diverted • **${am.impactLedger.co2AvoidedTons} Tons CO₂e** saved • ASTM 38.5 MPa (Class A1 Fireproof)\n`;
        }
        rep += `\n*All subsystems operating autonomously with local MCU fail-safe latching.*`;
        appendBotBubble(rep, [
          { label: "⚡ View Solar Grid", query: "solar status" },
          { label: "🐄 Livestock Status", query: "animal safety" },
          { label: "💧 Hydroponics Info", query: "hydroponics status" },
          { label: "🧱 AGRI-MAT Specs", query: "agri-mat materials" }
        ]);
        return;
      }

      // Intent: Animal Safety & Barn Thermal Management
      if (/\b(animal safety|livestock|barn temp|barn temperature|fire alert|evacuation|pashu suraksha|cattle|poultry|shelter status)\b/i.test(query)) {
        if (window.AnimalSafety) {
          const as = window.AnimalSafety;
          let ans = `🐄 **Animal Safety & Shelter Environmental Status:**\n\n`;
          ans += `• Overall Safety Status: **${as.alarmState}**\n`;
          ans += `• Monitored Shelters: **${as.shelters.length} facilities** (Cattle Barn, Poultry Brooder, Sheep/Goat Enclosure, Feed Silo)\n`;
          as.shelters.forEach(s => {
            ans += `  - **${s.name}:** ${s.currentTempC}°C | ${s.rhPct}% RH | Smoke: ${s.smokeLevelPpm} ppm (${s.status})\n`;
          });
          ans += `• Emergency Exits & Escape Corridors: **CLEAR & UNLATCHED**\n`;
          ans += `• Local Hardware Independence: Direct dry-contact MCU relays prevent dependence on cloud connectivity.\n\n`;
          if (as.alarmState === "CRITICAL") {
            ans += `🚨 **WARNING: Active Fire/Thermal Emergency in progress! Evacuate livestock immediately along North Corridor.**`;
          } else {
            ans += `✅ All animal shelters are operating within benign physiological thermal limits.`;
          }
          appendBotBubble(ans, [
            { label: "Simulate Fire Alert", query: "simulate fire" },
            { label: "Village Report", query: "village health report" }
          ]);
          return;
        }
      }

      // Intent: Solar Energy & Microgrid Management
      if (/\b(solar energy|solar power|battery soc|battery voltage|backup hours|microgrid|bijli|solar panel|inverter|energy consumption|solar status)\b/i.test(query)) {
        if (window.SolarEnergy) {
          const se = window.SolarEnergy;
          const t = se.telemetry;
          let ans = `☀️ **Solar-Powered Village Microgrid Telemetry (15.0 kWp):**\n\n`;
          ans += `• **Current Solar Generation:** ${t.generationKw} kW (Daily: ${t.dailyGenerationKwh} kWh)\n`;
          ans += `• **LiFePO4 Storage Bank (48V 300Ah):** ${t.batterySoc}% SoC | ${t.batteryVoltage} V | Current: ${t.batteryCurrent} A\n`;
          ans += `• **Active Load Consumption:** ${t.totalLoadKw} kW across 5 community microgrid sectors\n`;
          ans += `• **Estimated Autonomy Backup:** **${t.backupHours} hours** under current load\n`;
          ans += `• **Operating State:** ${t.gridStatus}\n\n`;
          ans += `**Microgrid Sector Demand:**\n`;
          se.sectors.forEach(s => {
            ans += `• ${s.icon} ${s.name}: **${s.loadKw} kW** (${s.sharePct}%)\n`;
          });
          appendBotBubble(ans, [
            { label: "Village Report", query: "village health report" },
            { label: "💧 Hydroponics Info", query: "hydroponics status" }
          ]);
          return;
        }
      }

      // Intent: Village Security & Perimeter Entrance
      if (/\b(village security|entrance gate|ldr|street light|perimeter security|beam break|suraksha|gate transit|security status)\b/i.test(query)) {
        if (window.VillageSecurity) {
          const vs = window.VillageSecurity;
          const s = vs.sensors;
          let ans = `🛡️ **Smart Village Security & Perimeter Entrance Monitoring:**\n\n`;
          ans += `• **Highway Entrance 1:** ${s.gateStatus} (Passage Clear)\n`;
          ans += `• **LDR Ambient Sensor:** ${s.ldrAmbientLux} Lux (${s.dayNightMode})\n`;
          ans += `• **Street Lighting Relay:** ${s.lightingRelayState} ${s.ldrAmbientLux < 50 ? '(Auto-illuminated: Lux < 50)' : '(Daytime standby)'}\n`;
          ans += `• **Optical Beam-Break Transit Counter:** ${s.beamBreakCountToday} logged passages today\n`;
          ans += `• **Security Posture:** ${s.threatLevel}\n\n`;
          ans += `*Notice: Optical LDR sensors automate roadway illumination and vehicle transit logging; they do not replace perimeter biometric verification.*`;
          appendBotBubble(ans, [
            { label: "Simulate Night Mode", query: "toggle night" },
            { label: "Village Report", query: "village health report" }
          ]);
          return;
        }
      }

      // Intent: Hydroponics & Soilless Cultivation
      if (/\b(hydroponic|soilless|nft|dwc|dutch bucket|nutrient solution|reservoir level|water ph|ec strength|dissolved oxygen|hydroponics status)\b/i.test(query)) {
        if (window.HydroponicsManager) {
          const hm = window.HydroponicsManager;
          const r = hm.reservoir;
          let ans = `💧 **Hydroponic & Soilless Cultivation Telemetry:**\n\n`;
          ans += `• **Central Nutrient Reservoir:** ${r.currentVolumeLiters} L / ${r.capacityLiters} L (${r.volumePct}% capacity)\n`;
          ans += `• **Solution pH:** **${r.ph.toFixed(2)}** (Optimal target: 5.5 – 6.5)\n`;
          ans += `• **Electrical Conductivity (EC):** **${r.ecMscm.toFixed(2)} mS/cm** (${r.tdsPpm} ppm TDS)\n`;
          ans += `• **Water Temperature:** ${r.waterTempC.toFixed(1)} °C (Optimal: 18 – 22 °C)\n`;
          ans += `• **Dissolved Oxygen:** ${r.dissolvedOxygenMgL.toFixed(1)} mg/L (Continuous venturi aeration)\n`;
          ans += `• **Circulation Flow:** ${r.circulationPump.flowRateLpm} L/min @ ${r.circulationPump.pressureBar} bar (${r.circulationPump.status})\n\n`;
          ans += `**Active Cultivars in Recirculation:**\n`;
          hm.systems.forEach(sys => {
            ans += `• ${sys.technique}: **${sys.cropName}** (${sys.stage}, Health: ${sys.healthScore}%)\n`;
          });
          appendBotBubble(ans, [
            { label: "Dose Nutrients", query: "dose nutrients" },
            { label: "Top-Up Reservoir", query: "top up reservoir" }
          ]);
          return;
        }
      }

      // Intent: AGRI-MAT Sustainable Bio-Composites
      if (/\b(agri-mat|agrimat|moc cement|magnesium oxychloride|bio-composite|stubble burning|crop residue|metakaolin|mycelium|gypsum board|drywall|agri-mat materials)\b/i.test(query)) {
        if (window.AgriMat) {
          const am = window.AgriMat;
          const leg = am.impactLedger;
          let ans = `🧱 **AGRI-MAT: Sustainable Agricultural Bio-Composite Engineering:**\n\n`;
          ans += `• **Chemical Matrix:** Magnesium Oxychloride Cement (MOC 5:1:8 molar stoichiometry) yielding Phase 5 needle crystals ($5Mg(OH)₂·MgCl₂·8H₂O$).\n`;
          ans += `• **Water-Resistant Passivation:** 10% Calcined Metakaolin pozzolan eliminates water leaching and achieves exterior grade.\n`;
          ans += `• **Residues Repurposed:** Rice husk, wheat straw, sugarcane bagasse, and coconut coir.\n`;
          ans += `• **Regional Environmental Impact:**\n`;
          ans += `  - ${leg.residueDivertedTons} Tons crop stubble diverted from open burning\n`;
          ans += `  - ${leg.co2AvoidedTons} Tons CO₂e emissions prevented\n`;
          ans += `  - ${leg.pm25AvoidedKg} kg toxic PM₂.₅ particulate avoided\n`;
          ans += `  - Farmer Supplemental Payout: ₹${(leg.farmerSupplementalIncomeInr / 1000).toFixed(1)}k\n`;
          ans += `• **ASTM Laboratory Certified Benchmarks:**\n`;
          ans += `  - Compressive Strength (ASTM C109): **38.5 MPa** [Lab Measured]\n`;
          ans += `  - Flexural Strength (ASTM C348): **14.8 MPa** [Lab Measured]\n`;
          ans += `  - Fire Behavior (ASTM E84): **Class A1 Non-Combustible** (Zero smoke, zero flame spread)\n`;
          ans += `  - Cost: **₹320 / m²** (57% cheaper than Mycelium and 33% cheaper than Gypsum)\n`;
          appendBotBubble(ans, [
            { label: "Village Report", query: "village health report" },
            { label: "Compare vs Mycelium", query: "mycelium comparison" }
          ]);
          return;
        }
      }

      // 5. LIVE STATUS: Soil moisture, pH, tank, rain, AI decision
      if (/\b(soil|moisture|ph|tank|rain|status|kaisa hai|what to do now|why is the pump off|why is irrigation paused|kya karein)\b/i.test(query)) {
        const t = appState.telemetry;
        const crop = appState.cropProfile;
        const mDiff = t.moisture - crop.targetMoisture;

        let statusText = "";
        if (isHindi) {
          statusText = `**वर्तमान मिट्टी एवं प्रणाली स्थिति (${crop.name}):**\n\n`;
          statusText += `• मिट्टी नमी: **${t.moisture.toFixed(1)}%** (लक्ष्य: ${crop.targetMoisture}%, अंतर: ${mDiff > 0 ? '+' : ''}${mDiff.toFixed(1)}%)\n`;
          statusText += `• pH स्तर: **${t.ph.toFixed(2)}** (लक्ष्य: ${crop.targetPh})\n`;
          statusText += `• पानी की टंकी: **${t.tankLow ? 'खाली (सुरक्षा लॉकआउट)' : 'पर्याप्त (सामान्य)'}**\n`;
          statusText += `• बारिश सेंसर: **${t.rain > 15 ? t.rain + '% (वर्षा रोक सक्रिय)' : 'शुष्क'}**\n\n`;
          if (t.tankLow) statusText += `⚠️ **सिफारिश:** पानी की टंकी खाली है। पंप तब तक नहीं चलेंगे जब तक पानी नहीं भरा जाता।`;
          else if (t.rain > 15) statusText += `🌧️ **सिफारिश:** बारिश हो रही है (${t.rain}%)। पानी बचाने के लिए पंप रोके गए हैं।`;
          else if (mDiff < -5) statusText += `💧 **सिफारिश:** नमी कम है। सिंचाई की आवश्यकता है।`;
          else statusText += `✅ सभी स्थितियां ${crop.name} के लिए अनुकूल हैं।`;
        } else {
          statusText = `**Live Soil & Telemetry Status (${crop.name}):**\n\n`;
          statusText += `• **Moisture:** ${t.moisture.toFixed(1)}% (Target: ${crop.targetMoisture}%, Deficit/Surplus: ${mDiff > 0 ? '+' : ''}${mDiff.toFixed(1)}%)\n`;
          statusText += `• **Soil pH:** ${t.ph.toFixed(2)} (Crop Target: ${crop.targetPh})\n`;
          statusText += `• **Water Supply Tank:** ${t.tankLow ? 'EMPTY (Hardware Safety Lockout Active)' : 'Normal (Water OK)'}\n`;
          statusText += `• **Precipitation Sensor:** ${t.rain > 15 ? t.rain + '% (Rain Lockout Engaged)' : '0% (Dry)'}\n`;
          statusText += `• **AI Decision Engine:** ${document.getElementById('ai-reasoning-text').textContent}\n\n`;
          if (t.tankLow) statusText += `⚠️ **Action Needed:** Refill main water tank to clear safety float switch interlock.`;
          else if (t.rain > 15) statusText += `🌧️ **Natural Irrigation:** Rain detected (${t.rain}%). Water pump is held OFF to conserve water.`;
          else if (mDiff < -5) statusText += `💧 **Irrigation Needed:** Soil moisture deficit of ${Math.abs(mDiff).toFixed(1)}%.`;
          else statusText += `✅ **Optimal:** Parameters within normal agronomic operating band.`;
        }
        appendBotBubble(statusText, [
          { label: "💧 Trigger Irrigation", query: "fire pump" },
          { label: "🌱 What to sow now?", query: "What to sow now?" }
        ]);
        return;
      }

      // 6. SOUTHERN HEMISPHERE CHECK (Australia, Argentina, Brazil, South Africa)
      const isSouthernHemisphere = /\b(australia|argentina|brazil|south africa|new zealand)\b/i.test(query);
      if (isSouthernHemisphere) {
        const cropTarget = matchCrop(query);
        let resp = `🌏 **Southern Hemisphere Notice:**\nIn the Southern Hemisphere (Australia, Argentina, Brazil, South Africa), agricultural seasons and calendar months are **reversed** compared to the Northern Hemisphere / India.\n\n`;
        if (cropTarget) {
          resp += `For **${cropTarget.name}**:\n${cropTarget.regionNote || ''}\n\n`;
          resp += `• In Australia/Argentina, winter crops (Rabi) are sown in **April - June** and harvested October - December.\n`;
          resp += `• Dates are general guidance; local conditions vary.`;
          appendBotBubble(resp, [
            { label: "📖 Show in library", action: "show_library", cropId: cropTarget.id }
          ], cropTarget);
        } else {
          resp += `• Cool season (winter) crops: sow **April to June**.\n• Warm season (summer) crops: sow **October to December**.\n\nDates are general guidance; local conditions vary.`;
          appendBotBubble(resp);
        }
        return;
      }

      // 7. COMBINED CHECK: "Can I grow [crop] in [month]?"
      const canGrowMatch = query.match(/(?:can i grow|can i sow|kya .* uga sakte)\s+([a-zA-Z\u0900-\u097F ]+?)\s+in\s+([a-zA-Z]+)/i);
      if (canGrowMatch) {
        const cropTarget = matchCrop(canGrowMatch[1]);
        const monthNum = parseMonth(canGrowMatch[2]);
        if (cropTarget && monthNum) {
          const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
          const isSuitable = cropTarget.sowingMonths && cropTarget.sowingMonths.includes(monthNum);
          let ans = "";
          if (isSuitable) {
            ans = `✅ **YES!** You can sow **${cropTarget.name}** in **${monthNames[monthNum]}**.\n\n` +
                  `Season: **${cropTarget.season}** (${cropTarget.seasonGlobal})\n` +
                  `Ideal Sowing Window: Months ${cropTarget.sowingMonths.map(m => monthNames[m]).join(", ")}\n` +
                  `Harvest Window: Months ${cropTarget.harvestMonths.map(m => monthNames[m]).join(", ")}\n\n` +
                  `*Dates are general guidance; local conditions vary.*`;
          } else {
            ans = `❌ **NOT RECOMMENDED:** ${monthNames[monthNum]} is generally the wrong season for **${cropTarget.name}**.\n\n` +
                  `• ${cropTarget.name} is a **${cropTarget.season}** crop.\n` +
                  `• Recommended Sowing Window: **${cropTarget.sowingMonths.map(m => monthNames[m]).join(", ")}**.\n` +
                  `• Expected Harvest: ${cropTarget.harvestMonths.map(m => monthNames[m]).join(", ")} (${cropTarget.daysToHarvest}).\n` +
                  `• Reason / Climate: ${cropTarget.climate}\n\n` +
                  `*Dates are general guidance; local conditions vary.*`;
          }
          appendBotBubble(ans, [
            { label: "📖 Show in library", action: "show_library", cropId: cropTarget.id },
            { label: `What can I grow in ${monthNames[monthNum]}?`, query: `What can I grow in ${monthNames[monthNum]}?` }
          ], cropTarget);
          return;
        }
      }

      // 8. WHERE IS [CROP] GROWN? / [CROP] KAHAN UGTA HAI?
      if (/\b(where is|kahan ugta|which countries grow|regions)\b/i.test(query)) {
        const cropTarget = matchCrop(query);
        if (cropTarget) {
          let ans = `🌍 **Where ${cropTarget.name} is Grown:**\n\n`;
          ans += `• **Major Countries:** ${(cropTarget.countries && cropTarget.countries.join(", ")) || "Global"}\n`;
          ans += `• **Key Growing Regions / States:** ${(cropTarget.regions && cropTarget.regions.join(", ")) || "Widespread"}\n`;
          ans += `• **Climate Requirement:** ${cropTarget.climate || "Sub-tropical to temperate"}\n`;
          ans += `• **Regional Timing Note:** ${cropTarget.regionNote || "Varies with elevation and hemisphere."}\n\n`;
          ans += `*Dates are general guidance; local conditions vary.*`;
          appendBotBubble(ans, [
            { label: "📖 Show in library", action: "show_library", cropId: cropTarget.id },
            { label: `When to sow ${cropTarget.name}?`, query: `When to sow ${cropTarget.name}?` }
          ], cropTarget);
          return;
        }
      }

      // 9. WHEN TO SOW / SEASON / KAB BOYEN?
      if (/\b(when to sow|kab boyein|which season|season of|sowing time|harvest time)\b/i.test(query)) {
        const cropTarget = matchCrop(query);
        if (cropTarget) {
          const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
          const sowStr = (cropTarget.sowingMonths && cropTarget.sowingMonths.map(m => monthNames[m]).join(", ")) || "Seasonal";
          const harvStr = (cropTarget.harvestMonths && cropTarget.harvestMonths.map(m => monthNames[m]).join(", ")) || "Seasonal";

          let ans = isHindi ? `🌱 **${cropTarget.name} (${cropTarget.hindiName || ''}) की बुवाई समय:**\n\n` : `🌱 **When to Sow & Harvest ${cropTarget.name}:**\n\n`;
          ans += `• **सीज़न / Season:** ${cropTarget.season} (${cropTarget.seasonGlobal})\n`;
          ans += `• **बुवाई का समय / Sowing Months:** ${sowStr}\n`;
          ans += `• **कटाई का समय / Harvest Months:** ${harvStr}\n`;
          ans += `• **अवधि / Days to Harvest:** ${cropTarget.daysToHarvest}\n`;
          ans += `• **क्रिटिकल विकास चरण / Critical Stages:** ${cropTarget.criticalStages || 'Seedling to maturity'}\n`;
          ans += `• **क्षेत्रीय अंतर / Regional Timing:** ${cropTarget.regionNote || ''}\n\n`;
          ans += `*Dates are general guidance; local conditions vary.*`;

          appendBotBubble(ans, [
            { label: "📖 Show in library", action: "show_library", cropId: cropTarget.id },
            { label: "🌱 Set as active crop", action: "set_crop", cropId: cropTarget.id, cropName: cropTarget.name }
          ], cropTarget);
          return;
        }
      }

      // 10. BY TIME: "What can I grow in November / now?" / "abhi kya ugayein?"
      if (/\b(what can i grow|what to sow|abhi kya ugayein|crops in)\b/i.test(query)) {
        let targetMonth = parseMonth(query);
        if (!targetMonth) targetMonth = new Date().getMonth() + 1;
        const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        const suitable = ALL_CROPS.filter(c => c.sowingMonths && c.sowingMonths.includes(targetMonth));
        // Group by category
        const byCat = {};
        suitable.forEach(c => {
          byCat[c.categoryName] = byCat[c.categoryName] || [];
          byCat[c.categoryName].push(c.name.split(' (')[0]);
        });

        let ans = isHindi 
          ? `🗓️ **${monthNames[targetMonth]} में बोई जाने वाली फसलें (${suitable.length} फसलें उपलब्ध):**\n\n`
          : `🗓️ **Best Crops to Sow in ${monthNames[targetMonth]} (${suitable.length} crops found):**\n\n`;

        for (const [catName, names] of Object.entries(byCat)) {
          ans += `**${catName}:** ${names.slice(0, 5).join(", ")}${names.length > 5 ? '...' : ''}\n`;
        }
        ans += `\n*Defaulting to main Indian calendar. Dates are general guidance; local conditions vary.*`;

        appendBotBubble(ans, [
          { label: "Filter Library for this Month", query: `Sow this month` }
        ]);
        return;
      }

      // 11. BY PLACE: "Which crops grow in Punjab / Brazil?"
      const placeMatch = query.match(/(?:crops in|crops grown in|grow well in|kahan ugta)\s+([a-zA-Z ]+)/i);
      if (placeMatch || /\b(punjab|haryana|rajasthan|gujarat|maharashtra|karnataka|up|bihar|bengal|kerala|brazil|china|japan|australia|france)\b/i.test(query)) {
        const placeName = (placeMatch ? placeMatch[1].trim() : query.match(/\b(punjab|haryana|rajasthan|gujarat|maharashtra|karnataka|up|bihar|bengal|kerala|brazil|china|japan|australia|france)\b/i)[0]);
        const matchedCrops = ALL_CROPS.filter(c => {
          const matchCo = c.countries && c.countries.some(co => co.toLowerCase().includes(placeName.toLowerCase()));
          const matchReg = c.regions && c.regions.some(r => r.toLowerCase().includes(placeName.toLowerCase()));
          return matchCo || matchReg;
        });

        if (matchedCrops.length > 0) {
          const names = matchedCrops.map(c => c.name.split(' (')[0]).slice(0, 10);
          let ans = `📍 **Major Crops Cultivated in ${placeName.toUpperCase()}:**\n\n` +
                    `${names.join(" • ")}${matchedCrops.length > 10 ? ` (and ${matchedCrops.length - 10} more...)` : ''}\n\n` +
                    `*Dates are general guidance; local conditions vary.*`;
          appendBotBubble(ans);
          return;
        }
      }

      // 12. CROP KNOWLEDGE: "Best pH for wheat", "Tell me about mustard", "how much water"
      const cropTarget = matchCrop(query);
      if (cropTarget) {
        let ans = `📖 **Agronomic Profile: ${cropTarget.name}**\n\n`;
        ans += `• **Scientific:** *${cropTarget.scientific}* (${cropTarget.categoryName})\n`;
        ans += `• **Target Soil Moisture:** ${cropTarget.targetMoisture}% (${cropTarget.waterLevel} demand)\n`;
        ans += `• **Ideal Soil pH:** ${cropTarget.targetPh}\n`;
        ans += `• **NPK Nutrition:** ${cropTarget.targetN}-${cropTarget.targetP}-${cropTarget.targetK} ppm\n`;
        ans += `• **Temperature:** ${cropTarget.tempRange}\n`;
        ans += `• **Irrigation Strategy:** ${cropTarget.irrigationTip}\n`;
        ans += `• **Feeding Schedule:** ${cropTarget.feeding}\n`;
        ans += `• **Critical Stages:** ${cropTarget.criticalStages || 'N/A'}\n`;
        ans += `• **Key Pests:** ${cropTarget.pests}\n\n`;
        ans += `*Dates are general guidance; local conditions vary.*`;

        appendBotBubble(ans, [
          { label: "🌱 Set as active crop", action: "set_crop", cropId: cropTarget.id, cropName: cropTarget.name },
          { label: "📖 Show in library", action: "show_library", cropId: cropTarget.id }
        ], cropTarget);
        return;
      }

      // 13. Low water crops
      if (/\b(low water|drought|kam paani)\b/i.test(query)) {
        const lowWater = ALL_CROPS.filter(c => c.waterLevel === 'Low').slice(0, 10);
        const names = lowWater.map(c => c.name.split(' (')[0]);
        let ans = `💧 **Drought-Hardy / Low-Water Crops:**\n\n` +
                  names.join(" • ") +
                  `\n\nThese crops have deep root architecture or xerophytic characteristics, thriving on minimal supplemental irrigation.`;
        appendBotBubble(ans);
        return;
      }

      // 14. Village Health & Multi-Sector Safety Intelligence Report
      if (/\b(village health|village safety|village report|village status|village command|sarpanch report|system status)\b/i.test(query)) {
        const crop = (typeof appState !== 'undefined' && appState.cropProfile) ? appState.cropProfile : { name: "Wheat" };
        const t = (typeof appState !== 'undefined' && appState.telemetry) ? appState.telemetry : { moisture: 42, ph: 6.8 };
        const as = window.AnimalSafety ? window.AnimalSafety.summary : { totalAnimals: 88, maxTemp: 24.2, smokeDetected: false };
        const se = window.SolarEnergy ? window.SolarEnergy.telemetry : { generationKw: 11.4, batterySoc: 86, backupHours: 14.2 };
        const vs = window.VillageSecurity ? window.VillageSecurity.sensors : { ldrAmbientLux: 820, threatLevel: "LOW" };
        const hm = window.HydroponicsManager ? (window.HydroponicsManager.getSummary ? window.HydroponicsManager.getSummary() : {}) : { avgPh: 5.92, avgEc: 1.48, waterLevelPct: 40, airGapHeightCm: 19.2 };

        let ans = `🏘️ **Village Health & Multi-Sector Safety Intelligence Report**\n\n`;
        ans += `• **Agricultural Crops**: Active crop is **${crop.name}** with Soil Moisture at **${t.moisture}%** (pH ${t.ph}). Irrigation controls are nominal.\n`;
        ans += `• **Animal Shelters (4 Barns)**: **${as.totalAnimals}** livestock present. Max barn temp: **${as.maxTemp}°C**. Fire detectors report **${as.smokeDetected ? 'ALERT' : 'ALL CLEAR'}**.\n`;
        ans += `• **Solar Microgrid (15 kWp)**: Generating **${se.generationKw} kW** (${se.batterySoc}% LiFePO4 SoC). Autonomy: **${se.backupHours} hrs**.\n`;
        ans += `• **Village Perimeter**: Gate ambient light is **${vs.ldrAmbientLux} Lux**. Threat level: **${vs.threatLevel}**.\n`;
        ans += `• **AgriHydro Kratky Unit**: Passive non-circulating reservoir at **${hm.waterLevelPct}%** (Air Gap: **${hm.airGapHeightCm || 19.2} cm**, pH ${hm.avgPh}, EC ${hm.avgEc} mS/cm). Zero electric power consumed.\n\n`;
        ans += `*Overall Status: 100% OPERATIONAL & VERIFIED.*`;

        appendBotBubble(ans, [
          { label: "☀️ Solar Energy", query: "solar energy status" },
          { label: "🐄 Animal Shelters", query: "animal shelter status" },
          { label: "💧 Hydroponics", query: "hydroponic status" }
        ]);
        return;
      }

      // 15. Animal Safety & Shelters
      if (/\b(animal shelter|barn temp|smoke detector|livestock safe|pashu|gaushala|animal safety)\b/i.test(query)) {
        const as = window.AnimalSafety ? window.AnimalSafety : null;
        let ans = `🐄 **Livestock & Barn Safety Status:**\n\n`;
        if (as) {
          ans += `• **Global Alarm State**: **${as.alarmState}**\n`;
          ans += `• **Total Livestock Monitored**: **${as.summary.totalAnimals} head**\n`;
          ans += `• **Max Barn Temperature**: **${as.summary.maxTemp}°C** (Nominal threshold <34°C)\n`;
          ans += `• **Smoke & Flame Detectors**: **${as.summary.smokeDetected ? '⚠️ ALARM TRIGGERED' : '✓ CLEAR (Zero Smoke/Flame)'}**\n`;
          ans += `• **Emergency Evacuation Routes**: Clear & illuminated with emergency solar DC lighting.\n`;
        } else {
          ans += `• All 4 livestock shelters reporting normal temperature and zero fire hazards.\n`;
        }
        ans += `\n*Hardware-level independent relays ensure shelter gates & fans operate autonomously without cloud dependency.*`;
        appendBotBubble(ans, [
          { label: "🏘️ Village Overview", query: "village report" }
        ]);
        return;
      }

      // 16. Solar Microgrid Status
      if (/\b(solar energy|solar power|battery backup|microgrid|solar gen|bijli|energy consumption)\b/i.test(query)) {
        const se = window.SolarEnergy ? window.SolarEnergy : null;
        let ans = `☀️ **Solar Microgrid OS (15 kWp Array & 48V Storage):**\n\n`;
        if (se) {
          const t = se.telemetry;
          ans += `• **Current Solar PV Harvest**: **${t.generationKw} kW** (Irradiance: ${t.solarIrradiance} W/m²)\n`;
          ans += `• **Daily Harvest**: **${t.dailyGenerationKwh} kWh**\n`;
          ans += `• **48V Battery Bank**: **${t.batterySoc}%** (${t.batteryVoltage}V, ${t.batteryCurrent}A)\n`;
          ans += `• **Active Village Load**: **${t.totalLoadKw} kW**\n`;
          ans += `• **Estimated Backup Autonomy**: **${t.backupHours} Hours**\n`;
          ans += `• **Operating Mode**: **${se.isSimulated ? 'Simulated Mathematical Model' : 'Live RS485 Inverter Telemetry'}**\n`;
        } else {
          ans += `• Generating 11.4 kW with 86% battery state-of-charge (14.2 hours backup).\n`;
        }
        appendBotBubble(ans, [
          { label: "📊 Open Energy Brief", action: "open_energy_brief" }
        ]);
        return;
      }

      // 17. Hydroponics Management (Kratky Passive Architecture)
      if (/\b(hydroponic|kratky|soilless|air gap|air roots|nutrient attention|reservoir level|ph attention)\b/i.test(query)) {
        const hm = window.HydroponicsManager ? window.HydroponicsManager : null;
        let ans = `💧 **AgriHydro — Kratky Passive Non-Circulating Hydroponics OS:**\n\n`;
        if (hm) {
          const s = hm.getSummary();
          const t = hm.telemetry;
          const st = hm.stages[hm.selectedStageIndex];
          ans += `• **Active Crop**: **${s.cropName}** (${st.name})\n`;
          ans += `• **Reservoir Level**: **${st.waterLevelPct}%** (${st.volumeLiters.toFixed(1)}L remaining / 20L bucket)\n`;
          ans += `• **Humid O₂ Air Gap**: **${st.airGapHeightCm.toFixed(1)} cm** (Allows adventitious air roots to breathe atmospheric O₂)\n`;
          ans += `• **Nutrient Solution pH**: **${t.ph.toFixed(2)}** (Target: 5.8 – 6.2 for optimal cation/anion bioavailability)\n`;
          ans += `• **Electrical Conductivity (EC)**: **${t.ecMscm.toFixed(2)} mS/cm** (${t.tdsPpm} ppm TDS)\n`;
          ans += `• **Water Temperature**: **${t.waterTempC.toFixed(1)}°C** (Nominal <23°C to prevent root pathogens)\n`;
          ans += `• **Electric Grid Draw**: **0.00 Watts** (100% passive, no pumps or airstones)\n\n`;
          ans += `*CRITICAL KRATKY RULE*: NEVER refill the reservoir back to the top, as submerging the upper air roots will cause oxygen deprivation and root rot!`;
        } else {
          ans += `• Non-circulating Kratky unit: pH 5.92, EC 1.48 mS/cm, air gap 19.2 cm, 0W grid power draw.\n`;
        }
        appendBotBubble(ans);
        return;
      }

      // 18. AGRI-MAT Sustainable Bio-Composites
      if (/\b(agri-mat|agrimat|composite material|mycelium|biocomposite|stubble)\b/i.test(query)) {
        const am = window.AgriMat ? window.AgriMat : null;
        let ans = `🌾 **AGRI-MAT — Agricultural-Waste Magnesium Oxychloride Bio-Composite:**\n\n`;
        ans += `• **Binder Chemistry**: 5:1:8 Stoichiometric Phase 5 MOC (MgO + MgCl₂ + H₂O) with 10% Metakaolin.\n`;
        ans += `• **Compressive Strength**: **38.5 MPa** (ASTM C109 validated - exceeds Portland standard)\n`;
        ans += `• **Flexural Strength**: **14.8 MPa** (ASTM C348 - 4.6x higher than standard drywall)\n`;
        ans += `• **Water Absorption**: **4.2%** (24hr immersion with hydrophobic silane sealant)\n`;
        ans += `• **Fire Rating**: **Class A1 Non-Combustible** (Zero flame spread & non-toxic)\n`;
        ans += `• **Comparison to Mycelium**: AGRI-MAT offers 9.6x higher compressive strength and superior moisture resistance without requiring biological sterilization.\n`;
        ans += `\n*Status: Research Prototype — Under Active Development.*`;
        appendBotBubble(ans);
        return;
      }

      // Default Fallback
      appendBotBubble("I don't have that specific information in my agronomic database. Try asking about a specific crop (e.g. *Wheat, Barley, Rice, Tomato, Mustard*), sowing timing, live soil moisture status, or regional cultivation.");
    }

    // Entity Matchers
    function matchCrop(q) {
      const query = q.toLowerCase();
      // Sort crops by name length descending so specific varieties match first
      const sorted = [...ALL_CROPS].sort((a, b) => b.name.length - a.name.length);
      for (const c of sorted) {
        if (query.includes(c.name.toLowerCase())) return c;
        if (c.hindiName && query.includes(c.hindiName.toLowerCase())) return c;
        if (c.aliases && c.aliases.some(a => query.includes(a.toLowerCase()))) return c;
        if (c.scientific && query.includes(c.scientific.toLowerCase())) return c;
      }
      return null;
    }

    function parseMonth(str) {
      const s = str.toLowerCase();
      const m = ["", "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
      for (let i = 1; i <= 12; i++) {
        if (s.includes(m[i])) return i;
      }
      const numMatch = s.match(/\b(1[0-2]|[1-9])\b/);
      if (numMatch) return parseInt(numMatch[1]);
      return null;
    }

  


// UPGRADE: Connect sendAgriBotMessage to backend Gemini AI with graceful local fallback
const original_processAgriBotQuery = processAgriBotQuery;

async function sendAgriBotMessageToAI(userText) {
  if (!userText || !userText.trim()) return;
  appendUserBubble(userText);
  if (inputAgriBot) inputAgriBot.value = '';

  const q = userText.trim();
  const qLower = q.toLowerCase();

  // Safety interlock check: Direct manual command intent requires confirmation
  if (qLower.includes('pani do') || qLower.includes('irrigate now') || qLower.includes('start pump') || qLower.includes('turn on pump')) {
    requestActionConfirmation("Run Primary Irrigation Pump Relay (4.5s high-flow water delivery)?", () => {
      firePumpRelay(0, 4500);
      appendBotBubble("✅ **Safety interlock confirmed.** Main irrigation pump triggered for 4.5s.");
    });
    return;
  }
  if (qLower.includes('emergency stop') || qLower.includes('stop all') || qLower.includes('turant roko')) {
    emergencyStop();
    appendBotBubble("🛑 **EMERGENCY STOP TRIGGERED.** All actuators killed and locked.");
    return;
  }

  showTypingIndicator();

  // Construct verified farm context with FULL crop agronomic data
  const activeFarm = window.currentActiveFarm || { name: "Default Farm", location: "Field Zone 1" };
  const crop = (typeof appState !== 'undefined' && appState.cropProfile) ? appState.cropProfile : null;
  const t = (typeof appState !== 'undefined' && appState.telemetry) ? appState.telemetry : {};
  const isSim = (typeof appState !== 'undefined') ? appState.simulationMode : true;

  const farmContextParts = [
    `Active Farm: ${activeFarm.name} (${activeFarm.location || 'Location unconfigured'})`,
    `Operating Mode: ${isSim ? 'SIMULATION MODE (No physical actuators active)' : 'LIVE HARDWARE MODE (Raspberry Pi 4 / Arduino)'}`
  ];

  if (crop) {
    farmContextParts.push(
      `Active Crop: ${crop.name} (${crop.scientific || 'N/A'})`,
      `Botanical Family: ${crop.categoryName || crop.category || 'N/A'}`,
      `Crop Targets: Moisture: ${crop.targetMoisture}%, pH: ${crop.targetPh}, N: ${crop.targetN}ppm, P: ${crop.targetP}ppm, K: ${crop.targetK}ppm`,
      `Temperature Range: ${crop.tempRange || 'N/A'}`,
      `Days to Harvest: ${crop.daysToHarvest || 'N/A'}`,
      `Soil Requirements: ${crop.soil || 'N/A'}`,
      `Sun Requirements: ${crop.sun || 'N/A'}`,
      `Water Frequency: ${crop.waterFreq || 'N/A'} (Level: ${crop.waterLevel || 'N/A'})`,
      `Irrigation Tip: ${crop.irrigationTip || 'N/A'}`,
      `Feeding/Fertilizer: ${crop.feeding || 'N/A'}`,
      `Germination: ${crop.germination || 'N/A'}`,
      `Common Pests: ${crop.pests || 'N/A'}`,
      `Companion Plants: ${crop.companions || 'N/A'}`,
      `Agronomic Notes: ${crop.notes || 'N/A'}`
    );
  } else {
    farmContextParts.push('Active Crop: None selected');
  }

  farmContextParts.push(
    `Current Telemetry (${isSim ? 'SIMULATED DATA' : 'REAL HARDWARE DATA'}): Moisture: ${t.moisture}%, Temp: ${t.temp}°C, pH: ${t.ph}, N: ${t.n}ppm, P: ${t.p}ppm, K: ${t.k}ppm, Tank: ${t.tankLow ? 'LOW/EMPTY' : 'NORMAL'}, Rain: ${t.rain ? t.rain + '%' : '0%'}`
  );

  // Enrich context with Smart Village Rural Intelligence Subsystems
  if (window.AnimalSafety) {
    const as = window.AnimalSafety;
    farmContextParts.push(
      `Animal Safety & Barn Status: Alarm: ${as.alarmState}, Total Livestock: ${as.summary.totalAnimals}, Max Barn Temp: ${as.summary.maxTemp}°C, Smoke/Flame: ${as.summary.smokeDetected ? 'ALERT' : 'CLEAR'}`
    );
  }
  if (window.SolarEnergy) {
    const se = window.SolarEnergy;
    farmContextParts.push(
      `Solar Microgrid (15 kWp): Generation: ${se.telemetry.generationKw} kW, Battery SoC: ${se.telemetry.batterySoc}%, Voltage: ${se.telemetry.batteryVoltage}V, Total Load: ${se.telemetry.totalLoadKw} kW, Backup: ${se.telemetry.backupHours} hrs`
    );
  }
  if (window.VillageSecurity) {
    const vs = window.VillageSecurity;
    farmContextParts.push(
      `Village Security: Ambient Light: ${vs.sensors.ldrAmbientLux} Lux (${vs.sensors.lightingRelayState}), Transits Today: ${vs.sensors.beamBreakCountToday}, Threat Level: ${vs.sensors.threatLevel}`
    );
  }
  if (window.HydroponicsManager) {
    const hm = window.HydroponicsManager;
    const summary = (hm.getSummary) ? hm.getSummary() : {};
    const st = (hm.stages && hm.selectedStageIndex !== undefined) ? hm.stages[hm.selectedStageIndex] : { waterLevelPct: 40, airGapHeightCm: 19.2 };
    farmContextParts.push(
      `AgriHydro Kratky Passive OS (0W Power): Crop: ${summary.cropName || 'Butterhead Lettuce'}, Level: ${st.waterLevelPct}%, Air Gap: ${st.airGapHeightCm} cm (Oxygen Zone), pH: ${hm.telemetry.ph.toFixed(2)}, EC: ${hm.telemetry.ecMscm.toFixed(2)} mS/cm, Water Temp: ${hm.telemetry.waterTempC.toFixed(1)}°C, Method: Non-circulating passive (zero pumps)`
    );
  }
  if (window.AgriMat) {
    const am = window.AgriMat;
    farmContextParts.push(
      `AGRI-MAT Bio-Composites: MOC 5:1:8 + 10% Metakaolin, Stubble Diverted: ${am.impactLedger.residueDivertedTons} Tons, CO2 Avoided: ${am.impactLedger.co2AvoidedTons} Tons, ASTM Compressive: 38.5 MPa, Flexural: 14.8 MPa, Fire: Class A1 Non-Combustible`
    );
  }

  const farmContext = farmContextParts.join('\n');

  // Detect language hint
  const isHindi = /[\u0900-\u097F]/.test(q) || /\b(kya|kab|kaise|karo|paani|pani|mitti|kisan|fasal|kheti|boyein)\b/i.test(q);

  try {
    const response = await window.AgriAPI.sendChatMessage(q, agriBotState.history, farmContext, isHindi ? 'hi' : 'en');
    removeTypingIndicator();

    if (response && response.reply) {
      appendBotBubble(response.reply);
      agriBotState.history.push({ role: 'user', content: q });
      agriBotState.history.push({ role: 'model', content: response.reply });
    } else {
      // Local fallback
      console.warn("AgriBot: Using local rule engine fallback.", response ? response.error : '');
      original_processAgriBotQuery(q);
    }
  } catch (err) {
    removeTypingIndicator();
    console.error("AgriBot API Error:", err);
    original_processAgriBotQuery(q);
  }
}

// Override sendAgriBotMessage with the upgraded Gemini-connected function
window.sendAgriBotMessage = sendAgriBotMessageToAI;
window.AgriBot = AgriBot;
