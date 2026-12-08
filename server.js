// La Croqueta — serveur de jeux en ligne (L'Imposteur, Jeopardy, Blind test, Quiz rapidité) + page admin
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { rnd, clean } = require('./util');

const store = require('./store');
const daily = require('./daily');
const GAMES = { imposteur: require('./imposteur'), jeopardy: require('./jeopardy'), blindtest: require('./blindtest'), quiz: require('./quiz'), langue: require('./langue'), qpuc: require('./qpuc') };
const qengine = require('./qengine');
const studio = require('./studio');
const ai = require('./ai');
const lg = require('./lg');

const app = express();
app.get(['/', '/index.html'], (_, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/dishes.js', (_, res) => res.type('application/javascript').sendFile(path.join(__dirname, 'dishes.js')));
app.get('/rappers.js', (_, res) => res.type('application/javascript').sendFile(path.join(__dirname, 'rappers.js')));
// fichiers de l'interface (liste fermée : aucun autre fichier du dépôt n'est servi)
const CLIENT = new Set(['morph.js', 'audio.js', 'sons.js', 'app.css', 'games.css', 'art.js', 'core.js', 'boot.js', 'g-imposteur.js', 'g-jeopardy.js', 'g-blindtest.js', 'g-quiz.js', 'g-foodle.js', 'g-rapdle.js', 'g-langue.js', 'g-qpuc.js', 'g-studio.js', 'studio.css', 'qimport.js']);
const DOWNLOADS = { 'modele-qpuc.xlsx': 'xlsx', 'modele-jeopardy.xlsx': 'xlsx', 'modele-qpuc.csv': 'csv', 'modele-jeopardy.csv': 'csv', 'modele-qpuc.docx': 'docx', 'modele-jeopardy.docx': 'docx', 'modele-qpuc.json': 'json', 'modele-jeopardy.json': 'json' };
app.get('/modeles/:f', (req, res, next) => {
  const k = DOWNLOADS[req.params.f]; if (!k) return next();
  res.type(k === 'csv' ? 'text/csv; charset=utf-8' : k).attachment(req.params.f).sendFile(path.join(__dirname, req.params.f), e => e && next());
});
app.get('/:f', (req, res, next) => {
  if (!CLIENT.has(req.params.f)) return next();
  res.set('Cache-Control', 'no-cache');
  res.type(req.params.f.endsWith('.css') ? 'text/css' : 'application/javascript').sendFile(path.join(__dirname, req.params.f), e => e && next());
});
app.get('/health', (_, res) => res.send('ok'));
app.get('/api/qbank', (_, res) => res.json(qengine.stats()));
// accueil : joueurs en ligne, salons publics en attente, jeux populaires
const PLAYS = {};
const plays = () => { const d = store.get(); d.stats = d.stats || {}; d.stats.plays = d.stats.plays || {}; return d.stats.plays; };
const countPlay = g => { const p = plays(); p[g] = (p[g] || 0) + 1; PLAYS.dirty = true; };
setInterval(() => { if (PLAYS.dirty) { PLAYS.dirty = false; store.save(); } }, 15 * 60000).unref();
app.get('/api/perf', (_, res) => res.json({ ...PERF, rooms: rooms.size, mem: Math.round(process.memoryUsage().rss / 1048576) }));
app.get('/api/live', (_, res) => {
  const list = [...rooms.values()];
  const byGame = {}; list.forEach(r => { byGame[r.game] = (byGame[r.game] || 0) + 1; });
  const p = plays(), popular = Object.entries(p).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]);
  res.json({
    online: io.engine.clientsCount,
    roomCount: list.length, rooms: byGame, popular,
    publicRooms: list.filter(r => r.isPublic && r.phase === 'lobby' && r.players.some(x => x.online)).slice(0, 12).map(r => {
      const h = r.players.find(x => x.id === r.hostId) || r.players[0];
      return { code: r.code, game: r.game, players: r.players.length, max: GAMES[r.game].max || MAX_PLAYERS, host: h ? h.name : '?', avatar: h ? h.avatar : null };
    })
  });
});
app.post('/api/hit', express.json({ limit: '2kb' }), (req, res) => { const g = req.body && req.body.game; if (['foodle', 'rapdle', 'langue'].includes(g)) countPlay(g); res.json({ ok: true }); });
app.get('/api/daily', (_, res) => res.json(daily.todayOverrides()));
app.use('/sons', express.static(path.join(__dirname, 'sons'), { maxAge: '365d', immutable: true, fallthrough: false, extensions: false }));
app.get('/admin', (_, res) => res.sendFile(path.join(__dirname, 'admin.html')));
const jsonSmall = express.json({ limit: '64kb' }), jsonBig = express.json({ limit: '5mb' });
app.use((req, res, next) => (req.path === '/api/admin/lg/clip' || /^\/api\/studio\/(save|sync|ai)$/.test(req.path) ? jsonBig : jsonSmall)(req, res, next));

