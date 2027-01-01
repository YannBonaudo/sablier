// Ce que tous les jeux à plusieurs téléphones ont en commun : accueil, connexion, salon, affichage, sons.
// Un jeu appelle demarrer(conf) avec ses règles et ses écrans. Voir omelette/app.js.
import * as P from './partie.js';
import { ouvrir } from './reseau.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const s2 = n => n > 1 ? 's' : '';
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ', GARDE = 432e5, PAUSE = 600;
const propre = c => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

/* conf : { cle, titre, accroche, dessin, valide(s), creer(s, id), entrer(s, id, nom), ecran(g), vues(ctx), actions(ctx), quitteEcran?(U), apres?(s, ctx) } */
export const demarrer = conf => {
  const app = document.getElementById('app'), info = document.getElementById('info');
  const range = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(conf.cle + '.' + k)); localStorage.setItem(conf.cle + '.' + k, JSON.stringify(v)); } catch { return null; } };
  const moi = range('id') || [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
  range('id', moi);
  let U = { vue: 'accueil', nom: range('nom') || '', code: propre(location.hash.slice(1)), err: '' };
  let R = null, verrou = 0, copie = '', dedans = false;

  const S = () => R?.etat, suisLa = () => { const j = S()?.p[moi]; return !!j && !j.x; };
  const nomDe = id => S().p[id]?.n || 'Quelqu’un', hote = () => S().g.h === moi;
  const enLigne = id => id === moi || (!!S().p[id] && !S().p[id].x && Date.now() - (R.vus[id] || R.debut) < 26000);
  const memoriser = () => { if (R?.etat.g) range('partie', { code: U.code, t: Date.now(), s: R.etat }); };
  const ecrire = s => { R.ecrire(s); memoriser(); dessiner(); };
  const lien = () => location.origin + location.pathname + '#' + U.code;
  const adresse = h => { try { history.replaceState(null, '', h); } catch {} };

  let audio = null, veille = null;
  const reveillerSon = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
  const son = (f, d = .12, type = 'sine', v = .2, dec = 0) => { if (!audio) return; try { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + dec; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d); } catch {} };
  const allumer = async () => { try { if (!document.hidden && (!veille || veille.released)) veille = await navigator.wakeLock.request('screen'); } catch {} };

  /* Connexion */
  const rejoindre = async (code, creer) => {
    U.code = code; U.err = ''; U.vue = 'attente'; dessiner();
    const g = range('partie'), etat = !creer && g?.code === code && Date.now() - g.t < GARDE && conf.valide(g.s) ? g.s : P.vide();
    try { R = await ouvrir(code, moi, { etat, change: recu, statut: etatRelais, sel: conf.cle + '-1', valide: conf.valide }); } catch { U.vue = 'accueil'; U.err = 'Ce navigateur ne permet pas la connexion. Ouvre le lien dans Safari ou Chrome.'; return dessiner(); }
    R.debut = Date.now(); adresse('#' + code); U.vue = 'partie'; allumer();
    if (creer) ecrire(conf.entrer(conf.creer(P.vide(), moi), moi, U.nom)); else setTimeout(entrer, 1200);
    dessiner();
  };
  const entrer = () => { if (R && S().g && !suisLa() && !U.exclu) ecrire(conf.entrer(S(), moi, U.nom)); };
  const quitter = () => { dedans = false; if (suisLa()) R.ecrire(P.partir(S(), moi)); R?.fermer(); R = null; Object.assign(U, { vue: 'accueil', code: '', exclu: false }); try { localStorage.removeItem(conf.cle + '.partie'); } catch {} adresse(location.pathname); dessiner(); };
  const recu = s => {
    if (dedans && s.p[moi]?.x) U.exclu = true;
    if (s.g && !suisLa() && !U.exclu && Date.now() - R.debut > 1200) setTimeout(entrer, Math.random() * 300);
    memoriser(); dessiner();
  };
  let horsLigne = 0;
  const etatRelais = () => { clearTimeout(horsLigne); if (!R) return; if (R.nb()) info.textContent = ''; else horsLigne = setTimeout(() => { if (R && !R.nb()) info.textContent = 'Connexion en cours…'; }, 2500); };

  /* Fenêtres et morceaux d'écran */
  const fenetre = (titre, boutons, texte = '') => new Promise(ok => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form method="dialog"><h2>${titre}</h2>${texte ? `<p>${texte}</p>` : ''}${boutons.map(([v, t]) => `<button value="${v}">${t}</button>`).join('')}<button class="nu" value="">Fermer</button></form>`;
    d.onclose = () => { d.remove(); ok(d.returnValue); }; d.onclick = e => { if (e.target === d) d.close(''); };
    document.body.append(d); d.showModal();
  });
  const invitation = () => { const q = qrcode(0, 'M'); q.addData(lien()); q.make(); return `<div class="partage"><div>${q.createSvgTag({ cellSize: 4, margin: 8, scalable: true, alt: 'QR code pour rejoindre la partie' })}</div><div class="pile"><div>Code de la partie<b>${U.code}</b></div><button data-a="partager">${copie || 'Envoyer le lien'}</button></div></div>`; };
  const attendHote = () => { const h = S().g.h; return `<p>${enLigne(h) ? `<b>${esc(nomDe(h))}</b> lance la partie quand tout le monde est là.` : `${esc(nomDe(h))} n’est plus connecté. <button class="nu" data-a="hote">Devenir l’hôte</button>`}</p>`; };
  const ctx = { moi, S, U, nomDe, hote, enLigne, ecrire, son, fenetre, invitation, attendHote, menu: '<button class="nu" data-a="menu">Options</button>', sortie: '<button class="nu" data-a="quitter">Quitter la partie</button>', dessiner: () => dessiner() };

  const V = {
    accueil() {
      const c = U.code.length === 5 ? U.code : '', g = range('partie'), encore = !c && g && Date.now() - g.t < GARDE && g.s?.p?.[moi] && !g.s.p[moi].x ? propre(g.code) : '';
      return `<div class="accueil"><div class="affiche">${conf.dessin}</div><main class="page"><div class="pile" style="gap:4px"><h1>${conf.titre}</h1><p class="gris">${conf.accroche}</p></div>
      ${encore ? `<button class="go" data-a="revenir" data-v="${encore}">Revenir dans la partie ${encore}</button>` : ''}
      <label for="nom">Ton prénom<input id="nom" maxlength="16" autocomplete="given-name" enterkeyhint="go" value="${esc(U.nom)}"></label>
      ${c ? `<button class="go" data-a="rejoindre">Rejoindre la partie ${c}</button><button class="nu" data-a="oublier">Ce n’est pas la bonne partie</button>`
        : `<div class="pile"><button class="${encore ? '' : 'go'}" data-a="creer">Créer une partie</button><div style="display:grid;grid-template-columns:1fr auto;gap:10px"><input id="code" class="code" aria-label="Code de la partie" placeholder="Code reçu" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false"><button data-a="rejoindre">Rejoindre</button></div></div>`}
      <p role="alert" class="alerte">${esc(U.err)}</p></main></div>`;
    },
    attente: () => `<main class="page"><h1>Partie ${U.code}</h1><p>${R && Date.now() - R.debut > 9000 ? (R.nb() ? 'Personne ne répond avec ce code. Vérifie-le, ou demande à quelqu’un de la partie de rallumer son téléphone.' : 'Impossible de joindre le relais. Essaie en 4G plutôt qu’en wifi.') : 'Connexion à la partie…'}</p><button data-a="quitter">Retour</button></main>`,
    exclu: () => '<main class="page"><h1>Tu as été retiré de la partie</h1><button class="go" data-a="revenirDedans">Revenir dans la partie</button><button data-a="quitter">Quitter</button></main>',
    ...conf.vues(ctx),
  };

  /* Affichage : on ne redessine que ce qui change, sans perdre la saisie en cours */
  let dernier = '', cle = '';
  const dessiner = () => {
    const s = S();
    let v = U.vue;
    if (v === 'partie') v = U.exclu ? 'exclu' : !s?.g || !suisLa() ? 'attente' : s.g.ph;
    if (suisLa()) dedans = true;
    const k = V[v] && s?.g && v === s.g.ph ? conf.ecran(s.g) : v, neuf = k !== cle;
    if (neuf) conf.quitteEcran?.(U);
    const html = V[v](s);
    if (html === dernier) return;
    const garde = {}; for (const i of app.querySelectorAll('input')) garde[i.id] = i.value;
    const act = document.activeElement, f = act?.id, sel = act?.selectionStart, ouvert = app.querySelector('details')?.open, y = scrollY;
    app.innerHTML = dernier = html;
    if (neuf) { verrou = Date.now() + PAUSE; scrollTo(0, 0); } else {
      for (const i in garde) { const x = document.getElementById(i); if (x) x.value = garde[i]; }
      const x = f && document.getElementById(f); if (x) { x.focus({ preventScroll: true }); if (sel != null && x.setSelectionRange) x.setSelectionRange(sel, sel); }
      const d = app.querySelector('details'); if (ouvert && d) d.open = true;
      scrollTo(0, y);
    }
    cle = k;
    if (v === s?.g?.ph) conf.apres?.(s, ctx);
  };
  setInterval(() => { if (R) dessiner(); }, 3000);

  const prenom = () => { U.nom = (document.getElementById('nom')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 16); range('nom', U.nom); if (U.nom) return true; U.err = 'Écris ton prénom.'; dessiner(); document.getElementById('nom').focus(); return false; };
  const A = {
    creer() { if (prenom()) rejoindre([...crypto.getRandomValues(new Uint8Array(5))].map(x => LETTRES[x % LETTRES.length]).join(''), true); },
    rejoindre() { const c = U.code.length === 5 ? U.code : propre(document.getElementById('code')?.value); if (!prenom()) return; if (c.length < 5) { U.err = 'Le code fait 5 lettres.'; return dessiner(); } rejoindre(c); },
    revenir(v) { rejoindre(v); },
    oublier() { U.code = ''; adresse(location.pathname); dessiner(); },
    revenirDedans() { U.exclu = false; dedans = false; entrer(); dessiner(); },
    async quitter() { if (!suisLa() || await fenetre('Quitter la partie ?', [['oui', 'Oui, quitter']])) quitter(); },
    async partager() {
      const d = { title: conf.titre, text: `Rejoins la partie ${U.code}`, url: lien() };
      try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(d.url); copie = 'Lien copié'; } catch { copie = 'Donne le code à voix haute'; }
      dessiner(); setTimeout(() => { copie = ''; dessiner(); }, 2500);
    },
    hote() { ecrire(P.hote(S(), moi)); },
    async joueur(id) {
      if (id === moi) return;
      const r = await fenetre(esc(nomDe(id)), [['h', 'Nommer hôte'], ['x', 'Retirer de la partie']]);
      if (r === 'x') ecrire(P.partir(S(), id)); if (r === 'h') ecrire(P.hote(S(), id));
    },
    salon() { ecrire(P.auSalon(P.hote(S(), moi), moi)); },
    async menu() {
      const r = await fenetre(`Partie ${U.code}`, [['p', 'Inviter quelqu’un'], ...(hote() || !enLigne(S().g.h) ? [['s', 'Arrêter et revenir au salon']] : []), ['q', 'Quitter la partie']]);
      if (r === 'p') await A.partager(); if (r === 'q') quitter(); if (r === 's') A.salon();
    },
    ...conf.actions(ctx),
  };
  // Un écran vient d'apparaître : on ignore les appuis destinés au précédent.
  app.addEventListener('click', e => { reveillerSon(); const b = e.target.closest('[data-a]'); if (b && !b.disabled && !(R && suisLa() && Date.now() < verrou)) A[b.dataset.a](b.dataset.v, b); });
  app.addEventListener('submit', e => { e.preventDefault(); A[e.target.dataset.envoi]?.(); });
  app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#nom,#code')) { e.preventDefault(); if (U.code.length === 5 || document.getElementById('code')?.value) A.rejoindre(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && R) { allumer(); dessiner(); } });
  addEventListener('hashchange', () => { const c = propre(location.hash.slice(1)); if (c.length === 5 && c !== U.code) { if (R) { R.fermer(); R = null; dedans = false; } Object.assign(U, { vue: 'accueil', code: c, err: '', exclu: false }); dessiner(); } });

  const g = range('partie');
  if (U.code.length !== 5) U.code = '';
  if (U.code && U.nom && g?.code === U.code && g.s?.p?.[moi] && !g.s.p[moi].x) rejoindre(U.code); else dessiner();
};
