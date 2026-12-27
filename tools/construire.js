/* Prépare une mise en ligne.
   node tools/construire.js            écrit sw.js (liste des fichiers du jeu et empreintes) : à relancer après chaque changement
   node tools/construire.js page DIR   copie dans DIR la variante sans icône ni hors connexion, pour une page hébergée ailleurs */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..');
const sous = (d, bon) => fs.readdirSync(path.join(R, d)).filter(f => bon.test(f)).sort().map(f => d + '/' + f);
const jeu = [...sous('css', /\.css$/), ...sous('js', /\.js$/), ...sous('data', /\.js$/), ...sous('fonts', /\.woff2$/), ...sous('img', /\.(jpg|png|webp)$/)];
const PAGE = '<meta name="claude:search" content="Le Compteur, jeu incrémental en français pour téléphone. Une manivelle, une lampe, un village des Pyrénées en 1886, un compteur électrique qui monte. Plusieurs heures de jeu, sauvegarde automatique, son synthétisé, photos aériennes IGN.">\n';
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
if (process.argv[2] === 'page') {
  const D = path.resolve(process.argv[3] || ''); if (!process.argv[3]) throw new Error('dossier manquant'); fs.rmSync(D, { recursive: true, force: true });
  for (const f of jeu) if (f !== 'js/icone.js') { fs.mkdirSync(path.dirname(path.join(D, f)), { recursive: true }); fs.copyFileSync(path.join(R, f), path.join(D, f)); }
  fs.writeFileSync(path.join(D, 'index.html'), html.replace(/<!-- site -->[\s\S]*?<!-- \/site -->\n/, () => PAGE).replace('<script src="js/icone.js"></script>\n', '')); console.log(jeu.length + ' fichiers dans ' + D); return;
}
const edition = /G\.EDITION = '([\d.]+)'/.exec(fs.readFileSync(path.join(R, 'js/core.js'), 'utf8'))[1], F = {}; let poids = 0;
for (const f of ['index.html', 'manifest.webmanifest', 'icones/icone-180.png', 'icones/icone-192.png', ...jeu]) { const b = fs.readFileSync(path.join(R, f)); poids += b.length; F[f] = crypto.createHash('sha256').update(b).digest('hex').slice(0, 16); }
const v = edition + '-' + crypto.createHash('sha256').update(JSON.stringify(F)).digest('hex').slice(0, 8);
fs.writeFileSync(path.join(R, 'sw.js'), fs.readFileSync(path.join(__dirname, 'sw.modele.js'), 'utf8').replace('%VERSION%', v).replace('%FICHIERS%', () => JSON.stringify(F, null, 1))); console.log(v + ' : ' + Object.keys(F).length + ' fichiers, ' + (poids / 1048576).toFixed(1) + ' Mo');
