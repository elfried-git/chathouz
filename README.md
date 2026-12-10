# Chathouz

Messagerie web en temps réel installable (PWA) : comptes identifiés par un code `CH-XXXXXX`, amis approuvés, messages texte, photos, notes vocales, réactions, accusés de lecture, indicateur de saisie, présence et notifications push.

L'application est servie par un Worker Cloudflare unique :

- interface statique dans `public/` (Cloudflare Assets) ;
- API REST dans `src/routes/` ;
- temps réel WebSocket via le Durable Object `RealtimeHub` ;
- données dans D1 ;
- médias privés dans R2, servis par URL signée.

Les messages restent accessibles par REST : le WebSocket n'est qu'une accélération. Si la connexion temps réel tombe, l'interface repasse automatiquement au polling et retente la connexion avec un backoff.

L'interface est aussi une PWA : `public/sw.js` met en cache la coquille versionnée pour un démarrage instantané et un mode hors ligne minimal, et `public/manifest.webmanifest` permet l'installation sur mobile ou sur ordinateur. Les notifications push utilisent VAPID et fonctionnent application fermée ; un clic ouvre la conversation concernée (`/?chat=CH-XXXXXX`).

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

Renseigner deux valeurs différentes pour les secrets HMAC, puis générer une paire VAPID dédiée aux notifications :

```bash
node --input-type=module -e "import { generateVapidKeys } from '@mmmike/web-push'; console.log(await generateVapidKeys())"
```

```dotenv
REALTIME_TICKET_SECRET=...
MEDIA_SIGNING_SECRET=...
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=https://chathouz.example.workers.dev
```

`VAPID_SUBJECT` doit être une adresse `mailto:` ou une URL `https://`. Une paire VAPID ne peut pas être remplacée sans réabonner tous les appareils. Sans ces trois variables, l'API d'abonnement répond 503 et l'interface indique que les notifications push ne sont pas configurées.

Les notifications push sont déclenchées par le Durable Object lorsqu'aucune socket du destinataire n'est réellement au premier plan : l'application signale sa visibilité et envoie un heartbeat, ce qui évite qu'une socket mise en veille en arrière-plan bloque le push. Chaque push transporte le nombre total de messages non lus, appliqué au badge de l'icône par le service worker. Quand l'application est ouverte, elle synchronise également ce badge et l'efface après lecture. Les notifications locales utilisent le même tag que le push pour éviter les doublons.

Le badge numérique d'icône est disponible sur iOS 16.4+ (application ajoutée à l'écran d'accueil) et sur les navigateurs de bureau compatibles. Chrome Android n'expose pas cette API : le total est alors ajouté au texte de la notification, et certains lanceurs Android affichent en plus un point ou un compteur selon leurs réglages.

Pour tester sur iPhone, l'application doit d'abord être ajoutée à l'écran d'accueil (iOS 16.4+) : Safari n'expose les notifications push qu'en mode application installée.

Lors d'une modification de `public/styles.css` ou `public/app.js`, incrémenter ensemble `VERSION` dans `public/sw.js` et les paramètres `?v=` de `public/index.html`. Cette version contrôle le nom du cache et la liste précachée ; sans elle, un appareil déjà installé peut conserver les anciens fichiers.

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
npm test          # tests Workers/D1/R2/WebSocket/push sous Miniflare
npm run smoke     # deux vrais clients WebSocket contre un Worker local
```

`test/push.test.js` couvre la clé publique, la validation des abonnements, le remplacement et la réattribution d'endpoint, la suppression à la déconnexion/reconnexion, le compteur de non-lus, ainsi que l'envoi et le nettoyage des abonnements expirés. L'envoi réseau est simulé : aucun message réel n'est envoyé au service push pendant les tests.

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
npx wrangler secret put VAPID_PUBLIC_KEY
npx wrangler secret put VAPID_PRIVATE_KEY
npx wrangler secret put VAPID_SUBJECT
```

Utiliser une paire VAPID différente de celle du développement local. Le sujet de production doit être l'URL réelle du Worker, par exemple `https://chathouz.<sous-domaine>.workers.dev`.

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

Les secrets runtime (`REALTIME_TICKET_SECRET`, `MEDIA_SIGNING_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`) se configurent une fois avec `wrangler secret put`, pas dans GitHub Actions.

## Variables et secrets

| Nom | Emplacement | Rôle |
| --- | --- | --- |
| `DB` | `wrangler.jsonc` | binding D1 |
| `MEDIA` | `wrangler.jsonc` | binding R2 |
| `ASSETS` | `wrangler.jsonc` | fichiers de `public/` |
| `REALTIME` | `wrangler.jsonc` | Durable Object de diffusion |
| `REALTIME_TICKET_SECRET` | secret | signature HMAC des tickets WebSocket |
| `MEDIA_SIGNING_SECRET` | secret | signature HMAC des URLs R2 |
| `VAPID_PUBLIC_KEY` | secret | clé publique VAPID exposée aux navigateurs |
| `VAPID_PRIVATE_KEY` | secret | signature des envois push, ne jamais exposer |
| `VAPID_SUBJECT` | secret | contact `mailto:` ou URL `https://` du propriétaire VAPID |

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
