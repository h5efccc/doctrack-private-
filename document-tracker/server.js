// Start the website:  node server.js
const http = require('http');
const os = require('os');
const api = require('./server/api');
const sendFile = require('./server/files');

const PORT = 3000;

http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) api(req, res);
  else sendFile(req, res);
}).listen(PORT, () => {
  console.log('Document Tracker is running.');
  console.log('On this computer:  http://localhost:' + PORT);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) console.log('On a phone (same Wi-Fi):  http://' + net.address + ':' + PORT);
    }
  }
});
