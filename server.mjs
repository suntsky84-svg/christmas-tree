import { createServer } from 'node:http';
import { readFile, stat, appendFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = import.meta.dirname;
const PORT = Number(process.env.PORT || 62110);
const HOST = process.env.HOST || '0.0.0.0';
const LOG = join(ROOT, 'requests.log');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
  '.glb': 'model/gltf-binary',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/' || p === '') p = '/index.html';
    const full = normalize(join(ROOT, p));
    if (!full.startsWith(normalize(ROOT))) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    const st = await stat(full);
    if (st.isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    const body = await readFile(full);
    appendFile(LOG, `${new Date().toISOString()} 200 ${p}\n`).catch(() => {});
    res.writeHead(200, {
      'Content-Type': MIME[extname(full).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(body);
  } catch (e) {
    appendFile(LOG, `${new Date().toISOString()} 404 ${req.url}\n`).catch(() => {});
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('not found: ' + e.message);
  }
});

server.listen(PORT, HOST, () => {
  console.log('serving ' + ROOT + ' at http://' + HOST + ':' + PORT + '/');
});
