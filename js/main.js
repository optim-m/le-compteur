/* Boucle, événements du moteur, absences, démarrage. */
(function () {
  'use strict';
  const G = globalThis.G, U = globalThis.U, V = globalThis.V, M = globalThis.M, X = globalThis.X, A = globalThis.A; const { el, $ } = U;
  let dernier = 0, reste = 0, tMaj = 0, tSave = 0, marche = false, alerte = false, cache = 0, wh0 = 0, tps = 0;
  U.sauver = f => X.sauver(f);
  addEventListener('error', e => { if (/ResizeObserver/.test(e.message || '')) return; U.err = (e.message || '') + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno; }); addEventListener('unhandledrejection', e => { U.err = 'promesse ' + (e.reason && e.reason.message || e.reason); });

  /* ---------- date réelle (utilisée une seule fois, en temps voulu) ---------- */
  G.maintenant = () => { const d = new Date(), a = d.getFullYear(); return G.clamp(a + (d - new Date(a, 0, 1)) / 31557600000, 2026, 2028); };
  G.dateReelle = () => { const d = new Date(); return { j: (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + G.MOIS[d.getMonth()] + ' ' + d.getFullYear(), h: d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0') }; };

  /* ---------- crochets du moteur ---------- */
  const f = n => () => A.fx(n); Object.assign(G.on, {
    say: (x, c) => { U.dit(x, c); if (c === 'j') A.fx('rouleau'); }, buy: () => A.fx(G.S.act < 2 ? 'tampon' : 'achat'), racc: f('pose'), panne: f('panne'), repare: f('repare'), machine: f('achat'), claque: f('claque'), noie: () => { const t = performance.now(); if (t - (G.on._n || 0) > 85) { G.on._n = t; A.fx('disjoncteur'); } }, noyefini: () => { A.fx('vanne'); }, depose: f('cle'), commande: f('achat'), achat: f('achat'), livre: f('relais'), ligne: f('disjoncteur'), declenche: () => { const t = performance.now(); if (t - (G.on._d || 0) > 130) { G.on._d = t; A.fx('disjoncteur'); } }, delestage: () => { const t = performance.now(); if (t - (G.on._c || 0) > 2400) { G.on._c = t; A.fx('coupure'); } }, sirene: f('sirene'), direction: f('tampon'), coupure: f('coupure'), refus: f('rate'), ferme: f('disjoncteur'), couple: r => A.fx(r === 2 ? 'couple2' : r === 1 ? 'couple1' : 'rate'), noir: k => { if (k === 0) A.fx('noir'); if (k === 2) A.fx('noir'); }, iles: k => { A.fx(k === 1 ? 'couple2' : 'disjoncteur'); }, lien: f('relais'), neuf: f('rouleau'), clic: f('clic'), decouple: f('coupure'), chute: k => { if (k === 1) A.fx('noir'); }, demonte: (id, k) => { if (k) { A.fx('coupure'); if (id === 'son') setTimeout(() => { if (G.S.act === 5) A.on = false; }, 900); } }, soleil: f('coupure'), noirfinal: () => { A.fx('claque'); }, barrage: () => { }, reach: f('disjoncteur'),
    act: n => { G.S.maxAct = Math.max(G.S.maxAct || 0, n); X.jalon(n); U.monter(n); X.sauver(true); }, releve: () => { }
  });

  /* ---------- boucle ---------- */
  const PAS = .05;
  /* économie : 30 images/s pour la vue quand personne n'y touche ; finesse réduite si l'appareil peine, et seulement si cela aide */
  let tV = 0, ips = 60, qT = 0, qE = 0, qF = 0, vain = 0; const vue = now => { const vif = U.act === 0 || (G.S && G.S.act === 5 && G.S.a5 && G.S.a5.ph >= 3) || now - (U.tDoigt || 0) < 2500 || V.fade < 1; if (vif || now - tV > 30) { tV = now; V.frame(now); } };
  const finesse = dt => { if (vain > 1) return; /* deux essais sans effet : la cadence est bridée par le système, pas par la vue */ ips += (1 / Math.max(dt, .004) - ips) * .03; qT += dt; if (qT < (qE === 9 ? 120 : 4)) return; qT = 0; const met = d => { V.maxDpr = d; V.resize(); }; if (qE === 9) { qE = 0; return; } if (qE === 0) { if (ips < 46 && V.maxDpr > 1.2) { qF = ips; met(V.maxDpr > 1.6 ? 1.5 : 1.15); qE = 1; } } else { if (ips < qF * 1.12) { met(V.maxDpr < 1.3 ? 1.5 : 2); qE = 9; vain++; } else qE = 0; } };
  const image = now => {
    requestAnimationFrame(image); let dt = (now - dernier) / 1000; dernier = now; if (!(dt > 0)) return; if (dt > 1) dt = .05; const S = G.S; if (!S || !marche) { V.frame(now); return; } finesse(dt); S.real.s += Math.min(dt, .25);
    if (!S.fini) { if (!U.libre) { reste += Math.min(dt, .25); let n = 0; while (reste >= PAS && n++ < 8) { reste -= PAS; G.step(PAS); if (G.paused()) { reste = 0; break; } } if (n >= 8) reste = 0; } U.majCarte(); }
    tps += ((Math.max(0, S.wh - wh0) / dt) - tps) * Math.min(1, dt * 5); wh0 = S.wh; const k = U.actes[U.act];
    if (S.fini) { V.st.L = U.finL() || 0; V.st.nuit = 0; V.st.givre = 0; } else if (k && U.act === S.act) { k.vue(S, V.st, dt); U.majTete(S, tps); if (U.inst.man) U.inst.man.maj(dt); }
    vue(now); tMaj += dt; if (tMaj > .125) { tMaj = 0; if (S.fini) U.majFin(); else if (U.act === S.act) U.maj(); }
    if (!S.fini && k && k.son) k.son(S, A); A.maj(dt); tSave += dt; if (tSave > 10) { tSave = 0; X.sauver(); if (!alerte && !S.fini && S.real.s > 90 && !X.sur() && !X.attente && !S.q.length) { alerte = true; U.dit('Rien ne s\'enregistre sur ce navigateur. Copier le code de la partie dans les réglages.', 'a'); } }
  };

  /* ---------- toucher la vue : sur « click », dernier événement du geste, pour que rien n'arrive au panneau qui vient de s'ouvrir sous le doigt ---------- */
  $('cv').addEventListener('click', e => { const S = G.S, k = U.actes[U.act]; if (!marche || !S || S.fini || S.q.length || !k || !k.toucher || U.act !== S.act) return; const r = $('cv').getBoundingClientRect(); k.toucher(V.pick(e.clientX - r.left, e.clientY - r.top), S); });

  /* ---------- absences ---------- */
  const calmeP = S => !S.fini && S.act >= 1 && !S.q.length && !(S.a1 && S.act === 1 && S.a1.dam) && !(S.act === 2 && (S.a2.noir || S.a2.iles)) && !(S.act === 4 && S.a4.ph) && S.act < 5;
  const absence = t0 => {
    const S = G.S, t1 = Date.now(), d = (t1 - t0) / 1000; if (!(d > 60) || S.fini || S.act < 1) return; (S.abs = S.abs || []).push([t0, t1]); if (S.abs.length > 40) S.abs.shift(); if (!calmeP(S)) return; const g = Math.min(.25 * d, 180); let m = '';
    if (S.act === 1) { const a = S.a1, x = Math.max(0, a.netS || 0) * g; if (!S.fl.nation) { S.F += x; if (x > 0) m = 'Encaissé en votre absence : ' + G.F(x) + '.'; } S.E = Math.min(G.acts[1].capE(S), S.E + (a.eb || 0) * g); } else if (S.act === 2) { const x = Math.max(0, S.a2.net || 0) * g / 50; S.F += x; if (x > 0) m = 'Encaissé en votre absence : ' + G.F(x) + '.'; S.E = Math.min(G.acts[2].capE(S), S.E + g); } else { S.E = Math.min(G.acts[S.act].capE(S), S.E + 2 * g); m = 'Le calcul a continué.'; }
    if (d > 600) G.card('absence', { a: t0, b: t1, g: (m ? m + ' ' : '') + 'Le réseau a tenu.' }); else if (m) G.say('Interruption de service, ' + G.duree(d) + '. Cause inconnue. ' + m);
  };
  const masque = () => { if (!marche || cache) return; cache = Date.now(); if (G.S.a1 && G.S.a1.dam) G.S.a1.dam.hold = false; if (G.S.a2) G.S.a2.av = 0; X.sauver(true); }, montre = () => { if (!marche || !cache) return; const t = cache; cache = 0; dernier = performance.now(); reste = 0; U.doigt = 0; if (!rattrape()) absence(t); V.resize(); eveil(); if (Date.now() - t > 60000) X.relire(propose); };
  document.addEventListener('visibilitychange', () => document.hidden ? masque() : montre()); addEventListener('pagehide', masque); addEventListener('pageshow', montre);

  /* écran maintenu allumé pendant la partie, si la page y a droit */
  let veille = null; const eveil = () => { if (veille || document.hidden || !navigator.wakeLock || (G.S && G.S.fini)) return; veille = navigator.wakeLock.request('screen').then(w => { w.addEventListener('release', () => { veille = null; }); return w; }, () => { veille = null; return null; }); };

  /* ---------- parties ---------- */
  const lancer = () => { const S = G.S; U.cpt && U.cpt.texte(null); V.calme = !!S.opt.calme || matchMedia('(prefers-reduced-motion: reduce)').matches; document.documentElement.classList.toggle('calme', V.calme); A.force = !!S.opt.force; A.on = !!S.opt.son && !(S.act === 5 && S.a5 && !S.a5.on.son && S.a5.ph < 2); wh0 = S.wh; tps = 0; reste = 0; if (S.fini) { U.rouvre(); return; } U.monter(S.act); U.majCarte(); };
  U.charger = S => { const av = G.S; X.bloque = false; const st = X.charger(); /* ce qui est enregistré ne passera pas devant */ if (av !== S) { S.nSave = Math.max(S.nSave || 0, av && av.nSave || 0, st && st.nSave || 0) + 1; if (av && X.pret) S.opt = Object.assign({}, S.opt, av.opt); } X.pret = marche = true; G.S = S; $('nuit').hidden = true; $('nuit').className = ''; $('nuit').textContent = ''; $('nuit').onclick = null; U.videCartes(); lancer(); X.sauver(true); };
  /* le jeu a avancé dans une autre fenêtre du même appareil : la partie la plus récente l'emporte, jamais l'ancienne */
  const rattrape = () => { if (!X.autre()) return false; const T = X.charger(); if (!T || !((T.nSave || 0) > (G.S.nSave || 0))) return false; const t = T.real.vu; U.charger(T); if (t && !T.fini) { absence(t); U.majCarte(); } return true; };
  X.ailleurs = () => { if (cache || document.hidden || !marche) return; marche = false; U.videCartes(); porte('Le jeu est ouvert dans une autre fenêtre.', '', 'Reprendre ici', () => { marche = true; if (!rattrape()) { lancer(); X.sauver(true); } }); };
  U.neuve = () => { const N = G.fresh((Date.now() % 1e9) | 0); G.acts[0].init(N); N.real.t0 = Date.now(); U.charger(N); };
  let touche = false; const porte = (l1, l2, bt, suite, l3, code) => {
    const n = $('nuit'); n.hidden = false; n.className = 'vu porte'; n.textContent = ''; const z = el('div', 'se-c', n); for (const s of [l1, l2]) if (s) el('p', 'vu', z, s); if (l3) el('p', 'vu po-n', z, l3); const b = el('div', 'se-b', n), q = el('button', '', b, bt); q.type = 'button'; let fait = false; const pied = el('div', 'po-p', n); if (code) { const c = el('button', '', pied, code); c.type = 'button'; c.addEventListener('click', () => { if (fait) return; touche = true; U.arrivee(); }); } el('span', '', pied, U.edition()); q.addEventListener('click', () => { if (fait) return; fait = touche = true; A.init(); A.fx('loquet'); eveil(); n.classList.remove('vu'); setTimeout(() => { if (n.classList.contains('porte')) { n.hidden = true; n.className = ''; n.textContent = ''; } suite(); }, 420); });
  };
  /* une autre partie, plus avancée, existe dans le compte : le joueur choisit quand l'écran est libre. Rien ne s'écrit en ligne avant sa réponse. */
  const propose = (T, v) => {
    const loin = () => T.play > G.S.play + 60 && (T.nSave || 0) > (G.S.nSave || 0); if (!loin()) { X.attente = false; X.sauver(true); return; } if (G.S.fini) return;
    if (!marche || G.S.q.length || U.libre || !$('voile').hidden || !$('nuit').hidden) { setTimeout(propose, 700, T, v); return; }
    const p = U.panneau('k-regl', 'Décider plus tard'); el('h1', '', p.z, 'Une autre partie existe'); el('p', '', p.z, 'Votre compte contient une partie plus avancée : ' + G.duree(T.play) + ' de jeu, contre ' + G.duree(G.S.play) + ' ici.'); el('p', 'note', p.z, 'Garder celle de cet appareil remplacera la copie du compte. Maintenir pour confirmer.');
    const q = (t, c) => { const b = el('button', 'bf ' + (c || '')); b.type = 'button'; el('b', '', b, t); p.b.insertBefore(b, p.b.lastChild); return b; }; q('Reprendre celle du compte').addEventListener('click', () => { p.fin(); X.attente = false; U.charger(T); }); M.maintien(q('Garder celle de cet appareil', 'tenir'), { ms: 1500, onDone: () => { p.fin(); X.ecarter(v); } });
  };
  const demarre = () => {
    try { V.init($('cv')); } catch (e) { V.ok = false; U.err = 'gl ' + e.message; } if (!V.ok) document.documentElement.classList.add('sansgl'); let S = X.charger(); const h = globalThis.claude && globalThis.claude.hot, d = h && h.data; if (d && d.t) { const T = X.deballe(d.t); if (T && (!S || (T.nSave || 0) >= (S.nSave || 0))) S = T; }
    let neuf = !S; if (neuf) { S = G.fresh((Date.now() % 1e9) | 0); G.S = S; G.acts[0].init(S); S.real.t0 = Date.now(); } G.S = S; try { if (h && h.snapshot) h.snapshot(() => ({ t: X.emballe(G.S) })); } catch (e) { /* republication : la sauvegarde locale suffit */ }
    const scene0 = S => S.act === 0 || S.act === 5 ? 'lampe' : ['', 'carte', 'france', 'globe', 'essaim'][S.act]; requestAnimationFrame(t => { dernier = t; image(t); }); V.set(scene0(S));
    /* l'absence se mesure sur la date enregistrée, avant toute nouvelle sauvegarde, et s'annonce une fois l'écran monté */
    const go = () => { if (rattrape()) { parti = true; return; } const S = G.S, t = neuf ? 0 : S.real.vu; parti = true; X.pret = marche = true; lancer(); if (t && !S.fini) { absence(t); U.majCarte(); } X.sauver(true); };
    const I = globalThis.I, safari = !!(I && I.web && I.ios && !I.pose); if (I) I.auDebut = () => !parti && !touche; /* une mise à jour trouvée à la porte s'installe d'elle-même */
    let parti = false; const reprendre = l3 => { const S = G.S; porte('Compteur n° 1 : sous tension.', S.act === 0 || S.act === 5 ? '' : G.stamp() + '.', 'Reprendre la conduite', go, l3, 'Transférer la partie'); }, premiere = l3 => porte('Soulane, Ariège.', '14 novembre 1886, 17 h 40. Il fait nuit.', 'Lever le loquet', go, l3, 'Coller un code de partie'), enLigne = !!(globalThis.claude && globalThis.claude.use);
    if (S.fini) go(); else if (neuf) premiere(enLigne ? 'Recherche d\'une partie dans votre compte…' : safari ? 'Pour l\'icône et le plein écran : menu de Safari, Partager, puis « Sur l\'écran d\'accueil ». À faire avant de commencer : l\'icône ouvre sa propre partie.' : ''); else reprendre();
    /* copie du compte : reprise d'office sur un appareil vierge, proposée sinon, et seulement si elle est nettement plus avancée */
    X.tard = propose; X.ligne((T, v) => {
      if (neuf && !parti && !touche) { if (T && T.play > 60) { X.attente = false; neuf = false; G.S = T; V.set(scene0(T)); if (T.fini) { $('nuit').textContent = ''; go(); } else reprendre('Partie de votre compte : ' + G.duree(T.play) + ' de jeu.'); } else { const x = enLigne && document.querySelector('.po-n'); if (x) x.style.visibility = 'hidden'; X.attente = false; } }
      else if (T) propose(T, v);
    });
  };
  demarre();
})();
