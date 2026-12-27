/* Écrans du prologue et de l'acte I : manivelle, lampe, village, vallée, Toulouse, vannes. */
(function () {
  'use strict';
  const G = globalThis.G, U = globalThis.U, V = globalThis.V, M = globalThis.M, D = globalThis.DATA; const { el, tx, vis, cl, $ } = U;

  /* ================= PROLOGUE ================= */
  U.actes[0] = {
    plein: true, tete: 'craie', scene: 'lampe',
    monter() {
      const o = this.o = {}, ov = $('ov'); o.heure = el('div', 'ov-d', ov); U.bandeau([]); vis($('band'), false); vis($('cons'), false); U.projets();
      const b = $('barre'), m = el('div', 'man', b); o.m = U.inst.man = M.manivelle(m, { onTour: n => { G.turn(n); if (G.S.act === 0) o.tourne = 1; } }); o.gauche = el('div', 'man-i', b); o.l1 = el('b', '', o.gauche); o.l2 = el('span', '', o.gauche); o.l3 = el('span', '', o.gauche); o.aide = el('div', 'man-a', b, 'Tourner la manivelle'); o.regl = el('button', 'regl0', b, 'Réglages'); o.regl.type = 'button'; o.regl.addEventListener('click', () => U.reglages());
      this.taille();
    },
    taille() { },
    maj(S) {
      const a = S.a0, o = this.o; if (!a) return; tx(o.heure, S.fl.contrat ? G.date(S.y) : '14 novembre 1886, ' + G.stamp()); vis(o.aide, S.turns < 4); const c = S.fl.contrat; vis(o.regl, c);
      tx(o.l1, c ? G.F(S.F) : ''); tx(o.l2, c ? (a.lampes === 1 ? 'Une lampe' : G.int(a.lampes) + ' lampes') : ''); tx(o.l3, c ? G.int(a.P) + ' W sur ' + G.int(a.lampes * 60) : ''); vis(U.hc.l1.parentNode.parentNode, c); tx(U.hc.v2, G.si(Math.min(a.P, 60 * Math.max(1, a.lampes)), 'W'));
    },
    vue(S, st, dt) { const a = S.a0; if (!a) return; st.L = a.L; st.batt = G.clamp(a.rate / 3, 0, 1) * (S.pr.volant ? .35 : 1); st.nuit = 0; st.dehors = 0; st.zoom = 1; },
    son(S, A) { const m = this.o && this.o.m; A.manivelle(m ? m.vitesse() : 0); }
  };

  /* ================= ACTE I ================= */
  const R = () => G.R1, A = () => G.acts[1];
  let lim = -1, limV = 0; const limite = S => { const a = S.a1; if (a.reach > 0 || a.lim >= 412) return 0; if (lim !== a.lim) { lim = a.lim; const L = D.soulane.lights, m = D.soulane.mill || [.5, .5]; let r = 0; for (let i = 0; i < lim; i++) { const dx = (L[i * 4] - (m[0] || m.x)) * .75, dy = L[i * 4 + 1] - (m[1] || m.y); r = Math.max(r, Math.hypot(dx, dy)); } limV = r + .012; } return limV; };
  const L40 = Math.log(40); /* course de la vanne : logarithmique, sinon la zone verte tient en un pixel */
  const cote = S => S.q.length && S.q[0].id === 'cote';

  U.actes[1] = {
    tete: S => S.a1.meter ? 'compteur' : 'craie', scene: 'carte', part: .36,
    monter(S) {
      const o = this.o = { meter: S.a1.meter }, ov = $('ov'), a = S.a1; o.date = el('div', 'ov-d', ov); o.lieu = el('div', 'ov-l', ov); o.src = el('div', 'ov-s', ov);
      if (!a.reg && !S.fl.nation) { o.toys = el('div', 'jouets', ov); const v = el('div', 'j-volt', o.toys), w = el('div', 'j-vanne', o.toys); o.volt = U.inst.volt = M.voltmetre(v); o.vanne = U.inst.vanne = M.vanne(w, { get: () => G.S.a1 ? Math.log(Math.max(.02, G.S.a1.van) / .02) / L40 : 0, set: x => { if (G.S.a1) G.S.a1.van = .02 * Math.pow(40, x); }, usage: 'neuf', label: 'Vanne du bief', demul: .7 }); }
      U.bandeau([
        { l: 'Caisse', f: S => G.F(S.F) },
        { l: 'Recette nette', f: S => S.fl.nation ? '0 F' : S.y - 1887 < .3 ? '…' : [G.F(S.a1.incomeY) + '/an', S.a1.incomeY < 0 ? 'al' : ''] },
        { l: 'Confiance', f: S => [G.pct(S.conf / 100), S.conf < 35 ? 'al' : ''] },
        { l: 'Études', f: U.plaf, vis: S => S.fl.equipe }
      ]);
      U.projets();
      /* second groupe */
      o.phS = U.sec('Accorder les deux groupes', 'phs'); o.phase = U.inst.phase = M.phase(el('div', 'phw', o.phS), { onAppui: () => { const r = A().coupler(); return r === null ? undefined : r; } }); o.phT = el('p', 'note', o.phS);
      const x = o.ex = U.sec('Exploitation');
      o.tar = U.rang(x, 'Tarif'); o.tm = U.bt(o.tar.c, 'rond', () => A().prix(-.05)); o.tp = U.bt(o.tar.c, 'rond', () => A().prix(.05)); o.tm.set('−'); o.tp.set('+'); o.tm.el.setAttribute('aria-label', 'Baisser le tarif'); o.tp.el.setAttribute('aria-label', 'Augmenter le tarif');
      o.hyd = U.rang(x, 'Turbines'); o.hb = U.bt(o.hyd.c, 'achat', () => { A().acheterH(); U.maj(); });
      o.vap = U.rang(x, 'Vapeur'); o.vb = U.bt(o.vap.c, 'achat', () => { A().acheterS(); U.maj(); });
      o.eq = U.rang(x, 'Raccordements automatiques'); o.ei = U.inst.eqi = M.interrupteur(o.eq.c, { etat: a.connOn, onChange: b => { G.S.a1.connOn = b; U.son('relais'); } }); o.ei.input.setAttribute('aria-label', 'Raccordements automatiques');
      const g = o.gs = U.sec('L\'année qui vient'); o.gr = U.toile(g, 112); o.leg = el('p', 'note', g);
      const y = o.as = U.sec('Agents'); o.ag = {}; for (const [q, n] of [['al', 'Lignes'], ['am', 'Machines'], ['ab', 'Bureau']]) { const r = U.rang(y, n), m = U.bt(r.c, 'rond', () => { A().affecter(q, -1); U.maj(); }), p = U.bt(r.c, 'rond', () => { A().affecter(q, 1); U.maj(); }); m.set('−'); p.set('+'); m.el.setAttribute('aria-label', 'Retirer un agent : ' + n); p.el.setAttribute('aria-label', 'Ajouter un agent : ' + n); o.ag[q] = { r, m, p }; }
      U.journal();
      const b = $('barre'); o.go = U.bt(b, 'gros', () => { const S = G.S, a = S.a1; if (a.dep17 > 0) A().deposer(); else if (!A().raccorder()) U.son('clic'); U.maj(); }, { vite: true }); o.rep = U.bt(b, 'gros alerte', () => { if (G.S.a1.pannes.length) A().reparer(0); U.maj(); }, { vite: true });
      this.barrage(S);
    },
    mene(S, c) { const o = this.o; if (!o.hyd || S.a1.dam || S.fl.nation) return null; if (/^Manque|rougissent\.$|de la puissance/.test(c)) return o.hyd.el; if (/tarif|prix|charges/.test(c) && S.a1.meter) return o.tar.el; return null; },
    /* mise en eau : tout l'écran sert à une seule chose */
    barrage(S) {
      const o = this.o, d = S.a1.dam; if (!d || o.dam) return; o.dam = el('div', 'dam', $('barre')); for (const n of [o.go.el, o.rep.el]) n.hidden = true; if (o.toys) o.toys.hidden = true; $('corps').hidden = true; vis($('band'), false); vis($('cons'), false); U.actes[1].partD = 1;
      const g = el('div', 'co-g', o.dam), un = l => { const x = el('div', '', g); el('span', '', x, l); return el('b', '', x); }; o.d1 = un('Cote'); o.d2 = un('Contrats à Soulane'); o.d3 = un('Manque en février'); const b = el('button', 'bt gros vannes', o.dam, 'Fermer les vannes'); b.type = 'button'; o.dbt = b;
      const h = x => { if (G.S.a1 && G.S.a1.dam) { G.S.a1.dam.hold = x; cl(b, 'tenu', x); } }; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } h(true); U.son('vanne'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(t, () => h(false)); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') h(true); }); b.addEventListener('keyup', () => h(false));
      U.disposerDam();
    },
    maj(S) {
      const o = this.o, a = S.a1, X = A(); if (!a) return; if (a.meter && !o.meter) { o.meter = true; U.tete('compteur'); U.disposer(); U.son('relais'); }
      tx(o.date, a.dam ? G.date(S.y) : G.moisAn(S.y)); const ct = cote(S); tx(o.lieu, a.dam || ct || a.reach === 0 ? 'Soulane' : R()[a.reach].n); tx(o.src, a.dam ? 'Cliché aérien, mission 1950. Levé avant travaux.' : a.reach === 0 || ct ? 'Cliché aérien, mission 1950' : a.reach === 1 ? 'Clichés assemblés, missions 1950' : '');
      tx(U.hc.v2, G.si(a.P * 1000, 'W'));
      if (a.dam) { this.barrage(S); const d = a.dam; tx(o.d1, G.num(d.eau, 1) + ' m'); tx(o.d2, G.int(Math.max(1, 412 - d.c))); tx(o.d3, G.pct(A().manqueCote(Math.max(500, d.eau)))); if (d.fini) { cl(o.dbt, 'off', true); if (!o.fin) { o.fin = 1; setTimeout(() => { if (G.S.act === 1 && G.S.a1.dam && G.S.a1.dam.fini) X.finBarrage(); }, 4200); } } return; }
      if (o.toys && (a.reg || S.fl.nation)) { o.toys.classList.add('parti'); const t = o.toys; o.toys = null; setTimeout(() => { for (const k of ['volt', 'vanne']) if (U.inst[k]) { U.inst[k].detruire && U.inst[k].detruire(); delete U.inst[k]; } t.remove(); }, 700); }
      const na = S.fl.nation; const ph = a.phase && !S.pr.coupleur && !na; vis(o.phS, ph); if (ph && !a.phVu && !U.doigt && !G.paused()) { a.phVu = 1; setTimeout(() => U.montre(o.phS), 400); } if (ph) tx(o.phT, a.boostT > 0 ? 'Couplés. +' + G.pct(a.boost - 1) + ' pendant ' + Math.ceil(a.boostT) + ' s.' : a.saut > 0 ? 'Couplage à contretemps. Tout a sauté.' : 'Fermer le couteau quand les trois lampes sont noires.');
      vis(o.ex, !na); vis(o.gs, !na && (a.N >= 25 || a.reach > 0)); vis(o.as, !na && a.ag > 0);
      vis(o.tar.el, a.meter); if (a.meter) { const p = X.p0(S) * a.x; o.tar.set(G.num(p, p < 10 ? 2 : 1) + ' F/kWh', G.pct(X.accept(S)) + ' des foyers acceptent ce prix' + (a.prixAuto ? '. Réglage automatique.' : '')); }
      const hc = X.coutH(S), hk = X.pasH(S); o.hyd.set(G.si(a.Ph * 1000, 'W'), 'Débit : ' + G.pct(Math.min(1.2, a.f / .97))); o.hb.set(isFinite(hc) ? '+' + G.si(hk * 1000, 'W') : 'Complet', isFinite(hc) ? G.F(hc) : '', S.F >= hc, isFinite(hc) ? U.manque({ F: hc }) : 'Plus de chute libre à cette portée. Il faut un autre moyen, ou une ligne plus longue.');
      vis(o.vap.el, !!S.pr.vapeur); if (S.pr.vapeur) { const c = X.coutS(S); o.vap.set(G.si(a.Ps * 1000, 'W'), 'Brûle du charbon quand l\'eau manque' + (a.ration < 1 ? '. Rationné.' : '')); o.vb.set('+' + G.si(X.pasS(S) * 1000, 'W'), G.F(c), S.F >= c, U.manque({ F: c })); }
      vis(o.eq.el, a.connAuto); if (a.connAuto) o.eq.set('', a.connOn ? 'Tant que la production suit' : 'À l\'arrêt');
      if (a.ag > 0) { const l = X.libre(S), dsc = { al: 'Pannes plus rares, plus courtes', am: 'Turbines : +' + G.pct(.045 * a.am), ab: G.num(a.eb || 0, 1) + ' étude/s, plafond ' + G.int(X.capE(S)) }; for (const q in o.ag) { const g = o.ag[q]; g.r.set(G.int(a[q]), dsc[q]); g.m.set('−', '', a[q] > 0, 'Personne à retirer'); g.p.set('+', '', l > 0, 'Aucun agent libre'); } tx(o.as.firstChild, l > 0 ? 'Agents : ' + l + (l > 1 ? ' libres' : ' libre') : 'Agents'); cl(o.as, 'appel', l > 0); if (l > 0 && !a.agVu && !U.doigt && !G.paused()) { a.agVu = 1; setTimeout(() => U.montre(o.as), 400); } }
      /* barre */
      const b = o.go; if (na) { b.vis(false); o.rep.vis(false); } else if (a.dep17 > 0) { b.vis(true).set('Déposer un compteur', '+8,00 F · encore ' + a.dep17, true); o.rep.vis(false); }
      else { const k = Math.max(1, Math.min(X.lot(S), Math.max(1, X.maxRacc(S)))), mx = X.maxRacc(S), c = X.coutRacc(S, k); b.vis(true).set(k > 1 ? 'Raccorder ' + G.int(k) + ' foyers' : 'Raccorder un foyer', mx > 0 ? G.F(c) : '', mx > 0 && S.F >= c, mx > 0 ? U.manque({ F: c }) : a.reach === 0 && a.N >= a.lim ? 'Trop loin : il n\'arriverait que 81 volts' : a.N >= R()[a.reach].F ? 'Tout le monde est raccordé' : X.refus(S)); if (!a.pannes.length && !o.rep.el.hidden) o.go.el._ne = performance.now() + 250; o.rep.vis(a.pannes.length > 0); if (a.pannes.length) o.rep.set(a.pannes.length > 1 ? a.pannes.length + ' pannes' : 'Panne', 'Réparer', true); }
      this.t = (this.t || 0) + 1; if (this.t % 3 === 0 && !o.gs.hidden) this.graphe(S);
    },
    /* douze mois : demande et moyens */
    graphe(S) {
      const o = this.o, a = S.a1, X = A(), g = o.gr.prep(), w = o.gr.w, h = o.gr.h, x0 = 4, x1 = w - 4, y1 = h - 18, m0 = X.month(S); const N = 24, De = [], Di = [], H = []; let mx = 0; for (let i = 0; i <= N; i++) { const m = (m0 + i / N * 12) % 12, d = X.dispo(S, m); De.push(X.demande(S, m)); Di.push(d.h + d.s); H.push(d.h); mx = Math.max(mx, De[i], Di[i]); } mx *= 1.12;
      const px = i => x0 + (x1 - x0) * i / N, py = v => y1 - (y1 - 8) * v / mx; const aire = (L, c) => { g.beginPath(); g.moveTo(x0, y1); L.forEach((v, i) => g.lineTo(px(i), py(v))); g.lineTo(x1, y1); g.closePath(); g.fillStyle = c; g.fill(); };
      aire(Di, 'rgba(150,140,120,.26)'); aire(H, 'rgba(112,150,170,.42)'); let man = 0, im = 0; g.fillStyle = 'rgba(214,72,40,.55)'; for (let i = 0; i < N; i++) if (De[i] > Di[i]) { g.beginPath(); g.moveTo(px(i), py(Di[i])); g.lineTo(px(i), py(De[i])); g.lineTo(px(i + 1), py(Math.max(De[i + 1], Di[i + 1]))); g.lineTo(px(i + 1), py(Di[i + 1])); g.fill(); if (De[i] - Di[i] > man) { man = De[i] - Di[i]; im = i; } }
      g.beginPath(); De.forEach((v, i) => i ? g.lineTo(px(i), py(v)) : g.moveTo(px(i), py(v))); g.strokeStyle = '#f0dfb6'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); g.fillStyle = 'rgba(236,223,190,.62)'; g.font = '12px B612, sans-serif'; g.textAlign = 'center'; for (let k = 1; k < 12; k += 2) { const m = Math.ceil(m0) + k - 1, t = (m - m0) / 12; if (t > .03 && t < .97) g.fillText(G.MOIS[(m % 12 + 12) % 12].slice(0, 4), x0 + (x1 - x0) * t, h - 4); }
      tx(o.leg, man > 0 ? 'Manque prévu en ' + G.MOIS[Math.floor(m0 + im / N * 12) % 12] + ' : ' + G.si(man * 1000, 'W') : 'Trait : la demande. Bleu : l\'eau.' + (S.pr.vapeur ? ' Gris : la vapeur.' : ''));
    },
    vue(S, st) {
      const a = S.a1; if (!a) return; const ct = cote(S), d = a.dam; st.reach = d || ct ? 0 : a.reach; st.tot = R()[d || ct ? 0 : a.reach].F; st.lit = ct ? 412 : d ? 412 : a.N; if (a.reach === 0 && !ct && !d) st.ordre = a.ord; else st.ordre = undefined;
      st.serv = S.fl.nation && !d && !ct ? .8 : a.saut > 0 ? 0 : a.reg ? a.served : G.clamp(a.U / 110, 0, 1.12); st.choc = a.saut > 5.6 ? 1 : 0; st.pannes = d || ct ? [] : a.pannes; st.limite = limite(S); st.mois = A().month(S); st.eau = d ? d.eau : ct ? (a.cote || 500) : 0; st.jour = 0;
      if (a.blackout && !ct && !d) st.serv = Math.min(st.serv, .62);
      if (a.reach === 0 && !ct && !d) { const L = []; for (let i = a.ordn || 1, k = 0; i < Math.min(412, a.lim) && k < 5; i++) if (!a.ord.includes(i)) { L.push(i); k++; } st.appel = L; } else st.appel = [];
      if (this.o.volt) this.o.volt.set(a.U); if (this.o.vanne) this.o.vanne.maj(); if (this.o.phase && a.phase && !S.pr.coupleur) this.o.phase.set(a.phase.ph, a.phase.cd > 0 ? a.phase.cd : 0, !G.paused());
    },
    toucher(p, S) { const a = S.a1; if (!p || a.dam || S.fl.nation) return; if (p.type === 'panne') { A().reparer(p.i); U.maj(); return; } if (p.type === 'maison' && !p.allume && a.reach === 0) { if (p.i >= a.lim) { U.bulle('Trop loin : il n\'arriverait que 81 volts'); return; } const c = A().coutRacc(S, 1); if (S.F < c) { U.bulle(U.manque({ F: c })); return; } if (A().raccorder(1, p.i)) U.maj(); } },
    son(S, X) { const a = S.a1; X.manivelle(0); const d = a.dam; X.eau(d ? (d.hold ? .55 : .3) + .3 * (d.eau - 497) / 63 : a.reach === 0 ? .16 : .05); X.ronron({ f: 50 + (a.reg ? 0 : (a.U - 110) * .05), charge: d ? .1 : G.clamp(a.D / Math.max(.1, a.dispoTot || 1), 0, 1.1), on: !d && !(a.saut > 0), amb: .2 }); X.vent(a.reach >= 1 && (S.y % 1 < .2 || S.y % 1 > .85) ? .12 : 0); }
  };
  U.disposerDam = () => { const H = U.H; U.st($('vue'), 'height', Math.round(H - $('hd').offsetHeight - 210) + 'px'); V.resize(); };
})();
