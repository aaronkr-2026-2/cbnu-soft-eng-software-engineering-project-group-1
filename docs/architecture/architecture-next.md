# Next.js architecture

Updated November 14, 2026 for account deletion confirmation and session cleanup. Earlier email verification, patient booking,
staff workspace and notification records remain below. This document covers
the Next application; [backend architecture](architecture-backend.md) owns API,
persistence, migration, workers and release gates.

## Responsibilities and interfaces

The Pages Router uses Next 16.4.1, React 19.3.1, MUI 9, TypeScript and shared SCSS.
Route files compose `components/booking/`, existing discovery/auth/profile features,
and shared layout. `_app.tsx` initializes the in-memory session store and theme;
`_document.tsx` supplies Emotion SSR styles. Static pages contain public shells,
not patient records. Patient data is fetched only after session restoration.

The browser demo at `/demo` uses its own shell under `components/demo/`. The
custom App skips live session initialization for this route. The sign-in entry
and demo exit use document navigation, so the demo runs in a separate page
lifecycle from live session timers and subscriptions. After hydration,
`libs/demo/` opens a dedicated, versioned IndexedDB store for the synthetic
appointments, slots and selected role. The fixtures use the fictional clinic's
Seoul dates relative to the original session seed.

Each command reads and writes in one transaction. The session ID and generation
fence edits from older sessions or from before a reset. Reset swaps in the
original fixtures and preserves the deadline. At expiry, the workspace payload
is replaced by a marker that prompts the student to start a new session.
Committed changes notify other tabs on a demo-only channel. Returning a tab to
visibility reloads its snapshot.

The demo appointment adapter checks the selected role, ownership, availability,
status and visit timing inside that same transaction. Patient bookings, staff
calendars and clinic statistics all read the committed demo appointments. The
staff views reuse the shared calendar grid, and the demo and live clinic both
render the same report component. The demo supplies local counts grouped by the
scheduled Seoul date, including for cancellations.

```mermaid
flowchart TD
  Routes[Pages and shared layout] --> Features[Discovery, Auth, Profile, Patient Care, Workspace, Notifications]
  Features --> Transport[libs/api fetch helpers and GraphQL documents]
  Features --> Session[Memory session store]
  Features --> DeletionReview[AccountDeletionReview dialog state]
  DeletionReview -->|Scoped readiness and explicit cancellation| Transport
  Features --> Verification[Per-form email verification state]
  Verification -->|Fixed email-request and email-verify actions| Bridge
  Session --> Bridge[Next session API bridge]
  Transport -->|Public or bearer GraphQL| Nest[Nest services and guards]
  Bridge -->|Allowlisted auth REST| Nest
  Nest --> DB[(MongoDB)]
```

`apollo/user/booking.ts` describes slots, paginated owned lists/details, booking,
enrollment, cancellation, withdrawal and atomic replacement. `libs/api/booking.ts`
adds the current access token, omits cookies, disables caching, handles HTTP-200
GraphQL errors, and never automatically retries writes. `libs/booking.ts` handles
presentation/structured conflict normalization; server responses remain authoritative.
`BookingCalendar` adapts the MediBridge month grid with accessible day buttons and
clinic-local date-only arithmetic in `libs/booking-calendar.ts`. It emits the
selected date to BookPage; it neither fetches slots nor assumes weekends are closed.
FI-09 Step7's BookingForm extraction separates the mounted selection draft and
directory effects (`useBookingSelection`), slot-read effects (`useBookingSlots`),
and replacement-source reads (`useReplacementSource`). `BookingFormViews` contains
stable top-level care-team, time, replacement and summary views. The form retains
action/dialog lifecycle and uncertain-result coordination. State stays under the
existing PatientGate identity boundary; views add no remount keys or API client.
Slot data remains in the shared selection draft so clinic changes can clear its
dependent values in the original effect order.

`ActionDialog` renders review, explicit consent/forfeit acknowledgement and results.
Its feature-specific `useCareAction` hook owns mounted request state, stale-source
preflight, mutations and read reconciliation. Both originals and targets are displayed.
`PatientGate` restricts the UI to USER accounts and unmounts private state at sign-out
or identity changes. Nest guards enforce actual access and patient-derived ownership.

The `/doctors` and `/clinics` directories use the public search/suggestion queries
as detailed below. Homepage and ordinary booking clinic choices retain `getDoctors`
(maximum100) and public `getMember`. Explicit clinic doctor reads now use public
`getClinicDoctors` (maximum100 per clinic). Public metadata lookup failures
fall back to identifiers and labeled UTC time; no private profile endpoint is used.
`myProfile` and update/image operations remain separate authenticated helpers.

## Doctor directory search — November 5, 2026

`pages/doctors.tsx` composes `components/doctors/DoctorsPage.tsx`, retaining the
existing DoctorCard and booking links. The directory now reads server-filtered
results instead of filtering a capped `getDoctors` array. Step5 below extracts the
shared directory component and adds the clinic screen. Homepage discovery retains
its existing capped clinic transport.

- `apollo/user/directory.ts` defines executable `SearchDoctors` and
  `SuggestDoctorNames` documents for the delivered Nest contracts. The public
  `libs/api/directory.ts` adapter uses fetch with omitted credentials, no-store,
  abort propagation and a10s client timeout. HTTP failures and HTTP200 GraphQL
  errors become safe messages. Pages contain12 entries and the actual server total;
  suggestion responses contain at most eight strings. Backend filters, eligibility,
  projection, collation and query bounds remain authoritative.
- `libs/directory.ts` owns the UI enum lists, URL parsing/serialization and
  DirectoryNavigation. Supported URL keys are `name`, `city`, `specialty`, `sort`
  and `page`. Name is trimmed/bounded to100 characters; invalid/repeated values use
  safe defaults, cities/specialties are allowlisted and page is1–1000. Sort defaults
  to NAME_ASC. URLSearchParams encodes names; new URLs omit empty/default values.
- `useDirectoryLocation` in `libs/hooks/useDirectory.ts` connects the store to the
  installed Pages Router. Restoration waits for router readiness and follows asPath,
  including refresh/shared links and Back/Forward. Draft text commits after300ms
  using router.replace; Enter, suggestions and deliberate filter/sort/page actions
  use router.push. Filter/name/sort changes reset page1; pagination changes only page.
  Clearing resets everything. Route-start cancels pending typing, and rapid choices
  compose against the pending route. New typing during an own route transition is
  preserved when that transition completes.
- Result and suggestion effects abort obsolete reads and key displayed state to the
  matching URL/draft. Shared directoryRead also ignores late successes/failures from
  transports that finish after cancellation. Main search has independent loading,
  retry, error and empty/out-of-range states; old cards are hidden while navigating.
- MUI9 Autocomplete renders a free-text combobox with server-provided options and
  no extra client filtering. Requests wait for two trimmed characters and a300ms
  debounce, using current city/specialty. Selecting a name submits page1. Enter can
  submit arbitrary text, Escape closes suggestions, and suggestion failure leaves
  ordinary search available. Labels, live result counts and responsive controls are
  included. No IDs, highlighted option or popup state are stored in URLs.

Example: `/doctors?name=Kim&city=SEOUL&specialty=DENTIST&sort=NAME_DESC&page=2`.

Verification:81 Node tests cover existing flows and16 new URL/navigation/transport/
stale-response cases; TypeScript and an isolated production build pass. Actual
frontend adapters/documents were checked against compiled Nest and owned disposable
MongoDB:125 matching doctors,12/page, both sorts/page2, authoritative city, combined
filters, literal Unicode, username exclusion, empty pages/totals, suggestions and
independent503 recovery passed. Native Chrome confirmed the combined deep link's
controls/count/cards and a pagination URL/request change. Further native control
was interrupted by active Chrome use; Safari control timed out. Keyboard suggestion
selection/Escape, real Back/Forward, error/retry UI and mobile acceptance remain
unverified in a browser. Automated history-command/timer tests do not establish those
browser interactions. No deployment or production-data claims are made.

## Clinic search and shared directory — November 5, 2026

`components/directory/DirectoryPage.tsx` now owns the filter form, accessible MUI
name combobox, URL/navigation hooks, result announcements, loading/error/retry/empty
states and centered pagination for both directories. Doctor/clinic pages compose
that shared view with their existing cards. `_directory.scss` replaces duplicate
doctor/clinic page styles and retains the requested centered pagination. No second
router, request cache or dependency was introduced.

- `apollo/user/directory.ts` adds executable `SearchClinics` and `SuggestClinicNames`
  documents. `libs/api/directory.ts` shares bounded public transport/validation and
  exports doctor/clinic adapters. `useDirectoryResults` and `useDirectorySuggestions`
  take an explicit directory kind, included in response keys so clinic data cannot
  appear as doctor results. Both reuse the existing URL state machine, debounces,
  history semantics, filters, page resets and cancellation guards described above.
- `/clinics` sends clinic-name/city/specialty filters to Nest and displays server
  totals/pages. It no longer derives clinics from a global doctor list or searches
  addresses/usernames locally. Clinics without doctors can appear without specialty;
  specialty eligibility and distinct clinic counts remain server responsibilities.
- ClinicsPage retains ClinicCard/DoctorsDialog and owns selected-clinic state. Opening
  or closing the dialog leaves the directory URL unchanged; route-start closes it.
  Existing View times links carry clinicId/doctorId to booking. Returning through the
  browser history restores the clinic directory URL using the same shared hook.
- The dialog and other explicit clinic-doctor reads use public `getClinicDoctors`
  through `fetchMembers(clinicId)`, rather than filtering the first100 global doctors.
  This is necessary for clinics newly discoverable beyond that cap. Existing
  homepage clinic discovery remains unchanged, and booking already resolves explicit
  linked clinics/doctors with public lookups. The per-clinic doctor endpoint still
  caps at100; the dialog labels that bound when reached. No private affiliation API
  or authentication bypass is used.

