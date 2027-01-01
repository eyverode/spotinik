// The real interface with a made-up Spotify account behind it: no network, no login.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { native } from './account.mjs';

const UI = path.join(path.dirname(fileURLToPath(import.meta.url)), '../app/ui');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

export function start({ loggedIn = true } = {}) {
  const streams = new Set();
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://x');
    if (url.pathname === '/ipc-key') return response.end('k');
    if (url.pathname === '/events') {
      response.writeHead(200, { 'Content-Type': 'text/event-stream' });
      response.flushHeaders();
      streams.add(response);
      request.on('close', () => streams.delete(response));
      return undefined;
    }
    if (url.pathname === '/ipc') {
      let body = '';
      request.on('data', (chunk) => { body += chunk; });
      request.on('end', () => {
        response.end();
        const answer = () => {
          for (const message of JSON.parse(body)) {
            const payload = native(message, loggedIn);
            if (payload !== undefined && message.id) for (const stream of streams) stream.write(`data: ${JSON.stringify({ r: message.id, p: payload })}\n\n`);
          }
        };
        const wait = () => (streams.size ? answer() : setTimeout(wait, 20));
        wait();
      });
      return undefined;
    }
    const file = path.join(UI, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!file.startsWith(UI) || !fs.existsSync(file)) return response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    return fs.createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => { server.closeAllConnections(); server.close(); } })));
}
