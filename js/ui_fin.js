/* Relevé final, lampe-écran, réouverture, réglages. */
(function () {
  'use strict';
  const G = globalThis.G, U = globalThis.U, V = globalThis.V, X = globalThis.X, M = globalThis.M; const { el, $, tx } = U; const W = 1; /* W : écran d'un iPhone, page sombre (fourchette 0,8 à 1,5) */
  const mes = s => ({ wh: s / 3600 * W, lo: s / 3600 * .8, hi: s / 3600 * 1.5 });
  const dureeMs = ms => { const m = Math.floor(ms / 60000), h = Math.floor(m / 60), j = Math.floor(h / 24); return j >= 2 ? j + ' jours' : j === 1 ? 'un jour et ' + (h - 24) + ' h' : h ? h + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m > 1 ? m + ' minutes' : 'un instant'; };

  U.releve = () => {
    const S = G.S, A = globalThis.A; A.manivelle(0); A.ronron({ on: false }); A.eau(0); A.vent(0); A.nappe({ n: 0 }); S.fini = S.fini || Date.now(); S.finReel = S.finReel || S.real.s; U.sauver(true); const n = $('nuit'); n.hidden = false; n.className = 'vu releve'; n.textContent = ''; n.onclick = null; const r = mes(S.finReel), pts = G.acts[5].points(S), z = el('div', 're-c', n); const t = s => G.num(s, s < 10 ? 1 : 0);
    const L = [['h', 'Relevé final'], ['b', 'Compteur n° 1'], ['', 'Contrat du 14 novembre 1886, à perpétuité.'], ['', 'Titulaire : Mlle Rouch, institutrice.'], ['b', 'Ayant droit : vous.'], ['b', 'Appareil : cet écran.'], ['', 'Points lumineux hors contrat : ' + pts + (pts > 1 ? '. Non facturés.' : '. Non facturé.')], ['b', 'Partie : ' + t(r.wh) + ' Wh environ, soit ' + G.duree(Math.max(60, Math.round(r.wh * 60)) * 1).replace(/ \d+ s$/, '') + ' de la lampe de Mlle Rouch.'], ['', 'Soit ' + G.int(Math.round(r.wh / .02 / 10) * 10) + ' tours de manivelle.'], ['s', G.duree(S.finReel) + ' d\'écran allumé, comptées à 1 W. Un téléphone ne dit pas ce qu\'il consomme : entre ' + t(r.lo) + ' et ' + t(r.hi) + ' Wh.'], ['f', 'Pour éteindre : bouton latéral.']];
    L.forEach(([c, s], i) => { const p = el('p', c ? 're-' + c : '', z, s); p.style.animationDelay = (V.calme ? .2 * i : .8 + i * 1.5) + 's'; }); setTimeout(() => { if (!n.classList.contains('releve') || !G.S.fini) return; const b = el('div', 're-b', n), q = (s, f) => { const x = el('button', '', b, s); x.type = 'button'; x.addEventListener('click', f); }; q('Éteindre ici', () => eteint(true)); q('Laisser allumé', allume); }, U.court ? 400 : 46000);
  };
  const horloge = {};
  const eteint = premier => { const S = G.S; S.etatFin = 'noir'; S.fini = premier ? Date.now() : S.fini; U.sauver(true); globalThis.A.silence(1.2); globalThis.A.fx('coupure'); const n = $('nuit'); n.className = 'vu noirtotal'; n.textContent = ''; $('app').hidden = false; ferme(false); let t = 0, b = null; n.onclick = e => { if (e.target.closest('button')) return; if (!b) b = nouveau(n); clearTimeout(t); ferme(true); S.lue = (S.lue || 0) + 3; t = setTimeout(() => ferme(false), 3000); }; };
  /* discret : la partie est finie, le jeu ne l'est pas */
  const nouveau = n => { const b = el('div', 're-b tard', n), q = el('button', '', b, 'Établir un nouveau contrat'); q.type = 'button'; q.addEventListener('click', () => { U.reglages(true); }); return b; };
  const ferme = b => { horloge.L = b ? 1 : 0; const n = $('nuit'); n.classList.toggle('voit', b); };
  const allume = () => { const S = G.S; S.etatFin = 'allume'; U.sauver(true); const n = $('nuit'); n.className = 'vu noirtotal voit'; n.textContent = ''; horloge.L = 1; const p = el('p', 'v-c', n); horloge.p = p; horloge.t0 = S.real.s; n.onclick = null; setTimeout(() => { if (p.isConnected) nouveau(n); }, U.court ? 400 : 9000); };
  U.finL = () => horloge.L; U.majFin = () => { if (horloge.p && horloge.p.isConnected) U.tx(horloge.p, 'Compteur n° 1 : sous tension. ' + G.num(mes(G.S.real.s).wh, 3) + ' Wh'); };
  /* réouverture après la fin */
  U.rouvre = () => {
    const S = G.S; U.demonter(); U.monterFin(); const n = $('nuit'); n.hidden = false; n.className = 'vu noirtotal'; n.textContent = ''; const L0 = S.etatFin === 'allume'; ferme(L0); const z = el('div', 're-c', n); const d = Date.now() - (S.real.vu || S.fini); const L = S.etatFin === 'allume' ? ['Compteur n° 1 : sous tension.', 'Absence : ' + dureeMs(d) + '. Il a tenu.'] : ['Compteur n° 1 : hors tension depuis ' + dureeMs(Date.now() - S.fini) + '.', 'Aucune réclamation.'];
    L.forEach((s, i) => { const p = el('p', '', z, s); p.style.animationDelay = .6 + i * 1.6 + 's'; }); let t = 0; n.onclick = e => { if (e.target.closest('button')) return; globalThis.A.init(); clearTimeout(t); ferme(true); z.style.opacity = 0; t = setTimeout(() => { ferme(L0); z.style.opacity = 1; }, 3000); }; nouveau(n);
  };
  U.monterFin = () => { G.S.a5.ph = 4; U.act = 5; $('app').className = 'a5 plein veille'; for (const i of ['hd', 'cons', 'band', 'corps', 'barre', 'dit']) $(i).hidden = true; V.st = {}; V.set('lampe', { instant: true }); $('vue').style.height = ''; V.resize(); };

  /* ---------- transfert d'une partie par code : copier ici, coller dans le jeu ouvert ailleurs ---------- */
  const dire = T => { const a = G.acts[T.act]; let d = ''; try { d = a && a.stamp ? a.stamp(T) : G.date(T.y); } catch (e) { /* sans la date */ } return (d ? d + ', ' : '') + G.duree(T.play) + ' de jeu'; };
  /* copie dans le geste même : un champ hors écran, puis l'API si le premier moyen est refusé */
  const copier = (t, oui, non) => {
    const x = el('textarea', 'horsvue', document.body); x.readOnly = true; x.value = t; let k = false; try { x.focus({ preventScroll: true }); x.setSelectionRange(0, t.length); k = document.execCommand('copy'); } catch (e) { /* refusé */ } x.remove(); if (k) { oui(); return; }
    try { navigator.clipboard.writeText(t).then(oui, non); } catch (e) { non(); }
  };
  const prendre = (T, clore, force) => { X.garde(force); T.real.recu = T.play; clore(); U.charger(T); };
  U.transfert = (z, clore, arrivee) => {
    const ici = G.S.play > 5; if (!arrivee) el('h2', '', z, 'Transférer la partie'); el('p', '', z, !ici ? 'Dans l\'autre jeu : « Transférer la partie », à l\'ouverture ou dans les réglages, puis « Copier le code ». Revenir ici et le coller.' : 'Le code contient la partie en cours. Le coller dans le jeu ouvert ailleurs, ou le garder dans une note.');
    const r = el('div', 'rb', z), m = el('p', 'note dit', z), ta = el('textarea', '', z), k = el('div', 'arrivee', z); ta.id = 'code'; ta.rows = 3; ta.spellcheck = false; ta.hidden = k.hidden = true; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocorrect', 'off'); ta.setAttribute('aria-label', 'Code de la partie'); ta.placeholder = 'Coller le code ici'; m.setAttribute('role', 'status');
    const bt = (par, t, f, c) => { const b = el('button', 'bt ' + (c || ''), par, t); b.type = 'button'; b.addEventListener('click', f); return b; }, dit = (s, n) => { tx(m, s); voir(n || m); }, voir = n => requestAnimationFrame(() => { try { n.scrollIntoView({ block: 'nearest' }); } catch (e) { /* rien */ } });
    const lire = t => {
      k.hidden = true; k.textContent = ''; if (!String(t || '').trim()) { dit('Rien à coller. Copier d\'abord le code dans l\'autre jeu.'); return; }
      const T = X.decode(t); if (!T) { ta.hidden = false; dit('Ce n\'est pas un code de partie complet. Le copier à nouveau.', ta); try { ta.select(); } catch (e) { /* rien */ } return; }
      tx(m, ''); ta.hidden = true; ta.blur(); el('p', '', k, 'Partie trouvée : ' + dire(T) + '.'); if (ici) el('p', 'note', k, 'Elle remplacera celle d\'ici : ' + dire(G.S) + '.'); const l = el('div', 'rb', k); bt(l, 'Reprendre cette partie', () => prendre(T, clore), 'oui'); bt(l, 'Annuler', () => { k.hidden = true; ta.value = ''; }); k.hidden = false; voir(k);
    };
    const main = s => { ta.value = ''; ta.hidden = false; dit(s, ta); try { ta.focus({ preventScroll: true }); } catch (e) { /* rien */ } };
    if (ici) bt(r, 'Copier le code', () => { const c = X.code(); k.hidden = true; copier(c, () => { ta.hidden = true; dit('Code copié : ' + dire(G.S) + '.'); }, () => { ta.hidden = false; ta.value = c; dit('Copie refusée. Toucher le cadre, Tout sélectionner, Copier.', ta); }); });
    bt(r, 'Coller un code', () => { tx(m, ''); let q = null; try { q = navigator.clipboard && navigator.clipboard.readText && navigator.clipboard.readText(); } catch (e) { /* refusé */ } if (!q) { main('Toucher le cadre, puis Coller.'); return; } q.then(lire, () => main('Toucher le cadre, puis Coller.')); });
    ta.addEventListener('input', () => { if (ta.value.length > 20) lire(ta.value); });
    const A = arrivee ? null : X.avant(); if (A) { const l = el('div', 'rb', z), b = bt(l, 'Revenir à la partie remplacée', () => { }, 'tenir'); M.maintien(b, { ms: 900, onDone: () => prendre(A, clore, true) }); el('p', 'note', z, dire(A) + '. Maintenir pour confirmer.'); }
  };
  /* depuis la porte d'entrée */
  U.arrivee = () => { const p = U.panneau('k-regl', 'Fermer'); $('voile').classList.add('dessus'); el('h1', '', p.z, G.S.play > 5 ? 'Transférer la partie' : 'Reprendre une partie'); U.transfert(p.z, p.fin, true); };
  U.edition = () => 'Version ' + G.EDITION; const version = z => {
    const I = globalThis.I; el('p', 'vers', z, U.edition() + ', ' + G.JOUR + (I && I.sansReseau && I.sansReseau() ? '. Jouable sans réseau.' : '')); if (!I) return;
    if (I.prete) { el('p', '', z, 'Une version plus récente est téléchargée.'); const l = el('div', 'rb', z), b = el('button', 'bt', l, 'Installer la mise à jour'); b.type = 'button'; b.addEventListener('click', () => { if (I.installer()) b.textContent = 'Installation…'; }); }
    if (I.web && I.ios && !I.pose) { el('h2', '', z, 'Icône et plein écran'); el('p', '', z, 'Dans le menu de Safari : Partager, puis « Sur l\'écran d\'accueil ». L\'icône s\'ouvre sur une partie vide : copier le code ici, puis l\'y coller.'); }
  };

  /* ---------- réglages ---------- */
  U.reglages = suite => {
    const S = G.S, A = globalThis.A; if (!suite && S.q.length) return; const v = $('voile'); if (!v.hidden && v.textContent && !suite) return; const p = U.panneau('k-regl'), z = p.z; if (suite) v.classList.add('dessus'); el('h1', '', z, 'Réglages'); version(z);
    const li = (t, on, f) => { const d = el('div', 'rl', z), n = b => G.fr(t + (b ? ' : oui' : ' : non')), o = M.interrupteur(d, { etat: on, label: n(on), onChange: b => { f(b); o.label(n(b)); U.sauver(); } }); return o; };
    li('Son', !!S.opt.son, b => { S.opt.son = b ? 1 : 0; A.on = b; if (b) { A.init(); A.fx('relais'); } }); li('Son même en mode silencieux', !!S.opt.force, b => { S.opt.force = b ? 1 : 0; A.force = b; }); li('Réduire les animations', V.calme, b => { S.opt.calme = b ? 1 : 0; V.calme = b; document.documentElement.classList.toggle('calme', b); });
    el('h2', '', z, 'Sauvegarde'); el('p', '', z, X.etat === 'memoire' ? (X.sur() ? 'La partie s\'enregistre dans votre compte.' : 'Ce navigateur refuse d\'enregistrer. Copier le code avant de fermer.') : 'La partie s\'enregistre seule, sur cet appareil' + (X.enLigne && !X.attente ? ' et dans votre compte.' : '.'));
    U.transfert(z, p.fin);
    const R = X.reprises(); if (R.length) { el('h2', '', z, 'Reprendre au début d\'une époque'); const rr = el('div', 'rb', z), N = ['', '1887', '1952', '2031', 'Dehors', 'Après']; for (const n of R) { if (n > S.act && !S.fini && n > (S.maxAct || S.act)) continue; const b = el('button', 'bt tenir', rr, N[n]); b.type = 'button'; M.maintien(b, { ms: 900, onDone: () => { const T = X.reprise(n); if (T) prendre(T, p.fin); } }); } el('p', 'note', z, 'Maintenir pour confirmer. La partie en cours est remplacée, puis reste à disposition au-dessus.'); }
    el('h2', '', z, 'Tout recommencer'); const c = el('button', 'bt tenir rouge', z, 'Maintenir pour effacer la partie'); c.type = 'button'; M.maintien(c, { ms: 2200, onDone: () => { X.effacer(); p.fin(); U.neuve(); } });
    el('h2', '', z, 'À propos'); /* les crédits suivent la partie : rien n'y annonce la suite */ if (S.act) el('p', '', z, S.act === 1 ? 'Photographies aériennes et relief : © IGN, Licence Ouverte. Le village photographié existe, sous un autre nom.' : 'Photographies aériennes : © IGN, missions de 1953 et 1956 et BD ORTHO, Licence Ouverte. Relief : © IGN. Images de la Terre : NASA, nuages NOAA. Le village photographié existe, sous un autre nom. Il n\'a jamais été noyé.'); el('p', '', z, (S.act >= 2 ? 'Jusqu\'en 2026, les dates, les puissances et les pannes du réseau national sont celles de l\'Histoire.' : 'Les techniques, leurs dates et leurs puissances sont celles de l\'Histoire.') + ' Soulane, sa société et ses habitants sont inventés.');
    const sg = el('p', 'note sig', z, 'Compteur n° 1, type A, 110 V'); let k = 0; sg.addEventListener('click', () => { if (++k === 5) mesure(z); });
  };
  /* mode mesure : lecture seule, pour signaler un défaut */
  const mesure = z => { const p = el('pre', 'mesure', z), gl = V.gl; const T = () => { if (!p.isConnected) return; let r = ''; try { const e = gl && gl.getExtension('WEBGL_debug_renderer_info'); r = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl ? gl.getParameter(gl.RENDERER) : 'aucun'; } catch (e) { r = '?'; } p.textContent = ['version ' + G.EDITION + (globalThis.I ? (I.web ? ', site' : ', page Claude') + (I.pose ? ', icône' : '') : ''), 'acte ' + G.S.act + ', ' + Math.round(G.S.play) + ' s de jeu', 'écran ' + innerWidth + '×' + innerHeight + ' @' + devicePixelRatio + ', total ' + screen.width + '×' + screen.height + ', haut ' + getComputedStyle($('hd')).paddingTop, 'image ' + V.fps.toFixed(0) + '/s, scène ' + V.name, 'gpu ' + r, 'erreur scène ' + (V.err ? V.err.message.slice(0, 200) : 'non'), 'erreur page ' + (U.err || 'non'), 'son ' + JSON.stringify(globalThis.A.etat()), 'sauvegarde ' + X.etat + (X.db ? ' + compte' : '')].join('\n'); setTimeout(T, 500); }; T(); };
})();
