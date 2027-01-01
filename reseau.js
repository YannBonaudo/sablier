// Transport entre téléphones : messages chiffrés avec le code de partie, envoyés sur tous les relais.
// Sert à tous les jeux : `sel` sépare leurs parties, `valide` contrôle les données reçues.
import { empreinte, fusion, pareil, valide as valideSablier, vide } from './partie.js';

const te = new TextEncoder(), td = new TextDecoder();
const hasard = n => crypto.getRandomValues(new Uint8Array(n));
const hex = a => [...a].map(x => x.toString(16).padStart(2, '0')).join('');

export async function ouvrir(code, moi, { etat = vide(), change, statut, reste = () => 0, sel = 'sablier-1', valide = valideSablier }) {
  const base = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode(sel), iterations: 150000 }, base, 384));
  const cle = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const sujet = 'sablier/' + hex(bits.slice(32)), page = hex(hasard(4)), vus = {};
  let s = etat, file = Promise.resolve(), prevu = 0, ferme = false, recuDe = false;

  const envoyer = (canal, m) => (file = file.then(async () => {
    if (ferme) return;
    const iv = hasard(12), x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, te.encode(JSON.stringify({ ...m, de: moi, page }))));
    const o = new Uint8Array(12 + x.length); o.set(iv); o.set(x, 12);
    for (const c of clients) if (c.connected) c.publish(sujet + canal, o, canal === '/e' ? { retain: true, properties: { messageExpiryInterval: 43200 } } : {});
  }).catch(() => {}));
  const publier = () => { clearTimeout(prevu); prevu = 0; if (s.g) envoyer('/e', { s, r: reste() }); };
  const bientot = () => { if (!prevu) prevu = setTimeout(publier, 120 + Math.random() * 600); };
  const coucou = () => envoyer('/p', { d: empreinte(s) });

  const recevoir = async o => {
    let m;
    try { m = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12) }, cle, o.slice(12)))); } catch { return; }
    if (ferme || m.page === page) return;
    vus[m.de] = Date.now();
    if (m.s) {
      if (!valide(m.s)) return;
      const avant = s; s = fusion(s, m.s); recuDe = true;
      if (pareil(s, m.s)) { clearTimeout(prevu); prevu = 0; } else bientot();   // l'autre n'a pas tout : on lui renvoie
      if (!pareil(avant, s)) change(s, m.r);
    } else if (m.d !== empreinte(s)) bientot();
  };

  const clients = window.RELAIS.map(url => {
    const c = mqtt.connect(url, { protocolVersion: 5, clean: true, clientId: 'sbl' + hex(hasard(8)), reconnectPeriod: 2000, connectTimeout: 8000, keepalive: 30, queueQoSZero: false });
    c.on('connect', () => c.subscribe([sujet + '/e', sujet + '/p'], () => { coucou(); if (s.g) bientot(); statut(nb()); }));
    c.on('message', (_, o) => recevoir(new Uint8Array(o)));
    c.on('close', () => statut(nb()));
    c.on('error', () => {});
    return c;
  });
  const nb = () => clients.filter(c => c.connected).length;
  const bat = setInterval(coucou, 7000 + Math.random() * 2000);
  const reveil = () => { if (!document.hidden && !ferme) { for (const c of clients) if (!c.connected) c.reconnect(); coucou(); } };
  document.addEventListener('visibilitychange', reveil); addEventListener('online', reveil);

  return {
    get etat() { return s; }, vus, nb, recu: () => recuDe,
    ecrire(n) { s = n; publier(); },
    fermer() { file.then(() => setTimeout(() => { ferme = true; clients.forEach(c => c.end(true)); }, 300)); clearInterval(bat); clearTimeout(prevu); document.removeEventListener('visibilitychange', reveil); removeEventListener('online', reveil); },
  };
}
