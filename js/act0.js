/* Prologue — novembre 1886 : une manivelle, une lampe. */
(function () {
  'use strict';
  const G = globalThis.G, { P, C, Ev, say, card, clamp } = G;
  const SOIR = 12; /* s d'écran pour une soirée de 4 h */
  G.acts[0] = {
    init(S) { S.a0 = { rate: 0, wpt: .020, auto: 0, lampes: 0, inertie: 1.1, soir: 0, nSoir: 0, soirWh: 0, P: 0, served: 0, L: 0, clock: 17 + 40 / 60, tourCourant: 0 }; },
    stamp: S => { const a = S.a0; if (!S.fl.contrat) { const h = a.clock; return Math.floor(h) + ' h ' + String(Math.floor(h % 1 * 60)).padStart(2, '0'); } return G.date(S.y).replace(/ \d{4}$/, ''); },
    /* un tour de manivelle au doigt */
    turn(n) {
      const S = G.S, a = S.a0; S.turns += n; a.rate = Math.min(4.2, a.rate + n / a.inertie * .9);
      if (!S.fl.contrat) { G.addWh(n * a.wpt); a.clock += n / 60; }
    },
    tick(S, dt) {
      const a = S.a0;
      a.rate *= Math.exp(-dt / a.inertie); if (a.rate < .004) a.rate = 0;
      a.P = a.rate * a.wpt * 3600 + a.auto;               /* W */
      const D = Math.max(1, a.lampes) * 60;
      const L = clamp(a.P / D, 0, 1.12); a.L += (L - a.L) * Math.min(1, dt * 5);
      if (S.fl.contrat) {
        const s = Math.min(1, a.P / D); a.served = s;
        const wh = s * D * 4 * dt / SOIR; G.addWh(wh);
        S.F += (a.abat ? .08 * a.lampes - .03 : .05 * a.lampes) * s * dt / SOIR; /* on paie la lumière reçue ; le contrat n° 1 reste à 5 centimes */
        a.soir += dt / SOIR; S.y = Math.min(G.D(28, 2, 1887), S.y + dt / SOIR / 365 * 1.15);
        if (a.soir >= 1) { a.soir -= 1; a.nSoir++; }
      }
    }
  };
  G.turn = n => { const S = G.S; if (G.paused()) return; if (S.act === 0) G.acts[0].turn(n); else if (S.act === 1) G.acts[1].turn(n); };

  Ev(0, 'p1', S => S.turns >= 10, () => say('Quelqu\'un s\'est arrêté sur le chemin.'));
  Ev(0, 'p2', S => S.turns >= 20, () => say('La porte de l\'école s\'ouvre, en face.'));
  Ev(0, 'p3', S => S.turns >= 30, () => card('rouch1'));
  C('rouch1', { k: 'scene', h: 'Une visite', b: ['« On me dit que votre lampe ne fume pas. J\'ai quarante et un cahiers à corriger. Continuez de tourner. »', 'Mlle Rouch, institutrice. Elle veut une lampe à l\'école. Elle paiera cinq centimes la soirée.'], o: [{ t: 'Établir le contrat', do: () => card('contrat1') }] });
  C('contrat1', { k: 'contrat', h: 'Concession n° 1', b: [], o: [{ t: 'Signer', do: S => { S.fl.contrat = 1; S.contrats = 1; S.a0.lampes = 1; S.F += .05; S.y = G.D(15, 11, 1886); say('Contrat n° 1 signé. La mairie n\'avait plus que des imprimés de cimetière.'); } }] });
  Ev(0, 'p4', S => S.fl.contrat && S.a0.nSoir >= 2, S => { S.a0.lampes += 2; S.contrats++; say('Rouzaud, cafetier, veut deux lampes. Tout de suite.'); });
  Ev(0, 'p5', S => S.pr.firmin && S.play - S.pr.firmin > 28, () => card('firmin'));
  C('firmin', { k: 'main', h: 'De l\'école', b: ['« Firmin Delrieu, onze ans, n\'était pas en classe ce matin. Il a des ampoules aux deux mains. La loi est du 28 mars 1882. »', '— Mlle Rouch'], o: [
    { t: 'Le renvoyer à l\'école', s: 'Il faudra tourner sans lui. Mlle Rouch avance 0,60 F.', k: 'ecole', do: S => { S.a0.auto = 0; S.F += .6; S.conf += 4; say('Firmin est retourné en classe. Il sait déjà compter les tours.'); } },
    { t: 'Le garder', s: 'Il tourne 40 W, sans se plaindre.', k: 'garde', do: S => { say('Firmin reste. Il compte les tours à voix haute.'); } }] });

  P({ id: 'graisse', act: 0, t: 'Graisser les paliers', d: 'Un tour donne 0,025 Wh au lieu de 0,020.', c: { F: .10 }, w: S => S.fl.contrat, do: S => { S.a0.wpt = .025; }, m: 'Saindoux et suif. Le grincement s\'arrête.' });
  P({ id: 'firmin', act: 0, t: 'Engager Firmin, 11 ans', d: 'Il tourne la manivelle après la classe. 40 W.', c: { F: .15 }, w: S => S.pr.graisse && S.a0.lampes >= 3, do: S => { S.a0.auto = 40; }, m: 'Firmin Delrieu, fils du sabotier. Il commence ce soir.' });
  P({ id: 'bobine', act: 0, t: 'Rebobiner la dynamo', d: 'Fil plus fin, deux couches de plus. 0,040 Wh par tour.', c: { F: .35 }, w: S => S.pr.graisse && S.a0.nSoir >= 3, do: S => { S.a0.wpt = .040; }, m: 'Dix-huit heures de bobinage. Vous n\'avez pas eu sommeil.' });
  P({ id: 'volant', act: 0, t: 'Volant de fonte', d: 'La roue garde son élan plus longtemps.', c: { F: .45 }, w: S => S.pr.bobine, do: S => { S.a0.inertie = 3.2; }, m: 'Récupéré sur un hache-paille.' });
  P({ id: 'abat', act: 0, t: 'Abat-jour en tôle émaillée', d: 'La lumière descend sur la table au lieu d\'éclairer les poutres. La soirée passe à huit centimes.', c: { F: .60 }, w: S => S.pr.volant && S.play - S.pr.volant > 8, do: S => { S.a0.abat = 1; }, m: 'Sauf au contrat n° 1. Mlle Rouch a relu le sien : cinq centimes, à perpétuité.' });
  Ev(0, 'p6', S => S.pr.bobine && S.a0.nSoir >= 7, S => { S.a0.lampes += 2; S.contrats++; say('La mairie prend deux lampes, à l\'essai.'); });
  P({ id: 'roue', act: 0, t: 'Louer la roue du moulin Delmas', d: 'L\'eau tourne la nuit. Vous, non.', c: { F: 1.50 }, w: S => S.pr.bobine || S.a0.nSoir >= 6, do: S => { G.goAct(1); }, m: 'La manivelle est raccrochée au clou.' });
})();
