# Getting started

Use this guide to configure a local backend and connect the Next.js frontend.

## Requirements and quick start

Use Node.js 24.x with npm for the backend and a reachable MongoDB replica set or Atlas
cluster. The project uses Node's built-in `.env` loading. For Atlas, configure
network access and a database account before starting the API. Login, Google session
issuance, refresh, affiliation changes, and account deletion use replica-set transactions.

From the repository root:

```bash
cd backend
npm ci
```

Create `backend/.env` with the following development settings. Replace the MongoDB
URI with your connection string and the JWT placeholder with a generated secret.
Do not commit this file.

```dotenv
NODE_ENV=development
PORT_API=3333
MONGO_DEV=mongodb://127.0.0.1:27017/medconnect
JWT_ACCESS_SECRET=replace-with-a-random-secret-of-at-least-32-bytes
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

Generate a secret with `openssl rand -hex 48`, then paste it into your local `.env`.
The sample MongoDB URI requires a local MongoDB server already running as a replica set.

Before startup, complete the [offline username migration](operations/username-migration.md).
For a **new, empty development database only**, with all other writers stopped:

```bash
npm run build
npm run member:username:migrate -- --dry-run
npm run member:username:migrate -- --apply --writers-stopped
npm run member:email:storage -- --apply
```

For an existing database, follow the report/review/backup procedure instead. Startup
rejects missing or incomplete username enforcement; watch mode does not run migrations.
Email registration also requires the explicit [verification storage setup](../backend/EMAIL_VERIFICATION_PLAN.md#storage-setup-and-operations);
missing indexes or replica-set support return a safe 503 for verification/signup.
Password recovery has [backend reset and storage tooling](../backend/PASSWORD_RECOVERY_PLAN.md#storage-setup-and-operations),
default off behind `PASSWORD_RECOVERY_ENABLED`. Keep it disabled until the Next
production prerequisites and coordinated release are ready; setup and trusted
proxy requirements are in the linked plan.

Start the backend from `backend/`:

```bash
npm run start:dev
```

Open [Swagger](http://localhost:3333/docs) or the
[status page](http://localhost:3333/status). Examples use `PORT_API=3333`; substitute
your configured port. If neither `PORT_API` nor `PORT` is set, the default is 3000.

From the repository root, you can also run:

```bash
npm --prefix backend run start:dev
```

## Environment configuration

The backend uses Node's native loader for its working-directory `.env` before
loading application modules; existing exported variables take precedence.
`@nestjs/config` supplies typed reads without loading another file. Startup validates
the required database/signing settings and worker flags with secret-safe errors.
Optional SMTP/Google credentials remain required only when their features are used;
enabled password recovery validates its origin and mail prerequisites at startup.
See [typed configuration](architecture/architecture-backend.md#typed-configuration).

| Variable | Purpose | Default or requirement |
|---|---|---|
| `NODE_ENV` | Runtime environment | Set `development` locally; `production` on the server |
| `PORT_API` | API listening port | Falls back to `PORT`, then 3000; selected value must be an integer from 0–65535 (0 requests an ephemeral port) |
| `MONGO_URI` | Explicit MongoDB connection override | Takes precedence in all environments |
| `MONGO_DEV` | Development/test MongoDB connection | Used outside production when `MONGO_URI` is unset |
| `MONGO_PROD` | Production MongoDB connection | Used in production when `MONGO_URI` is unset; use `mongodb+srv://` |
| `BOOKING_POLICY_V2_ENABLED` | Enables confirmed specialty-aware booking | `false`; set exactly `true` only after migration on a replica set |
| `JWT_ACCESS_SECRET` | Access-token signing secret | Required; at least 32 bytes |
| `GOOGLE_CLIENT_ID` | Expected Google web client ID for sign-in verification | Required only for Google sign-in; absent configuration returns 503 |
| `GOOGLE_SMTP_USER` | Gmail sender account for verification mail | Required when invoking the email delivery provider |
| `GOOGLE_SMTP` | That Gmail account's 16-character app password | Backend-only secret, displayed grouping spaces are removed |
| `UPLOAD_DIR` | Local public image storage directory | `uploads`, relative to the backend working directory; persist this directory in deployment |
| `CORS_ORIGINS` | Comma-separated allowed browser origins | `http://localhost:3000,http://localhost:5173` |

Startup, database connection, and feature modules share URI selection through
`backend/src/database/database.config.ts`. Production never falls back to
`MONGO_DEV`. An explicitly empty override fails startup instead of selecting an
unexpected database. Production retains the `mongodb+srv://` requirement.

## Frontend setup

In a second terminal, use the [Next.js setup guide](../next/README.md#setup) to configure
`next/.env.local` for the local API, install dependencies with the pinned Yarn
version, and start the frontend. Open [localhost:3000](http://localhost:3000).
Allow that origin in the backend's `CORS_ORIGINS` for local GraphQL requests.

For an isolated walkthrough with fictional data, open the [classroom demo](https://medconnect-cbnu.vercel.app/demo).
