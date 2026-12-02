# Qui décide ? — Histoire du projet

> **Porteur** Ulrich Fischer, Memoways · **Début documenté** 2 décembre 2026 · **État** Édition en préparation

## Genèse

### La friction

Le même support doit tenir en plein écran sur scène et se comprendre après l’événement sans la narration orale. Le présentateur doit pouvoir piloter les révélations avec sa télécommande. Le lecteur qui reçoit une URL doit pouvoir ouvrir le contexte au moment où il en a besoin.

### L’intention

Le 2 décembre 2026, le PRD v2 a fixé le déroulé de l’intervention d’Ulrich Fischer aux ProtoDays. Le fil passe de gestes visibles, comme couper la pellicule, à des choix plus difficiles à voir, comme préparer le contexte d’une IA. Les interactions servent ce récit et donnent au public une trace à consulter après la projection.

### Vision initiale et personnes visées

Un diaporama web 16:9 en français avec 12 slides, un panneau de lecture par slide et une copie de secours hors ligne. En salle, Ulrich Fischer déclenche chaque étape. À distance, le lecteur choisit son rythme et peut partager une slide précise.

### Outils

| Outil | Usage |
| --- | --- |
| Notion et storyboard HTML | PRD, contenu et maquettes de référence |
| Codex | Implémentation, documentation et vérification |
| Vite, React et TypeScript | Build statique et moteur du diaporama |
| Playwright et Chromium | Tests de parcours, contrôle du hors-ligne et export PDF |

## Chronique des fonctionnalités

### 2026-12-02 — Première version de la présentation

Les douze scènes ont été réparties en quatre actes. Le moteur gère les étapes et les liens directs. Les fichiers de contenu portent les paroles à l’écran et le contexte de lecture. Les scènes reprennent les gestes du récit, de la coupe d’une bande 16 mm au déplacement des phases d’un cycle de production. L’édition locale peut être relue avant la configuration des destinations QR.

Les deux captures fournies par Ulrich ont été intégrées à la slide 5 et à la slide 6. Le photogramme a été recadré pour laisser la question en texte HTML. Sur la capture du back-office, chaque surlignage montre un onglet réel.

### 2026-12-02 — Intégration du storyboard HTML

L’export v2 fourni par Ulrich a servi à reprendre le cadrage de l’ouverture, les compositions des scènes et la progression des courbes. Les images des QR codes seront reprises telles quelles dans la composition finale. Le lien cliquable est extrait de l’image afin que le scan et le clic mènent au même endroit.

### 2026-12-02 — Documentation Memoways

Les trois documents du dépôt ont été complétés à partir des modèles Memoways. Le README rassemble l’installation, les commandes et le déploiement. Le journal garde la chronologie des changements et cette histoire conserve les décisions et leurs preuves.

## Pivots et incidents

### 2026-12-02 — Le rechargement hors ligne

Un premier contrôle a révélé un écart au rechargement après coupure réseau. La correction du cache a permis de conserver le rendu, puis le parcours a été vérifié dans Chromium, avec le photogramme AVA chargé hors ligne.

### 2026-12-02 — Les QR codes deviennent des médias éditoriaux

Le premier build générait un QR à partir d’une URL configurée. Ulrich a précisé qu’il fournirait les images. La dernière slide accepte maintenant les PNG fournis, et le build en décode la destination une fois pour l’affichage cliquable et le panneau de contexte.

## Point d’étape

La révision fonctionnelle `650d452` donne un diaporama complet à parcourir localement. Les 14 tests Playwright passent et le PDF de secours contient 12 pages. Les QR de test vérifient le mécanisme. Les deux images finales et l’essai en salle restent ouverts. Aucun score subjectif ni temps total n’a été recueilli.

## Enseignements réutilisables

- Faire fonctionner le même support sur scène et en ligne implique de séparer la narration visible des explications de lecture.
- Tester le hors-ligne en coupant la connexion et en rechargeant une slide permet de vérifier le cache réellement utilisé.
- Dériver le lien du QR affiché évite que le clic et le scan conduisent à deux destinations différentes.

## Artefacts et sources

| Date | Source | Utilité |
| --- | --- | --- |
| 2026-12-02 | [PRD v2](https://app.notion.com/p/42a511682fc381c6b515ef11a22811ba) | Récit, contrat visuel et exigences |
| 2026-12-02 | Storyboard HTML v2 fourni par Ulrich | Référence des compositions et des étapes |
| 2026-12-02 | [Catalogue des scènes](docs/scenes.md) | Paramètres, états et interaction |
| 2026-12-02 | [README](README.md) | Commandes pour régénérer le HTML autonome et le PDF |

## Matière pour le récit

La coupe de la pellicule rend tangible le premier basculement. Le réseau qui se recompose à chaque sélection et le cycle que l’on peut ajuster donnent ensuite deux façons de manipuler les idées présentées. Le retour de la pellicule avant les mots de clôture relie les quatre actes.

## Prompt de synthèse

```text
À partir de l’histoire documentée de « Qui décide ? », écris un récit
factuel pour les lecteurs de Memoways. Pars du double usage, projection
et lecture autonome. Raconte le passage du storyboard à un support
pilotable, puis les ajustements du hors-ligne et des QR. Distingue les
faits vérifiés des retours encore à recueillir en salle. Termine par
les enseignements transférables et indique les sources utilisées.
```

## Points ouverts

| Sujet | Impact | Vérification attendue |
| --- | --- | --- |
| Deux images QR définitives | Les destinations de l’édition finale restent en attente | Intégration des PNG, contrôle de sortie et scan en salle |
| Projection réelle | La lisibilité et la télécommande restent à éprouver dans les conditions de l’événement | Parcours complet, projection 16:9 et scan depuis le fond de la salle |
| Publication Coolify | Le domaine est la cible de diffusion | Vérifier le SHA déployé et l’accès HTTPS |

## Contrat de session

Avant une évolution, relever la branche, l’état du checkout et les limites ouvertes. À la clôture, consigner les changements et leurs preuves. Distinguer l’état local, la révision GitHub et la publication vérifiée.
