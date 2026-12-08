# AI_LOG.md

Follow the logging rules in `backend/AGENTS.md`: log code tasks only after implementation and verification, and completed documentation tasks only when their workflow requires it. Do not log conversational chats, chat-only prompts, preliminary discussion, or planning-only work. Use the following template for eligible entries.

---

## [Milestone name] — [Date]
**Tool(s) used:**
**What I asked for:**
**What I kept as-is:**
**What I changed or rejected, and why:**
**Something the AI got wrong that I had to catch:**

---

These entries summarize SESSION_LOG.md. Dates and validation results refer to the recorded sessions; historical checks were not rerun for this backfill. Related requests on the same date are grouped into milestones. Codex is listed as the AI tool, as I confirmed. The reflection fields include recorded corrections and preference changes; where no specific mistake was documented, that is stated explicitly.

## MongoDB API foundation and application logging — 2026-09-12
**Tool(s) used:** Codex; build, unit/E2E tests, and lint.
**What I asked for:** Set up the MongoDB API foundation and structured application logging (summarized from the recorded completed work).
**What I kept as-is:** Kept database details and sensitive request data out of public responses and logs.
**What I changed or rejected, and why:** Added Atlas-compatible connectivity, environment validation, health endpoints, an initial API prefix, JSON-line file logging, and startup URLs. The API prefix was removed in a later milestone.
**Something the AI got wrong that I had to catch:** No specific AI mistake was documented in the session log.

---

## Member and appointment data models — 2026-09-13
**Tool(s) used:** Codex; build, unit/E2E tests, and lint.
**What I asked for:** Create the member and appointment data-model foundation (summarized from the recorded completed work).
**What I kept as-is:** Kept clinic, doctor, user, and admin roles, doctor affiliation approval, and fixed 30-minute appointments.
**What I changed or rejected, and why:** Added member, appointment, weekly availability, and date-specific override schemas, including UTC timestamps and active-slot uniqueness. Registered the schemas without claiming booking or approval APIs were implemented.
**Something the AI got wrong that I had to catch:** No specific AI mistake was documented in the session log.

---

## Member type review and refinement — 2026-09-13
**Tool(s) used:** Codex; TypeScript, lint, and Git whitespace checks.
**What I asked for:** Review member types, preserve my MEMBER rename, and address the remaining type issues.
**What I kept as-is:** Kept schema-derived entity/document types and the schema’s MEMBER constant.
**What I changed or rejected, and why:** Removed redundant timestamps, token fields, and the duplicate model constant; added a separate authentication response type. Runtime password removal remained necessary. The initial full type check exposed an existing Supertest import issue.
**Something the AI got wrong that I had to catch:** I clarified that my MEMBER rename needed to be preserved while the remaining type issues were fixed.

---

## Session continuity and local notes — 2026-09-13
**Tool(s) used:** Codex; Git ignore and whitespace checks.
**What I asked for:** Keep brief daily context across sessions and ignore the local continuity files.
**What I kept as-is:** Preserved pre-existing working-tree changes.
**What I changed or rejected, and why:** Created AGENTS.md and SESSION_LOG.md, separated instructions from history, and added root-scoped ignore rules for both files.
**Something the AI got wrong that I had to catch:** I had to specify that AGENTS.md and SESSION_LOG.md should stay local and be ignored by Git.

---

## REST member authentication — 2026-09-13
**Tool(s) used:** Codex; TypeScript, build, Jest/HTTP tests, lint, and Git whitespace checks.
**What I asked for:** Implement signup and login with public registration for USER, CLINIC, and DOCTOR.
**What I kept as-is:** Kept ADMIN out of public signup and required doctors to start with pending clinic affiliation.
**What I changed or rejected, and why:** Added validated signup/login/refresh routes, scrypt password hashing, allowlisted member responses, access JWTs, hashed rotating refresh tokens, and auth rate limiting. Fixed the existing Supertest import. Build, type check, 1 unit test, and 17 HTTP tests passed; persistence was simulated.
**Something the AI got wrong that I had to catch:** No specific AI mistake was documented in the session log.

---

## Appointment lookup and access control — 2026-09-14
**Tool(s) used:** Codex; build, TypeScript, unit/HTTP tests, lint, and Git whitespace checks.
**What I asked for:** Fetch an appointment by ID for USER, CLINIC, and DOCTOR.
**What I kept as-is:** Kept access limited to the appointment’s patient, clinic, or doctor, without an ADMIN override.
**What I changed or rejected, and why:** Added a reusable access guard, current-account checks, role-scoped lookup, projected responses, and no-store caching. Invalid IDs return 400; missing or unrelated records return 404. Build, type check, 1 unit test, and 31 HTTP tests passed.
**Something the AI got wrong that I had to catch:** No specific AI mistake was documented in the session log.

---

## Project folder conventions — 2026-09-14
**Tool(s) used:** Codex; reference-project inspection, TypeScript, build, unit/HTTP tests, lint, and Git whitespace checks.
**What I asked for:** Centralize DTOs and feature components, then apply the Medi-Bridge API folder conventions.
**What I kept as-is:** Kept this project’s single-app src root and existing endpoint behavior.
**What I changed or rejected, and why:** Grouped features under src/components and DTOs under src/libs/dto/<feature>; added ComponentsModule and HealthModule. Moved auth helpers/guards, schemas, interceptor, and logger to the agreed folders and used singular appointment filenames. Updated imports and documentation. Final checks passed with 1 unit test and 31 HTTP tests; the existing empty config.ts lint warning remained.
**Something the AI got wrong that I had to catch:** The initial layout did not match the structure I wanted. I asked to centralize DTOs and feature components, then align the folders and filenames with Medi-Bridge.

---

## Appointment booking API — 2026-09-14
**Tool(s) used:** Codex; build, TypeScript, Jest/HTTP tests, lint, and Git whitespace checks.
**What I asked for:** Implement bookAppointment using the established component and DTO layout.
**What I kept as-is:** Kept authenticated patient identity, PENDING status, and fixed 30-minute appointments.
**What I changed or rejected, and why:** Added USER-only booking with active clinic/approved doctor checks, timezone-aware availability, future half-hour slots, overlap checks, and duplicate-key conflict handling. Documented prerequisites; availability management remained unimplemented. All 5 unit tests and 53 HTTP tests passed with simulated persistence.
**Something the AI got wrong that I had to catch:** No specific AI mistake was documented in the session log.

---

## GraphQL appointment operations — 2026-09-14
**Tool(s) used:** Codex; Medi-Bridge inspection, build, TypeScript, Jest/HTTP tests, lint, and Git whitespace checks.
**What I asked for:** Use GraphQL for appointments while retaining REST authentication.
**What I kept as-is:** Kept existing appointment REST endpoints and shared service validation, authorization, and booking behavior.
**What I changed or rejected, and why:** Added /graphql, bookAppointment and getAppointment operations, shared input/output DTOs, and HTTP/GraphQL guard support. Added sanitized errors, no-store responses, and README examples. All 5 unit tests and 60 HTTP tests passed; no live Atlas validation occurred.
**Something the AI got wrong that I had to catch:** The first appointment APIs used REST. I asked to use GraphQL for appointments while keeping authentication on REST; this was an architecture change I requested.

---

## Simplify the booking service — 2026-09-14
**Tool(s) used:** Codex; reference-project inspection, build, TypeScript, Jest/HTTP tests, lint, and Git whitespace checks.
**What I asked for:** Compare the booking implementation with Medi-Bridge and simplify the lengthy service.
**What I kept as-is:** Kept direct booking, PENDING status, schedule checks, timezone behavior, ownership rules, and race protection.
**What I changed or rejected, and why:** Extracted private helpers so bookAppointment reads as a short sequence of steps. Did not adopt the reference project’s Redis holds or notifications because those require a different workflow. All 5 unit tests and 60 HTTP tests passed.
**Something the AI got wrong that I had to catch:** The booking method was too long for the structure I wanted. I asked Codex to compare it with Medi-Bridge and simplify it into smaller helpers.

---

## Compose deployment configuration — 2026-09-16
**Tool(s) used:** Codex; js-yaml parsing, shell syntax, interpolation assertions, and Git whitespace checks.
**What I asked for:** Adapt the supplied Compose style for MedConnect, using PORT_API=3333 and reserving PORT_BATCH=4444.
**What I kept as-is:** Kept a single API service and the existing deploy script’s Git behavior; no deployment was executed.
**What I changed or rejected, and why:** Configured Node 24.12.0, production settings, Seoul timezone, a bind mount, and the external medconnect-shared network. Updated deploy.sh to select docker.compose.yml and replaced fixed ports with required PORT_API interpolation. Omitted batch and Redis because they are not implemented. Docker Compose/runtime validation was unavailable.
**Something the AI got wrong that I had to catch:** The first configuration chose host port 4003 and internal port 3000; I clarified the intended ports, and the API mapping was corrected.

---

## CommonJS migration and sample Jest test — 2026-09-16
**Tool(s) used:** Codex; build, TypeScript, Jest/HTTP tests, lint, compiled-output inspection, and Git whitespace checks.
**What I asked for:** Restore my preferred CommonJS format and add one sample Jest test.
**What I kept as-is:** Kept NodeNext resolution, deferred startup imports, and application business logic.
**What I changed or rejected, and why:** Set package.json to commonjs, renamed Jest configuration to jest.config.cjs, and retained VM module flags needed by NestJS 12 ESM dependencies. Added a commented Arrange/Act/Assert test in src/app.service.spec.ts. Migration checks passed with 5 unit and 60 HTTP tests; the later targeted sample test also passed. Deployment on Node 24 was not tested.
**Something the AI got wrong that I had to catch:** The project used ESM, but I wanted CommonJS. I asked Codex to restore that preference; tests then showed that the VM module flags still had to remain for NestJS dependencies.

---

## Frontend CORS review — 2026-09-16
**Tool(s) used:** Codex; read-only API bootstrap and GraphQL configuration inspection.
**What I asked for:** Inspect Medi-Bridge and present a frontend CORS plan.
**What I kept as-is:** Left existing source and environment configuration unchanged because this was a plan-only request.
**What I changed or rejected, and why:** Proposed explicit production origins, localhost development defaults, origin validation, and REST/GraphQL preflight checks. Actual frontend URLs remained necessary before implementation; no tests were run.
**Something the AI got wrong that I had to catch:** No specific AI mistake was documented in the session log.

---

## Remove remaining REST prefix references — 2026-09-16
**Tool(s) used:** Codex; source/documentation searches, build, HTTP/GraphQL tests, and Git whitespace checks.
**What I asked for:** Review my removal of the REST prefix, then clean up the remaining references.
**What I kept as-is:** Preserved my main.ts changes, test prefix-setup removals, and other README edits.
**What I changed or rejected, and why:** Updated 20 test request URLs and README route examples/descriptions to match routes starting at /. Build and all 60 HTTP/GraphQL tests passed, and no old prefix references remained in the checked source, tests, README, or rebuilt JavaScript. Historical session entries retained their original paths.
**Something the AI got wrong that I had to catch:** I removed the REST prefix and requested follow-up reviews and cleanup. Those reviews found old request URLs and README examples that still needed to match the new routes.

---

## Visual service status page and separate assets — 2026-09-17
**Tool(s) used:** Codex; build, TypeScript, HTTP tests, Node VM client checks, JavaScript syntax checks, and asset inspection.
**What I asked for:** Create a visual API/liveness/readiness page, then use EJS or similar after I reported rendering trouble.
**What I kept as-is:** Kept existing JSON endpoints and browser-side data fetching.
**What I changed or rejected, and why:** Added /status with status cards, response times, manual refresh, and 30-second polling. Later replaced the embedded TypeScript template with HTML/CSS/JS files under src/components/health/views and configured Nest asset copying. EJS was unnecessary for browser-fetched data. The first version passed 61 HTTP tests; separated assets passed 62. No real-browser or VPS verification was performed.
**Something the AI got wrong that I had to catch:** I reported rendering trouble with the initial page. The cause was not confirmed or reproduced, so the asset separation was not verified as a fix for that symptom.

---

## Frontend handoff and agent instructions — 2026-09-17
**Tool(s) used:** Codex; backend contract/path inspection and official Next.js documentation.
**What I asked for:** Prepare a separate App Router frontend plan and portable context, then create frontend agent instructions with the backend repository path.
**What I kept as-is:** Kept Nest as the proposed sole business backend, with REST authentication and GraphQL appointment operations.
**What I changed or rejected, and why:** Created FRONTEND_CONTEXT.md with verified contracts, missing APIs, phased plans, connectivity decisions, and a kickoff prompt. Added FRONT_AGENTS.md with the backend path and a source-reference table. The frontend layout and in-memory session approach remained proposals; no frontend scaffold or backend behavior changed.
**Something the AI got wrong that I had to catch:** No specific AI mistake was documented in the session log.

---

## Backfill the AI project log — 2026-09-17
**Tool(s) used:** Codex; local file inspection, Python, and Git whitespace checks.
**What I asked for:** Create AI_LOG.md entries from SESSION_LOG.md while preserving the existing log structure.
**What I kept as-is:** Kept the original template, its five fields, and unrelated README changes.
**What I changed or rejected, and why:** Grouped the recorded history into dated milestones and distinguished completed work, proposals, and unverified results. Updated the tool attribution to Codex following my clarification and expanded reflection fields with recorded corrections and preference changes.
**Something the AI got wrong that I had to catch:** Codex initially wrote “specific tool not recorded” instead of naming Codex and left most reflection fields as “Not recorded.” I asked it to name the tool and include the corrections supported by the session history.

---

## Get Doctor and Clinic member profiles — 2026-10-01
**Tool(s) used:** Codex; Nest build, TypeScript check, HTTP/GraphQL and unit tests, lint.
**What I asked for:** Create a getMember API for Doctor and Clinic members.
**What I kept as-is:** Existing authentication responses, appointment operations, schemas, and shared-service architecture.
**What I changed or rejected, and why:** Added public GraphQL getMember(id) and REST GET /member/:id for active provider profiles, ID validation, an explicit profile projection, and tests/docs. Kept email, phone, credentials, and license/provider IDs out of public profiles. Scoped the existing rate limit to auth POST routes so profile reads do not consume the auth budget. Build, type check, 72 HTTP/GraphQL tests, and 6 unit tests passed; lint retains its existing empty-file warning.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.

## Use GraphQL only for member lookup — 2026-10-01
**Tool(s) used:** Codex; TypeScript check and HTTP/GraphQL tests.
**What I asked for:** Remove REST from getMember.
**What I kept as-is:** GraphQL member lookup, shared service logic, REST authentication, and existing appointment routes.
**What I changed or rejected, and why:** Removed the REST member lookup and updated docs/tests to reflect GraphQL-only reads. All 73 HTTP/GraphQL tests, full TypeScript check, and whitespace check passed.
**Something the AI got wrong that I had to catch:** Codex initially assumed both transports were wanted because appointment operations exposed both; I questioned that assumption and requested removal of REST member reads.

## Adopt MediBridge member DTO pattern — 2026-10-01
**Tool(s) used:** Codex; TypeScript check and HTTP/GraphQL tests.
**What I asked for:** Use MediBridge's DTO pattern and prefer its patterns when better than ours.
**What I kept as-is:** getMember(id: ID!) contract, service ID validation, profile fields, and GraphQL-only lookup.
**What I changed or rejected, and why:** Replaced the separate ID DTO with inline @Args and renamed the output class to Member, following the inspected MediBridge pattern with less code. Recorded the conditional preference in backend/AGENTS.md. Full TypeScript check and all 73 HTTP/GraphQL tests passed.
**Something the AI got wrong that I had to catch:** The original separate ID DTO followed our appointment pattern; I requested MediBridge's simpler member pattern and a future preference for better reference patterns.

## Log GraphQL member lookup — 2026-10-01
**Tool(s) used:** Codex; TypeScript check, HTTP/GraphQL tests, and lint.
**What I asked for:** Investigate getMember NOT_FOUND and missing backend logs after signup/login.
**What I kept as-is:** Provider-only lookup filters, privacy projection, HTTP logging, and my password-length edit.
**What I changed or rejected, and why:** Extended the logging interceptor to GraphQL resolver execution, added success/failure/privacy assertions and README troubleshooting. Full TypeScript check and 73 HTTP/GraphQL tests passed; lint retains its existing empty-file warning. Actual target role/ID remains unverified; signup defaults to USER.
**Something the AI got wrong that I had to catch:** I noticed missing GraphQL logs; the existing interceptor only logged HTTP requests and had not been extended when GraphQL was introduced.

## Signup passwords of 8–100 characters — 2026-10-01
**Tool(s) used:** Codex; member authentication E2E tests.
**What I asked for:** Lower password length to 8–100 characters.
**What I kept as-is:** Existing login validation, password hashing, and unrelated working changes.
**What I changed or rejected, and why:** Updated signup validation and README to 8–100; added boundary acceptance/rejection coverage. All 20 authentication tests and whitespace check passed.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.

## Include User profiles in getMember — 2026-10-01
**Tool(s) used:** Codex; TypeScript check and HTTP/GraphQL tests.
**What I asked for:** getMember should also get USER accounts.
**What I kept as-is:** GraphQL contract, active/non-deleted requirements, ADMIN exclusion, and profile field projection.
**What I changed or rejected, and why:** Added USER to the role filter and updated tests/docs so default signup accounts can be retrieved. Full TypeScript check and all 77 HTTP/GraphQL tests passed.
**Something the AI got wrong that I had to catch:** The previous provider-only lookup excluded USER accounts; I clarified that these should also be returned.

---

## First sprint example — 2026-10-08

**Tool(s) used:** Codex; local file inspection with rg, cat, and sed; Git status.
**What I asked for:** Show a first-sprint file example in chat.
**What I kept as-is:** Existing REST authentication, GraphQL appointment operations, shared services, 30-minute slots, and clinic approval prerequisites.
**What I changed or rejected, and why:** Drafted a proposed one-week plan around clinic approval and weekly availability APIs, with a 20-hour solo capacity assumption, acceptance checks, estimates, tasks, check-ins, and definition of done. Displayed the example in chat; did not implement backlog items or create GitHub Issues. Remote issues were not reviewed; no application tests were run.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Prioritize approval and schedule setup because existing booking requires both, and neither currently has a management API.

---

## October 1–8 sprint example — 2026-10-08

**Tool(s) used:** Codex; local file/code inspection with cat, tail, and rg; Git log/status; apply_patch; Git whitespace check.
**What I asked for:** Create a first-sprint example for October 1–8, including Swagger.
**What I kept as-is:** Existing application behavior and prior logs; the actual October 1 member/logging/password work and October 8 Swagger evidence.
**What I changed or rejected, and why:** Created SPRINT_01.md as a retrospective example with six selected items, top-two acceptance checks, illustrative 20-hour capacity, estimates, tasks, check-ins, definition of done, and recorded results. Distinguished assumed planning details from historical outcomes; did not rerun application tests or create GitHub Issues.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Use recorded work for the requested period, and label estimates/check-ins as examples because no historical hours or check-in records are available.


---

## Finalize Sprint 01 document — 2026-10-08

**Tool(s) used:** Codex; local instruction, sprint, README, test, and log inspection; Git history/status; Python text editing; Git whitespace check.
**What I asked for:** Turn the October 1–8 example into a finished sprint Markdown document and apply my additions to AGENTS.md.
**What I kept as-is:** Sprint dates, member/Swagger scope, historical validation evidence, estimates, and known documentation gaps.
**What I changed or rejected, and why:** Finalized SPRINT_01.md with colored workflow labels, a delivery review, and evidence-based completion checks. Kept capacity assumptions and unconfirmed check-ins explicit. Changed third-person references in earlier AI log entries to my voice. No application code changed or application tests rerun.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Separate workflow labels from delivery outcomes because Doing alone cannot show that implementation is complete, and leave review/manual checks open until their results are recorded.

---

## README quality review — 2026-10-08

**Tool(s) used:** Codex; local README, backend configuration, instructions, deployment files, and session-log inspection with cat, rg, sed, and nl; Git whitespace check.
**What I asked for:** Assess whether the README is professional and needs polishing.
**What I kept as-is:** README and application files; detailed API contracts, privacy rules, booking prerequisites, and test limitations.
**What I changed or rejected, and why:** Recorded review findings only. Prioritized the missing backend working directory, startup/environment prerequisites, stale booking/resolver statements, inconsistent port examples, and organization. Deployment scripts also need reconciliation with the repository layout before documenting reproducible deployment. No README rewrite or application tests performed.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Fix copyable setup instructions and stale claims before cosmetic formatting because a new developer must be able to start the project and trust its documented behavior.


---

## README maintenance and polish — 2026-10-08

**Tool(s) used:** Codex; local instruction/configuration/source inspection; apply_patch; Python editing and document checks; Git status and whitespace checks.
**What I asked for:** First add README maintenance instructions to AGENTS.md, then update the README when needed.
**What I kept as-is:** Application behavior, API contracts and examples, privacy/booking rules, testing limitations, and project logging requirements.
**What I changed or rejected, and why:** Added README maintenance rules before editing README.md. Reorganized the README with navigation, backend quick start, environment table, consistent port examples, production build steps, architecture, API details, deployment limitations, and project links. Removed stale booking/resolver claims. Documented the existing database variable mismatch without changing application code. Structure, fences, local links, anchors, npm script references, and whitespace checks passed; application tests and live deployment checks were not run.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Document the configuration the code actually uses, including known inconsistencies, so a fresh checkout has reliable startup instructions without silently changing runtime behavior.


---

## Remove reference-project wording from README — 2026-10-08

**Tool(s) used:** Codex; local file inspection; apply_patch; Python reference check; Git whitespace check.
**What I asked for:** Remove MediBridge structure-copy references from the README.
**What I kept as-is:** Architecture tree, folder conventions, API documentation, and application behavior.
**What I changed or rejected, and why:** Reworded the architecture introduction around MedConnect and removed the comparison to the reference project's multi-app/Redis setup. Verified no reference-project mentions remain in README.md; whitespace check passed. No application tests run for this wording change.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Describe the repository's actual structure directly so readers can understand MedConnect without knowing another project.


