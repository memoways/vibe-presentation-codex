# Qui décide ?

> Diaporama web d’Ulrich Fischer pour présenter son intervention aux ProtoDays 2026, sur scène et en lecture autonome.
>
> **Type** Site web statique · **État** En cours de construction · **Version** 1.0.0 en préparation · **Vérifié le** 2 décembre 2026 · **Version fonctionnelle analysée** `650d452`

## 1. Fiche d’identité

| Élément | Valeur |
| --- | --- |
| Nom | Qui décide ? |
| Responsable | Ulrich Fischer, Memoways |
| Usage | Projection au format 16:9 et lecture autonome avec contexte |
| Public | Présentateur, public en salle et lecteurs du lien partagé |
| Création | Développement assisté par Codex, à partir du PRD v2 et du storyboard HTML fourni par Ulrich Fischer |
| Dépôt | [memoways/vibe-presentation-codex](https://github.com/memoways/vibe-presentation-codex) |
| Cible de production | `https://vibe-presentation.memoways.com`, sur Coolify Memoways |
| Date de mise en ligne | À confirmer après vérification du déploiement |

## 2. Vue d’ensemble produit

Le même support accompagne l’intervention sur le prototypage aux ProtoDays 2026 et donne ensuite au lecteur les explications qui étaient dites à l’oral. En salle, le présentateur déclenche les 38 étapes des 12 slides. En ligne, le lecteur suit la présentation à son rythme et ouvre un panneau de contexte par slide.

Le récit suit quatre actes. Le montage passe de la pellicule aux bits, l’exemple d’AVA montre la fabrication d’un outil de production, le contexte devient un levier de maîtrise, puis la fin ouvre la discussion sur les chaînes de valeur. Le dernier écran est prévu pour deux QR codes, vers AVA et Memoways.

## 3. Sources de vérité et liens

| Source | Rôle |
| --- | --- |
| [PRD v2](https://app.notion.com/p/42a511682fc381c6b515ef11a22811ba) | Spécification fonctionnelle validée |
| [Tâche ProtoDays](https://app.notion.com/p/f9a511682fc3828a95f0810e8d9e7e70) | Contexte de l’intervention et éléments à fournir |
| Storyboard HTML v2 fourni le 2 décembre 2026 | Référence des compositions, des interactions et des étapes |
| [Dépôt GitHub](https://github.com/memoways/vibe-presentation-codex) | Versions du code et du contenu |
| [Contrat des agents](AGENTS.md), [scènes](docs/scenes.md), [journal](CHANGELOG.md) et [histoire](STORY.md) | Conventions de contribution, contrat des scènes et décisions datées |

Pour vérifier un comportement existant, privilégier le code, le build et les tests de la révision concernée. Utiliser le PRD pour vérifier l’intention de départ et les exigences encore ouvertes.

## 4. Utilisateurs, parcours et expérience

| Action | Commande ou geste |
| --- | --- |
| Avancer d’une étape | Flèches droite et bas, espace, Page Down, clic à droite, balayage vers la gauche |
| Reculer d’une étape | Flèches gauche et haut, Page Up, clic à gauche, balayage vers la droite |
| Aller au début ou à la fin | Home et End |
| Afficher le contexte | I ou le bouton i. Échap ferme le panneau |
| Passer en plein écran | F ou le bouton de plein écran. Échap permet d’en sortir |
| Partager une slide | Copier son URL, par exemple `/#/7` |

Le plein écran privilégie la projection. Le cadre conserve sa proportion sur ordinateur et mobile. Les contrôles se masquent au repos, le panneau se superpose au cadre et le navigateur peut réduire les animations via `prefers-reduced-motion`. Newsreader et Source Sans 3 sont embarquées dans le build.

En secours sur scène, ouvrir `dist-offline/index.html` dans un navigateur. Le HTML embarque les scènes, images et polices. Les destinations externes nécessitent une connexion.

## 5. Fonctionnalités et règles métier

| Fonction | Comportement |
| --- | --- |
| Navigation par étapes | Un appui avance dans la scène avant de passer à la suivante. Un retour traverse les étapes en sens inverse. |
| Liens et contexte | Le fragment identifie la slide. Un lien direct ouvre sa première étape. Le choix du panneau est mémorisé pour la session de lecture. |
| Graphique des phases | Ajustable au clavier et à la souris. Le total reste à 100 % et la part de production reste inférieure à celle des finitions. |
| QR codes | Chaque image fournie est affichée à côté du récit final. Le lien cliquable provient du code lu dans cette même image. |
| Hors ligne | Le service worker met en cache le build web. Le projet produit aussi un HTML autonome et un export PDF. |

Le public accède au diaporama par son URL. La modification du contenu passe par le dépôt et ses droits de contribution.

## 6. Données, entrées et sorties

- [`content/deck.json`](content/deck.json) contient les métadonnées, l’ordre des slides, les actes et les emplacements d’images QR.
- `content/slides/` contient une fiche Markdown par slide. Son front matter YAML définit la scène, les étapes et les paramètres. Le corps contient le contexte de lecture.
- `public/media/` accueille les médias approuvés. La destination HTTP ou HTTPS d’un QR est décodée au build. Remplacer un QR implique de mettre à jour son PNG et, si son nom change, sa référence.
- Les sorties sont le site statique `dist/`, le HTML autonome `dist-offline/index.html` et le PDF `dist-offline/qui-decide.pdf`.

Le diaporama utilise le stockage de session pour l’état du panneau et le cache du navigateur pour le mode hors ligne. Son fonctionnement est statique, sans comptes, collecte de formulaires ni base de données.

## 7. Architecture et carte du code

| Emplacement | Responsabilité |
| --- | --- |
| [`vite.config.ts`](vite.config.ts) et [`scripts/content.ts`](scripts/content.ts) | Lecture et validation du contenu, métadonnées sociales, média autonome et décodage QR |
| `src/engine/` | Cadre, navigation, contexte, plein écran et mode impression |
| `src/scenes/` | Scènes visuelles et interactions |
| [`src/styles/tokens.css`](src/styles/tokens.css) | Couleurs, polices, espacements et durées |
| `scripts/` | Contrôles, cache du build web et export de secours |
| [`Dockerfile`](Dockerfile) et [`deploy/nginx.conf`](deploy/nginx.conf) | Build statique et service Nginx |

Vite charge le contenu validé au build. React et TypeScript pilotent les scènes côté client. Markdown et YAML séparent la matière éditoriale de sa présentation. Zod vérifie les schémas de contenu. Les médias et polices sont servis avec l’application. Nginx sert le build sur le port interne 80.

## 8. Installation, configuration et commandes

Node.js 24 ou ultérieur et la version de pnpm déclarée dans [package.json](package.json) sont requis. Le site web fonctionne sans variable d’environnement.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

| Commande | Effet |
| --- | --- |
| `pnpm check` | Valider le contenu et les types |
| `pnpm check:release` | Vérifier aussi la présence des médias et les deux images QR finales |
| `pnpm build` | Produire le site statique |
| `pnpm preview` | Servir `dist/` localement |
| `pnpm build:offline` | Produire le fichier HTML autonome |
| `pnpm test` | Tester les deux builds avec Playwright |
| `pnpm export:pdf` | Exporter un PDF de 12 pages à partir du HTML autonome |

### Mettre à jour la présentation

- Modifier le texte ou le contexte dans la fiche de la slide. Dans `steps`, une chaîne vide indique un changement visuel sans nouveau texte.
- Modifier `order` dans `content/deck.json` pour changer l’ordre. Pour ajouter une slide, créer une fiche avec un identifiant unique, indiquer son acte et choisir une scène documentée.
- Déposer les deux QR codes en PNG avec leur marge blanche dans `public/media/`. Renseigner `qr[].image` avec `media/nom.png` et conserver les libellés AVA et Memoways.
- Renseigner `params.image` et le texte alternatif pour les slides 5 et 6. Sur la slide 6, `rect` décrit la zone en pourcentage du cadre et `labelAt` situe sa légende.
- Mettre à jour `openGraph` et l’image de partage si nécessaire. L’image fournie fait 1200 × 630 px. Consulter [docs/scenes.md](docs/scenes.md) pour les paramètres des scènes.

## 9. Tests, qualité et preuves

Pour un changement fonctionnel, exécuter `pnpm check`, `pnpm build` et `pnpm build:offline` avant `pnpm test`. Installer le navigateur avec `pnpm exec playwright install chromium` ou indiquer un Chromium local via `CHROMIUM_EXECUTABLE`.

Sur la révision fonctionnelle `650d452`, les deux builds et les **14 tests Playwright** ont réussi. Ils couvrent les formats 1920 × 1080 et 1366 × 768, deux formats mobiles, la navigation, le contexte, le réseau interactif, le cycle, le hors-ligne et la dernière slide. Un essai isolé avec deux PNG de test, dont un transparent, a validé le décodage et les liens.

Avant la projection, relire les 12 panneaux, vérifier la coupe sur la slide 2, parcourir le diaporama en plein écran avec la télécommande, puis scanner les deux QR réels depuis le fond de la salle.

## 10. Déploiement et exploitation

Le dépôt permanent est `memoways/vibe-presentation-codex`. Le flux de livraison passe par `develop`, une PR vers `main`, puis une fusion en squash. Vérifier après fusion le SHA et le contenu de `origin/main` et synchroniser le checkout local.

| Réglage Coolify | Valeur |
| --- | --- |
| Source | Dépôt Memoways accessible à la GitHub App de Coolify |
| Branche | `main` |
| Build Pack | Dockerfile |
| Base Directory | `/` |
| Dockerfile Location | `/Dockerfile` |
| Port interne | `80` |
| Domaine de production | `https://vibe-presentation.memoways.com` |

Faire pointer le DNS vers le serveur qui héberge le service. Après le déploiement, vérifier séparément le SHA dans le journal Coolify, le domaine en HTTPS et l’aperçu social. [Documentation Coolify](https://coolify.io/docs/applications/builds/dockerfile)

## 11. État actuel, limites et suite

Le diaporama, ses deux médias AVA, ses builds et son export PDF sont vérifiés localement. Les emplacements des QR codes sont prêts. Les deux images définitives restent à recevoir et la vérification en salle reste à faire. La mise en ligne sera relevée séparément après vérification.

## 12. Enseignements, obstacles et métriques

- Le contrôle du cache avec Chromium a révélé un écart lié à l’en-tête `Vary`. Le test hors ligne recharge le site et décode le photogramme à partir du cache.
- Décoder chaque image QR pendant le build garde le scan et le clic sur la même destination et détecte un PNG illisible avant publication.
- Les mesures vérifiées portent sur la couverture du prototype, avec 12 slides, 38 étapes et 14 tests de navigateur. Le temps total et le coût en jetons restent à confirmer.

## 13. Prompt de régénération

> Version 1.0 · Alignée sur la version fonctionnelle `650d452` · 2 décembre 2026

```text
Crée « Qui décide ? », un diaporama web statique en français pour une intervention
sur le prototypage. Le présentateur avance par étapes au clavier ou à la
télécommande sur un écran 16:9. Le lecteur autonome peut ouvrir un panneau
de contexte de 80 à 150 mots par slide et partager son URL directe.

Utilise Vite, React, TypeScript et CSS natif, avec Node.js 24 et pnpm. Adopte
un fond #08090c, un texte #f7f7f7, un rouge #ca3b33 réservé à une idée
par scène, Newsreader pour les titres et Source Sans 3 pour les légendes.

Organise les 12 scènes en quatre actes :
1. Des atomes aux bits. Question tapée à l’écran, coupe d’une pellicule
   16 mm double perforation, comparaison avec la timeline, passage des
   boutons au flux de conversation.
2. Fabriquer son outil. Question sur les personnages d’un film et apparition
   de « Narration émergente », puis capture du back-office avec quatre
   zones reliées qui se découvrent successivement.
3. La maîtrise est dans le contexte. Réseau recentrable à la souris et au
   clavier, diagramme en T sur le « pourquoi », cycle ajustable de cadrage,
   production, finition et diffusion. Le total reste 100 % et la production
   reste inférieure aux finitions.
4. Où est la valeur ? Mot « slop » barré puis océan de points, courbe des
   médias puis du logiciel autour d’une asymptote, enfin réseau de valeurs
   et deux images QR, AVA et Memoways.

Représente l’ordre et les métadonnées en JSON. Utilise des fichiers Markdown
avec front matter YAML pour les scènes, paramètres, étapes et contextes.
Valide les schémas et les médias au build. Utilise les photos et les QR
approuvés quand on te les fournit. Lis l’URL de chaque QR depuis son PNG,
vérifie qu’il s’agit d’un lien HTTP(S) et affiche un état d’attente si
l’image manque. Distingue la validation d’un aperçu du contrôle de sortie
qui requiert les deux images finales.

Prends en charge la navigation clavier, le clic et le balayage, le plein
écran, le contexte superposé, le masquage des contrôles à l’arrêt et le
mouvement réduit. Garde le cadre 16:9 sur ordinateur et mobile. Valide les
liens directs, les invariants du cycle, le rechargement hors ligne et les
liens QR avec Playwright. Le diaporama fonctionne côté client sans compte
ni base de données.

Livre un build statique avec cache hors ligne, une copie HTML autonome,
un export PDF d’une page par slide et un Dockerfile multi-étapes pour
Nginx sur le port interne 80. Le domaine de production prévu est
vibe-presentation.memoways.com sur Coolify. Documente l’état local,
la révision GitHub et ce qui a été vérifié sur le domaine.
```

## 14. Synchronisation vers Notion — Applications générées

Propriétés vérifiées à reprendre lors d’une synchronisation explicite de la fiche. Résoudre les relations Notion avant envoi.

<!-- NOTION_SYNC_START -->

```yaml
"Titre de l'app": "Qui décide ?"
"Description": "Diaporama web au format 16:9 pour les ProtoDays 2026. Il sert à la projection avec une télécommande et à la lecture autonome grâce à un panneau de contexte pour chaque slide."
"Type": "Site web"
"État": "En cours de construction"
"Repo Github": "https://github.com/memoways/vibe-presentation-codex"
"PRDs pour applications et démonstrateurs":
  - "https://app.notion.com/p/42a511682fc381c6b515ef11a22811ba"
"Tâches liées":
  - "https://app.notion.com/p/f9a511682fc3828a95f0810e8d9e7e70"
"Metrics clés": "12 slides, 38 étapes et 14 tests Playwright validés sur la révision fonctionnelle 650d452."
"Learnings": "Le lien cliquable peut être dérivé de l’image QR fournie, afin de correspondre au scan. Le cache hors ligne mérite un test de rechargement après coupure."
```

<!-- NOTION_SYNC_END -->

## 15. Journal des évolutions de la mémoire

### 2026-12-02 — Documentation de la version fonctionnelle `650d452`

- Documentation structurée selon les modèles Memoways et cible GitHub précisée.
- Prompt de régénération et bloc de synchronisation Notion complétés d’après le contenu et le code.
- Preuves de validation reprises du lot fonctionnel. État de la projection et de la mise en ligne à relever séparément.

## 16. Maintenance de ce README

Mettre à jour le README lors d’une évolution significative du produit, du contenu, des commandes ou de la publication. Mettre à jour le prompt et le bloc Notion quand les faits correspondants changent. Ajouter les évolutions au journal et conserver les entrées déjà datées.
