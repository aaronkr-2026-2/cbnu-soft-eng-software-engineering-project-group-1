# FI-13 — Clearer booking journey

Refined: December 3, 2026 (Asia/Seoul).
Status: **Completed locally.** All four steps passed on December 4, 2026.

## Goal

A patient can choose a visit, check the details, confirm once and understand whether
an appointment was booked or a waitlist entry was created. A time chosen on a
profile should not require repeating the same selections after sign-in.

## Baseline source review before implementation

The Next worktree already has numbered care-team/time sections, selected-visit
summary, review/confirmation dialog, duplicate-submit prevention and read-only
reconciliation after uncertain writes. FI-11 adds profile calendars with exact-slot
links. This item improves their presentation and handoff rather than replacing
booking rules or the existing commitment state machine.

| Area | Evidence and gap |
| --- | --- |
| Profile handoff | `components/profiles/AvailabilityCalendar.tsx` uses `slotBookingLink`; `useBookingSelection` restores an exact target, but the user still manually opens review. |
| Authentication | `PatientGate` passes the booking URL through `/auth?next=…`; `authReturn` permits internal `/book` query parameters. Verify this works through sign-in/signup and session restoration. |
| Availability | `/book` uses `BookingCalendar`, which disables past dates/weekends but does not know whether an entire day is full. The profile calendar already fetches month availability. |
| Review | `VisitSummary`, `ActionDialog` and `CommitmentView` provide details, but lack a consistent progress indicator, explicit change-time action and full address/photo/cancellation summary. |
| Outcome | The dialog already distinguishes confirmed appointments from waitlists, but uses generic “Your care, updated” and “Open My Care” wording. |
| Recovery | `useCareAction` preserves Keep/Replace, consent and lost-response reconciliation. These behaviors must survive visual changes. |

Backend source confirms that patients/the owning clinic can cancel a confirmed
appointment before its start; start-time cancellation is rejected. This does not
establish a fee/refund policy. Slots, ownership and conflicts remain server checked.

## Product decisions

### Main journey

Show **Doctor → Date & time → Review → Confirmed** as progress on `/book`.
Use one route with clear sections and the existing review dialog; avoid introducing
four new routes. Direct `/book` entry starts at care-team selection. A profile time
link carries clinic, doctor, specialty and startsAt through authentication, then
advances to Review only after the target is freshly verified as bookable.

A new explicit `review=1` query marker identifies this profile handoff. Existing
notification/legacy links keep their current behavior unless deliberately opted in.
The marker is a UI hint, never booking authorization. Open review at most once per
resolved target during a visit; closing it or editing a choice must not reopen it
through polling/rerender. Never auto-open a replacement, submit a mutation or switch
an unavailable appointment to a waitlist. Browser Back/refresh must not create a
booking, and invalid/expired links offer a fresh selection with a clear explanation.

### Date and time

Default to **Book appointment**. Fetch the selected doctor's monthly availability
using the existing public range API, clipped to the clinic-local current date and
limited to 31 inclusive dates. Enable only dates with future AVAILABLE slots.
Full/closed/past dates and dates with only allocation holds are disabled. While
loading or after a failed read, unknown availability stays disabled with Retry.

Keep **Join waitlist** an explicit separate mode on `/book`. Its calendar may
enable a full date only if a slot has `canJoinWaitlist:true`; available booking slots
must not appear as enrollable waitlist slots. If none qualify, explain that no
waitlist times are currently available. Show the existing 48-hour rule and consent
only in this mode. Profile calendars remain appointment calendars with full dates
disabled. This preserves waitlist access without confusing enrollment with booking.

Changing clinic/doctor/specialty invalidates the selected time and pending review.
Changing date clears the time. Mode changes clear incompatible selections and
waitlist consent. Abort obsolete reads and hide results for an old target/window.
Use a shared monthly-availability helper where useful; keep profile navigation
and booking confirmation responsibilities separate.

### Review and confirmation

Before the final action show:

- Doctor name and photo/fallback; clinic name and supplied address.
- Specialty, full date, start/end time, 30-minute duration and clinic timezone.
  For Asia/Seoul show “Korea time (KST, UTC+9)”; retain actual clinic-zone formatting.
