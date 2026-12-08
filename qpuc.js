// Jeu : Question pour une Croquette (3 manches : 9 points gagnants, 4 à la suite, face-à-face)
const E = require('./qengine');
const { clean, shuffle } = require('./util');
const store = require('./store');
const studio = require('./studio');
const hostToken = room => { const h = room.players.find(p => p.id === room.hostId); return h ? h.token : ''; };
let CTX = null;
const bc = room => CTX && CTX.broadcast(room);

const MODES = ['classique', 'rapide', 'suite', 'duel', 'equipes', 'solo', 'perso'];
const LEVELS = ['mix', '1', '2', '3'];
const ROUND_NAME = { r1: '9 points gagnants', r1x: '9 points gagnants', r2: '4 à la suite', r2x: '4 à la suite', r3: 'Face-à-face', team: 'Équipes', solo: 'Entraînement', tie: 'Question de départage' };
const TEAM_IDS = ['A', 'B', 'C', 'D'];

const isPres = room => room.settings.host === 'presentateur';
const presId = room => isPres(room) ? room.hostId : null;
const cont = room => room.players.filter(p => p.id !== presId(room));
const P = (room, id) => room.players.find(p => p.id === id);
const online = (room, id) => { const p = P(room, id); return p && p.online; };
const themesOf = room => { if (room.g && room.g.pack) return null; const t = E.THEME_ID[room.settings.theme]; return t ? [t] : null; };
const readMs = q => Math.min(9000, Math.max(2500, (q.q || '').length * 45));

// ---------- minuterie (avec pause) ----------
function at(room, ms, fn) {
  const g = room.g; clearTimeout(room.timer);
  g.fn = fn; g.left = ms;
  if (g.paused) { room.deadline = 0; return; }
  room.deadline = Date.now() + ms;
  const tok = g.tok;
  room.timer = setTimeout(() => { if (room.g && room.g.tok === tok && room.g.fn === fn && !room.g.paused) { room.g.fn = null; fn(); } }, ms);
}
const hold = room => { clearTimeout(room.timer); room.deadline = 0; room.g.fn = null; };

// ---------- déroulé des manches ----------
function beginRound(room) {
  const g = room.g;
  if (g.ri >= g.plan.length) return finish(room);
  g.round = g.plan[g.ri];
  g.buzz = null; g.locked = []; g.pend = null; g.q = null; g.qn = 0; g.lastOk = null; g.lastWrong = null; g.trans = null;
  room.phase = 'intro';
  // le score affiché à côté de chaque joueur = le score de la manche en cours
  room.players.forEach(p => { p.score = 0; });
  if (g.round === 'r3') g.alive.forEach(id => { g.fs[id] = 0; });
  at(room, 4200, () => startRound(room));
  bc(room);
}
function startRound(room) {
  const g = room.g;
  if (g.round === 'r1' || g.round === 'r1x' || g.round === 'team') return nextQ1(room);
  if (g.round === 'r2' || g.round === 'r2x') {
    g.order = g.alive.slice().sort((a, b) => (g.s[a] || 0) - (g.s[b] || 0));
    g.turn = 0; g.res2 = {};
    const big = E.THEMES.filter(([k]) => k !== 'cgdur' && E.BANK.filter(x => x.theme === k).length >= 12).map(([k]) => k);
    const th = themesOf(room);
    g.cats2 = g.pack ? [...new Set(g.pack.suite.map(x => x.cat))].slice(0, 8) : th ? th : shuffle(big).slice(0, Math.max(4, Math.min(8, g.order.length + 2)));
    return pickPhase(room);
  }
  if (g.round === 'r3') return nextQ3(room);
  if (g.round === 'solo') return nextSolo(room);
}
function nextRound(room) { room.g.ri++; beginRound(room); }