---

## Existing features list and maintenance rule — 2026-10-08

**Tool(s) used:** Codex; local Markdown/source inspection; apply_patch; Python document checks; Git whitespace check.
**What I asked for:** Add an Existing Features list to README and save the instruction to update it whenever a feature is added in AGENTS.md.
**What I kept as-is:** Application behavior, detailed API documentation, and existing project instructions.
**What I changed or rejected, and why:** Expanded the existing feature summary under the requested title, updated navigation, and saved the ongoing rule in backend/AGENTS.md. Included frontend starter screens with sample-data and unverified integration limitations. Heading, navigation, maintenance instruction, local links, and whitespace checks passed; application tests were not run for documentation-only changes.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Maintain one feature inventory based on implemented behavior so new features are discoverable without presenting planned work as complete.


---

## Move Sprint 01 into backend — 2026-10-08

**Tool(s) used:** Codex; rg and local file inspection; Python move/edit and document checks; Git whitespace check.
**What I asked for:** Move SPRINT_01.md into backend and update references to its location whenever needed.
**What I kept as-is:** Sprint content and historical log entries.
**What I changed or rejected, and why:** Moved the document to backend/SPRINT_01.md, updated its README link, and saved the location and reference-maintenance rule in backend/AGENTS.md. Updated current session context. Content preservation, file location, README link, and whitespace checks passed. No application tests run for this documentation-only change.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Update active links and instructions when a document moves so readers and future edits use the same location.


---

## Save product documentation workflow — 2026-10-08

**Tool(s) used:** Codex; local instructions/session inspection; apply_patch; Python instruction checks; Git whitespace check.
**What I asked for:** Polish my supplied product documentation workflow for AGENTS.md and add it there.
**What I kept as-is:** Existing project instructions, product documents, application behavior, and unrelated changes.
**What I changed or rejected, and why:** Added the workflow to backend/AGENTS.md in its existing heading/bullet style, retaining root-relative paths, persona grounding, stable IDs, story count, gap mapping, simulated critique, logging, and requested-only commit/push rules. Made the workflow conditional on a product documentation request; did not execute it. Required content and whitespace checks passed.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Save reusable instructions separately from performing the review so future documentation work follows the supplied evidence and completion rules.


---

## Move AI collaboration log into backend — 2026-10-08

**Tool(s) used:** Codex; rg/local document inspection; Python file move, edits, and link/path checks; Git whitespace check.
**What I asked for:** Move AI_LOG.md into backend and update its location.
**What I kept as-is:** Existing log entries, application behavior, and unrelated changes.
**What I changed or rejected, and why:** Moved the log to backend/AI_LOG.md and updated active references in README, backend/AGENTS.md, sprint, project guide, log introduction, and current session context. Recorded a rule to update references when the log moves again. Move preservation, link/path, and whitespace checks passed; application tests not run for documentation-only changes.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Keep existing log history intact while updating active instructions so future entries go to the new location.


---

## Ground Alex in the creator — 2026-10-08

**Tool(s) used:** Codex; local file inspection; apply_patch; Python content checks; Git whitespace check.
**What I asked for:** Apply my clarification that Alex represents me to the persona document.
**What I kept as-is:** Alex alias and the three story IDs from the example; unrelated files and application behavior.
**What I changed or rejected, and why:** Populated the empty docs/product/personas.md with my confirmed grounding, a persona card, provisional scenario, and three proposed stories. Left age, background, and healthcare needs unconfirmed rather than treating the illustrative student/part-time-job details as my biography. Secondary persona and full workflow remain pending. Grounding, IDs, and whitespace checks passed.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Confirming whom a persona represents does not confirm every detail in an illustrative example, so personal facts and proposed needs must remain separate.


---

## Document OAuth sign-in gap — 2026-10-08

**Tool(s) used:** Codex; local persona/session/authentication source inspection; apply_patch; Python document checks; Git whitespace check.
**What I asked for:** Add our desired OAuth sign-in to Alex’s scenario and record it as a gap to fill.
**What I kept as-is:** Existing story IDs, unconfirmed biography/healthcare needs, and application behavior.
**What I changed or rejected, and why:** Added P1-S04 for external-account sign-in and a Backlog mapping with rationale and next actions. Recorded my confirmation that OAuth is wanted but absent; provider, account roles, and avoiding another password remain unresolved. Labeled AI persona critique as simulation. Story/mapping/link/whitespace checks passed; no runtime verification or implementation. Four stories total; full inventory, other mappings, and secondary persona remain pending.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Put OAuth in the backlog map rather than the existing-feature inventory because it is a requested capability that has not been implemented.


---

## Split into three personas — 2026-10-08

**Tool(s) used:** Codex; local document inspection; clarification tool; Python edits/structure checks; Git whitespace check.
**What I asked for:** Divide the document into three personas, each with one scenario and one story; the other two represent my friends.
**What I kept as-is:** Alex’s creator grounding, OAuth story ID and Backlog status, and unrelated changes.
**What I changed or rejected, and why:** Split the document into Alex, Friend 1, and Friend 2; adapted existing booking/status examples as explicitly provisional friend scenarios. Updated gap mappings and AGENTS.md to the latest three-story preference, with old IDs reserved and migration recorded. Asked for friends’ aliases, roles, and background instead of inventing them. Three sections/scenarios/stories, IDs, mappings, and whitespace checks passed; no runtime verification. Full feature inventory/orphan review remains pending.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Knowing the personas represent real friends does not establish their roles or needs, so those details remain provisional until supplied.

**Follow-up clarification:** I supplied John and Eddy as the friends, with “my friend” as their alias. Updated persona names, grounding, mappings, and instructions; their roles and personal circumstances remain unconfirmed.


---

## Adapt architecture agent instructions — 2026-10-15

**Tool(s) used:** Codex; local source/document inspection; apply_patch; Python path/structure/whitespace checks; Git whitespace check.
**What I asked for:** Match my supplied architecture prompt to this project’s AGENTS.md.
**Pre-planning:** Inspected existing instructions and session context, React routes/auth/API clients, and Nest transport/service/guard/model/module wiring. Found existing duplicate client definitions and mock auth paths; did not treat the frontend as fully integrated.
**Planning:** Extend the existing backend/AGENTS.md with project-specific boundaries and conditional architecture documentation, preserving established conventions.
**Implementation process:** Added flow tracing, service interfaces, reuse, data ownership, server security, inventory/diagram/critique requirements, and evidence-based review criteria. Source paths, instruction structure, whitespace, and git diff --check passed. No application tests needed for instructions; no review or refactor executed.
**What I kept as-is:** Existing backend conventions, application behavior, local-only instruction/session files, and pre-existing architecture documents.
**What I changed or rejected, and why:** Adapted the generic prompt to React/Vite, Zustand, Nest REST/GraphQL, and Mongoose; kept shared transport rules and current direct model reads explicit rather than inventing new service layers.
**Something the AI got wrong that I had to catch:** An initial session-log patch failed because its context was incorrect; Codex corrected the patch before completing the update.
**One decision I can explain without AI:** Architecture documentation belongs with reviews and boundary changes; small routine edits should stay focused.


---

## Document backend architecture and integrations — 2026-10-15

**Tool(s) used:** Codex; local source/package/script inspection; apply_patch; Python document/link/version checks; Git whitespace check.
**What I asked for:** Add backend architecture text and include our stack, technologies, and shared services such as OAuth, emails, and APIs.
**Pre-planning:** Read project instructions/session context and traced modules, controllers/resolvers, auth/booking services, schemas, shared infrastructure, frontend API callers, and deployment assets. The backend architecture file was empty.
**Planning:** Document implemented behavior with source references and separate unimplemented integrations; add supporting inventory/diagrams/concerns required by the architecture workflow.
**Implementation process:** Populated architecture-backend.md; added inventory.md, architecture.md with logical/deployment Mermaid diagrams, and critique.md; linked them from README and updated session context. Local links, declared version ranges, document/fence structure, whitespace, and git diff --check passed. No application tests or live service checks; diagrams were not rendered.
**What I kept as-is:** Application behavior, backend boundaries, deployment scripts, credentials, and previous log entries.
**What I changed or rejected, and why:** Identified internal email/password authentication separately from email delivery and OAuth. Recorded Google sign-in as backlog and Telegram fields as schema support, without inventing provider integrations. Proposed proportionate fixes for verified source inconsistencies rather than expanding into implementation.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** A provider ID field or an email login does not prove OAuth or mail delivery exists; architecture documents must distinguish those capabilities from working integrations.


---

## Consolidate architecture documentation — 2026-10-15

**Tool(s) used:** Codex; local document inspection; Python edits and link/anchor/structure checks; Git whitespace check.
**What I asked for:** Use only architecture-backend.md and remove architecture.md, critique.md, and inventory.md.
**Pre-planning:** Inspected the four documents and their README/instruction references.
**Planning:** Preserve useful diagrams and concerns within the backend document, reusing its component and data tables instead of duplicating the inventory.
**Implementation process:** Consolidated diagrams and concerns, removed the three extra files, and updated README, AGENTS.md, and session context. Single-file layout, links/anchors, two Mermaid blocks, whitespace, and git diff --check passed. No application tests or diagram rendering.
**What I kept as-is:** Stack, integration status, data ownership, security details, verification limits, application behavior, and historical records.
**What I changed or rejected, and why:** Replaced the multi-document workflow with my requested single-document preference so future work follows the same layout.
**Something the AI got wrong that I had to catch:** I clarified that the three supporting architecture files were unnecessary; Codex had created them following the earlier workflow.
**One decision I can explain without AI:** Keeping related architecture information in one document avoids maintaining duplicate descriptions and cross-file links.


---

## Implement Google sign-in backend — 2026-10-15

**Tool(s) used:** Codex; local MedConnect/MediBridge inspection; official Google identity documentation; npm; apply_patch/Python; Nest build; TypeScript; Jest/Supertest; Oxlint; Git/document checks.
**What I asked for:** Implement Google sign-in using the revised proposal: no phone requirement for Google accounts, provider-supplied names as nicknames, and unique google_user000000-style fallbacks.
**Pre-planning:** Traced existing member schemas, DTOs, controllers/services/modules, password/session handling, test persistence substitutes, and MediBridge Google verification/account creation. Preserved REST authentication and the existing access/refresh contract. No .env values read or copied.
**Planning:** Isolate provider verification in GoogleAuthService; keep identity/account/session writes in MemberService. Use nonce-bound ID tokens, create new USER accounts immediately, omit phone/password, and handle nickname/identity races through unique indexes and bounded retries. Reject existing-email conflicts rather than auto-linking.
**Implementation process:** Installed google-auth-library; added nonce/login endpoints, DTO, middleware registration, verifier, shared identity type, conditional phone requirement, account creation and existing session reuse. Tests use real verification of locally signed RSA tokens with only key retrieval and persistence substituted. Build/full TypeScript check, 100 HTTP tests, 6 unit tests, links/fences/whitespace, lockfile consistency, and git diff --check passed. Lint has only the existing empty config.ts warning. Updated README, architecture/diagrams, scoped product status, and session context. No live provider or Atlas integration test; frontend Google button and explicit linking remain pending.
**What I kept as-is:** Email/password phone/nickname validation, protected-route current-account checks, appointment behavior, refresh rotation/lifetime, allowlisted responses, and server-only credentials. The client secret is not used by this ID-token flow.
**What I changed or rejected, and why:** Removed the proposed phone onboarding step for Google accounts as requested. Kept new Google registration USER-only and no automatic email linking. Added browser nonce binding to prevent accepting a Google login detached from the initiating browser. Omitted missing sparse-unique fields instead of storing nulls.
**Something the AI got wrong that I had to catch:** Automated checks caught Codex importing a test enum not exported by google-auth-library, expecting the wrong refresh HTTP status, and constructing an expired JWT fixture with conflicting options. Codex corrected these before the passing verification run; I did not manually identify these test errors.
**One decision I can explain without AI:** Google sub is the stable identity; names are display labels that can collide, so nickname retries must not create or merge another person's account.


---

## Create Sprint 02 and automatic delivery updates — 2026-10-15

**Tool(s) used:** Codex; local source/test/planning and Git history inspection; apply_patch; Python document/link checks; git diff --check.
**What I asked for:** Add automatic sprint updates after completed features/fixes and create the second-week sprint record.
**Pre-planning:** Checked Sprint 01's October 1–8 period, current Google implementation, prior verification records, local mistake register, product gap map, and existing instructions. OAuth commit c20b395 is dated October 15.
**Planning:** Use October 9–15 for Sprint 02; record completed backend scope separately from browser/live-integration follow-up, preserve Sprint 01, and label capacity/effort as retrospective assumptions.
**Implementation process:** Added AGENTS.md delivery-update rules and numbered sprint handling; created SPRINT_02.md with seven prioritized entries, two refined backend items, ordered tasks, proposed check-ins, delivery evidence and open acceptance; updated README navigation and session context. Document links/anchors, unique backlog IDs, labels, commit date, unchanged Sprint 01, whitespace, and git diff --check passed. No application tests rerun, remote issues published/reviewed, or backlog features implemented.
**What I kept as-is:** Closed Sprint 01, application behavior, no-conversation/no-preimplementation-code-log rules, and historical verification results.
**What I changed or rejected, and why:** Replaced the hard-coded instruction to always edit Sprint 01 with the matching numbered sprint. Did not claim full browser OAuth completion, measured hours, peer review, or historical check-ins.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Record delivery in the sprint covering its actual date and preserve incomplete integration work, so sprint history stays accurate.

## Next GraphQL preparation README alignment — 2026-10-16

**Tool(s) used:** Codex, apply_patch, shell/Python, and offline GraphQL schema validation.
**What I asked for:** Create the Next.js GraphQL structure based on MediBridge's Apollo folder.
**Pre-planning:** I checked current backend resolvers/DTOs and the Next.js reference; detailed implementation is recorded in `next/AI_LOG.md`.
**Planning:** I aligned the root README with the prepared documents and their pending integration.
**Implementation process:** I updated the root introduction. All six documents passed offline source-schema validation; README path and whitespace checks passed. No backend code or live integration changed.
**What I kept as-is:** I preserved backend API contracts and closed sprint records.
**What I changed or rejected, and why:** I described document preparation without claiming a running Next.js frontend.
**Something the AI got wrong that I had to catch:** Tool output caught initial verification-harness module resolution errors; the AI corrected them. See next/FIXES-and-BUGS.md N-01.
**One decision I can explain without AI:** I kept the README explicit about missing client/session wiring because document validation alone does not prove runtime integration.

## Next landing-page documentation alignment — 2026-10-16

**Tool(s) used:** Codex, shell/Python, source inspection, and Next build/type/HTML checks.
**What I asked for:** Implement the proposed MUI root landing page.
**Pre-planning:** I checked public member discovery contracts and the existing architecture/README descriptions; Next implementation detail is recorded in `next/AI_LOG.md`.
**Planning:** I aligned shared documentation with the implemented public discovery boundary and its verification limits.
**Implementation process:** I updated the root overview/features and architecture discovery flow. Next build/typecheck and seven mocked transport checks passed; desktop/mobile layout reviewed. No backend behavior changed, and successful real API integration remains unverified.
**What I kept as-is:** I preserved backend business rules, authentication, persistence, and closed sprint records.
**What I changed or rejected, and why:** I described the landing page without claiming sign-in, booking, or live database integration was delivered.
**Something the AI got wrong that I had to catch:** Runtime/browser checks identified Next theme/bundler integration mistakes; the AI corrected them. See next/FIXES-and-BUGS.md N-02/N-03.
**One decision I can explain without AI:** I documented the public read-only client separately from protected booking because they have different credentials and ownership boundaries.

## Next auth-page documentation alignment — 2026-10-16

**Tool(s) used:** Codex, source/shell/Python checks, Next type/build checks, mocked transport/session checks, and Chrome with a temporary fixture.
**What I asked for:** Implement the agreed combined sign-in/signup page, with no OAuth handler yet.
**Pre-planning:** I checked backend member DTOs/controller/token lifecycle and existing shared documentation.
**Planning:** I kept auth writes owned by Nest and documented the new browser REST adapter and session limits.
**Implementation process:** I updated the root feature list and shared architecture notes. Next typecheck/build and 15 mocked checks passed; fixture browser login/signup/sign-out passed. No backend source or real account changed.
**What I kept as-is:** I preserved all backend contracts, refresh/Google behavior, and closed sprint records.
**What I changed or rejected, and why:** I documented temporary in-memory client sessions and disabled Google without claiming persistent sessions or real integration.
**Something the AI got wrong that I had to catch:** Browser/tool checks caught a repeated field-update symptom and a harness working-directory error; the AI applied guards and corrected the command. See next/FIXES-and-BUGS.md N-04 and next/AI_LOG.md.
**One decision I can explain without AI:** I kept authentication verification on the server; the browser's member/expiry state only controls presentation.

## Next Google sign-in documentation alignment — 2026-10-16

**Tool(s) used:** Codex, source/shell/Python inspection, official Google documentation, Next type/build checks, mocked Google/auth/session checks, and local preview attempts.
**What I asked for:** Add Google auth to the Next.js auth page.
**Pre-planning:** I checked GoogleAuthService, member controller/service, nonce cookies, CORS, and shared response/session contracts.
**Planning:** I preserved backend ownership of identity verification and account/session writes and documented the new browser callback boundary.
**Implementation process:** I updated root README/features and architecture descriptions. Next build/typecheck and 31 mocked checks passed. No backend source or real account changed; live Google/Nest/database completion remains unverified.
**What I kept as-is:** I preserved signed browser-bound nonces, Google signature/audience/issuer verification, existing account conflict rules, and closed sprint records.
**What I changed or rejected, and why:** I documented implemented frontend wiring separately from unverified provider/database completion, without claiming a successful live login.
**Something the AI got wrong that I had to catch:** No AI error identified during this task. Native Chrome page capture limited verification; it was not classified as a backend defect.
**One decision I can explain without AI:** I kept Google ID tokens distinct from MedConnect access tokens so only the backend's session authorizes application requests.
## Apply saved doctor-directory API — 2026-10-17

**Tool(s) used:** Codex, shell/Python, apply_patch, Git patch/source checks, npm/Nest build, and Jest/Supertest.

**What I asked for:** Add the previously saved backend implementation on the backend branch.

**Pre-planning:** I checked the branch, Git state, backend continuity/lessons and current member service/resolver against the preserved patch. This branch lacks the shared projection and clinic-discovery methods used as patch context.

**Planning:** I adapted the saved doctor query to this branch, sharing getMember's unchanged public allowlist and applying the saved doctor tests without adding unrelated clinic endpoints.

**Implementation process:** I added getDoctors/listDoctors and shared publicFields, applied two focused tests and their fixture, and updated README/architecture documentation. Backend build and all 13 focused member GraphQL tests passed with mocked persistence; whitespace passed. Live database and browser integration were not run.

**What I kept as-is:** I preserved existing member lookup, authentication, private-field exclusions, frontend handoff files, and closed sprint history.

**What I changed or rejected, and why:** I adapted the patch instead of assuming identical branch contents. The query returns up to 100 active, approved, nondeleted doctors in deterministic name/ID order.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. The patch compatibility check identified branch differences before application, which the AI handled explicitly.

**One decision I can explain without AI:** I share the existing public-field allowlist so member lookup and the doctor directory expose the same approved profile fields.

## Resolve main/backend discovery merge — 2026-10-18

**Tool(s) used:** Codex, Git, shell/Python, Nest build, Jest/Supertest.
**What I asked for:** Resolve the merge conflicts blocking the main/backend merge.
**Pre-planning:** The ongoing merge conflicted in the member resolver, service, and this log; main added clinic discovery while backend added the doctor directory.
**Planning:** Preserve both discovery APIs, the shared public projection, and both branches' historical log entries.
**Implementation process:** Combined getClinics/getClinicDoctors with getDoctors and their service methods, retained both log histories, and corrected the README's outdated pending-doctor-API statement. Added three merge regression cases for combined discovery, clinic-scoped doctor filtering, and invalid clinic IDs; adapted the fixture to compare ObjectIds by value. Backend build and all 16 focused member GraphQL tests passed with mocked persistence. Live database/browser integration was not run. No sprint covers October 18; closed sprint records were preserved.
**What I kept as-is:** Existing authentication, public projections, clinic ID validation, directory filters, sorting, limits, and unrelated merged changes.
**What I changed or rejected, and why:** Kept both branches' independent APIs rather than choosing one side and losing discovery behavior.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Clinic-specific and global doctor discovery serve different callers, so both queries must survive the merge.

## Adapt MediBridge image uploads — 2026-10-18

**Tool(s) used:** Codex; local reference/source inspection; graphql-upload-ts official GitHub documentation; npm, Nest build, Oxlint, Jest/Supertest, Prettier, Git diff checks.
**What I asked for:** Adapt MediBridge's file uploader into this backend.
**Pre-planning:** MediBridge exposes authenticated imageUploader/imagesUploader mutations with local static URLs, 10 MB/file and five files/request. This backend already has a current-member guard but no uploader. Local session/bug registers were absent.
**Planning:** Preserve the reference mutation names and supported image formats, place filesystem logic in its own feature service, reuse MemberAccessGuard, and limit targets to this app's member/clinic features. Keep uploads independent of profile database writes.
**Implementation process:** Added upload resolver/service/module and shared multipart/static HTTP configuration; installed graphql-upload-ts with lockfile; allowed Apollo's preflight header in CORS; ignored uploaded files. Added UUID naming, signature/size/target validation, hidden temporary writes and cleanup. Updated README and architecture diagrams/contracts. Build passed; lint passed with a pre-existing empty config.ts warning. Full E2E: 112 passed, 2 existing status-page/assets 404 failures; all 12 uploader tests passed. Local listening tests required sandbox escalation. No live MongoDB/deployment/browser upload checks performed. No sprint covers October 18; Sprint 02 ended October 15 and was preserved.
**What I kept as-is:** REST authentication, public member reads, appointment behavior, Apollo CSRF protection, and profile persistence contracts.
**What I changed or rejected, and why:** Restricted reference targets to member/clinic because product/article features do not exist here; reject and clean failed batches instead of returning a partial success list. Images remain publicly readable; private records, object storage, quotas/retention and profile editing are outside this implementation.
**Something the AI got wrong that I had to catch:** Codex review found a plain-object MIME lookup could select inherited properties; it added an own-property check before delivery. See local B-002. The status test failures are pre-existing/unmodified behavior, not an uploader regression fix.
**One decision I can explain without AI:** Return a generated public URL without writing memberImage, so file storage has one clear responsibility and profile changes can enforce their own account ownership rules.


