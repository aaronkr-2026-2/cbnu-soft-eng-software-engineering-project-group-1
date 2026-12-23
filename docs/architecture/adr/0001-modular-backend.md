# 0001. Keep a modular NestJS backend

**Status:** Implemented.

## Context

Appointments depend on member roles, clinic affiliation, doctor availability,
and waitlist state. The project has a single backend deployment and a separate
Next.js frontend.

## Decision

Keep accounts, availability, booking, and notifications in feature modules
within the same application. Let the frontend use the existing REST and GraphQL
interfaces. Keep authorization and writes in backend services.

## Consequences

Related writes can share persistence and transaction boundaries. A single
backend keeps deployment simple, while modules share capacity and release
timing. [Backend architecture](../architecture-backend.md)
