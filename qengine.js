// Moteur de questions commun (Question pour une Croquette, Jeopardy, Croqueta Studio)
// Une question : { id, theme, diff (1 facile, 2 moyen, 3 difficile), q, a, alt: [...], clues?: [4 indices] }
const { shuffle, norm, matches } = require('./util');

const THEMES = [
  ['cg', 'Culture générale'], ['hist', 'Histoire'], ['geo', 'Géographie'], ['sci', 'Sciences'],
  ['foot', 'Football'], ['sport', 'Sport'], ['cine', 'Cinéma et séries'], ['disney', 'Disney'],
  ['marvel', 'Marvel'], ['musique', 'Musique'], ['rapfr', 'Rap français'], ['jv', 'Jeux vidéo'],
  ['gastro', 'Gastronomie'], ['y90', 'Années 1990'], ['y2000', 'Années 2000'], ['y2010', 'Années 2010'],
  ['france', 'France'], ['actu', 'Actualités 2020-2025'], ['marques', 'Entreprises et marques'], ['eco', 'Économie et finance'],
  ['insolite', 'Insolite'], ['famille', 'Spécial famille'], ['soiree', 'Soirée entre amis'], ['cgdur', 'Culture G difficile']
];
const THEME_NAME = Object.fromEntries(THEMES);
const THEME_ID = Object.fromEntries(THEMES.map(([k, v]) => [v, k]));

// ---- chargement de la banque (fichiers qb*.js) ----
const BANK = [], CLUES = [];
const files = ['./qb1', './qb2', './qb3', './qb4', './qb5', './qb6', './qbf'];
for (const f of files) {
  let m; try { m = require(f); } catch (e) { continue; }
  (m.Q || []).forEach(r => {
    const [theme, diff, q, a, alt] = r;
    if (!THEME_NAME[theme] || !q || !a) return;
    BANK.push({ id: 'b' + BANK.length, theme, diff: Math.min(3, Math.max(1, diff | 0 || 2)), q, a, alt: alt ? String(alt).split('|').map(s => s.trim()).filter(Boolean) : [] });
  });
  (m.F || []).forEach(r => {
    const [theme, a, alt, ...clues] = r;
    if (!THEME_NAME[theme] || !a || clues.length < 4) return;
    CLUES.push({ id: 'f' + CLUES.length, theme, a, alt: alt ? String(alt).split('|').map(s => s.trim()).filter(Boolean) : [], clues: clues.slice(0, 4) });
  });
}

function stats() {
  const by = {};
  THEMES.forEach(([k]) => { by[k] = { q: 0, d: [0, 0, 0], f: 0 }; });
  BANK.forEach(x => { by[x.theme].q++; by[x.theme].d[x.diff - 1]++; });
  CLUES.forEach(x => { by[x.theme].f++; });
  return { questions: BANK.length, clues: CLUES.length, themes: THEMES.map(([k, n]) => ({ id: k, name: n, ...by[k] })) };
}

// ---- tirage ----
// themes : liste d'identifiants (vide = tous) ; level : 1, 2, 3 ou 'mix' ; used : Set d'identifiants déjà posés
function pickQ({ themes, level = 'mix', used, diff, pool } = {}) {
  let src = pool || BANK;
  if (themes && themes.length) src = src.filter(x => themes.includes(x.theme));
  const want = diff || (level === 'mix' ? null : +level);
  let c = src.filter(x => !(used && used.has(x.id)) && (!want || x.diff === want));
  if (!c.length) c = src.filter(x => !(used && used.has(x.id)));
  if (!c.length) c = src;
  if (!c.length) return null;
  const q = c[Math.floor(Math.random() * c.length)];
  if (used) used.add(q.id);
  return q;
}
function pickClue({ themes, used, pool } = {}) {
  let src = pool || CLUES;
  if (themes && themes.length) { const t = src.filter(x => themes.includes(x.theme)); if (t.length >= 3) src = t; }
  let c = src.filter(x => !(used && used.has(x.id)));
  if (!c.length) c = src;
  if (!c.length) return null;
  const q = c[Math.floor(Math.random() * c.length)];
  if (used) used.add(q.id);
  return q;
}

// ---- validation des réponses ----
// 'ok' : accepté · 'close' : proche, à valider à la main · 'no' : refusé
function check(guess, q) {
  const answers = [q.a, ...(q.alt || [])];
  if (matches(guess, answers.join('|'))) return 'ok';
  const g = norm(guess); if (!g || g.length < 2) return 'no';
  for (const alt of answers) {
    const a = norm(alt); if (!a) continue;
    // un mot entier de la réponse (ex. le nom de famille seul)
    if (g.length >= 4 && (' ' + a + ' ').includes(' ' + g + ' ')) return 'close';
    if (a.length >= 5 && lev(g, a) <= (a.length >= 12 ? 5 : a.length >= 7 ? 3 : 2)) return 'close';
  }
  return 'no';
}
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

// ---- plateau de Jeopardy construit depuis la banque ----
// themes : 3 à 6 thèmes ; valeurs 100 à 500 rangées par difficulté
function jeopardyFromBank(themes, values = [100, 200, 300, 400, 500]) {
  const used = new Set();
  const plan = values.map((v, i) => i < 2 ? 1 : i < 3 ? 2 : 3);
  const cats = [], grid = [];
  for (const t of themes) {
    const col = plan.map(d => pickQ({ themes: [t], diff: d, used }));
    if (col.some(x => !x)) continue;
    cats.push(THEME_NAME[t]);
    grid.push(col.map((x, i) => ({ value: values[i], q: x.q, a: [x.a, ...x.alt].join('|'), ans: x.a })));
  }
  return { cats, values, grid };
}

module.exports = { THEMES, THEME_NAME, THEME_ID, BANK, CLUES, stats, pickQ, pickClue, check, jeopardyFromBank };
