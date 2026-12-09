# Chathouz

Messagerie web en temps réel : comptes identifiés par un code `CH-XXXXXX`, amis approuvés, messages texte, photos, notes vocales, réactions, accusés de lecture, indicateur de saisie et présence.

L'application est servie par un Worker Cloudflare unique :

- interface statique dans `public/` (Cloudflare Assets) ;
- API REST dans `src/routes/` ;
- temps réel WebSocket via le Durable Object `RealtimeHub` ;
- données dans D1 ;
- médias privés dans R2, servis par URL signée.

Les messages restent accessibles par REST : le WebSocket n'est qu'une accélération. Si la connexion temps réel tombe, l'interface repasse automatiquement au polling et retente la connexion avec un backoff.

## Prérequis

- Node.js 20 ou plus récent ;
- un compte Cloudflare sur le plan **Workers Free** (Durable Objects SQLite et D1 inclus) ;
- Wrangler authentifié pour le déploiement : `npx wrangler login`.

## Lancer en local

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

Ouvrir <http://127.0.0.1:8787>. Le Worker local utilise D1 et R2 émulés dans `.wrangler/`. `.dev.vars`, `.wrangler/`, `.import/` et `data/` ne sont jamais versionnés.

Générer des secrets locaux solides :

```bash
openssl rand -base64 48
```

Renseigner deux valeurs différentes dans `.dev.vars` :

```dotenv
REALTIME_TICKET_SECRET=...
MEDIA_SIGNING_SECRET=...
```

## Importer les données existantes

Le fichier `data/store.json` reste la source d'origine et n'est pas modifié. L'import extrait les comptes, sessions, amitiés, messages, blocages, signalements, avatars et médias.

Préparer et inspecter l'import sans rien appliquer :

```bash
npm run import:legacy
cat .import/report.json
```

Appliquer en local après les migrations :

```bash
npm run db:migrate:local
npm run import:legacy -- --apply --local
```

Appliquer sur Cloudflare (après création de D1/R2 et configuration des secrets) :

```bash
npm run import:legacy -- --apply --remote
```

L'import est idempotent (`INSERT OR REPLACE`). Les hashes `scrypt` de l'ancien stockage ne sont pas réimportés : ils sont remplacés par `NULL` pour rester compatibles avec le plan gratuit. Ne relancez pas l'import après que les comptes ont défini un nouveau mot de passe, car il réappliquerait les données source. Les révisions de messages manquantes sont attribuées dans l'ordre chronologique.

## Tests

```bash
npm test          # tests Workers/D1/R2/WebSocket sous Miniflare
npm run smoke     # deux vrais clients WebSocket contre un Worker local
```

Le smoke test suppose `npm run dev` déjà lancé sur `http://127.0.0.1:8787`. On peut cibler une autre URL :

```bash
npm run smoke -- https://chathouz.example.com
```

## Déploiement Cloudflare

### 1. Créer D1, R2 et les secrets

```bash
npx wrangler d1 create chathouz
npx wrangler r2 bucket create chathouz-media
npx wrangler secret put REALTIME_TICKET_SECRET
npx wrangler secret put MEDIA_SIGNING_SECRET
```

La base D1 `chathouz` est déjà configurée dans `wrangler.jsonc`. Pour recréer un environnement, reporter l’identifiant D1 renvoyé par la première commande dans `database_id` :

```jsonc
"database_id": "<identifiant D1>"
```

R2 doit être activé une première fois depuis le tableau de bord Cloudflare avant de créer le bucket. Le Durable Object est créé automatiquement par la migration `v1` de `wrangler.jsonc`.

### 2. Appliquer le schéma et importer

```bash
npm run db:migrate:remote
npm run import:legacy -- --apply --remote   # uniquement pour reprendre l'ancien stockage
```

### 3. Déployer

```bash
npm run deploy
```

Le Worker est ensuite disponible sur `https://chathouz.<sous-domaine>.workers.dev`. Pour un domaine personnalisé, l'ajouter dans le tableau de bord Cloudflare (Workers & Pages → chathouz → Settings → Domains & Routes).

### Déploiement automatique

`.github/workflows/deploy.yml` teste puis déploie chaque push sur `main` :

1. `npm ci` et `npm test` ;
2. `wrangler d1 migrations apply chathouz --remote` ;
3. `wrangler deploy`.

Configurer dans le dépôt GitHub :

- secret `CLOUDFLARE_API_TOKEN` : jeton avec les droits *Workers Scripts: Edit*, *D1: Edit*, *R2: Edit* et *Account Settings: Read* ;
- secret `CLOUDFLARE_ACCOUNT_ID` : identifiant du compte Cloudflare.

Les secrets runtime (`REALTIME_TICKET_SECRET`, `MEDIA_SIGNING_SECRET`) se configurent une fois avec `wrangler secret put`, pas dans GitHub Actions.

## Variables et secrets

| Nom | Emplacement | Rôle |
| --- | --- | --- |
| `DB` | `wrangler.jsonc` | binding D1 |
| `MEDIA` | `wrangler.jsonc` | binding R2 |
| `ASSETS` | `wrangler.jsonc` | fichiers de `public/` |
| `REALTIME` | `wrangler.jsonc` | Durable Object de diffusion |
| `REALTIME_TICKET_SECRET` | secret | signature HMAC des tickets WebSocket |
| `MEDIA_SIGNING_SECRET` | secret | signature HMAC des URLs R2 |

## Sécurité et limites connues

- Un seul appareil connecté par compte ; une nouvelle connexion révoque l'ancienne session et ferme son WebSocket.
- Les tickets WebSocket sont courts, signés, à usage unique et liés à l'empreinte de session ; l'origine doit correspondre au domaine servi.
- R2 reste privé : seules les URLs signées (7 jours) donnent accès aux médias.
- L'interface plafonne les messages texte à 2 000 caractères ; les photos sont compressées côté navigateur.
- Les messages peuvent être modifiés ou supprimés pendant 20 minutes.
- Les mots de passe sont hachés avec PBKDF2-SHA256 (WebCrypto, 25 000 itérations) pour tenir dans le budget CPU du plan gratuit. Ce réglage est plus faible que les recommandations actuelles ; les anciens hashes `scrypt` ont été désactivés à la migration, leurs titulaires doivent se reconnecter avec leur session existante ou leur clé de récupération.
- Ce projet n'est pas chiffré de bout en bout : les données sont lisibles par l'opérateur Cloudflare et dans D1/R2.

## Branches

- `test` : implémentation et tests locaux ;
- `main` : branche de production, déployée automatiquement par GitHub Actions.