## Integrate MediBridge clinic and doctor cities — 2026-10-18

**Tool(s) used:** Codex; local reference/source inspection, Python enum comparison, Nest build, Oxlint, Jest/Supertest, Prettier for the new enum, Git diff checks.
**What I asked for:** Integrate MediBridge cities for clinic and doctor accounts.
**Pre-planning:** MediBridge defines a ten-value Location enum in appointment.enum.ts and exposes optional location in member DTOs; our member schema/signup/public projections had no city field. Existing uploader work was already committed in the backend branch when this task began.
**Planning:** Reuse exact names/values in a dedicated location.enum.ts. Make location optional to preserve existing signup/accounts, restrict writes to CLINIC/DOCTOR, and expose it through existing auth/profile contracts. Each account stores its own city without affiliation-derived copying.
**Implementation process:** Added Location enum, signup enum validation, service role check/storage, schema constraints, GraphQL nullable field, response projections/types, and README/architecture documentation. Exact enum names/values/order match all ten reference entries. Build passed; lint passed with pre-existing empty config.ts warning; both focused E2E suites passed 70/70. Tests cover all ten cities, schema rejection, invalid/null/USER input, doctor signup/login/refresh, public profiles/directory, and legacy doctor with no city. Persistence is simulated; no live MongoDB or browser checks/full-suite rerun. No sprint covers October 18; closed history unchanged.
**What I kept as-is:** Existing auth/appointment/upload interfaces, optional legacy data, public-field privacy allowlists, and clinic affiliation rules.
**What I changed or rejected, and why:** Used the reference location field instead of adding separate clinicCity/doctorCity properties. City editing, filtering, automatic doctor-city inheritance, and migration were outside this request.
**Something the AI got wrong that I had to catch:** The first directory test query included location but its exact response assertion omitted the new field. Automated testing caught this; the expectation was corrected and both suites rerun successfully.
**One decision I can explain without AI:** Keep location optional so adding a city list does not break existing accounts or invent a city for records without one.


## Derive doctor city from their clinic — 2026-10-18

**Tool(s) used:** Codex; local source inspection, Nest build, Oxlint, Jest/Supertest, Prettier for MemberService, Git diff checks.
**What I asked for:** Require clinic city at signup and derive doctor city from the chosen clinic, reflecting workplace changes.
**Pre-planning:** The initial city implementation allowed independent doctor cities. The clarified requirement makes clinic location authoritative; no workplace-change API currently exists.
**Planning:** Require city on CLINIC signup and schema validation, reject doctor/user city input, and hydrate doctor output from clinicId on every read. Reuse one helper for auth/profile/directory and batch clinic lookups for directory results; do not migrate live data or build an unrequested affiliation-change API.
**Implementation process:** Revised DTO/service/schema rules and response hydration; updated persistence mocks and tests for required clinic city, rejected doctor city, absent doctor city storage, signup/login/refresh responses, changed clinicId/city, ignored stale doctor values, unavailable/legacy/null clinic city, and batched projections. Build passed; lint passed with existing empty config.ts warning; 79 member E2E tests passed. Tests use simulated persistence; no live database/workplace UI tested. Updated README and architecture. No sprint covers October 18; closed sprint history preserved.
**What I kept as-is:** Doctor signup requires an active clinic and pending affiliation; existing auth/booking/upload behavior and privacy allowlists remain. GraphQL location stays nullable for legacy/unavailable clinic data.
**What I changed or rejected, and why:** Replaced independent doctor city storage with current-clinic lookup so affiliation/city changes need no duplicate-data synchronization. Legacy stored doctor cities are ignored; removal/backfill was not executed. Workplace changes are simulated in tests, not exposed through a new endpoint.
**Something the AI got wrong that I had to catch:** The build caught that Mongoose clinic location can be null while the hydration map accepted only Location/undefined. Codex normalized null to undefined and added a null-city test; build and 79 tests then passed. This is distinct from the clarified product requirement.
**One decision I can explain without AI:** A doctor's city belongs to the workplace, so read it from the current clinic instead of copying it during signup.


## Add updateMember and save-time image replacement — 2026-10-18

**Tool(s) used:** Codex; local MediBridge/source inspection, Nest build, Oxlint, Jest/Supertest, Prettier, Git diff checks.
**What I asked for:** Implement one authenticated updateMember API for profile/phone/name/image and optional password change with confirmation; delete the old owned image after Save, leaving unused-upload cleanup for later.
**Pre-planning:** MediBridge updates an authenticated member with an allowlist, hashed password and validated MongoDB update. Our API had no editing mutation, session revocation version, or upload ownership tracking. Prior city changes were already committed when work began.
**Planning:** Keep one mutation with optional fields and an all-or-nothing password trio. Use a private self-profile result, atomic conditional member writes and authVersion checks. Reuse existing password helpers/city hydration. Add owner directories plus exclusive hidden image attachment markers; defer background cleanup and browser implementation.
**Implementation process:** Added input/self/result DTOs and guarded resolver; implemented allowed updates, unique conflict handling, current-password/confirmation rules, Google password restriction, __v concurrency checks and authVersion on JWT/session paths. Split exported storage wiring from guarded upload transport to avoid a module cycle. New owner-scoped paths and attachment claims protect adoption/deletion; save failure preserves the old image, post-save deletion failures report imageCleanupPending, and external/legacy files are skipped. Updated README/architecture and local records. Build passed; lint passed with existing empty config.ts warning. Full E2E: 175 passed, 2 existing status-page/assets 404 failures. Tests use real GraphQL, validation, hashing and disk with simulated persistence; no live MongoDB/browser/deployment checked. No sprint covers October 18; closed history preserved.
**What I kept as-is:** REST signup/login/refresh, public-profile privacy, clinic-owned city hydration, booking rules, upload format/size/count limits and Apollo CSRF protection. Existing credentials without authVersion map to zero.
**What I changed or rejected, and why:** Excluded account ID/role/status/provider/email/clinic affiliation from generic edits. Only clinics edit clinic name/city. One member write applies all changes; authentication version invalidates old access and refresh credentials without a multi-collection transaction. Old owned attached files are deleted only after success; hidden markers remain to prevent retired-path reuse. Unused uploads, uncertain image claims, cleanup retries and frontend Save UI remain deferred.
**Something the AI got wrong that I had to catch:** Build caught an initial service return type using the GraphQL DTO's string ID instead of the persistence ObjectId; introduced a service response type. Review also caught that the existing city validator needed the trusted query filter's memberType for update validation. Both were corrected before the passing final checks (B-005/B-006).
**One decision I can explain without AI:** Store the new image path successfully before deleting the old file, so a rejected Save cannot remove the currently displayed image.


## Add myProfile for Next.js settings — 2026-10-19

**Tool(s) used:** Codex; repository inspection, apply_patch, Nest build, Oxlint, Jest/Supertest, Prettier, Git diff checks.
**What I asked for:** Add authenticated myProfile with private contact information and canChangePassword for the Next.js settings page, preserving public member fields.
**Pre-planning:** MemberSelf already served private update responses; public Member intentionally excludes email/phone. The update API allows password changes only for EMAIL accounts. Prior updateMember implementation was committed before this task.
**Planning:** Reuse MemberSelf and a shared response mapper; derive the queried ID from the access guard, select only allowed profile/contact data plus internal capability/version inputs, and preserve existing doctor-city hydration.
**Implementation process:** Added guarded no-argument myProfile, current-account/version recheck and private projection. Added canChangePassword to MemberSelf and persistence-aware service types; reused mapping for query/update responses. Updated README with the complete frontend query and architecture boundaries. Build passed; lint passed with existing empty config.ts warning; 73 focused profile/update E2E tests passed. Tests use simulated persistence; no live database/frontend check or full-suite rerun. No sprint covers October 19; closed history unchanged.
**What I kept as-is:** Public Member/getMember/getDoctors fields, credential privacy, authentication/session checks, clinic-derived doctor city, and server-side password-change enforcement.
**What I changed or rejected, and why:** Added an authenticated self-query instead of expanding public query contact fields or relying on stale frontend session identity. Capability is computed from the account provider and is a UI hint, not authorization.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Resolve the user from the authenticated token instead of accepting an ID, so the private profile endpoint cannot select someone else's account.


## Resolve main/backend profile and upload merge — 2026-10-19

**Tool(s) used:** Codex; Git conflict/status/diff inspection, source editing, npm ci from local cache, Nest build, Oxlint, Jest/Supertest.
**What I asked for:** Help with the failed main/backend merge and the unmerged-files error preventing another merge.
**Pre-planning:** The outer main checkout was already merging backend commit 6153660. Five files conflicted: .gitignore, AI_LOG, MemberService, member tests and architecture. Main had clinic discovery; backend added uploader, clinic cities, member editing and private myProfile.
**Planning:** Resolve the existing merge in place, retain both feature sets and log histories, combine test fixture ObjectId/batched-clinic handling, and verify auto-merged projections as well as marked conflicts. Leave the result staged for the final merge commit.
**Implementation process:** Preserved both ignore rules/history/architecture flows, clinic discovery and backend profile methods. Restored the shared projection in getMember and hydrated cities for getClinicDoctors; strengthened existing clinic discovery tests to request city fields. Installed the merged lockfile dependencies offline after the outer checkout lacked graphql-upload-ts. Final build passed; lint passed with the existing empty config.ts warning; all seven E2E suites and 192 tests passed in the outer checkout. No live DB/browser/deployment checks. No sprint covers October 19; closed records unchanged. No merge commit or push performed.
**What I kept as-is:** Both branches' APIs, public/private profile boundaries, session invalidation, image ownership, clinic filters, and unrelated automatically merged files.
**What I changed or rejected, and why:** Combined the conflicting additions instead of selecting a whole branch; the clinic-specific doctor query also needs the new clinic-derived city rule. No merge abort, branch reset, deployment, or worktree synchronization was used.
**Something the AI got wrong that I had to catch:** No AI error identified during this task. Initial build/upload-test failures identified a missing local dependency; installing the existing lockfile fixed setup without altering application behavior.
**One decision I can explain without AI:** Resolve the merge already in progress and preserve both independent features; starting another merge cannot work while Git still has unmerged entries.


## Define booking and waitlist contracts (Step 1) — 2026-10-25

**Tool(s) used:** Codex; local source/Git inspection, apply_patch, Python documentation checks, Git whitespace checks.
**What I asked for:** Start the booking/waitlist plan step by step, report each completed step with a commit message, and leave commits/pushes to me. I confirmed the four queue/time defaults after an explanation.
**Pre-planning:** The current service creates PENDING appointments without specialty; no waitlist APIs exist. The plan was Git-ignored. Existing GraphQL error formatting strips structured domain details.
**Planning:** Publish a tracked target contract while retaining the README's implemented-behavior claims. Separate my four confirmed rules from other implementation decisions; settle migration and rollout before runtime work.
**Implementation process:** Added BOOKING_WAITLIST_CONTRACT.md with specialty-aware booking, FIFO, all replacement combinations, scoped permissions, statuses, safe errors, migration, feature gates and boundary acceptance examples. Linked it in README and updated local plan/session context. Source comparisons, replacement/boundary coverage, local links/source paths and whitespace checks passed. No runtime tests or database changes; Step 2 not started. No sprint covers October 25.
**What I kept as-is:** Current API behavior, application code, legacy data, existing routes, closed sprints and the pre-existing .gitignore change. Nothing staged, committed or pushed.
**What I changed or rejected, and why:** Rejected silent specialty inference for new requests, automatic legacy confirmation and enabling promotion before visible notification delivery. Atomic replacement must preserve the original on failure.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** A failed switch to another booking or waitlist must leave my original appointment intact, so both changes belong in one server transaction.


## Add transactional booking coordination (Step 2) — 2026-10-25

**Tool(s) used:** Codex; local source/Git inspection, MongoDB official documentation, apply_patch, Python, Nest build, Oxlint, TypeScript, Jest/Supertest, disposable local MongoDB 8.2.7 replica set and standalone processes.
**What I asked for:** Continue to the next booking/waitlist step. Keep working policy notes locally, use the branch name as the commit scope, and let me commit/push manually.
**Pre-planning:** Startup and feature modules selected MONGO_URI while DatabaseModule ignored it and could select MONGO_DEV in production. Existing public booking lacks specialty/patient-conflict enforcement. Step 2 permits internal foundations ahead of Step 3 activation.
**Planning:** Share URI selection. Serialize all affected patient and doctor-slot writes with durable gate documents in sorted order, under snapshot/majority transactions. A whole-patient lock protects both clinic/specialty spacing and cross-clinic overlap. Keep an active commitment ledger for future atomic lifecycle integration and require replica-set transactions without fallback.
**Implementation process:** Added shared configuration/tests; BookingModule, coordination service, ledger/gate schemas and types; slot allocation holds/generations; eight-attempt/10-second transaction bounds; and an owned disposable MongoDB test launcher. Updated README/architecture/local plan and records. Final build/lint/full TypeScript passed (existing empty config.ts warning), 10 unit tests and 18 real integration tests passed, including two-client races, exact spacing boundary, rollback/outbox failure injection, retries, slot gates, unique index, standalone rejection and actual MONGO_URI database selection. Full E2E: 187 passed / 2 known B-001 status failures. Local-port testing needed sandbox escalation; fixtures were removed. No live application DB, migration or deployment checked. No sprint covers this date.
**What I kept as-is:** Public PENDING booking/read behavior, 30-minute slot policy, existing appointment unique active-slot index, authentication, unrelated health defect and committed Step 1 contract. Nothing staged, committed or pushed.
**What I changed or rejected, and why:** Removed conflicting URI precedence and rejected standalone transaction fallback. Rejected read-then-write conflict checks without shared writes; concurrent snapshots alone cannot enforce the sliding window. Public ledger integration/migration, waitlist lifecycle and actual outbox workers remain later steps.
**Something the AI got wrong that I had to catch:** Build caught required environment-key typing; full TypeScript caught the gate schema's disabled versionKey conflicting with default Model types. Codex corrected both before final passing checks (B-007/B-008). These were automated catches, not user-reported defects.
**One decision I can explain without AI:** Lock the patient's scheduling record before checking conflicts, so two simultaneous bookings cannot both see an empty schedule and succeed.


## Confirm specialty-aware appointments immediately (Step 3) — 2026-10-25

**Tool(s) used:** Codex; local source/Git/Next.js contract inspection, apply_patch, Python, Prettier, Nest build, Oxlint, full TypeScript, Jest/Supertest, disposable real MongoDB/API/compiled CLI checks.
**What I asked for:** Continue to the next step, leaving commits/pushes to me with the branch name in the commit scope.
**Pre-planning:** Step 2 was committed at 5e22b25. Public booking still created PENDING appointments and did not use the ledger. Legacy specialty/status and activation needed explicit handling; the GraphQL formatter stripped structured conflict details.
**Planning:** Require selected specialty and save CONFIRMED ONLINE appointments plus ledger entries in one coordinator transaction. Keep reads compatible and all writes gated until an explicit offline migration. Return only allowlisted own conflicts; defer replacement, scheduling APIs and waitlists to their planned steps.
**Implementation process:** Added specialty/source/version fields, in-transaction patient/auth-version/doctor/clinic/schedule validation, strict spacing/overlap enforcement and consistent REST/GraphQL conflicts. Added BOOKING_POLICY_V2_ENABLED (default false), readiness marker/index/snapshot checks, read-only migration audit/CLI, explicit resolution parsing, per-change evidence history and atomic apply/rebuild. Updated existing booking tests, real API/migration/CLI integration suite, README/architecture/local notes. Final build/full TypeScript/lint passed (existing empty config.ts warning); 17 unit and 45 real integration checks passed. Full E2E 192 passed / 2 existing B-001 failures. CLI dry-run created no collections in an empty fixture database; apply/rollback/idempotency and private reporting were verified. No application DB, production activation/migration, frontend or deployment was changed. No sprint covers October 25; nothing staged, committed or pushed.
**What I kept as-is:** REST routes, participant-scoped lookup, current-account guard, clinic-local fixed 30-minute slots, existing active-slot index and legacy statuses pending explicit resolution. The already-committed contract remains unchanged; further working notes stay local.
**What I changed or rejected, and why:** Rejected fallback to old writes, silent PENDING confirmation and inference from a doctor's current specialty list. Migration applies only with all writers stopped, is bounded to 5000 records, and refuses waitlists. Startup checks ledger coverage in one snapshot to avoid comparing different committed moments. Ordinary conflicts preserve the original and advertise KEEP only until Step 6 exists.
**Something the AI got wrong that I had to catch:** Source review caught fields patched into the nested schema; build caught a widened query literal and member-model type mismatch; a unit test caught a GraphQL resolver fixture missing its path. Codex corrected them before the final passing checks (B-008 follow-up/B-009/B-010). No claim that I reported these automated/review catches.
**One decision I can explain without AI:** Keep new booking disabled until old appointments have known specialties and matching ledger entries, so existing bookings cannot slip past the new conflict rules.


## Manage clinic schedules and list dynamic slots (Step 4) — 2026-10-26

**Tool(s) used:** Codex; local source/Git/reference-path inspection, apply_patch, Python, Prettier, Nest build, Oxlint, TypeScript, Jest/Supertest and the existing disposable MongoDB/API fixture.
**What I asked for:** Continue with Step 4. I had questioned Step 3's size, so keep this step focused on the scheduled feature and existing infrastructure; leave commits/pushes to me.
**Pre-planning:** Availability schemas and booking rules existed, but clinics had no affiliation-review or schedule APIs and clients could not query generated slots. Booking transactions did not serialize against whole-doctor schedule edits.
**Planning:** Keep affiliation writes in MemberService; put schedule writes/queries in the existing appointment feature. Share pure slot/override calculations, use a doctor gate before patient/slot gates, and reject edits that invalidate existing commitments. Reuse the existing real API test fixture.
**Implementation process:** Added own-clinic roster/pending approval/rejection, weekly/date replacement DTOs and guarded mutations, and a public 31-day dynamic slot query with safe occupancy/hold state. Added shared candidate generation/override checks and doctor transaction scope. Updated README/architecture and local plan/records. Build/full TypeScript/lint passed (existing config.ts warning); 19 unit and 57 real integration checks passed, including signup→approval→14 split-shift slots→booking, authorization, overrides/clear, privacy, preserved commitments, races, DST and quarter-hour offsets. Full E2E 192 passed / 2 known B-001 status failures. Fixture cleanup/documentation checks passed; no sprint covers October 26.
**What I kept as-is:** Existing schemas/indexes, REST routes, Step 3 activation/migration, profile privacy and closed sprints. No frontend, application DB, deployment, new flags/rollout tools, staging, commit or push.
**What I changed or rejected, and why:** Reused booking's exact schedule rules and refused silent cancellation/moving on schedule edits. Slot eligibility does not advertise working enrollment: waitlistEligible shows policy, canJoinWaitlist remains false until Step 6. Approval cannot revoke an already approved affiliation.
**Something the AI got wrong that I had to catch:** Build caught string literals incompatible with typed enum filters; Codex replaced them with enum members. A lint command initially ran at the worktree root and was rerun successfully in backend/. These were automated/tooling catches, not mistakes I reported.
**One decision I can explain without AI:** A schedule edit must lock the same doctor as booking creation, so it cannot close a time while another request is booking it.


## Cancel appointments, create clinic bookings and persist release events (Step 5) — 2026-10-28

**Tool(s) used:** Codex; local source/Git inspection, apply_patch, Python, Prettier, Nest build, Oxlint, TypeScript, Jest/Supertest and the existing disposable MongoDB/API fixture.
**What I asked for:** Continue with Step 5, preserving manual commits/pushes and using the backend branch name in the suggested commit scope.
**Pre-planning:** Step 4 was committed at b716a0a. Shared patient/doctor-slot transactions and schedule guards existed, but no lifecycle/staff creation or durable release events. Cancellation needed to remain possible while new booking was paused.
**Planning:** Reuse AppointmentService and the coordinator; share booking checks between self-service and clinic creation. Persist status/ledger/outbox changes atomically and use existing slot generation/holds for later queue processing, without implementing workers or delivery.
**Implementation process:** Added clinic input/source and outcome enums, createClinicAppointment/cancelAppointment/setAppointmentOutcome, current actor/target validation and scoped version-conditional updates. Added private appointment_events with stable IDs and release generation/mode; manual allocations advance generation. Cancellation/outcomes use migration readiness independently of new-creation enablement. Updated README/architecture/local notes and extended the existing integration suite. Build/full TypeScript/lint passed (existing config.ts warning); 19 unit and 70 real integration checks passed, including duplicate/replayed cancellation, staff privacy, 48-hour/start/end boundaries, held queues, closures and injected outbox rollback. Full E2E 192 passed / 2 existing B-001 failures. Fixture/documentation checks passed. No sprint covers October 28; no application DB, frontend, migration/activation, deployment, staging, commit or push.
**What I kept as-is:** Existing REST routes, confirmed booking policy, patient conflict rules, schedule checks, indexes, role/participant read protection and manual Git workflow. No worker, notification provider, extra flag or migration tool added.
**What I changed or rejected, and why:** Rejected treating the clinic actor as a patient or exposing another clinic's commitment summaries. Repeated terminal actions return current state; queued releases stay held outside the cutoff, and closures never become automatic bookable openings. Workers must recheck event hints later.
**Something the AI got wrong that I had to catch:** Source review caught the initial actor/subject shortcut and staff conflict disclosure (B-011); full TypeScript caught gate/fixture inference errors (B-008 follow-up). Codex corrected them before final passing checks; these were review/automated catches, not mistakes I reported.
**One decision I can explain without AI:** Save the cancellation and release event together, so a database failure cannot cancel a visit without recording the work needed to handle its freed slot.


