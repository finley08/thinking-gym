// 零依赖静态服务器：给 iPad 用（file:// 打开不能存档，必须走 http）
// 用法：node serve.mjs        默认 8080 端口
//      node serve.mjs 9000   指定端口
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { networkInterfaces } from "node:os";

const ROOT = process.cwd();
const PORT = Number(process.argv[2]) || 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function safePath(urlPath){
  const p = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  const rel = normalize(p).replace(/^([/\\])+/, "");
  if (rel.split(sep).includes("..")) return null;
  return join(ROOT, rel || "index.html");
}

const server = createServer(async (req, res) => {
  let file = safePath(req.url || "/");
  if (!file) { res.writeHead(403).end("forbidden"); return; }
  try {
    const st = await stat(file).catch(() => null);
    if (st && st.isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, {
      "Content-Type": TYPES[extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 " + (req.url || ""));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  const ips = [];
  for (const list of Object.values(networkInterfaces())){
    for (const it of list || []){
      if (it.family === "IPv4" && !it.internal) ips.push(it.address);
    }
  }
  console.log("");
  console.log("  思维小馆开在：");
  console.log("    http://localhost:" + PORT + "/");
  if (ips.length){
    console.log("");
    console.log("  iPad 连同一个 Wi-Fi，Safari 打开：");
    for (const ip of ips) console.log("    http://" + ip + ":" + PORT + "/");
    console.log("");
    console.log("  打开后点分享 → 添加到主屏幕，就变成一个全屏 App。");
  }
  console.log("");
  console.log("  按 Ctrl+C 停止。");
  if (process.argv.includes("--open")) {
    import("node:child_process")
      .then(({ exec }) => exec('start "" "http://localhost:' + PORT + '/"'))
      .catch(() => {});
  }
});