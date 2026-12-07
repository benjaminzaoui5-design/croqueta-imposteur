// Devine la langue — moteur côté serveur : extraits audio, manches, points, progression, classements.
// Audio : jeu de données FLEURS (Google, licence CC BY 4.0, locuteurs natifs, voix d'hommes et de femmes),
// lu à la demande sur Hugging Face, plus les extraits importés dans la page admin (dossier lg-audio du dépôt GitHub).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { Readable } = require('stream');
const { LANGS } = require('./lgdata');
const store = require('./store');

const HF_ROWS = 'https://datasets-server.huggingface.co/rows?dataset=google/fleurs';
const HF_FILES = 'https://huggingface.co/datasets/google/fleurs/resolve/main/data';
const CACHE_DIR = path.join(require('os').tmpdir(), 'lg-cache');
const ROUND_MS = 30000, GRACE_MS = 1500, MIN_S = 9, MAX_S = 18;
const MODES = {
  facile: { label: 'Facile', choices: 4, rounds: 10 },
  intermediaire: { label: 'Intermédiaire', choices: 6, rounds: 10 },
  expert: { label: 'Expert', choices: 0, rounds: 10 },
  survie: { label: 'Survie', choices: 4, rounds: Infinity, lives: 3 },
  defi: { label: 'Défi du jour', choices: 4, rounds: 10 }
};

/* ---------------- outils ---------------- */
const rid = (n = 12) => crypto.randomBytes(n).toString('base64url');
const pidOf = token => crypto.createHash('sha256').update('croq|' + String(token || '')).digest('hex').slice(0, 16);
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function rng(seed) { let t = 0; for (const c of String(seed)) t = Math.imul(t ^ c.charCodeAt(0), 2654435761); return () => { t |= 0; t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const dayKey = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const daysAgo = n => dayKey(new Date(Date.now() - n * 864e5));
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
async function fetchT(url, opts = {}, ms = 20000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ctl.signal }); } finally { clearTimeout(t); }
}

/* ---------------- données persistantes ---------------- */
function D() {
  const d = store.get(); d.lg = d.lg || {};
  const g = d.lg;
  g.players = g.players || {}; g.scores = g.scores || []; g.langs = g.langs || {}; g.custom = g.custom || [];
  g.clips = g.clips || []; g.daily = g.daily || {}; g.banned = g.banned || []; g.langStats = g.langStats || {};
  return g;
}
const save = () => store.save();

/* ---------------- catalogue (fichier + réglages admin) ---------------- */
function langs() {
  const g = D();
  return [...LANGS, ...g.custom].map(l => ({ ...l, ...(g.langs[l.id] || {}), custom: g.custom.some(c => c.id === l.id) }));
}
const langById = id => langs().find(l => l.id === id);
const adminClips = id => D().clips.filter(c => c.lang === id);
const unavailable = new Map(); // id -> date de reprise
function playable(l) {
  if (!l || l.disabled) return false;
  if (adminClips(l.id).length) return true;
  if (!l.cfg) return false;
  const u = unavailable.get(l.id); return !(u && u > Date.now());
}
const playableLangs = () => langs().filter(playable);
const publicLang = l => ({ id: l.id, name: l.name });

/* ---------------- son : lecture et nettoyage des WAV ---------------- */
function tidyWav(buf) {
  try {
    if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') return null;
    let off = 12, fmt = null, data = null;
    while (off + 8 <= buf.length) {
      const id = buf.toString('ascii', off, off + 4), size = buf.readUInt32LE(off + 4);
      if (id === 'fmt ') {
        fmt = { format: buf.readUInt16LE(off + 8), ch: buf.readUInt16LE(off + 10), rate: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
        if (fmt.format === 0xFFFE && size >= 26) fmt.format = buf.readUInt16LE(off + 8 + 24); // WAVE_FORMAT_EXTENSIBLE
      }
      if (id === 'data') { data = buf.subarray(off + 8, Math.min(buf.length, off + 8 + size)); break; }
      off += 8 + size + (size % 2);
    }
    if (!fmt || !data || !fmt.ch || !fmt.rate) return null;
    const pcm16 = fmt.format === 1 && fmt.bits === 16, f32 = fmt.format === 3 && fmt.bits === 32;
    if (!pcm16 && !f32) return null;
    const bytes = fmt.bits / 8, frames = Math.floor(data.length / (bytes * fmt.ch)), dur = frames / fmt.rate;
    const keep = Math.min(frames, Math.floor(MAX_S * fmt.rate)), n = keep; // on garde le 1er canal (mono)
    const x = new Float32Array(n); let peak = 1e-6;
    for (let i = 0; i < n; i++) {
      const o = i * bytes * fmt.ch;
      const v = f32 ? data.readFloatLE(o) : data.readInt16LE(o) / 32768;
      x[i] = Number.isFinite(v) ? v : 0; const a = Math.abs(x[i]); if (a > peak) peak = a;
    }
    const gain = Math.min(4, 0.89 / peak), fade = Math.floor(0.08 * fmt.rate), out = Buffer.alloc(44 + n * 2);
    for (let i = 0; i < n; i++) {
      let f = gain; if (i < fade) f *= i / fade; else if (i > n - fade) f *= (n - i) / fade;
      out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * f * 32767))), 44 + i * 2);
    }
    out.write('RIFF', 0); out.writeUInt32LE(36 + n * 2, 4); out.write('WAVE', 8); out.write('fmt ', 12);
    out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(fmt.rate, 24);
    out.writeUInt32LE(fmt.rate * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * 2, 40);
    return { buf: out, dur };
  } catch (e) { return null; }
}
const banned = (l, text) => { const t = String(text || '').toLowerCase(); return (l.ban || []).some(w => t.includes(w.toLowerCase())); };

