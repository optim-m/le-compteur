/* Fichier produit par tools/construire.js : ne pas modifier à la main. Garde le jeu entier sur l'appareil et installe les nouvelles versions d'un bloc. */
'use strict';
const PREFIXE = 'compteur-', NOM = PREFIXE + '1.1-e5f7ec29';
/* chemin : début de l'empreinte SHA-256 */
const FICHIERS = {
 "index.html": "47ac45313e3cd99e",
 "manifest.webmanifest": "eecce27e10941299",
 "icones/icone-180.png": "faf67ff435416b38",
 "icones/icone-192.png": "9a3cae416b038305",
 "css/app.css": "c653308981fd2208",
 "css/instruments.css": "4d8dc312a6cbe141",
 "css/polices.css": "2948b625819a4e2e",
 "js/act0.js": "d62817577f4d7f67",
 "js/act1.js": "3476b70ba8dd8224",
 "js/act1c.js": "80c477d314f40842",
 "js/act2.js": "8b1eb10718297d5b",
 "js/act2c.js": "0afc2b8098d4564b",
 "js/act2n.js": "e726e309740ff1ef",
 "js/act3.js": "cb2bd31b399394c4",
 "js/act4.js": "e31a8aa705aa1010",
 "js/act5.js": "7a8b194eba449ac6",
 "js/core.js": "4076ebd70a1b6bf8",
 "js/data1.js": "49e57f9f95325a97",
 "js/gl.js": "70aa9d464834f236",
 "js/icone.js": "e4f9eb3f84fe6a75",
 "js/instruments.js": "92acbaa5e08439cb",
 "js/main.js": "497f677893ebb538",
 "js/sauve.js": "781a21a6ab583b1e",
 "js/sc_carte.js": "9f3c30faa6bacc29",
 "js/sc_essaim.js": "dd6a8b6653c026e7",
 "js/sc_france.js": "6de24f3f1819e532",
 "js/sc_globe.js": "27a561ea13cd8524",
 "js/sc_lampe.js": "b4998518b08304a3",
 "js/son.js": "b4c792ff30993e3b",
 "js/ui.js": "4fc9183a634548bf",
 "js/ui_a01.js": "65c66555d9ed505b",
 "js/ui_a2.js": "9d89ccd86e2e0b56",
 "js/ui_a345.js": "a6a04cfe613beee4",
 "js/ui_cartes.js": "d2c2a63b91615452",
 "js/ui_fin.js": "d311152b1f6ba750",
 "data/france.js": "ed5d260c020c633f",
 "data/region.js": "6e406836639ab106",
 "data/soulane.js": "1c989e9e48facfdf",
 "data/vallee.js": "48bfd1aadbf06bb7",
 "fonts/B612-B.woff2": "7a8c2273291812b8",
 "fonts/B612-R.woff2": "aa70d6ab1df7d3a5",
 "fonts/B612M-R.woff2": "967cad5c6b7484b5",
 "fonts/CP-B.woff2": "e252e4e442cad96d",
 "fonts/CP-R.woff2": "7d520287e2b23cad",
 "fonts/OST-B.woff2": "9cb5fa7f9bdb26e4",
 "fonts/OST-I.woff2": "acb2c3c7f02960a6",
 "fonts/OST-R.woff2": "59e114cb1be1a75a",
 "fonts/PW-R.woff2": "9a84773ab5f36139",
 "img/europe_nuit.jpg": "5b575a80480cf935",
 "img/france_jour.jpg": "59a115534cdbf503",
 "img/france_lum.png": "157e35d65454abe0",
 "img/france_nuit.jpg": "398756a1b4e75bd1",
 "img/ins_compteur.jpg": "dccee5e775fd75e2",
 "img/ins_console.jpg": "c3ab96a2107808dd",
 "img/ins_couteau.jpg": "ceac22837ffc6684",
 "img/ins_levier.webp": "e7fb3d99361e8168",
 "img/ins_phase.jpg": "c0b9bdbb38f80adc",
 "img/ins_phase_a.webp": "e175995346f4ec5c",
 "img/ins_phase_s.webp": "01be5ffaaec37402",
 "img/ins_plaque_c.webp": "06f86c4dfd971203",
 "img/ins_plaque_k.webp": "78ab4488438d7503",
 "img/ins_poignee_neuf.webp": "5573a6f83f2c8910",
 "img/ins_poignee_use.webp": "dccd482bdbd23183",
 "img/ins_vanne_neuf.webp": "81652e98826c7112",
 "img/ins_vanne_use.webp": "7ede48f5ff4dc394",
 "img/ins_verre.webp": "c93ee3c9d316b7d4",
 "img/ins_volt.webp": "ab20e963fe49b85a",
 "img/ins_voyants.webp": "aa82f94f71eef613",
 "img/lampe_off.jpg": "5e03fc950a342fc9",
 "img/lampe_on.jpg": "4abbee6c6fc6d988",
 "img/manivelle.webp": "1b36e9716aa54467",
 "img/region_nuit.jpg": "67d347701c8f46ad",
 "img/salle.jpg": "e10a73484a104b60",
 "img/soulane_jour.jpg": "5abe406b9056f510",
 "img/soulane_nuit.jpg": "dd1193563e0442cb",
 "img/t_ardoise.jpg": "acca8d9cbaaa5259",
 "img/t_bristol.jpg": "2fc4b735cbbd1a4c",
 "img/t_laiton.jpg": "63d1c91fdba11160",
 "img/t_papier.jpg": "15d545bc137538a1",
 "img/t_tole.jpg": "5a4682ab7a923531",
 "img/terre_jour.jpg": "4f7d04e5b51721ac",
 "img/terre_nuit.jpg": "563ddc4efc5796a8",
 "img/vallee_nuit.jpg": "253bc5269d543859"
};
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
