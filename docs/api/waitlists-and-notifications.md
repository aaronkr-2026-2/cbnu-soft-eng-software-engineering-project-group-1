# Waitlists and notifications

See [appointments and schedules](appointments.md) for booking and clinic availability.

## Waitlist enrollment and replacement (GraphQL)

Step 6 adds authenticated patient operations. Both new flags default to false:
WAITLIST_ENROLLMENT_ENABLED requires BOOKING_POLICY_V2_ENABLED; then
COMMITMENT_REPLACEMENT_ENABLED enables replacements. Invalid flag combinations
fail startup. Reads and withdrawal remain available while enrollment is paused.
No application environment has been enabled as part of this change.

```graphql
mutation Join($input: JoinWaitlistInput!) {
  joinWaitlist(input: $input) {
    _id version status startsAt queuePosition automaticBookingEligible automaticBookingEnabled
  }
}
mutation Leave($id: ID!) {
  leaveWaitlist(id: $id) { _id status version }
}
query Mine($input: MyWaitlistInput!) {
  myWaitlist(input: $input) { entries { _id version status startsAt } nextCursor }
}
mutation Replace($input: ReplaceCommitmentInput!) {
  replaceCommitment(input: $input) {
    kind appointment { _id version status } waitlist { _id version status queuePosition }
  }
}
```

JoinWaitlistInput contains doctorId, clinicId, specialty, UTC startsAt and
`automaticBookingConsent: true`. The exact slot must be occupied, otherwise valid,
and at least 48 elapsed hours away (exactly 48 allowed). Consent time/policy and a
server-assigned FIFO sequence are persisted. The same clinic/specialty 24-hour
commitment rule applies across doctors; exactly 24 hours is allowed. Duplicate
active entries fail. Withdrawing and joining again gets a new queue position.

ReplaceCommitmentInput contains originalKind (APPOINTMENT or WAITLIST), originalId,
originalVersion, destinationKind and destination (booking fields, plus true consent
for a waitlist). All four directions share one transaction; only the specified
original is excluded from conflict checks. Destination failure rolls back the
original, queue position, ledger, holds and release events. Stale versions and
same-kind/same-target requests fail. Replacing an appointment with a waitlist
forfeits the confirmed appointment only when enrollment succeeds.

getWaitlist(id: ID!) permits the patient or owning clinic; clinics cannot see FIFO
sequence/position. myWaitlist accepts limit (default 20, max 100), after (the previous
nextCursor) and optional status. Own doctors and clinics can call
getWaitlistCount(doctorId: ID!, startsAt: DateTime!); doctors cannot read entry details.
Other participants cannot enumerate entries through these operations.

Ordinary booking of one's matching waitlist slot fulfills that entry atomically.
It cannot jump a held queue outside the cutoff. Withdrawal of the last active
waiter releases the hold; withdrawing a fulfilled entry never cancels its appointment.
`automaticBookingEnabled` reflects the validated promotion configuration. automaticBookingEligible
reflects the current cutoff; the Step 8 lifecycle worker persists
NOTIFICATION_ONLY/EXPIRED transitions when enabled. Existing active
entries remain commitments until explicitly closed. Clients must refetch after an
uncertain/busy response before retrying or confirming a replacement.

## FIFO promotion worker (Step 7)

AppointmentPromotionService processes private SLOT_RELEASED events with QUEUE or
UNAVAILABLE hints. It claims one event per poll using a unique token and a
30-second lease. Expired claims are recoverable by another instance; every
transaction fences the current token and checks the slot generation. When enabled, polling runs in the Nest process at one-second intervals and
stops on module shutdown. No worker API or new queue dependency is introduced.

The worker selects ACTIVE entries by server FIFO sequence, then locks the doctor,
patient and slot and rechecks the head. It verifies consent, current patient and
clinic/doctor eligibility, schedule, occupancy, specialty spacing and patient
appointment overlap. Definite eligibility failures become INELIGIBLE with a safe
reason; database failures preserve the head and retry. NOTIFICATION_ONLY entries
are never automatically booked. A claim handles at most 25 candidates before
rescheduling; exhausted eligible queues release the hold for normal booking.