/* ---------------- source 1 : lignes FLEURS via l'API Hugging Face ---------------- */
const src = {}; // cfg -> { mode: 'rows'|'tar', splits: { validation: total, ... } }
let rowsBlocked = 0;
async function rows(cfg, split, offset, length) {
  if (Date.now() < rowsBlocked) { const e = new Error('API Hugging Face en pause'); e.status = 429; throw e; }
  const r = await fetchT(`${HF_ROWS}&config=${cfg}&split=${split}&offset=${offset}&length=${length}`, {}, 12000);
  const j = await r.json().catch(() => ({ error: 'HF ' + r.status }));
  if (r.status === 429) rowsBlocked = Date.now() + 5 * 60000; // limite de requêtes : on passe aux archives pendant 5 min
  if (!j.rows) { const e = new Error(j.error || 'HF ' + r.status); e.status = r.status; e.scan = /scan size/i.test(j.error || ''); throw e; }
  return j;
}
async function probe(l) {
  if (src[l.cfg]) return src[l.cfg];
  const st = { mode: 'tar', splits: {} };
  for (const sp of ['validation', 'test']) {
    try { const j = await rows(l.cfg, sp, 0, 1); st.mode = 'rows'; st.splits[sp] = j.num_rows_total; } catch (e) { if (!e.scan && sp === 'validation') throw e; if (!e.scan) break; }
  }
  src[l.cfg] = st; return st;
}
async function clipFromRows(l, st, r) {
  const sps = Object.keys(st.splits), sp = sps[Math.floor(r() * sps.length)], total = st.splits[sp];
  const off = Math.max(0, Math.floor(r() * Math.max(1, total - 10)));
  const j = await rows(l.cfg, sp, off, 10);
  const cands = j.rows.map(x => x.row).filter(x => x.num_samples / 16000 >= MIN_S && !banned(l, x.raw_transcription));
  const pick = cands[Math.floor(r() * cands.length)] || j.rows.map(x => x.row).find(x => !banned(l, x.raw_transcription));
  if (!pick) throw new Error('aucun extrait dans ce lot');
  return { key: `${l.cfg}|${sp}|${pick.id}|${pick.num_samples}`, gender: ['h', 'f', 'x'][pick.gender] || 'x', load: async () => {
    const a = await fetchT(pick.audio[0].src, {}, 30000);
    if (!a.ok) throw new Error('audio ' + a.status);
    return Buffer.from(await a.arrayBuffer());
  } };
}

