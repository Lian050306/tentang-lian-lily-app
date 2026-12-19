// ============================================================
//  Tentang Lian/Lily — backend (Node.js + Express)
//  Jalankan:  npm install  →  npm start  →  buka http://localhost:3000
// ============================================================
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { BY_ID, MC_QUESTIONS, buildQuizSet } = require('./questions');

const PORT = process.env.PORT || 3000;
// Sandi admin. Bisa diganti lewat environment variable ADMIN_PASSWORD.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'liancantik06';

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SECRET_FILE = path.join(DATA_DIR, '.secret');
fs.mkdirSync(DATA_DIR, { recursive: true });

// ---------- Penyimpanan (file JSON) ----------
let db = { messages: [], quizzes: [], settings: { historyLock: false } };
try {
  const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  db = {
    messages: Array.isArray(raw.messages) ? raw.messages : [],
    quizzes: Array.isArray(raw.quizzes) ? raw.quizzes : [],
    settings: { historyLock: false, ...(raw.settings || {}) },
  };
} catch (e) {
  /* file belum ada — mulai kosong */
}
function saveDb() {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}
const newId = (p) => p + '_' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');

// ---------- Token admin (HMAC, tanpa library tambahan) ----------
let SECRET = process.env.SESSION_SECRET;
if (!SECRET) {
  try {
    SECRET = fs.readFileSync(SECRET_FILE, 'utf8').trim();
  } catch (e) {
    SECRET = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SECRET_FILE, SECRET);
  }
}
const hmac = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('hex');
function signToken(scope, hours) {
  const body = scope + '.' + (Date.now() + hours * 3600 * 1000);
  return body + '.' + hmac(body);
}
function verifyToken(token, scope) {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== scope) return false;
  const body = parts[0] + '.' + parts[1];
  const a = Buffer.from(parts[2]);
  const b = Buffer.from(hmac(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  return Number(parts[1]) > Date.now();
}
function passwordOk(input) {
  const a = crypto.createHash('sha256').update(String(input || '')).digest();
  const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

// ---------- Rate limit sederhana (di memori) ----------
function limiter(max, windowMs, message) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const e = hits.get(key);
    if (!e || e.reset < now) hits.set(key, { n: 1, reset: now + windowMs });
    else if (++e.n > max) return res.status(429).json({ error: message });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    next();
  };
}
// Pembatas login: hanya sandi SALAH yang dihitung (10x per 10 menit). Login berhasil tidak dihitung.
const loginFails = new Map();
function loginGuard(req, res, next) {
  const e = loginFails.get(req.ip);
  if (e && e.reset > Date.now() && e.n >= 10) {
    return res.status(429).json({ error: 'Terlalu banyak sandi salah. Tunggu beberapa menit atau restart server (npm start).' });
  }
  next();
}
function noteFail(ip) {
  const now = Date.now();
  const e = loginFails.get(ip);
  if (!e || e.reset < now) loginFails.set(ip, { n: 1, reset: now + 10 * 60 * 1000 });
  else e.n++;
}
const writeLimiter = limiter(20, 60 * 1000, 'Pelan-pelan ya, coba lagi sebentar lagi.');

// ---------- Middleware ----------
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '30kb' }));
// CORS untuk /api (supaya tetap jalan kalau halaman dibuka dari port lain, mis. Live Server)
app.use('/api', (req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-History-Token');
  res.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store');
  next();
});

function requireAdmin(req, res, next) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ') || !verifyToken(h.slice(7), 'admin')) {
    return res.status(401).json({ error: 'Perlu login admin.' });
  }
  next();
}
function historyUnlocked(req) {
  return !db.settings.historyLock || verifyToken(req.headers['x-history-token'], 'history');
}
function requireHistory(req, res, next) {
  if (!historyUnlocked(req)) return res.status(403).json({ error: 'Riwayat terkunci.', locked: true });
  next();
}

// ---------- API publik (pengunjung) ----------
app.get('/api/quiz', (req, res) => res.json({ questions: buildQuizSet() }));

app.post('/api/quiz/submit', writeLimiter, (req, res) => {
  const name = String((req.body && req.body.name) || '').trim().slice(0, 32);
  const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids : [];
  const given = (req.body && req.body.answers) || {};
  if (!name) return res.status(400).json({ error: 'Nama wajib diisi.' });

  // Pilihan ganda: selalu dinilai penuh (10 soal), dihitung di server.
  const rows = [];
  let score = 0;
  MC_QUESTIONS.forEach((q) => {
    const ans = typeof given[q.id] === 'string' ? given[q.id] : '';
    const ok = ans !== '' && ans === q.options[q.correct];
    if (ok) score++;
    rows.push({ id: q.id, section: q.section, q: q.text, a: ans, correct: ok, right: q.options[q.correct] });
  });
  // Esai: hanya disimpan, tidak dinilai.
  ids.forEach((id) => {
    const q = BY_ID.get(id);
    if (!q || q.section === 'A') return;
    const a = typeof given[id] === 'string' ? given[id].trim().slice(0, 500) : '';
    if (a) rows.push({ id: q.id, section: q.section, q: q.text, a, correct: null });
  });

  const total = MC_QUESTIONS.length;
  const pct = Math.round((score / total) * 100);
  db.quizzes.unshift({ id: newId('qz'), name, score, total, pct, answers: rows, favorite: false, createdAt: new Date().toISOString() });
  saveDb();
  console.log(`[kuis baru] ${name} — skor ${pct}% (${score}/${total}) — total ${db.quizzes.length}`);
  res.json({ score, total, pct });
});

