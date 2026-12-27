/* Interface — outils communs, mise en page, en-tête, bandeau, projets, journal, barre d'action. */
(function () {
  'use strict';
  const G = globalThis.G, V = globalThis.V, M = globalThis.M;
  const U = globalThis.U = { actes: {}, doigt: 0, act: -1, W: 390, H: 763, inst: {}, avis: 0 };
  const $ = U.$ = id => document.getElementById(id);
  const el = U.el = (tag, cls, par, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = G.fr(txt); if (par) par.appendChild(n); return n; };
  const tx = U.tx = (n, s) => { s = s === undefined || s === null ? '' : String(s); if (n._t !== s) { n._t = s; n.textContent = G.fr(s); } };
  const cl = U.cl = (n, c, b) => { b = !!b; const k = '_c' + c; if (n[k] !== b) { n[k] = b; n.classList.toggle(c, b); } };
  const vis = U.vis = (n, b) => { b = !!b; if (n._v !== b) { n._v = b; n.hidden = !b; } };
  const st = U.st = (n, p, v) => { const k = '_s' + p; if (n[k] !== v) { n[k] = v; n.style[p] = v; } };
  U.son = nom => { try { globalThis.A.fx(nom); } catch (e) { /* le son ne bloque jamais le jeu */ } };

  /* ---------- toucher ---------- */
  addEventListener('pointerdown', e => { U.cible = e.target; U.doigt++; U.tDoigt = performance.now(); }, { capture: true, passive: true });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { U.doigt = 0; }, { capture: true, passive: true });
  for (const t of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => { if (!(e.target.closest && e.target.closest('textarea,input'))) e.preventDefault(); }, { passive: false });

  /* ---------- bulle : pourquoi un bouton refuse ---------- */
  let tb = 0; U.bulle = s => { const b = $('bulle'); b.textContent = G.fr(s); b.hidden = false; b.classList.remove('vu'); void b.offsetWidth; b.classList.add('vu'); clearTimeout(tb); tb = setTimeout(() => { b.hidden = true; }, 2100); };

  /* bouton : deux lignes, état refusé expliqué. o.vite : agit dès que le doigt se pose */
  U.bt = (par, cls, fn, o) => {
    o = o || {}; const b = el('button', 'bt ' + (cls || ''), par), t = el('span', 'bt-t', b), s = el('span', 'bt-s', b); b.type = 'button'; let pq = '', ok = true, tP = 0; b._ne = performance.now();
    const agir = () => { if (performance.now() - b._ne < 260) return; if (!ok) { U.son('clic'); b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); if (pq) U.bulle(typeof pq === 'function' ? pq() : pq); return; } fn(); };
    if (o.vite) { b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; tP = performance.now(); agir(); }); b.addEventListener('click', e => { if (performance.now() - tP > 900 && e.detail === 0) agir(); }); } else b.addEventListener('click', agir);
    return { el: b, set(a, c, k, p) { tx(t, a); tx(s, c || ''); vis(s, !!c); ok = k !== false; pq = p || ''; cl(b, 'off', !ok); b.setAttribute('aria-disabled', ok ? 'false' : 'true'); return this; }, vis(v) { if (v && b.hidden) b._ne = performance.now(); vis(b, v); return this; }, get ok() { return ok; } };
  };

  /* ---------- coûts ---------- */
  const NOMS = { E: a => a === 1 ? ['étude', 'études'] : a >= 2 && a < 5 ? ['calcul', 'calcul'] : ['', ''], conf: () => ['point de confiance', 'points de confiance'] };
  U.prix = (k, v) => k === 'F' ? G.F(v) : k === 'An' ? G.acts[5].ans(v) : k === 'E' ? G.int(v) + ' ' + NOMS.E(G.S.act)[v > 1 ? 1 : 0] : k === 'conf' ? G.int(v) + ' ' + NOMS.conf()[v > 1 ? 1 : 0] : G.int(v);
  U.cout = c => Object.keys(c).filter(k => c[k] > 0).map(k => U.prix(k, c[k])).join(' · ');
  U.manque = c => { const S = G.S, L = []; for (const k in c) { const v = k === 'dir' ? 0 : S[k] || 0; if (v + 1e-9 < c[k]) L.push(U.prix(k, c[k] - v)); } const X = G.acts[S.act]; if (c.E && X.capE && S.act >= 1 && S.act <= 4 && c.E > X.capE(S)) return 'Au-delà du plafond de ' + G.int(X.capE(S)) + '. ' + ['', 'Ajouter un agent au Bureau.', 'Une direction du Calcul le relèvera.', 'La précision le relèvera.', 'La puissance le relèvera.'][S.act]; return L.length ? 'Il manque ' + L.join(' et ') : ''; };
  /* plafond atteint alors qu'un projet demande davantage */
  U.plaf = S => { const X = G.acts[S.act], m = X.capE(S), t = G.int(S.E) + ' / ' + G.int(m); return S.E >= m - .5 && G.visible().some(p => (G.cost(p).E || 0) > m) ? [t, 'al'] : t; };

  /* ---------- sections de la liste ---------- */
  U.sec = (titre, cls) => { const s = el('section', 'sec ' + (cls || ''), $('liste')); if (titre) el('h2', '', s, titre); return s; };
  /* rangée : nom, valeur, détail, puis commandes */
  U.rang = (par, nom) => { const r = el('div', 'rg', par), g = el('div', 'rg-g', r), h = el('div', 'rg-h', g), n = el('b', '', h, nom), v = el('span', 'rg-v', h), d = el('div', 'rg-d', g), c = el('div', 'rg-c', r); return { el: r, nom: n, c, set(a, b) { tx(v, a || ''); tx(d, b || ''); vis(d, !!b); return this; }, vis(b) { vis(r, b); return this; } }; };

  /* ---------- projets ---------- */
  let pj = null, pjm = new Map();
  U.projets = () => { pjm = new Map(); pj = el('section', 'sec projets', $('liste')); return pj; };
  U.majProjets = () => {
    if (!pj) return; const S = G.S, L = G.visible(), vu = new Set();
    for (const p of L) {
      vu.add(p.id); let f = pjm.get(p.id);
      if (!f) {
        if (U.doigt && performance.now() - (U.tDoigt || 0) < 4000) continue; /* rien ne bouge sous le doigt */
        f = { b: el('button', 'fiche neuf', pj) }; f.b.type = 'button'; f.t = el('b', '', f.b, G.val(p.t)); f.d = el('span', 'fi-d', f.b); f.c = el('span', 'fi-c', f.b); f.n = performance.now(); pjm.set(p.id, f); U.son('papier');
        f.b.addEventListener('click', e => { if (performance.now() - f.n < 350 || G.paused() || (e.detail && U.cible && !f.b.contains(U.cible))) return; const c = G.cost(p); if (!G.canPay(c) || (p.ok && !p.ok(G.S))) { f.b.classList.remove('non'); void f.b.offsetWidth; f.b.classList.add('non'); U.son('clic'); U.bulle(U.manque(c) || 'Pas encore autorisé'); return; } if (G.buy(p.id)) { U.sauver && U.sauver(); U.majProjets(); } });
      }
      const c = G.cost(p), ok = G.canPay(c) && (!p.ok || p.ok(S)); tx(f.d, G.val(p.d)); vis(f.d, !!G.val(p.d)); tx(f.c, U.cout(c) || (S.act === 5 ? 'Sans frais' : 'Gratuit')); cl(f.b, 'pret', ok);
    }
    for (const [id, f] of pjm) if (!vu.has(id)) { pjm.delete(id); const b = f.b; b.disabled = true; b.classList.add('pris'); const ote = () => { if (U.doigt && performance.now() - (U.tDoigt || 0) < 4000) setTimeout(ote, 80); else b.remove(); }; setTimeout(ote, G.S.pr[id] ? 330 : 0); }
    vis(pj, pjm.size > 0);
  };

  /* ---------- journal ---------- */
  let jr = null, jrN = -1;
  U.journal = titre => { jr = U.sec(titre || 'Journal', 'jr'); jr.lst = el('div', 'jr-l', jr); jrN = -1; const b = el('button', 'lien', $('liste'), 'Réglages et sauvegarde'); b.type = 'button'; b.addEventListener('click', () => U.reglages()); };
  U.majJournal = () => { if (!jr) return; const L = G.S.log, k = L.length ? L[0].d + L[0].x + L.length : ''; if (k === jrN) return; jrN = k; jr.lst.textContent = ''; for (const e of L.slice(0, 16)) { const p = el('p', e.c ? 'j-' + e.c : '', jr.lst); if (e.d) el('i', '', p, e.d); p.appendChild(document.createTextNode(G.fr(e.x))); } };
  let tDit = 0; U.dit = (s, c) => { const d = $('dit'); d.textContent = G.fr(s); d.className = c === 'a' ? 'vu al' : c === 'j' ? 'vu ja' : 'vu'; clearTimeout(tDit); tDit = setTimeout(() => { d.className = ''; }, 5200 + s.length * 55); };

  /* ---------- bandeau ---------- */
  let bd = []; U.bandeau = L => { const b = $('band'); b.textContent = ''; bd = L.map(c => { const n = el(c.tap ? 'button' : 'div', 'ce', b); const l = el('span', 'ce-l', n, c.l), v = el('span', 'ce-v', n); if (c.tap) { n.type = 'button'; n.addEventListener('click', c.tap); } return { c, n, l, v }; }); vis(b, L.length > 0); };
  U.majBandeau = () => { for (const x of bd) { const r = x.c.f(G.S); if (Array.isArray(r)) { tx(x.v, r[0]); cl(x.n, 'al', r[1] === 'al'); cl(x.n, 'bon', r[1] === 'bon'); if (r[2] !== undefined) tx(x.l, r[2]); } else tx(x.v, r); if (x.c.vis) vis(x.n, x.c.vis(G.S)); } };

  /* ---------- toiles 2D ---------- */
  U.toile = (par, h, cls) => { const c = el('canvas', 'toile ' + (cls || ''), par); c.style.height = h + 'px'; const o = { c, g: c.getContext('2d'), w: 0, h, prep() { const w = c.clientWidth || U.W - 32, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } o.w = w; o.g.setTransform(d, 0, 0, d, 0, 0); o.g.clearRect(0, 0, w, h); return o.g; } }; return o; };

  /* ---------- en-tête ---------- */
  U.tete = mode => {
    const c = $('cpt'), h = $('hdc'); if (!U.cpt) { U.cpt = M.compteur(c); }
    const cote = mode === 'compteur' || mode === 'console'; cl($('hd'), 'cote', cote); U.cote = cote; U.modeC = mode; U.cpt.mode(mode); U.tailleTete();
    if (U.cad) { U.cad.detruire(); U.cad = null; } if (mode === 'console') { U.cad = M.cadran(U.cpt.trou); }
    if (!h._f) { h._f = 1; const a = el('button', 'hc hc-c', h); a.type = 'button'; U.hc = { l1: el('span', 'hc-l', a, 'Contrats actifs'), v1: el('span', 'hc-v', a) }; a.addEventListener('click', () => { if (U.voirContrat) U.voirContrat(); }); const b = el('button', 'hc hc-p', h); b.type = 'button'; b.setAttribute('aria-label', 'Réglages'); U.hc.l2 = el('span', 'hc-l', b, 'Puissance'); U.hc.v2 = el('span', 'hc-v', b); b.addEventListener('click', () => { if (U.reglages) U.reglages(); }); }
  };
  U.tailleTete = () => { const W = U.W, m = U.modeC; if (!U.cpt) return; let w = m === 'compteur' ? Math.min(W * .755, 330) : m === 'console' ? Math.min(W * .765, 330) : m === 'nu' ? W - 36 : m === 'craie' ? Math.min(W - 90, 300) : W - 40; if (U.H < 610 && U.cote) w *= .9; U.cpt.taille(Math.round(w)); };
  U.majTete = (S, tps) => {
    U.cpt.set(S.wh, tps); if (U.cad && S.a2) U.cad.set({ f: S.a2.f });
    if (U.hc) { tx(U.hc.v1, S.contrats >= 1e6 && U.cote ? G.num(S.contrats / 1e6, S.contrats < 1e8 ? 1 : 0) + ' M' : S.contrats >= 1e9 ? G.words(S.contrats) : G.int(S.contrats)); }
  };

  /* ---------- mise en page ---------- */
  U.disposer = () => {
    const a = $('app'); U.H = a.clientHeight || innerHeight; U.W = a.clientWidth || innerWidth; const k = U.actes[U.act]; U.tailleTete(); if (k && k.plein) st($('vue'), 'height', ''); else if (U.act === 1 && G.S.a1 && G.S.a1.dam && k.o && k.o.dam) { U.disposerDam(); return; } else { const f = (k && k.part) || .36, pris = ['hd', 'cons', 'band', 'barre'].reduce((s, i) => s + $(i).offsetHeight, 0); let h = G.clamp(U.H * f, 176, 380); if (pris) h = Math.max(120, Math.min(h, U.H - pris - 150)); st($('vue'), 'height', Math.round(h) + 'px'); } V.resize(); if (k && k.taille) k.taille();
  };
  addEventListener('resize', () => { clearTimeout(U._r); U._r = setTimeout(U.disposer, 60); });

  /* ---------- monter un acte ---------- */
  U.demonter = () => { const av = U.actes[U.act]; if (av && av.quitter) av.quitter(); for (const i in U.inst) { const x = U.inst[i]; if (x && x.detruire) x.detruire(); } U.inst = {}; pj = jr = null; for (const id of ['liste', 'ov', 'barre', 'band']) $(id).textContent = ''; $('dit').className = ''; bd = []; };
  U.monter = n => {
    const a = $('app'), k = U.actes[n]; U.demonter(); U.act = n;
    for (const q in a) if (q.startsWith('_c')) delete a[q]; a.className = 'a' + n + (k.plein ? ' plein' : ''); cl($('band'), 'mort', false); st(a, 'cssText', ''); $('corps').scrollTop = 0; for (const id of ['cons', 'band', 'barre', 'corps', 'hd', 'hdc', 'dit']) { $(id).hidden = false; $(id)._v = true; }
    V.st = {}; U.tete(typeof k.tete === 'function' ? k.tete(G.S) : k.tete); k.monter(G.S); V.set(typeof k.scene === 'function' ? k.scene(G.S) : k.scene); U.disposer(); U.maj(true); U.disposer();
  };
  /* textes : 8 fois par seconde ; scène : chaque image */
  U.maj = force => { const S = G.S, k = U.actes[U.act]; if (!k) return; k.maj(S); U.majProjets(); U.majBandeau(); U.majJournal(); const c = G.acts[S.act].consigne ? G.acts[S.act].consigne(S) : ''; const z = $('cons'); tx(z, c); if (z._vide !== !c) { z._vide = !c; cl(z, 'vide', !c); if (!force && !k.plein) U.disposer(); } cl(z, 'mene', !!(c && k.mene && k.mene(S, c))); };
  /* toucher la consigne amène à ce qui la concerne */
  U.montre = n => { const c = $('corps'); if (!n || n.hidden) return; const but = () => Math.max(0, n.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - 10), a = U.act, t = performance.now(); c.scrollTo({ top: but(), behavior: V.calme ? 'auto' : 'smooth' }); setTimeout(() => { if (U.act === a && n.isConnected && !n.hidden && (U.tDoigt || 0) < t) c.scrollTop = but(); }, 750); };
  $('cons').addEventListener('click', () => { const k = U.actes[U.act]; if (!k || !k.mene || G.paused()) return; const n = k.mene(G.S, $('cons')._t || ''); if (n) U.montre(n); });
})();
