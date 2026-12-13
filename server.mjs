/**
 * Zero-dependency local Node.js dev server for Valence Joseph Landing Page.
 * Serves static files AND runs POST /api/callback using Resend (reads .env).
 *
 * Usage:
 *   node server.mjs
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { onRequestPost } from "./functions/api/callback.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

// Load .env if present (without external dotenv dependency)
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".vcf": "text/vcard; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(urlObj.pathname);

  // Handle POST /api/callback via Resend
  if (pathname === "/api/callback") {
    if (req.method !== "POST") {
      res.writeHead(405, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "Method not allowed." }));
      return;
    }

    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const rawBody = Buffer.concat(chunks).toString("utf8");

    const webReq = new Request(`http://localhost:${PORT}/api/callback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: rawBody,
    });

    const webRes = await onRequestPost({ request: webReq, env: process.env });
    const bodyText = await webRes.text();
    res.writeHead(webRes.status, {
      "Content-Type": "application/json; charset=utf-8",
    });
    res.end(bodyText);
    return;
  }

  // Static file serving (prevent path traversal)
  const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const safePath = path.normalize(path.join(__dirname, relPath));

  if (
    !safePath.startsWith(__dirname) ||
    relPath.startsWith(".env") ||
    relPath.startsWith("functions") ||
    relPath.startsWith("api") ||
    relPath === "server.mjs"
  ) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(safePath).pipe(res);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Valence Joseph site running at http://127.0.0.1:${PORT}`);
  if (!process.env.RESEND_API_KEY) {
    console.log("Note: RESEND_API_KEY not set in .env — copy .env.example to .env to enable live Resend delivery.");
  }
});
