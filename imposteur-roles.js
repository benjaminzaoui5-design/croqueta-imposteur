// L'Imposteur — mode « rôles » : Mr. White et/ou plusieurs imposteurs, éliminations successives.
// Utilisé seulement si Mr. White est activé ou s'il y a plus d'un imposteur : sinon la partie classique
// (imposteur.js) reste exactement la même.
//
// Rôles : 'inn' (innocent, mot commun), 'imp' (imposteur, mot proche, ne sait pas qu'il l'est), 'mw' (Mr. White, aucun mot, le sait).
// Déroulement d'un cycle : indices (joueurs encore en jeu) → vote → élimination (rôle révélé, pas les mots)
//   → dernière chance si c'est un Mr. White (toujours) ou un imposteur (si la dernière chance est activée)
//   → vérification des victoires → sinon nouveau cycle.
//
// Priorité des victoires (vérifiée dans cet ordre, une dernière chance en cours est toujours résolue avant) :
//   1. Mr. White trouve le mot pendant sa dernière chance → ce Mr. White gagne seul, tout de suite.
//   2. Un imposteur trouve le mot pendant sa dernière chance → le camp des imposteurs gagne.
//   3. Plus aucun imposteur ni Mr. White en jeu → les innocents gagnent.
//   4. Il ne reste que deux joueurs en jeu dont un Mr. White → ce Mr. White gagne (il a survécu jusqu'au bout).
//   5. Les imposteurs en jeu sont au moins aussi nombreux que les innocents en jeu → les imposteurs gagnent.
//   Sinon, la partie continue.
const M = require('./imposteur-mots');
const { shuffle, clean } = require('./util');

const ROLE = { inn: 'Innocent', imp: 'Imposteur', mw: 'Mr. White' };
const HOLD = 4600; // temps de la révélation d'une élimination

// compositions recommandées (innocents se calculent tout seuls)
function recommend(n) {
  if (n <= 4) return { imp: 1, mw: 0 };
  if (n <= 7) return { imp: 1, mw: 1 };
  if (n <= 9) return { imp: 2, mw: 1 };
  if (n <= 13) return { imp: 2, mw: 2 };
  return { imp: 3, mw: 2 };
}
// une composition est jouable s'il reste au moins 2 innocents et autant d'innocents que de rôles spéciaux
function compo(s, n) {
  const imp = s.imps, mw = s.mw ? s.mwN : 0, inn = n - imp - mw;
  const ok = imp >= 1 && inn >= 2 && inn >= imp + mw;
  return { imp, mw, inn, ok, why: ok ? '' : inn < 2 ? 'il faut au moins 2 innocents' : 'il faut au moins autant d’innocents que d’imposteurs et de Mr. White réunis' };
}
const isRoles = s => !!(s.mw && s.mwN > 0) || s.imps > 1;

const alive = g => g.order.filter(id => g.alive.includes(id));
const speakers = room => alive(room.g).filter(id => room.players.some(p => p.id === id));
const current = room => { const sp = speakers(room); return sp.length ? sp[room.g.turn % sp.length] : null; };

function start(room, ctx, ps, pair) {
  const s = room.settings, c = compo(s, ps.length);
  if (!c.ok) return `Composition impossible pour ${ps.length} joueurs : ${c.why}.`;
  const ids = shuffle(ps.map(p => p.id)), roles = {};
  ids.forEach((id, i) => { roles[id] = i < c.imp ? 'imp' : i < c.imp + c.mw ? 'mw' : 'inn'; });
  // ordre de passage : aléatoire (par défaut) ou ordre d'arrivée dans le salon
  let order = s.randOrder ? shuffle(ps.map(p => p.id)) : ps.map(p => p.id);
  // protection : Mr. White ne parle pas en premier au premier tour. On décale l'ordre jusqu'au premier joueur
  // qui n'est pas Mr. White : l'ordre reste circulaire et cohérent pour la suite.
  if (s.mwNotFirst && roles[order[0]] === 'mw') { const k = order.findIndex(id => roles[id] !== 'mw'); order = order.slice(k).concat(order.slice(0, k)); }
  room.g = {
    ext: true, pair, roles, order, alive: order.slice(), words: [], turn: 0, cycle: 1, votes: {}, tally: {}, rated: {},
    elim: [], last: null, result: null, show: !!s.showCompo, compo: { inn: c.inn, imp: c.imp, mw: c.mw },
    secret: Object.fromEntries(order.map(id => [id, roles[id] === 'imp' ? pair.imp.w : roles[id] === 'inn' ? pair.civ.w : null])),
    stats: { impLc: 0, impLcWin: 0, mwLc: 0, mwLcWin: 0 }
  };
  room.phase = 'write'; setTimer(room, ctx); ctx.broadcast(room);
  return null;
}

