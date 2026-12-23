# Activate booking policy V2

This release defaults booking writes off, including the old booking behavior.
Reads and member/auth features remain available. Activation requires a
transaction-capable replica set, compatible clients supplying specialty, a backup,
and a maintenance window with **all old/new API and worker writers stopped**.
The CLI flag records that operational prerequisite; it cannot stop other processes.
Do not restart an older binary after activation because it ignores the ledger.
No application database migration or deployment was performed during development.

From backend/ after configuring the intended database:

```bash
npm run build
BOOKING_POLICY_V2_ENABLED=false npm run booking:migrate -- --dry-run --report /private/tmp/booking-report.json
```

Dry-run reads data without creating collections/indexes or updating records. Console
output contains aggregate counts; the optional report contains record IDs/issues
and is created exclusively with mode 0600. Use a fresh private path, keep reports
and resolution files out of Git/logs, and do not put patient/contact details in
an evidence reference. A dry-run against live writers is advisory; apply rechecks
within its transaction after writers are stopped.

PENDING records require an explicit status decision; active records need a known
booked specialty. The tool never infers it from today's doctor specialties or
silently confirms old requests. Resolve conflicts, stale active records,
participant/slot anomalies and ambiguous specialty before applying. A resolution
file is a JSON array, for example:

```json
[
  {
    "appointmentId": "<existing-appointment-id>",
    "specialty": "CARDIOLOGIST",
    "status": "CONFIRMED",
    "evidenceRef": "<review-record-reference>"
  }
]
```

Only supply decisions backed by an actual review. Historical terminal records may
retain unknown specialty. Past requests cannot be newly confirmed, future visits
cannot be marked completed/no-show, and terminal status transitions are rejected.
The tool handles at most 5000 appointments; larger datasets need a separately
reviewed batch migration. It refuses any existing waitlist records or ledger entries because this
is the initial booking migration, before waitlist rollout. Startup snapshot auditing
separately validates active queues, FIFO counters and the combined ledger.

After backup/review and stopping all writers, apply explicitly:

```bash
BOOKING_POLICY_V2_ENABLED=false npm run booking:migrate -- --apply --writers-stopped --resolutions /private/tmp/booking-resolutions.json
```

Omit --resolutions if no decisions are needed. Apply atomically backfills source,
stable versions and known specialties/statuses, records audit evidence, rebuilds
the active appointment ledger, and writes the readiness marker. Failure rolls
back all document changes; index preparation happens before that transaction.
Repeated apply preserves versions and does not duplicate unchanged audit entries.
Then set BOOKING_POLICY_V2_ENABLED=true in server configuration and restart the
new backend. Startup verifies indexes, the marker and a consistent snapshot of
legacy metadata/ledger coverage; missing prerequisites prevent activation.
Disabling the flag pauses new booking writes without reverting to old rules.

For rollout prerequisites, monitoring, and recovery, see [Booking operations](../../backend/BOOKING_ROLLOUT.md).
