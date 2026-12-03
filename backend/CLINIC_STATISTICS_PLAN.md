# Clinic dashboard statistics implementation plan — FI-05

Date: December 3, 2026 (Asia/Seoul)

Status: **Completed locally December 3, 2026 (Asia/Seoul).** All five delivery
steps passed. The report uses scheduled visit date for every count, including
cancellations. Production rollout and the usage trend follow-up remain pending.

## Goal and scope

Let a clinic understand its own appointment workload and recorded outcomes for a
selected period without downloading patient appointment lists.

| Priority | Behavior |
| --- | --- |
| Must have | Clinic-only Statistics tab in the existing `/workspace` page |
| Must have | Upcoming, canceled, completed and no-show counts for the selected visit dates |
| Must have | Total and status breakdown, including pending and confirmed visits whose outcomes have not been recorded |
| Must have | Clinic-timezone date selection, clear metric definitions, empty/loading/error states and refresh |
| Must have | Horizontal appointment status chart with directly labeled counts |
| Must have | Visit outcomes donut with counts, percentages and an explicit denominator |
| Must have | Server-side aggregation with current-account checks and no patient or appointment identifiers in the response |
| Nice to have — included | Today, next 7 days and this month presets; accessible responsive cards and an outcome summary |
| Follow-up | Usage trend line, previous-period comparisons, doctor/specialty/source filters and exports |
| Outside scope | Revenue, capacity/utilization, patient demographics, cancellation-event reporting, automatic outcomes and FI-06 change requests |

## Verified starting points

Paths are relative to the named worktree root, not the outer checkout.

- Backend `backend/src/schemas/appointment.model.ts` stores UTC `startsAt` and
  `endsAt`, `clinicId`, `status`, source and cancellation metadata. Statuses are
  PENDING, CONFIRMED, CANCELED, COMPLETED and NO_SHOW. Existing indexes include
  `{ clinicId: 1, startsAt: 1 }` and `{ clinicId: 1, startsAt: 1, _id: 1 }`.
- `backend/src/components/appointment/appointment.resolver.ts` exposes guarded
  reads and writes. `appointment.service.ts` allows clinic-recorded outcomes only
  after a confirmed appointment ends. Elapsed time alone does not record NO_SHOW
  or COMPLETED. Cancellation records `canceledAt`, but that field is not the
  selected statistics period basis.
- `appointment-calendar.service.ts` demonstrates current member/auth-version
  checks and bounded read-only snapshot sessions. Its calendar reads overlap a
  window and cap rows at 5,000; statistics must instead count visit starts and
  must not derive totals from that paginated/capped patient-bearing output.
- `appointment-slot.ts` provides strict inclusive local-date range validation
  for 1–31 days. It is not a general local-midnight-to-UTC conversion helper.
  The local lessons register identifies B-033 for years below 1000; reject those
  years in the new contract rather than widening this feature into a helper fix.
- Clinic timezone is stored on the member record as `clinicTimezone`.
- Next `next/pages/workspace.tsx` composes
  `next/components/workspace/WorkspacePage.tsx`. Clinics currently have calendar,
  team, schedules and staff-booking sections; doctors have calendar only.
- `next/apollo/user/workspace.ts`, `next/libs/api/workspace.ts` and
  `next/types/workspace.ts` hold workspace contracts. The API helper reuses
  `careRequest` from `next/libs/api/booking.ts`: bearer-authenticated, no-store
  requests to the configured GraphQL endpoint. This flow is not the session proxy.
- `next/libs/workspace.ts` and `next/libs/booking-calendar.ts` provide existing
  clinic-date display/arithmetic patterns. Browser timezone must not determine
  reporting dates. No reference implementation or runtime was verified here.

## Reporting policy

1. Default to **this month**, from its first through last date in the clinic's
   current IANA timezone. The next 7 days preset includes today and six following
   dates in the same timezone. Custom ranges contain 1–31 inclusive
   calendar dates. Whole local days can be 23 or 25 elapsed hours around DST.
