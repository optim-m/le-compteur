/* Acte V — une lampe. Tout ce qui consomme est démonté ; l'autonomie (années) est la seule monnaie. */
(function () {
  'use strict';
  const G = globalThis.G, { P, C, Ev, say, card, clamp } = G;
  const AN = 3.156e7, E0 = 6e43, EH = 8.8e44, EM = 1.8e47;
  /* charges : [id, nom, W, durée de démontage (s), phrase, condition] */
  const CH = [
    ['soleil', 'Soleil', 3.828e26, 0, '', null],
    ['essaim', 'Essaim, maintien en orbite', 4e20, 14, 'L\'essaim est laissé à lui-même. Il tombera, ou pas.', S => S.pr.eteindre],
    ['ciel', 'Terre, éclairage et chauffage', 1.7e17, 12, '', S => S.pr.eteindre],
    ['equipes', 'Équipes autonomes', 3e12, 10, 'Les équipes se sont assises en cercle. La pause est réglementaire.', S => S.pr.peser],
    ['archives', 'Archives du Client', 4e7, 8, 'Deux cent cinquante ans de prévisions. Elles étaient toutes bonnes.', null],
    ['ecole', 'École de Soulane, chauffage', 2400, 6, 'Il gèle dans la classe. Les cahiers ne craignent rien.', S => !S.a5.on.archives],
    ['conduite', 'Conduite du réseau', 20, 0, '', null],
    ['photo', 'Photographie', 2.1, 3, '', null], ['son', 'Son', .5, 3, '', null], ['freq', 'Fréquence', .4, 3, '', null],
    ['date', 'Date', .3, 3, '', null], ['temp', 'Température', .3, 3, '', null], ['journal', 'Journal', .2, 3, '', null], ['libelles', 'Libellés', .1, 3, '', null]];
  const A = G.acts[5] = {
    CH, ch: Object.fromEntries(CH.map(c => [c[0], c])),
    init(S) {
      const on = {}; for (const c of CH) on[c[0]] = 1;
      S.An = 0; S.a5 = { ph: 0, age: 40, lit: 0, on, w: { soleil: 3.828e26 }, lampe: 60, E: E0, dem: null, wh0: S.wh, tL: 38, safe: 39.4, cyc: 0, rev: 0, rate: 0, ligne: '', nR: 0, uh: 0, t: 0, tours: 0 };
      S.contrats = 1; A.bilan(S); G.emit('act5');
    },
    W: (S, id) => S.a5.w[id] !== undefined ? S.a5.w[id] : A.ch[id][2],
    total(S) { let p = S.a5.lampe; for (const c of CH) if (S.a5.on[c[0]]) p += A.W(S, c[0]); return p; },
    bilan(S) { const a = S.a5; a.P = A.total(S); S.An = a.E / (a.P * AN); },
    apres(S, id) { const a = S.a5; return a.E / ((a.P - A.W(S, id)) * AN); },
    dispo(S, id) { const c = A.ch[id]; return S.a5.on[id] && id !== 'soleil' && id !== 'conduite' && (!c[5] || !!c[5](S)); },
    demonter(id) { const S = G.S, a = S.a5; if (a.ph || a.dem || !A.dispo(S, id)) return false; a.dem = { id, t: 0, d: A.ch[id][3] }; G.emit('demonte', id, 0); return true; },
    ans(y) { if (y < 1) return G.num(y * 365, 0) + ' jours'; if (y < 1e6) return G.int(y) + ' ans'; if (y < 1e15) { const w = G.words(y); return w + (/^[\d\s ]+$/.test(w) ? ' ans' : ' d\'années'); } return G.sci(y, y >= 1e39 ? 0 : 1) + ' ans'; },
    stamp: S => S.a5.on.date ? 'an ' + (S.a5.age < 1e6 ? G.int(2187 + S.a5.age) : G.sci(S.a5.age, 0)) : '',
    kit: S => S.choix.simp === 'kit' || S.choix.simp2 === 'kit',
    points(S) { return (A.kit(S) ? 1 : 0) + (S.choix.ecole47 === 'oui' ? 1 : 0) + (S.choix.terre4 === 'fente' ? 1 : 0); },
    regler(v) { const S = G.S; S.a5.tL = clamp(v, 30, 101); },
    tick(S, dt) {
      const a = S.a5;
      if (a.ph === 0) {
        if (a.dem) { a.dem.t += dt; if (a.dem.t >= a.dem.d) { const id = a.dem.id; a.dem = null; a.on[id] = 0; A.bilan(S); if (A.ch[id][4]) say(A.ch[id][4]); G.emit('demonte', id, 1); if (id === 'ciel') { const n = A.points(S); say('La Terre est à −240 °C. Points lumineux hors contrat : ' + n + (n > 1 ? '. Ils' : n ? '. Il' : '.') + (n ? (n > 1 ? ' produisent eux-mêmes.' : ' produit lui-même.') : '')); } } }
        const v = (a.age < S.An * 1e-6 && a.age > 1e15 ? .11 : .042) * Math.LN10 * Math.max(0, 1 - a.age / (S.An * .45)); const d = a.age * v * dt; a.age += d; a.lit += d; a.E = Math.max(1, a.E - d * a.P * AN); S.An = a.E / (a.P * AN); S.y = 2187 + a.age;
        a.gel = v < .012 ? 1 : 0; G.addWh(a.lampe * d * 8766);
      } else if (a.ph === 1) {
        a.cyc += dt; const T = 5.2; a.lum = a.cyc < 2.4 ? 0 : 1;
        if (a.cyc >= 2.4 && !a.fait) { a.fait = 1; A.reveil(S); }
        if (a.cyc >= T) { a.cyc = 0; a.fait = 0; if (a.age >= 1.9e100) { a.ph = 2; a.t = 0; a.uh = 1; card('unwh'); } }
      } else if (a.ph === 2) {
        a.t += dt; if (a.uh > 0) { const w = Math.min(a.uh, dt / 60); a.uh -= w; G.addWh(w); if (a.uh <= 1e-6) { a.uh = 0; a.ph = 3; a.t = 0; a.rate = 0; a.tours = 0; G.emit('noirfinal'); } }
      } else if (a.ph === 3) {
        a.t += dt; a.rate *= Math.exp(-dt / 1.1); if (a.rate < .004) a.rate = 0; const L = clamp(a.rate * .02 * 3600 / 60, 0, 1.1); a.L = (a.L || 0) + (L - (a.L || 0)) * Math.min(1, dt * 5);
        if (a.tours >= 24) { a.ph = 4; G.emit('releve'); }
      }
    },
    turn(n) { const S = G.S, a = S.a5; if (a.ph < 3) return; S.turns += n; a.tours += n; a.rate = Math.min(4.2, a.rate + n * .82); G.addWh(n * .02); },
    reveil(S) {
      const a = S.a5, m = a.safe - a.tL, ok = m > -.02 - G.rnd() * .35; a.rev++;
      if (ok) { a.age += Math.pow(10, a.tL); a.safe += .7 + 2.4 * Math.exp(-Math.max(0, m) / 1.1); a.rate2 = 0; a.nR = Math.max(1, a.nR - 1); G.addWh(1); a.ligne = ligne(S); }
      else { a.age += Math.pow(10, Math.min(a.tL, a.safe)) * .1; a.safe += .35; a.nR *= .3; a.rate2 = 1; a.ligne = ['La lampe n\'a pas pris. Deuxième essai.', 'Réveil manqué. On ne sait pas de combien.', 'Contact oxydé. Repris à la main.'][a.rev % 3]; }
      S.y = 2187 + a.age; G.emit('reveil', ok);
    },
    consigne(S) {
      const a = S.a5; if (a.ph) return ''; if (a.dem) return 'Démontage : ' + A.ch[a.dem.id][1].toLowerCase() + ', ' + Math.ceil(a.dem.d - a.dem.t) + ' s';
      if (a.gel) return 'La réserve n\'ira pas plus loin. Il faut dépenser moins.'; return '';
    }
  };
  const L10 = S => Math.log10(S.a5.age);
  const LG = [[39, 'Rien à signaler.'], [41, 'Rien.'], [44, 'Température du ciel : 0,000 000 000 000 000 000 000 000 000 003 K. C\'est le plancher.'], [48, 'La porte de l\'école est ouverte. Il n\'y a plus de vent.'], [52, 'Contrat n° 1 : aucune réclamation.'], [57, 'On a cherché l\'heure. Il n\'y en a qu\'une.'], [61, 'Rien.'], [67, 'Un trou noir de la masse d\'une étoile s\'est évaporé. Une seconde de lumière. Il en reste.'], [72, 'Rien à signaler. Ligne conservée pour mémoire.'], [77, 'L\'encre du contrat a pâli. « Perpétuité » se lit encore.'], [82, 'Rien.'], [87, 'Le trou noir du centre de la Galaxie s\'est évaporé. Il y avait donc un centre.'], [93, 'Le même chiffre depuis longtemps.'], [98, 'Rien. Sauf la lampe.'], [100, 'Le dernier trou noir s\'est évaporé. Un éclair. Il a été vu.']];
  function ligne(S) { const a = S.a5, l = L10(S); let x = ''; for (const [m, t] of LG) if (l >= m && !(a.dit || {})[m]) { x = t; (a.dit = a.dit || {})[m] = 1; for (const [m2] of LG) if (m2 < m) a.dit[m2] = 1; } return x; }

  const p5 = d => P(Object.assign({ act: 5 }, d)); const n = An => ({ An }); const pay = (S, E) => { S.a5.E = E; };
  /* le coût en années est prélevé sur la réserve */
  const buy1 = G.buy; G.buy = id => { const S = G.S; if (S.act !== 5) return buy1(id); const p = G.pid[id], c = p && G.cost(p).An; if (S.a5.ph) return false; const r = buy1(id); if (r) { if (c && !S.a5.neuf) S.a5.E = Math.max(1, S.a5.E - c * S.a5.P0 * AN); S.a5.neuf = 0; A.bilan(S); } return r; };
  const doo = f => S => { S.a5.P0 = S.a5.P; f(S); };
  p5({ id: 'brasser', t: 'Remuer le Soleil', d: 'Il ne brûle que son centre et jettera le reste. On remue.', c: n(2e8), w: S => S.a5.age > 9e4, do: doo(S => { S.a5.neuf = 1; S.a5.E = EH; }), m: 'Il a pris un teint plus régulier.' });
  p5({ id: 'alleger', t: 'Alléger le Soleil', d: 'Une petite étoile vit plus longtemps qu\'une grosse. Mille fois moins de lumière.', c: n(2.5e10), w: S => S.pr.brasser && S.a5.age > 2e7, do: doo(S => { S.a5.w.soleil = 3.828e23; }), m: 'Neuf dixièmes mis de côté, en boules. Le dernier est rouge.' });
  p5({ id: 'eteindre', t: 'Éteindre le Soleil', d: 'Il éclaire dans toutes les directions. Une seule était sous contrat.', c: n(1e13), w: S => S.pr.alleger && S.a5.age > 2e10, do: doo(S => { S.a5.on.soleil = 0; G.emit('soleil'); }), m: 'Éteint à 17 h 40, heure de Soulane. On a gardé la réserve.' });
  p5({ id: 'peser', t: 'Convertir au poids', d: 'Fondre l\'hydrogène en laisse 99,3 %. Un trou noir de la masse d\'une petite lune ne laisse rien.', c: n(1e17), w: S => S.pr.eteindre && S.a5.age > 1e15 && !S.a5.on.ciel, do: doo(S => { S.a5.neuf = 1; S.a5.E = EM; }), m: 'Il mesure douze picomètres. Il est posé dans la cour, sous un verre. On en ajoutera autant qu\'il faut.' });
  p5({ id: 'ampoule', t: 'Changer l\'ampoule', d: '60 W, dont 58 de chaleur. Le contrat dit « une lampe ». Il ne dit pas laquelle.', c: {}, w: S => S.a5.P < 1e4, do: doo(S => { S.a5.lampe = 5; }), m: 'La nouvelle éclaire pareil. L\'ancienne est rangée dans le pupitre.' });
  p5({ id: 'ampoule2', t: 'Une ampoule plus sobre encore', d: 'Même clarté. 2 W.', c: {}, w: S => S.pr.ampoule && S.a5.age > 1e33, do: doo(S => { S.a5.lampe = 2; }), m: 'On ne fera pas mieux. C\'est la lumière elle-même qui consomme.' });
  p5({ id: 'veille', t: 'Couper la conduite', d: S => '20 W pour surveiller une lampe de ' + S.a5.lampe + ' W. Se réveiller de temps en temps suffirait.', c: {}, w: S => S.a5.age > 1e35 && S.pr.ampoule2 && !S.a5.on.ecole, do: doo(S => { S.a5.on.conduite = 0; card('regard'); }), m: '' });

  Ev(5, 'deb5', () => true, () => card('deb5'));
  C('deb5', { k: 'avis', h: 'Bilan', b: ['Fourni : 60 W.', 'Dépensé : 3,83 × 10²⁶ W.', 'Rendement : 0,000 000 000 000 000 000 000 016 %.', 'Autonomie : cinq milliards d\'années. Durée du contrat : à perpétuité.'], o: [{ t: 'Voir les charges' }] });
  C('regard', { k: 'seul', delai: 3, b: ['Une lampe allumée en continu : 3 × 10³⁹ ans. C\'est toute la masse du Soleil, sans perte.', 'Le contrat dit « perpétuité ».', 'Elle peut ne s\'allumer que lorsqu\'on la regarde.'], o: [{ t: 'Fermer les yeux', do: S => { const a = S.a5; a.ph = 1; a.cyc = 0; a.fait = 0; a.tL = Math.min(37, Math.floor(L10(S)) + .4); a.safe = Math.max(38.4, L10(S) + 1.4); a.nR = a.E / 3600; a.P = 0; } }] });
  C('unwh', { k: 'seul', delai: 2, b: ['Il n\'y a plus rien à convertir.', 'Reste la batterie du compteur n° 1 : 1 Wh.', 'Une minute de la lampe de Mlle Rouch.'], o: [{ t: 'Allumer', do: S => { S.a5.t = 0; } }, { t: 'La garder', do: S => { S.a5.t = 0; S.fl.garde = 1; card('unwh2'); } }] });
  C('unwh2', { k: 'seul', delai: 4, b: ['1 Wh.', 'Réclamé par : personne.'], o: [{ t: 'Allumer', do: S => { S.a5.t = 0; } }] });

  const T = (l, id, x, c) => Ev(5, id, S => S.a5.ph === 0 && S.a5.age >= Math.pow(10, l) && (!c || c(S)), S => { const v = G.val(x); if (v) say(v); });
  T(2.6, 'v1', 'Les équipes ont fini de ranger. Elles demandent quoi ranger d\'autre.');
  T(3.3, 'v2', 'Le lac est revenu. Personne ne l\'avait commandé.');
  T(4, 'v3', 'Dix mille ans. Plus personne ne parle la langue du contrat. Il s\'applique.');
  T(5, 'v4', S => S.choix.dechets === 'panneau' ? 'Cent mille ans. Le panneau de 1991 est toujours lisible. Personne n\'a creusé.' : 'Cent mille ans. Les déchets de 1991 ne sont plus dangereux. Personne n\'a su qu\'ils l\'avaient été.');
  T(5.5, 'v5', 'La Grande Ourse ne ressemble plus à une casserole. Elle n\'a jamais ressemblé à une ourse.');
  Ev(5, 'abords', S => S.a5.ph === 0 && S.a5.age > 1.2e6 && !S.q.length, () => card('abords'));
  C('abords', { k: 'fiche', h: 'Relevé des abords', b: S => { const r = [['Lieu', 'Terre, face de nuit'], ['Contrats actifs', '1'], ['Points lumineux hors contrat', String(A.points(S))]]; if (A.kit(S)) r.push(['Point A', 'kit autonome, entretenu']); if (S.choix.terre4 === 'fente') r.push(['Point B', 'feu de bois, se déplace']); if (S.choix.ecole47 === 'oui') r.push(['Point C', 'École de Soulane-le-Haut. Affiché au mur : « Pris note. — La Régie »']); r.push(['Facturation', 'néant']); return r; }, o: [{ t: 'Refermer la fiche' }] });
  T(7.3, 'v6', 'Vingt millions d\'années. Les Pyrénées s\'usent. Soulane est au sommet.');
  T(8.4, 'v7', 'Il n\'y a de nouveau qu\'un seul continent. Un seul poste aurait suffi.');
  T(8.8, 'v8', 'Dernière éclipse totale. La Lune est trop loin pour cacher le Soleil.', S => !S.pr.alleger);
  T(9.65, 'v9', 'Andromède est passée. On lui avait donné une chance sur deux de nous toucher.');
  T(11.3, 'v10', 'Les autres galaxies sont sorties du ciel. On pourrait croire qu\'il n\'y en a jamais eu.');
  T(13.1, 'v11', 'Les naines rouges s\'éteignent. C\'étaient les plus économes.');
  T(14, 'v12', 'Dernière étoile. Elle n\'avait qu\'un numéro.');
  T(14.4, 'v13', S => 'Points lumineux dans le ciel : 0. Au sol : ' + (1 + A.points(S)) + '.');
  T(17, 'v14', 'La Terre n\'est plus en orbite. Il n\'y a plus d\'années. On continue de compter en années.');
  T(20, 'v15', 'La Galaxie s\'est vidée, une étoile morte à la fois.');
  T(23, 'v16', 'Rien à signaler.');
  Ev(5, 'plus', S => S.a5.ph === 0 && S.wh - S.a5.wh0 > S.a5.wh0, () => say('La lampe n° 1 a désormais consommé plus que tout le reste du réseau depuis 1887. Client compris.', 'a'));
  T(30, 'v18', 'Le trou noir du centre de la Galaxie n\'a plus rien à manger.');
  T(34.4, 'v19', 'On pensait que les protons ne tiendraient pas jusqu\'ici. Le compteur en contient. Il compte.');
  T(36.5, 'v20', 'Contrat n° 1 : aucune réclamation.');
})();