/* ---------------- source 2 : archives audio FLEURS (.tar.gz), lues en flux ---------------- */
const tarPools = {}; // cfg -> { dev: [..], test: [..], train: [..] }
const tarBusy = {};
async function tsv(cfg, split) {
  const r = await fetchT(`${HF_FILES}/${cfg}/${split}.tsv`);
  if (!r.ok) throw new Error('tsv ' + r.status);
  const m = {};
  for (const line of (await r.text()).split('\n')) { const c = line.split('\t'); if (c.length >= 7) m[c[1]] = { text: c[2], samples: +c[5], gender: /female/i.test(c[6]) ? 'f' : /male/i.test(c[6]) ? 'h' : 'x' }; }
  return m;
}
async function fillTar(l, split, want = 6) {
  const cfg = l.cfg, k = cfg + split;
  if (tarBusy[k]) return tarBusy[k];
  tarBusy[k] = (async () => {
    const meta = await tsv(cfg, split).catch(() => ({}));
    const dir = path.join(CACHE_DIR, cfg); fs.mkdirSync(dir, { recursive: true });
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 60000);
    const out = [];
    try {
      const r = await fetch(`${HF_FILES}/${cfg}/audio/${split}.tar.gz`, { signal: ctl.signal });
      if (!r.ok) throw new Error('tar ' + r.status);
      const body = Readable.fromWeb(r.body); body.on('error', () => {});
      const gz = zlib.createGunzip(); body.pipe(gz);
      // file de morceaux : on ne recopie que les octets des fichiers gardés
      const q = []; let qlen = 0, need = null, name = '', seen = 0, done = false;
      const take = (n, keep) => {
        const res = keep ? Buffer.allocUnsafe(n) : null; let o = 0;
        while (o < n) { const c = q[0], k = Math.min(c.length, n - o); if (keep) c.copy(res, o, 0, k); o += k; if (k === c.length) q.shift(); else q[0] = c.subarray(k); }
        qlen -= n; return res;
      };
      await new Promise((resolve, reject) => {
        const stop = () => { done = true; gz.destroy(); body.destroy(); ctl.abort(); resolve(); };
        gz.on('data', chunk => {
          if (done) return;
          q.push(chunk); qlen += chunk.length;
          for (;;) {
            if (!need) {
              if (qlen < 512) return;
              const hd = take(512, true);
              if (hd.every(x => x === 0)) return stop();
              name = hd.toString('utf8', 0, 100).replace(/\0.*$/s, '');
              const size = parseInt(hd.toString('ascii', 124, 136).replace(/\0/g, '').trim() || '0', 8);
              need = { size, type: String.fromCharCode(hd[156] || 48), pad: Math.ceil(size / 512) * 512 };
            }
            if (qlen < need.pad) return;
            const base = path.basename(name), isWav = (need.type === '0' || need.type === '\0') && base.endsWith('.wav');
            const m = isWav ? (meta[base] || {}) : null, keep = isWav && !banned(l, m.text);
            const data = keep ? take(need.size, true) : null;
            take(keep ? need.pad - need.size : need.pad, false);
            if (isWav) {
              seen++;
              if (keep) {
                const t = tidyWav(data);
                if (t && t.dur >= MIN_S) { const f = path.join(dir, `${split}-${out.length}.wav`); fs.writeFileSync(f, t.buf); out.push({ key: `${cfg}|${split}|${base}`, file: f, gender: m.gender || 'x' }); }
              }
              if (out.length >= want || seen >= want * 3) { need = null; return stop(); }
            }
            need = null;
          }
        });
        gz.on('error', e => (out.length ? resolve() : reject(e)));
        gz.on('end', resolve);
      });
    } finally { clearTimeout(timer); }
    if (!out.length) { const e = new Error('archive vide'); e.permanent = true; throw e; }
    tarPools[cfg] = tarPools[cfg] || {}; tarPools[cfg][split] = out;
    return out;
  })();
  try { return await tarBusy[k]; } finally { delete tarBusy[k]; }
}
const tarReady = cfg => !!(tarPools[cfg] && Object.keys(tarPools[cfg]).length);
async function clipFromTar(l, r, seeded, fast) {
  const have = tarPools[l.cfg] || {};
  let sp = seeded ? 'dev' : ['dev', 'test', 'train'][Math.floor(r() * 3)];
  if (fast && !have[sp]) {
    // archive pas encore lue : on la prépare en arrière-plan et on prend un split déjà prêt (ou une autre langue)
    fillTar(l, sp).catch(() => {});
    const ready = Object.keys(have); if (!ready.length) { const e = new Error('préparation en cours'); e.warming = true; throw e; }
    sp = ready[Math.floor(r() * ready.length)];
  }
  const pool = have[sp] || await fillTar(l, sp);
  // de temps en temps, on lit une autre archive en arrière-plan pour varier les voix
  if (!seeded && Object.keys(have).length < 3 && Math.random() < 0.25) { const o = ['dev', 'test', 'train'].find(x => !have[x]); if (o) fillTar(l, o).catch(() => {}); }
  const c = pool[Math.floor(r() * pool.length)];
  return { key: c.key, gender: c.gender, ready: true, load: async () => fs.readFileSync(c.file) };
}

/* ---------------- source 3 : extraits importés par l'admin ---------------- */
function clipFromAdmin(l, r) {
  const list = adminClips(l.id); const c = list[Math.floor(r() * list.length)];
  return { key: 'gh|' + c.id, gender: c.gender || 'x', raw: true, type: c.type, load: async () => {
    const a = await fetchT(`https://raw.githubusercontent.com/${store.REPO}/main/${c.file}`, {}, 30000);
    if (!a.ok) throw new Error('fichier ' + a.status);
    return Buffer.from(await a.arrayBuffer());
  } };
}

