import * as P from '../partie.js';
import * as J from './jeu.js';
import { MOTS } from './mots.js';
import { ouvrir } from '../reseau.js';

const app = document.getElementById('app'), info = document.getElementById('info');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ', GARDE = 432e5;
const propre = c => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
const range = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('agents.' + k)); localStorage.setItem('agents.' + k, JSON.stringify(v)); } catch { return null; } };

const moi = range('id') || [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
range('id', moi);
let U = { vue: 'accueil', nom: range('nom') || '', code: propre(location.hash.slice(1)), err: '', nb: 1 };
let R = null, verrou = 0, copie = '', dedans = false;

const S = () => R?.etat;
const suisLa = () => { const j = S()?.p[moi]; return !!j && !j.x; };
const nomDe = id => S().p[id]?.n || 'Quelqu’un';
const hote = () => S().g.h === moi;
const enLigne = id => id === moi || Date.now() - (R.vus[id] || R.debut) < 26000;
const ecrire = s => { R.ecrire(s); memoriser(); dessiner(); };
const memoriser = () => { if (R?.etat.g) range('partie', { code: U.code, t: Date.now(), s: R.etat }); };
const lien = () => location.origin + location.pathname + '#' + U.code;
const s2 = n => n > 1 ? 's' : '';
const nombre = n => n === J.INFINI ? '∞' : n;

let audio = null, veille = null;
const reveillerSon = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
const son = (f, d = .12, type = 'sine', v = .2, dec = 0) => { if (!audio) return; try { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + dec; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d); } catch {} };
const allumer = async () => { try { if (!document.hidden && (!veille || veille.released)) veille = await navigator.wakeLock.request('screen'); } catch {} };

/* ---------- Connexion (même principe que le Sablier) ---------- */
const rejoindre = async (code, creer) => {
  U.code = code; U.err = ''; U.vue = 'attente'; dessiner();
  const garde = range('partie'), etat = !creer && garde?.code === code && Date.now() - garde.t < GARDE && J.valide(garde.s) ? garde.s : P.vide();
  try { R = await ouvrir(code, moi, { etat, change: recu, statut: etatRelais, sel: 'agents-1', valide: J.valide }); } catch { U.vue = 'accueil'; U.err = 'Ce navigateur ne permet pas la connexion. Ouvre le lien dans Safari ou Chrome.'; return dessiner(); }
  R.debut = Date.now(); try { history.replaceState(null, '', '#' + code); } catch {}
  U.vue = 'partie'; allumer();
  if (creer) ecrire(P.entrer(J.creer(P.vide(), moi), moi, U.nom)); else setTimeout(entrer, 1200);
  dessiner();
};
const entrer = () => {
  if (!R || !S().g || suisLa() || U.exclu) return;
  ecrire(P.entrer(S(), moi, U.nom));
  for (const d of [900 + Math.random() * 500, 2600 + Math.random() * 900]) setTimeout(() => { if (suisLa() && !S().g.ch?.includes(moi) && P.deTrop(S(), moi)) ecrire(P.changer(S(), moi)); }, d);
};
const quitter = () => { dedans = false; if (suisLa()) R.ecrire(P.partir(S(), moi)); R?.fermer(); R = null; Object.assign(U, { vue: 'accueil', code: '', exclu: false }); try { localStorage.removeItem('agents.partie'); history.replaceState(null, '', location.pathname); } catch {} dessiner(); };
let tourVu = 0;
const recu = s => {
  if (dedans && s.p[moi]?.x) U.exclu = true;
  if (s.g && !suisLa() && !U.exclu && Date.now() - R.debut > 1200) setTimeout(entrer, Math.random() * 300);
  if (s.g?.tn !== tourVu) { tourVu = s.g?.tn; verrou = Date.now() + 700; }       // l'écran vient de changer : on ignore l'appui en cours
  memoriser(); dessiner();
};
let horsLigne = 0;
const etatRelais = () => { clearTimeout(horsLigne); if (!R) return; if (R.nb()) info.textContent = ''; else horsLigne = setTimeout(() => { if (R && !R.nb()) info.textContent = 'Connexion en cours…'; }, 2500); };

