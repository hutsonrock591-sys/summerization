const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3001;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});
const ENTITY_REGEX = /\b(\d{1,2}(?::\d{2})?\s?(?:AM|PM|am|pm)|today|tomorrow|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday|github|projector|warden|urgent|deadline)\b/gi;

function extractFromTranscript(transcript = "") {
  const lines = String(transcript)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 5);

  const summary = lines;
  const tasks = lines.map((line, index) => {
    const colonIdx = line.indexOf(":");
    const hasSpeaker =
      colonIdx > 0 &&
      colonIdx < 18 &&
      !line.toLowerCase().startsWith("someone");
    const owner = hasSpeaker ? line.slice(0, colonIdx).trim() : "";
    const highlights = [...line.matchAll(ENTITY_REGEX)].map((m) => m[0]);

    return {
      id: index,
      owner,
      text: line,
      quote: line,
      highlights: [...new Set(highlights)],
      status: "draft"
    };
  });

  return {
    summary,
    tasks,
    meta: {
      processedBy: "decision-receipt-node-backend",
      diarization: "stubbed_human_verified",
      translation: "client_or_provider_pending",
      noiseSuppression: "client_or_provider_pending"
    }
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "DecisionReceipt Backend" });
});

app.post("/api/receipt", (req, res) => {
  const { consent, transcript } = req.body || {};
  if (!consent) {
    return res.status(400).json({ error: "Consent is required before processing." });
  }
  return res.json(extractFromTranscript(transcript));
});

app.post("/api/audio-receipt", upload.single("audio"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No audio file received." });
  }
  return res.json({
    received: true,
    filename: req.file.originalname,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    message: "Audio received in memory (not stored)."
  });
app.listen(PORT, () => {
  console.log(`DecisionReceipt server running at http://localhost:${PORT}`);
});
```[span_5](start_span)[span_5](end_span)

And replace them with:
```js
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`DecisionReceipt server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
