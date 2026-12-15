# 1. Résumeur de texte intelligent

> Collez un texte, obtenez instantanément un résumé, des mots-clés et un titre — et retrouvez tout votre historique.

[![CI](https://github.com/adariori/resumeur/actions/workflows/ci.yml/badge.svg)](https://github.com/adariori/resumeur/actions)

## Objectif

Permettre à un utilisateur de **coller un texte** (article, note, compte rendu…) et d'obtenir
automatiquement :

- un **résumé** clair et concis,
- une liste de **mots-clés**,
- un **titre** proposé.

Chaque génération est **enregistrée** afin de constituer un **historique** consultable,
propre à chaque utilisateur.

## Fonctionnalités

- 🔐 **Authentification** par token (Sanctum) : inscription, connexion, déconnexion, profil.
- ✍️ **Formulaire de résumé** : zone de texte avec **compteur de caractères** en direct.
- 🤖 **Génération par IA** : appel à un fournisseur (Gemini ou Groq) qui renvoie un JSON
  structuré `{ title, summary, keywords }`. Un **moteur hors-ligne** (`local`) est actif par
  défaut : aucune clé API ni réseau requis pour faire tourner le projet.
- 📚 **Historique paginé** : liste des résumés passés, avec détail et suppression.
- 🧱 **États soignés** : chargement, erreur IA, texte trop long / trop court.
- 👤 **Isolation des données** : un utilisateur ne voit ni ne modifie que ses propres résumés.
- 🚦 **Rate limiting IA** : `throttle:10,1` (10 requêtes par minute) sur les routes de génération.
- ✅ **Tests automatisés** (Pest) + **intégration continue** (GitHub Actions).

## Stack technique

| Couche          | Technologies                                             |
| --------------- | -------------------------------------------------------- |
| Frontend        | React (Vite), React Router, Tailwind CSS                 |
| Backend         | Laravel 12, Sanctum (mode token), Pest                   |
| Base de données | PostgreSQL                                               |
| IA              | `local` (hors-ligne, par défaut), Gemini ou Groq (via `AiService`, abstrait) |
| CI/CD           | GitHub Actions (Pest, Pint, TypeScript)                  |
| Hébergement     | Prévu : Vercel (front) · Render (back) · Neon/Supabase (DB) |

## Architecture

Séparation nette **front / back**. Le backend expose une **API REST JSON** consommée par le
SPA React. Principe directeur : **controllers minces, logique métier dans les Services**.

### Backend (Laravel)

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/   # Controllers fins (Auth, Summary)
│   │   ├── Requests/          # Form Requests (validation)
│   │   └── Resources/         # API Resources (transformation JSON)
│   ├── Models/                # Eloquent (User, Summary)
│   ├── Policies/              # Autorisations (SummaryPolicy)
│   └── Services/              # Logique métier (SummaryService, AiService)
├── database/
│   ├── migrations/            # Schéma (users, summaries, tokens…)
│   ├── factories/             # Factories pour les tests
│   └── seeders/               # Données de démo
├── routes/api.php             # Routes de l'API
└── tests/{Feature,Unit}/      # Tests Pest
```

Le **controller** valide (via un Form Request), délègue au **service**, puis renvoie une
**Resource**. Aucune logique métier ni appel HTTP externe dans le controller.

- `SummaryService` : orchestre le flux (validation métier, appel IA, parsing, persistance).
- `AiService` : **isole le fournisseur IA** (Gemini/Groq) derrière une méthode unique
  `summarize(string $text)`. Changer de fournisseur ne touche aucun autre code.

### Frontend (React)

```
frontend/
├── src/
│   ├── api/         # Client HTTP (fetch/axios) + endpoints
│   ├── components/  # Composants réutilisables
│   ├── context/     # AuthContext (token, user, login/logout)
│   ├── hooks/       # Hooks personnalisés (useAuth, useSummarize, useHistory…)
│   ├── pages/       # Login, Register, Home, History, Détail
│   ├── routes/      # Définition du Router + routes protégées
│   └── main.tsx     # Point d'entrée
```

Le token Sanctum est stocké côté client et injecté dans chaque requête via l'en-tête
`Authorization: Bearer <token>`. Les routes protégées redirigent vers `/login` si aucun
token n'est présent.

## Modèle de données

Table **`summaries`** :

| Colonne         | Type      | Détails                                    |
| --------------- | --------- | ------------------------------------------ |
| `id`            | bigint    | Clé primaire, auto-incrémentée             |
| `user_id`       | bigint    | FK → `users.id` (index, cascade)           |
| `title`         | string    | Titre proposé par l'IA                     |
| `original_text` | text      | Texte source collé par l'utilisateur       |
| `summary`       | text      | Résumé généré par l'IA                     |
| `keywords`      | json      | Tableau de mots-clés                       |
| `created_at`    | timestamp | Date de création                           |

Relation : `User hasMany Summary` · `Summary belongsTo User`.

## Endpoints de l'API

### Authentification (Sanctum, mode token)

| Méthode | Route                 | Description                              | Auth           |
| ------- | --------------------- | ---------------------------------------- | -------------- |
| POST    | `/api/auth/register`  | Inscription, renvoie un token            | Non            |
| POST    | `/api/auth/login`     | Connexion, renvoie un token              | Non            |
| POST    | `/api/auth/logout`    | Révoque le token courant                 | `auth:sanctum` |
| GET     | `/api/user`           | Profil de l'utilisateur connecté         | `auth:sanctum` |

### Résumés (protégées)

| Méthode | Route                  | Description                                  | Auth + throttle        |
| ------- | ---------------------- | -------------------------------------------- | ---------------------- |
| POST    | `/api/summaries`       | Envoie le texte, appelle l'IA, enregistre    | `auth:sanctum`, `throttle:10,1` |
| GET     | `/api/summaries`       | Liste paginée de l'historique                | `auth:sanctum`         |
| GET     | `/api/summaries/{id}`  | Détail d'un résumé                           | `auth:sanctum`         |
| DELETE  | `/api/summaries/{id}`  | Suppression d'un résumé                      | `auth:sanctum`         |

> Tous les appels authentifiés envoient l'en-tête `Authorization: Bearer <token>`.

## Point technique clé

**Isolation du fournisseur IA dans un service dédié.**

`app/Services/AiService.php` encapsule l'appel au fournisseur IA derrière une méthode unique :

```php
public function summarize(string $text): array
```

- Le reste de l'application ne connaît **pas** le fournisseur : on peut passer de Gemini à
  Groq sans rien casser ailleurs.
- **Driver hors-ligne (`local`)** : génération extractive (premières phrases = résumé, mots les
  plus fréquents = mots-clés), **sans clé API ni appel réseau**. C'est le **mode par défaut**,
  pour que n'importe qui puisse cloner et lancer le projet. `AI_DRIVER=gemini` (ou `groq`)
  bascule vers un fournisseur distant, qui exige alors `AI_API_KEY`.
- Le prompt système demande à l'IA de **répondre uniquement en JSON** :
  `{ "title": "...", "summary": "...", "keywords": ["...", "..."] }`.
- La réponse est **parsée puis validée** avant tout enregistrement (JSON invalide →
  rejet propre, pas d'écriture en base).
- **En tests, aucun appel réseau réel** : on utilise `Http::fake()` pour simuler la réponse
  de l'IA et vérifier la persistance.

Ce choix traduit trois bonnes pratiques : **inversion de dépendance**, **résilience aux
pannes du fournisseur** (erreur 503 propre) et **testabilité** (aucun accès externe en CI).

## Frontend — pages & composants

**Pages**

| Page            | Rôle                                                     |
| --------------- | ------------------------------------------------------- |
| `Login`         | Connexion, récupère et stocke le token                  |
| `Register`      | Inscription                                             |
| `Home`          | Formulaire de saisie + affichage du résultat généré     |
| `History`       | Historique paginé des résumés, détail et suppression    |
| `SummaryDetail` | Vue détaillée d'un résumé (texte source + résumé)        |
| `NotFound`      | Page 404                                                |

**Composants**

| Composant          | Rôle                                                    |
| ------------------ | ------------------------------------------------------- |
| `CharacterCounter` | Compteur de caractères en direct sous la zone de texte  |
| `SummaryResult`    | Résultat généré (titre + résumé + mots-clés)            |
| `SummaryCard`      | Carte d'un résumé dans l'historique                     |
| `AnalyzingLoader`  | Animation pendant l'appel à l'IA                        |
| `Spinner`          | Indicateur de chargement générique                      |

**États gérés** : chargement (AnalyzingLoader), erreur IA (message + retry), texte trop long
(blocage + message explicite).

## Tests (Pest)

**16 tests** couvrant :

- Création d'un résumé **authentifié** → OK.
- **Génération hors-ligne** réussie **sans clé API** (driver `local`, aucun appel réseau).
- Création **refusée sans token** → 401.
- **Validation** : texte vide refusé ; texte trop long refusé.
- Réponse IA **simulée** avec `Http::fake()` puis **enregistrement vérifié** en base.
- **Panne IA** → erreur **503** propre (aucune écriture partielle).
- **Policy** : un utilisateur ne voit pas les résumés d'un autre.

Lancement : `php artisan test`.

## Variables d'environnement

**Backend** (`.env` — copié depuis `.env.example`, jamais commité) :

| Variable                       | Description                                   |
| ------------------------------ | --------------------------------------------- |
| `APP_NAME`, `APP_ENV`          | Identité et environnement de l'application    |
| `APP_KEY`                      | Clé de chiffrement (`php artisan key:generate`) |
| `APP_DEBUG`, `APP_URL`         | Débogage et URL de base du backend            |
| `FRONTEND_URL`                 | Origine autorisée pour CORS                   |
| `DB_CONNECTION` = `pgsql`      | Pilote PostgreSQL                             |
| `DB_HOST`, `DB_PORT`           | Hôte et port de la base                       |
| `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Identifiants de la base            |
| `SESSION_DRIVER`, `QUEUE_CONNECTION`, `CACHE_STORE` | Pilotes framework         |
| `AI_DRIVER`                    | Moteur IA : `local` (hors-ligne, par défaut), `gemini` ou `groq` |
| `AI_API_KEY`                   | Clé du fournisseur IA (requise seulement pour `gemini`/`groq`) |
| `AI_API_URL`                   | URL de l'API IA (optionnelle, pour un fournisseur distant) |

**Frontend** (`.env` — copié depuis `.env.example`) :

| Variable       | Description                          |
| -------------- | ------------------------------------ |
| `VITE_API_URL` | URL de base du backend (`http://localhost:8000`) |

## Installation en local

### Backend

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Le backend démarre sur `http://localhost:8000`. Renseignez `DB_*` dans `.env` avant `migrate`.
`AI_API_KEY` n'est **pas nécessaire** : par défaut (`AI_DRIVER=local`) la génération fonctionne
hors-ligne. Pour utiliser Gemini ou Groq, définissez `AI_DRIVER` et `AI_API_KEY`.

### Frontend

```bash
npm install
npm run dev
```

Le frontend démarre sur `http://localhost:5173`. Vérifiez que `VITE_API_URL` pointe bien vers
le backend.

## Déploiement

> ⚠️ **Déploiement prévu, pas encore en place.** Le dépôt ne contient pour l'instant ni
> `Dockerfile` ni fichier de configuration de déploiement (`render.yaml`, `vercel.json`).
> Le tableau ci-dessous décrit la cible.

| Composant  | Plateforme        | Remarques                                                        |
| ---------- | ----------------- | ---------------------------------------------------------------- |
| Frontend   | **Vercel**        | Build Vite, variable `VITE_API_URL` = URL du backend déployé.    |
| Backend    | **Render**        | Service PHP 8.3, `APP_KEY`, `DB_*` et `AI_API_KEY` en variables d'env. |
| Base de données | **Neon** / **Supabase** | PostgreSQL managé, chaîne de connexion PostgreSQL dans `DB_*`. |

> ⚠️ **Render gratuit : le service s'endort après inactivité (premier appel 30–60 s).**

## Compte de démonstration

Le seeder crée un compte de démonstration :

| Email                | Mot de passe |
| -------------------- | ------------ |
| `demo@example.com`   | `password`   |

## À savoir expliquer en entretien

- **Pourquoi un `AiService` abstrait ?** Inversion de dépendance : le fournisseur (Gemini/Groq)
  est un détail d'implémentation. On peut en changer sans toucher au métier, et on peut le
  **faker** dans les tests (`Http::fake()`), donc zéro appel réseau en CI.
- **Pourquoi demander du JSON à l'IA ?** Sortie structurée et prévisible
  (`{ title, summary, keywords }`), **validée avant persistance** — on ne fait jamais confiance
  à une réponse externe.
- **Pourquoi `throttle:10,1` ?** L'IA coûte cher et est limitée par quotas : on protège le
  service et la facture (10 requêtes/minute).
- **Controllers minces / logique en Services** : validation via Form Request, orchestration
  dans `SummaryService`, transformation via API Resource. C'est testable et lisible.
- **Isolation par Policy** : `SummaryPolicy` garantit qu'un utilisateur ne lit/modifie que ses
  propres données — testé explicitement.
- **Sanctum en mode token** : idéal pour un SPA découplé ; le token est envoyé via
  `Authorization: Bearer …`, simple à stocker et à révoquer.
- **Gestion des pannes IA** : une indisponibilité du fournisseur renvoie un **503 propre**,
  sans écriture partielle en base.
- **CI** : GitHub Actions joue `php artisan test` (backend) et `npm run build` (frontend) sur
  chaque push/PR.
