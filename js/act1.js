/* Acte I — La Régie, 1887-1952. Modèle économique. Unités : kW, kWh, francs, années. */
(function () {
  'use strict';
  const G = globalThis.G, { clamp, interp, say, card } = G;

  /* Portées : foyers, date légale d'ouverture, coût de raccordement, taille de site hydraulique */
  const R = G.R1 = [
    { n: 'Soulane', F: 412, y: 1887, K: 8, site: 62, lieu: 'le village' },
    { n: 'La vallée', F: 2600, y: 1893.6, K: 27, site: 430, lieu: 'cinq villages' },
    { n: 'Le pays', F: 14000, y: 1899, K: 95, site: 2300, lieu: 'le canton et ses bourgs' },
    { n: 'Le département', F: 62000, y: 1906.46, K: 300, site: 11500, lieu: 'jusqu\'à la plaine' },
    { n: 'Toulouse et la plaine', F: 450000, y: 1921, K: 560, site: 88000, lieu: 'une ville entière' }
  ];
  const YL = [[1887, 105], [1900, 100], [1914, 96], [1919, 66], [1939, 58], [1952, 58]];          /* s par an à vitesse 1 */
  const FLOW = [.55, .50, .70, 1.10, 1.40, 1.35, 1.05, .80, .75, .85, .80, .65];
  const DEM = [1.45, 1.30, 1.10, .90, .70, .60, .60, .70, .90, 1.10, 1.30, 1.45];
  const P0 = [[1887, .60], [1900, .55], [1914, .45], [1939, .36], [1952, .30]];                      /* F constants / kWh */
  const INF = [[1887, 1], [1914, 1], [1919, 2.6], [1926, 5], [1936, 5], [1939, 7], [1946, 24], [1952, 60]];
  const cyc = (T, m) => { const i = Math.floor(m) % 12, k = m - Math.floor(m); return G.lerp(T[i], T[(i + 1) % 12], k); };
  const SEUIL_AG = [4, 12, 25, 50, 95, 170, 300, 550, 1000, 1700, 3000, 5000, 8500, 14000, 24000, 40000, 65000, 105000, 170000, 270000, 390000];

  const A = G.acts[1] = {
    init(S) {
      S.y = G.D(2, 3, 1887); S.F += 14;
      S.a1 = {
        N: 3, ord: [0, 1, 2], lim: 130, reach: 0, open: 0, x: 1, meter: false, Ph: 2.2, Ps: 0, effH: 1, lac: 0, uW: 1, uE: 1, forf: 30, coal: 1, coalOn: true,
        g: .5, U: 110, reg: false, van: .027, phase: null, boost: 0, xg: 1.35, gaz: 1, gazT: 0, conn: 1, connAuto: false, connOn: true, connAcc: 0,
        ag: 0, al: 0, am: 0, ab: 0, agIdx: 0, pannes: [], pT: 14, rec: 0, dep: 0, P: 0, D: 0, sold: 0, served: 1, f: 1, v: 1, spike: 0, ind: 0, indP: 0,
        chl: 0, ration: 1, manqueFev: 0, bh: 0, bs: 0, manual: 0, dep17: 0, flowMul: 1, flowT: 0, morale: 0, incomeY: 0, tours: 0, turnP: 0, blackout: 0, cote: 0, coteEssais: 0, dam: null
      };
    },
    inf: S => interp(INF, S.y, true),
    p0: S => interp(P0, S.y) * A.inf(S),
    /* part des foyers prêts à s'abonner */
    accept(S, x) { const a = S.a1; if (!a.meter) return 1; const r = (x === undefined ? a.x : x) / (a.xg * a.gaz); return clamp(1.18 / (1 + r * r * r), .05, 1); },
    foyers: S => R[S.a1.reach].F,
    potentiel(S) { const a = S.a1; return Math.floor(R[a.reach].F * A.accept(S) * clamp(.55 + S.conf / 100, .55, 1)); },
    month: S => (S.y - Math.floor(S.y)) * 12,
    dispo(S, m) { const a = S.a1; m = m === undefined ? A.month(S) : m; const fl = cyc(FLOW, m) * a.flowMul; let f = Math.min(1.12, fl); if (f < .97) f = Math.min(.97, f + .095 * a.lac); const H = a.Ph * a.effH * (1 + .045 * a.am) * f; return { h: H * (1 - (a.chl || 0)), c: H * (a.chl || 0), s: a.Ps * a.ration * (a.coalOn ? 1 : 0), f }; },
    demande(S, m) { const a = S.a1; m = m === undefined ? A.month(S) : m; const px = a.meter ? Math.pow(a.x, -.6) : 1; return (a.N * .060 * a.uW * px * cyc(DEM, m) / 1.45 * 1.0 + a.indP); },
    manque(S, m) { const d = A.dispo(S, m), D = A.demande(S, m); return D - d.h - d.s; },
    /* coûts */
    lot(S) { const N = S.a1.N; return N < 60 ? 1 : N < 600 ? 10 : N < 3000 ? 50 : N < 15000 ? 250 : N < 70000 ? 1000 : 5000; },
    coutRacc(S, k) { const a = S.a1, r = R[a.reach]; k = k || 1; const u = (a.N < 60 ? 7 * (1 + a.N / 60) * (a.prom > 0 ? .5 : 1) : r.K * (1 + 1.6 * Math.pow(a.N / r.F, 2))) * a.conn * A.aide(S) * (S.fl.guerre1 && !S.fl.paix1 ? 2 : 1) * A.inf(S); return u * k; },
    maxRacc(S) { const a = S.a1; return Math.max(0, Math.min(A.potentiel(S), a.reach === 0 ? a.lim : 1e9) - a.N); },
    pasH(S) { const P = S.a1.Ph; return P < 60 ? Math.max(1, Math.round(P * .28)) : Math.round(P * .22); },
    /* retard sur l'Histoire : l'État aide ceux qui traînent, et le temps les attend */
    retard: S => { const n = R[S.a1.reach + 1]; return n ? Math.max(0, S.y - n.y - .8) : 0; },
    aide: S => clamp(1 - .16 * A.retard(S), .3, 1),
    capH: S => R[S.a1.reach].site * 1.15 * (S.a1.capHm || 1),
    coutH(S) { const a = S.a1, r = R[a.reach], k = A.pasH(S); if (a.Ph >= A.capH(S)) return Infinity; return k * 330 * (a.Ph < 9 ? .3 : a.Ph < 25 ? .5 : .8) * (1 + a.Ph / r.site) * Math.max(.5, A.aide(S)) * A.inf(S) * (a.gen || 1); },
    pasS(S) { return Math.max(30, Math.round((S.a1.Ps + S.a1.Ph) * .16)); },
    coutS(S) { return A.pasS(S) * 420 * A.inf(S) * (S.a1.gen || 1); },
    raccorder(k, idx) {
      const S = G.S, a = S.a1; k = Math.min(k || A.lot(S), A.maxRacc(S)); if (k <= 0 || a.gel) return 0;
      if (idx !== undefined && (idx >= a.lim || a.ord.includes(idx))) return 0;
      const c = A.coutRacc(S, k); if (S.F < c) return 0;
      S.F -= c; a.N += k; if (a.prom > 0) a.prom -= k;
      if (a.ord.length < 412) for (let j = 0; j < k; j++) { let i = idx !== undefined && j === 0 ? idx : a.ordn || 1; while (a.ord.includes(i)) i++; if (idx === undefined || j) a.ordn = i; if (i < 412) a.ord.push(i); } S.contrats += k; a.manual++; A.agents(S); G.emit('racc', k); return k;
    },
    agents(S) { const a = S.a1; while (a.agIdx < SEUIL_AG.length && a.N >= SEUIL_AG[a.agIdx]) { a.agIdx++; a.ag++; if (a.agIdx === 1) { S.fl.equipe = 1; a.ab++; say('Premier agent embauché : Bernadou, ancien facteur. Il connaît toutes les portes.'); } else say('Un agent de plus. Il attend une affectation.'); } },
    libre: S => S.a1.ag - S.a1.al - S.a1.am - S.a1.ab,
    affecter(q, d) { const S = G.S, a = S.a1; if (d > 0 && A.libre(S) <= 0) return false; if (d < 0 && a[q] <= 0) return false; a[q] += d; if (q === 'ab') S.E = Math.min(S.E, A.capE(S)); return true; },
    capE: S => 100 * Math.max(1, S.a1.ab) * (S.a1.capMul || 1),
    acheterH() { const S = G.S, a = S.a1, c = A.coutH(S); if (!(S.F >= c)) return false; S.F -= c; a.Ph += A.pasH(S); a.bh++; G.emit('machine'); return true; },
    acheterS() { const S = G.S, a = S.a1; if (!S.pr.vapeur) return false; const c = A.coutS(S); if (S.F < c) return false; S.F -= c; a.Ps += A.pasS(S); a.bs++; G.emit('machine'); return true; },
    prix(d) { const S = G.S, a = S.a1; const x = clamp(Math.round((a.x + d) * 100) / 100, .3, 2.5); if (x === a.x) return; if (d > 0 && S.y - (a.hausse || 0) < 1) S.conf = Math.max(0, S.conf - .8); if (d > 0) a.hausse = S.y; a.x = x; S.n.prix = (S.n.prix || 0) + 1; },
    reparer(i) { const S = G.S, a = S.a1; if (!a.pannes[i]) return; a.pannes.splice(i, 1); S.n.panne = (S.n.panne || 0) + 1; S.conf = Math.min(100, S.conf + .4); if (S.E < A.capE(S)) S.E = Math.min(A.capE(S), S.E + 3); G.emit('repare'); },
    turn(n) { const S = G.S, a = S.a1; S.turns += n; a.tours += n; a.turnP = Math.min(3, a.turnP + n * .5); },
    /* lampes de phase */
    phaseStart(S) { S.a1.phase = { ph: G.rnd() * 6.28, df: .55 + G.rnd() * .5, vis: 1, cd: 0 }; },
    coupler() {
      const S = G.S, a = S.a1, p = a.phase; if (!p || p.cd > 0) return null;
      let d = p.ph % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; d = Math.abs(d) * 180 / Math.PI;
      S.n.phase = S.n.phase || 0;
      if (d < 14) { a.boost = 1.35; a.boostT = 26; p.cd = 30; S.E = Math.min(A.capE(S), S.E + 12); S.n.phase++; G.emit('couple', 2); return 2; }
      if (d < 38) { a.boost = 1.18; a.boostT = 22; p.cd = 26; S.E = Math.min(A.capE(S), S.E + 4); S.n.phase++; G.emit('couple', 1); return 1; }
      a.boost = 0; a.boostT = 0; p.cd = 18; a.saut = 7; S.conf = Math.max(0, S.conf - 2); G.emit('couple', 0); return 0;
    },
    tick(S, dt) {
      const a = S.a1; if (a.dam && a.dam.eau !== undefined && a.dam.fini) return;
      const inf = A.inf(S), m = A.month(S);
      /* offre / demande */
      const d = A.dispo(S, m); let D = A.demande(S, m); a.f = d.f;
      const osc = 1 + .05 * Math.sin(S.play * .9) + .03 * Math.sin(S.play * .37); if (!a.reg && a.Ph < 40) D *= osc;
      let boost = 1; if (a.boostT > 0) { a.boostT -= dt; boost = a.boost; } if (S.pr.coupleur) boost = Math.max(boost, 1.12);
      let ph = d.h * boost, avail; const chP = d.c * boost; /* eau donnée au chlorate : retirée avant la vapeur */
      a.turnP = Math.max(0, a.turnP - dt * 1.2);
      if (!a.reg) { /* vanne à la main : tension U */
        const op = a.van; const src = ph * Math.min(1, op * 1.25); a.U += (110 * Math.pow(clamp(src / Math.max(.05, D), .05, 3), .3) - a.U) * Math.min(1, dt * 2.2);
        const u = a.U / 110; avail = Math.min(src, D * u * u);
        if (a.U > 116.5) { a.casse = (a.casse || 0) + dt * (a.U - 116) * .05; if (a.casse > 1) { a.casse = 0; S.F -= Math.min(1.5, S.F * .08); S.conf = Math.max(20, S.conf - .3); G.emit('claque'); S.n.claque = (S.n.claque || 0) + 1; } }
        if (a.U >= 107 && a.U <= 113.5) { a.vert = (a.vert || 0) + dt; S.conf = Math.min(100, S.conf + dt * .06); }
        avail = Math.max(avail, D * clamp((a.U / 110) * (a.U / 110), 0, 1)); avail = Math.min(avail, src);
      } else { avail = ph; a.U = 110 * Math.sqrt(clamp((ph + d.s) / Math.max(.05, D), .3, 1)); }
      let steam = 0; if (D > avail && d.s > 0) steam = Math.min(d.s, D - avail);
      avail += steam;
      if (a.saut > 0) { a.saut -= dt; avail = 0; }
      const pan = a.pannes.reduce((s, p) => s + p.k, 0);
      const Dp = D * (1 - Math.min(.8, pan));
      const P = Math.min(avail, Dp); a.P = P + chP; a.D = D; a.served = D > 0 ? P / D : 1; a.dispoTot = ph + d.s;
      /* horloge : la marge fait courir le temps */
      const marge = (ph + d.s - D) / Math.max(.01, D); let vise = clamp(.72 + 1.5 * Math.min(1, Math.max(0, marge) / .3) + (a.N >= A.potentiel(S) * .97 && a.reach === A.dernier(S) ? .5 + (a.calme || 0) : 0), .6, 2.3 + (a.calme || 0)); const rt = A.retard(S); if (rt > 0) vise *= Math.max(.5, 1 - .25 * rt);
      a.v += (vise - a.v) * Math.min(1, dt * .7); if (S.fl.guerre2 && !S.fl.nation) a.v = Math.min(a.v, 1.3);
      let v = a.v; if (S.fl.nation) v = 1;
      const dy = dt * v / interp(YL, S.y); const hrs = dy * 8760;
      S.y += dy;
      if (S.y > 1919 && S.y < 1940) { a.uW *= Math.exp(.058 * dy); a.uE *= Math.exp(.06 * dy); } /* les usages gagnent un peu chaque année */
      /* énergie : facteur d'utilisation de la pointe (éclairage ~0,10 puis usages) */
      const cu = clamp(.105 * a.uE / a.uW * 1.0, .08, .55); a.cu = cu;
      const kwhA = (P - Math.min(P, a.indP * a.served)) * hrs * cu, kwhI = Math.min(P, a.indP * a.served) * hrs * .6, kwhC = chP * hrs * .85;
      G.addWh((kwhA + kwhI + kwhC) * 1000); 
      const p0 = A.p0(S); let rec = 0;
      if (a.meter) rec += kwhA * p0 * a.x; else rec += a.N * a.forf * inf * dy * Math.min(1, a.served) * (a.served < .9 ? a.served : 1);
      rec += kwhI * p0 * .45 + kwhC * (a.chlGratis ? 0 : .05) * inf;
      const dep = (a.Ph * 9 + a.Ps * 22) * inf * dy + steam * hrs * cu * (a.coal * .26) * inf * (S.y > 1919 ? .55 : 1) + Math.max(0, a.ag - 1) * 60 * Math.pow(a.agIdx, 1.2) * inf * dy + (S.fl.sutra ? 298 * dy : 0);
      const net = rec - dep; a.incomeY += ((net / Math.max(dy, 1e-9)) - a.incomeY) * Math.min(1, dt * .25); a.netS = net / dt;
      if (!S.fl.nation) { S.F += net; if (a.turnP > 0) S.F += Math.max(.01, a.netS * .12) * a.turnP * dt; if (S.F < 0) { S.F = 0; } }
      /* confiance */
      const cible = clamp(62 * a.served + 18 - pan * 60 + a.morale, 15, 96); S.conf += (cible - S.conf) * Math.min(1, dt * .012); S.conf = clamp(S.conf, 5, 100);
      /* études */
      const eb = a.ab > 0 ? .75 * Math.pow(a.ab, 1.1) * (S.a1.etMul || 1) : 0; if (S.fl.equipe) S.E = Math.min(A.capE(S), S.E + eb * dt); a.eb = eb;
      /* pannes */
      if (S.fl.pannes && !S.fl.nation) {
        const w = (m < 2.5 || m > 10.5) ? 1.7 : 1; a.pT -= dt * w * Math.pow(Math.max(3, a.N), .06) / ((1 + .28 * a.al) * Math.min(3, a.panMul || 1));
        if (a.pT <= 0 && a.pannes.length < 3) { a.pT = 16 + G.rnd() * 22; a.pannes.push({ x: G.rnd(), k: (.05 + G.rnd() * .08) * (a.fus ? .6 : 1), t: 26 + G.rnd() * 14 }); G.emit('panne'); }
        for (let i = a.pannes.length - 1; i >= 0; i--) { const p = a.pannes[i]; p.t -= dt * (1 + .5 * a.al) * (a.repMul || 1); if (p.t <= 0) a.pannes.splice(i, 1); }
      }
      /* équipes de lignes */
      if (a.connAuto && a.connOn && !a.gel && !S.fl.nation) {
        const r = Math.pow(1 + a.al, 1.25) / 7 * (a.connRate || 1); a.connAcc += r * dt; if (a.connAcc > 3) a.connAcc = 3;
        while (a.connAcc >= 1) { a.connAcc -= 1; const k = Math.min(A.lot(S), A.maxRacc(S)); if (k > 0 && S.F >= A.coutRacc(S, k) * 1.25 && A.manque(S, 0) < .22 * D) { const man = a.manual; A.raccorder(k); a.manual = man; } }
      }
      /* le gaz récupère ceux que le tarif chasse */
      if (a.meter && a.N > A.potentiel(S) * 1.02) { const q = Math.min(a.N - A.potentiel(S), Math.max(.2, (a.N - A.potentiel(S)) * .35 * dy * 12 * .3)); a.perte = (a.perte || 0) + q; if (a.perte >= 1) { const k = Math.floor(a.perte); a.perte -= k; a.N -= k; S.contrats -= k; while (a.reach === 0 && a.ord.length > a.N) { const i = a.ord.pop(); if (i < (a.ordn || 1)) a.ordn = i; } } }
      /* phase */
      if (a.phase) { const p = a.phase; if (p.cd > 0) p.cd -= dt; p.df += (G.rnd() - .5) * dt * .5; p.df = clamp(p.df + (p.reg || 0) * dt * .8, -1.6, 1.6); if (Math.abs(p.df) < .10) p.df = .10 * Math.sign(p.df || 1); p.ph += 2 * Math.PI * p.df * dt; if (p.ph < 0) p.ph += 2 * Math.PI * 100; }
      /* aléas du débit */
      if (a.flowT && S.y > a.flowT) { a.flowT = 0; a.flowMul = 1; }
      if (a.gazT && S.y > a.gazT) { a.gazT = 0; a.gaz = 1; }
    },
    dernier: S => { let r = 0; for (let i = 0; i < R.length; i++) if (S.y >= R[i].y) r = i; return r; }
  };
})();
