# Appointments and schedules

Use this reference to find available slots, book or change visits, and work with patient and staff calendars.

## Get an appointment

```http
GET /appointment/<appointment-id>
Authorization: Bearer <accessToken>
```

No request body is needed. The ID must be a 24-character MongoDB ObjectId.
The endpoint returns the appointment object directly, with UTC ISO date strings,
participant IDs, status, duration, change-request/cancellation details, and timestamps.
It does not populate member records or expose their credentials; responses use
`Cache-Control: no-store`.

Access is based on the authenticated member's current database role:

- `USER`: the appointment's `patientId` must match the member ID.
- `CLINIC`: the appointment's `clinicId` must match the member ID.
- `DOCTOR`: the appointment's `doctorId` must match the member ID. Another doctor
  in the same clinic cannot view it.

This route grants no ADMIN override. Missing appointments and appointments outside
these access rules both return 404. Malformed appointment IDs return 400 for
an authenticated caller. Missing/invalid/expired access tokens, missing accounts,
and suspended/deleted members return 401. Refresh tokens cannot authorize this route.
Current account status and role are checked on every request, including after a
previously valid token was issued. Existing appointments in any status can be read
by their matching participants; this endpoint does not create appointments.

## Clinic schedules and slots (GraphQL)

Schedule mutations require a current CLINIC Bearer token and a doctor approved at
that clinic. They use replica-set transactions and can be configured before
booking policy activation. Existing REST routes remain unchanged.

| Operation | Access / behavior |
| --- | --- |
| myClinicDoctors | CLINIC; up to 100 active doctors at its own clinic, including pending affiliations; public profile fields only |
| reviewDoctorAffiliation(doctorId, approve) | Owning CLINIC; approve/reject a PENDING affiliation; repeated identical decisions are harmless. Approved affiliations cannot be revoked through this operation. |
| setDoctorWeeklyHours(input) | Owning CLINIC; atomically replaces all weekly intervals; an empty list clears them |
| setDoctorDateOverrides(input) | Owning CLINIC; replaces one clinic-local date's overrides; an empty list restores weekly hours |
| getAvailableSlots(input) | Public; active clinic/approved doctor/offered specialty; inclusive clinic-local date range of 1–31 days |

For example, review a pending application and configure split Monday hours:

```graphql
mutation Review($doctorId: ID!) {
  reviewDoctorAffiliation(doctorId: $doctorId, approve: true)
}
```

```graphql
mutation Hours($input: DoctorWeeklyHoursInput!) {
  setDoctorWeeklyHours(input: $input)
}
```

```json
{
  "input": {
    "doctorId": "<doctor-member-id>",
    "intervals": [
      { "weekday": 1, "startMinute": 540, "endMinute": 720 },
      { "weekday": 1, "startMinute": 810, "endMinute": 1020 }
    ]
  }
}
```

Weekdays are 0=Sunday through 6=Saturday; intervals use minutes since local
midnight. They must be positive, aligned to 30 minutes and non-overlapping within
a day (maximum 56 weekly intervals). Booking and slot reads always enforce Monday–Friday
09:00–17:00 with lunch from 12:00–13:30, in the clinic timezone. These split hours
generate 13 complete slots; none crosses lunch or closing time. Doctors with no
weekly schedule use these standard hours automatically. Once any weekly intervals
are configured, omitted weekdays are closed. Clearing all weekly intervals restores
the standard hours; use UNAVAILABLE overrides for closures. Custom hours can change
the schedule within the standard working windows, but cannot open lunch, evenings,
or weekends. Different doctors keep separate hours.

Date override input is `{ doctorId, date, overrides }`, with at most 16 rows.
Each row has type CUSTOM_HOURS or UNAVAILABLE and optional startMinute/endMinute.
CUSTOM_HOURS requires both limits and replaces weekly hours on that date;
UNAVAILABLE blocks its interval, or the whole date when both limits are omitted.
A single missing limit is invalid. Rows of the same type cannot overlap and all
rows need distinct start minutes, matching the existing stored schedule format.

```graphql
mutation Overrides($input: DoctorDateOverridesInput!) {
  setDoctorDateOverrides(input: $input)
}
```

```graphql
query Slots($input: AvailableSlotsInput!) {
  getAvailableSlots(input: $input) {
    doctorId clinicId specialty clinicTimezone
    startsAt endsAt state waitlistEligible canJoinWaitlist
  }
}
```