- “Your time is not reserved until your appointment is confirmed.”
- “You can cancel in My appointments before the appointment starts.”

Use **Change time** and **Confirm appointment**. Changing time preserves the care
team and date, returns focus to selection and requires a new explicit review.
Missing optional address/photo uses honest fallback text/image. Missing essential
identity/timezone or failed validation blocks confirmation and offers retry.
No new medical notes, fees, insurance promises or cancellation charges are added.

Waitlist review uses **Join waitlist**, with “Joining the waitlist does not reserve
an appointment” and the existing unchecked consent. Preserve explicit comparison
and acknowledgement for replacing an existing commitment; never hide a cancellation
inside a Change time action.

After a server-confirmed appointment show **Appointment confirmed**, the final
returned visit details/reference and **View my appointments** linking to that record.
For enrollment show **You’re on the waitlist**, its reference/available queue
position and **View my waitlist**. Do not call an ACTIVE waitlist “confirmed.”
The completion state must reflect the returned or reconciled server status.

### Errors and uncertain outcomes

If a slot is taken or unavailable, show “This time is no longer available. Choose
another time.” Preserve the clinic/doctor/specialty/date and refresh availability;
do not silently choose another slot or enable another confirmation of the stale one.
An ordinary server rejection is distinct from an uncertain response: if the request
might have committed, keep the form locked for read-only reconciliation and offer
**Check booking status** / **View my appointments**, not a second booking submission.
Preserve overlap, 24-hour spacing, existing-commitment Keep/Replace and feature-paused
explanations; never flatten every server problem into “time unavailable.”

## Scope and boundaries

| Priority | Scope |
| --- | --- |
| Must have | Progress, profile/sign-in handoff, verified one-time review opening, explicit review/change/confirm and accurate success state |
| Must have | Main-calendar full-date disabling and explicit, still-reachable waitlist mode |
| Must have | Stale-slot recovery, duplicate-submit protection and unchanged uncertain-write reconciliation |
| Must have | Responsive mobile layout, keyboard/focus control and accessible progress/status announcements |
| Nice to have | Improve copy and visual spacing within these screens while retaining the established palette/components |
| Deferred | Reviews/ratings (FI-12), personal calendar export (FI-04), reminders (FI-02), payments/fees, medical-intake forms and rescheduling-policy changes |

Application work belongs in `.worktrees/next/next/`. The plan and shared roadmap
belong in `.worktrees/backend/backend/`. No backend application/schema/API change
is currently expected: reuse public profiles/slots and existing authenticated
booking/waitlist/lifecycle APIs. If integration exposes a necessary backend fix,
make it in the backend worktree and record its scope before claiming completion.
The outer main checkout stays unchanged. No live data, deployment, staging,
commits, pushes or merges are part of this plan.

## Delivery steps

Each step has a review boundary; the owner makes commits manually.

| Step | Status | Worktree / owner | Deliverable and acceptance | Depends on | Proposed manual commit |
| --- | --- | --- | --- | --- | --- |
| 1 | **Completed locally** | next / Me | Progress and profile-to-review handoff. Signed-in and signed-out profile selections survive authentication; verified free targets open review once; invalid/occupied targets do not; close/edit/back/refresh never submit. | FI-11 and current session flow | `feat(next): streamline profile booking handoff` |
| 2 | **Completed locally** | next / Me | Monthly calendar on `/book`, shared availability logic and separate waitlist mode. Full/closed/past/held-only dates cannot book; eligible full dates remain reachable for waitlists; changing target/mode clears stale state. | Step 1 | `feat(next): clarify booking and waitlist availability` |
| 3 | **Completed locally** | next / Me | Complete review, Change time, specific final buttons, receipt links and clear recovery. Confirmed versus waitlist outcomes are accurate; duplicate clicks issue one write; uncertain results retain reconciliation. | Steps 1–2 | `feat(next): clarify appointment review and confirmation` |
| 4 | **Completed locally** | next + backend documentation / Me | Combined browser, API and database acceptance, targeted regressions, production builds and roadmap sign-off. | Steps 1–3 | `docs(backend): record booking journey acceptance` |

No current sprint covers the December 3–4 delivery window.

## Acceptance matrix

