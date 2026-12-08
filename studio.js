// Croqueta Studio : créations personnalisées (Question pour une Croquette et Jeopardy)
// Stockage : en mémoire, et dans le dépôt GitHub (dossier studio-data/) en fichiers CHIFFRÉS (AES-256-GCM),
// car le dépôt est public : une création privée ne doit jamais y être lisible.
// Clé de chiffrement : variable Render STUDIO_SECRET (recommandé), sinon ADMIN_PASSWORD, sinon GITHUB_TOKEN.
const crypto = require('crypto');
const { clean } = require('./util');
const REPO = process.env.GITHUB_REPO || 'benjaminzaoui5-design/croqueta-imposteur';
const TOKEN = process.env.GITHUB_TOKEN || '';
const SECRET = process.env.STUDIO_SECRET || process.env.ADMIN_PASSWORD || process.env.GITHUB_TOKEN || 'croqueta-local';
const KEY = crypto.createHash('sha256').update('croqueta-studio|' + SECRET).digest();
const DIR = 'studio-data';
const LIM = { nine: 600, suite: 400, face: 200, cats: 12, items: 12, total: 1200 };
const ARTS = ['qpuc', 'jeopardy', 'quiz', 'blindtest', 'imposteur', 'langue', 'foodle', 'rapdle', 'studio'];
const COLORS = ['#f2c14e', '#4c8dff', '#ff5a6e', '#2fbf71', '#b07cff', '#ff9f43', '#2ec4d6', '#e8e8e8'];

const CREA = new Map();        // id -> création
let FAVS = {};                 // propriétaire -> [ids]
let status = TOKEN ? 'chargement…' : 'non configuré';
const shas = {};

const hash = t => crypto.createHash('sha256').update('owner|' + String(t || '')).digest('hex').slice(0, 20);
const newId = () => 'c' + crypto.randomBytes(6).toString('base64url').replace(/[-_]/g, 'x').slice(0, 7);
const qid = () => crypto.randomBytes(4).toString('hex');

// ---------- chiffrement ----------
function seal(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const enc = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64');
}
function open(b64) {
  const buf = Buffer.from(b64, 'base64'), iv = buf.subarray(0, 12), tag = buf.subarray(12, 28), d = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
  d.setAuthTag(tag);
  return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString('utf8'));
}

// ---------- GitHub ----------
const gh = (path, opt = {}) => fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, { ...opt, headers: { Authorization: 'Bearer ' + TOKEN, 'User-Agent': 'croqueta-studio', Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } });
async function readFile(path) {
  const r = await gh(path); if (r.status === 404) return null;
  const j = await r.json(); if (!j.content) throw new Error(j.message || 'lecture impossible');
  shas[path] = j.sha; return Buffer.from(j.content, 'base64').toString('utf8');
}
async function writeFile(path, text, message) {
  const body = { message, content: Buffer.from(text).toString('base64') }; if (shas[path]) body.sha = shas[path];
  let r = await gh(path, { method: 'PUT', body: JSON.stringify(body) }), j = await r.json();
  if ((r.status === 409 || r.status === 422) && !j.content) { await readFile(path).catch(() => {}); body.sha = shas[path]; r = await gh(path, { method: 'PUT', body: JSON.stringify(body) }); j = await r.json(); }
  if (!j.content) throw new Error(j.message || 'écriture impossible'); shas[path] = j.content.sha;
}
async function delFile(path) {
  if (!shas[path]) await readFile(path).catch(() => {});
  if (!shas[path]) return;
  await gh(path, { method: 'DELETE', body: JSON.stringify({ message: 'Studio : suppression', sha: shas[path] }) });
  delete shas[path];
}
const queue = new Map(); let chain = Promise.resolve();
function persist(id) {
  if (!TOKEN) return;
  clearTimeout(queue.get(id));
  queue.set(id, setTimeout(() => {
    queue.delete(id);
    chain = chain.then(async () => {
      try {
        if (id === '_index') await writeFile(`${DIR}/_index.enc`, seal({ ids: [...CREA.keys()], favs: FAVS }), 'Studio : index');
        else if (CREA.has(id)) await writeFile(`${DIR}/${id}.enc`, seal(CREA.get(id)), 'Studio : création ' + id);
        else await delFile(`${DIR}/${id}.enc`);
        status = 'ok';
      } catch (e) { status = 'Erreur de sauvegarde GitHub : ' + e.message; console.error('[studio]', e.message); }
    });
  }, id === '_index' ? 6000 : 3500));
}
async function load() {
  if (!TOKEN) return;
  try {
    const idx = await readFile(`${DIR}/_index.enc`);
    if (!idx) { status = 'ok'; return; }
    const { ids, favs } = open(idx.trim());
    FAVS = favs || {};
    for (const id of ids || []) {
      try { const t = await readFile(`${DIR}/${id}.enc`); if (t) CREA.set(id, open(t.trim())); } catch (e) { console.error('[studio] lecture ' + id, e.message); }
    }
    status = 'ok';
  } catch (e) { status = 'Erreur de lecture : ' + e.message; console.error('[studio]', e.message); }
}