// ---------- Devine la langue (solo) ----------
const hits = new Map();
const limit = (req, res, next) => {
  const k = req.ip + req.path, now = Date.now(), h = (hits.get(k) || []).filter(t => now - t < 60000);
  if (h.length >= 40) return res.status(429).json({ error: 'Trop de requêtes, patiente un peu.' });
  h.push(now); hits.set(k, h); next();
};
const api = fn => async (req, res) => { try { res.json(await fn(req.body || {}, req)); } catch (e) { res.status(e.code && e.code >= 400 && e.code < 600 ? e.code : 400).json({ error: e.message || 'Erreur' }); } };
const limitN = (n, ms = 60000) => (req, res, next) => {
  const k = req.ip + '|' + req.path + '|' + n, now = Date.now(), h = (hits.get(k) || []).filter(t => now - t < ms);
  if (h.length >= n) return res.status(429).json({ error: 'Trop de requêtes, patiente un peu.' });
  h.push(now); hits.set(k, h); next();
};
// ---------- Croqueta Studio ----------
const tok = b => String(b.t || b.token || '').slice(0, 60);
app.post('/api/studio/mine', limitN(60), api(b => ({ list: studio.mine(tok(b)), status: studio.status(), ai: ai.status(studio.hash(tok(b))) })));
app.post('/api/studio/lib', limitN(60), api(b => ({ list: studio.library(b, tok(b)) })));
app.post('/api/studio/get', limitN(120), api(b => { const c = studio.get(String(b.id || ''), tok(b)); if (!c) throw new Error('Création introuvable ou privée.'); return c; }));
app.post('/api/studio/save', limitN(150), api(b => studio.save(tok(b), b.c, b.name)));
app.post('/api/studio/sync', limitN(10), api(b => ({ restored: studio.sync(tok(b), b.items, b.name) })));
app.post('/api/studio/del', limitN(30), api(b => ({ ok: studio.del(tok(b), String(b.id || '')) })));
app.post('/api/studio/dup', limitN(20), api(b => studio.dup(tok(b), String(b.id || ''), b.name)));
app.post('/api/studio/rate', limitN(30), api(b => studio.rate(tok(b), String(b.id || ''), b.stars)));
app.post('/api/studio/report', limitN(10), api(b => ({ ok: studio.report(tok(b), String(b.id || ''), b.reason) })));
app.post('/api/studio/fav', limitN(60), api(b => ({ ok: studio.fav(tok(b), String(b.id || ''), !!b.on) })));
app.post('/api/studio/ai', limitN(6), api(b => ai.generate(studio.hash(tok(b)), b)));
app.get('/api/studio/presets', (_, res) => res.json({ themes: qengine.stats().themes, jeopardy: GAMES.jeopardy.boards() }));
app.get('/lg/a/:t', lg.serveAudio);
app.post('/api/lg/start', limit, api(async b => { const r = await lg.soloStart(b); countPlay('langue'); return r; }));
app.post('/api/lg/go', api(b => lg.soloGo(b)));
app.post('/api/lg/answer', api(b => lg.soloAnswer(b)));
app.post('/api/lg/next', limit, api(b => lg.soloNext(b)));
app.post('/api/lg/profile', api(b => lg.profile(lg.pidOf(b.token))));
app.post('/api/lg/board', api(b => lg.board(['day', 'week', 'all'].includes(b.period) ? b.period : 'day', lg.MODES[b.mode] ? b.mode : 'facile', b.token ? lg.pidOf(b.token) : null)));
app.get('/api/lg/info', (_, res) => res.json({ modes: Object.fromEntries(Object.entries(lg.MODES).map(([k, v]) => [k, { label: v.label, choices: v.choices, rounds: v.rounds === Infinity ? null : v.rounds, lives: v.lives || null }])), count: lg.playableLangs().length, today: lg.dayKey() }));