/* ---------------- extraits : choix, cache, jetons anonymes ---------------- */
const bufCache = new Map(); // clé -> Promise<{ buf, type }>
const tokens = new Map();   // jeton -> { key, exp }
function cacheGet(key, clip) {
  if (!bufCache.has(key)) {
    const p = clip.load().then(b => {
      if (clip.ready) return { buf: b, type: 'audio/wav' };
      if (clip.raw) { const t = tidyWav(b); return t ? { buf: t.buf, type: 'audio/wav' } : { buf: b, type: clip.type || 'audio/mpeg' }; }
      const t = tidyWav(b); return t ? { buf: t.buf, type: 'audio/wav' } : { buf: b, type: 'audio/wav' };
    });
    p.catch(() => bufCache.delete(key));
    bufCache.set(key, p);
    while (bufCache.size > 50) bufCache.delete(bufCache.keys().next().value);
  }
  return bufCache.get(key);
}
async function getClip(l, r, opts = {}) {
  const tries = [];
  if (adminClips(l.id).length && (!l.cfg || r() < 0.5)) tries.push(() => clipFromAdmin(l, r));
  if (l.cfg) tries.push(async () => {
    // 1) archive déjà en cache (instantané)  2) API rapide si elle répond  3) archive à lire (ou à préparer en arrière-plan)
    let st = null;
    if (!opts.seeded && !tarReady(l.cfg) && Date.now() >= rowsBlocked) {
      try { st = await probe(l); } catch (e) { if (e.status !== 429 && !e.scan) throw e; }
    }
    for (let i = 0; i < 3; i++) {
      let c;
      if (st && st.mode === 'rows' && !tarReady(l.cfg) && Date.now() >= rowsBlocked) {
        try { c = await clipFromRows(l, st, r); } catch (e) { if (e.status !== 429) throw e; }
      }
      if (!c) c = await clipFromTar(l, r, opts.seeded, opts.fast);
      if (!opts.exclude || !opts.exclude.has(c.key) || i === 2) return c;
    }
  });
  if (adminClips(l.id).length) tries.push(() => clipFromAdmin(l, r));
  let last;
  for (const t of tries) {
    try { const c = await t(); await cacheGet(c.key, c); return c; } catch (e) { last = e; if (e.warming) throw e; console.warn('[langue]', l.id, l.cfg, (e && e.message || e).toString().slice(0, 160)); }
  }
  // panne durable (archive vide, fichier absent) : 30 min ; panne passagère (réseau, limite de requêtes) : 1 min
  const permanent = last && (last.permanent || /404|archive vide/.test(last.message || ''));
  unavailable.set(l.id, Date.now() + (permanent ? 30 : 1) * 60000);
  throw last || new Error('langue indisponible');
}
function issueToken(key, clip) {
  const t = rid(); tokens.set(t, { key, clip, exp: Date.now() + 2 * 3600e3 });
  if (tokens.size > 5000) for (const [k, v] of tokens) if (v.exp < Date.now()) tokens.delete(k);
  return t;
}
async function serveAudio(req, res) {
  const t = tokens.get(req.params.t);
  if (!t || t.exp < Date.now()) return res.status(404).end();
  try {
    const { buf, type } = await cacheGet(t.key, t.clip);
    res.set({ 'Content-Type': type, 'Cache-Control': 'private, max-age=3600', 'Accept-Ranges': 'bytes' });
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m) {
      const a = m[1] ? +m[1] : 0, b = m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1;
      res.status(206).set('Content-Range', `bytes ${a}-${b}/${buf.length}`); return res.end(buf.subarray(a, b + 1));
    }
    res.end(buf);
  } catch (e) { res.status(502).end(); }
}

/* ---------------- manches ---------------- */
const REGION_NEAR = { europe: ['moyen-orient'], 'moyen-orient': ['europe', 'asie-sud'], 'asie-sud': ['moyen-orient', 'asie-sud-est'], 'asie-sud-est': ['asie-est', 'asie-sud'], 'asie-est': ['asie-sud-est'], afrique: ['moyen-orient'] };
function distractors(ans, n, r, mode, pool) {
  const all = shuffle(pool.filter(l => l.id !== ans.id), r);
  if (mode === 'facile' || mode === 'defi' || mode === 'survie') {
    const easy = all.filter(l => l.tier <= Math.max(2, ans.tier) && l.group !== ans.group);
    return [...easy, ...all.filter(l => !easy.includes(l))].slice(0, n);
  }
  const same = all.filter(l => l.group === ans.group), reg = all.filter(l => l.group !== ans.group && l.region === ans.region),
    near = all.filter(l => l.region !== ans.region && (REGION_NEAR[ans.region] || []).includes(l.region));
  return [...new Set([...same, ...reg, ...near, ...all])].slice(0, n);
}
function tierCap(mode, n) {
  if (mode === 'facile') return 1;
  if (mode === 'defi') return 2;
  if (mode === 'survie') return n <= 5 ? 1 : n <= 12 ? 2 : 3;
  return 3;
}
// Prépare une manche : langue + extrait + propositions. Rien de tout ça ne part chez le joueur sauf le jeton audio et les propositions.
async function makeRound(mode, n, used, seed) {
  const r = seed ? rng(seed + '|' + n) : Math.random;
  let pool = playableLangs().filter(l => l.cfg || adminClips(l.id).length);
  const cap = tierCap(mode, n);
  let cand = pool.filter(l => l.tier <= cap && !used.langs.has(l.id));
  if (cand.length < 3) cand = pool.filter(l => l.tier <= cap);
  if (!cand.length) cand = pool;
  const forced = seed && D().daily[seed] && D().daily[seed][n - 1];
  if (forced && !cand.some(l => l.id === forced) && pool.some(l => l.id === forced)) cand = [pool.find(l => l.id === forced), ...cand];
  const order = shuffle(cand, r).sort((a, b) => (b.id === forced) - (a.id === forced));
  let lang, clip;
  // 1er passage : seulement ce qui se charge vite ; 2e passage (rare) : on accepte d'attendre une archive
  for (const fast of seed ? [false] : [true, false]) {
    for (const l of order.slice(0, fast ? 14 : 4)) {
      try { clip = await getClip(l, r, { exclude: used.clips, seeded: !!seed, fast }); lang = l; break; } catch (e) { /* langue suivante */ }
    }
    if (lang) break;
  }
  if (!lang) { console.warn('[langue] aucune langue chargée pour la manche', n, mode); throw new Error('Impossible de charger un extrait audio pour le moment. Réessaie dans un instant.'); }
  used.langs.add(lang.id); used.clips.add(clip.key);
  const mc = MODES[mode] || MODES.facile;
  const choicePool = mode === 'expert' ? [] : pool;
  const choices = mc.choices ? shuffle([lang, ...distractors(lang, mc.choices - 1, r, mode, choicePool)], r).map(publicLang) : null;
  return { n, lang: lang.id, token: issueToken(clip.key, clip), gender: clip.gender, choices, created: Date.now(), startAt: 0, answered: false };
}
const publicRound = (rd, extra = {}) => ({ n: rd.n, audio: '/lg/a/' + rd.token, choices: rd.choices, ...extra });
function langInfo(id) {
  const l = langById(id) || { id, name: id, countries: [] };
  return { id: l.id, name: l.name, native: l.native, speakers: l.speakers, fact: l.fact, countries: (l.countries || []).map(c => ({ name: c[0], code: c[1] })) };
}
function points(ok, t, streak) {
  if (!ok) return { base: 0, speed: 0, streak: 0, total: 0 };
  const base = 1000, speed = Math.round(500 * Math.max(0, 1 - t / ROUND_MS)), st = streak >= 2 ? Math.min(500, 100 * (streak - 1)) : 0;
  return { base, speed, streak: st, total: base + speed + st };
}

