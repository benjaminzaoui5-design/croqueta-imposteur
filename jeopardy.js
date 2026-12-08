// Jeu : Jeopardy (un animateur, les autres buzzent) — plateau aléatoire ou plateaux de la commu (JeopardyLabs)
const { JEOPARDY } = require('./questions');
const { BOARDS } = require('./boards');
const jlabs = require('./jlabs');
const { rnd, shuffle, clean } = require('./util');
const store = require('./store');
const E = require('./qengine');
const studio = require('./studio');
const VALUES = [100, 200, 300, 400, 500];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const colorOf = n => n === 0 ? 'vert' : RED.has(n) ? 'rouge' : 'noir';

const contestants = room => room.players.filter(p => p.id !== room.hostId);
const value = room => room.g.cur.dd ? room.g.cur.wager : (room.g.cur.val || room.g.values[room.g.cur.i]);
const userBoards = () => store.get().boards || [];
const allBoards = () => [...BOARDS, ...userBoards()];
// parties prêtes à jouer construites depuis la banque commune de questions
const BANK = [
  ['bank:mix', 'Banque Croqueta : 6 thèmes au hasard', null],
  ['bank:culture', 'Banque : culture générale', ['cg', 'hist', 'geo', 'sci', 'france', 'cgdur']],
  ['bank:pop', 'Banque : pop culture', ['cine', 'disney', 'marvel', 'musique', 'jv', 'rapfr']],
  ['bank:sport', 'Banque : sport et jeux', ['foot', 'sport', 'jv', 'soiree', 'insolite', 'cg']],
  ['bank:decennies', 'Banque : années 90, 2000, 2010', ['y90', 'y2000', 'y2010', 'actu', 'marques', 'musique']],
  ['bank:famille', 'Banque : spécial famille', ['famille', 'disney', 'insolite', 'geo', 'sci', 'gastro']],
  ['bank:soiree', 'Banque : soirée entre amis', ['soiree', 'rapfr', 'cine', 'gastro', 'insolite', 'jv']],
  ['bank:eco', 'Banque : entreprises et finance', ['eco', 'marques', 'actu', 'france', 'hist', 'cgdur']]
];
const findBoard = id => allBoards().find(b => b.id === id);
const hostToken = room => { const h = room.players.find(p => p.id === room.hostId); return h ? h.token : ''; };

function toReveal(room, ctx) {
  const g = room.g; clearTimeout(room.timer); room.deadline = 0;
  g.used[g.cur.c][g.cur.i] = true;
  room.phase = 'reveal'; ctx.broadcast(room);
}

// temps pour buzzer (réglage « temps de réponse ») : sans buzz, la réponse est révélée
function armTimer(room, ctx) {
  const g = room.g; if (!g.time) return;
  clearTimeout(room.timer); room.deadline = Date.now() + g.time * 1000;
  room.timer = setTimeout(() => { if (room.g === g && room.phase === 'question') toReveal(room, ctx); }, g.time * 1000);
}
function endBoard(room, ctx) {
  const g = room.g; g.cur = null; g.buzzer = null; g.bet = null;
  const cs = contestants(room).filter(p => p.online);
  if (g.final && !g.fin && cs.length) {
    g.fin = { bets: {}, ans: {}, judged: {} };
    room.phase = 'finalbet'; clearTimeout(room.timer); room.deadline = Date.now() + 45000;
    room.timer = setTimeout(() => { if (room.g === g && room.phase === 'finalbet') { cs.forEach(p => { if (g.fin.bets[p.id] === undefined) g.fin.bets[p.id] = 0; }); startFinalQ(room, ctx); } }, 45000);
    return ctx.broadcast(room);
  }
  room.phase = 'result'; ctx.broadcast(room);
}
function startFinalQ(room, ctx) {
  const g = room.g; clearTimeout(room.timer);
  room.phase = 'finalq'; room.deadline = Date.now() + 40000;
  room.timer = setTimeout(() => { if (room.g === g && room.phase === 'finalq') { room.phase = 'finalrev'; room.deadline = 0; ctx.broadcast(room); } }, 40000);
  ctx.broadcast(room);
}
const TEAM_IDS = ['A', 'B', 'C', 'D'];
function teamsOf(room) {
  const t = room.teams || (room.teams = {}), n = room.settings.teams || 0, ids = TEAM_IDS.slice(0, n), cs = contestants(room);
  cs.forEach(p => { if (!ids.includes(t[p.id])) t[p.id] = null; });
  cs.filter(p => !t[p.id]).forEach(p => { const c = ids.map(k => cs.filter(x => t[x.id] === k).length); t[p.id] = ids[c.indexOf(Math.min(...c))]; });
  return { ...t };
}
function teamScores(room) { const g = room.g, o = {}; g.teamIds.forEach(k => { o[k] = 0; }); room.players.forEach(p => { if (g.teams[p.id]) o[g.teams[p.id]] += p.score; }); return o; }

