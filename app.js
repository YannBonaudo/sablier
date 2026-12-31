import * as P from './partie.js';
import { TOUT, PAQUETS } from './mots.js';
import { ouvrir } from './reseau.js';

const app = document.getElementById('app'), info = document.getElementById('info');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const propre = c => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
const range = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('sablier.' + k)); localStorage.setItem('sablier.' + k, JSON.stringify(v)); } catch { return null; } };

const moi = range('id') || [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
range('id', moi);
let U = { vue: 'accueil', nom: range('nom') || '', code: propre(location.hash.slice(1)), err: '' };
let R = null, fin = range('fin') || { tn: 0, t: 0 }, verrou = 0, bloque = false, copie = '';

const S = () => R?.etat;
const suisLa = () => { const j = S()?.p[moi]; return !!j && !j.x; };
const nomDe = id => S().p[id]?.n || 'Quelqu’un';
const hote = () => S().g.h === moi;
const enLigne = id => id === moi || Date.now() - (R.vus[id] || R.debut) < 26000;
const reste = () => Math.max(0, fin.t - Date.now());
const ecrire = s => { R.ecrire(s); memoriser(); dessiner(); };
const memoriser = () => { if (R?.etat.g) range('partie', { code: U.code, t: Date.now(), s: R.etat }); };
const lien = () => location.origin + location.pathname + '#' + U.code;

/* ---------- Son, vibration, écran allumé ---------- */
const PAUSE = 1500;
let audio = null, veille = null;
const son = (f, d = .09, type = 'sine', v = .22, dec = 0) => { if (!audio) return; try { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + dec; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d); } catch {} };
const reveillerSon = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
const allumer = async () => { try { if (!document.hidden && (!veille || veille.released)) veille = await navigator.wakeLock.request('screen'); } catch {} };

/* ---------- Connexion ---------- */
const rejoindre = async (code, creer) => {
  U.code = code; U.err = ''; U.vue = 'attente'; dessiner();
  const garde = range('partie'), etat = !creer && garde?.code === code && Date.now() - garde.t < 432e5 && P.valide(garde.s) ? garde.s : P.vide();
  try { R = await ouvrir(code, moi, { etat, change: recu, statut: etatRelais, reste }); } catch { U.vue = 'accueil'; U.err = 'Ce navigateur ne permet pas la connexion. Ouvre le lien dans Safari ou Chrome.'; return dessiner(); }
  R.debut = Date.now(); try { history.replaceState(null, '', '#' + code); } catch {}
  U.vue = 'partie'; allumer();
  if (creer) ecrire(P.entrer(P.creer(P.vide(), moi), moi, U.nom));
  else setTimeout(() => entrer(), 1200);          // le temps de recevoir l'état des autres
  dessiner();
};
const entrer = () => {
  if (!R || !S().g || suisLa() || U.exclu) return;
  ecrire(P.entrer(S(), moi, U.nom));
  for (const d of [900 + Math.random() * 500, 2600 + Math.random() * 900]) setTimeout(() => { if (suisLa() && P.deTrop(S(), moi)) ecrire(P.changer(S(), moi)); }, d);
};
const quitter = () => { if (suisLa()) R.ecrire(P.partir(S(), moi)); R?.fermer(); R = null; U.vue = 'accueil'; U.code = ''; U.exclu = false; try { localStorage.removeItem('sablier.partie'); history.replaceState(null, '', location.pathname); } catch {} dessiner(); };
let dedans = false;
const recu = (s, r) => {
  const g = s.g;
  if (dedans && s.p[moi]?.x) U.exclu = true;
  if (g?.ph === 'tour' && fin.tn !== g.tn) { fin = { tn: g.tn, t: Date.now() + (Number.isFinite(r) && r > 0 ? Math.min(r, g.o.s * 1000) : g.o.s * 1000) }; range('fin', fin); }
  if (g && !suisLa() && !U.exclu && Date.now() - R.debut > 1200) setTimeout(entrer, Math.random() * 300);
  memoriser(); dessiner();
};
let horsLigne = 0;
const etatRelais = () => { clearTimeout(horsLigne); if (!R) return; if (R.nb()) info.textContent = ''; else horsLigne = setTimeout(() => { if (R && !R.nb()) info.textContent = 'Connexion en cours…'; }, 2500); };

