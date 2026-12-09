# Browser demo workspace implementation plan — FI-10

Date: December 3, 2026 (Asia/Seoul)

Status: **Completed locally** on December 6, 2026 (Asia/Seoul). Production
rollout and a classroom run with students remain pending.

## Goal and scope

Give students a shareable link to a fictional MedConnect workspace. They can
book a visit as a patient, see it as a doctor, and manage it as a clinic. All
three roles share the same fictional visits on one browser. Every action stays
on that device and expires with the demo session.

| Priority | Scope |
| --- | --- |
| Must have | A **Try demo** link, a clearly labeled `/demo` workspace and a Clinic, Doctor and Patient role switcher |
| Must have | Fictional clinic, doctor, patient and appointments. No credentials or live account setup required. |
| Must have | Patient booking and visit list, doctor calendar, clinic calendar, cancellation, outcome recording and clinic statistics |
| Must have | A 60-minute browser session, persistence across reloads, **Reset demo** and a clear expired state |
| Must have | Demo actions issue zero live API requests and make zero server database changes |
| Nice to have | Short hints that help students complete the walkthrough and synchronization across tabs in the same browser |
| Deferred | Sign-up, account/profile edits, uploads, notifications, waitlists, rescheduling, sharing progress across devices and testing real backend enforcement |

## Classroom workflow

1. Open `/demo` directly or select **Try demo** from the sign-in page. Start a
   fictional session and show the countdown alongside a visible **Demo mode**
   label. A reload resumes the current session if it is still valid.
2. Start as **Patient**. Book an open slot and see the confirmed visit in the
   demo appointment list.
3. Switch to **Doctor**. See the new visit on the doctor's calendar.
4. Switch to **Clinic**. Cancel a future visit, record Completed or No-show for a
   past confirmed visit, and see the counts and charts update in Statistics.
5. Use **Reset demo** to restore the original fixtures and return to the Patient
   view. Reset keeps the original expiry time. Once expired, **Start a new
   demo** creates a new workspace and starts a fresh 60-minute timer.

Seed an available future slot, a future visit eligible for cancellation, a
past confirmed visit awaiting an outcome, and terminal records for the
Statistics charts. Generate appointment dates relative to session start in
the fictional clinic's timezone. Use the same seed anchor on reset. Make the
fixture dates easy to reach through the calendar and report period controls,
including when a demo starts near a month boundary.

## Data and application boundaries

- Use `next/pages/demo.tsx` for the route and keep the role switcher, demo
  session and storage under the Next application. Use fictional identifiers,
  display names and booking data that ship with the client.
- Give the demo its own shell. The current `next/pages/_app.tsx` initializes
  the live session on most routes, including a new route by default. Exclude
  `/demo` from that bootstrap. Use normal document navigation for entry and
  exit so the prior page's session timers and subscriptions are released.
  Audit headers, route prefetch, polling and data hooks for implicit live calls.
  Static assets can load normally.
- Reuse presentation components and pure helpers where they can accept data and
  callbacks. The existing `next/libs/api/booking.ts` and `next/libs/api/workspace.ts`
  own live requests. Keep the demo adapter explicit and separate from those
  modules. Avoid intercepting global fetch or substituting fictional members
  into `next/libs/auth-session.ts`.
- Store the selected role and appointments with the session. Derive the patient
  list, doctor and clinic calendars, and Statistics from those same appointments.
  Reuse the FI-05 metric definitions where applicable. For example, use the
  clinic-local scheduled date for canceled visits and leave elapsed confirmed
  visits awaiting an outcome until the clinic records one.
- Implement the supported demo rules locally. Check slot availability, role,
  ownership and eligibility before each simulated action. A patient can book as
  their fictional self and cancel an eligible own visit. A doctor sees their own
  calendar. The clinic can cancel its future visits and record outcomes for
  elapsed confirmed visits. Unsupported actions stay out of the demo UI.
- Keep the demo entry point separate from live routes. Leaving the demo opens a
  normal live page. Reset and expiry operate on the demo storage key only.
  The demo has no Nest endpoints, database models, account seeding or real
  notification delivery. Local role rules are for learning the workflow and
  do not verify production authorization.

## Storage, expiration and reset

- Use a namespaced, versioned IndexedDB store with one workspace record per
  browser profile and site origin. Store a session ID, fixture seed time,
  absolute `expiresAt`, generation, active role and synthetic state. Open it
  after hydration. Other devices, browser profiles and origins have their own
  progress.
- Set `expiresAt` once at the start, 60 minutes later. Read the clock before
  opening a saved workspace, applying changes or resetting. Recheck when the
  tab returns to visibility. Use a timer only to update the countdown and
  transition an open workspace to the expired screen.
- Expired records stop being usable at the boundary. When the app observes
  expiry, it discards the workspace payload and keeps an expiry marker for the
  restart screen. A closed page cannot clear the payload on a schedule, so the
  next visit does it before displaying saved data.
