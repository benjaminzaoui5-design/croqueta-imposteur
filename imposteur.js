// Jeu : L'Imposteur
// Base de mots : imposteur-mots.js / mots-imposteur.txt (associations validées, difficulté, catégories).
// Nouveauté : « la dernière chance » — démasqué, l'imposteur a quelques secondes pour deviner le mot des autres.
const M = require('./imposteur-mots');
const R = require('./imposteur-roles');
const { rnd, shuffle, clean } = require('./util');

const CATS = M.CATS.map(c => ({ id: c.id, label: c.label }));
const current = room => room.g.order[room.g.turn % room.g.order.length];

function pickPair(room) {
  const s = room.settings;
  if (s.mode === 'perso') {
    const [a, b] = s.custom.map(x => clean(x, 30));
    if (a && b) return { id: null, cat: null, catLabel: 'Mes mots', d: 0, civ: { w: a, alts: [] }, imp: { w: b, alts: [] } };
  }
  return M.pick(room, { cats: s.cats, rand: !!s.rand, diff: M.DIFF_N[s.diff] || 2 });
}

function setTimer(room, ctx) {
  clearTimeout(room.timer); room.deadline = 0;
  const t = room.settings.turnTime;
  if (room.phase === 'last') {
    const s = room.settings.lcTime;
    room.deadline = Date.now() + s * 1000;
    room.timer = setTimeout(() => endLast(room, null, ctx), s * 1000 + 250);
    return;
  }
  if (!t) return;
  if (room.phase === 'write') {
    room.deadline = Date.now() + t * 1000;
    room.timer = setTimeout(() => submitWord(room, current(room), '…', ctx), t * 1000 + 300);
  } else if (room.phase === 'vote') {
    const v = Math.max(60, t * 2);
    room.deadline = Date.now() + v * 1000;
    room.timer = setTimeout(() => finish(room, ctx), v * 1000 + 300);
  }
}

function submitWord(room, pid, text, ctx) {
  const g = room.g;
  if (room.phase !== 'write' || pid !== current(room)) return;
  const t = clean(text, 30); if (!t) return;
  g.words.push({ pid, text: t, tour: Math.floor(g.turn / g.order.length) + 1 });
  g.turn++;
  const total = g.order.length * room.settings.tours;
  while (g.turn < total && !room.players.find(p => p.id === current(room))) g.turn++;
  if (g.turn >= total) room.phase = 'vote';
  setTimer(room, ctx); ctx.broadcast(room);
}

function checkVotes(room, ctx) {
  if (room.phase !== 'vote') return;
  const voters = room.players.filter(p => p.online);
  if (voters.length && voters.every(p => room.g.votes[p.id])) finish(room, ctx);
}

// fin du vote
function finish(room, ctx) {
  if (room.phase !== 'vote') return;
  clearTimeout(room.timer);
  const g = room.g, tally = {};
  Object.values(g.votes).forEach(t => { tally[t] = (tally[t] || 0) + 1; });
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter(id => tally[id] === max);
  const caught = max > 0 && top.length === 1 && top[0] === g.impId;
  g.tally = tally; g.caught = caught; g.tie = top.length > 1;
  // démasqué : la dernière chance (si elle est activée et que l'imposteur est encore dans le salon)
  if (caught && room.settings.lc && room.players.some(p => p.id === g.impId)) {
    g.last = { guess: null, ok: null, timeout: false };
    room.phase = 'last'; setTimer(room, ctx); ctx.broadcast(room);
    return;
  }
  conclude(room, ctx);
}

// l'imposteur tente sa chance (une seule fois) — ou le temps est écoulé (guess = null)
function endLast(room, guess, ctx) {
  const g = room.g;
  if (room.phase !== 'last' || !g.last || g.last.guess !== null || g.last.done) return;
  g.last.done = true; clearTimeout(room.timer);
  if (guess == null) { g.last.timeout = true; g.last.ok = false; }
  else { g.last.guess = guess; g.last.ok = M.check(guess, g.pair.civ, g.pair.imp); }
  conclude(room, ctx);
}