// Nettoie un plateau importé avant de le garder
function tidy(b) {
  const url = u => typeof u === 'string' && /^https:\/\/\S{4,600}$/.test(u);
  return {
    name: clean(b.name, 60) || 'Plateau',
    cats: b.cats.slice(0, 6).map(c => ({
      name: clean(c.name, 50) || 'Thème',
      qs: c.qs.slice(0, 5).map(q => ({ q: String(q.q || '').slice(0, 600), a: String(q.a || '').slice(0, 600), qi: (q.qi || []).filter(url).slice(0, 3), ai: (q.ai || []).filter(url).slice(0, 3) }))
    }))
  };
}

module.exports = {
  name: 'Jeopardy', min: 3,
  defaults: () => ({ themes: 5, board: 'random', casino: 1, dd: 0, final: 0, time: 0, teams: 0 }),
  cats: Object.keys(JEOPARDY),
  boards: room => {
    const packs = room ? studio.listFor(hostToken(room), 'jeopardy').map(p => ({ id: 'pack:' + p.id, name: p.title, cats: [], pack: true })) : [];
    const cur = room && /^pack:/.test(room.settings.board) && !packs.some(p => p.id === room.settings.board) ? [{ id: room.settings.board, name: studio.title(room.settings.board.slice(5)) || 'Création partagée', cats: [], pack: true }] : [];
    return [...packs, ...cur, ...BANK.map(([id, name, th]) => ({ id, name, cats: th ? th.map(t => E.THEME_NAME[t]) : ['6 thèmes tirés au hasard'], bank: true })), ...allBoards().map(b => ({ id: b.id, name: b.name, cats: b.cats.map(c => c.name), mine: !BOARDS.includes(b) }))];
  },
  settings(room, s) {
    const st = room.settings;
    if ([3, 4, 5, 6].includes(s.themes)) st.themes = s.themes;
    if ([0, 1, 2].includes(s.casino)) st.casino = s.casino;
    if ([0, 1, 2].includes(s.dd)) st.dd = s.dd;
    if ([0, 1].includes(s.final)) st.final = s.final;
    if ([0, 15, 30, 45, 60].includes(s.time)) st.time = s.time;
    if ([0, 2, 3, 4].includes(s.teams)) { st.teams = s.teams; room.teams = {}; }
    if (typeof s.board === 'string') {
      if (s.board === 'random' || findBoard(s.board) || BANK.some(b => b[0] === s.board)) st.board = s.board;
      else if (/^pack:/.test(s.board) && studio.usable(s.board.slice(5), hostToken(room), 'jeopardy')) st.board = s.board;
    }
  },
  start(room, ctx) {
    const cs = contestants(room).filter(p => p.online);
    if (cs.length < 2) return "Il faut l'animateur (l'hôte) et au moins 2 joueurs.";
    const st = room.settings;
    const board = st.board !== 'random' && findBoard(st.board);
    const bankDef = BANK.find(b => b[0] === st.board);
    const pack = /^pack:/.test(st.board) ? studio.jeopardyPack(st.board.slice(5)) : null;
    if (/^pack:/.test(st.board) && !pack) return 'Cette création est introuvable.';
    let cats, qs, casino = [], values = VALUES, name = null, jset = null;
    if (pack) {
      cats = pack.cats.map(c => c.name); qs = pack.cats.map(c => c.qs); values = pack.values; name = pack.name; jset = pack.jset;
      studio.played(st.board.slice(5));
    } else if (bankDef) {
      const th = bankDef[2] || shuffle(E.THEMES.map(t => t[0])).slice(0, 6);
      const b = E.jeopardyFromBank(th.slice(0, Math.max(3, Math.min(6, bankDef[2] ? 6 : st.themes))));
      cats = b.cats; qs = b.grid.map(col => col.map(x => ({ q: x.q, a: x.ans + (x.a.split('|').length > 1 ? ' (ou ' + x.a.split('|').slice(1, 3).join(', ') + ')' : ''), qi: [], ai: [] }))); name = bankDef[1];
    } else if (board) {
      cats = board.cats.map(c => c.name);
      qs = board.cats.map(c => c.qs);
    } else {
      cats = shuffle(Object.keys(JEOPARDY)).slice(0, room.settings.themes);
      room.jUsed = room.jUsed || new Set();
      // pour chaque thème et chaque valeur, une question pas encore jouée dans ce salon
      qs = cats.map(c => VALUES.map((_, i) => {
        let cand = JEOPARDY[c].map((x, k) => ({ x, k })).filter(o => o.k % 5 === i);
        const ok = cand.filter(o => !store.disabled('jeopardy', c + '#' + o.k)); if (ok.length) cand = ok;
        let pool = cand.filter(o => !room.jUsed.has(c + '#' + o.k));
        if (!pool.length) { cand.forEach(o => room.jUsed.delete(c + '#' + o.k)); pool = cand; }
        const pick = pool[rnd(pool.length)]; room.jUsed.add(c + '#' + pick.k);
        return { q: pick.x[0], a: pick.x[1], qi: [], ai: [] };
      }));
      // cases Casino cachées (jamais sur la ligne à 100)
      const spots = shuffle(cats.flatMap((_, c) => [1, 2, 3, 4].map(i => c + ':' + i)));
      casino = spots.slice(0, room.settings.casino);
    }
    room.players.forEach(p => { p.score = 0; });
    // cases vides d'une création : déjà « jouées »
    const used = cats.map((_, c) => values.map((_, i) => !(qs[c] && qs[c][i] && qs[c][i].q)));
    // Daily Double : case cachée où celui qui a la main mise ses points
    const free = shuffle(cats.flatMap((_, c) => values.map((_, i) => c + ':' + i)).filter(k => { const [c, i] = k.split(':').map(Number); return !used[c][i] && i > 0 && !casino.includes(k); }));
    const ddN = jset ? jset.dd : st.dd;
    const final = jset ? jset.final : st.final ? (() => { const q = E.pickQ({ themes: ['cgdur', 'hist', 'geo'], diff: 3 }); return q && { cat: E.THEME_NAME[q.theme], q: q.q, a: q.a, alt: q.alt }; })() : null;
    const teams = st.teams ? teamsOf(room) : null;
    room.g = {
      board: name || (board ? board.name : null), cats, qs, values, casino, dd: free.slice(0, ddN), used, final, time: jset ? jset.time : st.time,
      teams, teamIds: teams ? TEAM_IDS.slice(0, st.teams) : null,
      controller: cs[rnd(cs.length)].id, cur: null, buzzer: null, failed: [], proposal: '', lastOk: null, bet: null, fin: null
    };
    room.phase = 'board'; ctx.broadcast(room);
  },
  view(room, me) {
    const g = room.g; if (!g) return room.settings.teams ? { teams: teamsOf(room), teamIds: TEAM_IDS.slice(0, room.settings.teams) } : {};
    const host = me && me.id === room.hostId;
    let cur = null;
    if (g.cur) {
      const x = g.qs[g.cur.c][g.cur.i];
      cur = { cat: g.cats[g.cur.c], value: g.cur.val || g.values[g.cur.i], casino: !!g.cur.casino, dd: !!g.cur.dd, wager: g.cur.wager || 0 };
      if (!g.cur.casino && !(g.cur.dd && room.phase === 'dd')) {
        cur.q = x.q; cur.qi = x.qi; cur.hint = x.hint || ''; cur.media = x.media && !(x.qi || []).length ? x.media : '';
        if (host || room.phase === 'reveal') { cur.a = x.a; cur.ai = x.ai; }
      }
    }
    let fin = null;
    if (g.fin) {
      fin = { cat: g.final.cat, bets: Object.keys(g.fin.bets), answered: Object.keys(g.fin.ans), judged: g.fin.judged, myBet: me ? g.fin.bets[me.id] : null, myAns: me ? g.fin.ans[me.id] || '' : '' };
      if (room.phase !== 'finalbet') fin.q = g.final.q;
      if (host || room.phase === 'finalrev' || room.phase === 'result') { fin.a = g.final.a; fin.all = Object.fromEntries(Object.keys(g.fin.bets).map(id => [id, { bet: g.fin.bets[id], ans: g.fin.ans[id] || '', ok: g.fin.judged[id] }])); }
    }
    return { board: g.board, cats: g.cats, values: g.values, used: g.used, controller: g.controller, cur, buzzer: g.buzzer, failed: g.failed, proposal: g.proposal, lastOk: g.lastOk, bet: g.bet, fin, hasFinal: !!g.final, teams: g.teams, teamIds: g.teamIds, teamScores: g.teams ? teamScores(room) : null, ddCount: g.dd.length };
  },
  events: {
    pick(room, me, d, ctx) {
      const g = room.g;
      if (room.phase !== 'board' || (me.id !== room.hostId && me.id !== g.controller) || !d) return;
      const c = d.c | 0, i = d.i | 0;
      if (!g.used[c] || g.used[c][i] !== false) return;
      const k = c + ':' + i;
      g.cur = { c, i, casino: g.casino.includes(k), dd: g.dd.includes(k), val: (g.qs[c][i] && g.qs[c][i].value) || 0 }; g.buzzer = null; g.failed = []; g.proposal = ''; g.lastOk = null; g.bet = null;
      if (g.cur.dd) { room.phase = 'dd'; return ctx.broadcast(room); }
      room.phase = g.cur.casino ? 'casino' : 'question';
      if (room.phase === 'question') armTimer(room, ctx);
      ctx.broadcast(room);
    },
    // Case Casino : celui qui a la main mise sur rouge, noir ou le 0 vert
    bet(room, me, d, ctx) {
      const g = room.g;
      if (room.phase !== 'casino' || g.bet || me.id !== g.controller || !d) return;
      const p = room.players.find(x => x.id === me.id); if (!p) return;
      const max = Math.max(500, p.score);
      const amount = Math.min(max, Math.max(100, Math.round((+d.amount || 0) / 100) * 100));
      if (!['rouge', 'noir', 'vert'].includes(d.on)) return;
      const n = rnd(37), win = colorOf(n) === d.on;
      const gain = win ? (d.on === 'vert' ? amount * 10 : amount) : -amount;
      g.bet = { pid: me.id, on: d.on, amount, n, color: colorOf(n), gain, done: false };
      ctx.broadcast(room);
      clearTimeout(room.timer);
      room.timer = setTimeout(() => {
        if (room.g !== g || !g.bet) return;
        p.score += gain; g.bet.done = true; if (win) g.lastOk = me.id;
        toReveal(room, ctx);
      }, 5200);
    },
    buzz(room, me, _, ctx) {
      const g = room.g;
      if (room.phase !== 'question' || me.id === room.hostId || g.failed.includes(me.id)) return;
      if (g.cur.dd && me.id !== g.controller) return;
      if (g.teams && g.failed.some(id => g.teams[id] === g.teams[me.id])) return;
      clearTimeout(room.timer); room.deadline = 0;
      g.buzzer = me.id; g.proposal = ''; room.phase = 'answer'; ctx.broadcast(room);
    },
    // Daily Double : celui qui a la main fixe sa mise, puis répond seul
    wager(room, me, amount, ctx) {
      const g = room.g;
      if (room.phase !== 'dd' || me.id !== g.controller) return;
      const p = room.players.find(x => x.id === me.id), max = Math.max(p ? p.score : 0, Math.max(...g.values));
      g.cur.wager = Math.max(5, Math.min(max, Math.round(+amount || 0)));
      g.buzzer = me.id; g.proposal = ''; room.phase = 'answer'; ctx.broadcast(room);
    },
    // Final Jeopardy : mises secrètes, réponses écrites, validation par l'animateur
    finalbet(room, me, amount, ctx) {
      const g = room.g; if (room.phase !== 'finalbet' || me.id === room.hostId) return;
      const p = room.players.find(x => x.id === me.id); if (!p) return;
      g.fin.bets[me.id] = Math.max(0, Math.min(Math.max(0, p.score), Math.round(+amount || 0)));
      const cs = contestants(room).filter(x => x.online);
      if (cs.every(x => g.fin.bets[x.id] !== undefined)) startFinalQ(room, ctx); else ctx.broadcast(room);
    },
    finalans(room, me, text, ctx) {
      const g = room.g; if (room.phase !== 'finalq' || me.id === room.hostId || g.fin.bets[me.id] === undefined) return;
      g.fin.ans[me.id] = clean(text, 80); ctx.broadcast(room);
    },
    finaljudge(room, me, d, ctx) {
      const g = room.g; if (room.phase !== 'finalrev' || me.id !== room.hostId || !d) return;
      if (g.fin.bets[d.id] === undefined || g.fin.judged[d.id] !== undefined) return;
      g.fin.judged[d.id] = !!d.ok;
      const p = room.players.find(x => x.id === d.id); if (p) p.score += (d.ok ? 1 : -1) * g.fin.bets[d.id];
      if (Object.keys(g.fin.bets).every(id => g.fin.judged[id] !== undefined)) { room.phase = 'result'; }
      ctx.broadcast(room);
    },
    team(room, me, t) {
      if (room.phase !== 'lobby' || !room.settings.teams || me.id === room.hostId) return;
      if (!TEAM_IDS.slice(0, room.settings.teams).includes(t)) return;
      teamsOf(room)[me.id] = t;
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
        if (g.cur.dd) return toReveal(room, ctx);
        const left = contestants(room).filter(x => x.online && !g.failed.includes(x.id) && !(g.teams && g.failed.some(f => g.teams[f] === g.teams[x.id])));
        if (!left.length) toReveal(room, ctx); else { room.phase = 'question'; armTimer(room, ctx); ctx.broadcast(room); }
      }
    },
    // L'animateur corrige les points à la main (casino, "à X près", bonus…)
    adjust(room, me, d, ctx) {
      if (me.id !== room.hostId || !room.g || !d || ['lobby', 'result'].includes(room.phase)) return;
      const p = room.players.find(x => x.id === d.id && x.id !== room.hostId);
      const n = Math.round(+d.d || 0);
      if (!p || !n || Math.abs(n) > 5000) return;
      p.score += n; ctx.broadcast(room);
    },
    pass(room, me, _, ctx) {
      if (me.id !== room.hostId || !['question', 'answer', 'casino', 'dd'].includes(room.phase)) return;
      if (room.phase === 'casino' && room.g.bet) return;
      toReveal(room, ctx);
    },
    next(room, me, _, ctx) {
      if (me.id !== room.hostId || room.phase !== 'reveal') return;
      const g = room.g; g.cur = null; g.buzzer = null; g.bet = null;
      if (g.used.every(col => col.every(Boolean))) return endBoard(room, ctx);
      room.phase = 'board';
      ctx.broadcast(room);
    },
    endgame(room, me, _, ctx) { if (me.id === room.hostId && ['board', 'reveal'].includes(room.phase)) endBoard(room, ctx); },
    finalskip(room, me, _, ctx) { if (me.id === room.hostId && ['finalbet', 'finalq', 'finalrev'].includes(room.phase)) { clearTimeout(room.timer); room.deadline = 0; room.phase = 'result'; ctx.broadcast(room); } },
    // Import d'un plateau JeopardyLabs par l'hôte, depuis le salon
    async jimport(room, me, link, ctx) {
      if (me.id !== room.hostId || room.phase !== 'lobby' || room.importing) return;
      room.importing = true;
      try {
        const b = tidy(await jlabs.fromUrl(link));
        const slug = String(link).match(/jeopardylabs\.com\/(?:play|edit|print)\/([a-z0-9-]+)/i)[1].toLowerCase();
        const d = store.get(); d.boards = (d.boards || []).filter(x => x.id !== 'u-' + slug);
        d.boards.push({ id: 'u-' + slug, ...b }); if (d.boards.length > 40) d.boards.shift();
        store.save();
        room.settings.board = 'u-' + slug;
        ctx.emitTo(me, 'toast', 'Plateau « ' + b.name + ' » importé !');
      } catch (e) {
        ctx.emitTo(me, 'errorMsg', e.name === 'AbortError' ? 'JeopardyLabs ne répond pas, réessaie.' : (e.message || 'Import impossible.'));
      } finally { room.importing = false; ctx.broadcast(room); }
    }
  },
  leave(room, p, ctx) {
    const g = room.g; if (!g) return;
    if (g.controller === p.id && !(room.phase === 'casino' && g.bet)) { const c = contestants(room).find(x => x.online); if (c) g.controller = c.id; }
    if (room.phase === 'answer' && g.buzzer === p.id) { g.buzzer = null; room.phase = 'question'; }
  },
  offline(room, p, ctx) { module.exports.leave(room, p, ctx); }
};