// ---------- Page admin ----------
const { TRACKS } = require('./tracks');
const { JEOPARDY } = require('./questions');
const { QUIZ } = require('./quizq');
const impMots = require('./imposteur-mots');
let failedAt = 0;
function auth(req, res, next) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return res.status(503).json({ error: 'Mot de passe admin non configuré (variable ADMIN_PASSWORD sur Render).' });
  if (Date.now() - failedAt < 1500) return res.status(429).json({ error: 'Patiente une seconde.' });
  if (req.get('x-admin-password') !== pw) { failedAt = Date.now(); return res.status(401).json({ error: 'Mot de passe incorrect.' }); }
  next();
}
function liveRooms() {
  return [...rooms.values()].map(r => ({
    code: r.code, game: r.game, phase: r.phase,
    players: r.players.map(p => ({ id: p.id, name: p.name, score: p.score, online: p.online })),
    rejects: r.game === 'blindtest' ? GAMES.blindtest.rejects(r).map(x => ({ id: x.id, name: x.name, text: x.text, music: x.music, title: x.title, artist: x.artist })) : []
  }));
}
app.get('/api/admin/state', auth, (_, res) => {
  const today = daily.parisDay();
  const days = [];
  for (let n = today - 3; n <= today + 14; n++) days.push({ num: n, date: daily.dateOf(n), today: n === today, games: Object.fromEntries(daily.GAMES.map(g => [g, { computed: daily.computed(g, n), override: daily.override(g, n) }])) });
  res.json({
    status: store.status(), configured: store.configured(), days,
    dishes: daily.DISHES.map(d => d[0]), rappers: Object.fromEntries(Object.entries(daily.POOLS).map(([k, p]) => [k, p.list.map(r => r[0])])),
    tracks: Object.entries(TRACKS).flatMap(([cat, l]) => l.map(t => ({ cat, q: t[0], title: t[1], artist: t[2] || null }))),
    jeopardy: Object.entries(JEOPARDY).flatMap(([cat, l]) => l.map((x, k) => ({ key: cat + '#' + k, cat, value: (k % 5 + 1) * 100, q: x[0], a: x[1] }))),
    quiz: QUIZ.map((q, i) => ({ key: 'q' + i, q: q[0], a: q[1], diff: q[5], cat: q[6] })),
    data: store.get(), rooms: liveRooms(), boards: GAMES.jeopardy.boards(), qbank: qengine.stats()
  });
});
app.get('/api/admin/studio', auth, (_, res) => res.json({ list: studio.adminList(), status: studio.status(), ai: ai.status('admin') }));
app.post('/api/admin/studio-hide', auth, (req, res) => { try { studio.adminHide(String(req.body.id || ''), !!req.body.on); res.json({ ok: true }); } catch (e) { res.status(400).json({ error: e.message }); } });
app.get('/api/admin/imp', auth, (req, res) => res.json(impMots.admin()));
app.post('/api/admin/imp', auth, (req, res) => res.json(impMots.admin()));
app.post('/api/admin/imp-edit', auth, (req, res) => { try { impMots.edit(String(req.body.id || ''), req.body); res.json({ ok: true }); } catch (e) { res.status(400).json({ error: e.message }); } });
app.post('/api/admin/qreport-del', auth, (req, res) => {
  const d = store.get(); d.qreports = (d.qreports || []).filter(r => r.id !== String(req.body.id || ''));
  store.save(); res.json({ ok: true });
});
app.post('/api/admin/day', auth, (req, res) => {
  const { game, num, name } = req.body || {};
  if (!daily.GAMES.includes(game) || !Number.isInteger(num)) return res.status(400).json({ error: 'Requête invalide.' });
  const okList = game === 'foodle' ? daily.DISHES.map(d => d[0]) : daily.POOLS[game.split(':')[1]].list.map(r => r[0]);
  const d = store.get(), k = game + ':' + num;
  if (!name) delete d.days[k]; else if (okList.includes(name)) d.days[k] = name; else return res.status(400).json({ error: 'Réponse inconnue.' });
  store.save(); res.json({ ok: true });
});
app.post('/api/admin/disable', auth, (req, res) => {
  const { kind, key, on } = req.body || {};
  const d = store.get(); if (!d.disabled[kind] || typeof key !== 'string') return res.status(400).json({ error: 'Requête invalide.' });
  d.disabled[kind] = d.disabled[kind].filter(x => x !== key); if (on) d.disabled[kind].push(key);
  store.save(); res.json({ ok: true });
});
app.post('/api/admin/extra', auth, (req, res) => {
  const { key, value } = req.body || {};
  if (typeof key !== 'string' || !/^bt\|/.test(key)) return res.status(400).json({ error: 'Requête invalide.' });
  const d = store.get(), v = clean(value, 300);
  if (v) d.extra[key] = v; else delete d.extra[key];
  store.save(); res.json({ ok: true });
});
app.post('/api/admin/award', auth, (req, res) => {
  const { code, pid, pts } = req.body || {};
  const r = rooms.get(code), p = r && r.players.find(x => x.id === pid);
  if (!p || !Number.isInteger(pts) || Math.abs(pts) > 5000) return res.status(400).json({ error: 'Joueur ou points invalides.' });
  p.score += pts; ctx.broadcast(r); res.json({ ok: true });
});
app.get('/api/admin/lg', auth, (_, res) => res.json(lg.adminState()));
const adm = fn => async (req, res) => { try { res.json({ ok: true, ...(await fn(req.body || {})) }); } catch (e) { res.status(400).json({ error: e.message }); } };
app.post('/api/admin/lg/lang', auth, adm(b => lg.adminLang(b)));
app.post('/api/admin/lg/lang-del', auth, adm(b => lg.adminLangDel(String(b.id || ''))));
app.post('/api/admin/lg/test', auth, adm(b => lg.testLang(String(b.id || ''))));
app.post('/api/admin/lg/clip', auth, adm(async b => ({ id: await lg.adminClip(b) })));
app.post('/api/admin/lg/clip-del', auth, adm(b => { const g = lg.D(); g.clips = g.clips.filter(c => c.id !== b.id); lg.save(); }));
app.post('/api/admin/lg/score-del', auth, adm(b => { const g = lg.D(); g.scores = g.scores.filter(s => s.id !== b.id); lg.save(); }));
app.post('/api/admin/lg/ban', auth, adm(b => { const g = lg.D(); g.banned = g.banned.filter(x => x !== b.pid); if (b.on) g.banned.push(String(b.pid)); lg.save(); }));
app.post('/api/admin/lg/daily', auth, adm(b => {
  const g = lg.D(); if (!/^\d{4}-\d{2}-\d{2}$/.test(b.day || '')) throw new Error('Date invalide.');
  const ids = [].concat(b.langs || []).filter(id => lg.langs().some(l => l.id === id)).slice(0, 10);
  if (ids.length) g.daily[b.day] = ids; else delete g.daily[b.day]; lg.save();
}));
app.post('/api/admin/board-del', auth, (req, res) => {
  const { id } = req.body || {};
  const d = store.get(); if (typeof id !== 'string' || !id.startsWith('u-')) return res.status(400).json({ error: 'Requête invalide.' });
  d.boards = (d.boards || []).filter(b => b.id !== id); store.save(); res.json({ ok: true });
});
app.post('/api/admin/accept', auth, (req, res) => {
  const { code, rid, key, addAlt } = req.body || {};
  const r = rooms.get(code);
  if (!r || r.game !== 'blindtest') return res.status(400).json({ error: 'Salon introuvable.' });
  const err = GAMES.blindtest.adminAccept(r, rid, key, !!addAlt, ctx);
  if (err) return res.status(400).json({ error: err });
  res.json({ ok: true });
});
const server = http.createServer(app);
const io = new Server(server);