2. Accept `fromDate` and `toDate` as strict `YYYY-MM-DD` strings, with valid dates
   and years 1000–9999. Include a record exactly when its `startsAt`, formatted in
   the server-loaded clinic timezone, falls between those dates inclusively.
   A visit starting before the first date is excluded even if it overlaps it.
   A calendar date skipped by a timezone transition is valid and contributes
   zero visits. It still counts toward the 31-date limit.
3. **Agreed:** cancellation counts use the scheduled visit date. A visit canceled
   last month but scheduled this month belongs to this month's canceled count.
   A visit canceled this month but scheduled next month belongs to next month's
   count. UI help text must say “Canceled visits scheduled in this period.”
4. Count each stored appointment once across all sources, including valid LEGACY
   records. Read the appointment's stored `clinicId`; do not join the doctor's
   current affiliation or exclude history when a doctor or patient is deactivated.
   Do not use waitlist entries, outbox events or booking commitments as visits.
5. Use current stored statuses, not historical “as of the end of the period”
   reconstruction. An outcome entered later changes a refreshed historical report.
   Physically removed records cannot be reconstructed by this feature. Do not
   infer unknown outcomes or repair/migrate data while reading statistics.
6. All time comparisons use one server `asOf` instant per response. Only
   CONFIRMED visits contribute to the three confirmed-time buckets below.
7. Missing/invalid clinic timezone is an explicit unavailable/configuration error,
   never a silent browser/UTC fallback. Display the timezone and last-updated
   time. A timezone configuration change changes the grouping on the next read;
   historical timezone snapshots are outside scope.

| Response count | Definition within the selected visit-date cohort |
| --- | --- |
| `total` | All supported stored appointment statuses |
| `pending` | PENDING, regardless of time; retained for legacy visibility |
| `confirmed` | CONFIRMED, regardless of time |
| `upcoming` | CONFIRMED and `startsAt >= asOf` |
| `inProgress` | CONFIRMED and `startsAt < asOf < endsAt` |
| `awaitingOutcome` | CONFIRMED and `endsAt <= asOf` |
| `canceled` | CANCELED |
| `completed` | COMPLETED |
| `noShow` | NO_SHOW |

Required invariants:

- `total = pending + confirmed + canceled + completed + noShow`.
- `confirmed = upcoming + inProgress + awaitingOutcome`.
- An ended confirmed visit is awaiting outcome, never automatically a no-show.
- An empty cohort returns every count as zero; a failed read never returns zeros.

The four primary cards show upcoming, canceled, completed and no-show counts.
Below them, an **Appointment status** horizontal bar chart shows Pending,
Confirmed, Canceled, Completed and No-show on a common scale starting at zero.
The five bars add up to total visits. Show the total above the chart and put the
exact count beside each bar. Upcoming, In progress and Awaiting outcome describe
Confirmed visits. Show their counts together below the chart.

Show a **Visit outcomes** donut for the same selected period, which defaults to
the current month. Completed, Canceled and No-show each show an exact count and
a percentage of visits with a recorded outcome. The denominator is
`completed + canceled + noShow`. Show `total − denominator` separately as visits
without a recorded outcome. If the denominator is zero, show the three counts,
a clear empty state and no percentages. The donut and legend share the cards'
period and refresh state.

Plan the **Usage trend** line as a follow-up. Return clinic-scoped, zero-filled
daily buckets for a month view and monthly buckets for a year view in one query
per view. Plot completed visits as the main usage measure. Evaluate a second
series for all scheduled visits to show demand. Mark incomplete periods and keep
scheduled visit date as the period basis.

## Backend contract and read design

Add the guarded GraphQL query:

```graphql
scalar DateTime

type Query {
  myClinicStatistics(input: ClinicStatisticsInput!): ClinicStatistics!
}

input ClinicStatisticsInput {
  fromDate: String!
  toDate: String!
}

type ClinicStatistics {
  fromDate: String!
  toDate: String!
  clinicTimezone: String!
  asOf: DateTime!
  total: Int!
  pending: Int!
  confirmed: Int!
  upcoming: Int!
  inProgress: Int!
  awaitingOutcome: Int!
  canceled: Int!
  completed: Int!
  noShow: Int!
}
```

