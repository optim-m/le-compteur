/* Fichier produit par tools/construire.js : ne pas modifier à la main. Garde le jeu entier sur l'appareil et installe les nouvelles versions d'un bloc. */
'use strict';
const PREFIXE = 'compteur-', NOM = PREFIXE + '%VERSION%';
/* chemin : début de l'empreinte SHA-256 */
const FICHIERS = %FICHIERS%;
const adresse = f => new URL(f, self.registration.scope).href;
const empreinte = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
/* un fichier identique dans la version précédente est repris, sinon téléchargé ; une empreinte fausse (mise en ligne en cours) annule l'installation, qui sera retentée */
const range = async (cache, f, e) => {
  const u = adresse(f), bon = async r => r && r.ok && await empreinte(await r.clone().arrayBuffer()) === e; let r = null;
  for (const n of await caches.keys()) if (n.startsWith(PREFIXE) && !r) { const c = await (await caches.open(n)).match(u); if (await bon(c)) r = c; }
  if (!r) { r = await fetch(u, { cache: 'reload' }); if (!await bon(r)) throw new Error('fichier incomplet : ' + f); }
  await cache.put(u, r);
};
self.addEventListener('install', ev => ev.waitUntil((async () => {
  const cache = await caches.open(NOM), L = Object.entries(FICHIERS); let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < L.length) { const [f, e] = L[i++]; await range(cache, f, e); } }));
})()));
self.addEventListener('activate', ev => ev.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(PREFIXE) && n !== NOM) await caches.delete(n); /* seulement les caches de ce jeu */
  await self.clients.claim();
})()));
self.addEventListener('message', ev => { if (ev.data === 'passe') self.skipWaiting(); });
self.addEventListener('fetch', ev => {
  const q = ev.request, u = new URL(q.url), base = new URL(self.registration.scope); if (q.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const f = u.pathname.slice(base.pathname.length), cle = f === '' || q.mode === 'navigate' ? 'index.html' : decodeURIComponent(f); if (!(cle in FICHIERS)) return;
  ev.respondWith(caches.open(NOM).then(c => c.match(adresse(cle))).then(r => r || fetch(q)));
});