/* ---------- Écrans ---------- */
const DESSIN = `<svg viewBox="0 0 320 400" aria-hidden="true"><path fill="#ffd12e" d="M24 400c4-70 40-104 92-118l44 30 44-30c52 14 88 48 92 118Z"/><path fill="#f0b400" d="M204 282c52 14 88 48 92 118H160v-88Z"/><path fill="#fff" d="M128 262h64v40l-32 30-32-30Z"/><path fill="#17131f" d="M150 318h20l8 82h-36Z"/><path fill="#ffd12e" d="M116 282 92 246l34-16 34 82-22 40Z"/><path fill="#d99f00" d="m204 282 24-36-34-16-34 82 22 40Z"/><path fill="#f3c9a5" d="M104 150h112v62c0 36-26 62-56 62s-56-26-56-62Z"/><path fill="#dba57c" d="M160 150h56v62c0 36-26 62-56 62Z"/><path fill="#17131f" d="M92 172h62v14c0 18-12 30-29 30s-31-12-31-30ZM166 172h62l-2 14c0 18-14 30-31 30s-29-12-29-30ZM150 174h20v8h-20Z"/><path fill="#fff" d="M102 180h18l-10 20c-5-4-8-11-8-20ZM176 180h18l-12 22c-4-5-6-12-6-22Z" opacity=".35"/><path d="M142 246q18 10 36 0" stroke="#17131f" stroke-width="5" fill="none" stroke-linecap="round"/><path fill="#17131f" d="M34 142c40-14 84-18 126-18s86 4 126 18c8 4 6 18-4 18-40-4-82-6-122-6s-82 2-122 6c-10 0-12-14-4-18Z"/><path fill="#2c2638" d="M92 132 106 62c3-16 30-18 54-6 24-12 51-10 54 6l14 70c-44-8-92-8-136 0Z"/><path fill="#17131f" d="M160 56c24-12 51-10 54 6l14 70c-22-4-45-6-68-6Z"/><path fill="#fff" d="m92 132 4-20c42-8 86-8 128 0l4 20c-44-8-92-8-136 0Z"/></svg>`;
const MARQUE = ['<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="currentColor"/></svg>', '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0 12 6 6 12 0 6Z" fill="currentColor"/></svg>', '', '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1 1 11" stroke="currentColor" stroke-width="3"/></svg>'];
const SENS = ['agent rouge', 'agent bleu', 'passant', 'assassin'];
const regles = `<details><summary>Les règles</summary><div class="pile"><p>25 mots cachent des agents rouges, des agents bleus, des passants et un assassin. Seuls les deux maîtres-espions savent qui est qui.</p><p>À son tour, le maître-espion donne un mot et un nombre : « Fruit, 2 » veut dire que deux de ses mots ont un lien avec les fruits. Il ne dit rien d’autre, même avec son visage.</p><p>Son équipe révèle les cartes une par une. Un agent de sa couleur : elle continue, jusqu’à un essai de plus que le nombre annoncé. Un passant ou un agent adverse : le tour s’arrête. L’assassin : l’équipe perd tout de suite.</p><p>Il faut au moins un essai, puis l’équipe peut s’arrêter quand elle veut. La première équipe dont tous les agents sont révélés gagne. Celle qui commence en a 9, l’autre 8.</p><p>L’indice doit porter sur le sens des mots. Interdits : un mot visible sur la table, un mot de la même famille, une traduction. Avec 0 (« aucun de nos mots ») ou ∞, le nombre d’essais est libre.</p></div></details>`;
const menu = '<button class="nu" data-a="menu">Options</button>';

