/* Le Compteur — son. Tout est synthétisé, aucun fichier. Objet global A ; A.build(ctx) construit le même graphe sur AudioContext ou OfflineAudioContext.
   API : init() dans le premier click/touchend ; on, vol (0..1), force (son même en mode silencieux) ; maj(dt) chaque image ; reprise() au retour ; fx(nom) ; manivelle(v tr/s) ;
   ronron({f 50, charge .5, on true, amb .3}) ; eau(v) ; vent(v) ; nappe({n 6, r 1}) ; silence(s 2) : tout s'éteint, une couche ne revient qu'après être passée par zéro (ou reveil()) ; etat() ; sortie (nœud).
   Deux familles : les effets (tampons calculés une fois en JS par synthèse modale : chocs → résonances) et les couches continues (nœuds créés au réveil, détruits au silence).
   Niveaux visés à A.vol = 1 : ronronnement ≤ −32 dBFS, manivelle ≈ −30, effets −38 à −20 (efficace sur 50 ms, au-dessus de 250 Hz : ce que rend un haut-parleur d'iPhone). */
(function () {
  'use strict';
  const A = globalThis.A = {};
  const TAU = Math.PI * 2, borne = (x, a, b) => x < a ? a : x > b ? b : x, dB = x => Math.pow(10, x / 20), nb = (x, d) => typeof x === 'number' && isFinite(x) ? x : d;
  const doux = (x, a, b) => { x = borne((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const alea = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ================= atelier : synthèse hors graphe, en Float32Array ================= */
  const atelier = (sr, graine) => {
    const R = alea(graine), n = s => Math.max(1, Math.round(s * sr)), T = { sr, R, n };
    T.r = (a, b) => a + (b - a) * R();
    T.buf = s => new Float32Array(n(s));
    /* choc : demi-sinus d'aire « amp » (contact court = brillant), plus un grain de surface */
    T.choc = (e, t, amp, contact, grain) => {
      const i0 = n(t), L = Math.max(2, n(contact)), k = amp * Math.PI / (2 * L), W = e.length;
      for (let i = 0; i < L; i++) e[(i0 + i) % W] += k * Math.sin(Math.PI * (i + .5) / L);
      if (grain) { const M = L * 4, q = amp * grain / Math.sqrt(M); for (let i = 0; i < M; i++) e[(i0 + i) % W] += q * (R() * 2 - 1) * Math.exp(-4.5 * i / M); }
    };
    /* souffle : bruit blanc × env(0..1) */
    T.souffle = (e, t, dur, amp, env) => { const i0 = n(t), L = n(dur), M = Math.min(L, e.length - i0); for (let i = 0; i < M; i++) e[i0 + i] += amp * (R() * 2 - 1) * env(i / L); };
    /* modes : banc de résonateurs [fréquence, T60, gain] excités par e, ajoutés dans o */
    T.modes = (o, e, M, g, ecart) => {
      let der = e.length - 1, pre = 0; while (der > 0 && e[der] === 0) der--; while (pre < der && e[pre] === 0) pre++;
      for (const m of M) {
        const f = m[0] * (1 + (ecart || 0) * (R() * 2 - 1)); if (f > sr * .45) continue;
        const w = TAU * f / sr, r = Math.exp(-6.91 / (m[1] * sr)), a1 = 2 * r * Math.cos(w), a2 = -r * r, b = Math.sin(w) * m[2] * g; let y1 = 0, y2 = 0;
        for (let i = pre; i < o.length; i++) { const y = (i <= der ? b * e[i] : 0) + a1 * y1 + a2 * y2; y2 = y1; y1 = y; o[i] += y; if (i > der && (i & 63) === 0 && Math.abs(y1) + Math.abs(y2) < 1e-7) break; }
      }
      return o;
    };
    /* biquad sur place : 'pb' passe-bas, 'ph' passe-haut, 'bp' passe-bande (0 dB au centre) */
    T.filtre = (x, ty, f, q) => {
      const w = TAU * Math.min(f, sr * .45) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * (q || .707)), a0 = 1 + al;
      const b1 = ty === 'pb' ? 1 - c : ty === 'ph' ? -(1 + c) : 0, b0 = ty === 'bp' ? al : ty === 'pb' ? b1 / 2 : (1 + c) / 2, b2 = ty === 'bp' ? -al : b0, a1 = -2 * c, a2 = 1 - al;
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < x.length; i++) { const v = x[i], y = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = Math.abs(y) < 1e-18 ? 0 : y; x[i] = y; }
      return x;
    };
    T.plus = (o, x, g) => { const L = Math.min(o.length, x.length); for (let i = 0; i < L; i++) o[i] += x[i] * g; return o; };
    /* valeur efficace imposée (dBFS) */
    T.eff = (x, v) => { let s = 0; for (const q of x) s += q * q; s = dB(v) / Math.sqrt(s / x.length || 1); for (let i = 0; i < x.length; i++) x[i] *= s; return x; };
    /* partiels : somme de sinus de fréquence f(t)·k, amplitude env(t) */
    T.partiels = (o, t0, dur, P, f, env) => {
      const i0 = n(t0), L = Math.min(n(dur), o.length - i0), ph = P.map(() => R() * .6);
      for (let i = 0; i < L; i += 16) {
        const t = i / sr, a = f(t) * TAU / sr, v0 = env(t), v1 = env(t + 16 / sr);
        for (let j = 0; j < P.length; j++) { const p = P[j], dp = a * p[0], g0 = v0 * p[1] * (p[2] ? Math.exp(-6.91 * t / p[2]) : 1); let x = ph[j]; const M = Math.min(16, L - i); for (let q = 0; q < M; q++) { o[i0 + i + q] += Math.sin(x) * g0 * (1 + (v1 / (v0 || 1) - 1) * q / 16); x += dp; } ph[j] = x % TAU; }
      }
      return o;
    };
    /* bulle d'air : sinus amorti dont la hauteur monte */
    T.bulle = (o, t, f, d, amp, monte) => { const i0 = n(t), L = Math.min(n(d * 1.6), o.length); let ph = 0; for (let i = 0; i < L; i++) { const u = i / sr; ph += TAU * f * (1 + (monte || .5) * u / d) / sr; o[(i0 + i) % o.length] += amp * Math.sin(ph) * Math.exp(-5 * u / d) * Math.min(1, u * 900) * (1 - i / L); } };
    /* finition : courant continu ôté, bords fondus, niveau posé sur ce qu'un petit haut-parleur rend, crête bornée */
    T.fini = (x, cible, queue) => {
      T.filtre(x, 'ph', 45); let y = x.slice(); T.filtre(y, 'ph', 250); const W = n(.05), H = n(.005);
      const fort = z => { let s = 0, mx = 0; for (let i = 0; i < z.length; i++) { s += z[i] * z[i]; if (i >= W) s -= z[i - W] * z[i - W]; if (i % H === 0 && s > mx) mx = s; } return Math.sqrt(Math.max(mx, 1e-12) / W); };
      /* le grave (inaudible au téléphone, écrasant au casque) est ramené à +4 dB au plus du reste */
      const b = x.slice(), kb0 = fort(y); for (let i = 0; i < b.length; i++) b[i] -= y[i]; const kb = Math.min(1, 1.6 * kb0 / fort(b)); for (let i = 0; i < x.length; i++) x[i] = y[i] + kb * b[i];
      y = x.slice(); T.filtre(y, 'ph', 250);
      let g = dB(cible) / fort(y), cr = 0; for (let i = 0; i < x.length; i++) cr = Math.max(cr, Math.abs(x[i])); g = Math.min(g, .82 / (cr || 1));
      const a = n(.0004), z = Math.min(x.length, n(queue || .03)); for (let i = 0; i < x.length; i++) x[i] *= g * (i < a ? i / a : 1) * (i >= x.length - z ? .5 - .5 * Math.cos(Math.PI * (x.length - 1 - i) / z) : 1);
      return x;
    };
    return T;
  };

  /* matières : [fréquence, T60, gain] */
  const FER = [[412, .11, .5], [873, .1, .7], [1390, .09, .8], [2210, .075, .7], [3120, .06, .55], [4630, .045, .4], [6350, .03, .25]];
  const BOIS = [[128, .08, .9], [236, .065, .75], [365, .05, .5], [560, .035, .3], [905, .022, .16]];
  const ACIER = [[186, .16, .8], [312, .14, .8], [497, .12, .7], [784, .1, .75], [1240, .085, .7], [1910, .07, .6], [2870, .05, .45], [4100, .035, .3], [5900, .02, .18]];
  const PORCELAINE = [[640, .014, .3], [1980, .022, .5], [3410, .03, .9], [5230, .022, .7], [7480, .015, .42], [9900, .009, .2]];
  const BAKELITE = [[540, .02, .3], [1250, .018, .6], [2380, .014, .8], [3900, .01, .55], [6100, .006, .28]];
  const LAITON = [[1150, .05, .5], [1980, .06, .8], [3350, .045, .65], [5200, .03, .35]];
  const VERRE = [[1870, .1, .22], [3240, .24, .6], [4890, .18, .5], [6720, .12, .34], [9100, .07, .18]];
  const SOCLE = [[58, .34, 1], [96, .3, .9], [143, .22, .7], [231, .15, .55], [390, .1, .4], [640, .06, .22]];
  const RESEAU = [[1, .7, 0], [2, .85, 0], [3, .6, 0], [4, .62, 0], [6, .3, 0], [8, .1, 0]]; /* harmoniques de 2f, octaves et quintes */

  /* ================= effets : n = variantes, v = niveau (dBFS), h = écart de hauteur, p/s = envoi pièce/salle, i = intervalle mini ================= */
  const FX = {
    loquet: { v: -25, h: .02, p: .3, f(T) {
      const e = T.buf(.5), w = T.buf(.5), o = T.buf(.5);
      for (let t = .004; t < .066; t += T.r(.0035, .008)) T.choc(e, t, .05 + .09 * t / .06 * T.R(), .0003, .5);
      T.choc(e, .075, 1, .00035, .5); T.choc(e, .0835, .38, .0003, .4); T.choc(e, .121, .52, .0005, .4); T.choc(e, .153, .16, .0005, .3); T.choc(w, .076, 1, .0026, .1); T.choc(w, .122, .7, .003, .1);
      T.modes(o, e, FER, 1, .01); T.modes(o, w, BOIS, .9, .02); return o; } },
    tampon: { v: -26, h: .05, n: 3, p: .22, f(T) {
      const o = T.buf(.42), w = T.buf(.42), b = T.buf(.42);
      T.choc(w, .004, 1, .0024, .12); T.choc(w, .031 + T.r(0, .006), .16, .004, .1);
      T.modes(o, w, [[98, .1, .8], [163, .11, .9], [274, .085, 1], [431, .06, .85], [702, .04, .6], [1130, .025, .36], [1820, .014, .18]], 1, .03);
      T.souffle(b, .004, .022, .34, u => Math.exp(-6 * u) * Math.min(1, u * 20)); T.filtre(b, 'bp', 1250, .7);
      const c = T.buf(.42), t = .17 + T.r(-.02, .02); T.souffle(c, t, .03, .2, u => u * u * (1 - u) * 5); T.filtre(c, 'bp', 2600, .8); T.plus(b, c, 1); T.plus(o, b, .8); return o; } },
    papier: { v: -33, h: .1, n: 3, p: .12, f(T) {
      const d = .5, o = T.buf(d), e = T.buf(d), s = T.buf(d), env = t => Math.pow(Math.sin(Math.PI * borne(t / .2, 0, 1)), 1.4) + .75 * Math.pow(Math.sin(Math.PI * borne((t - .2) / .27, 0, 1)), 1.8);
      for (let t = .004; t < d - .03;) { const a = env(t); T.choc(e, t, a * Math.pow(T.R(), 2.6), T.r(.00012, .0005), 1.2); t += -Math.log(1 - T.R() * .98) * .0011 / (.1 + a); }
      T.modes(o, e, [[820, .008, .25], [1750, .006, .7], [2900, .005, .8], [4600, .004, .7], [7300, .003, .45]], 1, .06);
      let m = 1; T.souffle(s, 0, d, .05, u => { if (T.R() < .004) m = T.r(.4, 1.3); return env(u * d) * m; }); T.filtre(s, 'ph', 900); T.filtre(s, 'pb', 5200); T.plus(o, s, 1.3); return o; } },
    plume: { v: -36, h: .06, n: 3, p: .15, f(T) {
      const d = .78, o = T.buf(d), e = T.buf(d); let t = .01;
      for (let k = 0; k < 4; k++) { const L = T.r(.05, .23), f0 = T.r(210, 380), fo = T.r(.35, 1); for (let u = 0; u < L;) { const v = Math.pow(Math.sin(Math.PI * u / L), .7); T.choc(e, t + u, (.15 + .85 * T.R()) * v * fo, .00022, 1); u += T.r(.6, 1.4) / (f0 * (.5 + v)); } t += L + T.r(.018, .085); if (t > d - .25) break; }
      T.modes(o, e, [[430, .018, .1], [1500, .008, .35], [2750, .007, .8], [4100, .006, .75], [6300, .004, .4]], 1, .05); return T.filtre(o, 'pb', 7000); } },
    clic: { v: -37, h: .05, n: 3, p: .06, i: .02, f(T) { const o = T.buf(.07), e = T.buf(.07); T.choc(e, .0005, 1, .00028, .35); T.choc(e, .0095 + T.r(0, .003), .34, .0003, .3); return T.modes(o, e, BAKELITE, 1, .03); } },
    disjoncteur: { v: -20, h: .04, n: 2, p: .3, s: .09, f(T) {
      const o = T.buf(.7), e = T.buf(.7), w = T.buf(.7), a = T.buf(.7);
      T.choc(e, .002, .42, .0003, .5); T.choc(e, .0145, 1, .0005, .45); T.choc(e, .0245, .33, .0005, .4); T.choc(e, .051, .15, .0006, .3); T.choc(e, .083, .06, .0006, .3); T.choc(w, .0145, 1, .005, .08);
      T.modes(o, e, ACIER, 1, .015); T.modes(o, w, [[62, .16, 1.2], [104, .15, 1.1], [167, .12, .7]], 1.1, .02); T.modes(o, e, [[2750, .3, .035], [3420, .26, .03]], 1, .02);
      let m = 1; T.souffle(a, .006, .034, .3, u => { if (T.R() < .02) m = T.r(.1, 1.4); return m * (1 - u) * Math.min(1, u * 12); }); T.filtre(a, 'bp', 3300, .6); return T.plus(o, a, .55); } },
    relais: { v: -33, h: .05, n: 3, p: .12, i: .025, f(T) { const o = T.buf(.11), e = T.buf(.11); T.choc(e, .0005, 1, .0003, .3); T.choc(e, .0068, .45, .0003, .3); T.choc(e, .0125, .2, .0003, .3); return T.modes(o, e, [[690, .024, .4], [1580, .018, .75], [2650, .013, .8], [4400, .008, .45]], 1, .03); } },
    claque: { v: -27, h: .05, n: 2, p: .3, f(T) {
      const o = T.buf(.6), e = T.buf(.6), s = T.buf(.6); T.choc(e, .002, 1, .00016, .7); let t = .034; for (const a of [.24, .17, .1, .06, .035]) { T.choc(e, t + T.r(0, .008), a, .00016, .4); t += T.r(.024, .055); }
      T.modes(o, e, VERRE, 1, .02); T.souffle(s, .002, .06, .5, u => Math.exp(-7 * u) * Math.min(1, u * 30)); T.filtre(s, 'bp', 480, .8); return T.plus(o, s, .5); } },
    couple2: { v: -25, h: 0, p: .12, s: .3, f(T) {
      const d = 3.4, o = T.buf(d), e = T.buf(d), w = T.buf(d); T.choc(e, .004, .5, .0006, .3); T.choc(e, .013, .22, .0006, .3); T.choc(w, .004, 1.5, .004, .06);
      T.modes(o, w, SOCLE, 1.35, .01); T.modes(o, e, ACIER, .42, .01);
      return T.partiels(o, .006, d - .01, [[1, .42, 3.4], [2, .5, 3.2], [3, .46, 2.9], [4, .5, 2.6], [6, .24, 2], [8, .07, 1.4]], () => 100, t => .5 * doux(t, 0, .26) * (1 - doux(t, d - .9, d - .02))); } },
    couple1: { v: -26, h: 0, p: .14, s: .18, f(T) {
      const d = 1.9, o = T.buf(d), e = T.buf(d), w = T.buf(d); T.choc(e, .004, .8, .0005, .4); T.choc(e, .016, .4, .0005, .4); T.choc(e, .035, .16, .0005, .3); T.choc(w, .004, 1.3, .0035, .08);
      T.modes(o, w, SOCLE, 1.2, .02); T.modes(o, e, ACIER, .6, .02);
      let ph = 0; return T.partiels(o, .006, d - .01, [[1, .5, 1.8], [2, .5, 1.6], [3, .34, 1.5], [4, .4, 1.4], [5, .16, 1], [6, .16, 1], [7, .08, .7]], () => 100, t => { ph = TAU * 1.5 * (1 - Math.exp(-t * 2.2)) / 2.2 * 1.9; return .34 * doux(t, 0, .06) * (.52 + .48 * Math.cos(ph)) * (1 - doux(t, d - .5, d - .02)); }); } },
    rate: { v: -23, h: 0, p: .2, s: .16, f(T) {
      const d = 1.25, o = T.buf(d), e = T.buf(d), w = T.buf(d), g = T.buf(d); T.choc(e, .004, 1, .0005, .5); T.choc(e, .014, .5, .0005, .4); T.choc(w, .004, 1.4, .0035, .1);
      T.choc(e, .43, .9, .0005, .5); T.choc(e, .442, .45, .0005, .4); T.choc(e, .47, .15, .0006, .4); T.choc(w, .431, 1.2, .004, .1);
      T.modes(o, w, SOCLE, 1.2, .02); T.modes(o, e, ACIER, .85, .02);
      let a = 0, b = 0; const L = T.n(.45), i0 = T.n(.008); for (let i = 0; i < L; i++) { const t = i / T.sr; a += TAU * 100 / T.sr; b += TAU * (100 + 9 + 9 * t) / T.sr; const x = Math.sin(a) + .8 * Math.sin(b + .4) + .3 * Math.sin(3 * a) + .25 * Math.sin(3 * b); g[i0 + i] = Math.tanh(1.7 * x) * .3 * doux(t, 0, .025) * (1 - doux(t, .405, .44)); }
      T.filtre(g, 'pb', 1500, .6); return T.plus(o, g, .8); } },
    panne: { v: -28, h: .03, n: 2, p: .25, f(T) {
      const d = .75, o = T.buf(d), e = T.buf(d), a = T.buf(d); T.choc(e, .003, .8, .0002, .8); T.choc(e, .021, .3, .0002, .6); T.modes(o, e, PORCELAINE, .5, .02); T.modes(o, e, [[330, .05, .5], [710, .04, .4]], 1, .02);
      let m = 1; T.souffle(a, .003, .05, .35, u => { if (T.R() < .02) m = T.r(0, 1.5); return m * (1 - u) * (1 - u); }); T.filtre(a, 'bp', 2700, .7); T.plus(o, a, .7);
      return T.partiels(o, .01, .72, [[1, .3], [2, .55], [3, .45], [4, .4], [5, .18], [7, .1]], t => 100 * (.45 + .55 * Math.exp(-3.4 * t)), t => .3 * doux(t, 0, .012) * Math.exp(-6.2 * t) * (1 - doux(t, .5, .71))); } },
    repare: { v: -30, h: 0, p: .25, f(T) {
      const d = 1.15, o = T.buf(d), e = T.buf(d), r = T.buf(d); T.choc(e, .003, .5, .0002, .6); for (let t = .03; t < .1; t += T.r(.008, .015)) T.choc(e, t, .1 + .06 * T.R(), .0002, .8); T.choc(e, .135, 1, .0002, .5); T.modes(o, e, PORCELAINE, .75, .02);
      T.choc(r, .19, .8, .0003, .3); T.choc(r, .197, .35, .0003, .3); T.modes(o, r, [[690, .024, .4], [1580, .018, .7], [2650, .013, .6]], .7);
      return T.partiels(o, .195, .94, [[2, .3, 1.1], [3, .22, 1], [4, .34, .95], [6, .2, .8], [8, .06, .5]], () => 100, t => .17 * doux(t, 0, .07) * (1 - doux(t, .5, .92))); } },
    pose: { v: -32, h: .07, n: 6, p: .14, i: .025, f(T) { const o = T.buf(.13), e = T.buf(.13); T.choc(e, .0005, 1, .00019, .3); T.choc(e, .0155 + T.r(0, .008), T.r(.26, .42), .00019, .3); T.modes(o, e, PORCELAINE, 1, .035); const w = T.buf(.13); T.choc(w, .0005, .5, .0014, .1); return T.modes(o, w, [[290, .035, .7], [470, .028, .5]], 1, .05); } },
    achat: { v: -27, h: .015, n: 2, p: .25, f(T) {
      const d = .85, o = T.buf(d), e = T.buf(d), w = T.buf(d), c = T.buf(d); T.choc(e, .003, .7, .0004, .4); T.choc(e, .047, 1, .0004, .5); T.choc(e, .055, .5, .0004, .4); T.choc(e, .098, .25, .0005, .3); T.choc(w, .048, 1, .0028, .1);
      T.modes(o, e, FER, .7, .02); T.modes(o, w, BOIS, .9, .02); T.choc(c, .062, 1, .00035, .1); T.modes(o, c, [[1568, .8, .16], [1573.5, .74, .12], [4240, .34, .07], [6780, .16, .03]], .75); return o; } },
    rouleau: { v: -38, h: .06, n: 4, p: .08, i: .03, f(T) { const o = T.buf(.08), e = T.buf(.08); T.choc(e, .0005, .5, .0003, .3); T.choc(e, .0135 + T.r(0, .004), 1, .0003, .3); return T.modes(o, e, [[880, .016, .35], [1720, .015, .7], [2950, .011, .55], [4700, .007, .28]], 1, .04); } },
    sirene: { v: -36, h: 0, p: 0, s: .75, f(T) {
      const d = 3.9, o = T.buf(d); T.partiels(o, .01, d - .02, [[1, 1], [2, .42], [3, .2], [4, .07], [5, .04]], t => 150 + 262 * (t < 1.7 ? 1 - Math.exp(-2.3 * t) : (1 - Math.exp(-3.9)) * Math.exp(-(t - 1.7) * .62)), t => .4 * doux(t, 0, .9) * (1 - doux(t, 1.9, d - .05)) * (1 + .1 * Math.sin(t * 3.1) + .05 * Math.sin(t * 7.7)));
      T.filtre(o, 'pb', 850, .6); return T.filtre(o, 'ph', 200, .6); } },
    noir: { v: -25, h: 0, p: .06, s: .28, f(T) {
      const d = 5.6, o = T.buf(d), e = T.buf(d), w = T.buf(d); T.choc(e, .004, .7, .0006, .4); T.choc(e, .017, .4, .0006, .4); T.choc(w, .005, 1.3, .0045, .08); let t = .3; for (const a of [.3, .24, .17, .11]) { T.choc(e, t, a, .0011, .3); T.choc(w, t, a * 1.3, .005, .08); t += T.r(.32, .5); }
      T.modes(o, w, SOCLE, 1.1, .02); T.modes(o, e, ACIER, .4, .02);
      const h = T.buf(d); T.partiels(h, .008, d - .02, [[1, .5], [2, .8], [3, .7], [4, .75], [5, .3], [6, .5], [7, .2], [8, .3], [12, .18], [16, .08]], t => 7 + 93 * Math.exp(-Math.pow(t / 2.1, 1.35)), t => .3 * doux(t, 0, .03) * Math.pow(1 - doux(t, .2, d - .1), 1.15));
      return T.plus(o, h, 1); } },
    eau: { v: -33, h: .12, n: 3, p: .1, f(T) { const o = T.buf(.6); T.bulle(o, .01, 210, .13, .8, .7); T.bulle(o, .085, 340, .08, .5, .8); T.bulle(o, .16, 290, .1, .4, .7); for (let i = 0; i < 9; i++) T.bulle(o, .05 + T.R() * .3, T.r(420, 1100), T.r(.018, .045), T.r(.05, .16), .5); return T.filtre(o, 'pb', 1500); } },
    vanne: { v: -26, h: .04, n: 2, p: .25, s: .08, f(T) {
      const d = .95, o = T.buf(d), e = T.buf(d), w = T.buf(d), g = T.buf(d); let t = .01, p = .058; for (let k = 0; k < 7; k++) { T.choc(e, t, .32 + .1 * T.R(), .0004, .5); T.choc(w, t, .2, .0025, .1); t += p; p *= 1.1; } T.choc(e, t + .02, 1, .0006, .4); T.choc(e, t + .034, .35, .0006, .4); T.choc(w, t + .02, 1.2, .004, .1);
      let q = .02; while (q < t) { T.choc(g, q, .12 * Math.sin(Math.PI * q / t), .0009, .6); q += 1 / (64 + 30 * Math.sin(q * 9) + T.r(-9, 9)); }
      T.modes(o, e, ACIER, .8, .02); T.modes(o, w, SOCLE, 1, .02); return T.modes(o, g, [[340, .05, .9], [610, .05, .8], [1130, .035, .5], [1870, .025, .25]], 1.3, .02); } },
    telegraphe: { v: -31, h: .015, p: .2, f(T) {
      const u = .064, d = 1.5, o = T.buf(d), a = T.buf(d), b = T.buf(d), w = T.buf(d); let t = .01;
      for (const s of ['...', '.-.']) { for (const c of s) { const L = c === '.' ? u : 3 * u; T.choc(a, t, T.r(.85, 1), .00025, .3); T.choc(a, t + .006, .22, .00025, .3); T.choc(w, t, .8, .0016, .1); T.choc(b, t + L, T.r(.5, .62), .00035, .3); T.choc(w, t + L, .4, .0018, .1); t += L + u * T.r(.92, 1.1); } t += 2 * u; }
      T.modes(o, a, LAITON, 1, .003); T.modes(o, b, LAITON.map(m => [m[0] * .86, m[1] * .8, m[2]]), 1, .003); return T.modes(o, w, [[310, .06, .6], [620, .045, .55], [940, .03, .25]], .9); } },
    telex: { v: -29, h: .02, n: 2, p: .22, f(T) {
      const d = 1.55, o = T.buf(d), e = T.buf(d), w = T.buf(d), m = T.buf(d); let t = .05;
      for (let k = 0; k < 9; k++) { const a = T.r(.75, 1), esp = T.R() < .15 ? .35 : 1; T.choc(e, t, .22, .0003, .4); T.choc(e, t + .026, .18, .0003, .4); T.choc(e, t + .058, a * esp, .0003, .6); T.choc(e, t + .067, .3 * esp, .0004, .4); T.choc(w, t + .058, a * .8, .002, .1); T.choc(e, t + .098, .2, .0005, .3); t += .15 + T.r(-.004, .004); }
      T.modes(o, e, [[520, .03, .5], [980, .03, .7], [1690, .028, .8], [2840, .02, .6], [4500, .012, .35]], 1, .015); T.modes(o, w, BOIS, .9, .02);
      T.partiels(m, 0, d, [[1, .4], [2, .5], [3, .35], [5, .2], [8, .12]], () => 97, u => .02 * doux(u, 0, .04) * (1 - doux(u, d - .16, d - .01))); T.souffle(m, 0, d, .009, u => doux(u, 0, .03) * (1 - doux(u, .9, 1))); T.filtre(m, 'pb', 2400); return T.plus(o, m, 1); } },
    coupure: { v: -24, h: .02, p: .25, s: .08, f(T) {
      const d = .8, o = T.buf(d), e = T.buf(d), w = T.buf(d); for (let t = .003; t < .04; t += T.r(.003, .006)) T.choc(e, t, .1, .0003, .8); T.choc(e, .044, 1, .0004, .5); T.choc(e, .056, .3, .0004, .4); T.choc(e, .101, .12, .0005, .3); T.choc(w, .045, 1, .003, .1);
      T.modes(o, e, LAITON.concat([[430, .07, .6], [760, .06, .6]]), .8, .02); T.modes(o, w, BOIS, 1, .02);
      return T.partiels(o, 0, .55, [[1, .4], [2, .6], [3, .45], [4, .45], [6, .2]], t => 100 * (t < .045 ? 1 : Math.exp(-(t - .045) * 3.6)), t => .22 * doux(t, 0, .012) * (t < .045 ? 1 : Math.exp(-(t - .045) * 8)) * (1 - doux(t, .42, .54))); } },
    cle: { v: -29, h: .03, p: .25, f(T) {
      const d = .72, o = T.buf(d), e = T.buf(d), w = T.buf(d); let t = .006; for (const a of [.34, .2, .28, .17, .24]) { T.choc(e, t, a, .0003, .6); t += T.r(.017, .027); } T.choc(e, t + .012, .5, .0004, .4);
      for (let q = .25; q < .37; q += T.r(.007, .012)) T.choc(e, q, .05 + .05 * T.R(), .0004, .8); T.choc(e, .385, 1, .0005, .4); T.choc(e, .398, .4, .0005, .3); T.choc(w, .386, 1.1, .0032, .08);
      T.modes(o, e, FER, .8, .02); return T.modes(o, w, BOIS, 1, .02); } }
  };
  A.noms = Object.keys(FX);

  /* ================= boucles et réponses de salle ================= */
  /* raccord : le début est refondu avec la suite (puissance constante), la boucle n'a pas de couture */
  const boucler = (x, X) => { const L = x.length - X; for (let i = 0; i < X; i++) { const k = i / X * Math.PI / 2; x[i] = x[i] * Math.sin(k) + x[L + i] * Math.cos(k); } return x.subarray(0, L); };
  /* courbe lente aléatoire à « p » points par seconde, valeurs 0..1, cyclique sur N points */
  const courbe = (T, dur, p) => { const N = Math.max(3, Math.round(dur * p)), P = Array.from({ length: N }, () => T.R()), k = N / T.n(dur); return i => { const x = i * k, a = Math.floor(x), u = x - a, s = u * u * (3 - 2 * u); return P[a % N] * (1 - s) + P[(a + 1) % N] * s; }; };
  const BOUCLES = {
    /* quatre tours de manivelle à 1 tr/s : engrenage de fonte, pignon, frottement, jeu de l'axe */
    tours: { sr: 32000, f(T) {
      const d = 4, o = T.buf(d), D = 34; for (let k = 0; k < 4; k++) { const ec = T.r(.85, 1.1); for (let i = 0; i < D; i++) { const th = i / D, a = (.5 + .5 * T.R()) * (1 + .42 * Math.cos(TAU * (th - .1))) * ec; T.choc(o, k + th + T.r(-.0016, .0016) + .002, a, .0011, .5); for (let q = 0; q < 3; q++) T.choc(o, k + (i + q / 3) / D + T.r(0, .001) + .002, .13 * T.R() * ec, .0005, .6); }
        T.choc(o, k + .31 + T.r(-.01, .01), 1.9, .0021, .2); T.choc(o, k + .322 + T.r(-.004, .004), .6, .0012, .3); T.choc(o, k + .81 + T.r(-.01, .01), .9, .002, .2); }
      const b = T.buf(d + .1); T.souffle(b, 0, d + .1, .05, u => .68 + .32 * Math.cos(TAU * (u * (d + .1) - .15))); T.filtre(b, 'pb', 1500, .6); T.plus(o, boucler(b, T.n(.1)), .3); return [T.eff(T.filtre(o, 'ph', 70), -20)]; } },
    /* eau : masse sourde, remous, et des milliers de bulles : c'est la bulle qui fait l'eau */
    flot: { sr: 32000, f(T) { return [0, 1].map(c => {
      const d = 9.1, X = .6, D = d + X, o = T.buf(D), g = T.buf(D), m1 = courbe(T, d, 2.2), m2 = courbe(T, d, 7), m3 = courbe(T, d, 1.1);
      T.souffle(g, 0, D, 1, () => 1); const corps = g.slice(), ecume = g.slice(); T.filtre(g, 'pb', 130, .8); T.filtre(g, 'pb', 210, .7); T.filtre(corps, 'bp', 430, .55); T.filtre(corps, 'pb', 1100, .6); T.filtre(ecume, 'bp', 2500, .5);
      const L = T.n(d); for (let i = 0; i < o.length; i++) { const j = i % L; o[i] = g[i] * 1.7 * (.55 + .75 * m1(j)) + corps[i] * .6 * (.35 + .8 * m1(j) + .45 * m2(j)) + ecume[i] * .16 * (.3 + 1.2 * m2(j) * m3(j)); }
      const x = boucler(o, T.n(X)); for (let i = 0; i < 2600; i++) { const f = 230 * Math.pow(8, Math.pow(T.R(), 1.2)), u = T.R() * d; T.bulle(x, u, f, T.r(5, 16) / f, (.05 + .42 * Math.pow(T.R(), 4)) * Math.pow(300 / f, .4) * (.5 + .8 * m1(Math.floor(u * T.sr))), T.r(.1, .55)); } return x; }); } },
    /* bruit rose stéréo : vent, air, et grésillement */
    rose: { sr: 32000, f(T) { return [0, 1].map(() => {
      const D = 7.9, o = T.buf(D); let a = 0, b = 0, c = 0; for (let i = 0; i < o.length; i++) { const w = T.R() * 2 - 1; a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; c = .57 * c + w * 1.0526913; o[i] = (a + b + c + w * .1848) * .16; } T.filtre(o, 'ph', 60); return boucler(o, T.n(.5)); }); } },
    /* dérive : courbe lente cyclique −1..1, branchée sur des paramètres */
    derive: { sr: 8000, f(T) { const d = 19, o = T.buf(d), a = courbe(T, d, 1), b = courbe(T, d, 2.3); for (let i = 0; i < o.length; i++) o[i] = borne(((a(i) * .75 + b(i) * .25) * 2 - 1) * 1.45, -1, 1); return [o]; } },
    /* grincement bref d'axe sec : décollements successifs dans le bois et la fonte */
    grince: { sr: 32000, n: 4, f(T) { const d = T.r(.22, .34), o = T.buf(d + .08), e = T.buf(d + .08), f0 = T.r(44, 62), f1 = T.r(80, 118); for (let t = .004; t < d;) { const u = t / d, v = Math.pow(Math.sin(Math.PI * u), .8); T.choc(e, t, v * T.r(.7, 1), .0006, .35); t += 1 / ((f0 + (f1 - f0) * Math.sin(Math.PI * Math.min(1, u * .8))) * T.r(.93, 1.07)); } T.modes(o, e, [[395, .035, .9], [690, .035, 1], [1080, .028, .7], [1640, .02, .35], [2500, .012, .14]], 1, .06); return [T.fini(o, -27)]; } },
    /* réponses : pièce de pierre et bois ; salle des machines */
    piece: { ir: 1, f(T) { return salle(T, .5, .36, .0035, 5200, 14, .034); } }, halle: { ir: 1, f(T) { return salle(T, 2.1, 1.75, .013, 2600, 18, .11); } }
  };
  const salle = (T, d, t60, pre, coupe, N, etale) => {
    const v = [0, 1].map(() => {
      const o = T.buf(d), i0 = T.n(pre + .006); T.souffle(o, 0, d, 1, () => 1); let y = 0; for (let i = 0; i < o.length; i++) { const t = (i - i0) / T.sr, u = Math.max(0, t), k = 1 - Math.exp(-TAU * coupe * Math.exp(-2.2 * u / t60) / T.sr); y += k * (o[i] - y); o[i] = i < i0 ? 0 : y * Math.exp(-6.91 * u / t60) * Math.min(1, u / (etale * .7)) / Math.sqrt(k); }
      const e = T.buf(d); for (let k = 0; k < N; k++) { const u = T.R(); T.choc(e, pre + u * etale, (T.R() < .5 ? -1 : 1) * (1.3 - u) * 3.2, .00016); } T.filtre(e, 'pb', coupe * 1.1, .6); T.plus(o, e, 1); T.filtre(o, 'ph', 110, .7); for (let i = 0, z = T.n(.03); i < z; i++) o[o.length - 1 - i] *= i / z; return o; });
    const nrj = o => { const x = o.slice(); T.filtre(x, 'ph', 250); T.filtre(x, 'pb', 2200); let s = 0; for (const q of x) s += q * q; return s; }, imp = T.buf(.05); imp[9] = 1;
    const s = Math.sqrt(nrj(imp) / ((nrj(v[0]) + nrj(v[1])) / 2)); for (const o of v) for (let i = 0; i < o.length; i++) o[i] *= s; return v;
  };
  /* banque : AudioBuffer gardés d'un contexte à l'autre (un graphe reconstruit ne recalcule rien) */
  const BANQUE = {}; A.cout = {};
  const tampon = (ctx, nom, v) => {
    const fx = FX[nom], d = fx || BOUCLES[nom], sr = d.sr || (d.ir ? ctx.sampleRate : borne(ctx.sampleRate, 22050, 48000)) /* un convolueur exige la fréquence du contexte */, cle = nom + '/' + v + '/' + sr; if (BANQUE[cle]) return BANQUE[cle];
    const t0 = Date.now(); let h = 7 + v * 7919; for (const c of nom) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const T = atelier(sr, h); let x = d.f(T); if (fx) x = [T.fini(x, d.v)];
    const b = ctx.createBuffer(x.length, x[0].length, sr); x.forEach((c, i) => b.getChannelData(i).set(c)); A.cout[nom] = (A.cout[nom] || 0) + Date.now() - t0; return BANQUE[cle] = b;
  };

  /* ================= graphe ================= */
  A.build = ctx => {
    const g = { ctx }, R = alea(4242), now = () => ctx.currentTime;
    const gain = v => { const x = ctx.createGain(); x.gain.value = v; return x; };
    const filtre = (ty, f, q, dbg) => { const x = ctx.createBiquadFilter(); x.type = ty; x.frequency.value = f; if (q !== undefined) x.Q.value = q; if (dbg !== undefined) x.gain.value = dbg; return x; };
    const pan = p => { if (!ctx.createStereoPanner) return gain(1); const x = ctx.createStereoPanner(); x.pan.value = p; return x; };
    const serie = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[n.length - 1]; };

    /* paramètre lissé : au plus 20 consignes/s, la file d'événements est vidée régulièrement (valeur courante conservée) : ni clic, ni fuite sur des heures */
    const pars = new Set(), par = (p, tau, eps) => { const q = { p, tau, eps: eps || 1e-5, v: p.value, t: -1, n: 0, att: null, ta: 0 }; pars.add(q); return q; };
    const pose = (q, v, tau) => { const t = now(); if (++q.n > 40) { q.p.cancelScheduledValues(0); q.n = 1; } q.p.setTargetAtTime(v, t, Math.max(.002, tau || q.tau)); q.v = v; q.t = t; q.att = null; };
    const va = (q, v, tau) => { if (!isFinite(v)) return; if (q.att === null && Math.abs(v - q.v) <= q.eps && !(v === 0 && q.v !== 0)) return; if (q.t >= 0 && now() - q.t < .05) { q.att = v; q.ta = tau; } else pose(q, v, tau); };

    /* sortie : maître → passe-haut → écrêteur doux, strictement linéaire sous 0,7 */
    const maitre = gain(1), gm = par(maitre.gain, .03), lim = ctx.createWaveShaper(), N = 4097, cv = new Float32Array(N);
    for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 2, a = Math.abs(x); cv[i] = a <= .7 ? x : Math.sign(x) * (.7 + .27 * Math.tanh((a - .7) / .27)); } cv[N - 1 >> 1] = 0; lim.curve = cv;
    serie(maitre, filtre('highpass', 34, .7), gain(.5), lim, ctx.destination); g.sortie = lim;
    const reverb = (nom, v) => { const e = gain(1), c = ctx.createConvolver(); c.normalize = false; c.buffer = tampon(ctx, nom, 0); serie(e, c, gain(v), maitre); return e; };
    let piece = null, halle = null; const envoi = k => k === 'p' ? piece || (piece = reverb('piece', 1)) : halle || (halle = reverb('halle', 1));
    const lits = gain(1); lits.connect(maitre);
    /* bus des effets : remplacé à chaque silence, l'ancien s'éteint */
    let bus; const nouveauBus = () => { const o = { sec: gain(1), p: gain(1), s: gain(1), lie: {} }; o.sec.connect(maitre); return o; }; bus = nouveauBus();
    const vers = (b, k) => { if (!b.lie[k]) { b.lie[k] = 1; b[k].connect(envoi(k)); } return b[k]; };

    const source = (nom, v, boucle, taux) => { const s = ctx.createBufferSource(); s.buffer = tampon(ctx, nom, v || 0); s.loop = !!boucle; s.playbackRate.value = taux || 1; return s; };
    const osc = (f, onde) => { const o = ctx.createOscillator(); if (onde) o.setPeriodicWave(onde); o.frequency.value = f; return o; };
    const onde = a => ctx.createPeriodicWave(new Float32Array(a.length), new Float32Array(a), { disableNormalization: true });

    /* ---------- couches continues : créées au réveil, détruites après « repos » s de consigne nulle ---------- */
    const couches = {}; const couche = (nom, creer) => {
      const c = couches[nom] = { n: null, calme: 0, actif: false, verrou: false, gele: 0, der: null, pars: [] };
      c.eveil = () => { if (!c.n) { const tous = [...pars]; c.n = creer(); c.n.sortie.connect(lits); c.pars = [...pars].filter(q => !tous.includes(q)); c.n.src.forEach(s => { if (!s.parti) { s.parti = 1; s.start(now(), s.dep || 0); } }); } c.calme = 0; return c.n; };
      c.fin = () => { if (!c.n) return; for (const s of c.n.src) { try { s.stop(); } catch (e) { } s.disconnect(); } c.n.sortie.disconnect(); for (const q of c.pars) pars.delete(q); c.n = null; };
      /* renvoie true si la couche doit sonner ; après un silence, il faut repasser par zéro pour la réentendre */
      c.veut = oui => { if (!oui) c.verrou = false; c.actif = oui && !c.verrou; return c.actif; };
      return c;
    };

    /* --- ronronnement : harmoniques de 2f (100, 200, 300, 400, 600… octaves et quintes) + témoin fixe à 400 Hz : 8f contre 400 = battement de 8·|f−50| --- */
    const RON = [[2, .34, .34, 0], [4, .44, .46, 0], [6, .4, .5, 1], [8, .6, .7, 0], [12, .16, .32, 2], [16, .03, .1, 1], [10, .015, .17, 2], [14, 0, .1, 1], [18, 0, .05, 2]];
    const ronron = couche('ronron', () => {
      const s = gain(0), pb = filtre('lowpass', 1500, .4), gr = [gain(1), gain(1), gain(1)], src = [], V = []; gr[0].connect(pb); serie(gr[1], pan(-.28), pb); serie(gr[2], pan(.28), pb); pb.connect(s);
      for (const [k, , , c] of RON) { const o = osc(50 * k), a = gain(0); serie(o, a, gr[c]); src.push(o); V.push({ f: par(o.frequency, .16, k * 5e-5), a: par(a.gain, .5, 5e-4), k }); }
      const t = osc(400), ta = gain(0); serie(t, ta, gr[0]); src.push(t);
      /* respiration très lente de chaque côté : le son reste vivant sans imiter un battement */
      for (const [f, d, q] of [[.043, .05, 0], [.061, .1, 1], [.079, .1, 2]]) { const o = osc(f), a = gain(d); o.connect(a); a.connect(gr[q].gain); src.push(o); }
      const air = source('rose', 0, true); air.dep = R() * 6; const aa = gain(0); serie(air, filtre('bandpass', 620, .45), aa, s); src.push(air);
      /* effluves : souffle haché à 2f, seulement en surcharge */
      const ef = source('rose', 0, true, 1.13); ef.dep = R() * 6; const h = gain(.5), m = osc(100), md = gain(.5), ea = gain(0); m.connect(md); md.connect(h.gain); serie(ef, filtre('bandpass', 2900, .8), h, ea, s); src.push(ef, m);
      return { sortie: s, src, V, g: par(s.gain, .35, 1e-5), t: par(ta.gain, .25, 1e-3), air: par(aa.gain, .6, 1e-3), ef: par(ea.gain, .4, 1e-3), fm: par(m.frequency, .2, .01), pb: par(pb.frequency, .4, 5) };
    });
    const regleRonron = (o, tau) => {
      const n = ronron.eveil(), f = o.f, c = o.charge, ec = Math.abs(f - 50), bas = Math.pow(borne(50 / Math.max(f, 5), 1, 3), .8), ref = doux(ec, .0015, .012) / (1 + Math.pow(ec / 1.6, 2));
      for (let i = 0; i < n.V.length; i++) { const q = n.V[i], r = RON[i], m = borne(c, 0, 1.2); va(q.f, q.k * f, tau); va(q.a, Math.max(0, r[1] + (r[2] - r[1]) * Math.pow(m, 1.3)) * (q.k > 4 ? bas : 1)); }
      va(n.t, .34 * (.86 + .14 * c) * ref); va(n.air, 1.1 * o.amb); va(n.ef, .9 * doux(c, .85, 1.2)); va(n.fm, 2 * f); va(n.pb, 1150 + 750 * c);
      va(n.g, dB(-34.6 + 3.2 * borne(c, 0, 1.2)) * doux(f, 3, 32), tau);
    };
    g.ronron = o => {
      o = o || {}; const e = ronron.der || (ronron.der = {}); e.f = borne(nb(o.f, 50), 0, 120); e.charge = borne(nb(o.charge, .5), 0, 1.2); e.amb = borne(nb(o.amb, .3), 0, 1); e.on = o.on === undefined ? true : !!o.on;
      const oui = ronron.veut(e.on && e.f > 1); if (!oui) ronron.gele = 0; if (ronron.gele > 0) return; if (oui) regleRonron(e, ronron.doux > 0 ? 1.1 : 0); else if (ronron.n) va(ronron.n.g, 0);
    };

    /* --- manivelle : boucle d'engrenage lue à la cadence v, à travers le corps fixe du bâti ; collecteur de la dynamo ; un axe qui grince --- */
    const mani = couche('manivelle', () => {
      const s = gain(0), e = source('tours', 0, true), src = [e]; e.dep = R() * 3.9; const corps = filtre('highpass', 105, .7); serie(e, corps);
      for (const [f, q, a] of [[232, 2.6, .72], [515, 4, 1.2], [1180, 4.5, .85], [2350, 3.5, .34]]) serie(corps, filtre('bandpass', f, q), gain(a), s); serie(corps, filtre('lowpass', 1900, .5), gain(.14), s);
      const d = osc(20, onde([0, .5, .42, .26, .16, .08, .05])), dg = gain(0), am = osc(1), ad = gain(.3), h = gain(.7), fl = source('derive', 0, true, 9), fd = gain(22); am.connect(ad); ad.connect(h.gain); fl.connect(fd); fd.connect(d.detune); serie(d, h, filtre('lowpass', 900, .5), dg, s);
      const bal = source('rose', 0, true, 1.2); bal.dep = R() * 6; serie(bal, filtre('bandpass', 1500, .7), h, gain(.12), s); src.push(d, am, fl, bal);
      serie(s, gain(.28), envoi('p'));
      return { sortie: s, src, g: par(s.gain, .09, 1e-4), taux: par(e.playbackRate, .08, 2e-3), fd: par(d.frequency, .2, .1), ga: par(dg.gain, .2, 1e-3), fa: par(am.frequency, .2, .01) };
    });
    let angle = 0, vMan = 0, grinceA = .16;
    g.manivelle = v => {
      v = borne(Math.abs(nb(v, 0)), 0, 4); mani.der = v; const oui = mani.veut(v > .015); vMan = oui ? v : 0;
      if (!oui) { if (mani.n) va(mani.n.g, 0, .12); return; }
      const n = mani.eveil(); va(n.taux, Math.max(.03, v)); va(n.fd, 184 * v); va(n.fa, 6.5 * v); va(n.ga, .011 * Math.pow(borne(v / 2, .1, 1.3), .7)); va(n.g, .36 * Math.pow(Math.min(v, 3.2), .28) * doux(v, .01, .3));
    };
    const majManivelle = dt => {
      if (!(vMan > 0)) return; angle += vMan * dt; if (angle < grinceA) return; angle -= Math.floor(angle); const suite = grinceA < .5 ? .66 : 1.16; grinceA = suite > 1 ? suite - 1 : suite; if (angle > grinceA) angle = 0; grinceA += R() * .05 - .025;
      if (R() < (vMan > 1.7 ? .35 : .8)) jouer(tampon(ctx, 'grince', Math.floor(R() * 4)), (suite > 1 ? .55 : 1) * (.5 + .5 * R()) * Math.min(1, vMan * 1.6), (.86 + .13 * vMan) * (.96 + .08 * R()), .12, .2, 0);
    };

    /* --- eau : la masse d'abord, puis le corps, puis l'écume --- */
    const eau = couche('eau', () => { const e = source('flot', 0, true), s = gain(0), g2 = gain(.6), l = filtre('lowpass', 400, .5), b = filtre('lowshelf', 160, undefined, 2); e.dep = R() * 8; const d = source('derive', 0, true, .7), da = gain(.09); serie(d, da); da.connect(g2.gain); serie(e, l, b, g2, s); return { sortie: s, src: [e, d], g: par(s.gain, .5, 1e-5), l: par(l.frequency, .5, 4), t: par(e.playbackRate, .8, 2e-3) }; });
    g.eau = v => { v = borne(nb(v, 0), 0, 1); eau.der = v; if (!eau.veut(v > .002)) { if (eau.n) va(eau.n.g, 0, .7); return; } const n = eau.eveil(); va(n.g, .8 * Math.pow(v, .75)); va(n.l, 260 + 5200 * v * v); va(n.t, .82 + .2 * v); };

    /* --- vent : deux souffles errants, filtre étroit à peine chanteur --- */
    const vent = couche('vent', () => {
      const s = gain(0), a = source('rose', 0, true), b = source('rose', 0, true, .91); a.dep = R() * 6; b.dep = R() * 6; const f1 = filtre('bandpass', 210, .8), f2 = filtre('bandpass', 560, 7), g1 = gain(1), g2 = gain(1.6), d1 = source('derive', 0, true, .55), d2 = source('derive', 0, true, .83), src = [a, b, d1, d2]; d1.dep = R() * 18; d2.dep = R() * 18;
      const brancher = (d, v, p) => { const x = gain(v); d.connect(x); x.connect(p); return x; }; brancher(d1, .72, g1.gain); brancher(d1, 85, f1.frequency); brancher(d2, 240, f2.frequency); brancher(d2, 1.25, g2.gain); brancher(d1, .3, g2.gain); serie(a, f1, g1, s); serie(b, f2, g2, s); serie(a, filtre('highpass', 1800, .4), filtre('lowpass', 4200, .4), gain(.055), g1);
      return { sortie: s, src, g: par(s.gain, .9, 1e-5), f1: par(f1.frequency, 1, 1), f2: par(f2.frequency, 1, 1) }; });
    g.vent = v => { v = borne(nb(v, 0), 0, 1); vent.der = v; if (!vent.veut(v > .002)) { if (vent.n) va(vent.n.g, 0, 1.1); return; } const n = vent.eveil(); va(n.g, .34 * Math.pow(v, .85)); va(n.f1, 170 + 170 * v); va(n.f2, 430 + 260 * v); };

    /* --- nappe (acte IV) : n voix sur 50·k, chacune doublée ; la cohérence r ramène tout sur l'accord exact --- */
    const VOIX = [[4, 1, 0], [6, .8, -.4], [8, .72, .4], [2, .9, 0], [12, .4, .6], [3, .7, -.2], [16, .24, -.6], [10, .4, .25], [24, .12, .7], [5, .42, -.5], [20, .13, .5], [9, .22, -.7]];
    const nappe = couche('nappe', () => {
      const s = gain(0), l = filtre('lowpass', 900, .3), src = [], V = [], o4 = onde([0, 1, .16, .05, .02]); serie(l, s); const d = source('derive', 0, true, 1), dd = source('derive', 0, true, 1.7); dd.dep = 7; src.push(d, dd); const trem = [gain(.1), gain(-.1)]; d.connect(trem[0]); dd.connect(trem[1]);
      VOIX.forEach(([k, a, p], i) => { const x = osc(50 * k, o4), y = osc(50 * k, o4), gx = gain(0), gy = gain(0), gv = gain(1), po = pan(p); x.connect(gx); y.connect(gy); gx.connect(gv); gy.connect(gv); trem[i & 1].connect(gv.gain); serie(gv, po, l); src.push(x, y); V.push({ k, a, e: (i & 1 ? 1 : -1) * (.6 + .4 * R()), w: 0, fx: par(x.frequency, .6, k * .002), fy: par(y.frequency, .6, k * .002), gx: par(gx.gain, .8, 1e-3), gy: par(gy.gain, .8, 1e-3) }); });
      serie(s, gain(.55), envoi('s')); return { sortie: s, src, V, tr: [par(trem[0].gain, .8, 2e-3), par(trem[1].gain, .8, 2e-3)], g: par(s.gain, .9, 1e-5), l: par(l.frequency, .9, 4) };
    });
    let derT = 0; const regleNappe = (e, tau) => {
      const n = nappe.eveil(), r = e.r, s = Math.pow(1 - r, 1.25) * .013; let som = 0; n.V.forEach((q, i) => { const a = q.a * borne(e.n - i, 0, 1); som += a * a; va(q.fx, 50 * q.k * (1 + s * (q.e + q.w)), tau); va(q.fy, 50 * q.k * (1 - s * (q.e * .7 - q.w)), tau); va(q.gx, a); va(q.gy, a * .9 * (1 - Math.pow(r, 8))); });
      va(n.tr[0], .05 + .3 * (1 - r)); va(n.tr[1], -.05 - .3 * (1 - r)); va(n.l, 650 + 1500 * r * r + 40 * e.n); va(n.g, .031 / Math.sqrt(Math.max(.2, som)) * (.75 + .03 * Math.min(e.n, 12)));
    };
    g.nappe = o => { o = o || {}; const e = nappe.der || (nappe.der = {}); e.n = borne(nb(o.n, 6), 0, 12); e.r = borne(nb(o.r, 1), 0, 1); const oui = nappe.veut(e.n > .01); if (!oui) nappe.gele = 0; if (nappe.gele > 0) return; if (oui) regleNappe(e); else if (nappe.n) va(nappe.n.g, 0); };

    /* ---------- effets ---------- */
    const voix = [], der = {}, tour = {}, lasse = {};
    const jouer = (buf, v, taux, p, ep, es) => {
      const s = ctx.createBufferSource(), a = gain(v), q = pan(p || 0), b = bus; s.buffer = buf; s.playbackRate.value = taux || 1; serie(s, a, q, b.sec); if (ep) serie(a, gain(ep), vers(b, 'p')); if (es) serie(a, gain(es), vers(b, 's'));
      const x = { s, a, t: now() }; voix.push(x); s.onended = () => { const i = voix.indexOf(x); if (i >= 0) voix.splice(i, 1); s.disconnect(); a.disconnect(); q.disconnect(); }; s.start(now());
      if (voix.length > 22) { const v0 = voix.shift(); v0.a.gain.setTargetAtTime(0, now(), .01); try { v0.s.stop(now() + .08); } catch (e) { } }
      return x;
    };
    g.fx = nom => {
      const d = FX[nom]; if (!d) return false; const t = now(), e = t - (der[nom] === undefined ? -9 : der[nom]); if (e < (d.i || .05)) return false; der[nom] = t;
      /* répété, un effet s'efface un peu : quatre cents disjoncteurs en une minute restent supportables */
      const l = lasse[nom] = (lasse[nom] || 0) * Math.exp(-e / .7) + 1;
      const n = d.n || 1, k = tour[nom] = ((tour[nom] === undefined ? -1 : tour[nom]) + 1 + (n > 2 ? Math.floor(R() * (n - 1)) : 0)) % n; /* jamais deux fois la même variante de suite */
      jouer(tampon(ctx, nom, k), Math.max(.36, 1 - .13 * (l - 1)), 1 + (R() * 2 - 1) * (d.h || 0), (R() * 2 - 1) * .1, d.p, d.s);
      if (nom === 'noir') { for (const c of [ronron, nappe]) if (c.n) { c.gele = 6.5; pose(c.n.g, 0, .55); for (const q of c.n.V) for (const z of [q.f, q.fx, q.fy]) if (z) pose(z, 5 * q.k, 1.25); } }
      return true;
    };

    /* ---------- fondu total : couches et queues d'effets ; les effets demandés ensuite s'entendent ---------- */
    g.silence = s => {
      s = Math.max(.04, nb(s, 2)); const v = bus, tau = s / 5; for (const k of ['sec', 'p', 's']) v[k].gain.setTargetAtTime(0, now(), tau); bus = nouveauBus(); aFermer.push({ b: v, t: s * 1.6 + .2 });
      for (const k in couches) { const c = couches[k]; if (c.actif) c.verrou = true; c.actif = false; c.gele = 0; if (c.n) { pose(c.n.g, 0, tau); c.calme = -s; } } vMan = 0;
    };
    const aFermer = [];
    g.reveil = () => { for (const k in couches) couches[k].verrou = couches[k].gele = 0; g.rejouer(); };
    g.rejouer = () => { for (const k of ['ronron', 'manivelle', 'eau', 'vent', 'nappe']) if (couches[k].der !== null) g[k](couches[k].der); };

    /* ---------- cadence ---------- */
    g.maj = dt => {
      const t = now(); dt = borne(nb(dt, .016), 0, .5); for (const q of pars) if (q.att !== null && t - q.t >= .05) pose(q, q.att, q.ta);
      majManivelle(dt); if (ronron.doux > 0) ronron.doux -= dt;
      for (const k in couches) { const c = couches[k]; if (c.gele > 0 && (c.gele -= dt) <= 0) { c.gele = 0; c.doux = 3; if (c.actif) g[k](c.der); } if (c.n) { if (c.actif && !c.gele) c.calme = 0; else if ((c.calme += dt) > (c.gele ? 99 : 7)) c.fin(); } }
      if (nappe.n && nappe.actif && !nappe.gele && (derT -= dt) < 0) { derT = .9; for (const q of nappe.n.V) q.w = borne(q.w * .6 + (R() * 2 - 1) * .55, -1, 1); regleNappe(nappe.der, .9); }
      for (let i = aFermer.length; i--;) if ((aFermer[i].t -= dt) < 0) { const b = aFermer[i].b; b.sec.disconnect(); b.p.disconnect(); b.s.disconnect(); aFermer.splice(i, 1); }
    };
    g.volume = (v, tau) => va(gm, v, tau);
    g.infos = () => ({ etat: ctx.state, t: ctx.currentTime, sr: ctx.sampleRate, voix: voix.length, couches: Object.keys(couches).filter(k => couches[k].n), pars: pars.size });
    g.fermer = () => { for (const k in couches) couches[k].fin(); maitre.disconnect(); };
    return g;
  };

  /* ================= contexte réel : déblocage, reprise, reconstruction (iOS) ================= */
  let ctx = null, g = null, on = true, vol = 1, force = false, demande = false, essai = 0, aRefaire = false, garde = 0, dernT = -1, fileT = 0, tRes = -1e9; const etat = {};
  const cible = () => on ? vol * vol : 0, vivant = c => c && c.state !== 'closed';
  const muet = p => { if (p && p.catch) p.catch(() => { }); };
  const session = () => { try { if (navigator.audioSession) navigator.audioSession.type = force ? 'playback' : 'ambient'; } catch (e) { } };
  const relance = () => { if (!vivant(ctx) || !on) return; tRes = Date.now(); try { muet(ctx.resume()); } catch (e) { } };
  const monter = () => {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return false; session();
    const v = ctx, vg = g; try { ctx = new C({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new C(); } catch (x) { ctx = v; return false; } }
    if (vg) { try { vg.fermer(); } catch (e) { } } if (vivant(v)) { try { muet(v.close()); } catch (e) { } }
    g = A.build(ctx); g.volume(cible(), .002); dernT = -1; for (const k in etat) g[k](etat[k]);
    try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) { }
    relance(); preparer(); return true;
  };
  /* calcul des tampons en tâche de fond, un par un ; d'abord ce qui sert dans la première minute */
  const ORDRE = ['loquet', 'tours', 'grince', 'piece', 'clic', 'rose', 'papier', 'plume', 'cle', 'tampon', 'pose', 'achat'];
  const preparer = (c0, noms) => {
    clearTimeout(fileT); const L = []; for (const k of noms || new Set([...ORDRE, ...A.noms, 'derive', 'halle', 'flot'])) { const n = (FX[k] || BOUCLES[k]).n || 1; for (let i = 0; i < n; i++) L.push([k, i]); }
    let i = 0; const pas = () => { const c = c0 || ctx; if (!vivant(c) || i >= L.length) return; const [k, v] = L[i++]; try { tampon(c, k, v); } catch (e) { } fileT = setTimeout(pas, 45); }; fileT = setTimeout(pas, 60);
  };

  /* avant tout geste : les premiers sons sont déjà calculés (à 48 kHz, la fréquence des iPhone), le premier toucher ne coûte rien */
  if (typeof document !== 'undefined' && globalThis.OfflineAudioContext) setTimeout(() => { if (!ctx) try { preparer(new OfflineAudioContext(1, 128, 48000), ['loquet', 'piece', 'tours', 'grince', 'rose', 'derive', 'clic']); } catch (e) { } }, 350);

  /* A.init() : dans le premier geste (click ou touchend) */
  A.init = () => { demande = true; if (!on) return false; if (!vivant(ctx)) { if (!monter()) return false; brancher(); } else relance(); return true; };
  /* tant que le contexte n'est pas « running », chaque fin de toucher retente */
  let branche = false; const brancher = () => {
    if (branche || typeof document === 'undefined') return; branche = true;
    const geste = () => { if (!demande || !on) return; if (!vivant(ctx) || aRefaire) { aRefaire = false; monter(); return; } if (ctx.state !== 'running') reprise(true); };
    for (const k of ['touchend', 'click', 'keydown']) document.addEventListener(k, geste, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { essai++; if (vivant(ctx)) try { muet(ctx.suspend()); } catch (e) { } } else A.reprise(); });
    globalThis.addEventListener('pageshow', () => A.reprise());
  };
  /* retour d'arrière-plan : resume ; si l'horloge n'avance pas en 300 ms, suspend + resume ; sinon le graphe est refait (tout de suite, et le prochain toucher le débloque) */
  A.reprise = () => reprise(false);
  const reprise = geste => {
    if (!demande || !on) return; if (!vivant(ctx)) { aRefaire = true; return; } const id = ++essai; let t0 = ctx.currentTime; relance();
    const avance = () => vivant(ctx) && ctx.state === 'running' && ctx.currentTime > t0 + .02, encore = () => id === essai && on && !(typeof document !== 'undefined' && document.hidden);
    setTimeout(() => { if (!encore() || avance()) return; t0 = ctx.currentTime; const suite = () => { if (encore()) relance(); }; try { const p = ctx.suspend(); if (p && p.then) p.then(suite, suite); else suite(); } catch (e) { suite(); }
      setTimeout(() => { if (!encore() || avance()) return; if (ctx.state === 'running') monter(); else aRefaire = geste; }, 420); }, 300);
  };

  Object.defineProperty(A, 'on', { enumerable: true, get: () => on, set: v => { v = !!v; if (v === on) return; on = v; if (!on) { if (g) g.volume(0, .02); const id = ++essai; setTimeout(() => { if (id === essai && !on && vivant(ctx)) try { muet(ctx.suspend()); } catch (e) { } }, 250); } else if (demande) { if (!vivant(ctx)) A.init(); else { g.volume(cible(), .06); for (const k in etat) g[k](etat[k]); A.reprise(); } } } });
  Object.defineProperty(A, 'vol', { enumerable: true, get: () => vol, set: v => { vol = borne(nb(v, 1), 0, 1); if (g && on) g.volume(cible(), .03); } });
  /* A.force = true : le son passe même en mode silencieux (réglage « Son même en mode silencieux ») */
  Object.defineProperty(A, 'force', { enumerable: true, get: () => force, set: v => { force = !!v; if (demande) session(); } });

  A.maj = dt => {
    if (!g || !on) return; g.maj(dt); garde += nb(dt, 0); if (garde < 1.5) return; garde = 0;
    if (ctx.state === 'running') { if (dernT === ctx.currentTime && Date.now() - tRes > 3000) A.reprise(); dernT = ctx.currentTime; } else dernT = -1;
  };
  A.fx = nom => { if (!g || !on || !vivant(ctx)) return false; if (ctx.state !== 'running' && Date.now() - tRes > 500) return false; return g.fx(nom); };
  const relais = (k, copie) => { A[k] = x => { etat[k] = copie ? Object.assign(etat[k] || {}, x) : x; if (g && on) g[k](etat[k]); }; };
  relais('manivelle'); relais('eau'); relais('vent'); relais('ronron', true); relais('nappe', true);
  /* prise de mesure : nœud de sortie (pour un AnalyserNode), null si rien ne tourne */
  Object.defineProperty(A, 'sortie', { get: () => g && g.sortie });
  A.silence = s => { if (g) g.silence(s); };
  A.reveil = () => { if (g) g.reveil(); };
  A.etat = () => g ? g.infos() : { etat: demande ? 'éteint' : 'attente', couches: [], voix: 0 };
})();
