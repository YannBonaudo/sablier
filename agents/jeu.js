// Règles du jeu et état partagé. Joueurs, équipes et fusion viennent du Sablier (../partie.js).
import { equipe, joueur, maj, melange, sain } from '../partie.js';
import { MOTS } from './mots.js';

export const NEUTRE = 2, ASSASSIN = 3, INFINI = -1;
export const COULEURS = ['rouge', 'bleu'];

export const valide = s => !!s && typeof s === 'object' && !!s.p && typeof s.p === 'object' &&
  Object.entries(s.p).every(([id, j]) => /^\w{1,20}$/.test(id) && j && typeof j.n === 'string' && j.n.length <= 16 && (j.e === 0 || j.e === 1) && Number.isFinite(j.v) && sain({ ...j, n: 0 })) &&
  (s.g === null || (Number.isFinite(s.g?.rev) && ['salon', 'indice', 'devine', 'fin'].includes(s.g.ph) && sain({ ...s.g, ind: null, jr: null }) && [...(s.g.jr || []), s.g.ind].every(i => !i || (typeof i.m === 'string' && i.m.length <= 30 && sain({ ...i, m: 0 })))));

/* ---------- Avant la partie ---------- */
export const creer = (s, id) => maj(s, { h: id, ph: 'salon', np: 1, vu: [] }, id);
export const volontaire = (s, id) => joueur(s, id, { r: [s.g.np, Date.now()] });
// Maître-espion : le dernier volontaire, sinon la personne suivante dans l'équipe. null = au hasard.
export const prochainChef = (s, e) => {
  const l = equipe(s, e), v = l.filter(j => j.r?.[0] === s.g.np).sort((a, b) => b.r[1] - a.r[1])[0];
  if (v) return v.id;
  const i = l.findIndex(j => j.id === s.g.ch?.[e]);
  return i < 0 ? null : l[(i + 1) % l.length].id;
};
export const jouable = s => [0, 1].every(e => equipe(s, e).length >= 2);
export const lancer = (s, id) => {
  const tous = MOTS.map((_, i) => i);
  let vu = s.g.vu, libres = tous.filter(c => !vu.includes(c));
  if (libres.length < 25) { vu = []; libres = tous; }
  const c = melange(libres).slice(0, 25), eq = Math.random() < .5 ? 0 : 1;
  const cle = melange([...Array(9).fill(eq), ...Array(8).fill(1 - eq), ...Array(7).fill(NEUTRE), ASSASSIN]);
  return maj(s, { ph: 'indice', c, cle, ouv: [], eq, deb: eq, ch: [0, 1].map(e => prochainChef(s, e) ?? melange(equipe(s, e))[0].id), vu: [...vu, ...c], ind: null, jr: [], tn: (s.g.tn || 0) + 1, np: s.g.np + 1, der: null, bo: 0, w: null }, id);
};

/* ---------- La partie ---------- */
export const reste = (g, e) => g.cle.filter((k, i) => k === e && !g.ouv.includes(i)).length;
const nu = m => m.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]/g, '');
const base = m => nu(m).replace(/(?<=.{3})[sx]$/, '');
// Renvoie { non } si l'indice est interdit, { doute } s'il ressemble trop à un mot visible.
export const controle = (g, m) => {
  if (!nu(m)) return { non: 'Écris ton indice.' };
  if (/\s/.test(m)) return { non: 'Un seul mot, sans espace.' };
  for (const i of g.c.keys()) {
    if (g.ouv.includes(i)) continue;
    const v = MOTS[g.c[i]], a = base(m), b = base(v), [court, long] = a.length < b.length ? [a, b] : [b, a];
    if (a === b) return { non: `« ${v} » est sur la table.` };
    if (court.length >= 3 && long.includes(court)) return { doute: `« ${m} » ressemble à « ${v} », qui est sur la table. S'ils sont de la même famille, l'indice est interdit.` };
  }
  return {};
};
export const donner = (s, id, m, n) => maj(s, { ph: 'devine', ind: { m, n, k: 0 }, jr: [...s.g.jr, { m, n, e: s.g.eq, l: [] }], der: null, bo: 0 }, id);
// Un essai de plus que le nombre annoncé. Zéro et l'infini ne limitent pas.
export const essais = g => g.ind.n > 0 ? g.ind.n + 1 - g.ind.k : Infinity;
export const choisir = (s, id, c) => joueur(s, id, { z: s.p[id].z?.[0] === s.g.tn && s.p[id].z[1] === c ? null : [s.g.tn, c] });
export const choix = (s, id) => { const z = s.p[id]?.z; return z && s.g.ph === 'devine' && z[0] === s.g.tn && !s.g.ouv.includes(z[1]) ? z[1] : null; };
const main = (s, d, id) => maj(s, { ...d, ph: 'indice', eq: 1 - s.g.eq, ind: null, tn: s.g.tn + 1 }, id);

export const reveler = (s, id, c) => {
  const g = s.g, k = g.cle[c], ouv = [...g.ouv, c], d = { ouv, der: { id, c }, jr: g.jr.map((x, i) => i === g.jr.length - 1 ? { ...x, l: [...x.l, c] } : x) };
  if (k === ASSASSIN) return maj(s, { ...d, ph: 'fin', w: 1 - g.eq }, id);
  for (const e of [0, 1]) if (!reste({ ...g, ouv }, e)) return maj(s, { ...d, ph: 'fin', w: e }, id);
  const ind = { ...g.ind, k: g.ind.k + 1 };
  return k === g.eq && (g.ind.n <= 0 || ind.k <= g.ind.n) ? maj(s, { ...d, ind }, id) : main(s, d, id);
};
export const arreter = (s, id) => main(s, { der: null }, id);
// Indice invalide : le tour s'arrête et l'autre maître-espion peut couvrir une de ses cartes.
export const contester = (s, id) => main(s, { der: null, bo: 1 }, id);
export const bonus = (s, id, c) => { const ouv = [...s.g.ouv, c], d = { ouv, bo: 0, der: { id, c } }; return maj(s, reste({ ...s.g, ouv }, s.g.eq) ? d : { ...d, ph: 'fin', w: s.g.eq }, id); };
export const remplacer = (s, id) => maj(s, { ch: s.g.ch.map((x, e) => e === s.p[id].e ? id : x) }, id);
export const auSalon = (s, id) => maj(s, { ph: 'salon', h: id }, id);