Verification:TypeScript,89 Node tests and isolated production build pass. Eight
new tests cover clinic adapters/URL return behavior and doctor/clinic static-shell
labels, with the existing doctor/homepage tests retained. Actual adapters against
normal compiled Nest and owned disposable MongoDB verified125 matching clinics,
two eligible doctors each without duplicate totals, both sorts/page2, combined
filters, Unicode literals, username exclusion, empty/out-of-range pages, no-doctor
clinics, eight suggestions, independent503 recovery and a Care112 team absent from
legacy homepage discovery. Doctor search/suggestions and homepage adapter checks
also pass. Chrome displayed the combined page2 clinic deep link with125 results and
correct controls/cards. Further native input returned active-app/no-window errors
or no observable state change. Dialog/booking-return, keyboard autocomplete/history,
error/retry UI and mobile browser acceptance remain unverified; Step6 must distinguish
these outstanding interaction checks from the completed API/automated checks.

## Directory filter polish and combined acceptance — November 5, 2026

Step6 adds removable name/city/specialty/reverse-sort chips to the shared
DirectoryPage. Removing a chip preserves other filters and resets page1; explicit
name removal takes precedence over the pending text draft. Clear filters restores
defaults. Both actions return focus to the name input. City labels explain that
doctor city belongs to the clinic; specialty options use clinical labels while
URLs/API requests retain the existing enums. Empty selectors explicitly show All
cities and All specialties.

Pagination focuses and scrolls to the live result summary after the new read
finishes. Long chips wrap, results reserve loading space, and skeleton motion
respects reduced-motion preferences. Both pages retain centered pagination.

TypeScript,92 tests and an isolated production build with fixture URLs empty pass.
Actual frontend adapters against normal compiled Nest and owned disposable MongoDB
pass for both directories:125 matching records,12/page,both sorts/page2,combined
filters,Unicode literal names,username exclusion,out-of-range totals,eight filtered
suggestions and independent search/suggestion503 recovery. Clinic counts remain
distinct with two matching doctors each; public Care112 team lookup and homepage
regressions pass. Additional delayed real HTTP checks verify obsolete search and
suggestion requests are aborted and only the latest result publishes for both kinds.

Chrome desktop checks pass for doctor autocomplete keyboard selection,refresh,
Back/Forward,name-chip deletion,preserved filters,page reset and pagination-summary
focus. Clinic combined links,page2,doctor-dialog close/focus,booking target IDs and
Back restoration pass. Injected suggestion failure leaves ordinary search usable;
main-search failure hides stale cards and Try again recovers. Clear filters removes
URL parameters and restores name-input focus. The390px clinic top/control layout
has been visually inspected. A follow-up confirms Escape closes clinic suggestions
without changing filters, and mobile clinic cards fit the viewport. Mobile inspection
caught left-aligned wrapped pagination rows; the shared `.MuiPagination-ul` now
centers each row, and the updated isolated production build passes. Final390px
browser rechecks pass for centered wrapped pagination on both pages, doctor controls,
single-column cards and booking links without visible horizontal overflow. The
browser surface recovered after the owner brought the preview forward; earlier
control failures are historical tooling limits. Combined local Step6 acceptance is
complete. These results supersede the corresponding historical Step4/5 gaps above.
Deployment and production-scale performance remain unverified.

## Square photos and upload cropping — November 5, 2026

FI-07/NEXT-B13 is implemented. `components/common/ImageCropper.tsx` uses the reviewed
MediBridge crop/zoom pattern with react-easy-crop6.2.4 and an accessible MUI Dialog.
The fixed square supports pointer/keyboard positioning and labeled zoom. Opening the
cropper creates a temporary object URL; cancelling/unmounting revokes it and keeps
the previous draft. Confirm prepares a local File and preview; My Page's existing
FI-09 Step7's PersonalInfo slice separates `components/mypage/PersonalInfo.tsx`
from the My Page session/deletion shell. `usePersonalInfo` owns reads, editing,
validation, focus, save ordering and session outcomes; `useProfileImage` owns image
selection/crop drafts, blob previews and the existing reusable upload reference.
`PersonalInfoFields` presents ordinary/role/password fields; `ProfileImageEditor`
presents image controls and the existing cropper. These are stable top-level
components with the original access-token key and shared mounted state. Existing
profile clients, update payloads and account-deletion behavior are unchanged.

Save changes performs authenticated upload then profile update. No upload happens
on selection or crop confirmation. Pending crop blocks profile submission; errors
keep the confirmed draft available. The shared My Page flow serves all account roles.

`libs/image-crop.ts` validates existing JPEG/PNG/WebP inputs up to10MB, checks crop
bounds, and draws only the selected square into a canvas capped at1024×1024,without
upscaling. JPEG quality0.9 and a white transparency background standardize output.
Decode/canvas/encoding errors remain visible; the original file is never uploaded
as a fallback. Source/cropped preview URLs are cleaned up independently.

Both card styles use1:1,centered cover,including existing/default photos; stored
legacy images are not rewritten. `libs/api/image-url.ts` resolves member images
against the public API origin for both cards and My Page. Browser acceptance found
that previously root-relative uploads incorrectly went to Next and returned404.
Defaults remain local; existing absolute HTTP(S) images remain supported.

The owner explicitly authorized a necessary backend fix discovered by real uploads:
UploadResolver now reflects the Upload scalar as Object via a FileUpload/Promise
union and normalizes it with Promise.resolve. This prevents production ValidationPipe
from trying to instantiate Promise. Schema,authentication,ownership and file rules
remain unchanged; backend and Next changes need separate manual commits.

Verification: Next typecheck,97 tests and final isolated production build pass.
Backend build/full TypeScript,12 upload HTTP tests with production validation and
all222 API tests pass; lint retains the pre-existing config.ts warning. Chrome
verified desktop crop/keyboard zoom and position,cancel/focus/draft preservation,
upload503 preservation,actual clinic and doctor saves and a375px mobile crop dialog.
Read-only inspection of both stored fixture uploads confirms JPEG1024×1024 and the
correct clinic/member targets. The rebuilt public clinic card displays the saved
crop from the API. All data is disposable; deployment/intended production storage
and rewriting legacy images are outside this acceptance.


## Email verification signup — FI-08 Step 4, November 13, 2026

`AuthPage` composes `components/auth/EmailVerification.tsx` beside the email field.
The per-form `EmailVerification` state in `libs/email-verification.ts` is subscribed
through `use-email-verification.ts`, following the existing username-check pattern.
It owns challenge/proof deadlines, request identity, messages and cancellation;
Nest owns email policy, guesses, persistence and atomic proof consumption.

- Send code and Verify email are explicit button actions. Six-digit strings preserve
  leading zeros; labels, one-time-code autocomplete, numeric input hints, keyboard
  focus and polite status messages are included. The small-screen panel stacks its
  controls. Account creation requires both valid proof and username availability.
- Changing the normalized email or form mode cancels obsolete requests and clears
  verification. Revisions also reject stale responses from transports that ignore
  aborts. Request IDs, codes and proof exist only in form memory, with no browser
  storage, serialized page props, URL fields or cross-tab token broadcasts.
- Uncertain delivery exposes Retry send using the same UUID v4. A deliberate
  Send new code/Resend code uses a new UUID and clears prior proof. Existing code
  entry is retained on failure when a prior challenge may still be usable. Absolute
  server-derived deadlines drive cooldowns; interval ticks redraw current remaining
  time and expire proof. Blocked sends do not prevent verification or valid signup.
- `libs/api/email-verification.ts` uses the existing session transport/timeouts.
  The bridge adds only `email-request` → `email-verification/request` and
  `email-verify` → `email-verification/verify`, forwards declared fields, validates
  response shape/duration/opaque-token bounds and returns only challenge/timing or
  proof/timing fields. Neither action calls tokenResult or sets session cookies.
- `email-verification-contract.ts` is a shared public contract without server-only
  imports. Proxy/session/auth error normalization preserves only known reason/status
  pairs and finite retry timing clamped to 1–86400 seconds. Provider payloads and
  arbitrary fields are dropped; no-store, same-origin JSON/header checks and fixed
  upstream URL are preserved. Signup forwards proof while forcing USER and keeps
  the existing exact USERNAME_TAKEN/memberNick marker.
- Correctable signup conflicts preserve unrelated form fields and valid proof.
  Required/invalid proof from Nest clears email authorization and asks for a fresh
  code. Ordinary login guidance remains for an uncertain committed signup response.
  Only completed signup calls the established session store.

The current Nest peer for all proxied clients is Next's server. Their code-request
and confirmation IP budgets are shared; changing an untrusted forwarded-IP header
does not grant another budget. Durable email escalation remains backend-owned.
Configure backend verification storage and SMTP before a coordinated release.

Verification: typecheck, frontend tests and isolated production build results are
recorded in the Next delivery log. Real Next proxy → compiled Nest → disposable
replica-set HTTP checks covered field/error contracts, delivery rejection and
ambiguous-send recovery, expired proof, persisted signup details, login cookies and
shared upstream IP limits. Native Chrome passed wrong-code correction, email-edit
invalidation, keyboard code confirmation, username-conflict draft/proof preservation
and successful signup, plus a 390px layout check. SMTP was stubbed and no application
database or live provider was used. FI-08 Step 5's real inbox/browser acceptance
subsequently completed as recorded below. The shared backend plan is preserved under the Next
worktree's protected-backend rule; this section records Step 4 delivery.

## Sessions and deployment

```mermaid
flowchart LR
  Browser[Browser] -->|Pages and same-origin auth POST| Next[Next server]
  Next -->|HttpOnly refresh and nonce cookies| Browser
  Next -->|REST login, signup, refresh, Google and email codes| API[Nest API]
  Browser -->|GraphQL, bearer access token for private operations| API
  Browser -->|REST username check; Bearer token for own-profile check| API
  API --> DB[(MongoDB replica set)]
  API -->|SMTP over TLS port 465: verification codes| Gmail[Gmail]
  Browser -->|Optional Identity Services popup| Google[Google Identity]
  API -->|ID token verification| Google
```