Successful promotion atomically creates a CONFIRMED appointment with source
WAITLIST, fulfills the selected entry, changes the active ledger, releases the hold,
and saves WAITLIST_BOOKING_CREATED plus the Step 8 delivery intent. Replays and
stale owners cannot create another booking. The cutoff is checked inside the
allocation transaction: exactly 48 hours is allowed; inside 48 hours no automatic
booking commits. Such releases become DEFERRED with MANUAL_CUTOFF (or SLOT_STARTED),
and the hold is released. The Step 8 lifecycle worker consumes that durable handoff for notification
fan-out/expiry. Existing MANUAL releases are consumed by the separate Step 8 lifecycle worker.

Worker state is persisted in appointment_events: state, attempts, claimToken,
leaseUntil, nextAttemptAt, lastFailureCode, processedAt and result. Failures use
WORKER_RETRY with exponential backoff capped at 60 seconds; bounded batches use
BATCH_LIMIT and a one-second delay. Error payloads and patient details are not logged.
Operators can inspect aggregate pending/retrying/expired-claim counts and last safe
failure codes through private database tooling. Public status endpoints expose no
queue records. The read-only `npm run booking:status` command now provides aggregate
backlog/latency and snapshot reconciliation. Step 12 tests include actual killed
worker processes, expired-lease takeover, replay and read-state preservation.

WAITLIST_PROMOTION_ENABLED defaults to false. Enabling it requires booking V2,
enrollment, IN_APP notification delivery and lifecycle flags. The patient-visible
flow is verified locally; staging/production activation still requires the controlled
procedure in [Booking operations](../../backend/BOOKING_ROLLOUT.md). No environment is
activated merely by deploying this code.

## Cutoff lifecycle and in-app notifications (Step 8)

Inside 48 hours, cancellation atomically captures one manual-opening delivery intent
per active recipient. It checks current schedule/occupancy and the slot generation;
no automatic booking is created. Recipients are captured before the cancellation
commits, so delayed delivery or subsequent withdrawal cannot lose the opening's
recipient snapshot. Replay uses the same event ID; a distinct opening event may
produce another notice. Alerts explicitly promise no reservation.

AppointmentWaitlistLifecycleService handles manual/deferred releases, moves ACTIVE
entries to NOTIFICATION_ONLY strictly inside 48 hours, and expires unfilled entries
at slot start. Status/version and the active ledger change together under the
existing doctor/patient/slot locks. Withdrawal remains supported. When a booking
succeeds, it records a durable queue-sequence high-water mark; cleanup closes the
remaining old entries with SLOT_TAKEN. Later enrollments survive older cleanup jobs.
Entries pending that cleanup cannot be promoted or reused for replacement; a fresh
same-slot enrollment closes one's old entry and gets a new FIFO position. Cleanup
is eventual and resumes after a pause/restart, rather than locking every patient
inside the booking transaction.

The private notification_outbox stores WAITLIST_JOINED, WAITLIST_BOOKING_CREATED,
SLOT_OPEN_FOR_MANUAL_BOOKING and WAITLIST_EXPIRED intents. Event + recipient + IN_APP
is unique. NotificationService claims deliveries with a token/30-second lease and
atomically upserts the inbox item and acknowledges delivery on a replica set.
Retries/backoff and expired-lease recovery never recreate appointments or undo
successful bookings. Replays preserve read state. Safe failure code
IN_APP_DELIVERY_RETRY and aggregate operator counts expose failures without payloads.

Two independent flags default to false: WAITLIST_LIFECYCLE_ENABLED runs cutoff and
cleanup work; WAITLIST_NOTIFICATIONS_ENABLED runs in-app delivery. Both require the
verified migration marker, including while new booking is paused. Pausing delivery
preserves pending intents and does not pause lifecycle processing. Each worker polls
once per second, processes at most 25 units per poll and drains its current unit on
shutdown. No application configuration was activated by this change.