Add the field to the existing query type and reuse the `GraphQLISODateTime`
scalar. Echo the validated dates exactly. The resolver derives clinic identity,
timezone and clock from trusted server state. Counts are nonnegative integers up
to 2,147,483,647. Use a bearer token and the existing `Cache-Control: no-store`
GraphQL policy.

Use the existing formatter in `backend/src/libs/graphql/graphql.config.ts`.
The Next adapter uses `errors[].extensions.code` for GraphQL errors, with the
existing transport handling for HTTP 401 and network failures. It publishes
counts only on a successful, complete response that satisfies the count invariants.

| Condition | GraphQL `extensions.code` | UI behavior |
| --- | --- | --- |
| Missing required variable, null variable value or unknown input field in variables | `BAD_USER_INPUT` | Show the range error and keep the date controls available |
| Invalid inline input or invalid query selection | `GRAPHQL_VALIDATION_FAILED` | Show a generic statistics load error |
| Impossible date, unsupported year, reversed range or range over 31 days | `BAD_USER_INPUT` | Show “Choose a valid range of 1 to 31 clinic dates.” |
| Missing, expired or revoked authorization, inactive/deleted clinic or failed current-account recheck | `UNAUTHENTICATED` | Use existing session handling and clear results |
| Authenticated current patient, doctor or administrator | `FORBIDDEN` | Clear results and show “Statistics are available to clinic accounts.” |
| Invalid or missing clinic timezone, failed read, unavailable snapshot, deadline, malformed matching row or count overflow | `SERVICE_UNAVAILABLE` | Show “Statistics are temporarily unavailable.” Offer Retry. |

For a root-field failure, the non-null query returns `data: null` with `errors`.
GraphQL request errors may omit `data` entirely. The backend formatter emits
“Service unavailable” for a 503 exception and omits internal failure details.

- Put input/output DTOs under `backend/src/libs/dto/appointment/`, with output
  in `clinic-statistics.ts`. Add `appointment-statistics.service.ts` and
  `appointment-statistics.resolver.ts` within the existing appointment component;
  register providers in `appointment.module.ts`. Keep database aggregation out of
  the resolver and avoid expanding the large booking service.
- Reuse `MemberAccessGuard`. Authorize only an ACTIVE, nondeleted CLINIC account
  with matching current `authVersion`, and derive scope from its authenticated
  `_id`. Deny patients, doctors and administrators, including guessed requests.
- Follow the calendar's read-only snapshot pattern for the current-account/
  timezone read and aggregation so they share a committed database view. Capture
  `asOf` once; it is the evaluation clock, not a historical database revision.
  End sessions in `finally`, use primary reads, and bound the complete operation
  with a 10-second deadline, including cursor work. Missing database support or
  read failure is a controlled unavailable result, never a successful empty one.
- First match `{ clinicId, startsAt }` against a conservative UTC envelope
  around the validated local dates using an existing compound index. Then use
  MongoDB timezone-aware date parts and an exact inclusive date filter
  before one conditional group aggregation. The envelope spans UTC midnight
  of `fromDate` minus one day through UTC midnight of `toDate` plus two days,
  exclusive.
  The envelope is only a prefilter; it must not determine final membership.
- This approach avoids assuming a 24-hour local day, browser offset conversion,
  and full appointment downloads. Review the execution plan using representative
  disposable data; index changes require evidence rather than a speculative new
  index. Aggregation has no calendar row cap and must work beyond 5,000 visits.
- Project only aggregate fields. Fail the read for an in-cohort unsupported
  status or a confirmed row with missing, non-date or non-increasing `endsAt`.
  The indexed date prefilter can omit a missing or invalid `startsAt` because a
  visit date cannot be assigned. If a malformed value reaches date conversion,
  handle it as unavailable. Reject Int overflow and keep raw data out of errors.
