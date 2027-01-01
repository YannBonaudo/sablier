// Règles et état partagé. Jeu coopératif : pas d'équipes.
import { joueur, maj, melange, presents, sain } from '../partie.js';
import { THEMES } from './themes.js';

export const MANCHES = 5, MIN = 4;
export const valide = s => !!s && typeof s === 'object' && !!s.p && typeof s.p === 'object' &&
  Object.entries(s.p).every(([id, j]) => /^\w{1,20}$/.test(id) && j && typeof j.n === 'string' && j.n.length <= 16 && Number.isFinite(j.v) && (!j.a || (typeof j.a[1] === 'string' && j.a[1].length <= 60)) && sain({ ...j, n: 0, a: null })) &&
  (s.g === null || (Number.isFinite(s.g?.rev) && ['salon', 'theme', 'ordre', 'revele', 'fin'].includes(s.g.ph) && sain(s.g)));

export const creer = (s, id) => maj(s, { h: id, ph: 'salon', vus: [], tn: 0 }, id);
export const entrer = (s, id, n) => joueur(s, id, { n, e: 0, t: Date.now(), x: 0 });
const la = s => presents(s).map(j => j.id);
const themeNeuf = vus => { const tous = THEMES.map((_, i) => i); let l = tous.filter(i => !vus.includes(i)); if (!l.length) { vus = []; l = tous; } const th = melange(l)[0]; return { th, vus: [...vus, th] }; };

// Jusqu'à 8 joueurs, le chef a un numéro et répond en premier. À partir de 9, il se contente de classer.
const manche = (s, chef) => {
  const ids = la(s), r = melange(ids.length > 8 ? ids.filter(i => i !== chef) : ids).slice(0, 10), n = melange([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  if (ids.length <= 8 && !r.includes(chef)) r[0] = chef;
  return { ph: 'theme', chef, num: Object.fromEntries(r.map((id, i) => [id, n[i]])), ord: [], rv: 0, tn: s.g.tn + 1, ...themeNeuf(s.g.vus) };
};
const suivant = s => { const l = la(s), t = s.p[s.g.chef]?.t ?? 0; return (presents(s).find(j => j.t > t && j.id !== s.g.chef) || { id: l.find(i => i !== s.g.chef) || l[0] }).id; };
export const lancer = (s, id) => {
  const l = la(s), chef = s.g.chef && l.includes(s.g.chef) ? suivant(s) : melange(l)[0];
  return maj(s, { ma: 1, oe: l.length > 8 ? Math.min(10, l.length - 1) : l.length, ca: 0, jr: [], ...manche(s, chef) }, id);
};
// Nouveau tour `tn` : les réponses déjà notées ne valent plus pour ce thème.
export const autreTheme = (s, id) => maj(s, { ...themeNeuf(s.g.vus), tn: s.g.tn + 1 }, id);
export const repondre = (s, id, t) => joueur(s, id, { a: [s.g.tn, t] });
export const reponse = (s, id) => s.p[id]?.a?.[0] === s.g.tn ? s.p[id].a[1] : '';
// Ceux qui ont un numéro et sont toujours là.
export const joueurs = s => la(s).filter(id => s.g.num[id]);
export const classer = (s, id) => maj(s, { ph: 'ordre', ord: [] }, id);
export const placer = (s, id, j) => maj(s, { ord: s.g.ord.includes(j) ? s.g.ord.filter(x => x !== j) : [...s.g.ord, j] }, id);
export const monter = (s, id, j) => { const o = [...s.g.ord], i = o.indexOf(j); if (i > 0) [o[i - 1], o[i]] = [o[i], o[i - 1]]; return maj(s, { ord: o }, id); };
export const complet = s => { const l = joueurs(s), o = s.g.ord.filter(x => l.includes(x)); return l.length > 0 && o.length === l.length; };
export const reveler = (s, id) => s.g.ph === 'ordre' ? maj(s, { ph: 'revele', ord: s.g.ord.filter(x => joueurs(s).includes(x)), rv: 0 }, id) : maj(s, { rv: Math.min(s.g.rv + 1, s.g.ord.length) }, id);
// Une erreur par carte plus petite que celle d'avant.
export const rate = (g, i) => i > 0 && g.num[g.ord[i]] < g.num[g.ord[i - 1]];
export const erreurs = (g, n = g.rv) => g.ord.slice(0, n).filter((_, i) => rate(g, i)).length;
export const casses = g => Math.min(g.oe, g.ca + (g.ph === 'revele' ? erreurs(g) : 0));
export const fini = g => g.ma === MANCHES || casses(g) >= g.oe;
export const continuer = (s, id) => {
  const g = s.g, d = { ca: casses(g), jr: [...g.jr, { th: g.th, chef: g.chef, e: erreurs(g, g.ord.length) }] };
  return maj(s, fini(g) ? { ...d, ph: 'fin' } : { ...d, ma: g.ma + 1, ...manche(s, suivant(s)) }, id);
};
// Le chef a disparu : on refait la même manche avec le suivant.
export const sansChef = (s, id) => maj(s, { ...manche(s, suivant(s)) }, id);