app.post('/api/messages', writeLimiter, (req, res) => {
  const text = String((req.body && req.body.text) || '').trim().slice(0, 350);
  if (!text) return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
  // Anonim: tidak menyimpan nama, IP, maupun data pengirim.
  db.messages.unshift({ id: newId('msg'), text, favorite: false, createdAt: new Date().toISOString() });
  saveDb();
  console.log(`[pesan baru] ${text.length} karakter — total ${db.messages.length}`);
  res.json({ ok: true });
});

app.get('/api/health', (req, res) => res.json({ ok: true, messages: db.messages.length, quizzes: db.quizzes.length }));

// ---------- API admin ----------
app.post('/api/admin/login', loginGuard, (req, res) => {
  if (!passwordOk(req.body && req.body.password)) {
    noteFail(req.ip);
    return res.status(401).json({ error: 'Sandi salah. Coba lagi.' });
  }
  loginFails.delete(req.ip);
  res.json({ token: signToken('admin', 12) });
});

app.post('/api/admin/unlock', requireAdmin, loginGuard, (req, res) => {
  if (!passwordOk(req.body && req.body.password)) {
    noteFail(req.ip);
    return res.status(401).json({ error: 'Sandi salah. Coba lagi.' });
  }
  loginFails.delete(req.ip);
  res.json({ historyToken: signToken('history', 12) });
});

app.get('/api/admin/settings', requireAdmin, (req, res) => {
  res.json({ historyLock: !!db.settings.historyLock, unlocked: historyUnlocked(req) });
});
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  if (req.body && typeof req.body.historyLock === 'boolean') db.settings.historyLock = req.body.historyLock;
  saveDb();
  res.json({ historyLock: !!db.settings.historyLock });
});

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const today = new Date().toDateString();
  const unlocked = historyUnlocked(req);
  const latest = db.messages[0];
  res.json({
    messages: db.messages.length,
    messagesToday: db.messages.filter((m) => new Date(m.createdAt).toDateString() === today).length,
    answers: db.quizzes.length,
    questionsPerSession: buildQuizSet().length,
    visitors: new Set(db.quizzes.map((q) => q.name.toLowerCase())).size,
    historyLock: !!db.settings.historyLock,
    locked: !unlocked,
    latest: unlocked && latest ? { text: latest.text, createdAt: latest.createdAt, badge: 'Anonim' } : null,
  });
});

const msgView = (m) => ({ id: m.id, badge: 'Anonim', text: m.text, detail: m.text, createdAt: m.createdAt, favorite: !!m.favorite });
function quizView(z) {
  const lines = z.answers.map((r, i) => {
    const mark = r.correct === true ? ' ✓' : r.correct === false ? ' ✗' : '';
    const ans = r.a || '(tidak dijawab)';
    const key = r.correct === false ? ' (benar: ' + r.right + ')' : '';
    return `${i + 1}. ${r.q}\n→ ${ans}${mark}${key}`;
  });
  return {
    id: z.id,
    badge: `${z.name} · Skor ${z.pct}%`,
    text: z.answers.filter((r) => r.a).map((r) => r.a).join(' • ') || '(tidak ada jawaban)',
    detail: `Skor pilihan ganda: ${z.pct}% (${z.score}/${z.total})\n\n` + lines.join('\n\n'),
    createdAt: z.createdAt,
    favorite: !!z.favorite,
  };
}

app.get('/api/admin/messages', requireAdmin, requireHistory, (req, res) => res.json({ items: db.messages.map(msgView) }));
app.get('/api/admin/quizzes', requireAdmin, requireHistory, (req, res) => res.json({ items: db.quizzes.map(quizView) }));

function collection(kind) {
  return kind === 'messages' ? db.messages : kind === 'quizzes' ? db.quizzes : null;
}
app.patch('/api/admin/:kind/:id/favorite', requireAdmin, requireHistory, (req, res) => {
  const list = collection(req.params.kind);
  const item = list && list.find((x) => x.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Tidak ditemukan.' });
  item.favorite = !!(req.body && req.body.favorite);
  saveDb();
  res.json({ ok: true });
});
app.delete('/api/admin/:kind/:id', requireAdmin, requireHistory, (req, res) => {
  const list = collection(req.params.kind);
  if (!list) return res.status(404).json({ error: 'Tidak ditemukan.' });
  const i = list.findIndex((x) => x.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Tidak ditemukan.' });
  list.splice(i, 1);
  saveDb();
  res.json({ ok: true });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));

// ---------- Frontend (desain asli) ----------
app.get('/', (req, res) => res.redirect('/splash/Splash.html'));
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log('\n  ✨ Tentang Lian/Lily berjalan di  http://localhost:' + PORT);
  console.log('  Data tersimpan di: ' + DB_FILE + ' (' + db.messages.length + ' pesan, ' + db.quizzes.length + ' kuis)');
  console.log('  Sandi admin: ' + (process.env.ADMIN_PASSWORD ? '(dari ADMIN_PASSWORD)' : ADMIN_PASSWORD) + '\n');
});