/* ---------------- joueurs : XP, badges, statistiques ---------------- */
const BADGES = [
  ['premiere', '🎧', 'Première écoute', 'Terminer une partie'],
  ['assidu', '📅', 'Assidu', 'Terminer 10 parties'],
  ['serie5', '🔥', 'En feu', '5 bonnes réponses de suite'],
  ['serie10', '☄️', 'Inarrêtable', '10 bonnes réponses de suite'],
  ['parfait', '💯', 'Sans faute', '10/10 sur une partie de 10 manches'],
  ['eclair', '⚡', 'Éclair', 'Bonne réponse en moins de 3 secondes'],
  ['expert', '🎓', 'Oreille d’expert', '7 bonnes réponses ou plus en mode expert'],
  ['survivant', '🛡️', 'Survivant', 'Atteindre la manche 15 en survie'],
  ['poly15', '🌍', 'Globe-trotteur', 'Reconnaître 15 langues différentes'],
  ['poly40', '🗺️', 'Polyglotte', 'Reconnaître 40 langues différentes'],
  ['defi5', '🗓️', 'Fidèle au rendez-vous', 'Jouer 5 défis du jour'],
  ['multi', '🏆', 'Champion du salon', 'Gagner une partie multijoueur']
];
const level = xp => { let lv = 1; while (xp >= 50 * lv * (lv + 1)) lv++; return { level: lv, from: 50 * (lv - 1) * lv, to: 50 * lv * (lv + 1) }; };
function player(pid, name) {
  const g = D();
  const p = g.players[pid] = g.players[pid] || { name: name || 'Joueur', xp: 0, games: 0, rounds: 0, ok: 0, time: 0, timed: 0, bestStreak: 0, langs: {}, badges: [], records: {}, history: [], friends: [], daily: {}, created: Date.now() };
  if (name) p.name = clean(name, 16) || p.name;
  return p;
}
// Enregistre une partie terminée ; renvoie XP gagnée, nouveaux badges, record.
function recordGame(pid, name, mode, ans, extra = {}) {
  const g = D(), p = player(pid, name);
  const score = ans.reduce((s, a) => s + a.pts, 0), ok = ans.filter(a => a.ok).length;
  let streak = 0, best = 0; for (const a of ans) { streak = a.ok ? streak + 1 : 0; best = Math.max(best, streak); }
  p.games++; p.rounds += ans.length; p.ok += ok; p.bestStreak = Math.max(p.bestStreak, best);
  for (const a of ans) {
    const s = p.langs[a.lang] = p.langs[a.lang] || [0, 0]; s[1]++; if (a.ok) s[0]++;
    const gs = g.langStats[a.lang] = g.langStats[a.lang] || [0, 0]; gs[1]++; if (a.ok) gs[0]++;
    if (a.t != null) { p.time += a.t; p.timed++; }
  }
  const prevBest = p.records[mode] || 0, isRecord = score > prevBest;
  if (isRecord) p.records[mode] = score;
  const xpGain = Math.round(score / 40) + 20 + (extra.won ? 50 : 0), before = level(p.xp).level;
  p.xp += xpGain;
  p.history.unshift({ mode, score, ok, n: ans.length, at: Date.now() }); p.history = p.history.slice(0, 15);
  if (mode === 'defi') p.daily[dayKey()] = score;
  if (extra.friends) for (const f of extra.friends) if (f !== pid && !p.friends.includes(f)) p.friends.push(f);
  p.friends = p.friends.slice(-50);
  const known = Object.values(p.langs).filter(s => s[0] > 0).length;
  const earn = {
    premiere: true, assidu: p.games >= 10, serie5: best >= 5, serie10: best >= 10,
    parfait: ans.length === 10 && ok === 10, eclair: ans.some(a => a.ok && a.t != null && a.t < 3000),
    expert: mode === 'expert' && ok >= 7, survivant: mode === 'survie' && ans.length >= 15,
    poly15: known >= 15, poly40: known >= 40, defi5: Object.keys(p.daily).length >= 5, multi: !!extra.won
  };
  const fresh = BADGES.filter(b => earn[b[0]] && !p.badges.includes(b[0])).map(b => b[0]);
  p.badges.push(...fresh);
  let entry = null;
  if (mode !== 'multi') {
    entry = { id: rid(6), pid, name: p.name, mode, score, ok, n: ans.length, day: dayKey(), at: Date.now() };
    g.scores.push(entry);
    if (g.scores.length > 3000) {
      const keep = new Set(Object.keys(MODES).flatMap(m => g.scores.filter(s => s.mode === m).sort((a, b) => b.score - a.score).slice(0, 50)));
      g.scores = g.scores.filter((s, i) => keep.has(s) || i >= g.scores.length - 2500);
    }
  }
  save();
  const lv = level(p.xp);
  return { score, ok, best, entry, record: { best: Math.max(prevBest, score), previous: prevBest, isNew: isRecord && prevBest > 0, first: prevBest === 0 },
    xp: { gained: xpGain, total: p.xp, ...lv, up: lv.level > before }, badges: fresh.map(id => badgeInfo(id)) };
}
const badgeInfo = id => { const b = BADGES.find(x => x[0] === id); return b && { id: b[0], icon: b[1], name: b[2], desc: b[3] }; };

