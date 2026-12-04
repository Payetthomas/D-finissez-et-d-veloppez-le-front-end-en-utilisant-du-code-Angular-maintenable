# Architecture — Télésport (pages « Jeux Olympiques »)

Application Angular 18 (NgModule) qui affiche les performances des pays aux Jeux olympiques : un dashboard (camembert des médailles par pays) et une page de détail par pays (indicateurs + courbe d'évolution).

## Sommaire

1. [Arborescence](#arborescence)
2. [Composants et rôles](#composants-et-rôles)
3. [Le service `DataService`](#le-service-dataservice)
4. [Flux des données](#flux-des-données)
5. [Patterns utilisés](#patterns-utilisés)
6. [Décisions](#décisions)
7. [Intégrer un vrai back-end](#intégrer-un-vrai-back-end)

## Arborescence

```
src/app/
├── components/            Composants réutilisables (présentation, « dumb »)
│   ├── header/            Titre de page + liste d'indicateurs
│   ├── medals-pie-chart/  Camembert des médailles par pays (Chart.js)
│   └── medals-line-chart/ Courbe des médailles par édition (Chart.js)
├── pages/                 Pages reliées à une route (conteneurs, « smart »)
│   ├── dashboard/         Route `/`
│   ├── country-detail/    Route `/country/:id`
│   └── not-found/         Route `/not-found` et toute URL inconnue (`**`)
├── services/
│   └── data.service.ts    Seul point d'accès aux données + calculs métier
├── models/                Interfaces TypeScript (aucun `any`)
│   ├── olympic.model.ts          Pays + participations (forme du JSON)
│   ├── participation.model.ts    Une édition des JO pour un pays
│   ├── indicator.model.ts        Un indicateur du header (libellé + valeur)
│   └── country-summary.model.ts  Un pays et son total de médailles
├── app-routing.module.ts
└── app.module.ts
```

## Composants et rôles

### Pages (smart)

| Page | Route | Rôle |
|---|---|---|
| `DashboardComponent` | `/` | Lit les pays dans le service, calcule avec `computed()` les indicateurs (nombre de pays, nombre de JO), affiche le camembert et la liste des pays, navigue vers `/country/:id` au clic |
| `CountryDetailComponent` | `/country/:id` | Lit l'id avec `ActivatedRoute`, trouve le pays dans le signal du service (`computed()`), affiche 3 indicateurs, la courbe et le tableau des participations ; un `effect()` redirige vers `/not-found` si, une fois les données chargées, le pays n'existe pas |
| `NotFoundComponent` | `/not-found`, `**` | Message clair et bouton de retour au dashboard |

Chaque page gère trois états : chargement, données vides et erreur (message compréhensible, jamais technique).

### Composants réutilisables (dumb)

| Composant | Entrées (`input()`) | Sortie (`output()`) | Rôle |
|---|---|---|---|
| `HeaderComponent` | `title`, `indicators` | — | Affiche le titre (`<h1>`) et itère sur les indicateurs |
| `MedalsPieChartComponent` | `labels`, `values` | `countrySelected` (index) | Dessine le camembert, signale le pays cliqué |
| `MedalsLineChartComponent` | `years`, `medals` | — | Dessine la courbe d'évolution |

Ces composants n'injectent aucun service : ils affichent ce qu'on leur donne. Les graphiques sont détruits dans `ngOnDestroy` et décrivent leurs données aux lecteurs d'écran (`aria-label` calculé avec `computed()`).

## Le service `DataService`

`DataService` (`providedIn: 'root'`) est le **seul** endroit qui connaît la source des données (`assets/mock/olympic.json`). Il garde les données dans des **signals**, chargés **une seule fois** pour toute l'application.

| Membre | Type | Rôle |
|---|---|---|
| `olympics` | `Signal<Olympic[]>` (lecture seule) | la liste des pays, vide tant que rien n'est chargé |
| `status` | `Signal<LoadingStatus>` (lecture seule) | `'loading'`, `'loaded'` ou `'error'` |
| `load()` | `void` | lance **la** requête HTTP et remplit les deux signals ; appelé une fois par `AppComponent` au démarrage, et par le bouton « Try again » |
| `getTotalMedals(olympic)` | `number` | total des médailles d'un pays |
| `getTotalAthletes(olympic)` | `number` | total des athlètes d'un pays |
| `getNumberOfJOs(olympics)` | `number` | nombre d'éditions distinctes |

Les signals modifiables (`olympicsState`, `statusState`) sont **privés** : seul le service peut les changer (`.set()`). Les pages lisent les versions `asReadonly()`.

## Flux des données

```
AppComponent (démarrage)  ──▶  dataService.load()   (une seule requête HTTP)
                                     │
assets/mock/olympic.json   (demain : API REST)
                                     │
                                     ▼
DataService                signals olympics() et status()
        │  lecture des signals
        ▼
Pages (smart)              computed() : résumés, indicateurs, pays affiché
        │  input()                         ▲ output()
        ▼                                  │
Composants (dumb)          affichent, signalent les clics
```

Les pages ne s'abonnent à rien : elles **lisent** les signals du service et en dérivent leurs données avec `computed()`. Naviguer entre les pages ne déclenche **aucune nouvelle requête**. Les données descendent des pages vers les composants (`input()`), les événements remontent des composants vers les pages (`output()`).

## Patterns utilisés

| Pattern | Où | Bénéfice |
|---|---|---|
| Singleton | `DataService` (`providedIn: 'root'`) | une seule instance, une seule source de données |
| Observer | signals (`computed`, `effect`) et `Observable` RxJS dans le service | les pages réagissent automatiquement à l'arrivée des données, sans savoir d'où elles viennent |
| Séparation composant / service | pages ↔ `DataService` | les pages ne connaissent ni l'URL ni `HttpClient` |
| Smart / dumb (conteneur / présentation) | `pages/` ↔ `components/` | composants réutilisables et faciles à tester |
| Injection de dépendances | constructeurs | dépendances fournies par Angular, remplaçables dans les tests |

## Décisions

- **Signals partout** : `input()`, `output()`, `viewChild.required()` dans les composants ; `signal()` dans le service ; `computed()` et `effect()` dans les pages. API recommandée depuis Angular 17 ; `viewChild.required` remplace l'assertion `!`.
- **Un seul appel pour les données** : `AppComponent` appelle `load()` au démarrage ; les pages lisent le signal, sans nouvelle requête à chaque navigation.
- **Route `/country/:id`** plutôt que par nom : URL stables ; un id inconnu ou non numérique redirige vers `/not-found`.
- **Graphiques créés une fois les données arrivées** (`@if` / `@else` sur `status()`), et détruits dans `ngOnDestroy`.
- **Redirection seulement après le chargement** : l'`effect()` de la page détail attend `status() === 'loaded'` avant de conclure qu'un pays n'existe pas.
- **Responsive** : grille CSS 12 colonnes (≥ 1200px, contenus côte à côte), 8 colonnes (768–1199px, graphique pleine largeur), 4 colonnes (≤ 767px, pile verticale).
- **Accessibilité** : un `<h1>` par page, `aria-label` sur les graphiques, liste de pays et tableau utilisables au clavier, focus visible, contrastes AA.

## Intégrer un vrai back-end

Remplacer `olympicUrl` dans `DataService` par l'endpoint de l'API — `load()` reste appelé une seule fois (idéalement via `environment.ts`). Si l'API renvoie la même forme que les interfaces de `models/`, **aucune page ni aucun composant ne change** : les interfaces servent de contrat entre le front-end et l'API. Si la forme diffère, l'adaptation se fait dans le service (avec un `map` RxJS), jamais dans les composants.
