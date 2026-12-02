# Scènes

Chaque fichier Markdown dans `content/slides/` associe un `scene` à des `steps` et des `params`. La navigation commence à l’index 0. Chaque appui change un état, puis la slide après son dernier état. Pour obtenir le schéma exact, lire `src/engine/content.ts`.

| Scène | États | Paramètres et déroulé |
| --- | ---: | --- |
| `typewriter` | 3 | Aucun paramètre. Noir, saisie de la phrase, question finale. Signature issue du deck. |
| `film-strip` | 3 | `wheel` et `label` décrivent la manipulation et le visuel. Défilement, repère et lame, coupe. La coupe reste visible si l’on revient d’une étape en arrière dans la même visite. |
| `atoms-bits` | 3 | `captions` pour les deux visuels, `discovery` pour la phrase sous la timeline. Comparaison, déplacement avec duplication, accélération. |
| `buttons-to-flow` | 2 | `buttons` énumère la palette. `conclusion` s’affiche avec les lignes de conversation après la transformation. |
| `image-veil` | 2 | `image` et `alt` pour le photogramme local. `pipeline` sous la deuxième phrase. |
| `backoffice-zones` | zones + 3 | `image`, `alt`, `closed` et `zones`. Chaque zone a une légende et un rectangle relatif au cadre. `labelAt` permet de déplacer la légende guidée. Bloc fermé, apparition de l’image, un appui par zone, conclusion. |
| `context-organism` | longueur de `focus` | `nodes` (libellés), `edges` (paires d’indices) et `focus` (indices parcourus). Les anneaux utilisent la distance dans le graphe. Clic ou activation clavier pour recentrer le réseau. |
| `t-shape` | 2 | `boxes`, `why` et `topics`. Ascension verticale, puis élargissement en T. |
| `accordion-cycle` | 2 | Quatre `phases` nommées, plages initiales des trois premières, valeurs `initial` et `loop`, et `instruction`. Les arcs se règlent en les tirant ou avec les flèches après avoir pris le focus. Le total reste à 100 % et produire reste plus court que finir. |
| `struck-word-ocean` | 3 | Aucun paramètre. Mot barré, densification des points, goutte et question. |
| `cost-curves` | 3 | `axes`, `years`, `curveLabels` et `asymptote`. Les axes précèdent la courbe des médias et son asymptote. La courbe du logiciel et la question arrivent au dernier appui. Les courbes sont qualitatives. |
| `value-network` | 4 | `nodes` pour les cinq mots. Pellicule, réseau, phrase, puis images QR à droite. Chaque lien vient du QR qu’il accompagne. |
| `text` | 1 ou plus | Aucun paramètre. Le texte de chaque état s’affiche au centre. |

Dans une scène qui applique `Accent`, `accent` désigne le texte exact à colorer une fois. Pour les autres scènes, `null` laisse le visuel porter l’accent.

Le réglage de mouvement réduit garde tous les états et interactions. Les révélations sont immédiates, les oscillations s’arrêtent et le réseau prend directement sa nouvelle disposition. L’export PDF utilise ce réglage pour figer les scènes.
