# Product features

See the [product personas](personas.md) for user scenarios and the [gap map](gap-map.md) for related work.

## Existing Features list

- **Member registration and login:** REST signup for USER, DOCTOR, and CLINIC
  accounts with email ownership proof, password hashing, input validation, and JWT access tokens.
  The backend supports verification codes, resend limits and single-use signup proof;
  Next.js patient signup includes code entry, verification status and resend timing.
- **Username validation:** Signup and profile username edits accept 6–40 English
  letters, numbers, or `_ # $ % ! & ?`, trim surrounding whitespace, and preserve
  display capitalization. A private lowercase key, unique database index and
  collection validator enforce case-insensitive uniqueness after the required offline
  migration. Signup, Google account creation and username edits maintain the key.
  A rate-limited [availability API](../architecture/architecture-backend.md#username-availability)
  supports signup and profile editing; checks do not reserve usernames.
- **Session refresh:** Rotating refresh tokens with expiry and reuse rejection.
- **Password recovery backend:** Email reset requests, ten-minute single-use links,
  atomic password/session invalidation and queued confirmation emails. Default off
  pending production prerequisites and coordinated release; see the [recovery plan](../../backend/PASSWORD_RECOVERY_PLAN.md).
- **Member editing:** Authenticated GraphQL `updateMember` edits your profile/contact
  fields, changes passwords with current-password verification and confirmation, and
  saves uploaded profile images. Password changes invalidate existing sessions;
  successful image replacement deletes the previous owned image.
- **Account deletion backend:** Authenticated USER, DOCTOR, and CLINIC accounts can
  read complete commitment counts and soft-delete through `updateMember` after
  commitments clear. Closure invalidates sessions and detaches clinic affiliations.
  The My Page dialog is pending. See the [account deletion contract](../../backend/ACCOUNT_DELETION_PLAN.md).
- **Google sign-in API:** Nonce-bound Google ID-token verification, automatic USER
  registration without phone/password, unique eight-digit generated usernames,
  and the existing access/refresh session contract. Next.js includes the Google
  button/callback flow; successful live provider login remains unverified.
- **Authentication protection:** Authentication rate limiting and current-account
  checks for protected appointment operations.
- **Doctor background:** Public member profiles include optional doctor-supplied
  education, spoken languages and years of experience. Authenticated doctors can
  edit their own background through `updateMember`; patient/clinic accounts cannot
  write these fields. Ratings/reviews remain planned under FI-12.
- **Public member profiles:** GraphQL lookup for active USER, DOCTOR, and CLINIC
  members, with private contact and credential fields excluded.
- **Private current-member profile:** Authenticated `myProfile` returns your profile,
  email, phone, and `canChangePassword` for settings screens. Public queries retain
  their existing fields.
  Public clinic discovery remains available through `getClinics` and `getClinicDoctors`;
  doctor cities are derived from their current clinics in both doctor-directory queries.
- **Clinic and doctor cities:** Clinics must select a city from MediBridge’s 10-city
  `Location` enum during signup. Doctor cities are derived from their current clinic
  in auth responses and public profiles, including the doctor directory.
- **Public doctor and clinic search:** GraphQL `searchDoctors` and `searchClinics`
  search full names/clinic names with city and specialty filters, alphabetical
  sorting, server pagination and matching totals. Public-only results require active
  clinics and approved doctors for doctor discovery/specialty matching. Verified
  against disposable MongoDB. `suggestDoctorNames` / `suggestClinicNames` return up
  to eight distinct, filter-aware names after two characters; frontend integration
  is implemented on `/doctors` and `/clinics`. Legacy
  discovery queries remain available with their 100-record limits.
- **Image uploads:** Authenticated GraphQL single/batch PNG, JPEG, and WebP uploads
  for member/clinic images; up to five files, 10 MB each, with public URLs and local disk storage.
- **Clinic/doctor calendar APIs:** Authorized, paginated calendar snapshots and
  revision-based polling for committed changes. The Next.js workspace consumes these APIs.
- **My Appointments API:** Current patients can list their own appointments with
  bounded cursor pagination and optional status/UTC date filters. The Next.js patient screen consumes this API.
- **Appointment booking:** Authenticated USER booking through GraphQL and REST,
  creating an immediately CONFIRMED, specialty-aware 30-minute appointment. Writes
  require policy V2 activation and completed migration. Production Compose enables
  booking and the waitlist stack by default; bare-process flags remain opt-in.
- **Booking validation:** Approved doctor affiliation, active clinic/doctor checks,
  clinic-timezone slot alignment, weekday 09:00–17:00 hours with a 12:00–13:30 lunch break, weekly working hours, date-specific overrides,
  occupied-slot checks backed by a unique active-slot index, transactional 24-hour
  spacing at one clinic/specialty across doctors, and patient overlap prevention
  across clinics/specialties. Conflicts preserve existing commitments.
- **Clinic scheduling:** Clinics list and approve/reject pending doctor affiliations,
  replace weekly working hours, and manage date-specific hours/closures through
  guarded GraphQL mutations. Edits preserve existing bookings and waitlist targets.
- **Dynamic appointment slots:** Public GraphQL queries generate clinic-local
  30-minute slots for up to 31 days, showing occupancy and allocation holds without
  patient details. Waitlist policy eligibility and flag-controlled enrollment are shown.
- **In-app notifications:** Durable waitlist notices, private paginated inbox/read APIs,
  retryable delivery and operator aggregate status. Lifecycle and delivery flags
  default off; the Next.js patient notification center consumes the delivered inbox.
- **Waitlists and replacement:** Patient enrollment/withdrawal with recorded consent,
  FIFO ordering and scoped reads. All four booking/waitlist replacements are atomic
  and version checked. Enrollment/replacement flags default off; the FIFO worker is implemented behind a notification-delivery release gate.
- **Appointment lifecycle:** Patients/the owning clinic can cancel confirmed visits
  before start; clinics record completion/no-show at or after the end. Repeated
  identical actions are idempotent; appointment/ledger/outbox changes are atomic.
- **Clinic bookings:** Clinics create PHONE/WALK_IN bookings for existing active
  patients using the same scheduling/conflict rules, with clinic identity from auth.
- **Appointment lookup:** GraphQL and REST retrieval for the appointment's patient,
  doctor, or clinic, with ownership checks.
- **API documentation:** Swagger UI and OpenAPI JSON for REST, plus a GraphQL
  schema and development GraphiQL interface.
- **Request logging:** Pino JSON logs on stdout and in the configured file, with
  HTTP/GraphQL timings and failure statuses; request payloads and raw exceptions
  are excluded. See [logging configuration](../architecture/architecture-backend.md#application-logging).
- **Service monitoring:** API information, liveness and database readiness checks,
  and a public status page with manual refresh and automatic polling.
- **Next.js doctor and clinic profiles:** Cards open `/doctors/[id]` and
  `/clinics/[id]`, with photos, doctor education/experience/languages, clinic links
  and clinic teams. Doctor availability uses clinic-local monthly slots; dates
  without free times are disabled and free times link to booking review. Doctors
  edit background through My Page. Five empty stars mean unrated; patient reviews
  remain planned. Requires the extended backend member schema.
- **Next.js discovery:** `/doctors` and `/clinics` share server name/city/specialty
  search, alphabetical sorting, removable filter chips, centered pagination, name suggestions and shareable
  URLs. Clinic cards open public clinic-specific doctor previews with View times
  links. The homepage retains local clinic discovery from the first100 public
  doctors. Ratings remain labeled placeholders; combined local browser acceptance passed.
- **Next.js navigation:** Desktop/mobile My Care appears after sign-in, with
  Workspace for clinic/doctor accounts. The hero banner and shared footer identify the service
  as helping people currently in South Korea find clinics and doctors.
- **Next.js authentication:** `/auth` offers email/password login, patient signup,
  and optional Google popup sign-in. A same-origin session bridge keeps rotating
  refresh tokens in HttpOnly cookies; access tokens stay in memory. Reload restores
  valid sessions. Sign-out clears browser state/cookies without claiming backend
  revocation. Email/password/refresh browser integration passed locally; real
  Google login and production proxy/TLS behavior remain unverified.
- **Next.js booking handoff:** Profile-selected appointment times survive sign-in/
  signup and open a freshly checked review, with visible booking progress. Final
  confirmation remains explicit. The booking calendar separates appointment and
  waitlist modes, disabling dates without matching eligible times. Reviews include
  visit details and Change time; receipts link to the returned care record.
- **Next.js patient care:** `/book`, `/appointments`, and `/waitlist` provide real
  clinic-local times with a visual month calendar, immediate confirmation, private paginated lists/details,
  cancellation, consent-based enrollment/withdrawal, structured Keep/Replace
  conflicts, and all four atomic replacement directions. Lost responses trigger
  read reconciliation without automatic mutation replay. Chrome with real Nest
  and disposable MongoDB verified these journeys, target-race rollback, the
  48-hour explanation, and mobile/keyboard booking. Backend flags/release gates
  still govern availability; automatic promotion remains paused pending rollout.
- **Next.js staff workspace:** `/workspace` offers clinic/doctor day and seven-day
  calendars with revision polling, consistent paginated snapshots and reconnect
  resync. Clinics review doctor applications, replace schedules, create phone/walk-in
  visits for existing patient IDs, cancel future visits and record final outcomes.
  Doctors see their own read-only schedule. Lost responses are checked without
  mutation replay. Saved schedule configuration cannot be read through the API;
  those forms are explicit replacement drafts. Local real-API/browser checks passed,
  including outage recovery, promoted-source visibility under a fixture-only worker
  hook, foreign-scope denial, mobile details and 150-row pagination/restart.
- **Next.js patient notifications:** `/notifications` shows the private delivered
  inbox, unread filtering/count and explicit read states. Historical notices resolve
  fresh owned appointment/waitlist/slot details; stale opening alerts never imply
  a reservation. Target links reread state and require explicit booking confirmation.
  Real local API/browser checks passed for promotion-to-inbox delivery, transient
  delivery retry/replay, canceled/occupied targets, lost mark-read responses,
  exact-slot booking, mobile/keyboard interaction and read-outage recovery. IN_APP
  is the configured channel; production worker flags and promotion gate remain unchanged.
- **Next.js My Page:** `/mypage` provides private profile editing, optional password
  changes, and image preview/upload/removal. USER, DOCTOR and CLINIC accounts can
  review account-deletion commitments with complete counts, paginated lists and
  permitted cancellation actions. Closure requires explicit agreement and fresh readiness,
  with confirmed-success navigation, uncertain-response recovery and retryable sign-out.
  Earlier focused tests and a local
  browser fixture passed; live profile storage/password flows remain unverified.

Update this list whenever a new feature is added. Keep entries aligned with the
implemented behavior, and revise them when features change or are removed.

See the [clinic scheduling operations](../api/appointments.md#clinic-schedules-and-slots-graphql)
for approval and hours. Booking requires [policy V2 activation](../operations/booking-policy-v2.md).

## Known limitations

- Email verification passed local real-Gmail signup/login/refresh acceptance;
  application-database setup and coordinated deployment remain unverified.
- Logout/revocation endpoints are not implemented.
- Swagger response schemas are incomplete.
- Booking, migration and concurrency are tested against disposable MongoDB;
  application-database cutover, staging/production deployment and Atlas rollout remain unverified.
- FIFO promotion, lifecycle and IN_APP delivery passed a normal-worker local browser pilot;
  all flags still default off. External delivery providers remain unconfigured.
- Authentication rate limiting is per process, without a shared multi-instance store.
- Production deployment files are aligned locally; actual image startup, migration
  state and live feature activation still require VPS verification.