Slots input contains doctorId, clinicId, specialty, fromDate and toDate; dates are
YYYY-MM-DD in clinic time. Returns future scheduled slots as UTC timestamps.
AVAILABLE means unoccupied, OCCUPIED includes PENDING/CONFIRMED reservations, and
UNAVAILABLE indicates allocation is pending. Closed/break periods return no slots.
`waitlistEligible` describes occupied-slot policy eligibility at least 48 hours
ahead; `canJoinWaitlist` also requires WAITLIST_ENROLLMENT_ENABLED=true and booking policy V2.
No patient identity or queue membership is exposed. Availability is advisory,
not a reservation or proof that the patient passes booking conflict checks.

Schedule edits return CONFLICT if they would invalidate an existing future/in-progress
booking or active waitlist target. Resolve those commitments first; edits never
move or cancel them. Booking and schedule writes share a doctor gate, so a racing
booking cannot bypass this preservation check. Candidate generation and booking
reuse the same clinic-timezone alignment and override calculations, including DST.

## Book an appointment

```http
POST /appointment/bookAppointment
Authorization: Bearer <USER-accessToken>
Content-Type: application/json
```

```json
{
  "doctorId": "<doctor-member-id>",
  "clinicId": "<clinic-member-id>",
  "specialty": "CARDIOLOGIST",
  "startsAt": "2030-01-07T10:00:00+09:00"
}
```

The caller must be an active USER; patient identity comes from authentication.
`specialty` is required and must be a DoctorSpecialization offered by that doctor.
The API rejects client-supplied patientId, status, source, version, endsAt and
visit duration. Start must be a future ISO timestamp with an explicit timezone,
aligned to a clinic-local :00/:30 boundary. The server returns HTTP 201 with a
CONFIRMED appointment, its recorded specialty, source ONLINE, and an opaque version.

The active clinic and its active doctor must have APPROVED affiliation. Working
hours default to Monday–Friday 09:00–12:00 and 13:30–17:00 when no weekly
schedule is saved. Configured weekly hours use the clinic-local weekday;
CUSTOM_HOURS replace weekly hours for that local date, and UNAVAILABLE blocks
overlapping intervals or a whole day. All schedules stay within those standard
working windows. The
complete 30-minute slot must fit. Clinics manage approval and schedules through
the GraphQL operations above.

For the same patient, clinic and booked specialty, active commitments must start
at least 24 elapsed hours apart across all doctors. Exactly 24 hours is allowed.
Active appointments also cannot overlap across any clinic/specialty; adjacent
appointments are allowed. Appointment and ledger writes share one transaction;
the unique active doctor/start index remains a final occupancy safeguard.

REST conflicts use HTTP 409 and `booking: { reason, existingCommitments, choices }`.
COMMITMENT_CONFLICT and PATIENT_OVERLAP include only the caller's own blocking
commitment summaries (kind, ID/version, doctor/clinic, specialty, times and status).
SLOT_OCCUPIED/SLOT_UNAVAILABLE expose no other patient's details. Choices contain KEEP for own commitment conflicts and REPLACE when enabled for
one future replaceable blocker. The server revalidates every replacement. Ordinary booking never cancels or replaces an existing appointment.

Other errors: 400 for invalid input/specialty/slot or clinic/doctor relationships;
401 for invalid/currently revoked sessions; 403 for non-USER callers; 503 with
FEATURE_DISABLED or MIGRATION_REQUIRED until activation is ready. Responses are
no-store. Historical records remain participant-scoped and retain their statuses;
specialty/version may be absent until resolved/migrated, and source reads as LEGACY.
There is no arbitrary status-edit or legacy PENDING creation endpoint; supported
transitions are described below.

Before turning on booking writes, follow [booking policy V2 activation](../operations/booking-policy-v2.md).

## GraphQL appointments

Appointments support GraphQL at `POST /graphql`. Signup, login, and refresh remain REST endpoints. Existing appointment
REST routes remain available and call the same service.

In Postman, use GraphQL body mode with `http://localhost:3333/graphql` (or your
configured API port). Add `Authorization: Bearer <accessToken>` and send:

```graphql
mutation BookAppointment($input: BookAppointmentInput!) {
  bookAppointment(input: $input) {
    _id
    patientId
    doctorId
    clinicId
    startsAt
    endsAt
    durationMinutes
    specialty
    source
    version
    status
  }
}
```

Variables:

```json
{
  "input": {
    "doctorId": "<doctor-member-id>",
    "clinicId": "<clinic-member-id>",
    "specialty": "CARDIOLOGIST",
    "startsAt": "2030-01-07T10:00:00+09:00"
  }
}
```

Fetch one appointment:

```graphql
query GetAppointment($id: ID!) {
  getAppointment(id: $id) {
    _id
    startsAt
    endsAt
    status
    doctorId
    clinicId
    patientId
    doctorChangeRequest {
      type
      status
      reason
    }
  }
}
```

