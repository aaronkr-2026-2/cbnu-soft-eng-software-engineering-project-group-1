# MedConnect architecture

```mermaid
flowchart LR
    User["Patient, clinician, or clinic staff"] --> Next["Next.js on Vercel"]
    Next -->|"REST and GraphQL"| Nest["NestJS on VPS"]
    Nest -->|"Reads and transactions"| DB[("MongoDB replica set")]
    Nest -->|"Profile images"| Uploads[("Persistent upload volume")]
```

The Next.js app owns the browser experience and proxies session calls that use
HttpOnly cookies. The NestJS app owns authorization, the booking lifecycle,
member profiles, and background jobs. MongoDB stores appointments, member
records, sessions, and the active booking ledger. See the [backend architecture](architecture-backend.md)
and [frontend architecture](architecture-next.md) for component and request flows.

## Critique

- Keeping booking and scheduling together lets one process coordinate writes
  within a MongoDB transaction. It also ties their scaling and deployments
  to the rest of the backend. [Decision record](adr/0001-modular-backend.md)
- A shared database keeps the appointment and commitment ledger consistent.
  It requires replica-set support and explicit migration and rollout steps.
  [Decision record](adr/0002-transactional-booking.md)
- The separate frontend can evolve independently, but deployment needs
  compatible API contracts, matching allowed origins, and coordinated session
  settings. The upload volume also ties media delivery to the backend host.
  [Deployment runbook](../operations/deployment.md)
