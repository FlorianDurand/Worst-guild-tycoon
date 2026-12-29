# Worst Guild Tycoon : consignes de travail

- Dépôt **public** : jamais de `.env`, clé, jeton ni donnée personnelle. Lancer `node sim/verif.js` avant chaque commit.
- HTML, CSS et JavaScript simples, sans compilation ni dépendance. Les scripts sont chargés dans l'ordre `version`, `pwa`, `engine`, `content`, `stage`, `ui` et partagent leurs constantes globales.
- Le même code sert à l'artefact Claude (essais rapides) et à la PWA (version stable, branche `main`, GitHub Pages). On ne pousse sur `main` que lorsque le propriétaire dit de publier.
- À chaque publication : augmenter `version.js`. Sans ça, les téléphones gardent l'ancienne version. Tout nouveau fichier servi va aussi dans `FILES` de `sw.js`.
- Sauvegarde : `localStorage`, clé `chair-a-canon-1`, objet `S` avec `v:1`. Une mise à jour ne doit jamais casser une partie en cours : tout nouveau champ a une valeur par défaut, voir `migrate` dans `ui.js`.
- Mobile d'abord (390 px) : ne pas surcharger, éviter le défilement, cibles de 44 px.
- Textes affichés via `innerHTML` : tout texte venant du joueur passe par `esc()` ou `textContent`.
- Toute modification de règle ou de prix se vérifie avec `node sim/robots.js`. Cible : environ 25 % de faillites pour le profil `normal`, qui répond au hasard aux incidents.
- Ton : satire d'entreprise, humour sec, phrases courtes, en français.
