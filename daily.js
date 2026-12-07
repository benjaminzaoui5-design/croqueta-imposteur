// Calcul des réponses du jour (Foodle et Rapdle), identique au calcul fait dans le navigateur
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const store = require('./store');
const { RAPPERS } = require('./rappers');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'dishes.js'), 'utf8'), sandbox);
const DISHES = sandbox.window.DISHES;

function parisDay(date = new Date()) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date).split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 11, 7)) / 864e5) + 1;
}
function dateOf(num) {
  const d = new Date(Date.UTC(2026, 11, 7) + (num - 1) * 864e5);
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}
function order(n, seed) {
  let a = Array.from({ length: n }, (_, i) => i), t = seed;
  const r = () => { t |= 0; t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const POOLS = {
  facile: { seed: 101, list: RAPPERS.filter(r => r[7] === 1) },
  normal: { seed: 202, list: RAPPERS.filter(r => r[7] <= 2) },
  difficile: { seed: 303, list: RAPPERS }
};
const FOODLE_ORDER = order(DISHES.length, 2525);
const RAP_ORDER = Object.fromEntries(Object.entries(POOLS).map(([k, p]) => [k, order(p.list.length, p.seed)]));
const at = (arr, num) => arr[((num - 1) % arr.length + arr.length) % arr.length];

function computed(game, num) {
  if (game === 'foodle') return DISHES[at(FOODLE_ORDER, num)][0];
  const diff = game.split(':')[1];
  return POOLS[diff].list[at(RAP_ORDER[diff], num)][0];
}
const override = (game, num) => store.get().days[game + ':' + num] || null;
const GAMES = ['foodle', 'rapdle:facile', 'rapdle:normal', 'rapdle:difficile'];

module.exports = {
  DISHES, RAPPERS, POOLS, GAMES, parisDay, dateOf, computed, override,
  answer: (game, num) => override(game, num) || computed(game, num),
  // ce que le navigateur reçoit : seulement les réponses forcées par l'admin
  todayOverrides(num = parisDay()) { return { num, overrides: Object.fromEntries(GAMES.map(g => [g, override(g, num)])) }; }
};
