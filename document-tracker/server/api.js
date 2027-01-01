// Connects each request from the pages to the right function.
const auth = require('./auth');
const trackers = require('./trackers');
const departments = require('./departments');
const { db } = require('./db');

function readBody(req) {
  return new Promise((resolve) => {
    let text = '';
    req.on('data', (part) => { text += part; if (text.length > 10000) req.destroy(); });
    req.on('end', () => {
      try { resolve(JSON.parse(text || '{}') || {}); } catch { resolve({}); }
    });
  });
}

function reply(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

module.exports = async function api(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const route = url.pathname.slice(5);
    if (req.method === 'POST' && req.headers['content-type'] !== 'application/json') return reply(res, 400, { error: 'Bad request' });
    const body = req.method === 'POST' ? await readBody(req) : {};

    // No login needed
    if (route === 'departments') return reply(res, 200, departments);
    if (route === 'register') return reply(res, 200, auth.register(body));
    if (route === 'login') return reply(res, 200, auth.login(body, res));

    // Login needed
    const user = auth.currentUser(req);
    if (!user) return reply(res, 401, { error: 'Please log in.' });
    if (route === 'me') return reply(res, 200, auth.publicUser(user));
    if (route === 'logout') return reply(res, 200, auth.logout(req));
    if (route === 'trackers') return reply(res, 200, db.trackers);
    if (route === 'tracker') return reply(res, 200, trackers.find(url.searchParams.get('no')) || { error: 'Tracking number not found.' });
    if (req.method === 'POST' && ['create', 'send', 'receive', 'undo'].includes(route)) return reply(res, 200, trackers[route](body, user));
    reply(res, 404, { error: 'Not found' });
  } catch (error) {
    console.error(error);
    reply(res, 500, { error: 'Something went wrong. Try again.' });
  }
};