// ---------- nettoyage d'une création reçue ----------
const s = (v, n) => clean(v, n);
const alt = v => (Array.isArray(v) ? v : String(v || '').split('|')).map(x => s(x, 80)).filter(Boolean).slice(0, 10);
const media = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]{4,500}$/.test(u) ? u : '';
function tidy(c, prev) {
  c = c && typeof c === 'object' ? c : {};
  const game = c.game === 'jeopardy' ? 'jeopardy' : 'qpuc';
  const t = {
    game, title: s(c.title, 80) || 'Partie sans titre', desc: s(c.desc, 400),
    art: ARTS.includes(c.art) ? c.art : game, color: COLORS.includes(c.color) ? c.color : COLORS[0],
    visibility: ['private', 'unlisted', 'public'].includes(c.visibility) ? c.visibility : 'private',
    source: ['manual', 'import', 'ai', 'duplicate', 'template'].includes(c.source) ? c.source : (prev && prev.source) || 'manual',
    lang: s(c.lang, 20) || 'fr'
  };
  const n = x => { const v = Math.round(+x); return Number.isFinite(v) ? v : 0; };
  if (game === 'qpuc') {
    t.nine = (Array.isArray(c.nine) ? c.nine : []).slice(0, LIM.nine).map(q => { const d = [1, 2, 3].includes(n(q.diff)) ? n(q.diff) : 2; return { id: s(q.id, 12) || qid(), cat: s(q.cat, 50), q: s(q.q, 500), a: s(q.a, 150), alt: alt(q.alt), diff: d, pts: [1, 2, 3].includes(n(q.pts)) ? n(q.pts) : d, src: s(q.src, 80) }; });
    t.suite = (Array.isArray(c.suite) ? c.suite : []).slice(0, LIM.suite).map((q, i) => ({ id: s(q.id, 12) || qid(), cat: s(q.cat, 50) || 'Divers', q: s(q.q, 500), a: s(q.a, 150), alt: alt(q.alt), order: n(q.order) || i + 1, src: s(q.src, 80) }));
    t.face = (Array.isArray(c.face) ? c.face : []).slice(0, LIM.face).map(q => ({ id: s(q.id, 12) || qid(), cat: s(q.cat, 50), a: s(q.a, 150), alt: alt(q.alt), clues: [0, 1, 2, 3].map(i => s((q.clues || [])[i], 300)), src: s(q.src, 80) }));
  } else {
    t.cats = (Array.isArray(c.cats) ? c.cats : []).slice(0, LIM.cats).map(cat => ({ id: s(cat.id, 12) || qid(), name: s(cat.name, 50) || 'Catégorie', items: (Array.isArray(cat.items) ? cat.items : []).slice(0, LIM.items).map(it => ({ id: s(it.id, 12) || qid(), value: Math.max(0, Math.min(100000, n(it.value))), q: s(it.q, 600), a: s(it.a, 200), alt: alt(it.alt), hint: s(it.hint, 200), media: media(it.media), src: s(it.src, 80) })) }));
    const j = c.jset || {};
    t.jset = {
      values: (Array.isArray(j.values) ? j.values : [100, 200, 300, 400, 500]).map(n).filter(v => v > 0 && v <= 100000).slice(0, LIM.items),
      dd: [0, 1, 2, 3].includes(n(j.dd)) ? n(j.dd) : 1, time: [0, 15, 30, 45, 60].includes(n(j.time)) ? n(j.time) : 0,
      final: j.final && (j.final.q || j.final.a) ? { cat: s(j.final.cat, 50), q: s(j.final.q, 600), a: s(j.final.a, 200), alt: alt(j.final.alt) } : null,
      bonus: n(j.bonus) > 0 ? Math.min(5000, n(j.bonus)) : 0
    };
    if (!t.jset.values.length) t.jset.values = [100, 200, 300, 400, 500];
  }
  return t;
}
const count = c => c.game === 'qpuc' ? c.nine.length + c.suite.length + c.face.length : c.cats.reduce((a, x) => a + x.items.length, 0);
function problems(c) {
  // questions incomplètes (sans réponse, sans énoncé, indices manquants)
  if (c.game === 'qpuc') return c.nine.filter(q => !q.q || !q.a).length + c.suite.filter(q => !q.q || !q.a).length + c.face.filter(q => !q.a || q.clues.some(x => !x)).length;
  return c.cats.reduce((a, x) => a + x.items.filter(it => !it.q || !it.a).length, 0);
}
function summary(c, me) {
  const r = c.rating || { sum: 0, n: 0 };
  return {
    id: c.id, game: c.game, title: c.title, desc: c.desc, art: c.art, color: c.color, visibility: c.visibility, source: c.source,
    count: count(c), problems: problems(c), updated: c.updated, created: c.created, plays: c.plays || 0, author: c.authorName || '',
    rating: r.n ? Math.round(10 * r.sum / r.n) / 10 : null, votes: r.n, mine: !!me && c.owner === me,
    fav: !!me && (FAVS[me] || []).includes(c.id), myVote: me && r.by ? r.by[me] || 0 : 0, hidden: !!c.hidden,
    parts: c.game === 'qpuc' ? { nine: c.nine.length, suite: c.suite.length, face: c.face.length } : { cats: c.cats.length }
  };
}