const MAX_PLAYERS = 16;
const TINTS = ['#e9a23b', '#f9d71c', '#f08a3c', '#f08a8a', '#b9a4f0', '#7fc8f8', '#9ad08a', '#c9ced6'];
const FACES = ['smile', 'wink', 'sus', 'shock'];
const HATS = ['none', 'cap', 'crown', 'headset', 'chef', 'spy'];
function cleanAvatar(a) {
  a = a && typeof a === 'object' ? a : {};
  return { tint: TINTS.includes(a.tint) ? a.tint : TINTS[rnd(TINTS.length)], face: FACES.includes(a.face) ? a.face : 'smile', hat: HATS.includes(a.hat) ? a.hat : 'none' };
}
const rooms = new Map();
const SCREEN_GAMES = ['qpuc', 'jeopardy'];

const newCode = () => { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let c; do { c = Array.from({ length: 4 }, () => L[rnd(L.length)]).join(''); } while (rooms.has(c)); return c; };

function makeRoom(game, isPublic) {
  const room = { code: newCode(), game, isPublic, hostId: null, phase: 'lobby', players: [], settings: { theme: 'A', ...GAMES[game].defaults() }, g: null, timer: null, deadline: 0, chat: [], created: Date.now() };
  rooms.set(room.code, room);
  return room;
}

