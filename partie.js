// Règles du jeu et état partagé. Aucune dépendance au réseau ni à l'affichage.
//
// Il n'y a pas de serveur : chaque téléphone garde l'état complet { p: joueurs, g: partie }
// et fusionne ce qu'il reçoit. Pour chaque joueur, la version `v` la plus haute gagne ;
// pour la partie, c'est la révision `rev`. La fusion donne le même résultat dans tous les ordres.
import { PAQUETS } from './mots.js';

export const EQUIPES = ['Rouges', 'Bleus'];
export const MANCHES = [
  { nom: 'Parler librement', dire: 'Décris la carte avec autant de mots que tu veux.', non: 'Interdit : dire un mot de la carte ou de la même famille, traduire, épeler, mimer.', rep: "L'équipe propose autant de réponses qu'elle veut." },
  { nom: 'Un seul mot', dire: 'Un seul mot par carte, et plus rien ensuite.', non: 'Interdit : un mot de la carte ou de la même famille, traduire, mimer.', rep: "L'équipe n'a droit qu'à une réponse par carte. Si elle est fausse, passe." },
  { nom: 'Mimer', dire: 'Plus un mot : des gestes et des bruitages.', non: 'Interdit : parler, articuler en silence, montrer un objet qui est la réponse.', rep: "L'équipe n'a droit qu'à une réponse par carte. Si elle est fausse, passe." },
];