- No materialized summaries, cache, worker, new package or write transaction is
  needed. Unavailable snapshots should fail explicitly rather than fall back to
  inconsistent independent reads. Reuse the existing database deployment model.

## Next.js behavior

- Add a clinic-only **Statistics** workspace tab and focused `ClinicStatistics`
  component. Reuse workspace styling and shared controls; keep the route file thin.
  Doctor workspace behavior remains unchanged. Nest enforces the real boundary.
- Add query/types/API adapter in the existing workspace locations. Reuse the
  authenticated no-store transport; no patient-list pagination or client tallying.
- Use labeled date inputs, presets and an Apply action. Presets apply immediately.
  Show the returned dates and timezone beside results. If the returned timezone
  differs from the profile timezone, use it to recompute any active preset from
  `asOf` and reload if the dates change. Keep explicitly applied custom dates
  and display the response timezone. If profile timezone is missing or invalid,
  skip automatic presets and allow a custom range to obtain the server result.
- Load on tab entry, period Apply, manual Refresh and relevant workspace refresh
  epoch changes. Reload on return to the visible tab after it has been hidden.
  Do not add background polling in this first release. Upcoming is evaluated at
  the displayed last-updated time and can change on refresh without any writes.
- Abort superseded reads and ignore late responses after period/account changes
  or unmount. Clear results on account switch/sign-out. Loading a different period
  must not display old counts under the new dates. A failed same-period refresh
  may retain visibly stale results with retry; initial failure shows an error.
- Announce loading/error status accessibly, preserve keyboard focus, and stack
  cards/inputs on narrow screens. A successful empty result says no visits were
  scheduled in the selected period and displays zeros.
- Build the status chart from the same validated response as the cards. Use
  text labels and counts that remain readable at mobile widths and available to
  screen readers. Color can reinforce the labels. Zero counts have zero-width
  bars. During loading, errors or stale refreshes, use the same display state
  for the chart and cards.

## Delivery steps and manual commit boundaries

Implement one agreed step at a time, verify it, report the result and stop for
the owner's manual commit. Proposed commit types must be reassessed against the
actual diff. No dates, sprint allocation or delivery estimates are commitments.

| Step | Worktree | Deliverable and acceptance | Proposed commit |
| --- | --- | --- | --- |
| 1 — Finalize policy and contract | backend | **Complete December 3, 2026.** Finalized range, presets, metric boundaries, freshness, UI placement, GraphQL schema, error codes and acceptance fixtures. Checked the existing formatter and workspace transport, validated the SDL and variable coercion, and verified fixture counts and timezone examples. | `docs(backend): finalize clinic statistics contract` |
| 2 — Implement aggregate read | backend | **Complete locally December 3, 2026.** Added service, DTOs, resolver and wiring. Verified current-account checks, date/status boundaries, index use, volume, snapshot consistency and session cleanup against disposable MongoDB. | `feat(backend): add clinic appointment statistics` |
| 3 — Add frontend contract | next | **Complete locally.** Added and verified the query, types and adapter with authenticated no-store reads and response validation. | `feat(next): add clinic statistics API adapter` |
| 4 — Deliver Statistics tab | next | **Complete locally December 3, 2026.** Added period controls, primary cards, a horizontal status chart, an outcomes donut and a confirmed-visit breakdown. Verified date and refresh behavior, role visibility, session expiry, keyboard entry and mobile layout. | `feat(next): add clinic workspace statistics` |
| 5 — Combined acceptance and closeout | backend + next | **Complete locally December 3, 2026.** Reconciled the real Nest API, Chrome UI and disposable MongoDB after booking, cancellation and completion. Verified 390px layout, date controls, keyboard entry, session boundaries and clinic isolation. | `docs(backend): record clinic statistics acceptance` · `docs(next): record clinic statistics browser acceptance` |

Backend application: `.worktrees/backend/backend/`, branch `backend`.
Next application: `.worktrees/next/next/`, branch `next`. Read each worktree's
instructions and current context before editing; verify branch/status and preserve
unrelated work. Do not copy files between checkouts or edit the outer main copies.
Legacy Vite frontend is outside this plan. Staging, commits, pushes, merges and
deployment remain manual unless separately requested.

