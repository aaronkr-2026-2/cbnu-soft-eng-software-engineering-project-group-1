# Microservices

MedConnect uses one modular NestJS backend for accounts, scheduling, bookings,
and their workers. Keeping these modules together lets booking and waitlist
updates share MongoDB transactions and keeps operations manageable for Group 1.
The Next.js frontend has its own deployment and calls the backend over REST and
GraphQL. See the [modular backend decision](adr/0001-modular-backend.md).
