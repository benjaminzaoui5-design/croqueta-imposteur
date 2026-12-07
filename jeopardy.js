// Jeu : Jeopardy (un animateur, les autres buzzent)
const { JEOPARDY } = require('./questions');
const { rnd, shuffle, clean } = require('./util');
const store = require('./store');
const VALUES = [100, 200, 300, 400, 500];

const contestants = room => room.players.filter(p => p.id !== room.hostId);
const value = room => VALUES[room.g.cur.i];

function toReveal(room, ctx) {
  const g = room.g;
  g.used[g.cur.c][g.cur.i] = true;
  room.phase = 'reveal'; ctx.broadcast(room);
}

module.exports = {
  name: 'Jeopardy', min: 3,
  defaults: () => ({ themes: 5 }),
  cats: Object.keys(JEOPARDY),
  settings(room, s) { if ([3, 4, 5, 6].includes(s.themes)) room.settings.themes = s.themes; },
  start(room, ctx) {
    const cs = contestants(room).filter(p => p.online);
    if (cs.length < 2) return "Il faut l'animateur (l'hôte) et au moins 2 joueurs.";
    const cats = shuffle(Object.keys(JEOPARDY)).slice(0, room.settings.themes);
    room.jUsed = room.jUsed || new Set();
    // pour chaque thème et chaque valeur, une question pas encore jouée dans ce salon
    const qs = cats.map(c => VALUES.map((_, i) => {
      let cand = JEOPARDY[c].map((x, k) => ({ x, k })).filter(o => o.k % 5 === i);
      const ok = cand.filter(o => !store.disabled('jeopardy', c + '#' + o.k)); if (ok.length) cand = ok;
      let pool = cand.filter(o => !room.jUsed.has(c + '#' + o.k));
      if (!pool.length) { cand.forEach(o => room.jUsed.delete(c + '#' + o.k)); pool = cand; }
      const pick = pool[rnd(pool.length)]; room.jUsed.add(c + '#' + pick.k);
      return pick.x;
    }));
    room.players.forEach(p => { p.score = 0; });
    room.g = { cats, qs, used: cats.map(() => VALUES.map(() => false)), controller: cs[rnd(cs.length)].id, cur: null, buzzer: null, failed: [], proposal: '', lastOk: null };
    room.phase = 'board'; ctx.broadcast(room);
  },
  view(room, me) {
    const g = room.g; if (!g) return {};
    const host = me && me.id === room.hostId;
    const cur = g.cur ? { cat: g.cats[g.cur.c], value: VALUES[g.cur.i], q: g.qs[g.cur.c][g.cur.i][0] } : null;
    if (cur && (host || room.phase === 'reveal')) cur.a = g.qs[g.cur.c][g.cur.i][1];
    return { cats: g.cats, values: VALUES, used: g.used, controller: g.controller, cur, buzzer: g.buzzer, failed: g.failed, proposal: g.proposal, lastOk: g.lastOk };
  },
  events: {
    pick(room, me, d, ctx) {
      const g = room.g;
      if (room.phase !== 'board' || (me.id !== room.hostId && me.id !== g.controller) || !d) return;
      const c = d.c | 0, i = d.i | 0;
      if (!g.used[c] || g.used[c][i] !== false) return;
      g.cur = { c, i }; g.buzzer = null; g.failed = []; g.proposal = ''; g.lastOk = null;
      room.phase = 'question'; ctx.broadcast(room);
    },
    buzz(room, me, _, ctx) {
      const g = room.g;
      if (room.phase !== 'question' || me.id === room.hostId || g.failed.includes(me.id)) return;
      g.buzzer = me.id; g.proposal = ''; room.phase = 'answer'; ctx.broadcast(room);
    },
    propose(room, me, text, ctx) {
      if (room.phase !== 'answer' || room.g.buzzer !== me.id) return;
      room.g.proposal = clean(text, 80); ctx.broadcast(room);
    },
    judge(room, me, ok, ctx) {
      const g = room.g;
      if (room.phase !== 'answer' || me.id !== room.hostId) return;
      const p = room.players.find(x => x.id === g.buzzer);
      if (ok) {
        if (p) p.score += value(room);
        g.controller = g.buzzer; g.lastOk = g.buzzer; toReveal(room, ctx);
      } else {
        if (p) p.score -= value(room);
        g.failed.push(g.buzzer); g.buzzer = null; g.proposal = '';
        const left = contestants(room).filter(x => x.online && !g.failed.includes(x.id));
        if (!left.length) toReveal(room, ctx); else { room.phase = 'question'; ctx.broadcast(room); }
      }
    },
    pass(room, me, _, ctx) { if (me.id === room.hostId && (room.phase === 'question' || room.phase === 'answer')) toReveal(room, ctx); },
    next(room, me, _, ctx) {
      if (me.id !== room.hostId || room.phase !== 'reveal') return;
      const g = room.g; g.cur = null; g.buzzer = null;
      room.phase = g.used.every(col => col.every(Boolean)) ? 'result' : 'board';
      ctx.broadcast(room);
    },
    endgame(room, me, _, ctx) { if (me.id === room.hostId && ['board', 'reveal'].includes(room.phase)) { room.phase = 'result'; ctx.broadcast(room); } }
  },
  leave(room, p, ctx) {
    const g = room.g; if (!g) return;
    if (g.controller === p.id) { const c = contestants(room).find(x => x.online); if (c) g.controller = c.id; }
    if (room.phase === 'answer' && g.buzzer === p.id) { g.buzzer = null; room.phase = 'question'; }
  },
  offline(room, p, ctx) { module.exports.leave(room, p, ctx); }
};
