/* Acte II — Le Réseau, 1952-2031. Modèle. Unités : GW, TWh, francs nouveaux constants (S.fx convertit à l'affichage). */
(function () {
  'use strict';
  const G = globalThis.G, { clamp, interp, say, card, D } = G;
  const FR = G.FR = { names: ['Toulouse', 'Bordeaux', 'Montpellier', 'Marseille', 'Grenoble', 'Lyon', 'Clermont', 'Dijon', 'Nancy', 'Paris', 'Tours', 'Nantes', 'Rennes', 'Rouen', 'Lille'],
    x: [.4193, .2876, .5849, .6919, .7135, .6394, .5285, .649, .748, .4851, .4047, .2388, .1883, .3848, .5252], y: [.7806, .6495, .7763, .7942, .6231, .5562, .5677, .4031, .2615, .2455, .398, .4111, .3004, .1934, .0833],
    share: [.0574, .058, .0458, .0801, .0424, .0657, .0312, .0353, .0725, .2238, .0478, .0574, .0589, .046, .0776] };
  const EDGE = FR.E = [[0, 1], [0, 2], [0, 6], [2, 3], [2, 5], [3, 5], [3, 4], [4, 5], [5, 6], [5, 7], [6, 10], [1, 11], [1, 10], [11, 12], [11, 10], [12, 13], [13, 9], [13, 14], [14, 9], [9, 10], [9, 7], [9, 8], [7, 8], [10, 7]];
  FR.km = EDGE.map(([a, b]) => Math.round(Math.hypot((FR.x[a] - FR.x[b]) * 1212, (FR.y[a] - FR.y[b]) * 1109)));
  const CAP = FR.CAP = [1, 1.9, 3.2, 4.7, 6.4, 8.4, 11, 14.5, 19];
  const N = 15, R0 = 9;
  /* pointe d'hiver nationale, GW */
  const PTE = G.PTE = [[1952, 7], [1955, 8.9], [1960, 13.2], [1965, 19.4], [1970, 27], [1973, 32.5], [1976, 36.5], [1978.9, 39.4], [1980, 43.5], [1983, 52], [1985.1, 60], [1990, 64], [1995, 67], [2000, 72.4], [2003, 80.2], [2006, 86], [2009, 92.4], [2010.9, 96.7], [2012.1, 98.6], [2014, 93], [2017, 94], [2020, 86], [2023, 83.5], [2026, 88], [2031, 93]];
  const YL = [[1952, 80], [1978, 76], [1979.2, 60], [1986, 54], [1988, 38], [1999, 38], [2001, 44], [2031, 42]];
  const MU = [[1952, .155], [1958, .135], [1965, .10], [1973, .092], [1982, .098], [1988, .055], [1998, .042], [2003, .05], [2031, .05]]; /* marge F/kWh */
  const LF = [[1952, .62], [1980, .62], [2000, .60], [2012, .56], [2031, .54]];
  /* filières : coût F/GW, délai, part disponible à la pointe, coût variable F/kWh, heures pleines max, ouverture */
  const T = G.T2 = {
    hydro: { n: 'Barrages', c: 7e9, d: 4, av: .75, v: 0, h: .40, y: 1952, max: 25, sites: [0, 4, 5, 6, 3, 8] },
    charbon: { n: 'Charbon', c: 3.2e9, d: 3, av: .88, v: .13, h: .8, y: 1952, sites: [14, 8, 5, 9, 11, 13] },
    fioul: { n: 'Fioul', c: 2.2e9, d: 2, av: .90, v: .10, h: .8, y: 1957, sites: [3, 11, 13, 14, 1, 9] },
    nuc: { n: 'Nucléaire', c: 4.5e9, d: 6, av: .88, v: .05, h: .78, y: 1969.9, sites: [10, 5, 1, 13, 8, 14, 9, 0, 6, 7] },
    gaz: { n: 'Gaz', c: 2.6e9, d: 2, av: .93, v: .28, h: .8, y: 1997, sites: [3, 14, 11, 0, 8, 12, 9] },
    tac: { n: 'Turbines de secours', c: 1.4e9, d: 1, av: .95, v: .60, h: .8, y: 1966, sites: [12, 9, 3, 1, 11] },
    step: { n: 'Pompage', c: 4e9, d: 4, av: .92, v: 0, h: 0, y: 1976, max: 6, sites: [4, 0, 6] },
    eol: { n: 'Éolien', c: 8e9, d: 2, av: .20, v: 0, h: .25, y: 2001, sites: [14, 13, 2, 11, 9, 8, 12, 10] },
    sol: { n: 'Solaire', c: 26e9, d: 1, av: 0, v: 0, h: .13, y: 2008, sites: [2, 3, 1, 0, 10] },
    bat: { n: 'Batteries', c: 5e9, d: 1, av: .7, v: 0, h: 0, y: 2021, sites: [12, 2, 9] }
  };
  const TK = G.TK2 = Object.keys(T);
  const FUEL = { charbon: [[1973.7, 1], [1974.5, 1.4], [1981, 1.7], [1987, 1.1], [2004, 1.2], [2021.5, 1.8], [2022.5, 3], [2024, 1.8]], fioul: [[1973.75, 1], [1974.2, 2.6], [1979, 2.6], [1980.3, 3.8], [1985.9, 3.6], [1986.5, 1.7], [2004, 2], [2008, 3.4], [2022, 4]], gaz: [[1999, 1], [2008, 1.4], [2019, .9], [2021.4, 1.4], [2022.6, 5], [2024, 1.7]], nuc: [[1952, 1]], tac: [[1973.7, 1], [1980, 2.4], [1987, 1.4], [2008, 2]] };
  const PRIXC = { nuc: [[1970, 1.12], [1976, 1], [1988, 1.3], [2004, 1.7], [2008, 4], [2020, 8]], sol: [[2008, 1], [2012, .45], [2016, .22], [2024, .15]], eol: [[2001, 1], [2015, .75], [2024, .6]], bat: [[2021, 1], [2027, .55]], hydro: [[1952, 1], [1985, 1.4]] };

  const A = G.acts[2] = {
    T, init(S) {
      S.y = D(1, 7, 1952); S.F = 4.5e9; S.fx = 100; S.E = 0; S.conf = 60; S.contrats = 13200000; S.fl.pannes = 0;
      const loc = {}; for (const k of TK) loc[k] = Array(N).fill(0);
      [[4, 1.7], [0, 1.0], [5, .9], [6, 1.0], [3, .7], [8, .2]].forEach(([i, g]) => loc.hydro[i] = g);
      [[14, 1.4], [8, 1.0], [9, 1.2], [5, .5], [11, .3], [13, .2]].forEach(([i, g]) => loc.charbon[i] = g);
      S.a2 = {
        loc, ch: [], cap: EDGE.map(e => (e[0] === 9 || e[1] === 9) ? 1 : 0), capCh: [], ouv: EDGE.map(() => 0), hs: EDGE.map(() => 0), th: EDGE.map(() => 0), q: EDGE.map(() => 0), fl: EDGE.map(() => 0),
        t: 0, jour: 0, f: 50, reg: 0, res: .02, dir: 2, dirLibre: 2, dE: 0, dX: 0, dC: 0, dM: 0, rec: 7, recN: 1, dette: 0, tarif: .30, serv: Array(N).fill(1), served: 1, P: 0, D: 0, Dp: 7, dispo: 8, marge: .1, inc: 0, meteo: 1, meteoT: 0, avMul: 1, avMulT: 0, disp: {},
        capM: 1, prixN: 1, serie: 1, delM: 1, cible: -1, al: [], sel: -1, trip: 0, tripT: 0, calme: 0, spot: 60, stock: .5, mode: 0, gainB: 0, sans: 1952.5, annee: 1952, hist: [[1951, 6.6]], exp: 0, imp: 0, autoL: 0, autoP: 0, noir: null, iles: null, nuitT: 0, tl: 0, vit: 1, err: .11, av: 0
      };
      A.reseau(S); G.emit('act2');
    },
    stamp: S => G.moisAn(S.y),
    pointe: y => interp(PTE, y),
    /* prévision affichée : biaisée vers la tendance, resserrée par le Calcul */
    prev(S, y) { const e = S.a2.err; return A.pointe(y) * (1 + e * .55 * Math.sin(y * 1.7 + 1) * Math.min(1, (y - S.y) / 3)); },
    gw: (S, k) => S.a2.loc[k].reduce((s, x) => s + x, 0),
    totW(S) { let s = 0; const a = S.a2; for (const k of TK) s += A.gw(S, k) * T[k].av * (k === 'nuc' ? a.avMul : 1) * (k === 'hydro' ? (a.sec || 1) : 1); return s * (1 + .008 * a.dX) + a.imp; },
    engage(S, y) { let s = 0; for (const c of S.a2.ch) if (c.y <= y) s += c.g * T[c.k].av; return s; },
    cout(S, k) { const a = S.a2; let c = T[k].c * (PRIXC[k] ? interp(PRIXC[k], S.y) : 1) * a.capM; if (k === 'nuc') c *= a.prixN * (S.conf < 30 ? 1.2 : 1); if (k === 'hydro') { const h = (A.gw(S, k) + A.enCh(S, k)) / T.hydro.max; c *= 1 + 1.2 * h * h; } return c; },
    enCh: (S, k) => S.a2.ch.reduce((s, c) => s + (c.k === k ? c.g : 0), 0),
    taille(S, k) {
      const y = S.y, a = S.a2; let u = { hydro: interp([[1952, .25], [1965, .5], [1985, .6]], y), charbon: interp([[1952, .25], [1960, .5], [1970, 1.2]], y), fioul: interp([[1957, .5], [1964, 1], [1970, 1.4]], y), nuc: y < 1974 ? .9 : y < 1980 ? 1.8 : y < 1990 ? 2.6 : y < 2002 ? 1.45 : 1.65, gaz: .9, tac: y < 1980 ? .4 : .8, step: .9, eol: interp([[2001, .4], [2012, 1.2], [2025, 2.5]], y), sol: interp([[2008, .5], [2018, 2], [2026, 4]], y), bat: 1 }[k];
      if (k === 'nuc') u *= a.serie; if (T[k].max) u = Math.min(u, Math.max(.01, T[k].max - A.gw(S, k) - A.enCh(S, k))); return Math.round(u * 100) / 100;
    },
    delai: (S, k) => T[k].d * S.a2.delM * (k === 'nuc' && S.conf < 35 ? 1.3 : 1) * (k === 'nuc' && S.y > 2004 ? 1.8 : 1) * (k === 'nuc' ? S.a2.delN || 1 : 1) * Math.max(.4, 1 - .03 * S.a2.dE),
    dispoType(S, k) { const t = T[k]; if (S.y < t.y) return false; if (k === 'charbon' && S.y > 1983) return false; if (k === 'fioul' && S.y > 1977.5) return false; if (k === 'nuc' && (S.fl.morat || !S.pr.atome)) return false; if (k === 'eol' && !S.pr.eoliennes) return false; if (k === 'step' && !S.pr.pompage) return false; if (t.max && A.gw(S, k) + A.enCh(S, k) >= t.max - .05) return false; return true; },
    vus: S => TK.filter(k => A.gw(S, k) > .01 || A.enCh(S, k) > 0 || A.dispoType(S, k)),
    commander(k) {
      const S = G.S, a = S.a2; if (!A.dispoType(S, k) || a.noir) return false; let g = A.taille(S, k); const t = T[k]; if (t.max) g = Math.min(g, t.max - A.gw(S, k) - A.enCh(S, k));
      const c = A.cout(S, k) * g; if (S.F < c) return false; S.F -= c;
      let n = a.sel >= 0 && t.sites.includes(a.sel) ? a.sel : A.site(S, t.sites);
      if (k === 'nuc' && !S.fl.plogoff && n === 12) n = 10;
      a.ch.push({ k, g, n, y: S.y + A.delai(S, k), y0: S.y }); G.emit('commande', k, n); return true;
    },
    /* implantation automatique : le poste autorisé le plus déficitaire, chantiers compris */
    site(S, sites) { const a = S.a2; let b = sites[0], bv = -1e9; for (const i of sites) { let g = 0; for (const k of TK) g += a.loc[k][i] * T[k].av; for (const c of a.ch) if (c.n === i) g += c.g * T[c.k].av; const v = FR.share[i] * a.Dp * 1.25 - g + (i === 9 ? -.2 * a.Dp : 0); if (v > bv) { bv = v; b = i; } } return b; },
    /* lignes */
    coutL: (S, i) => { const l = S.a2.cap[i]; return l + 1 >= CAP.length ? Infinity : FR.km[i] * 3.2e6 * (CAP[l + 1] - CAP[l]) * .75 * S.a2.capM * (S.y > 1975 ? 1.4 : 1) * (S.y > 1999 ? 2.2 : 1); },
    delaiL: S => (S.y < 1975 ? 2 : S.y < 1999 ? 2.6 : 4) * Math.max(.35, 1 - .04 * S.a2.dE) * S.a2.delM,
    enChL: (S, i) => S.a2.capCh.find(c => c.i === i),
    renforcer(i) { const S = G.S, a = S.a2, c = A.coutL(S, i); if (A.enChL(S, i) || S.F < c || a.noir) return false; S.F -= c; a.capCh.push({ i, y: S.y + A.delaiL(S), y0: S.y }); G.emit('achat'); return true; },
    ouvrir(i) { const S = G.S, a = S.a2; if (a.noir) return false; a.ouv[i] = a.ouv[i] ? 0 : 1; S.n.ouvrir = (S.n.ouvrir || 0) + 1; A.reseau(S); G.emit('coupure'); return true; },
    /* matrice de l'écoulement continu : X = B⁻¹ réduite, refaite à chaque changement de topologie */
    reseau(S) {
      const a = S.a2, on = EDGE.map((e, i) => !a.ouv[i] && !a.hs[i]);
      const comp = Array(N).fill(-1); let nc = 0;
      for (let s = 0; s < N; s++) if (comp[s] < 0) { const st = [s]; comp[s] = nc; while (st.length) { const u = st.pop(); EDGE.forEach(([p, q], i) => { if (!on[i]) return; const w = p === u ? q : q === u ? p : -1; if (w >= 0 && comp[w] < 0) { comp[w] = nc; st.push(w); } }); } nc++; }
      const B = Array.from({ length: N }, () => new Float64Array(N * 2)); const ref = Array(nc).fill(-1); for (let i = 0; i < N; i++) if (ref[comp[i]] < 0) ref[comp[i]] = i; if (comp.includes(comp[R0])) ref[comp[R0]] = R0;
      EDGE.forEach(([p, q], i) => { if (!on[i]) return; const b = 1000 / FR.km[i] * (1 + .22 * a.cap[i]); B[p][p] += b; B[q][q] += b; B[p][q] -= b; B[q][p] -= b; });
      for (const r of ref) { for (let j = 0; j < N; j++) { B[r][j] = 0; B[j][r] = 0; } B[r][r] = 1; }
      for (let i = 0; i < N; i++) B[i][N + i] = 1;
      for (let i = 0; i < N; i++) { let p = i; for (let k = i + 1; k < N; k++) if (Math.abs(B[k][i]) > Math.abs(B[p][i])) p = k; if (p !== i) { const t = B[i]; B[i] = B[p]; B[p] = t; } const d = B[i][i] || 1e-9; for (let j = 0; j < 2 * N; j++) B[i][j] /= d; for (let k = 0; k < N; k++) if (k !== i) { const m = B[k][i]; if (m) for (let j = 0; j < 2 * N; j++) B[k][j] -= m * B[i][j]; } }
      NET.X = B.map(r => Array.from(r.slice(N))); NET.comp = comp; NET.nc = nc; NET.on = on; NET.ref = ref; NET.S = S;
    },
    /* répartition de la production puis flux */
    flux(S) {
      const a = S.a2; if (NET.S !== S) A.reseau(S); const dem = Array(N), gen = Array(N).fill(0), cap = Array(N).fill((a.imp || 0) / N);
      for (let i = 0; i < N; i++) dem[i] = a.D * FR.share[i];
      const frac = a.fr || {}, moy = a.D / Math.max(1, a.dispo || 1); for (const k of TK) { const f = .5 * (frac[k] === undefined ? .5 : frac[k]) + .5 * T[k].av * Math.min(1, moy); for (let i = 0; i < N; i++) { gen[i] += a.loc[k][i] * f; cap[i] += a.loc[k][i] * T[k].av * (k === 'nuc' ? a.avMul : k === 'hydro' ? (a.sec || 1) : 1); } }
      if (a.imp) { const u = a.imp * (a.impU || 0) / 4; gen[14] += u; gen[8] += u; gen[4] += u; gen[0] += u; }
      const sg = Array(NET.nc).fill(0), sd = Array(NET.nc).fill(0), sc = Array(NET.nc).fill(0); for (let i = 0; i < N; i++) { sg[NET.comp[i]] += gen[i]; sd[NET.comp[i]] += dem[i]; sc[NET.comp[i]] += cap[i]; }
      const p = Array(N); let serv = 0, tot = 0;
      for (let i = 0; i < N; i++) { const c = NET.comp[i]; let s = NET.nc === 1 ? a.served : Math.min(1, sc[c] * 1.03 / Math.max(.001, sd[c])); const g = gen[i] * (sg[c] > 0 ? sd[c] * s / sg[c] : 0); a.sv = a.sv || Array(N).fill(1); a.sv[i] = s; p[i] = g - dem[i] * s; serv += dem[i] * s; tot += dem[i]; }
      const th = Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < N; j++) if (NET.ref[NET.comp[j]] !== j) s += NET.X[i][j] * p[j]; th[i] = NET.ref[NET.comp[i]] === i ? 0 : s; }
      EDGE.forEach(([u, w], i) => { if (!NET.on[i]) { a.fl[i] = 0; a.q[i] = 0; return; } const f = 1000 / FR.km[i] * (1 + .22 * a.cap[i]) * (th[u] - th[w]); a.fl[i] = f; a.q[i] = Math.abs(f) / CAP[a.cap[i]]; });
      a.servR = tot > 0 ? serv / tot : 1;
    },
    saisonD: m => .81 + .19 * Math.cos(2 * Math.PI * (m - .6) / 12),
    prof: h => { const T = [.76, .71, .68, .67, .69, .75, .84, .92, .95, .95, .95, .96, .97, .94, .92, .90, .90, .94, .99, 1, .96, .90, .86, .82]; const i = Math.floor(h) % 24, k = h - Math.floor(h); return G.lerp(T[i], T[(i + 1) % 24], k); },
    dirs: { dE: 'Équipement', dX: 'Exploitation', dC: 'Calcul', dM: 'Commercial' },
    affecter(q) { const S = G.S, a = S.a2; if (a.dirLibre < 1) return false; a.dirLibre--; a[q]++; if (q === 'dC') a.err = Math.max(.01, a.err * .8); G.emit('achat'); return true; },
    capE: S => 400 + 250 * S.a2.dC,
    turn(n) { const S = G.S; S.turns += n; if (S.a2.noir) S.a2.noir.tours += n; },
    tick(S, dt) {
      const a = S.a2; if (a.noir) { G.noir && G.noir.tick(S, dt); return; } if (a.iles) { G.iles && G.iles.tick(S, dt); return; }
      const alarme = a.al.length > 0 || a.trip > 0; let v = a.vit * (alarme ? .45 : a.av ? 3 : 1); a.v = v;
      const dy = dt * v / interp(YL, S.y); const y0 = S.y; S.y += dy;
      const L = 14; a.jour += dt * (alarme ? .5 : 1) / L; if (a.jour >= 1) a.jour -= 1; const h = a.jour * 24, m = (S.y % 1) * 12;
      if (a.meteoT && S.y > a.meteoT) { a.meteoT = 0; a.meteo = 1; } if (a.avMulT && S.y > a.avMulT) { a.avMulT = 0; a.avMul = a.avBase || 1; }
      if (a.secT && S.y > a.secT) { a.secT = 0; a.sec = 1; }
      a.Dp = A.pointe(S.y) * (a.meteo > 1 ? 1 + (a.meteo - 1) * (1 + 10 * (a.sens || 0)) : a.meteo); /* le chauffage électrique amplifie les coups de froid */ a.D = a.Dp * A.saisonD(m) * A.prof(h);
      /* livraisons */
      for (let i = a.ch.length - 1; i >= 0; i--) { const c = a.ch[i]; if (S.y >= c.y) { a.loc[c.k][c.n] += c.g; a.ch.splice(i, 1); G.emit('livre', c); S.n.livre = (S.n.livre || 0) + 1; if (c.g * T[c.k].av > a.Dp * .02 || S.n.livre < 6) say(T[c.k].n + ', ' + G.num(c.g, c.g < 1 ? 2 : 1) + ' GW : couplé au réseau à ' + FR.names[c.n] + '.'); } }
      for (let i = a.capCh.length - 1; i >= 0; i--) { const c = a.capCh[i]; if (S.y >= c.y) { a.cap[c.i]++; a.capCh.splice(i, 1); A.reseau(S); G.emit('ligne', c.i); } }
      /* vieillissement */
      if (S.y > 1984) for (let i = 0; i < N; i++) { a.loc.charbon[i] *= Math.exp(-(S.y > 2010 ? .16 : .045) * dy); a.loc.fioul[i] *= Math.exp(-(S.y > 1990 ? .08 : .03) * dy); }
      /* appel des moyens, par coût croissant */
      const dis = a.dispo = A.totW(S); let reste = a.D * (1 + 0); const fr = a.fr = {}; let couv = 0; const ord = ['hydro', 'nuc', 'eol', 'sol', 'charbon', 'gaz', 'fioul', 'step', 'bat', 'tac'];
      const fc = k => T[k].v * (FUEL[k] ? interp(FUEL[k], S.y) : 1);
      const ordre = ord.slice().sort((p, q) => fc(p) - fc(q) || ord.indexOf(p) - ord.indexOf(q));
      const sol = Math.max(0, Math.sin((h - 7) / 11 * Math.PI)) * (h > 7 && h < 18 ? 1 : 0) * (.35 + .5 * Math.sin(Math.PI * clamp((m + .3) / 12, 0, 1)));
      a.vent = clamp((a.vent || .3) + (G.rnd() - .5) * dt * .35 + (.27 - (a.vent || .3)) * dt * .12, .04, .85);
      for (const k of ordre) { const g = A.gw(S, k); if (g <= 0) { fr[k] = 0; continue; } let av = T[k].av * (k === 'nuc' ? a.avMul : 1) * (1 + .008 * a.dX) * (k === 'hydro' ? (a.sec || 1) : 1); if (k === 'eol') av = a.vent; if (k === 'sol') av = sol; if (k === 'step' || k === 'bat') av = a.stock > .02 ? av : 0; if (k === 'nuc' && m > 4 && m < 9) av *= .82; const u = Math.min(av, Math.max(0, reste / g)); fr[k] = u; reste -= u * g; }
      a.impU = 0; if (reste > 0 && a.imp > 0) { const u = Math.min(1, reste / a.imp); a.impU = u; reste -= u * a.imp; }
      a.served = a.D > 0 ? clamp(1 - reste / a.D, 0, 1) : 1; a.sur = Math.max(0, A.totW(S) - a.D);
      a.marge = dis / a.Dp - 1;
      /* flux, échauffement, déclenchements */
      a.tl += dt; if (a.tl > .2) { const d = a.tl * (alarme ? .6 : 1); a.tl = 0; A.flux(S); let chg = 0; a.al.length = 0;
        EDGE.forEach((e, i) => { if (!NET.on[i]) { a.th[i] *= Math.exp(-d / 12); if (a.hs[i] > 0) { a.hs[i] -= d; if (a.hs[i] <= 0) { a.hs[i] = 0; a.th[i] = .5; chg = 1; } } return; } a.th[i] += (a.q[i] * a.q[i] - a.th[i]) * d / 14 / (1 + .06 * a.dX); if (a.q[i] > 1.01) a.al.push(i); if (a.th[i] > 1.16) { a.hs[i] = 12; a.th[i] = 0; chg = 1; S.n.dec = (S.n.dec || 0) + 1; S.conf = Math.max(3, S.conf - 1.2); a.sans = S.y; G.emit('declenche', i); if (S.n.dec < 25) say('Ligne ' + FR.names[e[0]] + '–' + FR.names[e[1]] + ' : déclenchement. Sa charge passe chez les voisines.', 'a'); } });
        if (chg) A.reseau(S); a.al.sort((p, q) => a.q[q] - a.q[p]); }
      const pertes = 1 - Math.min(a.servR || 1, 1); const servi = Math.min(a.served, a.servR === undefined ? 1 : a.servR);
      for (let i = 0; i < N; i++) { const c = Math.min(a.sv ? a.sv[i] : 1, 1); let t = c; if (servi < .995 && c >= .995) t = (a.tour === i) ? 0 : 1; a.serv[i] += (t - a.serv[i]) * Math.min(1, dt * 4); }
      if (servi < .985) { a.nuitT += dt; if (a.nuitT > 1.6) { a.nuitT = 0; a.tour = Math.floor(G.rnd() * N); G.emit('delestage'); } S.conf = Math.max(3, S.conf - dt * v * (1 - servi) * 6); a.sans = S.y; a.man = (a.man || 0) + dt; } else { a.tour = -1; }
      /* déclenchement d'un groupe contre réserve */
      if (S.y > 1954 && S.y < 2032) { a.tripT -= dt * v; if (a.tripT <= 0) { a.tripT = 55 + G.rnd() * 60; const un = Math.min(A.unite(S), dis * .12), d = un / Math.max(a.D, a.Dp * .78); const ecart = Math.max(0, d - a.res - Math.max(0, a.marge) * .15); a.trip = 5; a.fv = 50 - ecart / .02; S.n.trip = (S.n.trip || 0) + 1; if (a.fv < 49.05) { S.conf = Math.max(3, S.conf - 3.5); a.sans = S.y; say('Un groupe de ' + G.int(un * 1000) + ' MW tombe. Fréquence ' + G.num(Math.max(48.2, a.fv), 2) + '. Un cinquième du pays est coupé pour sauver le reste.', 'a'); a.serv[Math.floor(G.rnd() * N)] = 0; G.emit('sirene'); } else if (S.n.trip < 12) say('Un groupe de ' + G.int(un * 1000) + ' MW tombe. Réserve engagée. Fréquence minimale ' + G.num(a.fv, 2) + '.'); } }
      if (a.trip > 0) { a.trip -= dt; } const fc0 = a.trip > 0 ? Math.max(48.2, 50 - (50 - a.fv) * Math.sin(Math.PI * clamp(a.trip / 5, 0, 1))) : 50 - clamp((1 - servi) * 9, 0, 1.4);
      const br = (a.reg ? .012 : .06) * (Math.sin(S.play * 1.3) + .6 * Math.sin(S.play * 2.9 + 1)); a.f += (fc0 + br - a.f) * Math.min(1, dt * 2.4);
      /* énergie et argent */
      const lf = interp(LF, S.y), E = a.Dp * 8.76 * lf * servi;        /* TWh/an */
      a.E = E; G.addWh(E * 1e12 * dy); a.P = a.D * servi; const x = A.energie(S, E, fc); a.mix = x.e; const varM = x.c / Math.max(1, E);
      a.tarif = (.30 + .75 * (varM - .055)) * (1 + .02 * a.dM) * (a.tarM || 1);
      const mu = Math.max(.022, interp(MU, S.y) - .34 * Math.max(0, varM - .055)) * (1 + .03 * a.dM); const surplus = Math.max(0, Math.min(a.exp, dis * .8 - a.Dp * .72)); a.expo = surplus;
      const rec = E * 1e9 * a.tarif, ex = surplus * 8.76e9 * .6 * .07, res = a.res * .5 * rec * .5, prov = S.y > 2000 ? A.gw(S, 'nuc') * .45e9 : 0;
      const net = E * 1e9 * mu * (a.recM || 1) * (a.tarM || 1) - res * .6 - a.dette * .05 - (S.y < (a.franchise || 0) ? Math.min(a.dette, 1.2e10) * .04 : 0) - prov * .5 + ex; a.rec$ = rec; a.net = net; S.F += net * dy;
      if (S.F < 0) { a.dette += -S.F; S.F = 0; } if (a.dette > 0 && S.F > rec * .25 && S.y > (a.franchise || 0)) { const r = Math.min(a.dette, (S.F - rec * .25) * Math.min(1, dt * .2)); a.dette -= r; S.F -= r; }
      if (a.dette > rec * 1.5 && !S.fl.dotation) { S.fl.dotation = S.y; a.dette *= .4; a.tarM = (a.tarM || 1) * 1.06; S.conf = Math.max(5, S.conf - 6); card('dotation'); } if (S.fl.dotation && S.y > S.fl.dotation + 6) S.fl.dotation = 0;
      /* si l'on n'a rien commandé, l'État commande à votre place */
      a.sosT = (a.sosT || 0) + dt * v; if (a.sosT > 6 && S.y > 1956) { a.sosT = 0; const hz = 3, mq = A.prev(S, S.y + hz) * .97 - dis - A.engage(S, S.y + 7); if (mq > A.prev(S, S.y + hz) * .12) { const k = S.y > 1974.5 && S.y < 2008 && S.pr.atome && !S.fl.morat ? 'nuc' : S.y > 1997 ? 'gaz' : S.y < 1983 ? 'charbon' : 'tac', g = Math.round(mq / T[k].av * 10) / 10, px = g * A.cout(S, k) * 1.25; a.ch.push({ k, g, n: A.site(S, T[k].sites), y: S.y + Math.max(2.6, A.delai(S, k) * .7), y0: S.y }); a.dette += px; S.conf = Math.max(5, S.conf - 6); S.n.sos = (S.n.sos || 0) + 1; say(['Le gouvernement a commandé ' + G.num(g, 1) + ' GW à votre place. Il n\'a pas demandé si vous étiez là.', 'Le ministre commande encore. Il a fini par ne plus écrire « en accord avec la conduite ».', 'Nouvelle commande d\'État. Le bon de livraison est à votre nom, qui manque.'][Math.min(2, S.n.sos - 1)] + ' Facture portée à la dette : ' + G.F(px) + '.', 'a'); } }
      /* opinion, calcul, records */
      const cible = clamp(58 + 14 * (servi - .95) / .05 + (a.mor || 0) + 1.2 * a.dM - (a.tarif > .42 ? 8 : 0), 10, 92); S.conf += (cible - S.conf) * Math.min(1, dt * v * .013);
      S.E = Math.min(A.capE(S), S.E + (.55 + .5 * Math.pow(a.dC, 1.15)) * (a.calM || 1) * dt * Math.min(v, 1.5));
      while (a.Dp >= a.recN * 5 + 5) { a.recN++; a.dir++; a.dirLibre++; say('Record : ' + G.num(a.recN * 5, 0) + ' GW appelés. Une direction de plus est créée.'); G.emit('direction'); }
      if (S.y - a.sans >= 5) { a.sans = S.y; a.dir++; a.dirLibre++; say('Cinq ans sans coupure. Une direction de plus est créée.'); G.emit('direction'); }
      const an = Math.floor(S.y); if (an !== a.annee) { a.annee = an; a.hist.push([an, Math.round(a.Dp * 10) / 10]); if (a.hist.length > 90) a.hist.shift(); S.contrats = Math.round(interp([[1952, 13.2e6], [1970, 20.5e6], [1990, 27e6], [2010, 32.5e6], [2024, 37.5e6], [2031, 38.1e6]], S.y)); G.emit('an', an); }
      if (a.autoL) { a.alT = (a.alT || 0) + dt; if (a.alT > 3) { a.alT = 0; let b = -1, bv = .9; for (let i = 0; i < EDGE.length; i++) if (a.q[i] > bv && !A.enChL(S, i)) { bv = a.q[i]; b = i; } if (b >= 0 && S.F > A.coutL(S, b) * 2) A.renforcer(b); } }
      /* bourse */
      if (S.fl.bourse) G.bourse.tick(S, dt, h, v);
    },
    unite: S => S.y < 1960 ? .13 : S.y < 1968 ? .25 : S.y < 1977 ? .6 : S.y < 1985 ? .9 : S.y < 1996 ? 1.3 : 1.45,
    energie(S, E, fc) { let r = E, c = 0; const e = {}; for (const k of ['hydro', 'eol', 'sol', 'nuc', 'charbon', 'gaz', 'fioul', 'tac'].sort((p, q) => fc(p) - fc(q))) { const cap = A.gw(S, k) * 8.76 * T[k].h * (k === 'nuc' ? S.a2.avMul : 1) * (k === 'hydro' ? (S.a2.sec || 1) : 1); const x = Math.min(r, cap); e[k] = x; r -= x; c += x * fc(k); } if (r > 0) { e.imp = r; c += r * .35; } return { c, e }; }
  };
  const NET = A.NET = { X: null, comp: null, nc: 1, on: null, ref: null, S: null };

  /* ---------- bourse et pompage ---------- */
  G.bourse = {
    mode(m) { const S = G.S; if (!S.a2 || !S.fl.bourse) return; S.a2.mode = m; S.n.bourse = (S.n.bourse || 0) + 1; },
    tick(S, dt, h, v) {
      const a = S.a2, cap = A.gw(S, 'step') + A.gw(S, 'bat'); const crise = interp([[2001, 1], [2008, 1.8], [2015, 1.1], [2020, .85], [2021.6, 2], [2022.4, 6.5], [2023.2, 2.6], [2025, 1.6], [2031, 1.5]], S.y);
      const vent = (A.gw(S, 'eol') * (a.vent - .25) + A.gw(S, 'sol') * .3 * (h > 10 && h < 17 ? 1 : 0)) / Math.max(20, a.Dp);
      const base = 38 * crise * (Math.pow(A.prof(h) * A.saisonD((S.y % 1) * 12) / .85, 4) + .15) - vent * 150; a.bruit = clamp((a.bruit || 0) + (G.rnd() - .5) * dt * 2.2 - (a.bruit || 0) * dt * .4, -.8, .8);
      a.spot += (base * (1 + .35 * a.bruit) - a.spot) * Math.min(1, dt * 1.6); if (a.pic > 0) { a.pic -= dt; a.spot += (2712 - a.spot) * Math.min(1, dt * 2); }
      a.sp = a.sp || []; a.spT = (a.spT || 0) + dt; if (a.spT > .35) { a.spT = 0; a.sp.push(Math.round(a.spot * 10) / 10); if (a.sp.length > 70) a.sp.shift(); }
      if (cap <= 0) return; if (a.algo) { a.moy = (a.moy || a.spot) + (a.spot - (a.moy || a.spot)) * Math.min(1, dt * .05); a.mode = a.spot < a.moy * .8 ? -1 : a.spot > a.moy * 1.22 ? 1 : 0; }
      const q = dt / 9; /* une journée ≈ 14 s, réservoir de 9 s à pleine puissance */
      if (a.mode < 0 && a.stock < 1) { const u = Math.min(q, 1 - a.stock); a.stock += u; const c = u * cap * 6 * a.spot * 6.56 * 1000 * 42 * 1.25; S.F -= c; a.gainB -= c; }
      if (a.mode > 0 && a.stock > 0) { const u = Math.min(q, a.stock); a.stock -= u; const c = u * cap * 6 * a.spot * 6.56 * 1000 * 42; S.F += c; a.gainB += c; }
      if (S.F < 0) { a.dette -= S.F; S.F = 0; }
    }
  };
  A.consigne = S => {
    const a = S.a2; if (a.noir) return G.noir.consigne(S); if (a.iles) return G.iles.consigne(S);
    if (a.al.length) { const i = a.al[0], e = EDGE[i], t = a.q[i] > 1.08 ? Math.max(0, -14 * (1 + .06 * a.dX) * Math.log((a.q[i] * a.q[i] - 1.16) / Math.max(.001, a.q[i] * a.q[i] - a.th[i]))) : 99; return FR.names[e[0]] + '–' + FR.names[e[1]] + ' : ' + G.pct(a.q[i]) + (t < 60 && isFinite(t) ? ', déclenche dans ' + Math.ceil(t / .6) + ' s' : ''); }
    if (a.served < .985) return 'Il manque ' + G.num(a.D * (1 - a.served), 1) + ' GW ce soir';
    if (a.marge < 0) return 'Pointe de l\'hiver : il manque ' + G.num(Math.max(.1, -a.marge * a.Dp), 1) + ' GW';
    let pire = 1e9, py = 0; for (let k = 1; k <= 6; k++) { const y = Math.floor(S.y) + k, d = (a.dispo - a.imp * 0 + A.engage(S, y)) / A.prev(S, y) - 1; if (d < .03 && k < pire) { pire = k; py = y; } }
    if (py) return 'Hiver ' + py + ' : il manquera ' + G.num(Math.max(.1, A.prev(S, py) * 1.03 - a.dispo - A.engage(S, py)), 1) + ' GW';
    if (S.fl.rec12) return S.fl.c100 ? 'Demandes d\'un client non communiqué : ' + (S.fl.dem1000 ? 2 : 1) : 'Tenir l\'hiver ' + (Math.floor(S.y) + 1);
    return 'Prochain record : ' + (a.recN * 5 + 5) + ' GW';
  };
})();