- Read, validate and save each action in one IndexedDB write transaction.
  Check the generation so an action left open before reset cannot recreate an
  old edit. Publish a change to other open demo tabs after it commits and reload
  persisted state when a tab becomes visible. A role switch or reload does not
  extend the timer.
- On reset, confirm that the student wants to discard all demo changes, rebuild
  the fixtures from the original seed, increment the generation and return to
  the starting role. If storage fails or is blocked, show a retryable message.
  A failed write must leave the previous visible state intact.

## Delivery steps

Maintain this plan and the roadmap in the backend worktree. Implement the demo
in `.worktrees/next/next/` on the `next` branch. Check branch and worktree
instructions before each step. Verify and review each agreed step separately.

| Step | Worktree | Deliverable and acceptance | Proposed commit |
| --- | --- | --- | --- |
| 1 — Scope and entry | next | Add the demo route, entry link, role switcher and separate shell. Verify direct entry works while signed out and does not initialize or change the live session. | `feat(next): add browser demo entry and role switcher` |
| 2 — Fixtures and session | next | Add relative-date fixtures, storage, countdown, expiry and reset. Verify reload, failed storage, stale actions after reset and preservation of live storage. | `feat(next): persist and reset browser demo sessions` |
| 3 — Local workflows | next | Add booking, calendars, cancellation, outcomes and statistics using the local adapter. Verify each action appears in the other eligible roles and matches the local appointment records. | `feat(next): add local demo appointment workflows` |
| 4 — Classroom acceptance | next + backend docs | Verify the complete flow in the production Next build on desktop and at 390px. Confirm browser persistence and isolation, then record evidence in this plan and the roadmap. | `test(next): verify browser demo classroom workflows` and `docs(backend): record browser demo acceptance` |

## Acceptance checks

| Area | Evidence |
| --- | --- |
| Walkthrough | Patient books, doctor sees the visit, clinic cancels a future visit and records an eligible outcome. Statistics cards, bars and donut reflect the same records. |
| Booking and roles | Unavailable slots, duplicate bookings, wrong-role actions and premature outcomes fail without a local write. |
| Reload and reset | Reload preserves unexpired data. Reset restores all three views and keeps the expiry. Actions started before reset cannot overwrite restored fixtures. |
| 60-minute boundary | Use a controlled clock for the exact boundary. Test a hidden tab and an expired record on reopening. Only a new demo starts a new 60-minute window. |
| Device isolation | A second browser profile starts from the original fixtures. An existing live login keeps its own credentials and state when entering, resetting and leaving the demo. |
| Live network isolation | Capture requests during entry, every supported action, role switches, reload, reset and expiry. Fail the check on calls to live GraphQL, REST or session endpoints. Verify the demo still works with those endpoints blocked. |
| Browser behavior | Keyboard access to role controls and reset, readable countdown and chart labels at 390px, and useful error feedback when IndexedDB is unavailable. |

## Local acceptance — December 6, 2026

Next typecheck, all 271 Node tests and the isolated production build passed.
The production browser check passed at 1280px and 390px with real IndexedDB
and the live endpoints blocked.

| Area | Verified result |
| --- | --- |
| Walkthrough | One patient booking appeared in both staff calendars. Clinic and patient cancellation updated the shared visits. Completed and No-show were each verified. The clinic report's cards, bars and donut matched the same records, with scheduled Seoul dates spanning a month boundary. |
| Booking and roles | Unit and browser checks rejected unavailable, duplicate, wrong-role and premature actions. Simultaneous confirmations produced one booking. A failed storage write left the previous record visible and persisted. |
| Reload and reset | Reload preserved the selected role and appointments. Reset restored the original fixtures with the same deadline. A confirmation opened before reset could not change the restored records. |
| 60-minute boundary | A controlled clock kept the session active one millisecond before expiry and required an explicit restart at the deadline. A closed tab's expired data cleared on reopening. A hidden tab refreshed on return even without BroadcastChannel. |
| Device and sign-in isolation | An independent browser context received its own fixtures. A synthetic patient signed in through production Next and real Nest. Entry, booking, role switches, reset and reload preserved the Secure HttpOnly refresh cookie and unrelated browser storage. Exit restored the same identity and original live appointment through the normal refresh flow. |
| Live network and database | Chrome recorded zero API requests with the live URLs blocked, and Nest received none during the demo phase. Document navigation handled entry and exit. A before-and-after comparison of the records in all 16 collections of the disposable MongoDB replica matched. |
| Browser behavior | Chrome verified keyboard role switching and reset, readable countdown and chart labels at 390px, and storage denial and retry. |

To repeat the desktop and mobile browser check, run these commands from
`next/` on the `next` branch with Node.js 22 or later and Chrome or Chromium.
Set `CHROME_BINARY` when the executable differs from the macOS Chrome path
or the `chromium` command used on other platforms.

```bash
yarn typecheck
yarn test
yarn build
yarn test:demo-browser
```

The repeatable browser check starts its own loopback server and disposable
Chrome profiles. The signed-in acceptance used a separate disposable Nest and
MongoDB stack with synthetic accounts and appointments.
