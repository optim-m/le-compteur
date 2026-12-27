/* Sauvegarde : deux emplacements locaux alternés avec somme de contrôle, copie privée en ligne si elle existe, code exportable, reprises par acte. */
(function () {
  'use strict';
  const G = globalThis.G, K = 'compteur.';
  /* pret : rien ne s'écrit avant que le joueur ait repris (sinon la date d'absence est perdue) ; attente : aucune écriture en ligne tant qu'une partie du compte attend une réponse */
  const X = globalThis.X = { db: null, moi: null, etat: '', bloque: false, pret: false, attente: false, enLigne: false };
  const mem = {}, lit = k => { try { const v = localStorage.getItem(K + k); if (v !== null) return v; } catch (e) { /* stockage refusé */ } return mem[k] || null; };
  const ecrit = (k, v) => { try { localStorage.setItem(K + k, v); delete mem[k]; return true; } catch (e) { mem[k] = v; return false; } }, ote = k => { delete mem[k]; try { localStorage.removeItem(K + k); } catch (e) { /* stockage refusé */ } };
  X.lit = lit; X.ecrit = ecrit;
  const somme = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const emballe = S => { const j = JSON.stringify(S); return somme(j) + '|' + j; };
  const deballe = t => { if (!t || typeof t !== 'string') return null; const i = t.indexOf('|'); if (i < 0) return null; const j = t.slice(i + 1); if (somme(j) !== t.slice(0, i)) return null; try { const S = JSON.parse(j); return valide(S) ? S : null; } catch (e) { return null; } };
  const valide = S => !!S && typeof S === 'object' && S.v >= 1 && S.act >= 0 && S.act <= 5 && Number.isFinite(S.wh) && Number.isFinite(S.play) && !!S['a' + S.act] && !!S.pr && !!S.fl && Array.isArray(S.log) && Array.isArray(S.q);
  X.valide = valide; let ab = 0, tDb = 0, vol = false, encore = false; const page = Math.random().toString(36).slice(2);
  /* complète un état d'une version antérieure ; une carte qui n'existe plus est retirée, pas la partie */
  const complete = S => { const f = G.fresh(); for (const k in f) if (S[k] === undefined) S[k] = f[k]; S.q = S.q.filter(c => c && G.cards[c.id]); return S; };
  const doc = n => X.db.doc('data/users/' + X.moi + '/' + n), garde = (p, ms) => Promise.race([Promise.resolve(p), new Promise((_, ko) => setTimeout(() => ko(new Error('délai')), ms))]);
  const envoyer = t => {
    const S = G.S; tDb = Date.now(); if (vol) { encore = true; return; } vol = true;
    garde(Promise.resolve().then(() => doc('partie').set({ d: t || emballe(S), s: S.nSave || 0, t: Date.now(), act: S.act, p: page })), 30000).then(() => { X.enLigne = true; }, () => { X.enLigne = false; }).then(() => { vol = false; if (encore) { encore = false; if (X.db && !X.attente && !X.bloque) envoyer(); } });
  };
  /* le jeu est-il ouvert ailleurs sur cet appareil ? les deux emplacements doivent être tels qu'on les a lus ou écrits */
  const vus = {}; X.autre = () => ['a', 'b'].some(k => { const t = lit(k); return t !== null && t !== vus[k]; });
  X.sauver = force => {
    const S = G.S; if (!S || X.bloque || !X.pret) return; if (X.autre()) { X.ailleurs && X.ailleurs(); return; } S.real.vu = Date.now(); S.nSave = (S.nSave || 0) + 1; const t = emballe(S); const k = ab ? 'b' : 'a'; if (ecrit(k, t)) { ab ^= 1; X.etat = 'ok'; } else X.etat = 'memoire'; vus[k] = lit(k);
    if (X.db && X.moi && !X.attente && (force || Date.now() - tDb > 45000)) envoyer(t);
  };
  /* la partie est-elle à l'abri quelque part ? */
  X.sur = () => X.etat !== 'memoire' || (X.enLigne && !X.attente);
  X.charger = () => { const c = ['a', 'b'].map(k => deballe(vus[k] = lit(k))).filter(Boolean).sort((p, q) => (q.nSave || 0) - (p.nSave || 0)); return c.length ? complete(c[0]) : null; };
  X.jalon = n => { const S = G.S; if (S && !X.bloque) ecrit('acte' + n, emballe(S)); };
  X.reprises = () => [1, 2, 3, 4, 5].filter(n => { const S = deballe(lit('acte' + n)); return S && S.real.t0 === G.S.real.t0; }); /* celles de cette partie seulement */ X.reprise = n => { const S = deballe(lit('acte' + n)); return S ? complete(S) : null; };
  /* ---------- code de partie : tout l'état, comprimé (LZW) puis écrit en caractères qui survivent à un message ---------- */
  const serre = o => {
    const D = new Map(), s = []; let n = 256, w = 9, a = 0, k = 0, p = o[0]; const met = c => { a |= c << k; k += w; while (k >= 8) { s.push(a & 255); a >>>= 8; k -= 8; } };
    for (let i = 1; i < o.length; i++) { const c = o[i], q = p * 256 + c, d = D.get(q); if (d !== undefined) { p = d; continue; } met(p); if (n < 65536) { if (n >= 1 << w) w++; D.set(q, n++); } p = c; }
    if (o.length) met(p); if (k > 0) s.push(a & 255); return Uint8Array.from(s);
  };
  const desserre = (s, max) => {
    const P = [], C = [], s2 = []; let n = 256, w = 9, a = 0, k = 0, i = 0, av = -1; const lis = () => { while (k < w) { if (i >= s.length) return -1; a |= s[i++] << k; k += 8; } const c = a & ((1 << w) - 1); a >>>= w; k -= w; return c; };
    const mot = c => { const r = []; while (c >= 256) { r.push(C[c - 256]); c = P[c - 256]; } r.push(c); return r.reverse(); };
    for (; ;) { const c = lis(); if (c < 0) break; let m; if (c < n) m = mot(c); else if (c === n && av >= 0) { m = mot(av); m.push(m[0]); } else return null; for (const x of m) s2.push(x); if (s2.length > max) return null; if (av >= 0 && n < 65536) { P.push(av); C.push(m[0]); n++; } if (n < 65536 && n >= 1 << w) w++; av = c; }
    return Uint8Array.from(s2);
  };
  X.serre = serre; X.desserre = desserre;
  const enTexte = o => { let b = ''; for (let i = 0; i < o.length; i += 4096) b += String.fromCharCode.apply(null, o.subarray(i, i + 4096)); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const enOctets = c => { const b = atob(c.replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; };
  X.code = () => 'CPT2.' + enTexte(serre(new TextEncoder().encode(emballe(G.S))));
  /* le code peut arriver coupé par des retours à la ligne ou entouré d'un message ; CPT1 : codes de la version 1.0 */
  X.decode = t => {
    t = String(t || ''); const D = []; for (const m of t.matchAll(/CPT[12]\./g)) D.unshift(m.index);
    for (const d of D.slice(0, 6)) {
      const M = []; for (const m of t.slice(d + 5).split(/\s+/)) { const c = /^[\w+\/=-]*/.exec(m)[0]; if (c) M.push(c); if (c !== m) break; }
      /* tout, puis sans les derniers mots, qui peuvent être ceux d'une signature */
      for (let n = M.length; n > 0 && n > M.length - 12; n--) try { let o = enOctets(M.slice(0, n).join('').replace(/=+$/, '')); if (t[d + 3] === '2') o = desserre(o, 4e6); const S = o && deballe(new TextDecoder().decode(o)); if (S) return complete(S); } catch (e) { /* essai suivant */ }
    }
    return null;
  };
  /* la partie remplacée reste récupérable ; une partie reçue à l'instant ne chasse pas celle qu'elle vient de remplacer */
  X.garde = force => { const S = G.S; if (S && S.play > 60 && (force || !(S.play - S.real.recu < 60))) ecrit('avant', emballe(S)); }; X.avant = () => { const S = deballe(lit('avant')); return S ? complete(S) : null; };
  X.effacer = () => { for (const k of ['a', 'b', 'avant', 'fin', 'acte1', 'acte2', 'acte3', 'acte4', 'acte5']) ote(k); X.attente = false; if (X.db && X.moi) try { Promise.resolve(doc('partie').delete()).catch(() => { }); } catch (e) { /* rien */ } };

  /* ---------- copie du compte : jamais attendue par le jeu ---------- */
  /* lit le document : { S } partie lisible, { v } document illisible, { rien } compte vide, { doute } réponse qui ne prouve rien */
  const lire = async () => { const r = await garde(doc('partie').get(), 20000); if (!r.exists) return r.metadata && r.metadata.fromCache ? { doute: 1 } : { rien: 1 }; const v = r.data() || {}, S = deballe(v.d); return S ? { S: complete(S), v } : { v }; };
  /* mettre de côté ce qu'on s'apprête à remplacer */
  X.ecarter = async v => { try { if (v) await garde(doc('avant').set(v), 15000); } catch (e) { /* sans copie de secours */ } X.attente = false; X.sauver(true); };
  /* premier contact ; suite(T, v) reçoit la partie du compte, ou null s'il n'y en a pas */
  X.ligne = async suite => {
    const c = globalThis.claude; let dit = false; const rend = (T, v) => { if (!dit) { dit = true; suite(T, v); } }; if (!c || !c.use) { rend(null); return; }
    try {
      const [db, u] = await garde(Promise.all([c.use('db'), c.use('user')]), 20000); if (!db || !u) { rend(null); return; } const id = await garde(u.id(), 20000); if (!id) { rend(null); return; }
      X.attente = true; X.db = db; X.moi = id; let r = await lire(); for (let i = 0; r.doute && i < 4; i++) { rend(null); await new Promise(k => setTimeout(k, 15000)); r = await lire(); }
      if (r.doute) { X.db = null; X.attente = false; } else if (r.S) { if (dit) X.tard && X.tard(r.S, r.v); else rend(r.S, r.v); } else { if (r.v) await X.ecarter(r.v); else { X.attente = false; X.sauver(true); } rend(null); }
    } catch (e) { X.db = null; X.attente = false; rend(null); }
  };
  /* au retour d'une longue absence : le compte a-t-il avancé ailleurs ? */
  X.relire = async suite => { if (!X.db || !X.moi || X.attente) return; X.attente = true; try { const r = await lire(); if (r.S && r.v.p !== page) { suite(r.S, r.v); return; } } catch (e) { /* hors ligne : la partie locale continue */ } X.attente = false; };
  X.emballe = emballe; X.deballe = t => { const S = deballe(t); return S ? complete(S) : null; };
})();