export const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Fusion ---------- */
const plusRecent = (a, b, k) => !a ? b : !b ? a : a[k] !== b[k] ? (a[k] > b[k] ? a : b) : JSON.stringify(a) >= JSON.stringify(b) ? a : b;
export const vide = () => ({ p: {}, g: null });
export const fusion = (a, b) => {
  const p = {};
  for (const id of new Set([...Object.keys(a.p), ...Object.keys(b.p)])) p[id] = plusRecent(a.p[id], b.p[id], 'v');
  return { p, g: plusRecent(a.g, b.g, 'rev') };
};
const canon = s => JSON.stringify([Object.keys(s.p).sort().map(id => [id, s.p[id]]), s.g]);
export const pareil = (a, b) => canon(a) === canon(b);
export const empreinte = s => { let h = 2166136261; for (const c of canon(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// Tout ce qui vient du réseau et peut finir à l'écran, prénoms exceptés, se limite à des nombres et des mots simples.
export const sain = x => x === null || typeof x === 'number' || (typeof x === 'string' ? /^\w{0,900}$/.test(x) : typeof x === 'object' && Object.entries(x).every(([k, v]) => /^\w{1,20}$/.test(k) && sain(v)));
export const valide = s => !!s && typeof s === 'object' && !!s.p && typeof s.p === 'object' &&
  Object.entries(s.p).every(([id, j]) => /^\w{1,20}$/.test(id) && j && typeof j.n === 'string' && j.n.length <= 16 && (j.e === 0 || j.e === 1) && Number.isFinite(j.v)) &&
  (s.g === null || (Number.isFinite(s.g?.rev) && ['salon', 'manche', 'pret', 'tour', 'bilan', 'fin'].includes(s.g.ph) && sain(s.g)));

/* ---------- Joueurs ---------- */
export const presents = s => Object.entries(s.p).filter(([, j]) => !j.x).map(([id, j]) => ({ id, ...j })).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
export const equipe = (s, e) => presents(s).filter(j => j.e === e);
export const joueur = (s, id, d) => ({ ...s, p: { ...s.p, [id]: { ...s.p[id], ...d, v: (s.p[id]?.v || 0) + 1 } } });
// Équipe au hasard, en gardant les deux équipes équilibrées.
export const tirage = s => { const d = equipe(s, 0).length - equipe(s, 1).length; return d < 0 ? 0 : d > 0 ? 1 : Math.random() < .5 ? 0 : 1; };
export const entrer = (s, id, n) => joueur(s, id, { n, e: tirage(s), t: Date.now(), x: 0 });
export const partir = (s, id) => s.p[id] ? joueur(s, id, { x: 1 }) : s;
export const changer = (s, id) => joueur(s, id, { e: 1 - s.p[id].e });
// Deux arrivées au même instant peuvent choisir la même équipe : le dernier arrivé bascule.
export const deTrop = (s, id) => { const [a, b] = [equipe(s, 0), equipe(s, 1)], g = a.length > b.length ? a : b; return Math.abs(a.length - b.length) > 1 && g.at(-1).id === id; };
export const melerEquipes = s => { const d = Math.random() < .5 ? 0 : 1; melange(presents(s)).forEach((j, i) => { s = joueur(s, j.id, { e: (i + d) % 2 }); }); return s; };

/* ---------- Partie ---------- */
export const maj = (s, d, par) => ({ ...s, g: { ...s.g, ...d, rev: (s.g?.rev || 0) + 1, par } });
export const creer = (s, id) => maj(s, { h: id, ph: 'salon', o: { d: 'mix', n: 40, s: 30, p1: 1 }, vu: [] }, id);
export const regler = (s, id, o) => maj(s, { o: { ...s.g.o, ...o } }, id);
export const hote = (s, id) => maj(s, { h: id }, id);

export const lancer = (s, id) => {
  const { d, n } = s.g.o, { de, a } = PAQUETS[d], toutes = Array.from({ length: a - de }, (_, i) => de + i);
  let vu = s.g.vu, libres = toutes.filter(c => !vu.includes(c));
  if (libres.length < n) { vu = []; libres = toutes; }            // tout a été joué : on repart du paquet complet
  const c = melange(libres).slice(0, n);
  return maj(s, { ph: 'manche', c, vu: [...vu, ...c], pile: melange(c), m: 0, sc: [[0, 0], [0, 0], [0, 0]], st: {}, eq: Math.random() < .5 ? 0 : 1, k: [0, 0], or: [0, 1].map(e => melange(equipe(s, e).map(j => j.id))), tn: (s.g.tn || 0) + 1, tr: null }, id);
};
// L'ordre tiré au départ, moins les absents, plus ceux qui sont arrivés en cours de route.
export const ordre = (s, e) => { const ids = equipe(s, e).map(j => j.id), o = s.g.or[e].filter(i => ids.includes(i)); return [...o, ...ids.filter(i => !o.includes(i))]; };
export const orateur = s => { const o = ordre(s, s.g.eq); return o[s.g.k[s.g.eq] % o.length]; };
export const pret = (s, id) => maj(s, { ph: 'pret' }, id);
export const absent = (s, id) => maj(s, { k: s.g.k.map((x, e) => e === s.g.eq ? x + 1 : x) }, id);
export const commencer = (s, id) => maj(s, { ph: 'tour', tn: s.g.tn + 1, tr: { id, f: [], pa: [], h: '' } }, id);
export const peutPasser = s => s.g.pile.length > 1;

export const trouver = (s, id) => {
  const [c, ...pile] = s.g.pile, t = s.g.tr, tr = { ...t, f: [...t.f, c], h: t.h + 'o' };
  s = maj(s, { pile, tr }, id);
  return pile.length ? s : terminer(s, id);
};
export const passer = (s, id) => { const [c, ...pile] = s.g.pile, t = s.g.tr; return maj(s, { pile: [...pile, c], tr: { ...t, pa: [...new Set([...t.pa, c])], h: t.h + 'p' } }, id); };
export const annuler = (s, id) => {
  const t = s.g.tr, d = t.h.at(-1);
  if (!d) return s;
  const h = t.h.slice(0, -1);
  return d === 'o' ? maj(s, { pile: [t.f.at(-1), ...s.g.pile], tr: { ...t, f: t.f.slice(0, -1), h } }, id)
    : maj(s, { pile: [s.g.pile.at(-1), ...s.g.pile.slice(0, -1)], tr: { ...t, h } }, id);
};
export const terminer = (s, id) => {
  const { tr: t, pile } = s.g, rates = [...new Set([...t.pa.filter(c => pile.includes(c)), ...pile.slice(0, 1)])];
  return maj(s, { ph: 'bilan', tr: { ...t, b: [...t.f.map(c => [c, 1]), ...rates.map(c => [c, 0])] } }, id);
};
export const corriger = (s, id, c) => maj(s, { tr: { ...s.g.tr, b: s.g.tr.b.map(([x, ok]) => [x, x === c ? 1 - ok : ok]) } }, id);
export const valider = (s, id) => {
  const g = s.g, ok = g.tr.b.filter(x => x[1]).map(x => x[0]), tous = [...new Set([...g.pile, ...g.tr.f])];
  const pile = melange(tous.filter(c => !ok.includes(c)));
  const d = { sc: g.sc.map((l, m) => m === g.m ? l.map((x, e) => e === g.eq ? x + ok.length : x) : l), st: { ...g.st, [g.tr.id]: (g.st[g.tr.id] || 0) + ok.length },
    k: g.k.map((x, e) => e === g.eq ? x + 1 : x), eq: 1 - g.eq, tr: null, pile, ph: 'pret', der: { id: g.tr.id, e: g.eq, n: ok.length } };
  if (!pile.length) Object.assign(d, g.m === 2 ? { ph: 'fin' } : { ph: 'manche', m: g.m + 1, pile: melange(g.c) });
  return maj(s, d, id);
};
export const auSalon = (s, id) => maj(s, { ph: 'salon', tr: null }, id);
export const total = (g, e) => g.sc.reduce((t, l) => t + l[e], 0);
