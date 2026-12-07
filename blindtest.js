// Jeu : Blind test (extraits officiels Deezer de 30 secondes)
const { TRACKS, MUSIC_CATS } = require('./tracks');
const { shuffle, clean, matches } = require('./util');
const store = require('./store');
let RID = 0;
const ans = (t, key) => { const base = key === 'artist' ? t.artist : t.title; const ex = store.extra('bt|' + t.q + '|' + key); return ex ? base + '|' + ex : base; };
function awardKey(room, p, key) {
  const g = room.g, f = g.found[p.id] = g.found[p.id] || {};
  if (f[key]) return 0;
  const [first, other] = key === 'work' ? [3, 2] : [2, 1];
  f[key] = true; if (!f.t) f.t = Math.round((Date.now() - g.startedAt) / 100) / 10;
  const pts = g.firsts[key] ? other : first; g.firsts[key] = g.firsts[key] || p.id; p.score += pts; return pts;
}
const CATS = ['Tout mélanger', 'Musique (tout)', ...Object.keys(TRACKS)];
const REVEAL_MS = 7000;

const cache = new Map(); // recherche -> {at, data}
async function lookup(q) {
  const hit = cache.get(q);
  if (hit && Date.now() - hit.at < 12 * 60 * 1000) return hit.data;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch('https://api.deezer.com/search?limit=3&q=' + encodeURIComponent(q));
      const j = await r.json();
      const t = (j.data || []).find(x => x.preview);
      if (t) { const data = { preview: t.preview, cover: t.album && t.album.cover_medium, dzTitle: t.title_short, dzArtist: t.artist && t.artist.name }; cache.set(q, { at: Date.now(), data }); return data; }
      if (j.data) return null;
    } catch (e) { /* on réessaie */ }
    await new Promise(r => setTimeout(r, 800 * (attempt + 1)));
  }
  return null;
}

function queueFor(room) {
  const s = room.settings;
  const cats = s.cat === 'Tout mélanger' ? Object.keys(TRACKS) : s.cat === 'Musique (tout)' ? MUSIC_CATS : TRACKS[s.cat] ? [s.cat] : Object.keys(TRACKS);
  const all = cats.flatMap(c => TRACKS[c].map(t => ({ cat: c, q: t[0], music: MUSIC_CATS.includes(c), title: t[1], artist: t[2] || null }))).filter(t => !store.disabled('tracks', t.q));
  // pas de répétition dans un salon tant qu'il reste des morceaux jamais joués
  room.btUsed = room.btUsed || new Set();
  let fresh = all.filter(t => !room.btUsed.has(t.q));
  if (fresh.length < s.rounds) { all.forEach(t => room.btUsed.delete(t.q)); fresh = all; }
  return shuffle(fresh);
}

async function prepareNext(room) {
  const g = room.g;
  while (g.queue.length) {
    const item = g.queue.shift();
    room.btUsed && room.btUsed.add(item.q);
    const d = await lookup(item.q);
    if (d) return { ...item, ...d };
  }
  return null;
}

async function nextTrack(room, ctx) {
  const g = room.g, token = g.token;
  clearTimeout(room.timer);
  if (g.index + 1 >= room.settings.rounds) { room.phase = 'result'; room.deadline = 0; ctx.broadcast(room); return; }
  room.phase = 'loading'; ctx.broadcast(room);
  const t = g.prefetch ? await g.prefetch : await prepareNext(room);
  g.prefetch = null;
  if (g.token !== token || !rooms_alive(room)) return;
  if (!t) { room.phase = 'result'; room.deadline = 0; ctx.broadcast(room); return; }
  g.index++; g.track = t; g.found = {}; g.firsts = {}; g.startedAt = Date.now();
  room.phase = 'play';
  room.deadline = Date.now() + room.settings.time * 1000;
  room.timer = setTimeout(() => reveal(room, ctx), room.settings.time * 1000);
  ctx.broadcast(room);
  if (g.index + 1 < room.settings.rounds) g.prefetch = prepareNext(room);
}
const rooms_alive = room => room.players.length > 0;

function reveal(room, ctx) {
  if (room.phase !== 'play') return;
  clearTimeout(room.timer);
  room.phase = 'reveal'; room.deadline = Date.now() + REVEAL_MS;
  room.timer = setTimeout(() => nextTrack(room, ctx), REVEAL_MS);
  ctx.broadcast(room);
}

