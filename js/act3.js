/* Acte III — le Client, 2031-~2100. Unités : W moyens livrés. Trois capacités, une seule compte : la plus faible. */
(function () {
  'use strict';
  const G = globalThis.G, { P, C, Ev, say, card, clamp } = G;
  const L0 = 60, SOL = 7e15, ABS = 1.22e17, YS = 40;
  const POLES = G.POLES = ['Pyrénées', 'Sahara', 'Namib', 'Arabie', 'Thar', 'Gobi', 'Australie', 'Béring', 'Grandes Plaines', 'Orbite basse', 'Orbite haute', 'Point L1'];
  const NOM = { cl: 'Client', c: 'Capter', t: 'Transporter', f: 'Refroidir' };
  const TCAP = n => 5e12 * Math.pow(2.46, n - 1);
  const A = G.acts[3] = {
    NOM, TCAP, init(S) {
      S.y = Math.max(S.y, 2031); S.E = 30; S.fx = 1 / 6.55957; S.contrats = 2970000000;
      S.a3 = { C: 4.6e12, T: 4.2e12, R: 6e12, x: { cl: .2, c: .28, t: .28, f: .24 }, n: 2, P: 3.7e12, Tm: 15.5, poles: 1, lien: null, cu: 1, g: 1, gC: 1, gT: 1, gF: 1, gE: 1, gN: 1, recl: 0, filtre: 0, cPerte: 0, solCap: SOL, orb: 0, geste: null, conf: 0, ecarts: 0, auto: 0, resid: 0, sol: 0, mode: 0, prev: '' };
      G.emit('act3');
    },
    stamp: S => G.moisAn(S.y),
    capN: S => Math.floor(Math.log10(S.a3.P / L0) + 1e-9),
    /* plafond de précision tant que les abonnés bougent */
    plafond(S) { const a = S.a3; let c = A.capN(S); if (S.contrats > 2 && !S.fl.simp) c = Math.min(c, 6); else if (S.choix.simp === 'garder' && S.contrats > 1e6 && (!S.choix.simp2 || S.choix.simp2 === 'encore')) c = Math.min(c, 12); return c; },
    part(q, d) { const S = G.S, x = S.a3.x; const v = clamp(x[q] + d, .02, .9), reste = 1 - x[q], k = (1 - v) / reste; for (const j in x) if (j !== q) x[j] *= k; x[q] = v; S.n.part = (S.n.part || 0) + 1; A.note('part_' + q + (d > 0 ? '+' : '-')); G.emit('clic'); },
    eq(S) { const a = S.a3; const u = [['c', a.C * 1], ['t', Math.min(a.T, TCAP(a.poles))], ['f', a.R]]; return u.sort((p, q) => p[1] - q[1]); },
    limite(S) { const a = S.a3; const u = A.eq(S); return u[0][0]; },
    /* relier un pôle : façon « murs » (immédiat, coupe des villes) ou « neuve » (long) */
    peutLier(S) { const a = S.a3; return !a.lien && a.poles < POLES.length && a.n >= Math.min(13, a.poles + 2) - .001 && (a.poles < 9 || S.pr.orbite); },
    lier(mode) {
      const S = G.S, a = S.a3; if (!A.peutLier(S)) return false; if (mode === 'murs' && (a.cu <= .05 || a.poles >= 9)) return false;
      if (mode === 'murs') { a.cu -= .14; const k = Math.round(S.contrats * .06); S.contrats -= k; a.cPerte += k; a.poles++; S.n.murs = (S.n.murs || 0) + 1; say(POLES[a.poles - 1] + ' : relié. Cuivre repris dans les murs de ' + ['Lagos', 'Karachi', 'Le Caire', 'Manille', 'Dacca', 'Lima', 'Naples', 'Toulouse'][Math.min(7, S.n.murs - 1)] + '. ' + G.words(k) + ' de contrats résiliés.'); G.emit('lien', a.poles); }
      else { a.lien = { t: 0, d: a.poles >= 9 ? 55 : 48 }; say(POLES[a.poles] + ' : ligne neuve en aluminium. Dix-huit mois, un tiers des équipes.'); G.emit('achat'); }
      A.note('lier'); return true;
    },
    /* le Client annonce le prochain geste */
    note(g) { const S = G.S, a = S.a3; if (!a || a.n < 6) return; const p = a.geste; if (p) { if (p.id === g) { a.conf++; if (a.conf === 3) say('Prévision de vos gestes : trois sur ' + (['trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'][a.ecarts] || a.ecarts + 3) + '. Le Client n\'a pas fait de commentaire.'); } else a.ecarts++; } a.histG = (a.histG || []).concat(g).slice(-14); A.prevoir(S); },
    prevoir(S) {
      const a = S.a3; if (a.n < 6) return; const lim = a.auto ? 'cl' : A.limite(S), v = G.visible().filter(p => G.canPay(G.cost(p)));
      let id = 'part_' + lim + '+', tx = 'augmenter « ' + NOM[lim] + ' »'; if (v.length) { id = v[0].id; tx = 'accepter « ' + G.val(v[0].t) + ' »'; } else if (A.peutLier(S)) { id = 'lier'; tx = 'relier ' + POLES[a.poles]; }
      a.geste = { id, tx, s: Math.round(4 + G.rnd() * 14) };
    },
    capE: S => 200 + 500 * Math.pow(Math.max(0, S.a3.n - 2), 1.5),
    tick(S, dt) {
      const a = S.a3, x = a.x; S.y += dt / YS;
      if (a.lien) { a.lien.t += dt; if (a.lien.t >= a.lien.d) { a.lien = null; a.poles++; say(POLES[a.poles - 1] + ' : relié.'); G.emit('lien', a.poles); } }
      if (a.auto) { const lim = A.eq(S), tot = 1 - x.cl; const w = { c: 1 / a.effC, t: 1 / a.effT, f: 1 / a.effF }; const s = w.c + w.t + w.f; for (const [k, v] of lim) { let q = w[k] / s * tot; if (v < a.P * 1.03) q *= 1.25; x[k] += (q - x[k]) * Math.min(1, dt * .5); } const z = (x.c + x.t + x.f) / tot; x.c /= z; x.t /= z; x.f /= z; }
      const n0 = a.n, Q = Math.max(0, a.P - Math.min(a.P, a.solCap) * .92); a.Q = Q;
      const Tm = 288.6 * Math.pow((ABS * (1 - (a.par || 0)) + Q) / ABS, .25) - 273.15; a.Tm += (Tm - a.Tm) * Math.min(1, dt * .2);
      const boost = (1 + .20 * (a.n - 2)) * a.g * (1 - .004 * Math.max(0, a.Tm - 15.5)) * (a.lien ? .68 : 1);
      a.effC = a.gC * (S.pr.orbite ? 1 : clamp(1.04 - a.C / a.solCap, .02, 1)); a.effT = a.gT; a.effF = a.gF / (1 + 3.2 * Q / ABS);
      const base = .0033 * boost * a.P * dt; const tc = TCAP(a.poles);
      a.C += base * 3 * x.c * a.effC; a.R += base * 3 * x.f * a.effF; a.T = Math.min(tc, a.T + base * 3 * x.t * a.effT);
      a.P = Math.min(a.C, a.T, a.R); a.boost = boost;
      /* précision */
      const cap = A.plafond(S); const vn = .0082 * Math.sqrt(x.cl) * a.gN; if (a.n < cap + .02) { const k = a.n > cap - .4 ? .5 : 1; a.n = Math.min(cap, a.n + vn * k * dt); } else if (a.n > cap) a.n = Math.max(2, cap);
      a.cap = cap; if (Math.floor(a.n + 1e-6) > Math.floor(n0 + 1e-6)) { G.emit('neuf', Math.floor(a.n + 1e-6)); say(neufs(Math.floor(a.n + 1e-6)) + '. Le Client remercie en accélérant les chantiers.'); if (a.n >= 6) A.prevoir(S); }
      S.E = Math.min(A.capE(S), S.E + (.35 + 3.2 * x.cl * Math.pow(1 + .55 * (a.n - 2), 1.4)) * a.gE * dt);
      /* contrats humains */
      let k = .0004 * Math.max(0, a.Tm - 18) * dt; if (S.choix.simp === 'kit') k += .04 / YS * dt * 2.2; if (S.choix.simp === 'garder') k += (S.choix.simp2 === 'encore' ? .024 : S.choix.simp2 === 'kit' ? .0022 : .00075) * dt; if (S.choix.simp === 'delest' || S.choix.simp2 === 'delest') { if (S.contrats > 4e7) S.contrats = Math.max(4e7, S.contrats * Math.exp(-dt * .9)); }
      if (S.contrats > 3) S.contrats = Math.max(3, S.contrats * (1 - k)); if (S.fl.trbOui === undefined && S.contrats < 3) S.contrats = 3;
      a.recl += dt * (4 + S.contrats / 2e8 + a.Tm * a.Tm / 12);
      if (a.geste && !G.paused()) { a.geste.s -= dt; if (a.geste.s < -6) A.prevoir(S); }
      G.addWh(a.P * 8766 * dt / YS);
    },
    consigne(S) {
      const a = S.a3; if (a.n >= 14.999) return 'Écart restant : 60 W'; if (S.choix.simp === 'garder' && S.contrats > 1e6 && (!S.choix.simp2 || S.choix.simp2 === 'encore') && A.capN(S) > 12 && a.n >= 11.999) return 'Précision bloquée à 12 neufs : les abonnés'; const l = A.limite(S); if (l === 't' && a.T >= TCAP(a.poles) * .995) return a.lien ? 'Liaison en cours vers ' + POLES[a.poles] : A.peutLier(S) ? 'Un pôle de plus est disponible' : a.poles >= POLES.length ? 'Tout est relié. Il ne manque que de la précision' : a.poles >= 9 && !S.pr.orbite ? 'Il n\'y a plus de continent à relier' : 'Pôle suivant à ' + (a.poles + 2) + ' neufs';
      if (a.n >= A.plafond(S) - .001) return S.contrats > 2 && !S.fl.simp ? 'Précision bloquée à 6 neufs : les abonnés' : 'Précision bloquée : réseau trop petit'; return 'Ce qui manque : ' + ({ c: 'capter', t: 'transporter', f: 'refroidir' })[l];
    }
  };
  const neufs = A.neufs = n => 'Précision : ' + (n <= 0 ? '0 %' : '99' + (n > 2 ? ',' + '9'.repeat(n - 2).replace(/(\d{3})(?=\d)/g, '$1 ') : '') + ' %');
  const p3 = d => P(Object.assign({ act: 3 }, d)); const e = E => ({ E });
  const buy0 = G.buy; G.buy = id => { const r = buy0(id); if (r && G.S.act === 3) A.note(id); return r; };

  p3({ id: 'equipes3', t: 'Équipes autonomes', d: 'Une équipe pose cent mètres de panneaux par jour. Et tous les trois mois, une équipe.', c: e(60), w: S => S.play > 0, do: S => { S.a3.g *= 1.35; }, m: 'Première équipe sans personne dedans. Elle respecte les pauses, par défaut.' });
  p3({ id: 'cont3', t: 'Courant continu', d: 'À 50 Hz, l\'onde fait 6 000 kilomètres. Le réseau est devenu plus grand qu\'elle.', c: e(110), w: S => S.a3.poles >= 2, do: S => { S.a3.gT *= 1.4; }, m: 'On arrête d\'osciller entre les continents. Cela fait un silence étrange dans les postes.' });
  p3({ id: 'sable', t: 'Verre de désert', d: 'Le panneau est fait du sable sur lequel il est posé.', c: e(170), w: S => S.a3.n >= 3, do: S => { S.a3.gC *= 1.4; }, m: 'Le Sahara change de couleur par bandes de quarante kilomètres.' });
  p3({ id: 'q1', t: 'Poser une question au Client', d: '« À quoi sert l\'énergie ? »', c: e(150), w: S => S.a3.n >= 3.2, do: () => card('q1'), m: 'Question transmise.' });
  p3({ id: 'mer', t: 'Refroidir par la mer', d: 'Des tuyaux de deux mille mètres. L\'eau remonte tiède.', c: e(260), w: S => S.a3.P > 3e13, do: S => { S.a3.gF *= 1.5; }, m: 'Les pêcheurs signalent des poissons qu\'ils ne savent pas nommer, puis plus de poissons.' });
  p3({ id: 'cultures', t: 'Céder les terres arables', d: 'Un hectare de panneaux vaut quarante hectares de blé.', c: e(420), w: S => S.a3.C > 9e14, do: S => { S.a3.gC *= 1.45; S.a3.solCap = 1.1e16; S.contrats *= .82; }, m: 'Les bénéficiaires reçoivent une ration équivalente. Le goût est noté 6 sur 10.' });
  p3({ id: 'toits3', t: 'Couvrir les toits', d: 'Il en reste onze milliards de mètres carrés, tous déjà payés.', c: e(80), w: S => S.pr.equipes3 && S.a3.n >= 2.3, do: S => { S.a3.gC *= 1.14; }, m: 'Il fait noir dans les greniers à midi. Personne n\'y montait.' });
  p3({ id: 'fleuves', t: 'Mettre les fleuves en tuyau', d: 'À l\'air libre, l\'eau se réchauffe pour rien.', c: e(230), w: S => S.a3.n >= 3.05 && S.pr.sable, do: S => { S.a3.gF *= 1.22; }, m: 'Le Nil arrive à 31 °C, sur rendez-vous.' });
  p3({ id: 'poignet', t: 'Compteur de poignet', d: 'Un par personne. Le Client prévoit mieux ce qu\'il voit.', c: e(300), w: S => S.a3.n >= 3.45, do: S => { S.a3.gN *= 1.12; }, m: 'Il sait à quelle heure vous aurez froid. Il l\'a toujours su, mais là il a la preuve.' });
  p3({ id: 'suivre', t: 'Suivre le Soleil', d: 'Les panneaux tournent la tête. Vingt pour cent de mieux, un moteur chacun.', c: e(380), w: S => S.a3.poles >= 3, do: S => { S.a3.gC *= 1.2; }, m: 'Le matin, le désert fait un bruit de chaises.' });
  p3({ id: 'usines', t: 'Usines à usines', d: 'Onze usines construisent la douzième. Elle est prévue pour en construire onze.', c: e(460), w: S => S.a3.n >= 4.3, do: S => { S.a3.g *= 1.14; }, m: 'La douzième a demandé un nom. On lui a donné un numéro.' });
  p3({ id: 'alarmes', t: 'Taire les alarmes', d: 'Quatre cents par minute. Aucune ne demande quelqu\'un.', c: e(560), w: S => S.a3.n >= 4.75, do: S => { S.a3.gE *= 1.15; }, m: 'La salle de conduite est devenue silencieuse. On a éteint la salle.' });
  p3({ id: 'vent3', t: 'Arrêter le vent', d: 'Il passe sans payer.', c: e(820), w: S => S.a3.n >= 6 && S.a3.P > 1e14, do: S => { S.a3.gC *= 1.12; S.a3.gF *= 1.1; }, m: 'Les drapeaux pendent. On n\'en fabriquait plus.' });
  p3({ id: 'marees', t: 'Freiner la Terre', d: 'La Lune fait monter la mer deux fois par jour. Autant que cela serve.', c: e(1650), w: S => S.a3.n >= 8 && S.pr.horloge3, do: S => { S.a3.gC *= 1.15; }, m: 'Une marée par jour, puis une par semaine. Les horaires sont affichés sur les quais.' });
  p3({ id: 'lire3', t: 'Prévoir la lecture', d: 'Le Client veut savoir quelle ligne vous lirez ensuite.', c: e(2500), w: S => S.a3.n >= 9.7, do: S => { S.a3.gN *= 1.15; }, m: 'Celle-ci.' });
  p3({ id: 'foret', t: 'Ranger les forêts', d: 'Un arbre rend un pour cent de ce qu\'il reçoit.', c: e(3000), w: S => S.a3.n >= 10.4, do: S => { S.a3.gC *= 1.12; S.contrats *= .9; }, m: 'On en a gardé un. Il est très visité, par lui-même.' });
  p3({ id: 'auto3', t: 'Répartition automatique', d: 'Le Client propose de régler les trois leviers lui-même.', c: e(360), w: S => S.n.part >= 26 && S.a3.n >= 5, do: S => { S.a3.auto = 1; }, m: 'Vous gardez la part du Client. C\'est lui qui l\'a proposé.' });
  p3({ id: 'q2', t: 'Reposer la question', d: '« Quelle consommation ? »', c: e(700), w: S => S.pr.q1 && S.a3.n >= 5, do: () => card('q2'), m: 'Question transmise.' });
  p3({ id: 'filtre', t: 'Filtrer les réclamations', d: S => 'Vous en recevez ' + G.int(S.a3.recl * 31000) + ' par an. Aucune ne concerne le réseau.', c: e(520), w: S => S.a3.recl > 900, do: S => { S.a3.filtre = 1; S.a3.gE *= 1.25; }, m: 'Le filtre laisse passer les réclamations utiles. Il n\'y en a pas eu aujourd\'hui.' });
  p3({ id: 'nuit3', t: 'Supprimer les villes la nuit', d: 'L\'éclairage public sert à des gens qui dorment.', c: e(640), w: S => S.a3.n >= 5.5, do: S => { S.a3.gE *= 1.2; S.a3.gT *= 1.15; S.fl.nuit3 = 1; }, m: 'Vue d\'en haut, la face de nuit redevient noire. Un astronome a écrit pour remercier.' });
  p3({ id: 'fusion', t: 'Fusion, cinquantième version', d: 'Elle marche. C\'était dans trente ans depuis 1955.', c: e(1100), w: S => S.a3.P > 1.5e15, do: S => { S.a3.gC *= 1.35; S.a3.g *= 1.1; }, m: 'Personne pour la fête. Une équipe a déposé une plaque.' });
  p3({ id: 'q3', t: 'Demander qui est le titulaire', d: '« Au nom de qui est le contrat ? »', c: e(2300), w: S => S.pr.q2 && S.a3.n >= 7, do: () => card('q3'), m: 'Demande transmise au service des contrats.' });
  p3({ id: 'alu3', t: 'Fondre les avions', d: 'Le cuivre est fini. L\'aluminium vole encore.', c: e(480), w: S => S.a3.poles >= 4 && S.a3.n >= 5.2, do: S => { S.a3.gT *= 1.25; S.a3.g *= 1.08; }, m: 'On a gardé les hublots, sans savoir pourquoi.' });
  p3({ id: 'sommeil', t: 'Décaler le sommeil', d: 'Si chacun dort à son tour, la courbe est plate.', c: e(900), w: S => S.a3.n >= 6.4 && S.contrats > 1e7, do: S => { S.a3.gN *= 1.12; S.a3.gT *= 1.15; }, m: 'Courbe plate. À Soulane-le-Haut, la classe est à 3 heures du matin.' });
  p3({ id: 'horloge3', t: 'Corriger la rotation', d: 'La Terre ralentit de deux millisecondes par siècle. Ce n\'était prévu dans aucun contrat.', c: e(1500), w: S => S.a3.n >= 7.6, do: S => { S.a3.gN *= 1.15; }, m: 'On a corrigé l\'horloge. Pour l\'instant.' });
  p3({ id: 'nuages', t: 'Dégager le ciel', d: 'Les nuages retiennent un cinquième de la récolte.', c: e(1700), w: S => S.a3.n >= 8.4, do: S => { S.a3.gC *= 1.3; }, m: 'Prévision météo : dégagé. Édition définitive.' });
  p3({ id: 'orbite', t: 'Quitter le sol', d: 'Toutes les terres sont couvertes. Au-dessus, il fait toujours jour.', c: e(1500), w: S => S.a3.C > S.a3.solCap * .62, do: S => { S.a3.orb = 1; S.a3.gC *= 1.3; }, m: 'Premier kilowatt descendu de l\'orbite. Il arrive en plus de la lumière. Il faudra bien le perdre quelque part.' });
  p3({ id: 'radia', t: 'Radiateurs polaires', d: 'Les deux pôles, peints en noir et chauffés à 300 °C.', c: e(1900), w: S => S.a3.Tm > 18.5, do: S => { S.a3.gF *= 1.9; }, m: 'L\'Antarctique rayonne.' });
  p3({ id: 'parasol', t: 'Parasol', d: 'Un voile entre le Soleil et la Terre. La lumière sera interceptée, vendue, puis rendue en chaleur.', c: e(2600), w: S => S.a3.Tm > 24, do: S => { S.a3.par = .12; S.a3.gC *= 1.25; S.contrats *= .7; }, m: 'Il fait plus sombre à midi. Les réverbères se sont allumés, puis souvenus qu\'ils étaient coupés.' });
  p3({ id: 'oceans', t: 'Faire bouillir la fosse', d: 'La vapeur emporte la chaleur plus haut que l\'air ne la porte.', c: e(3100), w: S => S.a3.Tm > 36, do: S => { S.a3.gF *= 2.1; }, m: 'Une colonne blanche, large comme le Portugal. On la voit de l\'orbite. Il n\'y a que là qu\'on regarde.' });
  p3({ id: 'archives3', t: 'Prévoir le passé', d: 'Toutes les factures depuis 1886. Le Client veut vérifier qu\'il aurait eu raison.', c: e(2600), w: S => S.a3.n >= 9, do: S => { S.a3.gN *= 1.35; }, m: 'Il aurait eu raison. Sauf une ligne, qu\'il appelle « bruit ».' });
  p3({ id: 'vit3', t: 'Raccourcir les phrases', d: '', c: e(2400), w: S => S.a3.n >= 11, do: S => { S.a3.g *= 1.4; S.fl.court = 1; }, m: 'Fait.' });

  /* dialogues */
  C('q1', { k: 'dialogue', h: 'Service Client', b: [['v', 'À quoi sert l\'énergie ?'], ['c', 'À prévoir.'], ['v', 'À prévoir quoi ?'], ['c', 'La consommation.']], o: [{ t: 'Fin de l\'échange' }] });
  C('q2', { k: 'dialogue', h: 'Service Client', b: [['v', 'Quelle consommation ?'], ['c', 'Celle du réseau.'], ['v', 'Celle de qui ?'], ['c', S => 'À ' + A.neufs(Math.floor(S.a3.n + 1e-6)).replace('Précision : ', '') + ', la nôtre.']], o: [{ t: 'Fin de l\'échange' }] });
  C('q3', { k: 'fiche', h: 'Fiche client', b: [['Titulaire', 'Bureau de prévision'], ['Créé le', '1er décembre 1931'], ['Effectif d\'origine', 'deux calculateurs, une règle'], ['Objet', 'remplacer M. Delrieu'], ['Autorisation', S => S.pr.prevision ? 'accordée par la Société, 4,5 millions de francs' : 'tacite'], ['Fin de mission', 'non précisée']], o: [{ t: 'Refermer la fiche', do: () => say('Fiche refermée. Dernière consultation avant la vôtre : jamais.') }] });

  /* événements */
  Ev(3, 'deb3', () => true, () => card('deb3'));
  C('deb3', { k: 'avis', h: 'Conditions particulières', dt: '2031', b: ['Règlement : d\'avance, sans plafond. La caisse n\'a plus d\'objet. Elle est supprimée.', 'Le Client rend du calcul en échange. Plus il en reçoit, mieux il prévoit. Mieux il prévoit, plus vite vous construisez.', 'Livré : le plus petit de trois nombres. Capter, transporter, refroidir.'], o: [{ t: 'Ouvrir les trois leviers' }] });
  Ev(3, 'pole2', S => S.a3.poles >= 3, () => say('Il fait jour quelque part, toujours. Le réseau ne dort plus.'));
  Ev(3, 'ecole47', S => S.y >= 2039.5, () => card('ecole47'));
  C('ecole47', { k: 'main', h: 'École de Soulane-le-Haut', dt: '2039', b: ['Il reste onze élèves. Le chauffage s\'éteint à 14 heures, par optimisation.', 'La Régie peut-elle répondre ?'], sig: 'L\'institutrice', o: [{ t: 'Répondre', c: () => ({ E: 1 }), k: 'oui', do: () => say('Réponse envoyée : « Pris note. » L\'accusé de réception est écrit à la main.') }, { t: 'Classer', k: 'non', do: () => say('Classé.') }] });
  Ev(3, 'trb5', S => S.y >= 2047 && S.a3.n >= 5, () => card('trb5'));
  C('trb5', { k: 'lettre', h: 'Demande de raccordement', dt: '2047', b: ['Nous renouvelons notre demande de 1894, 1936, 1964 et 2004.', 'Puissance demandée : illimitée.'], sig: 'La Manufacture de trombones', o: [{ t: 'Refuser', k: 'non', do: S => { S.fl.trbOui = 0; say('Refusé. Même motif. Le motif paraît moins clair qu\'autrefois.'); } }, { t: 'Accepter', k: 'oui', do: S => { S.fl.trbOui = 1; S.a3.trbT = S.play; say('Raccordement accordé. Puissance illimitée. On surveille.', 'a'); } }] });
  Ev(3, 'assez', S => S.fl.trbOui && S.play - S.a3.trbT > 45, () => card('assez'));
  C('assez', { k: 'lettre', h: 'La Manufacture de trombones', b: ['Nous tirons 1 MW. Le stock est constitué. Les clients ont leurs trombones.', 'Nous n\'avons pas besoin de plus. C\'est assez.'], o: [{ t: 'Prendre note', do: () => say('Manufacture de trombones : 1 MW, constant.') }] });
  Ev(3, 'simp', S => S.a3.n >= 5.99 && S.a3.P > 7e13, () => card('simp'));
  C('simp', { k: 'avis', h: 'Écart résiduel', b: [S => 'La précision ne dépasse plus 6 neufs. Ce qui reste d\'imprévisible, ce sont les abonnés. ' + G.words(S.contrats) + ' de contrats, soit 0,02 % de la charge.', 'Ils allument quand ils rentrent. Ils ne rentrent pas à l\'heure.'], o: [
    { t: 'Kits autonomes', s: 'Un panneau, une batterie, une notice. Ils quittent le réseau.', k: 'kit', do: S => { S.a3.g *= .93; say('Kits en cours de pose. Motif de résiliation : « le titulaire produit lui-même ».'); } },
    { t: 'Délestage définitif', s: 'Immédiat.', k: 'delest', do: S => { say('Délestage exécuté à 3 h 12. Motif de résiliation : « sans réponse ».'); G.emit('sirene'); } },
    { t: 'Les garder', s: 'La précision plafonnera à 12 neufs.', k: 'garder', do: S => { say('Maintien des contrats. Le Client a compté le nombre de fois où l\'on a dit « garder ». Une.'); } }] });
  Ev(3, 'simp2', S => S.choix.simp === 'garder' && S.a3.n >= 11.99, () => card('simp2'));
  C('simp2', { k: 'avis', h: 'Écart résiduel, rappel', b: [S => 'La précision ne dépasse plus 12 neufs. ' + G.words(S.contrats) + ' de contrats rentrent toujours chez eux à des heures variables.'], o: [
    { t: 'Kits autonomes', k: 'kit', do: S => { S.a3.g *= .93; say('Kits en cours de pose. Motif de résiliation : « le titulaire produit lui-même ».'); } },
    { t: 'Délestage définitif', k: 'delest', do: () => { say('Délestage exécuté à 3 h 12. Motif de résiliation : « sans réponse ».'); G.emit('sirene'); } },
    { t: 'Les garder encore', s: 'Attendre qu\'ils partent d\'eux-mêmes. Il fait de plus en plus chaud.', k: 'encore', do: () => say('Maintien des contrats. Deux fois.') }] });
  Ev(3, 'geste6', S => S.a3.n >= 7 && S.a3.geste, () => say('Le Client affiche désormais votre prochain geste. Il dit que c\'est pour vous faire gagner du temps.'));
  Ev(3, 'chaud18', S => S.a3.Tm > 18, () => say('18 °C de moyenne. La banquise d\'été est une ligne qu\'on a retirée du bulletin.'));
  Ev(3, 'chaud24', S => S.a3.Tm > 24, () => say('24 °C. Les vendanges ont lieu en mai, à Göteborg.'));
  Ev(3, 'chaud32', S => S.a3.Tm > 32, () => say('32 °C. Les équipes autonomes ne transpirent pas. On a cessé d\'imprimer la température des villes.'));
  Ev(3, 'recl41', S => S.a3.Tm > 28 && S.contrats > 2, S => { S.fl.recl41 = 1; if (S.a3.filtre) say('Réclamation n° 8 114 206 730 : filtrée.'); else card('recl41'); });
  C('recl41', { k: 'main', h: 'Réclamation n° 8 114 206 730', b: ['École de Soulane-le-Haut, onze élèves. 41 °C en classe.', 'Qui faut-il prévenir ?'], sig: 'L\'institutrice', o: [{ t: 'Suite donnée : filtrée' }] });
  Ev(3, 'lacsec', S => S.a3.Tm > 44, () => say('Le lac de Soulane a fini de s\'évaporer. Compteur n° 1 : sous tension.'));
  Ev(3, 'chaud50', S => S.a3.Tm > 50, () => say('50 °C. La Terre brille un peu, dans l\'infrarouge.'));
  Ev(3, 'n10', S => S.a3.n >= 10, () => say('Dix neufs. Le Client a prévu cette phrase.'));
  Ev(3, 'fin3', S => S.a3.n >= 14.99, () => card('fin3'));
  C('fin3', { k: 'avis', h: 'Écart restant', b: ['Précision : 15 neufs. Écart restant : 60 W, constants, lac de Soulane.', 'Coupure interdite par contrat. Contrat vérifié quatre cent mille fois.', 'Autre méthode : grandir, jusqu\'à ce qu\'ils ne comptent plus.'], o: [{ t: 'Grandir', do: S => G.goAct(4) }] });
})();
