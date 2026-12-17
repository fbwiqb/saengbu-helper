const fs = require('fs');
const path = require('path');

const MAX_BYTES = 1024 * 1024;
let logDir = null;

function init(dir) {
  logDir = dir;
  try { fs.mkdirSync(dir, { recursive: true }); } catch (_e) {}
}

function dir() { return logDir; }

function file() { return logDir ? path.join(logDir, 'problem.log') : null; }

function clip(v) {
  const s = String(v == null ? '' : v)
    .replace(/[ᄀ-ᇿ㄰-㆏가-힯]+/g, '(한글)')
    .replace(/\d{2,}/g, '#')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '(email)');
  return s.length > 200 ? s.slice(0, 200) + '…' : s;
}

function rotate(f) {
  try {
    if (fs.statSync(f).size > MAX_BYTES) fs.renameSync(f, path.join(logDir, 'problem.old.log'));
  } catch (_e) {}
}

function write(kind, data) {
  const f = file();
  if (!f) return;
  rotate(f);
  let body = '';
  try { body = data == null ? '' : JSON.stringify(data); } catch (_e) { body = clip(data); }
  try { fs.appendFileSync(f, `${new Date().toISOString()} ${kind} ${body}\n`); } catch (_e) {}
}

function dbStats(db, dbFile) {
  const out = {};
  const size = (p) => { try { return fs.statSync(p).size; } catch (_e) { return 0; } };
  out.dbBytes = size(dbFile);
  out.walBytes = size(dbFile + '-wal');
  for (const t of ['students', 'groups', 'records', 'edits_log']) {
    try { out[t] = db.prepare(`SELECT count(*) AS c FROM ${t}`).get().c; } catch (_e) { out[t] = null; }
  }
  return out;
}

function routeOf(req) {
  if (req.route && req.route.path) return (req.baseUrl || '') + req.route.path;
  return String(req.path || '').split('/').slice(0, 3).join('/');
}

function slowRequestMiddleware(limitMs) {
  return (req, res, next) => {
    const t0 = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - t0;
      if (ms >= limitMs) write('slow-request', { method: req.method, route: routeOf(req), status: res.statusCode, ms });
    });
    next();
  };
}

module.exports = { init, dir, file, write, clip, dbStats, slowRequestMiddleware };
