/* Le jeu à sa propre adresse : icône sur l'écran d'accueil, plein écran, hors connexion, mises à jour. Sans effet dans la page Claude. */
(function () {
  'use strict';
  const racine = document.documentElement, mq = s => { try { return matchMedia(s).matches; } catch (e) { return false; } };
  let seul = true; try { seul = window === window.top; } catch (e) { seul = false; }
  const I = globalThis.I = {
    web: seul && !globalThis.claude && /^https?:$/.test(location.protocol),
    pose: navigator.standalone === true || mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)'),
    ios: /iPhone|iPod/.test(navigator.userAgent), prete: false, reg: null, auDebut: null
  };
  /* Barre d'état : elle reste hors de la page. Si le système la compte quand même dans la zone sûre, on ne la paie pas deux fois. */
  const cadre = () => { const H = Math.max(screen.height, screen.width), dehors = innerHeight > innerWidth ? H - innerHeight : 0; if (dehors > 30) racine.style.setProperty('--ht', '8px'); else racine.style.removeProperty('--ht'); };
  if (I.pose) { racine.classList.add('pose'); cadre(); addEventListener('resize', cadre); }
  /* après le clavier, iOS laisse parfois la page décalée */
  addEventListener('focusout', () => setTimeout(() => { if (scrollX || scrollY) scrollTo(0, 0); }, 60));
  if (I.web && I.pose && navigator.storage && navigator.storage.persist) try { navigator.storage.persist().catch(() => { }); } catch (e) { /* rien */ }

  /* ---------- hors connexion et mises à jour ---------- */
  if (!I.web || !('serviceWorker' in navigator)) return;
  let demande = false, dernier = 0; try { dernier = +sessionStorage.getItem('compteur.maj') || 0; } catch (e) { /* rien */ }
  const recharge = () => { if (demande) { demande = false; location.reload(); } };
  /* passer à la version téléchargée : la partie est enregistrée, la page se recharge */
  I.installer = () => { const w = I.reg && I.reg.waiting; if (!w) return false; if (globalThis.U && U.sauver) U.sauver(true); demande = true; w.postMessage('passe'); setTimeout(recharge, 2500); return true; };
  const prete = () => { if (!I.reg || !I.reg.waiting || !navigator.serviceWorker.controller) return; I.prete = true; if (I.auDebut && I.auDebut() && Date.now() - dernier > 60000) { try { sessionStorage.setItem('compteur.maj', Date.now()); } catch (e) { return; } I.installer(); } }; /* une seule fois par minute : jamais de boucle */
  navigator.serviceWorker.addEventListener('controllerchange', recharge);
  /* une première installation coupée (application quittée, réseau perdu) est reprise au retour : les fichiers déjà rangés ne sont pas retéléchargés */
  const inscrire = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    if (I.reg === r) return; I.reg = r; prete(); r.addEventListener('updatefound', () => { const w = r.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') prete(); }); });
  }, () => { /* sans hors-connexion, le jeu marche quand même */ });
  const revoir = () => { if (document.hidden) return; if (I.reg && I.reg.active) I.reg.update().catch(() => { }); else inscrire(); };
  I.sansReseau = () => !!(I.reg && I.reg.active);
  if (document.readyState === 'complete') inscrire(); else addEventListener('load', inscrire); document.addEventListener('visibilitychange', revoir); addEventListener('online', revoir);
})();