function board(period, mode, me) {
  const g = D(), from = period === 'day' ? dayKey() : period === 'week' ? daysAgo(6) : '0000';
  const best = {};
  for (const s of g.scores) {
    if (s.mode !== mode || s.day < from || g.banned.includes(s.pid)) continue;
    if (!best[s.pid] || s.score > best[s.pid].score) best[s.pid] = s;
  }
  const list = Object.values(best).sort((a, b) => b.score - a.score || a.at - b.at);
  const pos = me ? list.findIndex(s => s.pid === me) : -1;
  return { list: list.slice(0, 50).map((s, i) => ({ rank: i + 1, name: s.name, score: s.score, ok: s.ok, n: s.n, me: s.pid === me, id: s.id })), me: pos >= 0 ? { rank: pos + 1, of: list.length, score: list[pos].score } : null, total: list.length };
}
function profile(pid) {
  const g = D(), p = g.players[pid];
  if (!p) return { exists: false, level: level(0), badges: BADGES.map(b => ({ ...badgeInfo(b[0]), got: false })) };
  const langsKnown = Object.entries(p.langs).map(([id, s]) => ({ id, name: (langById(id) || {}).name || id, ok: s[0], n: s[1] })).sort((a, b) => b.n - a.n);
  const friends = [pid, ...p.friends].map(f => g.players[f] && { name: g.players[f].name, xp: g.players[f].xp, level: level(g.players[f].xp).level, me: f === pid }).filter(Boolean).sort((a, b) => b.xp - a.xp);
  return { exists: true, name: p.name, xp: p.xp, level: level(p.xp), games: p.games, rounds: p.rounds, ok: p.ok, pct: p.rounds ? Math.round(100 * p.ok / p.rounds) : 0,
    avg: p.timed ? Math.round(p.time / p.timed / 100) / 10 : null, bestStreak: p.bestStreak, records: p.records, history: p.history,
    badges: BADGES.map(b => ({ ...badgeInfo(b[0]), got: p.badges.includes(b[0]) })), langs: langsKnown, friends, dailyDone: p.daily[dayKey()] != null ? p.daily[dayKey()] : null };
}

/* ---------------- parties solo ---------------- */
// Au démarrage, prépare tranquillement les archives des langues courantes qui ne passent pas par l'API rapide
// (les langues les plus courantes d'abord ; une archive à la fois pour ne pas surcharger le serveur)
setTimeout(async () => {
  for (const l of LANGS.filter(x => x.cfg).sort((a, b) => a.tier - b.tier)) {
    if (!tarReady(l.cfg)) { try { await fillTar(l, 'dev'); } catch (e) { console.warn('[langue] préparation', l.id, e.message); } }
    await new Promise(ok => setTimeout(ok, 1500));
  }
  console.log('[langue] archives prêtes :', Object.keys(tarPools).length);
}, 5000).unref();

