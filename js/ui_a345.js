/* Écrans des actes III (le globe), IV (l'essaim), V (la lampe). */
(function () {
  'use strict';
  const G = globalThis.G, U = globalThis.U, V = globalThis.V, M = globalThis.M; const { el, tx, vis, cl, st: css, $ } = U;

  /* ================= ACTE III ================= */
  const A3 = () => G.acts[3];
  U.actes[3] = {
    tete: 'nu', scene: 'globe', part: .36,
    monter(S) {
      const o = this.o = {}, ov = $('ov'); this.t = 0; o.date = el('div', 'ov-d', ov); o.tm = el('div', 'ov-l', ov); o.pg = el('div', 'ov-p', ov);
      U.bandeau([{ l: 'Livré', f: S => G.si(S.a3.P, 'W') }, { l: 'Précision', f: S => { const n = Math.floor(S.a3.n + 1e-6); return n + ' neufs'; } }, { l: 'Calcul', f: U.plaf }]);
      U.projets(); const c = o.cS = U.sec('Client', 'client'); o.pr = el('p', 'neufs', c); const j = el('div', 'jauge', c); o.pj = el('i', '', j); o.pn = el('p', 'note', c); o.cl = U.rang(c, 'Part de l\'énergie');
      const x = o.lS = U.sec('Répartition du reste'); o.r = {}; for (const [q, n] of [['cl', ''], ['c', 'Capter'], ['t', 'Transporter'], ['f', 'Refroidir']]) { const r = q === 'cl' ? o.cl : U.rang(x, n), k = q === 'cl' ? null : el('div', 'jauge', r.el.firstChild), i = k ? el('i', '', k) : null, m = U.bt(r.c, 'rond', () => { A3().part(q, -.04); U.maj(); }), p = U.bt(r.c, 'rond', () => { A3().part(q, .04); U.maj(); }); m.set('−'); p.set('+'); const nm = q === 'cl' ? 'part du Client' : n.toLowerCase(); m.el.setAttribute('aria-label', 'Baisser : ' + nm); p.el.setAttribute('aria-label', 'Augmenter : ' + nm); o.r[q] = { r, i, m, p }; }
      o.po = U.rang(x, ''); o.pn2 = U.bt(o.po.c, 'achat', () => { if (A3().lier('neuve')) U.maj(); }); o.pm = U.bt(o.po.c, 'achat', () => { if (A3().lier('murs')) U.maj(); });
      U.journal('Relevé'); const b = $('barre'); o.go = U.bt(b, 'gros', () => { const X = A3(), S = G.S; if (X.peutLier(S)) X.lier('neuve'); else X.part(S.a3.auto ? 'cl' : X.limite(S), .04); U.maj(); }, { vite: true });
    },
    maj(S) {
      const o = this.o, a = S.a3, X = A3(); if (!a) return; tx(o.date, G.moisAn(S.y)); vis(o.tm, a.n >= 2.4); tx(o.tm, 'Moyenne mondiale : ' + G.num(a.Tm, 1) + ' °C'); tx(U.hc.v2, G.si(a.P, 'W')); const n = Math.floor(a.n + 1e-6);
      tx(o.pr, X.neufs(n).replace('Précision : ', '')); css(o.pj, 'transform', 'scaleX(' + (a.n - n < 1e-5 && a.n >= (a.cap || 99) - .01 ? 1 : (a.n - n)).toFixed(3) + ')'); tx(o.pn, a.n >= (a.cap || 99) - .002 ? X.consigne(S) : 'Prévision de la consommation mondiale. Une décimale de plus demande dix fois plus de puissance.');
      const lim = X.limite(S), mx = Math.max(a.C, Math.min(a.T, X.TCAP(a.poles)), a.R), val = { c: a.C, t: a.T, f: a.R }; for (const q of ['cl', 'c', 't', 'f']) { const R = o.r[q]; if (q === 'cl') { R.r.set(G.pct(a.x.cl), 'Plus il en reçoit, plus vite il calcule'); } else { const plaf = q === 't' && a.T >= X.TCAP(a.poles) * .995; R.r.set(G.si(val[q], 'W') + ' · ' + G.pct(a.x[q]), plaf ? 'Au maximum pour ' + a.poles + (a.poles > 1 ? ' pôles' : ' pôle') : q === lim ? 'C\'est ce qui limite' : ''); css(R.i, 'transform', 'scaleX(' + Math.max(.02, val[q] / mx).toFixed(3) + ')'); cl(R.r.el, 'limite', q === lim); } const auto = a.auto && q !== 'cl'; R.m.vis(!auto).set('−', '', a.x[q] > .025); R.p.vis(!auto).set('+', '', a.x[q] < .895); }
      const pl = X.peutLier(S); vis(o.po.el, pl || !!a.lien); if (a.lien) { tx(o.po.nom, G.POLES[a.poles]); o.po.set('', 'Liaison en cours : ' + G.pct(a.lien.t / a.lien.d)); o.pn2.vis(false); o.pm.vis(false); } else if (pl) { tx(o.po.nom, 'Relier ' + G.POLES[a.poles]); const mu = a.poles < 9 && a.cu > .05; o.po.set('', a.poles >= 9 ? 'Rien à quoi accrocher un pylône. Un faisceau, donc.' : a.cu > .05 ? 'Cuivre : le reste est dans les murs des villes.' : 'Il n\'y a plus de cuivre dans les murs.'); o.pn2.vis(true).set('Ligne neuve', 'dix-huit mois', true); o.pm.vis(mu).set('Le cuivre des villes', 'tout de suite', true); }
      if (pl) o.go.set('Relier ' + G.POLES[a.poles], 'Ligne neuve, dix-huit mois', true); else { const q = a.auto ? 'cl' : lim, bl = !a.auto && lim === 't' && a.T >= X.TCAP(a.poles) * .995; o.go.set(q === 'cl' ? 'Augmenter la part du Client' : 'Renforcer : ' + X.NOM[q].toLowerCase(), 'part ' + G.pct(a.x[q]) + ' → ' + G.pct(Math.min(.9, a.x[q] + .04)), !bl && a.x[q] < .895, bl ? X.consigne(S) : 'Au maximum'); }
      vis(o.pg, !!a.geste && a.n >= 7 && !a.lien); if (a.geste) tx(o.pg, 'Prochain geste prévu : ' + a.geste.tx + (a.geste.s > 0 ? ', dans ' + Math.ceil(a.geste.s) + ' s' : ', maintenant'));
    },
    vue(S, st) { const a = S.a3; if (!a) return; st.T = a.Tm; st.villes = G.clamp(S.contrats / 2.97e9, 0, 1) * (S.fl.nuit3 ? .25 : 1); st.liens = a.poles >= 9 ? 12 : a.poles - 1 + (a.lien ? a.lien.t / a.lien.d : 0); st.sol = G.clamp(Math.log10(a.C / 4e12) / 3.2, 0, 1); st.orbite = a.orb ? G.clamp(Math.log10(a.C / 6e15) / 2, .06, 1) : 0; st.client = G.clamp((a.n - 2) / 11, 0, 1); },
    son(S, X) { const a = S.a3; X.ronron({ f: 50, charge: .25 + .5 * a.x.cl, on: true, amb: .45 }); X.eau(0); X.vent(G.clamp((a.Tm - 20) / 60, 0, .4)); }
  };

  /* ================= ACTE IV ================= */
  const A4 = () => G.acts[4];
  U.actes[4] = {
    tete: 'nu', scene: 'essaim', part: .42,
    monter(S) {
      const o = this.o = {}, ov = $('ov'); this.t = 0; o.date = el('div', 'ov-d', ov); o.hor = el('div', 'ov-l', ov);
      U.bandeau([{ l: 'Part du Soleil', f: S => A4().pcent(A4().phi(S)) }, { l: 'Accord', f: S => [G.pct(S.a4.r), S.a4.r < .3 ? 'al' : ''] }, { l: 'Calcul', f: U.plaf }]);
      U.projets(); const x = o.aS = U.sec('Accorder ou construire'); o.gr = U.toile(x, 118, 'prise'); o.gn = el('p', 'note', x); const c = o.gr.c; c.setAttribute('role', 'slider'); c.tabIndex = 0; c.setAttribute('aria-label', 'Part de la puissance consacrée à l\'accord'); let id = null; const pose = e => { const r = c.getBoundingClientRect(); A4().regler(.01 + .69 * G.clamp((e.clientX - r.left - 10) / (r.width - 20), 0, 1)); o.gr._f = 1; };
      c.addEventListener('pointerdown', e => { if (G.S.a4.auto) { U.bulle('Réglage automatique'); return; } id = e.pointerId; try { c.setPointerCapture(id); } catch (x) { /* rien */ } G.S.n.sync = (G.S.n.sync || 0) + 1; o.nS = G.S.n.sync; pose(e); }); c.addEventListener('pointermove', e => { if (e.pointerId === id) { pose(e); G.S.n.sync = o.nS; } }); for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, () => { id = null; }); c.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? .02 : e.key === 'ArrowLeft' ? -.02 : 0; if (d && !G.S.a4.auto) { A4().regler(G.S.a4.x + d); e.preventDefault(); } });
      o.sS = U.sec('Secteurs', 'secteurs'); o.sg = el('div', 'grille', o.sS); o.sb = Array.from({ length: 12 }, (_, i) => { const b = U.bt(o.sg, '', () => { A4().decoupler(i); U.maj(); }, { vite: true }); return b; }); o.sn = el('p', 'note', o.sS); U.journal('Relevé');
      const b = $('barre'); o.go = U.bt(b, 'gros', () => { A4().relais(); U.maj(); }, { vite: true });
    },
    maj(S) {
      const o = this.o, a = S.a4, X = A4(); if (!a) return; this.t++; const ph = a.ph; tx(o.date, X.stamp(S)); vis(o.hor, a.n >= 16 && !ph); tx(o.hor, 'Horizon de la prévision : ' + a.hor); tx(U.hc.v2, ph ? '60 W' : G.si(a.P, 'W', 2)); vis(o.aS, !ph); vis(o.sS, ph === 2); $('barre').hidden = !!ph; cl($('band'), 'mort', ph >= 1);
      if (ph === 2) { const g = a.chute.gr; o.sb.forEach((b, i) => b.set(g[i] ? 'Découpler' : 'Froid', 'Secteur ' + (i + 1), !!g[i], 'Déjà découplé')); tx(o.sn, 'Température des capteurs : ' + G.int(a.chute.temp) + ' °C.'); return; } if (ph) return;
      if (a.relT > 0) o.go.set('Relais de phase n° ' + (a.rel + 1), 'encore ' + Math.ceil(a.relT) + ' s', false, 'Tout le monde écoute'); else if (a.rel >= 4) o.go.set('Quatre relais en service', '', false, 'L\'essaim n\'a plus besoin d\'autre relais'); else o.go.set('Poser le relais de phase n° ' + (a.rel + 1), X.relPret(S) ? 'Vingt-six secondes sans construire' : 'à ' + G.si(X.seuil(S), 'W'), X.relPret(S), 'Trop tôt : l\'essaim est encore assez petit pour s\'entendre');
      this.courbe(S);
    },
    courbe(S) {
      const o = this.o, a = S.a4, X = A4(), g = o.gr.prep(), w = o.gr.w, h = o.gr.h, b = h - 20, px = x => 10 + (w - 20) * (x - .01) / .69, f = x => { const r = X.rk(S, x); return (1 - x) * r * r; }; const py = v => b - (b - 10) * v / .95; g.beginPath(); g.moveTo(px(.01), b); for (let i = 0; i <= 90; i++) { const x = .01 + .69 * i / 90; g.lineTo(px(x), py(f(x))); } g.lineTo(px(.7), b); g.closePath(); g.fillStyle = 'rgba(255,214,150,.10)'; g.fill(); g.beginPath(); for (let i = 0; i <= 90; i++) { const x = .01 + .69 * i / 90; g[i ? 'lineTo' : 'moveTo'](px(x), py(f(x))); } g.strokeStyle = 'rgba(255,222,170,.75)'; g.lineWidth = 2; g.stroke();
      const x = G.clamp(a.x, .01, .7), v = (1 - a.x) * a.r * a.r; g.beginPath(); g.moveTo(px(x), b); g.lineTo(px(x), 6); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke(); g.beginPath(); g.arc(px(x), py(v), 9, 0, 7); g.fillStyle = '#ffdf9f'; g.fill(); g.fillStyle = 'rgba(235,225,205,.62)'; g.font = '13px B612, sans-serif'; g.textAlign = 'left'; g.fillText('Construire', 8, h - 4); g.textAlign = 'right'; g.fillText('Accorder', w - 8, h - 4);
      tx(o.gn, a.relT > 0 ? 'Le relais écoute. Rien ne se construit.' : 'Croissance : ' + G.num((Math.exp((a.gr || 0) * 13.5) - 1) * 100, 0) + ' % par an. ' + (a.auto ? 'Réglage automatique.' : G.pct(a.x) + ' de la puissance sert à s\'accorder.'));
    },
    vue(S, st) { const a = S.a4; if (!a) return; st.phi = a.ph >= 2 ? .985 : G.clamp(Math.pow(A4().phi(S), .25), 0, .985); st.r = a.r; st.mercure = a.ph ? 0 : a.mer; st.terre = a.terre === 1 && !(a.ph >= 2) ? 1 : 0; st.on = a.ph >= 3 ? 0 : a.ph === 2 ? (a.on === undefined ? 1 : .6 * a.on + (a.on > 0 ? .4 : 0)) : 1; },
    son(S, X) { const a = S.a4, ph = a.ph; const phi = A4().phi(S); X.nappe({ n: ph >= 2 ? Math.round((a.on === undefined ? 1 : a.on) * 8) : Math.round(3 + 7 * G.clamp(Math.pow(phi, .2), 0, 1)), r: ph ? .15 : a.r }); X.ronron({ f: 50, charge: .2, on: !S.fl.nohz && !ph, amb: .1 }); X.vent(0); X.eau(0); }
  };

  /* ================= ACTE V ================= */
  const A5 = () => G.acts[5];
  U.actes[5] = {
    plein: true, tete: 'lampe', scene: 'lampe',
    monter(S) {
      const o = this.o = {}, ov = $('ov'), a = S.a5; this.t = 0; o.ph = -1; U.cpt.texte(null); o.z = el('div', 'v-h', ov); o.au = el('b', '', o.z); o.aul = el('span', 'lib', o.z, 'Autonomie'); o.ag = el('p', '', o.z); o.tp = el('p', '', o.z); o.fq = el('p', '', o.z); o.lg = el('p', 'v-l', ov);
      U.bandeau([]); vis($('band'), false); U.projets(); const x = o.cS = U.sec('Charges', 'charges'); o.r = {}; for (const c of A5().CH) { const r = U.rang(x, c[1]), b = el('button', 'bt tenir', r.c, c[0] === 'soleil' || c[0] === 'conduite' ? '' : 'Démonter'); b.type = 'button'; if (c[0] === 'soleil' || c[0] === 'conduite') b.hidden = true; else M.maintien(b, { ms: 800, onDone: () => { if (A5().demonter(c[0])) { U.son('cle'); U.maj(); } else U.bulle(G.S.a5.dem ? 'Un démontage à la fois' : BLOC[c[0]] || 'Pas encore'); } }); o.r[c[0]] = { r, b }; }
      o.la = U.rang(x, 'Lampe n° 1'); U.journal(); const b = $('barre'); o.ty = el('div', 'tau', b); o.t1 = el('p', '', o.ty); const w = o.tw = el('div', 'tau-b', o.ty); o.ti = el('i', '', w); o.tr = el('input', 'curseur', w); o.tr.type = 'range'; o.tr.min = 36; o.tr.max = 101; o.tr.step = .1; o.tr.value = a.tL; o.tr.setAttribute('aria-label', 'Intervalle entre deux réveils, en puissance de dix'); o.tr.addEventListener('input', () => { A5().regler(+o.tr.value); }); o.t2 = el('p', 'note', o.ty); o.man = el('div', 'man fin', b); o.man.hidden = true;
      this.phase(S);
    },
    phase(S) {
      const o = this.o, a = S.a5, p = a.ph; o.ph = p; if (p >= 2) globalThis.A.on = !!S.opt.son; /* la fin s'entend, même si le son a été démonté */ vis($('corps'), p === 0); vis($('barre'), p === 1 || p === 3); vis(o.ty, p === 1); vis(o.z, p <= 1); vis($('hd'), p <= 2); vis($('cons'), p === 0); cl($('app'), 'veille', p >= 1); if (p === 2) { U.tete('craie'); U.hc.l1.parentNode.parentNode.hidden = true; } if (p === 1) { o.tr.value = a.tL; $('dit').hidden = true; }
      cl(o.lg, 'haut', p === 3); if (p === 3) { o.man.hidden = false; o.m = U.inst.man = M.manivelle(o.man, { onTour: n => { if (G.S.act === 5) A5().turn(n); } }); } if (p === 4 && U.releve) U.releve();
    },
    maj(S) {
      const o = this.o, a = S.a5, X = A5(); if (!a) return; this.t++; if (a.ph !== o.ph) this.phase(S); const on = a.on; vis(U.hc.l2.parentNode, a.ph === 0); tx(U.hc.v2, G.si(a.P || a.lampe, 'W')); cl($('app'), 'sansl', !on.libelles); if (S.wh > 9e35 && a.ph < 2) U.cpt.texte(G.sci(S.wh, 6) + ' Wh');
      if (a.ph === 0) {
        tx(o.au, X.ans(S.An)); vis(o.ag, !!on.date); tx(o.ag, 'Âge du contrat : ' + X.ans(300 + a.age)); vis(o.tp, !!on.temp); tx(o.tp, 'Dehors : ' + temp(a, on)); vis(o.fq, !!on.freq); tx(o.fq, 'Fréquence : 50,00 Hz. Une lampe suit.'); if (!on.journal) { for (const j of document.querySelectorAll('.jr')) j.hidden = true; $('dit').hidden = true; }
        for (const c of X.CH) { const q = c[0], r = o.r[q], v = !!on[q]; if (!v && r.r.el._v !== false) { vis(r.r.el, false); continue; } if (!v) continue; const W = X.W(S, q), d = a.dem && a.dem.id === q; r.r.set(W < 10 ? G.num(W, 1) + ' W' : G.si(W, 'W'), d ? 'Démontage : ' + G.pct(a.dem.t / a.dem.d) : q === 'soleil' ? (S.pr.alleger ? 'Il éclaire encore dans toutes les directions.' : 'Il éclaire dans toutes les directions.') : q === 'conduite' ? 'Vous.' : gain(X, S.An, X.apres(S, q))); cl(r.b, 'off', !X.dispo(S, q) || !!a.dem); }
        o.la.set(G.num(a.lampe, 0) + ' W', 'Contrat n° 1. Coupure interdite.');
      } else if (a.ph === 1) {
        tx(o.au, X.ans(a.age)); tx(o.aul, 'Âge du contrat'); vis(o.ag, true); tx(o.ag, 'Réveil n° ' + G.int(Math.max(1, a.rev))); vis(o.tp, false); vis(o.fq, false); tx(o.lg, a.lum ? a.ligne : ''); cl(o.lg, 'vu', !!a.lum && !!a.ligne); if (document.activeElement !== o.tr && Math.abs(+o.tr.value - a.tL) > .05) o.tr.value = a.tL; tx(o.t1, 'Prochain réveil dans 10' + G.sup(Math.floor(a.tL)) + ' ans'); css(o.ti, 'width', G.clamp((a.safe - 36) / 65 * 100, 0, 100).toFixed(1) + '%'); tx(o.t2, a.tL > a.safe ? 'Trop long : la lampe risque de ne pas reprendre.' : a.safe - a.tL > 3 ? 'L\'horloge est plus sûre que cela. On peut dormir plus.' : 'L\'horloge tient. Chaque réveil réussi la rend plus sûre.');
      } else if (a.ph === 2) { cl(o.lg, 'vu', false); U.cpt.texte(G.num(1 - a.uh, 2) + ' Wh'); } else if (a.ph === 3) { const v = a.t > 7 && a.tours < .4; if (v) tx(o.lg, 'Il reste la manivelle.'); cl(o.lg, 'vu', v); }
    },
    vue(S, st) {
      const a = S.a5; if (!a) return; const p = a.ph, l = Math.log10(Math.max(1, a.age)); st.zoom = 1; st.batt = 0; if (p === 0) { st.L = 1; st.nuit = a.on.photo ? G.clamp((l - 6) / 40, 0, .5) : 1; st.givre = a.on.ciel ? 0 : a.on.photo ? .75 : .2; st.dehors = a.on.photo ? 0 : G.clamp(1 - (l - 9) / 5.2, 0, 1); }
      else if (p === 1) { st.L = a.lum && !a.rate2 ? 1 : a.lum && a.cyc > 3.6 ? .5 : 0; st.nuit = 1; st.givre = .15; st.dehors = 0; } else if (p === 2) { st.L = S.q.length ? 0 : a.uh > .02 ? 1 : a.uh / .02; st.nuit = 0; st.givre = .1; st.dehors = 0; } else if (p === 3) { st.L = a.L || 0; st.nuit = 0; st.givre = 0; st.batt = .4; st.dehors = 0; if (this.o.man) css(this.o.man, 'opacity', String(G.clamp((a.t - 5) / 3, 0, 1).toFixed(2))); } else { st.L = 0; st.nuit = 0; }
    },
    son(S, X) { const a = S.a5, p = a.ph; X.nappe({ n: 0, r: 1 }); X.eau(0); X.ronron({ f: 50, charge: .05, on: (p === 0 && !!a.on.son) || (p === 1 && !!a.lum && !a.rate2) || p === 2, amb: p === 0 ? .12 : .02 }); X.vent(p === 0 && a.on.son && a.age < 1e9 ? .14 : 0); X.manivelle(p === 3 && this.o && this.o.m ? this.o.m.vitesse() : 0); }
  };
  const gain = (X, a, b) => b > a * 1.01 ? 'Autonomie sans : ' + X.ans(b) : b - a > .01 ? 'Ajoute ' + X.ans(b - a) : 'N\'ajoute presque rien';
  const BLOC = { essaim: 'Elles tiennent encore le Soleil en morceaux', ciel: 'Il fait encore jour', equipes: 'Elles ont encore à faire', ecole: 'Après les archives' };
  const temp = (a, on) => { const l = Math.log10(Math.max(1, a.age)); if (on.ciel) return on.soleil ? G.num(52 - 37 * G.smooth(l / 6), 0) + ' °C' : '15 °C'; const K = Math.max(2.7e-30, 2.7 * Math.exp(-a.age / 1.73e10)); return l < 10.5 ? '−240 °C' : K > 1e-3 ? G.num(K, 3) + ' K' : G.sci(K, 0) + ' K'; };
})();