// ---------- manche 1 : 9 points gagnants (et parties rapides, équipes, départage) ----------
function q1Count(room) {
  const g = room.g, n = g.alive.length, after = g.plan[g.ri + 1];
  if (after === 'r3') return Math.min(2, n);
  if (after === 'r2' || after === 'r2x') return Math.max(2, Math.min(n - 1, n >= 9 ? 5 : n >= 5 ? 4 : 3));
  return 1;
}
const eligible = room => {
  const g = room.g;
  if (g.round === 'tie') return g.tieIds.filter(id => !g.locked.includes(id) && online(room, id));
  if (g.round === 'team') return cont(room).map(p => p.id).filter(id => !g.locked.includes(g.team[id]) && online(room, id));
  if (g.round === 'r3') return g.alive.filter(id => !g.locked.includes(id) && online(room, id));
  return g.alive.filter(id => !g.qual.includes(id) && !g.locked.includes(id) && online(room, id));
};
function pickFromPool(room, kind) {
  const g = room.g;
  if (g.pack) {
    const list = kind === 'clue' ? g.pack.face : kind === 'suite' ? g.pack.suite.filter(x => !g.r2cat || x.cat === g.r2cat) : g.pack.nine;
    const pool = list.filter(x => !g.used.has(x.id));
    const src = pool.length ? pool : list;
    if (!src.length) return null;
    const q = kind === 'suite' && pool.length ? pool[0] : src[Math.floor(Math.random() * src.length)];
    g.used.add(q.id); return q;
  }
  if (kind === 'clue') return E.pickClue({ themes: themesOf(room), used: g.used3 });
  if (kind === 'suite') return E.pickQ({ themes: [g.r2cat], used: g.used, diff: Math.random() < .55 ? 1 : 2 });
  return E.pickQ({ themes: themesOf(room), level: room.settings.level, used: g.used });
}
function nextQ1(room) {
  const g = room.g;
  if (g.round === 'r1' && (g.qual.length >= q1Count(room) || !eligible(room).length || g.qn >= 45)) return endR1(room);
  if (g.round === 'r1x' && (g.qn >= 45)) return finish(room);
  if (g.round === 'team' && g.qn >= 45) return finish(room);
  if (g.round === 'tie' && g.qn >= 6) { const win = shuffle(g.tieIds).slice(0, g.tieNeed); return endTie(room, win); }
  const q = pickFromPool(room, 'nine');
  if (!q) return g.round === 'r1' ? endR1(room) : finish(room);
  g.q = q; g.qn++; g.locked = []; g.buzz = null; g.pend = null; g.lastOk = null; g.lastWrong = null;
  g.pts = g.round === 'tie' ? 0 : (q.pts || q.diff || 1);
  g.read = readMs(q); g.buzzOpen = true;
  room.phase = 'q';
  at(room, g.read + (isPres(room) ? 14000 : 11000), () => reveal(room));
  bc(room);
}
function endR1(room) {
  const g = room.g, need = q1Count(room);
  const rest = g.alive.filter(id => !g.qual.includes(id)).sort((a, b) => (g.s[b] || 0) - (g.s[a] || 0));
  const quals = g.qual.concat(rest).slice(0, need);
  const out = g.alive.filter(id => !quals.includes(id));
  out.forEach(id => { g.out[id] = 'r1'; });
  g.alive = quals; g.trans = { qual: quals, out, from: 'r1' };
  room.phase = 'trans'; hold(room);
  at(room, 6500, () => nextRound(room));
  bc(room);
}
function reveal(room) {
  const g = room.g;
  g.buzz = null; g.pend = null;
  room.phase = 'rev';
  const after = () => {
    if (g.round === 'r3') return nextQ3(room);
    if (g.round === 'solo') return nextSolo(room);
    if (g.round === 'tie') return nextQ1(room);
    if (g.round === 'r1x' && g.winner) return finish(room);
    if (g.round === 'team' && g.winner) return finish(room);
    if (g.round === 'r3' && g.winner) return finish(room);
    nextQ1(room);
  };
  if (g.round === 'r3' && g.winner) at(room, 4500, () => finish(room));
  else at(room, isPres(room) ? 30000 : 4800, after);
  g.after = after;
  bc(room);
}
// bonne réponse
function award(room, pid) {
  const g = room.g, p = P(room, pid);
  g.lastOk = pid; g.lastWrong = null;
  if (g.round === 'r1' || g.round === 'r1x') {
    g.s[pid] = Math.min(g.target, (g.s[pid] || 0) + g.pts);
    if (p) p.score = g.s[pid];
    if (g.s[pid] >= g.target) {
      if (g.round === 'r1' && !g.qual.includes(pid)) g.qual.push(pid);
      if (g.round === 'r1x') g.winner = pid;
    }
  } else if (g.round === 'team') {
    const t = g.team[pid]; g.ts[t] = (g.ts[t] || 0) + g.pts; if (p) p.score += g.pts;
    if (g.ts[t] >= g.target) g.winner = t;
  } else if (g.round === 'r3') {
    const pts = 4 - g.ci; g.fs[pid] = (g.fs[pid] || 0) + pts; g.pts = pts; if (p) p.score = g.fs[pid];
    if (g.fs[pid] >= g.faceTarget) g.winner = pid;
  } else if (g.round === 'tie') {
    return endTie(room, [pid]);
  }
  reveal(room);
}
// mauvaise réponse
function wrong(room, pid, text) {
  const g = room.g;
  g.lastWrong = { pid, text: text || '' };
  g.locked.push(g.round === 'team' ? g.team[pid] : pid);
  g.buzz = null; g.pend = null;
  if (!eligible(room).length) return reveal(room);
  room.phase = g.round === 'r3' ? 'q3' : 'q';
  const left = Math.max(g.round === 'r3' ? 3500 : 6000, g.qLeft || 0);
  at(room, left, g.round === 'r3' ? () => clueTick(room) : () => reveal(room));
  bc(room);
}
function startAnswer(room, pid) {
  const g = room.g;
  g.qLeft = Math.max(0, room.deadline - Date.now());
  g.buzz = pid; room.phase = 'ans';
  at(room, isPres(room) ? 20000 : 15000, () => wrong(room, pid, ''));
  bc(room);
}
// réponse proche : validation manuelle
function validatorFor(room, pid) {
  const g = room.g, on = room.players.filter(p => p.online && p.id !== pid);
  const involved = id => g.round === 'tie' ? g.tieIds.includes(id) : g.round === 'r3' ? g.alive.includes(id) : false;
  return on.find(p => p.id === presId(room)) || on.find(p => p.id === room.hostId && !involved(p.id)) || on.find(p => !involved(p.id)) || on.find(p => p.id === room.hostId) || on[0] || null;
}
function askCheck(room, pid, text) {
  const g = room.g, v = validatorFor(room, pid);
  if (!v) return award(room, pid);
  g.pend = { pid, text, by: v.id }; room.phase = 'check';
  at(room, 12000, () => wrong(room, pid, text));
  bc(room);
}

