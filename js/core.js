/* Le Compteur — noyau : nombres, texte, état, cartes, projets, événements. Aucune dépendance au navigateur. */
(function () {
  'use strict';
  const G = globalThis.G = {};
  G.VERSION = 1; /* format des sauvegardes */
  G.EDITION = '1.1'; G.JOUR = '27 décembre 2026'; /* version du jeu, affichée à l'ouverture et dans les réglages */

  /* ---------- maths ---------- */
  G.clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.smooth = t => { t = G.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  /* table : [[x, y], …] croissante en x, interpolation linéaire (log si demandé) */
  G.interp = (tab, x, log) => {
    if (x <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) {
      const [x0, y0] = tab[i - 1], [x1, y1] = tab[i], k = (x - x0) / (x1 - x0);
      return log ? Math.exp(G.lerp(Math.log(y0), Math.log(y1), k)) : G.lerp(y0, y1, k);
    }
    return tab[tab.length - 1][1];
  };
  /* générateur pseudo-aléatoire dont l'état est sauvegardé : une partie rechargée ne change pas de destin */
  G.rnd = () => {
    const S = G.S; let a = S.seed = (S.seed + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  /* ---------- texte ---------- */
  const NN = '\u202F', NB = '\u00A0';
  /* typographie française : espaces insécables, apostrophes, groupes de chiffres */
  G.fr = s => String(s)
    .replace(/'/g, '’')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + NN)
    .replace(/ ([;!?])/g, NN + '$1')
    .replace(/ :/g, NB + ':')
    .replace(/« /g, '«' + NB).replace(/ »/g, NB + '»')
    .replace(/(\d) (?=(?:F|€|%|kWh|MWh|GWh|TWh|PWh|Wh|W|kW|MW|GW|TW|PW|V|kV|Hz|m|km|km²|h|min|s|°C|t|kg|Mt|Gt|ans?|c|foyers|abonnés|Md)(?![\wÀ-ÿ]))/g, '$1' + NB)
    .replace(/n° /g, 'n°' + NB).replace(/— /g, '—' + NB);

  G.int = n => {
    if (!isFinite(n)) return '∞';
    n = Math.floor(n + 1e-9);
    const neg = n < 0; n = Math.abs(n);
    let s = n < 1e21 ? n.toFixed(0) : BigInt(n).toString();
    return (neg ? '−' : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, NN);
  };
  /* nombre lisible : 3 chiffres significatifs, virgule */
  G.num = (n, d) => {
    if (!isFinite(n)) return '∞';
    if (d === undefined) { const a = Math.abs(n); d = a >= 100 ? 0 : a >= 10 ? 1 : 2; if (a === 0) d = 0; }
    const neg = n < 0; const s = Math.abs(n).toFixed(d).split('.');
    return (neg ? '−' : '') + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, NN) + (s[1] ? ',' + s[1] : '');
  };
  G.pct = (x, d = 0) => G.num(x * 100, d) + NB + '%';
  const SI = ['', 'k', 'M', 'G', 'T', 'P', 'E', 'Z', 'Y', 'R', 'Q'];
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  G.sup = n => String(n).split('').map(c => SUP[c] || c).join('');
  G.sci = (n, d = 1) => { if (!n) return '0'; const e = Math.floor(Math.log10(Math.abs(n)) + 1e-9); const m = n / Math.pow(10, e); return G.num(m, d) + ' × 10' + G.sup(e); };
  G.si = (n, u, d) => {
    if (n === 0) return '0' + NB + u;
    const a = Math.abs(n); if (a < 1) return G.num(n, a < .1 ? 3 : 2) + NB + u;
    let i = Math.floor(Math.log10(a) / 3 + 1e-9);
    if (i > 10) return G.sci(n) + NB + u;
    let v = n / Math.pow(10, 3 * i);
    if (Math.abs(v) >= 999.5 && i < 10) { i++; v /= 1000; }
    const av = Math.abs(v);
    return G.num(v, d !== undefined ? d : av >= 100 ? 0 : av >= 10 ? 1 : 2) + NB + SI[i] + u;
  };
  /* argent : centimes au début, puis francs, milliers, millions, milliards */
  G.F = n => {
    n *= (G.S && G.S.fx) || 1; const a = Math.abs(n), u = NB + (G.S && G.S.euro ? '€' : 'F');
    if (a < 100) return G.num(n, 2) + u;
    if (a < 1e5) return G.int(n) + u;
    if (a < 1e6) return G.num(n / 1e3, a < 1e5 ? 1 : 0) + NB + 'k' + (G.S && G.S.euro ? '€' : 'F');
    if (a < 1e9) return G.num(n / 1e6, a < 1e7 ? 2 : a < 1e8 ? 1 : 0) + NB + 'M' + (G.S && G.S.euro ? '€' : 'F');
    if (a >= 1e13) return G.int(n / 1e9) + NB + 'Md' + NB + (G.S && G.S.euro ? '€' : 'F');
    return G.num(n / 1e9, a < 1e10 ? 2 : a < 1e11 ? 1 : 0) + NB + 'Md' + NB + (G.S && G.S.euro ? '€' : 'F');
  };
  /* noms des grands nombres (échelle longue française) */
  const BIG = [[1e30, 'quintillion'], [1e27, 'quadrilliard'], [1e24, 'quadrillion'], [1e21, 'trilliard'], [1e18, 'trillion'], [1e15, 'billiard'], [1e12, 'billion'], [1e9, 'milliard'], [1e6, 'million']];
  G.words = n => { for (const [v, w] of BIG) if (n >= v) { const x = n / v; return G.num(x, x < 10 ? 2 : x < 100 ? 1 : 0) + ' ' + w + (x >= 2 ? 's' : ''); } return G.int(n); };
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const JM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  G.MOIS = MOIS;
  G.date = y => { const a = Math.floor(y + 1e-7); let d = Math.floor((y - a) * 365 + 1e-4), m = 0; while (m < 11 && d >= JM[m]) d -= JM[m++]; d = Math.max(0, d); return (d === 0 ? '1er' : d + 1) + ' ' + MOIS[m] + ' ' + a; };
  G.moisAn = y => MOIS[Math.min(11, Math.floor((y - Math.floor(y)) * 12))] + ' ' + Math.floor(y);
  G.saison = y => { const m = Math.floor((y - Math.floor(y)) * 12); return m < 2 || m === 11 ? 'hiver' : m < 5 ? 'printemps' : m < 8 ? 'été' : 'automne'; };
  G.D = (j, m, a) => { let d = j - 1; for (let i = 0; i < m - 1; i++) d += JM[i]; return a + (d + .01) / 365; };
  G.duree = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' h ' + String(m).padStart(2, '0') + ' min' : m ? m + ' min ' + String(s % 60).padStart(2, '0') + ' s' : s + ' s'; };

  /* ---------- état ---------- */
  G.fresh = seed => ({
    v: G.VERSION, seed: seed || 20260, act: 0, y: G.D(14, 11, 1886), play: 0, wh: 0, whAct: {}, turns: 0, contrats: 0,
    F: 0, E: 0, conf: 50, euro: false, fx: 1,
    log: [], q: [], pr: {}, vu: {}, fl: {}, n: {}, abs: [], jalons: [], choix: {},
    real: { s: 0, wh: 0, t0: 0 }, opt: { son: 1, vib: 1, calme: 0 },
    a0: null, a1: null, a2: null, a3: null, a4: null, a5: null
  });
  G.S = null;
  G.on = {}; /* crochets pour l'interface : say, card, buy, fx */
  G.emit = (k, ...a) => { const f = G.on[k]; if (f) f(...a); };

  /* ---------- journal ---------- */
  G.say = (x, c) => {
    const S = G.S; S.log.unshift({ d: G.stamp ? G.stamp() : '', x, c: c || '' });
    if (S.log.length > 60) S.log.length = 60;
    G.emit('say', x, c);
  };

  /* ---------- cartes (lettres, télégrammes, décisions) ---------- */
  G.cards = {};
  G.C = (id, def) => { G.cards[id] = def; };
  G.card = (id, p) => {
    const S = G.S; if (!G.cards[id]) throw new Error('carte inconnue : ' + id);
    if (S.q.some(c => c.id === id)) return;
    S.q.push({ id, p: p || {}, d: G.stamp ? G.stamp() : '' }); G.emit('card', id);
  };
  G.val = (f, ...a) => typeof f === 'function' ? f(G.S, ...a) : f;
  G.choose = i => {
    const S = G.S, c = S.q[0]; if (!c) return false;
    const def = G.cards[c.id], opts = G.val(def.o, c.p) || [{ t: 'Classer' }], o = opts[i];
    if (!o || (o.ok && !o.ok(S, c.p))) return false;
    S.q.shift();
    if (opts.length > 1 || o.k) S.choix[c.id] = o.k || i;
    if (o.do) o.do(S, c.p);
    G.emit('choose', c.id, i); return true;
  };
  G.paused = () => { const S = G.S; return S.q.length > 0; };

  /* ---------- projets ---------- */
  G.projects = []; G.pid = {};
  G.P = def => { G.projects.push(def); if (G.pid[def.id]) throw new Error('projet en double ' + def.id); G.pid[def.id] = def; };
  G.cost = p => G.val(p.c) || {};
  G.canPay = c => { const S = G.S; for (const k in c) { if (k === 'dir') { if (!S.a2 || S.a2.dirLibre < c[k]) return false; } else if ((S[k] || 0) + 1e-9 < c[k]) return false; } return true; };
  G.pay = c => { const S = G.S; for (const k in c) { if (k === 'dir') S.a2.dirLibre -= c[k]; else S[k] -= c[k]; } };
  G.scanProjects = () => {
    const S = G.S; let ch = false;
    for (const p of G.projects) {
      if (p.act !== S.act || S.pr[p.id] || S.vu[p.id]) continue;
      if (p.w(S)) { S.vu[p.id] = Math.round(S.play * 10) / 10 || .1; ch = true; G.emit('project', p); }
    }
    return ch;
  };
  G.visible = () => { const S = G.S; return G.projects.filter(p => p.act === S.act && S.vu[p.id] && !S.pr[p.id] && !(p.x && p.x(S))).sort((a, b) => S.vu[a.id] - S.vu[b.id]); };
  G.buy = id => {
    const S = G.S, p = G.pid[id]; if (!p || S.pr[id] || !S.vu[id] || (p.x && p.x(S))) return false;
    const c = G.cost(p); if (!G.canPay(c) || (p.ok && !p.ok(S))) return false;
    G.pay(c); S.pr[id] = Math.round(S.play * 10) / 10 || .1;
    if (p.do) p.do(S);
    if (p.r) { delete S.pr[id]; S.n[id] = (S.n[id] || 0) + 1; }
    if (p.m) G.say(G.val(p.m)); G.emit('buy', id); return true;
  };

  /* ---------- événements à déclencheur ---------- */
  G.events = [];
  G.Ev = (act, id, w, f) => { G.events.push({ act, id, w, f }); };
  G.scanEvents = () => {
    const S = G.S;
    for (const e of G.events) { if (e.act !== S.act || S.fl[e.id]) continue; if (e.w(S)) { S.fl[e.id] = 1; e.f(S); if (S.q.length) return; } }
  };

  /* ---------- pas de simulation ---------- */
  G.acts = {};
  let acc = 0;
  G.step = dt => {
    const S = G.S; if (G.paused()) return;
    S.play += dt;
    G.acts[S.act].tick(S, dt);
    acc += dt; if (acc >= .25) { acc = 0; G.scanEvents(); if (!G.paused()) G.scanProjects(); }
  };
  G.addWh = w => { const S = G.S; if (w > 0 && isFinite(w)) S.wh += w; };
  G.jalon = (id, txt) => { const S = G.S; if (S.fl['j_' + id]) return; S.fl['j_' + id] = 1; S.jalons.push({ x: txt, s: Math.round(S.play) }); G.say(txt + ' en ' + G.duree(S.play) + '.', 'j'); };
  G.stamp = () => { const S = G.S; const a = G.acts[S.act]; return a && a.stamp ? a.stamp(S) : G.date(S.y); };
  G.goAct = n => { const S = G.S; S.whAct[S.act] = S.wh; S.act = n; G.acts[n].init(S); G.emit('act', n); };
})();
