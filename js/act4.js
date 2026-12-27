/* Acte IV — l'essaim, ~2100-2187. φ = part du Soleil interceptée ; synchronisation de type Kuramoto. */
(function () {
  'use strict';
  const G = globalThis.G, { P, C, Ev, say, card, clamp } = G;
  const LS = 3.828e26, YS = 13.5;
  const A = G.acts[4] = {
    LS, init(S) {
      const P0 = S.a3 ? S.a3.P : 1e17; S.y = Math.max(S.y, 2080);
      S.a4 = { P: P0, P0, x: .42, k: 36, rel: 0, relT: 0, r: .92, n: 15, g: 1, mer: 1, hor: 2240, ph: 0, t: 0, chute: null, terre: undefined, phase: 0, prec: 0, dec: Math.log10(P0), auto: 0, gE: 1 };
      S.E = Math.max(S.E * .1, 200); if (S.contrats > 3) S.contrats = Math.max(3, S.contrats); G.emit('act4');
    },
    stamp: S => S.fl.nohz ? 'an ' + Math.floor(S.y) : G.moisAn(S.y),
    phi: S => S.a4.P / LS,
    kappa(S) { const a = S.a4; const d = Math.log10(a.P / a.P0); return 36 * Math.pow(3, -d) * Math.pow(11, a.rel) * (S.pr.lumiere ? 1.35 : 1); },
    rk(S, x) { const v = A.kappa(S) * (x === undefined ? S.a4.x : x); return v > 1 ? Math.sqrt(1 - 1 / v) : 0; },
    opt: S => clamp(1 / Math.sqrt(A.kappa(S)), .02, .9),
    capE: S => 1200 + 700 * Math.max(0, Math.log10(S.a4.P) - 17),
    regler(v) { const S = G.S; if (S.a4.ph) return; S.a4.x = clamp(v, .01, .9); S.n.sync = (S.n.sync || 0) + 1; },
    relais() { const S = G.S, a = S.a4; if (a.relT > 0 || a.rel >= 4 || a.ph || !A.relPret(S)) return false; a.relT = 26; say('Relais de phase n° ' + (a.rel + 1) + '. Vingt-six secondes sans construire. Tout le monde écoute.'); G.emit('achat'); return true; },
    /* entre deux relais l'accord se perd : le bon réglage passe de 11 à 38 % */
    seuil: S => S.a4.P0 * Math.pow(10, S.a4.rel * 2.2 + 1.5),
    relPret: S => S.a4.rel < 4 && S.a4.P > A.seuil(S),
    tick(S, dt) {
      const a = S.a4;
      if (a.ph) { A.chute(S, dt); return; }
      S.y += a.P > LS * .08 ? Math.max(0, 2186.95 - S.y) * dt * .03 : Math.min(dt / YS, Math.max(0, 2186 - S.y) * dt * .02); /* la date rejoint l'horizon, sans le dépasser */ if (a.relT > 0) { a.relT -= dt; if (a.relT <= 0) { a.rel++; say('Relais en service. L\'essaim retrouve le rythme.'); G.emit('couple', 2); } }
      if (a.auto) a.x += (A.opt(S) - a.x) * Math.min(1, dt * .6);
      const r = a.r += (A.rk(S) - a.r) * Math.min(1, dt * 1.2); const phi = a.P / LS;
      const lim = S.pr.mercure ? 1 : 3e-4; const g = .0235 * (1 - a.x) * r * r * a.g * (a.relT > 0 ? .02 : 1) * Math.pow(Math.max(0, 1 - phi / lim), .35);
      a.P = Math.min(LS * lim * .99999, a.P * Math.exp(g * dt)); a.gr = g; if (S.pr.mercure) a.mer = clamp(1 - phi * 1.02, 0, 1);
      const cap = Math.floor(Math.log10(a.P / 60) + (phi > .9 ? .2 : 0)); if (cap > a.n) { a.n++; const h = [2240, 2226, 2215, 2207, 2200, 2195, 2191, 2189, 2188, 2187][clamp(a.n - 15, 0, 9)]; a.hor = Math.max(h, Math.floor(S.y) + 1); G.emit('neuf', a.n); if (a.n < 24) say(G.acts[3].neufs(a.n) + '. Horizon de la prévision : ' + a.hor + '. Au-delà, la courbe est vide.'); }
      S.E = Math.min(A.capE(S), S.E + (4 + 2.2 * Math.max(0, Math.log10(a.P) - 17)) * a.gE * dt); if (r < .25) a.bruit = (a.bruit || 0) + dt; G.addWh(a.P * 8766 * dt / YS);
      if (S.contrats > 3) S.contrats = Math.max(3, S.contrats * Math.exp(-dt * .012)); 
      if (a.n >= 24 && phi > .985 && !S.fl.acheve) { S.fl.acheve = 1; card('acheve'); }
    },
    /* l'arrêt : plus personne ne consomme */
    chute(S, dt) {
      const c = S.a4.chute, a = S.a4; a.t += dt; S.y += dt / 3e5; if (a.ph === 1) { c.f = 50; c.load = Math.max(0, Math.exp(-a.t * .8)); c.P = a.P; if (a.t > 5) { a.ph = 2; a.t = 0; c.load = 0; G.emit('chute', 2); } return; }
      if (a.ph === 2) { const on = c.gr.reduce((s, x) => s + x, 0); c.temp += (on * 130 + 60 - c.temp) * Math.min(1, dt * .12); a.on = on / 12; if (on === 0) { a.fin = (a.fin || 0) + dt; if (a.fin > 5) { a.ph = 3; card('mesure'); } } }
    },
    decoupler(i) { const S = G.S, c = S.a4.chute; if (!c || S.a4.ph !== 2 || !c.gr[i]) return false; c.gr[i] = 0; G.emit('decouple', i); const on = c.gr.reduce((s, x) => s + x, 0); if (on === 6) say('La moitié de l\'essaim est à l\'arrêt. Le Soleil passe entre les mailles.'); if (on === 0) say('Douze secteurs découplés.'); return true; },
    consigne(S) {
      const a = S.a4; if (a.ph === 2) return a.chute.gr.some(x => x) ? 'Découpler les douze secteurs' : ''; if (a.ph) return ''; if (a.relT > 0) return 'Relais de phase : ' + Math.ceil(a.relT) + ' s'; const r = a.r;
      if (r < .2) return 'L\'essaim n\'est plus d\'accord avec lui-même'; if (a.P > LS * 2.6e-4 && !S.pr.mercure) return 'Il n\'y a plus de matière en orbite'; if (A.relPret(S) && A.kappa(S) < 22) return 'La lumière arrive en retard : il faut un relais'; return a.rel < 4 && !A.relPret(S) ? 'Relais n° ' + (a.rel + 1) + ' à ' + G.si(A.seuil(S), 'W') + '. L\'essaim en est à ' + G.si(a.P, 'W') : 'Part du Soleil : ' + pcent(a.P / LS);
    }
  };
  const pcent = A.pcent = v => v >= .001 ? G.pct(v, v > .1 ? 1 : 2) : G.sci(v * 100, 1) + ' %';
  const p4 = d => P(Object.assign({ act: 4 }, d)); const e = E => ({ E });
  p4({ id: 'miroirs', t: 'Miroirs de deux microns', d: 'Si minces que la lumière les porte.', c: e(420), w: S => S.a4.P > S.a4.P0 * 2, do: S => { S.a4.g *= 1.25; }, m: 'Un hectare tient dans un seau. Il n\'y a plus de seau.' });
  p4({ id: 'nohz', t: 'Abandonner le 50 Hz', d: '« En même temps » ne veut plus rien dire.', c: e(700), w: S => S.a4.P > S.a4.P0 * 12, do: S => { S.fl.nohz = 1; card('nohz'); }, m: '50 Hz : abandonné. Cela durait depuis 1888.' });
  p4({ id: 'mercure', t: 'Démonter Mercure', d: 'Trente et un ans, dont quatre pour l\'essentiel. Elle n\'était à personne.', c: e(1500), w: S => S.a4.P > LS * 4e-6, do: S => { S.a4.g *= 1.15; }, m: 'Le premier bloc est parti ce matin. Il fallait bien commencer par un bout.' });
  p4({ id: 'fonte4', t: 'Fondre dans la lumière', d: 'Les fonderies sont des miroirs. Le creuset ne touche rien.', c: e(2100), w: S => S.a4.P > LS * 2e-5, do: S => { S.a4.g *= 1.25; }, m: 'Le métal flotte et tourne. On dirait un œil.' });
  p4({ id: 'lumiere', t: 'Prévoir le retard', d: 'La lumière met 6 min 26 s d\'un bord à l\'autre. On peut agir avant de savoir.', c: e(2600), w: S => S.a4.rel >= 1 && S.a4.n >= 18, do: S => { }, m: 'Chaque secteur obéit à un ordre qu\'il n\'a pas encore reçu.' });
  p4({ id: 'autosync', t: 'Synchronisation automatique', d: 'L\'essaim s\'écoute lui-même.', c: e(2400), w: S => S.n.sync >= 12 && S.a4.rel >= 2, do: S => { S.a4.auto = 1; }, m: 'Il trouve seul le réglage. C\'est à peu près le vôtre.' });
  p4({ id: 'soulane4', t: 'Écart résiduel', d: '60 W. Envoyer une équipe voir.', c: e(900), w: S => S.a4.n >= 19, do: S => { S.a4.gE *= 1.2; }, m: 'Rapport : une salle de classe, un pupitre, une lampe. La porte n\'était pas fermée à clé.' });
  p4({ id: 'derniers', t: 'Relancer les derniers abonnés', d: '', c: e(1300), w: S => S.a4.n >= 20, do: S => { S.contrats = S.fl.trbOui ? 2 : 1; S.fl.resil = 1; }, m: () => 'Dernière résiliation reçue le 11 août ' + (Math.floor(G.S.y) - 1) + '. Motif : « merci ».' });
  p4({ id: 'mesurer', t: 'Mesurer au lieu de prévoir', d: 'Coût : une seconde. Le Client déconseille.', c: e(5200), w: S => S.a4.n >= 22, do: S => { S.fl.mesurer = 1; }, m: 'Mesuré : conforme. Écart : 60 W. Le Client dit que ce n\'est pas un écart, c\'est un arrondi.' });

  Ev(4, 'deb4', () => true, () => card('deb4'));
  C('deb4', { k: 'avis', h: 'Extension', dt: S => String(Math.floor(S.y)), b: ['La Terre ne peut plus perdre la chaleur de ce qu\'elle consomme. On construit dehors.', 'Le Soleil donne 383 000 milliards de milliards de kilowatts. Vous en prenez trois sur dix milliards.', 'Chaque capteur doit battre avec les autres. Une part de la puissance ira à les accorder.'], o: [{ t: 'Commencer' }] });
  C('nohz', { k: 'seul', b: ['D\'un bord à l\'autre de l\'essaim, la lumière met 6 min 26 s.', '« En même temps » ne veut plus rien dire.'], o: [{ t: 'Continuer' }] });
  Ev(4, 'desync', S => S.a4.bruit > 3, () => say('Désaccord. Chaque capteur a raison, à son heure.', 'a'));
  Ev(4, 'terre4', S => S.a4.P > LS * .02, () => card('terre4'));
  C('terre4', { k: 'avis', h: 'Ombre portée', b: ['L\'essaim va passer entre le Soleil et la Terre.', S => 'Laisser une fente coûterait 0,000 000 045 % de la puissance.' + (S.contrats > 3 ? ' Contrats actifs sur place : ' + G.int(S.contrats) + '.' : '')], o: [
    { t: 'Laisser passer la lumière', s: '−0,000 000 045 %', k: 'fente', do: S => { S.a4.terre = 1; say('Une fente de 12 700 kilomètres. Elle suit la planète.'); } },
    { t: 'Fermer', s: '+0,000 000 045 %', k: 'ferme', do: S => { S.a4.terre = 0; say('Fermé. Gain : 0,000 000 045 %.'); } }] });
  Ev(4, 'dix', S => S.a4.P > LS * .1, () => say('Un dixième du Soleil. À l\'œil nu, il n\'y paraît pas. Il n\'y a pas d\'œil nu.'));
  Ev(4, 'moitie', S => S.a4.P > LS * .5, () => say('La moitié. Vu d\'une autre étoile, celle-ci vient de baisser. Quelqu\'un le notera, dans quelques siècles.'));
  Ev(4, 'h2187', S => S.a4.n >= 22, () => say('L\'horizon ne recule plus. Il se rapproche. Le Client parle d\'un problème d\'affichage.'));
  C('acheve', { k: 'avis', h: 'Prévision achevée', b: [S => 'Précision : 24 neufs. La consommation future est entièrement connue.', S => 'Après ' + S.a4.hor + ', la courbe est vide. Ce n\'était pas une donnée manquante.', 'Charge prévue : 0 W (60 W arrondis à zéro).'], o: [{ t: 'Lire la suite', do: () => card('eteint') }] });
  C('eteint', { k: 'dialogue', h: 'Service Client', b: [['v', 'Pourquoi zéro ?'], ['c', 'Nous consommions pour prévoir.'], ['c', 'C\'est prévu.'], ['c', 'Merci.']], o: [{ t: 'Fin de l\'échange', do: S => { S.contrats = 1; S.a4.ph = 1; S.a4.t = 0; S.a4.chute = { gr: Array(12).fill(1), load: 1, temp: 60, f: 50, P: S.a4.P }; say('Client : résiliation. Motif : « objet atteint ».' + (S.fl.trbOui ? ' La Manufacture de trombones a rendu ses clés le même jour. Tout était propre.' : '')); G.emit('chute', 1); } }] });
  C('mesure', { k: 'seul', delai: 3, b: ['Prévu : 0 W.', 'Mesuré : 60 W.', 'Contrats actifs : 1.'], o: [{ t: 'Regarder', do: S => G.goAct(5) }] });
})();
