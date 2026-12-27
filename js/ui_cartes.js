/* Les papiers : lettres, télégrammes, avis, formulaires, plein écran noir. Une seule carte à la fois ; la simulation attend. */
(function () {
  'use strict';
  const G = globalThis.G, U = globalThis.U, V = globalThis.V, { el, tx, $ } = U; let cour = null, minut = [];
  const plus = (f, ms) => { minut.push(setTimeout(f, ms)); };
  const SON = { telegramme: 'telegraphe', telex: 'telex', seul: null, dialogue: 'clic', fiche: 'clic', cote: 'papier' };
  const val = (f, p) => typeof f === 'function' ? f(G.S, p) : f;

  U.majCarte = () => {
    if (U.libre) return; /* un panneau est ouvert : la carte attend sa fermeture */
    const S = G.S, c = S.q[0], id = c ? c.id : null; if (cour === id) return; cour = id; for (const t of minut) clearTimeout(t); minut = [];
    const v = $('voile'), n = $('nuit'); if (!c) { const garde = S.fini || n.classList.contains('porte'); /* la porte d'entrée et l'écran de fin restent */ v.classList.remove('vu'); if (!garde) n.classList.remove('vu'); plus(() => { v.hidden = true; v.textContent = ''; if (!garde) { n.hidden = true; n.textContent = ''; } }, 240); return; }
    const d = G.cards[id]; if (d.k !== 'seul' || !n.classList.contains('vu')) { n.hidden = d.k !== 'seul'; } n.textContent = ''; v.textContent = ''; v.hidden = d.k === 'seul';
    if (SON[d.k] !== null) U.son(SON[d.k] || 'papier'); if (d.k === 'seul') { n.hidden = false; seul(d, c, n); requestAnimationFrame(() => n.classList.add('vu')); return; } n.classList.remove('vu');
    const f = el('article', 'feuille k-' + d.k, v); f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.tabIndex = -1; v.className = d.k === 'cote' ? 'bas' : ''; const corps = el('div', 'fe-c', f);
    (GEN[d.k] || papier)(d, c, corps, f); boutons(d, c, f); requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('vu'))); try { f.focus({ preventScroll: true }); } catch (e) { /* rien */ }
  };
  const boutons = (d, c, f) => {
    const O = val(d.o, c.p) || [{ t: 'Classer' }], z = el('div', 'fe-b n' + O.length, f), t0 = performance.now();
    O.forEach((o, i) => { const b = el('button', 'bf', z); b.type = 'button'; el('b', '', b, val(o.t, c.p)); const cc = o.c ? val(o.c, c.p) : null, s = val(o.s, c.p) || ''; if (s || cc) el('span', '', b, s + (cc ? (s ? ' ' : '') + (U.cout(cc) || 'Gratuit') + (s ? '.' : '') : ''));
      b.addEventListener('click', () => { if (performance.now() - t0 < 420 || cour !== c.id || G.S.q[0] !== c) return; if ((o.ok && !o.ok(G.S, c.p)) || (cc && !G.canPay(cc))) { U.son('clic'); U.bulle(cc ? U.manque(cc) : 'Impossible'); return; } if (cc) G.pay(cc); U.son(d.k === 'dialogue' || d.k === 'fiche' ? 'clic' : 'tampon'); G.choose(i); U.majCarte(); U.sauver && U.sauver(); U.maj(); }); });
  };
  const tete = (d, c, z) => { const h = val(d.h, c.p), dt = val(d.dt, c.p); const t = el('header', '', z); if (h) el('h1', '', t, h); if (dt) el('p', 'fe-dt', t, dt); };
  const texte = (d, c, z) => { const to = val(d.to, c.p); if (to) el('p', 'fe-to', z, to); for (const x of val(d.b, c.p) || []) { const s = val(x, c.p); if (s) el('p', '', z, s); } const g = val(d.sig, c.p); if (g) el('p', 'fe-sig', z, g); };
  const papier = (d, c, z) => { tete(d, c, z); texte(d, c, z); };

  /* contrat n° 1 : imprimé de concession, une ligne rayée */
  const contrat = (z, tard) => {
    el('p', 'ct-e', z, 'Département de l\'Ariège'); el('p', 'ct-e ct-g', z, 'Commune de Soulane'); const h = el('h1', '', z); h.append('Concession '); const r = el('s', '', h, 'de terrain'); r.setAttribute('aria-label', 'de terrain, rayé'); el('em', 'ct-m', h, 'd\'une lampe');
    const L = (a, b, k) => { const p = el('p', 'ct-l', z); p.append(G.fr(a) + ' '); el('em', 'ct-m', p, b); if (k) p.append(' ' + G.fr(k)); };
    L('N°', '1'); L('Au nom de', 'Mlle Rouch, Jeanne, institutrice'); L('Emplacement', 'école, au pupitre'); L('Durée', 'à perpétuité'); L('Redevance', '0,05 F la soirée');
    el('p', 'ct-p', z, 'La présente concession est accordée au titulaire et à ses ayants droit. Elle ne peut être reprise par la commune.');
    L('Fait à Soulane, le', '14 novembre 1886'); const g = el('div', 'ct-s', z); el('em', 'ct-m', g, 'J. Rouch'); el('span', '', g, 'Le maire : absent'); if (tard) el('p', 'ct-t', z, tard);
  };
  U.voirContrat = () => {
    const S = G.S; if (!S.fl.contrat || S.q.length || (S.a5 && S.act === 5 && S.a5.ph > 0)) return; const v = $('voile'); if (!v.hidden && v.textContent) return; const f = U.panneau('k-contrat'); const y = S.y; contrat(f.z, S.act === 0 ? '' : y < 1946.3 ? 'En cours.' : y < 1954 ? 'Concession perpétuelle. Non résiliable.' : y < 2002 ? 'Titulaire décédée. Ayants droit : non recherchés.' : y < 2031 ? 'Impayé : 7,42 €. Coupure impossible : compteur inaccessible (55 m d\'eau). Reporté.' : 'En cours. Écart : 60 W.');
  };
  /* une autre partie prend la place : rien de la précédente ne reste à l'écran ni en attente */
  U.videCartes = () => { for (const t of minut) clearTimeout(t); minut = []; cour = null; U.libre = false; const v = $('voile'); v.className = ''; v.textContent = ''; v.hidden = true; };
  /* panneau hors file (réglages, contrat relu) : ne met pas la partie en carte */
  U.panneau = (k, fermer) => { for (const t of minut) clearTimeout(t); minut = []; const v = $('voile'); v.textContent = ''; v.className = ''; v.hidden = false; U.libre = true; const f = el('article', 'feuille ' + k, v), z = el('div', 'fe-c', f), b = el('div', 'fe-b n1', f), q = el('button', 'bf', b); q.type = 'button'; el('b', '', q, fermer || 'Refermer'); const fin = () => { U.libre = false; v.classList.remove('vu'); cour = 'x'; U.majCarte(); }; q.addEventListener('click', fin); U.son('papier'); requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('vu'))); return { f, z, b, fin }; };

  const GEN = {
    contrat: (d, c, z) => contrat(z),
    dialogue: (d, c, z) => { tete(d, c, z); val(d.b, c.p).forEach((x, i) => { const p = el('p', 'di-' + x[0], z, val(x[1], c.p)); p.style.animationDelay = i * .75 + 's'; }); },
    fiche: (d, c, z) => { tete(d, c, z); const t = el('dl', '', z); for (const x of val(d.b, c.p)) { el('dt', '', t, val(x[0], c.p)); el('dd', '', t, val(x[1], c.p)); } },
    image: (d, c, z) => { const i = el('img', 'fe-im', z); i.src = d.img; i.alt = ''; tete(d, c, z); texte(d, c, z); },
    photo: (d, c, z) => { const w = el('figure', 'fe-ph', z), i = el('img', '', w); i.src = d.img; i.alt = ''; tete(d, c, z); texte(d, c, z); },
    telegramme: (d, c, z) => { tete(d, c, z); for (const x of val(d.b, c.p)) { const p = el('p', 'bande', z); el('span', '', p, val(x, c.p)); } },
    pv: (d, c, z) => {
      tete(d, c, z); for (const x of val(d.b, c.p)) el('p', '', z, val(x, c.p)); const A = G.S.abs || [];
      if (d.abs) { el('h2', '', z, 'Interruptions de service, cause inconnue'); const u = el('ul', '', z); if (!A.length) el('li', '', u, 'Aucune.'); for (const a of A.slice(-6)) el('li', '', u, absTxt(a)); if (A.length > 6) el('li', '', u, 'et ' + (A.length - 6) + ' autres.'); }
      const p = el('p', 'pv-ch', z), l = el('span', '', p, d.champ + ' : '), r = el('em', '', p); void l; let i = 0; const s = G.fr(d.rep), t = () => { i++; r.textContent = s.slice(0, i); if (i % 3 === 0) U.son('clic'); if (i < s.length) plus(t, 46); }; plus(t, 900);
    },
    cote: (d, c, z, f) => {
      const S = G.S, A = G.acts[1], a = S.a1; if (!a.cote) a.cote = 500; tete(d, c, z); texte(d, c, z); const g = el('div', 'co-g', z), un = (l) => { const x = el('div', '', g); el('span', '', x, l); return el('b', '', x); }; const v1 = un('Cote'), v2 = un('Manque en février'), v3 = un('Foyers sous l\'eau');
      const r = el('input', 'curseur', z); r.type = 'range'; r.min = 500; r.max = 560; r.step = 1; r.value = a.cote; r.setAttribute('aria-label', 'Cote du barrage, en mètres'); const m = () => { a.cote = +r.value; tx(v1, G.int(a.cote) + ' m'); tx(v2, G.pct(A.manqueCote(a.cote))); tx(v3, A.sousEau(a.cote) + ' sur 412'); }; r.addEventListener('input', m); m();
    }
  };
  const h2 = t => { const d = new Date(t); return d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); };
  const jour = t => { const d = new Date(t); return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + G.MOIS[d.getMonth()]; }, absTxt = U.absTxt = a => jour(a[0]) === jour(a[1]) ? 'Le ' + jour(a[0]) + ', de ' + h2(a[0]) + ' à ' + h2(a[1]) + '.' : 'Du ' + jour(a[0]) + ', ' + h2(a[0]) + ', au ' + jour(a[1]) + ', ' + h2(a[1]) + '.'; U.heure = h2;
  G.C('absence', { k: 'avis', h: 'Interruption de service', b: [(S, p) => p && p.a ? absTxt([p.a, p.b]).replace(/\.$/, '') + '. Cause inconnue.' : '', (S, p) => p && p.g ? p.g : 'Le réseau a tenu.'], o: [{ t: 'Reprendre la conduite' }] });

  /* plein écran noir : les lignes viennent une par une */
  const seul = (d, c, n) => {
    const L = (val(d.b, c.p) || []).map(x => val(x, c.p)).filter(Boolean), z = el('div', 'se-c', n), t0 = performance.now(); let vus = 0, bt = null; const P = L.map(s => el('p', '', z, s)); const O = val(d.o, c.p), pas = V.calme ? 500 : 1500;
    const montre = () => { if (vus < P.length) { P[vus++].classList.add('vu'); if (vus < P.length) plus(montre, pas); else plus(ouvrir, Math.max(500, (d.delai || 1) * 1000)); } };
    const ouvrir = () => { if (bt) return; bt = el('div', 'se-b', n); O.forEach((o, i) => { const b = el('button', '', bt, val(o.t, c.p)); b.type = 'button'; const tB = performance.now(); b.addEventListener('click', () => { if (performance.now() - tB < 350 || G.S.q[0] !== c) return; U.son('clic'); G.choose(i); U.majCarte(); U.sauver && U.sauver(); U.maj(); }); }); };
    plus(montre, 350); n.onclick = () => { if (performance.now() - t0 > 500 && vus < P.length && !d.delai) { P.forEach(p => p.classList.add('vu')); vus = P.length; ouvrir(); } };
  };
})();
