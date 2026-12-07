// Lecture d'un plateau JeopardyLabs (page /play/...) -> { name, cats:[{ name, qs:[{ q, a, qi:[], ai:[] }] }] }
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const unesc = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));

const goodUrl = u => /^https:\/\/[^\s"'<>]{4,600}$/i.test(u);
function imgs(h) {
  const out = [];
  h.replace(/<img[^>]*\ssrc="([^"]+)"/gi, (_, u) => { u = unesc(u); if (goodUrl(u) && out.length < 3) out.push(u); });
  return out;
}
function text(h) {
  const t = unesc(h
    .replace(/<img[^>]*>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ''));
  return t.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n').slice(0, 600);
}

function parse(html) {
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || 'Plateau';
  const name = unesc(title).replace(/\s*Jeopardy Template\s*$/i, '').trim().slice(0, 60) || 'Plateau';
  const catNames = [...html.matchAll(/cat-cell"[^>]*>([\s\S]*?)<\/div>/g)].map(m => text(m[1]).replace(/\n/g, ' '));
  const cols = catNames.map(n => ({ name: n.slice(0, 50) || 'Thème', qs: [] }));
  const re = /data-row="(\d+)" data-col="(\d+)"[\s\S]*?<div class="front answer"[^>]*>([\s\S]*?)<\/div>\s*<div class="back question"[^>]*>([\s\S]*?)<\/div>/g;
  const qhtml = html.slice(Math.max(0, html.indexOf('grid-row-questions')));
  for (const m of qhtml.matchAll(re)) {
    const col = cols[+m[2]]; if (!col) continue;
    col.qs.push({ q: text(m[3]), a: text(m[4]), qi: imgs(m[3]), ai: imgs(m[4]) });
  }
  const cats = cols.filter(c => c.qs.length >= 5).map(c => ({ name: c.name, qs: c.qs.slice(0, 5) }));
  if (cats.length < 2) throw new Error("Plateau illisible (il faut au moins 2 thèmes de 5 questions).");
  return { name, cats: cats.slice(0, 6) };
}

// Télécharge un plateau à partir d'un lien jeopardylabs.com
async function fromUrl(link) {
  const m = String(link || '').trim().match(/^(?:https?:\/\/)?(?:www\.)?jeopardylabs\.com\/(?:play|edit|print)\/([a-z0-9-]{1,120})\b/i);
  if (!m) throw new Error('Colle un lien du type jeopardylabs.com/play/…');
  const url = 'https://jeopardylabs.com/play/' + m[1].toLowerCase();
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': 'Mozilla/5.0 (La Croqueta)' } });
    if (!r.ok) throw new Error('JeopardyLabs a répondu ' + r.status + '. Le plateau est-il public ?');
    const html = (await r.text()).slice(0, 3e6);
    return { ...parse(html), src: url };
  } finally { clearTimeout(t); }
}

module.exports = { parse, fromUrl };
