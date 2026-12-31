// Joue le début d'une vraie partie à deux téléphones sur chaque relais de relais.js, un par un.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core');

const racine = new URL('..', import.meta.url), types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const serveur = createServer(async (q, r) => {
  const f = new URL(q.url, 'http://x').pathname.slice(1) || 'index.html';
  try { const d = await readFile(new URL(f, racine)); r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); }
}).listen(0, '127.0.0.1');
await new Promise(ok => serveur.once('listening', ok));
const base = `http://localhost:${serveur.address().port}/`;
const relais = process.env.RELAIS?.split(',') || [...(await readFile(new URL('relais.js', racine), 'utf8')).matchAll(/'(wss?:[^']+)'/g)].map(m => m[1]);
const nav = await chromium.launch(process.env.CI ? { channel: 'chrome' } : {});

const essai = async url => {
  const t0 = Date.now(), ctx = [];
  const tel = async hash => { const c = await nav.newContext({ viewport: { width: 390, height: 844 } }); ctx.push(c); await c.route('**/relais.js', r => r.fulfill({ contentType: 'text/javascript', body: `window.RELAIS=[${JSON.stringify(url)}];` })); const p = await c.newPage(); p.setDefaultTimeout(20000); await p.goto(base + hash); return p; };
  try {
    const a = await tel(''); await a.fill('#nom', 'Un'); await a.click('text=Créer une partie');
    const code = await a.textContent('.partage b');
    const b = await tel('#' + code); await b.fill('#nom', 'Deux'); await b.click('text=Rejoindre la partie'); await b.waitForSelector('.equipes');
    const entree = Date.now() - t0;
    await a.waitForSelector('text=2 joueurs').catch(() => {}); await a.click('text=Lancer la partie'); await b.click('text=Commencer la manche 1');
    const o = await Promise.any([a, b].map(p => p.waitForSelector('[data-a=commencer]').then(() => p))), v = o === a ? b : a;
    await o.click('[data-a=commencer]'); await v.waitForSelector('.trouves', { state: 'attached' }); await o.waitForTimeout(500);
    const mot = await o.textContent('.mot'), t = Date.now(); await o.click('[data-a=trouver]');
    await v.waitForFunction(m => [...document.querySelectorAll('.trouves li')].some(x => x.textContent === m), mot, { polling: 20 });
    return { url, ok: true, info: `connexion à deux en ${entree} ms, carte transmise en ${Date.now() - t} ms` };
  } catch (e) { return { url, ok: false, info: e.message.split('\n')[0] }; } finally { for (const c of ctx) await c.close(); }
};
const res = await Promise.all(relais.map(essai));
for (const r of res) console.log(`${r.ok ? 'OK    ' : 'ECHEC '} ${r.url}  ${r.info}`);
await nav.close(); serveur.close();
process.exit(res.some(r => r.ok) ? 0 : 1);