function setTimer(room, ctx) {
  clearTimeout(room.timer); room.deadline = 0;
  const t = room.settings.turnTime, g = room.g;
  if (room.phase === 'last') { const s = room.settings.lcTime; room.deadline = Date.now() + s * 1000; room.timer = setTimeout(() => endLast(room, null, ctx), s * 1000 + 250); return; }
  if (room.phase === 'elim') { room.deadline = 0; room.timer = setTimeout(() => afterElim(room, ctx), HOLD); return; }
  if (!t) return;
  if (room.phase === 'write') { room.deadline = Date.now() + t * 1000; const tok = g.turn + ':' + g.cycle; room.timer = setTimeout(() => { if (g.turn + ':' + g.cycle === tok) submitWord(room, current(room), '…', ctx); }, t * 1000 + 300); }
  else if (room.phase === 'vote') { const v = Math.max(60, t * 2); room.deadline = Date.now() + v * 1000; room.timer = setTimeout(() => finishVote(room, ctx), v * 1000 + 300); }
}

function submitWord(room, pid, text, ctx) {
  const g = room.g;
  if (room.phase !== 'write' || !pid || pid !== current(room)) return;
  const t = clean(text, 30); if (!t) return;
  const sp = speakers(room);
  g.words.push({ pid, text: t, tour: Math.floor(g.turn / Math.max(1, sp.length)) + 1, cycle: g.cycle });
  g.turn++;
  if (g.turn >= sp.length * room.settings.tours) { room.phase = 'vote'; g.votes = {}; }
  setTimer(room, ctx); ctx.broadcast(room);
}

const voters = room => room.players.filter(p => p.online && room.g.alive.includes(p.id));
function checkVotes(room, ctx) {
  if (room.phase !== 'vote') return;
  const v = voters(room);
  if (v.length && v.every(p => room.g.votes[p.id])) finishVote(room, ctx);
}

function finishVote(room, ctx) {
  if (room.phase !== 'vote') return;
  clearTimeout(room.timer);
  const g = room.g, tally = {};
  Object.values(g.votes).forEach(t => { if (g.alive.includes(t)) tally[t] = (tally[t] || 0) + 1; });
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter(id => tally[id] === max);
  g.tally = tally;
  if (max > 0 && top.length === 1) {
    const pid = top[0];
    g.alive = g.alive.filter(id => id !== pid);
    g.elim.push({ pid, role: g.roles[pid], cycle: g.cycle, lc: null });
    g.pending = pid;
  } else g.pending = null; // égalité : personne n'est éliminé
  room.phase = 'elim'; setTimer(room, ctx); ctx.broadcast(room);
}

function afterElim(room, ctx) {
  if (room.phase !== 'elim') return;
  const g = room.g, pid = g.pending, role = pid && g.roles[pid];
  g.pending = null;
  if (pid && (role === 'mw' || (role === 'imp' && room.settings.lc)) && room.players.some(p => p.id === pid)) {
    g.last = { pid, role, guess: null, ok: null, timeout: false, done: false };
    if (role === 'mw') g.stats.mwLc++; else g.stats.impLc++;
    room.phase = 'last'; setTimer(room, ctx); ctx.broadcast(room);
    return;
  }
  if (!checkEnd(room, ctx)) nextCycle(room, ctx);
}

function endLast(room, guess, ctx) {
  const g = room.g, L = g.last;
  if (room.phase !== 'last' || !L || L.done) return;
  L.done = true; clearTimeout(room.timer);
  if (guess == null) { L.timeout = true; L.ok = false; } else { L.guess = guess; L.ok = M.check(guess, g.pair.civ, g.pair.imp); }
  const e = g.elim.find(x => x.pid === L.pid && !x.lc); if (e) e.lc = { guess: L.guess, ok: L.ok, timeout: L.timeout };
  if (L.ok) { if (L.role === 'mw') g.stats.mwLcWin++; else g.stats.impLcWin++; }
  g.lastDone = L; g.last = null;
  // 1 et 2 : une dernière chance réussie gagne tout de suite
  if (L.ok) return end(room, L.role === 'mw' ? 'mw' : 'imp', L.role === 'mw' ? 'lc-mw' : 'lc-imp', L.role === 'mw' ? [L.pid] : null, ctx);
  if (!checkEnd(room, ctx)) nextCycle(room, ctx);
}

function checkEnd(room, ctx) {
  const g = room.g, a = g.alive.filter(id => room.players.some(p => p.id === id));
  const ai = a.filter(id => g.roles[id] === 'imp').length, am = a.filter(id => g.roles[id] === 'mw'), an = a.length - ai - am.length;
  if (!ai && !am.length) return end(room, 'inn', 'all-out', null, ctx);
  if (am.length && a.length <= 2) return end(room, 'mw', 'survive', am, ctx);
  if (ai && ai >= an) return end(room, 'imp', 'parity', null, ctx);
  return false;
}

function nextCycle(room, ctx) {
  const g = room.g;
  g.cycle++; g.turn = 0; g.votes = {}; g.tally = {}; g.lastDone = null;
  room.phase = 'write'; setTimer(room, ctx); ctx.broadcast(room);
}

