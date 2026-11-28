// Tiny static server for local testing of app/ only. Usage: node serve.ts [--port 8080]
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname } from "node:path";
const port = parseInt(process.argv.find((a) => a.startsWith("--port="))?.slice(7) || "8080", 10);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };
createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  const file = join(process.cwd(), "app", path === "/" ? "index.html" : path);
  if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(port, () => console.log("NusaStat test server on http://localhost:" + port));
