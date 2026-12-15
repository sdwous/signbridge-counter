// SignBridge Counter — zero-dependency Node 18+ server.
// Serves the kiosk UI and proxies Sign-Speak IRIS 5 so the API key never reaches the browser.
// Without SIGN_SPEAK_API_KEY it runs in clearly-labelled DEMO mode (mock captions),
// so judges can evaluate the full workflow before/without a key.
// On Vercel, api/*.js serverless functions share the same lib/core.mjs logic.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { health, recognize } from './lib/core.mjs';

export { normalizePrediction, extractIntent } from './lib/core.mjs';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const PORT = Number(process.env.PORT || 4173);
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

export const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/health') return send(res, 200, health());
    if (url.pathname === '/api/recognize' && req.method === 'POST') {
      const chunks = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > 40 * 1024 * 1024) return send(res, 413, { error: 'Video too large (max ~30 MB). Record a shorter clip.' }); chunks.push(c); }
      const body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
      return send(res, 200, await recognize(body));
    }
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT)) return send(res, 403, { error: 'Forbidden' });
    return send(res, 200, await readFile(file), MIME[extname(file)] || 'application/octet-stream');
  } catch (e) {
    return send(res, e.status || (e.code === 'ENOENT' ? 404 : 500), { error: e.message, detail: e.detail ?? undefined });
  }
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, () => console.log(`SignBridge Counter http://localhost:${PORT}  mode=${process.env.SIGN_SPEAK_API_KEY ? 'LIVE IRIS 5' : 'DEMO (set SIGN_SPEAK_API_KEY for live)'}`));
}
