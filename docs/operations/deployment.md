# Deployment

The project records a Hostinger VPS deployment. Its recorded status URL is
[http://72.62.195.195:3333/status](http://72.62.195.195:3333/status); live availability
was not verified during this documentation update.

For a server running the compiled backend, use `backend/` as the working directory,
install dependencies with `npm ci`, configure the production environment, then run
`npm run build` and `npm run start:prod`. Configure the process manager, browser
origins, reverse proxy, and TLS for the actual hosting environment.

`docker-compose.yml`, `deploy.sh`, and `backend/Dockerfile` are versioned production
configuration. Compose builds the backend once and runs `node dist/main.js` from a
runtime image with production dependencies. Only uploads are bind-mounted; source
and host dependencies do not replace the built image. The Next.js frontend remains
a separate Vercel deployment.

Set `PORT_API`, `MONGO_PROD` (the production Atlas SRV URI), and authentication/origin
settings in the server's private `backend/.env`. Compose forces `NODE_ENV=production`
and selects `MONGO_PROD` as `MONGO_URI`. It defaults these flags to `true`:
`BOOKING_POLICY_V2_ENABLED`, `WAITLIST_ENROLLMENT_ENABLED`,
`COMMITMENT_REPLACEMENT_ENABLED`, `WAITLIST_NOTIFICATIONS_ENABLED`,
`WAITLIST_LIFECYCLE_ENABLED`, and `WAITLIST_PROMOTION_ENABLED`. Explicit server flag
overrides are respected and must satisfy the existing dependencies. These Compose
defaults do not change the opt-in defaults for a bare Node process. Other features,
such as password recovery, retain their separate configuration.

From a clean, committed `main` checkout on the VPS, run:

```bash
./deploy.sh
```

The script pulls `main` with `--ff-only`, supplies `--env-file backend/.env` to
Compose, prepares the shared Docker network, builds the image, validates feature
flags and audits booking readiness before replacing the running API. It waits for
`/health/ready` before reporting success. Docker Engine and modern Docker Compose
with `up --wait` support must be installed. It never resets Git or discards local
changes. `DEPLOY_BRANCH` can explicitly select a different already-checked-out branch.

If the initial booking readiness marker is missing, follow [booking policy V2 activation](booking-policy-v2.md)
to back up and review legacy records first. Stop any API/worker writers
outside this Compose service, then run:

```bash
./deploy.sh --migrate-booking
```

This mode stops the managed API, runs a dry-run and the existing transactional
migration with booking disabled, then audits readiness before activation. Conflicts
or ambiguous records abort; the script never guesses resolution decisions. If
reviewed resolutions are needed, run the documented migration CLI with a private
resolution file before retrying deployment. A failed migration leaves the API
stopped. Normal deployments do not apply migrations automatically.

Deployment control-flow checks: `cd backend && npm run test:deployment`. These use
mock Git/Docker commands and never contact an application database. YAML/settings
and shell syntax are checked locally; an actual image build and production rollout
remain unverified until Docker/VPS access is available.

See [Next.js deployment architecture](../architecture/architecture-next.md#sessions-and-deployment) for frontend configuration.
