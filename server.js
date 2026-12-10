const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ROOT = __dirname;
const START_PORT = Number(process.env.PORT) || 5173;
const MAX_ATTEMPTS = 20;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function resolveFile(url) {
  const pathname = decodeURIComponent(url.split('?')[0]);
  const relative = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
  const file = path.normalize(path.join(ROOT, relative));
  return file.startsWith(ROOT + path.sep) ? file : null;
}

const server = http.createServer((request, response) => {
  let file;
  try {
    file = resolveFile(request.url);
  } catch {
    file = null;
  }

  if (!file) {
    response.writeHead(400);
    response.end('Bad request');
    return;
  }

  fs.readFile(file, (error, data) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Не знайдено');
      return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    response.end(data);
  });
});

function openBrowser(url) {
  if (process.env.NO_BROWSER) {
    return;
  }
  const commands = { win32: `start "" "${url}"`, darwin: `open "${url}"` };
  exec(commands[process.platform] || `xdg-open "${url}"`);
}

let attempt = 0;

server.on('listening', () => {
  const url = `http://localhost:${server.address().port}`;
  console.log(`PonyUpgrader запущено: ${url}`);
  console.log('Щоб зупинити, натисніть Ctrl+C.');
  openBrowser(url);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && attempt < MAX_ATTEMPTS) {
    attempt += 1;
    server.listen(START_PORT + attempt, '127.0.0.1');
    return;
  }
  console.error(`Не вдалося запустити сервер: ${error.message}`);
  process.exit(1);
});

server.listen(START_PORT, '127.0.0.1');