const sessions = new Map();
setInterval(() => { for (const [k, s] of sessions) if (Date.now() - s.touched > 3600e3) sessions.delete(k); }, 10 * 60000).unref();
function prepNext(s) {
  if (s.over || s.next) return;
  s.next = makeRound(s.mode, s.round + 1, s.used, s.seed);
  s.next.catch(() => {});
}
async function soloStart({ token, name, mode }) {
  if (!MODES[mode]) throw new Error('Mode inconnu.');
  if (!token || String(token).length < 8) throw new Error('Identifiant manquant, recharge la page.');
  const pid = pidOf(token), nm = clean(name, 16) || 'Joueur';
  const g = D();
  let seed = null;
  if (mode === 'defi') {
    seed = dayKey();
    const p = player(pid, nm);
    if (p.daily[seed] != null) throw new Error('Tu as déjà joué le défi du jour (' + p.daily[seed] + ' points). Reviens demain !');
  }
  const s = { id: rid(), pid, name: nm, mode, seed, round: 1, lives: MODES[mode].lives || null, total: MODES[mode].rounds, streak: 0, answers: [], used: { langs: new Set(), clips: new Set() }, touched: Date.now(), over: false };
  s.cur = await makeRound(mode, 1, s.used, seed);
  if (seed) { player(pid, nm).daily[seed] = 0; save(); }
  sessions.set(s.id, s);
  prepNext(s);
  return { sid: s.id, mode, label: MODES[mode].label, total: s.total === Infinity ? null : s.total, lives: s.lives, roundMs: ROUND_MS, round: publicRound(s.cur), langs: mode === 'expert' ? playableLangs().map(publicLang).sort((a, b) => a.name.localeCompare(b.name, 'fr')) : null };
}
function sess(sid) { const s = sessions.get(sid); if (!s) throw new Error('Partie introuvable (le serveur a peut-être redémarré). Relance une partie.'); s.touched = Date.now(); return s; }
function soloGo({ sid }) {
  const s = sess(sid);
  if (!s.cur.startAt) s.cur.startAt = Date.now();
  return { deadline: s.cur.startAt + ROUND_MS, now: Date.now() };
}
function soloAnswer({ sid, choice }) {
  const s = sess(sid), rd = s.cur;
  if (rd.answered) throw new Error('Manche déjà validée.');
  rd.answered = true;
  const now = Date.now(); if (!rd.startAt) rd.startAt = rd.created;
  const t = now - rd.startAt, late = t > ROUND_MS + GRACE_MS;
  const ok = !late && choice === rd.lang;
  s.streak = ok ? s.streak + 1 : 0;
  const pts = points(ok, Math.min(t, ROUND_MS), s.streak);
  s.answers.push({ lang: rd.lang, ok, t: late || choice == null ? null : Math.min(t, ROUND_MS), pts: pts.total, chosen: choice || null });
  if (!ok && s.lives) s.lives--;
  const score = s.answers.reduce((a, x) => a + x.pts, 0);
  s.over = (s.lives !== null && s.lives <= 0) || s.round >= s.total || s.round >= 200;
  const res = { ok, late, chosen: choice ? publicLang(langById(choice) || { id: choice, name: choice }) : null, answer: langInfo(rd.lang), pts, score, streak: s.streak, lives: s.lives, round: s.round, over: s.over };
  if (s.over) res.summary = finishSolo(s); else prepNext(s);
  return res;
}
async function soloNext({ sid }) {
  const s = sess(sid);
  if (s.over) throw new Error('La partie est terminée.');
  if (!s.cur.answered) return { round: publicRound(s.cur) };
  prepNext(s);
  try { s.cur = await s.next; } finally { s.next = null; }
  s.round = s.cur.n;
  prepNext(s);
  return { round: publicRound(s.cur), lives: s.lives };
}
function finishSolo(s) {
  sessions.delete(s.id);
  const rec = recordGame(s.pid, s.name, s.mode, s.answers);
  const timed = s.answers.filter(a => a.t != null && a.ok);
  const uniq = (arr) => [...new Map(arr.map(a => [a.lang, (langById(a.lang) || {}).name || a.lang])).values()];
  const day = board('day', s.mode, s.pid), all = board('all', s.mode, s.pid);
  return { mode: s.mode, label: MODES[s.mode].label, score: rec.score, ok: rec.ok, n: s.answers.length, pct: s.answers.length ? Math.round(100 * rec.ok / s.answers.length) : 0,
    avgTime: timed.length ? Math.round(timed.reduce((a, x) => a + x.t, 0) / timed.length / 100) / 10 : null, bestStreak: rec.best,
    found: uniq(s.answers.filter(a => a.ok)), missed: uniq(s.answers.filter(a => !a.ok)), record: rec.record, xp: rec.xp, badges: rec.badges,
    rank: { day: day.me, all: all.me }, day: s.seed };
}