/* ---------- Écrans ---------- */
const DESSIN = `<svg viewBox="0 0 300 400" aria-hidden="true"><path fill="#17131f" d="M40 30h220a14 14 0 0 1 0 34H40a14 14 0 0 1 0-34ZM30 366h240a16 16 0 0 1 16 16v30H14v-30a16 16 0 0 1 16-16Z"/><path fill="#fff" d="M66 64h168v44c0 58-62 66-62 106s62 48 62 106v46H66v-46c0-58 62-66 62-106S66 166 66 108Z"/><path fill="#e9e6ef" d="M210 64h24v44c0 58-62 66-62 106s62 48 62 106v46h-24v-46c0-58-54-66-54-106s54-48 54-106Z"/><path fill="#ffd12e" d="M80 116c26-10 60 12 90 4 20-5 36-10 50-4-6 44-52 56-58 90h-24c-6-34-52-46-58-90Z"/><path fill="#f0b400" d="M220 116c-6 44-52 56-58 90h-12c4-34 46-52 52-92 6-1 12-1 18 2Z"/><path fill="#ffd12e" d="M146 200h8v120h-8Z"/><path fill="#ffd12e" d="M78 366c2-40 40-66 72-66s70 26 72 66Z"/><path fill="#f0b400" d="M150 300c32 0 70 26 72 66h-30c-2-34-20-56-42-66Z"/></svg>`;
const score = g => `<div class="score"><div class="f0">${P.EQUIPES[0]} <b>${P.total(g, 0)}</b></div><div class="m">Manche ${g.m + 1}</div><div class="f1">${P.EQUIPES[1]} <b>${P.total(g, 1)}</b></div></div>`;
const regle = m => `<div class="regle"><h2>${P.MANCHES[m].nom}</h2><p>${P.MANCHES[m].dire}</p><p>${P.MANCHES[m].non}</p><p>${P.MANCHES[m].rep}</p></div>`;
const choix = (titre, cle, liste, val) => `<div class="choix"><h2>${titre}</h2><div>${liste.map(([v, t]) => `<button data-a="regler" data-k="${cle}" data-v="${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div></div>`;
const s2 = n => n > 1 ? 's' : '';

