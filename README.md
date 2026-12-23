# MedConnect

<p align="center">
  <img src="next/public/logo.png" alt="MedConnect logo" width="480" />
</p>

MedConnect helps patients in South Korea find doctors and clinics, book appointments,
and manage their visits online. Clinic staff manage schedules, and doctors can see
their upcoming appointments.

[Live app](https://medconnect-cbnu.vercel.app/) · [Classroom demo](https://medconnect-cbnu.vercel.app/demo) · [Project Slides](https://medconnect-slides.vercel.app/) · [Research case study](https://cbnu-research-final.streamlit.app/)

## Quick start

Use Node.js 24.15 or later in the 24.x series, npm, Corepack (for Yarn 4.18.1),
and a running MongoDB replica set or Atlas cluster. Create `backend/.env`:

```dotenv
NODE_ENV=development
PORT_API=3333
MONGO_DEV=mongodb://127.0.0.1:27017/medconnect
JWT_ACCESS_SECRET=replace-with-a-generated-secret
CORS_ORIGINS=http://localhost:3000
```

Replace the database URI if needed and use the output of `openssl rand -hex 48`
for `JWT_ACCESS_SECRET`. For a fresh, empty development database, run:

```bash
cd backend
npm ci
npm run build
npm run member:username:migrate -- --dry-run
npm run member:username:migrate -- --apply --writers-stopped
npm run member:email:storage -- --apply
npm run start:dev
```

For an existing database, follow the [offline migration procedure](docs/operations/username-migration.md).
The [setup guide](docs/getting-started.md) covers optional mail and Google
sign-in. For confirmed booking on a local replica set, follow the
[booking activation runbook](docs/operations/booking-policy-v2.md).

Create `next/.env.local`:

```dotenv
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:3333/graphql
NEXT_PUBLIC_API_URL=http://localhost:3333
API_URL=http://localhost:3333
```

In a second terminal, start the frontend from the repository root:

```bash
cd next
corepack yarn install --immutable
corepack yarn dev
```

Open [localhost:3000](http://localhost:3000) for the app or
[localhost:3333/docs](http://localhost:3333/docs) for the REST API.

## Core features

- Search for doctors and clinics by name, location, and specialty.
- Book an available time, check visit status, reschedule, or cancel through My Appointments.
- Clinic staff can review doctor affiliations, manage hours and calendars, and record visit outcomes.
- Join waitlists and receive in-app notices where the corresponding features are enabled.

See the [feature inventory and limitations](docs/product/features.md) for the full scope.

## Documentation

| Guide | What it covers |
| --- | --- |
| [Local setup](docs/getting-started.md) | Backend and frontend setup, environment variables, and database prerequisites |
| [API reference](docs/api/README.md) | [Accounts and profiles](docs/api/accounts.md), [appointments and schedules](docs/api/appointments.md), and [waitlists and notifications](docs/api/waitlists-and-notifications.md) |
| Architecture | [Next.js frontend](docs/architecture/architecture-next.md) and [NestJS backend](docs/architecture/architecture-backend.md) |
| [Development and testing](docs/development/testing.md) | Builds, lint, unit tests, and disposable database integration tests |
| [Deployment](docs/operations/deployment.md) | GitHub Actions, VPS and Vercel setup, and database runbooks |
| [Project records](docs/project-records.md) | Sprints, AI usage, acceptance results, and repository analysis |

[Browse all documentation](docs/README.md) · [Explore the codebase on DeepWiki](https://deepwiki.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-1)

## Team

CBNU Software Engineering, Group 1. Rahimjon Halimov (Neo) presented MedConnect.
See the [project slides](slides/README.md) and the
[repository contributors](https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-1/graphs/contributors).

## License

Copyright © 2026 MedConnect contributors (CBNU Software Engineering, Group 1).
MedConnect's original code and documentation are available under the
[Apache License 2.0](LICENSE). Third-party components and assets are subject to
their respective licenses.

## AI use

Codex assisted with planning, implementation, debugging, and documentation.
The [AI log](AI_LOG.md) links the dated records of requests, revisions, decisions,
and verification.

## Required files for final

| Week | Topic | Files |
| --- | --- | --- |
| Root | Project overview, live link, setup, team, license, and AI use | [`README.md`](README.md) |
| 13 | License | [`LICENSE`](LICENSE) |
| Root | AI use log | [`AI_LOG.md`](AI_LOG.md) |
| Root | Git ignore rules | [`.gitignore`](.gitignore) |
| 2–3 | Pitch, stack, team, MVP, and vision | [`docs/product/VISION.md`](docs/product/VISION.md) |
| 4 | Scrum / Kanban | [`docs/process/SPRINT_01.md`](docs/process/SPRINT_01.md), [sprint board](docs/process/SPRINT_01.md#sprint-board) |
| 5 | Personas and user stories | [`docs/product/PERSONAS.md`](docs/product/PERSONAS.md), [`docs/product/USER_STORIES.md`](docs/product/USER_STORIES.md) |
| 6 | Architecture diagram and critique | [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md) |
| 7 | Deployment | [`docs/architecture/DEPLOYMENT.md`](docs/architecture/DEPLOYMENT.md), [live app](https://medconnect-cbnu.vercel.app/) |
| 8 | Microservices | [`docs/architecture/MICROSERVICES.md`](docs/architecture/MICROSERVICES.md) |
| 9 | Security audit | [`docs/audits/SECURITY.md`](docs/audits/SECURITY.md) |
| 10 | Code style and linter config | [`docs/guides/STYLE_GUIDE.md`](docs/guides/STYLE_GUIDE.md), [`backend/oxlint.json`](backend/oxlint.json) |
| 11 | Tests and test guide | [`tests/`](tests/), [checklist test source](tests/test_final_docs.py), [`docs/guides/TESTING.md`](docs/guides/TESTING.md) |
| ~~11~~ | ~~Code review~~ | ~~`docs/process/CODE_REVIEW.md` and reviewed PR~~ |
| 12 | Documentation index, run guide, and API | [`docs/README.md`](docs/README.md), [`docs/guides/RUN.md`](docs/guides/RUN.md), [`docs/api/README.md`](docs/api/README.md) |
| 12 | Architecture decisions | [`0001-modular-backend.md`](docs/architecture/adr/0001-modular-backend.md), [`0002-transactional-booking.md`](docs/architecture/adr/0002-transactional-booking.md) |
| 12 | Continuous integration | [`.github/workflows/ci.yml`](.github/workflows/ci.yml), [Actions on main](https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-1/actions?query=branch%3Amain) |
| 12 | Pull request template | [`.github/pull_request_template.md`](.github/pull_request_template.md) |