Variables: `{ "id": "<appointment-id>" }`.

All existing booking prerequisites, current-account checks, and ownership rules
apply. For bookAppointment, patientId comes from authentication; clinic creation
uses an existing patient ID as described below. ID values
are strings; output dates are UTC ISO timestamps. Member relations are not
populated by these operations.

Inspect GraphQL's `errors` array even for HTTP 200 responses. Application errors
use codes such as `UNAUTHENTICATED`, `FORBIDDEN`, `BAD_USER_INPUT`, `NOT_FOUND`, and
`CONFLICT`. Internal error details and stack traces are not returned; response
caching is disabled. Booking conflicts additionally expose the same allowlisted
`{ reason, existingCommitments, choices }` at `errors[].extensions.booking`.
No REPLACE choice is advertised before the replacement API exists. GraphiQL is available at `/graphql` outside production.

The schema is generated from DTO decorators in memory. `AppointmentResolver`
handles GraphQL arguments/context and delegates to `AppointmentService`.
Setup follows the [Nest GraphQL guide](https://docs.nestjs.com/graphql/quick-start).

## Appointment changes and clinic bookings (GraphQL)

All three operations require a current Bearer token and verified booking migration
on a replica set. New clinic bookings also require BOOKING_POLICY_V2_ENABLED=true;
cancellation/outcomes remain available when new bookings are paused. The offline
migration procedure still requires stopping all API/worker writers.

| Operation | Allowed actor and transition |
| --- | --- |
| cancelAppointment(id) | Own patient or owning CLINIC; CONFIRMED → CANCELED strictly before start |
| setAppointmentOutcome(id, outcome) | Owning CLINIC; CONFIRMED → COMPLETED or NO_SHOW at/after visit end |
| createClinicAppointment(input) | CLINIC; existing active USER, approved own-clinic doctor; PHONE or WALK_IN source; creates CONFIRMED |

Identical repeated cancellation/outcomes return the existing result without another
release/event. Other terminal transitions conflict. Unrelated records return
NOT_FOUND; doctors/ADMIN receive no cancellation or outcome override. Changes bump
the opaque appointment version and record lastChangedBy; cancellation records
canceledAt/canceledBy. No action silently replaces another commitment.

```graphql
mutation Cancel($id: ID!) {
  cancelAppointment(id: $id) { _id status version canceledAt canceledBy }
}
```

```graphql
mutation Outcome($id: ID!, $outcome: AppointmentOutcome!) {
  setAppointmentOutcome(id: $id, outcome: $outcome) { _id status version }
}
```

```graphql
mutation ClinicBooking($input: ClinicAppointmentInput!) {
  createClinicAppointment(input: $input) { _id patientId clinicId source status }
}
```

```json
{
  "input": {
    "patientId": "<existing-patient-member-id>",
    "doctorId": "<own-clinic-doctor-id>",
    "specialty": "CARDIOLOGIST",
    "startsAt": "2030-01-07T10:00:00+09:00",
    "source": "PHONE"
  }
}
```

Clinic ID is derived from the caller and is not an input field. Guest patients are
not supported. Staff booking enforces the same patient-wide conflicts as online
booking, but conflict errors omit commitment details to protect other clinics'
records. Input cannot set status, version, duration or end time.

Status changes remove the active commitment and save APPOINTMENT_STATUS_CHANGED
in appointment_events within the same transaction. Cancellation also saves
SLOT_RELEASED with a stable event ID, appointment version and slot generation.
Manual allocations advance the generation so older openings become stale. Events
remain private. Step 7 consumes queue-release events; status and notification events
are handled by the Step 8 delivery outbox. The in-app inbox API is implemented;
its patient-visible center is implemented in Next.js Step 11.

If a cancellation has waiting entries at least 48 hours before start, the slot
stays behind its allocation gate for queue processing. Inside 48 hours it is open
for manual competition if current schedule/eligibility permits; the release event
feeds the Step 8 notification/lifecycle work. Release events for closed/ineligible schedules
have mode UNAVAILABLE and do not announce bookable time. With no waiting entries,
available slots also open manually outside the cutoff. Release modes are snapshots:
workers must recheck the current generation, occupancy, schedule and actual
allocation-time cutoff.

## Clinic and doctor calendars (Step 10 backend)

Calendar synchronization uses authenticated GraphQL polling over the existing HTTP
transport. There is no WebSocket/SSE deployment configuration verified in this repo;
this implementation needs no broker, long-lived connection or process-local feed.
Every request verifies the current Bearer session and reads an authoritative MongoDB
snapshot. A replica set is required. New-booking flags/migration readiness do not
block authorized historical calendar reads.

```graphql
query Calendar($input: CalendarInput!) {
  myCalendar(input: $input) {
    revision nextCursor clinicTimezone
    entries {
      _id patientId doctorId clinicId clinicTimezone
      specialty source version startsAt endsAt durationMinutes status
    }
  }
}
query WatchCalendar($input: CalendarUpdatesInput!) {
  calendarUpdates(input: $input) { revision changed pollAfterSeconds }
}
```

Both inputs require from/to DateTime bounds (UTC instants, from before to, at most
31 elapsed days), with an optional doctorId. Clinics see only appointments recorded
at their own clinic; a doctor filter intersects that scope. Doctors see only their
own appointments and cannot select another doctor. Patients use myAppointments;
ADMIN does not grant clinical calendar access. No target clinic/patient ID is accepted.
Entries overlap the requested window (`startsAt < to && endsAt > from`) and include
all statuses. Times stay UTC; clinicTimezone supplies display context and may be
null for incomplete historical clinic metadata. Empty windows also return the
clinic/current doctor's clinic timezone when available.

CalendarInput additionally accepts limit (default/max100), after (the previous
nextCursor) and revision. Pages order by startsAt then ID. Every continuation page
requires the first page's revision. If data changed, CONFLICT requires restarting
the first page; results are never silently truncated. Windows above5000 appointments
must be narrowed or filtered to one doctor. These are calendar read limits, not
booking limits. The per-clinic/per-doctor time/ID indexes support bounded reads.

CalendarUpdatesInput accepts knownRevision. Poll at the returned pollAfterSeconds
(currently5). When changed is false, retain the complete local snapshot. When true,
fetch myCalendar from the first page, collect all pages with the same revision, and
replace local state only after the complete window is fetched. Discard partial
pages and restart on CONFLICT. After reconnect/reload, fetch a fresh window instead
of assuming cached IDs are current. Deduplicate by appointment ID/version; never
replay a booking mutation to recover a missed calendar update.

Revisions hash the entire authorized appointment window plus its timezone context,
including pages not yet fetched. They are state tokens, not event sequences or
audit logs. Committed online, phone/walk-in, promoted and replacement bookings,
cancellations and outcomes are reflected; uncommitted/rolled-back transactions are
not published. Other doctors' or clinics' private changes do not invalidate a
scope that cannot see them. Responses remain no-store and reuse appointment output
allowlists; no patient contact or persistence-only fields are added.

Calendar revisions cover appointments/timezone context. Clinic onboarding and
schedule controls use the existing myClinicDoctors/reviewDoctorAffiliation,
setDoctorWeeklyHours/setDoctorDateOverrides and getAvailableSlots APIs; scheduling
availability remains authoritative only at booking time. The Next.js Step 10 workspace
now implements these controls and polling/reconnect behavior; see its
[verification details and limits](../../next/README.md#clinic-and-doctor-workspace-step-10).
Runtime release flags and hosting/proxy configuration remain unchanged.

## My Appointments (GraphQL, Step 9 backend)

`myAppointments` returns only the current patient's appointments. It requires a
current USER Bearer token, accepts no patient ID, and remains readable while
booking is paused. The response uses the same allowlisted fields and legacy source
fallback as getAppointment; it is marked Cache-Control: no-store.

```graphql
query MyAppointments($input: MyAppointmentsInput!) {
  myAppointments(input: $input) {
    entries {
      _id doctorId clinicId specialty source version
      startsAt endsAt durationMinutes status createdAt updatedAt
    }
    nextCursor
  }
}
```

Input is optional (defaults to `{}`). Supported fields:

| Field | Behavior |
| --- | --- |
| limit | Default 20; integer from 1 to 100 |
| after | Pass the previous nextCursor; it must reference an appointment owned by this patient |
| status | Optional AppointmentStatus filter |
| from | Optional inclusive UTC start-time lower bound (DateTime) |
| to | Optional exclusive UTC start-time upper bound (DateTime); must be after from |

Results are ordered by startsAt, then ID, ascending. Without date/status filters,
history and future appointments are included; an upcoming view can supply from.
A null nextCursor means the final page. Invalid or foreign cursors produce the same
generic BAD_USER_INPUT response. An owned cursor remains usable if that appointment
changes status; pages read current state and are not a frozen snapshot. Refetch the
first page after changing filters or after an uncertain booking/replacement result.

This returns a page object, not an appointment array. The postponed Next.js screen
must use entries/nextCursor when it is implemented. Existing backend login/refresh,
booking, lookup, slots, waitlist and replacement operations supply the other Step 9
contracts. Browser session persistence and all screens remain frontend work.
Per the October 31 scope change, remaining steps are being completed backend first;
this change does not implement any Next.js or Vite behavior.
