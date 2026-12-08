// Données de la page admin, sauvegardées dans le dépôt GitHub (fichier admin-data.json)
// Variables Render : GITHUB_TOKEN (clé avec droit « Contents : read and write » sur le dépôt), GITHUB_REPO (facultatif)
const REPO = process.env.GITHUB_REPO || 'benjaminzaoui5-design/croqueta-imposteur';
const TOKEN = process.env.GITHUB_TOKEN || '';
const FILE = 'admin-data.json';
const URL = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
const headers = () => ({ Authorization: 'Bearer ' + TOKEN, 'User-Agent': 'croqueta-jeux', Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' });

let data = { days: {}, disabled: { tracks: [], jeopardy: [], quiz: [] }, extra: {}, boards: [], lg: {} };
let sha = null;
let status = TOKEN ? 'chargement…' : 'Clé GitHub absente : les modifications seront perdues au prochain redémarrage du serveur.';
let timer = null, saving = Promise.resolve();

function normalize(d) {
  d = d && typeof d === 'object' ? d : {};
  return {
    days: d.days && typeof d.days === 'object' ? d.days : {},
    disabled: { tracks: [].concat(d.disabled?.tracks || []), jeopardy: [].concat(d.disabled?.jeopardy || []), quiz: [].concat(d.disabled?.quiz || []) },
    extra: d.extra && typeof d.extra === 'object' ? d.extra : {},
    boards: Array.isArray(d.boards) ? d.boards : [],
    lg: d.lg && typeof d.lg === 'object' ? d.lg : {},
    qreports: Array.isArray(d.qreports) ? d.qreports : [],
    imp: d.imp && typeof d.imp === 'object' ? d.imp : {}
  };
}

async function load() {
  if (!TOKEN) return;
  try {
    const r = await fetch(URL, { headers: headers() });
    if (r.status === 404) { status = 'ok'; return; }
    const j = await r.json();
    if (!j.content) { status = 'Erreur GitHub : ' + (j.message || r.status); return; }
    sha = j.sha;
    data = normalize(JSON.parse(Buffer.from(j.content, 'base64').toString('utf8')));
    status = 'ok';
  } catch (e) { status = 'Erreur de lecture GitHub : ' + e.message; }
}

async function push() {
  if (!TOKEN) return;
  const body = { message: 'Admin : mise à jour des réglages', content: Buffer.from(JSON.stringify(data, null, 1)).toString('base64') };
  if (sha) body.sha = sha;
  try {
    const r = await fetch(URL, { method: 'PUT', headers: headers(), body: JSON.stringify(body) });
    const j = await r.json();
    if (j.content) { sha = j.content.sha; status = 'ok'; }
    else if (r.status === 409 || r.status === 422) { await load(); status = 'Conflit résolu, réessayez la dernière modification si elle manque.'; }
    else status = 'Erreur de sauvegarde GitHub : ' + (j.message || r.status);
  } catch (e) { status = 'Erreur de sauvegarde GitHub : ' + e.message; }
}

function save() {
  clearTimeout(timer);
  timer = setTimeout(() => { saving = saving.then(push); }, 1200);
}

// Ajoute un fichier (ex. un extrait audio importé) dans le dépôt GitHub
async function putFile(path, base64, message) {
  if (!TOKEN) throw new Error('Clé GitHub absente (variable GITHUB_TOKEN sur Render).');
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, { method: 'PUT', headers: headers(), body: JSON.stringify({ message, content: base64 }) });
  const j = await r.json();
  if (!j.content) throw new Error('Erreur GitHub : ' + (j.message || r.status));
  return j.content.path;
}

module.exports = {
  REPO, putFile,
  load, save,
  get: () => data,
  status: () => status,
  configured: () => !!TOKEN,
  disabled: (kind, key) => data.disabled[kind].includes(key),
  extra: (key) => data.extra[key] || ''
};
