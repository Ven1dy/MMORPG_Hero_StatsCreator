/**
 * Локальный сервер: node tools/serve.mjs [порт] [папка] [--open]
 * Модули JavaScript не открываются двойным щелчком по index.html, им нужен адрес http.
 */
import { exec } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = normalize(join(fileURLToPath(new URL('..', import.meta.url)), process.argv[3] ?? ''));
const FIRST_PORT = Number(process.argv[2]) || 5173;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

/* Путь из адреса. Все, что выходит за папку проекта или начинается с точки, не отдается */
function resolveFile(url) {
  const path = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  const file = normalize(join(ROOT, path.endsWith('/') ? path + 'index.html' : path));
  const inside = file.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep);
  return inside && !file.slice(ROOT.length).split(sep).some(part => part.startsWith('.')) ? file : null;
}

async function answer(request, response) {
  try {
    const file = resolveFile(request.url);
    if (!file || !(await stat(file)).isFile()) throw new Error('нет файла');
    response.writeHead(200, {
      'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Нет такого файла');
  }
}

/* Порт занят - берется следующий */
function listen(port) {
  const server = createServer(answer);
  server.once('error', error => {
    if (error.code === 'EADDRINUSE' && port < FIRST_PORT + 20) listen(port + 1);
    else throw error;
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`Открой http://localhost:${port}  (остановить: Ctrl+C)`);
    if (process.argv.includes('--open') && process.platform === 'win32') exec(`start "" http://localhost:${port}`);
  });
}

listen(FIRST_PORT);
