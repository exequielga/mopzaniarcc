// Production-only server mounted below a subpath to verify relative URLs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import {TEST_PORT,TEST_BASE_URL} from './helpers/test-server.mjs';

const root = resolve('dist');
const evidenceRoot = resolve('docs/phases/evidence');
const reconstructionRoot=resolve('docs/reconstruction/evidence');
const prefix = '/mopzania/';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.webm': 'video/webm', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.json': 'application/json', '.wav': 'audio/wav' };
createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://127.0.0.1').pathname);
    if (!pathname.startsWith(prefix)) throw new Error('Unknown mount');
    const relative = pathname.slice(prefix.length);
    if(relative==='__video-review__.html'){
      response.writeHead(200,{'Content-Type':'text/html'});response.end('<!doctype html><html lang="es"><title>Revisión de vídeo local</title><body style="margin:0;background:#10234d"><video muted preload="auto"></video></body></html>');return;
    }
    const isEvidence=relative.startsWith('__evidence__/');
    const isReconstruction=relative.startsWith('__reconstruction__/');
    const base=isEvidence?evidenceRoot:isReconstruction?reconstructionRoot:root;
    const target = resolve(base, isEvidence?relative.slice('__evidence__/'.length):isReconstruction?relative.slice('__reconstruction__/'.length):relative || 'index.html');
    if (!target.startsWith(base + sep)) throw new Error('Outside root');
    const bytes = await readFile(target);
    const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(range[2] ? Number(range[2]) : bytes.length - 1, bytes.length - 1);
      if (start > end || start >= bytes.length) { response.writeHead(416,{'Content-Range':`bytes */${bytes.length}`});response.end();return; }
      response.writeHead(206, { 'Content-Type': mime[extname(target)] ?? 'application/octet-stream', 'Content-Range': `bytes ${start}-${end}/${bytes.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': end-start+1 });
      response.end(bytes.subarray(start,end+1));return;
    }
    response.writeHead(200, { 'Content-Type': mime[extname(target)] ?? 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges':'bytes', 'Content-Length':bytes.length });
    response.end(bytes);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end('Recurso local no encontrado');
  }
}).listen(TEST_PORT, '127.0.0.1', () => console.log('Production fixture: '+TEST_BASE_URL));
