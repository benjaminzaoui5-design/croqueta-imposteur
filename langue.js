// Jeu : Devine la langue — mode multijoueur (salon privé, 2 à 10 joueurs, même extrait pour tous)
const lg = require('./lg');

const READY_MS = 3000, REVEAL_MS = 14000;
const online = room => room.players.filter(p => p.online);

async function nextRound(room, ctx) {
  const g = room.g, tok = g.tok;
  clearTimeout(room.timer);
  if (g.n >= g.total) return finish(room, ctx);
  room.phase = 'loading'; room.deadline = 0; ctx.broadcast(room);
  let rd;
  try { rd = await lg.makeRound(g.mode, g.n + 1, g.used); }
  catch (e) { if (g.tok !== tok) return; g.error = e.message; return finish(room, ctx); }
  if (g.tok !== tok || room.g !== g) return;
  g.n++; g.cur = rd; g.answers = {}; g.last = null;
  room.phase = 'ready'; room.deadline = Date.now() + READY_MS; ctx.broadcast(room);
  room.timer = setTimeout(() => {
    if (g.tok !== tok) return;
    rd.startAt = Date.now();
    room.phase = 'question'; room.deadline = rd.startAt + lg.ROUND_MS; ctx.broadcast(room);
    room.timer = setTimeout(() => reveal(room, ctx), lg.ROUND_MS + 300);
  }, READY_MS);
}

function reveal(room, ctx) {
  const g = room.g;
  if (room.phase !== 'question') return;
  clearTimeout(room.timer);
  const rd = g.cur, res = [];
  for (const p of room.players) {
    const a = g.answers[p.id], st = g.stats[p.id] = g.stats[p.id] || { answers: [], streak: 0 };
    const ok = !!a && a.choice === rd.lang;
    st.streak = ok ? st.streak + 1 : 0;
    const pts = lg.points(ok, a ? a.t : lg.ROUND_MS, st.streak);
    st.answers.push({ lang: rd.lang, ok, t: a ? a.t : null, pts: pts.total });
    p.score += pts.total;
    res.push({ id: p.id, ok, choice: a ? a.choice : null, choiceName: a ? (lg.langInfo(a.choice).name) : null, pts: pts.total, t: a ? Math.round(a.t / 100) / 10 : null, streak: st.streak });
  }
  g.last = { answer: lg.langInfo(rd.lang), res };
  room.phase = 'reveal'; room.deadline = Date.now() + REVEAL_MS; ctx.broadcast(room);
  room.timer = setTimeout(() => nextRound(room, ctx), REVEAL_MS);
}

function finish(room, ctx) {
  const g = room.g;
  clearTimeout(room.timer);
  room.phase = 'result'; room.deadline = 0;
  if (!g.recorded) {
    g.recorded = true;
    const top = Math.max(...room.players.map(p => p.score));
    const pids = room.players.map(p => lg.pidOf(p.token));
    g.records = {};
    for (const p of room.players) {
      const st = g.stats[p.id]; if (!st || !st.answers.length) continue;
      const won = p.score === top && top > 0 && room.players.length > 1;
      const rec = lg.recordGame(lg.pidOf(p.token), p.name, 'multi', st.answers, { won, friends: pids });
      g.records[p.id] = { xp: rec.xp, badges: rec.badges, ok: rec.ok, n: st.answers.length, best: rec.best };
    }
  }
  ctx.broadcast(room);
}

module.exports = {
  name: 'Devine la langue', min: 2, max: 10,
  defaults: () => ({ mode: 'facile', rounds: 10 }),
  cats: [],
  settings(room, s) {
    if (['facile', 'intermediaire', 'expert'].includes(s.mode)) room.settings.mode = s.mode;
    if ([5, 10, 15, 20].includes(s.rounds)) room.settings.rounds = s.rounds;
  },
  start(room, ctx) {
    if (online(room).length < 2) return 'Il faut au moins 2 joueurs connectés.';
    room.players.forEach(p => { p.score = 0; });
    room.g = { tok: Math.random(), mode: room.settings.mode, total: room.settings.rounds, n: 0, cur: null, answers: {}, stats: {}, used: { langs: new Set(), clips: new Set() }, last: null,
      langs: room.settings.mode === 'expert' ? lg.playableLangs().map(lg.publicLang).sort((a, b) => a.name.localeCompare(b.name, 'fr')) : null };
    nextRound(room, ctx);
  },
  view(room, me) {
    const g = room.g; if (!g) return {};
    const rd = g.cur;
    const v = { mode: g.mode, n: g.n, total: g.total, roundMs: lg.ROUND_MS, answered: Object.keys(g.answers), error: g.error || null };
    if (rd && ['ready', 'question', 'reveal'].includes(room.phase)) { v.audio = '/lg/a/' + rd.token; v.choices = rd.choices; v.key = rd.token; }
    if (room.phase === 'question' && g.langs) v.langs = g.langs;
    if (me && g.answers[me.id]) v.mine = g.answers[me.id].choice;
    if (room.phase === 'reveal' || room.phase === 'result') v.last = g.last;
    if (room.phase === 'result') v.records = g.records || {};
    return v;
  },
  events: {
    answer(room, me, choice, ctx) {
      const g = room.g;
      if (room.phase !== 'question' || g.answers[me.id] || typeof choice !== 'string') return;
      g.answers[me.id] = { choice: choice.slice(0, 20), t: Math.min(lg.ROUND_MS, Date.now() - g.cur.startAt) };
      ctx.broadcast(room);
      if (online(room).every(p => g.answers[p.id])) reveal(room, ctx);
    },
    next(room, me, _, ctx) { if (me.id === room.hostId && room.phase === 'reveal') nextRound(room, ctx); },
    skip(room, me, _, ctx) { if (me.id === room.hostId && room.phase === 'question') reveal(room, ctx); }
  },
  leave(room, p, ctx) { if (room.phase === 'question' && online(room).every(x => room.g.answers[x.id])) reveal(room, ctx); },
  offline(room, p, ctx) { module.exports.leave(room, p, ctx); },
  stop(room) { if (room.g) room.g.tok = Math.random(); }
};
