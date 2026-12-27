/* Acte II — le 19 décembre 1978 (reconstitution du réseau) et le 4 novembre 2006 (l'Europe en trois îles). */
(function () {
  'use strict';
  const G = globalThis.G, { clamp, say, card, C } = G, A = G.acts[2], FR = G.FR, TAU = 2 * Math.PI;
  const EST = 8; /* Nancy : le morceau resté allumé */
  const ORD = [21, 18, 16, 19, 17, 14, 10, 23, 12, 20, 9, 8, 13, 7, 5, 4, 6, 2, 3, 1, 0, 11, 15, 22]; /* ordre de chute des lignes, Paris–Nancy d'abord */
  const BZ = 21;

  G.noir = {
    debut(S) { const a = S.a2; a.marge78 = Math.max(0, a.marge); a.al.length = 0; a.trip = 0; a.jour = 8.45 / 24; a.noir = { ph: 0, t: 0, i: 0, f: 50, V: 0, on: Array(15).fill(0), cap: 2, load: 0, venir: [], dernier: -1, tenu: 0, duree: 0, chutes: 0, ordre: [], fe: 50.03, phi: 1, tours: 0, garde: 0 }; G.emit('noir', 0); },
    voisins(n) { const s = new Set(); if (n.ph < 3) return n.ph === 2 && n.tenu >= 2 ? [0] : []; FR.E.forEach(([p, q]) => { if (n.on[p] && !n.on[q] && q !== EST) s.add(q); if (n.on[q] && !n.on[p] && p !== EST) s.add(p); }); return [...s]; },
    estPret(n) { return n.ph === 3 && !n.on[EST] && (n.on[9] || n.on[7]); },
    /* enclencher la région i */
    fermer(i) {
      const S = G.S, n = S.a2.noir; if (!n || n.venir.length > 1 || !this.voisins(n).includes(i)) return false; if (Math.abs(n.f - 50) > .6) { G.emit('refus'); return false; }
      if (n.ph === 2) n.ph = 3; n.on[i] = 1; n.ordre.push(i); const saut = .5 + .16 * G.rnd(); n.load += saut; n.venir.push({ i, t: 4.5, g: S.n.rechute || n.ordre.length % 5 ? 1 : .55 }); n.dernier = i;
      S.contrats += Math.round(FR.share[i] * 24e6 * .5); G.emit('ferme', i); return true;
    },
    /* accrocher l'Est au synchronoscope : renvoie 2 parfait, 1 rude, 0 raté */
    coupler() {
      const S = G.S, n = S.a2.noir; if (!n || !this.estPret(n) || n.cd > 0) return null; let d = n.phi % TAU; if (d > Math.PI) d -= TAU; d = Math.abs(d) * 180 / Math.PI; const gl = Math.abs(n.f - n.fe);
      if (d < 24 && gl < .35) { n.on[EST] = 1; n.ordre.push(EST); n.cap += 5; n.load += 5 * .62; G.emit('couple', 2); say('Fessenheim et l\'Allemagne sont de nouveau au bout du fil.'); return 2; }
      n.cd = 4; n.f += (n.f > n.fe ? -1 : 1) * .5 * Math.sin(d * Math.PI / 180) + (d > 90 ? .5 : 0); G.emit('couple', d < 50 ? 1 : 0); return d < 50 ? 1 : 0;
    },
    consigne(S) {
      const n = S.a2.noir; if (n.ph <= 1) return ''; if (n.ph === 2) return n.tenu >= 2 ? 'Enclencher Toulouse' : 'Vanne à main : amener la machine à 50, et la tenir'; const r = 15 - n.on.reduce((s, x) => s + x, 0);
      if (r === 0) return 'Tenir 50'; if (n.f < 49.4) return 'Ouvrir la vanne'; if (n.f > 50.6) return 'Fermer la vanne'; if (n.venir.length > 1) return 'Attendre que les centrales répondent'; if (r === 1) return 'Accrocher l\'Est : même vitesse, lampes éteintes'; return 'Encore ' + r + ' régions';
    },
    tick(S, dt) {
      const a = S.a2, n = a.noir; n.t += dt; if (n.cd > 0) n.cd -= dt;
      if (n.ph === 0) {
        n.f = 50 - Math.pow(n.t / 9, 2) * 3; a.f = n.f;
        while (n.i < ORD.length && n.t > 1.2 + n.i * .32) { a.hs[ORD[n.i]] = 1e9; if (n.i % 2 === 1 || n.i > 18) { const r = [9, 13, 10, 11, 12, 14, 7, 5, 6, 4, 3, 2, 1, 0][Math.floor(n.i / 2)]; if (r !== undefined) a.serv[r] = 0; } G.emit('declenche', ORD[n.i]); n.i++; }
        if (n.i >= ORD.length) for (let i = 0; i < 15; i++) if (i !== EST) a.serv[i] = 0;
        if (n.t > 10) { a.D = 0; a.P = 0; for (let i = 0; i < 15; i++) a.serv[i] = i === EST ? 1 : 0; S.contrats = 2400000; G.emit('noir', 1); card('noir1'); n.ph = .5; }
        return;
      }
      if (n.ph === 1) { a.f = 0; n.garde += dt; if (n.garde > 4) { card('noir2'); n.ph = 1.5; } return; }
      if (n.ph < 2) return;
      n.duree += dt; n.f = n.f0 ? n.f : (n.f0 = 1, 0);
      /* machines qui répondent, après leur délai */
      for (let i = n.venir.length - 1; i >= 0; i--) { const v = n.venir[i]; v.t -= dt; const r = dt / 3; if (v.t < 3 && v.g > 0) { const d = Math.min(v.g, r); n.cap += d; v.g -= d; } if (v.t <= 0) n.venir.splice(i, 1); }
      const fr = .06 * n.cap * Math.pow(clamp(n.f / 50, 0, 1.2), 2), L = n.load * Math.pow(clamp(n.f / 50, .2, 1.2), 1.6), Pm = n.V * n.cap; const amorti = n.load > 0 ? (50 - n.f) * .03 * n.cap : 0;
      const df = (Pm - L - fr + amorti) / n.cap * (n.ph === 2 ? 26 : 5.2); n.f = clamp(n.f + df * dt, 0, 56); a.f = n.f;
      n.phi += TAU * (n.f - n.fe) * dt * .8; if (n.phi < 0) n.phi += TAU * 50; if (n.phi > TAU * 50) n.phi -= TAU * 50;
      const bon = Math.abs(n.f - 50) < (n.ph === 2 ? .8 : .6);
      if (n.ph === 2) { n.tenu = bon ? n.tenu + dt : Math.max(0, n.tenu - dt * .5); }
      let P = 0; for (let i = 0; i < 15; i++) { const v = n.on[i] ? (n.venir.some(q => q.i === i) ? .55 : 1) * clamp(1 - Math.abs(n.f - 50) / 6, .3, 1) : i === EST ? 1 : 0; a.serv[i] += (v - a.serv[i]) * Math.min(1, dt * 2); if (n.on[i]) P += FR.share[i] * 38.5; } a.P = P * clamp(n.f / 50, 0, 1); a.D = 38.5; G.addWh(a.P * 1e9 * dt / 3600 * 40);
      FR.E.forEach(([p, q], i) => { a.hs[i] = n.on[p] && n.on[q] ? 0 : 1e9; a.q[i] = n.on[p] && n.on[q] ? .35 + .1 * Math.sin(i) : 0; a.fl[i] = Math.sin(i * 2.3); });
      if (n.ph === 3) {
        if (n.f < 47.6 || n.f > 53) { /* rechute : les deux dernières régions sont reperdues */
          S.n.rechute = (S.n.rechute || 0) + 1; n.chutes++; n.venir.length = 0; const k = Math.min(2, n.ordre.length); for (let j = 0; j < k; j++) { const i = n.ordre.pop(); n.on[i] = 0; if (i !== EST) S.contrats -= Math.round(FR.share[i] * 24e6 * .5); else { n.cap -= 5; n.load -= 3.1; } }
          const nb = n.ordre.filter(i => i !== EST).length; n.cap = 2 + nb * .95 + (n.on[EST] ? 5 : 0); n.load = nb * .58 + (n.on[EST] ? 3.1 : 0); n.f = 50; n.V = clamp(n.load / n.cap + .06, 0, 1); if (!n.ordre.length) { n.ph = 2; n.tenu = 0; } G.emit('noir', 2); say(['Le réseau est retombé. Deux régions de moins. On recommence.', 'Retombé. À Lyon, quelqu\'un a dit : doucement.', 'Retombé. La vanne est chaude.'][Math.min(2, n.chutes - 1)], 'a');
        }
        if (n.on.every(x => x)) { n.fin = (n.fin || 0) + (bon ? dt : 0); if (n.fin > 3) this.finir(S); }
      }
    },
    finir(S) {
      const a = S.a2; a.noirDuree = a.noir.duree; a.noir = null; S.fl.noirFini = 1; for (let i = 0; i < 24; i++) { a.hs[i] = 0; a.th[i] = .3; } a.meteo = 1; a.serv.fill(1); a.sans = S.y; a.f = 50; S.y = G.D(19, 12, 1978) + .75 / 365 + .0004; S.contrats = 24100000; S.conf = Math.max(10, S.conf - 10); S.F = Math.max(0, S.F - 1.8e9); A.reseau(S); G.emit('noir', 3); card('noir3');
      say('Coût de la journée : 1,8 milliard de francs d\'énergie non livrée. Le reste n\'a pas été compté.');
    }
  };

  /* ---------- 2006 ---------- */
  G.iles = {
    debut(S) { const a = S.a2; a.iles = { ph: 0, t: 0, fw: 50, fe: 50, fs: 50, del: 0, bri: 0, phi: 2, phi2: 4, zoom: 0, ok1: 0, ok2: 0, cd: 0 }; a.al.length = 0; a.trip = 0; G.emit('iles', 0); },
    action(q, dt) { const n = G.S.a2.iles; if (!n || n.ph !== 1) return; if (q === 'del') n.del = clamp(n.del + dt * .034, 0, .2); if (q === 'rea') n.del = clamp(n.del - dt * .034, 0, .2); if (q === 'bri') n.bri = clamp(n.bri + dt * .045, 0, .2); if (q === 'lib') n.bri = clamp(n.bri - dt * .045, 0, .2); },
    coupler() {
      const S = G.S, n = S.a2.iles; if (!n || n.ph !== 1 || n.cd > 0) return null; const p = n.ok1 ? n.phi2 : n.phi, gl = n.ok1 ? n.fw - n.fs : n.fw - n.fe; let d = p % TAU; if (d < 0) d += TAU; if (d > Math.PI) d -= TAU; d = Math.abs(d) * 180 / Math.PI;
      if (Math.abs(gl) > .16) { n.cd = 1.5; G.emit('couple', 0); say('Les deux morceaux ne tournent pas à la même vitesse. Les protections ont rouvert.'); return 0; }
      if (d < 26) { if (n.ok1) n.ok2 = 1; else { n.ok1 = 1; say('Ouest et Est : couplés. Il reste le Sud-Est.'); } G.emit('couple', 2); if (n.ok2) { n.ph = 2; n.t = 0; } return 2; }
      n.cd = 3; S.conf = Math.max(5, S.conf - .5); G.emit('couple', d < 60 ? 1 : 0); return d < 60 ? 1 : 0;
    },
    consigne(S) { const n = S.a2.iles; if (n.ph !== 1) return ''; if (Math.abs(n.fw - 50) > .1) return n.fw < 50 ? 'Ouest : ' + G.num(n.fw, 2) + '. Délester' : 'Ouest : ' + G.num(n.fw, 2) + '. Réalimenter'; if (!n.ok1 && Math.abs(n.fe - 50) > .1) return n.fe > 50 ? 'Est : ' + G.num(n.fe, 2) + '. Brider l\'éolien' : 'Est : ' + G.num(n.fe, 2) + '. Libérer l\'éolien'; return n.ok1 ? 'Coupler le Sud-Est, lampes éteintes' : 'Coupler l\'Est, lampes éteintes'; },
    tick(S, dt) {
      const a = S.a2, n = a.iles; n.t += dt; if (n.cd > 0) n.cd -= dt;
      if (n.ph === 0) { n.zoom = Math.min(1, n.t / 4); if (n.t > 3) { const k = Math.min(1, (n.t - 3) / 4); n.fw = 50 - 1.0 * k; n.fe = 50 + 1.4 * k; n.fs = 50 - .3 * k; } a.f = n.fw; if (n.t > 8.5) { card('iles1'); n.ph = .5; } return; }
      if (n.ph === 1) {
        const w = 50 - 1.0 + n.del * 10 * 1.0, e = 51.4 - n.bri * 14; n.fw += (clamp(w, 48.8, 50.8) - n.fw) * Math.min(1, dt * 1.6); n.fe += (clamp(n.ok1 ? n.fw : e, 49.2, 51.4) - n.fe) * Math.min(1, dt * 1.6); n.fs += (49.97 - n.fs) * Math.min(1, dt * .15);
        n.phi += TAU * (n.fw - n.fe + .035) * dt; n.phi2 += TAU * (n.fw - n.fs + .03) * dt; a.f = n.fw; if (n.del > .12) S.conf = Math.max(5, S.conf - dt * .05);
        G.addWh(3e11 * dt / 3600 * 20);
      }
      if (n.ph === 2) { n.fw += (50 - n.fw) * dt; a.f = n.fw; if (n.t > 2.5) { n.ph = 3; a.iles = null; S.fl.europe = 1; a.sans = S.y; G.emit('iles', 1); card('iles2'); } }
    }
  };
})();
