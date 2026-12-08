// Base de mots de L'Imposteur : chargement, sélection, validation de la « dernière chance », statistiques.
// Les associations sont dans mots-imposteur.txt (une ligne par association). L'admin peut en désactiver ou
// en corriger sans toucher au fichier : ses corrections sont gardées dans admin-data.json (clé « imp »).
const fs = require('fs');
const path = require('path');
const store = require('./store');

const CATS = [];           // [{ id, label }]
const ALL = [];            // associations de base
const DIFF = { 1: 'facile', 2: 'normal', 3: 'difficile' };
const DIFF_N = { facile: 1, normal: 2, difficile: 3 };

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, ' ').trim();
const slug = s => norm(s).replace(/ /g, '-');
const word = raw => { const [w, ...alts] = raw.split('=').map(x => x.trim()).filter(Boolean); return { w, alts }; };

(function load() {
  const txt = fs.readFileSync(path.join(__dirname, 'mots-imposteur.txt'), 'utf8');
  let cat = null;
  txt.split('\n').forEach((l, i) => {
    l = l.trim();
    if (!l || l.startsWith('#')) return;
    if (l.startsWith('@')) { const [id, label] = l.slice(1).split('|').map(s => s.trim()); cat = { id, label }; CATS.push(cat); return; }
    const f = l.split('|');
    if (f.length < 7 || !cat) { console.warn('[imposteur] ligne ignorée', i + 1); return; }
    const a = word(f[0]), b = word(f[1]);
    ALL.push({ id: cat.id + ':' + slug(a.w) + '~' + slug(b.w), cat: cat.id, a, b, sub: f[2], d: +f[3] || 2, prox: +f[4] || 0, common: f[5].split(';').map(s => s.trim()).filter(Boolean), diff: f[6] });
  });
})();

/* ---------- données admin (corrections, désactivations, retours, statistiques) ---------- */
function D() {
  const d = store.get();
  if (!d.imp || typeof d.imp !== 'object') d.imp = {};
  const m = d.imp;
  m.over = m.over || {}; m.stats = m.stats || {}; m.tot = m.tot || { games: 0, impWins: 0, caught: 0, lc: 0, lcWin: 0 };
  return m;
}
const pairOf = p => { const o = D().over[p.id]; return o ? { ...p, a: o.a ? word(o.a) : p.a, b: o.b ? word(o.b) : p.b, d: o.d || p.d, off: !!o.off, edited: true } : p; };
const active = () => ALL.map(pairOf).filter(p => !p.off);

/* ---------- sélection ---------- */
// cats : liste d'identifiants (vide = toutes) ; rand : une catégorie tirée au hasard parmi celles-ci ; diff : 1..3
function pick(room, { cats = [], rand = false, diff = 2 }) {
  const ids = (cats && cats.length ? cats : CATS.map(c => c.id)).filter(id => CATS.some(c => c.id === id));
  let pool = active().filter(p => ids.includes(p.cat));
  if (rand) {
    const avail = ids.filter(id => pool.some(p => p.cat === id));
    const c = avail[Math.floor(Math.random() * avail.length)];
    pool = pool.filter(p => p.cat === c);
  }
  room.usedPairs = room.usedPairs || new Set();
  const fresh = l => l.filter(p => !room.usedPairs.has(p.id));
  // difficulté demandée d'abord ; si la sélection est trop petite, on élargit d'un cran (jamais vers des mots éloignés)
  let cand = fresh(pool.filter(p => p.d === diff));
  if (cand.length < 2) cand = cand.concat(fresh(pool.filter(p => Math.abs(p.d - diff) === 1)));
  if (!cand.length) { pool.forEach(p => room.usedPairs.delete(p.id)); cand = pool.filter(p => p.d === diff); if (!cand.length) cand = pool; }
  if (!cand.length) return null;
  const p = cand[Math.floor(Math.random() * cand.length)];
  room.usedPairs.add(p.id);
  // sens aléatoire : chaque association est jouable dans les deux sens
  const flip = Math.random() < 0.5;
  const civ = flip ? p.b : p.a, imp = flip ? p.a : p.b;
  return { id: p.id, cat: p.cat, catLabel: (CATS.find(c => c.id === p.cat) || {}).label, d: p.d, civ, imp };
}

