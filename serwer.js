// Kukurydziad: http://localhost:8075 (na próby: PORT=…)
const http = require('http'), fs = require('fs'), path = require('path');
const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const PORT = +process.env.PORT || 8075, K = __dirname;
http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400); return r.end(); }
  const p = path.join(K, u === '/' ? 'index.html' : u), t = TYPY[path.extname(p)];
  let s; try { s = (p === path.join(K, 'index.html') || ['js', 'zasoby'].some(d => p.startsWith(path.join(K, d) + path.sep))) && t && fs.statSync(p); } catch {}
  if (!s || !s.isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': t, 'Content-Length': s.size, 'Cache-Control': 'no-store' });
  require('stream').pipeline(fs.createReadStream(p), r, () => {});
}).listen(PORT, '127.0.0.1', () => console.log(`Kukurydziad: http://localhost:${PORT}`));
