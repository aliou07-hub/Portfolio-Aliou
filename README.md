# Portfolio d'Aliou Garga

Site statique, sans framework ni bibliothèque : `index.html` (projets et devis), `parcours.html` (expériences, certificats, CV), `style.css`, `app.js`.

## Modifier

- Textes : `src/index.src.html`, `src/projects.mjs` et `src/parcours.src.html`. Chaque texte s'écrit `[[français||english]]`.
- Puis : `node src/build.mjs`
- Activités de la démonstration (hôtel, restaurant, immobilier, clinique) : `src/sectors.mjs`
- Polices, toutes libres (SIL OFL) et réduites aux lettres utiles : Anton, Roboto, Libre Baskerville italique, Courier Prime
- `sw.js` garde le site sur le téléphone pour les mauvais réseaux (généré par le build)
- Ajouter un projet : une entrée dans `src/projects.mjs`, plus `img/<id>-d.webp` (ordinateur) et `img/<id>-m.webp` (téléphone). Ajuster le 6 dans `.work{height}` de `style.css`.