function allDone(room) {
  const g = room.g, need = g.track.music ? ['title', 'artist'] : ['work'];
  const on = room.players.filter(p => p.online);
  return on.length && on.every(p => need.every(k => g.found[p.id] && g.found[p.id][k]));
}

module.exports = {
  name: 'Blind test', min: 1,
  defaults: () => ({ cat: 'Tout mélanger', rounds: 10, time: 30 }),
  cats: CATS,
  settings(room, s) {
    const st = room.settings;
    if (CATS.includes(s.cat)) st.cat = s.cat;
    if ([5, 10, 15, 20, 30].includes(s.rounds)) st.rounds = s.rounds;
    if ([15, 20, 30].includes(s.time)) st.time = s.time;
  },
  start(room, ctx) {
    if (!room.players.some(p => p.online)) return 'Personne de connecté.';
    room.players.forEach(p => { p.score = 0; });
    room.g = { queue: queueFor(room), index: -1, track: null, found: {}, firsts: {}, prefetch: null, token: Math.random() };
    nextTrack(room, ctx);
  },
  view(room, me) {
    const g = room.g; if (!g) return {};
    const t = g.track, show = room.phase === 'reveal' || room.phase === 'result';
    return {
      index: g.index, rounds: room.settings.rounds,
      track: t && room.phase !== 'loading' ? {
        cat: t.cat, music: t.music, preview: t.preview,
        cover: show ? t.cover : null,
        title: show ? t.title.split('|')[0] : null,
        artist: show && t.artist ? t.artist.split('|')[0] : null
      } : null,
      found: g.found, mine: me ? g.found[me.id] || {} : {}
    };
  },
  events: {
    guess(room, me, text, ctx) {
      const g = room.g;
      if (room.phase !== 'play') return;
      const guess = clean(text, 80); if (!guess) return;
      const t = g.track, f = g.found[me.id] = g.found[me.id] || {};
      const got = [];
      const award = (key) => { const pts = awardKey(room, me, key); if (pts) got.push({ key, pts }); };
      if (t.music) {
        if (!f.title && matches(guess, ans(t, 'title'))) award('title');
        if (!f.artist && matches(guess, ans(t, 'artist'))) award('artist');
      } else if (!f.work && matches(guess, ans(t, 'work'))) award('work');
      if (!got.length) { g.rejects = (g.rejects || []).concat({ id: ++RID, pid: me.id, name: me.name, text: guess, index: g.index, q: t.q, title: t.title, artist: t.artist, music: t.music }).slice(-25); }
      ctx.emitTo(me, 'guessResult', { got, text: guess });
      ctx.broadcast(room);
      if (got.length && allDone(room)) reveal(room, ctx);
    },
    skip(room, me, _, ctx) { if (me.id === room.hostId && room.phase === 'play') reveal(room, ctx); }
  },
  leave(room, p, ctx) { if (room.phase === 'play' && room.g && room.g.track && allDone(room)) reveal(room, ctx); },
  offline(room, p, ctx) { module.exports.leave(room, p, ctx); },
  stop(room) { if (room.g) room.g.token = Math.random(); },
  // Page admin : valider une réponse refusée
  adminAccept(room, rid, key, addAlt, ctx) {
    const g = room.g; if (!g) return 'Pas de partie en cours.';
    const r = (g.rejects || []).find(x => x.id === rid); if (!r) return 'Réponse introuvable.';
    const p = room.players.find(x => x.id === r.pid); if (!p) return 'Joueur parti.';
    if (!['title', 'artist', 'work'].includes(key)) return 'Type inconnu.';
    let pts = 0;
    if (r.index === g.index && (room.phase === 'play' || room.phase === 'reveal')) pts = awardKey(room, p, key);
    else { pts = key === 'work' ? 2 : 1; p.score += pts; }
    if (addAlt) { const k = 'bt|' + r.q + '|' + key, d = store.get(); d.extra[k] = [d.extra[k], r.text].filter(Boolean).join('|'); store.save(); }
    g.rejects = g.rejects.filter(x => x.id !== rid);
    ctx.emitTo(p, 'guessResult', { got: [{ key, pts }], text: r.text });
    ctx.broadcast(room);
    if (room.phase === 'play' && allDone(room)) reveal(room, ctx);
    return null;
  },
  rejects: room => (room.g && room.g.rejects) || []
};
