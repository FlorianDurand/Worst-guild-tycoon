# Worst Guild Tycoon

Jeu de gestion satirique, jouable hors ligne sur téléphone (PWA). Vous dirigez la pire guilde d'aventuriers du royaume. Les héros sont une ressource renouvelable.

Aucune compilation, aucune dépendance, aucun serveur, aucune donnée envoyée : les parties restent sur l'appareil.

| Fichier | Rôle |
|---|---|
| `engine.js` | règles et équilibrage, sans accès à la page |
| `content.js` | quêtes, incidents, actualités, événements, avis |
| `stage.js` | personnages et mission animée |
| `ui.js`, `style.css` | écrans |
| `pwa.js`, `sw.js`, `manifest.webmanifest` | installation et mode hors ligne |
| `version.js` | numéro de version, à augmenter à chaque publication |
| `sim/robots.js` | parties simulées, pour l'équilibrage |
| `sim/verif.js` | contrôle avant publication |

```
node sim/verif.js
node sim/robots.js 500
```
