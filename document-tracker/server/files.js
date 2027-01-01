// Sends the pages, styles and scripts inside the public folder.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

module.exports = function sendFile(req, res) {
  let name = req.url.split('?')[0];
  if (name === '/') name = '/index.html';
  const file = path.join(ROOT, path.normalize(name));
  if (!file.startsWith(ROOT + path.sep)) return notFound(res);
  fs.readFile(file, (error, data) => {
    if (error) return notFound(res);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
};

function notFound(res) {
  res.writeHead(404);
  res.end('Page not found');
}