function conclude(room, ctx) {
  const g = room.g, lcWin = !!(g.last && g.last.ok);
  const impWin = !g.caught || lcWin;
  g.result = {
    impId: g.impId, word: g.pair.civ.w, impWord: g.pair.imp.w, caught: g.caught, tie: g.tie, impWin,
    last: g.last ? { guess: g.last.guess, ok: !!g.last.ok, timeout: g.last.timeout } : null,
    cat: g.pair.catLabel, diff: M.DIFF[g.pair.d] || null, rated: !!g.pair.id
  };
  room.players.forEach(p => { if (impWin ? p.id === g.impId : p.id !== g.impId) p.score += impWin ? 3 : 1; });
  if (g.pair.id) M.record(g.pair.id, { impWin, caught: g.caught, lc: !!g.last, lcWin, winner: impWin ? 'imp' : 'inn' });
  room.phase = 'result'; room.deadline = 0;
  ctx.broadcast(room);
}

module.exports = {
  name: "L'Imposteur", min: 3,
  defaults: () => ({ tours: 2, turnTime: 45, mode: 'base', cats: [], rand: 0, diff: 'normal', lc: 1, lcTime: 15, custom: ['', ''], mw: 0, mwN: 1, imps: 1, randOrder: 1, mwNotFirst: 1, showCompo: 1 }),
  cats: CATS,
  settings(room, s) {
    const st = room.settings;
    if (Number.isInteger(s.tours)) st.tours = Math.min(5, Math.max(1, s.tours));
    if ([0, 30, 45, 60, 90].includes(s.turnTime)) st.turnTime = s.turnTime;
    if (['base', 'perso'].includes(s.mode)) st.mode = s.mode;
    if (Array.isArray(s.cats)) st.cats = [...new Set(s.cats.filter(id => CATS.some(c => c.id === id)))];
    if (s.toggleCat && CATS.some(c => c.id === s.toggleCat)) { const l = new Set(st.cats); l.has(s.toggleCat) ? l.delete(s.toggleCat) : l.add(s.toggleCat); st.cats = [...l]; if (st.cats.length === CATS.length) st.cats = []; }
    if ([0, 1].includes(s.rand)) st.rand = s.rand;
    if (['facile', 'normal', 'difficile'].includes(s.diff)) st.diff = s.diff;
    if ([0, 1].includes(s.lc)) st.lc = s.lc;
    if ([10, 15, 20, 30].includes(s.lcTime)) st.lcTime = s.lcTime;
    if (Array.isArray(s.custom)) st.custom = [clean(s.custom[0], 30), clean(s.custom[1], 30)];
    // rôles : Mr. White (désactivé par défaut), nombre d'imposteurs, ordre de passage, composition affichée
    if ([0, 1].includes(s.mw)) { st.mw = s.mw; if (s.mw && !st.mwN) st.mwN = 1; }
    if ([1, 2, 3].includes(s.mwN)) st.mwN = s.mwN;
    if ([1, 2, 3].includes(s.imps)) st.imps = s.imps;
    if ([0, 1].includes(s.randOrder)) st.randOrder = s.randOrder;
    if ([0, 1].includes(s.mwNotFirst)) st.mwNotFirst = s.mwNotFirst;
    if ([0, 1].includes(s.showCompo)) st.showCompo = s.showCompo;
    if (s.reco) { const n = room.players.filter(p => p.online).length, r = R.recommend(n); st.imps = r.imp; st.mw = r.mw ? 1 : 0; st.mwN = Math.max(1, r.mw); }
    // ancien réglage « Thème des mots »
    if (s.cat === 'Mes mots') st.mode = 'perso';
  },
  start(room, ctx) {
    const ps = room.players.filter(p => p.online);
    if (ps.length < 3) return 'Il faut au moins 3 joueurs connectés.';
    if (room.settings.mode === 'perso' && !room.settings.custom.every(x => clean(x, 30))) return 'Entrez les deux mots personnalisés.';
    if (R.isRoles(room.settings)) { const c = R.compo(room.settings, ps.length); if (!c.ok) return `Composition impossible pour ${ps.length} joueurs : ${c.why}.`; }
    const pair = pickPair(room); if (!pair) return 'Aucune association disponible pour ces catégories.';
    // Mr. White ou plusieurs imposteurs : mode « rôles » avec éliminations successives
    if (R.isRoles(room.settings)) return R.start(room, ctx, ps, pair) || undefined;
    const imp = ps[rnd(ps.length)];
    room.g = { pair, impId: imp.id, words: [], order: shuffle(ps.map(p => p.id)), turn: 0, votes: {}, result: null, tally: {}, rated: {} };
    room.g.secret = Object.fromEntries(ps.map(p => [p.id, p.id === imp.id ? pair.imp.w : pair.civ.w]));
    room.phase = 'write';
    setTimer(room, ctx); ctx.broadcast(room);
  },
  view(room, me) {
    const g = room.g; if (!g) return { catInfo: M.countBy() };
    if (g.ext) return R.view(room, me);
    const last = room.phase === 'last';
    return {
      order: g.order, turn: g.turn, words: g.words,
      // chaque joueur ne reçoit que son propre mot : le navigateur de l'imposteur n'a jamais le mot des autres avant la fin
      myWord: me ? g.secret[me.id] || null : null,
      myVote: me ? g.votes[me.id] || null : null,
      voted: Object.keys(g.votes),
      tally: last || room.phase === 'result' ? g.tally : null,
      last: last ? { impId: g.impId, sent: g.last.guess !== null } : null,
      result: room.phase === 'result' ? g.result : null,
      myRate: me ? g.rated[me.id] || null : null,
      theme: g.pair.catLabel, level: M.DIFF[g.pair.d] || null,
      catInfo: room.phase === 'result' ? M.countBy() : null
    };
  },
  // pendant la dernière chance, le chat ne peut pas souffler le mot à l'imposteur
  chatGuard(room, me, text) {
    if (room.phase === 'last' && room.g && M.contains(text, room.g.pair.civ)) return 'Message bloqué : il contient le mot secret.';
    return null;
  },
  events: {
    word(room, me, text, ctx) { if (room.g && room.g.ext) return R.events.word(room, me, text, ctx); submitWord(room, me.id, text, ctx); },
    vote(room, me, target, ctx) {
      const g = room.g;
      if (g && g.ext) return R.events.vote(room, me, target, ctx);
      if (room.phase !== 'vote' || g.votes[me.id] || target === me.id || !room.players.find(p => p.id === target)) return;
      g.votes[me.id] = target; ctx.broadcast(room); checkVotes(room, ctx);
    },
    guess(room, me, text, ctx) {
      const g = room.g;
      if (g && g.ext) return R.events.guess(room, me, text, ctx);
      if (room.phase !== 'last' || me.id !== g.impId) return;
      const t = clean(text, 40); if (!t) return;
      endLast(room, t, ctx);
    },
    rate(room, me, v, ctx) {
      const g = room.g;
      if (room.phase !== 'result' || !g || g.rated[me.id] || !['loin', 'ok', 'proche'].includes(v)) return;
      g.rated[me.id] = v; if (g.pair.id) M.rate(g.pair.id, v); ctx.broadcast(room);
    }
  },
  leave(room, p, ctx) {
    if (room.g && room.g.ext) return R.leave(room, p, ctx);
    if (room.phase === 'write' && current(room) === p.id) submitWord(room, p.id, '…', ctx);
    if (room.phase === 'last' && p.id === room.g.impId) endLast(room, null, ctx);
    checkVotes(room, ctx);
  },
  offline(room, p, ctx) {
    if (room.g && room.g.ext) return R.offline(room, p, ctx);
    checkVotes(room, ctx);
    // une déconnexion ne relance pas le chrono de la dernière chance et ne donne pas de nouvel essai
    setTimeout(() => { if (!p.online && room.phase === 'write' && current(room) === p.id) submitWord(room, p.id, '…', ctx); }, 20000);
  }
};
