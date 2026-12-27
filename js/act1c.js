/* Acte I — contenu : projets, événements, lettres. */
(function () {
  'use strict';
  const G = globalThis.G, { P, C, Ev, say, card, D } = G, A = G.acts[1];
  const a = () => G.S.a1, inf = S => A.inf(S);
  const f = (x, e) => S => { const o = { F: Math.round(x * inf(S)) }; if (e) o.E = e; return o; };
  const p1 = d => P(Object.assign({ act: 1 }, d));
  const recAn = S => Math.max(100, S.a1.incomeY || 0);

  /* ================= 1887–1894 : Soulane ================= */
  p1({ id: 'poteaux', t: 'Poteaux de châtaignier', d: 'Raccorder coûte un quart de moins.', c: f(45), w: S => S.a1.N >= 7, do: S => { S.a1.conn *= .75; }, m: 'Le châtaignier tient quinze ans en terre. Le sapin, quatre.' });
  p1({ id: 'bief', t: 'Curer le bief', d: 'La vase date de la Restauration. Puissance +70 %.', c: f(150), w: S => S.a1.N >= 13, do: S => { S.a1.Ph *= 1.7; }, m: 'Onze tombereaux de vase. Une roue de charrette. Un sabot.' });
  p1({ id: 'regul', t: 'Régulateur à boules', d: 'Système Watt. La vanne se règle seule.', c: f(240, 30), w: S => S.fl.equipe && S.play - S.vu.poteaux > 60, do: S => { S.a1.reg = true; }, m: 'Le régulateur corrige l\'aiguille avant qu\'on la voie bouger.' });
  p1({ id: 'cable50', t: 'Câble de 50 mm²', d: 'Moins de volts perdus en chemin. La limite recule.', c: f(210, 15), w: S => S.a1.N >= 60, do: S => { S.a1.lim = 235; }, m: 'Cinq cents kilos de cuivre. Le maire a demandé s\'il fallait le rentrer la nuit.' });
  p1({ id: 'fusibles', t: 'Fusibles à plomb', d: 'Une panne coupe moins de monde.', c: f(120, 25), w: S => S.n.panne >= 2, do: S => { S.a1.panMul = (S.a1.panMul || 1) * 1.35; S.a1.fus = 1; }, m: 'Le plomb fond. La maison, non.' });
  p1({ id: 'transfo', t: 'Transformateur Gaulard', d: 'Courant alternatif, 2 200 V sur la ligne. La limite disparaît.', c: f(420, 60), w: S => S.pr.cable50 && S.a1.N >= 120, do: S => { S.a1.lim = 412; }, m: 'Deux bobines qui ne se touchent pas. Personne au conseil n\'a voulu y croire.' });
  p1({ id: 'meter', t: 'Compteurs à disque', d: 'Fin du forfait. On paiera ce qu\'on brûle, au tarif que vous fixerez.', c: f(700, 80), w: S => S.y >= 1889.4 && S.a1.N >= 90, do: S => { S.a1.meter = true; }, m: 'Le disque du compteur n° 1 fait un tour. Mlle Rouch est restée devant.' });
  p1({ id: 'groupe2', t: 'Second groupe', d: 'Deux machines sur la même ligne. Il faudra les accorder.', c: f(320, 45), w: S => S.a1.reg && S.a1.Ph >= 9, do: S => { A.phaseStart(S); }, m: 'Trois lampes entre les deux machines. On couple quand elles sont noires.' });
  p1({ id: 'cheval', t: 'Racheter la mule du facteur', d: 'Les pannes durent moins longtemps.', c: f(180), w: S => S.n.panne >= 5, do: S => { S.a1.repMul = (S.a1.repMul || 1) * 1.4; }, m: 'Elle connaît la tournée. Elle s\'arrête à chaque poteau.' });
  p1({ id: 'chat', t: 'Le chat de Mme Estrade', d: 'Trois pannes, même poteau.', c: { E: 4 }, w: S => S.n.panne >= 9, do: S => { S.conf = Math.min(100, S.conf + 3); S.a1.panMul = (S.a1.panMul || 1) * 1.1; }, m: 'Le chat va bien. Mme Estrade a fait savoir qu\'elle n\'était pas demandeuse.' });
  p1({ id: 'rien', t: 'Rien', d: '', c: { F: 0 }, w: S => (S.a1.vert || 0) > 45 && !S.a1.reg, do: S => { S.conf = Math.min(100, S.conf + 4); }, m: '110 volts pendant une semaine. Personne n\'a rien dit. C\'est un compliment.' });
  p1({ id: 'lac1', t: 'Barrer le lac Vert', d: 'Une digue de trois mètres. L\'eau de mai servira en février.', c: f(2400, 90), w: S => S.y >= 1889 && S.a1.Ph >= 14, do: S => { S.a1.lac++; }, m: 'Le berger continue de l\'appeler l\'estive.' });
  p1({ id: 'scierie', t: 'Scierie Cazaux, force motrice', d: '+9 kW de charge. Elle ne travaille pas la nuit, vos lampes non plus le jour.', c: f(600, 40), w: S => S.a1.meter && S.a1.Ph >= 20, do: S => { S.a1.indP += 9; }, m: 'La lame tourne sans bruit de moteur. Les ouvriers demandent où est la machine.' });
  p1({ id: 'gazfer', t: 'Démonstration de repassage', d: 'Un fer électrique, place de la mairie, un jour de marché. Les foyers consommeront plus.', c: f(900, 60), w: S => S.a1.meter && S.y >= 1892, do: S => { S.a1.uW *= 1.18; S.a1.uE *= 1.4; }, m: 'Trois fers vendus. Une nappe brûlée. La pointe se déplace vers 18 heures.' });
  p1({ id: 'vidal', t: 'Répondre à M. Vidal', d: '', c: { conf: 1 }, w: S => S.fl.gaz1, do: S => { S.a1.xg *= 1.06; }, m: 'Vous avez répondu que votre lumière, elle, n\'a jamais endormi personne.' });
  p1({ id: 'horloge', t: 'Éclairer l\'horloge de l\'église', d: 'Gratuitement. Le curé n\'avait rien demandé.', c: f(260), w: S => S.a1.N >= 180, do: S => { S.a1.morale += 5; S.conf = Math.min(100, S.conf + 5); }, m: 'On sait maintenant, la nuit, de combien elle retarde.' });

  /* ================= 1894–1901 : la vallée ================= */
  p1({ id: 'sa', t: 'Ligne de la vallée, 5 000 V', d: S => 'Cinq villages, 2 600 foyers. Statut requis : société anonyme.' + (S.y < 1893.6 ? ' Autorisation du préfet attendue pour l\'automne 1893.' : ''), c: S => ({ F: Math.round(7500 * A.aide(S)), E: 110 }), ok: S => S.y >= 1893.6, w: S => S.fl.lauffen, do: S => { ouvre(S, 1); S.fl.sa = 1; }, m: 'La Régie de Soulane devient la Société électrique de Soulane. Le courrier continue d\'arriver « à la Régie ».' });
  p1({ id: 'equipes', t: 'Équipes de lignes', d: 'Trois hommes, une échelle, un carnet. Ils raccordent sans vous.', c: f(3800, 70), w: S => S.a1.manual >= 45 && S.a1.reach >= 1, do: S => { S.a1.connAuto = true; }, m: 'Premier foyer raccordé sans que vous ayez rien fait. Il s\'allume comme les autres.' });
  p1({ id: 'vapeur', t: 'Machine à vapeur', d: 'Du charbon quand l\'eau manque. Autorise l\'achat de groupes à vapeur.', c: f(5200, 110), w: S => S.a1.reach >= 1 && S.y >= 1895.5, do: S => { S.a1.Ps = Math.round(S.a1.Ph * .3); }, m: 'La cheminée fait trente-deux mètres. On la voit de l\'école.' });
  p1({ id: 'crochets', t: 'Ceintures et crochets', d: 'Pour les hommes qui montent aux poteaux.', c: f(2600, 40), w: S => S.fl.loi1898, do: S => { S.a1.morale += 4; S.fl.ceintures = 1; S.a1.al += 0; }, m: 'Neuf ceintures. On en a commandé dix, l\'une est pour l\'atelier.' });
  p1({ id: 'coupleur', t: 'Coupleur automatique', d: 'Un relais regarde les lampes à votre place. +12 % en permanence.', c: { E: 140 }, w: S => S.n.phase >= 8, do: S => { }, m: 'Il attend le noir. Il est plus patient que vous.' });
  p1({ id: 'reench', t: 'Disjoncteurs à réenclenchement', d: 'La plupart des pannes se réparent seules.', c: f(8200, 130), w: S => S.n.panne >= 16 && S.a1.reach >= 1, do: S => { S.a1.repMul = (S.a1.repMul || 1) * 2.6; S.a1.panMul = (S.a1.panMul || 1) * 1.5; }, m: 'Il coupe, il compte trois secondes, il réessaie. Comme quelqu\'un qui frappe à une porte.' });
  p1({ id: 'fonte', t: 'Conduite forcée en tôle rivée', d: '112 mètres de chute au lieu de 38. Usines hydrauliques +40 %.', c: f(14000, 150), w: S => S.a1.reach >= 1 && S.a1.Ph >= 150, do: S => { S.a1.Ph *= 1.4; }, m: 'Au premier essai, le jet a coupé un manche de pioche.' });
  p1({ id: 'tarifidx', t: 'Tarif indexé', d: 'Le prix se règle seul au plus juste. La molette reste.', c: { E: 170 }, w: S => S.n.prix >= 14 && S.a1.reach >= 1, do: S => { S.a1.prixAuto = 1; }, m: 'Le comptable a proposé une formule. Elle tient sur un ticket de tramway.' });
  p1({ id: 'dimanche', t: 'Couper le dimanche matin', d: 'Une heure, pour l\'entretien. Le curé s\'en félicite.', c: f(1200, 20), w: S => S.a1.reach >= 1 && S.a1.am >= 1, do: S => { S.a1.effH *= 1.08; }, m: 'La messe n\'a jamais été aussi suivie. On ne sait pas si cela a un rapport.' });
  p1({ id: 'filature', t: 'Filature Barutel', d: '+140 kW, jour et nuit. Elle éclaire les métiers et les ouvrières.', c: f(16000, 90), w: S => S.a1.reach >= 1 && S.a1.Ph + S.a1.Ps >= 260, do: S => { S.a1.indP += 140; }, m: 'L\'équipe de nuit est créée le lundi suivant.' });

  /* ================= 1901–1911 : le pays ================= */
  p1({ id: 'pays', t: 'Ligne du pays, 20 000 V', d: S => 'Quatorze mille foyers. Le préfet, deux sous-préfets, un évêque.' + (S.y < 1899 ? ' Ouverture en 1899.' : ''), c: S => ({ F: Math.round(95000 * A.aide(S)), E: 260 }), ok: S => S.y >= 1899, w: S => S.a1.reach === 1 && (S.a1.N >= 1200 || S.y >= 1897), do: S => ouvre(S, 2), m: 'Vingt mille volts. Le gendarme a fait reculer la foule, puis les gendarmes.' });
  p1({ id: 'tournee', t: 'Tournées à bicyclette', d: 'Les releveurs voient trois fois plus de compteurs. Raccordements plus rapides.', c: f(22000, 120), w: S => S.a1.reach >= 2, do: S => { S.a1.connRate = 1.6; }, m: 'Neuf machines, marque Hirondelle. Deux chiens recensés.' });
  p1({ id: 'fiches', t: 'Fichier des abonnés', d: 'Une fiche par foyer. Le Bureau retient deux fois plus de dossiers.', c: f(18000, 150), w: S => S.a1.reach >= 2 && S.a1.ab >= 2, do: S => { S.a1.capMul = 2; }, m: 'Quatorze tiroirs. La fiche n° 1 est la seule dont la case « échéance » est barrée.' });
  p1({ id: 'lac2', t: 'Lacs d\'altitude, première tranche', d: 'Quatre digues au-dessus de 2 000 mètres. Mulets et dynamite.', c: f(160000, 260), w: S => S.a1.reach >= 2 && S.pr.lac1, do: S => { S.a1.lac++; }, m: 'On a trouvé un porteur descendu de l\'autre versant. Il croyait que c\'était la frontière.' });
  p1({ id: 'tram', t: 'Tramway de Saint-Girons', d: '+900 kW de charge, régulière et payée d\'avance.', c: f(150000, 180), w: S => S.a1.reach >= 2 && S.a1.Ph + S.a1.Ps >= 1800, do: S => { S.a1.indP += 900; }, m: 'Le wattman salue l\'usine en passant. Il ne sait pas qui.' });
  p1({ id: 'gen1', t: 'Turbines Pelton', d: 'Pour les hautes chutes. L\'hydraulique coûte 20 % de moins.', c: f(130000, 300), w: S => S.a1.reach >= 2 && S.a1.bh >= 14, do: S => { S.a1.gen = (S.a1.gen || 1) * .8; }, m: 'Des godets de bronze, polis comme des cuillères.' });
  p1({ id: 'tungstene', t: 'Lampe à filament de tungstène', d: 'Trois fois plus de lumière pour les mêmes watts. Vos abonnés vont économiser.', c: f(60000, 240), w: S => S.y >= 1909.6 && S.a1.reach >= 2, do: S => { S.a1.uW *= .6; S.a1.uE *= .62; S.a1.xg *= 1.5; S.a1.jev = S.y; }, m: 'La consommation tombe de 38 %. Au conseil, un silence.' });

  /* ================= 1911–1923 : le département ================= */
  p1({ id: 'dept', t: 'Ligne du département, 60 000 V', d: S => 'Soixante-deux mille foyers. Des pylônes, et non plus des poteaux.' + (S.y < 1906.46 ? ' La loi sur les distributions est promise pour juin 1906.' : ''), c: S => ({ F: Math.round(800000 * A.aide(S)), E: 420 }), ok: S => S.y >= 1906.46, w: S => S.a1.reach === 2 && (S.a1.N >= 6000 || S.y >= 1904), do: S => ouvre(S, 3), m: 'Les paysans appellent les pylônes « les gendarmes ». Ils sont au même endroit tous les matins.' });
  p1({ id: 'telephone', t: 'Téléphone de service', d: 'L\'usine et les postes se parlent. Pannes réduites de moitié.', c: f(420000, 260), w: S => S.a1.reach >= 3, do: S => { S.a1.panMul = (S.a1.panMul || 1) * 2; }, m: 'Première conversation : « Vous m\'entendez ? — Oui. — Alors rien à signaler. »' });
  p1({ id: 'chimie', t: 'Usine électrochimique de Mercus', d: '+7 MW, vingt-quatre heures sur vingt-quatre.', c: f(1100000, 320), w: S => S.a1.reach >= 3 && S.a1.Ph + S.a1.Ps >= 9000, do: S => { S.a1.indP += 7000; }, m: 'De l\'aluminium. Le premier lingot sert à caler une porte.' });
  p1({ id: 'dispatch', t: 'Poste de répartition', d: 'Un homme, un pupitre, une aiguille. M. Delrieu l\'occupe. Production +8 %.', c: f(700000, 340), w: S => S.a1.reach >= 3 && S.y >= 1909.3, do: S => { S.a1.effH *= 1.08; S.fl.poste = 1; }, m: 'M. Delrieu demande une chaise. Il la choisit lui-même.' });
  p1({ id: 'compteuses', t: 'Embaucher des femmes', d: 'Relève, facturation, pose. Le Bureau travaille deux fois plus vite.', c: f(300000, 60), w: S => S.fl.guerre1, do: S => { S.a1.etMul = (S.a1.etMul || 1) * 2; S.a1.ag += 3; }, m: 'Elles sont payées un cinquième de moins. C\'est écrit dans le procès-verbal, sans commentaire.' });
  p1({ id: 'lac3', t: 'Lacs d\'altitude, seconde tranche', d: 'Onze lacs. Tous ceux qui restaient.', c: f(1500000, 420), w: S => S.a1.reach >= 3 && S.pr.lac2 && !(S.fl.guerre1 && !S.fl.paix1), do: S => { S.a1.lac++; }, m: 'Les cartes sont à refaire. L\'Institut a écrit pour demander les cotes.' });
  p1({ id: 'rural', t: 'Dossier de subvention rurale', d: 'Loi du 2 août 1923. L\'État paie le tiers des lignes de campagne.', c: { E: 380 }, w: S => S.y >= 1923.6, do: S => { S.a1.conn *= .66; }, m: 'Quarante-trois signatures. Une seule illisible, celle du ministre.' });

  /* ================= 1923–1939 : la plaine et Toulouse ================= */
  p1({ id: 'toulouse', t: 'Ligne de Toulouse, 150 000 V', d: S => 'Une ville entière. 450 000 foyers avec la plaine.' + (S.y < 1921 ? ' Concession attendue en 1921.' : ''), c: S => ({ F: Math.round(3200000 * A.aide(S) * inf(S)), E: 620 }), ok: S => S.y >= 1921, w: S => S.a1.reach === 3 && (S.a1.N >= 25000 || S.y >= 1918.9), do: S => ouvre(S, 4), m: 'À la première mise sous tension, on a vu la lueur depuis le col.' });
  p1({ id: 'chauffeeau', t: 'Chauffe-eau à accumulation', d: 'Il chauffe la nuit, quand personne ne veut de votre courant.', c: f(2600000, 420), w: S => S.a1.reach >= 4, do: S => { S.a1.uW *= 1.03; S.a1.uE *= 1.45; }, m: 'La nuit devient une clientèle.' });
  p1({ id: 'tsf', t: 'Location de postes de T.S.F.', d: 'Personne n\'éteint avant la fin de l\'émission.', c: f(1800000, 300), w: S => S.y >= 1925 && S.a1.reach >= 4, do: S => { S.a1.uW *= 1.08; S.a1.uE *= 1.35; }, m: 'À 20 h 30, l\'aiguille monte d\'un coup. M. Delrieu a acheté un poste pour savoir pourquoi.' });
  p1({ id: 'cuisine', t: 'Cuisinières électriques', d: 'La pointe du soir va devenir une montagne.', c: f(4200000, 460), w: S => S.y >= 1930 && S.a1.reach >= 4, do: S => { S.a1.uW *= 1.3; S.a1.uE *= 1.5; }, m: 'Cours de cuisine gratuits, salle du Capitole. Le soufflé a réussi.' });
  p1({ id: 'arsenal', t: 'Ateliers et poudrerie de Toulouse', d: '+38 MW de charge.', c: f(5000000, 380), w: S => S.a1.reach >= 4 && S.a1.Ph + S.a1.Ps >= 60000, do: S => { S.a1.indP += 38000; }, m: 'Contrat de vingt ans. On n\'a pas demandé pour quoi faire.' });
  p1({ id: 'gen2', t: 'Groupes de 30 MW', d: 'Une seule machine vaut tout le département de 1912. Équipements −25 %.', c: f(5200000, 520), w: S => S.a1.reach >= 4 && S.y >= 1926, do: S => { S.a1.gen = (S.a1.gen || 1) * .75; }, m: 'Le rotor est arrivé par trois routes différentes. Les ponts avaient refusé.' });
  p1({ id: 'prevision', t: 'Bureau de prévision', d: 'Deux calculateurs, une règle. Objet : annoncer la charge du lendemain.', c: f(900000, 240), w: S => S.fl.firminRetraite && S.y >= D(1, 12, 1931), do: S => { S.a1.effH *= 1.05; S.a1.etMul = (S.a1.etMul || 1) * 1.25; S.fl.prev = 1; }, m: '1er décembre 1931. Écart du premier jour : 11 %.' });
  p1({ id: 'tranches', t: 'Tarif par tranches', d: 'Les premiers kilowattheures au prix fort, les suivants presque pour rien.', c: f(9000000, 480), w: S => S.y >= 1927 && S.a1.reach >= 4, do: S => { S.a1.uE *= 1.4; S.a1.xg *= 1.12; }, m: 'La troisième tranche coûte cinq fois moins que la première. On commence à laisser allumé.' });
  p1({ id: 'midi', t: 'Chemins de fer du Midi', d: 'Remplacer la vapeur des locomotives. +42 MW, en pointes brutales.', c: f(16000000, 560), w: S => S.a1.reach >= 4 && S.a1.N >= 160000, do: S => { S.a1.indP += 42000; }, m: 'À chaque départ de train, l\'aiguille plonge. Elle remonte avant que le quai soit vide.' });
  p1({ id: 'filleau', t: 'Usines de basse chute', d: 'Sur la Garonne elle-même. Le plafond hydraulique recule d\'un quart.', c: f(24000000, 640), w: S => S.a1.reach >= 4 && S.a1.Ph >= A.capH(S) * .9, do: S => { S.a1.capHm = 1.25; }, m: 'Cette fois il n\'y a plus de rivière libre. L\'ingénieur en chef a rangé la carte.' });
  p1({ id: 'neon', t: 'Enseignes au néon', d: 'Elles n\'éclairent rien. Elles brillent.', c: f(12000000, 380), w: S => S.a1.reach >= 4 && S.y >= 1929, do: S => { S.a1.uW *= 1.12; S.a1.uE *= 1.12; }, m: 'Le mot « Capitole » est en rouge. Le « i » clignote.' });
  p1({ id: 'interco', t: 'Interconnexion, 220 000 V', d: 'Vers Bordeaux et vers Paris. Chacun compte sur les voisins. Études +50 %.', c: f(40000000, 780), w: S => S.a1.reach >= 4 && S.y >= 1930, do: S => { S.a1.effH *= 1.06; S.a1.etMul = (S.a1.etMul || 1) * 1.5; S.fl.interco = 1; }, m: 'Cinquante périodes par seconde, ici et à Paris, au même instant. Personne n\'a eu à le demander.' });
  p1({ id: 'frigo', t: 'Location d\'armoires frigorifiques', d: 'Elles tournent en été, quand l\'eau baisse aussi.', c: f(22000000, 520), w: S => S.a1.reach >= 4 && S.y >= 1932, do: S => { S.a1.uW *= 1.1; S.a1.uE *= 1.3; }, m: 'Le lait tient trois jours. Le laitier demande une audience.' });
  p1({ id: 'cadastre', t: 'Plan des lignes au 1/5 000', d: 'Quatre mille feuilles. Personne n\'avait encore vu le réseau en entier.', c: f(18000000, 900), w: S => S.a1.reach >= 4 && S.y >= 1933, do: S => { S.a1.panMul = (S.a1.panMul || 1) * 2; S.conf = Math.min(100, S.conf + 4); }, m: 'Étalé dans la salle des fêtes, il ne tenait pas. On l\'a plié en suivant la rivière.' });
  p1({ id: 'face', t: 'Fonds d\'amortissement', d: 'Les villes paient les campagnes : 2,80 % contre 0,56 %. Raccordements −30 %.', c: { E: 420 }, w: S => S.y >= 1936.96, do: S => { S.a1.conn *= .7; }, m: 'Il reste des fermes à pétrole. Elles sont sur une liste.' });

  /* ================= 1939–1946 ================= */
  const g2 = (id, y, o) => p1(Object.assign({ id, w: S => S.fl.guerre2 && S.y >= y, x: S => !!S.fl.nation }, o));
  g2('enseignes', 1939.8, { t: 'Interdire les enseignes', d: 'Et les vitrines, et les réclames. La pointe baisse de 6 %.', c: { E: 500 }, do: S => { S.a1.uW *= .94; }, m: S => S.pr.neon ? 'Le « i » du Capitole s\'est arrêté de clignoter. Il est resté allumé trois minutes de plus.' : 'Les vitrines sont noires. Les étalages n\'ont pas changé.' });
  g2('bois', 1940.7, { t: 'Brûler du bois', d: 'Sciure, tourbe, noyaux d\'olive. Un peu moins de charbon.', c: { E: 700 }, do: S => { S.a1.ration = Math.min(.75, S.a1.ration + .07); S.a1.coal *= .85; }, m: 'La fumée est blanche. Les chauffeurs disent qu\'elle sent la messe.' });
  g2('tours', 1941.3, { t: 'Coupures tournantes', d: 'Un quartier après l\'autre, deux heures chacun. Affichées en mairie.', c: { E: 900 }, do: S => { S.a1.morale += 8; }, m: 'Les gens règlent leur montre sur la coupure.' });
  g2('cuivre', 1941.9, { t: 'Enterrer le cuivre', d: '', c: { E: 600 }, do: S => { S.fl.cuivre = 1; S.conf = Math.min(100, S.conf + 3); }, m: 'Réquisition des métaux : on a remis à l\'occupant onze tonnes de fil de fer cuivré. Reçu signé.' });
  g2('releves', 1942.4, { t: 'Arrondir les relevés', d: 'Vers le bas, pour certains quartiers.', c: { E: 800 }, do: S => { S.a1.uE *= .97; S.conf = Math.min(100, S.conf + 5); }, m: 'Le compteur ne ment pas. La main qui le recopie, un peu.' });
  g2('hopital', 1943.1, { t: 'Une ligne pour l\'hôpital', d: 'Purpan ne sera plus coupé, quoi qu\'il arrive aux autres.', c: { E: 1100 }, do: S => { S.a1.morale += 6; }, m: 'Neuf cents mètres de câble, posés de nuit. Provenance : non précisée.' });
  g2('avantprojet', 1945.2, { t: 'Relire l\'avant-projet de 1929', d: '', c: { E: 1400 }, do: S => { S.fl.relu = 1; }, m: S => '« Barrage de Soulane, cote 560. » ' + (S.choix.firmin === 'garde' ? 'Signé d\'une croix, très droite.' : 'C\'est l\'écriture de M. Delrieu.') + ' Le village est en pointillé.' });

  /* ================= filets et reprises ================= */
  const pret = S => Math.max(60, recAn(S) * .35, 8 * A.coutRacc(S, 1));
  p1({ id: 'emprunt', r: 1, t: 'Emprunt de la commune', d: S => '+' + G.F(pret(S)) + ', sans intérêt. Confiance −4.', c: {}, w: S => S.fl.besoin && !S.fl.nation, x: S => !S.fl.besoin || !!S.fl.nation, do: S => { S.F += pret(S); S.conf = Math.max(5, S.conf - 4); S.fl.besoin = 0; S.fl.empt = S.play; }, m: S => ['Le conseil a voté sans discuter.', 'Le conseil a voté. M. Estrade a demandé qu\'on note l\'heure.', 'Le conseil a voté, debout.', 'Le conseil n\'était pas au complet. Il a voté.'][Math.min(3, (S.n.emprunt || 1) - 1)] });

  function ouvre(S, r) {
    const a = S.a1; a.reach = r; G.emit('reach', r); if (r === 1) G.jalon('village', 'Soulane : ' + G.int(Math.min(412, a.N)) + ' foyers raccordés'); say(G.R1[r].n + ' : ' + G.int(G.R1[r].F) + ' foyers à portée.');
  }

  /* ================= événements datés ================= */
  Ev(1, 'debut', S => S.a1.N >= 4, S => { say('Chaque foyer paie 30 F par an, au forfait. Allumé ou non.'); });
  Ev(1, 'opera', S => S.y >= D(26, 5, 1887), () => card('opera'));
  C('opera', { k: 'journal', h: 'L\'Opéra-Comique a brûlé', dt: 'Paris, 26 mai 1887', b: ['Le feu a pris hier soir aux herses à gaz, pendant le premier acte de Mignon. On compte les morts par dizaines. La Chambre demande l\'interdiction du gaz dans les théâtres.', 'À Soulane, six personnes sont passées au moulin avant midi.'], o: [{ t: 'Prendre les noms', s: 'Six raccordements à moitié prix.', do: S => { S.a1.prom = 6; S.conf += 6; } }] });
  Ev(1, 'pannes', S => S.a1.N >= 24 && S.y >= 1887.8, S => { S.fl.pannes = 1; S.a1.pT = 2; say('Une branche est tombée sur un fil. Trois maisons dans le noir. Il faut y aller.'); });
  Ev(1, 'conseil', S => S.y >= 1888.35, () => card('conseil'));
  C('conseil', { k: 'avis', h: 'Conseil municipal de Soulane', dt: 'Séance du 6 mai 1888', b: ['Objet : éclairage de la place et des lavoirs.', '« Le conseil juge l\'éclairage actuel suffisant. »', 'L\'éclairage actuel est une lanterne. — Estrade, maire'], o: [
    { t: 'Éclairer la place à vos frais', s: 'Confiance +10.', c: S => ({ F: Math.min(80, Math.max(0, Math.floor(S.F * .8))) }), k: 'place', do: S => { S.conf += 10; S.a1.morale += 3; say('La place est éclairée. M. Estrade a traversé, puis retraversé.'); } },
    { t: 'Attendre qu\'ils demandent', k: 'attendre', do: () => say('Le conseil n\'a rien demandé. Les conseillers, si : quatre, séparément.') }] });
  Ev(1, 'hiver90', S => S.y >= D(28, 11, 1890), S => { S.a1.flowMul = .68; S.a1.flowT = 1891.2; card('hiver90'); });
  C('hiver90', { k: 'telegramme', h: 'Observatoire du pic du Midi', dt: '28 novembre 1890', b: ['FROID EXCEPTIONNEL STOP TORRENTS PRIS PAR LA GLACE STOP DEBIT REDUIT D UN TIERS JUSQU EN MARS'], o: [{ t: 'Reçu' }] });
  Ev(1, 'lauffen', S => S.y >= D(25, 8, 1891), () => card('lauffen'));
  C('lauffen', { k: 'telegramme', h: 'Exposition de Francfort', dt: '25 août 1891', b: ['LAUFFEN ALIMENTE FRANCFORT STOP 175 KILOMETRES STOP COURANT ALTERNATIF STOP MILLE LAMPES ET UNE CASCADE'], n: 'La cascade est artificielle. Elle est pompée avec l\'électricité d\'une vraie.', o: [{ t: 'Regarder la carte de la vallée' }] });
  Ev(1, 'gaz1', S => S.a1.meter && S.y >= 1892.4 && S.a1.N >= 200, S => { S.a1.xg *= .86; card('gaz1'); });
  C('gaz1', { k: 'lettre', h: 'Compagnie du Gaz', to: 'À la Régie de Soulane,', b: ['Nous apprenons que vous vendez de la lumière au compteur. Nous aussi, depuis 1846.', 'Nous baissons ce jour notre tarif de 14 %. Nous pouvons le faire longtemps.'], sig: 'E. Vidal, directeur', o: [{ t: 'Classer' }] });
  Ev(1, 'sec93', S => S.y >= 1893.45, S => { S.a1.flowMul = .72; S.a1.flowT = 1893.95; say('Avril, mai, juin 1893 : il n\'a pas plu. Le bief est à moitié.', 'a'); });
  Ev(1, 'trb1', S => S.y >= 1894.15 && S.a1.reach >= 0, () => card('trb1'));
  C('trb1', { k: 'lettre', h: 'Demande de raccordement', dt: '1894', to: 'À la Régie de Soulane,', b: ['Nous fabriquons un article de bureau en fil d\'acier recourbé.', 'Puissance demandée : illimitée. Durée : indéterminée.'], sig: 'La Manufacture de trombones', o: [{ t: 'Refuser', do: () => say('Raccordement refusé : la puissance demandée n\'est pas une puissance.') }] });
  Ev(1, 'gaz2', S => S.a1.reach >= 1 && S.y >= 1895.7, S => { S.a1.gaz = .8; S.a1.gazT = Math.max(1897, Math.floor(S.y + 1.2) + .999); card('gaz2'); });
  C('gaz2', { k: 'lettre', h: 'Compagnie du Gaz', to: 'À la Régie de Soulane,', b: ['Le gaz est à 20 centimes. Votre courant n\'a pas d\'odeur, dit votre affiche. C\'est exact : il tue sans prévenir.', S => 'Nous tiendrons ce prix jusqu\'à la fin de ' + Math.floor(S.a1.gazT - .01) + '.'], sig: 'E. Vidal', o: [{ t: 'Classer' }] });
  const crue = S => Math.floor(Math.min(S.F * .45, 1500));
  Ev(1, 'crue97', S => S.y >= D(3, 7, 1897), () => card('crue97'));
  C('crue97', { k: 'telegramme', h: 'Usine de Soulane', dt: '3 juillet 1897', b: ['CRUE STOP PASSERELLE EMPORTEE STOP LIGNE BASSE DANS L EAU STOP QUATRE CENTS FOYERS SANS COURANT STOP ATTENDS ORDRES'], o: [
    { t: 'Réparer la ligne', s: 'Comme avant, là où elle était.', c: S => ({ F: crue(S) }), k: 'reparer', do: S => { S.a1.panMul = (S.a1.panMul || 1) * .92; say('Ligne réparée en neuf jours. La rivière la connaît maintenant.'); } },
    { t: 'La reconstruire plus haut', s: 'Deux fois plus cher. Moins de pannes ensuite.', c: S => ({ F: 2 * crue(S) }), k: 'haut', do: S => { S.a1.panMul = (S.a1.panMul || 1) * 1.3; say('Nouveau tracé, trente mètres plus haut. Un paysan demande pourquoi on ne l\'avait pas demandé avant.'); } }] });
  Ev(1, 'loi1898', S => S.y >= D(9, 4, 1898), () => card('loi1898'));
  C('loi1898', { k: 'avis', h: 'Accident du travail', dt: '9 avril 1898', b: ['Loi de ce jour : la responsabilité de l\'employeur est engagée sans faute.', 'Jean Sutra, monteur, 24 ans, tombé le 7 d\'un poteau, route de Castet. Deux jours trop tôt.'], o: [
    { t: 'Appliquer la loi quand même', s: 'Rente à la veuve : 298 F par an.', k: 'rente', do: S => { S.conf += 6; S.a1.morale += 3; S.fl.sutra = 1; say('Rente Sutra. Inscrite au livre, sans date de fin.'); } },
    { t: 'Constater la date', s: 'L\'accident est du 7.', k: 'date', do: S => { S.conf -= 5; say('La veuve Sutra a rendu la lampe. Elle a gardé l\'ampoule.'); } }] });
  Ev(1, 'expo', S => S.y >= D(14, 4, 1900), () => card('expo'));
  C('expo', { k: 'journal', h: 'L\'Exposition ouvre ses portes', dt: 'Paris, 14 avril 1900', b: ['Au palais de l\'Électricité, cinq mille lampes et une fée sur le toit. Dans les allées, on vend des brevets.', 'Vos délégués ont de quoi en acheter un seul.'], o: [
    { t: 'Isolateurs suspendus', s: 'Raccorder coûte 30 % de moins, pour toujours.', k: 'isol', do: S => { S.a1.conn *= .7; say('Brevet des isolateurs. On dirait des assiettes empilées.'); } },
    { t: 'Roue à aubages variables', s: 'Usines hydrauliques +25 %, pour toujours.', k: 'francis', do: S => { S.a1.effH *= 1.25; say('Brevet des aubages. La roue s\'ouvre comme une main.'); } },
    { t: 'Machine à calculer', s: 'Le Bureau produit 60 % d\'études en plus, pour toujours.', k: 'calcul', do: S => { S.a1.etMul = (S.a1.etMul || 1) * 1.6; say('Une machine à manivelle. Le comptable la tourne avec deux doigts.'); } }] });
  Ev(1, 'expro', S => S.y >= 1905.3, () => card('expro'));
  C('expro', { k: 'lettre', h: 'Du secrétariat de mairie', dt: '1905', to: 'Messieurs,', b: ['Nous mettons à jour le registre des employeurs. Il y manque le nom du directeur de la Société, sa date de naissance et sa signature.', 'Le précédent registre portait déjà cette mention.'], sig: 'Le secrétaire', o: [{ t: 'Classer', do: () => say('Le formulaire a été classé avec le précédent.') }] });
  Ev(1, 'retourF', S => S.y >= 1909.2, S => { if (S.choix.firmin === 'garde') { S.a1.repMul = (S.a1.repMul || 1) * 1.3; say('Firmin Delrieu, 34 ans, est nommé contremaître. Il signe d\'une croix, très droite.'); } else { S.a1.etMul = (S.a1.etMul || 1) * 1.25; say(S.pr.firmin ? 'Firmin Delrieu, 34 ans, revient. Ingénieur de l\'Institut électrotechnique de Toulouse. Il a demandé où était la manivelle.' : 'Firmin Delrieu, 34 ans, fils du sabotier, est engagé. Ingénieur de l\'Institut électrotechnique de Toulouse. Il a demandé à voir la manivelle.'); } });
  Ev(1, 'jevons', S => S.a1.jev && S.y > S.a1.jev + 1.6, S => { S.a1.uW *= 1.75; S.a1.uE *= 2.5; S.a1.xg *= 1.1; say('Puisque la lumière coûte moins, on en met partout. La consommation a doublé. Le Bureau a refait le calcul deux fois.', 'a'); });
  Ev(1, 'medaille', S => S.y >= 1912.2, () => card('medaille'));
  C('medaille', { k: 'avis', h: 'Médaille d\'honneur du travail', dt: '1912', b: ['Vingt-cinq ans de service à la conduite de l\'usine de Soulane.', 'Bénéficiaire : introuvable. La médaille est tenue à disposition.'], o: [{ t: 'Classer' }] });
  Ev(1, 'guerre1', S => S.y >= D(2, 8, 1914), S => { S.fl.guerre1 = 1; const a = S.a1; a.alAv = a.al; a.agPerdus = Math.floor(a.ag * .6); card('mobil'); });
  C('mobil', { k: 'affiche', h: 'Ordre de mobilisation générale', dt: 'Dimanche 2 août 1914', b: ['Six agents sur dix partent par le train de 11 h 40. Ils laissent les échelles contre les poteaux.'], o: [{ t: 'Continuer', do: S => { const a = S.a1; let k = a.agPerdus; for (const q of ['al', 'am', 'ab']) { const g = q === 'ab' ? 1 : 0; while (k > 0 && a[q] > g && A.libre(S) < k) { a[q]--; } } a.ag -= a.agPerdus; while (A.libre(S) < 0) { if (a.al > 0) a.al--; else if (a.am > 0) a.am--; else a.ab--; } } }] });
  Ev(1, 'chlorate', S => S.y >= 1915.3, () => card('chlorate'));
  C('chlorate', { k: 'avis', h: 'Service des Poudres', dt: '1915', b: ['Le chlorate se fait avec du sel et du courant. Il part dans les mines et les grenades.', 'L\'État paie comptant. L\'usine s\'installe où est la rivière.'], o: [
    { t: 'Donner un quart de l\'eau', s: 'Recette immédiate. Des quartiers seront coupés l\'hiver.', k: 'quart', do: S => { S.a1.chl = .25; say('Usine de chlorate : 25 % de l\'hydraulique, jour et nuit.'); } },
    { t: 'Donner la moitié', s: 'Deux fois plus. Tout le monde le verra.', k: 'moitie', do: S => { S.a1.chl = .5; say('Usine de chlorate : 50 % de l\'hydraulique. La vallée s\'éclaire au pétrole un soir sur deux.'); } },
    { t: 'Refuser', s: 'Réquisition probable : 15 %, non payés.', k: 'refus', do: S => { S.a1.chl = .15; S.a1.chlGratis = 1; S.conf += 4; say('Réquisition : 15 % de l\'hydraulique. Bon de paiement à présenter après la guerre.'); } }] });
  Ev(1, 'paix1', S => S.y >= D(11, 11, 1918), S => { S.fl.paix1 = 1; S.a1.chl = 0; S.a1.dep17 = 17; card('dep17'); });
  C('dep17', { k: 'avis', h: 'Résiliations', dt: 'Août 1914 – novembre 1918', b: ['Dix-sept abonnés de Soulane. Motif : décès du titulaire, sans repreneur.', 'Les compteurs sont à déposer, à vérifier et à remettre en stock. Valeur : 8 F l\'un.'], o: [{ t: 'Prendre la liste' }] });
  Ev(1, 'eau1919', S => S.y >= D(16, 10, 1919), S => { S.a1.ag += Math.ceil(S.a1.agPerdus * .7) || 0; say('Loi du 16 octobre 1919. L\'eau qui descend appartient à l\'État. Vous en avez l\'usage pour soixante-quinze ans.'); if (S.a1.agPerdus) say('Retour des agents. Ils ne sont pas tous revenus, et pas tous entiers. Affectations à refaire.'); });
  Ev(1, 'sec21', S => S.y >= 1921.4, S => { S.a1.flowMul = .66; S.a1.flowT = 1922; say('1921. Pas de pluie depuis février. On voit le fond des biefs.', 'a'); });
  Ev(1, 'infl26', S => S.y >= 1926.55, () => say('Le franc a perdu les quatre cinquièmes de sa valeur de 1914. Vos chiffres grandissent pour deux raisons, maintenant.'));
  Ev(1, 'gazfin', S => S.y >= 1927.5 && S.a1.reach >= 3, S => { S.a1.xg *= 1.5; card('gazfin'); });
  C('gazfin', { k: 'lettre', h: 'Compagnie du Gaz', to: 'Messieurs,', b: ['Nous cessons l\'éclairage. Nous garderons la cuisine.', 'Mon père vous avait écrit que nous pouvions tenir longtemps. Trente-cinq ans, c\'est longtemps.'], sig: 'R. Vidal fils', o: [{ t: 'Classer', do: () => say('Le gaz se retire de l\'éclairage. Le tarif n\'a plus de rival.') }] });
  Ev(1, 'firminRetraite', S => S.y >= D(30, 9, 1931), () => card('firminR'));
  C('firminR', { k: 'avis', h: 'Mouvement du personnel', dt: '30 septembre 1931', b: [S => 'M. Delrieu, répartiteur, prend sa retraite. ' + (S.pr.firmin ? 'Il était entré à la manivelle.' : 'Il était entré en 1909.'), S => 'Dernière ligne du cahier de poste' + (S.choix.firmin === 'garde' ? ', dictée' : '') + ' : « L\'aiguille se corrige avant moi. »', 'Poste non remplacé.'], o: [{ t: 'Classer' }] });
  Ev(1, 'trb2', S => S.y >= 1936.3, () => card('trb2'));
  C('trb2', { k: 'lettre', h: 'Demande de raccordement', dt: '1936', to: 'À qui de droit,', b: ['Nous renouvelons notre demande de 1894. Les besoins n\'ont pas diminué.', 'Puissance demandée : illimitée.'], sig: 'La Manufacture de trombones', o: [{ t: 'Refuser', do: () => say('Refusé. Même motif.') }] });
  Ev(1, 'conges', S => S.y >= 1938.1, S => say('Congés payés, exercice 1937. Conduite du réseau : 0 jour pris. L\'inspecteur a souligné la ligne.'));
  Ev(1, 'guerre2', S => S.y >= D(3, 9, 1939), S => { S.fl.guerre2 = 1; card('guerre2'); });
  C('guerre2', { k: 'affiche', h: 'Défense passive', dt: '3 septembre 1939', b: ['Aucune lumière ne doit être visible du ciel. Rideaux, volets, peinture bleue.', 'Vous avez mis cinquante-trois ans à allumer ces fenêtres.'], o: [{ t: 'Occulter', do: S => { S.a1.blackout = 1; S.a1.uW *= .9; } }] });
  Ev(1, 'charbon40', S => S.y >= 1940.5, S => { S.a1.ration = .6; S.a1.coal = 4; S.a1.effH *= .64; card('charbon40'); });
  C('charbon40', { k: 'avis', h: 'Répartition du charbon', dt: 'Juillet 1940', to: 'Au service', b: ['Votre contingent est réduit de 40 %. Le reste est quatre fois plus cher.', 'Un tiers de la production hydraulique est réservé aux autorités d\'occupation. Elles ne paieront pas.'], o: [{ t: 'Pris acte' }] });
  Ev(1, 'rouch42', S => S.y >= 1942.95, () => card('rouch42'));
  C('rouch42', { k: 'main', h: 'De l\'école', dt: 'Décembre 1942', b: ['On coupe de dix-sept à dix-neuf heures. Je ne me plains pas, je constate.', 'La lampe de l\'école, elle, n\'a pas été coupée. Votre employé dit que ce n\'est pas prévu au contrat.'], sig: 'J. Rouch', o: [{ t: 'Classer' }] });
  Ev(1, 'sabot', S => S.y >= 1944.35, () => card('sabot'));
  C('sabot', { k: 'note', h: 'Sans en-tête, sans signature', dt: 'Mai 1944', b: ['« La ligne de Toulouse tombera dans la nuit du 5. Le poste de garde sera vide si vous l\'oubliez. »'], o: [
    { t: 'Oublier le poste de garde', s: 'Un tiers de la puissance perdue pour la fin de l\'année.', k: 'oubli', do: S => { S.fl.sab = 1; S.a1.sabT = 1944.95; say('Le poste de garde est rayé du tableau.'); } },
    { t: 'Doubler la garde', s: 'La ligne tiendra.', k: 'garde', do: S => { S.conf = Math.max(5, S.conf - 12); say('La ligne a tenu. Le train de munitions aussi.'); } }] });
  Ev(1, 'sabnuit', S => S.fl.sab && S.y >= D(6, 6, 1944), S => { S.a1.effH *= .7; say('Nuit du 5 juin 1944. Quatre pylônes au sol. Procès-verbal : « cause inconnue ».', 'a'); });
  Ev(1, 'sabfin', S => S.fl.sabnuit && S.y > S.a1.sabT, S => { S.a1.effH /= .7; say('Ligne de Toulouse reconstruite avec les pylônes de l\'occupant. Ils sont plus solides.'); });
  Ev(1, 'liber', S => S.y >= 1944.66, S => { S.a1.blackout = 0; S.a1.uW /= .9; S.a1.effH *= 1.25; S.a1.coal = 2; say('Les rideaux sont ouverts. Il manque de quoi éclairer derrière.'); });
  Ev(1, 'nation', S => S.y >= D(8, 4, 1946), S => { S.fl.nation = 1; S.fl.nF = S.F; card('nation'); });
  C('nation', { k: 'avis', h: 'Loi n° 46-628', dt: '8 avril 1946', to: 'Au service,', b: [S => 'La Société est nationalisée. Caisse : 0 F. Elle contenait ' + G.F(S.fl.nF) + '.', S => 'Actionnaires : obligations à 3 %. Agents transférés : ' + G.int(S.a1.ag) + '.', 'Conduite du réseau : néant, à vérifier.', 'Contrat n° 1 : concession perpétuelle. Non résiliable. Repris tel quel.'], o: [{ t: 'Transférer les clés', do: S => { const a = S.a1; S.F = 0; a.gel = 1; const d = A.dispo(S, 1); a.uW *= (d.h + d.s) / .62 / Math.max(.01, A.demande(S, 1)); a.repMul = 9; } }] });
  Ev(1, 'vidalf', S => S.fl.nation && S.y >= 1946.45, () => card('vidalf'));
  C('vidalf', { k: 'main', h: 'Carte de visite', dt: 'Juin 1946', b: ['Même loi, même jour. Nous voilà collègues.'], sig: 'Vidal fils, ex-Compagnie du Gaz', o: [{ t: 'Classer' }] });
  Ev(1, 'plan', S => S.fl.nation && S.y >= 1947.05, S => card('plan'));
  C('plan', { k: 'avis', h: 'Commissariat au Plan', dt: 'Janvier 1947', to: 'Au service,', b: [S => 'Manque en février : ' + G.pct(.38) + '. Toulouse coupée deux jours par semaine. Les hôpitaux ont des bougies.', 'Il reste un seul site. La gorge est étroite, le bassin est large, le rocher est bon.', S => 'L\'avant-projet date de 1929. Il ' + (S.choix.firmin === 'garde' ? 'a été dicté par' : 'est de') + ' M. Delrieu. Il est excellent.'], o: [{ t: 'Ouvrir l\'avant-projet', do: () => card('cote') }] });
  /* carte à curseur : l'interface pose S.a1.cote (m) avant de valider */
  A.sousEau = c => { let n = 0; const T = G.ALT || []; for (let i = 0; i < T.length; i++) if (T[i] < c) n++; return n; };
  A.manqueCote = c => Math.max(0, .38 * (1 - Math.pow(G.clamp((c - 500) / 60, 0, 1), 1.35)));
  C('cote', { k: 'cote', h: 'Barrage de Soulane', dt: S => S.a1.coteEssais ? 'Révision de la cote, ' + Math.floor(S.y) : 'Avant-projet', b: ['La cote est le niveau de l\'eau quand le lac est plein. C\'est vous qui l\'inscrivez.'], o: [{ t: 'Inscrire cette cote', do: S => decide(S) }] });
  function decide(S) {
    const a = S.a1, c = a.cote || 500, m = A.manqueCote(c); a.coteEssais++;
    if (c >= 558) { a.coteFinale = 560; S.y = Math.max(S.y, 1949.3); card('enquete'); return; }
    a.manqF = m; a.coteFinale = c; a.reviseA = S.y + 1.05; S.fl.coteBasse = 1;
    say('Barrage de Soulane, cote ' + Math.round(c) + '. Mis à l\'étude tel quel.'); card('basse');
  }
  C('basse', { k: 'avis', h: 'Mise en service simulée', dt: S => 'Hiver ' + Math.floor(S.y) + '–' + (Math.floor(S.y) + 1), to: 'Au service,', b: [S => 'Cote ' + Math.round(S.a1.coteFinale) + ' : le lac est vide le 20 janvier. Manque restant : ' + G.pct(S.a1.manqF) + '.', S => ['Toulouse coupée de 17 h à 21 h. À l\'hôpital de Purpan, on opère le matin.', 'Usines fermées trois jours sur sept. Quatre cents poêles à charbon renversés, onze incendies.', 'Le ministère a reçu votre note sur les maisons. Il l\'a jointe au dossier.'][Math.min(2, S.a1.coteEssais - 1)]], o: [{ t: S => S.a1.coteEssais >= 3 ? 'Lire le décret' : 'Reprendre le dossier', do: S => { S.y += 1; if (S.a1.coteEssais >= 3) card('decret'); else card('cote'); } }] });
  C('decret', { k: 'avis', h: 'Décret', dt: S => String(Math.floor(S.y)), b: ['La cote est fixée à 560 mètres.', 'Votre avis a été entendu. Il n\'a pas été suivi.'], o: [{ t: 'Pris acte', do: S => { S.a1.coteFinale = 560; S.fl.decret = 1; S.y = Math.max(S.y, 1949.3); card('enquete'); } }] });
  C('enquete', { k: 'avis', h: 'Enquête publique', dt: S => String(Math.max(1949, Math.floor(S.y))), b: ['Observations déposées : 412.', 'Observations retenues : 0.', '— Estrade, maire, petit-fils'], o: [{ t: 'Passer aux travaux', do: S => { S.y = Math.max(S.y, D(3, 3, 1952)); S.fl.vannes = 1; S.a1.N = Math.max(412, S.a1.N); S.contrats = Math.max(412, S.contrats); S.a1.dam = { eau: 497, hold: false, c: 0, relache: 0 }; G.emit('barrage'); card('mars52'); } }] });
  C('mars52', { k: 'avis', h: 'Mise en eau', dt: '3 mars 1952', b: ['Le mur fait 70 mètres. Les abonnés ont reçu l\'avis il y a deux ans, puis il y a un an, puis lundi.', 'Motif porté sur l\'avis : besoin d\'électricité.'], o: [{ t: 'Aller aux vannes' }] });
  C('avis52', { k: 'avis', h: 'Procès-verbal de mise en eau', dt: 'Avril 1952', to: 'Au service,', b: ['Cote atteinte : 560. Les abonnements de Soulane ont cessé à mesure que l\'eau les atteignait.', S => 'Témoin : M. Delrieu, 77 ans. Il a demandé l\'heure, et il l\'a ' + (S.choix.firmin === 'garde' ? 'répétée.' : 'notée.'), 'Manque prévu en février : 0 %.'], o: [{ t: 'Classer', do: () => card('rouch52') }] });
  C('rouch52', { k: 'main', h: 'De Mlle Rouch', dt: 'Mars 1952', b: ['J\'ai pris l\'autocar de 9 heures. J\'ai laissé allumé.', 'J\'ai relu votre papier : rien ne m\'oblige à éteindre.'], sig: 'J. Rouch', o: [{ t: 'Classer', do: () => card('note52') }] });
  C('note52', { k: 'note', h: 'Note d\'agent', dt: '28 avril 1952', b: ['Cote 560. Abonnés coupés : 411. Compteur n° 1 : sous 55 mètres d\'eau, 60 W. Fuite à la terre : néant.', 'Faut-il le signaler ?'], o: [{ t: 'Non', do: S => G.goAct(2) }] });

  /* ================= suites sans date ================= */
  Ev(1, 'm60', S => S.a1.N >= 60, () => G.jalon('60', '60 foyers raccordés à la main'));
  Ev(1, 'm412', S => S.a1.reach === 0 && S.a1.N >= 405, S => { say(S.a1.N >= 412 ? 'Soulane : 412 foyers. Tous.' : 'Soulane : ' + S.a1.N + ' foyers sur 412. Les derniers ont dit qu\'ils réfléchissaient.'); });
  Ev(1, 'm2600', S => S.a1.N >= 2500, () => G.jalon('2600', 'La vallée entière'));
  Ev(1, 'm14000', S => S.a1.N >= 13000, () => G.jalon('14000', 'Quatorze mille foyers'));
  Ev(1, 'm62000', S => S.a1.N >= 58000, () => G.jalon('62000', 'Le département'));
  Ev(1, 'm450', S => S.a1.N >= 400000, () => G.jalon('450', 'Quatre cent mille foyers'));
  Ev(1, 'percep', S => S.F < .5 && S.play > 900 && !S.fl.nation, S => { say('Le percepteur a écrit. Il souhaite savoir si la caisse vide est une déclaration ou un état.'); });
  Ev(1, 'claque5', S => S.n.claque >= 4, () => say('Quatre ampoules claquées. À 116 volts, un filament vit deux fois moins longtemps.'));
  Ev(1, 'gel1', S => S.a1.served < .8 && S.a1.N > 12, () => say('Les lampes rougissent. Il n\'y a pas assez d\'eau pour tout le monde en hiver, et c\'est l\'hiver qu\'on s\'éclaire.', 'a'));
  Ev(1, 'gel2', S => S.a1.reach >= 1 && S.a1.served < .8 && G.saison(S.y) === 'hiver', () => say('Il manque du courant. Les abonnés du bout de la ligne ont ressorti les bougies.'));

  /* ================= suite du tick : besoin d'emprunt, prix automatique, vannes ================= */
  const tick0 = A.tick;
  A.tick = function (S, dt) {
    const a = S.a1;
    if (a.dam) { barrage(S, dt); return; }
    tick0(S, dt);
    if (S.fl.nation) { a.prixAuto = 0; return; }
    /* prix automatique : hausse douce si l'hiver manque, sinon optimum */
    if (a.prixAuto && a.meter) { a.paT = (a.paT || 0) + dt; if (a.paT > 1) { a.paT = 0; const man = A.manque(S) / Math.max(.01, a.D); let v = .62 * a.xg * a.gaz; if (man > 0) v *= Math.pow(1 + man, 1.6); v = G.clamp(v, .3, 2.5); a.x += G.clamp(v - a.x, -.04, .04); a.x = Math.round(a.x * 100) / 100; } }
    /* filet : rien d'achetable et caisse qui stagne */
    a.stT = (a.stT || 0) + dt; if (a.stT > 2) { a.stT = 0; a.calme = A.maxRacc(S) <= A.potentiel(S) * .03 && !G.visible().some(p => p.id !== 'emprunt' && p.id !== 'prevision') ? .9 : 0; const cheap = Math.min(A.coutH(S), A.maxRacc(S) > 0 ? A.coutRacc(S, 1) : 1e99); if (isFinite(cheap) && cheap < 1e98 && S.F < cheap && a.netS * 45 < cheap - S.F) a.stk = (a.stk || 0) + 2; else a.stk = 0; if (a.stk >= 24 && S.play - (S.fl.empt || -999) > 90) { S.fl.besoin = 1; delete S.vu.emprunt; a.stk = 0; } }
  };
  const VIT = [[497, .85], [510, .8], [520, .8], [535, 1], [550, 1.6], [560, 2.2]];
  function barrage(S, dt) {
    const b = S.a1.dam; S.a1.v = 0; if (b.fini) return;
    if (b.hold) { b.eau = Math.min(560, b.eau + G.interp(VIT, b.eau) * dt); S.y = Math.min(D(28, 4, 1952), S.y + dt * .0024); const n = A.sousEau(b.eau); const n1 = Math.max(0, n - (G.ALT && G.ALT[0] < b.eau ? 1 : 0)); if (n1 > b.c) { S.contrats -= n1 - b.c; S.a1.N -= n1 - b.c; b.c = n1; G.emit('noie', n1); } }
    G.addWh(S.a1.P * 1000 * dt * .02 * 24);
    if (b.eau >= 560 && !b.fini) { b.fini = 1; S.y = D(28, 4, 1952); G.emit('noyefini'); }
  }
  A.finBarrage = () => { const S = G.S; if (S.a1.dam && S.a1.dam.fini && !S.q.length) card('avis52'); };

  /* consigne : un seul objectif, chiffré */
  A.consigne = S => {
    const a = S.a1; if (a.dam) return 'Cote ' + G.num(a.dam.eau, 1) + ' m sur 560'; const W = k => G.si(k * 1000, 'W');
    if (S.fl.nation) return 'Manque en février : ' + G.pct(.38);
    if (!a.reg && a.U > 116) return G.num(a.U, 0) + ' volts, les filaments claquent. Fermer la vanne';
    if (!a.reg && a.U < 103 && a.van < .78) return G.num(a.U, 0) + ' volts, les lampes rougissent. Ouvrir la vanne';
    if (!a.meter && a.incomeY < 0 && S.y > 1887.4) return a.served < .9 ? 'Lampes rouges, forfait réduit. Il faut de la puissance' : 'La recette ne couvre pas les charges';
    if (a.meter && a.incomeY < 0 && S.F < Math.abs(a.incomeY) * .3) return 'La recette ne couvre pas les charges : revoir le tarif';
    const now = a.D * (1 - 0) - a.dispoTot; if (now > a.D * .03) return 'Manque : ' + W(now) + '. Les lampes rougissent.';
    const fev = A.manque(S, 1); if (fev > .03 * a.D) return 'Manque prévu en février : ' + W(fev);
    if (a.dep17 > 0) return 'Compteurs à déposer : ' + a.dep17;
    const n = G.R1[a.reach], r = n.F - a.N; if (a.N < 60) return 'Encore ' + (60 - a.N) + (60 - a.N > 1 ? ' foyers' : ' foyer') + ' avant le bout de la rue';
    if (a.reach === 0 && a.N >= a.lim) return 'Au-delà, il n\'arrive que 81 volts';
    if (r > (a.reach ? n.F * .02 : 0)) { const mx = A.maxRacc(S); if (mx <= 0) return A.refus(S); return n.n + ' : encore ' + G.int(r) + (r > 1 ? ' foyers' : ' foyer'); }
    if (a.reach < 4) return n.n + ' : tous raccordés'; return 'Rien à signaler';
  };
  /* pourquoi les derniers ne s'abonnent pas */
  A.refus = S => S.conf < 45 && A.accept(S) > .9 ? 'Les autres n\'ont pas confiance' : S.fl.gazfin ? 'Les derniers trouvent ce prix trop haut' : 'Les autres préfèrent le gaz à ce prix';
  A.deposer = () => { const S = G.S, a = S.a1; if (a.dep17 <= 0) return false; a.dep17--; a.N--; S.contrats--; S.F += 8; G.emit('depose', a.dep17); if (a.dep17 === 0) say('Dix-sept compteurs déposés, vérifiés, remis en stock. Recette : 136 F.'); return true; };
})();
