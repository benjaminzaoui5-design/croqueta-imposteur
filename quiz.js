// Jeu : Quiz rapidité (4 réponses, le plus rapide marque le plus)
const { QUIZ } = require('./quizq');
const { shuffle } = require('./util');
const store = require('./store');
const LEVELS = { 'Facile': [1], 'Moyen': [2], 'Difficile': [3], 'Mélange': [1, 2, 3] };
const BASE = { 1: 500, 2: 750, 3: 1000 };
const CATS = ['Tous les thèmes', ...[...new Set(QUIZ.map(q => q[6]))]];
const REVEAL_MS = 6000;

function next(room, ctx) {
  const g = room.g;
  clearTimeout(room.timer);
  g.index++;
  if (g.index >= g.list.length) { room.phase = 'result'; room.deadline = 0; ctx.broadcast(room); return; }
  const id = g.list[g.index], q = QUIZ[id];
  const choices = shuffle([q[1], q[2], q[3], q[4]]);
  g.cur = { id, q: q[0], choices, correct: choices.indexOf(q[1]), diff: q[5], cat: q[6] };
  g.answers = {}; g.gains = {};
  room.phase = 'question';
  g.startedAt = Date.now();
  room.deadline = Date.now() + room.settings.time * 1000;
  room.timer = setTimeout(() => reveal(room, ctx), room.settings.time * 1000 + 200);
  ctx.broadcast(room);
}

function reveal(room, ctx) {
  if (room.phase !== 'question') return;
  clearTimeout(room.timer);
  const g = room.g, c = g.cur;
  for (const [pid, a] of Object.entries(g.answers)) {
    if (a.i !== c.correct) continue;
    const p = room.players.find(x => x.id === pid); if (!p) continue;
    const pts = Math.round(BASE[c.diff] * (1 - 0.5 * Math.min(1, a.t / room.settings.time)));
    p.score += pts; g.gains[pid] = pts;
  }
  // séries de bonnes réponses et joueurs les plus rapides
  g.streak = g.streak || {};
  room.players.forEach(p => { g.streak[p.id] = g.gains[p.id] ? (g.streak[p.id] || 0) + 1 : 0; });
  g.fastest = Object.entries(g.answers).filter(([pid, a]) => a.i === c.correct).sort((x, y) => x[1].t - y[1].t).slice(0, 3).map(([pid, a]) => ({ id: pid, t: Math.round(a.t * 10) / 10 }));
  room.phase = 'reveal';
  room.deadline = Date.now() + REVEAL_MS;
  room.timer = setTimeout(() => next(room, ctx), REVEAL_MS);
  ctx.broadcast(room);
}

function allAnswered(room) {
  const on = room.players.filter(p => p.online);
  return on.length && on.every(p => room.g.answers[p.id]);
}

module.exports = {
  name: 'Quiz rapidité', min: 1,
  defaults: () => ({ level: 'Mélange', count: 10, time: 15, cat: 'Tous les thèmes' }),
  cats: CATS,
  settings(room, s) {
    const st = room.settings;
    if (LEVELS[s.level]) st.level = s.level;
    if ([5, 10, 15, 20, 30].includes(s.count)) st.count = s.count;
    if ([10, 15, 20, 30].includes(s.time)) st.time = s.time;
    if (CATS.includes(s.cat)) st.cat = s.cat;
  },
  start(room, ctx) {
    if (!room.players.some(p => p.online)) return 'Personne de connecté.';
    const st = room.settings, lv = LEVELS[st.level];
    const pool = QUIZ.map((q, id) => ({ q, id })).filter(o => lv.includes(o.q[5]) && (st.cat === 'Tous les thèmes' || o.q[6] === st.cat) && !store.disabled('quiz', 'q' + o.id)).map(o => o.id);
    if (!pool.length) return 'Aucune question pour ces réglages.';
    room.qUsed = room.qUsed || new Set();
    let fresh = pool.filter(id => !room.qUsed.has(id));
    if (fresh.length < Math.min(st.count, pool.length)) { pool.forEach(id => room.qUsed.delete(id)); fresh = pool; }
    const list = shuffle(fresh).slice(0, st.count);
    list.forEach(id => room.qUsed.add(id));
    room.players.forEach(p => { p.score = 0; });
    room.g = { list, index: -1, cur: null, answers: {}, gains: {}, streak: {}, fastest: [], token: Math.random() };
    next(room, ctx);
  },
  view(room, me) {
    const g = room.g; if (!g || !g.cur) return {};
    const show = room.phase === 'reveal' || room.phase === 'result';
    const counts = [0, 0, 0, 0]; Object.values(g.answers).forEach(a => counts[a.i]++);
    return {
      index: g.index, total: g.list.length,
      q: { text: g.cur.q, choices: g.cur.choices, diff: g.cur.diff, cat: g.cur.cat },
      correct: show ? g.cur.correct : null,
      counts: show ? counts : null,
      gains: show ? g.gains : {},
      streak: g.streak || {},
      fastest: show ? g.fastest || [] : [],
      answered: Object.keys(g.answers),
      mine: me && g.answers[me.id] ? g.answers[me.id].i : null
    };
  },
  events: {
    answer(room, me, i, ctx) {
      const g = room.g;
      if (room.phase !== 'question' || g.answers[me.id] || ![0, 1, 2, 3].includes(i)) return;
      g.answers[me.id] = { i, t: (Date.now() - g.startedAt) / 1000 };
      ctx.broadcast(room);
      if (allAnswered(room)) reveal(room, ctx);
    },
    skip(room, me, _, ctx) { if (me.id === room.hostId && room.phase === 'question') reveal(room, ctx); }
  },
  leave(room, p, ctx) { if (room.phase === 'question' && allAnswered(room)) reveal(room, ctx); },
  offline(room, p, ctx) { module.exports.leave(room, p, ctx); },
  stop(room) { clearTimeout(room.timer); }
};
