/* Scène « france » — acte II : la France de nuit, ses 15 postes, ses lignes ; dézoom vers l'Europe et ses trois îles (4 nov. 2006).
   Repère commun (« monde ») : pixels de france_nuit.jpg, soit du Lambert-93 à ≈ 1 km/px ; europe_nuit.jpg est dans la même projection, d'où un dézoom sans raccord.
   france_reg.png ne contient AUCUNE valeur « hors France » (Voronoï des 15 postes sur toute l'image) : le masque du territoire vient du contour ci-dessous. */
(function () {
  'use strict';
  const IW = 1200, IH = 1098;
  const CONTOUR = '1192,37 5,19 7,9 1,5 -6,6 3,10 -1,5 5,7 10,2 11,16 17,9 8,-12 23,-8 4,1 8,15 5,2 3,8 -2,3 6,29 13,8 16,-6 3,1 0,6 17,2 5,7 3,29 4,4 9,-11 12,0 8,5 16,-5 13,11 4,8 3,2 1,-4 5,0 3,6 -7,7 -4,19 8,0 4,15 -11,9 0,10 10,5 12,-2 22,6 5,-1 27,-13 4,-21 19,-18 0,4 8,1 -1,13 -2,-2 -3,6 -6,24 12,10 -4,12 2,15 5,2 13,-3 17,9 13,15 13,-2 6,6 0,12 4,0 1,-3 10,5 9,14 0,8 3,2 10,-7 8,2 6,-7 10,2 5,-4 7,2 7,9 13,3 5,9 18,-3 3,-7 13,-4 8,1 12,7 11,-2 16,8 1,6 10,9 -4,2 1,5 13,12 6,14 3,-2 3,13 16,1 2,-3 -1,-10 12,-1 14,5 0,8 6,9 6,-8 10,5 18,2 3,-6 6,-2 1,-5 9,-3 1,3 9,1 0,5 6,7 5,4 10,2 4,6 14,-1 6,-3 13,3 11,-1 24,11 17,4 -14,34 -8,5 -3,6 -7,2 -1,8 -14,15 -6,10 2,21 -6,7 -4,19 2,15 -6,7 -2,13 -10,17 -4,15 0,14 7,11 1,7 -5,7 0,8 -3,5 1,8 -5,15 2,11 -3,6 2,8 11,13 0,6 -15,10 3,2 0,4 -4,0 2,5 -3,3 -8,-2 2,8 -7,6 -10,0 -11,4 -11,-5 1,-10 -26,-1 -5,2 3,8 -10,7 0,4 -3,3 -5,9 21,-4 6,6 -1,2 -11,10 0,10 -31,30 0,3 -7,5 -4,14 -10,8 -24,11 -1,8 3,8 -4,15 2,10 -24,20 -22,22 5,7 -13,18 1,9 -2,3 13,11 -5,26 -17,8 -4,5 4,6 -3,9 11,-4 12,2 5,-3 21,-21 -1,-5 -6,-1 -4,-10 8,-14 5,-5 15,-3 12,-10 21,-3 23,5 4,3 -5,16 13,17 -8,19 1,11 15,4 -3,7 1,7 10,0 12,12 6,15 -10,16 -12,3 -2,4 -3,-2 -6,3 -3,11 3,13 8,8 19,8 -1,13 6,16 14,9 5,7 10,5 -10,20 3,15 -8,10 -4,-3 -11,5 -6,9 -7,1 1,6 -5,3 -17,-6 -16,8 -5,5 6,7 2,8 12,5 1,19 4,4 16,10 11,-1 11,3 4,5 -1,7 11,24 -12,-1 -3,2 -4,8 2,5 -17,21 5,13 9,9 -6,5 0,11 19,27 10,0 44,18 6,5 38,-10 6,-5 5,1 -1,7 6,7 3,9 -6,7 -3,11 -21,25 -2,5 4,16 -10,11 -4,-4 -3,1 -9,17 -12,0 -8,11 -1,-3 -8,1 -3,11 3,11 -3,2 -6,-5 -8,8 -1,-2 -12,2 -2,7 2,2 -10,17 -3,0 -1,-3 -1,6 -12,2 -5,-3 -4,4 -1,12 -7,2 -13,18 17,-2 -4,8 2,8 -11,7 -3,-3 -9,1 -5,8 -17,1 -6,7 2,6 -5,0 -11,-5 -10,0 -9,6 -1,10 5,1 -1,2 -13,2 5,-6 -3,-7 -14,2 -2,-4 -14,-3 1,-5 -10,4 5,6 8,3 -13,2 -3,6 -12,-7 5,-5 -1,-2 -5,-1 -1,-4 -13,-3 -4,-7 -6,-2 -4,6 -7,-1 -8,-10 -25,2 -4,-2 3,-12 -5,-14 -8,-5 -8,7 -34,-1 -5,-10 3,-7 5,-3 19,-2 8,-11 0,-6 -10,5 -4,0 -6,-11 -8,-1 -5,-4 -2,13 6,5 3,6 -2,5 -9,3 -11,-5 -10,4 -3,5 4,8 5,-1 -8,6 -3,-9 -13,-9 -3,-6 0,-17 -8,-12 6,12 3,24 13,12 -1,4 -4,1 -33,-3 -4,-3 2,-13 -11,-5 -17,2 -38,-3 -8,-5 -2,-5 2,-6 -4,-4 -10,0 -15,3 -35,29 -19,9 -18,21 -21,0 -11,4 -12,10 -22,26 -11,36 2,8 -2,63 1,17 6,4 9,2 7,21 -16,1 -7,-4 -2,-4 -16,-1 -6,4 -8,0 -10,8 -17,2 -8,7 4,8 -20,-3 -5,6 -9,-4 -7,-9 -7,-2 -17,-9 -15,4 -8,-1 -12,13 -12,2 -5,-4 -6,-16 -9,-2 -13,-9 -14,-3 2,-12 8,-3 -9,-6 2,-5 -19,-2 -14,-7 -10,1 -2,9 -4,2 -11,-21 -4,-2 1,-3 -32,0 -10,-15 -17,-3 -6,-3 -5,2 -17,-11 -15,-3 -7,0 -5,4 -2,11 1,3 -3,4 6,7 -4,7 -42,-2 -6,-8 -13,11 -6,-9 -12,-5 -34,9 -14,-8 -5,-10 0,-8 -13,2 -2,-5 -12,-9 -2,4 -3,-1 -12,8 -18,-4 -1,5 -6,2 -1,-5 -5,-1 -6,-12 -14,-8 -3,-14 -31,-2 -13,-9 -13,-6 -7,0 -26,-15 1,-7 4,-2 -4,-1 -6,4 -4,13 -11,-1 -9,-11 14,-18 3,-17 -5,-5 -6,0 -11,-6 -6,2 -2,5 -5,1 -4,-2 0,-9 -5,-2 -12,2 -1,-7 -7,-5 1,-10 3,2 19,-4 11,-9 21,-29 28,-97 14,-63 7,-46 -1,-11 13,-24 14,3 9,-3 -3,-11 -16,-14 -11,15 -6,18 16,-110 9,-35 5,-48 7,-13 3,-3 4,-1 1,13 20,15 23,30 4,40 11,23 14,14 0,19 3,2 -2,-13 2,-6 -2,-5 -7,-6 9,2 7,5 -4,-7 -13,-6 -8,-11 -7,-59 -10,-27 -44,-43 -10,-5 -7,-7 -8,-1 4,-18 10,-2 3,0 13,15 11,6 -21,-21 -3,-14 13,-10 -2,-8 3,-3 -6,-12 5,2 5,-7 -6,-4 -1,-10 -5,-3 2,-3 -5,-4 0,-3 -7,-1 -2,-3 4,-5 2,-7 11,-6 0,-10 -3,-5 -7,-1 -6,3 0,7 -4,-1 -5,-8 -12,-8 -15,1 -4,-15 -3,-3 -19,-3 -1,-6 -8,-1 -11,-8 -4,-10 1,9 -2,0 -4,-23 -12,-22 -7,-4 -13,-20 -10,-7 0,-17 5,-4 -1,-4 9,-5 10,-17 -5,-13 -9,-6 -23,-7 12,-5 2,-23 5,-4 18,-1 10,5 6,0 1,1 -3,2 17,12 12,2 -9,-4 -18,-16 -15,-7 -21,0 -9,8 -12,6 -6,-2 -8,-8 -5,0 -2,4 -5,-1 -14,-8 0,-2 14,5 3,-3 -7,-10 -3,6 -1,-10 -7,-5 14,-6 5,1 0,4 7,-6 -8,-2 1,-3 -7,-4 0,-7 20,-2 -9,-1 -14,-6 -16,2 -2,-1 5,-2 4,-5 -9,2 2,3 -7,-2 -2,7 -5,-2 -18,0 -5,-9 -6,-4 7,-1 2,5 3,-2 2,2 1,-5 6,5 4,0 9,-12 1,-4 -3,-4 2,4 -3,1 2,2 -2,2 -9,-7 5,2 -1,-3 -6,-2 2,1 -12,2 -3,4 -8,2 1,-3 -4,1 2,-8 -4,-1 -2,-5 0,14 4,9 -8,-8 -2,4 -1,-7 -1,6 -4,-2 -5,2 -4,-1 2,-1 -5,-3 -1,18 5,9 -7,0 -2,-7 3,-11 -1,-9 -8,-10 3,-9 12,-5 -1,-6 -3,1 1,-6 -3,2 -6,-1 5,8 -8,3 2,3 -5,6 -6,-7 -13,-4 11,2 -3,-3 -8,-2 13,-16 -9,7 -8,3 3,4 -13,2 -11,-18 -13,-1 -5,-3 -8,-2 -3,-3 -8,3 -11,-2 -4,-13 -11,-11 -4,-1 1,4 -5,7 -3,-1 5,-3 -6,3 -10,-7 -3,-10 -2,6 4,7 -7,2 -2,-5 -2,0 0,8 4,2 -5,4 -6,2 -23,-3 1,-6 4,0 0,-6 -2,-12 -8,-15 -14,-12 -6,4 -5,-5 -18,-5 5,-7 2,1 49,-6 11,3 3,-8 -3,-12 -9,-5 -2,-4 -4,1 -7,-6 -4,1 -8,13 -4,1 1,-19 -10,-2 0,-5 8,0 4,-11 4,1 -3,8 4,2 14,0 7,4 17,-2 -4,1 3,2 12,-3 -6,-1 0,-3 -4,2 -2,-3 -8,0 10,-9 -9,3 0,-4 -2,4 -3,-2 -4,3 -4,0 0,-2 -7,2 10,-11 17,-8 -48,14 -13,-5 -3,5 -7,-1 -4,-8 3,0 0,-3 -2,-10 3,-8 3,0 -3,-5 6,-12 3,-4 3,2 2,-3 8,-1 9,4 -4,-8 11,1 -3,-2 -1,-4 24,-1 -3,-4 13,-3 4,0 2,4 -2,4 10,-2 8,2 -3,-3 6,-6 14,0 3,3 1,-6 13,-3 1,17 10,-4 -3,3 8,8 0,-12 3,3 1,-8 4,-5 4,3 7,1 6,5 8,-1 0,4 8,2 2,-1 -1,-10 8,-1 -7,-12 6,-4 5,-7 14,6 -3,3 6,0 21,-7 4,-6 4,4 -3,14 12,-14 8,-2 1,10 -8,15 10,-14 9,2 -1,3 -5,3 16,7 -3,7 16,18 2,14 14,9 -4,6 7,6 2,-7 9,0 8,-10 17,-9 -4,-4 7,-1 3,1 1,3 4,-1 11,-11 5,7 -8,9 2,2 10,-6 5,15 3,-2 0,-5 3,8 2,-2 -2,-2 2,-3 5,1 -2,-6 13,-2 8,14 -2,3 5,9 -2,5 7,-4 -4,-3 -2,-10 4,3 -6,-6 -4,-9 7,-10 7,0 -1,-2 15,-2 1,5 -4,11 3,4 6,2 23,0 10,-4 12,2 16,-3 5,2 -5,-6 -7,1 -2,-4 -7,-3 -2,-7 -5,-5 -1,-17 -5,-7 4,-3 3,-13 3,-3 -3,-5 4,-16 6,0 -7,-2 -4,6 -2,-4 1,-12 -2,-5 2,-5 4,-3 -3,-1 -2,-16 1,-2 8,0 -10,-3 -1,4 -6,-14 2,-1 -7,-10 3,0 -1,-6 -3,3 -9,-7 2,-3 -7,0 1,-14 -9,-20 5,-7 3,-12 -4,-10 -11,-5 2,-10 14,3 4,6 28,7 1,4 5,-3 9,0 6,-6 10,-4 21,5 4,16 -6,8 -5,1 -1,6 5,15 12,18 -2,13 5,-1 4,4 3,-1 0,-7 5,-3 19,2 17,7 35,6 6,-3 9,4 10,1 28,15 4,-4 31,-7 23,-17 36,-8 12,-8 -10,6 -12,1 -29,-6 -9,-8 17,-42 61,-33 12,-4 12,1 68,-22 34,-32 10,-20 5,0 14,7 3,-1 -4,-5 3,-2 -6,0 -4,-8 -7,-5 1,-16 3,-6 6,1 -8,-7 3,-9 1,-20 4,-3 -4,-7 -2,-23 7,-25 -3,-18 10,-4 11,-12 27,-12 31,-4 26,-9 10,1;2191,1998 1,-3 -5,-5 23,-8 -12,-10 -3,1 5,-5 -4,-3 -10,4 -1,-9 0,-2 8,-1 2,-7 8,-3 2,-10 -4,-1 2,-7 8,-6 -2,-10 2,2 3,-1 5,3 2,-2 4,-5 -1,-5 35,-12 4,-3 1,-4 9,-12 20,0 11,10 7,-17 -3,-13 -6,-7 5,-7 -2,-8 5,-6 -4,-13 3,-5 10,-2 7,5 -1,6 7,29 -3,44 7,13 6,2 -5,-10 7,11 6,28 -1,14 6,18 3,33 -2,9 -21,36 4,55 -5,8 2,0 -1,6 -4,2 1,5 -10,-1 -1,4 2,4 8,-4 2,2 -2,6 -12,10 3,14 -10,5 2,4 -2,5 7,-5 -4,13 -5,1 -17,-6 4,-8 -10,-5 2,-5 -7,5 0,-3 -3,2 -3,-3 -11,-1 -16,-7 1,-4 -10,-2 -1,-5 -3,-3 3,-11 3,2 9,-5 8,-11 -23,-2 -3,-2 2,-5 -15,5 1,-4 -8,-1 9,-4 1,-4 -2,-5 13,-5 -7,-4 7,-4 -2,-3 3,-8 -7,-5 -25,9 -1,-3 2,-4 -6,-8 11,-3 1,-8 13,-8 0,-3 -9,-11 -6,2 -2,-4 -11,-2 1,-3 -6,-1 6,-4 -5,-1 2,-5;599,1174 -1,2 7,9 -3,15 -3,4 -2,-2 -5,-14 -15,-18 -6,-22 10,4 10,10 4,-1;592,1126 -23,-13 -9,1 -10,-12 9,-1 5,3 -1,2 -5,-2 2,5 13,-2 -2,3 2,1 15,4 8,10;461,932 8,7 0,11 -7,-12 -4,-3 -5,1 -2,-3 -4,-12 9,-1 5,3;327,845 8,3 -1,4 -5,1 -19,-5 -3,-3 -2,-14 4,-2'; // demi-pixels, en différences (Natural Earth, domaine public)
  const ILES = '.306;.5g;5.5e;7.5c;6.5d;7.5c;9.5a;a.59;b.59;b.59;b.59;b.59;b.v;.4d;b.s;5.4c;b.2;.o;7.2;.48;b.;3.l;c.48;g.j;e.b;.3v;c.c;2.8;e.8;6.3v;b.a;5.6;f.2;d.3v;a.9;7.3;w.3u;e.6;17.3t;f.4;18.3u;1r.3u;1r.3t;1r.3s;1s.3o:3;1t.3m:5;1s.3k:.:6;1s.3j:9;1t.3h:a;1u.3f:c;1t.3e:e;1s.3d:f;1t.3c:g;1s.3c:g;1t.3b:h;1t.3a:j;1r.39:l;1r.38:m;1q.37:o;1n.38:p;1n.34:u;1l.34:v;1l.33:w;1k.35:w;1j.35:x;1i.5;4.2u:10;1r.2r:11;1s.2r:11;1s.8;.29:2.6:12;1s.7;3.27:4.4:14;1s.5;5.25:1g;1p.4;7.23:1h;1p.2;a.21:1j;21.1s:1s;1f!n.1p:1t;1c!r.1n:c.:1h;1b!t.1l:1w;19!u.1k:1z;16!v.1j:22;13!w.9!.18:24;11!x.8!3.17:25;z!z.7!4.17:25;x!10.5!7.15:27;u!13.2!a.15:28;q!1h.16:28;o!1h.18:2b;i!1i.1a:2d;d!1j.1c:2f;:3!2;2!1l.1d:2i!1p.1h:2f!1o.1h:2f!1p.1h:2f!1o.1h:2e!1p.1i:2d!1p.1j:2c!1p.1k:2b!1o.1k:2b!1o.1m:29!1p.1m:29!1q.1l:29!1p.1m:29!1p.1m:29!1q.u:2.p:29!1r.s:5.m:2a!1s.o:f.g:28!1j.2!.2!4.n:j.d:29!1i.7!2.n:s.5:29!1h.w:37!1h.v:38!1i.t:39!1i.s:38.:!1i.s:2f.2:s.3!1g.s:2e.2:u.3!1f.s:2d.2:11!1b.u:2b.2:13!1d.r:29.3:16.!19.s:28.3:18.4!14.t:27.3:1b.4!11.!.s:1u.5:7.4:1e.2!12.r:1w.6:3.6:1g!12.s:1v.f:e.:12!11.3!.o:1v.f:e.2:11!15.o:1v.g:d.4:10!15.n:1u.h:d.5:z!s.!c.n:1t.j:c.7:y!14.m:1t.j:e.7:y!13.m:1s.j:f.8:y!10.o:1r.j:h.8:x!11.m:1r.j:i.a:.3:q!12.m:1p.6:2.d:j.e:p!17.g:1o.2:3.2:4.d:h.g:n.2!16.g:1n.2:b.d:g.h:l.4!15.f:1l.4:d.c:g.j:i.6!15.d:1l.4:f.b:g.k:h.7!15.c:1k.4:h.a:g.m:g.7!14.!2.2!.5:1k.2:k.a:g.m:f.7!17.!.!.5:1k.:k.b:g.m:e.8!1b.5:1j.:k.c:g.k:f.a!1a.6:22.d:g.b:.:m.b!19.6:21.e:f.b:o.d!18.7:1x.:.g:d.b:p.e!17.8:1v.k:b.b:q.f!z.2!5.7:1p.:5.m:9.b:q.h!p.!.!6.3!4.7:1o.4:2.o:7.b:q.j!y.3!3.7:1n.w:4.c:q.n!w.3!.8:1h.2:3.13:4.6:p.p!w.a:1h.4:.12:7.3:.2:n.r!w.9:1g.z:2.6:d.2:n.r!w.8:1g.u:r.2:m.s!.2!.!p.a:1e.i:7.3:v.2:l.y!n.c:1c.e:1b.2:k.y!m.e:1a.7:1k.2:i.10!k.g:18.5:1n.5:e.12!i.i:16.5:1n.9:a.14!g.n:2.2:w.5:1p.c:6.16!c.u:u.4:1r.e:4.18!2.5!2.x:s.2:1t.2y:q.2:1v.2x:p.2:1x.2v:o.2:20.2t:2s.2s:2s.2r:2t.2r:2t.2q:2v.2p:2w.2n:2w.2n:2w.2n:2w.2o:2v.2b'; // 200×170 par plages : « . » hors UCTE, « : » ouest, « ; » est, « ! » sud-est
  const COUPES = ['892,-289 926,-228 946,-178 1000,-136 1049,-89 1064,-22 1112,36 1103,99 1163,122 1209,174 1222,229 1273,252 1327,302 1382,346 1437,384 1523,395 1599,428 1656,419', '1656,419 1732,428 1811,390 1875,354 1950,304 2016,248 2071,189 2136,166 2244,161', '1656,419 1699,485 1696,560 1650,619 1654,698 1629,770 1692,851 1847,915 1966,1018 2014,1169 2055,1391'];
  const EU = [0.000280892249, 0.18100226, 0.000330029483, 0.373737373]; // monde → uv europe : u = x·EU0+EU1, v = y·EU2+EU3
  const EUBOX = [-EU[1] / EU[0], -EU[3] / EU[2], (1 - EU[1]) / EU[0], (1 - EU[3]) / EU[2]];
  const SRC = { n: 'img/france_nuit.jpg', l: 'img/france_lum.png', e: 'img/europe_nuit.jpg', j: 'img/france_jour.jpg' };
  const MIP = { mip: true }, LUM = { r8: true, mip: true };
  const NL = 40, NP = 15, SW = 120, SH = 110; // lignes max, postes, grille du service
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, num = (x, d) => typeof x === 'number' && isFinite(x) ? x : d;
  const lis = (a, b, dt, tau) => { const r = a + (b - a) * (1 - Math.exp(-dt / tau)); return Math.abs(r - b) < 4e-4 ? b : r; };
  const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const h1 = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  let R = null; // ressources GL de l'instance courante
  /* état lissé (survit à une perte de contexte) */
  const A = { neuf: true, eu: 0, veu: 0, jour: 0, sj: 0, lum: 1, serv: new Float32Array(NP).fill(1), iles: [1, 1, 1], ilesf: 0, sel: new Float32Array(NP), pj: 0, app: 0, voile: 1, eut: 0 };
  let LG = [], sig = '', cam = null, servSale = true;
  const D = () => globalThis.DATA && DATA.france || { x: [], y: [], share: [] };

  /* ---------- caméra ---------- */
  const cadre = (e, cw, ch) => {
    const s0 = Math.min(cw / 1190, ch / 1062), h0 = ch / s0, y0 = h0 > 1092 ? 549 : 8 + h0 / 2, x0 = 604;
    const s1 = Math.max(Math.min(cw / 3200, ch / 2410), cw / (EUBOX[2] - EUBOX[0]), ch / (EUBOX[3] - EUBOX[1]));
    const x1 = clamp(1120, EUBOX[0] + cw / s1 / 2, EUBOX[2] - cw / s1 / 2), y1 = clamp(445, EUBOX[1] + ch / s1 / 2, EUBOX[3] - ch / s1 / 2);
    const s = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * e), k = e <= 0 ? 0 : e >= 1 ? 1 : (1 / s - 1 / s0) / (1 / s1 - 1 / s0);
    return { s, x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, cw, ch };
  };
  const camera = () => cam || cadre(A.eu, V.cw || 390, V.ch || 320);
  const ecran = (x, y, c) => ({ x: (x - c.x) * c.s + c.cw / 2, y: (y - c.y) * c.s + c.ch / 2 });

  /* ---------- tracés ---------- */
  /* une ligne réelle file droit entre pylônes d'angle : quelques inflexions discrètes, toujours les mêmes */
  const trace = (a, b, d) => {
    const x0 = d.x[a] * IW, y0 = d.y[a] * IH, x1 = d.x[b] * IW, y1 = d.y[b] * IH, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    const lo = Math.min(a, b), hi = Math.max(a, b), g = lo * 31 + hi * 7, sg = a < b ? 1 : -1, n = Math.max(4, Math.round(L / 46)), P = [];
    for (let i = 0; i <= n; i++) {
      let t = i / n; if (i && i < n) t += (h1(g + (sg > 0 ? i : n - i) * 3.3) - .5) * .5 / n * sg; const u = sg > 0 ? t : 1 - t, e = Math.sin(Math.PI * u);
      const o = L * (.052 * (h1(g) - .5) * 2 * e + .026 * (h1(g + 1) - .5) * 2 * Math.sin(2 * Math.PI * u) + .008 * (h1(g + 2) - .5) * 2 * Math.sin(5 * Math.PI * u) * e) * sg;
      P.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]);
    }
    return P;
  };
  const courbe = s => { // Catmull-Rom
    const p = s.split(' ').map(q => q.split(',').map(Number)), P = [], at = i => p[clamp(i, 0, p.length - 1)];
    for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 6; k++) {
      const t = k / 6, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      P.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
    P.push(p[p.length - 1]); return P;
  };
  /* ruban : x, y, normale (onglet), abscisse, bord, indice */
  const ruban = (P, id, out) => {
    const n = P.length, dir = []; for (let i = 0; i < n - 1; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy) || 1; dir.push([dx / l, dy / l, l]); }
    let s = 0; const S = [];
    for (let i = 0; i < n; i++) {
      const a = dir[Math.max(0, i - 1)], b = dir[Math.min(n - 2, i)]; let tx = a[0] + b[0], ty = a[1] + b[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const m = 1 / Math.max(.5, tx * b[0] + ty * b[1]); S.push([P[i][0], P[i][1], -ty * m, tx * m, s]); if (i < n - 1) s += dir[i][2];
    }
    for (let i = 0; i < n - 1; i++) { const a = S[i], b = S[i + 1]; for (const [q, e] of [[a, -1], [a, 1], [b, -1], [b, -1], [a, 1], [b, 1]]) out.push(q[0], q[1], q[2], q[3], q[4], e, id); }
    return s;
  };

  /* ---------- nuanceurs ---------- */
  const FS_CARTE = `
in vec2 v; out vec4 o;
uniform sampler2D tN,tL,tH,tE,tS,tI,tJ,tM; uniform vec4 C,E,Q; uniform vec4 K; uniform vec3 iles,cBas,cHaut; uniform float jour,sj,pj,eu,ilesf,fondu,tps,cal,mipk;
/* C centre et étendue du cadre ; K : luminosité, seuil des campagnes, halo, gamma */
void main(){
  vec2 w=vec2(C.x+(v.x-.5)*C.z, C.y-(v.y-.5)*C.w), f=w/vec2(${IW}.,${IH}.), e=vec2(w.x*E.x+E.y, w.y*E.z+E.w);
  float M=smoothstep(.32,.68,texture(tM,f).r);
  /* couche Europe : le terrain est bleu, les lumières sont chaudes ; deux inconnues, deux canaux */
  vec3 c=texture(tE,e).rgb; float l=clamp((c.r-.56*c.b)*1.347,0.,1.), g=clamp((c.b-.46*l)/(1.12*(1.-.46*l)),0.,1.);
  float terre=max(smoothstep(.052,.080,g),smoothstep(.12,.35,l)); vec4 I=texture(tI,e); I.a=max(0.,1.-I.r-I.g-I.b);
  /* service : bord ondulé, quartiers qui lâchent les uns après les autres */
  float n1=noise(w*.030+3.1), n2=noise(w*.085+40.7), n=clamp((n1*.62+n2*.38-.5)*1.55+.5,0.,1.);
  float sv=texture(tS,f+vec2(n1-.5,n2-.5)*.016).r*1.1;
  float on=smoothstep(n*.86,n*.86+.13,sv)*smoothstep(0.,.05,sv), tens=pow(min(sv,1.),.7)*(1.+max(0.,sv-1.)*2.), douce=on*tens;
  /* lumières des communes : les campagnes n'apparaissent qu'avec le temps */
  vec3 H=texture(tH,f).rgb; H*=H*vec3(1.,.741,.526); float a=texture(tL,f,-.7).r;
  float camp=smoothstep(n2-.22,n2+.22,K.y+H.g*3.2);
  float p=pow(a,K.w)*(.13+.26*n1*n1+1.05*H.r)*mipk*camp;
  if(cal<.5) p*=1.+.10*sin(tps*(1.1+n1)+n2*60.+a*9.);
  vec3 hv=pow(max(H-vec3(.10,.12,.10),0.),vec3(1.5,1.35,1.25)); float ciel=hv.r*.42+hv.g*.62+hv.b*.55;
  float pe=pow(l,1.55)*1.25;
  float loin=smoothstep(.30,.85,eu); p=mix(p,pe*mix(camp,1.,.5)*1.25,loin);
  float J=clamp(jour+sj*(f.x-.5)*.55*4.*jour*(1.-jour),0.,1.);
  float eteint=1.-smoothstep(.22,.62,J+(n2-.5)*.22);
  /* îles de 2006 : ouest sous-alimentée et rousse, est survoltée et froide, sud-est entre les deux */
  float isv=dot(I.rgb,iles)+I.a, fente=ilesf*clamp(4.*(I.r*I.g+I.r*I.b+I.g*I.b),0.,1.); float iV=pow(clamp(isv,0.,1.2),1.7);
  vec3 lf=mix(cBas,cHaut,smoothstep(.18,.95,p)), le=mix(cBas,cHaut,smoothstep(.25,1.1,pe));
  float rouge=clamp(1.-isv,0.,1.)*.8+(1.-min(tens,1.))*.6; lf=mix(lf,vec3(1.,.38,.12)*dot(lf,vec3(.4)),min(rouge,.8)); le=mix(le,vec3(1.,.38,.12)*dot(le,vec3(.4)),clamp((1.-isv)*.8,0.,.8));
  vec3 fr=lf*p*K.x*2.5*douce + (cBas*vec3(1.,.86,.72))*ciel*K.z*mix(douce,sv,.35)*(1.-.55*loin);
  vec3 vo=le*pe*K.x*2.1*min(1.,.12+.88*sqrt(K.z))*mix(.21,1.,smoothstep(.05,.75,eu));
  vo*=mix(1.,douce,smoothstep(.02,.22,textureLod(tM,f,3.).r)); /* pas de liseré allumé autour d'une région éteinte */
  vec3 lum=mix(vo,fr,M)*iV*(1.-.85*fente)*eteint*mix(1.,mix(.35,1.,1.-I.a),ilesf);
  /* terrain de nuit, éclairé par les villes elles-mêmes */
  vec3 nf=texture(tN,f).rgb; float gf=dot(nf,vec3(.30,.40,.55)); gf=gf*gf*(.10+2.05*gf)+.0011;
  float ge=terre*(g*g*.40+.0012)*mix(.55,1.,eu)+(1.-terre)*g*.018; float gr=mix(gf*(1.-.35*loin),ge*mix(1.,1.25,M),max(1.-M,loin*.75));
  vec3 nuit=gr*mix(vec3(.30,.43,.80),vec3(.33,.45,.74),M)*(.80+.20*mix(1.,min(sv,1.),M)); nuit=mix(nuit,nuit*vec3(.55,.75,1.05)+vec3(.0002,.0008,.0021)*(.75+.7*n1),1.-max(terre,M));
  nuit+=gr*cBas*(hv.g*9.+hv.b*9.)*K.z*sv*M*eteint*(1.-loin);
  nuit+=terre*ilesf*(1.-fente)*(I.r*vec3(.0170,.0064,.0012)+I.g*vec3(.0016,.0062,.0205)+I.b*vec3(.0020,.0105,.0072))*g*g*52.;
  /* jour : photo aérienne dans les frontières, voisins et mer sobres */
  vec3 dj=vec3(0.);
  if(jour>.001){ /* condition uniforme : dérivées valides */
    vec3 jf=texture(tJ,f).rgb; float bl=smoothstep(.70,.88,min(jf.r,min(jf.g,jf.b))); jf=mix(jf*jf,vec3(.03,.075,.105),bl*step(.0,M)); float y=dot(jf,vec3(.3,.55,.15)); jf=mix(vec3(y),jf,1.05)*vec3(1.05,1.,.93); jf*=.55+1.9*y;
    vec3 cf=texture(tE,e,mix(2.4,1.3,eu)).rgb; float lj=clamp((cf.r-.56*cf.b)*1.347,0.,1.), gj=clamp((cf.b-.46*lj)/(1.12*(1.-.46*lj)),0.,1.); gj=max(mix(gj,.155,clamp(lj*1.6,0.,.75)),.118);
    vec3 vt=mix(vec3(.026,.036,.022),mix(vec3(.105,.122,.070),vec3(.205,.180,.125),smoothstep(.35,.95,e.y+(n1-.5)*.35)),smoothstep(.09,.19,gj)); vt=mix(vt,vec3(.62,.64,.66),smoothstep(.235,.33,gj)); vec3 mer=vec3(.0065,.024,.046)*(.7+g*10.); vec3 je=mix(mer,vt,terre);
    dj=mix(je*mix(.62,1.,eu),mix(je*1.2,jf*1.10,pj),M*(1.-loin*.9)); float cr=4.*J*(1.-J); dj*=mix(vec3(1.),vec3(1.16,.82,.62),cr*.55);
  }
  vec3 x=mix(nuit,dj,J*J*(3.-2.*J))+lum;
  x*=1.-.42*pow(length((v-.5)*vec2(1.05,1.)),2.6)*1.6;
  x=1.-exp(-x*1.25); x=sqrt(max(x,0.)); x=max(mix(vec3(dot(x,vec3(.3,.55,.15))),x,1.14),0.)*fondu;
  x+=(hash(gl_FragCoord.xy+fract(tps*(1.-cal))*61.)-.5)*.010*fondu;
  o=vec4(dither(x,gl_FragCoord.xy+17.),1.);
}`;
  /* halos : trois rayons de flou gaussien des lumières (villes → ciel), calculés une fois */
  const FS_HALO = `
in vec2 v; out vec4 o; uniform sampler2D t; uniform vec2 d; uniform float fin;
void main(){ vec3 s=vec3(0.); float k=0.; for(int i=-8;i<=8;i++){ float x=float(i), g=exp(-x*x/18.); k+=g;
  s+=g*vec3(textureLod(t,v+d*x*.45,0.).r, textureLod(t,v+d*x*1.5,1.).g, textureLod(t,v+d*x*4.4,2.5).b); }
  s/=k; o=vec4(fin>.5?sqrt(clamp(s*vec3(1.,1.35,1.9),0.,1.)):s,1.); }`;
  const FS_REDUC = `in vec2 v; out vec4 o; uniform sampler2D t; void main(){ o=vec4(vec3(textureLod(t,v,2.).r),1.); }`;

  const VS_LIGNE = `
layout(location=0) in vec2 a; layout(location=1) in vec4 b; layout(location=2) in float c;
uniform vec4 C; uniform vec2 px; uniform vec4 U[${NL}],W[${NL}]; out vec2 d; flat out vec4 u,w2;
void main(){ int i=int(c+.5); u=U[i]; w2=W[i]; float s=px.x/C.z; vec2 q=vec2((a.x-C.x)*s,(a.y-C.y)*s)+b.xy*b.w*9.; d=vec2(b.z*s,b.w*9.);
  gl_Position=vec4(q.x/px.x*2.,-q.y/px.y*2.,0.,1.); }`;
  /* u : charge, flux signé, phase (px), présence ; w2 : ouverte, choisie, longueur (px), genre (0 ligne, 1 frontière) */
  const FS_LIGNE = `
in vec2 d; flat in vec4 u,w2; out vec4 o; uniform float al,aa,puls,fil;
void main(){
  float r=abs(d.y), s=d.x;
  if(w2.w>.5){ float vu=smoothstep(0.,14.,u.x*w2.z*1.12-s)*u.w; float t=(1.-smoothstep(.26,.26+aa,r))*.86; float omb=exp(-r*r/9.)*.80; vec3 k=vec3(1.,.90,.78); o=vec4(k*(t*.92+exp(-r*r/4.)*.13),max(t,omb))*vu*al; return; }
  float q=u.x, am=smoothstep(.71,.83,q), rg=smoothstep(.96,1.02,q);
  vec3 k=mix(mix(vec3(.50,.68,.90),vec3(1.,.62,.13),am),vec3(1.,.13,.07),rg);
  float bat=1.+rg*puls*.34, ch=clamp(q,0.,1.25);
  /* tirets en comète : tête franche dans le sens du courant */
  const float P=19.; float ph=fract((s-u.z)/P); ph=u.y>=0.?ph:1.-ph; float fl=smoothstep(.02,.14,abs(u.y));
  float com=smoothstep(.12,.90,ph)*(1.-smoothstep(.93,.985,ph)); com*=com*fl*(.35+.65*sqrt(min(abs(u.y),1.))); com*=.55+.45*fil;
  float hw=mix(.36,.72,ch)+com*.28, t=1.-smoothstep(hw,hw+aa,r);
  float bord=smoothstep(3.,7.,s)*smoothstep(3.,7.,w2.z-s);
  float omb=exp(-r*r/(6.5+rg*3.))*.62, hal=exp(-r*r/6.)*(.05+.26*com+.10*am+.16*rg*bat)+exp(-r*r/22.)*rg*.16*bat;
  vec3 fk=mix(k,vec3(1.),com*com*.42*(1.-.45*rg)); vec3 c=fk*t*(.64+.10*am+.10*rg+.62*com)*bat+k*hal; float A1=max(t*.86,omb);
  /* ligne ouverte : pointillé éteint */
  float x=(fract(s/4.6)-.5)*4.6, pt=1.-smoothstep(.72,.72+aa,length(vec2(x,d.y))); vec4 ouv=vec4(vec3(.66,.72,.80)*pt*.72,max(pt*.72,exp(-r*r/6.)*.60));
  vec4 z=mix(vec4(c,A1),ouv,w2.x)*bord;
  /* sélection : gaine claire */
  float g=(1.-smoothstep(.40,.40+aa,abs(r-4.2)))*.85, in_=(1.-smoothstep(4.,4.6,r))*.13; vec4 sl=vec4(vec3(.96,.95,.92)*(g+in_),max(g,in_*2.));
  z=mix(z,sl+z*(1.-g),w2.y*bord);
  o=z*u.w*al;
}`;
  const VS_POSTE = `
layout(location=0) in vec3 a; uniform vec4 C; uniform vec2 px; uniform float dpr,fixe; uniform vec4 U[${NP}]; flat out vec4 u; flat out float cote;
void main(){ int i=int(a.z+.5); u=U[i]; float s=px.x/C.z; vec2 q=vec2((a.x-C.x)*s+px.x*.5,(a.y-C.y)*s+px.y*.5); vec2 r=(floor(q*dpr)+.0)/dpr; q=mix(q,r,fixe);
  cote=floor(40.*dpr*.5)*2.; gl_Position=vec4(q.x/px.x*2.-1.,1.-q.y/px.y*2.,0.,1.); gl_PointSize=cote; }`;
  /* u : service, choisi, demi-côté */
  const FS_POSTE = `
flat in vec4 u; flat in float cote; out vec4 o; uniform float al,dpr,jour;
float carre(vec2 p,float h){ return max(abs(p.x),abs(p.y))-h; }
void main(){
  vec2 p=(gl_PointCoord-.5)*cote/dpr; float aa=.5/dpr, h=u.z, d=carre(p,h);
  float vie=smoothstep(.04,.30,u.x), pl=1.-smoothstep(-aa,aa,d), cr=(1.-smoothstep(-aa,aa,d))*smoothstep(-aa,aa,carre(p,h-1.));
  float omb=1.-smoothstep(.9-aa,.9+aa+.4,d); omb=max(omb,exp(-max(d,0.)*.55)*.45);
  vec3 plein=mix(vec3(1.,.60,.20),vec3(.97,.97,.94),smoothstep(.55,.97,u.x));
  vec4 a1=vec4(plein*pl,max(pl,omb*.92)), a0=vec4(vec3(.82,.27,.20)*cr,max(cr,omb*.92));
  vec4 z=mix(a0,a1,vie);
  /* viseur : quatre équerres */
  float m=9.+(1.-u.y)*7., e=carre(p,m); vec2 q=abs(p); float eq=(1.-smoothstep(.55-aa,.55+aa,abs(e)))*step(m-4.5,min(q.x,q.y)), eo=(1.-smoothstep(1.4,2.2,abs(e)))*step(m-5.5,min(q.x,q.y))*.55;
  z=max(z,vec4(vec3(1.,.98,.93)*eq,max(eq,eo))*u.y);
  o=z*al;
}`;

  /* ---------- ressources ---------- */
  const texData = (gl, w, h, fmt, data, lin) => {
    const t = gl.createTexture(), f = fmt === 1 ? [gl.R8, gl.RED] : [gl.RGBA8, gl.RGBA]; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, f[0], w, h, 0, f[1], gl.UNSIGNED_BYTE, data); const q = lin === false ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  };
  let masque = null, ilesPx = null, poids = null; // calculés une fois pour toutes (processeur)
  const faireMasque = () => {
    const w = 600, h = 549, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath();
    for (const p of CONTOUR.split(';')) { let x = 0, y = 0; p.split(' ').forEach((q, i) => { const k = q.split(','); x += +k[0]; y += +k[1]; c[i ? 'lineTo' : 'moveTo'](x / 4, y / 4); }); c.closePath(); }
    c.fill(); const d = c.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = d[i * 4]; cv.width = cv.height = 0; return m;
  };
  const faireIles = () => {
    const w = 200, h = 170, n = w * h, ch = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], re = /([.:;!])([0-9a-z]*)/g; let m, i = 0;
    while ((m = re.exec(ILES))) { const k = '.:;!'.indexOf(m[1]) - 1; let c = m[2] ? parseInt(m[2], 36) : 1; for (; c-- > 0 && i < n; i++) if (k >= 0) ch[k][i] = 1; }
    const out = new Uint8Array(n * 4), tmp = new Float32Array(n);
    ch.forEach((c, k) => { for (let p = 0; p < 2; p++) for (const [dx, dy] of [[1, 0], [0, 1]]) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = -1; j <= 1; j++) s += c[clamp(y + j * dy, 0, h - 1) * w + clamp(x + j * dx, 0, w - 1)]; tmp[y * w + x] = s / 3; } c.set(tmp); } for (let q = 0; q < n; q++) out[q * 4 + k] = c[q] * 255 + .5; });
    return out;
  };
  /* service : pour chaque maille, les trois postes les plus proches et leur poids (frontière adoucie sur ≈ 25 km) */
  const fairePoids = () => {
    const d = D(), n = SW * SH, id = new Uint8Array(n * 3), w = new Float32Array(n * 3), asp = IH / IW, np = Math.min(NP, d.x.length);
    for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
      const x = (i + .5) / SW, y = (j + .5) / SH * asp, o = (j * SW + i) * 3; let b = 0, bd = 9; const q = [];
      for (let k = 0; k < np; k++) { const v = (x - d.x[k]) ** 2 + (y - d.y[k] * asp) ** 2; q.push(v); if (v < bd) { bd = v; b = k; } }
      const l = q.map((v, k) => [k === b ? 1 : Math.exp(-(v - bd) / (2 * Math.hypot(d.x[k] - d.x[b], (d.y[k] - d.y[b]) * asp)) / .0095), k]).sort((u, v) => v[0] - u[0]).slice(0, 3); const s = l.reduce((u, v) => u + v[0], 0) || 1;
      l.forEach((v, k) => { id[o + k] = v[1]; w[o + k] = v[0] / s; });
    }
    return { id, w, px: new Uint8Array(n) };
  };
  const majService = gl => {
    const { id, w, px } = poids, s = A.serv; for (let i = 0, o = 0; i < px.length; i++, o += 3) px[i] = Math.min(255, (s[id[o]] * w[o] + s[id[o + 1]] * w[o + 1] + s[id[o + 2]] * w[o + 2]) * 231.8 + .5);
    gl.bindTexture(gl.TEXTURE_2D, R.serv); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SW, SH, gl.RED, gl.UNSIGNED_BYTE, px);
  };
  const faireHalo = (gl, tL) => {
    const w = 300, h = 275, p0 = V.prog(V.VS, FS_REDUC), p1 = V.prog(V.VS, FS_HALO), T = [0, 1, 2].map(() => texData(gl, w, h, 4, null)), fb = gl.createFramebuffer();
    const vp = gl.getParameter(gl.VIEWPORT); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h);
    const passe = (p, src, dst, dx, dy, fin) => { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dst, 0); gl.useProgram(p.p); V.bind(0, src, p.u.t); if (p.u.d) gl.uniform2f(p.u.d, dx / w, dy / h); if (p.u.fin) gl.uniform1f(p.u.fin, fin); V.quad(); };
    const mip = t => { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); };
    passe(p0, tL, T[0], 0, 0, 0); mip(T[0]); passe(p1, T[0], T[1], 1, 0, 0); mip(T[1]); passe(p1, T[1], T[2], 0, 1, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(vp[0], vp[1], vp[2], vp[3]); gl.deleteFramebuffer(fb); gl.deleteTexture(T[0]); gl.deleteTexture(T[1]); gl.deleteProgram(p0.p); gl.deleteProgram(p1.p); return T[2];
  };
  const vao = (gl, buf, attr, pas) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [i, n, o] of attr) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, pas * 4, o * 4); } gl.bindVertexArray(null); return v; };
  const RUB = [[0, 2, 0], [1, 4, 2], [2, 1, 6]];

  /* géométrie des lignes : refaite seulement si la topologie change */
  const topologie = (gl, st) => {
    const L = Array.isArray(st.lignes) ? st.lignes : [], d = D(); let s = ''; for (let i = 0; i < L.length && i < NL; i++) s += L[i] ? L[i].a + '-' + L[i].b + ',' : '?,';
    if (s === sig && R.vL) return; const old = {}; for (const g of LG) if (g) old[g.a + '-' + g.b] = g; sig = s; const out = []; LG = [];
    for (let i = 0; i < L.length && i < NL; i++) {
      const l = L[i], a = l && l.a, b = l && l.b; if (!(a >= 0 && b >= 0 && a !== b && a < d.x.length && b < d.x.length)) { LG.push(null); continue; }
      const P = trace(a, b, d), len = ruban(P, i, out), o = old[a + '-' + b]; LG.push(o ? Object.assign(o, { P, len }) : { a, b, P, len, q: 0, s: 0, ph: h1(i) * 19, al: 0, ou: 0, sel: 0, neuf: true });
    }
    if (R.vL) { gl.deleteVertexArray(R.vL); gl.deleteBuffer(R.bL); R.vL = null; } R.nL = out.length / 7; R.bL = V.buf(new Float32Array(out)); R.vL = vao(gl, R.bL, RUB, 7);
  };

  /* ---------- lissage ---------- */
  const lisser = (st, dt) => {
    const z = A.neuf ? 1e-6 : 1, calme = V.calme; dt = clamp(num(dt, .016), .001, .1); // z → 0 : première image, on prend les valeurs telles quelles
    const eu = clamp(num(st.europe, 0), 0, 1);
    if (A.neuf) { A.eu = eu; A.veu = 0; A.eut = eu; A.voile = 1; }
    else if (calme) { /* pas de grand mouvement : fondu au noir, changement de cadre, retour */
      if (Math.abs(A.eu - eu) > .002) { A.voile = Math.max(0, A.voile - dt * 3); if (A.voile <= 0) { A.eu = eu; A.veu = 0; } } else A.voile = Math.min(1, A.voile + dt * 2.2);
    } else { A.voile = Math.min(1, A.voile + dt * 2.2); const w = 3.1; for (let i = 0; i < 2; i++) { const h = dt / 2; A.veu += (w * w * (eu - A.eu) - 2 * w * A.veu) * h; A.eu += A.veu * h; } if (Math.abs(A.eu - eu) < 2e-4 && Math.abs(A.veu) < 1e-3) { A.eu = eu; A.veu = 0; } A.eu = clamp(A.eu, 0, 1); }
    const j0 = A.jour; A.jour = lis(A.jour, clamp(num(st.jour, 0), 0, 1), dt, .45 * z); const dj = A.jour - j0; A.sj = lis(A.sj, Math.abs(dj) < 1e-5 ? A.sj : Math.sign(dj), dt, .8);
    A.lum = lis(A.lum, clamp(num(st.lum, 1), 0, 1.3), dt, .6 * z); A.ilesf = lis(A.ilesf, clamp(num(st.ilesf, 0), 0, 1), dt, .5 * z);
    for (let k = 0; k < 3; k++) A.iles[k] = lis(A.iles[k], clamp(num(st.iles && st.iles[k], 1), 0, 1.2), dt, .5 * z);
    for (let k = 0; k < NP; k++) { const c = clamp(num(st.serv && st.serv[k], 1), 0, 1.1), v = lis(A.serv[k], c, dt, (c < A.serv[k] ? .28 : .55) * z); if (v !== A.serv[k]) { A.serv[k] = v; servSale = true; } A.sel[k] = lis(A.sel[k], st.sel === k ? 1 : 0, dt, .07 * z); }
    LG.forEach((g, i) => { if (!g) return; const l = st.lignes[i], y = g.neuf || A.neuf ? 1e-6 : 1; g.neuf = false;
      g.q = lis(g.q, clamp(num(l.q, .3), 0, 2), dt, .25 * y); g.s = lis(g.s, l.ouverte ? 0 : clamp(num(l.s, 0), -1, 1), dt, .35 * y); g.al = lis(g.al, l.hs ? 0 : 1, dt, .25 * y); g.ou = lis(g.ou, l.ouverte ? 1 : 0, dt, .15 * y); g.sel = lis(g.sel, st.selL === i ? 1 : 0, dt, .07 * y);
      /* vitesse : le sens et l'ordre de grandeur se lisent, sans jamais stroboscoper */
      const sp = Math.sign(g.s) * (g.s ? 5 + 27 * Math.sqrt(Math.abs(g.s)) : 0) * ss(.0, .05, Math.abs(g.s)) * (calme ? .4 : 1); g.ph = (g.ph + sp * dt) % 1900; });
    A.neuf = false;
  };

  V.scenes.france = {
    tex: [[SRC.n, MIP], [SRC.l, LUM], [SRC.e, MIP]],
    init(gl) {
      R = { carte: V.prog(V.VS, V.GLSL + FS_CARTE), ligne: V.prog(VS_LIGNE, FS_LIGNE), poste: V.prog(VS_POSTE, FS_POSTE), halo: null, vL: null, nL: 0 };
      masque = masque || faireMasque(); ilesPx = ilesPx || faireIles(); poids = poids || fairePoids();
      R.masq = texData(gl, 600, 549, 1, masque); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); R.iles = texData(gl, 200, 170, 4, ilesPx); R.serv = texData(gl, SW, SH, 1, poids.px); servSale = true; sig = '';
      const d = D(), p = []; for (let i = 0; i < Math.min(NP, d.x.length); i++) p.push(d.x[i] * IW, d.y[i] * IH, i); R.nP = p.length / 3; R.bP = V.buf(new Float32Array(p)); R.vP = vao(gl, R.bP, [[0, 3, 0]], 3);
      const c = []; R.lC = COUPES.map((s, i) => ruban(courbe(i ? s : s.split(' ').reverse().join(' ')), i, c)); R.nC = c.length / 7; R.bC = V.buf(new Float32Array(c)); R.vC = vao(gl, R.bC, RUB, 7);
      R.U = new Float32Array(NL * 4); R.W = new Float32Array(NL * 4); A.app = 0; A.neuf = true;
    },
    free(gl) {
      if (!R) return; for (const k of ['carte', 'ligne', 'poste']) gl.deleteProgram(R[k].p); for (const k of ['masq', 'iles', 'serv', 'halo']) if (R[k]) gl.deleteTexture(R[k]);
      for (const k of ['bL', 'bP', 'bC']) if (R[k]) gl.deleteBuffer(R[k]); for (const k of ['vL', 'vP', 'vC']) if (R[k]) gl.deleteVertexArray(R[k]); R = null; cam = null; for (const k in SRC) V.freeTex(SRC[k]);
    },
    draw(gl, st, t, dt) {
      if (!R) return; st = st || {}; topologie(gl, st); lisser(st, dt); const cw = V.cw || V.w / V.dpr, ch = V.ch || V.h / V.dpr; if (!(cw > 8 && ch > 8)) return; cam = cadre(A.eu, cw, ch);
      const tN = V.tex(SRC.n, MIP), tL = V.tex(SRC.l, LUM), tE = V.tex(SRC.e, MIP); if (!tN || !tL || !tE) { A.app = 0; return; } // après une perte de contexte : noir, puis fondu
      if (!R.halo) R.halo = faireHalo(gl, tL); if (servSale) { majService(gl); servSale = false; }
      const tJ = A.jour > .001 || st.jour > .001 || V.t > 4 ? V.tex(SRC.j, MIP) : null; A.pj = tJ ? Math.min(1, A.pj + dt * 2) : 0; A.app = Math.min(1, A.app + dt * 2.2);
      const fondu = ss(0, 1, A.app) * ss(0, 1, A.voile) * num(V.fade, 1), l = A.lum, l1 = Math.min(l, 1), C = [cam.x, cam.y, cw / cam.s, ch / cam.s];
      /* 1952 : filament jaune et rare ; années 60-70 : mercure blafard dans les villes ; 2000 : sodium */
      const m = ss(.18, .42, l) * (1 - ss(.55, .9, l)), mel = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k); let bas = mel([1, .50, .17], [1, .56, .20], ss(.4, 1, l)), haut = mel([1, .74, .40], [1, .86, .62], ss(.3, 1, l)); bas = mel(bas, [.95, .66, .36], m * .7); haut = mel(haut, [.86, .95, .93], m * .75);
      const p = R.carte, u = p.u; gl.useProgram(p.p); V.bind(0, tN, u.tN); V.bind(1, tL, u.tL); V.bind(2, R.halo, u.tH); V.bind(3, tE, u.tE); V.bind(4, R.serv, u.tS); V.bind(5, R.iles, u.tI); V.bind(6, tJ || tN, u.tJ); V.bind(7, R.masq, u.tM);
      gl.uniform4f(u.C, C[0], C[1], C[2], C[3]); gl.uniform4f(u.E, EU[0], EU[1], EU[2], EU[3]);
      gl.uniform4f(u.K, .10 + .90 * Math.pow(l1, 1.15) + Math.max(0, l - 1) * 1.3, -.66 + 1.96 * Math.pow(l1, .75), (.05 + .95 * Math.pow(l1, 1.2)) * (1 + Math.max(0, l - 1) * 2), 2.5 - .8 * l1);
      gl.uniform3f(u.cBas, bas[0], bas[1], bas[2]); gl.uniform3f(u.cHaut, haut[0], haut[1], haut[2]); gl.uniform3f(u.iles, A.iles[0], A.iles[1], A.iles[2]);
      gl.uniform1f(u.jour, A.jour); gl.uniform1f(u.sj, A.sj); gl.uniform1f(u.pj, A.pj); gl.uniform1f(u.eu, A.eu); gl.uniform1f(u.ilesf, A.ilesf); gl.uniform1f(u.fondu, fondu); gl.uniform1f(u.tps, t % 1000); gl.uniform1f(u.cal, V.calme ? 1 : 0);
      gl.uniform1f(u.mipk, 1 + .35 * Math.max(0, Math.log2(1 / (cam.s * V.dpr)))); V.quad();

      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const al = (1 - ss(.05, .42, A.eu)) * fondu, U = R.U, W = R.W, q = R.ligne, pu = .5 - .5 * Math.cos(t * 2 * Math.PI * .75), commun = () => { gl.uniform4f(q.u.C, C[0], C[1], C[2], C[3]); gl.uniform2f(q.u.px, cw, ch); gl.uniform1f(q.u.aa, .75 / V.dpr); gl.uniform1f(q.u.puls, V.calme ? .5 : pu * 2 - .6); gl.uniform1f(q.u.fil, 1); };
      if (al > .004 && R.nL) {
        U.fill(0); W.fill(0); LG.forEach((g, i) => { if (g) { U.set([g.q, g.s, g.ph, g.al], i * 4); W.set([g.ou, g.sel, g.len * cam.s, 0], i * 4); } });
        gl.useProgram(q.p); commun(); gl.uniform1f(q.u.al, al); gl.uniform4fv(q.u.U, U); gl.uniform4fv(q.u.W, W); gl.bindVertexArray(R.vL); gl.drawArrays(gl.TRIANGLES, 0, R.nL);
      }
      if (A.ilesf > .004 && A.eu > .1) {
        U.fill(0); W.fill(0); for (let i = 0; i < 3; i++) { U.set([A.ilesf, 0, 0, Math.min(1, A.ilesf * 3)], i * 4); W.set([0, 0, R.lC[i] * cam.s, 1], i * 4); }
        gl.useProgram(q.p); commun(); gl.uniform1f(q.u.al, ss(.2, .8, A.eu) * fondu); gl.uniform4fv(q.u.U, U); gl.uniform4fv(q.u.W, W); gl.bindVertexArray(R.vC); gl.drawArrays(gl.TRIANGLES, 0, R.nC);
      }
      if (al > .004 && R.nP) {
        const s = R.poste, sh = D().share || []; U.fill(0); for (let i = 0; i < R.nP; i++) U.set([A.serv[i], A.sel[i], sh[i] > .12 ? 3.25 : sh[i] > .062 ? 2.75 : 2.25, 0], i * 4);
        gl.useProgram(s.p); gl.uniform4f(s.u.C, C[0], C[1], C[2], C[3]); gl.uniform2f(s.u.px, cw, ch); gl.uniform1f(s.u.dpr, V.dpr); gl.uniform1f(s.u.fixe, A.veu ? 0 : 1); gl.uniform1f(s.u.al, al); gl.uniform4fv(s.u.U, U.subarray(0, NP * 4)); gl.bindVertexArray(R.vP); gl.drawArrays(gl.POINTS, 0, R.nP);
      }
      gl.bindVertexArray(null); gl.disable(gl.BLEND);
    },
    /* toucher : le poste l'emporte de près (12 px) ; au-delà, poste (30 px) et ligne (16 px) sont comparés à rayon égal, sinon aucune ligne courte ne serait saisissable */
    pick(x, y, st) {
      if (A.eu > .45) return null; const c = camera(), d = D(); let ip = -1, dp = 1e9, il = -1, dl = 1e9;
      for (let i = 0; i < Math.min(NP, d.x.length); i++) { const p = ecran(d.x[i] * IW, d.y[i] * IH, c), r = Math.hypot(p.x - x, p.y - y); if (r < dp) { dp = r; ip = i; } }
      LG.forEach((g, i) => { const l = st && st.lignes && st.lignes[i]; if (!g || l && l.hs) return; let a = ecran(g.P[0][0], g.P[0][1], c); for (let k = 1; k < g.P.length; k++) { const b = ecran(g.P[k][0], g.P[k][1], c), ux = b.x - a.x, uy = b.y - a.y, t = clamp(((x - a.x) * ux + (y - a.y) * uy) / (ux * ux + uy * uy || 1), 0, 1), r = Math.hypot(a.x + ux * t - x, a.y + uy * t - y); if (r < dl) { dl = r; il = i; } a = b; } });
      if (dp <= 12) return { type: 'poste', i: ip }; if (dl <= 16 && dl / 16 < dp / 30) return { type: 'ligne', i: il }; if (dp <= 30) return { type: 'poste', i: ip }; return dl <= 16 ? { type: 'ligne', i: il } : null;
    },
    pos(i) { const d = D(); return i >= 0 && i < d.x.length ? ecran(d.x[i] * IW, d.y[i] * IH, camera()) : null; },
    /* milieu d'une ligne, pour y accrocher une étiquette */
    posL(i) { const g = LG[i]; if (!g) return null; const p = g.P, k = (p.length - 1) / 2, a = p[Math.floor(k)], b = p[Math.ceil(k)]; return ecran((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, camera()); }
  };
})();
