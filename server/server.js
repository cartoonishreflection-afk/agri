/**
 * AgriAI Pro v4.5 - Node.js Express Backend Server
 * Provides secure Gemini API proxying and static asset delivery.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Load .env
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite').trim();
const STATIC_ROOT = path.join(__dirname, '..');

app.use(cors());
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const SYSTEM_INSTRUCTION = 
  "You are AgriAI, an agricultural intelligence assistant. Use only supplied verified dashboard " +
  "context, the provided crop database, user-entered information and properly identified external information. " +
  "Never invent measurements, sensor readings, weather information, crop requirements, diagnoses or historical data. " +
  "If information is missing, explicitly say it is unavailable. Distinguish facts from estimates and suggestions. " +
  "Never present uncertainty as confirmation. Never claim an action was executed unless the controller confirmed it. " +
  "Never operate physical hardware or bypass safety systems. Be concise, practical, and agronomy-focused.";

async function callGemini(contents, systemPrompt) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return { error: "Gemini API key is not configured. Please add your key to .env file." };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  const payload = { contents };
  if (systemPrompt) {
    payload.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    return { error: `Gemini API error (${response.status}): ${errText}`, statusCode: response.status };
  }

  const data = await response.json();
  const candidates = data.candidates || [];
  if (candidates.length && candidates[0].content) {
    const parts = candidates[0].content.parts || [];
    const replyText = parts.map(p => p.text || '').join('');
    return { reply: replyText, model: GEMINI_MODEL, status: "ok" };
  }
  return { error: "Empty response from Gemini API" };
}

// Status & Health checks
app.get(['/api/status', '/health'], (req, res) => {
  res.json({
    status: 'online',
    geminiConfigured: Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key_here'),
    model: GEMINI_MODEL,
    version: '4.5.0',
    mode: 'node'
  });
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [], farmContext = '', language = 'en' } = req.body;
    let promptText = `Context:\n${farmContext}\n\n`;
    if (language === 'hi') {
      promptText += "User preferred language: Hindi / Hinglish. Respond in appropriate Hindi/Hinglish.\n\n";
    }

    const contents = [];
    for (const h of history.slice(-8)) {
      contents.push({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content || '' }]
      });
    }
    contents.push({
      role: 'user',
      parts: [{ text: `${promptText}User Request: ${message}` }]
    });

    const result = await callGemini(contents, SYSTEM_INSTRUCTION);
    res.status(result.reply ? 200 : 500).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Diagnose endpoint
app.post('/api/diagnose', async (req, res) => {
  try {
    let { imageBase64, mimeType = 'image/jpeg', cropName = 'Unknown', symptomsNote = '' } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'No image data provided' });
    }
    if (imageBase64.includes(',')) {
      imageBase64 = imageBase64.split(',')[1];
    }

    const promptText = 
      `Plant Health Diagnosis Request:\n` +
      `Reported Crop: ${cropName}\n` +
      `User Observations: ${symptomsNote || 'None provided'}\n\n` +
      "Please analyze this plant photograph carefully and provide a structured agronomic assessment:\n" +
      "1. Possible Plant Identification (and confidence assessment).\n" +
      "2. Visible Symptoms & Affected Area (foliage, stem, roots, fruit).\n" +
      "3. Likely Condition / Pathogen / Stress (fungal, bacterial, viral, nutrient deficiency, pest damage).\n" +
      "4. Alternative Explanations (differential diagnosis).\n" +
      "5. Contributing Environmental Factors (moisture, humidity, soil pH, temperature).\n" +
      "6. Suggested Next Steps & Agronomic Interventions.\n" +
      "7. Prevention Guidance.\n" +
      "8. Missing Information & Limitations (remind user that field scouting and lab tests may be required for confirmation).\n" +
      "Note: Strictly distinguish verified visual indicators from uncertain inferences. Never fabricate certainty.";

    const contents = [{
      parts: [
        { inlineData: { mimeType, data: imageBase64 } },
        { text: promptText }
      ]
    }];

    const result = await callGemini(contents, SYSTEM_INSTRUCTION);
    res.status(result.reply ? 200 : 500).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Report endpoint
app.post('/api/report', async (req, res) => {
  try {
    const { farmData = {}, dateRange = 'Recent' } = req.body;
    const promptText = 
      `Generate a comprehensive Field Intelligence Report for date range: ${dateRange}.\n` +
      `Farm & Telemetry Summary:\n${JSON.stringify(farmData, null, 2)}\n\n` +
      "Provide an executive summary, agronomic health analysis, water efficiency evaluation, " +
      "nutrient management assessment, anomaly detection report, and prioritized action recommendations. " +
      "Explicitly highlight data limitations or missing readings. Never invent historical points.";

    const contents = [{ parts: [{ text: promptText }] }];
    const result = await callGemini(contents, SYSTEM_INSTRUCTION);
    res.status(result.reply ? 200 : 500).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Explain endpoint
app.post('/api/explain', async (req, res) => {
  try {
    const { scenario = '', baseline = {}, modified = {} } = req.body;
    const promptText = 
      `Explain the agronomic implications of this What-If Simulation:\n` +
      `Scenario: ${scenario}\n` +
      `Baseline State: ${JSON.stringify(baseline)}\n` +
      `Simulated Conditions: ${JSON.stringify(modified)}\n\n` +
      "Explain the physiological effect on crops, expected controller decision (irrigation/dosing), " +
      "risk factors, and management advice. Clearly state that this is a simulated calculation.";

    const contents = [{ parts: [{ text: promptText }] }];
    const result = await callGemini(contents, SYSTEM_INSTRUCTION);
    res.status(result.reply ? 200 : 500).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve frontend static files
app.use(express.static(STATIC_ROOT));

app.get('*', (req, res) => {
  res.sendFile(path.join(STATIC_ROOT, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AgriAI Pro v4.5 Node.js Server running at http://localhost:${PORT}`);
  console.log(`Gemini Model: ${GEMINI_MODEL}`);
  console.log(`Gemini Configured: ${Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key_here')}`);
});