Use focused automated tests for navigation/state/transport and real Nest + owned
disposable MongoDB for booking outcomes. Chrome checks cover desktop and 390px,
keyboard-only date/review/confirmation and browser timezone different from clinic.

| Scenario | Required result |
| --- | --- |
| Profile → review, signed in | Selected clinic/doctor/specialty/instant shown correctly after fresh read; one explicit confirmation creates exactly one appointment. |
| Profile → sign in / new patient signup | Safe return URL retains the exact target and review intent; stale targets are explained, never automatically booked. Test email signup with fixture delivery, not unsolicited live mail. |
| Direct booking | Clear progress and choice order; disabled future full/closed days; selecting a valid day shows only compatible mode options. |
| Change time / Back / refresh | Useful choices retained, incompatible choices cleared; no silent replacement and no mutation until final action. |
| Waitlist | Eligible occupied date is reachable only through waitlist mode; explicit consent; success says no appointment is reserved. Disabled backend waitlists remain honestly unavailable. |
| Slot taken during review | One rejected attempt, no success claim, care team/date retained and refreshed; another time requires explicit selection/review. |
| Existing commitment | Keep preserves original; replacement remains an explicitly reviewed atomic action with current acknowledgements. |
| Slow/double click | One in-flight final action, disabled controls and announced progress; no duplicate record. |
| Lost response | Read-only reconciliation; one committed target at most; no automatic mutation replay or false failure/success. |
| API/session failure | Retry for reads; login/session restoration preserves safe target; no stale confirmation or patient information from another session. |
| Accessible confirmation | Focus moves predictably; progress/status readable without color; real CONFIRMED result links to its own appointment record. |

Manual usability observation is a future acceptance activity: ask a tester to book,
change time and explain the outcome without coaching. Record what actually happens;
no user study, interview or completion-time target has been measured for this plan.

## Completion evidence

### Step 1 — Completed locally, December 3, 2026

Delivered on the next worktree: profile `review=1` opt-in, fresh exact-slot read
binding, one-time `useBookingHandoff`, edit/close suppression, safe sign-in/signup
return and accessible form/dialog progress. Profile handoffs never auto-select an
occupied waitlist slot or auto-open a replacement. Legacy links retain manual
review. Progress uses “Waitlist joined” for enrollment and “Confirmed” only as the
appointment outcome; server receipts determine completed status. Existing action/
consent/Keep/Replace and uncertain-write reconciliation remain in place.

All249Next tests (11new), Next typecheck and isolated production build pass. Backend
application source is unchanged; a baseline backend build with a temporary
non-watching config supports real-stack verification without changing repository
build configuration. No backend unit-test rerun is claimed for this frontend step.

Real Next → Nest AppModule → owned replica MongoDB in headless Chrome verifies:

- A guest chooses a profile time, signs in and reaches named review with zero
  booking writes; signup also returns to review with the original target/marker.
  Verification email is captured in memory only; zero external emails sent.
- Closing review and refreshing times do not reopen it. Browser Back/reload send
  no booking mutation. Fresh visits may show newly verified review without booking.
- Occupied/malformed targets do not auto-open review or convert to waitlists;
  legacy links require manual review.
- At390px with browser timezone Los Angeles, an explicit keyboard confirmation
  sends one booking write and produces one CONFIRMED appointment for that patient.
  Progress reflects the confirmed result. The settled mobile screenshot was
  visually inspected; no overflow or runtime exceptions were observed.

Temporary fixture corrections: required session headers were added to the logout
probe; a syntax error was caught before running; screenshots now wait for the modal
transition. Production session checks/handlers were not weakened. All owned
servers/Chrome/database files were cleaned. Local evidence:
`/private/tmp/medconnect-fi13-step1-evidence.json`,
`/private/tmp/medconnect-fi13-step1-mobile.png`, and
`/private/tmp/medconnect-fi13-step1-tests.log`.

Step1 was delivered at its review/manual-commit boundary. Step2's implementation
and acceptance are recorded below. At the Step1 checkpoint, Steps2–4 remained pending.
Production rollout, real Google-provider handoff and a human usability study remain
unverified. No active sprint covers this date; no staging/commit/push/merge/deploy.

### Step 2 — Completed locally, December 3, 2026

