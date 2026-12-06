// Jeu : L'Imposteur
const { PAIRS, POP } = require('./words');
const { rnd, shuffle, clean } = require('./util');
const CATS = ['Pop culture (tout)', ...POP, 'Classique', 'Tout mélanger', 'Mes mots'];

function pickPair(room) {
  const s = room.settings;
  if (s.cat === 'Mes mots') { const [a, b] = s.custom.map(x => clean(x, 30)); if (a && b) return [a, b]; }
  const cats = s.cat === 'Pop culture (tout)' ? POP : s.cat === 'Tout mélanger' ? Object.keys(PAIRS) : PAIRS[s.cat] ? [s.cat] : POP;
  const all = cats.flatMap(c => PAIRS[c]);
  room.used = room.used || new Set();
  let pool = all.filter(p => !room.used.has(p.join('|')));
  if (!pool.length) { all.forEach(p => room.used.delete(p.join('|'))); pool = all; }
  const p = pool[rnd(pool.length)];
  room.used.add(p.join('|'));
  return Math.random() < 0.5 ? [p[1], p[0]] : [p[0], p[1]];
}

const current = room => room.g.order[room.g.turn % room.g.order.length];

function setTimer(room, ctx) {
  clearTimeout(room.timer); room.deadline = 0;
  const t = room.settings.turnTime;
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

function finish(room, ctx) {
  if (room.phase !== 'vote') return;
  clearTimeout(room.timer);
  const g = room.g, tally = {};
  Object.values(g.votes).forEach(t => { tally[t] = (tally[t] || 0) + 1; });
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter(id => tally[id] === max);
  const caught = max > 0 && top.length === 1 && top[0] === g.impId;
  g.tally = tally;
  g.result = { impId: g.impId, word: g.pair[0], impWord: g.pair[1], caught, tie: top.length > 1 };
  room.players.forEach(p => { if (caught ? p.id !== g.impId : p.id === g.impId) p.score += caught ? 1 : 3; });
  room.phase = 'result'; room.deadline = 0;
  ctx.broadcast(room);
}

module.exports = {
  name: "L'Imposteur", min: 3,
  defaults: () => ({ tours: 2, cat: 'Pop culture (tout)', turnTime: 45, custom: ['', ''] }),
  cats: CATS,
  settings(room, s) {
    const st = room.settings;
    if (Number.isInteger(s.tours)) st.tours = Math.min(5, Math.max(1, s.tours));
    if (CATS.includes(s.cat)) st.cat = s.cat;
    if ([0, 30, 45, 60, 90].includes(s.turnTime)) st.turnTime = s.turnTime;
    if (Array.isArray(s.custom)) st.custom = [clean(s.custom[0], 30), clean(s.custom[1], 30)];
  },
  start(room, ctx) {
    const ps = room.players.filter(p => p.online);
    if (ps.length < 3) return 'Il faut au moins 3 joueurs connectés.';
    if (room.settings.cat === 'Mes mots' && !room.settings.custom.every(x => clean(x, 30))) return 'Entrez les deux mots personnalisés.';
    const pair = pickPair(room), imp = ps[rnd(ps.length)];
    room.g = { pair, impId: imp.id, words: {}, order: shuffle(ps.map(p => p.id)), turn: 0, votes: {}, result: null, tally: {} };
    room.g.words = [];
    room.g.secret = Object.fromEntries(ps.map(p => [p.id, p.id === imp.id ? pair[1] : pair[0]]));
    room.phase = 'write';
    setTimer(room, ctx); ctx.broadcast(room);
  },
  view(room, me) {
    const g = room.g; if (!g) return {};
    return {
      order: g.order, turn: g.turn, words: g.words,
      myWord: me ? g.secret[me.id] || null : null,
      myVote: me ? g.votes[me.id] || null : null,
      voted: Object.keys(g.votes),
      tally: room.phase === 'result' ? g.tally : null,
      result: room.phase === 'result' ? g.result : null
    };
  },
  events: {
    word(room, me, text, ctx) { submitWord(room, me.id, text, ctx); },
    vote(room, me, target, ctx) {
      const g = room.g;
      if (room.phase !== 'vote' || g.votes[me.id] || target === me.id || !room.players.find(p => p.id === target)) return;
      g.votes[me.id] = target; ctx.broadcast(room); checkVotes(room, ctx);
    }
  },
  leave(room, p, ctx) {
    if (room.phase === 'write' && current(room) === p.id) submitWord(room, p.id, '…', ctx);
    checkVotes(room, ctx);
  },
  offline(room, p, ctx) {
    checkVotes(room, ctx);
    setTimeout(() => { if (!p.online && room.phase === 'write' && current(room) === p.id) submitWord(room, p.id, '…', ctx); }, 20000);
  }
};