## Waitlist enrollment and atomic commitment replacement (Step 6) — 2026-10-31

**Tool(s) used:** Codex; local source/Git inspection, apply_patch, Python, Prettier, Nest build, TypeScript, Oxlint, Jest/Supertest and the existing disposable MongoDB replica-set/API fixture.
**What I asked for:** Implement Step 6, stopping after this step with a backend-scoped commit message; I handle commits and pushes manually.
**Pre-planning:** Step 5 was committed at d457961. Booking, lifecycle events and coordination already existed; startup auditing still rejected waitlists. The implementation needed atomic replacements without duplicating booking rules or adding workers.
**Planning:** WaitlistService owns queue records and consent; AppointmentCommitmentService composes explicit appointment transaction methods with waitlist operations under both source/destination scopes. Reuse the existing integration runner and leave promotion/delivery for later steps.
**Implementation process:** Added queue schemas/indexes/DTOs, guarded enrollment/withdrawal/replacement and scoped reads/counts, strict default-off flags, per-slot FIFO, version checks, manual fulfillment and last-waiter hold release. Extended startup queue/combined-ledger verification while preserving the initial migration's refusal of queues. Updated README/architecture/ignored plan and project records. Build/full TypeScript/lint passed (existing empty config.ts warning), 20 unit and 94 real MongoDB/API tests passed; full E2E 192 passed / 2 existing B-001 status failures. Covered all four replacements, ownership, boundaries, pagination, rollback, FIFO and races. No application DB, real migration/activation, frontend/deployment, staging, commit or push; no sprint covers October 31.
**What I kept as-is:** Existing confirmed booking/spacing/overlap/schedule rules, REST routes, clinic conflict privacy, durable outbox and manual Git workflow. No new dependency or test runner. Promotion, notifications and persisted cutoff/expiry transitions remain later steps; automaticBookingEnabled is false.
**What I changed or rejected, and why:** Reused transaction bodies so replacement cannot partially cancel the original. Only the specified original is excluded from conflicts; unrelated commitments still block. Kept queue-held manual booking blocked even when it matches the patient's entry.
**Something the AI got wrong that I had to catch:** The new time-based race test initially failed because its 2035 clock made Mongoose's real heartbeat appear stale. Codex first interpreted the generic response as contention, then inspected the actual exception and installed source, corrected a nonconfigurable-getter spy attempt and isolated fixture health during simulated time (B-012). These were tool/review catches, not an error I reported; strict assertions passed afterward.
**One decision I can explain without AI:** A failed replacement must keep the original appointment or queue position, so closing the old commitment and creating the destination belong in the same transaction.


## Safe FIFO waitlist promotion worker (Step 7) — 2026-10-31

**Tool(s) used:** Codex; local source/Git inspection, apply_patch, Python, Prettier, Nest build, TypeScript, Oxlint, Jest/Supertest and the existing owned disposable MongoDB runner.
**What I asked for:** Continue with Step7; I still handle commits/pushes manually and want a backend-scoped commit message at the step boundary.
**Pre-planning:** Step6 was committed at df565b7. Queue records, held releases and atomic booking existed; no worker or patient-visible notification delivery existed. The plan prohibits promotion activation before verified delivery.
**Planning:** Reuse the outbox/coordinator and explicit appointment/waitlist interfaces; add fenced leases and bounded FIFO work without new dependencies or public worker routes. Keep delivery activation gated and hand inside-cutoff events to Step8 durably.
**Implementation process:** Added AppointmentPromotionService, claim/retry/result metadata and booking-created event type. Shared reservation preflight excludes only the selected waitlist; typed established failures close INELIGIBLE, infrastructure failures roll back and retry the head. Promotion atomically books/fulfills/updates ledger and hold/saves notification/completes the release. Added cutoff rollback/manual handoff, shutdown handling and release-gate validation. Updated README/architecture/local plan/records. Final build/full TypeScript/lint passed (existing empty config.ts warning), 21 unit and115 real MongoDB/API tests passed; full E2E192 passed /2 known B-001 failures. First integration run hit an early baseline setup timeout and cascading fixture failures; clean rerun passed, cause unknown (B-013). Recovery tests use fresh instances and abandoned leases; process-kill rehearsal remains Step12.
**What I kept as-is:** Existing REST/GraphQL operations, privacy, default-off enrollment/replacement, 24h/overlap/schedule rules, indexes, manual Git workflow and existing test runner. No application DB, configuration activation, notification delivery, frontend or deployment changed.
**What I changed or rejected, and why:** A lease token is checked inside each booking transaction so a stale worker cannot commit after takeover. Database failure never disqualifies a patient. Promotion enablement rejects true until verified patient-visible delivery exists; durable notice persistence alone is insufficient.
**Something the AI got wrong that I had to catch:** Codex's source review found that numeric coercion accepted null consent time as zero; it added an explicit Date check before final verification (B-014). This was an agent review catch, not an issue I reported. The setup timeout's cause remains unconfirmed.
**One decision I can explain without AI:** The appointment and its notification event must commit together, so retrying a worker cannot create a booking without a durable notice or create a second booking after a crash.


## Cutoff lifecycle and in-app waitlist notifications (Step8) — 2026-10-31

**Tool(s) used:** Codex; local source/Git inspection, apply_patch, Python, Prettier, Nest build, TypeScript, Oxlint, Jest/Supertest and the existing owned disposable MongoDB runner.
**What I asked for:** Implement Step8; I continue to handle commits/pushes and want a backend-scoped suggested commit at the step boundary.
**Pre-planning:** Step7 was committed at5e18b43. FIFO/release infrastructure existed, but notification delivery and cutoff/expiry processing did not. No external notification provider was configured; the plan keeps promotion disabled until patient-visible delivery is verified.
**Planning:** Add an in-app adapter/inbox with durable source-transaction intents; capture recipients when manual availability opens. Keep delivery retries separate from booking/lifecycle, and close old queues through per-slot high-water jobs rather than locking every patient in one booking transaction. Preserve the Step11 browser release gate.
**Implementation process:** Added NotificationModule, schemas/DTOs/resolver/service, event-recipient-IN_APP deduplication, fenced lease delivery/recovery, scoped inbox/read and ADMIN-only aggregate counts. Added cutoff/expiry lifecycle processing and version-matched ledger transitions, atomic opening snapshots, booking cleanup and pending-cleanup reuse guards. Independent lifecycle/delivery flags default off. Updated README/architecture/ignored plan/records. Final build/full TypeScript/lint passed (existing config.ts warning), 22 unit and129 real MongoDB/API checks passed; full E2E192 passed /2 existing B-001 failures, plus48 focused transport checks after root wiring. Tests cover fan-out, snapshots, dedup/replay, expiry, cleanup races, rollback, delivery failure, privacy/cursors/read state and operator counts.
**What I kept as-is:** Existing booking/spacing/overlap/schedule/ownership rules, REST routes, promotion release gate and manual Git workflow. No dependencies or new runner. No application DB, environment activation, email/SMS provider, browser/frontend or deployment changed; no sprint covers October31.
**What I changed or rejected, and why:** Source operations persist notification intents; separate delivery cannot roll back successful bookings. Cleanup uses sequence boundaries so a later enrollment survives an old booking's delayed cleanup. In-app API delivery is implemented and verified; browser notification center/link verification remains Step11, so promotion stays off.
**Something the AI got wrong that I had to catch:** Codex corrected an initially wrong GraphQL error-code expectation and a text patch placed in join() instead of replace() (build catch, B-009 follow-up). Source review found a pending-cleanup reuse gap and added fences/regression coverage (B-015). These were agent/tool catches, not issues I reported.
**One decision I can explain without AI:** Capture the opening's recipients when it happens, so a slow notification worker cannot lose someone who was waiting at that moment or notify a later joiner about an older opening.


## Patient appointment list (Step9 backend only) — 2026-10-31

**Tool(s) used:** Codex; source/Git inspection, apply_patch, Python, Prettier, Nest build, TypeScript, Oxlint, Jest/Supertest and the existing disposable MongoDB runner.
**What I asked for:** Finish backend work first for all remaining steps; implement Step9's backend work without frontend changes. I handle commits/pushes manually.
**Pre-planning:** Step8 was committed atc2398f3. Existing booking/waitlist/replacement and auth/refresh APIs were available, but appointment lookup required a known ID; there was no patient list. Earlier frontend investigation changed no application source.
**Planning:** Add one guarded paginated GraphQL query in the existing appointment feature, derive patient identity from the current principal and reuse the output projection. Use start time/ID cursor order with bounded pages and optional status/time filters; leave screens and browser sessions deferred.
**Implementation process:** Added input/page DTOs, myAppointments resolver/service and compound index. Both cursor lookup and records are patient-scoped; status changes on the cursor appointment do not prevent continuation. UTC bounds are inclusive-from/exclusive-to; legacy source fallback and paused-booking read access remain. Updated README/architecture/local plan/records. Build/full TypeScript/lint passed (existing empty config.ts warning);22 unit,147 disposable real MongoDB/API checks and48 focused appointment/booking E2E checks passed. Full E2E not rerun; earlier B-001 status-page failures remain known. No application DB, migration/config activation, frontend source, deployment, staging, commit or push; no sprint covers October31.
**What I kept as-is:** Existing writes, role/ownership checks, projection, no-store responses, auth/refresh, REST routes, feature flags and manual Git workflow. No new dependencies or test tooling.
**What I changed or rejected, and why:** Rejected a target patient ID and unbounded listing. Stable time/ID pagination handles tied starts; a foreign/missing cursor yields the same generic error. Step9's frontend acceptance remains deferred; Step10 backend is next.
**Something the AI got wrong that I had to catch:** Full TypeScript caught a JSON-page/cursor inference cycle in the test loop; Codex added an explicit page shape (B-008 follow-up). This was an automated catch, not an issue I reported.
**One decision I can explain without AI:** The server must derive whose appointments to list from the logged-in account, so changing a request cannot expose another patient's bookings.


## Authorized calendar snapshots and updates (Step10 backend) — 2026-10-31

**Tool(s) used:** Codex; local source/Git/installed-driver inspection, apply_patch, Python, Prettier, Nest build, TypeScript, Oxlint, Jest/Supertest and the owned disposable MongoDB runner.
**What I asked for:** Step10 backend work only; finish remaining backend work before frontend. I continue to handle commits/pushes manually.
**Pre-planning:** Step9 backend was committed at22da904. Staff booking/lifecycle/onboarding/schedule writes existed, but no clinic/doctor calendar synchronization API. Deployment records do not verify SSE/WebSocket proxy support.
**Planning:** Use authenticated GraphQL polling on existing HTTP, with authoritative committed snapshots and full-window state fingerprints. Keep scope derived from current clinic/doctor principals, guard pages against revision changes, reuse positive projection and avoid new writers/brokers/dependencies.
**Implementation process:** Added myCalendar/calendarUpdates service/resolver/DTOs, timezone context,31-day/5000-record/page100 bounds, revision-aware pages and compound clinic/doctor time/ID indexes. Every request checks current account state; snapshot sessions align participant/appointment/timezone reads. Existing online/staff/promoted/replacement/outcome transactions become visible after commit. Updated README/architecture/ignored plan/records. Final build/full TypeScript/lint passed (existing config.ts warning),22 unit,170 disposable real MongoDB/API checks and48 focused E2E checks passed. Full E2E not rerun; earlier B-001 failures remain known. No app DB, activation, frontend, live hosting/proxy/deployment, staging, commit or push; no sprint covers October31.
**What I kept as-is:** Existing mutation transactions, auth/role boundaries, REST routes, promotion release gate, runtime flags, scheduling APIs and manual Git workflow. No private calendar cache or process-local feed.
**What I changed or rejected, and why:** Chose full-window revision polling over an unverified push transport. Reconnects refresh state; pages with a changed revision restart rather than combine inconsistent calendars. Snapshots include only the authorized scope, so unrelated private changes do not invalidate it. Frontend calendar/polling controls and browser acceptance remain deferred.
**Something the AI got wrong that I had to catch:** The initial transaction-timeout pattern failed once the calendar needed a MongoDB getMore batch. Codex inspected the actual controlled-fixture error and installed source, then used explicit cursor timeouts within read-only snapshot sessions (B-016). This was a test/agent catch, not an issue I reported; multi-batch and commit-isolation checks passed afterward.
**One decision I can explain without AI:** Hashing the complete authorized calendar window lets a client notice changes on any page, while a matching revision keeps all pages coherent before the UI replaces its calendar.


## Current notification targets and delivery checks (Step11 backend) — 2026-10-31

**Tool(s) used:** Codex; local source/Git inspection, apply_patch, Python, Prettier, Nest build, TypeScript, Oxlint, Jest/Supertest and the owned disposable MongoDB runner.
**What I asked for:** Step11 backend work only; frontend remains deferred and I handle commits/pushes manually.
**Pre-planning:** Step10 was committed at0a5f882. Inbox/read state and IN_APP delivery already existed, but deep-link/current-target resolution and full promotion-to-patient-API verification needed completion. No external provider was configured.
**Planning:** Reuse the notification/waitlist/appointment/schedule service interfaces. Add owned detail/current-context queries and unread-only reads, verify stale-message semantics and reliable IN_APP delivery without building screens or activating promotion.
**Implementation process:** Added getNotification/notificationContext, target DTO/enum and exact-slot lookup with clinic-local dates. Current context shows owned appointment/waitlist or advisory slot availability; missing/closed targets are distinct from infrastructure errors. Reads do not mark read. Added real API journeys for promotion delivery/read/cancellation, late alerts after another booking, local/UTC dates, unread pagination, required notice retry while booking is paused, replay and fresh-worker expired-lease takeover/stale-owner fencing. Updated README/architecture/local plan/records. Build/full TypeScript/lint passed (existing config.ts warning),22 unit,180 real MongoDB/API checks and48 focused E2E checks passed. Full E2E not rerun; earlier B-001 failures remain known. No app DB, migrations/flags, actual external-provider traffic, frontend, hosting/deployment, staging, commit or push; no sprint covers October31.
**What I kept as-is:** Existing delivery transactions, mandatory booking intents, idempotent read state, privacy, auth, feature flags, promotion release gate and manual Git workflow. IN_APP remains the only configured channel; browser flow verification is deferred.
**What I changed or rejected, and why:** A historical opening notice must resolve current advisory availability rather than act as proof of reservation. The server derives targets from an owned notice instead of accepting patient/appointment references. No preference API silently suppresses required booking delivery; unreadOnly affects the view only.
**Something the AI got wrong that I had to catch:** Build caught selected-field type erasure in the view mapper; full TypeScript caught default ObjectId fixture typing for string notification IDs. Codex corrected both using preserved generic/schema types (B-006/B-008 follow-ups). These were automated/agent catches, not issues I reported.
**One decision I can explain without AI:** An old opening alert must show when someone else has already booked the slot, while keeping that other person's booking details private.

## Step12 recovery, operations and local acceptance — 2026-11-01

**Tool(s) used:** Codex, shell, Jest/Supertest, real disposable MongoDB/database tools, Chrome computer use, TypeScript, Yarn and oxlint.

**What I asked for:** Finish booking Step12 after confirming Google OAuth signup works.

**Pre-planning:** I reviewed the ignored booking checklist, existing workers, migration/audit behavior and delivered Next screens. Staging/production configuration was not part of the available local environment.

**Planning:** Complete local recovery and migration evidence, replace the hard gate with explicit prerequisites, and document controlled operations before a native-worker browser pilot.

**Implementation process:** Added guarded promotion activation and truthful waitlist flag output, read-only status/reconciliation CLI, rollout runbook, actual process-kill/pause/replay and backup/restore/migration tests. Fixed status asset roots and multi-batch audit timeout handling. Backend build/typecheck,22 unit,194 API E2E,186 real-MongoDB integration checks and lint passed (existing empty-file warning). Next typecheck/50 tests/build and native-worker patient-to-clinic browser pilot passed. Only the separate local demo was enabled; staging/production/load and external providers remain unperformed.

**What I kept as-is:** Manual commits/pushes, default-off flags, trusted server booking rules, exact-slot consent, required durable IN_APP notices and application/production data.

**What I changed or rejected, and why:** I retained bounded offline migration and read-only reconciliation instead of using initial migration to repair live queue history. No production activation was inferred from local success.

**Something the AI got wrong that I had to catch:** Automated checks caught the new subprocess path resolving a shadowed join helper, timeoutMS conflict and string-ID fixture typing. Browser verification caught a remaining hardcoded paused response. These were corrected before final acceptance; Codex/tests found them, not me manually.

**One decision I can explain without AI:** Checking availability of the API is different from proving queue recovery, so we test actual killed processes and inspect persistent ledger/outbox state separately.

## OAuth-fix Step1: username validation and normalization — 2026-11-01

**Tool(s) used:** Codex, source/Git inspection, apply_patch, Jest/Supertest, TypeScript, oxlint and Prettier.

**What I asked for:** Implement Step1 of the OAuth-fix plan on the backend worktree; I handle commits and pushes manually.

**Pre-planning:** Signup/profile edits accepted2–40 characters; Google used provider names or six-digit fallbacks. Case-sensitive database uniqueness remains the existing behavior.

**Planning:** Define one6–40-character validator and a lowercase comparison helper. I confirmed English letters in both cases, numbers, underscores and # $ % ! & ?. Keep migrations, Google naming, availability and frontend changes in their numbered steps.

**Implementation process:** Added member-username helper/spec, shared REST/GraphQL validation and metadata, boundary/symbol/invalid-input API cases, valid test fixtures and README documentation. Updated local session/plan records.48 unit and128 focused signup/profile API tests passed; changed-file lint and whitespace passed. Full TypeScript/lint fail on duplicate listClinicDoctors/myAppointments implementations already in committed HEAD3cd2f09 (B-018); full build was not run. No application database, indexes, server configuration/restart, frontend code, staging, commits or pushes; no sprint covers November1.

**What I kept as-is:** Internal memberNick field, display capitalization, email sign-in, existing accounts, Google creation behavior, database indexes and running local servers.

**What I changed or rejected, and why:** I replaced the proposed narrower character set with my confirmed symbols. I deferred database enforcement and legacy renaming to Step2 rather than claiming the comparison helper makes existing storage case-insensitive.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. My character-set answer clarified a proposal; the compiler/lint blockers were already committed before this work.

**One decision I can explain without AI:** Preserve the username's display spelling and use a lowercase comparison key so different capitalizations can share one uniqueness rule after migration.

## OAuth-fix Step2: case-insensitive username storage — 2026-11-01

**Tool(s) used:** Codex, source/Git inspection, MongoDB official documentation, apply_patch, TypeScript/Nest build, oxlint, Jest/Supertest and owned disposable MongoDB processes.

**What I asked for:** Implement Step2 on the backend worktree; I handle staging, commits and pushes manually.

**Pre-planning:** Step1 was committed as e2da631. The existing username index was case-sensitive, Google writes could use invalid display names, and two committed duplicate methods blocked compilation.

**Planning:** Preserve display spelling with a private lowercase key. Require offline review/backfill before a non-sparse unique index and strict collection validation; block startup until complete. Keep Google eight-digit generation and availability/frontend changes in their later steps.

**Implementation process:** Added shared storage enforcement/readiness and raw migration audit with explicit expected-name resolutions, transactional changes, private reports, CLI/package commands and real database/CLI checks. Updated signup/profile/Google writers and document hooks, preserved existing indexes/validation/full names, and adapted synthetic booking fixtures. Narrowly corrected duplicate public/private doctor method naming and appointment-list resolver shadowing. Updated README/architecture and local plan/session records. Build/full TypeScript pass; lint retains only the existing config.ts warning.48 unit,215 API,186 booking database and13 username database/CLI tests pass. Initial sandbox socket denial required approved local-test execution. No application/demo/production database, live account names, server configuration/restart, frontend code, deployment or Git index changed. No sprint covers November1.

**What I kept as-is:** Internal memberNick API name, display capitalization, full names, email-based login, account privacy/authentication, existing username reservations for inactive/deleted accounts, and manual commits/pushes.

**What I changed or rejected, and why:** I require both a unique key index and database validation so old or incomplete writers cannot omit/forge the key after migration. I rejected silent legacy renaming, sparse enforcement, overwriting collection validators and automatic migration during startup. Collections with non-simple default collation require a separately reviewed migration.

**Something the AI got wrong that I had to catch:** TypeScript caught a new collection-metadata union assumption and an incorrect default session-schema import; lint caught an unused import. Codex corrected these before final checks (B-019). These were automated catches, not issues I manually reported. The duplicate-method blockers were pre-existing (B-018).

**One decision I can explain without AI:** An Available message cannot enforce uniqueness under concurrent requests; the database must reject competing writes for the same lowercase username while preserving the spelling users see.

## OAuth-fix Step3: generated Google usernames — 2026-11-01

**Tool(s) used:** Codex, source/Git inspection, apply_patch, Nest build, TypeScript, oxlint, Jest/Supertest and owned disposable MongoDB processes.

**What I asked for:** Implement Step3 after committing Step2; I handle all staging, commits and pushes manually.

**Pre-planning:** The interim Google writer still tried a valid provider display name before a six-digit fallback. Existing identity lookup and bounded collision retries already protected returning accounts and duplicate identities.

**Planning:** Always generate an eight-digit username for new identities, retain provider names only as full names, and reuse the established lowercase key, unique index and retry handling. Verify edited profiles through the real API/database.