`pages/api/session/[action].ts` delegates to `libs/server/session-proxy.ts`.
Only same-origin JSON POSTs with the custom session header are accepted. The bridge
forwards allowlisted inputs and only the required Google nonce cookie. It returns
allowlisted member fields/access tokens; refresh tokens stay in HttpOnly,
SameSite=Lax cookies with `/api/session` path and Secure in production. All bridge
responses have no-store/no-cache headers. No direct database access exists in Next.

The memory store restores/refreshes access tokens. `libs/api/session.ts` serializes
session operations and uses Web Locks when supported; BroadcastChannel events
carry no credentials. The bridge bounds concurrent-refresh coalescing to one
process and briefly retains successful rotation responses. Cookies are not backend
revocation: logout clears local state/cookies, and network failure can prevent
cookie removal. Nest owns fixed session lifetime and credential invalidation.

Deploy a Next server and Nest API behind HTTPS. `NEXT_PUBLIC_GRAPHQL_URL` and public
asset/Google configuration are browser-visible build inputs. Server `API_URL` may
use a private reachable Nest origin; never put secrets in public variables. The
reverse proxy must preserve the trusted public Host/Origin. API CORS must permit
the frontend origin for bearer GraphQL. No patient data is serialized into page
props or persisted in browser storage/shared Apollo caches.

