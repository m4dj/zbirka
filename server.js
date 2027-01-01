import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const indexPath = path.join(__dirname, "index.html");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const STATIC_FILES = new Map([
  ["/", { file: "index.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/index.html", { file: "index.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/manifest.webmanifest", { file: "manifest.webmanifest", type: "application/manifest+json; charset=utf-8", cache: "no-cache" }],
  ["/sw.js", { file: "sw.js", type: "application/javascript; charset=utf-8", cache: "no-cache", extraHeaders: { "Service-Worker-Allowed": "/" } }],
  ["/pwa-192x192.png", { file: "pwa-192x192.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/pwa-512x512.png", { file: "pwa-512x512.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/pwa-maskable-512x512.png", { file: "pwa-maskable-512x512.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/apple-touch-icon.png", { file: "apple-touch-icon.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/og-image.png", { file: "og-image.png", type: "image/png", cache: "public, max-age=86400" }]
]);

for (const [route, meta] of STATIC_FILES.entries()) {
  app.get(route, (_req, res) => {
    res.setHeader("Content-Type", meta.type);
    res.setHeader("Cache-Control", meta.cache);
    if (meta.extraHeaders) {
      for (const [key, value] of Object.entries(meta.extraHeaders)) {
        res.setHeader(key, value);
      }
    }
    res.sendFile(path.join(__dirname, meta.file));
  });
}

app.use((req, res) => {
  if (req.method === "GET" || req.method === "HEAD") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    return res.sendFile(indexPath);
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