**Implementation process:** Simplified Google account creation and corrected its collision-exhaustion message. Added/updated cases for leading zeros, collision retries/exhaustion, name independence and profile preservation. Build/full TypeScript passed; lint has only the existing empty config.ts warning.220 API tests and13 real-MongoDB/CLI checks passed. Unit/booking suites were not rerun. Corrected existing README/architecture contract text without adding README sections; updated local plan/session records. No application/demo database migration, personal Google login, runtime/server restart, frontend code, staging, commit or push; no sprint covers November1.

**What I kept as-is:** Google-sub identity, signature/nonce validation, full-name sanitization, private lowercase keys, unique database enforcement, email conflict behavior, session issuance, existing accounts and user-edited profiles.

**What I changed or rejected, and why:** I removed display-name-derived usernames entirely for new Google accounts; full names need not be unique or satisfy username character restrictions. Eight digits include leading zeros so the format is always consistent.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Google identifies returning users by its stable subject ID, so later logins should preserve the username/full name they edited in our application.

## OAuth-fix Step4: username availability checks — 2026-11-01

**Tool(s) used:** Codex, source/Git inspection, apply_patch, TypeScript/Nest build, oxlint, Jest/Supertest and owned disposable MongoDB processes.

**What I asked for:** Implement Step4 in the backend worktree; I handle staging, commits and pushes manually.

**Pre-planning:** Step3 was committed as94bcba8. Shared username rules, a normalized unique key and safe generated Google usernames already existed; there was no availability API or field-specific write-conflict marker.

**Planning:** Provide public signup and authenticated current-owner checks with no account details. Use exact normalized-key lookups and a separate shared30/minute/IP budget. Keep checks advisory and preserve the existing GraphQL CONFLICT code while adding username reason/field metadata.

**Implementation process:** Added request/response DTOs, controller/service checks, module-wired rate limits, driver-error classification and REST/GraphQL username conflicts. Added unit/API/database coverage for owner/case behavior, invalid inputs without queries, token revocation, outages, separate rate budgets, advisory-check races and unrelated phone conflicts.59 unit,222 API and18 real-MongoDB/CLI checks passed. Build/full TypeScript pass; lint has only the existing config.ts warning. The booking integration suite was not rerun. Updated detailed architecture/API contract, one short README feature link and local plan/session records. No application/demo database, provider traffic, server restart/configuration, frontend code, staging, commit or push; no sprint covers November1.

**What I kept as-is:** Trusted principal ownership, username validation/normalization, reservation across account statuses, database uniqueness, email/Google login/session behavior and manual commits/pushes.

**What I changed or rejected, and why:** I separated signup and current-owner checks so clients cannot submit an account ID to exclude another owner. Lookup failures never become Available, and a prior successful check never bypasses database conflict handling.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Two people may both see Available before saving, so the final write still needs database uniqueness and an inline username-specific conflict response.

## Close weekends for booking — 2026-11-01

**Tool(s) used:** Codex, TypeScript, Nest build, Jest/Supertest, disposable MongoDB, oxlint.

**What I asked for:** Treat Saturdays and Sundays as non-working days, keeping backend and Next work separate.

**Pre-planning:** Weekly hours and custom overrides previously allowed weekends. The shared clinic-local schedule check governs availability and booking eligibility.

**Planning:** Enforce weekdays centrally, reject weekend schedule openings, and preserve existing appointments for clinic management.

**Implementation process:** Added weekday enforcement to slotFitsSchedule, service/DTO schedule validation and the existing booking contract. Legacy weekend commitments do not block weekday schedule corrections. Added timezone, legacy-hours, REST/GraphQL, staff, waitlist and preservation checks. Updated the old Sunday notification expectation and made successful-booking API fixtures choose a future weekday. Build/full TypeScript passed; 69 unit, 222 API and 193 disposable MongoDB checks passed. Lint retains only the existing empty config.ts warning.

**What I kept as-is:** Existing appointments, date arithmetic/DST calculations, history access, database/configuration and branch boundaries. No application database changes, runtime restart, staging, commit or push.

**What I changed or rejected, and why:** Custom hours cannot reopen weekends; closure/clearing remain allowed. No automatic cancellation of legacy commitments.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. Regression runs exposed existing tests whose weekend assumptions needed updating for the new rule.

**One decision I can explain without AI:** Use the clinic-local weekday so UTC date boundaries cannot accidentally permit a Saturday booking.

## Sprint03–05 backend delivery records — 2026-11-02

**Tool(s) used:** Codex, Git history/diffs, source/session/log inspection and Python document/link checks.

**What I asked for:** Create matching Sprint03,04 and05 backend records alongside the separately maintained Next records.

**Pre-planning:** The existing calendar ended October15. I checked backend commits, source, historical checks and current acceptance; existing Sprint01–02 remain historical.

**Planning:** Continue the calendar with October16–22, October23–29 and October30–November5. Mark the first two retrospective and Sprint05 in progress through November2. Keep capacity/estimates provisional and delivery separate from deployment.

**Implementation process:** Added SPRINT_03.md through SPRINT_05.md with scoped delivery, verification limits, stable backlog IDs, top-item acceptance/dependencies/estimates, proposed tasks/check-ins and completion criteria. Added three root README links and updated ignored current-sprint/session instructions. Cross-worktree checks passed for six matching records, status/backlog structure,65 links/source paths, whitespace and unchanged Sprint01–02. No application tests were run for this documentation-only task.

**What I kept as-is:** Source, runtime/configuration, databases, closed sprint history, Next application files and manual Git workflow.

**What I changed or rejected, and why:** I distinguished commit dates from implementation-session dates, historical simulated-persistence checks from later real-stack acceptance, and automated Google acceptance from fresh live-provider verification. Remaining rollout work is proposed, not performed.

**Something the AI got wrong that I had to catch:** No substantive AI error identified during this task. Initial read-only path lookups were corrected before writing the records.

**One decision I can explain without AI:** Keep the same sprint dates across backend and Next so API delivery and browser delivery can be compared without attributing one stack's work to the other.

## Share appointment doctor eligibility — 2026-11-03

**Tool(s) used:** Codex; source/Git inspection, TypeScript/Nest build, Jest unit/API/disposable MongoDB integration suites, oxlint, Prettier and git diff --check.
**What I asked for:** Review appointment service consolidation, then implement the focused refactor.
**Pre-planning:** Seven services have distinct responsibilities; doctor/clinic eligibility queries were repeated in booking and scheduling. Existing schedule calculations already share appointment-slot.ts.
**Planning:** Keep services separate and reuse a feature helper instead of adding service coupling. Preserve caller sessions, public errors and optional schedule specialty; defer naming/read-service changes.
**Implementation process:** Added appointment-doctor.ts; both services delegate eligibility checks, including booking reopening through the existing wrapper. Added eight regression cases. Baseline build/full TypeScript,69 unit and222 API checks passed. Final build/full TypeScript,77 unit,222 API and193 disposable MongoDB integration checks passed. Socket suites needed local-socket permission after sandbox EPERM; lint retains only the pre-existing empty config.ts warning. Updated architecture, Sprint05 S05-07 and session records; no application DB, browser, deployment or Git write actions.
**What I kept as-is:** All seven providers, REST/GraphQL contracts, authorization, schedule query shapes, slot/ledger/outbox transactions and worker behavior.
**What I changed or rejected, and why:** Consolidated eligibility in a helper rather than injecting AppointmentScheduleService, avoiding unrelated model dependencies and provider changes. Kept range-based availability reads separate from transaction-bound slot checks because their query requirements differ.
**Something the AI got wrong that I had to catch:** Lint caught an unused MemberStatus import after extraction; removed it and reran lint before completion.
**One decision I can explain without AI:** Sharing the duplicated rule implementation reduces drift while keeping each workflow's transaction and public contract intact.

## Doctor directory search API — 2026-11-04

**Tool(s) used:** Codex; source/reference inspection, Nest build, TypeScript, oxlint, Jest, Supertest and owned disposable MongoDB runner/explain.
**What I asked for:** Start DIRECTORY_SEARCH_PLAN.md Step1 in the backend worktree and stop for manual commit.
**Pre-planning:** Existing member resolver/service owns discovery and public projection; clinic city is authoritative. Inspected MediBridge aggregation/facet reference and repository instructions/current records.
**Planning:** Reuse the member feature and public Member output; shared validated directory DTOs/enum under libs. Put all joined eligibility/filtering before facet to keep entries/count consistent and preserve existing query contracts.
**Implementation process:** Added searchDoctors full-name literal/Unicode matching, city/specialty filters, stable bidirectional sorting, pagination/totals, active-clinic eligibility and5s execution limit. Added30 real GraphQL/MongoDB tests and runner command; updated architecture/README/S05-08. Build/full TypeScript,77 unit,222 API and30 directory tests pass; lint only existing config.ts warning. Initial localhost EPERM required approved local-port execution.150-row explain confirms scan and indexed clinic lookup; no production performance claim/index changes. Frontend and later plan steps remain pending.
**What I kept as-is:** Existing getDoctors/getClinics/getClinicDoctors contracts, public fields, schemas/indexes, application databases, deployment and manual Git workflow.
**What I changed or rejected, and why:** Used escaped memberFullName matching rather than reference username regex; moved clinic eligibility/city before counting and pagination. Chose case-insensitive/accent-sensitive en strength2 collation with _id tie-breaks in both sort directions.
**Something the AI got wrong that I had to catch:** The first test fixtures used invalid Unicode usernames and repeated unique contact/provider values. The real database tests caught this; Codex corrected fixtures before all30 passed (B-020). No human correction is claimed.
**One decision I can explain without AI:** Filter by the joined clinic's city before pagination/counting so stale doctor city values cannot produce incorrect matches or totals.

## Clinic directory search API — 2026-11-05

**Tool(s) used:** Codex; source/reference inspection, apply_patch, Nest build, TypeScript, oxlint, Jest, Supertest and owned disposable MongoDB runner/explain.
**What I asked for:** Implement DIRECTORY_SEARCH_PLAN.md Step 2, then stop for manual commit.
**Pre-planning:** Verified clean backend39549ea with Step 1 committed; read instructions, current records and B-020 fixture lesson. Inspected shared directory DTOs, service/resolver and MediBridge aggregation reference.
**Planning:** Reuse directory validation and public Member output. Filter clinics directly by name/city, add an eligible-doctor existence lookup only for specialty, and share the final page/count/projection execution with doctor search.
**Implementation process:** Added searchClinics/ClinicDirectoryPage and shared abstract page DTO, literal-name matcher and bounded facet helper. Added39 clinic integration checks covering Unicode/literal names, combined filters, no duplicate counts, no-doctor clinics, eligibility, both sorts,105 tied clinics/two doctors each, invalid input and private fields. Build/full TypeScript,77 unit,222 API and69 real disposable directory checks passed; lint only existing config.ts warning.52-clinic/50-doctor explain confirms collection scanning, without index changes or production-scale performance claims. Updated architecture/README/S05-08/local plan/session records.
**What I kept as-is:** Existing doctor search and legacy discovery contracts, schema/indexes, authentication, application databases, frontend/deployment and manual Git workflow.
**What I changed or rejected, and why:** Used a lookup limited to one eligible doctor plus an existence filter rather than unwinding all doctors. Shared only literal matching and final pagination execution; doctor/clinic eligibility pipelines remain explicit in MemberService.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** A clinic needs only one eligible doctor to match a specialty. Testing existence keeps that clinic in one result row and counts it once even when many doctors match.

## Filtered directory name suggestions — 2026-11-05

**Tool(s) used:** Codex; source inspection, apply_patch, Prettier, Nest build, TypeScript, oxlint, Jest, Supertest and owned disposable MongoDB runner.
**What I asked for:** Implement DIRECTORY_SEARCH_PLAN.md Step3, then stop for manual commit.
**Pre-planning:** Verified clean backend8071ba5 with Step2 committed; inspected instructions, records/B-020, directory DTOs, service/resolver and real database tests. Existing public filters/eligibility must remain consistent across search and suggestions.
**Planning:** Add required name input with shared city/specialty validation; reuse doctor/clinic pipeline builders, then group/order/limit name strings. Preserve existing search contracts and put frontend interaction in later steps.
**Implementation process:** Added suggestDoctorNames/suggestClinicNames and DirectoryNameSuggestionsInput. Required trimmed names accept2–100 characters; grouping uses en strength2 collation with smallest-ID display casing, alphabetical order and eight-name cap. Each query has5s maxTimeMS and returns only strings. Added49 suggestion checks; build/full TypeScript,77 unit,222 API and118 real disposable directory tests passed; lint only existing config.ts warning. Updated architecture/README/S05-08/plan/session records.
**What I kept as-is:** Search/legacy discovery contracts, public eligibility, authoritative clinic cities, schema/indexes, application databases, frontend/deployment and manual Git workflow.
**What I changed or rejected, and why:** Shared feature-local eligibility pipeline builders prevent search/suggestion drift. Dedicated suggestion input rejects blank/short requests, pagination and client-chosen limits; database grouping runs after all filters and before the cap.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Deduplicate eligible names before applying the eight-name limit so repeated doctor/clinic names do not consume multiple suggestions; deterministic display casing keeps repeated requests stable.

## Directory search plan and roadmap completion — 2026-11-05

**Tool(s) used:** Codex,Git/source/document inspection and Python text edits; frontend acceptance used Yarn/TypeScript/Node/Next build,normal Nest,disposable MongoDB and native Chrome.

**What I asked for:** Finish directory Step6 first and mark search finished in the future roadmap.

**Pre-planning:** Verified backend clean at7f712a0 and reviewed the original plan/roadmap and Next final acceptance evidence.

**Planning:** Close only the shared directory documentation and required delivery records after combined acceptance; keep photo/cropper work deferred.

**Implementation process:** Marked DIRECTORY_SEARCH_PLAN Steps4–6 and FUTURE_IMPROVEMENTS FI-01 complete locally November5; recorded S05-08 continuation. Next typecheck,92 tests,final isolated production build,real adapter/Nest/disposable-MongoDB checks and Chrome desktop/390px mobile checks pass. This documentation task does not rerun or claim new backend suites. Fixture stopped and Mongo removed; frontend implementation awaits manual commit.

**What I kept as-is:** Backend application code,API contracts,application databases,dependencies/configuration,production flags and manual Git workflow.

**What I changed or rejected, and why:** Replaced stale planned/unimplemented statuses with actual local completion evidence. Deployment remains unverified; square images/cropping remain separate future work.

**Something the AI got wrong that I had to catch:** No AI error identified during this documentation task.

**One decision I can explain without AI:** Local acceptance closes the agreed search scope while production deployment and a new image workflow remain separate decisions.

**November5 roadmap follow-up:** At my request,added FI-07 square doctor/clinic photos and an upload cropper as Backlog in FUTURE_IMPROVEMENTS,linked conceptually to NEXT-B13. Recorded MediBridge as the reference and the decisions/acceptance a future dedicated plan must cover. No feature implementation or dependency change. Corrected the stale completion-record footer to match FI-01's existing completed status. Checked roadmap IDs/status consistency and whitespace; application tests were unnecessary for this documentation-only update.

## GraphQL upload validation compatibility — 2026-11-05

**Tool(s) used:** Codex,source/Git inspection,apply_patch,Prettier,Nest build,TypeScript,oxlint,Jest/Supertest and normal Nest/disposable MongoDB browser acceptance.

**What I asked for:** Explicitly fix and verify the backend upload crash discovered during the cropper job.

**Pre-planning:** Verified clean backendb39bd3f. Normal multipart upload crashed main.ts with Promise resolver undefined; existing upload tests omitted the global transforming validation pipe.

**Planning:** Preserve GraphQL schema and ownership rules,change only reflected scalar metadata and normalize the upload promise. Exercise existing HTTP cases under production validation.

**Implementation process:** UploadResolver accepts FileUpload|Promise<FileUpload>,reflecting Object,then uses Promise.resolve for UploadService. Added main.ts validation options to the upload E2E app. Build/full TypeScript,all12 upload cases and all222 API tests pass; lint only existing config.ts warning. Actual browser clinic and doctor crops save as owned JPEG1024×1024 in a disposable normal-main stack. Updated architecture,S05-09,FI-07 and local B-021/session records. Next implementation remains in its worktree. Fixture stopped/Mongo removed; no app DB/deployment/Git actions.

**What I kept as-is:** Upload scalar schema,access guard,current-account checks,owned paths,stream/signature/size limits,profile claim/delete behavior,dependencies and configuration.

**What I changed or rejected, and why:** Avoided treating a Promise constructor as a DTO; kept validation enabled and corrected the test fixture to match production.

**Something the AI got wrong that I had to catch:** No AI error identified during this backend fix. Real browser acceptance caught the pre-existing defect missed by the earlier test setup; Codex diagnosed it from the normal-process crash.

**One decision I can explain without AI:** A custom upload scalar should reach its resolver intact; production DTO validation must not instantiate the Promise representing its multipart stream.

## Sprint 05 final review and closure — 2026-11-05

**Tool(s) used:** Codex,Git history/ancestry/source inspection,Python document edits and path/whitespace checks.

**What I asked for:** Finish the backend and Next sprint files.

**Pre-planning:** Read both Sprint05 records,instructions,session/AI logs,READMEs and current delivery source. Both worktrees were clean; interim open-sprint wording and uncompleted review checkboxes remained after the feature commits.

**Planning:** Close the matching recorded period,retain dated history and distinguish local delivery from outstanding integration/storage/staging work. Preserve IDs and do not invent Sprint06 dates,hours or peer review.

**Implementation process:** Closed backend SPRINT_05 for October30–November5 with final S05-08/S05-09 commit/source evidence,dated acceptance limits,carry-forward backlog and closure checklist. Updated rootREADME sprint status and ignored AGENTS/session context. Confirmed backend16f1db6 and Next8005084 are not yet combined in either branch; candidate integration/review remains S05-F01. F01/F02 and intended-storage/provider/load work remain open. Preserved Sprint01–04 and delivery checkpoints. Verified matching dates/closed statuses,36 valid sprint links,commit references and unchanged earlier sprint files; git diff --check passes. Existing97 Next tests/build and222 backend API/build evidence was inspected and recorded,not rerun for this documentation task.

**What I kept as-is:** Application source/tests,existing sprint dates/stable IDs,historical delivery evidence,application data/configuration and manual Git workflow.

**What I changed or rejected, and why:** Replaced stale progress/capacity/check-in wording with final outcomes and explicit carry-forward. Distinguished documentary self-review from unrecorded independent peer/release review; overlapping planning estimates are not summed as confirmed capacity.

**Something the AI got wrong that I had to catch:** No AI error identified during this documentation task.

**One decision I can explain without AI:** Closing the sprint records its actual outcome; release gates can remain open with stable carry-forward IDs rather than being marked passed.


## Gmail verification email delivery — 2026-11-12

**Tool(s) used:** Codex, source and Nodemailer documentation inspection, npm, Prettier, Nest build, TypeScript, Jest, oxlint and live SMTP authentication.

**What I asked for:** Implement Step 2 of the email verification plan using GOOGLE_SMTP_USER and GOOGLE_SMTP.

**Pre-planning:** I checked the committed plan, member module, existing auth flow and MediBridge Gmail transport. The two keys are present in the main checkout's private environment file. The backend worktree began clean at 54955e4.

**Planning:** I chose a focused MemberModule mail provider with lazy configuration, one validated recipient, authenticated sender, TLS, a 10-second cancellable send deadline and safe delivery outcomes for Step 3.

**Implementation process:** Added EmailDeliveryService, a delivery-outcome type, 19 focused tests and Nodemailer 10.5.0 with bundled types. Updated setup, architecture and FI-08 progress. Build/full TypeScript, 96 unit tests and all 222 API tests passed. Lint reports the existing empty config warning. Real Gmail TLS/authentication passed using only the two existing SMTP settings. Initial sandbox DNS restrictions were resolved with approved network execution. Document links and whitespace passed. Recipient selection, sending a test message and confirming inbox receipt remain pending. Steps 3–5 remain pending. No sprint record covers November 12.

**What I kept as-is:** Signup/session/Google flows and account storage follow their existing behavior. The owner handles commits and pushes.

**What I changed or rejected, and why:** Added protected backend SMTP configuration, input validation, cancellation and sanitized exceptions. NOT_SENT, REJECTED and UNKNOWN stay server-side so later code can handle uncertain delivery safely. The SMTP library's bundled types made a separate types dependency unnecessary.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** A timeout can occur after a mail server accepts a message, so I retain an unknown delivery outcome and let the later verification workflow control retries.


## Gmail test email submission — 2026-11-13

**Tool(s) used:** Codex, compiled EmailDeliveryService and Node.js, Git/source inspection and documentation checks.

**What I asked for:** Send the Step 2 test email to the configured GOOGLE_SMTP_USER address.

**Pre-planning:** I verified the existing Step 2 source and compiled provider and preserved the pending implementation changes.

**Planning:** I used the actual compiled provider with only the existing two SMTP settings and one random test code.

**Implementation process:** Gmail accepted one message sent to the configured sender inbox. Inbox receipt confirmation is pending. I updated the plan, roadmap and architecture evidence. Source is unchanged, so I retained the prior build/typecheck, 96 unit and 222 API results without rerunning them.

**What I kept as-is:** Existing application behavior and all pending source changes.

**What I changed or rejected, and why:** Recorded SMTP submission separately from inbox confirmation so the delivery evidence stays accurate.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** SMTP acceptance confirms submission to Gmail. Checking the receiving inbox confirms where the message actually arrived.

**Step 2 acceptance confirmation — 2026-11-13:** I confirmed that the test email arrived in the configured inbox. The earlier pending-receipt checkpoint is closed. Step 2 is complete, while Steps 3–5 remain pending. Codex updated plan/roadmap/architecture status and checked document links/whitespace. Application source and prior test results are unchanged.


## Branded verification email — 2026-11-13