function end(room, winner, reason, mwWinners, ctx) {
  const g = room.g;
  clearTimeout(room.timer);
  const winners = winner === 'mw' ? mwWinners : g.order.filter(id => g.roles[id] === winner);
  const pts = { inn: 1, imp: 3, mw: 4 }[winner];
  room.players.forEach(p => { if (winners.includes(p.id)) p.score += pts; });
  g.result = {
    ext: true, winner, reason, winners, word: g.pair.civ.w, impWord: g.pair.imp.w,
    roles: g.order.map(id => ({ pid: id, role: g.roles[id], word: g.secret[id], alive: g.alive.includes(id) })),
    elim: g.elim, last: g.lastDone ? { pid: g.lastDone.pid, role: g.lastDone.role, guess: g.lastDone.guess, ok: !!g.lastDone.ok, timeout: g.lastDone.timeout } : null,
    cat: g.pair.catLabel, diff: M.DIFF[g.pair.d] || null, rated: !!g.pair.id, compo: g.compo
  };
  if (g.pair.id) M.record(g.pair.id, {
    winner, impWin: winner === 'imp', caught: g.elim.some(e => e.role === 'imp'), lc: g.stats.impLc > 0, lcWin: g.stats.impLcWin > 0,
    mw: g.compo.mw ? { n: g.compo.mw, lc: g.stats.mwLc, lcWin: g.stats.mwLcWin } : null
  });
  room.phase = 'result'; room.deadline = 0; ctx.broadcast(room);
  return true;
}

function view(room, me) {
  const g = room.g, ph = room.phase, mine = me ? g.roles[me.id] : null;
  const showTally = ph === 'elim' || ph === 'last' || ph === 'result';
  const e = ph === 'elim' ? g.elim.find(x => x.pid === g.pending) || null : null;
  return {
    ext: true, order: g.order, alive: g.alive, cycle: g.cycle, turn: g.turn, words: g.words,
    // chacun ne reçoit que son mot ; Mr. White ne reçoit aucun mot, seulement son rôle.
    // Les imposteurs ignorent qu'ils le sont : aucun rôle n'est envoyé aux innocents et aux imposteurs.
    myWord: me ? g.secret[me.id] || null : null,
    myRole: mine === 'mw' ? 'mw' : null,
    myVote: me ? g.votes[me.id] || null : null,
    voted: ph === 'vote' ? Object.keys(g.votes) : [],
    tally: showTally ? g.tally : null,
    // rôles révélés seulement pour les joueurs éliminés
    elim: g.elim.map(x => ({ pid: x.pid, role: x.role, cycle: x.cycle, lc: x.lc ? { ok: x.lc.ok, timeout: x.lc.timeout, guess: ph === 'result' ? x.lc.guess : null } : null })),
    elimNow: ph === 'elim' ? (e ? { pid: e.pid, role: e.role } : { tie: true }) : null,
    last: ph === 'last' ? { pid: g.last.pid, impId: g.last.pid, role: g.last.role, sent: g.last.guess !== null } : null,
    compo: g.show || ph === 'result' ? g.compo : null,
    result: ph === 'result' ? g.result : null,
    myRate: me ? g.rated[me.id] || null : null,
    theme: g.pair.catLabel, level: M.DIFF[g.pair.d] || null,
    catInfo: ph === 'result' ? M.countBy() : null
  };
}

const events = {
  word(room, me, text, ctx) { submitWord(room, me.id, text, ctx); },
  vote(room, me, target, ctx) {
    const g = room.g;
    if (room.phase !== 'vote' || g.votes[me.id] || target === me.id || !g.alive.includes(me.id) || !g.alive.includes(target)) return;
    g.votes[me.id] = target; ctx.broadcast(room); checkVotes(room, ctx);
  },
  guess(room, me, text, ctx) {
    const g = room.g;
    if (room.phase !== 'last' || !g.last || me.id !== g.last.pid) return;
    const t = clean(text, 40); if (!t) return;
    endLast(room, t, ctx);
  }
};

function leave(room, p, ctx) {
  const g = room.g; if (!g || room.phase === 'result') return;
  if (room.phase === 'last' && g.last && g.last.pid === p.id) return endLast(room, null, ctx);
  if (g.alive.includes(p.id)) {
    const wasCur = room.phase === 'write' && current(room) === p.id;
    g.alive = g.alive.filter(id => id !== p.id);
    g.elim.push({ pid: p.id, role: g.roles[p.id], cycle: g.cycle, lc: null, left: true });
    if (room.phase === 'write' || room.phase === 'vote') { if (checkEnd(room, ctx)) return; }
    if (wasCur) { setTimer(room, ctx); ctx.broadcast(room); }
  }
  checkVotes(room, ctx);
}
function offline(room, p, ctx) {
  checkVotes(room, ctx);
  setTimeout(() => { if (!p.online && room.g && room.g.ext && room.phase === 'write' && current(room) === p.id) submitWord(room, p.id, '…', ctx); }, 20000);
}

module.exports = { recommend, compo, isRoles, start, view, events, leave, offline, ROLE };
