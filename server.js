import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const indexPath = path.join(__dirname, "index.html");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

app.get(["/", "/index.html"], (_req, res) => {
  res.sendFile(indexPath);
});

app.use((req, res) => {
  if (req.method === "GET" || req.method === "HEAD") {
    return res.sendFile(indexPath);
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