// ---------- manche 2 : 4 à la suite ----------
function pickPhase(room) {
  const g = room.g;
  if (g.turn >= g.order.length) return endR2(room);
  const pid = g.order[g.turn];
  if (!online(room, pid)) { g.res2[pid] = { best: 0, t4: null, absent: true }; g.turn++; return pickPhase(room); }
  g.run = { pid, cat: null, streak: 0, best: 0, n: 0, last: null, t4: null };
  room.phase = 'pick';
  at(room, 15000, () => choose(room, g.cats2[Math.floor(Math.random() * g.cats2.length)]));
  bc(room);
}
function choose(room, cat) {
  const g = room.g;
  if (room.phase !== 'pick' || !g.cats2.includes(cat)) return;
  g.run.cat = cat; g.r2cat = cat;
  if (g.cats2.length > 1 && !g.pack) g.cats2 = g.cats2.filter(c => c !== cat);
  g.runStart = Date.now();
  room.phase = 'run';
  nextRunQ(room, true);
  at(room, g.suiteTime * 1000, () => endTurn(room));
  bc(room);
}
function nextRunQ(room) {
  const g = room.g, q = pickFromPool(room, 'suite');
  if (!q) return endTurn(room);
  g.q = q; g.run.n++;
}
function runResult(room, ok, passed) {
  const g = room.g, r = g.run;
  r.last = { q: g.q.q, a: g.q.a, ok, passed: !!passed };
  if (!passed) {
    if (ok) { r.streak++; r.best = Math.max(r.best, r.streak); } else r.streak = 0;
  }
  const p = P(room, r.pid); if (p) p.score = r.best;
  if (r.streak >= 4) { r.t4 = Math.round((Date.now() - g.runStart) / 100) / 10; return endTurn(room); }
  nextRunQ(room); bc(room);
}
function endTurn(room) {
  const g = room.g, r = g.run;
  if (room.phase !== 'run' && room.phase !== 'pick') return;
  g.res2[r.pid] = { best: r.best, t4: r.t4, cat: r.cat };
  room.phase = 'turnend'; g.q = null;
  at(room, 3800, () => { g.turn++; pickPhase(room); });
  bc(room);
}
function rank2(room) {
  const g = room.g;
  return g.order.slice().sort((a, b) => {
    const x = g.res2[a] || { best: 0 }, y = g.res2[b] || { best: 0 };
    if (y.best !== x.best) return y.best - x.best;
    return (x.t4 ?? 999) - (y.t4 ?? 999);
  });
}
function endR2(room) {
  const g = room.g, r = rank2(room);
  if (g.round === 'r2x') { g.rankList = r; return finish(room); }
  const key = id => { const x = g.res2[id] || { best: 0 }; return x.best + ':' + (x.t4 ?? '-'); };
  const cut = key(r[1]);
  const tied = r.filter(id => key(id) === cut);
  const sure = r.filter((id, i) => i < 2 && key(id) !== cut);
  if (tied.length > 2 - sure.length) {
    // égalité : question de départage entre les ex aequo
    g.tieIds = tied; g.tieNeed = 2 - sure.length; g.tieSure = sure;
    g.round = 'tie'; g.qn = 0; room.phase = 'intro';
    at(room, 3500, () => nextQ1(room));
    return bc(room);
  }
  qualifyR2(room, r.slice(0, 2));
}
function endTie(room, win) {
  const g = room.g;
  g.round = 'r2';
  qualifyR2(room, (g.tieSure || []).concat(win).slice(0, 2));
}
function qualifyR2(room, quals) {
  const g = room.g;
  const out = g.alive.filter(id => !quals.includes(id));
  out.forEach(id => { g.out[id] = 'r2'; });
  g.alive = quals; g.trans = { qual: quals, out, from: 'r2' };
  room.phase = 'trans'; hold(room);
  at(room, 6500, () => nextRound(room));
  bc(room);
}