GitHub Actions selects production deployments from qualifying application
changes pushed to `main`. The Next.js Vercel project uses `next/` as its
root and accepts production deployments from the workflow. See the
[deployment guide](../operations/deployment.md#github-actions) for setup.

## Verified behavior and remaining concerns

Local Chrome exercised real Nest services with a disposable replica set and
synthetic patients/clinic/doctors. All four replacement directions, both conflict
choices, failed-target original preservation, booking, withdrawal/details, cutoff,
reload refresh and reload-after-sign-out passed. A controlled proxy discarded
committed booking/cancellation responses; owned reads reconciled them without
repeating mutations. Mobile 390px layout and keyboard review/confirmation passed.
Typecheck, production build, 26 focused Node tests, and 18 real-schema operation
validations passed. The final build excludes fixture API URLs. This is not evidence
of production deployment or real Google sign-in.

- Homepage/ordinary booking clinic choices still use the first100 approved doctors
  and their clinics. Both standalone directories have server pagination; explicit
  clinic-doctor lists use their own public endpoint, capped at100 per clinic.
- Refresh coalescing is process-local; Web Locks coordinate supporting browsers.
  Multi-instance deployments and browsers without those locks need separate
  concurrency verification before claiming equivalent session reliability.
- Ambiguous writes have no client idempotency key. The UI safely checks owned state
  and blocks unresolved local changes; it cannot prove failure from an empty read.
  A future server request-ID contract could improve recovery without unsafe replay.

Google account login, production TLS/proxy/session concurrency, natural timed access
expiry, and live profile storage/password flows remain unverified. Step 12
rollout remains pending; Step 11 local notification evidence is recorded below. Automatic promotion remains
blocked by the backend patient-visible notification delivery gate; this step does
not activate workers, change flags, or migrate an application database.

## Staff workspace and live calendar

`pages/workspace.tsx` composes `components/workspace/WorkspacePage.tsx`. Its guarded
client subtree is keyed by signed-in identity, so role changes/sign-out unmount
private state. Profiles supply clinic/timezone context; CLINIC accounts load owned
`myClinicDoctors`. DOCTOR accounts have a read-only self calendar. Client role gates
are presentation only: Nest guards and principal-derived scope enforce all access.
The existing session bridge is unchanged; `/workspace` is an allowlisted auth return.

`LiveCalendar` renders day/seven-day views and fresh details. `useLiveCalendar`
performs sequential, abortable revision polling, pauses on hidden/offline tabs,
marks stale state and backs off after failures, and fully resyncs on reconnect.
`libs/api/workspace.ts` reuses the booking no-store/bearer/error transport. Its
snapshot loader buffers at most 50 pages, binds every continuation to the first
revision, discards inconsistent partial reads, and retries read conflicts at most
three times. IDs are deduplicated before publishing. Scope/window changes never
merge old snapshots. Forbidden/expired sessions clear the private view.

The FI-05 clinic statistics adapter in `libs/api/workspace.ts` sends two
clinic-local date strings to the guarded `myClinicStatistics` query through the
same bearer and no-store transport. Nest derives the clinic scope and timezone.
The adapter checks the response dates, timezone, evaluation time and count totals
before returning the aggregate values. It preserves authentication errors,
reports unavailable data as an error and discards aborted results.
`components/workspace/ClinicStatistics.tsx` renders the clinic-only Statistics
section. It defaults to the current clinic month and supports presets and custom
ranges. The status bars and outcome donut share one snapshot and selected period.
The donut shows percentages of recorded outcomes and displays unresolved visits
separately. `libs/hooks/useClinicStatistics.ts` refreshes on entry, return to a
visible browser tab, workspace updates and manual refresh. It aborts superseded
reads and retains previous counts only for a failed refresh of the same period.
FI-05 Step 5 passed locally December 3, 2026. Chrome signed in through the
production Next build and verified reports against the real Nest API and
disposable MongoDB after booking, cancellation and completion. The run covered
desktop keyboard entry, 390px layout, sign-out and clinic isolation.

`libs/workspace.ts` maps clinic-local dates into exact UTC overlap windows, including
23/25-hour DST dates and midnight gaps; no browser-local midnight assumption is
used. Compact cards are grouped/displayed in the workspace timezone; details label
their clinic timezone. Authoritative timezone-context changes resync the window.

`TeamSchedules` composes affiliation review and acknowledged complete schedule
editors. FI-09 Step7 separates `DoctorApplications`, `WeeklyHoursEditor`,
`DateOverridesEditor` and `SchedulePreview`; both interval editors reuse
`ScheduleTimeSelect`. `useScheduleDraft` retains the shared mounted draft and
acknowledgements; `useSchedulePreview` retains abortable effective-slot reads.
The original parent tab key, doctor-selection resets and review boundary remain.
`StaffBooking` uses public slots plus patient-ID validation, with Nest deriving clinic
identity. `WorkspaceReview` requires a single explicit mutation confirmation and
keeps uncertain outcomes in read-check mode. Appointment/status checks reread owned
records; staff creation compares owned target IDs from before/after the request.
No mutation retry is automatic. No direct database access exists in production Next.
The current API cannot read saved schedule configuration, so blank drafts never
masquerade as current settings, and unknown schedule writes remain locally blocked.

No new real-time server or dependency was added. The existing deployment diagram
still applies: revision requests use authenticated browser→Nest GraphQL, never an
assumed SSE/WebSocket channel. Next renders only public static shells, with no
private calendar data in serialized props/shared caches/browser storage.

Step 10 verification: 41 Node tests, typecheck/build and 26 actual-schema operations
passed. Local Chrome with real Nest/disposable MongoDB verified staff and doctor
flows, patient denial, schedule protection, mobile/keyboard details, dropped-response
staff reconciliation and outage recovery including online/promoted bookings without
duplicates. Promotion ran only via a fixture-local worker enable hook; the release
gate remains closed. Foreign-clinic reads returned no records and foreign-doctor
scope was forbidden. The real frontend loader handled 150 records and a committed
between-page revision change by restarting without duplicates. Proxy outages were
controlled test faults; production transport/load and full OS-offline behavior were
not exercised. Backend, Vite, application data and deployment were unchanged.

## Patient-visible IN_APP notification delivery

`pages/notifications.tsx` composes `components/notifications/NotificationsPage.tsx`
inside the existing identity-keyed PatientGate. `NotificationDetail` separates
recorded notice content from a fresh `notificationContext` response; it never
infers current confirmation/availability from historical text. Context polls and
list reads use the existing authenticated no-store GraphQL transport. The generic
private polling helper in `libs/hooks/useNotifications.ts` serves these two reads,
pauses when hidden/offline, aborts old scope requests and retries transient errors.
Current target actions disappear while a fresh check is unavailable. No new server,
provider, subscription or deployment boundary was introduced.

`libs/api/notification.ts` owns list/detail/context/mark-read transport and bounded
page buffering/deduplication. `libs/notification.ts` owns neutral historical titles,
current-state labels and allowlisted internal target links. Explicit read mutation
results reconcile through owned reads after ambiguity; no automatic write replay
or mark-on-open exists. Unread filtering affects reads only, never delivery. No
public count of another patient's notices or operator delivery aggregates is fetched.

Owned care detail query links bypass list filters via authenticated fresh lookups.
Booking links carry public exact-target fields and prefill only after current slots
are read, including the recorded specialty and clinic-local date. Actual booking
still requires the existing confirmation and server conflict enforcement. A filled
waitlist can link to its current owned appointment; canceled history remains visible
as canceled. Public metadata may fall back to identifiers/labeled UTC, not a false
clinic timezone. Static shells contain no patient data, and sign-out unmounts state.

November 1 verification: 50 Node tests, typecheck/production build, 30 actual-schema
operations, and real Nest/disposable MongoDB Chrome journeys passed. A real worker
promotion generated a required notice; controlled delivery failure/retry/replay
reached the inbox once while preserving one booking/read state. Browser evidence
covers canceled/occupied contexts, explicit and uncertain read handling, exact-slot
manual fulfillment, owned target links, mobile/keyboard behavior and read-outage
suppression/recovery. Foreign-patient context was denied. Historical cutoff fixture
records included matching versioned ledgers. Workers were invoked with fixture-only
enable hooks; no source flag/release gate, application database or provider changed.

Configured delivery is IN_APP; email/SMS/OS push are not claimed. Backend Step 12 replaces the hard promotion block with explicit activation
prerequisites; the normal-worker local pilot is recorded below.
Production transport/workers/load and full OS-offline simulation remain unverified.

## Step 12 local acceptance — November 1

No frontend boundary or feature code changed. The existing booking, workspace and
notification transports passed a normal-worker real-Nest/MongoDB browser pilot:
patient join → clinic cancellation → native FIFO allocation → live clinic calendar
→ patient notice/current confirmed appointment → explicit read. Waitlist presentation
uses the backend's corrected real promotion flag. Next typecheck, 50 tests and
production build passed. Google signup is owner-confirmed. Production activation,
proxy/load/SLA and external delivery remain separate. Operational procedures live
in `backend/BOOKING_ROLLOUT.md` on the backend branch; integrate that branch before
using its new activation configuration. Earlier pending Step 12 notes describe
historical verification limits and are superseded by this local acceptance.

## Username presentation and validation

`libs/username.ts` supplies the shared client rule for signup and changed profile
usernames: 6–40 English letters, numbers, or `_ # $ % ! & ?`, with surrounding
whitespace trimmed and display capitalization preserved. The API remains responsible
for case-insensitive uniqueness. Full name is separate and is not restricted to the
username character set. Unchanged legacy usernames do not block unrelated edits.

`components/auth/UsernameField.tsx` renders the fixed, non-editable `@` prefix outside
the input value in signup and My Page. Drafts, session data and `memberNick` API
payloads remain unprefixed. Public/workspace fallback names use `displayUsername`;
full names and clinic names retain their normal display.

The Check button uses `libs/api/username.ts`: signup calls the public
`POST /member/username/availability`, while profile editing calls `/me` with the
current Bearer token. Requests omit cookies and caches and send raw, trimmed
`memberNick`. A per-form `UsernameCheck` invalidates results on edits, cancellation
and identity/mode changes; request revisions discard late responses. New/changed
usernames require a successful check, while unchanged usernames allow unrelated
profile edits. Available is advisory: Nest and the unique database index still
resolve competing writes. Checking, taken, invalid and error states are distinct.

Signup conflicts travel through the same-origin session bridge. It forwards only
the exact `USERNAME_TAKEN`/`memberNick` pair on signup HTTP409; other error payloads
remain sanitized. The profile helper recognizes the same allowlisted pair on a
GraphQL CONFLICT. Both forms show the conflict inline and preserve other drafts.
Chrome checks against a synthetic API cover the interaction; complete updated
backend/Google-provider acceptance remains OAuth-fix Step7.


## FI-08 Step 5 final acceptance — November 13, 2026

Next `0ebc234` and backend `f117f1f` were clean before verification. Next typecheck,
125 tests and a final isolated production build without fixture API URLs pass.
Backend build/full TypeScript/lint and 382 tests (96 unit, 222 API, 46 email
integration, 18 username integration) pass: 507 tests total. The only lint warning
is the pre-existing empty backend config file. Existing Google policy remains
covered automatically; no fresh live Google login was attempted.

After explicit approval for up to two emails, the actual Next signup form requested
one real Gmail code to the configured sender inbox. The owner supplied the received
code; keyboard code confirmation, browser signup, sign-out/login and reload-based
session restoration passed. Read-only disposable MongoDB checks confirmed one
account, one consumed proof, private email verification time, token rotation and
unchanged fixed session expiry. No raw code/token/credentials are retained in records.

Fifteen additional actual Next proxy→Nest→disposable MongoDB requests covered
retry/resend/supersession/binding/replay, signup/login/refresh cookies, expiry and
definitive/ambiguous delivery failure with stubbed synthetic mail, separately from
the live sender-inbox flow. Step 4's 390px/error/draft-preservation evidence remains
applicable. The live run also displayed the corrected countdown without an extra
second. Password saving was declined, the browser signed out and the dedicated
tab closed. The owned runner and disposable MongoDB files were removed.

FI-08 is Completed locally. No application-database setup, environment/dependency
changes, deployment, merge, staging, commit or push occurred. No sprint covers
November 13. The [shared plan](../../backend/EMAIL_VERIFICATION_PLAN.md#coordinated-release-preparation)
records coordinated release prerequisites and deployment/proxy/TLS limits.


## Account deletion review — November 14, 2026

Account deletion Step 3 is complete locally in the Next worktree. My Page exposes
Delete account for USER, DOCTOR and CLINIC accounts. It opens
`components/mypage/AccountDeletionDialog.tsx` while retaining the profile draft.
The dialog provides appointment/waitlist totals, paginated lists, clinic-local
dates/statuses, role-appropriate actions and resolution instructions. Clinic
accounts also see the number of affiliations affected by eventual closure.

`apollo/user/account-deletion.ts` selects only the readiness projection.
`libs/api/account-deletion.ts` reuses `careRequest`, the existing cancelAppointment
and leaveWaitlist documents, authenticated token refresh and safe HTTP/GraphQL
error handling. Queries omit cookies and disable caching. Response validation
rejects incomplete or contradictory readiness. The UI uses server counts across
all pages, and a later empty page cannot establish eligibility. Nest owns status,
time, relationship and cancellation permissions. This frontend requires backend
Step 2, verified against commit `587e5ed`.

`libs/account-deletion.ts` owns one review state per open dialog. It discards late
reads on refresh/close, serializes actions, refreshes both lists after every
cancellation attempt and retains successful server changes if another action
fails. Uncertain replies trigger a read before another action is offered. Writes
are never automatically replayed. Pagination has independent cursors, detects
repeated/incomplete pages, and restarts both lists if counts change. Window focus
and restored visibility refresh the open dialog. Separate page requests may
observe different backend snapshots.

MUI supplies modal focus containment, Escape/backdrop dismissal and focus
restoration. The heading receives initial focus. Inline cancellation confirmation
explains the action, and focus moves to the content before a canceled row disappears.
Loading/error feedback and retry controls accompany disabled actions. Closing
aborts frontend requests and preserves already committed cancellations.

The final Delete account control remains disabled in this delivery, including
zero-blocker accounts. The ready state explicitly reports that closure is currently
unavailable. Step 4 will add agreement, deletion submission and confirmed-success
cookie/session/cross-tab cleanup. Browser closure acceptance, production rollout
and coordinated branch integration remain later work.

Verification passed TypeScript, all 144 Node tests (17 new transport/state
regressions), and isolated production builds with fixture URLs cleared in the
final release build. Nine additional actual frontend-adapter scenarios against
Nest and owned disposable MongoDB passed for patient pagination, cancellations,
lost-response reconciliation, doctor permissions, clinic actions/affiliation
impact and zero blockers. Chrome verified all three roles, 23-record pagination,
patient booking/waitlist and clinic booking cancellations, draft preservation,
initial focus, keyboard containment, Escape/trigger focus restoration, error
feedback and ready/disabled states. The clinic dialog wraps and scrolls at
390×844. Screen-reader software and final account closure were outside this step's
browser checks. No sprint covers November 14.

The dedicated browser session was signed out, password saving declined, device
emulation/DevTools closed and the preview tab closed. The owned preview runner was
stopped and its MongoDB directory removal verified. Existing development servers
and protected backend sources were preserved. The backend plan is maintained on
its own branch, and this section records the frontend Step 3 delivery.


## Account deletion confirmation — Step 4, November 14, 2026

Step 4 is complete locally. The Step 3 unavailable-control description above records
its earlier delivery. The dialog now requires an unchecked explicit agreement and
complete zero-blocker readiness checked within 30 seconds. This freshness interval
is a frontend engineering default. Expiry, failed reads, new blockers and changed
clinic affiliation impact reset agreement. Nest rechecks eligibility during deletion
and automatically detaches clinic doctor affiliations under the agreed contract.

`apollo/user/account-deletion.ts` adds the existing `updateMember` mutation with
`memberStatus: DELETED` and `deletionAgreement: true`. The dedicated transport in
`libs/api/account-deletion.ts` pins the initiating member identity, disables caching,
omits cookies and applies a 15-second timeout. It confirms success only from the
expected `requiresLogin` and `imageCleanupPending` fields. Safe conflicts refresh
both commitment lists. Lost, partial and rejected-session responses preserve an
uncertain outcome with a status-check action. Mutation replay requires a new user
request. Session rejection alone never establishes successful closure.

My Page owns the dialog above its session-dependent profile subtree so session loss
preserves recovery feedback. Submitting and confirmed-cleanup states lock dismissal.
`clearSession()` synchronously clears memory, fences late refresh responses and
broadcasts logout, then returns the cookie bridge completion result. Failed cookie
cleanup keeps a focused Retry sign-out action. Successful cleanup navigates to
`/account-deleted`, whose confirmation heading receives focus. The public page is
excluded from indexing. The owner requested removal of the existing-records retention
sentence from the dialog and confirmation copy.

Verification passed TypeScript, all 160 Node tests and an isolated production build
with fixture API URLs cleared. Regression coverage includes exact mutation input,
identity changes, freshness, agreement resets, duplicate submits, conflicts, unknown
outcomes, cookie cleanup and cross-tab/late-refresh fencing. Actual Chrome checks
against compiled Nest and disposable MongoDB closed exactly the three owner-approved
accounts. They covered ordinary success, a lost post-commit response and failed
cookie cleanup followed by Retry sign-out. A second tab became signed out and stayed
signed out after reload. Read-only database checks confirmed deleted state, advanced
auth versions and zero refresh sessions for all three, and login was rejected for each.
The requested retention sentence was absent in the observed UI.

Automatic approval review rejected a broader destructive API matrix that included
additional accounts. Step 4 destructive verification used the three approved accounts.
Step 5 broader role/interface acceptance, coordinated integration and production
rollout remain pending. Step 4 mobile interaction was unverified. Step 3 records its
prior 390×844 layout check. Dedicated browser tabs and owned disposable services were
cleaned up. The protected backend plan remains maintained in its owning worktree.

## Account deletion Step 5 checkpoint — November 14, 2026

Step 5 reused the completed backend account-deletion integration evidence rather than
repeating its destructive races and retention checks. A fresh owned disposable
Next-to-Nest fixture confirmed current readiness for patient, doctor, clinic and
zero-blocker accounts. Patient readiness returned 23 appointments and one waitlist
with permitted cancellation actions. Doctor rows were read-only, clinic readiness
reported the expected affiliation impact, and the zero-blocker account was ready.
Unauthenticated readiness returned `UNAUTHENTICATED`.

The planned desktop/mobile role-interface pass could not run because Chrome changed
outside the task and its browser host became unavailable before a dedicated local tab
opened. Step 3 desktop role, pagination, keyboard/focus and 390×844 evidence plus
Step 4 success, lost-reply and cookie-retry evidence remain recorded above. The
remaining Step 5 interface pass needs browser availability. Coordinated integration
and production rollout remain separate release work.

## Account deletion delivery and integration — Step 6, November 14, 2026

Delivery records and integration preparation are complete in the Next worktree.
Feedback item 6 is delivered locally following the final Step 5 browser acceptance below.
Issue #10 contains additional feedback with its own acceptance requirements.

| Delivery | Recorded evidence |
| --- | --- |
| Backend contract and transactional deletion | Backend `587e5ed`, with 62 deletion integration checks and the recorded supporting suites passing |
| Commitment review and cancellations | Next `1cb33d9`, with 144 tests and role, pagination, keyboard/focus and 390×844 browser evidence |
| Agreement, deletion and session completion | Next `3a8a88a`, with 160 tests, typecheck, isolated production build and three approved browser deletion flows |
| Step 5 checkpoint | Next `16173ba`, reusing earlier checks and recording fresh role-readiness API results and the remaining interface gap |

Integrate backend `587e5ed` and Next `3a8a88a` together, including their prerequisite
commits. The API must expose `accountDeletionReadiness` and accept deletion-only
`updateMember` input with `memberStatus: DELETED` and `deletionAgreement: true`.
Its result must provide `requiresLogin` and `imageCleanupPending`. Clinic deletion
must detach remaining doctor affiliations under the agreed contract. Existing
backend booking storage and migration prerequisites continue to apply.

The Next server must serve `/api/session/*` and `/account-deleted`. Configure its
server API URL and public GraphQL/API URL for the same compatible backend, rebuild
after public configuration changes, and preserve trusted Host/Origin handling and
HTTPS cookie settings. The browser must reach the API, and the Next server must
reach the session endpoints. The recorded isolated build contains no fixture URL.

Before release, verify the combined branch result in its intended environment, including sign-out cookie
cleanup and recovery feedback. Production configuration and deployment remain
unverified. Earlier passing tests are reused unless integration changes or a new
failure justifies another run.

The owning backend plan still records Steps 3–6 as pending. This Next record
provides the current frontend delivery status under the Next worktree's protected
backend rule. No sprint covers November 14, so the closed Sprint 05 stays historical.
The owner handles staging, commits, pushes, integration and release actions.

### Final local acceptance and closure

Steps 5–6 are complete locally. The later Chrome pass supersedes the earlier
browser-unavailable checkpoint. Existing Step 2 backend, Step 3 role/pagination/
keyboard and Step 4 deletion/recovery evidence was reused as requested.

The final Chrome pass used the current Next application with compiled backend
`587e5ed` and owned disposable MongoDB. Patient blockers showed 23 appointments,
one waitlist, descriptive cancellation labels, initial heading focus and disabled
agreement/deletion controls. Both blocked and ready dialogs were inspected at
390×844. Content, warning and agreement text wrapped within the dialog, and footer
actions remained visible. The ready dialog exposed its unchecked agreement with
the expected accessible name. Keyboard navigation reached Refresh commitments,
and Escape restored focus to the Delete account trigger. Password saving was
declined, the browser signed out, emulation was disabled and the dedicated tab closed.

These checks close the remaining local interface gap. Earlier evidence covers
doctor/clinic permissions, affiliation impact, pagination, focus containment,
ordinary deletion, lost replies, cookie cleanup retry and cross-tab sign-out.
No additional account closure was needed. Accessibility evidence covers native
browser labels and keyboard behavior. A dedicated screen-reader session and
production deployment have not been verified.


## Password recovery — FI-03 Step 4, November 19, 2026

Step 4 completed locally November 19, 2026, including native Chrome desktop/mobile/
keyboard acceptance against a synthetic upstream. The browser connector host remains
unavailable, but native app access worked. FI-03 remains In progress: real Nest/DB/
email combined acceptance is Step 5. The backend plan remains historical here under
the protected-folder instruction.

`/forgot-password` and `/reset-password` use standalone Pages Router composition,
MUI/PasswordField controls and server-set no-store/no-referrer headers. `_app` skips
session initialization on these routes; no Google/analytics scripts are rendered.
The reset page captures the strict fragment token in a ref and removes the fragment
and query via replaceState before validation. Reload requires reopening the email.
No token/password is persisted in browser storage or serialized page props.

RecoveryPage sends fixed JSON actions through the existing session proxy's Origin,
custom-header and content-type gate. The recovery-specific helper rejects extra
fields and bounds passwords/email/UUID/token formats before upstream work. It uses
only fixed Nest recovery paths, no forwarded cookies/authorization, no caching and
no redirects. Success and errors are allowlisted; provider payloads are discarded.
Email request retries retain one UUID; deliberate resend/email edits start another.
The UI prevents duplicate submits, preserves useful drafts on failures, distinguishes
invalid links and ambiguous outcomes, and offers a new-link/sign-in path.

A successful reset proxy response clears the refresh cookie and refresh cache;
clearSession invalidates local state/broadcasts logout and serializes cookie cleanup
behind pending refreshes. Failure to confirm cleanup offers a cleanup-only retry,
never a second reset. Request actions issue no auth cookies/tokens. Native/parser
errors receive generic messages, with no raw provider data reflected in the UI.

November 19 checks: typecheck and 167 Node tests pass, production build passes,
and loopback GETs verify both pages return HTTP200, no-store/no-referrer and expected
server headings. The preview process was stopped. These are source/mock/HTTP checks,
not interactive browser or live Nest/email acceptance. Earlier interrupted November17
checks passed 165 tests/build; the resumed review added cleanup retry and safe errors.
Backend enforcement was delivered separately on branch backend; Step5 must verify
combined flow, fresh login/reload, real approved inbox delivery, mobile/keyboard and
trusted per-guest proxy limits before feature activation. No environment/provider,
backend/Vite files, dependencies, staging/commit/push or deployment were changed.
No sprint covers November19; closed sprint history is preserved.

Final isolated build also passed without environment files; recovery source matches
`/private/tmp/fi03-next-release-td59f65g/next`. The initial browser gap is closed by the native Chrome checks below; real-stack
acceptance remains Step 5.


### Step 4 final native Chrome acceptance — November 19

Native app access worked despite the unavailable browser connector. A dedicated tab
used the isolated production build at loopback port54442 and a synthetic upstream
at54441 that discarded request bodies. No account, database, email or credential
write existed in that fixture. Desktop and390×844 mobile screens fit their controls,
headings, feedback and navigation. Keyboard submission verified neutral request
success, unavailable/retry feedback and retained email. Reset preview verified token
removal, reload requiring reopening, labeled controls, matching-password validation,
invalid-link disabling and simulated completion with local sign-out cleanup. Password
saving was declined. A DevTools eval/CSP issue was visible with origin uninvestigated;
no policy was relaxed and no clean-console claim is made.

Browser testing found a same-tab fragment-only navigation bug: a newly opened email
link did not remount the page, leaving the new token uncaptured. RecoveryPage now
listens for hashchange and reloads into fresh component state; replaceState itself
emits no hashchange. Native Chrome verified a second fragment link is removed and
the controls re-enable. The fixed source matches the isolated release snapshot;
typecheck,167 tests and its production build pass. Unit/proxy tests and the browser
preview do not establish real session revocation or email receipt; those remain
Step5. Emulation was turned off, DevTools and the owned tab closed, and both preview
processes stopped. No backend/Vite/env/dependency or Git commit/push changes.

Suggested manual commit: `feat(next): add forgot-password and reset-password flows`.


### Step 5 combined acceptance checkpoint — November 19, 2026

Backend `2ece2a2` and Next `6e1ca6a` were checked together using a fresh isolated
production Next build without environment files. The backend's explicit
`node test/run-booking-integration.cjs --recovery-acceptance <built-next-dir>` profile
owns disposable MongoDB and injects stub email into the normal Nest AppModule with
production-equivalent validation. Three combined tests pass through the actual Next
HTTP route: recovery page privacy headers/proxy Origin/field gates; neutral duplicate
admission while SMTP is blocked, timer delivery, exactly one concurrent reset winner,
refresh-cookie expiry, all old credential/session rejection, fresh login and token-free
confirmation; a replacement worker resumes queued work without duplicating completed
confirmation. This is a service-instance restart, not a process-kill test. Production
bootstrap file logging/Swagger/env loading and deployed proxy/TLS/capacity are outside
that fixture. Queue polling/request deadlines are test limits, not a throughput SLA.

Fresh Next typecheck, all 167 tests and isolated production build pass. Backend's
549 tests and Next's 167 pass (716 total). Existing frontend session cleanup and
Step 4 synthetic desktop/390px/keyboard evidence remain valid; live Nest/Gmail/browser
acceptance is currently underway with an explicit recipient and two-message cap.
Only one reset-link message has been accepted by SMTP at this checkpoint. Recovery
remains default off outside the fixture; coordinated release requires ready storage,
trusted public HTTPS reset origin and upstream per-guest limits because Nest sees
Next as the shared peer. Rollout/monitoring/rollback ownership is documented in the
backend recovery plan. No environment/dependency/deployment/Git changes were made.


### Step 5 final local acceptance — November 19, 2026

The owner confirmed both authorized Gmail messages arrived and the recovery link,
password reset and subsequent sign-in worked. The capped live fixture sent exactly
two emails to one selected recipient. Its aggregate state independently confirms a
committed reset, old access-token rejection and one new session. Native Chrome
keyboard request submission and the confirmation email were observed; the owner
performed the credential-entry/submission handoff. The agent did not obtain the new
password. A separate reload visual observation was inconclusive (blank browser
surface despite loopback HTTP200) and is not claimed as passed. Earlier Step4
synthetic desktop/390px/keyboard checks and fresh167 frontend/549 backend tests supply
the remaining recorded local evidence. No additional narrow-mobile real-stack run
or dedicated screen-reader session is claimed.

FI-03 and Step5 are complete locally. Both test tabs were closed, leaving the mailbox
open. The identity-verified runner, Nest/Next and both mongod children stopped; owned
disposable Mongo files were verified removed. Production guest-IP/TLS/capacity,
application storage setup, coordinated branch integration and deployment remain
release prerequisites; recovery stays default off. No Next source, configuration,
dependency or production data was changed. Staging/commits/pushes remain manual.


## FI-09 Step 7a — BookingForm — November 22, 2026

The first of four frontend feature areas is implemented. PersonalInfo,
TeamSchedules and ActionDialog remain; Step7 is in progress. The shared backend
plan/roadmap were read but not changed: Next instructions prohibit backend-folder
writes, including other worktrees. This record carries the Next slice's progress.

Started from clean Next `77c63de` against read-only backend `919b4a9`. BookingForm
is now121lines versus557. Three hooks separate selection/directory reads, slot
reads and replacement-source reads; four stable views present the care team,
times, original and summary. All seven effect callbacks and dependency arrays
match original AST output in the same order. Abort cleanup, stale-response guards,
shared draft ownership, exact-link application, dependent resets, clinic-local
dates, source-loading reset and fail-closed review controls are preserved.
ActionDialog preflight, consent, mutation and read reconciliation are unchanged.
No API, dependency, style, backend source or environment file changed.

Verification: `yarn typecheck`, all176tests (9new), final isolated production
Webpack build and whitespace checks pass. Focused tests use a deterministic hook
state/effect harness for controlled async reads and real React server rendering
for view controls, not a substitute for browser React. Cases cover exact-link
selection once, late/aborted team and slot responses, outage retry/draft retention,
weekends, replacement-mode exit and invalid/unverified sources, timezone/labels,
radio eligibility and blocked review under uncertain/unverified outcomes.

Actual native Chrome → production Next → normal Nest AppModule → disposable
MongoDB verified synthetic sign-in, exact-slot preselection, keyboard radio
movement, Escape dismissal, confirmed booking, original source display and
successful atomic replacement. Actual adapter reads verify clinics/team, occupied
replacement slot, canceled original and confirmed replacement. Chrome390×844
screenshots show wrapped controls, two-column slot options, stacked summary and
a fitting review dialog. Pausing the owned API verified slot-read timeout,
disabled review, retained team/date draft and Try again recovery without a write.

A further submission-outage check is **inconclusive**. Native control returned
noWindowsAvailable while the review showed Checking; submission timeout and
reconciliation were not observed. Actual API reads subsequently found0target
appointments. This does not establish that a mutation reached the API or that a
mutation response was lost. No new lost-mutation browser acceptance is claimed.
Browser sign-out, tab closure and emulation/DevTools restoration could not be
confirmed after native access failed. No production/deployed verification.

Owned runner35067/Nest35160/Next/both MongoDB processes stopped; all4fixture ports
closed and MongoDB files were removed. Sanitized evidence:
`/private/tmp/medconnect-fi09-step7-evidence.json`; fixture scripts:
`/private/tmp/medconnect-fi09-step7-{runner,stack,api-check}.cjs`; isolated build:
`/private/tmp/medconnect-fi09-step7-release/next`. The build uses synthetic localhost
API settings for acceptance, not deployment configuration. The fixture disables
live mail and never loads application env files. No application DB/backend/Vite,
credentials/env, dependencies, production flags, staging/commit/push/merge or
deployment changes. No sprint covers this date; closed history is preserved.
Stop at this feature boundary for review; recheck native submission acceptance
when browser control is available.

Manual commit: `refactor(next): separate booking form state and presentation`.


## FI-09 Step 7b — PersonalInfo — November 23, 2026

Second of four frontend areas implemented from clean Next `5703bc3`; backend
`919b4a9` was read only. TeamSchedules and ActionDialog remain. Step7 is still in
progress, including the browser acceptance gaps below and the prior Step7a
submission-outage gap. The shared backend plan/roadmap remain protected by the
Next instructions; this architecture record carries frontend progress.

PersonalInfo's source span is **558 → 170 lines**, with a184-line coordination
hook, separate image hook and stable field/password/image views. MyPage retains
its original session-keyed mount and deletion dialog. AST comparison confirms
identical save/change functions and MyPage shell. All six original effect
callbacks/dependency arrays retain their order; the broken-image effect receives
the same memberImage value through the image hook parameter. Reset/crop handlers
retain their original setter order. No total-source or performance gain is claimed.

Validation still precedes upload/write. Pending crop and in-flight request guards,
username checks/conflicts, first-invalid/edit/cancel focus, token-bound aborts,
post-unmount result guards, clinic-only fields and provider password restrictions
are unchanged. Upload references remain cached after failed saves for an explicit
retry; there is no automatic mutation replay. Password success retains session
clear/redirect behavior. This extraction does not add a new uncertain-save policy
or automatic read reconciliation; existing profile reload behavior remains.

| Check | Result |
| --- | --- |
| `yarn typecheck` and TypeScript noUnusedLocals/noUnusedParameters | Passed |
| `yarn test` |187passed, including11new PersonalInfo cases |
| Isolated production Webpack build | Passed, synthetic localhost API settings, no copied env files |
| AST and whitespace review | Passed |
| Real adapters through local Next/Nest/disposable MongoDB |8scenario assertions passed; final read confirms browser save |

Focused tests exercise stale/aborted reads, cancel/reset/focus, validation/crop
blocking, duplicate-submit prevention, failed-save draft/upload-reference retention,
explicit retry without reupload, username-conflict focus, password reauthentication,
unmount protection, image validation/cancel/blob cleanup and rendered role/password/
image controls. The existing deterministic hook harness is shared with booking
regressions; React SSR verifies markup. These tests do not replace native browser QA.
A new SSR assertion initially used lowercase readonly instead of React's readOnly;
correcting the expectation made all187pass. A temporary AST selector also needed
Identifier.text instead of passing a function node as getText's source file. Neither
correction changed production code (NEXT-020).

The actual API fixture verifies profile reads, multipart image upload/save/public
serving,503save failure without replay, username conflict, clinic fields and a
post-commit lost-reply simulation with exactly one write followed by an explicit
profile read. A synthetic doctor password change returns requiresLogin, invalidates
the old access token and accepts new credentials. All provider calls are disabled
or stubbed; no real account/password or application database is used.

Native Chrome verified synthetic sign-in, edit autofocus, keyboard reopening,
address cancel/reset and edit-button focus, then a fresh-tab successful save whose
persisted address was read back through the API.390×844inspection confirms the
saved synthetic avatar and upper form/username wrapping. File selection/crop
completion, lower-mobile/password/image/save layout and the browser503save-outage
result remain **unverified/inconclusive**: native actions intermittently returned
noWindowsAvailable and some cached AX/screenshots diverged. No browser crop or
outage success is claimed; no application cause is established. The native chooser
was canceled, and owned tabs/DevTools were closed. Prior Step7a tab/DevTools cleanup
was also completed; its lost-mutation acceptance gap remains open (NEXT-019).

Owned runner52706/Nest52753, Next and both MongoDB processes stopped; all4ports
closed and temporary MongoDB/upload files removed. Evidence:
`/private/tmp/medconnect-fi09-step7b-evidence.json`; fixture scripts:
`/private/tmp/medconnect-fi09-step7b-{runner,stack,api-check}.cjs`; isolated build:
`/private/tmp/medconnect-fi09-step7b-release/next`. Fixture logs and uploads are
outside the repository. No backend/Vite, appDB, credentials/env, dependencies,
production flags, deployment, staging/commit/push/merge changes. README setup and
features are unchanged. No sprint covers this date; closed history is preserved.
Stop at this slice for review; TeamSchedules is next.

Manual commit: `refactor(next): separate personal information state and presentation`.


## FI-09 Step 7c — TeamSchedules — November 23, 2026

Third of four frontend areas implemented from clean Next `2d88903`; backend
`919b4a9` was read only. ActionDialog remains. Step7 is in progress; earlier
BookingForm/PersonalInfo browser acceptance gaps are not closed by this slice.
The shared backend plan/roadmap remain protected by the Next no-write instruction;
frontend progress is recorded here.

TeamSchedules's source span is **469 → 110 lines**. Separate application, weekly,
override and preview components retain their feature-specific behavior; two hooks
hold shared drafts and preview loading. The small time selector is shared by its
two concrete callers. No provider, dependency, API, style or module boundary changes.
The original WorkspacePage tab key remains; no new remount key is introduced.
Doctor changes clear both draft arrays and acknowledgements while retaining date.
Row edits clear the appropriate acknowledgement and preserve the other editor.

AST checks confirm unchanged patch helpers, preview effect/dependencies and all
three review-task expressions. Tasks still copy rows on review, not confirmation;
closures retain the reviewed doctor/date/zone. Application reconciliation reads
current affiliation status. Weekly/date tasks still have no saved-configuration
check callback because that endpoint does not exist. WorkspaceReview remains
unchanged: uncertain mutations lock editing, use a read check when available and
never automatically replay schedule writes. Slots show effective availability,
not saved configuration. No total-source reduction or performance claim.

| Check | Result |
| --- | --- |
| `yarn typecheck` and TypeScript noUnusedLocals/noUnusedParameters | Passed |
| `yarn test` |198passed, including11new team/schedule regressions |
| Final isolated production Webpack build | Passed, synthetic localhost API settings, no copied env files |
| AST/source/whitespace review | Passed |
| Actual adapters through local Next/Nest/disposable MongoDB |10scenario assertions passed, plus final browser-state reads |

Focused tests cover immutable draft/acknowledgement changes, doctor reset behavior,
stale/aborted preview reads, read-only refresh after errors/completed writes,
application mode, copied weekly/date reviews, affiliation read reconciliation,
native disabled/read-only guards, invalid/unacknowledged drafts and uncertain
schedule writes with no replay. They use the existing hook harness (now supporting
TSX loads), real React SSR and production task callbacks; they do not replace
browser checks.

Actual API checks verify clinic team, approval/rejection, weekly replacement,
custom date hours, full-day closure, clearing overrides, restoring standard hours,
weekend-write rejection, patient-role denial and a simulated post-commit lost reply:
exactly one mutation followed by an effective-slot read. All actors and storage
are synthetic/disposable; no live provider was used.

Native Chrome against production Next → normal Nest AppModule → owned MongoDB
verified clinic sign-in, pending-only actions, confirmed doctor approval and refreshed
read-only status, approved-doctor selection, effective preview, acknowledged weekly
review via keyboard, confirmed weekly save, full-day closure review/save and empty
preview afterward. Escape closes reviews and drafts stay mounted.390×844screenshots
verify wrapped weekly and override controls plus preview. A forced503preview read
showed an error with both drafts/acknowledgements intact; removing the fault and
refreshing restored the empty preview. Subsequent actual reads confirm browser
approval and closure. Password saving was declined; signed out, disabled emulation,
closed DevTools and the owned tab. Native scrolling transiently returned
noWindowsAvailable; control focus exposed the lower page for inspection. No
application defect was established from the native error.

Source comparison caught formatter-shifted whitespace around a weekly summary dash;
restored the original JSX text before final build. Temporary API checks initially
used a module path outside node resolution, a wrong operation filter and an
incorrect assumption that broad weekday hours crossing lunch must be rejected.
The existing setter accepts broad intervals; slot generation applies lunch policy.
Corrected the harness to actual module/operation names and the explicit weekend
rejection contract, without changing application behavior (NEXT-021).

Owned runner73911/Nest74006, Next and both MongoDB processes stopped; all4ports
closed and temporary MongoDB/upload files removed. Sanitized evidence:
`/private/tmp/medconnect-fi09-step7c-evidence.json`; fixture scripts:
`/private/tmp/medconnect-fi09-step7c-{runner,stack,api-check}.cjs`; final isolated build:
`/private/tmp/medconnect-fi09-step7c-release/next`. Build/fixture URLs are synthetic
acceptance configuration, not deployment configuration. No backend/Vite/appDB,
credentials/env, dependencies, production flags, live provider, deployment or
staging/commit/push/merge changes. README setup/features are unchanged. No sprint
covers this date; closed history is preserved. Stop here; ActionDialog is next.

Manual commit: `refactor(next): separate team and schedule state and presentation`.


## FI-09 Step 7d — ActionDialog — November 23, 2026

Implemented from Next `e7e84b4`; backend `919b4a9` remained read only. All four
Step7 implementation slices are complete. Final acceptance remains open for the
browser gaps below and the earlier PersonalInfo crop/lower-mobile/save-outage checks;
Step8 is the final acceptance and queue decision. The backend plan is unchanged
under Next's explicit protected-folder rule.

`ActionDialog.tsx` now delegates mounted state and request coordination to
`useCareAction.ts`: 422→251 physical lines in the view, with a222-line hook.
No total-source or performance reduction is claimed. Public props, full Dialog JSX,
parent keys, handlers, profile loading and abort cleanup retain their original
semantics (AST/source comparison). Preflight precedes baseline reads and one write;
uncertain outcomes reconcile by reads. Replacement resets both consents; stale
sources, duplicate submissions and late aborted results retain their guards.
No API, dependency, transport, retry, style or backend behavior changes.

Typecheck, noUnusedLocals/noUnusedParameters, all210tests (12new) and isolated
production Webpack build pass. Source matches the built copy. Focused tests cover
lost replies, existing/ambiguous targets, read failure and read-only rechecks,
terminal cancel/withdrawal, stale source, duplicate/abort guards, consent reset,
mounted prop/reopen state and rendered disabled/close guards.

The production hook also ran with real booking adapters against local Next session
login → normal Nest AppModule → disposable MongoDB, using only synthetic actors.
Dropping a successful post-commit booking response produced uncertainty then a
receipt, exactly one new patient appointment and no replay. A real structured
conflict reset both replacement consents; atomic appointment→waitlist replacement
canceled the original and created an ACTIVE enrollment. Dropping the withdrawal
response reconciled WITHDRAWN with one withdrawal write. Final counters:2booking
writes (one peer preparation),1rejected enrollment attempt,1replacement,1withdrawal,
9owned reads and2dropped responses. This verifies hook/API integration, not browser
interaction or real React scheduling.

Native Chrome reached the local auth URL/title, but supplied no document controls;
the screenshot was a blank solid surface and reload did not restore controls.
No browser sign-in, lost-reply, replacement, keyboard or mobile acceptance is
claimed for this slice. NEXT-019 retains the browser limitations; the earlier
BookingForm lost-response browser gap is still open despite the hook/API evidence.
Closed the owned test tab and verified the unrelated existing tab remained.
No credentials were entered or saved in this browser attempt.

Stopped owned runner97065/Nest97099 and both Mongo processes; all four ports
43471/43472/62773/62778 closed and temporary DB/uploads removed. Sanitized evidence:
`/private/tmp/medconnect-fi09-step7d-evidence.json`; integration probe:
`/private/tmp/fi09-step7d-accept.cjs`; isolated build:
`/private/tmp/medconnect-fi09-step7d-release/next`. Localhost build inputs are
acceptance settings, not deployment settings. No backend/Vite/appDB/env/dependency,
live provider, production flag, staging/commit/push/merge or deployment changes.
README setup/features unchanged; no sprint covers this date and closed history is
preserved.

Manual commit: `refactor(next): separate care dialog state and presentation`.


## FI-09 Step 7 completion and Step 8 acceptance — November 23, 2026

Step7is complete locally. Step8was reopened after its premature sign-off and is
now complete only after the resumed verification/correction below. BookingForm5703bc3, PersonalInfo2d88903,
TeamSchedulese7e84b4 and ActionDialogea8c789. Step8review removes the unused
CareActionState export; inspected hooks/views/other shared types have callers.
No Next dependency or API changes. Final AST entry spans are121/170/110/237lines
respectively (baseline557/558/469/392); this is ownership separation, not total
source/performance reduction. Prior dated pending statements are historical.

Fresh Next types/noUnused checks,210tests and isolated production Webpack build
pass; final source matches build. Backend build/full types/lint and959tests pass,
including521disposableDB and3combined Next/Nest recovery/session cases. Both audits
report zero findings. No live mail, real accounts or production data were used.

Native Chrome now closes earlier PersonalInfo acceptance gaps: keyboard crop/zoom,
square selection,503save failure retaining crop and successful explicit retry;
real API/image fetch verifies persisted square JPEG.390×844screenshots cover lower
password/image controls, wrapped warnings, visible focus and save/cancel actions.
Canceled image-removal draft preserves saved state. Exact-slot care review/Escape,
structured conflict, both replacement consents reset/required, keyboard confirmation
and ACTIVE receipt pass; mobile dialog original/target, warnings, consents and
scrollable actions were inspected. Prior TeamSchedules browser evidence is retained.

A fresh owned fixture replaces successful committed replies with503/{}. Browser
booking reconciles to CONFIRMED with1mutation and2reads, then cancellation reconciles
to CANCELED with1cancellation. Actual read confirms exactly1patient appointment.
Final counters:1booking,1cancellation,7owned reads including final verification,
2intercepted postcommit responses. These checks close the earlier browser unknown-
response gap for this deterministic failure. Production hook/actual adapters also
pass socket-drop booking/withdrawal and atomic replacement checks.

An additional destroyed-socket browser probe produced2wire booking attempts from
one native confirmation click and then a conflict; one active booking was retained.
Application code has no automatic retry branch; browser/transport retry is a
hypothesis. NEXT-022 initially tracked this diagnostic; the resumed sign-off below resolves
its cause and false-conflict recovery. Do not describe every
connection-loss mode as verified. No unrelated protocol/idempotency redesign was
introduced. NEXT-019's earlier crop/mobile/outage and deterministic browser
reconciliation gaps are now closed, preserving their historical failed attempts.

Step8records **defer BullMQ/Redis** in the backend plan/architecture. There is no
measured production queue need or funded operating arrangement. Retain Mongo
transactional outbox, claims/fencing and durable idempotency; a future relay must
handle commit/publish gaps and duplicate delivery. Redis operations would add
persistence/connections/monitoring, as described by
[BullMQ's official production guidance](https://docs.bullmq.io/guide/going-to-production).
No new queue package, service or migration design is warranted now.

Signed out/declined password saving, restored desktop/closed DevTools and owned
tabs. Fixture generations runner26280/Nest26410 and runner32794/Nest32842 stopped;
final Next32861/Mongo32809+32825stopped, ports43471/43472/51369/51375closed and
DB/uploads removed. Sanitized evidence `/private/tmp/medconnect-fi09-step8-evidence.json`;
initial socket probe `/private/tmp/medconnect-fi09-step8-first-evidence.json`;
final build `/private/tmp/medconnect-fi09-step8-release/next`. All disposable-suite
runners cleaned their storage. Backend plan/roadmap updated under the owner's
explicit Step8/Step7completion request; each application's records stay in its own
worktree. No README setup/features change, active sprint, appDB/env/dependency/flag,
provider, staging/commit/push/merge/deployment changes. Production/providers,
Node24container/grace periods and pre-existing B-033 remain outside verified results.

Manual Next commit: `refactor(next): close frontend refactoring acceptance`.


### Resumed Step8 — Socket-loss recovery accepted — November 23, 2026

The initial Step8completion claim was incorrect while NEXT-022 was unresolved.
Reopened the plan/roadmap/owning records before continuing. Isolated baseline77c63de
and current builds added only a document-level fetch-ID tracer: one native click
issued one JavaScript mutation fetch on two TCP connections after a committed
response was destroyed before headers. Both builds showed the same conflict. This
establishes Chrome transport resend rather than a refactor-induced second submit.
Actual socket loss after HTTP200headers but during JSON instead reconciles booking
and cancellation by reads, producing correct receipts with one wire mutation each.

The narrow fix is in `components/booking/useCareAction.ts`. After a CREATE execute
attempt, structured conflict data showing an owned same-kind/exact-target ID absent
from the baseline enters existing read reconciliation. The dialog hides replacement
choices while uncertain; failed or ambiguous checks stay read-only. Existing,
different-target or different-kind conflicts retain normal choices. No mutation
retry, endpoint, backend policy, styling, parent mount/key or general idempotency
protocol is introduced. The unrelated unused CareActionState export remains removed.

Native retest of the exact original pre-header failure now shows CONFIRMED, followed
by a real API assertion of exactly1target appointment. Trace shows one application
mutation fetch resent by Chrome and then a recovery read. A genuine different-slot
conflict still shows Keep existing commitment/Review replacement. This resolves
NEXT-022's recovery gap; network-level exactly-once delivery is not claimed.

Added10regressions to care-action.test.cjs, including real Response stream failure
through the actual adapter, positive/negative conflict matching, preflight failure,
and failed/ambiguous recovery without replay.220Next tests, types/noUnused and fresh
corrected instrumented/uninstrumented production builds pass. Final hook/adapter/
view/test source equals both build copies; production `_document.tsx` has no tracer.
Previous backend959tests/build/types/lint/audits retained because production backend
source/dependencies did not change (1,179total coverage; not all tests rerun here).

Both accounts signed out, saving passwords declined and owned tab closed; unrelated
browser tab retained. No emulation/DevTools used this run. Verified runner57220/
Nest57268, Next57287/57288/63611 and Mongo57235/57252stopped, five ports
43471/43472/43473/51883/51889closed and DB/uploads removed. Evidence/trace:
`/private/tmp/fi09-step8-investigate-{evidence,trace}.json`; repeatable assertions:
`/private/tmp/fi09-step8-investigate-verify.cjs`; final production build:
`/private/tmp/fi09-step8-resumed-release/next`. Temporary instrumentation/faults are
outside repository code. Steps7–8and FI-09now complete locally; BullMQ defer,
B-033 and production/provider/container/grace-period limits remain. No active sprint,
README setup change, backend source/env/dependency/live provider/staging/commit/push/
merge/deployment changes.

Manual Next commit: `fix(next): reconcile booking conflicts after lost responses`.

## Detailed public profiles — December 3, 2026

`pages/doctors/[id].tsx` and `pages/clinics/[id].tsx` compose the shared
`MemberProfilePage`. Public member/team reads remain in the API helpers; the
profile shows approved active doctors and active clinics, with keyed results and
aborts to suppress obsolete route reads. Profile and dependent team/clinic read
failures have distinct retry states. New optional background fields flow from
Nest through `PublicMember`/`SelfProfile` and own-doctor My Page editing.

`AvailabilityCalendar` and `useProfileAvailability` read a bounded month for the
selected doctor/specialty. Clinic-local grouping enables only dates with a future
AVAILABLE slot; loading/error/full dates cannot be selected. Slot links preserve
the existing booking target, and Nest owns final conflict/booking enforcement.
The browser receives no patient details. Five empty stars are explicitly unrated;
reviews/aggregates are deferred. Backend schema must deploy before the new GraphQL
selections. Production rollout remains unverified.

## Booking handoff and progress — FI-13 Step 1, December 3, 2026

Profile calendar links opt into `review=1` through `slotBookingLink`; ordinary
notification/legacy links remain manual. `PatientGate`/`authReturn` retain the
exact internal target and marker through the existing session bridge and patient
signup. The marker is presentation intent, never booking authorization.

`useBookingSlots` records a completed read key bound to clinic, doctor, specialty,
clinic-local date, retry and timezone. Selection also matches the full slot target,
so a previous response cannot authorize a changed selection's review. Profile
handoffs select only AVAILABLE slots, even when an occupied slot permits waitlisting.
`useBookingHandoff` opens review at most once per target after a fresh matching
future-slot response. Edits and review closure consume the intent; existing dialogs,
replacement links and uncertain requests block automatic handoff. Errors/past/
malformed/unavailable targets stay on selection with an explanation and retry where
applicable. There is no automatic booking mutation or automatic waitlist conversion.

`BookingProgress` appears on the booking form and inside its review dialog, with
one current step. Receipt status determines the final label; waitlists use
“Waitlist joined,” never appointment confirmation. Existing `useCareAction`,
Keep/Replace/consent and read-only uncertain-write reconciliation are preserved.
Main-calendar availability modes and fuller review/receipt controls are still
FI-13 Steps 2–3. No backend application/API change was needed for Step 1.

Next typecheck, all249tests and isolated production build pass. Real Next/Nest/
owned replica-MongoDB Chrome checks cover guest sign-in and new patient signup
(in-memory email delivery only), one-time review, close/refresh, Back/reload without
writes, occupied/malformed links, legacy manual review and390px keyboard final
confirmation producing one CONFIRMED record. Browser timezone was Los Angeles;
times remain clinic-local. The settled mobile screenshot was visually inspected.
Owned processes/database were cleaned; production deployment and real Google
provider handoff remain unverified. Temporary evidence:
`/private/tmp/medconnect-fi13-step1-evidence.json` and
`/private/tmp/medconnect-fi13-step1-mobile.png`.

## Monthly booking and waitlist availability — FI-13 Step 2, December 3, 2026

`useBookingSelection` now owns a booking draft (care team, specialty, month, date,
mode and selected instant). `useBookingSlots` composes it with one read-only month
snapshot and derived eligibility/selection. `BookPage` combines these values for
the existing presentation/actions. Data transport remains the existing public
`availableSlots` GraphQL adapter; Nest still owns final scheduling, conflicts and
waitlist enrollment enforcement. No backend application/schema/API change.

Monthly snapshots are keyed by care team, specialty, month, mode, retry, timezone,
clinic-local current day and exact-link/review intent. Key mismatches hide old
results immediately; cleanup aborts obsolete reads. Dates within the current month
reuse its completed response. `monthRange` clips past dates and respects31inclusive
days. A30-second clock removes expired times and waitlist times crossing48hours;
midnight invalidates the read. Read failures expose retry and disable unknown dates.

`eligibleSlotDays` is shared by profiles and booking. Appointment mode enables only
future AVAILABLE times. Explicit waitlist mode enables only OCCUPIED times with
server `canJoinWaitlist:true` still at least48hours ahead. Holds never enable either
mode; closed dates are absent. Paused enrollment stays unavailable. Switching mode,
month, doctor, specialty or date clears incompatible selection; a new review resets
consent. No switch automatically submits, replaces or reuses an old acknowledgement.

`BookingCalendar` is now the shared availability-aware grid for profiles and `/book`.
It supports roving focus among enabled dates and Page Up/Down month navigation,
including heading focus when a newly loaded month has no eligible date. Loading,
full/closed/past and ineligible dates are disabled. Profile calendars continue to
show appointments only. Step1's profile review opt-in and uncertain-request guard
remain; actual mutations and reconciliation still live in `useCareAction`.

All256Next tests (7new), typecheck and isolated production build pass. Real Next/
Nest/owned replica MongoDB in Chrome verifies full/closed/held/near-date rules,
explicit waitlist mode, selected-time/consent reset, one ACTIVE enrollment with no
appointment, one separately confirmed appointment, specialty changes, intercepted
availability-read failures/retry, runtime-disabled enrollment, cached date changes,
31-day navigation, PageDown focus, profile review regression and390px layout.
Browser timezone was Los Angeles. Screenshot visually inspected; no overflow or
runtime application exceptions in the final run. Owned processes/database cleaned.
Temporary evidence: `/private/tmp/medconnect-fi13-step2-evidence.json`,
`/private/tmp/medconnect-fi13-step2-mobile.png` and
`/private/tmp/medconnect-fi13-step2-tests.log`. Production is unverified; richer
review/receipt controls and whole-journey acceptance remain Steps3–4.

## Review, recovery and receipts — FI-13 Step 3, December 4, 2026

`CommitmentView` supports detailed doctor photo/fallback and clinic address in
booking summary/review/receipts, with start/end times, duration and actual clinic
zone. Asia/Seoul is labeled Korea time (KST, UTC+9). Missing optional data is labeled
honestly. `booking-review` validates essential active doctor/clinic affiliation,
specialty, identity and IANA timezone before new CREATE/REPLACE submissions.
`usePublicProfiles` now keys its result map by IDs/retry and hides stale maps;
Retry details performs public reads only. Cancel/withdraw and uncertain recovery
remain available without requiring public-profile success.

`ActionDialog` retains the original conflict/consent/forfeit/reconciliation logic.
The final ordinary booking action is Confirm appointment; receipt title and deep
link derive from actual returned/reconciled kind/status/ID. Active waitlists show
You’re on the waitlist, queue position when returned and their own record link.
Appointments show Appointment confirmed only for CONFIRMED records. No inferred
reservation, fee, insurance or cancellation-charge promises were added.

Change time passes the currently reviewed action back to `BookPage`, clears the
selected instant, refreshes availability and restores focus to the date/time heading
while retaining care team/date/mode. For replacements, the original commitment is
retained in the existing guarded replacement URL/read flow; editing never cancels
it. Only explicit reviewed replacement writes can change it. Known SLOT_OCCUPIED/
SLOT_UNAVAILABLE rejections mark the old review unavailable, refresh read-only
availability and require another explicit selection/review. Other conflicts retain
Keep/Replace and their actual explanations. Possibly committed replies still enter
read-only Check booking/waitlist status; no second mutation is offered or replayed.
Existing in-flight guards and new receipt/unavailable guards prevent repeat submits.

All266Next tests (10new), typecheck and isolated production build pass. Real Next/
Nest/owned replica MongoDB Chrome verifies missing-profile blocking/retry, broken
photo fallback, detailed390px Korea-time review, keyboard focus after editing,
competing-slot rejection, duplicate-click guard, returned-record detail link,
replacement editing with original retained until explicit atomic confirmation,
truncated post-commit reply plus temporarily failed recovery followed by one
read-only successful check, and waitlist consent/queue/record link. Settled mobile
screenshot inspected; no overflow or runtime application exception in final run.
The built backend/API is unchanged; fixture-only HTTP faults remain outside source.
Owned processes/database cleaned, no external emails and no production deployment.
Evidence: `/private/tmp/medconnect-fi13-step3-evidence.json`,
`/private/tmp/medconnect-fi13-step3-mobile-review.png`, and
`/private/tmp/medconnect-fi13-step3-tests.log`. Step4 whole-journey acceptance remains.
