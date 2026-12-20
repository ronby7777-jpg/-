const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.PORT || 8765);
const host = process.env.RENDER === 'true' ? '0.0.0.0' : '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png'
};

http.createServer((req, res) => {
  let resource;
  try {
    resource = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html';
  } catch {
    res.writeHead(400).end();
    return;
  }
  const segments = resource.split('/');
  const publicFile = resource === 'index.html' || resource === 'style.css' ||
    ['assets', 'js'].includes(segments[0]);
  if (!publicFile || segments.some(s => !s || s.startsWith('.') || /[\\:\0]/.test(s))) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname, resource), (error, data) => {
    if (error) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(resource)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, host, () => console.log('Listening on ' + host + ':' + port));