const V = {
  accueil() {
    const c = U.code.length === 5 ? U.code : '', g = range('partie'), encore = !c && g && Date.now() - g.t < 432e5 && g.s?.p?.[moi] && !g.s.p[moi].x ? g.code : '';
    return `<div class="accueil"><div class="affiche">${DESSIN}</div><main class="page"><div class="pile" style="gap:4px"><h1>Sablier</h1><p class="gris">Deux équipes, trois manches, les mêmes cartes. Chacun sur son téléphone.</p></div>
    ${encore ? `<button class="go" data-a="revenir" data-v="${encore}">Revenir dans la partie ${encore}</button>` : ''}
    <label for="nom">Ton prénom<input id="nom" maxlength="16" autocomplete="given-name" enterkeyhint="go" value="${esc(U.nom)}"></label>
    ${c ? `<button class="go" data-a="rejoindre">Rejoindre la partie ${c}</button><button class="nu" data-a="oublier">Ce n’est pas la bonne partie</button>`
      : `<div class="pile"><button class="${encore ? '' : 'go'}" data-a="creer">Créer une partie</button><div style="display:grid;grid-template-columns:1fr auto;gap:10px"><input id="code" class="code" aria-label="Code de la partie" placeholder="Code reçu" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false"><button data-a="rejoindre">Rejoindre</button></div></div>`}
    <p role="alert" style="color:var(--e0);font-weight:700">${esc(U.err)}</p></main></div>`;
  },
  attente: () => `<main class="page"><h1>Partie ${U.code}</h1><p>${R && Date.now() - R.debut > 9000 ? (R.nb() ? 'Personne ne répond avec ce code. Vérifie-le, ou demande à quelqu’un de la partie de rallumer son téléphone.' : 'Impossible de joindre le relais. Essaie en 4G plutôt qu’en wifi.') : 'Connexion à la partie…'}</p><button data-a="quitter">Retour</button></main>`,
  exclu: () => `<main class="page"><h1>Tu as été retiré de la partie</h1><button class="go" data-a="revenirDedans">Revenir dans la partie</button><button data-a="quitter">Quitter</button></main>`,

  salon(s) {
    const g = s.g, o = g.o, n = [0, 1].map(e => P.equipe(s, e).length), moiE = s.p[moi].e, chef = hote();
    const q = qrcode(0, 'M'); q.addData(lien()); q.make();
    return `<main class="page"><div class="ligne"><h1>Tu es chez les <span style="color:var(--e${moiE})">${P.EQUIPES[moiE]}</span></h1></div>
    <div class="partage"><div>${q.createSvgTag({ cellSize: 4, margin: 8, scalable: true, alt: 'QR code pour rejoindre la partie' })}</div><div class="pile"><div>Code de la partie<b>${U.code}</b></div><button data-a="partager">${copie || 'Envoyer le lien'}</button></div></div>
    <div class="equipes">${[0, 1].map(e => `<section class="f${e}"><h2>${P.EQUIPES[e]}, ${n[e]}</h2><ul class="pile" style="gap:6px">${P.equipe(s, e).map(j => { const t = `<span>${esc(j.n)}</span>${enLigne(j.id) ? (j.id === g.h ? '<small>hôte</small>' : '') : '<small>absent</small>'}`; return `<li class="${j.id === moi ? 'moi' : ''}">${chef ? `<button data-a="joueur" data-v="${j.id}">${t}</button>` : t}</li>`; }).join('')}</ul></section>`).join('')}</div>
    ${chef ? `<p class="gris">Touche un prénom pour le changer d’équipe ou le retirer.</p><button data-a="meler">Mélanger les équipes</button>
    ${choix('Cartes', 'd', Object.entries(PAQUETS).map(([k, x]) => [k, x.nom]), o.d)}
    ${choix('Nombre de cartes', 'n', [[20, 20], [30, 30], [40, 40], [50, 50]], o.n)}
    ${choix('Durée du tour', 's', [[30, '30 s'], [45, '45 s'], [60, '60 s']], o.s)}
    ${choix('Passer une carte en manche 1', 'p1', [[1, 'Autorisé'], [0, 'Interdit']], o.p1)}
    <div class="pile"><button class="go" data-a="lancer" ${n[0] && n[1] ? '' : 'disabled'}>Lancer la partie</button><p class="gris">${!n[0] || !n[1] ? 'Il faut au moins un joueur dans chaque équipe.' : n[0] < 2 || n[1] < 2 ? 'Pour vraiment jouer, il faut au moins 2 joueurs par équipe.' : `${n[0] + n[1]} joueurs, ${o.n} cartes.`}</p></div>`
      : `<p>${enLigne(g.h) && s.p[g.h] && !s.p[g.h].x ? `<b>${esc(nomDe(g.h))}</b> lance la partie quand tout le monde est là.` : `${esc(nomDe(g.h))} n’est plus connecté. <button class="nu" data-a="hote">Devenir l’hôte</button>`}</p>`}
    <details><summary>Les règles</summary><div class="pile"><p>Une équipe joue à la fois : une personne fait deviner un maximum de cartes à son équipe avant la fin du sablier. Les mêmes cartes servent aux trois manches.</p>${P.MANCHES.map((m, i) => `<div><h2>Manche ${i + 1} : ${m.nom}</h2><p>${m.dire} ${m.non} ${m.rep}</p></div>`).join('')}<p>En cas de faute, passe la carte. Les cartes passées et celle en cours retournent dans la pioche. Une carte trouvée vaut un point, et la manche s’arrête quand la pioche est vide.</p></div></details>
    <button class="nu" data-a="quitter">Quitter la partie</button></main>`;
  },

  manche(s) {
    const g = s.g, der = g.m > 0 ? g.sc[g.m - 1] : null;
    return `<main class="scene annonce" style="background:var(--encre)">${score(g)}<div class="milieu"><h1>Manche ${g.m + 1}</h1>${der ? `<p>Manche ${g.m} terminée : ${der[0]} pour les Rouges, ${der[1]} pour les Bleus. On reprend les mêmes ${g.c.length} cartes.</p>` : `<p>${g.c.length} cartes, ${g.o.s} secondes par tour. Les ${P.EQUIPES[g.eq]} commencent.</p>`}${regle(g.m)}</div><div class="pile"><button class="go" data-a="pret">Commencer la manche ${g.m + 1}</button>${menu()}</div></main>`;
  },
  pret(s) {
    const g = s.g, o = P.orateur(s), d = g.der && s.p[g.der.id] ? `<p>${esc(nomDe(g.der.id))} a marqué ${g.der.n} point${s2(g.der.n)}.</p>` : '';
    if (!o) return `<main class="scene annonce f${g.eq}">${score(g)}<div class="milieu"><h1>Il n’y a plus personne chez les ${P.EQUIPES[g.eq]}</h1></div>${menu()}</main>`;
    const a = o === moi, avec = s.p[moi].e === g.eq, suite = P.ordre(s, 1 - g.eq), apres = suite.length ? suite[g.k[1 - g.eq] % suite.length] : null;
    return `<main class="scene annonce f${g.eq}">${score(g)}<div class="milieu">${d}<h1>${a ? 'À toi de faire deviner' : avec ? `${esc(nomDe(o))} te fait deviner` : `Au tour de ${esc(nomDe(o))}`}</h1>${a || avec ? regle(g.m) : `<p>Les ${P.EQUIPES[g.eq]} jouent. Écoutez bien : s’il y a une faute, la carte est passée.</p>`}<p>${g.pile.length} carte${s2(g.pile.length)} dans la pioche.${apres ? ` Ensuite : ${apres === moi ? 'toi' : esc(nomDe(apres))}.` : ''}</p></div>
    <div class="pile">${a ? `<button class="go" data-a="commencer">Lancer mes ${g.o.s} secondes</button>` : `<button data-a="absent" data-v="${o}">${esc(nomDe(o))} n’est pas là, au suivant</button>`}${menu()}</div></main>`;
  },
  tour(s) {
    const g = s.g, t = g.tr, n = t.f.length;
    if (t.id === moi) {
      const c = TOUT[g.pile[0]], long = Math.max(...c.split(/[\s-]/).map(x => x.length)) > 9 || c.length > 20, faute = g.m === 0 && !g.o.p1;
      return `<main class="scene jeu f${g.eq}"><div class="haut"><div>${P.MANCHES[g.m].nom}<br>${n} trouvée${s2(n)}</div><div class="chrono" aria-live="off"></div></div><div class="carte"><div class="pile"><p class="mot ${long ? 'long' : ''}">${esc(c)}</p>${t.pa.includes(g.pile[0]) ? '<p><b>Déjà passée</b></p>' : ''}</div></div>
      <div class="actions"><button data-a="passer" ${P.peutPasser(s) ? '' : 'disabled'}>${P.peutPasser(s) ? (faute ? 'Faute' : 'Passer') : 'Dernière carte'}</button><button class="go" data-a="trouver">Trouvée</button></div>
      <div class="bas"><button class="nu" data-a="annuler" ${t.h ? '' : 'disabled'}>Annuler le dernier geste</button><span>${g.pile.length} restante${s2(g.pile.length)}</span></div></main>`;
    }
    const avec = s.p[moi].e === g.eq;
    return `<main class="scene jeu f${g.eq}"><div class="haut"><div>${P.MANCHES[g.m].nom}<br>${n} trouvée${s2(n)}</div><div class="chrono"></div></div><div class="carte"><div class="pile"><p class="mot long">${avec ? 'Devine !' : 'Écoute bien'}</p><p><b>${esc(nomDe(t.id))}</b> fait deviner aux ${P.EQUIPES[g.eq]}</p></div></div><ul class="trouves">${t.f.map(c => `<li>${esc(TOUT[c])}</li>`).reverse().join('')}</ul><div id="secours"></div></main>`;
  },
  // Les mots non trouvés retournent dans la pioche : personne ne les voit ici, sauf l'orateur quand il corrige.
  bilan(s) {
    const g = s.g, t = g.tr, a = t.id === moi, ok = t.b.filter(x => x[1]), n = ok.length, rate = t.b.length - n, edite = a && U.corrige === g.tn;
    bloque = a && Date.now() < verrou;
    const ligne = (c, etat) => `<span>${esc(TOUT[c])}</span><span>${etat}</span>`;
    return `<main class="page">${score(g)}<div><h1>${n} point${s2(n)} pour les ${P.EQUIPES[g.eq]}</h1><p class="gris">${edite ? 'Touche une carte pour changer son résultat. Cache ton écran : les mots non trouvés sont affichés.' : a ? 'Vérifie les cartes trouvées, puis passe la main.' : `${esc(nomDe(t.id))} vérifie les cartes.`}</p></div>
    <ul class="liste">${edite ? t.b.map(([c, x]) => `<li><button class="${x ? 'oui' : ''}" data-a="corriger" data-v="${c}" aria-pressed="${!!x}">${ligne(c, x ? 'Trouvée' : t.pa.includes(c) ? 'Passée' : 'Pas trouvée')}</button></li>`).join('')
      : ok.map(([c]) => `<li><div class="oui">${ligne(c, t.f.includes(c) ? 'Trouvée' : 'Corrigée')}</div></li>`).join('')}</ul>
    ${rate && !edite ? `<p>${rate} carte${s2(rate)} non trouvée${s2(rate)} retourne${rate > 1 ? 'nt' : ''} dans la pioche.</p>` : ''}
    ${a ? `<div class="pile"><button class="go" data-a="valider" ${bloque ? 'disabled' : ''}>${bloque ? 'Tour terminé' : 'Valider et passer la main'}</button><button data-a="editer" ${bloque ? 'disabled' : ''}>${edite ? 'Fini de corriger' : 'Corriger une erreur'}</button></div>` : enLigne(t.id) ? '' : `<button data-a="valider">${esc(nomDe(t.id))} a perdu la connexion : valider à sa place</button>`}${menu()}</main>`;
  },
  fin(s) {
    const g = s.g, [a, b] = [P.total(g, 0), P.total(g, 1)], w = a === b ? -1 : a > b ? 0 : 1, top = Object.entries(g.st).filter(([id]) => s.p[id]).sort((x, y) => y[1] - x[1]);
    return `<main class="page"><div class="scene ${w < 0 ? '' : 'f' + w}" style="${w < 0 ? 'background:var(--encre);' : ''}height:auto;min-height:0;border-radius:26px;padding:34px 20px;text-align:center;gap:6px"><h1 style="font-size:clamp(38px,11vw,60px)">${w < 0 ? 'Égalité' : `Les ${P.EQUIPES[w]} gagnent`}</h1><p style="font-size:26px;font-weight:700">${Math.max(a, b)} à ${Math.min(a, b)}</p></div>
    <ul class="barres">${g.sc.map((l, i) => `<li><b>${P.MANCHES[i].nom}</b><div><span class="f0" style="flex:${l[0] || .01}">${l[0]}</span><span class="f1" style="flex:${l[1] || .01}">${l[1]}</span></div></li>`).join('')}</ul>
    <section><h2>Qui a fait deviner le plus</h2><ul class="classement">${top.map(([id, n]) => `<li><span><i class="pastille f${s.p[id].e}"></i>${esc(nomDe(id))}</span><b>${n}</b></li>`).join('')}</ul></section>
    ${hote() || !enLigne(g.h) ? '<div class="pile"><button class="go" data-a="lancer">Revanche, mêmes équipes</button><button data-a="salon">Changer les équipes ou les réglages</button></div>' : `<p>${esc(nomDe(g.h))} peut relancer une partie. Les cartes déjà jouées ne reviendront pas.</p>`}
    <button class="nu" data-a="quitter">Quitter</button></main>`;
  },
};
const menu = () => '<button class="nu" data-a="menu">Options</button>';

/* ---------- Affichage ---------- */
let dernier = '', cle = '';
const dessiner = () => {
  const s = S();
  let v = U.vue;
  if (v === 'partie') v = U.exclu ? 'exclu' : !s?.g || !suisLa() ? 'attente' : s.g.ph;
  if (suisLa()) dedans = true;
  const html = V[v](s), k = v + (s?.g?.tn || '') + (s?.g?.m ?? '');
  if (html === dernier) return tic();
  const garde = {}; for (const i of app.querySelectorAll('input')) garde[i.id] = i.value;
  const f = document.activeElement?.id, ouvert = app.querySelector('details')?.open;
  app.innerHTML = dernier = html;
  if (k === cle) { for (const i in garde) { const x = document.getElementById(i); if (x) x.value = garde[i]; } if (f) document.getElementById(f)?.focus({ preventScroll: true }); if (ouvert) { const d = app.querySelector('details'); if (d) d.open = true; } } else scrollTo(0, 0);
  cle = k; tic();
};
let seconde = -1;
const tic = () => {
  const s = S(), g = s?.g;
  if (bloque && Date.now() >= verrou) { bloque = false; return dessiner(); }
  if (U.vue !== 'partie' || g?.ph !== 'tour' || !suisLa()) return;
  if (fin.tn !== g.tn) { fin = { tn: g.tn, t: Date.now() + g.o.s * 1000 }; range('fin', fin); }
  const r = reste(), n = Math.ceil(r / 1000), c = app.querySelector('.chrono');
  if (c) { if (c.textContent !== String(n)) c.textContent = n; app.querySelector('.carte')?.style.setProperty('--reste', r / (g.o.s * 1000)); }
  if (g.tr.id === moi) {
    if (n !== seconde && n <= 5 && n > 0) son(880, .06, 'square', .08);
    if (r <= 0) { son(196, .7, 'sawtooth', .28); navigator.vibrate?.([200, 80, 300]); verrou = Date.now() + PAUSE; ecrire(P.terminer(s, moi)); }
  } else if (Date.now() - fin.t > 5000) {
    const x = document.getElementById('secours');
    if (x && !x.firstChild) x.innerHTML = `<button style="width:100%" data-a="secours">Le téléphone de ${esc(nomDe(g.tr.id))} ne répond plus : terminer le tour</button>`;
  }
  seconde = n;
};
setInterval(tic, 100);
setInterval(() => { if (R) dessiner(); }, 3000);

/* ---------- Gestes ---------- */
const prenom = () => { U.nom = (document.getElementById('nom')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 16); range('nom', U.nom); if (U.nom) return true; U.err = 'Écris ton prénom.'; dessiner(); document.getElementById('nom').focus(); return false; };
const fenetre = (titre, boutons) => new Promise(ok => {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog"><h2>${titre}</h2>${boutons.map(([v, t]) => `<button value="${v}">${t}</button>`).join('')}<button class="nu" value="">Fermer</button></form>`;
  d.onclose = () => { d.remove(); ok(d.returnValue); }; d.onclick = e => { if (e.target === d) d.close(''); };
  document.body.append(d); d.showModal();
});
// À la fin du chrono, on tape souvent encore : le récap reste bloqué tant que les appuis continuent.
addEventListener('pointerdown', () => { if (bloque) verrou = Math.max(verrou, Date.now() + 700); }, true);
const jouer = f => { const n = Date.now(); if (n < verrou || S().g.ph !== 'tour' || S().g.tr.id !== moi || reste() <= 0) return; verrou = n + 220; f(); };