/* ---------- validation de la dernière chance ---------- */
const ARTICLES = /^(le|la|les|l|un|une|des|du|de la|de l|d)\s+/;
const sing = s => s.split(' ').map(t => t.length > 3 ? t.replace(/(s|x)$/, '') : t).join(' ');
const canon = s => sing(norm(s).replace(ARTICLES, '')).replace(/ /g, '');
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  const v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = v[0]; v[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = v[j]; v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
  }
  return v[b.length];
}
// Accepte : casse, accents, espaces, ponctuation, articles, pluriel, petite faute de frappe, variantes autorisées.
// Refuse : un autre mot de la même catégorie, et en particulier le mot de l'imposteur lui-même.
function check(guess, target, other) {
  const g = canon(guess); if (!g) return false;
  const forms = [target.w, ...(target.alts || [])].map(canon);
  if (forms.includes(g)) return true;
  const own = [other.w, ...(other.alts || [])].map(canon);
  if (own.includes(g)) return false;
  return forms.some(f => {
    const tol = f.length >= 9 ? 2 : f.length >= 5 ? 1 : 0;
    const d = lev(g, f);
    return tol && d <= tol && own.every(o => lev(g, o) > d);
  });
}
const contains = (text, w) => { const t = ' ' + norm(text) + ' '; return [w.w, ...(w.alts || [])].some(x => { const n = norm(x); return n.length > 2 && (t.includes(' ' + n + ' ') || t.replace(/ /g, '').includes(n.replace(/ /g, '')) && n.length > 5); }); };

/* ---------- statistiques ---------- */
function record(pairId, o) {
  const m = D(), t = m.tot;
  t.games++; if (o.impWin) t.impWins++; if (o.caught) t.caught++; if (o.lc) { t.lc++; if (o.lcWin) t.lcWin++; }
  // répartition des victoires par rôle et statistiques Mr. White
  t.wins = t.wins || { inn: 0, imp: 0, mw: 0 }; if (o.winner && o.winner in t.wins) t.wins[o.winner]++;
  if (o.mw) { t.mwGames = (t.mwGames || 0) + 1; t.mwPlayers = (t.mwPlayers || 0) + o.mw.n; if (o.winner === 'mw') t.mwWins = (t.mwWins || 0) + 1;
    t.mwLc = (t.mwLc || 0) + o.mw.lc; t.mwLcWin = (t.mwLcWin || 0) + o.mw.lcWin; }
  if (pairId) {
    const s = m.stats[pairId] = m.stats[pairId] || { loin: 0, ok: 0, proche: 0, games: 0, impWins: 0, lc: 0, lcWin: 0 };
    s.games++; if (o.impWin) s.impWins++; if (o.lc) { s.lc++; if (o.lcWin) s.lcWin++; }
  }
  store.save();
}
function rate(pairId, v) {
  if (!['loin', 'ok', 'proche'].includes(v) || !pairId) return;
  const m = D(); const s = m.stats[pairId] = m.stats[pairId] || { loin: 0, ok: 0, proche: 0, games: 0, impWins: 0, lc: 0, lcWin: 0 };
  s[v]++; store.save();
}
function admin() {
  const m = D(), byCat = {}, byDiff = {};
  const list = ALL.map(pairOf).map(p => {
    const s = m.stats[p.id] || {};
    const votes = (s.loin || 0) + (s.ok || 0) + (s.proche || 0);
    const row = { id: p.id, cat: p.cat, a: [p.a.w, ...p.a.alts].join('='), b: [p.b.w, ...p.b.alts].join('='), sub: p.sub, d: p.d, prox: p.prox, common: p.common, diff: p.diff, off: !!p.off, edited: !!p.edited,
      loin: s.loin || 0, ok: s.ok || 0, proche: s.proche || 0, votes, games: s.games || 0, impWins: s.impWins || 0, lc: s.lc || 0, lcWin: s.lcWin || 0,
      score: votes ? Math.round(100 * (s.ok || 0) / votes) : null };
    for (const [k, map] of [[p.cat, byCat], [DIFF[p.d], byDiff]]) {
      const a = map[k] = map[k] || { pairs: 0, games: 0, impWins: 0, lc: 0, lcWin: 0, loin: 0, ok: 0, proche: 0 };
      a.pairs++; ['games', 'impWins', 'lc', 'lcWin', 'loin', 'ok', 'proche'].forEach(x => a[x] += row[x]);
    }
    return row;
  });
  return { cats: CATS, tot: m.tot, byCat, byDiff, list };
}
function edit(id, o) {
  if (!ALL.some(p => p.id === id)) throw new Error('Association introuvable.');
  const m = D(), cur = m.over[id] || {};
  if ('off' in o) cur.off = !!o.off;
  if (o.a != null) { const v = String(o.a).trim().slice(0, 60); if (v) cur.a = v; else delete cur.a; }
  if (o.b != null) { const v = String(o.b).trim().slice(0, 60); if (v) cur.b = v; else delete cur.b; }
  if (o.d != null) { const d = +o.d; if ([1, 2, 3].includes(d)) cur.d = d; }
  if (o.reset) { delete m.over[id]; store.save(); return; }
  m.over[id] = cur; store.save();
}

module.exports = { CATS, ALL, DIFF, DIFF_N, pick, check, contains, record, rate, admin, edit, norm, count: () => active().length,
  countBy: () => { const a = active(), o = {}; CATS.forEach(c => { o[c.id] = [1, 2, 3].map(d => a.filter(p => p.cat === c.id && p.d === d).length); }); return o; } };