// une erreur dans un jeu ne doit jamais faire tomber tout le serveur
function safeView(room, me) {
  try { return GAMES[room.game].view(room, me); } catch (e) { console.error('[vue ' + room.game + ']', e); return {}; }
}
process.on('uncaughtException', e => console.error('[erreur non gérée]', e));
function view(room, me) {
  // début du compte à rebours actuel (pour que la barre ne reparte pas à fond à chaque mise à jour)
  if (room.deadline !== room.dlFor) { room.dlFor = room.deadline; room.dlStart = Date.now(); }
  return {
    code: room.code, game: room.game, isPublic: room.isPublic, hostId: room.hostId, phase: room.phase,
    settings: room.settings, cats: GAMES[room.game].cats, maxPlayers: GAMES[room.game].max || MAX_PLAYERS,
    players: room.players.map(p => ({ id: p.id, name: p.name, online: p.online, score: p.score, avatar: p.avatar })),
    deadline: room.deadline, dur: room.deadline ? Math.max(1, room.deadline - room.dlStart) : 0, now: Date.now(), ver: room.ver || 0, you: me ? { id: me.id } : null,
    chat: room.chat.slice(-60), g: safeView(room, me),
    boards: room.phase === 'lobby' && GAMES[room.game].boards ? GAMES[room.game].boards(room) : undefined
  };
}

// Diffusion de l'état : plusieurs actions dans le même instant (réponses simultanées) ne donnent qu'un envoi,
// et un joueur ne reçoit rien si sa vue n'a pas changé (inutile de lui faire retraiter un état identique).
const PERF = { sent: 0, skipped: 0, bytes: 0, flushes: 0, ms: 0 };
function flush(room) {
  room._bc = false; const t0 = Date.now(); PERF.flushes++;
  room.ver = (room.ver || 0) + 1;
  room.players.forEach(p => {
    if (!p.socketId) return;
    const v = view(room, p), key = JSON.stringify({ ...v, now: 0, ver: 0 });
    if (p._sentTo === p.socketId && p._sent === key) { PERF.skipped++; return; }
    p._sentTo = p.socketId; p._sent = key; PERF.sent++; PERF.bytes += key.length;
    io.to(p.socketId).emit('state', v);
  });
  // écrans partagés (télévision) : vue sans joueur, donc sans les réponses
  if (room.screens && room.screens.size) { const v = view(room, null); room.screens.forEach(id => io.to(id).emit('state', v)); }
  PERF.ms += Date.now() - t0;
}
const ctx = {
  broadcast(room) { if (room._bc) return; room._bc = true; setImmediate(() => { if (rooms.get(room.code) === room || room.screens) flush(room); }); },
  emitTo(p, ev, data) { if (p.socketId) io.to(p.socketId).emit(ev, data); }
};