Delivered on next: explicit Book appointment / Join waitlist modes, one bounded
month read per selection/mode, compatible date/time filtering and the shared
availability-aware BookingCalendar used by both profiles and `/book`. Draft state
is composed with keyed month results. Dates reuse a settled month, while changes
to team/specialty/month/mode/retry/timezone/local day or entry intent invalidate old
data immediately and abort obsolete reads. Month queries stay within31inclusive
dates and omit past dates. Failures disable unknown availability and offer retry.
A30-second clock removes passed slots and waitlist times crossing the48-hour cutoff.

Booking mode only exposes future AVAILABLE times. Waitlist mode only exposes
OCCUPIED times with server canJoinWaitlist:true still at least48hours ahead. Full,
closed and held-only dates stay disabled for appointments; full eligible dates
remain selectable for waitlists. Paused enrollment is accurately unavailable.
Mode/date/team/specialty/month changes clear incompatible selection; a fresh review
requires fresh consent. Existing action/Keep/Replace/reconciliation logic remains.
Profiles continue to show appointments only and retain Step1's verified review link.

All256Next tests (7new), Next typecheck and isolated production build pass. No
backend application/API/config/dependency change or new backend test claim. The
real acceptance runner uses the existing built backend and its real GraphQL rules.
Real Next/Nest/owned replica MongoDB in Chrome verifies:

- Full/closed/held/past dates disabled for booking, eligible full dates enabled only
  in waitlist mode, near occupied dates disabled by48hours, cached date selection.
- Mode selection and consent reset; explicit confirmation creates one ACTIVE
  waitlist and no appointment. A separate explicit confirmation creates one patient
  appointment with CONFIRMED status; no automatic booking/enrollment occurs.
- Specialty changes clear selected time; an intercepted read failure disables all
  unknown dates/times, and retry restores the month without a mutation replay.
- Runtime-disabled enrollment is shown honestly; month navigation stays within31
  days, keyboard PageDown focuses the heading in an empty waitlist month, and
  the390px layout has no overflow with Los Angeles browser timezone.
- The profile's shared calendar still disables full dates and opens fresh review
  through Step1's handoff without a new booking write.

The mobile screenshot was visually inspected. A temporary quoted-selector probe
was corrected outside production source. Existing handoff tests caught an omitted
entry-link/review intent in the first monthly snapshot key; it was corrected before
acceptance. All owned processes/database files were cleaned; no external email.
Local evidence: `/private/tmp/medconnect-fi13-step2-evidence.json`,
`/private/tmp/medconnect-fi13-step2-mobile.png`, and
`/private/tmp/medconnect-fi13-step2-tests.log`.

Step2 was delivered at its review/manual-commit boundary. Step3's implementation
and acceptance are recorded below; whole-journey Step4 acceptance remains pending.
FI-13 remains In progress. No current sprint covers this date. No production flag,
application DB, staging/commit/push/merge/deployment or main-checkout changes.

### Step 3 — Completed locally, December 4, 2026

Delivered on next: detailed doctor photo/fallback, clinic/address, specialty,
start/end time, duration and actual clinic timezone (Korea time for Asia/Seoul)
in requested review/summary/receipt. Optional missing address/photo uses honest
fallback. New CREATE/REPLACE confirmation requires matching active public doctor/
clinic affiliation, specialty, identity and valid timezone; Retry details performs
keyed public reads and cannot submit. Cancel/withdraw and uncertain recovery do
not depend on public-profile success.

Change time retains clinic/doctor/specialty/date/mode, clears the selected instant,
refreshes availability and returns focus to the time heading. If the dialog is
reviewing a replacement, the current original is retained through the existing
replacement URL/private-read guard. Editing never cancels it; new selection/review
and explicit replacement confirmation are still required. Ordinary booking now
uses Confirm appointment, reservation/cancellation copy and a busy status.

Known SLOT_OCCUPIED/SLOT_UNAVAILABLE rejections lock the old review, refresh
availability and offer Choose another time. Overlap/spacing/feature and Keep/Replace
conflicts retain their own explanations. Unknown possibly committed replies keep
read-only Check booking/waitlist status and never expose another mutation. Receipt
headings reflect the returned/reconciled status, and links use its actual kind/ID.
An ACTIVE waitlist shows separate wording, queue position when supplied and its own
record link; it is not an appointment confirmation.

