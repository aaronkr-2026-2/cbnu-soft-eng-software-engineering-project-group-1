# FI-13 — Clearer booking journey

Refined: December 3, 2026 (Asia/Seoul).
Status: **Planned.** Source review and scope are complete; implementation has not started.

## Goal

A patient can choose a visit, check the details, confirm once and understand whether
an appointment was booked or a waitlist entry was created. A time chosen on a
profile should not require repeating the same selections after sign-in.

## Current behavior checked in source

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

| Step | Worktree / owner | Deliverable and acceptance | Depends on | Proposed manual commit |
| --- | --- | --- | --- | --- |
| 1 | next / Me | Progress and profile-to-review handoff. Signed-in and signed-out profile selections survive authentication; verified free targets open review once; invalid/occupied targets do not; close/edit/back/refresh never submit. | FI-11 and current session flow | `feat(next): streamline profile booking handoff` |
| 2 | next / Me | Monthly calendar on `/book`, shared availability logic and separate waitlist mode. Full/closed/past/held-only dates cannot book; eligible full dates remain reachable for waitlists; changing target/mode clears stale state. | Step 1 | `feat(next): clarify booking and waitlist availability` |
| 3 | next / Me | Complete review, Change time, specific final buttons, receipt links and clear recovery. Confirmed versus waitlist outcomes are accurate; duplicate clicks issue one write; uncertain results retain reconciliation. | Steps 1–2 | `feat(next): clarify appointment review and confirmation` |
| 4 | next + backend documentation / Me | Combined acceptance, targeted regressions, types/build and owning documentation/roadmap status. Confirm real API/database outcomes and no production/deployment claim. | Steps 1–3 | `test(next): verify the refined booking journey` plus scoped documentation commit if needed |

Steps are cohesive slices, not delivery dates or estimates. No current sprint covers
December 3; do not insert this planned work into a closed sprint or create a sprint
without a request. Mark FI-13 In progress only when implementation actually starts.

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

Not implemented or runtime-verified in FI-13. Planning checks are source tracing,
roadmap/plan links, status consistency and whitespace only. Existing FI-11 verification
is prior evidence and does not establish that this proposed journey is delivered.