// ---------- manche 3 : face-à-face ----------
function nextQ3(room) {
  const g = room.g;
  if (g.winner) return finish(room);
  if (g.qn >= 20) {
    const [a, b] = g.alive;
    if ((g.fs[a] || 0) !== (g.fs[b] || 0)) { g.winner = (g.fs[a] || 0) > (g.fs[b] || 0) ? a : b; return finish(room); }
  }
  const q = pickFromPool(room, 'clue');
  if (!q) return finish(room);
  g.q = q; g.qn++; g.ci = 0; g.locked = []; g.buzz = null; g.pend = null; g.lastOk = null; g.lastWrong = null;
  room.phase = 'q3';
  at(room, clueMs(room), () => clueTick(room));
  bc(room);
}
const clueMs = room => isPres(room) ? 20000 : 7500;
function clueTick(room) {
  const g = room.g;
  if (g.ci >= 3) return reveal(room);
  g.ci++; room.phase = 'q3';
  at(room, clueMs(room), () => clueTick(room));
  bc(room);
}

// ---------- entraînement ----------
function nextSolo(room) {
  const g = room.g;
  if (g.qn >= g.count) return finish(room);
  const q = pickFromPool(room, 'nine');
  if (!q) return finish(room);
  g.q = q; g.qn++; g.sa = {}; g.pts = q.pts || q.diff || 1; g.read = readMs(q);
  room.phase = 'sq';
  at(room, g.read + 16000, () => soloReveal(room));
  bc(room);
}
function soloReveal(room) {
  const g = room.g;
  room.phase = 'rev';
  at(room, 5500, () => nextSolo(room));
  g.after = () => nextSolo(room);
  bc(room);
}

