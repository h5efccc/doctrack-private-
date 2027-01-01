// Rules for creating, sending, receiving and undoing.
const crypto = require('crypto');
const { db, save } = require('./db');
const departments = require('./departments');

const now = () => new Date().toISOString();
const nameOf = (user) => user.first + ' ' + user.last;
const find = (no) => db.trackers.find((t) => t.no === String(no || '').trim().toUpperCase());
const files = (n) => n + (n === 1 ? ' file' : ' files');

function log(tracker, title, detail) {
  tracker.history.push({ at: now(), title, detail });
}

function move(tracker, user, to, count) {
  if (!departments.includes(to) || to === user.dept) return 'Choose a different department.';
  if (!Number.isInteger(count) || count < 1) return 'Enter how many files.';
  if (count > (tracker.held[user.dept] || 0)) return 'Your department does not have that many files.';
  tracker.held[user.dept] -= count;
  tracker.transfers.push({ id: crypto.randomUUID(), from: user.dept, to, files: count, sentBy: nameOf(user), sentAt: now(), status: 'processing' });
  log(tracker, 'Sent to ' + to, `${files(count)} sent by ${nameOf(user)}, ${user.dept}.`);
}

function create(body, user) {
  const first = String(body.first || '').trim().slice(0, 60);
  const last = String(body.last || '').trim().slice(0, 60);
  const count = Number(body.files);
  if (!first || !last) return { error: "Enter the patient's first and last name." };
  if (!Number.isInteger(count) || count < 1 || count > 999) return { error: 'Enter how many files (1 to 999).' };
  const existing = db.trackers.find((t) => (t.first + t.last).toLowerCase() === (first + last).toLowerCase());
  if (existing && !body.sameName) return { duplicate: existing.no };
  const year = new Date().getFullYear();
  const next = db.trackers.filter((t) => t.no.startsWith(`CCH-${year}-`)).length + 1;
  const tracker = { no: `CCH-${year}-${String(next).padStart(4, '0')}`, first, last, total: count, held: { [user.dept]: count }, transfers: [], history: [] };
  log(tracker, 'Tracker created', `${files(count)} at ${user.dept}, by ${nameOf(user)}.`);
  const error = move(tracker, user, body.to, count);
  if (error) return { error };
  db.trackers.push(tracker);
  save();
  return { no: tracker.no };
}

function send(body, user) {
  const tracker = find(body.no);
  if (!tracker) return { error: 'Tracking number not found.' };
  const error = move(tracker, user, body.to, Number(body.files));
  if (error) return { error };
  save();
  return { ok: true };
}

function pending(body) {
  const tracker = find(body.no);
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
  log(tracker, 'Received by ' + user.dept, `${files(transfer.files)} received by ${nameOf(user)}.`);
  save();
  return { ok: true };
}

function undo(body, user) {
  const { tracker, transfer } = pending(body);
  if (!transfer) return { error: 'Already received, so it cannot be undone.' };
  if (transfer.from !== user.dept) return { error: `Only ${transfer.from} can undo this.` };
  transfer.status = 'undone';
  tracker.held[user.dept] += transfer.files;
  log(tracker, 'Send cancelled', `${files(transfer.files)} to ${transfer.to} cancelled by ${nameOf(user)}.`);
  save();
  return { ok: true };
}

module.exports = { create, send, receive, undo, find };