const V = {
  accueil() {
    const c = U.code.length === 5 ? U.code : '', g = range('partie'), encore = !c && g && Date.now() - g.t < GARDE && g.s?.p?.[moi] && !g.s.p[moi].x ? esc(g.code) : '';
    return `<div class="accueil"><div class="affiche">${DESSIN}</div><main class="page"><div class="pile" style="gap:4px"><h1>Agents secrets</h1><p class="gris">Deux équipes, 25 mots, un assassin. Chacun sur son téléphone.</p></div>
    ${encore ? `<button class="go" data-a="revenir" data-v="${encore}">Revenir dans la partie ${encore}</button>` : ''}
    <label for="nom">Ton prénom<input id="nom" maxlength="16" autocomplete="given-name" enterkeyhint="go" value="${esc(U.nom)}"></label>
    ${c ? `<button class="go" data-a="rejoindre">Rejoindre la partie ${c}</button><button class="nu" data-a="oublier">Ce n’est pas la bonne partie</button>`
      : `<div class="pile"><button class="${encore ? '' : 'go'}" data-a="creer">Créer une partie</button><div style="display:grid;grid-template-columns:1fr auto;gap:10px"><input id="code" class="code" aria-label="Code de la partie" placeholder="Code reçu" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false"><button data-a="rejoindre">Rejoindre</button></div></div>`}
    <p role="alert" style="color:var(--e0);font-weight:700">${esc(U.err)}</p></main></div>`;
  },
  attente: () => `<main class="page"><h1>Partie ${U.code}</h1><p>${R && Date.now() - R.debut > 9000 ? (R.nb() ? 'Personne ne répond avec ce code. Vérifie-le, ou demande à quelqu’un de la partie de rallumer son téléphone.' : 'Impossible de joindre le relais. Essaie en 4G plutôt qu’en wifi.') : 'Connexion à la partie…'}</p><button data-a="quitter">Retour</button></main>`,
  exclu: () => '<main class="page"><h1>Tu as été retiré de la partie</h1><button class="go" data-a="revenirDedans">Revenir dans la partie</button><button data-a="quitter">Quitter</button></main>',

  salon(s) {
    const g = s.g, moiE = s.p[moi].e, chef = hote(), ch = [0, 1].map(e => J.prochainChef(s, e)), ok = J.jouable(s);
    const q = qrcode(0, 'M'); q.addData(lien()); q.make();
    return `<main class="page"><h1>Tu es chez les <span style="color:var(--e${moiE})">${P.EQUIPES[moiE]}</span></h1>
    <div class="partage"><div>${q.createSvgTag({ cellSize: 4, margin: 8, scalable: true, alt: 'QR code pour rejoindre la partie' })}</div><div class="pile"><div>Code de la partie<b>${U.code}</b></div><button data-a="partager">${copie || 'Envoyer le lien'}</button></div></div>
    <div class="equipes">${[0, 1].map(e => `<section class="f${e}"><h2>${P.EQUIPES[e]}, ${P.equipe(s, e).length}</h2><ul class="pile" style="gap:6px">${P.equipe(s, e).map(j => { const t = `<span>${esc(j.n)}</span>${!enLigne(j.id) ? '<small>absent</small>' : j.id === ch[e] ? '<small>espion</small>' : j.id === g.h ? '<small>hôte</small>' : ''}`; return `<li class="${j.id === moi ? 'moi' : ''}">${chef ? `<button data-a="joueur" data-v="${esc(j.id)}">${t}</button>` : t}</li>`; }).join('')}</ul></section>`).join('')}</div>
    <div class="chefs"><p>${ch[moiE] === moi ? 'Tu seras <b>maître-espion</b> : tu verras qui est qui, et tu donneras les indices.' : ch[moiE] ? `<b>${esc(nomDe(ch[moiE]))}</b> sera votre maître-espion : la personne qui donne les indices.` : 'Votre maître-espion, qui donne les indices, sera tiré au hasard.'}</p>${ch[moiE] === moi ? '' : '<button data-a="volontaire">Je veux être maître-espion</button>'}</div>
    ${chef ? `<button data-a="meler">Mélanger les équipes</button><div class="pile"><button class="go" data-a="lancer" ${ok ? '' : 'disabled'}>Lancer la partie</button><p class="gris">${ok ? 'Touche un prénom pour le changer d’équipe ou le retirer.' : 'Il faut au moins 2 joueurs par équipe : un maître-espion et un agent.'}</p></div>`
      : `<p>${enLigne(g.h) && s.p[g.h] && !s.p[g.h].x ? `<b>${esc(nomDe(g.h))}</b> lance la partie quand tout le monde est là.` : `${esc(nomDe(g.h))} n’est plus connecté. <button class="nu" data-a="hote">Devenir l’hôte</button>`}</p>`}
    ${regles}<button class="nu" data-a="quitter">Quitter la partie</button></main>`;
  },

  indice: s => table(s), devine: s => table(s), fin: s => table(s),
};

const grille = (s, montre, actif) => {
  const g = s.g, qui = {};
  for (const j of P.presents(s)) { const c = J.choix(s, j.id); if (c !== null && j.e === g.eq) (qui[c] ||= []).push(j); }
  return `<div class="grille ${montre && g.ph !== 'fin' ? 'cle' : ''}">${g.c.map((m, i) => {
    const k = g.cle[i], vu = g.ouv.includes(i), a = qui[i] || [], libre = actif(i);
    const cl = vu ? 'v' + k + (g.der?.c === i ? ' neuf' : '') : montre ? 'k' + k : a.some(j => j.id === moi) ? 'a' : '';
    const dit = vu ? `, ${SENS[k]}, révélé` : montre ? `, ${SENS[k]}` : '';
    return `<button class="c ${cl}" data-a="carte" data-v="${i}" ${libre ? '' : 'disabled'} aria-label="${esc(MOTS[m])}${dit}"><span>${esc(MOTS[m])}</span>${vu || montre ? MARQUE[k] : ''}${a.length && !vu ? `<i>${a.slice(0, 3).map(j => `<u>${esc([...j.n][0].toUpperCase())}</u>`).join('')}${a.length > 3 ? `<u>+${a.length - 3}</u>` : ''}</i>` : ''}</button>`;
  }).join('')}</div>`;
};

const table = s => {
  const g = s.g, e = s.p[moi].e, chef = g.ch.includes(moi) && g.ch[e] === moi, aMoi = e === g.eq, maitre = g.ch[g.eq], fin = g.ph === 'fin', eq = fin ? g.w : g.eq, autre = P.EQUIPES[1 - g.eq];
  const der = g.der ? `${esc(nomDe(g.der.id))} a révélé « ${esc(MOTS[g.c[g.der.c]])} » : ${SENS[g.cle[g.der.c]]}.` : '';
  const sel = J.choix(s, moi), reste = [0, 1].map(x => J.reste(g, x));
  let bande, geste = '', actif = () => false;
  if (fin) {
    const ass = g.cle[g.der.c] === J.ASSASSIN;
    bande = `<h1>Les ${P.EQUIPES[g.w]} gagnent</h1><p>${ass ? `${esc(nomDe(g.der.id))} a révélé l’assassin : « ${esc(MOTS[g.c[g.der.c]])} ».` : 'Tous leurs agents sont révélés.'}</p>`;
    geste = hote() || !enLigne(g.h) ? '<div class="pile"><button class="go" data-a="lancer">Revanche, nouveaux maîtres-espions</button><button data-a="salon">Changer les équipes</button></div>' : `<p>${esc(nomDe(g.h))} peut relancer une partie.</p>`;
  } else if (g.ph === 'indice') {
    if (chef && aMoi) {
      actif = i => !!g.bo && g.cle[i] === e && !g.ouv.includes(i);
      bande = `${g.bo ? '<p><b>Bonus :</b> l’indice adverse était invalide. Touche une de tes cartes pour la couvrir, ou donne ton indice.</p>' : ''}<form id="fi"><input id="mot" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="true" enterkeyhint="done" aria-label="Ton indice" placeholder="Ton indice"><div class="nb"><button type="button" data-a="nb" data-v="-1" aria-label="Moins">−</button><b id="nb" aria-live="polite">${nombre(U.nb)}</b><button type="button" data-a="nb" data-v="1" aria-label="Plus">+</button></div>${U.avis ? `<p class="erreur" role="alert" style="grid-column:1/-1">${esc(U.avis)}</p>` : ''}<button class="go">${U.doute ? 'Donner quand même' : 'Donner l’indice'}</button></form>`;
    } else bande = `${der ? `<p>${der}</p>` : ''}<h1>${aMoi ? `${esc(nomDe(maitre))} cherche votre indice` : `Au tour des ${P.EQUIPES[g.eq]}`}</h1>${chef ? '<p>Prépare ton prochain indice.</p>' : aMoi ? '' : `<p>${esc(nomDe(maitre))} cherche un indice.</p>`}`;
  } else {
    const n = J.essais(g), suite = n === Infinity ? 'Autant d’essais que vous voulez.' : `${n} essai${s2(n)} possible${s2(n)}.`;
    bande = `<h1>${esc(g.ind.m)}, ${nombre(g.ind.n)}</h1><p>${der || `Indice de ${esc(nomDe(maitre))}.`} ${suite}</p>`;
    if (aMoi && !chef) {
      actif = i => !g.ouv.includes(i);
      geste = `<div class="geste"><button data-a="arreter" ${g.ind.k ? '' : 'disabled'}>${g.ind.k ? 'S’arrêter là' : 'Un essai minimum'}</button><button class="go" data-a="reveler" data-v="${sel ?? ''}" ${sel === null ? 'disabled' : ''}>${sel === null ? 'Touche un mot' : `Révéler « ${esc(MOTS[g.c[sel]])} »`}</button></div>`;
    } else if (chef && !aMoi) geste = '<button data-a="contester">L’indice est invalide</button>';
    else geste = `<p class="gris">${aMoi ? 'Ton équipe cherche. Ne dis rien, ne montre rien.' : `Les ${P.EQUIPES[g.eq]} cherchent.`}</p>`;
  }
  const perdu = !fin && !enLigne(g.ch[e]) && !chef || !s.p[g.ch[e]] || s.p[g.ch[e]].x || s.p[g.ch[e]].e !== e;
  return `<main class="table"><div class="score"><div class="f0">${P.EQUIPES[0]} <b>${reste[0]}</b></div><div class="m">${chef ? 'Tu es<br>maître-espion' : 'Agents<br>à trouver'}</div><div class="f1">${P.EQUIPES[1]} <b>${reste[1]}</b></div></div>
  <section class="indice f${eq}">${bande}</section>${grille(s, chef || fin, actif)}${geste}
  ${perdu && !fin ? `<button data-a="remplacer">${esc(nomDe(g.ch[e]))} n’est plus là : devenir maître-espion</button>` : ''}
  ${chef && !fin ? '<p class="legende"><span><i class="k0"></i>Rouges</span><span><i class="k1"></i>Bleus</span><span><i class="k2"></i>Passants</span><span><i class="k3"></i>Assassin</span></p>' : ''}
  ${g.jr.length ? `<details ${fin ? 'open' : ''}><summary>Indices donnés</summary><ul class="journal">${g.jr.map(x => `<li><i class="pastille f${x.e}" style="margin:0"></i><b>${esc(x.m)}, ${nombre(x.n)}</b><span class="gris">${x.l.map(c => esc(MOTS[g.c[c]]) + (g.cle[c] === x.e ? '' : ` (${SENS[g.cle[c]]})`)).join(', ')}</span></li>`).reverse().join('')}</ul></details>` : ''}
  ${fin ? '<button class="nu" data-a="quitter">Quitter</button>' : menu}</main>`;
};

/* ---------- Affichage ---------- */
let dernier = '', cle = '';
const ajuster = () => { for (const x of app.querySelectorAll('.c span')) { const p = x.parentElement.clientWidth - 10, l = x.offsetWidth; if (l > p) x.style.fontSize = Math.floor(p / l * 100) + '%'; } };
const dessiner = () => {
  const s = S();
  let v = U.vue;
  if (v === 'partie') v = U.exclu ? 'exclu' : !s?.g || !suisLa() ? 'attente' : s.g.ph;
  if (suisLa()) dedans = true;
  const html = V[v](s), k = v + (s?.g?.np ?? '') + (v === 'indice' ? s.g.tn : ''), ecran = ['indice', 'devine', 'fin'].includes(v) ? 'table' + s.g.np : v;
  if (html === dernier) return;
  const garde = {}; for (const i of app.querySelectorAll('input')) garde[i.id] = i.value;
  const act = document.activeElement, f = act?.id, sel = act?.selectionStart, ouvert = app.querySelector('details')?.open, y = scrollY, meme = ecran === app.dataset.ecran;
  app.innerHTML = dernier = html; app.dataset.ecran = ecran;
  if (k === cle) { for (const i in garde) { const x = document.getElementById(i); if (x) x.value = garde[i]; } const x = f && document.getElementById(f); if (x) { x.focus({ preventScroll: true }); if (sel != null && x.setSelectionRange) x.setSelectionRange(sel, sel); } }
  if (meme) { if (ouvert) { const d = app.querySelector('details'); if (d) d.open = true; } scrollTo(0, y); } else scrollTo(0, 0);
  cle = k; ajuster();
};
document.fonts?.ready.then(ajuster);
addEventListener('resize', () => { for (const x of app.querySelectorAll('.c span')) x.style.fontSize = ''; ajuster(); });
setInterval(() => { if (R) dessiner(); }, 3000);

/* ---------- Gestes ---------- */
const prenom = () => { U.nom = (document.getElementById('nom')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 16); range('nom', U.nom); if (U.nom) return true; U.err = 'Écris ton prénom.'; dessiner(); document.getElementById('nom').focus(); return false; };
const fenetre = (titre, boutons, texte = '') => new Promise(ok => {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog"><h2>${titre}</h2>${texte ? `<p>${texte}</p>` : ''}${boutons.map(([v, t]) => `<button value="${v}">${t}</button>`).join('')}<button class="nu" value="">Fermer</button></form>`;
  d.onclose = () => { d.remove(); ok(d.returnValue); }; d.onclick = e => { if (e.target === d) d.close(''); };
  document.body.append(d); d.showModal();
});
const agent = () => { const g = S().g; return g.ph === 'devine' && S().p[moi].e === g.eq && g.ch[g.eq] !== moi; };
const libre = () => Date.now() > verrou;
const oublierIndice = () => Object.assign(U, { nb: 1, avis: '', doute: '' });

