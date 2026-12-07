// Jeu : Jeopardy (un animateur, les autres buzzent) — plateau aléatoire ou plateaux de la commu (JeopardyLabs)
const { JEOPARDY } = require('./questions');
const { BOARDS } = require('./boards');
const jlabs = require('./jlabs');
const { rnd, shuffle, clean } = require('./util');
const store = require('./store');
const VALUES = [100, 200, 300, 400, 500];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const colorOf = n => n === 0 ? 'vert' : RED.has(n) ? 'rouge' : 'noir';

const contestants = room => room.players.filter(p => p.id !== room.hostId);
const value = room => VALUES[room.g.cur.i];
const userBoards = () => store.get().boards || [];
const allBoards = () => [...BOARDS, ...userBoards()];
const findBoard = id => allBoards().find(b => b.id === id);

function toReveal(room, ctx) {
  const g = room.g;
  g.used[g.cur.c][g.cur.i] = true;
  room.phase = 'reveal'; ctx.broadcast(room);
}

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
  defaults: () => ({ themes: 5, board: 'random', casino: 1 }),
  cats: Object.keys(JEOPARDY),
  boards: () => allBoards().map(b => ({ id: b.id, name: b.name, cats: b.cats.map(c => c.name), mine: !BOARDS.includes(b) })),
  settings(room, s) {
    if ([3, 4, 5, 6].includes(s.themes)) room.settings.themes = s.themes;
    if ([0, 1, 2].includes(s.casino)) room.settings.casino = s.casino;
    if (typeof s.board === 'string' && (s.board === 'random' || findBoard(s.board))) room.settings.board = s.board;
  },
  start(room, ctx) {
    const cs = contestants(room).filter(p => p.online);
    if (cs.length < 2) return "Il faut l'animateur (l'hôte) et au moins 2 joueurs.";
    const board = room.settings.board !== 'random' && findBoard(room.settings.board);
    let cats, qs, casino = [];
    if (board) {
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
    room.g = {
      board: board ? board.name : null, cats, qs, casino, used: cats.map(() => VALUES.map(() => false)),
      controller: cs[rnd(cs.length)].id, cur: null, buzzer: null, failed: [], proposal: '', lastOk: null, bet: null
    };
    room.phase = 'board'; ctx.broadcast(room);
  },
  view(room, me) {
    const g = room.g; if (!g) return {};
    const host = me && me.id === room.hostId;
    let cur = null;
    if (g.cur) {
      const x = g.qs[g.cur.c][g.cur.i];
      cur = { cat: g.cats[g.cur.c], value: VALUES[g.cur.i], casino: !!g.cur.casino };
      if (!g.cur.casino) {
        cur.q = x.q; cur.qi = x.qi;
        if (host || room.phase === 'reveal') { cur.a = x.a; cur.ai = x.ai; }
      }
    }
    return { board: g.board, cats: g.cats, values: VALUES, used: g.used, controller: g.controller, cur, buzzer: g.buzzer, failed: g.failed, proposal: g.proposal, lastOk: g.lastOk, bet: g.bet };
  },
  events: {
    pick(room, me, d, ctx) {
      const g = room.g;
      if (room.phase !== 'board' || (me.id !== room.hostId && me.id !== g.controller) || !d) return;
      const c = d.c | 0, i = d.i | 0;
      if (!g.used[c] || g.used[c][i] !== false) return;
      g.cur = { c, i, casino: g.casino.includes(c + ':' + i) }; g.buzzer = null; g.failed = []; g.proposal = ''; g.lastOk = null; g.bet = null;
      room.phase = g.cur.casino ? 'casino' : 'question'; ctx.broadcast(room);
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
    // L'animateur corrige les points à la main (casino, "à X près", bonus…)
    adjust(room, me, d, ctx) {
      if (me.id !== room.hostId || !room.g || !d || ['lobby', 'result'].includes(room.phase)) return;
      const p = room.players.find(x => x.id === d.id && x.id !== room.hostId);
      const n = Math.round(+d.d || 0);
      if (!p || !n || Math.abs(n) > 5000) return;
      p.score += n; ctx.broadcast(room);
    },
    pass(room, me, _, ctx) {
      if (me.id !== room.hostId || !['question', 'answer', 'casino'].includes(room.phase)) return;
      if (room.phase === 'casino' && room.g.bet) return;
      toReveal(room, ctx);
    },
    next(room, me, _, ctx) {
      if (me.id !== room.hostId || room.phase !== 'reveal') return;
      const g = room.g; g.cur = null; g.buzzer = null; g.bet = null;
      room.phase = g.used.every(col => col.every(Boolean)) ? 'result' : 'board';
      ctx.broadcast(room);
    },
    endgame(room, me, _, ctx) { if (me.id === room.hostId && ['board', 'reveal'].includes(room.phase)) { room.phase = 'result'; ctx.broadcast(room); } },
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