// ---------- fin de partie ----------
function finish(room) {
  const g = room.g; hold(room);
  const ids = cont(room).map(p => p.id);
  let rank = [];
  if (g.mode === 'equipes') {
    const order = Object.keys(g.ts).sort((a, b) => g.ts[b] - g.ts[a]);
    g.teamRank = order.map(t => ({ t, pts: g.ts[t] }));
    rank = ids.slice().sort((a, b) => order.indexOf(g.team[a]) - order.indexOf(g.team[b]) || (P(room, b).score - P(room, a).score));
  } else if (g.plan.includes('r3') && g.alive.length) {
    const [a, b] = g.alive;
    const w = g.winner || (b && (g.fs[b] || 0) > (g.fs[a] || 0) ? b : a);
    g.winner = w;
    rank = [w, ...g.alive.filter(x => x !== w)];
  } else if (g.round === 'r2x') rank = g.rankList || rank2(room);
  else if (g.round === 'r1x') rank = g.alive.slice().sort((a, b) => (g.s[b] || 0) - (g.s[a] || 0));
  else rank = ids.slice().sort((a, b) => P(room, b).score - P(room, a).score);
  const r2out = ids.filter(id => g.out[id] === 'r2' && !rank.includes(id)).sort((x, y) => ((g.res2[y] || {}).best || 0) - ((g.res2[x] || {}).best || 0));
  const r1out = ids.filter(id => g.out[id] === 'r1' && !rank.includes(id)).sort((x, y) => (g.s[y] || 0) - (g.s[x] || 0));
  rank = rank.concat(r2out, r1out, ids.filter(id => !rank.includes(id) && !r2out.includes(id) && !r1out.includes(id)));
  g.rank = rank.filter((id, i, a) => a.indexOf(id) === i);
  room.phase = 'result'; room.deadline = 0;
  bc(room);
}

// ---------- module ----------
function teamsOf(room) {
  const t = room.teams || (room.teams = {});
  const n = Math.min(4, Math.max(2, room.settings.teams || 2)), ids = TEAM_IDS.slice(0, n);
  const C = cont(room);
  C.forEach(p => { if (!ids.includes(t[p.id])) t[p.id] = null; });
  C.filter(p => !t[p.id]).forEach(p => {
    const cnt = ids.map(k => C.filter(x => t[x.id] === k).length);
    t[p.id] = ids[cnt.indexOf(Math.min(...cnt))];
  });
  return t;
}