All266Next tests (10new), Next typecheck and isolated production build pass. The
backend application/API is unchanged and the acceptance uses its existing build;
no fresh backend unit-test run is claimed. Real Next/Nest/owned replica MongoDB in
headless Chrome verifies:

- Change time preserves care team/date and restores keyboard focus without writes.
  Public detail failure blocks confirmation; Retry details recovers the same target.
- Broken photo falls back correctly. The390px review shows address, start/end,
  duration, Korea time and cancellation guidance with Los Angeles browser timezone.
- A real competitor takes a reviewed slot: no stale re-confirmation or false success;
  read refresh/Choose another time require a new explicit selection and review.
- Two rapid confirmation clicks produce one additional booking request. The receipt
  deep link uses its returned appointment ID and opens that patient's own detail.
- A conflict enters explicit replacement review. Change time retains the original,
  which remains CONFIRMED until one explicit atomic replacement; afterward the old
  record is CANCELED and exactly one replacement appointment remains CONFIRMED.
- A deliberately truncated post-commit reply followed by failed recovery shows only
  Check booking status. A later read finds the stored booking without replaying the
  mutation. Existing uncertain/consent/replacement regression tests also pass.
- Waitlist consent starts unchecked, and the resulting ACTIVE entry has separate
  wording/queue position and a deep link to the returned waitlist record.

The settled mobile screenshot was visually inspected; no horizontal overflow or
runtime application exception observed in the final run. Faults and fixture data
stay outside production source. Owned processes/database files cleaned, no external
email. Local evidence: `/private/tmp/medconnect-fi13-step3-evidence.json`,
`/private/tmp/medconnect-fi13-step3-mobile-review.png`, and
`/private/tmp/medconnect-fi13-step3-tests.log`.

Stop at the Step3 review/manual-commit boundary. Step4 whole-journey acceptance,
production rollout, real Google-provider handoff and human usability observation
remain pending/unverified. No current sprint covers December4; no production flag,
application DB, staging/commit/push/merge/deployment or main-checkout changes.

### Step 4 — Completed locally, December 4, 2026

Verified Next `bde3858` and backend `d758164` with a fresh Next production Webpack
build, Next typecheck and all 266 Next tests. Nest production build passed using a
temporary configuration with asset watching off, and all 112 focused booking and
authentication HTTP tests passed. Three headless Chrome runs used the built Next
app, the Nest application and separate disposable MongoDB replicas. They verified:

- A doctor profile slot survives sign-in or new patient signup with fixture email
  and opens a freshly checked review. Failed sign-in and failed session restoration
  preserve the exact target for retry. Close, refresh, Back and reload make no
  booking write. A second patient cannot open the first patient's receipt link.
- Direct booking disables full, closed and held dates. Waitlist mode opens only
  eligible occupied times and requires explicit consent. Its ACTIVE receipt shows
  the queue position and links to the returned waitlist record. Disabled enrollment
  and a failed monthly read are surfaced. The Next regression suite verifies the
  48-hour cutoff crossing. The nearest occupied clinic weekday in this browser
  fixture was beyond 48 hours and correctly stayed eligible.
- Review shows the care team, photo fallback, address, duration and Korea time in a
  Los Angeles browser. At 390px, the calendar and review fit and keyboard interaction
  selects dates and confirms an appointment. Change time keeps the care team and
  date and returns focus to the time choices.
- A competing patient taking the selected slot forces a fresh choice. Keep
  preserves the existing commitment, and explicit replacement atomically cancels
  the original and confirms its replacement. While a delayed confirmation shows
  progress and disables its controls, duplicate clicks send one write.
- One CONFIRMED appointment is stored for the explicit booking and its receipt
  opens its own record. A truncated post-commit reply and failed status read leave
  read-only recovery available. A later read finds the single committed record
  without repeating the mutation.

The isolated fixtures were cleaned and sent zero external messages. Browser evidence
is in `/private/tmp/medconnect-fi13-step4-part{1,2,3}-evidence.json`. Step 4 changed
project records only. Production rollout, live Google sign-in and human usability
observation remain unverified.
