# Qui décide ?

Diaporama web statique pour les ProtoDays 2026. Lire le [README](README.md) pour les commandes, les sources et Coolify.

- Contenu. Modifier uniquement `content/deck.json` et les Markdown de `content/slides/` pour un changement éditorial. Placer les images approuvées dans `public/media/`, puis les référencer depuis le contenu.
- Scènes. Les textes affichés et les légendes viennent du contenu. Pour créer ou adapter une scène, lire [docs/scenes.md](docs/scenes.md), modifier son schéma et documenter ses étapes et son comportement en mouvement réduit.
- Moteur. `src/engine/` gère le cadre, la navigation, les URL, le panneau de contexte et le plein écran.
- Contrôles. Exécuter `pnpm check`, `pnpm build`, `pnpm build:offline` et `pnpm test`. Vérifier les médias et QR de l’édition publique avec `pnpm check:release`.
- Livraison. Vérifier le dépôt distant dédié à cette présentation. Suivre `develop` → PR → squash sur `main`, puis vérifier le SHA sur `origin/main`. Vérifier séparément le déploiement Coolify quand il est demandé. Une demande locale explicite conserve le lot en local.
- Journal. Ajouter une entrée dans `CHANGELOG.md` et `STORY.md` pour une évolution significative. Préserver les entrées existantes.