function stopGame(room) {
  clearTimeout(room.timer); room.deadline = 0;
  if (GAMES[room.game].stop) GAMES[room.game].stop(room);
}

function removePlayer(room, p) {
  room.players = room.players.filter(x => x !== p);
  if (!room.players.length) { stopGame(room); rooms.delete(room.code); return; }
  if (room.hostId === p.id) room.hostId = (room.players.find(x => x.online) || room.players[0]).id;
  if (room.phase !== 'lobby' && room.phase !== 'result') {
    if (room.players.filter(x => x.online).length < GAMES[room.game].min) { stopGame(room); room.phase = 'lobby'; }
    else GAMES[room.game].leave(room, p, ctx);
  }
  ctx.broadcast(room);
}

io.on('connection', socket => {
  let room = null, me = null, screenOf = null;
  const fail = msg => socket.emit('errorMsg', msg);
  const isHost = () => room && me && room.hostId === me.id;

  function enter(r, name, token, avatar) {
    name = clean(name, 16);
    avatar = cleanAvatar(avatar);
    if (!name) return fail('Choisis un pseudo.');
    const back = token && r.players.find(p => p.token === token);
    if (back) { me = back; me.name = name; me.avatar = avatar; me.online = true; me.socketId = socket.id; }
    else {
      if (r.phase !== 'lobby') return fail('La partie a déjà commencé. Attends la fin pour entrer.');
      if (r.players.length >= (GAMES[r.game].max || MAX_PLAYERS)) return fail('Ce salon est plein.');
      if (r.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return fail('Ce pseudo est déjà pris dans ce salon.');
      me = { id: Math.random().toString(36).slice(2, 10), token: clean(token, 40) || Math.random().toString(36).slice(2), name, socketId: socket.id, online: true, score: 0, avatar };
      r.players.push(me);
    }
    room = r;
    if (!room.players.find(p => p.id === room.hostId)) room.hostId = me.id;
    socket.emit('joined', { code: room.code, game: room.game, token: me.token });
    ctx.broadcast(room);
  }

  socket.on('create', ({ game, name, token, isPublic, avatar } = {}) => { if (!room && GAMES[game]) enter(makeRoom(game, !!isPublic), name, token, avatar); });
  socket.on('join', ({ code, name, token, avatar } = {}) => {
    if (room) return;
    const r = rooms.get(clean(code, 4).toUpperCase());
    if (!r) return fail('Salon introuvable. Vérifie le code.');
    enter(r, name, token, avatar);
  });
  // écran partagé : affiche le plateau sur une télévision, sans jouer
  socket.on('screen', code => {
    if (room) return;
    const r = rooms.get(clean(code, 4).toUpperCase());
    if (!r) return fail('Salon introuvable. Vérifie le code.');
    if (!SCREEN_GAMES.includes(r.game)) return fail("Ce jeu n'a pas d'écran partagé.");
    r.screens = r.screens || new Set(); r.screens.add(socket.id); screenOf = r;
    socket.emit('state', view(r, null));
  });
  socket.on('quick', ({ game, name, token, avatar } = {}) => {
    if (room || !GAMES[game]) return;
    const open = [...rooms.values()].filter(r => r.game === game && r.isPublic && r.phase === 'lobby' && r.players.length < (GAMES[game].max || MAX_PLAYERS))
      .sort((a, b) => b.players.length - a.players.length)[0];
    enter(open || makeRoom(game, true), name, token, avatar);
  });

  socket.on('settings', s => {
    if (!isHost() || room.phase !== 'lobby' || !s || typeof s !== 'object') return;
    if (typeof s.isPublic === 'boolean') room.isPublic = s.isPublic;
    if (['A', 'B', 'C'].includes(s.theme) && room.game !== 'qpuc') room.settings.theme = s.theme;
    GAMES[room.game].settings(room, s);
    ctx.broadcast(room);
  });
  socket.on('start', () => {
    if (!isHost() || !(room.phase === 'lobby' || room.phase === 'result')) return;
    room.players = room.players.filter(p => p.online);
    stopGame(room);
    const err = GAMES[room.game].start(room, ctx);
    if (err) { fail(err); ctx.broadcast(room); } else countPlay(room.game);
  });
  socket.on('lobby', () => { if (isHost() && room.phase !== 'lobby') { stopGame(room); room.phase = 'lobby'; room.players = room.players.filter(p => p.online); ctx.broadcast(room); } });
  socket.on('kick', id => { if (!isHost() || id === me.id) return; const p = room.players.find(x => x.id === id); if (p) { if (p.socketId) io.to(p.socketId).emit('kicked'); removePlayer(room, p); } });
  socket.on('chat', text => {
    if (!room || !me) return;
    const t = clean(text, 200); if (!t) return;
    const now = Date.now(); if (me.lastChat && now - me.lastChat < 700) return; me.lastChat = now;
    const G = GAMES[room.game]; const block = G.chatGuard && G.chatGuard(room, me, t);
    if (block) return socket.emit('toast', block);
    const m = { pid: me.id, name: me.name, text: t, at: now };
    room.chat.push(m); if (room.chat.length > 100) room.chat.shift();
    // message ciblé : seul le chat se met à jour chez les autres, pas toute la partie
    room.players.forEach(p => { if (p.socketId) { io.to(p.socketId).emit('chat', m); if (p._sent) p._sent = ''; } });
    if (room.screens) room.screens.forEach(id => io.to(id).emit('chat', m));
  });
  socket.on('act', (msg, ack) => {
    const done = r => { if (typeof ack === 'function') ack(r); };
    const { type, data, ph, id } = msg || {};
    if (!room || !me) return done({ ok: false, why: 'salon' });
    // action pensée pour une autre phase (réseau lent, reconnexion) : ignorée plutôt qu'appliquée à la mauvaise question
    if (ph && ph !== room.phase) return done({ ok: false, why: 'phase' });
    // double envoi (double clic, renvoi après reconnexion) : une seule prise en compte
    if (id) { me._acts = me._acts || []; if (me._acts.includes(id)) return done({ ok: true, dup: true }); me._acts.push(id); if (me._acts.length > 40) me._acts.shift(); }
    const h = GAMES[room.game].events[type];
    if (h) { try { h(room, me, data, ctx); } catch (e) { console.error('[action ' + room.game + '/' + type + ']', e); return done({ ok: false, why: 'erreur' }); } }
    done({ ok: true });
  });
  socket.on('leave', () => { if (room && me) { const r = room, p = me; room = null; me = null; removePlayer(r, p); } });
  socket.on('disconnect', () => {
    if (screenOf && screenOf.screens) screenOf.screens.delete(socket.id);
    if (!room || !me) return;
    const r = room, p = me;
    p.online = false; p.socketId = null;
    // l'hôte qui perd la connexion garde son rôle 20 s (le temps de revenir)
    if (r.hostId === p.id) setTimeout(() => {
      if (p.online || r.hostId !== p.id || !r.players.includes(p)) return;
      const h = r.players.find(x => x.online); if (h) { r.hostId = h.id; ctx.broadcast(r); }
    }, 20000);
    if (r.phase === 'lobby') setTimeout(() => { if (!p.online && r.players.includes(p)) removePlayer(r, p); }, 30000);
    else if (r.phase !== 'result') GAMES[r.game].offline(r, p, ctx);
    ctx.broadcast(r);
  });
});

setInterval(() => {
  for (const r of rooms.values()) if (!r.players.some(p => p.online) && Date.now() - r.created > 10 * 60 * 1000) { stopGame(r); rooms.delete(r.code); }
}, 60 * 1000);

const PORT = process.env.PORT || 3000;
Promise.all([store.load(), studio.load()]).finally(() => server.listen(PORT, () => console.log(`La Croqueta – jeux en ligne sur http://localhost:${PORT} · sauvegarde admin : ${store.status()}`)));
