import express from "express";
import cors from "cors";
import os from "os";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Health
app.get("/health", (_req, res) => res.json({ ok: true }));

// SSE: /events — envía un JSON cada segundo
app.get("/events", (req, res) => {
  // Encabezados SSE
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  res.flushHeaders?.();

  const send = () => {
    const payload = {
      ts: new Date().toISOString(),
      load1: os.loadavg()[0],
      memFreeMB: Math.round(os.freemem() / 1024 / 1024),
      memTotalMB: Math.round(os.totalmem() / 1024 / 1024),
      random: Math.random()
    };
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  // envía uno de bienvenida y luego uno por segundo
  send();
  const interval = setInterval(send, 1000);

  req.on("close", () => clearInterval(interval));
});

app.listen(PORT, () => console.log(`SSE on http://localhost:${PORT}`));