module.exports = {
  name: 'Question pour une Croquette', min: 1, max: 13,
  cats: ['Tout', ...E.THEMES.map(t => t[1])],
  defaults: () => ({ mode: 'classique', host: 'auto', theme: 'Tout', level: 'mix', target: 9, suiteTime: 40, faceTarget: 12, r1: 1, r2: 1, r3: 1, teams: 2, count: 15, pack: '' }),
  settings(room, s) {
    const st = room.settings;
    if (MODES.includes(s.mode)) st.mode = s.mode;
    if (['auto', 'presentateur'].includes(s.host)) st.host = s.host;
    if (s.theme === 'Tout' || E.THEME_ID[s.theme]) st.theme = s.theme;
    if (LEVELS.includes(String(s.level))) st.level = String(s.level);
    if ([5, 7, 9, 12, 15].includes(s.target)) st.target = s.target;
    if ([20, 30, 40, 60].includes(s.suiteTime)) st.suiteTime = s.suiteTime;
    if ([8, 12, 16, 20].includes(s.faceTarget)) st.faceTarget = s.faceTarget;
    ['r1', 'r2', 'r3'].forEach(k => { if (s[k] === 0 || s[k] === 1) st[k] = s[k]; });
    if ([2, 3, 4].includes(s.teams)) { st.teams = s.teams; room.teams = {}; }
    if ([10, 15, 20, 30].includes(s.count)) st.count = s.count;
    if (s.pack === '') st.pack = '';
    else if (typeof s.pack === 'string' && s.pack.length <= 20 && studio.usable(s.pack, hostToken(room), 'qpuc')) st.pack = s.pack;
  },
  start(room, ctx) {
    CTX = ctx;
    const st = room.settings;
    if (isPres(room) && st.mode === 'solo') return "L'entraînement se joue sans présentateur.";
    const C = cont(room).filter(p => p.online), n = C.length;
    const pres = isPres(room) ? ' (sans compter le présentateur)' : '';
    let plan;
    switch (st.mode) {
      case 'classique': if (n < 2) return 'Il faut au moins 2 joueurs' + pres + '.'; plan = n === 2 ? ['r3'] : n === 3 ? ['r1', 'r3'] : ['r1', 'r2', 'r3']; break;
      case 'rapide': if (n < 2) return 'Il faut au moins 2 joueurs' + pres + '.'; plan = ['r1x']; break;
      case 'suite': if (n < 1) return 'Il faut au moins 1 joueur.'; plan = ['r2x']; break;
      case 'duel': if (n !== 2) return 'Le duel se joue à exactement 2 joueurs' + pres + '.'; plan = ['r3']; break;
      case 'equipes': if (n < 2) return 'Il faut au moins 2 joueurs' + pres + '.'; plan = ['team']; break;
      case 'solo': plan = ['solo']; break;
      default: {
        plan = [st.r1 && 'r1', st.r2 && 'r2', st.r3 && 'r3'].filter(Boolean);
        if (!plan.length) return 'Choisis au moins une manche.';
        if (plan.includes('r3') && n < 2) return 'Le face-à-face demande au moins 2 joueurs.';
        if (plan[plan.length - 1] === 'r1') plan[plan.length - 1] = 'r1x';
        if (plan[plan.length - 1] === 'r2') plan[plan.length - 1] = 'r2x';
      }
    }
    // partie personnalisée du Studio
    let pack = null;
    if (st.pack) {
      pack = studio.qpucPack(st.pack);
      studio.played(st.pack);
      if (!pack) return 'Cette création est introuvable.';
      if (plan.some(r => r.startsWith('r1') || r === 'team' || r === 'solo' || r === 'tie') && !pack.nine.length) return "Cette création n'a pas de questions « 9 points gagnants ».";
      if (plan.some(r => r.startsWith('r2')) && !pack.suite.length) return "Cette création n'a pas de questions « 4 à la suite ».";
      if (plan.includes('r3') && !pack.face.length) return "Cette création n'a pas de questions « face-à-face ».";
    }
    room.players.forEach(p => { p.score = 0; });
    const g = room.g = {
      tok: Math.random(), mode: st.mode, plan, ri: 0, round: null, pack,
      used: new Set(), used3: new Set(), s: {}, qual: [], out: {}, alive: C.map(p => p.id),
      target: st.mode === 'equipes' ? Math.max(st.target, 9) : st.target, suiteTime: st.suiteTime, faceTarget: st.faceTarget,
      fs: {}, res2: {}, ts: {}, team: {}, count: st.count, locked: [], paused: false, buzzOpen: true, order: [], cats2: [], turn: 0
    };
    if (st.mode === 'equipes') { g.team = { ...teamsOf(room) }; TEAM_IDS.slice(0, st.teams).forEach(t => { g.ts[t] = 0; }); }
    beginRound(room);
  },
  view(room, me) {
    const g = room.g, st = room.settings;
    if (!g) {
      const amHost = me && me.id === room.hostId;
      const packs = amHost ? studio.listFor(me.token, 'qpuc') : [];
      if (st.pack && !packs.some(p => p.id === st.pack)) packs.unshift({ id: st.pack, title: studio.title(st.pack) || 'Création partagée' });
      return { teams: st.mode === 'equipes' ? teamsOf(room) : null, bank: E.stats().questions, packs, packTitle: st.pack ? studio.title(st.pack) : '' };
    }
    const amPres = me && me.id === presId(room);
    const phase = room.phase;
    const showAns = phase === 'rev' || phase === 'result' || amPres || (phase === 'check' && g.pend && me && g.pend.by === me.id);
    const q = g.q;
    const v = {
      mode: g.mode, plan: g.plan, ri: g.ri, round: g.round, roundName: ROUND_NAME[g.round] || '', pres: isPres(room), amPres: !!amPres,
      paused: g.paused, buzzOpen: g.buzzOpen, qn: g.qn,
      target: g.target, s: g.s, qual: g.qual, out: g.out, alive: g.alive, lastOk: g.lastOk, lastWrong: g.lastWrong, pts: g.pts,
      buzz: g.buzz, locked: g.locked, pend: g.pend ? { pid: g.pend.pid, text: g.pend.text, by: g.pend.by } : null,
      trans: g.trans, team: g.team, ts: g.ts, rank: g.rank, teamRank: g.teamRank, winner: g.winner,
      eligible: ['q', 'q3'].includes(phase) ? eligible(room) : [],
      read: g.read, need: g.round === 'r1' ? q1Count(room) : null, packTitle: g.pack ? g.pack.title : null
    };
    if (q && ['q', 'ans', 'check', 'rev', 'sq'].includes(phase) && (g.round !== 'r3')) {
      v.q = { text: q.q, theme: q.theme ? E.THEME_NAME[q.theme] : (q.cat || ''), pts: g.pts, diff: q.diff };
    }
    if (g.round === 'r3' && q && ['q3', 'ans', 'check', 'rev'].includes(phase)) {
      v.clues = (amPres || phase === 'rev') ? q.clues : q.clues.slice(0, g.ci + 1);
      v.ci = g.ci; v.q = { theme: q.theme ? E.THEME_NAME[q.theme] : (q.cat || ''), pts: 4 - g.ci };
    }
    if (q && showAns) v.answer = { a: q.a, alt: (q.alt || []).slice(0, 6) };
    v.fs = g.fs; v.faceTarget = g.faceTarget;
    if (g.round === 'r2' || g.round === 'r2x' || g.round === 'tie') {
      v.order = g.order; v.turn = g.turn; v.res2 = g.res2; v.cats2 = (g.cats2 || []).map(c => ({ id: c, name: E.THEME_NAME[c] || c }));
      v.suiteTime = g.suiteTime;
      if (g.run) {
        v.run = { pid: g.run.pid, cat: E.THEME_NAME[g.run.cat] || g.run.cat, streak: g.run.streak, best: g.run.best, n: g.run.n, last: g.run.last };
        if (phase === 'run' && q) v.q = { text: q.q, theme: E.THEME_NAME[q.theme] || q.cat || '' };
        if (phase === 'run' && amPres && q) v.answer = { a: q.a, alt: (q.alt || []).slice(0, 6) };
      }
      if (g.round === 'tie') { v.tieIds = g.tieIds; }
    }
    if (g.round === 'solo') {
      v.count = g.count;
      v.mine = me && g.sa ? g.sa[me.id] || null : null;
      v.answered = g.sa ? Object.keys(g.sa) : [];
      if (phase === 'rev') v.all = g.sa;
    }
    return v;
  },
  events: {
    // signaler une question fausse ou ambiguë (visible dans l'admin)
    report(room, me, _, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || !g.q || !['rev', 'result'].includes(room.phase)) return;
      const d = store.get(); d.qreports = d.qreports || [];
      const text = g.q.q || (g.q.clues || []).join(' / ');
      if (d.qreports.some(r => r.q === text && r.by === me.name)) return ctx.emitTo(me, 'toast', 'Déjà signalée, merci !');
      d.qreports.push({ id: Math.random().toString(36).slice(2, 9), q: text, a: g.q.a, by: me.name, at: Date.now(), custom: !!g.pack });
      d.qreports = d.qreports.slice(-300); store.save();
      ctx.emitTo(me, 'toast', 'Merci, la question a été signalée à l’admin.');
    },
    team(room, me, t) {
      if (room.phase !== 'lobby' || room.settings.mode !== 'equipes') return;
      const ids = TEAM_IDS.slice(0, room.settings.teams);
      if (!ids.includes(t)) return;
      teamsOf(room)[me.id] = t; CTX && bc(room);
    },
    buzz(room, me, _, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || g.paused || !g.buzzOpen || !['q', 'q3'].includes(room.phase)) return;
      if (!eligible(room).includes(me.id)) return;
      startAnswer(room, me.id);
    },
    answer(room, me, text, ctx) {
      CTX = ctx; const g = room.g; if (!g || g.paused) return;
      const t = clean(text, 80); if (!t) return;
      if (room.phase === 'sq') {
        if (g.sa[me.id] || me.id === presId(room)) return;
        const r = E.check(t, g.q), ok = r !== 'no';
        g.sa[me.id] = { text: t, ok, close: r === 'close', pts: ok ? g.pts : 0 };
        if (ok) { const p = P(room, me.id); p.score += g.pts; }
        if (cont(room).filter(p => p.online).every(p => g.sa[p.id])) soloReveal(room); else bc(room);
        return;
      }
      if (room.phase === 'run' && g.run && g.run.pid === me.id && !isPres(room)) return runResult(room, E.check(t, g.q) === 'ok');
      if (room.phase !== 'ans' || g.buzz !== me.id || isPres(room)) return;
      const r = E.check(t, g.q);
      if (r === 'ok') return award(room, me.id);
      if (r === 'close') return askCheck(room, me.id, t);
      wrong(room, me.id, t);
    },
    judge(room, me, ok, ctx) {
      CTX = ctx; const g = room.g; if (!g) return;
      if (room.phase === 'check' && g.pend && g.pend.by === me.id) { const pid = g.pend.pid; return ok ? award(room, pid) : wrong(room, pid, g.pend.text); }
      if (me.id !== presId(room)) return;
      if (room.phase === 'ans' && g.buzz) return ok ? award(room, g.buzz) : wrong(room, g.buzz, '');
      if (room.phase === 'run') return runResult(room, !!ok);
    },
    pass(room, me, _, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || room.phase !== 'run' || g.paused) return;
      if (me.id === g.run.pid || me.id === presId(room)) runResult(room, false, true);
    },
    pick(room, me, cat, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || room.phase !== 'pick') return;
      if (me.id === g.run.pid || me.id === presId(room)) choose(room, cat);
    },
    next(room, me, _, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || me.id !== room.hostId || g.paused) return;
      if (room.phase === 'q3' && isPres(room)) return clueTick(room);
      if (['rev', 'trans', 'intro', 'turnend'].includes(room.phase) && g.fn) { const f = g.fn; hold(room); f(); }
    },
    skip(room, me, _, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || me.id !== room.hostId) return;
      if (['q', 'q3', 'ans', 'check', 'sq'].includes(room.phase)) { g.paused = false; room.phase === 'sq' ? soloReveal(room) : reveal(room); }
      else if (room.phase === 'run') { g.paused = false; endTurn(room); }
    },
    pause(room, me, _, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || me.id !== room.hostId || room.phase === 'result') return;
      if (!g.paused) { g.left = Math.max(0, room.deadline - Date.now()); clearTimeout(room.timer); room.deadline = 0; g.paused = true; bc(room); }
      else { g.paused = false; if (g.fn) at(room, Math.max(1500, g.left), g.fn); bc(room); }
    },
    buzzers(room, me, open, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || me.id !== presId(room)) return;
      g.buzzOpen = !!open; bc(room);
    },
    adjust(room, me, d, ctx) {
      CTX = ctx; const g = room.g;
      if (!g || me.id !== presId(room) || !d || typeof d !== 'object') return;
      const p = P(room, d.id), n = d.d === 1 ? 1 : d.d === -1 ? -1 : 0; if (!p || !n) return;
      if (g.round === 'r1' || g.round === 'r1x') {
        g.s[p.id] = Math.max(0, Math.min(g.target, (g.s[p.id] || 0) + n)); p.score = g.s[p.id];
        if (g.round === 'r1' && g.s[p.id] >= g.target && !g.qual.includes(p.id)) g.qual.push(p.id);
        if (g.round === 'r1' && g.s[p.id] < g.target) g.qual = g.qual.filter(x => x !== p.id);
      } else if (g.round === 'r3') { g.fs[p.id] = Math.max(0, (g.fs[p.id] || 0) + n); p.score = g.fs[p.id]; if (g.fs[p.id] >= g.faceTarget) g.winner = p.id; }
      else if (g.round === 'team') { const t = g.team[p.id]; g.ts[t] = Math.max(0, (g.ts[t] || 0) + n); p.score = Math.max(0, p.score + n); }
      else p.score = Math.max(0, p.score + n);
      bc(room);
    }
  },
  leave(room, p, ctx) {
    CTX = ctx; const g = room.g; if (!g) return;
    if (g.buzz === p.id && room.phase === 'ans') wrong(room, p.id, '');
    if (g.pend && g.pend.by === p.id) { const v = validatorFor(room, g.pend.pid); if (v) { g.pend.by = v.id; bc(room); } }
    if (room.phase === 'sq' && cont(room).filter(x => x.online).every(x => g.sa[x.id])) soloReveal(room);
  },
  offline(room, p, ctx) { module.exports.leave(room, p, ctx); },
  stop(room) { if (room.g) { room.g.tok = Math.random(); room.g.fn = null; } }
};
