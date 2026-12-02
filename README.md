# Qui décide ?

Présentation web d’Ulrich Fischer pour les ProtoDays 2026, conçue pour la projection en 16:9 et la lecture autonome.

- **Responsable** Ulrich Fischer, Memoways
- **Type** Site statique, version 1.0.0 en préparation
- **Public** Présentateur et salle aux ProtoDays, lecteurs du lien partagé après l’événement
- **Source** [PRD v2](https://app.notion.com/p/42a511682fc381c6b515ef11a22811ba)
- **Cible de production** `https://vibe-presentation.memoways.com`, Coolify Memoways

## Démarrer

Node.js 24 et la version de pnpm inscrite dans `package.json`.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

| Action | Commande ou geste |
| --- | --- |
| Avancer | Flèches droite et bas, espace, Page Down, clic à droite, balayage vers la gauche |
| Reculer | Flèches gauche et haut, Page Up, clic à gauche, balayage vers la droite |
| Première et dernière slide | Home et End |
| Contexte | I ou le bouton i. Échap ferme le panneau |
| Plein écran | F ou le bouton de plein écran. Échap permet d’en sortir |
| Partager une slide | Copier l’URL de la slide, par exemple `/#/7` |

Après le premier chargement en HTTPS ou sur localhost, le service worker précharge la version complète. En secours sur scène, ouvrir `dist-offline/index.html` dans le navigateur. Ce fichier contient les scènes, images et polices. Les liens vers les sites externes nécessitent une connexion.

## Mettre à jour la présentation

- Texte et contexte oral. Éditer le fichier Markdown de la slide dans `content/slides/`. Le champ `steps` porte le texte à l’écran. Dans les scènes à étapes, une chaîne vide indique un changement visuel sans texte supplémentaire.
- Ordre des slides. Modifier `order` dans [deck.json](content/deck.json). L’acte d’une slide vient de son front matter et la liste des slides de chaque acte est calculée au build.
- Ajouter une slide. Dupliquer un fichier avec un nouvel `id`, un nom de fichier identique à cet identifiant et une scène documentée, puis l’ajouter à `order`. La scène `text` accepte autant d’étapes que nécessaire.
- QR codes et aperçu LinkedIn. Éditer `qr` et `openGraph` dans [deck.json](content/deck.json). Déposer les deux QR codes en PNG dans `public/media/` et renseigner leur chemin `media/nom.png` dans `qr[].image`. Le build lit l’URL dans chaque PNG et l’utilise dans la slide et son panneau. Conserver la marge blanche tout autour du code pour faciliter le scan. L’image de partage fournie fait 1200 × 630 px.
- Images AVA. Déposer le photogramme et la capture publique en 16:9 dans `public/media/`. Dans les slides 5 et 6, renseigner `params.image` avec `media/nom.webp`, puis ajuster le texte alternatif. Sur la slide 6, `rect: [x, y, largeur, hauteur]` désigne chaque zone en pourcentage du cadre. `labelAt: [x, y]` place sa légende dans le même repère.
- Styles et animations. Les couleurs et polices sont centralisées dans [tokens.css](src/styles/tokens.css). Les paramètres de chaque scène sont décrits dans [docs/scenes.md](docs/scenes.md).

## Vérifier et exporter

```sh
pnpm check
pnpm build
pnpm build:offline
pnpm exec playwright install chromium
pnpm test
pnpm export:pdf
```

`pnpm check` contrôle le schéma, les médias référencés, les liens, les étapes et les panneaux de 80 à 150 mots. `pnpm check:release` vérifie aussi la présence des médias finaux et des deux images QR, ainsi que la lisibilité de leurs URL. `pnpm preview` sert `dist/`. Le PDF est créé dans `dist-offline/qui-decide.pdf` et prend une page par slide, à la dernière étape. Un Chromium installé ailleurs peut être indiqué par `CHROMIUM_EXECUTABLE`.

Avant la projection, relire les douze panneaux, vérifier la coupe sur la slide 2, parcourir la présentation en plein écran avec la télécommande et scanner les deux QR codes depuis le fond de la salle.

## Livrer sur GitHub et Coolify

Le dépôt cible est dédié à cette présentation sous l’organisation GitHub Memoways. Le flux prévu va de `develop` vers `main` par PR et squash. Pour une mise à jour, vérifier la révision de `origin/main` après fusion.

Dans Coolify, connecter ce dépôt sur `main`, choisir le build pack Dockerfile, puis renseigner la base `/`, le Dockerfile `/Dockerfile`, le port interne `80` et le domaine `https://vibe-presentation.memoways.com`. Faire pointer le DNS vers le serveur ou proxy Coolify. L’image Nginx embarque le build statique et sert les fichiers de version avec le cache adapté. Vérifier la révision dans le journal Coolify, l’accès HTTPS et l’aperçu LinkedIn sur le domaine public. [Documentation Coolify](https://coolify.io/docs/applications/builds/dockerfile)

## État et régénération

Le moteur et les scènes sont disponibles localement. Les médias AVA des slides 5 et 6 sont intégrés à partir des captures fournies le 2 décembre 2026. Les deux images QR finales sont à fournir. La comparaison avec le storyboard HTML v2 a guidé la composition et les étapes. La projection réelle et la mise en ligne restent à vérifier.

Pour régénérer le projet, utiliser le PRD v2 comme spécification, Vite, React, TypeScript et CSS natif comme pile, et les Markdown/YAML et JSON comme contrat de contenu. Conserver un cadre 16:9 adaptable, les douze scènes pilotables par étapes, le contexte superposé, le build statique hors ligne et la configuration Nginx pour Coolify.

Pour la fiche Notion du projet, reprendre le nom « Qui décide ? », le type « Site web », le responsable Ulrich Fischer, la source PRD v2 et l’état « Application locale en préparation ». La révision publiée et la date de mise en ligne seront relevées après la livraison.
