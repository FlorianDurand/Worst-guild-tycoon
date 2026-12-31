# Worst Guild Tycoon : consignes de travail

- Dépôt **public** : jamais de `.env`, clé, jeton ni donnée personnelle. Lancer `node sim/verif.js` avant chaque commit.
- HTML, CSS et JavaScript simples, sans compilation ni dépendance. Les scripts sont chargés dans l'ordre `version`, `pwa`, `engine`, `content`, `stage`, `ui` et partagent leurs constantes globales.
- Le même code sert à l'artefact Claude (essais rapides) et à la PWA (version stable, branche `main`, GitHub Pages). On ne pousse sur `main` que lorsque le propriétaire dit de publier.
- À chaque publication : augmenter `version.js`. Sans ça, les téléphones gardent l'ancienne version. Tout nouveau fichier servi va aussi dans `FILES` de `sw.js`.
- Sauvegarde : `localStorage`, clé `chair-a-canon-1`, objet `S` avec `v:1`. Une mise à jour ne doit jamais casser une partie en cours : tout nouveau champ a une valeur par défaut, voir `migrate` dans `ui.js`.
- Mobile d'abord (390 px) : ne pas surcharger, éviter le défilement, cibles de 44 px.
- Textes affichés via `innerHTML` : tout texte venant du joueur passe par `esc()` ou `textContent`.
- Toute modification de règle ou de prix se vérifie avec `node sim/robots.js`. Cible : environ 25 % de faillites pour le profil `normal` avec `{ev:1}` (bons choix aux incidents), et moins de 10 % pour `expert`.
- Le journal `S.log` (voir `logw` dans `engine.js`) permet de relire une partie à partir de son code de transfert.
- Ton : satire d'entreprise, humour sec, phrases courtes, en français.
- Bourse (niveau 3) : état dans `S.ipo`, `null` avant l'entrée en bourse. Toute semaine s'ouvre par `openWeek`, qui passe d'abord par l'assemblée (`board`). Le score `value` est multiplié par la part du joueur. Tester aussi les robots avec `{max:2}`.