**Tool(s) used:** Codex, existing logo inspection, Nest build, TypeScript, Jest, oxlint, SMTP and Git/document checks. Browser preview was attempted but the access host was unavailable.

**What I asked for:** Try a new email with the approved welcome message and proposed branded style.

**Pre-planning:** I checked the delivery service, staged Step 2 changes, existing logo and brand colors.

**Planning:** I chose a responsive table layout with inline email styles, the actual project logo, a prominent code box and a matching plain-text alternative.

**Implementation process:** Added verification-email.ts and the existing logo as a packaged backend asset, extended the mail assertions and updated the delivery service. Build/full TypeScript, changed-file lint and 19 focused tests passed. Gmail accepted one styled email sent through the compiled service to the previously requested recipient. Inbox rendering awaits recipient review. No application data or environment changes. No sprint covers November 13.

**What I kept as-is:** The existing SMTP, recipient validation and timeout behavior. Previously staged work stays staged, while this follow-up is unstaged.

**What I changed or rejected, and why:** Updated the actual reusable template so subsequent verification emails use the approved copy and layout. Embedding the logo supports display without an external image-host dependency.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I include both HTML and plain text so recipients can read the message in different email clients.


## Email verification backend enforcement (FI-08 Step 3) — 2026-11-13

**Tool(s) used:** Codex, local source/Git inspection, Nest build, TypeScript, Jest/Supertest, disposable MongoDB replica set/standalone, oxlint, Prettier and document/whitespace checks.

**What I asked for:** Implement Step 3 of email verification, then stop for my manual commit.

**Pre-planning:** Confirmed clean backend worktree at 55fd779, completed Step 2, finalized FI-08 policy, existing signup callers, username storage requirements and transaction patterns. No sprint covers November 13.

**Planning:** Keep SMTP outside transactions; serialize email send policy through one durable versioned row. Use transactional confirmation and proof consumption/member creation, retaining ordinary login after a committed signup loses its response.

**Implementation process:** Added explicit verification storage setup/readiness CLI, native collection types/indexes, scoped DTO/error handling and separate IP budgets. Implemented HMAC codes, resend escalation/inactivity reset, fenced send leases and same-ID recovery, proof verification and transactional signup with private verification time. Adapted authentication/username/doctor-onboarding fixtures and updated README, architecture, plan and roadmap. Build/full TypeScript, 96 unit, 222 API, 46 email integration, 18 username integration and 193 booking integration tests passed; lint retains only the existing empty config.ts warning. Local socket denial was resolved by permitted test execution. No application DB setup/data, environment, real-provider traffic, frontend, deployment or Git staging/commit/push changes. Steps 4–5 remain pending.

**What I kept as-is:** Existing login/refresh/Google identity policy, public response allowlists, role/clinic approval rules, normalized username uniqueness, closed sprint records and manual Git workflow.

**What I changed or rejected, and why:** Signup now requires single-use email-bound proof for every email/password role. Definitive SMTP rejection preserves the previous code; uncertain delivery consumes one allowance and permits recovery, preventing duplicate sends after lost responses.

**Something the AI got wrong that I had to catch:** Automated checks caught collection metadata/model typing and a test spy on a read-only dynamic crypto namespace. Codex corrected the types and used the existing default crypto import pattern; final checks pass (B-022). These were automated catches, not an error I reported manually.

**One decision I can explain without AI:** Consuming proof and creating the member in one transaction lets me correct a duplicate username without losing valid proof, while two concurrent signups cannot spend the same proof twice.


## Email verification final acceptance (FI-08 Step 5) — 2026-11-13

**Tool(s) used:** Codex, Git/source inspection, Nest build/TypeScript/oxlint/Jest, disposable MongoDB, Yarn/Node tests, isolated Webpack builds, real Gmail SMTP, native Chrome and read-only session checks.

**What I asked for:** Complete email verification Step 5. I explicitly approved up to two messages to the configured sender inbox and supplied the received test code.

**Pre-planning:** Verified clean backend f117f1f and Next 0ebc234, final contracts, Step 4 evidence and existing automated Google policy. No sprint covers November 13.

**Planning:** Rerun relevant checks and use the actual Next form, compiled Gmail provider and disposable database for real inbox/signup/login/refresh acceptance. Keep production rollout separate.

**Implementation process:** Backend build/full TypeScript/lint and 96 unit/222 API/46 email integration/18 username integration tests pass; Next typecheck/125 tests and final isolated production build pass (507 tests total). Fifteen actual proxy/API requests pass synthetic retry/resend/expiry/binding/replay/signup/login/refresh and rejected/ambiguous delivery recovery. Real Gmail accepted one approved code; the received code verified in Chrome, signup succeeded, ordinary login worked and reload restored the session. Read-only disposable checks confirm one account/consumed proof, actual email verification time, refresh rotation and fixed expiry. Previous Step 4 keyboard/390px/error/draft evidence is retained separately. Marked FI-08 and owning records Completed locally, documented release prerequisites and preserved closed sprints. Browser signed out, password saving declined, dedicated tab closed; runner42830 stopped and disposable MongoDB files verified removed. No application DB, source, environment, dependency, deployment, merge, staging, commit or push changes. Final release build /private/tmp/medconnect-email5-release-xmrb9sd4; sanitized evidence /private/tmp/medconnect-email5-runtime-Zp640V.

**What I kept as-is:** Existing login/Google/session/role behavior, manual Git workflow and application/production data. Fresh live Google acceptance remains outside my previously selected automated scope.

**What I changed or rejected, and why:** Updated stale shared Step 4 status and recorded completed local acceptance separately from unperformed deployment. The initial automatic approval rejection was resolved by my explicit live-mail approval before any real send; only one of two approved emails was used.

**Something the AI got wrong that I had to catch:** No application-code AI error identified. Codex corrected an incomplete temporary build path and reran the correct build successfully. Native browser cleanup briefly lost its window; reconnect confirmed sign-out and the dedicated tab then closed.

**One decision I can explain without AI:** Disposable MongoDB proves real email ownership and signup behavior without creating an account in the application database. Coordinating frontend/backend release keeps signup clients compatible with required proof.


## Patch critical transitive dependencies — 2026-11-13

**Tool(s) used:** Codex, Git/source/lockfile inspection, npm registry resolution/install/audit, Nest build, TypeScript, oxlint, Jest/Supertest and direct proxy-trust regression checks.

**What I asked for:** Apply the proposed small backend update to resolve the three critical Dependabot alerts.

**Pre-planning:** Verified clean backend 3a65ce3 and current instructions. Critical advisories affect runtime proxy-addr 2.0.7 and development Handlebars 4.7.9 through ts-jest. Existing dependency ranges admit the patched versions. No sprint covers November 13.

**Planning:** Resolve named transitive updates in a temporary lockfile copy, review the package diff, then install and verify the reviewed lockfile in the backend worktree.

**Implementation process:** Updated only proxy-addr to 2.0.8 and Handlebars to 4.7.10 in package-lock.json. npm installed exactly two changed packages. Build/full TypeScript, 96 unit and 222 API tests pass. Lint retains the existing empty config.ts warning. Direct checks confirm broad IPv6 trust prefixes cannot trust/spoof IPv4 clients, valid mapped subnets retain correct matching and Express defaults to trust proxy false. Fresh backend npm audit has zero critical findings (9 high, 21 moderate and 6 low package findings remain). GitHub alert status follows integration into default branch main. Staging, commit, push and merge remain manual.

**What I kept as-is:** Existing dependency declarations and application behavior. The patch fits the approved critical-alert scope.

**What I changed or rejected, and why:** Used the existing compatible version ranges and a reviewed lockfile-only update. This keeps the security fix small and exercises the real installed dependency versions in existing tests.

**Something the AI got wrong that I had to catch:** Codex's first temporary smoke assertion expected an invalid trust prefix to throw. Source/advisory inspection established that the fix instead denies cross-family matches. Codex corrected the assertion to verify actual matching and forwarded-IP behavior, then all checks passed (B-023). This was an automated/agent catch, not an error I reported manually.

**One decision I can explain without AI:** A patch update within existing dependency ranges can fix the critical packages while keeping the change small enough to review and test directly.

## Patch high severity dependencies — 2026-11-14

**Tool(s) used:** Codex, Git, public npm metadata/advisories, npm/Yarn, TypeScript, Nest/Webpack, oxlint, Jest/Node tests and owned disposable MongoDB.

**What I asked for:** Update the risky dependency versions to patched versions in backend and Next.

**Pre-planning:** Started November 13 from clean backend 89f54b0 and Next 522f158. Inspected dependency paths, package-manager configuration and local lessons. Several Nest packages pin affected dependencies exactly. No sprint covers this work date; closed Sprint 05 is preserved.

**Planning:** Resolve named updates in isolated temporary copies, inspect lockfile changes, use scoped overrides for pinned Nest transitive packages, then install and verify the resulting trees. Keep the existing Nest major/minor versions.

**Implementation process:** Raised Mongoose's declared minimum to ^9.11.4, resolving 9.12.1 with MongoDB 7.8.0. Scoped overrides install Multer 2.5.0, GraphQL Tools utils 12.0.2, backend Undici 6.29.1 and tmp 0.2.7. Updated body-parser to 2.4.0 and brace-expansion copies to 5.0.13/2.1.8. The initial isolated tmp 0.2.6 proposal exposed an additional high advisory, so 0.2.7 was selected before application. Next's single Undici lock entry updates to 8.12.4 with its manifest unchanged. Final audits: backend 0 critical/0 high/19 moderate/4 low, Next recursive audit exit 0 with no findings. Build/full TypeScript, 96 unit, 222 API, 193 booking, 118 directory, 18 username and 46 email integration tests pass; Next typecheck, 125 tests and isolated production build pass (818 tests total). Direct tmp traversal rejection, normal file cleanup and external-editor compatibility checks pass. Lint retains the existing empty config.ts warning; Mongoose emits a new-option deprecation warning in passing integration tests. Test runners own and clean their disposable MongoDB files. Recorded delivery after local midnight November 14. GitHub status follows integration into main; deployment remains unverified.

**What I kept as-is:** Application source, framework versions, API contracts, environment and application data, plus manual staging/commit/push/merge workflow.

**What I changed or rejected, and why:** Used reviewed named dependency updates and scoped overrides instead of broad framework upgrades. The overrides should be revisited when upstream Nest dependency pins adopt patched releases. Updated delivery records in each application's own worktree.

**Something the AI got wrong that I had to catch:** Codex's temporary smoke check compared macOS /var and /private/var paths literally. It corrected the check to compare canonical paths, then the checks passed (B-024). This was an agent catch, not my manual report.

**One decision I can explain without AI:** A patched version must pass a fresh audit as well as our tests: tmp 0.2.6 fixes the original alert but introduces exposure to a separate advisory, so the verified choice is 0.2.7.


## Account deletion Step 2 backend — 2026-11-14

**Tool(s) used:** Codex, source inspection, TypeScript/Nest build, Jest/Supertest, disposable MongoDB replica-set runners, Oxlint and Git diff checks.
**What I asked for:** Start Step 2 of the account deletion plan after choosing automatic clinic affiliation detachment.
**Pre-planning:** Read Step 1 contracts, worktree instructions, session context and relevant bug lessons. Backend d421db1 was clean. Existing patient/doctor/slot gates covered booking, while clinic affiliation and separate credential writes needed coordination with closure.
**Planning:** Keep member/session/affiliation writes in MemberService and complete blocker reads in an exported BookingModule provider. Add clinic gates to creation paths and reuse the signup proof transaction. Fence credential writes with the member version in the session transaction.
**Implementation process:** Added guarded complete readiness counts/pages, source/cleanup-aware validation, role/time/legacy action hints, deletion agreement/status validation, nullable deletion result and safe errors. Implemented atomic soft deletion, session invalidation and affiliation detachment. Added focused disposable integration tests and adapted existing isolated auth/email fixtures. Build/full TypeScript, 96 unit, 222 API, 62 deletion, 193 booking/worker, 46 email and 18 username/Google tests passed (637 total). Lint retains the existing config.ts warning. Local-port sandbox failures were resolved through authorized test execution. Updated plan, README and architecture. Frontend/browser/integration/deployment remain later steps, and no sprint covers November 14.
**What I kept as-is:** Account identifiers, profile/images and care history remain stored. Ordinary profile/password responses, booking/cancellation/queue semantics and fixed refresh expiry are preserved.
**What I changed or rejected, and why:** A paginated page cannot establish eligibility, so counts cover the whole role-scoped source set. Shared gate writes and member-version writes serialize concurrent commitment/session creation with closure.
**Something the AI got wrong that I had to catch:** The API suite caught lost cleanup of invalid refresh sessions in the first transactional draft. Cleanup now commits before authentication rejection. Source review caught an omitted internal version projection needed for legacy action hints. Fixtures also needed the actual email collection constants, coordinator wiring and an assertion allowing either overlapping deletion to win. These corrections passed the final checks.
**One decision I can explain without AI:** Deletion must write the same gate as a new booking before checking commitments, otherwise both transactions could observe a clear account and commit conflicting outcomes.


## Patch minimatch and preserve tooling compatibility — 2026-11-15

**Tool(s) used:** Codex, Git, public npm metadata/install/audit, Nest build, TypeScript, oxlint, Jest coverage/API suites, temporary glob compatibility checks and disposable MongoDB integration runners.
**What I asked for:** Apply the recommended Nest CLI update and validated minimatch override to resolve the blocked Dependabot security update.
**Pre-planning:** Verified clean backend c9ba5ba and worktree instructions. Nest CLI 12.0.0 pins vulnerable minimatch10.2.6; Jest and coverage tooling retain minimatch9/10 paths. Registry confirms CLI12.0.13 uses patched11.0.5. No sprint covers November15.
**Planning:** Resolve named changes in a temporary manifest/lockfile copy, inspect the diff and audit, then clean-install and validate in the backend worktree. Keep existing Jest and ts-jest versions.
**Implementation process:** Raised CLI minimum to ^12.0.13; added minimatch@>=7.0.0 <11.0.1 override to11.0.8. Initial direct compatibility checks found glob10 returns no matches under minimatch11 despite passing unit coverage/API suites. Added a scoped test-exclude glob14.0.6 override, which supports minimatch11, and repeated clean install and final validation. Build/full TypeScript,96unit with coverage,222API,193booking,118directory,18username,62deletion and46email tests pass (755 total). Temporary checks verify both installed glob versions' sync/async discovery, hidden files, exclusions, coverage selection and emitted status/email assets. Final audit:0critical/0high/9moderate/4low and no minimatch finding. Existing config.ts lint warning remains. Initial sandbox asset-watch EMFILE cleared on authorized build rerun. GitHub alert closure requires integration into main; deployment unverified.
**What I kept as-is:** Application source, contracts, existing security overrides, Jest30.5.1 and ts-jest29.4.12. No application database or provider traffic, staging, commit, push or merge.
**What I changed or rejected, and why:** Rejected the incomplete minimatch-only override after the file-discovery check failed. The scoped coverage-tooling glob update restores actual discovery and removes deprecated glob10. Keep these overrides temporary and revisit when upstream dependencies adopt patched versions. Existing CLI dependency ranges also update associated development tooling and shared picomatch4.0.5 to4.0.7.
**Something the AI got wrong that I had to catch:** Codex's initial minimatch override broke glob10 discovery; Codex's temporary compatibility check caught it before delivery, then the scoped glob update passed. A later smoke command used the worktree root instead of backend/ and was corrected; the final check passed. These were agent catches, not my manual corrections (B-026).
**One decision I can explain without AI:** An audit proves the vulnerable version is gone, while a real discovery check proves the replacement still finds the files our test and coverage tools need.


## Password recovery Step 1 — 2026-11-16

**Tool(s) used:** Codex, Git/source inspection, Prettier, Nest build, TypeScript, oxlint, Jest/Supertest and owned disposable MongoDB replica-set/standalone runners.
**What I asked for:** Implement FI-03 Step 1 with a ten-minute reset link and the same limiter as email verification; explain how repeated guest link use is recognized.
**Pre-planning:** Inspected backend/Next authentication, existing FI-08 storage, mail delivery, durable resend rules and session-version fencing. Pending FI-03 plan/roadmap edits and the FI-08 footer correction were preserved. No sprint covers November 16.
**Planning:** Share the existing policy and peer-IP limiter implementation while keeping recovery state separate from signup. Identify a recovery link by its token digest, with no visitor fingerprint or click-based consumption. Keep endpoint/worker/reset enforcement in later agreed steps.
**Implementation process:** Added recovery DTOs with matching password validation, sanitized errors/types, token hashing/expiry/trusted-origin helpers, strict native validators and managed indexes for limits/jobs/member-token slots/confirmation intents, and explicit --check/--apply storage tooling. Added policy/DTO and real database/limiter/CLI tests. Build/full TypeScript, 122 unit, 222 API, 46 email-verification and 23 recovery integration tests pass (413 total). Lint retains the pre-existing empty config.ts warning. Asset-watch/local-socket sandbox restrictions cleared on authorized reruns. Updated plan/roadmap, README setup link and architecture; no recovery route/provider worker is registered.
**What I kept as-is:** Existing verification behavior and SMTP outcomes, account/session logic, manual staging/commit workflow, application database/environment and Next source. No live email, dependency installation, application storage setup or deployment.
**What I changed or rejected, and why:** Replaced the initial 30-minute/custom rolling-limit proposal with the requested ten-minute lifetime and FI-08 initial-send/group-of-three 1/3/5/24-hour escalation/inactivity reset. Accepted/ambiguous sends count; definite failures retain allowance while spacing/activity still apply. Separate purpose-specific rows prevent signup and recovery blocking each other. Repeated page opens leave token state unchanged; atomic consumption is Step 3 work.
**Something the AI got wrong that I had to catch:** Full TypeScript caught Codex's mixed string/ObjectId negative-test fixtures using the driver's default ObjectId collection type. Codex corrected the fixture generic and reran full TypeScript successfully; this was an automated/agent catch, not my manual correction (B-022 follow-up).
**One decision I can explain without AI:** The token identifies the recovery attempt across devices, not the person opening it. Consuming it only with a successful password change allows repeated opens and email scanners without allowing two successful resets.


## Password recovery Step 2 — 2026-11-16

**Tool(s) used:** Codex, Git/source inspection, Prettier, Nest build, TypeScript, oxlint, Jest/Supertest and owned disposable MongoDB replica-set/standalone runners.
**What I asked for:** Implement FI-03 Step 2 after discussing repeated link use and brute-force/load protection.
**Pre-planning:** Verified clean backend 0691c95 and Step 1 contracts. Reviewed Gmail transport, shared resend policy, auth/controller wiring and managed native storage. Proxied requests still identify Next as the peer; no deployable reverse-proxy configuration was found in this checkout. No sprint covers November 16.
**Planning:** Keep eligibility/SMTP out of neutral request admission. Share existing Gmail transport and limiter rules with separate recovery counters. Use a singleton transactional guard and indexed bounded counts for global storage admission; preserve default-off rollout until reset and UI exist. Treat expired leases as ambiguous without duplicate automatic mail, matching verification recovery behavior.
**Implementation process:** Added the gated 202 request endpoint, durable idempotency/cooldowns, request capacity guard/managed setup, inactive-limit cleanup, generation-fenced worker, bounded definitive retries, lease recovery and aggregate-only metrics. Added branded escaped HTML/plain-text reset and password-changed methods using the shared Gmail transport. Confirmation intent creation/processing remains Step 3 with reset. Build/full TypeScript, 127 unit, 222 API, 46 email and 41 recovery integration checks pass (436 total). Lint retains the existing empty config.ts warning. Final build passed after an authorized asset-watch sandbox rerun. Tests exercise actual HTTP neutrality/validation/rate headers, concurrent admission/worker fences, quotas, expiry, provider failure, restart and shutdown with stubbed SMTP. Updated plan/roadmap/setup link and architecture diagrams/responsibilities. All disposable runners completed cleanup.
**What I kept as-is:** Ten-minute lifetime, selected FI-08 resend semantics and verification code behavior, account/session writes, Next source, application data/environment, dependencies and manual staging/commit workflow. No live email or production activation.
**What I changed or rejected, and why:** Added fixed global caps of 10,000 retained address-limit rows and 20,000 retained request jobs, returning the same 503 for all addresses at capacity. Reclaim limit state only after full inactivity with no block/reservation. Rejected automatic resend after uncertain SMTP/crash because delivery may already have happened; definitive retry remains capped at three without extending expiry. Reverse-proxy per-guest attribution remains an explicit rollout prerequisite; arbitrary forwarded headers are not trusted.
**Something the AI got wrong that I had to catch:** Full TypeScript caught Codex's fixture Model<unknown> declaration receiving Model<MemberEntity>. Codex corrected the declaration to the explicit schema generic and reran full TypeScript successfully; this was an automated/agent catch, not my manual correction (B-022 follow-up).
**One decision I can explain without AI:** Accepting a durable request before looking up an account or calling SMTP keeps the response independent of account existence and mail-server latency. A later worker can safely enforce eligibility, retries and concurrency without making guests wait for email delivery.


## Password recovery Step 3 — 2026-11-17

