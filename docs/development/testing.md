# Development and testing

## Deployment script checks

From a fresh checkout with Node.js 24.x and npm, run:

```bash
cd backend
npm run test:deployment
```

This suite uses Node's built-in test runner and mocked Git and Docker commands.
It checks that `deploy.sh` stops on a dirty checkout, build or migration failure,
and failed readiness checks. You can run it before installing dependencies or
configuring MongoDB. The [deployment guide](../operations/deployment.md) covers
starting the actual containers and checking API readiness.

## Backend checks

Run these commands from `backend/` after installing dependencies:

```bash
npm run start:dev    # Development with watch mode
npm run build        # Compile the backend
npm run lint         # Check source and tests
npm test             # Unit tests
npm run test:e2e     # HTTP/GraphQL tests
npm run test:booking:integration # Disposable real MongoDB concurrency tests
npm run test:username:integration # Disposable username migration and uniqueness checks
npm run test:email:integration # Disposable email policy, delivery recovery and signup races
npm run test:account-deletion:integration # Disposable deletion blockers, rollback and races
npm run test:recovery:integration # Disposable reset/delivery/storage and concurrency checks
# After building an isolated Next copy without .env files:
node test/run-booking-integration.cjs --recovery-acceptance /absolute/path/to/built-next
npm run test:cov     # Unit-test coverage
```

For a compiled production run, configure the production environment first:

```bash
npm run build
npm run start:prod
```

HTTP tests use an in-memory persistence substitute with Mongoose validation;
they do not connect to Atlas or verify real MongoDB concurrency/index enforcement.

The separate booking integration command requires `mongod` on PATH, or a
`MONGOD_BINARY` path. It starts a single-member replica set and a standalone server
on dynamically selected localhost ports, runs races/rollback/retry/index checks,
then stops both and removes their temporary data. It does not load `.env` or use
the application's database. A single-member replica set is a disposable test
fixture, not a production availability setup.

`AppointmentService` uses `BookingCoordinationService` to save an appointment and
its active commitment ledger entry together under patient/doctor-slot locks.
Booking requires a replica set; it has no standalone or legacy-write fallback.
The integration command builds the backend and tests the real API, migration CLI,
conflict races, rollback, activation gates, and appointment lifecycle events.
Waitlist enrollment and atomic replacements share those transactions; FIFO promotion, cutoff lifecycle and in-app delivery workers are implemented behind default-off flags.

## Frontend checks

See [Next.js code and checks](../../next/README.md#code-and-checks) for local commands and
[recorded acceptance](../project-records.md#booking-step-12--local-acceptance-and-rollout-preparation-november-1)
for the combined booking checks.