// ---------- API ----------
function canRead(c, me) { return c && (c.owner === me || (c.visibility !== 'private' && !c.hidden)); }
const api = {
  status: () => ({ persist: TOKEN ? status : 'non configuré', count: CREA.size }),
  mine(token) { const me = hash(token); return [...CREA.values()].filter(c => c.owner === me || (FAVS[me] || []).includes(c.id) && canRead(c, me)).map(c => summary(c, me)).sort((a, b) => b.updated - a.updated); },
  library({ q = '', game = '', sort = 'rating' }, token) {
    const me = hash(token), Q = String(q).toLowerCase().slice(0, 60);
    let l = [...CREA.values()].filter(c => c.visibility === 'public' && !c.hidden && count(c) > 0 && (!game || c.game === game) && (!Q || (c.title + ' ' + c.desc + ' ' + (c.authorName || '')).toLowerCase().includes(Q)));
    l = l.map(c => summary(c, me));
    l.sort(sort === 'recent' ? (a, b) => b.updated - a.updated : sort === 'plays' ? (a, b) => b.plays - a.plays : (a, b) => ((b.rating || 0) * Math.min(1, b.votes / 3)) - ((a.rating || 0) * Math.min(1, a.votes / 3)) || b.plays - a.plays);
    return l.slice(0, 120);
  },
  get(id, token) {
    const me = hash(token), c = CREA.get(id);
    if (!canRead(c, me)) return null;
    const { owner, rating, reports, ...rest } = c;
    return { ...rest, mine: owner === me, summary: summary(c, me) };
  },
  save(token, body, name) {
    if (!token || String(token).length < 8) throw new Error('Identifiant manquant.');
    const me = hash(token), id = s(body && body.id, 12);
    const prev = id && CREA.get(id);
    if (prev && prev.owner !== me) throw new Error("Cette création ne t'appartient pas : duplique-la pour la modifier.");
    const t = tidy(body, prev);
    if (count(t) > LIM.total) throw new Error('Trop de questions (1 200 au maximum).');
    const now = Date.now();
    const c = { ...(prev || { id: newId(), owner: me, created: now, plays: 0, rating: { sum: 0, n: 0, by: {} }, reports: [] }), ...t, updated: now, authorName: s(name, 16) || (prev && prev.authorName) || '' };
    if (!prev) { while (CREA.has(c.id)) c.id = newId(); }
    CREA.set(c.id, c); persist(c.id); if (!prev) persist('_index');
    return summary(c, me);
  },
  // copie locale renvoyée par l'appareil du créateur (si le serveur l'a perdue au redémarrage)
  sync(token, items, name) {
    const me = hash(token), out = [];
    (Array.isArray(items) ? items : []).slice(0, 60).forEach(x => {
      if (!x || !x.id || CREA.has(x.id)) return;
      if (x.owner && x.owner !== me) return;
      const t = tidy(x), now = Date.now();
      if (!count(t) && !t.title) return;
      const c = { id: s(x.id, 12), owner: me, created: +x.created || now, plays: +x.plays || 0, rating: { sum: 0, n: 0, by: {} }, reports: [], ...t, updated: +x.updated || now, authorName: s(name, 16) };
      CREA.set(c.id, c); persist(c.id); out.push(c.id);
    });
    if (out.length) persist('_index');
    return out;
  },
  del(token, id) {
    const me = hash(token), c = CREA.get(id);
    if (!c || c.owner !== me) throw new Error('Suppression impossible.');
    CREA.delete(id); persist(id); persist('_index'); return true;
  },
  dup(token, id, name) {
    const me = hash(token), c = CREA.get(id);
    if (!canRead(c, me)) throw new Error('Création introuvable.');
    const { owner, rating, reports, plays, id: _i, created, updated, hidden, ...rest } = c;
    return api.save(token, { ...rest, title: (c.title + ' (copie)').slice(0, 80), visibility: 'private', source: 'duplicate' }, name);
  },
  rate(token, id, stars) {
    const me = hash(token), c = CREA.get(id), v = Math.round(+stars);
    if (!c || c.visibility === 'private' || c.owner === me || !(v >= 1 && v <= 5)) throw new Error('Vote impossible.');
    const r = c.rating = c.rating || { sum: 0, n: 0, by: {} }; r.by = r.by || {};
    if (r.by[me]) { r.sum -= r.by[me]; r.n--; }
    r.by[me] = v; r.sum += v; r.n++; persist(id);
    return summary(c, me);
  },
  report(token, id, reason) {
    const me = hash(token), c = CREA.get(id);
    if (!c || c.visibility === 'private') throw new Error('Signalement impossible.');
    c.reports = (c.reports || []).filter(r => r.by !== me).concat({ by: me, reason: s(reason, 200) || 'Sans précision', at: Date.now() }).slice(-30);
    persist(id); return true;
  },
  fav(token, id, on) {
    const me = hash(token), c = CREA.get(id);
    if (!canRead(c, me)) throw new Error('Création introuvable.');
    const l = new Set(FAVS[me] || []); on ? l.add(id) : l.delete(id); FAVS[me] = [...l].slice(-200); persist('_index'); return true;
  },
  // ---- utilisé par les jeux ----
  played(id) { const c = CREA.get(id); if (c) { c.plays = (c.plays || 0) + 1; persist(id); } },
  usable(id, token, game) { const c = CREA.get(id); return !!c && c.game === game && canRead(c, hash(token)) && count(c) > 0; },
  listFor(token, game) { const me = hash(token); return [...CREA.values()].filter(c => c.game === game && count(c) > 0 && (c.owner === me || (FAVS[me] || []).includes(c.id) && canRead(c, me))).sort((a, b) => b.updated - a.updated).slice(0, 40).map(c => ({ id: c.id, title: c.title })); },
  title(id) { const c = CREA.get(id); return c ? c.title : ''; },
  qpucPack(id) {
    const c = CREA.get(id); if (!c || c.game !== 'qpuc') return null;
    return {
      title: c.title,
      nine: c.nine.filter(q => q.q && q.a).map(q => ({ id: 'n' + q.id, cat: q.cat, q: q.q, a: q.a, alt: q.alt, diff: q.diff, pts: q.pts })),
      suite: c.suite.filter(q => q.q && q.a).sort((a, b) => a.order - b.order).map(q => ({ id: 's' + q.id, cat: q.cat || 'Divers', q: q.q, a: q.a, alt: q.alt })),
      face: c.face.filter(q => q.a && q.clues.every(Boolean)).map(q => ({ id: 'f' + q.id, cat: q.cat, a: q.a, alt: q.alt, clues: q.clues }))
    };
  },
  jeopardyPack(id) {
    const c = CREA.get(id); if (!c || c.game !== 'jeopardy') return null;
    const cats = c.cats.filter(x => x.items.some(it => it.q && it.a));
    const rows = Math.max(...cats.map(x => x.items.length), 1);
    const values = Array.from({ length: rows }, (_, i) => c.jset.values[i] || (i + 1) * 100);
    return {
      name: c.title, values, jset: c.jset,
      cats: cats.map(x => ({ name: x.name, qs: values.map((v, i) => { const it = x.items[i]; return it && it.q ? { q: it.q, a: [it.a, ...it.alt].join(' · '), ans: it.a, alt: it.alt, hint: it.hint, qi: it.media && /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(it.media) ? [it.media] : [], ai: [], media: it.media, value: it.value || v } : null; }) }))
    };
  },
  // ---- admin ----
  adminList() { return [...CREA.values()].filter(c => c.visibility === 'public' || (c.reports || []).length).map(c => ({ ...summary(c, null), reports: c.reports || [] })).sort((a, b) => b.reports.length - a.reports.length || b.updated - a.updated); },
  adminHide(id, on) { const c = CREA.get(id); if (!c) throw new Error('Introuvable'); c.hidden = !!on; if (on === false) c.reports = []; persist(id); return true; }
};
module.exports = { ...api, load, hash };
