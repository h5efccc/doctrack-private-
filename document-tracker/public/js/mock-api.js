// Demo backend: everything runs in the browser and is saved in localStorage.
// No server needed. Use the RESET button on the log in page to restore the seed data.
const DEPARTMENTS = ['Medical Records', 'Admitting', 'Emergency Medicine', 'Imaging Services', 'Laboratory', 'Pharmacy'];
const STORE_KEY = 'dt-demo-v1';
const SESSION_KEY = 'dt-demo-session';

const hoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const daysAgo = (d) => hoursAgo(d * 24);
const uid = () => 'id-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const now = () => new Date().toISOString();

function seed() {
  const users = [
    { id: 'u1', first: 'Maria', last: 'Santos', dept: 'Medical Records', email: 'maria.santos@gmail.com', password: 'demo12345' },
    { id: 'u2', first: 'Juan', last: 'Dela Cruz', dept: 'Imaging Services', email: 'juan.delacruz@gmail.com', password: 'demo12345' },
    { id: 'u3', first: 'Ana', last: 'Reyes', dept: 'Emergency Medicine', email: 'ana.reyes@gmail.com', password: 'demo12345' },
    { id: 'u4', first: 'Carlo', last: 'Mendoza', dept: 'Laboratory', email: 'carlo.mendoza@gmail.com', password: 'demo12345' },
    { id: 'u5', first: 'Grace', last: 'Lim', dept: 'Admitting', email: 'grace.lim@gmail.com', password: 'demo12345' },
    { id: 'u6', first: 'Paolo', last: 'Bautista', dept: 'Pharmacy', email: 'paolo.bautista@gmail.com', password: 'demo12345' },
  ];

  const trackers = [
    {
      no: 'CCH-2026-0001', first: 'Emily', last: 'Cruz', total: 23, held: { 'Imaging Services': 0 },
      transfers: [
        { id: 't1a', from: 'Medical Records', to: 'Imaging Services', files: 23, sentBy: 'Maria Santos', sentAt: hoursAgo(71), status: 'received', receivedBy: 'Juan Dela Cruz', receivedAt: daysAgo(2) },
        { id: 't1b', from: 'Imaging Services', to: 'Laboratory', files: 23, sentBy: 'Juan Dela Cruz', sentAt: daysAgo(1), status: 'processing' },
      ],
      history: [
        { at: daysAgo(3), title: 'Tracker created', detail: '23 files at Medical Records, by Maria Santos.' },
        { at: hoursAgo(70), title: 'Sent to Imaging Services', detail: '23 files sent by Maria Santos, Medical Records.' },
        { at: daysAgo(2), title: 'Received by Imaging Services', detail: '23 files received by Juan Dela Cruz.' },
        { at: daysAgo(1), title: 'Sent to Laboratory', detail: '23 files sent by Juan Dela Cruz, Imaging Services.' },
      ],
    },
    {
      no: 'CCH-2026-0002', first: 'Miguel', last: 'Torres', total: 8, held: { 'Medical Records': 8 },
      transfers: [],
      history: [
        { at: daysAgo(1), title: 'Tracker created', detail: '8 files at Medical Records, by Maria Santos.' },
      ],
    },
    {
      no: 'CCH-2026-0003', first: 'Sofia', last: 'Villanueva', total: 15, held: { 'Emergency Medicine': 0 },
      transfers: [
        { id: 't3a', from: 'Emergency Medicine', to: 'Medical Records', files: 15, sentBy: 'Ana Reyes', sentAt: hoursAgo(5), status: 'processing' },
      ],
      history: [
        { at: daysAgo(2), title: 'Tracker created', detail: '15 files at Emergency Medicine, by Ana Reyes.' },
        { at: hoursAgo(5), title: 'Sent to Medical Records', detail: '15 files sent by Ana Reyes, Emergency Medicine.' },
      ],
    },
    {
      no: 'CCH-2026-0004', first: 'Daniel', last: 'Ocampo', total: 40, held: { 'Laboratory': 40 },
      transfers: [
        { id: 't4a', from: 'Medical Records', to: 'Imaging Services', files: 40, sentBy: 'Maria Santos', sentAt: daysAgo(6), status: 'received', receivedBy: 'Juan Dela Cruz', receivedAt: daysAgo(5) },
        { id: 't4b', from: 'Imaging Services', to: 'Laboratory', files: 40, sentBy: 'Juan Dela Cruz', sentAt: daysAgo(5), status: 'received', receivedBy: 'Carlo Mendoza', receivedAt: daysAgo(4) },
      ],
      history: [
        { at: daysAgo(6), title: 'Tracker created', detail: '40 files at Medical Records, by Maria Santos.' },
        { at: hoursAgo(143), title: 'Sent to Imaging Services', detail: '40 files sent by Maria Santos, Medical Records.' },
        { at: daysAgo(5), title: 'Received by Imaging Services', detail: '40 files received by Juan Dela Cruz.' },
        { at: hoursAgo(120), title: 'Sent to Laboratory', detail: '40 files sent by Juan Dela Cruz, Imaging Services.' },
        { at: daysAgo(4), title: 'Received by Laboratory', detail: '40 files received by Carlo Mendoza.' },
      ],
    },
    {
      no: 'CCH-2026-0005', first: 'Patricia', last: 'Gomez', total: 5, held: { 'Medical Records': 5 },
      transfers: [
        { id: 't5a', from: 'Medical Records', to: 'Pharmacy', files: 5, sentBy: 'Maria Santos', sentAt: daysAgo(2), status: 'undone' },
      ],
      history: [
        { at: daysAgo(2), title: 'Tracker created', detail: '5 files at Medical Records, by Maria Santos.' },
        { at: hoursAgo(47), title: 'Sent to Pharmacy', detail: '5 files sent by Maria Santos, Medical Records.' },
        { at: hoursAgo(46), title: 'Send cancelled', detail: '5 files to Pharmacy cancelled by Maria Santos.' },
      ],
    },
    {
      no: 'CCH-2026-0006', first: 'Roberto', last: 'Aquino', total: 12, held: { 'Medical Records': 0 },
      transfers: [
        { id: 't6a', from: 'Medical Records', to: 'Admitting', files: 12, sentBy: 'Maria Santos', sentAt: hoursAgo(2), status: 'processing' },
      ],
      history: [
        { at: hoursAgo(2.1), title: 'Tracker created', detail: '12 files at Medical Records, by Maria Santos.' },
        { at: hoursAgo(2), title: 'Sent to Admitting', detail: '12 files sent by Maria Santos, Medical Records.' },
      ],
    },
  ];

  return { users, trackers };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted data falls through to a fresh seed */ }
  const fresh = seed();
  localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
  return fresh;
}