const A = {
  creer() { if (prenom()) rejoindre([...crypto.getRandomValues(new Uint8Array(5))].map(x => LETTRES[x % LETTRES.length]).join(''), true); },
  rejoindre() { const c = U.code.length === 5 ? U.code : propre(document.getElementById('code')?.value); if (!prenom()) return; if (c.length < 5) { U.err = 'Le code fait 5 lettres.'; return dessiner(); } rejoindre(c); },
  revenir(v) { rejoindre(v); },
  oublier() { U.code = ''; try { history.replaceState(null, '', location.pathname); } catch {} dessiner(); },
  revenirDedans() { U.exclu = false; dedans = false; entrer(); dessiner(); },
  async quitter() { if (!suisLa() || await fenetre('Quitter la partie ?', [['oui', 'Oui, quitter']])) quitter(); },
  async partager() {
    const d = { title: 'Agents secrets', text: `Rejoins la partie ${U.code}`, url: lien() };
    try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(d.url); copie = 'Lien copié'; } catch { copie = 'Donne le code à voix haute'; }
    dessiner(); setTimeout(() => { copie = ''; dessiner(); }, 2500);
  },
  hote() { ecrire(P.hote(S(), moi)); },
  volontaire() { ecrire(J.volontaire(S(), moi)); },
  meler() { ecrire(P.melerEquipes(S())); },
  async joueur(id) {
    const r = await fenetre(esc(nomDe(id)), [['e', `Passer chez les ${P.EQUIPES[1 - S().p[id].e]}`], ['m', 'Nommer maître-espion'], ...(id === moi ? [] : [['h', 'Nommer hôte'], ['x', 'Retirer de la partie']])]);
    if (r === 'e') ecrire(P.changer(S(), id)); if (r === 'm') ecrire(J.volontaire(S(), id)); if (r === 'x') ecrire(P.partir(S(), id)); if (r === 'h') ecrire(P.hote(S(), id));
  },
  lancer() { if (['salon', 'fin'].includes(S().g.ph) && J.jouable(S())) { oublierIndice(); ecrire(J.lancer(S(), moi)); } },
  salon() { ecrire(J.auSalon(S(), moi)); },
  nb(v) { const l = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, J.INFINI], i = l.indexOf(U.nb) + +v; if (l[i] !== undefined) { U.nb = l[i]; dessiner(); } },
  donner() {
    const g = S().g, x = document.getElementById('mot'), m = x.value.trim().slice(0, 30);
    if (g.ph !== 'indice' || g.ch[g.eq] !== moi) return;
    const c = J.controle(g, m);
    if (c.non) { Object.assign(U, { avis: c.non, doute: '' }); dessiner(); return document.getElementById('mot').focus(); }
    if (c.doute && U.doute !== m) { Object.assign(U, { avis: c.doute, doute: m }); return dessiner(); }
    const n = U.nb; x.blur(); oublierIndice(); ecrire(J.donner(S(), moi, m, n));
  },
  carte(i) {
    const g = S().g; i = +i;
    if (!libre() || g.ouv.includes(i)) return;
    if (agent()) ecrire(J.choisir(S(), moi, i));
    else if (g.ph === 'indice' && g.bo && g.ch[g.eq] === moi && g.cle[i] === g.eq) fenetre(`Couvrir « ${esc(MOTS[g.c[i]])} » ?`, [['oui', 'Oui, c’est mon bonus']]).then(r => { const h = S().g; if (r && h.ph === 'indice' && h.bo && h.tn === g.tn) ecrire(J.bonus(S(), moi, i)); });
  },
  reveler() {
    const c = J.choix(S(), moi), g = S().g;
    if (!libre() || !agent() || c === null) return;
    const k = g.cle[c]; verrou = Date.now() + 700;
    if (k === g.eq) { son(660); son(990, .18, 'sine', .2, .1); } else if (k === J.ASSASSIN) son(110, 1.1, 'sawtooth', .3); else son(220, .35, 'triangle');
    navigator.vibrate?.(k === g.eq ? 30 : [120, 60, 160]);
    ecrire(J.reveler(S(), moi, c));
  },
  arreter() { if (libre() && agent() && S().g.ind.k) { verrou = Date.now() + 700; ecrire(J.arreter(S(), moi)); } },
  async contester() {
    const tn = S().g.tn;
    if (await fenetre('L’indice est invalide ?', [['oui', 'Oui, arrêter leur tour']], 'Mot visible sur la table, même famille, traduction, ou plusieurs mots. Leur tour s’arrête et tu pourras couvrir une de tes cartes.') && S().g.tn === tn && S().g.ph === 'devine') ecrire(J.contester(S(), moi));
  },
  async remplacer() { if (await fenetre('Devenir maître-espion ?', [['oui', 'Oui, voir la clé']], 'Tu verras qui est qui : tu ne pourras plus deviner.')) ecrire(J.remplacer(S(), moi)); },
  async menu() {
    const r = await fenetre(`Partie ${U.code}`, [['p', 'Inviter quelqu’un'], ...(hote() || !enLigne(S().g.h) ? [['s', 'Arrêter et revenir au salon']] : []), ['q', 'Quitter la partie']]);
    if (r === 'p') await A.partager(); if (r === 'q') quitter(); if (r === 's') A.salon();
  },
};
app.addEventListener('click', e => { reveillerSon(); const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); });
app.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'fi') A.donner(); });
app.addEventListener('input', e => { if (e.target.id === 'mot' && U.avis) { Object.assign(U, { avis: '', doute: '' }); dessiner(); } });
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#nom,#code')) { e.preventDefault(); if (U.code.length === 5 || document.getElementById('code')?.value) A.rejoindre(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && R) { allumer(); dessiner(); } });
addEventListener('hashchange', () => { const c = propre(location.hash.slice(1)); if (c.length === 5 && c !== U.code) { if (R) { R.fermer(); R = null; dedans = false; } U = { vue: 'accueil', nom: U.nom, code: c, err: '', nb: 1 }; dessiner(); } });

const g0 = range('partie');
if (U.code.length !== 5) U.code = '';
if (U.code && U.nom && g0?.code === U.code && g0.s?.p?.[moi] && !g0.s.p[moi].x) rejoindre(U.code); else dessiner();