```graphql
query Inbox($input: MyNotificationsInput!) {
  myNotifications(input: $input) {
    entries {
      _id type message waitlistId doctorId clinicId startsAt endsAt
      appointmentId occurredAt readAt
    }
    nextCursor unreadCount
  }
}
mutation Read($id: ID!) {
  markNotificationRead(id: $id) { _id readAt }
}
query DeliveryStatus {
  notificationDeliveryStatus { pending processing delivered retrying expiredClaims }
}
```

Inbox/read operations require a current USER Bearer token and always scope to that
patient. Pagination is newest occurrence first; limit defaults to 20 (max 100),
with nextCursor passed as after. Read is idempotent. DeliveryStatus requires ADMIN
and returns aggregate counts only. Private outbox event IDs, claims, failure payloads
and other patients' appointment IDs are never included in patient output.

Targets can now be resolved through notificationContext (Step 11 backend), which
returns current appointment/slot/waitlist data with the needed specialty. Existing
getAppointment/getAvailableSlots reads remain available. The browser must fetch current state
before booking or treating an old notice as confirmation. The Next.js Step 11
notification center and current-target links passed local real-API/browser checks.
No email/SMS provider is configured; IN_APP is the implemented delivery adapter.
Automatic promotion remains disabled pending the separate controlled rollout.

## Notification center backend (Step 11)

The existing in-app channel now has owned detail and current-target lookups.
`getNotification(id: ID!)` returns the patient's historical notice without marking
it read. `myNotifications(input: {unreadOnly: true})` filters unread items while
unreadCount remains the patient's total unread count. Its cursor remains usable
after that cursor notice is marked read. Default/all-item pagination is unchanged.

```graphql
query NoticeTarget($id: ID!) {
  notificationContext(id: $id) {
    notification { _id type message readAt }
    targetKind checkedAt
    appointment { _id status source version startsAt endsAt }
    slot { doctorId clinicId specialty startsAt clinicTimezone state }
    waitlist { _id specialty status appointmentId }
  }
}
```

Only the notification ID is accepted; patient and target references are resolved
server-side after ownership validation. Current USER authentication is required for
both lookups. Foreign IDs return NOT_FOUND; staff roles cannot read patient notices.
These queries are no-store and do not change read state. Use markNotificationRead
explicitly when the future UI decides the notice has been seen.

| targetKind | Current data |
| --- | --- |
| APPOINTMENT | The patient's current appointment, including cancellation/completion/no-show status |
| SLOT | Current public slot data; inspect state, which can be OCCUPIED or UNAVAILABLE |
| WAITLIST | The patient's current entry, including terminal state and recorded specialty |
| UNAVAILABLE | Missing reference, past/closed slot or ineligible target; the historical notice remains readable |

Manual alerts are historical opening events, never reservations. A delayed alert
can resolve to OCCUPIED after another patient books; no new owner's appointment or
identity is returned. Exact-slot lookup uses the clinic-local date (including UTC
day boundaries) and the existing schedule/eligibility rules. checkedAt is the server
evaluation time, not a reservation or atomic booking guarantee. Availability remains
advisory; creation must revalidate conflicts/occupancy. Database failures remain
request errors instead of being reported as a known closed target.

In-app delivery is verified through the real MongoDB/HTTP API from promotion to
inbox, including current status after cancellation, late/manual alerts, unread
paging, outage/restart retries, duplicate replay and stale-claim takeover. Required
booking intents remain pending during delivery outages and can drain while new
booking/enrollment are paused. There is no delivery-preference API that suppresses
required booking notices; unreadOnly changes only a read view. IN_APP is the only
configured channel; no external email/SMS provider has been selected or contacted.
The Next.js notification center and target links passed the local Step 12 native-worker
pilot. Only the local demo configuration was enabled; no staging/production flags or
deployment changed.
