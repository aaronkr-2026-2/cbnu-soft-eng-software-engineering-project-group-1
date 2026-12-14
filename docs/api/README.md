# API reference

- [Accounts and profiles](accounts.md) covers REST authentication and GraphQL member operations.
- [Appointments and schedules](appointments.md) covers booking, availability, rescheduling, and staff calendars.
- [Waitlists and notifications](waitlists-and-notifications.md) covers enrollment, workers, and the private inbox.

## API documentation and status

The Gmail verification-mail provider uses TLS on `smtp.gmail.com:465` and a
10-second send deadline. Configure its two keys in the environment of the backend
process, or its working-directory `.env`. Backend request/verify endpoints and signup
proof enforcement and Next.js patient signup controls are implemented. Release both
applications together after verification storage/SMTP setup. Local real-inbox/browser
acceptance passed; see the [email verification plan](../../backend/EMAIL_VERIFICATION_PLAN.md)
for release prerequisites and deployment limits.

REST routes have no global prefix. With the example port:

| URL | Purpose |
|---|---|
| `http://localhost:3333/docs` | Swagger UI for REST endpoints |
| `http://localhost:3333/docs-json` | OpenAPI JSON specification |
| `http://localhost:3333/graphql` | GraphQL endpoint; GraphiQL outside production |
| `http://localhost:3333/status` | Visual API and database status |
| `http://localhost:3333/` | API information as JSON |
| `http://localhost:3333/health/live` | Liveness check |
| `http://localhost:3333/health/ready` | Database readiness; 503 when unavailable |

In Swagger, click **Authorize** and enter the access token returned by login to
try protected appointment endpoints. Signup, login, and refresh do not require an
access token. Swagger covers REST; GraphQL uses its own schema. Request schemas
are generated through the Nest Swagger CLI plugin; full response schemas remain
incomplete. Restart the development server after changing `nest-cli.json`.

The public `/status` page shows API information, liveness, and database readiness,
with manual refresh and 30-second polling while visible. It exposes no patient
data or administrative controls.
