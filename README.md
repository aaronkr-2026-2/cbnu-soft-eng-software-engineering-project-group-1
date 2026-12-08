# MedConnect

<p align="center">
  <img src="next/public/logo.png" alt="MedConnect logo" width="480" />
</p>

MedConnect helps patients in South Korea find doctors and clinics, book appointments,
and manage their visits online. Clinic staff manage schedules, and doctors can see
their upcoming appointments.

[Live app](https://medconnect-cbnu.vercel.app/) · [Classroom demo](https://medconnect-cbnu.vercel.app/demo) · **[medconnect-slides.vercel.app](https://medconnect-slides.vercel.app/)** · [Research case study](https://cbnu-research-final.streamlit.app/)

## Quick start

Use Node.js 24.x, npm for the NestJS backend, Yarn 4.18.1 for the Next.js frontend,
and a local MongoDB replica set or Atlas cluster. Follow the
[setup guide](docs/getting-started.md) to install dependencies, configure both apps,
and complete the required username migration.

Once setup is complete, start the backend from the repository root:

```bash
cd backend
npm run start:dev
```

In a second terminal, start the frontend from the repository root:

```bash
cd next
yarn dev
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
| [Deployment](docs/operations/deployment.md) | VPS and Docker setup, deployment checks, and database runbooks |
| [Project records](docs/project-records.md) | Sprints, AI usage, acceptance results, and repository analysis |

[Browse all documentation](docs/README.md) · [Explore the codebase on DeepWiki](https://deepwiki.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-1)