**Tool(s) used:** Codex, Git/source/package-typing inspection, Prettier, Nest build, TypeScript, oxlint, Jest/Supertest and owned disposable MongoDB runners.
**What I asked for:** Implement FI-03 Step 3 after the request/delivery worker step was committed.
**Pre-planning:** Verified clean backend e1fe0e4, session/bug records, recovery contracts, member credential/session ownership and existing member-write fencing. Work started November 16 and finished after midnight November 17 Asia/Seoul. No sprint covers November 17.
**Planning:** Keep token/request/confirmation state in the recovery feature and password/session writes in MemberService through a transaction callback. Reject invalid links/accounts before hashing, hash once outside retrying transactions, and recheck expiry/generation plus conditional member eligibility during consumption. Deliver confirmation independently after commit, using atomic leases and alternating worker priority.
**Implementation process:** Added the real 200 reset route and separate 30/minute peer limiter, strict matching-password validation, preflight, atomic consume/password/version/session cancellation, pending resend cancellation and deterministic token-free confirmation intent. Added confirmation lease/expiry/retry/finalization handling and aggregate-only metrics. Build/full TypeScript,127unit222API71recovery62deletion46email checks pass (528 total). Lint retains the existing empty config.ts warning; existing Mongoose new-option notices occur in passing integrations. The final build cleared its asset-watch sandbox restriction on an authorized rerun. One parallel email suite stalled without a result; its verified owned runner was stopped through cleanup and an isolated 46-test rerun passed, with cause unconfirmed. New real-AppModule tests cover single winner, complete rollback, pre-hash invalid rejection, expiry, legacy versions, queued/leased resend fencing, login/refresh/profile/password/deletion races, old-credential rejection/new login, actual post-commit-result loss and confirmation failures/concurrency/expiry. Updated plan/roadmap/README/architecture and records. Disposable processes/data were cleaned.
**What I kept as-is:** Ten-minute lifetime, FI-08 send rules, existing password hashing, signup/Google identity policy, account role/history and email verification time. Recovery stays default off; no live mail, application DB/storage/environment/dependency/Next edits or Git staging/commit/push/merge/deployment.
**What I changed or rejected, and why:** A callback keeps member/session writes in their owner without a dependency cycle. Conditional token and member writes serialize credential and deletion races; a snapshot read alone would be insufficient. Confirmation retries are capped at three for definitive failures; unknown/abandoned delivery is terminal/uncertain to avoid automatic duplicate email. Reset errors after an uncertain commit stay ambiguous, and replay cannot perform another password change. Next cookie/local-session cleanup belongs to Step 4.
**Something the AI got wrong that I had to catch:** Build/TypeScript caught Codex importing nonexistent class-validator `isLength`. Codex inspected the installed exports, changed it to public `length` and reran the checks successfully; this was an automated/agent catch, not my manual correction (B-027).
**One decision I can explain without AI:** Password change, token consumption and session revocation must commit together. A later confirmation email can fail independently, but that failure must never undo the password change or leave old sessions usable.

## Password recovery combined acceptance and operations — 2026-11-19

**Tool(s) used:** Codex, shell/Python, TypeScript, Jest/Supertest, Node tests, Nest/Next builds, disposable MongoDB, native Chrome.
**What I asked for:** Implement Step 5 of PASSWORD_RECOVERY_PLAN.md.
**Pre-planning:** Backend Steps 1–3 and committed Next Step 4 existed in separate worktrees; shared plan still had older status. Recovery remains default off.
**Planning:** Use the actual production Next API route and normal Nest AppModule/validation with an owned disposable database and stubbed provider. Keep live SMTP separately recipient/budget bound.
**Implementation process:** Added explicit acceptance runner profile/config and three combined tests covering private GET/proxy gates, blocked-mail neutral/idempotent admission, real timer delivery, reset concurrency, prior credential/session rejection, new login, token-free confirmation and new-worker queued-job resumption. Updated operations, rollout/rollback and architecture/entry docs. Backend build/full TypeScript,127 unit,222 API,71 recovery,46 email,62 deletion,18 identity,3 combined and Next typecheck167 tests/isolated build pass (716 tests). Lint only existing config.ts warning. Sandbox socket/asset-watcher restrictions cleared on authorized reruns. Live inbox/browser handoff is pending; one authorized reset message accepted by SMTP, within a maximum two-message budget. Fixtures remain online for that handoff only.
**What I kept as-is:** Default-off recovery, existing ten-minute/send policy, member/session ownership, no production storage/deployment/configuration changes and manual Git workflow.
**What I changed or rejected, and why:** Added an explicit isolated-build argument instead of loading application DB settings. Documented shared peer limits/worker capacity as release prerequisites, without claiming measured production throughput or process-kill restart coverage.
**Something the AI got wrong that I had to catch:** Compiler caught an overly broad model and invalid stub class cast in the new fixture; explicit MemberEntity and the DI-provided delivery type fixed it. A temporary live helper assumed a worktree .env existed; safe stage diagnostics found ENOENT, then only SMTP keys were selected from the existing main configuration. Neither failed startup sent email.
**One decision I can explain without AI:** Hold stub delivery open while issuing a duplicate request: a 202 response then proves admission does not wait on SMTP without relying on timing comparisons.


**Final acceptance update:** The owner confirmed both authorized real Gmail messages arrived and reset/sign-in worked. Aggregate state verifies exactly two sends, committed reset, old access rejection and one new session. The visible confirmation email and keyboard request were observed; the owner performed password entry/submission. Separate reload rendering was inconclusive and not counted passed. Both test tabs and all owned fixture processes/database files were cleaned. Plan, FI-03 roadmap and owning entry/architecture docs mark local completion, preserving default-off production prerequisites. No code changed after the recorded 716-test run; final documentation/whitespace checks pass.


## Standard booking hours — 2026-11-19

**Tool(s) used:** Codex, implementation subagent, shell, TypeScript/Nest build, Jest, oxlint and disposable MongoDB runner.
**What I asked for:** Working hours09:00–17:00 with lunch12:00–13:30 after missing booking slots.
**Pre-planning:** Existing helper required stored hours and returned no candidates for an unconfigured doctor. The screenshot showed a selected weekday/doctor and empty results; live browser connection remained unavailable.
**Planning:** Share fixed weekday windows across slot discovery and booking, fall back only for entirely unconfigured weekly schedules, preserve explicit narrowed schedules and date closures.
**Implementation process:** Updated appointment-slot helper, whole-week schedule reads and validation callers, helper/API/integration tests, README and backend architecture. Build/full TypeScript/changed-file lint passed;34helper,40REST/GraphQL and195disposable MongoDB integration tests passed. Sandbox localhost EPERM required approved local-port execution. Three integration fixtures used deleted hours as closure; changed them to explicit UNAVAILABLE overrides. Next copy/checks belong to separate Next worktree. No sprint covers this date; closed records preserved. No production DB/environment/deployment/Git changes.
**What I kept as-is:** Approval/account checks, clinic timezone,30-minute duration, concurrency gates, ownership, occupancy and waitlist rules.
**What I changed or rejected, and why:** Empty weekly schedules now restore standard weekday hours; partial configured schedules still close omitted weekdays. Lunch/evenings/weekends cannot be reopened by custom or legacy hours.
**Something the AI got wrong that I had to catch:** I clarified that standard hours were intended after the AI suggested manual schedule configuration. Automated checks also caught and corrected optional constant-field typing and outdated empty-schedule test assumptions.
**One decision I can explain without AI:** Pass the entire weekly schedule to the shared helper so an intentionally closed weekday is distinguishable from a doctor with no saved schedule.


## Enable production booking configuration — 2026-11-19

**Tool(s) used:** Codex, shell, Node/Jest, existing js-yaml parser and official Docker Compose references.
**What I asked for:** Allow production booking/waitlist operations and inspect Docker Compose and deployment production mode after the paused-booking screenshot.
**Pre-planning:** Original local Compose already set NODE_ENV=production but did not enable booking flags, which default off. Local backend env flags were unset; live server settings remain uninspected. Ignored deploy script reset Git, selected master and omitted explicit env interpolation and health waiting.
**Planning:** Make production configuration versioned, enable the complete booking stack in Compose, select production database explicitly and retain all existing migration/coordination checks. Build a production image and verify deployment failure paths without touching application data.
**Implementation process:** Added root Compose/deploy, backend Dockerfile/.dockerignore, test:deployment and8mock command-flow tests. Updated .gitignore, README and backend architecture. Shell/JS syntax, YAML/settings and whitespace pass;8deployment and14booking/database config tests pass. No Compose plugin or Docker daemon is available locally, so actual image build/startup is not verified. Asked for live SSH host/user/repository path; deployment awaits that information. No production data/config changes or Git actions. No sprint covers this date.
**What I kept as-is:** Bare-process flags still default off; strict boolean/dependency parsing, startup marker/snapshot/index checks and existing reviewed transactional migration remain enforced. Private backend/.env stays ignored.
**What I changed or rejected, and why:** Production Compose defaults all six booking/waitlist flags on and maps MONGO_PROD explicitly. Replaced restart-time installs/source mounts with a compiled runtime image. Deployment uses ff-only main, explicit env, pre-activation audits and health waiting; initial migration is explicit and unresolved records stop activation.
**Something the AI got wrong that I had to catch:** I pointed out the production booking flow still failed after the slot fix; the earlier task had not checked deployment activation flags.
**One decision I can explain without AI:** Production mode and feature activation are separate settings. Enable the intended production features explicitly while preserving the database readiness gate.


## Remove confirmed unused code — 2026-11-19

**Tool(s) used:** Codex, shell, TypeScript, existing tests and oxlint.

**What I asked for:** Sanitize the codebase and retain used code.

**Pre-planning:** Checked references and the owning worktree instructions before deleting candidates identified in the review.

**Planning:** Remove confirmed unused code first; keep active repeated code for a separately verified refactor.

**Implementation process:** Deleted empty src/libs/config.ts and unreferenced src/libs/types/common.ts. Preserved existing deployment changes. TypeScript with noUnusedLocals/noUnusedParameters, lint and all 145 unit tests (10 suites) passed. Source/test/config reference checks found no consumers of either deleted file. No live integration/build checks were run.

**What I kept as-is:** Public API behavior, dependencies, operational tools and framework entry points.

**What I changed or rejected, and why:** Removed unused declarations rather than redesigning active behavior. No sprint covers November 19; closed sprint records remain unchanged.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** A declaration with no ordinary caller can still be a framework entry point, so references must be checked before removal.

## FI-09 Step 2 — Pino application logging — 2026-11-21

**Tool(s) used:** Codex, shell, official Pino documentation, npm, TypeScript, Jest, Supertest and oxlint.

**What I asked for:** Implement Step 2 of the package-adoption/refactoring plan and stop before scheduling work.

**Pre-planning:** Reviewed the clean backend worktree, baseline, logger callers, HTTP/GraphQL interception, file output and current Nest versions.

**Planning:** Use exact Pino10.4.0 through the existing Nest adapter because the current nestjs-pino peer range excludes Nest12.0.1. Retain file/stdout output and document operational schema changes rather than upgrade the framework for logging.

**Implementation process:** Replaced custom serialization/color/append mechanics with Pino streams and added safe route/status logging, static file-failure fallback and shutdown draining. Build/full types/lint,155unit233API tests (388), compiled CommonJS smoke and runtime audit with zero findings passed. The sandbox asset watcher needed an approved build rerun. Updated plan, roadmap, README and existing architecture. No live provider, appDB, frontend, deployment or Git changes; no sprint covers this date.

**What I kept as-is:** Nest versions, logger registration, HTTP/GraphQL response contracts, LOG_FILE default, booking transactions, worker timing and release flags.

**What I changed or rejected, and why:** Removed handwritten log formatting/output mechanics and avoided a framework upgrade. Raw exception payloads/stacks and URL values are withheld; status/timing/context remain. Strings supplied by application callers must still be safe. Pino numeric levels/ISO time and JSON stdout are documented. Production log persistence remains unverified.

**Something the AI got wrong that I had to catch:** Automated tests caught an introduced shutdown hang after a failed asynchronous file open. The corrected adapter opens once at startup and writes asynchronously. A separate test assertion also captured an unrelated VM warning and was narrowed to application diagnostics. These were caught by verification, not by me manually.

**One decision I can explain without AI:** A package should own generic serialization and stream output, while the application retains privacy and lifecycle policy. A smaller maintenance burden does not necessarily mean fewer adapter lines.


## FI-09 Step 3 — Background worker scheduling — 2026-11-21

**Tool(s) used:** Codex, shell, official Nest scheduling documentation, npm, TypeScript, Jest, Supertest, oxlint and disposable MongoDB runners.

**What I asked for:** Implement PACKAGE_REFACTORING_PLAN.md Step 3 and stop at that delivery boundary.

**Pre-planning:** Reviewed the clean backend worktree, session/bug records, four worker loops, module wiring, direct test constructors and existing integration coverage. Verified package peers/source and found no MediBridge scheduler pattern to reuse.

**Planning:** Use exact @nestjs/schedule12.0.4 and its dynamic timeout registry with one shared completion-loop helper. Keep a full second after work finishes rather than change polling throughput with fixed intervals. Retain durable MongoDB coordination.

**Implementation process:** Added WorkerSchedulingModule/WorkerScheduler, migrated notification/lifecycle/promotion/recovery timing, updated independent fixtures, enabled signal hooks and moved recovery draining before database teardown. Build/full types/lint,167unit233API195booking71recovery tests (666), compiled CommonJS SIGTERM drain smoke and zero-finding runtime audit pass. Final focused12/recovery71 reruns pass. Updated plan, roadmap and existing architecture. Initial socket/DNS restrictions were handled by approved execution and installed-source inspection; no production/provider/frontend checks claimed.

**What I kept as-is:** Feature flags/readiness, completion cadence and startup delays, batches, recovery coalescing, API contracts, leases/fences/transactions, retry/backoff and uncertain-result handling. Existing locked package entries are unchanged; no Redis is introduced.

**What I changed or rejected, and why:** Centralized scheduling/stop/drain mechanics while retaining separate business workers. Shutdown signals now invoke Nest hooks; active work finishes before database connections close. Cron/Luxon are transitive dependencies only; timezone adoption remains a later evaluation. No sprint covers this date; closed history is preserved. No application database, live email, release flag, staging, commit, push, merge or deployment changes.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** A scheduling package owns local wakeups, while MongoDB claims and fencing still decide which process owns a durable event. Replacing timers must preserve both the completion-based delay and orderly draining.


## FI-09 Step 4 — Typed application configuration — 2026-11-21

**Tool(s) used:** Codex, shell, official Nest documentation, npm, TypeScript, Jest, Supertest, oxlint, disposable MongoDB and Node subprocesses.

**What I asked for:** Implement Step4 of PACKAGE_REFACTORING_PLAN.md and stop before timezone evaluation.

**Pre-planning:** Reviewed clean backend95f78e7, project/session/bug instructions, every environment read, import-time model selection and lazy authentication/email/worker consumers. Checked MediBridge's global configuration pattern and package compatibility.

**Planning:** Install exact @nestjs/config12.1.1, retain Node's native loading before dynamic AppModule import, and use a typed injected service with uncached reads. Keep explicit pure/CLI environment adapters and existing validators; avoid changing optional-feature credential requirements or database readiness ownership.

**Implementation process:** Centralized database/auth/email/recovery/worker/server/CORS/upload/log settings, injected service consumers and added secret-safe startup validation. Added24meaningful configuration/native-loader checks. Build/full types/lint,191unit233API510disposableDB8deployment checks pass (942), compiled loading/import/isolation/bootstrap smokes and zero-finding runtime audit pass. Final focused checks rerun. A final sandbox EMFILE asset-watch error cleared on approved build rerun. Updated README, plan, roadmap and existing architecture; no sprint covers this date.

**What I kept as-is:** Native file/export precedence, module evaluation order, URI aliases/production policy, default-off flags, runtime rechecks, lazy SMTP/Google credentials, recovery readiness, API errors, worker timing, leases/transactions and all existing locked package entries. No frontend, application database, credentials/env, flags, live emails or deployment changed.

**What I changed or rejected, and why:** Added one typed policy owner using ConfigService without automatic dotenv loading or value expansion. Consumed database/booking helper signatures remain thin adapters. Invalid selected ports now fail early with a static validation error, including blank/fractional/out-of-range values; ephemeral0 remains valid. Kept operational storage/migration checks in their owning services. Local tests do not establish container/production behavior.

**Something the AI got wrong that I had to catch:** Full unit verification caught a native-loader fixture expecting process.loadEnvFile to update Jest's process.env proxy. The corrected test uses a real Node subprocess and synthetic values; no production loader change was needed (B-032). This was caught by automated verification, not by me manually.

**One decision I can explain without AI:** Environment loading must finish before modules decide which database models exist. A configuration package should provide typed access and validation without changing that ordering or requiring credentials for disabled features.


## FI-09 Step 5 — Timezone library evaluation — 2026-11-21

**Tool(s) used:** Codex, shell, official Luxon documentation/source, installed Luxon3.7.2, Node assertions, TypeScript, Jest, oxlint and disposable MongoDB runner.

**What I asked for:** Complete Step5's timezone simplification evaluation, adopting Luxon only if behavior and maintainability justify it.

**Pre-planning:** Verified clean backend7471b99 and local guidance; traced appointment-slot helpers through discovery, booking writes and schedule edits. Inspected existing34 helper tests and package/source metadata; no relevant Luxon helper existed in the inspected MediBridge API.

**Planning:** Prototype only explicit-instant conversion and keep the existing range parser, UTC scan and clinic policy. Compare DST/date boundaries, quarter-hour offsets, alignment, weekdays/lunch and overrides before deciding.

**Implementation process:** Built a disposable prototype/harness.25,354instant88candidate1,188schedule-write6range comparisons matched the selected matrix. Four historical probes found existing unpadded-year/NaN-weekday behavior (B-033), disproving unrestricted equivalence. Build/full types/lint,34helper195disposable booking checks passed (229). Recorded the prototype, evidence and defer decision in the plan, roadmap and existing architecture. No application source or dependencies changed.

**What I kept as-is:** Explicit UTC instants, current date/range validation, shared read/write slot policy, half-hour/continuity rules, standard weekday hours/lunch/overrides, transaction/lease boundaries, flags and frontend behavior.

**What I changed or rejected, and why:** Deferred Luxon adoption because shorter field access leaves the scanning/policy code and requires compatibility handling. Luxon remains transitive only; no new direct import or package install. No speed or exhaustive-equivalence claim. Historical helper normalization needs a separately scoped choice; no fix attempted. No sprint covers this date; no appDB/env/live mail/deployment/staging/commit/push/merge changes.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. The low-year issue is pre-existing and was found by comparison, not introduced by the prototype or reported by me manually.

**One decision I can explain without AI:** A date library can simplify field access without replacing clinic scheduling rules. A behavior-preserving migration needs a clear maintenance benefit and must account for accepted inputs that produce different results.


## FI-09 Step 6a — Member profile update responsibilities — 2026-11-21

**Tool(s) used:** Codex, shell, TypeScript AST/typecheck, Jest, Supertest, oxlint, actual temporary upload files and disposable MongoDB runner.

**What I asked for:** Start Step6 of the package refactoring plan, delivering one coherent service change at a time.

**Pre-planning:** Verified clean backend88196c8, instructions/session/bug records, updateMember's resolver/DTO/model/upload/auth paths, existing profile and race tests, and the MediBridge reference. Kept stronger current validation/version/image rules instead of copying its simpler update method.

**Planning:** Extract private password validation, patch construction and guarded persistence methods in MemberService. Keep catches and image-claim/cleanup ownership in the facade; preserve the original snapshot/model and query options without a new provider or transaction.

**Implementation process:** Extracted3helpers and reduced updateMember's source span158→100lines. Added3API regressions for uncertain image writes with/without commit and known validation-failure claim release. Full types/lint/build,191unit236API110disposableDB tests pass (537). Initial localhost EPERM and build watcher EMFILE restrictions cleared on approved reruns; existing VM/Mongoose warnings remain. Updated plan/roadmap/existing architecture and session records. No sprint covers this date.

**What I kept as-is:** Deletion dispatch, fresh-principal/role checks, password/username validation order, allowed fields, query validators/type/version/status filters, authVersion increment and old-token rejection, uncertain-outcome image claims, confirmed-write cleanup ordering and API responses.

**What I changed or rejected, and why:** Split responsibilities within the existing service; avoided an injected abstraction/repository without reuse. No total-line reduction claim. Step6 remains in progress: appointment transitions, coordination and promotion are pending under the plan's per-service review boundary. No README setup, frontend, appDB/env/flag/dependency/live mail/deployment/staging/commit/push/merge changes.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Image recovery belongs with the orchestration that knows whether a database write definitely failed or may have committed. A persistence helper should preserve that distinction and leave uncertain claims intact.


## FI-09 Step 6b — Appointment transition responsibilities — 2026-11-21

**Tool(s) used:** Codex, shell, TypeScript AST/typecheck, Jest, Supertest, oxlint and disposable MongoDB runner.

**What I asked for:** Continue with the next Step6 slice after clarifying that Step7 would skip unfinished backend slices.

**Pre-planning:** Verified clean backendd77b40e, instructions/session/bug records and the transition call chain from resolver/participant guard through cancellation/replacement and booking transactions. Inspected schemas, outbox/slot operations, existing rollback/race tests and the MediBridge cancellation reference. No frontend changes had been made during Step7 inspection.

**Planning:** Keep transitionInTransaction as orchestration and extract private snapshot/time validation, canceled-slot handling and deterministic event building. Pass the existing tx/session and captured timestamp; preserve validation/replay/write ordering and version generation without a new provider/transaction.

**Implementation process:** Added private helpers and typed transition/release context; transition method span151→73lines. Strengthened existing cancellation/outcome API/database tests for exact event IDs and persisted metadata. Build/full types/lint,191unit236API257disposableDB tests pass (684). Initial new enum-literal assertions failed2cases and were corrected (B-034); final257DB checks pass. Updated plan/roadmap/existing architecture and session/bug records; no sprint covers this date.

**What I kept as-is:** Participant/current-account enforcement, migration checks, expected-version and idempotent replay order, conditional status/version writes, ledger release, queue/cutoff/schedule decisions, generation fencing, notification IDs, shared session, transactional outbox and replacement rollback.

**What I changed or rejected, and why:** Extracted service-private responsibilities; retained explicit ordered outbox insertion in the orchestrator. Did not copy the reference's weaker direct update or change UUID call sites, schema, API, dependencies, flags or business policy. No total-source reduction/performance claim. Coordination and promotion slices remain pending. No appDB/env/live mail/frontend/deployment/staging/commit/push/merge changes.

