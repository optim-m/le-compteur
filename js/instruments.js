/* Instruments — les objets que l'on touche et que l'on lit : compteur, manivelle, voltmètre, vanne, lampes de phase… Aucun accès à G. */
(function () {
  'use strict';
  const M = globalThis.M = { calme: false };
  const moi = document.currentScript && document.currentScript.src || '';
  M.base = /\/js\/[^/]*$/.test(moi) ? moi.replace(/js\/[^/]*$/, 'img/') : 'img/';   /* dossier des images, modifiable avant la première fabrique */

  /* ---------- outils ---------- */
  const PI = Math.PI, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lisse = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const fini = (x, d) => typeof x === 'number' && isFinite(x) ? x : d, mod = (x, n) => ((x % n) + n) % n;
  const calme = () => M.calme || !!(globalThis.V && globalThis.V.calme);
  const dpr = m => Math.min(m || 3, Math.max(1, globalThis.devicePixelRatio || 1));
  const mk = (tag, cls, par) => { const e = document.createElement(tag); if (cls) e.className = cls; if (par) par.appendChild(e); return e; };
  const pose = (e, x, y, w, h) => { const s = e.style; s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; s.height = h + 'px'; return e; };
  const image = (nom, par) => { const i = mk('img', '', par); i.alt = ''; i.draggable = false; i.decoding = 'async'; i.src = M.base + nom; return i; };
  const toile = (w, h, par, d) => { const c = mk('canvas', '', par); d = d || dpr(); c.width = Math.max(1, Math.round(w * d)); c.height = Math.max(1, Math.round(h * d)); c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(d, d); return { c, g, d, w, h }; };
  const vider = c => { if (c) { c.width = c.height = 0; } };           /* rend la mémoire tout de suite (WebKit) */
  const muet = e => { e.addEventListener('contextmenu', v => v.preventDefault()); e.addEventListener('dragstart', v => v.preventDefault()); };
  /* dessine maintenant, puis encore quand les polices sont là */
  const police = (fonts, f) => { f(); const F = document.fonts; if (!F || !F.load || fonts.every(x => { try { return F.check(x, '0'); } catch (e) { return true; } })) return; Promise.all(fonts.map(x => F.load(x, '0A').catch(() => 0))).then(f, f); };
  /* appelle cb(w, h) maintenant et à chaque changement de taille du conteneur */
  const mesure = (el, cb) => {
    let w = -1, h = -1; const f = () => { const a = el.clientWidth, b = el.clientHeight; if (a === w && b === h) return; w = a; h = b; if (a > 0) cb(a, b); };
    f(); if (globalThis.ResizeObserver) { const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }
    globalThis.addEventListener('resize', f); return () => globalThis.removeEventListener('resize', f);
  };
  /* une seule boucle, qui s'arrête quand plus rien ne bouge ; une fonction qui rend false se retire */
  const actifs = new Set(); let raf = 0, t0 = 0;
  const tic = now => {
    raf = 0; const dt = clamp((now - t0) / 1000, .001, .1); t0 = now;
    for (const f of [...actifs]) { let r = false; try { r = f(dt, now); } catch (e) { if (!M.err) { M.err = e; console.error(e); } } if (r === false) actifs.delete(f); }
    if (actifs.size) raf = requestAnimationFrame(tic);
  };
  const anime = f => { actifs.add(f); if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(tic); } };
  /* hasard reproductible : les mêmes rouleaux ont toujours les mêmes éraflures */
  const alea = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const espace = (g, s, x, y, e) => { /* texte interlettré centré (letterSpacing absent des vieux canvas) */
    let w = 0; for (const c of s) w += g.measureText(c).width + e; w -= e; let q = x - w / 2; const a = g.textAlign; g.textAlign = 'left'; for (const c of s) { g.fillText(c, q, y); q += g.measureText(c).width + e; } g.textAlign = a; return w;
  };

  /* ---------- unités ---------- */
  const UN = ['Wh', 'kWh', 'MWh', 'GWh', 'TWh', 'PWh', 'EWh', 'ZWh', 'YWh', 'RWh', 'QWh'], PRE = ['', 'KILO', 'MÉGA', 'GIGA', 'TÉRA', 'PÉTA', 'EXA', 'ZETTA', 'YOTTA', 'RONNA', 'QUETTA'];
  const NN = '\u202F', NB = '\u00A0';
  const milliers = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, NN);
  const P10 = []; for (let i = 0; i <= 10; i++) P10.push(Math.pow(10, 3 * i));
  /* plus petite unité dans laquelle la valeur tient sur 9 rouleaux ; on ne redescend qu'avec de la marge */
  const calibre = (wh, k0) => { let k = 0; while (k < 10 && wh / P10[k] >= 1e9) k++; if (k0 > k && wh / P10[k0] >= 9e5) return k0; return k; };
  const rond125 = x => { if (!(x > 0)) return 1; const n = Math.pow(10, Math.floor(Math.log10(x))), m = x / n; return n * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); };
  const energie = c => { const i = clamp(Math.floor(Math.log10(c) / 3 + 1e-9), 0, 10), v = c / P10[i]; return String(+v.toPrecision(3)).replace('.', ',') + NB + UN[i]; };

  /* ---------- géométrie des boîtiers (rendus ortho : 1 unité = 100 px d'image, repère centré, y vers le haut) ---------- */
  const GEO = {
    compteur: { cls: 'ins-c', img: 'ins_compteur.jpg', W: 11.7, H: 4.7, x0: -4.475, pas: 8.95 / 9, larg: .85, y: .62, h: 1.12, cad: [-4.475, 8.95], pitch: 1.03, font: '700 100px OST', haut: .755, lmax: .64, encre: '#17120d', encreR: '#f3e6c8', usure: .42,
      pl: { img: 'ins_plaque_c.webp', x: 0, y: -.395, w: 4.9, h: .85, dy: .40, ink: '#1a1613' }, fente: { x: 0, y: -1.02, w: 8.6, h: .40 } },
    console: { cls: 'ins-k', img: 'ins_console.jpg', W: 11.7, H: 5.2, x0: -5.45, pas: 7 / 9, larg: .675, y: .72, h: 1.16, cad: [-5.45, 7], pitch: 1.05, font: '700 100px B612', haut: .70, lmax: .50, encre: '#ece4cf', encreR: '#f4ead2', usure: .3,
      pl: { img: 'ins_plaque_k.webp', x: -1.95, y: -.42, w: 4.4, h: .85, dy: .40, ink: '#e6e1d2' }, trou: { x: 3.78, y: .10, r: 1.63 }, voy: { x: -5, pas: 1.02, y: -1.22, r: .52, ox: -5.5, oy: -.62, w: 7, h: 1.2 } }
  };

  /* grain partagé (128²) : usure de l'encre */
  let grain = null;
  const leGrain = () => {
    if (grain) return grain; const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n), r = alea(77);
    for (let i = 0; i < n * n; i++) { const v = r(); d.data[i * 4 + 3] = v > .985 ? 170 : v > .93 ? 60 : v * 26; } g.putImageData(d, 0, 0); return grain = c;
  };
  /* bande d'un rouleau : 12 cases (9, 0…9, 0) ; chaque rouleau a ses défauts d'impression */
  const bande = (G, i, wd, pd, d) => {
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(wd)); c.height = Math.round(pd * 12); const g = c.getContext('2d'), r = alea(1009 * (i + 3)), enc = i === 0 ? G.encreR : G.encre;
    g.font = G.font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText('8'), asc = m.actualBoundingBoxAscent || 70, ref = m.width || 60;
    const ux = wd / G.larg, sy = G.haut * ux / asc, sx = Math.min(sy, G.lmax * ux / ref);
    const dx = (r() - .5) * .022 * ux, biais = (r() - .5) * .014;
    g.fillStyle = enc;
    for (let k = 0; k < 12; k++) {
      const n = (k + 9) % 10, q = alea(97 * n + 13 * i + 5); g.setTransform(sx, biais, 0, sy, wd / 2 + dx + (q() - .5) * .012 * ux, (k + .5) * pd + G.haut * ux / 2 + (q() - .5) * .014 * ux);
      g.globalAlpha = .93 + q() * .07; g.fillText(String(n), 0, 0);
    }
    /* usure : piqûres et éraflures dans le sens de la rotation */
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = G.usure; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.createPattern(leGrain(), 'repeat'); { const ox = Math.floor(r() * 128), oy = Math.floor(r() * 128); g.translate(-ox, -oy); g.fillRect(0, 0, c.width + 128, c.height + 128); g.setTransform(1, 0, 0, 1, 0, 0); }
    for (let k = 0; k < 7; k++) { g.globalAlpha = .10 + r() * .20; g.fillStyle = '#000'; g.fillRect(r() * wd, r() * c.height, Math.max(.6, d * .3), pd * (.2 + r() * .9)); }
    g.globalCompositeOperation = 'source-over';
    /* traces de doigts et raccord de la bande entre 9 et 0 */
    const salete = G.cls === 'ins-c' ? '70,48,22' : '150,146,136';
    for (let k = 0; k < 16; k++) { g.globalAlpha = .05 + r() * .09; g.fillStyle = 'rgb(' + salete + ')'; const w = (.02 + r() * .05) * ux; g.beginPath(); g.ellipse(r() * wd, r() * c.height, w, w * (.6 + r()), 0, 0, 7); g.fill(); }
    g.globalAlpha = .22; g.fillStyle = 'rgb(' + salete + ')'; g.fillRect(0, pd - d * .3, wd, Math.max(1, d * .4)); g.fillRect(0, pd * 11 - d * .3, wd, Math.max(1, d * .4)); g.globalAlpha = 1; return c;
  };
  /* rouleau lancé : moyenne exacte de la bande sur un tour, colonne par colonne */
  const floue = (src, pd) => {
    const w = src.width, h = Math.round(pd * 10), D = src.getContext('2d').getImageData(0, Math.round(pd), w, h).data, c = document.createElement('canvas'); c.width = w; c.height = 2; const g = c.getContext('2d'), o = g.createImageData(w, 2);
    for (let x = 0; x < w; x++) { let R = 0, V = 0, B = 0, A = 0; for (let y = 0; y < h; y += 2) { const i = (y * w + x) * 4, a = D[i + 3]; R += D[i] * a; V += D[i + 1] * a; B += D[i + 2] * a; A += a; }
      const n = Math.ceil(h / 2); for (let y = 0; y < 2; y++) { const i = (y * w + x) * 4; if (A) { o.data[i] = R / A; o.data[i + 1] = V / A; o.data[i + 2] = B / A; } o.data[i + 3] = A / n; } }
    g.putImageData(o, 0, 0); return c;
  };

  /* ================= COMPTEUR ================= */
  M.compteur = el => {
    const N = 9, st = { wh: 0, tps: 0, aff: 0, age: 9, vu: false, k: 0, mode: 'compteur', w: 0, auto: true, C: 1, haut: 0, bas: 0 };
    const rac = mk('div', 'ins', el), trou = mk('div', 'ins-trou'), dl = new Float64Array(N), d0 = new Float64Array(N), td = new Float64Array(N), Td = new Float64Array(N), pos = new Float64Array(N).fill(-1), ecr = new Float64Array(N).fill(-1), flo = new Float64Array(N).fill(-1);
    let R = null, G = null, rate = 0, om = 0, ph = .02, tourne = false, forc = null;
    trou.setAttribute('aria-hidden', 'true');

    /* position d'un rouleau (0..10) pour un compte c : les rouleaux d'ordre supérieur basculent quand le précédent finit son tour */
    const base = (i, c) => {
      if (i === 0) return c % 10; const p = Math.pow(10, i), q = c / p, f = Math.floor(q + 1e-12), reste = (f + 1) * p - c;
      const W = Math.min(p, Math.max(1, rate * .14)); let x = clamp(1 - reste / W, 0, 1); x = x * x * (3 - 2 * x); return (f % 10) + x;
    };
    const compte = () => { const c = st.aff / P10[st.k]; return c >= 1e9 ? c % 1e9 : Math.max(0, c); };

    /* --- boîtiers --- */
    const boitier = () => {
      const w = st.w, u = w / G.W, h = Math.round(G.H * u * 10) / 10, D = dpr(); rac.className = 'ins ' + G.cls; rac.style.width = w + 'px'; rac.style.height = h + 'px';
      const b = mk('div', 'ins-boite', rac); b.style.width = w + 'px'; b.style.height = h + 'px'; b.style.backgroundImage = 'url("' + M.base + G.img + '")';
      const X = x => (x + G.W / 2) * u, Y = y => (G.H / 2 - y) * u; R = { b, u, h, X, Y, fen: [], ban: [], flo: [] };
      /* fenêtres calées au pixel physique */
      const q = x => Math.round(x * D) / D, y0 = q(Y(G.y + G.h / 2)), hf = q(Y(G.y - G.h / 2)) - y0, pitch = G.pitch * u; R.hf = hf; R.pitch = pitch;
      for (let i = 0; i < N; i++) { const cx = G.x0 + (N - 1 - i + .5) * G.pas, x = q(X(cx - G.larg / 2)), f = pose(mk('div', 'ins-fen', b), x, y0, q(X(cx + G.larg / 2)) - x, hf); R.fen.push(f); }
      const v = pose(mk('div', 'ins-vitre', b), X(G.cad[0]), y0, G.cad[1] * u, hf); v.style.zIndex = 2;
      if (G.fente) { const F = G.fente; R.dis = toile(q(F.w * u), q(F.h * u), b, Math.min(D, 3)); R.dis.c.style.left = X(F.x - F.w / 2) + 'px'; R.dis.c.style.top = Y(F.y + F.h / 2) + 'px'; }
      const p = G.pl, pe = R.pl = pose(mk('div', 'ins-plaque', b), X(p.x - p.w / 2), Y(p.y) - p.dy * u, p.w * u, p.h * u); image(p.img, pe); R.pt = toile(p.w * u, p.h * u, pe, D);
      if (G.trou) { const t = G.trou; pose(trou, X(t.x - t.r), Y(t.y + t.r), 2 * t.r * u, 2 * t.r * u); b.appendChild(trou); }
      if (G.voy) { const o = G.voy; R.voy = []; for (let i = 0; i < 7; i++) { const e = pose(mk('div', 'ins-voy', b), X(o.x + i * o.pas - o.r), Y(o.y + o.r), 2 * o.r * u, 2 * o.r * u); e.style.backgroundImage = 'url("' + M.base + 'ins_voyants.webp")'; e.style.backgroundSize = o.w * u + 'px ' + o.h * u + 'px'; e.style.backgroundPosition = -(o.x + i * o.pas - o.r - o.ox) * u + 'px ' + -(o.oy - o.y - o.r) * u + 'px'; e._v = 0; R.voy.push(e); } voyants(st.voy); }
      const r0 = R; police([G.font.replace('100px', '40px'), '400 12px OST', '400 12px B612'], () => { if (R === r0) { peindre(D); ecrirePlaque(); rendre(0, true); } });
    };
    const peindre = D => {
      for (const l of [R.ban, R.flo]) { for (const c of l) { vider(c); c.remove(); } l.length = 0; } for (const f of R.fen) f.textContent = '';
      let fl = null; for (let i = 0; i < N; i++) {
        const f = R.fen[i], wf = parseFloat(f.style.width), c = bande(G, i, wf * D, R.pitch * D, D), F = i < 2 ? (fl = floue(c, R.pitch * D)) : (() => { const x = document.createElement('canvas'); x.width = fl.width; x.height = fl.height; x.getContext('2d').drawImage(fl, 0, 0); return x; })();
        c.className = 'bande'; c.style.width = wf + 'px'; c.style.height = R.pitch * 12 + 'px'; F.className = 'floue'; F.style.width = '100%'; F.style.height = '100%'; f.appendChild(c); f.appendChild(F); mk('div', 'ins-tamb', f); R.ban.push(c); R.flo.push(F);
      } pos.fill(-1); flo.fill(-1);
    };
    const ecrirePlaque = () => {
      if (!R || !R.pt) return; const { g, w, h } = R.pt, u = R.u, p = G.pl, cy = p.dy * u, c = w / 2; g.clearRect(0, 0, w, h); g.fillStyle = p.ink; g.textBaseline = 'alphabetic';
      const un = UN[st.k], nom = PRE[st.k] + 'WATTHEURES', em = G.cls === 'ins-c';
      if (em) {
        const F = .43 * u; g.font = '700 ' + F + 'px OST'; g.textAlign = 'center'; g.fillText(un, c, cy + F * .345); const dx = Math.max(.62 * u, g.measureText(un).width / 2 + .22 * u);
        const lib = (w / 2 - .52 * u) - dx, e = .022 * u, pr = PRE[st.k]; let f = (pr ? .165 : .185) * u; g.font = '400 ' + f + 'px OST'; g.globalAlpha = .9; const xg = c - dx - lib / 2;
        if (pr) { espace(g, pr, xg, cy - .045 * u, e); espace(g, 'WATTHEURES', xg, cy + .155 * u, e); } else espace(g, 'WATTHEURES', xg, cy + f * .34, e); f = .20 * u; g.font = 'italic 400 ' + f + 'px OST'; g.textAlign = 'center'; const t = '1 tour = ' + energie(st.C); const m = g.measureText(t).width; if (m > lib) { f *= lib / m; g.font = 'italic 400 ' + f + 'px OST'; } g.fillText(t, c + dx + lib / 2, cy + f * .32); g.globalAlpha = 1;
      } else {
        const F = .33 * u; g.font = '700 ' + F + 'px B612'; g.textAlign = 'left'; const m = g.measureText(un).width; let f = .155 * u; g.font = '400 ' + f + 'px B612'; const e = .03 * u; let L = 0; for (const x of nom) L += g.measureText(x).width + e; const T = m + .22 * u + L, x0 = c - T / 2;
        g.font = '700 ' + F + 'px B612'; g.fillText(un, x0, cy + F * .36); g.font = '400 ' + f + 'px B612'; g.globalAlpha = .72; espace(g, nom, x0 + m + .22 * u + L / 2, cy + F * .36, e); g.globalAlpha = 1;
      }
    };
    /* la plaque est dévissée, tombe, une autre prend sa place */
    let tPl = 0;
    const revisser = () => {
      const p = R && R.pl; if (!p) return; clearTimeout(tPl); const r0 = R, u = R.u;
      if (!p.animate) { ecrirePlaque(); return; }
      if (calme()) { p.animate([{ opacity: 1 }, { opacity: 0, offset: .45 }, { opacity: 0, offset: .55 }, { opacity: 1 }], { duration: 700 }); tPl = setTimeout(() => { if (R === r0) ecrirePlaque(); }, 350); return; }
      const T = (x, y, a) => 'translate3d(' + x * u + 'px,' + y * u + 'px,0) rotate(' + a + 'deg)';
      p.animate([{ transform: T(0, 0, 0), opacity: 1, easing: 'ease-in-out' }, { transform: T(0, .01, -.7), offset: .10, opacity: 1, easing: 'ease-in-out' }, { transform: T(0, .015, .9), offset: .20, opacity: 1, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: T(.10, .62, 5.5), offset: .38, opacity: 1, easing: 'linear' }, { transform: T(.14, 1.15, 8), offset: .44, opacity: 0, easing: 'step-end' },
        { transform: T(-.05, -.34, -2.2), offset: .52, opacity: 0, easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: T(0, .03, .8), offset: .74, opacity: 1, easing: 'ease-in-out' }, { transform: T(0, -.008, -.35), offset: .87, opacity: 1, easing: 'ease-in-out' }, { transform: T(0, 0, 0), opacity: 1 }], { duration: 1150 });
      tPl = setTimeout(() => { if (R === r0) ecrirePlaque(); }, 550);
    };
    /* disque de Ferraris : tranche graduée en projection, repère rouge, trait sur le plateau */
    const disque = dt => {
      const D = R.dis; if (!D) return; const { g, w, h } = D, u = R.u, F = G.fente, Rd = 4.18, e = .0985, cz = -1.003, X = s => w / 2 + s * Rd * u, Y = z => (F.y + F.h / 2 - z) * u, flou = om * dt * PI, fin = 1 - lisse(.45, 1.1, om), gros = 1 - lisse(1.3, 2.4, om);
      g.clearRect(0, 0, w, h);
      if (fin > .02 || gros > .02) for (let j = 0; j < 100; j++) {
        const G10 = j % 10 === 0, al = G10 ? gros : fin; if (al < .03) continue; const a = 2 * PI * (j / 100 + ph), c = Math.cos(a); if (c < .10) continue; const s = Math.sin(a), z = cz - e * c, lw = Math.max(.28, (G10 ? .034 : .016) * u * c);
        g.globalAlpha = al * (.30 + .5 * c) * Math.min(1, c * 3); g.fillStyle = '#17130f'; const t = z + .068, b = G10 ? z - .058 : z - (j % 5 === 0 ? .022 : -.006); g.fillRect(X(s) - lw / 2, Y(t), lw, Y(b) - Y(t));
      }
      const a = 2 * PI * ph, demi = .042 + flou * .5, op = .042 / demi * .5 + .5, c = Math.cos(a), pt = (r, q) => [X(Math.sin(q) * r), Y(cz + .072 - e * r * Math.cos(q))];
      g.fillStyle = '#8f1a12'; g.globalAlpha = op * .85; g.beginPath(); g.moveTo(...pt(.30, a)); for (let i = 0; i <= 4; i++) g.lineTo(...pt(.996, a - demi * .5 + demi * i / 4)); g.closePath(); g.fill();
      if (c > .02) { const q0 = Math.max(a - demi, a - PI), x0 = X(Math.sin(Math.max(-PI / 2, nor(a) - demi))), x1 = X(Math.sin(Math.min(PI / 2, nor(a) + demi))), z = cz - e * c, L = .42 + .58 * c; g.globalAlpha = op; g.fillStyle = 'rgb(' + Math.round(176 * L) + ',' + Math.round(30 * L) + ',' + Math.round(20 * L) + ')'; g.fillRect(x0, Y(z + .07), Math.max(.5, x1 - x0), .14 * u); g.globalAlpha = op * .34; g.fillStyle = '#1a0503'; g.fillRect(x0, Y(z - .025), Math.max(.5, x1 - x0), .045 * u); g.globalAlpha = op * .30; g.fillStyle = '#ffd9b8'; g.fillRect(x0, Y(z + .07), Math.max(.5, x1 - x0), Math.max(.4, .016 * u)); }
      g.globalAlpha = 1;
    };
    const nor = a => { a = mod(a + PI, 2 * PI) - PI; return a; };

    /* --- craie --- */
    const craie = () => {
      const w = st.w, D = dpr(), F = Math.round(w * .165), h = Math.round(F * 1.62); rac.className = 'ins ins-craie'; rac.style.width = w + 'px'; rac.style.height = h + 'px';
      const f = toile(w, h, rac, D), c = toile(w, h, rac, D); f.c.style.opacity = .5; R = { craie: 1, h, F, base: h * .74, c, f, D, at: {}, txt: '', vieux: [], tt: 9 }; const r0 = R; police(['400 40px PW'], () => { if (R === r0) { R.at = {}; const m = c.g; m.save(); m.font = '400 ' + F + 'px PW'; const q = m.measureText('0W'), k = m.measureText(','), A = q.actualBoundingBoxAscent || F, B = k.actualBoundingBoxDescent || F * .2; m.restore(); R.base = (h - A - B) / 2 + A; R.txt = ''; f.g.clearRect(0, 0, w, h); tracer(0, true); } });
    };
    let bruit = null; const leBruit = () => { /* grain d'ardoise (fin, un peu couché) et pression de la main (large) */
      if (bruit) return bruit; const n = 256, r = alea(5), a = new Float32Array(n * n), o = new Float32Array(n * n), g = new Float32Array(33 * 33); for (let i = 0; i < n * n; i++) a[i] = r(); for (let y = 0; y < 33; y++) for (let x = 0; x < 33; x++) g[y * 33 + x] = y === 32 ? g[x] : x === 32 ? g[y * 33] : r();
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let q = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) q += a[((y + j) & 255) * n + ((x + i - j) & 255)]; q = clamp((q / 9 - .5) * 2.6 + .5, 0, 1); const X = x >> 3, Y = y >> 3, u = lisse(0, 1, (x & 7) / 8), v = lisse(0, 1, (y & 7) / 8), k = Y * 33 + X; o[y * n + x] = q * .72 + a[y * n + x] * .28 + ((g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + 33] * (1 - u) + g[k + 34] * u) * v - .5) * .55; }
      return bruit = o; };
    /* un signe tracé à la craie : cœur dense, bords mangés par le grain de l'ardoise, poussière autour */
    const signe = (ch, v) => {
      const id = ch + v, q = R.at[id]; if (q) return q; const F = R.F, D = R.D, m = document.createElement('canvas').getContext('2d'); m.font = '400 ' + F + 'px PW'; const adv = m.measureText(ch).width, pad = F * .22, W = Math.ceil((adv + 2 * pad) * D), H = Math.ceil(R.h * D);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = alea(ch.charCodeAt(0) * 31 + v * 7); g.scale(D, D); g.font = '400 ' + F + 'px PW'; g.lineJoin = g.lineCap = 'round'; g.translate(pad, R.base); g.rotate((r() - .5) * .04); g.fillStyle = g.strokeStyle = '#fff';
      g.globalAlpha = .05; for (let i = 0; i < 14; i++) g.fillText(ch, (r() - .35) * F * .12, (r() - .3) * F * .12); g.globalAlpha = .55; g.lineWidth = F * .050; g.strokeText(ch, 0, 0); g.globalAlpha = 1; g.lineWidth = F * .018; g.strokeText(ch, 0, 0); g.fillText(ch, 0, 0);
      const d = g.getImageData(0, 0, W, H), b = leBruit(), ox = Math.floor(r() * 256), oy = Math.floor(r() * 256), e = 2 / D;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, a = d.data[i + 3] / 255; if (!a) continue; const n = b[((Math.floor(y * e) + oy) & 255) * 256 + ((Math.floor(x * e) + ox) & 255)], k = a > .93 ? .42 + .58 * lisse(.12, .46, n) : a > .3 ? lisse(.40, .74, n) * .85 : lisse(.80, 1.02, n) * Math.min(1, a * 3) * .55, t = n * 10 - 5; d.data[i] = 240 + t; d.data[i + 1] = 236 + t; d.data[i + 2] = 226 + t; d.data[i + 3] = 255 * k * .96; }
      g.putImageData(d, 0, 0); return R.at[id] = { c, adv, pad, w: W / D, h: H / D };
    };
    const texteCraie = x => { let i = 0; while (i < 10 && x / P10[i] >= 1e6) i++; let v = x / P10[i]; const d = i || v < 1e4 ? 2 : v < 1e5 ? 1 : 0, p = Math.pow(10, d); v = Math.floor(v * p + 1e-6) / p; const s = v.toFixed(d).split('.'); return [milliers(s[0]) + (s[1] ? ',' + s[1] : ''), UN[i]]; };
    const tracer = (dt, force) => {
      R.tt += dt; const [n, un] = forc !== null ? [forc, ''] : texteCraie(st.aff), t = n + '|' + un; if (t === R.txt || (!force && R.tt < .085)) return t === R.txt; R.tt = 0;
      const { c, f, F, h } = R, w = st.w, ld = signe('0', 0).adv * .93, L = []; let x = 0; const chs = [...n];
      chs.forEach((ch, i) => { if (ch === NN || ch === ' ' || ch === NB) { x += F * .24; return; } const ch9 = ch >= '0' && ch <= '9', q = signe(ch, ch9 ? (chs.length - i) % 3 : 0), a = ch9 ? ld : q.adv; L.push({ ch, q, x: x + (a - q.adv) / 2, k: chs.length - i }); x += a; });
      if (un) { x += F * .36; for (const ch of un) { const q = signe(ch, 0); L.push({ ch, q, x, k: 'u', z: .66 }); x += q.adv * .66; } }
      const s = Math.min(1, w * .94 / x), ox = (w - x * s) / 2, oy = (h - h * s) / 2; c.g.clearRect(0, 0, w, h); const vx = R.vx !== undefined && Math.abs(R.vx - ox) + Math.abs(R.vs - s) * 99 > 1.5; R.vx = ox; R.vs = s;
      /* ce qu'on a effacé du chiffon reste en voile */
      f.g.globalCompositeOperation = 'destination-out'; f.g.globalAlpha = vx ? .7 : .16; f.g.fillRect(0, 0, w, h); f.g.globalCompositeOperation = 'source-over';
      const av = {}; for (const o of R.vieux) av[o.k + o.ch] = 1;
      for (const o of L) { const z = (o.z || 1) * s; c.g.drawImage(o.q.c, ox + o.x * s - o.q.pad * z, oy + R.base * (s - z), o.q.w * z, o.q.h * z); }
      const ne = {}; for (const o of L) ne[o.k + o.ch] = 1;
      if (R.txt) for (const o of R.vieux) if (!ne[o.k + o.ch]) { for (let i = 0; i < 5; i++) { f.g.globalAlpha = .075; f.g.drawImage(o.q.c, o.X + (i - 2) * F * .035 * o.s, o.Y + (i % 2) * F * .02, o.q.w * o.s, o.q.h * o.s); } }
      R.vieux = L.map(o => ({ k: o.k, ch: o.ch, q: o.q, X: ox + o.x * s - o.q.pad * s * (o.z || 1), Y: oy + R.base * s * (1 - (o.z || 1)), s: s * (o.z || 1) })); R.txt = t; return true;
    };

    /* --- texte nu : jusqu'à 33 chiffres, 11 groupes --- */
    const nu = () => { rac.className = 'ins ins-nu'; rac.style.width = st.w + 'px'; rac.style.height = ''; R = { nu: 1, g: [], n: -1, big: null, tt: 9, l: [mk('div', 'l', rac), mk('div', 'l', rac)] }; const r0 = R; police(['400 20px B612M', '400 20px B612'], () => { if (R === r0) { R.n = -1; chiffres(0, true); } }); };
    const grandEntier = dt => { /* les chiffres au-delà de la précision des flottants continuent d'avancer */
      const x = Math.min(st.aff, 9.99e35); if (x < 9e15) { R.big = null; return Math.floor(x + 1e-6).toString(); }
      const c = BigInt(Math.floor(x)); if (R.big === null) R.big = c; else { let i = BigInt(Math.max(0, Math.round(st.tps * dt))), e = Number(c - R.big - i); if (Math.abs(e) > x * .02 + st.tps * 3) R.big = c; else { const s = i + BigInt(Math.round(e * .3)); if (s > 0n) R.big += s; } }
      return R.big.toString();
    };
    const chiffres = (dt, force) => {
      R.tt += dt; if (!force && R.tt < (calme() ? .33 : .048)) return false; const s = forc !== null ? null : grandEntier(R.tt); R.tt = 0;
      const t = forc !== null ? [forc] : milliers(s).split(NN), n = t.length;
      if (n !== R.n) {
        R.n = n; const par = n <= 5 ? n : Math.ceil(n / 2), L = R.l; L[0].textContent = L[1].textContent = ''; R.g = [];
        const mg = vider.g || (vider.g = document.createElement('canvas').getContext('2d')); mg.font = '400 100px B612M'; const ad = mg.measureText('0').width / 100; mg.font = '400 100px B612'; const lu = mg.measureText('Wh').width / 100 * .56 + .24, reel = par * 3 * ad + (par - 1) * .30 + lu, F = clamp(Math.floor(st.w * .965 / reel * 2) / 2, 9, st.w * .105); rac.style.fontSize = F + 'px'; R.F = F; rac.style.paddingRight = forc !== null ? 0 : Math.max(0, (st.w - reel * F) / 2).toFixed(1) + 'px'; for (const q of L) q.style.justifyContent = forc !== null ? 'center' : '';
        for (let i = 0; i < n; i++) { const e = mk('span', 'g', L[n > par && i < n - par ? 0 : 1]); if (i && !(n > par && i === n - par)) e.style.marginLeft = '.30em'; if (forc === null && i) e.style.minWidth = 3 * ad + 'em'; R.g.push({ e, t: '', o: 1 }); }
        if (n > par) { const e = mk('span', 'u', L[0]); e.style.width = lu + 'em'; } L[0].style.display = n > par ? '' : 'none'; if (forc === null) { const e = mk('span', 'u', L[1]); e.style.fontSize = '.56em'; e.style.width = lu / .56 + 'em'; e.style.paddingLeft = .24 / .56 + 'em'; e.textContent = 'Wh'; }
        R.h = F * 1.22 * (n > par ? 2 : 1); rac.style.height = R.h + 'px';
      }
      for (let i = 0; i < n; i++) { const q = R.g[i]; if (q.t !== t[i]) { q.t = t[i]; q.e.textContent = t[i]; } const v = st.tps / Math.pow(10, 3 * (n - 1 - i)), o = forc !== null || v < 60 ? 1 : v < 6e4 ? .66 : .40; if (o !== q.o) { q.o = o; q.e.style.opacity = o; } }
      return true;
    };
    /* --- lampe : une petite ligne --- */
    const lampe = () => { rac.className = 'ins ins-lampe'; rac.style.width = st.w + 'px'; rac.style.height = '22px'; R = { lampe: 1, h: 22, t: '', tt: 9 }; ligne(0, true); };
    const ligne = (dt, force) => { R.tt += dt; if (!force && R.tt < .08) return false; R.tt = 0; let t = forc; if (t === null) { const i = calibre(st.aff, 0), v = st.aff / P10[i], s = i || v >= 1e6 ? [milliers(Math.floor(v + 1e-6).toString())] : (Math.floor(v * 100 + 1e-6) / 100).toFixed(2).split('.'); t = (s[1] ? milliers(s[0]) + ',' + s[1] : s[0]) + NB + UN[i]; } if (t !== R.t) { R.t = t; rac.textContent = t; } return true; };

    /* --- mise en page --- */
    const batir = () => {
      if (!(st.w > 0)) return; if (R) { for (const c of rac.querySelectorAll('canvas')) if (!trou.contains(c)) vider(c); if (trou.parentNode) trou.remove(); rac.textContent = ''; }
      R = null; G = GEO[st.mode] || null; dl.fill(0); td.fill(9); Td.fill(1); if (G) boitier(); else if (st.mode === 'craie') craie(); else if (st.mode === 'lampe') lampe(); else nu(); anime(boucle);
    };

    /* nouvelle position de départ : chaque rouleau roule en avant de l'ancien chiffre au nouveau, les unités s'arrêtent en dernier */
    const rouler = () => { const c = compte(); for (let i = 0; i < N; i++) { if (pos[i] < 0) continue; const b = base(i, c); let q = mod(b - pos[i], 10); if (q > 9.985 || q < .015) q = 0; if (q && i < 3 && q < 4) q += 10; d0[i] = -q; td[i] = 0; Td[i] = calme() ? .35 : .58 + .07 * (8 - i) * .5 + q * .022; } tourne = true; };
    const rendre = (dt, force) => {
      const c = compte(); let bouge = false;
      for (let i = 0; i < N; i++) {
        let d = 0, vd = 0; if (td[i] < Td[i]) { td[i] += dt; const x = clamp(1 - td[i] / Td[i], 0, 1), x2 = x * x; d = d0[i] * x2 * x; vd = Math.abs(d0[i]) * 3 * x2 / Td[i]; bouge = true; }
        let p = base(i, c) + d; p = mod(p, 10); const v = rate / Math.pow(10, i) + vd, f = lisse(6.5, 13, v);
        pos[i] = p; if (force || (f < .995 && Math.abs(p - ecr[i]) > .0012)) { ecr[i] = p; R.ban[i].style.transform = 'translate3d(0,' + (R.hf / 2 - (p + 1.5) * R.pitch).toFixed(2) + 'px,0)'; }
        if (force || Math.abs(f - flo[i]) > .012 || (f !== flo[i] && (f === 0 || f === 1))) { flo[i] = f; R.flo[i].style.opacity = f.toFixed(3); R.ban[i].style.opacity = (1 - f).toFixed(3); }
      }
      return bouge;
    };
    let lent = 0, vite = 0;
    const constante = dt => { /* la constante gravée suit la puissance pour que le disque reste lisible */
      const v = st.tps / st.C; vite = v > 3.2 ? vite + dt : 0; lent = v > 0 && v < .035 ? lent + dt : 0;
      if (vite > 1.5 || lent > 25) { st.C = rond125(st.tps / .55); vite = lent = 0; ecrirePlaque(); }
    };
    const boucle = dt => {
      if (!R || !rac.isConnected) return false; st.age += dt; const p = G ? P10[st.k] : st.mode === 'nu' ? 1 : .02, cible = st.wh + st.tps * Math.min(st.age, .25), e = cible - st.aff;
      if (e > Math.max(st.tps * .7, 2.6 * p) || e < -Math.max(st.tps * .5, .7 * p)) { st.aff = cible; if (G) rouler(); } else st.aff += Math.max(0, st.tps * dt + (e - st.tps * dt) * (1 - Math.exp(-dt * 9)));
      if (Math.abs(cible - st.aff) < p * (G ? 1e-4 : .05)) st.aff = cible;
      const pose_ = st.tps === 0 && st.aff === cible;
      if (!G) { const ok = R.craie ? tracer(dt) : R.nu ? chiffres(dt, pose_) : ligne(dt, pose_); return !(pose_ && ok); }
      const r = st.tps / P10[st.k]; rate += (r - rate) * (1 - Math.exp(-dt * 7)); if (Math.abs(rate - r) < r * 1e-3 + 1e-6) rate = r;
      const b = rendre(dt, false); let o = 0;
      if (R.dis) { constante(dt); o = Math.min(3, st.tps / st.C); om += (o - om) * (1 - Math.exp(-dt / .55)); if (om < .002 && o === 0) om = 0; if (om > 0 || !R.vuD) { ph = mod(ph + om * dt, 1); disque(dt); R.vuD = 1; } }
      return !(pose_ && !b && om === 0 && rate === 0);
    };
    const voyants = a => { st.voy = a; if (R && R.voy && a) R.voy.forEach((e, i) => { const v = clamp(fini(+a[i], 0), 0, 1); if (Math.abs(v - e._v) > .01 || (v !== e._v && (v === 0 || v === 1))) { e._v = v; e.style.opacity = v; } }); };

    const finDef = mesure(el, w => { if (st.auto && w !== st.w) { st.w = w; batir(); } });
    const C = {
      el: rac, trou, onCalibre: null, voyants,
      set(wh, tps) {
        wh = Math.max(0, fini(wh, st.wh)); tps = Math.max(0, fini(tps, 0)); if (wh > 1e36) wh = 1e36;
        const chg = wh !== st.wh || tps !== st.tps || !st.vu; st.wh = wh; st.tps = tps; st.age = 0;
        if (!st.vu) { st.vu = true; st.aff = wh; st.k = calibre(wh, 0); st.C = rond125((tps || P10[st.k]) / .55); rate = tps / P10[st.k]; if (R) { if (G) { ecrirePlaque(); rendre(0, true); } else batir(); } anime(boucle); return C; }
        const k = calibre(wh, st.k); if (k !== st.k) { st.k = k; st.aff = wh; rate = st.tps / P10[k]; st.C = rond125((tps || P10[k]) / .55); if (R && G) { rouler(); revisser(); } if (C.onCalibre) C.onCalibre(UN[k]); }
        if (chg || tps > 0) anime(boucle); return C;
      },
      mode(m) { if (m !== st.mode && (GEO[m] || m === 'craie' || m === 'nu' || m === 'lampe')) { st.mode = m; if (st.w) batir(); } return C; },
      taille(w) { if (w > 0) { st.auto = false; if (w !== st.w) { st.w = w; batir(); } } else { st.auto = true; const a = el.clientWidth; if (a && a !== st.w) { st.w = a; batir(); } } return C; },
      /* texte imposé (null pour revenir à la valeur) : modes nu, lampe et craie */
      texte(s) { s = s === undefined ? null : s; if (s !== forc) { forc = s; if (R && !G) { R.n = -1; R.txt = ''; if (R.nu) chiffres(0, true); else if (R.lampe) ligne(0, true); else tracer(0, true); } anime(boucle); } return C; },
      get nl() { return R && R.nu && R.n > 5 ? 2 : 1; }, get h() { return R ? R.h || 0 : 0; }, get unite() { return UN[st.k]; }, get nom() { return st.mode; },
      detruire() { finDef(); actifs.delete(boucle); for (const c of rac.querySelectorAll('canvas')) vider(c); rac.remove(); R = null; }
    };
    return C;
  };

  /* ================= MANIVELLE ================= */
  M.manivelle = (el, o) => {
    o = o || {}; const TAU = .9, VMAX = 3, rac = mk('div', 'ins ins-man', el); mk('div', 'sol', rac); const cv = mk('canvas', '', rac), g = cv.getContext('2d'), im = new Image();
    let S = 0, a = 0, v = 0, file = 0, bl = false, jeu = 0, sens = 1, prise = null, dess = 1e9, pret = false, flouN = 0;
    im.onload = () => { pret = true; dess = 1e9; dessin(0); }; im.src = M.base + 'manivelle.webp'; muet(rac); rac.setAttribute('role', 'button'); rac.setAttribute('aria-label', 'Manivelle : tourner'); rac.tabIndex = 0;
    /* deux vues voisines, chacune redressée du reste de l'angle, fondues : le métal tourne, la lumière non */
    const vue = (k, r, al) => { const c = cv.width; g.setTransform(1, 0, 0, 1, c / 2, c / 2); g.rotate(r * PI / 180); g.globalAlpha = al; g.drawImage(im, (k % 6) * 360, Math.floor(k / 6) * 360, 360, 360, -c / 2, -c / 2, c, c); };
    const dessin = dt => {
      if (!pret || !cv.width) return; const A = a + jeu, va = Math.abs(v), n = va < .8 ? 1 : va < 1.7 ? 3 : 4; if (Math.abs(A - dess) < 4e-5 && n === flouN) return; dess = A; flouN = n;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high';
      const pose2 = v * 360 * Math.min(dt || .016, .034) * .55;
      for (let s = 0; s < n; s++) { const d = mod(A * 360 + (n > 1 ? (s / (n - 1) - .5) * pose2 : 0), 360), q = Math.floor(d / 15) % 24, r = d - Math.floor(d / 15) * 15, f = r / 15; if (n > 1) { const p = f > .5 ? 1 : 0; vue((q + p) % 24, r - 15 * p, 1 / n); } else { vue(q, r, 1 - f); if (f > .001) vue((q + 1) % 24, r - 15, f); } }
    };
    const ang = e => { const r = prise.r; return Math.atan2(e.clientX - r.x, -(e.clientY - r.y)) / (2 * PI); };
    rac.addEventListener('pointerdown', e => {
      if (prise || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); const b = rac.getBoundingClientRect(); prise = { id: e.pointerId, r: { x: b.left + b.width / 2, y: b.top + b.height / 2, R: b.width / 2 }, x: e.clientX, y: e.clientY, t: performance.now(), a: 0, tient: false };
      prise.a = ang(e); try { rac.setPointerCapture(e.pointerId); } catch (x) { /* pointeur déjà parti */ }
    });
    rac.addEventListener('pointermove', e => {
      if (!prise || e.pointerId !== prise.id) return; const n = ang(e); let d = n - prise.a; d -= Math.round(d); prise.a = n; if (!prise.tient) { if (Math.hypot(e.clientX - prise.x, e.clientY - prise.y) < 7) return; prise.tient = true; file = 0; }
      if (Math.abs(d) > .25 || Math.hypot(e.clientX - prise.r.x, e.clientY - prise.r.y) < prise.r.R * .10) return; file = clamp(file + d, -.30, .30); if (d) sens = Math.sign(d);
    });
    const lache = e => { if (!prise || e.pointerId !== prise.id) return; const p = prise; prise = null; file = 0; if (!p.tient && e.type === 'pointerup' && performance.now() - p.t < 450) pousser(.25); };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) rac.addEventListener(t, lache);
    rac.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); pousser(.25); } });
    /* q tours lancés : la roue les parcourt exactement si on la laisse finir */
    const pousser = q => { if (bl) { jeu = .006 * sens; return; } if (Math.abs(v) < .02) sens = 1; v = clamp(v + sens * q / TAU, -VMAX, VMAX); };
    const fin = mesure(el, (w, h) => { S = h > 40 ? Math.min(w, h) : w; rac.style.width = rac.style.height = S + 'px'; rac.style.marginLeft = (w - S) / 2 + 'px'; const D = dpr(2); cv.width = cv.height = Math.round(S * D); dess = 1e9; dessin(0); });
    const C = {
      el: rac, pousser,
      maj(dt) {
        dt = clamp(fini(dt, .016), 0, .1); if (!dt) return; let pas = 0;
        if (bl) { v *= Math.exp(-dt / .07); if (Math.abs(v) < .01) v = 0; pas = v * dt; const c = prise && prise.tient ? clamp(file * .06, -.007, .007) : 0; jeu += (c - jeu) * (1 - Math.exp(-dt * 16)); file *= Math.exp(-dt * 3); }
        else { jeu *= Math.exp(-dt * 16); if (Math.abs(jeu) < 1e-5) jeu = 0;
          if (prise && prise.tient) { pas = clamp(file * (1 - Math.exp(-dt * 32)), -VMAX * dt, VMAX * dt); file -= pas; v += (pas / dt - v) * (1 - Math.exp(-dt * 11)); if (Math.abs(v) < .002) v = 0; }
          else { const k = Math.exp(-dt / TAU); pas = v * TAU * (1 - k); v *= k; if (Math.abs(v) < .004) v = 0; } }
        a += pas; if (Math.abs(a) > 4096) a %= 1; if (pas && o.onTour) o.onTour(Math.abs(pas)); if (pas && o.onAngle) o.onAngle(mod(a, 1) * 2 * PI); dessin(dt);
      },
      vitesse: () => Math.abs(v), angle: () => mod(a, 1), bloque(b) { bl = !!b; rac.classList.toggle('bloque', bl); }, get tenue() { return !!prise; },
      detruire() { fin(); vider(cv); rac.remove(); }
    };
    return C;
  };

  /* ================= AIGUILLES ================= */
  /* aiguille de L px au-dessus du pivot, q px dessous ; style 'lance' (1890) ou 'filet' (1960) */
  const aiguille = (par, px, py, L, q, l, style, coul, ombre) => {
    const D = dpr(), W = Math.ceil(l * 2 + 6), H = L + q + 4, t = toile(W, H, par, D), g = t.g, c = W / 2, y0 = L + 2; t.c.className = 'ins-aig'; t.c.style.left = px - c + 'px'; t.c.style.top = py - y0 + 'px'; t.c.style.transformOrigin = c + 'px ' + y0 + 'px';
    const trace = () => { g.beginPath();
      if (style === 'lance') { g.moveTo(c, y0 - L); g.lineTo(c + l * .13, y0 - L * .80); g.quadraticCurveTo(c + l * .62, y0 - L * .70, c + l * .16, y0 - L * .56); g.lineTo(c + l * .30, y0); g.lineTo(c + l * .36, y0 + q * .55); g.quadraticCurveTo(c + l, y0 + q * .74, c + l * .5, y0 + q); g.lineTo(c - l * .5, y0 + q); g.quadraticCurveTo(c - l, y0 + q * .74, c - l * .36, y0 + q * .55); g.lineTo(c - l * .30, y0); g.lineTo(c - l * .16, y0 - L * .56); g.quadraticCurveTo(c - l * .62, y0 - L * .70, c - l * .13, y0 - L * .80); }
      else if (style === 'fleche') { g.moveTo(c, y0 - L); g.lineTo(c + l * .95, y0 - L * .66); g.lineTo(c + l * .30, y0 - L * .70); g.lineTo(c + l * .30, y0 + q * .35); g.lineTo(c + l * .62, y0 + q); g.lineTo(c - l * .62, y0 + q); g.lineTo(c - l * .30, y0 + q * .35); g.lineTo(c - l * .30, y0 - L * .70); g.lineTo(c - l * .95, y0 - L * .66); }
      else { g.moveTo(c - l * .10, y0 - L); g.lineTo(c + l * .10, y0 - L); g.lineTo(c + l * .42, y0 + q); g.lineTo(c - l * .42, y0 + q); }
      g.closePath(); };
    if (ombre) { for (let i = 3; i >= 0; i--) { g.globalAlpha = .13; g.lineWidth = i * .9; g.strokeStyle = g.fillStyle = '#1a0f04'; trace(); g.fill(); if (i) g.stroke(); } }
    else { const b = g.createLinearGradient(c - l * .5, 0, c + l * .5, 0); b.addColorStop(0, coul[1]); b.addColorStop(.42, coul[0]); b.addColorStop(1, coul[0]); trace(); g.fillStyle = b; g.fill(); }
    return t.c;
  };
  /* ressort amorti : l'aiguille dépasse un peu puis se pose */
  const ressort = (w0, z) => { const r = { x: 0, v: 0, c: 0, pas(dt) { const n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { r.v += ((r.c - r.x) * w0 * w0 - 2 * z * w0 * r.v) * h; r.x += r.v * h; } if (Math.abs(r.c - r.x) < .004 && Math.abs(r.v) < .02) { r.x = r.c; r.v = 0; return false; } return true; } }; return r; };
  const arc = (g, x, y, r, a, b, l, c) => { g.beginPath(); g.arc(x, y, r, a - PI / 2, b - PI / 2); g.lineWidth = l; g.strokeStyle = c; g.stroke(); };
  const trait = (g, x, y, r0, r1, a, l) => { const s = Math.sin(a), c = -Math.cos(a); g.beginPath(); g.moveTo(x + s * r0, y + c * r0); g.lineTo(x + s * r1, y + c * r1); g.lineWidth = l; g.stroke(); };

  /* ---- voltmètre 1890 : laiton, émail crème, 0–160 V sur 250° ---- */
  M.voltmetre = el => {
    const rac = mk('div', 'ins', el), A0 = -125, DEG = 250 / 160, r = ressort(7.5, .62), INK = '#1d1712'; let ai = null, om = null, dern = null, U = 0, vu = false;
    const bati = (w, h) => {
      const S = h > 40 ? Math.min(w, h) : w, u = S / 4.3, c = S / 2; for (const x of rac.querySelectorAll('canvas')) vider(x); rac.textContent = ''; rac.style.width = rac.style.height = S + 'px'; rac.style.marginLeft = (w - S) / 2 + 'px';
      pose(image('ins_volt.webp', rac), 0, 0, S, S); const t = toile(S, S, rac), g = t.g, R = 1.5 * u; t.c.style.left = t.c.style.top = 0;
      const imp = () => {
        g.clearRect(0, 0, S, S); g.strokeStyle = g.fillStyle = INK; g.lineCap = 'butt'; const a = v => (A0 + v * DEG) * PI / 180, r1 = R * .855;
        arc(g, c, c, r1 - .055 * u, a(107), a(113), .15 * u, 'rgba(38,104,52,.85)'); arc(g, c, c, r1, a(0), a(160), Math.max(.5, .012 * u), INK); arc(g, c, c, r1 - .09 * u, a(0), a(160), Math.max(.4, .007 * u), INK); g.strokeStyle = INK;
        for (let v = 0; v <= 160; v += 2) { const m = v % 20 === 0, d = v % 10 === 0; trait(g, c, c, r1 - (m ? .17 : d ? .13 : .09) * u, r1, a(v), Math.max(.45, (m ? .030 : d ? .018 : .009) * u)); }
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + .235 * u + 'px OST'; for (let v = 0; v <= 160; v += 20) { const q = a(v), k = r1 - .335 * u; g.fillText(String(v), c + Math.sin(q) * k, c - Math.cos(q) * k + .012 * u); }
        g.font = '700 ' + .185 * u + 'px OST'; espace(g, 'VOLTS', c, c - .47 * u, .055 * u); g.globalAlpha = .82; g.font = 'italic 400 ' + .145 * u + 'px OST'; g.fillText('Sarrazy & Fils', c, c + .70 * u); g.font = '400 ' + .098 * u + 'px OST'; espace(g, 'TOULOUSE', c, c + .865 * u, .030 * u); g.globalAlpha = 1;
      };
      police(['700 20px OST', '400 20px OST', 'italic 400 20px OST'], imp);
      const rd = pose(mk('div', 'ins-rond', rac), c - R, c - R, 2 * R, 2 * R), L = R * .80, q = R * .27, l = .062 * u; om = aiguille(rd, R, R, L, q, l, 'lance', null, true); ai = aiguille(rd, R, R, L, q, l, 'lance', ['#15130f', '#6d675c']);
      const m = toile(.34 * u, .34 * u, rd), k = m.g, e = .17 * u; m.c.style.left = m.c.style.top = R - e + 'px'; const b = k.createRadialGradient(e * .7, e * .6, 0, e, e, e); b.addColorStop(0, '#fbe3a4'); b.addColorStop(.35, '#c08d3a'); b.addColorStop(.85, '#6b4717'); b.addColorStop(1, '#2c1c08'); k.fillStyle = b; k.beginPath(); k.arc(e, e, e * .92, 0, 7); k.fill(); k.strokeStyle = 'rgba(30,18,4,.8)'; k.lineWidth = .022 * u; k.beginPath(); k.moveTo(e * .48, e * 1.36); k.lineTo(e * 1.52, e * .64); k.stroke();
      pose(image('ins_verre.webp', rac), c - R * 1.015, c - R * 1.015, R * 2.03, R * 2.03); rac._o = [.030 * u, .060 * u]; dern = null; tourne();
    };
    const tourne = () => { if (!ai) return; const d = (A0 + r.x * DEG).toFixed(2); if (d === dern) return; dern = d; ai.style.transform = 'rotate(' + d + 'deg)'; om.style.transform = 'translate3d(' + rac._o[0] + 'px,' + rac._o[1] + 'px,0) rotate(' + d + 'deg)'; };
    const f = dt => { const b = r.pas(dt); if (r.x < -2.2) { r.x = -2.2; r.v = Math.abs(r.v) * .25; } if (r.x > 163) { r.x = 163; r.v = -Math.abs(r.v) * .25; } tourne(); return b && rac.isConnected; };
    const fin = mesure(el, bati);
    return { el: rac, set(x) { x = clamp(fini(x, U), 0, 163); if (x === U && vu) return; vu = true; U = x; r.c = x; anime(f); }, get U() { return U; }, detruire() { fin(); actifs.delete(f); for (const x of rac.querySelectorAll('canvas')) vider(x); rac.remove(); } };
  };

  /* ---- cadran rond du pupitre : fréquencemètre 48–52, ou synchronoscope ---- */
  M.cadran = el => {
    const rac = mk('div', 'ins ins-rond', el), INK = '#1b1a17', r = ressort(10, .7), DEG = 20; r.x = r.c = 50; let mo = '', S = 0, t = null, ai = null, om = null, dern = null, sy = 0, sc = 0, dec = 0, Fq = 50; rac.style.cssText += 'left:0;top:0';
    const ecran = () => {
      if (!S || !mo) return; for (const x of rac.querySelectorAll('canvas')) vider(x); rac.textContent = ''; const R = S / 2, c = R; t = toile(S, S, rac); t.c.style.left = t.c.style.top = 0; const g = t.g, u = R / 1.63, F = mo === 'f', pv = F ? R * 1.72 : R; dec = .045 * u;
      const imp = () => {
        g.clearRect(0, 0, S, S); g.strokeStyle = g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
        if (F) { const a = f => (f - 50) * DEG * PI / 180, r1 = R * 1.30, px = .8;
          arc(g, c, pv, r1 - .055 * u, a(48), a(49), .11 * u, 'rgba(158,30,20,.80)'); arc(g, c, pv, r1 - .055 * u, a(51), a(52), .11 * u, 'rgba(158,30,20,.80)'); arc(g, c, pv, r1 - .055 * u, a(49.8), a(50.2), .11 * u, 'rgba(36,100,54,.90)'); arc(g, c, pv, r1, a(48), a(52), Math.max(px, .018 * u), INK); g.strokeStyle = INK;
          for (let i = 0; i <= 40; i++) { const m = i % 10 === 0, d = i % 5 === 0; trait(g, c, pv, r1 - (m ? .24 : d ? .17 : .11) * u, r1, a(48 + i / 10), m ? Math.max(1.1, .036 * u) : d ? Math.max(.8, .022 * u) : Math.max(.5, .012 * u)); }
          g.font = '700 ' + .27 * u + 'px B612'; for (let f = 48; f <= 52; f++) { const q = a(f), k = r1 - .43 * u; g.fillText(String(f), c + Math.sin(q) * k, pv - Math.cos(q) * k); }
          g.font = '700 ' + .24 * u + 'px B612'; g.fillText('Hz', c - R * .42, R * 1.16); g.globalAlpha = .75; g.font = '400 ' + .15 * u + 'px B612'; g.fillText('cl. 0,5', c + R * .44, R * 1.16); g.globalAlpha = 1; 
        } else {
          const r1 = R * .86; arc(g, c, c, r1, -PI, PI, Math.max(.6, .012 * u), 'rgba(27,26,23,.5)'); arc(g, c, c, r1 - .05 * u, -.17, .17, .10 * u, 'rgba(36,100,54,.90)'); g.strokeStyle = INK; for (let i = 0; i < 24; i++) trait(g, c, c, r1 - (i % 6 ? .10 : .20) * u, r1, i * PI / 12, i % 6 ? Math.max(.6, .014 * u) : Math.max(1.1, .034 * u));
          g.fillStyle = 'rgba(158,30,20,.92)'; g.beginPath(); g.moveTo(c, R - r1 + .30 * u); g.lineTo(c - .075 * u, R - r1 + .46 * u); g.lineTo(c + .075 * u, R - r1 + .46 * u); g.closePath(); g.fill(); g.fillStyle = g.strokeStyle = INK;
          g.font = '700 ' + .165 * u + 'px B612'; for (const s of [-1, 1]) { const q = R * 1.03; for (const [n, ch] of [...(s < 0 ? 'LENT' : 'RAPIDE')].entries()) { const L = s < 0 ? 4 : 6, th = s * .92 + (n - (L - 1) / 2) * .185; g.save(); g.translate(c + Math.sin(th) * q * .60, c - Math.cos(th) * q * .60); g.rotate(th); g.fillText(ch, 0, 0); g.restore(); }
            const b0 = s * .34, b1 = s * 1.56, ra = R * .455; g.globalAlpha = .75; g.beginPath(); g.arc(c, c, ra, Math.min(b0, b1) - PI / 2, Math.max(b0, b1) - PI / 2); g.lineWidth = Math.max(.8, .022 * u); g.stroke(); const X = c + Math.sin(b1) * ra, Y = c - Math.cos(b1) * ra; g.save(); g.translate(X, Y); g.rotate(b1 + (s > 0 ? PI / 2 : -PI / 2)); g.beginPath(); g.moveTo(0, -.10 * u); g.lineTo(.058 * u, .03 * u); g.lineTo(-.058 * u, .03 * u); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1; }
          g.globalAlpha = .7; g.font = '400 ' + .115 * u + 'px B612'; espace(g, 'SYNCHRONOSCOPE', c, R * 1.46, .014 * u); g.globalAlpha = 1;
        }
      };
      police(['700 20px B612', '400 20px B612'], imp);
      const L = F ? R * 1.235 : R * .74, q = F ? R * .1 : R * .30, l = F ? .055 * u : .11 * u, st = F ? 'filet' : 'fleche'; om = aiguille(rac, c, pv, L, q, l, st, null, true); ai = aiguille(rac, c, pv, L, q, l, st, F ? ['#a01c12', '#d8553c'] : ['#141311', '#5b5850']);
      if (F) { const e = mk('div', 'ins-abs', rac), h = R * .37; pose(e, 0, S - h, S, h); e.style.background = 'linear-gradient(180deg,#24231f 0,#121110 30%,#0b0b0a 100%)'; e.style.boxShadow = '0 -1px 0 rgba(255,250,235,.16), 0 -3px 5px rgba(0,0,0,.28)'; }
      else { const e = .15 * u, m = toile(2 * e, 2 * e, rac), k = m.g; m.c.style.left = m.c.style.top = c - e + 'px'; const b = k.createRadialGradient(e * .7, e * .55, 0, e, e, e); b.addColorStop(0, '#8d8b84'); b.addColorStop(.4, '#33322f'); b.addColorStop(1, '#0c0c0b'); k.fillStyle = b; k.beginPath(); k.arc(e, e, e * .94, 0, 7); k.fill(); }
      const v = image('ins_verre.webp', rac); pose(v, 0, 0, S, S); v.style.opacity = .8; dern = null; tourne();
    };
    const tourne = () => { if (!ai) return; const d = (mo === 'f' ? (r.x - 50) * DEG : sy * 180 / PI).toFixed(2); if (d === dern) return; dern = d; ai.style.transform = 'rotate(' + d + 'deg)'; om.style.transform = 'translate3d(' + dec + 'px,' + dec * 1.7 + 'px,0) rotate(' + d + 'deg)'; };
    const f = dt => { let b; if (mo === 'f') { b = r.pas(dt); if (r.x < 47.72) { r.x = 47.72; r.v *= -.2; } if (r.x > 52.28) { r.x = 52.28; r.v *= -.2; } } else { let d = mod(sc - sy + PI, 2 * PI) - PI; sy = mod(sy + d * (1 - Math.exp(-dt * 26)), 2 * PI); b = Math.abs(d) > .002; if (!b) sy = mod(sc, 2 * PI); } tourne(); return b && rac.isConnected; };
    const fin = mesure(el, (w, h) => { S = h > 20 ? Math.min(w, h) : w; pose(rac, (w - S) / 2, 0, S, S); ecran(); });
    return {
      el: rac, set(o) {
        if (typeof o === 'number') o = { f: o }; o = o || {}; const s = fini(o.synchro, NaN); if (s === s) { if (mo !== 's') { mo = 's'; sy = mod(s, 2 * PI); ecran(); } if (s !== sc) { sc = s; anime(f); } return; }
        const x = clamp(fini(o.f, Fq), 47.72, 52.28); if (mo !== 'f') { mo = 'f'; ecran(); anime(f); } if (x !== Fq) { Fq = x; r.c = x; anime(f); }
      }, get mode() { return mo; }, detruire() { fin(); actifs.delete(f); for (const x of rac.querySelectorAll('canvas')) vider(x); rac.remove(); }
    };
  };

  /* ================= VANNE ================= */
  /* glissière verticale 3,2×10 u, poignée 4,6×4 u ; course de la poignée z −3,45 → 2,95, index rouge .66 u au-dessus */
  M.vanne = (el, o) => {
    o = o || {}; const rac = mk('div', 'ins ins-van', el), Z0 = -3.45, DZ = 6.4, etat = () => (o.usage || o.etat) === 'use' ? 'use' : 'neuf'; let u = 0, hx = null, v = clamp(fini(o.get && o.get(), .5), 0, 1), vis = v, dern = null, pr = null, bl = false, dis = 0, us = etat(), tail = null;
    rac.tabIndex = 0; rac.setAttribute('role', 'slider'); rac.setAttribute('aria-label', o.label || 'Vanne'); rac.setAttribute('aria-orientation', 'vertical'); rac.setAttribute('aria-valuemin', 0); rac.setAttribute('aria-valuemax', 100); muet(rac);
    const bati = (w, h) => {
      tail = [w, h]; u = h > 60 ? Math.min(w / 3.2, h / 10) : w / 3.2; for (const x of rac.querySelectorAll('canvas')) vider(x); rac.textContent = ''; const W = 3.2 * u, H = 10 * u; rac.style.width = W + 'px'; rac.style.height = H + 'px'; rac.style.marginLeft = (w - W) / 2 + 'px';
      pose(image('ins_vanne_' + us + '.webp', rac), 0, 0, W, H); const t = toile(W, H, rac), g = t.g, X = x => (x + 1.6) * u, Y = z => (5 - z) * u; t.c.style.left = t.c.style.top = 0;
      police(['700 20px OST', '400 20px B612', '700 20px B612'], () => {
        g.clearRect(0, 0, W, H); const op = us === 'use' ? .74 : .90; g.globalAlpha = op; g.fillStyle = g.strokeStyle = '#160d04'; g.textBaseline = 'middle';
        for (let i = 0; i <= 20; i++) { const y = Y(Z0 + .66 + DZ * i / 20), m = i % 5 === 0; g.lineWidth = Math.max(.6, (m ? .034 : .018) * u); g.beginPath(); g.moveTo(X(-1.235), y); g.lineTo(X(m ? -1.05 : i % 5 ? -1.13 : -1.10), y); g.stroke(); }
        g.textAlign = 'right'; g.font = '700 ' + .205 * u + 'px B612'; for (let i = 0; i <= 4; i++) g.fillText(String(i * 25), X(-.665), Y(Z0 + .66 + DZ * i / 4) + (i === 4 ? .0 : 0));
        g.textAlign = 'center'; g.font = '700 ' + .27 * u + 'px OST'; espace(g, 'OUVERT', W / 2, Y(4.52) + .015 * u, .06 * u); espace(g, 'FERMÉ', W / 2, Y(-4.52) + .015 * u, .06 * u);
      });
      hx = image('ins_poignee_' + us + '.webp', rac); hx.className = 'poi'; pose(hx, 1.6 * u - 2.3 * u, 0, 4.6 * u, 4 * u); dern = null; place();
    };
    const place = () => { if (!hx) return; const y = ((5 - (Z0 + DZ * vis)) * u - 2 * u).toFixed(2); if (y !== dern) { dern = y; hx.style.transform = 'translate3d(0,' + y + 'px,0)'; } };
    const donne = x => { x = clamp(x, 0, 1); if (x === v) return; v = x; if (o.set) o.set(v); };
    const f = dt => {
      if (!rac.isConnected) { dis += dt; return dis < 2; } dis = 0; const e = etat(); if (e !== us && tail) { us = e; bati(...tail); }
      if (pr) { const d = pr.c - v, m = 3.2 * dt; if (d) donne(Math.abs(d) < .0006 ? pr.c : v + clamp(d * (1 - Math.exp(-dt * 34)), -m, m)); }
      else if (o.get) { const g = o.get(); if (typeof g === 'number' && g === g) v = clamp(g, 0, 1); }
      vis += (v - vis) * (1 - Math.exp(-dt * (pr ? 60 : 14))); if (Math.abs(v - vis) < .0004) vis = v; place(); const a = Math.round(v * 100); if (a !== rac._a) { rac._a = a; rac.setAttribute('aria-valuenow', a); } return true;
    };
    rac.addEventListener('pointerdown', e => {
      if (pr || bl || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); const b = rac.getBoundingClientRect(), y = e.clientY - b.top, yh = (5 - (Z0 + DZ * v)) * u; pr = { id: e.pointerId, y: e.clientY, v0: v, c: v }; if (Math.abs(y - yh) > Math.max(30, .75 * u)) { pr.v0 = pr.c = clamp((5 - y / u - Z0) / DZ, 0, 1); }
      try { rac.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } anime(f);
    });
    rac.addEventListener('pointermove', e => { if (pr && e.pointerId === pr.id) pr.c = clamp(pr.v0 - (e.clientY - pr.y) * (o.demul || 1) / (u * DZ), 0, 1); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) rac.addEventListener(t, e => { if (pr && e.pointerId === pr.id) { const c = pr.c; pr = null; donne(c); } });
    rac.addEventListener('keydown', e => { const d = { ArrowUp: .02, ArrowRight: .02, ArrowDown: -.02, ArrowLeft: -.02, PageUp: .1, PageDown: -.1 }[e.key]; if (d && !bl) { e.preventDefault(); donne(v + d); anime(f); } });
    const fin = mesure(el, bati); anime(f);
    return { el: rac, maj() { anime(f); }, bloque(b) { bl = !!b; if (bl) pr = null; }, usage(x) { o.usage = x; anime(f); }, get v() { return v; }, get tenue() { return !!pr; }, detruire() { fin(); actifs.delete(f); for (const x of rac.querySelectorAll('canvas')) vider(x); rac.remove(); } };
  };

  /* ================= LAMPES DE PHASE ================= */
  /* rendu 1170×600 : panneau de marbre ; calques « rouge sombre » et « allumé », couteau en 8 vues (0 fermé … 7 ouvert) */
  M.phase = (el, o) => {
    o = o || {}; const rac = mk('div', 'ins ins-pha', el), W0 = 1170, H0 = 600, KX = 790, KW = 320, FIL = [[169, 215], [386, 215], [601, 215]], PLQ = [932, 512, 200, 44];
    let k = 0, ls = null, la = null, ha = [], cp = null, co = null, tx = null, L = 0, Lc = 0, th = 7, thc = 7, tv = 0, cd = 0, cd0 = 0, arm = true, der = '', ferme = 0, dv = -1; muet(rac);
    const bt = document.createElement('button'); bt.className = 'ins-bt'; bt.type = 'button'; bt.setAttribute('aria-label', 'Coupler');
    const bati = w => {
      for (const x of rac.querySelectorAll('canvas')) vider(x); rac.textContent = ''; k = w / W0; rac.style.width = w + 'px'; rac.style.height = H0 * k + 'px'; const im = (n, x, y, a, b) => pose(image(n, rac), x * k, y * k, a * k, b * k);
      im('ins_phase.jpg', 0, 0, W0, H0); ls = im('ins_phase_s.webp', 0, 0, 800, H0); la = im('ins_phase_a.webp', 0, 0, 800, H0); ls.style.opacity = la.style.opacity = 0; ls.style.willChange = la.style.willChange = 'opacity';
      ha = FIL.map(([x, y]) => pose(mk('div', 'halo', rac), (x - 165) * k, (y - 165) * k, 330 * k, 330 * k));
      cp = pose(mk('div', 'coup', rac), KX * k, 0, KW * k, H0 * k); co = image('ins_couteau.jpg', cp); pose(co, 0, 0, KW * 8 * k, H0 * k); cp.style.visibility = 'hidden';
      tx = toile(PLQ[2] * k, PLQ[3] * k, rac); tx.c.style.left = (PLQ[0] - PLQ[2] / 2) * k + 'px'; tx.c.style.top = (PLQ[1] - PLQ[3] / 2) * k + 'px'; pose(bt, 775 * k, 20 * k, 360 * k, 565 * k); rac.appendChild(bt); der = ''; dv = -1; police(['700 20px OST'], () => { der = ''; texte(); }); montre();
    };
    const texte = () => {
      if (!tx) return; const s = cd > 0 ? 'RÉARMEMENT ' + Math.ceil(cd) + ' s' : 'COUPLER', i = s + arm; if (i === der) return; der = i; const { g, w, h } = tx; g.clearRect(0, 0, w, h); g.fillStyle = '#1a1510'; g.globalAlpha = arm && cd <= 0 ? .95 : .55; g.textAlign = 'center'; g.textBaseline = 'middle'; const F = (cd > 0 ? 17 : 26) * k; g.font = '700 ' + F + 'px OST'; espace(g, s, w / 2, h / 2 + F * .05, (cd > 0 ? .6 : 2.6) * k); g.globalAlpha = 1;
    };
    const montre = () => {
      if (!la) return; const v = Math.round(L * 500) / 500; if (v !== dv) { dv = v; ls.style.opacity = (lisse(.10, .42, v)).toFixed(3); la.style.opacity = Math.pow(clamp((v - .26) / .74, 0, 1), 1.45).toFixed(3); const q = Math.pow(v, 2.6).toFixed(3); for (const e of ha) e.style.opacity = q; }
      const n = Math.round(th); if (n !== cp._n) { cp._n = n; cp.style.visibility = n >= 7 ? 'hidden' : 'visible'; if (n < 7) co.style.transform = 'translate3d(' + -n * KW * k + 'px,0,0)'; }
    };
    const f = dt => {
      L += (Lc - L) * (1 - Math.exp(-dt / (Lc > L ? .055 : .085))); if (Math.abs(Lc - L) < .002) L = Lc;
      if (ferme > 0) { ferme -= dt; if (ferme <= 0) thc = 7; }
      if (th !== thc) { if (thc === 0) { th = Math.max(0, th - dt * 62); } else { tv += dt * 260; th = Math.min(7, th + tv * dt); if (th >= 7) tv = 0; } } montre(); return rac.isConnected && (L !== Lc || th !== thc || ferme > 0);
    };
    const appui = e => { if (e) e.preventDefault(); if (!arm || cd > 0 || thc === 0) return; thc = 0; tv = 0; const r = o.onAppui ? o.onAppui() : undefined; ferme = r === undefined || r >= 1 || r === true ? 1.6 : .30; anime(f); };
    bt.addEventListener('pointerdown', appui); bt.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') appui(e); });
    const fin = mesure(el, bati);
    return { el: rac, set(rad, c, a) { Lc = typeof rad === 'number' && isFinite(rad) ? Math.abs(Math.sin(rad / 2)) : 0; cd = Math.max(0, fini(c, 0)); arm = a === undefined ? true : !!a; if (cd > cd0 + .5 && thc === 0) ferme = Math.max(ferme, .2); cd0 = cd; bt.disabled = !arm || cd > 0; texte(); if (L !== Lc) anime(f); }, get h() { return H0 * k; }, detruire() { fin(); actifs.delete(f); for (const x of rac.querySelectorAll('canvas')) vider(x); rac.remove(); } };
  };

  /* ================= INTERRUPTEUR ================= */
  M.interrupteur = (el, o) => {
    o = o || {}; const rac = mk('div', 'ins ins-int', el), inp = mk('input', '', rac), lab = mk('span', 'lab', rac), lev = mk('span', 'lev', rac), im = image('ins_levier.webp', lev); let x = o.etat ? 4 : 0, n = -1; inp.type = 'checkbox'; inp.setAttribute('switch', ''); inp.checked = !!o.etat; if (o.label) { lab.textContent = o.label; inp.setAttribute('aria-label', o.label); } else lab.remove();
    const W = 76, H = 48; im.style.width = W * 5 + 'px'; im.style.height = W * 5 * 168 / 1320 + 'px'; im.style.top = (H - W * 168 / 264) / 2 + 'px'; im.style.willChange = 'transform';
    const m = () => { const k = Math.round(x); if (k !== n) { n = k; im.style.transform = 'translate3d(' + -k * W + 'px,0,0)'; } }, f = dt => { const c = inp.checked ? 4 : 0; x = c > x ? Math.min(c, x + dt * 46) : Math.max(c, x - dt * 46); m(); return x !== c; };
    inp.addEventListener('change', () => { anime(f); if (o.onChange) o.onChange(inp.checked); }); m();
    return { el: rac, input: inp, set(b) { if (inp.checked !== !!b) { inp.checked = !!b; anime(f); } }, get etat() { return inp.checked; }, actif(b) { inp.disabled = !b; rac.classList.toggle('inerte', !b); }, label(s) { lab.textContent = s; inp.setAttribute('aria-label', s); if (!lab.parentNode) rac.insertBefore(lab, lev); } };
  };

  /* ================= MAINTIEN ================= */
  M.maintien = (btn, o) => {
    o = o || {}; let ms = Math.max(60, fini(o.ms, 900)), p = 0, id = null, fait = false, bl = false, d = -1; btn.classList.add('ins-mai'); if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
    const j = mk('span', 'jauge', btn); mk('span', 'filet', btn); const F = mk('span', 'fait', btn); for (const e of btn.querySelectorAll('.jauge,.filet,.fait')) e.setAttribute('aria-hidden', 'true'); muet(btn);
    const f = dt => {
      const tient = id !== null && !fait && !bl && !btn.disabled; p = tient ? Math.min(1, p + dt * 1000 / ms) : Math.max(0, p - dt * 1000 / Math.min(ms, 1400) * 2.4); const v = Math.round(p * 1000) / 1000; if (v !== d) { d = v; j.style.transform = 'scaleX(' + v + ')'; if (o.onTick && !fait) o.onTick(v); }
      if (tient && p >= 1) { fait = true; if (F.animate) F.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); if (o.onDone) o.onDone(); } return p > 0 || (id !== null && !fait);
    };
    const bas = (i, e) => { if (id !== null || bl || btn.disabled) return; id = i; fait = false; if (e) e.preventDefault(); anime(f); }, haut = i => { if (id === i || i === undefined) { id = null; if (fait) { fait = false; } anime(f); } };
    btn.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; bas(e.pointerId, e); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } });
    btn.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const r = btn.getBoundingClientRect(); if (e.clientX < r.left - 26 || e.clientX > r.right + 26 || e.clientY < r.top - 26 || e.clientY > r.bottom + 26) haut(e.pointerId); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(t, e => haut(e.pointerId));
    btn.addEventListener('keydown', e => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) bas('k', e); }); btn.addEventListener('keyup', () => haut('k')); btn.addEventListener('blur', () => haut('k'));
    return { el: btn, get p() { return p; }, duree(x) { ms = Math.max(60, fini(x, ms)); }, bloque(b) { bl = !!b; }, annule() { id = null; anime(f); } };
  };
})();
