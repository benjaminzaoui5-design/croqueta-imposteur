// La Croqueta — serveur de jeux en ligne (L'Imposteur, Jeopardy, Blind test)
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { rnd, clean } = require('./util');

const GAMES = { imposteur: require('./imposteur'), jeopardy: require('./jeopardy'), blindtest: require('./blindtest') };

const app = express();
app.get(['/', '/index.html'], (_, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/dishes.js', (_, res) => res.type('application/javascript').sendFile(path.join(__dirname, 'dishes.js')));
app.get('/health', (_, res) => res.send('ok'));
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

const newCode = () => { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let c; do { c = Array.from({ length: 4 }, () => L[rnd(L.length)]).join(''); } while (rooms.has(c)); return c; };

function makeRoom(game, isPublic) {
  const room = { code: newCode(), game, isPublic, hostId: null, phase: 'lobby', players: [], settings: { ...GAMES[game].defaults(), theme: 'A' }, g: null, timer: null, deadline: 0, chat: [], created: Date.now() };
  rooms.set(room.code, room);
  return room;
}

function view(room, me) {
  return {
    code: room.code, game: room.game, isPublic: room.isPublic, hostId: room.hostId, phase: room.phase,
    settings: room.settings, cats: GAMES[room.game].cats, maxPlayers: MAX_PLAYERS,
    players: room.players.map(p => ({ id: p.id, name: p.name, online: p.online, score: p.score, avatar: p.avatar })),
    deadline: room.deadline, now: Date.now(), you: me ? { id: me.id } : null,
    chat: room.chat.slice(-60), g: GAMES[room.game].view(room, me)
  };
}

const ctx = {
  broadcast(room) { room.players.forEach(p => { if (p.socketId) io.to(p.socketId).emit('state', view(room, p)); }); },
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
  let room = null, me = null;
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
      if (r.players.length >= MAX_PLAYERS) return fail('Ce salon est plein.');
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
  socket.on('quick', ({ game, name, token, avatar } = {}) => {
    if (room || !GAMES[game]) return;
    const open = [...rooms.values()].filter(r => r.game === game && r.isPublic && r.phase === 'lobby' && r.players.length < MAX_PLAYERS)
      .sort((a, b) => b.players.length - a.players.length)[0];
    enter(open || makeRoom(game, true), name, token, avatar);
  });

  socket.on('settings', s => {
    if (!isHost() || room.phase !== 'lobby' || !s || typeof s !== 'object') return;
    if (typeof s.isPublic === 'boolean') room.isPublic = s.isPublic;
    if (['A', 'B', 'C'].includes(s.theme)) room.settings.theme = s.theme;
    GAMES[room.game].settings(room, s);
    ctx.broadcast(room);
  });
  socket.on('start', () => {
    if (!isHost() || !(room.phase === 'lobby' || room.phase === 'result')) return;
    room.players = room.players.filter(p => p.online);
    stopGame(room);
    const err = GAMES[room.game].start(room, ctx);
    if (err) { fail(err); ctx.broadcast(room); }
  });
  socket.on('lobby', () => { if (isHost() && room.phase !== 'lobby') { stopGame(room); room.phase = 'lobby'; room.players = room.players.filter(p => p.online); ctx.broadcast(room); } });
  socket.on('kick', id => { if (!isHost() || id === me.id) return; const p = room.players.find(x => x.id === id); if (p) { if (p.socketId) io.to(p.socketId).emit('kicked'); removePlayer(room, p); } });
  socket.on('chat', text => {
    if (!room || !me) return;
    const t = clean(text, 200); if (!t) return;
    const now = Date.now(); if (me.lastChat && now - me.lastChat < 700) return; me.lastChat = now;
    room.chat.push({ pid: me.id, name: me.name, text: t, at: now }); if (room.chat.length > 100) room.chat.shift();
    ctx.broadcast(room);
  });
  socket.on('act', ({ type, data } = {}) => {
    if (!room || !me) return;
    const h = GAMES[room.game].events[type];
    if (h) h(room, me, data, ctx);
  });
  socket.on('leave', () => { if (room && me) { const r = room, p = me; room = null; me = null; removePlayer(r, p); } });
  socket.on('disconnect', () => {
    if (!room || !me) return;
    const r = room, p = me;
    p.online = false; p.socketId = null;
    if (r.hostId === p.id) { const h = r.players.find(x => x.online); if (h) r.hostId = h.id; }
    if (r.phase === 'lobby') setTimeout(() => { if (!p.online && r.players.includes(p)) removePlayer(r, p); }, 30000);
    else if (r.phase !== 'result') GAMES[r.game].offline(r, p, ctx);
    ctx.broadcast(r);
  });
});

setInterval(() => {
  for (const r of rooms.values()) if (!r.players.some(p => p.online) && Date.now() - r.created > 10 * 60 * 1000) { stopGame(r); rooms.delete(r.code); }
}, 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`La Croqueta – jeux en ligne sur http://localhost:${PORT}`));
