# 0002. Commit appointment and ledger changes together

**Status:** Implemented for booking policy V2.

## Context

Concurrent bookings, cancellations, and replacements can affect the same
patient and doctor slot. Appointment records and their active commitments
need to agree after every accepted request.

## Decision

Commit related writes in a MongoDB transaction on a replica set, using the
existing patient and doctor slot coordination. Activate the policy only after
the migration and rollout checks succeed.

## Consequences

The transaction commits related changes together or rolls them back as a unit.
Local integration tests need a replica set, and production requires migration
verification before activation. [Booking rollout guide](../../../backend/BOOKING_ROLLOUT.md)
