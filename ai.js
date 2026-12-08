// Génération de parties par IA. La clé reste sur le serveur (variable Render).
// Fournisseurs : Google Gemini (GEMINI_API_KEY, offre gratuite) ou Anthropic (ANTHROPIC_API_KEY, payant). Gemini est prioritaire s'il est configuré.
// Garde-fous : quota par joueur et par jour, plafond global par jour, plafond de jetons par jour, taille des documents limitée.
const GKEY = process.env.GEMINI_API_KEY || '';
const AKEY = process.env.ANTHROPIC_API_KEY || '';
const PROVIDER = GKEY ? 'gemini' : AKEY ? 'anthropic' : '';
const KEY = GKEY || AKEY;
const MODEL = PROVIDER === 'gemini' ? (process.env.GEMINI_MODEL || 'gemini-flash-latest') : (process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5');
const USER_DAY = Math.max(1, +process.env.AI_USER_DAY || 5);          // générations par joueur et par jour
const GLOBAL_DAY = Math.max(1, +process.env.AI_DAY_LIMIT || 60);       // générations par jour pour tout le site
const TOKENS_DAY = Math.max(10000, +process.env.AI_TOKENS_DAY || 1500000); // jetons (entrée + sortie) par jour
const DOC_MAX = 60000;                                                  // caractères de document envoyés au maximum

let day = '', used = { n: 0, tokens: 0, by: {} };
const today = () => new Date().toISOString().slice(0, 10);
const reset = () => { if (day !== today()) { day = today(); used = { n: 0, tokens: 0, by: {} }; } };

function status(who) {
  reset();
  return { enabled: !!KEY, left: Math.max(0, USER_DAY - (used.by[who] || 0)), perDay: USER_DAY, siteLeft: Math.max(0, GLOBAL_DAY - used.n), model: KEY ? MODEL : null };
}

const SCHEMA = {
  qpuc: `{"title": "...", "desc": "...",
 "nine": [{"cat": "catégorie", "q": "question", "a": "réponse courte", "alt": ["variante acceptée"], "diff": 1, "src": ""}],
 "suite": [{"cat": "catégorie", "q": "question", "a": "réponse courte", "alt": [], "src": ""}],
 "face": [{"cat": "catégorie", "a": "réponse", "alt": [], "clues": ["indice le plus difficile", "indice 2", "indice 3", "indice le plus facile"], "src": ""}]}`,
  jeopardy: `{"title": "...", "desc": "...",
 "cats": [{"name": "catégorie", "items": [{"value": 100, "q": "question", "a": "réponse courte", "alt": [], "hint": "", "src": ""}]}],
 "final": {"cat": "...", "q": "...", "a": "..."}}`
};

function buildPrompt(o) {
  const g = o.game === 'jeopardy' ? 'jeopardy' : 'qpuc';
  const n = (v, d, max) => Math.max(1, Math.min(max, Math.round(+v) || d));
  const lines = [
    `Crée une partie de ${g === 'jeopardy' ? 'Jeopardy' : '« Question pour une Croquette » (inspiré de Questions pour un champion)'} en ${o.lang || 'français'}.`,
    o.prompt ? `Demande de l'utilisateur : « ${String(o.prompt).slice(0, 1500)} »` : '',
    o.theme ? `Thème : ${String(o.theme).slice(0, 120)}.` : '',
    `Difficulté : ${o.diff || 'mélangée'}. Public : ${o.audience || 'adultes, soirée entre amis'}. Ton : ${o.tone || 'convivial'}.`,
    g === 'jeopardy'
      ? `Structure : ${n(o.cats, 6, 8)} catégories de ${n(o.per, 5, 6)} questions, valeurs ${Array.from({ length: n(o.per, 5, 6) }, (_, i) => (i + 1) * 100).join(', ')} (difficulté croissante), plus une question « final ».`
      : `Structure : ${n(o.nine, 20, 40)} questions « 9 points gagnants » (diff 1, 2 ou 3 = points), ${n(o.suite, 18, 30)} questions « 4 à la suite » réparties en ${n(o.cats, 4, 6)} catégories, et ${n(o.face, 6, 10)} séries de 4 indices pour le face-à-face (du plus difficile au plus facile).`
  ];
  return lines.filter(Boolean).join('\n');
}

const SYSTEM = `Tu écris des questions de quiz pour des soirées entre amis. Règles strictes :
- Chaque question doit avoir une seule bonne réponse, factuellement exacte et vérifiable. N'invente jamais un fait.
- Si tu n'es pas sûr d'un fait, ne pose pas la question.
- Réponses courtes (1 à 5 mots), avec des variantes acceptées dans "alt" (orthographes, noms courts).
- Si un document est fourni : utilise en priorité les informations du document, et indique la page dans "src" (ex. "p. 4") quand le document contient des marqueurs de page.
- Si la demande porte sur des personnes privées (amis, famille) dont tu ne connais rien : écris des questions modèles et laisse "a" vide ("") avec "src": "à compléter". Ne devine jamais une information personnelle.
- Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour, au format :`;

async function generate(who, o) {
  reset();
  if (!KEY) { const e = new Error("La génération par IA n'est pas encore activée sur ce site (clé API manquante côté serveur)."); e.code = 503; throw e; }
  if ((used.by[who] || 0) >= USER_DAY) { const e = new Error(`Tu as atteint la limite de ${USER_DAY} générations aujourd'hui. Reviens demain !`); e.code = 429; throw e; }
  if (used.n >= GLOBAL_DAY || used.tokens >= TOKENS_DAY) { const e = new Error("Le quota d'IA du site est épuisé pour aujourd'hui. Réessaie demain."); e.code = 429; throw e; }
  const g = o.game === 'jeopardy' ? 'jeopardy' : 'qpuc';
  let user = buildPrompt(o);
  if (o.doc) user += `\n\nDocument fourni (extrait, ${String(o.doc).length > DOC_MAX ? 'tronqué' : 'complet'}) :\n<<<\n${String(o.doc).slice(0, DOC_MAX)}\n>>>`;
  used.by[who] = (used.by[who] || 0) + 1; used.n++;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 120000);
  let r;
  try {
    r = PROVIDER === 'gemini'
      ? await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
        method: 'POST', signal: ctl.signal,
        headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM + '\n' + SCHEMA[g] }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 16000 } })
      })
      : await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: ctl.signal,
        headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: 12000, system: SYSTEM + '\n' + SCHEMA[g], messages: [{ role: 'user', content: user }] })
      });
  } catch (e) { used.by[who]--; used.n--; throw new Error(e.name === 'AbortError' ? "L'IA a mis trop de temps à répondre, réessaie avec une demande plus courte." : "Impossible de joindre l'IA pour le moment."); }
  finally { clearTimeout(t); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { used.by[who]--; used.n--; console.error('[ia]', PROVIDER, r.status, j.error && j.error.message); throw new Error(r.status === 429 ? "L'IA gratuite est très demandée en ce moment : réessaie dans une minute." : "L'IA a refusé la demande (" + r.status + ').'); }
  if (j.usage) used.tokens += (j.usage.input_tokens || 0) + (j.usage.output_tokens || 0);
  if (j.usageMetadata) used.tokens += j.usageMetadata.totalTokenCount || 0;
  const text = PROVIDER === 'gemini' ? (((j.candidates || [])[0] || {}).content || { parts: [] }).parts.filter(p => !p.thought).map(p => p.text || '').join('') : (j.content || []).map(c => c.text || '').join('');
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  let out; try { out = JSON.parse(text.slice(a, b + 1)); } catch (e) { throw new Error("La réponse de l'IA était mal formée, réessaie."); }
  out.game = g; out.source = 'ai';
  if (g === 'jeopardy' && out.final) out.jset = { values: [100, 200, 300, 400, 500], dd: 1, time: 0, final: out.final };
  return out;
}

module.exports = { status, generate };
