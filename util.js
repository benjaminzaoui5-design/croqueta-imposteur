// Outils partagés
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);

// Comparaison tolérante des réponses (accents, majuscules, articles, petites fautes)
function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, ' ')
    .replace(/^(le|la|les|l|the|un|une|a) /, '').trim().replace(/\s+/g, ' ');
}
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function matches(guess, answers) {
  const g = norm(guess); if (!g) return false;
  return String(answers).split('|').some(alt => {
    const a = norm(alt); if (!a) return false;
    if (g === a) return true;
    if (a.length >= 4 && (` ${g} `).includes(` ${a} `)) return true;
    const tol = a.length >= 12 ? 3 : a.length >= 7 ? 2 : a.length >= 4 ? 1 : 0;
    return lev(g, a) <= tol;
  });
}
module.exports = { rnd, shuffle, clean, norm, matches };