**Something the AI got wrong that I had to catch:** The new outcome assertion confused the STATUS_CHANGED enum key with its APPOINTMENT_STATUS_CHANGED stored value. Automated real-MongoDB tests caught it; the assertion was corrected without changing production behavior. This was not caught by me manually.

**One decision I can explain without AI:** Helpers must use the caller's transaction and captured time so appointment, ledger, slot generation and outbox changes either commit together or roll back together. Stable event IDs must remain identical for replay and downstream deduplication.


## FI-09 Step 6c — Booking coordination responsibilities — 2026-11-22

**Tool(s) used:** Codex, shell/Python, TypeScript AST/typecheck, Jest, Supertest, oxlint and disposable MongoDB runner.

**What I asked for:** Implement Step6's BookingCoordinationService.run slice from the package refactoring plan.

**Pre-planning:** Verified clean backend2b2cd54 and worktree instructions/session/bug records. Inspected coordination callers, BookingModule, transaction types, gate/ledger schemas and existing rollback/retry/race tests. Plan requires three private extractions and a service-level stopping boundary.

**Planning:** Extract key construction, gate acquisition and operation construction. Keep session lifetime, retry counter/options and cleanup in run; pass the original session/models to helpers without new providers, catches or transactions.

**Implementation process:** Added coordinationKeys/acquireGates/createTransaction; run190→36lines. Added9real-database empty/foreign-scope cases checking unchanged commitments and rolled-back gate revisions; strengthened retry session/cleanup assertions. Build/full types/lint,191unit236API266disposableDB tests pass (693). Original operation expressions match via AST printing. Sandbox asset-watcher EMFILE resolved on approved rerun. Updated plan/roadmap/existing architecture/session records; no sprint covers date.

**What I kept as-is:** Public API, captured models/session, sorted deduplicated scope, pretransaction seeding, sequential gate writes, eight-attempt bound and transaction concerns/timeouts, conflict and reservation policy, generation/queue fencing, query/write order and finally cleanup.

**What I changed or rejected, and why:** Used private helpers as required; retained the scoped-operation factory together without adding injected services or repositories. No performance/total-source reduction claim. Promotion remains pending; stop for manual review/commit. No appDB/env/flags/dependency/frontend/live provider/deployment/staging/commit/push/merge changes.

**Something the AI got wrong that I had to catch:** An initial edit command used a repository-relative path from the application directory and failed before writing. Codex corrected the path; no source change resulted from the failed command (B-035). No manually caught or application error is claimed.

**One decision I can explain without AI:** Gates must be acquired in the existing transaction before constructing callback operations on every retry, so scope protection and business writes share one atomic outcome and cleanup still runs on failure.


## FI-09 Step 6d — Promotion processing responsibilities — 2026-11-22

**Tool(s) used:** Codex, shell/Python, TypeScript AST/typecheck, Prettier, Jest, Supertest, oxlint and disposable MongoDB runner.

**What I asked for:** Continue to the next Step6 slice after booking coordination.

**Pre-planning:** Verified clean backended784e3 and worktree instructions/session/bug records. Inspected promotion scheduling/module wiring, waitlist head and eligibility interfaces, gate/transaction contracts and existing race/rollback/recovery tests. Promotion was the last of four Step6 slices.

**Planning:** Keep runOnce as preparation/claim/recovery dispatch; extract private claim, loop, candidate, booking, cutoff and recovery responsibilities. Preserve original transaction scopes, live clock calls and catch boundaries, especially a recovery failure that must escape for lease takeover.

**Implementation process:** Added7private methods; runOnce192→14lines. Added2real-database tests for post-booking cutoff rollback and failed handoff recovery after lease expiry. Build/full types/lint,191unit236API268disposableDB tests pass (695). AST checks confirm claim query/options, event write, recovery transaction, fence/finish/retry methods and clock call count. Updated plan/roadmap/existing architecture/session records; Step6 complete locally, Steps7–8pending. No sprint covers date.

**What I kept as-is:** Enablement/readiness, claim ordering/lease/token,25candidate bound, FIFO recheck, original clinic/doctor/patient/slot scopes, current session, generation/occupancy checks, typed eligibility skipping, live cutoff checks before/after writes, booking source/event IDs/payload, atomic writes, cutoff recovery, backoff and scheduler/shutdown behavior.

**What I changed or rejected, and why:** Used private helpers without new providers or transactions. Kept the initial cutoff path distinct from post-rollback recovery because their scopes/results differ. No total-source or performance claim. No appDB/env/flags/dependency/frontend/live provider/deployment/staging/commit/push/merge changes; stop after Step6 for manual review/commit.

**Something the AI got wrong that I had to catch:** Codex diff review caught unrelated whole-file formatter changes and removed them. A temporary AST check matched raw multiline source incorrectly; normalized whitespace and reran successfully (B-036). Neither issue changed production behavior, and no manual or application test failure is claimed.

**One decision I can explain without AI:** A booking crossing the48hourcutoff must roll back before the existing fenced manual handoff. If the handoff fails too, preserving its recoverable lease is safer than swallowing the error or closing the FIFO patient as ineligible.


## FI-09 Step 8 — Final acceptance and queue decision — 2026-11-23

**Tool(s) used:** Codex, shell/Python, TypeScript AST/types, npm/Jest/oxlint, Yarn/Node/Next Webpack, native Chrome, disposable Next/Nest/Mongo fixtures and official BullMQ documentation via web search.

**What I asked for:** Do Step8 and mark Step7 completed.

**Pre-planning:** Verified clean backend919b4a9/Next ea8c789/main f79f81f, local instructions/logs/bug records, baseline plan and all four committed frontend slices. The explicit request includes the backend plan/roadmap; application work remains in its own worktree.

**Planning:** Compare baseline ownership/dependencies, check unused declarations, run full relevant checks/combined disposable journeys, close browser gaps and record adopt/defer without implementing a queue.

**Implementation process:** Plan marks Steps7–8complete locally; roadmap and existing owning architecture records updated. Removed unused CareActionState in Next only. Backend build/full types/lint,191unit236API521DB3combined recovery8deployment regressions pass (959); Next types/noUnused210tests/isolated build pass (1,169total). Both audits zero findings. AST entry spans100/73/36/14/127backend and121/170/110/237frontend; only direct package additions Pino/config/schedule, no schema/DTO/appointment transport changes. Real hooks/adapters and Chrome verify crop/save outage/explicit retry/square image readback,390pxlower profile/dialog controls, replacement consent/keyboard and postcommit503booking/cancel reconciliation (1write each,1patient record). Initial socket-drop browser result remains2wire attempts/conflict, cause unconfirmed; NEXT-022 retains it. Declined saving credentials, signed out/restored browser/closed owned tabs; stopped both owned fixture generations, four final ports closed and DB/uploads removed. No sprint covers date.

**What I kept as-is:** API/authorization/session/image guarantees, transaction/session ownership, FIFO/cutoff/races, Mongo outbox/event IDs, leases/fencing/backoff/draining, default-off gates and setup instructions. B-033 and production/provider/container limits remain.

**What I changed or rejected, and why:** Deferred BullMQ/Redis: no measured production queue need or operating budget. A future adoption needs committed-outbox relay, durable idempotency, publish-gap/recovery design and funded persistence/monitoring. No queue/version/install/design implementation, appDB/env/flag/live provider/Git/deployment changes. Proposed backend commit: docs(backend): complete refactoring acceptance and queue evaluation.

**Something the AI got wrong that I had to catch:** Codex caught and corrected a syntax error in the temporary read-only port probe; final four-port checks pass. Initial sandbox API EPERM cleared on loopback rerun. An initial combined runner returned nonzero after3passing assertions; instrumented rerun records Jest/runner exit0, cause of first exit unknown. Native chooser path required exact AX setValue after pasted path was incomplete. These did not change production code; no manual owner catch is claimed.

**One decision I can explain without AI:** Redis enqueue and Mongo business commit are separate operations. A queue cannot replace a transactional outbox or durable idempotency just because it can retry jobs.


## FI-09 Step8 — Resolve acceptance before closure — 2026-11-23

**Tool(s) used:** Codex, shell/Python, Git/source review, TypeScript/AST, Yarn/Node/Next Webpack, native Chrome, disposable Next/Nest/Mongo and official Chromium source via web search.

**What I asked for:** Start Step8after I challenged the premature completion claim.

**Pre-planning:** Verified existing uncommitted Step8work and backend919b4a9/Next ea8c789/main f79f81f. Read instructions/session/bug records and actual hook/adapter/contracts. Corrected current plan/roadmap/architecture/session to In progress before investigating; retained earlier passing evidence.

**Planning:** Identify JavaScript fetch versus browser transport replay using fixture-only per-fetch IDs and baseline comparison. Exercise real socket loss, correct the demonstrated recovery gap with no mutation replay, then verify/clean up before closure.

**Implementation process:** Baseline77c63deand current instrumented builds reproduced1fetch/2wire attempts on different TCP ports after pre-header response destruction. Chrome resend cause established; no second app submit. Actual truncated HTTP200body reconciles create/cancel. Recorded scope tradeoff before adding a narrow useCareAction guard: only attempted CREATE with a new owned same-kind/exact-target conflict enters existing reconciliation. Native exact-fault retest reaches CONFIRMED; actual reads verify1target, and ordinary different-slot conflict retains choices. Added10regressions (real Response streams/actual adapter, positive/negative matches, preflight failure and failed/ambiguous recovery):220Next tests/types/noUnused and corrected instrumented/uninstrumented builds pass. Prior959backend tests/checks/audits retained because production backend source/dependencies unchanged;1,179coverage total, not all rerun. Sources match build; tracer absent from production document. Updated plan/roadmap/owning architecture/logs/registers; Step8closed only after fix and verified cleanup. No sprint covers date.

**What I kept as-is:** Existing UI/keys/consents/API/session/backend transactions/policy/feature gates/dependencies, normal conflicts and uncertain read-only/no-app-replay behavior. BullMQ defer and production/provider/container/grace/B-033limits remain.

**What I changed or rejected, and why:** Corrected the false-conflict recovery gap instead of waiving the unfavorable result. Did not override browser networking or add queue/idempotency infrastructure. Temporary fetch-ID scripts/fault middleware are outside repo source. Both synthetic accounts signed out, credential saving declined, owned tab closed and all5ports/processes/DB/uploads cleaned. No staging/commit/push/deploy/appDB/env/live provider changes.

**Something the AI got wrong that I had to catch:** I challenged the claim that Step8was complete while a required socket-disconnect finding remained unresolved. Codex had confused documented limitations with passed acceptance (B-038). It reopened status, established the cause against baseline, added the scoped fix and only then closed acceptance. The recovery gap itself predates the refactor; the premature completion claim was the agent's mistake.

**One decision I can explain without AI:** One JavaScript fetch can appear twice on the wire when a browser retries a reused connection. The client must read current owned state before treating the resulting new exact-slot conflict as a request failure; it must never issue another mutation to check.

## FI-05 Step 2 clinic appointment statistics — 2026-12-03

**Tool(s) used:** Codex, Nest build, TypeScript, Oxlint, Jest and disposable MongoDB.
**What I asked for:** “step 2” of the clinic statistics plan.
**Pre-planning:** The appointment schema already stored clinic ID, UTC start and status with a compound index. The calendar service demonstrated snapshot reads.
**Planning:** Use clinic-local visit dates, scoped aggregation and one snapshot for account metadata and counts.
**Implementation process:** Added guarded GraphQL DTOs, resolver and statistics service. Build, full types, lint, 191 unit, 236 API and 224 disposable MongoDB integration tests passed. Approved loopback reruns cleared the initial socket restriction. Next.js integration is pending.
**What I kept as-is:** Appointment writes, stored statuses and the existing schema/indexes.
**What I changed or rejected, and why:** Used an indexed UTC prefilter and exact local-date grouping. The explain plan examined 5,001 matching documents from 12,501 fixtures.
**Something the AI got wrong that I had to catch:** No AI error identified during this task.
**One decision I can explain without AI:** Counting by visit date puts scheduled, canceled and completed visits from the same period in one report.

## FI-05 Step 5 combined clinic statistics acceptance — 2026-12-03

**Tool(s) used:** Codex, Nest and Next builds, TypeScript, Oxlint, Jest, Node tests, Chrome and disposable MongoDB.

**What I asked for:** Complete Step 5 and mark FI-05 COMPLETED.

**Pre-planning:** Backend count and frontend UI suites had passed independently. The dashboard needed combined acceptance with a real session and appointment writes.

**Planning:** Compare database rows, GraphQL totals and browser rendering before and after each lifecycle change.

**Implementation process:** Ran the full affected suites and the disposable combined acceptance. Real production Next app → Nest AppModule → disposable MongoDB passed in Chrome. Seven statistics reads verified keyboard entry, 390px layout, period changes, second-clinic isolation and doctor denial. Stored, API and UI counts reconciled after booking, cancellation and completion. Backend build/types/lint, Next build/types and 881 tests passed. Rollout and usage trends remain pending.

**What I kept as-is:** Application code and the scheduled-visit date basis.

**What I changed or rejected, and why:** Marked FI-05 complete locally after verifying all three layers. Recorded rollout and trend work separately.

**Something the AI got wrong that I had to catch:** The first harness attempts used an invalid fixture username, seeded an elapsed appointment before migration and submitted before browser hydration. The final harness fixes those assumptions and checks the seven browser reads it actually performs.

**One decision I can explain without AI:** Reconcile stored rows and visible counts after real mutations so the report proves actual behavior across the stack.

## FI-11 doctor background and detailed profile delivery — 2026-12-03

**Tool(s) used:** Codex, source review, apply_patch, TypeScript, Nest/Jest, oxlint,
disposable MongoDB, isolated Next build and headless Chrome.

**What I asked for:** Add the user-review improvements to the roadmap and deliver
detailed doctor/clinic pages, extending backend fields with explicit permission.

**Pre-planning:** I checked actual public/self projections, profile updates and
slot APIs. Education/languages/experience were absent; reviews had no data model.

**Planning:** I kept backend edits on the backend worktree and Next edits on next,
used bounded optional background fields and existing slot APIs, and deferred real
reviews/ratings to FI-12. FI-13–15 record the remaining review suggestions.

**Implementation process:** I added schema/DTO/projection/types and doctor-only
updates, HTTP coverage, FI-11 plan/roadmap and API documentation. Types/lint and
102 focused HTTP tests pass. Production compilation/assets pass with asset watching
disabled in a temporary config after local EMFILE. All 238 Next tests and its
isolated build pass. Real API/Mongo/Chrome checks verify persistence, role denial,
profile navigation, disabled full dates, booking links and mobile/timezone behavior.
No sprint covers December 3; no historical sprint was altered. Production pending.

**What I kept as-is:** Existing auth, affiliation, image ownership, scheduling,
booking validation and main checkout; no Git staging/commit/merge/deployment.

**What I changed or rejected, and why:** I used empty stars for unrated profiles,
not invented scores; fields are doctor-supplied, not verified credentials.

**Something the AI got wrong that I had to catch:** I corrected the temporary
standalone-Mongo fixture to a replica set because existing login uses transactions,
and corrected the test query's lean behavior to return plain public objects.
I removed unrelated formatter changes before delivery.

**One decision I can explain without AI:** I allow only the authenticated doctor
to edit background, while the backend continues to decide whether a slot can book.

## FI-13 Step 1 delivery records — 2026-12-03

**Tool(s) used:** Codex, source/diff/link checks; Next TypeScript/Node tests,
isolated build and real Nest/owned MongoDB/Chrome acceptance.

**What I asked for:** Start the refined booking journey, keeping application and
shared records in their respective worktrees.

**Pre-planning:** I read the agreed four-step plan and clean owning worktree states.
Step1 can use existing auth/profile/availability/booking contracts.

**Planning:** I kept app changes on next and shared plan/roadmap here. I retained
explicit confirmation and server authority, stopping at the first review boundary.

**Implementation process:** I marked FI-13 In progress and recorded Step1's actual
delivery/acceptance. All249Next tests/types/isolated build pass; real signup/sign-in,
close/refresh/Back/reload, stale/invalid/legacy and390px keyboard tests pass. Only
explicit confirmation sends1write/creates1appointment. Test email stays in memory.
Baseline backend build used a temporary non-watching config; no backend app edits
or new backend test claim. Steps2–4 and rollout remain pending; no active sprint.

**What I kept as-is:** Backend source/schema/API/dependencies/environment, main
checkout and closed sprint history. No staging/commit/push/merge/deployment.

**What I changed or rejected, and why:** I recorded partial delivery without marking
FI-13 completed. Next application state and backend shared records stay separate.

**Something the AI got wrong that I had to catch:** The temporary logout probe
omitted required session headers; I corrected the probe after the valid403 response,
not the production session protection. Syntax checking caught a fixture bracket.

**One decision I can explain without AI:** Opening review is safe to automate after
fresh checks; writing an appointment still requires the patient's confirmation.

## FI-13 Step 2 delivery records — 2026-12-03

**Tool(s) used:** Codex, source/diff/link checks, Next TypeScript/Node tests,
isolated production build and real Nest/owned replica MongoDB/Chrome acceptance.

**What I asked for:** Implement Step2 while retaining the application/records split
between next and backend worktrees.

**Pre-planning:** I preserved the existing uncommitted Step1 plan/roadmap/log changes
and checked public slot state, waitlist eligibility and release-flag contracts.

**Planning:** I kept application changes on next, reused existing APIs, and recorded
shared Step2 delivery here without marking the whole FI-13 feature complete.

**Implementation process:** I marked Step2 completed locally, retaining Steps3–4 as
pending.256Nexttests/types/isolatedbuild pass. Real API/browser checks verify full/
closed/held/near dates, explicit modes, fresh consent, one ACTIVE enrollment without
booking and a separate CONFIRMED appointment, gating/outage recovery, keyboard/
390px/profile handoff. Screenshot inspected; owned fixture cleaned. No backend code
or production flags changed, no new backend test run claimed, and no active sprint.

**What I kept as-is:** Backend application/API/schema/dependencies/environment,
prior Step1 documentation changes and main checkout. No staging/commit/push/merge/deploy.

**What I changed or rejected, and why:** I recorded actual partial delivery and
verification limits; richer review and whole-journey acceptance remain unfinished.

**Something the AI got wrong that I had to catch:** Existing handoff tests caught
an omitted exact-link/review intent in the first monthly snapshot key; I corrected
that before acceptance. A temporary Chrome selector needed quotation correction.

**One decision I can explain without AI:** Waitlist eligibility must come from the
server and remain distinct from availability to book an appointment.

## FI-13 Step 3 delivery records — 2026-12-04

**Tool(s) used:** Codex, source/diff/status checks, Next TypeScript/Node tests,
isolated production build and Chrome with real Nest/owned replica MongoDB.

**What I asked for:** Deliver Step3 on next and maintain shared records on backend.

**Pre-planning:** I retained the existing uncommitted Step1–2 shared records and
traced review/profile/error/receipt contracts and backend cancellation rules.

**Planning:** I kept application work on next and backend code/API unchanged,
recording detailed review, explicit editing/confirmation and safe recovery as
partial FI-13 delivery rather than completing the whole roadmap item.

**Implementation process:** Shared plan marks Step3 completed locally and Step4
pending.266Nexttests/types/isolatedbuild and real API/Chrome verify profile-read
blocking/retry, photo/timezone/mobile summary, edit/focus, slot race, duplicate click,
returned own detail, retained original plus explicit atomic replacement, truncated
committed response with read-only recovery, and waitlist receipt/queue/link. Screenshot
inspected and fixture cleaned; zero external email. No backend code/test claim,
active sprint, production deployment or Git action.

**What I kept as-is:** Backend application/API/schema/dependencies/environment,
prior shared changes, closed sprint history and main checkout.

**What I changed or rejected, and why:** I documented actual status and evidence,
retaining whole-journey acceptance as the next step and production as unverified.

**Something the AI got wrong that I had to catch:** Source review found that the
first detailed-summary edit missed the requested visit while covering the original
comparison; I corrected it before final checks. No final runtime error identified.

**One decision I can explain without AI:** An uncertain response requires checking
the existing result, not sending another booking request.

## FI-13 Step 4 combined acceptance — 2026-12-04

Codex reran the three booking journey browser suites against the final worktrees
using built Next and Nest apps and disposable MongoDB replicas. Added fixture
checks for failed sign-in, failed session restoration and retry, Keep, delayed
duplicate confirmation and second-patient denial of an appointment receipt link.
All 266 Next tests, Next typecheck, production builds and 112 focused backend
HTTP tests passed. The calendar fixture initially assumed the next weekday was
always within 48 hours. It now uses the actual interval and the automated Next
cutoff regression passed. No application changes were needed. The shared plan
and roadmap mark FI-13 complete locally. Production rollout, live Google sign-in
and human usability observation remain unverified.

## FI-10 Step 4 — Browser demo acceptance — 2026-12-06

I asked Codex to finish classroom acceptance and record the result in the
browser demo plan and roadmap. The production Next build passed typecheck and
271 tests. Chrome verified the workflow at 1280px and 390px. A separate
production Next and real Nest run used synthetic appointments in a disposable
MongoDB replica. The existing login's Secure HttpOnly refresh cookie survived
the demo, and the account and appointment were visible again after normal
refresh. Chrome and Nest observed zero API requests during the demo, and a
digest of records from all 16 MongoDB collections matched before and after.
The first browser runner waited on dialog copy instead of the committed role
heading after reset. I had it wait for the Patient heading and rerun acceptance.
The app needed no changes. The plan and roadmap record completion locally.

## Split the root README into topic guides — 2026-12-08

I asked Codex to shorten the root README and put Quick start before Core
features. We moved setup, feature details, API examples, testing, deployment
runbooks, and project records into linked guides under `docs/`. The root README
keeps the links people need to try the app and start working with it.

I kept the detailed examples in their topic guides so readers can still find
the exact commands and API contracts. The documentation check verified 90 local
links, including anchors, and preserved all 43 fenced examples from the original
README. No application behavior changed.
