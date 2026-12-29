// ---------- INSTALLATION : hors ligne, stockage durable, aide à l'installation ----------
// Dans l'artefact Claude, rien de tout ça n'est possible : on ne fait rien.
{
const ART=!!window.claude||/claude/.test(location.hostname);
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ask=null;
// politique de sécurité : seuls les fichiers du jeu s'exécutent, aucun envoi de données vers l'extérieur
if(!ART){const m=document.createElement('meta');m.httpEquiv='Content-Security-Policy';m.content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'";document.head.append(m)}
window.WGT={
 // ligne d'aide affichée sur l'écran de départ, vide si le jeu est déjà installé
 hint(){if(ART||app)return'';if(ask)return'<button data-a="install">Installer sur ce téléphone</button>';
  return ios?'<small>Pour l’installer : touchez <b>Partager</b>, puis <b>Sur l’écran d’accueil</b>. Vous pourrez jouer hors ligne.</small>':''},
 install(){ask?.prompt();ask=null},
 onChange:null};
addEventListener('beforeinstallprompt',e=>{if(ART)return;e.preventDefault();ask=e;window.WGT.onChange?.()});
if(!ART&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
// demande au système de ne pas effacer les parties tout seul
if(!ART)navigator.storage?.persist?.().catch(()=>{});
}
