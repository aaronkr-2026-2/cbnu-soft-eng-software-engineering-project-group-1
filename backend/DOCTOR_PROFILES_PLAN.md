# FI-11 — Detailed doctor and clinic profiles

Selected: December 3, 2026 (Asia/Seoul). Status: Completed locally.

## Scope

The supplied user review asks for richer doctor information, patient feedback and
clear booking. This delivery covers detailed profiles and availability. Reviews,
language filters, booking-step polish and preparation guidance stay in FI-12–15.

Must have: dedicated `/doctors/[id]` and `/clinics/[id]` pages linked from cards;
photos with fallbacks; doctor specialties, affiliated clinic, education, spoken
languages and experience; clinic team/address/timezone; real public monthly slots;
full/closed/past dates disabled; date selection reveals free times; exact-slot links
to the established booking review. Display a read-only five-star unrated state.

Doctor background is optional, doctor-supplied information, not verified credentials.
No fabricated ratings, biographies, availability or new booking policy. Existing
accounts need no backfill. Actual ratings/reviews remain FI-12.

## Worktree boundaries and contract

- Backend schema/DTO/service/tests and this roadmap: `.worktrees/backend/backend/`.
- Pages/cards/calendar/profile editing/tests: `.worktrees/next/next/`.
- Main checkout remains unchanged. No staging, commit, merge or deployment.
- `Member`/`MemberSelf`: nullable `doctorEducation` (string, ≤2000 characters),
  `doctorLanguages` (≤20 trimmed, case-insensitively distinct strings, 1–80
  characters each), `doctorExperienceYears` (integer 0–80, nullable).
- `updateMember` accepts these fields for the authenticated DOCTOR only. Empty
  education/array clears those fields; null clears experience. Scores cannot be
  edited by doctors. Existing authentication, image and affiliation rules remain.
- Reuse public `getMember`, `getClinicDoctors` and `getAvailableSlots`. Fetch
  one calendar month per doctor/specialty, clipped to today in clinic time,
  respecting the existing 31-inclusive-date API maximum. AVAILABLE future slots
  enable days; OCCUPIED and UNAVAILABLE do not. Nest revalidates final booking.

## Implementation and acceptance

1. Add optional backend background storage, bounded input validation, public
   projections and role-guarded updates. Verify valid/invalid/unauthenticated and
   wrong-role requests, public reads and clearing.
2. Add Next profile pages, card links, editable doctor background in My Page,
   monthly availability, disabled dates and exact-slot handoff. Verify aborted
   reads cannot overwrite changed doctor/month/specialty; failures offer retry.
3. Run types, focused/full existing checks and isolated production build; use
   disposable MongoDB and real Nest/Next in Chrome for profile persistence,
   doctor/clinic navigation, full-day disabling, keyboard selection, timezone
   handling and 390px layout. Record actual results below.
4. Update READMEs, architecture notes, roadmap and owning logs. No sprint covers
   December 3; preserve closed history instead of inventing a sprint.

Proposed manual commits: `feat(backend): add editable doctor background fields`;
`feat(next): add doctor and clinic profiles with booking availability`.

## Verification and release limits

Completed locally December 3, 2026. Backend full TypeScript and lint pass; 102
focused member/update HTTP tests pass, including bounded/duplicate language input,
wrong-role denial and clearing. The fixture's `lean()` behavior was corrected to
return plain objects for public lookups. Backend production compilation/assets
pass using a temporary copy of Nest config with `watchAssets:false`; the normal
watch-enabled build hit a local EMFILE watcher limit. No repository build settings
were changed. All 238 Next tests, Next typecheck and isolated Webpack production
build pass. Three profile rendering tests and five calendar/profile tests cover
links, SSR, clinic doctor selection, ranges, slot grouping, transport, read races,
retry and normalized doctor edits.

Real Next → Nest AppModule → owned replica-set MongoDB checks verify doctor
background mutation/persistence/public read and patient-role rejection. Headless
Chrome verifies doctor and clinic card navigation, doctor photo/background,
workplace link, real full-day disabling, keyboard date selection, exact-slot
booking click-through, clinic inline calendar/doctor selector, missing-ID handling,
and 390px layout without overflow with browser timezone set to Los Angeles.
The mobile screenshot was visually inspected. A temporary keyboard probe required
Enter text to produce the native activation; production handlers were unchanged.
The initial standalone Mongo fixture was corrected to a replica set for existing
login transactions. Owned servers, Chrome and database files were cleaned.
Evidence: `/private/tmp/medconnect-profile-evidence.json` and
`/private/tmp/medconnect-profile-mobile.png` (temporary local artifacts).

Coordinated backend/frontend deployment is required:
new GraphQL selections need the extended backend schema. Profile pages are public,
while editing and final booking retain existing authenticated server enforcement.
Production deployment and populated real-world doctor backgrounds are unverified.