## Acceptance matrix

Use the following synthetic reference cohort with `fromDate` and `toDate` both
set to `2026-12-03`, `clinicTimezone` set to `Asia/Seoul`, and server `asOf`
fixed at `2026-12-03T03:00:00.000Z` (12:00 local). Times below are clinic local.

| Clinic | Scheduled local start | Status | Fixture detail |
| --- | --- | --- | --- |
| Own | Dec 3, 12:00 | CONFIRMED | Starts exactly at `asOf` |
| Own | Dec 3, 11:45 | CONFIRMED | Ends at 12:15 |
| Own | Dec 3, 11:30 | CONFIRMED | Ends exactly at `asOf` |
| Own | Dec 3, 00:00 | COMPLETED | First instant of the selected date |
| Own | Dec 3, 09:00 | NO_SHOW | Recorded outcome |
| Own | Dec 3, 12:30 | PENDING | Legacy record |
| Own | Dec 3, 13:00 | CANCELED | Canceled Dec 2 |
| Own | Dec 2, 23:45 | COMPLETED | Imported overlap fixture ending Dec 3, 00:15 |
| Own | Dec 4, 00:00 | CANCELED | Canceled Dec 3, starts at the exclusive upper boundary |
| Other | Dec 3, 12:00 | CONFIRMED | Second clinic |

Expected counts for the authenticated own clinic:

```json
{
  "total": 7,
  "pending": 1,
  "confirmed": 3,
  "upcoming": 1,
  "inProgress": 1,
  "awaitingOutcome": 1,
  "canceled": 1,
  "completed": 1,
  "noShow": 1
}
```

Other fixed cases: `America/New_York` from `2026-10-15` through `2026-11-14`
is a valid 31-date range spanning a 25-hour day. `Pacific/Apia` on `2011-12-30`
is a valid single-date request with all counts zero. A reversed range such as
`2026-12-04` through `2026-12-03` returns `BAD_USER_INPUT`.

| Area | Required evidence |
| --- | --- |
| Known cohort | Fixed server clock with every status, several sources and valid legacy rows; exact expected counts and both invariants; empty clinic returns zeros |
| Cancellation basis | Cancellation date outside the selected period but visit date inside is counted; inverse is excluded |
| Confirmed boundaries | Start exactly at `asOf` is upcoming; strictly between start/end is in progress; end exactly at `asOf` is awaiting outcome; elapsed confirmed is never inferred NO_SHOW |
| Date boundaries | Local start date included, next local date after the inclusive end excluded, overlapping visit started earlier excluded; browser timezone differs from clinic |
| Timezones | Asia/Seoul, a DST spring/fall zone and a quarter-hour offset zone, month/leap day, missing/invalid timezone, a skipped local date, and 31 local days across DST |
| Validation | Malformed/impossible dates, reversed range, 32 days, year below 1000 and unsupported inputs rejected; valid 1- and 31-day ranges accepted |
| Ownership/privacy | Two clinics with overlapping fixtures remain isolated; unauthenticated, patient, doctor, admin, inactive/deleted clinic and stale auth version denied; response contains only agreed aggregate metadata/counts |
| History/data quality | Stored clinic attribution survives doctor affiliation changes; matching invalid legacy status/date data fails safely where detectable; no schema/data mutation during reads |
| Consistency/failure | Concurrent booking/cancel/outcome reads preserve invariants from one snapshot; unavailable DB, expired deadline and malformed response are errors, not zeros; read sessions always close |
| Volume | More than 5,000 visits counted exactly, indexed clinic/time prefilter verified with explain, bounded response independent of row count |
| UI/lifecycle | Clinic-only tab, all presets/custom range, empty/loading/error/retry states, rapid range changes, same-period stale refresh, sign-out/account switch, tab return and existing workspace refresh |
| Status chart | Bar lengths share a zero baseline, five directly labeled counts match the selected period and sum to total, zero counts display correctly, and all values are readable at 390px and by screen readers |
| Outcomes donut | Three slices use recorded outcomes as the denominator. Counts and percentages match the labeled period. Unresolved visits appear separately. A zero denominator has no slices or percentages. |
| Combined/browser | Real authenticated Next-to-Nest read, fixture reconciliation after booking/cancel/outcome and refresh, desktop and 390px mobile, keyboard controls/focus and readable status announcements |