/* ---------------- admin ---------------- */
async function testLang(id) {
  const l = langById(id); if (!l) throw new Error('Langue inconnue.');
  unavailable.delete(id);
  const c = await getClip(l, Math.random, {});
  const { buf } = await bufCache.get(c.key);
  return { ok: true, source: c.key.startsWith('gh|') ? 'import' : c.ready ? 'archive' : 'API rapide', kb: Math.round(buf.length / 1024), token: issueToken(c.key, c) };
}
function adminState() {
  const g = D();
  const players = Object.entries(g.players).map(([pid, p]) => ({ pid, name: p.name, xp: p.xp, level: level(p.xp).level, games: p.games, pct: p.rounds ? Math.round(100 * p.ok / p.rounds) : 0, banned: g.banned.includes(pid) })).sort((a, b) => b.xp - a.xp);
  return {
    langs: langs().map(l => ({ ...l, clips: adminClips(l.id).length, source: l.cfg ? (tarReady(l.cfg) ? 'archive (' + Object.values(tarPools[l.cfg]).reduce((a, x) => a + x.length, 0) + ' extraits en cache)' : src[l.cfg] ? (src[l.cfg].mode === 'rows' ? 'API rapide' : 'archive') : 'pas encore chargée') : (adminClips(l.id).length ? 'import' : 'aucune'), down: (unavailable.get(l.id) || 0) > Date.now(), stats: g.langStats[l.id] || [0, 0], builtin: LANGS.some(x => x.id === l.id) })),
    clips: g.clips, players, scores: g.scores.slice(-200).reverse(), daily: g.daily, today: dayKey(), modes: Object.fromEntries(Object.entries(MODES).map(([k, v]) => [k, v.label]))
  };
}
function adminLang(b) {
  const g = D(), id = clean(b.id, 12).toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!id) throw new Error('Identifiant requis (ex. « sq »).');
  const fields = {};
  if (b.name != null) fields.name = clean(b.name, 40);
  if (b.native != null) fields.native = clean(b.native, 40);
  if (b.tier != null) fields.tier = Math.min(3, Math.max(1, b.tier | 0));
  if (b.group != null) fields.group = clean(b.group, 30);
  if (b.region != null) fields.region = clean(b.region, 30);
  if (b.speakers != null) fields.speakers = clean(b.speakers, 80);
  if (b.fact != null) fields.fact = clean(b.fact, 400);
  if (b.cfg != null) fields.cfg = clean(b.cfg, 30).replace(/[^a-z_]/g, '');
  if (b.countries != null) fields.countries = String(b.countries).split(/[;\n]/).map(x => x.split(':')).filter(x => x[0].trim()).map(x => [clean(x[0], 40), +x[1] || 0]);
  if (b.disabled != null) fields.disabled = !!b.disabled;
  const builtin = LANGS.some(l => l.id === id), custom = g.custom.find(l => l.id === id);
  if (builtin) g.langs[id] = { ...(g.langs[id] || {}), ...fields };
  else if (custom) Object.assign(custom, fields);
  else g.custom.push({ id, cfg: '', name: id, native: '', tier: 3, group: 'autre', region: 'europe', speakers: '', countries: [], fact: '', ban: [], ...fields });
  unavailable.delete(id); delete src[(langById(id) || {}).cfg];
  save();
}
function adminLangDel(id) {
  const g = D();
  if (LANGS.some(l => l.id === id)) g.langs[id] = { ...(g.langs[id] || {}), disabled: true };
  else g.custom = g.custom.filter(l => l.id !== id);
  save();
}
const MAGIC = [['RIFF', 'audio/wav', 'wav'], ['ID3', 'audio/mpeg', 'mp3'], ['OggS', 'audio/ogg', 'ogg'], ['fLaC', 'audio/flac', 'flac']];
async function adminClip(b) {
  const l = langById(b.lang); if (!l) throw new Error('Langue inconnue.');
  const buf = Buffer.from(String(b.data || ''), 'base64');
  if (buf.length < 2000 || buf.length > 3e6) throw new Error('Fichier vide ou trop gros (3 Mo maximum).');
  const head = buf.toString('latin1', 0, 4);
  let m = MAGIC.find(x => head.startsWith(x[0]));
  if (!m && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) m = ['', 'audio/mpeg', 'mp3'];
  if (!m) throw new Error('Format non reconnu : WAV, MP3, OGG ou FLAC.');
  const id = rid(9), file = `lg-audio/${id}.${m[2]}`;
  await store.putFile(file, buf.toString('base64'), 'Devine la langue : extrait importé');
  D().clips.push({ id, lang: l.id, file, type: m[1], tier: Math.min(3, Math.max(1, b.tier | 0 || l.tier)), gender: ['h', 'f'].includes(b.gender) ? b.gender : 'x', note: clean(b.note, 80), at: Date.now() });
  unavailable.delete(l.id); save();
  return id;
}

module.exports = {
  MODES, ROUND_MS, BADGES, pidOf, dayKey, langs, playableLangs, publicLang, langInfo, makeRound, publicRound, points, recordGame, board, profile,
  soloStart, soloGo, soloAnswer, soloNext, serveAudio, testLang, adminState, adminLang, adminLangDel, adminClip, level, D, save, tidyWav
};
