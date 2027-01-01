import { demarrer, esc, s2 } from '../socle.js';
import { presents } from '../partie.js';
import * as J from './jeu.js';
import { THEMES } from './themes.js';

const COQUE = 'M30 2C46 2 58 26 58 45 58 63 46 74 30 74S2 63 2 45C2 26 14 2 30 2Z';
const entier = '<svg viewBox="-2 0 64 76" aria-hidden="true"><path d="' + COQUE + '" fill="#fff" stroke="#17131f" stroke-width="5"/></svg>';
const casse = '<svg viewBox="-2 0 64 76" aria-hidden="true"><path d="M8 20C16 4 26 16 36 9s24 2 22 18 6 20-3 32-19 3-29 8S-1 62 2 46-1 34 8 20Z" fill="#fff" stroke="#17131f" stroke-width="5"/><circle cx="31" cy="39" r="14" fill="#ffb01e" stroke="#17131f" stroke-width="4"/></svg>';
const numero = n => `<svg viewBox="-2 0 64 76" aria-hidden="true"><path d="${COQUE}" fill="${n ? '#ffd12e' : '#f1eff5'}" stroke="#17131f" stroke-width="3"/>${n ? `<text x="30" y="56">${n}</text>` : ''}</svg>`;
const DESSIN = `<svg viewBox="0 0 384 330" aria-hidden="true"><path fill="#17131f" d="M282 196 352 128c8-8 20 6 12 14l-68 72Z"/><ellipse cx="164" cy="222" rx="150" ry="86" fill="#17131f"/><ellipse cx="164" cy="212" rx="130" ry="70" fill="#3a3348"/><path fill="#fff" d="M62 206c8-30 40-20 62-34s50-10 62 6 42 0 54 20-6 34-26 42-34 24-62 20-34 4-58-8-38-24-32-46Z"/><path fill="#e7e3ee" d="M62 212c-4 20 10 30 32 42s30 4 58 8 42-12 62-20 34-20 28-38c-2 14-18 20-32 26-20 8-30 22-58 18s-36 4-58-6-28-16-32-30Z"/><ellipse cx="136" cy="208" rx="31" ry="25" fill="#ffb01e"/><ellipse cx="127" cy="200" rx="10" ry="6" fill="#ffe08a"/><path fill="#fff" d="M196 22c28-10 58 18 66 48l-14 10-12-12-14 16-14-12-14 14-12-14-12 8c-8-28 2-50 26-58Z"/><path fill="#e7e3ee" d="M222 20c20 6 34 28 40 50l-14 10-12-12c2-20-2-36-14-48Z"/><path fill="#fff" d="m86 62 12 12 14-12 12 14 14-10 12 12 12-8c6 30-10 56-36 60s-46-22-50-56Z"/><path fill="#e7e3ee" d="m150 78 12-8c6 30-10 56-36 60 16-12 24-30 24-52Z"/><path d="M196 196q12 10 24 0M200 180v4M216 180v4" stroke="#17131f" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
const regles = `<details><summary>Les règles</summary><div class="pile"><p>Vous jouez tous ensemble. Le but : finir ${J.MANCHES} manches avec au moins un œuf entier.</p><p>À chaque manche, un thème s’affiche et chacun reçoit un numéro secret, de 1 à 10, tous différents. Le thème dit ce que vaut un 1 et ce que vaut un 10.</p><p>Chacun invente à voix haute une réponse qui correspond à son numéro, sans jamais le dire. Le chef répond en premier, puis les autres dans l’ordre qu’ils veulent.</p><p>Le chef classe ensuite les réponses, du plus petit numéro au plus grand, la sienne comprise. Les autres ne l’aident pas.</p><p>On révèle les numéros un par un. Chaque numéro plus petit que celui d’avant casse un œuf. Si tous les œufs sont cassés, c’est l’omelette : vous avez perdu.</p><p>Le chef change à chaque manche. Il y a un œuf par joueur au départ. À partir de 9 joueurs, le chef n’a pas de numéro : il classe seulement les réponses, et il y a un œuf de moins.</p></div></details>`;

const vues = c => {
  const { moi, S, U } = c;
  const oeufs = g => { const k = J.casses(g); return `<div class="oeufs" role="img" aria-label="${g.oe - k} œuf${s2(g.oe - k)} entier${s2(g.oe - k)} sur ${g.oe}">${Array.from({ length: g.oe }, (_, i) => i < g.oe - k ? entier : casse).join('')}</div>`; };
  const bord = g => `<div class="bord"><span>Manche ${g.ma} sur ${J.MANCHES}</span>${oeufs(g)}</div>`;
  const theme = g => { const [t, un, dix] = THEMES[g.th]; return `<h1 class="sit">${esc(t)}</h1><ul class="echelle"><li class="f1"><b>1</b>${esc(un)}</li><li class="f0"><b>10</b>${esc(dix)}</li></ul>`; };
  const oeuf = n => `<button data-a="cacher" aria-label="${U.cache ? 'Voir mon numéro' : `Ton numéro : ${n}. Le cacher`}">${numero(U.cache ? 0 : n)}</button>`;
  const sansChef = g => c.enLigne(g.chef) ? '' : `<button data-a="sansChef">${esc(c.nomDe(g.chef))} n’est plus là : passer au chef suivant</button>`;
  const dit = (s, id) => { const r = J.reponse(s, id); return `<span>${esc(c.nomDe(id))}${r ? `<small>${esc(r)}</small>` : ''}</span>`; };

  return {
    salon(s) {
      const g = s.g, l = presents(s), ok = l.length >= J.MIN;
      return `<main class="page"><h1>${l.length > 1 ? `Vous êtes ${l.length}` : 'Invite tes amis'}</h1>${c.invitation()}
      <ul class="gens">${l.map(j => { const t = `<span>${esc(j.n)}</span>${!c.enLigne(j.id) ? '<small>absent</small>' : j.id === g.h ? '<small>hôte</small>' : ''}`; return `<li class="${j.id === moi ? 'moi' : ''}">${c.hote() && j.id !== moi ? `<button data-a="joueur" data-v="${esc(j.id)}">${t}</button>` : t}</li>`; }).join('')}</ul>
      ${c.hote() ? `<div class="pile"><button class="go" data-a="lancer" ${ok ? '' : 'disabled'}>Lancer la partie</button><p class="gris">${ok ? 'Touche un prénom pour le retirer ou le nommer hôte.' : `Il faut au moins ${J.MIN} joueurs.`}</p></div>` : c.attendHote()}
      ${regles}${c.sortie}</main>`;
    },
    theme(s) {
      const g = s.g, n = g.num[moi], chef = g.chef === moi, r = J.reponse(s, moi);
      return `<main class="page plat">${bord(g)}${theme(g)}
      ${n ? `<div class="mien">${oeuf(n)}<div class="pile" style="gap:4px"><h2>${U.cache ? 'Ton numéro est caché' : 'Ton numéro secret'}</h2><p class="gris">${U.cache ? 'Touche l’œuf pour le voir.' : 'Invente une réponse qui vaut ce numéro. Touche l’œuf pour le cacher.'}</p></div></div>
        ${r && !U.edit ? `<div class="ligne"><p>Ta réponse : <b>${esc(r)}</b></p><button class="nu" data-a="modifier">Modifier</button></div>`
          : `<form class="note" data-envoi="noter"><label for="rep"><span>Ta réponse, en bref <span class="gris" style="font-weight:400">(facultatif)</span></span><input id="rep" maxlength="60" autocomplete="off" enterkeyhint="send" placeholder="Pour aider le chef à s’en souvenir"></label><button>Noter</button></form>`}`
        : `<p>${chef ? 'À plus de 8, le chef n’a pas de numéro. Écoute bien les réponses.' : 'Tu n’as pas de numéro cette fois. Tu joues dès la prochaine manche.'}</p>`}
      ${chef ? `<div class="pile"><p><b>Tu es chef.</b> ${n ? 'Dis ta réponse en premier, à voix haute, puis écoute celles des autres.' : ''}</p><button class="go" data-a="classer">Tout le monde a répondu</button><button data-a="autreTheme">Changer de thème</button></div>`
        : `<p><b>${esc(c.nomDe(g.chef))}</b> est chef${g.num[g.chef] ? ' et répond en premier. Ensuite, dites vos réponses dans l’ordre que vous voulez.' : '. Dites vos réponses dans l’ordre que vous voulez.'}</p>${sansChef(g)}`}
      ${c.menu}</main>`;
    },
    ordre(s) {
      const g = s.g, chef = g.chef === moi, la = J.joueurs(s), pris = g.ord.filter(x => la.includes(x)), reste = la.filter(x => !pris.includes(x)), n = g.num[moi];
      return `<main class="page plat">${bord(g)}${theme(g)}
      <h2>${chef ? (reste.length ? 'Touche les prénoms, du plus petit numéro au plus grand' : 'C’est ton dernier mot ?') : `${esc(c.nomDe(g.chef))} classe les réponses`}</h2>
      ${pris.length ? `<ol class="rang">${pris.map((id, i) => `<li>${chef ? `<button class="r" data-a="placer" data-v="${esc(id)}" aria-label="Enlever ${esc(c.nomDe(id))}"><b>${i + 1}<sup>${i ? 'e' : 'er'}</sup></b>${dit(s, id)}</button>${i ? `<button class="haut1" data-a="monter" data-v="${esc(id)}" aria-label="Remonter ${esc(c.nomDe(id))}">↑</button>` : ''}` : `<div class="r ${id === moi ? 'moi' : ''}"><b>${i + 1}<sup>${i ? 'e' : 'er'}</sup></b>${dit(s, id)}</div>`}</li>`).join('')}</ol>` : ''}
      ${chef && pris.length ? '<p class="gris">Touche un prénom classé pour l’enlever, ou la flèche pour le remonter.</p>' : ''}
      ${reste.length ? `<ul class="rang" ${chef ? '' : 'aria-label="Pas encore classés"'}>${reste.map(id => `<li>${chef ? `<button class="r libre" data-a="placer" data-v="${esc(id)}">${dit(s, id)}</button>` : `<div class="r" style="grid-template-columns:1fr">${dit(s, id)}</div>`}</li>`).join('')}</ul>` : ''}
      ${chef ? `<button class="go" data-a="reveler" ${J.complet(s) ? '' : 'disabled'}>Valider cet ordre</button>` : ''}
      ${n ? `<div class="mien petit">${oeuf(n)}<p class="gris">${U.cache ? 'Ton numéro est caché.' : chef ? 'Ton numéro. Classe-toi aussi.' : 'Ton numéro. Ne dis rien, ne montre rien.'}</p></div>` : ''}
      ${chef ? '' : sansChef(g)}${c.menu}</main>`;
    },
    revele(s) {
      const g = s.g, tout = g.rv >= g.ord.length, e = J.erreurs(g), mene = g.chef === moi || !c.enLigne(g.chef);
      return `<main class="page plat">${bord(g)}${theme(g)}
      <ol class="rang">${g.ord.map((id, i) => { const vu = i < g.rv, non = vu && J.rate(g, i); return `<li><div class="r ${non ? 'rate' : vu ? 'vu' : ''}"><b>${vu ? g.num[id] : '?'}</b>${dit(s, id)}${non ? casse : ''}</div></li>`; }).join('')}</ol>
      ${tout ? `<div class="verdict" role="status"><h2>${e ? `${e} œuf${s2(e)} cassé${s2(e)}` : 'L’ordre est parfait'}</h2><p>${J.casses(g) >= g.oe ? 'Il n’en reste plus un seul.' : `Il en reste ${g.oe - J.casses(g)} sur ${g.oe}.`}</p></div>` : ''}
      ${mene ? `<button class="go" data-a="${tout ? 'continuer' : 'reveler'}">${tout ? (J.fini(g) ? 'Voir le résultat' : 'Manche suivante') : g.rv ? 'Révéler le suivant' : 'Révéler le premier numéro'}</button>` : `<p>${esc(c.nomDe(g.chef))} ${tout ? 'passe à la suite.' : 'révèle les numéros.'}</p>`}
      ${c.menu}</main>`;
    },
    fin(s) {
      const g = s.g, n = g.oe - g.ca;
      return `<main class="page"><div class="gagne ${n ? '' : 'perdu'}"><h1>${n ? 'Gagné !' : 'Omelette !'}</h1>${oeufs(g)}<p>${!n ? `Tous les œufs sont cassés après ${g.ma} manche${s2(g.ma)}.` : n === g.oe ? 'Aucun œuf cassé, c’est parfait.' : `${n} œuf${s2(n)} sauvé${s2(n)} sur ${g.oe}.`}</p></div>
      ${c.hote() || !c.enLigne(g.h) ? '<div class="pile"><button class="go" data-a="lancer">Rejouer</button><button data-a="salon">Revenir au salon</button></div>' : `<p>${esc(c.nomDe(g.h))} peut relancer une partie.</p>`}
      <ul class="manches">${g.jr.map(x => `<li><span>${esc(THEMES[x.th][0])}<br><span class="gris">Chef : ${esc(c.nomDe(x.chef))}</span></span><b>${x.e ? `${x.e} cassé${s2(x.e)}` : 'Parfait'}</b></li>`).join('')}</ul>${c.sortie}</main>`;
    },
  };
};

const actions = c => {
  const { moi, S, U, ecrire, son } = c;
  let pause = 0;                       // évite qu'un double appui compte deux fois
  const libre = ms => { if (Date.now() < pause) return false; pause = Date.now() + ms; return true; };
  const chef = ph => S().g.ph === ph && S().g.chef === moi;
  const mene = () => S().g.ph === 'revele' && (S().g.chef === moi || !c.enLigne(S().g.chef));
  return {
    lancer() { if (['salon', 'fin'].includes(S().g.ph) && presents(S()).length >= J.MIN) ecrire(J.lancer(S().g.h === moi ? S() : { ...S(), g: { ...S().g, h: moi } }, moi)); },
    cacher() { U.cache = !U.cache; c.dessiner(); },
    modifier() { U.edit = 1; c.dessiner(); const x = document.getElementById('rep'); x.value = J.reponse(S(), moi); x.focus(); },
    noter() { const t = document.getElementById('rep').value.trim().replace(/\s+/g, ' ').slice(0, 60); document.activeElement?.blur(); U.edit = 0; if (S().g.ph === 'theme') ecrire(J.repondre(S(), moi, t)); },
    autreTheme() { if (chef('theme') && libre(600)) ecrire(J.autreTheme(S(), moi)); },
    classer() { if (chef('theme')) ecrire(J.classer(S(), moi)); },
    placer(id) { if (chef('ordre') && libre(280)) ecrire(J.placer(S(), moi, id)); },
    monter(id) { if (chef('ordre')) ecrire(J.monter(S(), moi, id)); },
    reveler() {
      if (chef('ordre') ? !J.complet(S()) : !mene() || S().g.rv >= S().g.ord.length) return;
      if (!libre(700)) return;
      ecrire(J.reveler(S(), moi));
    },
    continuer() { if (mene() && S().g.rv >= S().g.ord.length && libre(700)) ecrire(J.continuer(S(), moi)); },
    async sansChef() { const tn = S().g.tn; if (await c.fenetre('Passer au chef suivant ?', [['oui', 'Oui, refaire cette manche']], 'Nouveau thème et nouveaux numéros pour tout le monde.') && S().g.tn === tn && ['theme', 'ordre'].includes(S().g.ph)) ecrire(J.sansChef(S(), moi)); },
  };
};

let avant = '';
demarrer({
  cle: 'omelette', titre: 'Omelette', accroche: 'Un numéro secret, une réponse à inventer, et un chef qui doit tout remettre dans l’ordre.',
  dessin: DESSIN, valide: J.valide, creer: J.creer, entrer: J.entrer, ecran: g => g.ph + g.tn, quitteEcran: U => { U.edit = 0; }, vues, actions,
  // Chaque téléphone joue le son du numéro qui vient d'apparaître.
  apres(s, { son }) {
    const g = s.g, k = g.tn + '/' + g.rv; if (g.ph !== 'revele' || k === avant) return; const neuf = avant.startsWith(g.tn + '/'); avant = k;
    if (!g.rv || (!neuf && g.rv > 1)) return;
    if (J.rate(g, g.rv - 1)) { son(300, .1, 'square', .12); son(160, .4, 'triangle', .3, .07); navigator.vibrate?.([60, 40, 120]); } else { son(520 + g.rv * 55, .16); navigator.vibrate?.(25); }
  },
});
