# Le Compteur

Une manivelle, une lampe, un compteur qui monte.

Jeu incrémental en français, pour téléphone tenu debout. Plusieurs heures de jeu.

**Jouer : https://optim-m.github.io/le-compteur/**

> Le code contient toute l'histoire. Pour la découvrir, jouer avant de lire.

## L'installer sur un iPhone

1. Ouvrir l'adresse dans Safari.
2. Ouvrir le menu à côté de l'adresse, Partager, « Sur l'écran d'accueil », puis Ajouter. Si l'option « Ouvrir comme app web » s'affiche, la laisser activée.
3. Lancer le jeu par son icône : plein écran, et jouable sans réseau après le premier chargement.

L'icône ne partage pas sa sauvegarde avec Safari : c'est le fonctionnement d'iOS. Autant l'installer avant de commencer, ou transférer la partie.

## Transférer une partie

Dans le jeu de départ : « Transférer la partie », sur l'écran d'ouverture ou dans les réglages (tout en bas de la liste), puis « Copier le code ». Dans le jeu d'arrivée : « Coller un code », au même endroit. La partie remplacée reste récupérable dans les réglages.

La partie s'enregistre seule, sur l'appareil. Rien n'est envoyé, il n'y a ni compte ni mesure d'audience.

## Développer

JavaScript simple, WebGL2 et Web Audio, sans dépendance ni compilation.

```sh
python3 -m http.server 8000      # puis http://localhost:8000
node tools/construire.js         # après chaque changement : réécrit sw.js, la liste des fichiers gardés hors connexion
node tools/bot.js moyen 6 21     # une partie entière jouée par un joueur automatique
npm i --no-save playwright && npx playwright install chromium
node tools/singe.js 30 60 1      # un joueur au hasard dans un vrai navigateur, en accéléré
```

Le numéro de version est dans `js/core.js` (`G.EDITION`, `G.JOUR`). Une nouvelle version n'atteint les joueurs qu'une fois `sw.js` régénéré et mis en ligne.

## Crédits

Photographies aériennes et relief : © IGN, Licence Ouverte 2.0. Le détail des images, des données et des polices est dans [CREDITS.md](CREDITS.md), à lire après avoir joué.
