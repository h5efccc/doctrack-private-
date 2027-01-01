// Register, log in and log out.
const crypto = require('crypto');
const { db, save } = require('./db');
const departments = require('./departments');

const sessions = new Map(); // token -> user id

const hash = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');
const clean = (text) => String(text || '').trim().slice(0, 60);
const publicUser = (u) => ({ name: u.first + ' ' + u.last, dept: u.dept });

function register(body) {
  const first = clean(body.first), last = clean(body.last), email = clean(body.email).toLowerCase();
  const password = String(body.password || '');
  if (!first || !last || !email) return { error: 'Please fill in every box.' };
  if (!/^[a-z0-9.+_-]+@gmail\.com$/.test(email)) return { error: 'Enter a Gmail address, like name@gmail.com.' };
  if (!departments.includes(body.dept)) return { error: 'Choose your department.' };
  if (password.length < 8) return { error: 'Password needs at least 8 characters.' };
  if (db.users.some((u) => u.email === email)) return { error: 'That Gmail already has an account.' };
  const salt = crypto.randomBytes(16).toString('hex');
  db.users.push({ id: crypto.randomUUID(), first, last, dept: body.dept, email, salt, hash: hash(password, salt) });
  save();
  return { ok: true };
}

function login(body, res) {
  const user = db.users.find((u) => u.email === clean(body.email).toLowerCase());
  if (!user || hash(String(body.password || ''), user.salt) !== user.hash) return { error: 'Wrong Gmail or password.' };
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, user.id);
  res.setHeader('Set-Cookie', `session=${token}; HttpOnly; SameSite=Strict; Path=/`);
  return { ok: true };
}

const tokenOf = (req) => (/(?:^|; )session=([a-f0-9]+)/.exec(req.headers.cookie || '') || [])[1];
const currentUser = (req) => db.users.find((u) => u.id === sessions.get(tokenOf(req)));
const logout = (req) => { sessions.delete(tokenOf(req)); return { ok: true }; };

module.exports = { register, login, logout, currentUser, publicUser };