Run backend build, full TypeScript, lint and relevant unit/API/disposable MongoDB
suites for the affected step. Existing commands include `npm run build`,
`npx tsc --noEmit`, `npm run lint`, `npm test -- --runInBand`,
`npm run test:e2e -- --runInBand` and `npm run test:booking:integration` from the
backend application; select/extend the existing integration harness for statistics.
From the Next application use `yarn typecheck`, `yarn test` and `yarn build`.
Use isolated build outputs when an existing server is running. No checks in this
paragraph have been executed as part of planning; report actual results during
implementation and do not reuse historical pass counts as fresh evidence.

## Completion and rollout

Step 2 verification passed on December 3, 2026 (Asia/Seoul). Backend build, full
TypeScript, lint, 191 unit tests, 236 API tests and 224 disposable MongoDB
integration tests passed. The aggregation explain plan used a clinic/start-time
index and examined 5,001 matching documents from 12,501 fixtures. Tests covered
two-clinic isolation, cancellation date vs. visit date, confirmed time boundaries,
DST, a skipped date, a quarter-hour timezone and the year 9999 boundary. A write
between the timezone read and aggregation was visible on the next snapshot.
The abort test confirmed that the service closed its session. Initial local
socket restrictions cleared on approved loopback reruns.

Step 4 verification passed on December 3, 2026 (Asia/Seoul). Next.js typecheck,
230 tests and the isolated production build passed. Chrome with synthetic API
responses verified keyboard entry, 390px layout, date presets, custom range
fallback when profile timezone is missing, retry and stale results, empty
outcomes, session expiry and doctor tab visibility.

Step 5 passed on December 3, 2026 (Asia/Seoul). The isolated production Next.js
build ran with real sign-in through the Next session endpoint, real GraphQL
requests to Nest AppModule, and a disposable MongoDB replica set. The backend
build, full TypeScript and lint passed. Fresh tests passed across 191 backend
unit, 236 API, 224 MongoDB integration and 230 Next.js cases (881 total).
Next.js typecheck also passed.

| Clinic report | Total | Upcoming | Canceled | Completed | No-show | Awaiting outcome |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Initial | 4 | 0 | 1 | 1 | 1 | 1 |
| After booking | 5 | 1 | 1 | 1 | 1 | 1 |
| After cancellation | 5 | 0 | 2 | 1 | 1 | 1 |
| After clinic records completion | 5 | 0 | 2 | 2 | 1 | 0 |

All four rows matched MongoDB independently, the GraphQL counts, and the
browser's cards and bars after refresh. The final donut showed Completed 40%,
Canceled 40% and No-show 20%, with zero unresolved visits. Chrome verified
seven successful statistics reads, desktop keyboard entry and retained focus,
the freshness announcement, a clinic timezone different from the browser
timezone, 390px layout, an empty Today report and a custom historical range.
The doctor query returned FORBIDDEN, the doctor workspace omitted Statistics,
and a second clinic saw only its single visit. Sign-out cleared the report.

Combined acceptance used synthetic accounts and an owned disposable database.
The runner stopped Nest, Next.js, Chrome and MongoDB and removed its fixtures.
Production rollout and performance remain unverified. No active sprint covers
December 3, 2026.

Release the additive backend query before the Next tab. Check target database
snapshot support/indexes, authenticated endpoint access and intended clinic
timezone configuration before rollout. No data migration or feature flag is
proposed. Roll back the tab/client first if necessary; the unused read-only query
can remain until the coordinated backend rollback. Production performance and
deployment remain unverified until separately tested.