const A = {
  creer() { if (prenom()) rejoindre([...crypto.getRandomValues(new Uint8Array(5))].map(x => LETTRES[x % LETTRES.length]).join(''), true); },
  rejoindre() { const c = U.code.length === 5 ? U.code : propre(document.getElementById('code')?.value); if (!prenom()) return; if (c.length < 5) { U.err = 'Le code fait 5 lettres.'; return dessiner(); } rejoindre(c); },
  revenir(v) { rejoindre(v); },
  oublier() { U.code = ''; try { history.replaceState(null, '', location.pathname); } catch {} dessiner(); },
  revenirDedans() { U.exclu = false; dedans = false; entrer(); dessiner(); },
  async quitter() { if (!suisLa() || await fenetre('Quitter la partie ?', [['oui', 'Oui, quitter']])) { dedans = false; quitter(); } },
  async partager() {
    const d = { title: 'Sablier', text: `Rejoins la partie ${U.code}`, url: lien() };
    try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(d.url); copie = 'Lien copié'; } catch { copie = 'Donne le code à voix haute'; }
    dessiner(); setTimeout(() => { copie = ''; dessiner(); }, 2500);
  },
  hote() { ecrire(P.hote(S(), moi)); },
  regler(v, b) { const k = b.dataset.k; ecrire(P.regler(S(), moi, { [k]: k === 'd' ? v : +v })); },
  meler() { ecrire(P.melerEquipes(S())); },
  async joueur(id) {
    const r = await fenetre(esc(nomDe(id)), [['e', `Passer chez les ${P.EQUIPES[1 - S().p[id].e]}`], ...(id === moi ? [] : [['h', 'Nommer hôte'], ['x', 'Retirer de la partie']])]);
    if (r === 'e') ecrire(P.changer(S(), id)); if (r === 'x') ecrire(P.partir(S(), id)); if (r === 'h') ecrire(P.hote(S(), id));
  },
  lancer() { if (S().g.ph === 'salon' || S().g.ph === 'fin') ecrire(P.lancer(S(), moi)); },
  salon() { ecrire(P.auSalon(P.hote(S(), moi), moi)); },
  pret() { if (S().g.ph === 'manche') ecrire(P.pret(S(), moi)); },
  absent(o) { if (S().g.ph === 'pret' && P.orateur(S()) === o) ecrire(P.absent(S(), moi)); },
  commencer() { if (S().g.ph !== 'pret' || P.orateur(S()) !== moi) return; reveillerSon(); allumer(); const s = P.commencer(S(), moi); fin = { tn: s.g.tn, t: Date.now() + s.g.o.s * 1000 }; range('fin', fin); verrou = Date.now() + 350; son(660, .1); ecrire(s); },
  trouver: () => jouer(() => { son(880, .08); son(1320, .12, 'sine', .2, .07); navigator.vibrate?.(25); const s = P.trouver(S(), moi); if (s.g.ph === 'bilan') verrou = Date.now() + PAUSE; ecrire(s); }),
  passer: () => jouer(() => { son(300, .1, 'triangle'); ecrire(P.passer(S(), moi)); }),
  annuler: () => jouer(() => ecrire(P.annuler(S(), moi))),
  secours() { if (S().g.ph === 'tour') ecrire(P.terminer(S(), moi)); },
  editer() { U.corrige = U.corrige === S().g.tn ? 0 : S().g.tn; dessiner(); },
  corriger(c) { if (Date.now() > verrou && S().g.ph === 'bilan') ecrire(P.corriger(S(), moi, +c)); },
  valider() { if (Date.now() > verrou && S().g.ph === 'bilan') ecrire(P.valider(S(), moi)); },
  async menu() {
    const r = await fenetre(`Partie ${U.code}`, [['p', 'Inviter quelqu’un'], ...(hote() || !enLigne(S().g.h) ? [['s', 'Arrêter et revenir au salon']] : []), ['q', 'Quitter la partie']]);
    if (r === 'p') { await A.partager(); } if (r === 'q') { dedans = false; quitter(); } if (r === 's') A.salon();
  },
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); });
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#nom,#code')) { e.preventDefault(); if (U.code.length === 5 || document.getElementById('code')?.value) A.rejoindre(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && R) { allumer(); dessiner(); } });
addEventListener('hashchange', () => { const c = propre(location.hash.slice(1)); if (c.length === 5 && c !== U.code) { if (R) { R.fermer(); R = null; dedans = false; } U = { vue: 'accueil', nom: U.nom, code: c, err: '' }; dessiner(); } });

const g0 = range('partie');
if (U.code.length !== 5) U.code = '';
if (U.code && U.nom && g0?.code === U.code && g0.s?.p?.[moi] && !g0.s.p[moi].x) rejoindre(U.code); else dessiner();