let state = load();
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state));

const nameOf = (u) => u.first + ' ' + u.last;
const clean = (t) => String(t || '').trim().slice(0, 60);
const filesWord = (n) => n + (n === 1 ? ' file' : ' files');
const findTracker = (no) => state.trackers.find((t) => t.no === String(no || '').trim().toUpperCase());
const log = (tracker, title, detail) => tracker.history.push({ at: now(), title, detail });
const unauth = () => ({ _status: 401, error: 'Please log in.' });

function currentUser() {
  const id = localStorage.getItem(SESSION_KEY);
  return state.users.find((u) => u.id === id) || null;
}

function move(tracker, user, to, count) {
  if (!DEPARTMENTS.includes(to) || to === user.dept) return 'Choose a different department.';
  if (!Number.isInteger(count) || count < 1) return 'Enter how many files.';
  if (count > (tracker.held[user.dept] || 0)) return 'Your department does not have that many files.';
  tracker.held[user.dept] -= count;
  tracker.transfers.push({ id: uid(), from: user.dept, to, files: count, sentBy: nameOf(user), sentAt: now(), status: 'processing' });
  log(tracker, 'Sent to ' + to, `${filesWord(count)} sent by ${nameOf(user)}, ${user.dept}.`);
}

function register(body) {
  const first = clean(body.first), last = clean(body.last), email = clean(body.email).toLowerCase();
  const password = String(body.password || '');
  if (!first || !last || !email) return { error: 'Please fill in every box.' };
  if (!/^[a-z0-9.+_-]+@gmail\.com$/.test(email)) return { error: 'Enter a Gmail address, like name@gmail.com.' };
  if (!DEPARTMENTS.includes(body.dept)) return { error: 'Choose your department.' };
  if (password.length < 8) return { error: 'Password needs at least 8 characters.' };
  if (state.users.some((u) => u.email === email)) return { error: 'That Gmail already has an account.' };
  state.users.push({ id: uid(), first, last, dept: body.dept, email, password });
  save();
  return { ok: true };
}

