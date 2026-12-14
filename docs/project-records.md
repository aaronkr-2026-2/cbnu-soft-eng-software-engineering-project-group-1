# Project records

Repository statistics are generated with `python3 repo_stats.py .` (Python 3.8+,
Git, and `matplotlib` for charts). Use `--no-figures` to run without matplotlib,
`--since YYYY-MM-DD` to filter dated activity, or `--out PATH` for a different
output directory. Run `python3 -m unittest test_repo_stats` for the analysis checks.

The generated files in `analysis/` contain combined and separate `backend/`,
`next/`, shared, and legacy frontend reports. Churn is split into code and
non-code. Markdown reports cover plans, improvements, instructions, and dated
AI/session notes, including local ignored logs. `comparison.md`,
`document_summary.md`, and `methods.md` explain the results and counting rules.
Token estimates describe approximate text size, not actual AI consumption;
recorded statuses and keyword mentions require review before claiming impact.
Commit subjects, note titles, and plan text remain in exports, so review reports
before sharing them.

The interactive [Streamlit dashboard](../DASHBOARD_README.md) reads those exports
and provides application/date filters, an optional legacy frontend view,
definitions, and evidence tables. From this repository root:

```bash
python3 -m pip install -r requirements.txt
python3 -m streamlit run dashboard.py --server.address 127.0.0.1
```

Analysis code, required dashboard CSVs, methods, and publication downloads are
trackable in Git for Streamlit deployment; other generated reports and caches
remain ignored. Run dashboard checks with `python3 -m unittest test_dashboard` and figure
checks with `python3 -m unittest discover -s analysis -p 'test_generate_figures.py'`.

- [Booking and waitlist contracts](../backend/BOOKING_WAITLIST_CONTRACT.md): Step 1
  target policy, API contracts, legacy-data strategy, and rollout gates. These
  contracts include future stages. The [API reference](api/README.md) describes current behavior.
- [Sprint 01](../backend/SPRINT_01.md): October 1–8 scope and delivery review.
- [Sprint 02](../backend/SPRINT_02.md): October 9–15 Google sign-in backend delivery and remaining integration work.
- [Sprint 03](../backend/SPRINT_03.md): October 16–22 discovery and private profile APIs.
- [Sprint 04](../backend/SPRINT_04.md): October 23–29 transactional booking foundations.
- [Sprint 05](../backend/SPRINT_05.md): October 30–November 5 waitlists, rollout readiness, usernames and directory delivery; closed November 5 with readiness work carried forward.
- [AI usage log](../backend/AI_LOG.md): prompts, retained behavior, changes, corrections, and decisions.
- [Software engineering project guide](../resources/software-engineering-project-guide.md).

After meaningful project work, append an accurate entry to `backend/AI_LOG.md`:

```markdown
## <Task title> — YYYY-MM-DD

**Tool(s) used:**
**What I asked for:**
**What I kept as-is:**
**What I changed or rejected, and why:**
**Something the AI got wrong that I had to catch:**
**One decision I can explain without AI:**
```

Write reflections in first person, record only checks actually performed, and do
not invent mistakes. Keep secrets and sensitive personal data out of project records.

## Booking Step 12 — local acceptance and rollout preparation (November 1)

See [Booking operations](../backend/BOOKING_ROLLOUT.md) for activation prerequisites,
backup/restore, migration, pause/retry, aggregate monitoring and reconciliation.
The promotion gate now accepts explicit true only with booking, enrollment,
notification and lifecycle prerequisites; waitlist views report its real state.
The `/status` page/assets now serve correctly from hidden worktree paths. Snapshot
audits and offline migration handle multiple cursor batches with explicit per-query
timeouts instead of the installed driver's incompatible transaction CSOT behavior.

Verification: backend build/full TypeScript, 22 unit tests, 194 existing API E2E
tests and 186 disposable real-MongoDB integration checks passed. Coverage includes
contention/rollback/cutoff/24-hour/DST cases, actual worker SIGKILL and new-process
lease recovery, paused-worker preservation, replay/read-state deduplication,
protected legacy dump/restore and reviewed CLI migration/index installation,
125-record multi-batch audit and aggregate operational-status/no-write checks.
Lint passes with the existing empty config.ts warning. Next typecheck, 50 tests
and production build passed.

Chrome with normal Nest worker timers and real MongoDB verified patient enrollment,
clinic cancellation, automatic CONFIRMED/WAITLIST booking, polling calendar visibility,
patient-visible required notice/current appointment and explicit mark-read. No internal
worker enable overrides were used in this browser pilot. Aggregate reconciliation
was consistent with no held slots or pending/expired worker claims/backlog.
Google OAuth signup is confirmed by the project owner; the agent did not complete
a personal Google login. Only the separate local demo was activated. Staging,
production cutover/load/SLA and external email/SMS delivery remain unperformed.
No sprint covers November 1; no sprint was invented. No commit or push performed.

The frontend evidence and verification limits are also recorded in the
[Next README](../next/README.md#booking-step-12--local-integration-acceptance-november-1).
Earlier feature-stage notes describe their historical scope; this Step 12 record
supersedes pending local-acceptance statements.
