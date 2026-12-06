// L'Imposteur — serveur de parties en ligne (La Croqueta)
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { PAIRS, POP } = require('./words');

const app = express();
app.get(['/', '/index.html'], (_, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/health', (_, res) => res.send('ok'));
const server = http.createServer(app);
const io = new Server(server);

const MAX_PLAYERS = 12;
const rooms = new Map(); // code -> room

const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
const newCode = () => { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let c; do { c = Array.from({ length: 4 }, () => L[rnd(L.length)]).join(''); } while (rooms.has(c)); return c; };
const CATS = ['Pop culture (tout)', ...POP, 'Classique', 'Tout mélanger', 'Mes mots'];

function makeRoom(isPublic) {
  const room = {
    code: newCode(), isPublic, hostId: null, phase: 'lobby',
    players: [], // {id, token, name, socketId, online, word, vote}
    settings: { tours: 2, cat: 'Pop culture (tout)', turnTime: 45, custom: ['', ''] },
    order: [], turn: 0, words: [], deadline: 0, timer: null,
    pair: null, impId: null, result: null, used: new Set(), chat: [], created: Date.now()
  };
  rooms.set(room.code, room);
  return room;
}

function pickPair(room) {
  const s = room.settings;
  if (s.cat === 'Mes mots') {
    const [a, b] = s.custom.map(x => clean(x, 30));
    if (a && b) return [a, b];
  }
  const cats = s.cat === 'Pop culture (tout)' ? POP : s.cat === 'Tout mélanger' ? Object.keys(PAIRS) : PAIRS[s.cat] ? [s.cat] : POP;
  const all = cats.flatMap(c => PAIRS[c]);
  let pool = all.filter(p => !room.used.has(p.join('|')));
  if (!pool.length) { all.forEach(p => room.used.delete(p.join('|'))); pool = all; }
  const p = pool[rnd(pool.length)];
  room.used.add(p.join('|'));
  return Math.random() < 0.5 ? [p[1], p[0]] : [p[0], p[1]];
}

// Ce que chaque joueur voit (le mot secret n'est envoyé qu'à son propriétaire)
function view(room, me) {
  const ended = room.phase === 'result';
  const tally = {};
  if (ended) room.players.forEach(p => { if (p.vote) tally[p.vote] = (tally[p.vote] || 0) + 1; });
  return {
    code: room.code, isPublic: room.isPublic, hostId: room.hostId, phase: room.phase,
    settings: room.settings, cats: CATS, maxPlayers: MAX_PLAYERS,
    players: room.players.map(p => ({ id: p.id, name: p.name, online: p.online, voted: !!p.vote, votes: ended ? (tally[p.id] || 0) : null })),
    order: room.order, turn: room.turn, words: room.words, deadline: room.deadline, now: Date.now(),
    you: me ? { id: me.id, word: room.phase === 'lobby' ? null : me.word, vote: me.vote } : null,
    result: ended ? room.result : null, chat: room.chat.slice(-60)
  };
}

function broadcast(room) {
  room.players.forEach(p => { if (p.socketId) io.to(p.socketId).emit('state', view(room, p)); });
}

function setTimer(room) {
  clearTimeout(room.timer);
  room.deadline = 0;
  if (room.phase === 'write' && room.settings.turnTime > 0) {
    room.deadline = Date.now() + room.settings.turnTime * 1000;
    room.timer = setTimeout(() => submitWord(room, room.order[room.turn % room.order.length], '…', true), room.settings.turnTime * 1000 + 300);
  } else if (room.phase === 'vote' && room.settings.turnTime > 0) {
    room.deadline = Date.now() + Math.max(60, room.settings.turnTime * 2) * 1000;
    room.timer = setTimeout(() => finish(room), room.deadline - Date.now() + 300);
  }
}

function start(room) {
  const ps = room.players.filter(p => p.online);
  if (ps.length < 3) return 'Il faut au moins 3 joueurs connectés.';
  if (room.settings.cat === 'Mes mots' && !room.settings.custom.every(x => clean(x, 30))) return 'Entrez les deux mots personnalisés.';
  room.players = ps;
  room.pair = pickPair(room);
  const imp = ps[rnd(ps.length)];
  room.impId = imp.id;
  ps.forEach(p => { p.word = p.id === imp.id ? room.pair[1] : room.pair[0]; p.vote = null; });
  room.order = shuffle(ps.map(p => p.id));
  room.turn = 0; room.words = []; room.result = null;
  room.phase = 'write';
  setTimer(room);
  broadcast(room);
  return null;
}

function submitWord(room, pid, text, auto) {
  if (room.phase !== 'write') return;
  const cur = room.order[room.turn % room.order.length];
  if (pid !== cur) return;
  const t = clean(text, 30);
  if (!t) return;
  room.words.push({ pid, text: t, tour: Math.floor(room.turn / room.order.length) + 1, auto: !!auto });
  room.turn++;
  // saute les joueurs partis
  while (room.turn < room.order.length * room.settings.tours && !room.players.find(p => p.id === room.order[room.turn % room.order.length])) room.turn++;
  if (room.turn >= room.order.length * room.settings.tours) { room.phase = 'vote'; }
  setTimer(room);
  broadcast(room);
}

function checkVotes(room) {
  if (room.phase !== 'vote') return;
  const voters = room.players.filter(p => p.online);
  if (voters.length && voters.every(p => p.vote)) finish(room);
  else broadcast(room);
}

function finish(room) {
  if (room.phase !== 'vote') return;
  clearTimeout(room.timer);
  const tally = {};
  room.players.forEach(p => { if (p.vote) tally[p.vote] = (tally[p.vote] || 0) + 1; });
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter(id => tally[id] === max);
  const caught = max > 0 && top.length === 1 && top[0] === room.impId;
  room.result = { impId: room.impId, word: room.pair[0], impWord: room.pair[1], caught, tie: top.length > 1 };
  room.phase = 'result'; room.deadline = 0;
  broadcast(room);
}

function removePlayer(room, p) {
  room.players = room.players.filter(x => x !== p);
  if (!room.players.length) { clearTimeout(room.timer); rooms.delete(room.code); return; }
  if (room.hostId === p.id) room.hostId = (room.players.find(x => x.online) || room.players[0]).id;
  if (room.phase === 'write' && room.order[room.turn % room.order.length] === p.id) submitWord(room, p.id, '…', true);
  if (room.players.length < 3 && room.phase !== 'lobby' && room.phase !== 'result') { room.phase = 'lobby'; clearTimeout(room.timer); room.deadline = 0; }
  checkVotes(room);
  broadcast(room);
}

io.on('connection', socket => {
  let room = null, me = null;
  const fail = msg => socket.emit('errorMsg', msg);
  const isHost = () => room && me && room.hostId === me.id;

  function enter(r, name, token) {
    name = clean(name, 16);
    if (!name) return fail('Choisis un pseudo.');
    const back = token && r.players.find(p => p.token === token);
    if (back) {
      me = back; me.name = name; me.online = true; me.socketId = socket.id;
    } else {
      if (r.phase !== 'lobby') return fail('La partie a déjà commencé. Attends la fin de la manche.');
      if (r.players.length >= MAX_PLAYERS) return fail('Ce salon est plein.');
      if (r.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return fail('Ce pseudo est déjà pris dans ce salon.');
      me = { id: Math.random().toString(36).slice(2, 10), token: clean(token, 40) || Math.random().toString(36).slice(2), name, socketId: socket.id, online: true, word: null, vote: null };
      r.players.push(me);
    }
    room = r;
    if (!room.hostId || !room.players.find(p => p.id === room.hostId)) room.hostId = me.id;
    socket.join(room.code);
    socket.emit('joined', { code: room.code, token: me.token });
    broadcast(room);
  }

  socket.on('create', ({ name, token, isPublic } = {}) => { if (room) return; enter(makeRoom(!!isPublic), name, token); });
  socket.on('join', ({ code, name, token } = {}) => {
    if (room) return;
    const r = rooms.get(clean(code, 4).toUpperCase());
    if (!r) return fail('Salon introuvable. Vérifie le code.');
    enter(r, name, token);
  });
  socket.on('quick', ({ name, token } = {}) => {
    if (room) return;
    const open = [...rooms.values()].filter(r => r.isPublic && r.phase === 'lobby' && r.players.length < MAX_PLAYERS)
      .sort((a, b) => b.players.length - a.players.length)[0];
    enter(open || makeRoom(true), name, token);
  });

  socket.on('settings', s => {
    if (!isHost() || room.phase !== 'lobby' || !s) return;
    const st = room.settings;
    if (Number.isInteger(s.tours)) st.tours = Math.min(5, Math.max(1, s.tours));
    if (CATS.includes(s.cat)) st.cat = s.cat;
    if ([0, 30, 45, 60, 90].includes(s.turnTime)) st.turnTime = s.turnTime;
    if (Array.isArray(s.custom)) st.custom = [clean(s.custom[0], 30), clean(s.custom[1], 30)];
    if (typeof s.isPublic === 'boolean') room.isPublic = s.isPublic;
    broadcast(room);
  });
  socket.on('start', () => { if (isHost() && (room.phase === 'lobby' || room.phase === 'result')) { const err = start(room); if (err) fail(err); } });
  socket.on('word', text => { if (room && me) submitWord(room, me.id, text); });
  socket.on('vote', target => {
    if (!room || !me || room.phase !== 'vote' || me.vote) return;
    if (target === me.id || !room.players.find(p => p.id === target)) return;
    me.vote = target; checkVotes(room);
  });
  socket.on('lobby', () => { if (isHost() && room.phase === 'result') { room.phase = 'lobby'; room.players = room.players.filter(p => p.online); broadcast(room); } });
  socket.on('kick', id => { if (!isHost() || id === me.id) return; const p = room.players.find(x => x.id === id); if (p) { if (p.socketId) io.to(p.socketId).emit('kicked'); removePlayer(room, p); } });
  socket.on('chat', text => {
    if (!room || !me) return;
    const t = clean(text, 200); if (!t) return;
    const now = Date.now(); if (me.lastChat && now - me.lastChat < 700) return; me.lastChat = now;
    room.chat.push({ pid: me.id, name: me.name, text: t, at: now }); if (room.chat.length > 100) room.chat.shift();
    broadcast(room);
  });
  socket.on('leave', () => { if (room && me) { const r = room; room = null; socket.leave(r.code); removePlayer(r, me); me = null; } });
  socket.on('disconnect', () => {
    if (!room || !me) return;
    me.online = false; me.socketId = null;
    const r = room, p = me;
    if (r.phase === 'lobby') { setTimeout(() => { if (!p.online && r.players.includes(p)) removePlayer(r, p); }, 30000); }
    else {
      if (r.hostId === p.id) { const h = r.players.find(x => x.online); if (h) r.hostId = h.id; }
      setTimeout(() => { if (!p.online && r.phase === 'write' && r.order[r.turn % r.order.length] === p.id) submitWord(r, p.id, '…', true); }, 20000);
    }
    checkVotes(r);
    broadcast(r);
  });
});

// nettoyage des salons vides ou anciens
setInterval(() => {
  for (const r of rooms.values()) {
    if (!r.players.some(p => p.online) && Date.now() - r.created > 10 * 60 * 1000) { clearTimeout(r.timer); rooms.delete(r.code); }
  }
}, 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`L'Imposteur en ligne sur http://localhost:${PORT}`));