function login(body) {
  const email = clean(body.email).toLowerCase();
  const user = state.users.find((u) => u.email === email);
  if (!user || user.password !== String(body.password || '')) return { error: 'Wrong Gmail or password.' };
  localStorage.setItem(SESSION_KEY, user.id);
  return { ok: true };
}

function create(body, user) {
  const first = String(body.first || '').trim().slice(0, 60);
  const last = String(body.last || '').trim().slice(0, 60);
  const count = Number(body.files);
  if (!first || !last) return { error: "Enter the patient's first and last name." };
  if (!Number.isInteger(count) || count < 1 || count > 999) return { error: 'Enter how many files (1 to 999).' };
  const existing = state.trackers.find((t) => (t.first + t.last).toLowerCase() === (first + last).toLowerCase());
  if (existing && !body.sameName) return { duplicate: existing.no };
  const year = new Date().getFullYear();
  const next = state.trackers.filter((t) => t.no.startsWith(`CCH-${year}-`)).length + 1;
  const tracker = { no: `CCH-${year}-${String(next).padStart(4, '0')}`, first, last, total: count, held: { [user.dept]: count }, transfers: [], history: [] };
  log(tracker, 'Tracker created', `${filesWord(count)} at ${user.dept}, by ${nameOf(user)}.`);
  const error = move(tracker, user, body.to, count);
  if (error) return { error };
  state.trackers.push(tracker);
  save();
  return { no: tracker.no };
}

function send(body, user) {
  const tracker = findTracker(body.no);
  if (!tracker) return { error: 'Tracking number not found.' };
  const error = move(tracker, user, body.to, Number(body.files));
  if (error) return { error };
  save();
  return { ok: true };
}

function pending(body) {
  const tracker = findTracker(body.no);
  const transfer = tracker && tracker.transfers.find((t) => t.id === body.id && t.status === 'processing');
  return { tracker, transfer };
}

function receive(body, user) {
  const { tracker, transfer } = pending(body);
  if (!transfer) return { error: 'These files are no longer waiting.' };
  if (transfer.to !== user.dept) return { error: `Only ${transfer.to} can receive these files.` };
  transfer.status = 'received';
  transfer.receivedBy = nameOf(user);
  transfer.receivedAt = now();
  tracker.held[user.dept] = (tracker.held[user.dept] || 0) + transfer.files;
  log(tracker, 'Received by ' + user.dept, `${filesWord(transfer.files)} received by ${nameOf(user)}.`);
  save();
  return { ok: true };
}

function undo(body, user) {
  const { tracker, transfer } = pending(body);
  if (!transfer) return { error: 'Already received, so it cannot be undone.' };
  if (transfer.from !== user.dept) return { error: `Only ${transfer.from} can undo this.` };
  transfer.status = 'undone';
  tracker.held[user.dept] += transfer.files;
  log(tracker, 'Send cancelled', `${filesWord(transfer.files)} to ${transfer.to} cancelled by ${nameOf(user)}.`);
  save();
  return { ok: true };
}

async function api(route, body = {}) {
  const [path, query] = route.split('?');
  const no = new URLSearchParams(query || '').get('no') || '';

  if (path === 'departments') return DEPARTMENTS;
  if (path === 'register') return register(body);
  if (path === 'login') return login(body);

  const user = currentUser();
  if (!user) return unauth();
  if (path === 'me') return { name: nameOf(user), dept: user.dept };
  if (path === 'logout') { localStorage.removeItem(SESSION_KEY); return { ok: true }; }
  if (path === 'trackers') return state.trackers;
  if (path === 'tracker') return findTracker(no) || { error: 'Tracking number not found.' };
  if (path === 'create') return create(body, user);
  if (path === 'send') return send(body, user);
  if (path === 'receive') return receive(body, user);
  if (path === 'undo') return undo(body, user);
  return { error: 'Not found' };
}

function quickLogin(email) {
  const user = state.users.find((u) => u.email === email);
  if (user) localStorage.setItem(SESSION_KEY, user.id);
  return Boolean(user);
}

function reset() {
  localStorage.removeItem(STORE_KEY);
  localStorage.removeItem(SESSION_KEY);
  state = load();
}

window.dtMock = { api, quickLogin, reset, DEPARTMENTS };
