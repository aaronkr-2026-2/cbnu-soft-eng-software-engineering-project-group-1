# AI usage log

## Next.js agent instructions — 2026-10-15

**Tool(s) used:** Codex, shell source/path checks, and apply_patch.

**What I asked for:** Create instructions in `next/AGENTS.md` using `backend/AGENTS.md`.

**Pre-planning:** I started with empty Next.js instruction/log files and no application manifest. The existing frontend uses React/Vite.

**Planning:** I retained the backend's maintenance principles and adapted implementation guidance for future Next.js work, with shared planning/product records kept in their existing locations.

**Implementation process:** I added the instructions and initialized the Next.js continuity records. Source/path, current-state, and whitespace checks passed. Application tests were not run for this documentation-only task.

**What I kept as-is:** I preserved the backend instructions, existing applications, and API ownership/contracts.

**What I changed or rejected, and why:** I added server/client boundaries, private-data caching, session handling, and UI verification guidance. I avoided presenting proposed Next.js conventions or commands as existing implementation.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I kept Next.js guidance separate from existing application behavior so future work starts from verified files rather than assuming a migration already happened.

## Yarn package setup — 2026-10-15

**Tool(s) used:** Codex, apply_patch, shell/Node checks, and web browsing of official package/Yarn metadata.

**What I asked for:** Create package.json for the Next.js project and use Yarn.

**Pre-planning:** I checked the Next.js instructions and continuity records, the reference manifest and Yarn configuration, and local tooling. Yarn and Corepack are unavailable in the shell.

**Planning:** I chose a minimal Next.js/React/TypeScript manifest with pinned Yarn and the reference's node-modules linker, leaving pages and integrations for later work.

**Implementation process:** I added package/Yarn configuration and local ignores, updated Next.js instructions and both READMEs, and checked JSON, React version matching, Yarn/private fields, ignore behavior, and whitespace. No dependency installation or application build was performed; shell registry lookup did not return during the check, so version metadata was checked through browsing.

**What I kept as-is:** I preserved both existing applications, backend package management, environment files, and pre-existing root ignore changes.

**What I changed or rejected, and why:** I selected current published Next.js/React versions instead of copying the reference's older pins or unrelated dependencies. I deferred type-check/lint scripts until their configuration exists.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I pinned Yarn in the manifest so contributors use the same package manager version and keep one Yarn lockfile for this application.

## README logo — 2026-10-15

**Tool(s) used:** Codex, image viewing, apply_patch, and Python path/whitespace checks.

**What I asked for:** Use the logo in the Next.js README.

**Pre-planning:** I located and visually inspected `next/public/logo.png`.

**Planning:** I chose a centered image at a readable width using a README-relative path.

**Implementation process:** I added the logo at the top of `next/README.md` with alt text and verified the image path and whitespace. Application tests were not needed for this documentation-only edit.

**What I kept as-is:** I preserved the source logo and existing README instructions.

**What I changed or rejected, and why:** I limited the displayed width to 480 pixels so the large source image fits the README comfortably.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I used a relative image path so the logo can render in repository Markdown without running the Next.js server.

## Reference package scripts — 2026-10-15

**Tool(s) used:** Codex, apply_patch, Node assertions, and whitespace checks.

**What I asked for:** Use the dev/build/start/typecheck scripts from medi-bridge-next.

**Pre-planning:** I checked the current manifest and continuity notes; TypeScript configuration is still absent.

**Planning:** I chose to match the four reference scripts exactly and document their prerequisites.

**Implementation process:** I added `--turbo` to dev and `tsc --noEmit` as typecheck, updated the README, and verified JSON parsing and exact script equality with the reference. Application commands were not run because setup remains incomplete.

**What I kept as-is:** I preserved dependencies, Yarn configuration, and build/start commands.

**What I changed or rejected, and why:** I added the requested scripts without expanding this task into application scaffolding.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I documented the missing tsconfig so a declared typecheck command is not mistaken for verified TypeScript checking.

## Logo color variables — 2026-10-15

**Tool(s) used:** Codex, apply_patch, Python/Pillow color sampling, and declaration/whitespace checks.

**What I asked for:** Use logo blue as primary, green as secondary, and white.

**Pre-planning:** I used the inspected reference's variable naming and sampled the existing logo's opaque blue and green pixels.

**Planning:** I selected representative colors from the gradient logo and kept three reusable variables in one SCSS file.

**Implementation process:** I created `styles/variables.scss`, documented usage and pending Sass setup in the README, and recorded the palette preference in AGENTS.md. Declaration and whitespace checks passed; no compilation was run because Sass/application wiring is absent.

**What I kept as-is:** I preserved the logo, package dependencies, and existing applications.

**What I changed or rejected, and why:** I used the logo's representative colors instead of the reference project's palette.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I centralized brand colors so future stylesheet changes can update the palette in one place.

## Shared SCSS foundation — 2026-10-16

**Tool(s) used:** Codex, apply_patch, shell/Python checks, and the reference project's Sass 1.97.3 compiler.

**What I asked for:** Set up the useful styling foundation identified in medi-bridge-next.

**Pre-planning:** I checked project instructions, continuity, current files, and the reference's installed compiler. This project still has no application pages.

**Planning:** I chose shared values and derived runtime tokens, base styles, layout styles, and a feature entry point, with responsive rules kept beside their styles.

**Implementation process:** I created the SCSS import structure, minimal reset, default typography/focus, button and layout styles; added the Sass dependency declaration; and updated documentation/instructions. Full SCSS compilation using the reference compiler, generated-CSS inspection, manifest parsing, and whitespace checks passed. Project installation, Next.js compilation, and browser checks remain pending.

**What I kept as-is:** I preserved logo colors, existing applications, and package scripts.

**What I changed or rejected, and why:** I derived CSS tokens from Sass values to avoid duplicate palettes and preserved keyboard focus. Feature styles will be added as screens are built.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I kept responsive rules with each feature so a screen's styles can be understood and changed in one place.

## GraphQL operation structure — 2026-10-16

**Tool(s) used:** Codex, apply_patch, shell/Python, official Apollo documentation search, TypeScript transpilation, Nest GraphQL schema factory, and GraphQL validation.

**What I asked for:** Inspect MediBridge Next's Apollo GraphQL files and create the structure for this Next.js project.

**Pre-planning:** I inspected the reference's client/store/user/admin operations and our resolvers, DTOs, package setup, instructions, and continuity records. Our backend exposes six GraphQL operations and keeps authentication REST.

**Planning:** I kept the user query/mutation layout, added reusable selection fragments, and limited documents to implemented backend contracts.

**Implementation process:** I added three Apollo document files, declared Apollo Client 4/GraphQL/RxJS, and documented their variables/access and integration limits. All six documents passed offline validation against a source-generated backend schema; TypeScript transpilation, JSON parsing, and whitespace checks passed. Dependency installation, full app typecheck/build, and live integration remain unverified.

**What I kept as-is:** I preserved backend behavior, REST authentication, existing frontends, scripts, and styles.

**What I changed or rejected, and why:** I used our `id` argument and `BookAppointmentInput`, shared fragments to keep repeated selections consistent, and omitted unsupported admin/subscription/auth mutations and unrelated client/store features.

**Something the AI got wrong that I had to catch:** The AI's initial verification harness failed module resolution from the root, then failed to resolve source `.js` imports with an unsupported environment option. Tool output identified these; the AI corrected the working directory and registered ts-node's experimental resolver explicitly. Final validation passed (N-01).

**One decision I can explain without AI:** I matched documents to our real API so copying another project's folder pattern does not introduce operations our server cannot execute.

## Root landing page with MUI — 2026-10-16

**Tool(s) used:** Codex, Sites skill (local-only design/preview guidance), shell/Python, apply_patch, official MUI documentation, installed Next documentation, pinned Yarn, TypeScript, Webpack build, Prettier, mocked-fetch checks, curl/HTML inspection, and Chrome through computer use.

**What I asked for:** Build the proposed root MedConnect landing page using MUI.

**Pre-planning:** I inspected the existing package, styles, GraphQL documents, current backend discovery resolvers/services, continuity, and the reference Pages Router app/document.

**Planning:** I kept the Pages Router convention, composed the root page from feature components, reused existing public queries through a small fetch helper, and left authentication/booking visibly upcoming. MUI and Sass share runtime color tokens.

**Implementation process:** I added the root/app/document, MUI theme/Emotion SSR integration, responsive landing page, clinic search/doctor dialog with loading/empty/error/retry states, cancellable timed public-query helper, TypeScript config, env example, dependencies/lockfile, and documentation. Yarn install/immutable-lock verification, final typecheck/Webpack builds, seven mocked query checks, HTTP/SSR HTML checks passed. Desktop and 400px layouts were inspected. Successful real backend data integration and menu interactions remain unverified.

**What I kept as-is:** I preserved the existing logo/palette, backend behavior, REST authentication, original Vite frontend, and existing GraphQL contracts.

**What I changed or rejected, and why:** I switched dev/build to Webpack after Turbopack failed local compiler-port access and produced an Emotion cache hydration mismatch. I used native CSS colors instead of unsupported ICSS exports, shipped no mock clinic records, and labeled the sample appointment and upcoming flows clearly.

**Something the AI got wrong that I had to catch:** Tool output caught the AI's unsupported ICSS export assumption, package-command working directory, and an immutable-install mode flag typo; browser/HTML review caught the Turbopack Emotion hydration mismatch. The AI corrected these; N-02/N-03 document the causes and final verification. An initial typecheck before Next generated its type declarations also failed; final checks passed.

**One decision I can explain without AI:** I kept public discovery separate from authentication so the landing page can help visitors explore clinics without storing tokens or pretending booking is ready.

## Combined sign-in and patient signup — 2026-10-16

**Tool(s) used:** Codex, shell/Python, apply_patch, installed Next documentation, Prettier, pinned Yarn type/build checks, temporary mocked auth/session harness and local API fixture, curl, and Chrome computer use.

**What I asked for:** Implement one auth page with in-place sign-in/signup forms, eye controls, disabled Google space for later OAuth, and low Git churn.

**Pre-planning:** I inspected current instructions/state, the reference login route, Nest DTOs/controllers/token issuance/refresh, and existing MUI/styles/public transport. No auth store existed; local `.env.example` was absent.

**Planning:** I reused the current router/theme, kept auth components and REST transport focused, and chose a temporary in-memory session without refresh-token storage. I isolated the disabled Google component and added no OAuth dependencies.

**Implementation process:** I added `/auth`, password and Google components, validation and safe REST submissions, local session expiry/sign-out, auth SCSS, landing links/copy, and documentation. Typecheck/build and 15 mocked checks passed. Chrome verified field switching/eyes/validation, desktop/mobile rendering, and login/signup/home/sign-out using a temporary local fixture. No real accounts or OAuth calls were made.

**What I kept as-is:** I preserved backend contracts, existing public GraphQL discovery, shared branding/theme, package dependencies/lockfile, and environment values.

**What I changed or rejected, and why:** I used USER-only signup and kept Google disabled. I did not add persistent storage, refresh loops, or a new auth server; those would expand the current scope. I removed the stale README env-example copy step instead of recreating a removed file.

**Something the AI got wrong that I had to catch:** Browser automation exposed a maximum-update-depth error while entering signup fields. The AI added equality guards to field/error updates; keyboard retest and fixture signup passed, but the original trigger was not isolated (N-04). Tool output also caught a mock-harness rerun from the wrong working directory; the AI reran it successfully in next/.

**One decision I can explain without AI:** I kept OAuth in a separate disabled component so adding Google's real flow later does not require rewriting the email/password form.

## Google Identity Services sign-in — 2026-10-16

**Tool(s) used:** Codex, shell/Python, apply_patch, official Google documentation, Prettier, pinned Yarn type/build checks, mocked transport/SDK/lifecycle harnesses, local nonce fixture, curl, and Chrome computer-use attempts.

**What I asked for:** Add Google auth to the existing sign-in/signup page.

**Pre-planning:** I inspected nonce creation/verification, cookie settings, CORS, auth responses, the isolated Google component, current session behavior, and Google's current button API. The backend Web client ID existed; the public frontend setting did not.

**Planning:** I used Google's official popup button and the existing ID-token backend flow, reused the session completion path, and avoided dependencies or new routes. Both Google requests include the nonce cookie; email/password requests continue to omit cookies.

**Implementation process:** I added the SDK loader, nonce preparation, credential exchange, recovery/expiry and callback guards, shared form locks, responsive styles, and configuration/documentation. I added only the matching public client ID to ignored next/.env. Typecheck/build, 16 Google-specific mocked checks, 15 existing auth/session checks, and HTTP preview passed. Reliable Chrome page inspection and live Google/Nest completion remain unverified.

**What I kept as-is:** I preserved backend verification and account rules, REST/GraphQL contracts, password forms, dependencies, lockfile, and temporary in-memory sessions.

**What I changed or rejected, and why:** I send Google's credential only to the backend and start a session from the returned MedConnect token. I avoid One Tap, automatic account selection, silent callback retries, account linking, and token persistence beyond the current scope.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. An edit patch needed updated context before applying; no partial edit was applied. Chrome's unavailable page-capture surface limited visual verification and was not treated as an application failure.

**One decision I can explain without AI:** I include credentials on both Google endpoints because the server compares Google's nonce claim with its HttpOnly browser-binding cookie before creating a MedConnect session.

## Frontend end-of-week sprint instructions — 2026-10-16

**Tool(s) used:** Codex, shell/Python, apply_patch, source/path and whitespace checks.

**What I asked for:** Save the reusable Next.js end-of-week sprint prompt in AGENTS.md, following the backend example.

**Pre-planning:** I reviewed the Next.js instructions and continuity logs and the backend sprint workflow. The frontend instructions still routed sprint records into backend/.

**Planning:** I kept frontend sprint records under next/, preserved backend history, and deferred the first sprint file until the requested end-of-week review.

**Implementation process:** I saved the prompt, corrected conflicting sprint routing, and updated session context. Instruction consistency, source paths, whitespace, and absence of frontend sprint files passed checks. Application tests were not run for this documentation-only change.

**What I kept as-is:** I preserved application code, backend instructions, existing sprint history, and README links until a frontend sprint file exists.

**What I changed or rejected, and why:** I replaced backend-only routing and required explicit dates and evidence-based reporting so frontend reviews can stand on their own without duplicating backend delivery claims.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I keep frontend sprint records beside the frontend and reference backend records for shared dependencies.

## Next.js architecture and product review prompts — 2026-10-17

**Tool(s) used:** Codex, shell/Python, apply_patch, source/path and whitespace checks.

**What I asked for:** Add backend-style architecture and product prompts for Next.js, using separate -next.md files in the existing documentation folders.

**Pre-planning:** I inspected both instruction files and the existing architecture, personas, and gap-map records. The repository uses docs/, and the frontend instructions previously required shared product records only.

**Planning:** I adapted the backend review requirements to frontend boundaries and user flows, preserving shared grounding and IDs while defining separate Next.js output paths.

**Implementation process:** I added reusable architecture/product prompts, corrected conflicting routing, and updated session context. Backend-workflow comparison, folder references, prompt coverage, deferred-file behavior, and whitespace checks passed. No application tests were run for this instruction-only change.

**What I kept as-is:** I preserved application code, existing documentation, backend instructions, sprint alignment, and unrelated changes.

**What I changed or rejected, and why:** I defined -next.md outputs and separate frontend feature IDs while reusing persona/story IDs, so frontend evidence can be reviewed without overwriting backend records. I deferred actual review files until requested.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I keep frontend documentation in the existing docs/ folders with clear suffixes so the two implementations remain easy to compare.

## Reusable clinic card — 2026-10-17

**Tool(s) used:** Codex, shell/Python, apply_patch, Yarn, local HTTP preview, and computer-use browser discovery.

**What I asked for:** Create the clinic card first so the clinics page can use it later.

**Pre-planning:** I reviewed the Next instructions, session context, lessons index, API fields, MUI setup, shared styles, installed Next guidance, and the reference project's ProductCard.

**Planning:** I kept the card independent of API calls and routing, used existing member fields, and deferred ratings to the backend.

**Implementation process:** I created the MUI card and shared SCSS, added memberImage to the public TypeScript type, and documented usage. Yarn typecheck and production build passed. A temporary three-card preview returned HTTP 200 with expected card/fallback/action markup; I removed it afterward. Browser inventory was empty, so visual and interaction checks remain unverified.

**What I kept as-is:** I preserved the landing directory, backend, routes, dependencies, and existing log edits.

**What I changed or rejected, and why:** I used a missing/broken-image placeholder, explicit address fallback, and empty stars labeled “Ratings coming soon” rather than inventing ratings. The optional doctor callback lets the future page control behavior.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I pass clinic data into the card so multiple screens can reuse it without triggering duplicate API requests.

## Default clinic fallback image — 2026-10-17

**Tool(s) used:** Codex, shell/Python, apply_patch, Yarn TypeScript and Sass checks.

**What I asked for:** Use the existing defaultClinic.png in public/images/clinics for the clinic-card fallback.

**Pre-planning:** I checked the card, styles, session context, and exact asset path.

**Planning:** I used the public URL for both missing and failed clinic images and removed the replaced icon placeholder.

**Implementation process:** I updated CardMedia source selection and alt text, removed unused styles, and updated README guidance. Asset existence, Yarn typecheck, Sass compilation, and whitespace checks passed. Browser checks were not run; browser access was unavailable during the preceding task.

**What I kept as-is:** I preserved the supplied image, other card fields, API calls, and routes.

**What I changed or rejected, and why:** I replaced the icon with the supplied default image and disabled error handling once the fallback is displayed to avoid repeated fallback attempts.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Files under public are referenced from the site root, so the image URL is /images/clinics/defaultClinic.png.

## Clinics page — 2026-10-17

**Tool(s) used:** Codex, shell/Python, apply_patch, Yarn, temporary Node/React rendering harness, production HTTP checks, and browser discovery.

**What I asked for:** Develop the clinics page using the clinic card.

**Pre-planning:** I reviewed the Next instructions/session context, existing directory, API hook/query behavior, shared styles, router documentation, and the reference project's clinics route.

**Planning:** I reused the existing public API flow and doctor dialog, shared the current navigation/footer, and kept backend ratings/pagination pending while making the 100-record cap visible.

**Implementation process:** I added /clinics, its feature component and responsive styles, extracted shared header/footer and doctor dialog, and connected navigation. Typecheck/build, eight mocked rendering scenarios, and production HTTP checks for the page, homepage links, and default image passed. Browser discovery returned no browsers, so visual/interaction and live backend integration checks remain unverified. I stopped the preview server and updated both READMEs.

**What I kept as-is:** I preserved backend queries, authentication/session behavior, the landing directory, existing card fallbacks, and dependencies.

**What I changed or rejected, and why:** I made name/address search apply to returned clinics and showed a notice at 100 results instead of claiming the API provides unlimited records. Shared components keep navigation and doctor previews consistent.

**Something the AI got wrong that I had to catch:** The AI's source review caught duplicate component props and an invalid anchor prop introduced by its extraction script; it corrected them before successful typecheck/build. An initial HTTP-check assertion also assumed a title tag without Next-generated attributes; parsing the tag fixed the harness. No owner correction was recorded.

**One decision I can explain without AI:** I keep public API fetching in the existing hook and helper while the page handles search and layout, so the card stays reusable.

## Reusable doctor card — 2026-10-17

**Tool(s) used:** Codex, shell/Python, apply_patch, Yarn, and a temporary in-memory React server-render smoke check.

**What I asked for:** Create the doctor card first and leave the doctors page for later.

**Pre-planning:** I reviewed Next instructions and continuity, current clinic-card/API fields and styles, available default images, installed Next public-file guidance, and the reference DoctorCard.

**Planning:** I followed the clinic-card presentation pattern, used existing doctor fields and defaultUser.svg, and left fetching/navigation with future callers.

**Implementation process:** I added DoctorCard, globally loaded scoped SCSS, and README usage. Typecheck and production build passed. Server rendering passed for populated/minimal doctor data, name precedence, specialization formatting, fallback image, and optional-action markup. Browser visuals, image-error transitions, and callback interactions remain unverified; preceding browser discovery was empty.

**What I kept as-is:** I preserved existing routes, the doctor dialog, backend/API contracts, dependencies, and image assets.

**What I changed or rejected, and why:** I used the doctor's full name or nickname instead of the clinic-oriented name helper, accepted clinic name as caller context, and kept ratings as a labeled placeholder. I included an optional profile callback without inventing a destination route.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I keep API requests out of the card so the future doctors page and other screens can supply data without duplicate fetches.

## Doctors page and public directory query — 2026-10-17

**Tool(s) used:** Codex, shell/Python, apply_patch, Yarn, npm/Nest/Jest, temporary React/transport/schema harnesses, and local production HTTP checks.

**What I asked for:** Create the doctors page using the existing doctor card.

**Pre-planning:** I traced the shared layout, card, hook and fetch helper through GraphQL member resolver/service and checked both projects' instructions, continuity/lessons, manifests and reference doctor-list implementations. Only clinic-specific doctor discovery existed.

**Planning:** I added a dedicated public getDoctors query following current member discovery conventions and reused the existing frontend transport with an explicit doctors mode. I kept backend pagination, ratings and profile routes pending.

**Implementation process:** I added /doctors and its responsive styles, name/nickname/specialization search and request states, shared navigation links, getDoctors resolver/service/query, and two backend eligibility/projection/cap tests. Backend build and 13 focused mocked-persistence GraphQL tests passed after sandbox loopback escalation. Next typecheck/build, eight mocked rendering scenarios, five mocked transport scenarios, all seven operations against the source-generated schema, and production HTTP page/navigation/asset checks passed. Browser visual/interaction and live database checks remain unverified. Documentation and continuity were updated; preview stopped.

**What I kept as-is:** I preserved existing clinic queries and caller behavior, authentication, public-field allowlists, data ownership, the doctor dialog, and card image/rating fallbacks.

**What I changed or rejected, and why:** I used one global doctor query rather than requesting each clinic's doctors. I displayed the 100-result limitation, omitted unpopulated clinic names, and supplied no profile action without an implemented destination.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. The sandbox listener restriction was resolved with an authorized escalated test run and was not treated as an application defect.

**One decision I can explain without AI:** I enforce approved, active doctor visibility in Nest so public clients receive the same filtered directory regardless of how they render it.

## Root README logo — 2026-10-18

**Tool(s) used:** Codex, shell/Python checks, and apply_patch.

**What I asked for:** Add the project logo shown in the Next.js README to the root README.

**Pre-planning:** I checked the existing README logo markup, source asset, repository state, and Next.js documentation instructions.

**Planning:** I reused the centered 480px presentation with a path relative to the root README.

**Implementation process:** I added the image to `README.md` and updated the continuity records. Markup comparison, image-path existence, PNG signature, and whitespace checks passed. Application tests were not run for this documentation-only change.

**What I kept as-is:** I preserved the existing logo asset, Next.js README, and application code.

**What I changed or rejected, and why:** I changed the image path to `next/public/logo.png` so it resolves from the repository root.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I reused the existing image instead of duplicating it so both READMEs share the same logo.

## Inline My Page profile editing — 2026-10-19

**Tool(s) used:** Codex, local source inspection, TypeScript, Next.js Webpack build, Node test runner, Nest GraphQL schema factory, and Chrome computer use.

**What I asked for:** Recheck the newly added backend profile support and implement the proposed My Page flow if compatible.

**Pre-planning:** I verified the backend branch's guarded myProfile, MemberSelf contact fields/canChangePassword, updateMember password/session rules, and authenticated multipart imageUploader. The Next branch's backend copy remains older. MediBridge PersonalInfo supplied the inline draft/edit interaction pattern.

**Planning:** I kept the existing Pages Router, MUI styles, memory-only sessions, and fetch transport. Private profile documents stay separate from public member discovery. Password verification remains in Nest; images upload only on Save.

**Implementation process:** I added /mypage, profile UI/form validation, private GraphQL documents and transport, desktop/mobile navigation, optional password controls, session-display updates, and a password-change sign-in notice. Save sends changed fields; Cancel resets drafts/passwords/images. Added ten focused tests and updated both READMEs. Typecheck and production builds passed, including a final build without fixture API settings. All three operations validated against the backend source-generated schema. Chrome with a disposable local fixture confirmed read-only/edit states, save with empty passwords, cancellation, bottom image controls, and reload sign-out. Fixture/preview servers were stopped and the temporary dependency symlink removed. Live Nest/database/storage, password-change browser submission, and mobile interaction remain unverified. No frontend sprint covers this date; no sprint was invented.

**What I kept as-is:** Backend/frontend source, API ownership, public profile projections, Google sign-in, and session persistence/refresh scope. No dependencies, commits, or deployment were added.

**What I changed or rejected, and why:** I used the backend's three password fields rather than MediBridge's separate login verification and password mutation shape. I added !/next/ to the Next worktree's root .gitignore because a shared local Git exclude hid all new Next source files; specific local-context/dependency ignores remain effective.

**Something the AI got wrong that I had to catch:** TypeScript caught a missing JSX brace in the initial Avatar slotProps; it was fixed before verification. An older reference formatter could not parse the pre-existing satisfies expression in AuthPage; that file was left with its existing formatting. Initial checks from the repository root and sandbox-local server binding failed; checks were rerun from the package and previews ran with approved escalation.

**One decision I can explain without AI:** I load private contact details through authenticated myProfile instead of adding them to public getMember, so the profile screen can edit account details without exposing them through discovery queries.

## Step 9 patient booking and waitlist journeys — 2026-10-31

**Tool(s) used:** Codex, shell/Python, TypeScript/Yarn, Prettier, Node tests, actual Nest API with disposable MongoDB replica set, GraphQL schema validation, and Chrome computer use.

**What I asked for:** Start Step 9 in the Next.js frontend after completing backend portions. Leave commits and pushes to me and provide the commit message at the end of the step.

**Pre-planning:** I inspected the Next worktree instructions, session records, installed Pages Router/MUI stack and guides, MediBridge booking reference, and the backend booking/session/ownership contracts. Backend and Vite folders remained protected from writes.

**Planning:** I reused the existing layout and palette, kept business rules in Nest, added private client-side care screens, and introduced a same-origin session bridge to keep refresh tokens out of JavaScript. Replacements use one server mutation; ambiguous responses require reads rather than automatic replay.

**Implementation process:** I added booking/appointment/waitlist routes, review and consent dialogs, private pagination/details, cancellation/withdrawal, four replacement directions, stale preflight, conflict Keep/Replace choices, and lost-response reconciliation. Persistent sessions integrate auth/Google transport with HttpOnly refresh cookies and memory access tokens. Public discovery now uses actual getDoctors/getMember contracts; links/copy and README/architecture were updated. All 26 focused Node tests, typecheck, production build and 18 real-schema operation validations passed. Chrome with real Nest/disposable MongoDB covered all four replacements, both conflict choices, competing-target original preservation, booking, cutoff, details/withdrawal, reload refresh/signout and mobile/keyboard booking. A fault proxy dropped committed booking/cancel responses; owned reads recovered both without replay. Final production build excludes fixture URLs; temporary processes/dependency symlink were removed. No frontend sprint covers this date.

**What I kept as-is:** I preserved backend/frontend source, server-derived identity, transaction/conflict rules, feature flags and closed promotion gate, profile editing, and existing router/theme. No dependency versions, application database, deployment, staging, commit or push changed.

**What I changed or rejected, and why:** I derived clinics from the public approved-doctor list because the current backend does not expose the older directory operations. I display that 100-doctor limitation. I kept unresolved network outcomes blocked locally and offered owned reads/My Care. Sign-out clears browser state/cookies; I do not claim server-session revocation. Real Google, production TLS/proxy/multi-instance, natural token expiry and live profile storage/password checks remain unverified.

**Something the AI got wrong that I had to catch:** TypeScript caught initial MUI href and Web Locks typing mistakes. The live API caught inherited getClinics/getClinicDoctors assumptions; browser testing caught a loading flag left active after replacement. The AI corrected them before final verification; I did not report that I personally caught those errors.

**One decision I can explain without AI:** I submit replacement as one backend operation so a failed destination keeps the original commitment; the UI never cancels first and then tries to join a waitlist.

## Visual booking date calendar — 2026-10-31

**Tool(s) used:** Codex, shell/Python, MediBridge source inspection, Prettier, Yarn/TypeScript/Next build, Node tests, and Chrome computer use with a synthetic local API fixture.

**What I asked for:** Adapt MediBridge Next's visual calendar to this booking screen.

**Pre-planning:** I inspected CalendarContent.tsx and its SCSS, the existing native date field and slot effects, Next instructions/continuity, and installed Pages Router documentation. Existing Step 9 changes were still uncommitted and were preserved.

**Planning:** I reused the month navigation and seven-column calendar pattern, with our colors, accessible buttons/keyboard navigation, clinic-local date boundaries, and existing available/occupied slot handling. I kept server scheduling rules and did not assume weekends are closed.

**Implementation process:** I added BookingCalendar, date-only arithmetic helpers, responsive styles, and three focused leap-year/month/year/day-boundary tests. The selected date feeds the existing slot fetch and clears the previous time. Typecheck, all 29 Node tests, production build without fixture API URLs, and whitespace checks passed. Chrome with synthetic data verified disabled past dates, keyboard month-boundary selection, retained date during month navigation, weekend selection, time reset, correct waitlist review date, and 390px layout. I updated both READMEs, the architecture note and session log, stopped the preview, and removed temporary fixtures/dependency symlink. I did not repeat live Nest/database acceptance or claim new deployed verification.

**What I kept as-is:** I preserved booking/waitlist transports, consent, atomic replacement, session handling, backend/frontend files and existing uncommitted work. No dependencies, staging, commits or pushes were added.

**What I changed or rejected, and why:** I adapted the reference presentation rather than its browser-local date arithmetic, clickable divs, weekend closure assumption or different slot API.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** I keep calendar days as clinic-local YYYY-MM-DD values and let the backend return actual appointment instants, so browser timezone and daylight-saving changes cannot shift the chosen day.

## Step 10 clinic/doctor workspace and live calendar — 2026-10-31

**Tool(s) used:** Codex, local/reference source inspection, shell/Python, Yarn/TypeScript/Prettier/Next build, Node tests, real Nest services with disposable MongoDB replica set, GraphQL schema validation, and Chrome computer use.

**What I asked for:** Implement Step10 in Next.js after Step9. Leave commits/pushes to me and supply a branch-scoped commit message.

**Pre-planning:** I checked clean next HEAD 284a116, current instructions/continuity/lessons, MediBridge role-aware workspace organization, installed Pages Router guides, actual guarded calendar/schedule/member/staff-booking/outcome contracts, and snapshot/release constraints. Backend/Vite folders remained protected.

**Planning:** I used the implemented authorized revision-polling API instead of assuming SSE/WebSocket hosting. I buffered complete consistent snapshots and kept date math in the clinic timezone. I kept saved-hours forms explicit replacement drafts because no saved-schedule read API exists, with acknowledgement/review and no mutation replay.

**Implementation process:** I added /workspace with clinic day/seven-day calendars, doctor filtering/fresh details, self-scoped doctor views, pending affiliation review, weekly/date schedule replacement and effective-slot preview, existing-patient phone/walk-in booking, cancellation and final-outcome controls. The polling hook pauses/resyncs, marks stale state and backs off; paginated reads restart on revision conflicts and publish deduplicated complete snapshots. Reviews check source state and reconcile ambiguous appointment/affiliation responses through owned reads. Navigation/auth return and profile clinicId selection were integrated. All41 Node tests, typecheck, final production build without fixture URLs,26 real-schema operations and documentation/private-shell/whitespace checks passed. Real Nest/disposable MongoDB Chrome checks verified staff/doctor flows, patient denial, mobile/keyboard details, lost phone response recovery and automatic recovery after a proxy outage with online/promoted records once each. The real frontend loader also restarted after a committed later-page change and returned150 unique records. Foreign-clinic reads exposed none and a foreign-doctor query was forbidden. Promotion ran only through a fixture-local worker enable hook, with the real gate unchanged. Preview/fixture processes and dependency symlink were removed. No frontend sprint covers this date.

**What I kept as-is:** I preserved backend/Vite source, API ownership, current feature/release gates, session security, patient booking/replacement/waitlist flows and the visual calendar. No dependencies, application database/configuration, provider/account traffic, deployment, staging, commit or push changed.

**What I changed or rejected, and why:** I avoided partial calendar-page rendering and blind mutation retries. I used complete schedule drafts and recorded the saved-hours read limitation rather than claiming blank fields were current configuration. Doctor/clinic registration UI and Step11 notifications/Step12 rollout remain separate. Production load/proxy/concurrency and full OS-offline behavior were not tested; outage checks used a controlled local proxy.

**Something the AI got wrong that I had to catch:** The actual API rejected the AI's disposable historical outcome fixture because it omitted the active-commitment ledger. The AI corrected that fixture and reran completion successfully; this was not a frontend defect or a mistake I personally reported. No backend source was changed to accommodate the fixture.

**One decision I can explain without AI:** I bind all calendar pages to one server revision and discard the partial result if it changes, so reconnecting or concurrent bookings cannot combine different snapshots into a misleading calendar.

## Step 11 patient notification center and current-target delivery — 2026-11-01

**Tool(s) used:** Codex, local/reference source inspection, shell/Python, Yarn/TypeScript/Prettier/Next build, Node tests, actual Nest/MongoDB disposable fixture, GraphQL schema validation, and Chrome computer use.

**What I asked for:** Implement Step11 in Next.js, with commits/pushes left to me and a branch-scoped commit message at the end.

**Pre-planning:** I checked clean next HEAD833a19e, local instructions/continuity/lessons, installed client-fetch guidance, MediBridge source (no equivalent notification center found), and actual owned list/detail/context/read contracts and real notification/promotion/lifecycle workers. IN_APP is the configured channel; backend/Vite files remained protected.

**Planning:** I separated historical notices from current server context, made read state explicit, and reused the private no-store/session transport. I planned exact-target links that reread slots/commitments, no booking or mark-read on open, no automatic mutation retries, and delivery/replay/stale-alert acceptance using disposable real services.

**Implementation process:** I added /notifications, neutral titles, unread filters/count, bounded paginated history, visible/online polling, current appointment/waitlist/slot details and ambiguous read reconciliation. Patient navigation/auth return, owned detail query links and exact specialty/time booking prefill were integrated. All50 Node tests, typecheck, final production build without fixture URLs,30 real-schema operations, links/private-shell/whitespace checks passed. Chrome with real Nest/disposable MongoDB verified real promotion→failed delivery→retry→patient inbox, replay preserving one booking/notice/read marker, occupied late alerts without occupant identity, canceled booking context, explicit/lost read responses, unread filtering, exact manual booking and fulfilled/current-target links, 390px/keyboard, controlled read-outage suppression/recovery, foreign denial and sign-out clearing. Historical queues had paired ledgers. Fixtures/preview and temporary dependency symlink were removed; no frontend sprint covers this date.

**What I kept as-is:** I preserved backend/Vite source, server-derived identity and ownership, existing booking/replacement/session/workspace behavior, configured IN_APP channel, production flags and the hard promotion gate. No dependencies, application data/configuration, provider traffic, deployment, staging, commit or push changed.

**What I changed or rejected, and why:** I used fresh notificationContext instead of treating alert text as current booking/free-slot proof. Mark-read stays explicit, and filters do not change delivery. The current hard gate still requires a separate Step12 source/configuration/rollout decision; local browser verification did not silently activate it. Production/proxy/load, full OS-offline and real Google/profile storage/password checks remain unverified.

**Something the AI got wrong that I had to catch:** The AI initially started a production build while the dev preview was still running. The AI noticed that shared-artifact workflow issue, stopped the preview and reran the final build independently; no application failure was observed, and I did not personally report this mistake. No new product defect was identified.

**One decision I can explain without AI:** I check the notice's current target before displaying confirmation or opening booking, because an old alert can arrive after cancellation or after someone else takes the slot.

## Step12 local integration acceptance documentation — 2026-11-01

**Tool(s) used:** Codex, shell, Yarn/TypeScript/Node tests, Chrome computer use, real Nest/MongoDB local runtime.

**What I asked for:** Finish booking Step12 after confirming Google OAuth signup succeeds.

**Pre-planning:** I reviewed the actual booking checklist, delivered UI and verification limits; backend recovery and activation work belongs to its own worktree.

**Planning:** Recheck frontend build/tests, run a normal-worker patient-to-clinic browser pilot and record local acceptance separately from staging/production release.

**Implementation process:** Updated root/Next READMEs and architecture-next; no frontend feature code changed. Typecheck,50 tests and production build passed with preview stopped during build. Chrome verified patient enrollment, clinic UI cancellation, automatic Waitlist appointment appearing through calendar polling, patient notice/current confirmed appointment and explicit read. Backend corrections/checks are recorded in the backend branch.

**What I kept as-is:** Existing Next feature screens, OAuth/session flow, manual commits/pushes and production settings.

**What I changed or rejected, and why:** I replaced pending local-acceptance wording with verified results while retaining staging/production/load/external-provider limitations. The owner confirmed OAuth signup; the agent did not complete a personal Google login.

**Something the AI got wrong that I had to catch:** Browser verification found the backend still reported automatic booking paused despite the enabled worker. Codex corrected that backend response and added an integration regression; no frontend workaround was added.

**One decision I can explain without AI:** The clinic calendar and patient notice must agree on the real committed appointment, so the pilot checks both roles using the normal backend workers.

## OAuth-fix Step5: username presentation and validation — 2026-11-01

**Tool(s) used:** Codex, source/Git and installed Next/MUI documentation inspection, apply_patch, Yarn/TypeScript/Node tests, an isolated Next production build and native Chrome computer use.

**What I asked for:** Implement frontend Step5 in the next worktree; I handle staging, commits and pushes manually.

**Pre-planning:** Backend Steps1–4 were integrated at clean HEADb1904c6. Signup/profile still said Nickname and accepted2–40 characters; username fallbacks had no display prefix. The existing frontend/backend demo was running and needed to remain online.

**Planning:** Share client username rules and one fixed-prefix field between signup/My Page. Preserve raw memberNick payloads, capitalization and distinct full names. Keep availability checks and conflict forwarding in Step6. Build a separate snapshot to avoid writing into the active dev .next output.

**Implementation process:** Added username helper/field, updated form labels/validation and display/search fallbacks, and added four meaningful rule/profile tests. Typecheck,54 Node tests and the isolated snapshot production build passed. Native Chrome checked signup short/typed-@ errors, deletion leaving @, allowed symbols, Unicode full name, case-only profile editing and390px layout with a synthetic API. Captured signup/profile payloads excluded @. The browser access host was unavailable, so native Chrome controls were used. Restored device settings, signed out/closed the test tab and stopped temporary servers; original frontend/API remained HTTP200. Updated architecture-next and local plan/session records; READMEs needed no change. No backend/Vite edits, application data, provider traffic, migration, staging, commit or push; no sprint covers November1.

**What I kept as-is:** Internal memberNick field, unprefixed drafts/session/API values, case-preserving requests, separate Unicode full names, email-based login, existing server authority and manual Git workflow.

**What I changed or rejected, and why:** I used a non-editable input adornment rather than adding @ to stored text. Fallback usernames display as handles, while real full/clinic names retain their original form. The UI does not claim a username is available before Step6.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. Native typing dropped non-ASCII/numeric characters during verification; using clipboard paste and checking the resulting field value resolved the tooling behavior.

**One decision I can explain without AI:** The @ belongs to presentation, so users cannot delete it from the field and the backend still receives exactly the username text.

## Disable weekend booking dates — 2026-11-01

**Tool(s) used:** Codex, TypeScript, Node tests, isolated Next production build, native Chrome.

**What I asked for:** Treat weekends as non-working days in the Next worktree, separately from backend changes.

**Pre-planning:** Patient/staff forms share BookingCalendar; clinic schedule drafts also allowed weekend hours. Dates are already clinic-local strings.

**Planning:** Disable weekends, skip them during keyboard navigation, default new searches to a weekday, and block weekend hours drafts while preserving history access.

**Implementation process:** Updated shared date helpers/calendar, patient/staff loading guards and weekday defaults, weekly schedule options and custom-override validation. Exact weekend links retain their target date and show the closure instead of silently choosing another slot. Corrected the existing README statements. Typecheck and56 tests passed; an isolated source snapshot production build passed. Native Chrome verified disabled Saturday/Sunday and Friday→Monday / Monday→Friday keyboard selection using the real calendar component on a temporary harness page. Screenshot: /private/tmp/medconnect-weekend-calendar.png. Closed the test tab and stopped the owned preview.

**What I kept as-is:** Backend/Vite files, existing appointment history, credentials/configuration, API contracts and manual Git workflow. No application database writes or server restart.

**What I changed or rejected, and why:** Weekend custom hours cannot be submitted; closure/clearing remain valid. Backend enforcement remains authoritative. Browser verification covered the isolated calendar component, not a newly restarted combined application stack.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Keep calendar calculations date-only so the browser timezone cannot change which clinic dates count as weekends.

## Inline username availability checks — 2026-11-02

**Tool(s) used:** Codex, TypeScript, Node tests, isolated Next production builds, native Chrome and a synthetic HTTP API.

**What I asked for:** Implement OAuth-fix Step6 in the Next worktree; I handle commits/pushes manually.

**Pre-planning:** Existing username fields had fixed @ prefixes and validation; availability APIs and save-conflict markers were already implemented in the backend.

**Planning:** Share a per-form check controller and field UI, invalidate checks on every username edit, discard late results and preserve only allowlisted conflict metadata through existing transports.

**Implementation process:** Added public/owner availability reads, Check/Checking/Available/taken/error states, submission checks for new/changed usernames and inline conflict recovery. Unchanged profile usernames allow unrelated saves. Updated architecture and the ignored plan/session records; READMEs and backend/Vite source remain unchanged. Typecheck and65 tests passed, including stale-response and error sanitization checks. Final isolated production build passed. Native Chrome with a synthetic API verified signup states/conflict preservation/recovery, profile unrelated saves, authenticated checks, keyboard activation, conflict focus, green tick and a successful username save. Captured requests contain unprefixed values and no unnecessary profile fields. Complete updated-backend/Google/mobile acceptance remains Step7.

**What I kept as-is:** Server uniqueness enforcement, email sign-in, profile draft values, real accounts/database/configuration and separate worktree boundaries. No staging, commit, push or deployment.

**What I changed or rejected, and why:** Checks are advisory; a save-time conflict invalidates Available and preserves the rest of the form. Never expose arbitrary backend messages through the auth bridge.

**Something the AI got wrong that I had to catch:** Browser verification caught focus attempted while inputs were disabled and a profile paragraph style overriding green Available. Both were corrected and rechecked before delivery; the typecheck also caught an unavailable icon import, replaced with installed CheckRounded. I did not identify these as owner-reported errors.

**One decision I can explain without AI:** A previous Available result must be discarded after any edit because it describes an earlier input and never reserves a username.

## Matching Next Sprint03–05 reviews — 2026-11-02

**Tool(s) used:** Codex, Git history/diffs, current source and session/log inspection, Python document/link checks.

**What I asked for:** Prepare Next sprint files; I then requested matching backend Sprint03–05 records as well, keeping each stack in its own worktree.

**Pre-planning:** Backend Sprint02 ended October15 and no later calendar existed. I checked actual Next commits and verification records; no dated Next delivery was identified for October23–29.

**Planning:** Match October16–22, October23–29 and October30–November5 across the two stacks. Treat03/04 as retrospective records and05 as in progress throughNovember2, with provisional continuation estimates and stable backlog IDs.

**Implementation process:** Created SPRINT_03.md through SPRINT_05.md with source/commit evidence, checks/limits, prioritized continuation, top-item acceptance/dependencies and proposed tasks/check-ins. Sprint04 explicitly records its evidence gap. Added concise README record links and updated ignored current-sprint/session instructions. Verified six matching files, status/backlog structure,65 links/source paths, whitespace and preserved backend01/02. No application tests were run for this documentation-only task.

**What I kept as-is:** Application code/dependencies, backend/Vite files in this worktree, closed records, runtime/configuration/data and manual Git workflow. Backend documents were written only in the backend worktree.

**What I changed or rejected, and why:** I separated fixture checks from successful local integration, current automated-Google acceptance from fresh live-provider verification, and implementation from deployment. Missing historical delivery, actual hours and original sprint agreements are not invented.

**Something the AI got wrong that I had to catch:** No substantive AI error identified during this task. Initial read-only path lookups were corrected before writing the records.

**One decision I can explain without AI:** Record an evidence gap for a quiet week rather than backdate the later booking screens into it.

## URL-driven doctor search and autocomplete — 2026-11-05

**Tool(s) used:** Codex, Git/source inspection, installed Next documentation, MediBridge reference inspection, apply_patch, Prettier, Yarn/TypeScript/Node tests/Next build, temporary Node fixtures, normal compiled Nest, disposable MongoDB and native Chrome/Safari control.

**What I asked for:** Implement directory search Step4 in the Next worktree; commits remain manual.

**Pre-planning:** Verified clean next8527abb and delivered backend search/suggestion contracts. Doctor screen locally filtered capped public results; other discovery flows still rely on that transport. Read worktree rules/current logs/lessons, installed Pages Router guides and MediBridge DoctorsList before implementation. Backend/Vite folders are protected from writes.

**Planning:** Add public GraphQL documents/adapters, shared URL parsing/navigation and result/suggestion hooks, then replace only the doctor screen's discovery path. Use URL state for committed filters/page and local draft typing; keep independent request/error states and preserve existing card booking links.

**Implementation process:** Added city/specialty/sort controls,12-result pagination/totals,loading/error/retry/empty/clear states and MUI9 free-text autocomplete. Drafts debounce300ms with replace history; deliberate actions push; filter/name/sort changes reset page. Router transitions cancel pending typing, preserve new own-route drafts and restore URL state. Shared abort guards ignore late success/failure and displayed data is request-keyed. Typecheck,81 tests (16 new) and final isolated production build with fixture URLs empty passed. Real frontend adapters→normal Nest→owned disposable MongoDB verified125 matching records,12/page,both sorts/page2,combined filters,clinic city,Unicode literals,username exclusion,empty pages/totals,eight names and independent503 recovery. Native Chrome confirmed combined deep-link controls/count/cards and pagination URL/request. Remaining keyboard/Escape/Back/Forward/error UI/mobile browser acceptance is unverified after Chrome active-user-change rejections and Safari timeout (NEXT-007). Updated architecture,both READMEs,NEXT-B11 and session records. Verified owned runner18695 stopped and its Mongo files removed; production/app data untouched.

**What I kept as-is:** Existing DoctorCard booking links,homepage/clinic/booking discovery,authentication,backend/Vite source,dependencies/source configuration,application databases and manual staging/commit/push workflow. Step5 clinic migration and Step6 combined acceptance remain separate.

**What I changed or rejected, and why:** Replaced local full-name/username/specialty matching with the server's full-name contract. Shared URL/history behavior has a current doctor-screen caller; city/specialty enums match backend source. Used established fetch/MUI/SCSS and Pages Router rather than adding another router,request library or cache.

**Something the AI got wrong that I had to catch:** The first whole-file replacement attempted same-path delete/add in one apply_patch call; the tool rejected it. Codex split the operations before typecheck/tests (NEXT-006). No human correction is claimed. Browser-control failures are recorded as tooling limitations, not application defects or passed acceptance.

**One decision I can explain without AI:** Cancel pending typing when navigation begins and key results to the committed request, so an old timer or response cannot overwrite a newer city, page or Back/Forward destination.

**November5 follow-up:** At my request, centered the doctor pagination with flex
layout in `_doctors.scss`. Sass compilation and whitespace checks passed. No new
browser verification; existing Step4 acceptance limits remain. No staging/commit/push.

## URL-driven clinic search and shared directory — 2026-11-05

**Tool(s) used:** Codex,source/Git inspection,apply_patch,Prettier,Yarn/TypeScript/Node/Next build,normal compiled Nest,owned disposable MongoDB,temporary Node fixtures and native Chrome control.

**What I asked for:** Implement the next agreed directory step (Step5),preserving manual Git workflow and centered pagination.

**Pre-planning:** Verified clean nextf6dc891 after Step4 commit. Read current records/lessons and inspected the clinic page,cards/dialog,shared doctor URL/API hooks and backend contracts. Clinic discovery and previews still depended on the global first100 doctors; new clinic search can discover clinics outside that set.

**Planning:** Extract the actual doctor filter/results view and styles into a shared DirectoryPage for both callers. Add clinic documents/adapters and kind-keyed reads. Preserve clinic selected-dialog ownership and use the existing public clinic-specific doctor endpoint where a global capped list would break previews.

**Implementation process:** Added searchClinics/suggestClinicNames transport,shared result/suggestion hooks,DirectoryPage and `_directory.scss`. Existing wrappers supply doctor/clinic cards; clinic dialog closes on route-start and leaves URLs unchanged on ordinary close. fetchMembers(clinicId) now reads public getClinicDoctors,with a visible per-clinic100 bound. Removed stale global-cap clinic messaging. TypeScript,89 tests (eight new) and final isolated production build with fixture URLs empty passed. Real frontend adapters→normal compiled Nest→owned disposable MongoDB verified125 matching clinics,two doctors each without duplicate totals,both sorts/page2,filters,literal Unicode,username exclusion,empty pages,no-doctor clinics,eight suggestions and independent503 recovery. Care112 preview returns its own team despite absence from legacy homepage discovery; doctor/homepage adapter regressions pass. Chrome displayed combined deep-link state/count/cards. Further native input failed or produced no observable change,so dialog/booking-return,keyboard/history,error UI/mobile acceptance remains unverified. Updated docs/READMEs/NEXT-B11/session. Owned runner48069 stopped and Mongo files removed; no production data/config/deployment changes.

**What I kept as-is:** Existing cards/booking links,homepage clinic discovery,booking's linked-target fallback,authentication,backend/Vite files,dependencies/source configuration and manual staging/commit/push workflow. Step6 combined acceptance remains pending.

**What I changed or rejected, and why:** Shared the current directory UI rather than duplicating it. Replaced only explicit clinic-doctor reads with the existing public endpoint so newly discovered clinics have working previews; no private affiliation API or new backend contract was needed.

**Something the AI got wrong that I had to catch:** Source review caught the inherited doctor-only loading text in the shared view; parameterized it before final checks and added doctor/clinic shell tests. The first regression run also exposed the obsolete getDoctors expectation for an intentionally changed clinic-specific read; updated that fixture to assert getClinicDoctors and its public request settings. No human correction is claimed.

**One decision I can explain without AI:** Clinic discovery can exceed the global doctor cap only if View doctors also queries the selected clinic directly; otherwise a valid newly found clinic could falsely show no doctors.

## Directory filter polish and combined acceptance checkpoint — 2026-11-05

**Tool(s) used:** Codex,Git/source inspection,installed Next documentation,apply_patch,Prettier,Python,Yarn/TypeScript/Node/Next build,normal compiled Nest,owned disposable MongoDB,temporary Node fixtures and native Chrome control.

**What I asked for:** Finish directory Step6 before square photos/cropping,and mark the search roadmap complete only after acceptance. I confirmed Chrome was idle for the browser checks.

**Pre-planning:** Verified clean next1cb6378 after Step5,read worktree rules/current records/lessons and the original search plan. Inspected shared DirectoryPage,navigation,hooks and styles. Protected backend/Vite folders remain read-only.

**Planning:** Add removable chips and clearer labels to the shared view,improve focus/loading/responsive behavior,then verify both directories against actual Nest/disposable data and Chrome. Defer square cards and a MediBridge-style cropper to a separate plan.

**Implementation process:** Added name/city/specialty/reverse-sort chips,clinical specialty names,explicit All cities/All specialties text and explanatory labels. Chip/clear actions return focus to name; pagination focuses/scrolls to the live summary. Chips wrap and skeletons respect reduced motion. Explicit name-removal patches override pending draft text and reset page. Typecheck,92 tests and final isolated production build with fixture URLs empty pass. Actual frontend adapters against normal Nest/owned disposable MongoDB pass for both directories:125 matches,12/page,both sorts/page2,filters,Unicode literals,username exclusion,empty/out-of-range totals,eight suggestions,independent503 recovery,distinct clinic totals and selected-clinic team/homepage regressions. Delayed real HTTP reads confirm obsolete search/suggestions abort and only latest results publish. Chrome desktop passes doctor keyboard suggestion selection,refresh/history,chip removal/page reset/pagination focus,and clinic dialog/focus,booking IDs/Back restoration,suggestion-only failure,main-error/retry and clear/focus. Clinic390px top/control layout inspected. Remaining mobile and Escape checks are unverified: later Chrome controls repeatedly rejected active-app changes despite the earlier idle confirmation; browser host unavailable. A new async idle question remains unanswered. Updated Next architecture,README,SPRINT_05,NEXT-B11/NEXT-B13 and local lessons/session records. Owned runner61450 stopped and Mongo files removed; evidence /private/tmp/medconnect-directory6-sVJXaM and release snapshot /private/tmp/medconnect-directory6-release-Msp39T.

**What I kept as-is:** Card image ratios/uploads,existing booking links and authentication,backend/Vite source,dependencies/configuration,application databases,production flags and manual staging/commit/push workflow. Full search-plan/roadmap completion is pending the outstanding browser checks; it has not been falsely marked complete.

**What I changed or rejected, and why:** Kept filter labels readable while preserving enum values in API/URLs. Recorded square doctor/clinic photos and upload cropping as future NEXT-B13 rather than expanding Step6. Preserved passed checks separately from unavailable browser checks.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. Source review identified that explicit name removal needed precedence over the pending draft; regression tests and Chrome chip deletion confirm the implemented behavior. Browser-control interruptions are tooling limitations,not application defects.

**One decision I can explain without AI:** A successful build and API tests cannot prove mobile layout or keyboard popup behavior,so the shared roadmap must remain unfinished until the remaining browser checks pass.

**November5 resumed browser follow-up:** After a new idle confirmation, inspected390px clinic cards and wrapped pagination. Browser inspection caught the second pagination row aligning left; added justify-content:center to the shared MuiPagination-ul so both directories center wrapped rows. Updated isolated production build passes (/private/tmp/medconnect-directory6-release-fxYtE8). Clinic Escape closes the open suggestions without changing filters. Doctor mobile layout and visual recheck of the updated pagination remain unverified: the browser surface became blank and native scrolling reported noWindowsAvailable; resetting the CUA connection did not restore it. Asked to bring the preview to the front and leave the Mac unlocked; no reply at checkpoint. This is a browser-surface limitation,not an established application blank-screen defect. Temporary updated fixture remains online for that handoff: runner77767,/private/tmp/directory6-stack.cjs,ports3001/4333/4334,evidence /private/tmp/medconnect-directory6-ZJbP6L. Earlier resumed runner was stopped and its disposable Mongo files removed before rebuilding. No protected files,Git actions or production settings changed. Full search-plan closure remains pending.

**November5 final acceptance:** After I brought the preview forward and left the Mac unlocked,Chrome390px doctor controls/cards and centered wrapped pagination on both pages passed visual checks. Combined local Step6 acceptance is complete; prior pending notes above are historical. Updated architecture,both READMEs,NEXT-B11 and required logs. At my explicit request to mark the future roadmap finished,updated only shared backend plan/roadmap status and required delivery records; no backend application code changed. Corrected NEXT-009 was caught by Codex's mobile screenshot inspection,not a human correction. Final isolated production build passes; existing92 tests/typecheck and actual API checks remain valid. Device mode disabled,DevTools/dedicated preview tab closed,verified runner77767 stopped and disposable Mongo files removed. No deployment or Git actions. Square photos/cropping remain deferred to a separate plan.

## Square photos and upload cropper — 2026-11-05

**Tool(s) used:** Codex,Git/source inspection,installed Next docs,official react-easy-crop docs,MediBridge reference,apply_patch,Python,Prettier,Yarn/TypeScript/Node/Next build,normal Nest,disposable MongoDB,Sharp read-only image checks and native Chrome.

**What I asked for:** Implement the selected cropper job; I separately authorized the minimal backend upload crash fix after real acceptance exposed it.

**Pre-planning:** Verified next/backend clean atb39bd3f and read instructions/records/lessons. Inspected MyPage,upload transport,Nest upload/storage,card styles and MediBridge ImageCropper. Existing cards were16:9/4:3 and photo selection directly became the upload draft.

**Planning:** Add a shared fixed-square crop/zoom dialog before draft confirmation,retain Save changes for uploads,export bounded JPEGs and square both cards. Preserve old images/cancel/retry behavior and test actual uploads with disposable accounts. Wrote IMAGE_CROPPER_PLAN before feature coding.

**Implementation process:** Added react-easy-crop6.2.4,ImageCropper,image-crop helpers and MyPage integration. JPEG/PNG/WebP inputs remain bounded to10MB; export JPEG quality0.9,white transparency,max1024px square,no upscaling. Cropper/preview URLs revoke independently. Confirm updates local draft; cancel preserves it and other fields. Both card image styles are1:1 centered cover. Browser acceptance exposed root-relative image URLs going to Next; shared memberImageUrl now resolves API uploads for both cards and profile. Next typecheck,97 tests and final isolated no-fixture-URL build pass. Desktop Chrome verified crop/keyboard zoom/position,cancel/focus/address preservation and upload503 draft preservation. Actual clinic/doctor saves produced owned JPEG1024×1024 files,confirmed read-only;375px crop dialog inspected and public clinic card displayed the saved API image after the origin fix. A normal-main multipart crash required separately authorized UploadResolver metadata normalization; backend build/full TypeScript,12 upload tests with production validation and all222 API tests pass; lint only existing config.ts warning. Updated plan,README,architecture,NEXT-B13 and shared FI-07 records. Final fixture26070 stopped/Mongo removed; dedicated test tabs and DevTools closed. Final release /private/tmp/medconnect-cropper-release-qOsUoH; successful upload evidence /private/tmp/medconnect-cropper-y3g656/stored-image-checks.json; final card fixture /private/tmp/medconnect-cropper-TOKpp5.

**What I kept as-is:** Existing authenticated upload/profile ownership and size/signature rules,Save changes workflow,stored legacy images,unrelated discovery/booking/auth flows and manual staging/commit/push. No application DB,production storage/configuration or deployment changes.

**What I changed or rejected, and why:** Standardized new photos through a local square crop rather than silently cropping stored files. Resolved API image paths at the shared display boundary. Fixed the observed backend scalar defect with explicit authorization instead of bypassing validation or authentication.

**Something the AI got wrong that I had to catch:** Codex's temporary fixture initially omitted the doctor's required license,then embedded excess profile fields in a typed session literal; API validation and temporary-build typecheck caught these fixture errors. Corrected both before successful runtime checks. Browser acceptance caught pre-existing upload/URL defects; no human discovery is claimed. Native control interruptions were tooling limits,not passed checks.

**One decision I can explain without AI:** Crop confirmation should only change a draft. Uploading when Save changes is pressed lets cancellation preserve the saved photo and keeps image writes in the existing authenticated profile flow.

## Sprint 05 final review and closure — 2026-11-05

**Tool(s) used:** Codex,Git history/ancestry/source inspection,Python document edits and path/whitespace checks.

**What I asked for:** Finish the backend and Next sprint files.

**Pre-planning:** Read both Sprint05 records,instructions,session/AI logs,READMEs and current delivery source. Both worktrees were clean; interim open-sprint wording and uncompleted review checkboxes remained after the feature commits.

**Planning:** Close the matching recorded period,retain dated history and distinguish local delivery from outstanding integration/storage/staging work. Preserve IDs and do not invent Sprint06 dates,hours or peer review.

**Implementation process:** Closed next/SPRINT_05 for October30–November5 with final NEXT-B11/NEXT-B13 commit/source evidence,dated test/browser limits,backlog disposition and closure checklist. Updated NextREADME sprint status and ignored AGENTS/session context. Next8005084 does not contain backend16f1db6; combined-candidate review remains NEXT-B10. B06 intended-storage/password checks and other unfinished work remain carried forward. Preserved Sprint03–04 and prior delivery checkpoints. Verified matching dates/closed statuses,36 valid sprint links,commit references and unchanged earlier sprint files; git diff --check passes. Existing97 Next tests/build and222 backend API/build evidence was inspected and recorded,not rerun for this documentation task.

**What I kept as-is:** Application source/tests,existing sprint dates/stable IDs,historical delivery evidence,application data/configuration and manual Git workflow.

**What I changed or rejected, and why:** Replaced stale progress/capacity/check-in wording with final outcomes and explicit carry-forward. Distinguished documentary self-review from unrecorded independent peer/release review; overlapping planning estimates are not summed as confirmed capacity.

**Something the AI got wrong that I had to catch:** No AI error identified during this documentation task.

**One decision I can explain without AI:** A verified disposable cropper upload does not prove intended-storage or combined-release readiness,so those checks remain in the backlog after sprint closure.

## Header navigation cleanup — 2026-11-06

**Tool(s) used:** Codex, shell, installed Next.js documentation, TypeScript and Chrome CUA.

**What I asked for:** Remove How it works/Your care from the header and use Link for other navigation to preserve session state.

**Pre-planning:** I checked the clean next worktree, local instructions and continuity notes, shared header/footer, homepage and app session initialization.

**Planning:** I kept the change limited to navigation: remove both header entries on desktop/mobile, preserve the content sections, and convert remaining guide/footer navigation to Next Link.

**Implementation process:** Updated SiteHeader.tsx, SiteFooter.tsx and LandingPage.tsx. Existing other header links already used Next Link. Yarn typecheck and whitespace checks passed. Local Chrome rendered the simplified header; signed-in navigation and mobile interactions were not verified because a click reported an intervening UI state change. Local preview was stopped. No frontend sprint covers November 6, so evidence remains in normal logs.

**What I kept as-is:** Session/authentication logic, accessibility skip anchors, content sections, dependencies and live deployment. No commit, push or deployment.

**What I changed or rejected, and why:** I replaced document-navigation anchors at internal navigation points to avoid remounting the app when moving between pages and sections.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. Initial local preview startup was blocked by sandbox port permissions; the approved retry succeeded.

**One decision I can explain without AI:** Internal navigation should use the existing router so the in-memory session can remain available between routes.

## Remove legacy Vite application — 2026-11-06

**Tool(s) used:** Codex, Git, ripgrep and Python filesystem edits.

**What I asked for:** Delete the root Vite setup folder.

**Pre-planning:** I clarified which frontend directory to remove and checked the clean main checkout, tracked files and current documentation references.

**Planning:** I limited removal to root frontend/ and corrected current documentation; I retained next/, backend/ and the detached frontend worktree.

**Implementation process:** Removed 32 legacy Vite files and corrected both READMEs and current backend architecture references. Verified folder removal, retained application manifests, absence of runtime Next frontend/ references, scoped diff and git diff --check. No application tests were run for this independent app removal.

**What I kept as-is:** Next.js/backend application source, historical records, detached worktree, live deployment and manual Git workflow.

**What I changed or rejected, and why:** I removed obsolete app references so documentation does not direct users to deleted files.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Removing a legacy application does not require changing the active Next.js application or deploying it.

## Header account icon — 2026-11-11

**Tool(s) used:** Codex, shell source checks, apply_patch, Python log updates, Yarn TypeScript check, and Git diff checks.

**What I asked for:** Replace the My Page button with a user-circle icon that displays My Page on hover, using MediBridge as a reference.

**Pre-planning:** I checked the clean next worktree, header/session/theme styles, installed packages, local Next Link guide, and MediBridge Navbar. The inspected reference currently uses text links.

**Planning:** I chose existing MUI IconButton, AccountCircleOutlined, and Tooltip components, with an accessible name and the existing Next Link destination.

**Implementation process:** I updated SiteHeader.tsx. yarn typecheck and git diff --check passed. Browser interaction and visual checks were not run.

**What I kept as-is:** I preserved signed-in visibility, /mypage navigation, mobile menu text, and authentication behavior.

**What I changed or rejected, and why:** I used the existing MUI icon and tooltip to avoid adding an image asset or dependency. Mobile text remains directly readable on touch screens.

**Something the AI got wrong that I had to catch:** No AI error identified during this task. An empty documentation patch hunk was rejected by the patch tool; the logs were then updated successfully with Python.

**One decision I can explain without AI:** The icon keeps the header compact, while the tooltip and accessible name identify its destination.


## Saved profile avatar — 2026-11-11

**Tool(s) used:** Codex, shell source checks, apply_patch, Python log updates, Yarn typecheck/tests, and Git diff checks.

**What I asked for:** Show the real profile photo in the header and update it after saving, accounting for image caching.

**Pre-planning:** I traced profile saving through updateSessionMember, the session proxy, and SiteHeader; inspected the existing upload URL helper and installed MUI Avatar loading behavior. Existing upload URLs have unique filenames.

**Planning:** I kept the existing session subscription and upload flow, preserved memberImage through the allowlisted session data, and used a circular Avatar with the existing user-circle fallback.

**Implementation process:** I updated SiteHeader, AuthMember, session-proxy, and auth-session. I added regression checks for login/refresh photo preservation, malformed-value exclusion, immediate subscriber notification, photo removal, and stale-token rejection. yarn typecheck, all 99 tests, and git diff --check passed. Browser/live upload verification and production build were not run.

**What I kept as-is:** I preserved backend behavior, unique upload URLs, no-store session responses, successful-save timing, mobile menu text, and My Page navigation/tooltip.

**What I changed or rejected, and why:** I retained the saved image URL in session state so the header can update without a page reload. I used the existing URL resolver and MUI Avatar's normal img loading; no timestamp per render or cache disabling is needed for unique upload URLs. This does not add immediate cross-tab/device synchronization.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** The header should show the saved photo, while unsaved crop selections stay in the profile editor.


## Email verification signup (FI-08 Step 4) — 2026-11-13

**Tool(s) used:** Codex, source/Git inspection, installed Next.js Pages Router documentation, Yarn/TypeScript/Node tests, Webpack builds, native Chrome computer use and disposable Next/Nest/MongoDB HTTP fixtures.

**What I asked for:** Implement the next email verification step, then stop for my manual commit.

**Pre-planning:** Verified clean next worktree at f117f1f and the committed Step 3 contract. Read the actual signup/session proxy, username-check patterns, owning instructions and MediBridge auth styles. Backend files are protected; no sprint covers November 13.

**Planning:** Keep email verification in one per-form memory state with abort/revision guards. Reuse the same-origin proxy and existing session lifecycle, retaining drafts/proof through correctable username conflicts and recovering uncertain sends with the same UUID.

**Implementation process:** Added Send/Resend/Retry send, six-digit code entry, Verify email, status/focus and deadline-based timing. Extended fixed proxy actions and input/result/error allowlists, required signup proof and retained USER enforcement. Typecheck and 125 Node tests passed (26 added). Isolated production builds passed, including a final build without fixture API URLs. Twenty real proxy→Nest→disposable MongoDB requests checked delivery failures/recovery, expired proof, persistence, login cookies and shared upstream IP budgets. Native Chrome verified wrong-code recovery, email-change invalidation, keyboard confirmation, username-conflict preservation, successful signup and 390px controls. Declined password saving, signed out, restored emulation and closed the dedicated tab. SMTP was stubbed; real Gmail/browser release acceptance is Step 5. Updated READMEs/Next architecture and local session/lessons records; preserved the protected backend plan and closed sprints. No app DB, provider, environment, dependency, backend source, deployment or Git staging/commit/push changes.

**What I kept as-is:** Existing login/Google/session cookie behavior, username checks and conflict marker, backend authority, static public shells and private-data boundaries.

**What I changed or rejected, and why:** Signup starts a session only after proof-backed account creation. A separate Retry send retains an uncertain request ID, while Send new code explicitly starts another action; this prevents an accidental duplicate email after a lost response.

**Something the AI got wrong that I had to catch:** Chrome showed a new deadline as 10m 1s because the last interval tick preceded the response. Codex corrected rendering to use the current clock and added a server-rendered regression test; final 125 tests/build pass (NEXT-013). This was a browser/agent catch, not an error I reported manually.

**One decision I can explain without AI:** Email proof belongs only to the email that was verified. Clearing it on email edits prevents me from accidentally submitting another address with the old proof.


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


## Instructor navigation and Korea service feedback — 2026-11-14

**Tool(s) used:** Codex, delegated implementation agent, Git/source inspection, Yarn, TypeScript and Node rendered-markup tests.

**What I asked for:** Hide My Care until login, remove Your Care navigation and state that the service is for people currently in Korea. Account deletion is deferred.

**Pre-planning:** Inspected the Next worktree, session store, PatientGate, shared header/footer, reference Navbar, installed Next Link guide and existing tests. Your care was already removed from the top navbar. No frontend sprint covers November 14.

**Planning:** Use the existing session subscription to conditionally render desktop/mobile care links and place the Korea wording in the shared footer. The local instruction requested Terra 5.6 implementation delegation, which is unavailable, so Codex used the available Terra 6.1 agent.

**Implementation process:** Wrapped both My Care/Workspace links in session checks, removed the remaining Your care footer link and changed the footer tagline to “Helping people currently in South Korea find clinics and doctors.” Added two rendered-markup tests covering signed-out, patient, clinic, doctor, return-to-signed-out menus and footer copy. yarn typecheck, all 127 tests and git diff --check passed. Updated both READMEs and local session context. Browser interaction/visual checks and production build were unrun. Closed sprints were preserved.

**What I kept as-is:** Existing role-specific Workspace routing, session restoration, appointment PatientGate and deferred account deletion.

**What I changed or rejected, and why:** I used the shared footer for the Korea service note so it appears across pages, and removed its remaining Your care link to resolve navigation ambiguity.

**Something the AI got wrong that I had to catch:** Codex initially used a repository-relative test path from the application directory. The write failed before creating a file, and Codex corrected the path. No application-code AI error identified during this task.

**One decision I can explain without AI:** The header already subscribes to session changes, so a session check makes My Care appear after login and disappear after logout using the existing state flow.


## Korea service message in hero banner — 2026-11-14

**Tool(s) used:** Codex, source inspection, Yarn/TypeScript and localhost HTTP verification.

**What I asked for:** Add the Korea service message to the hero banner too.

**Pre-planning:** Inspected the existing hero paragraph and current navigation/footer changes in the Next worktree.

**Planning:** Reuse the footer wording in the existing hero description and retain its line break.

**Implementation process:** Updated LandingPage and both READMEs. Typechecking and whitespace checks passed. The running localhost preview returned HTTP 200 with the new message in the hero markup. Browser visual verification is unavailable because the browser host is unavailable. No sprint covers November 14.

**What I kept as-is:** Existing hero layout and actions.

**What I changed or rejected, and why:** Replaced generic hero description with the Korea service message to make the audience clear immediately.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Putting the service location in the hero makes it visible before visitors reach the footer.


## Account deletion Step 3 commitment dialog — 2026-11-14

**Tool(s) used:** Codex, local source/reference inspection, Yarn/TypeScript/Node tests, isolated Next builds, disposable Nest/MongoDB fixtures and native Chrome through CUA.

**What I asked for:** Implement Step 3 of the account deletion plan.

**Pre-planning:** Started from clean Next `6cefd3c`, checked backend Step 2 `587e5ed`, current profile/session/care helpers, MediBridge profile reference and the installed Next client-fetching guide. Existing navigation/hero changes were already committed. Next instructions protect backend folders and require stopping after the agreed step.

**Planning:** Add a focused dialog and a per-dialog review controller. Reuse careRequest and the existing cancellation documents. Use complete backend counts with independent list cursors, keep role/time enforcement in Nest, and leave final closure for Step 4.

**Implementation process:** Added readiness DTO/document/adapter, response validation, stale-read/pagination/action state, inline cancellation confirmation and responsive MUI dialog/styles. My Page supports all three eligible roles and retains drafts. TypeScript,144 tests (17 new) and isolated production builds pass. Nine actual frontend-adapter/API/database scenarios pass, including lost replies after committed cancellation. Chrome verified roles, full patient pagination, patient booking/waitlist and clinic booking cancellations, keyboard/focus/Escape, draft retention, errors, ready/disabled feedback and390×844 layout. Final release build clears fixture URLs. Signed out, declined password saving, restored browser controls, closed the dedicated tab, stopped the owned fixture and verified Mongo cleanup. Updated owning/root README, architecture and local session context. No sprint covers November14, and Step4/final closure/deployment remain pending.

**What I kept as-is:** Existing profile/password/image editing and server cancellation/queue rules. Commitment and authentication writes remain owned by Nest.

**What I changed or rejected, and why:** Complete counts determine whether blockers exist. Loading a later empty page cannot establish readiness. Mutations refresh both lists and uncertain outcomes are reconciled through reads, so successful cancellations remain applied without automatic replay.

**Something the AI got wrong that I had to catch:** Tool feedback rejected a Linux-only typing argument on macOS, uppercase modifier spelling and a stale accessibility ID after closing a modal. Focus-then-type, documented key names and fresh accessibility snapshots corrected these verification calls. Native device dimensions required focusing and replacing the numeric field text. Application checks passed.

**One decision I can explain without AI:** After cancellation I refresh appointments and waitlists together, because releasing a booking can change waitlist allocation and account readiness.


## Account deletion Step 4 confirmation and session cleanup — 2026-11-14

**Tool(s) used:** Codex, source and MediBridge reference inspection, installed Next documentation, Yarn/TypeScript/Node tests, isolated builds, disposable Nest/MongoDB and native Chrome through CUA.

**What I asked for:** Implement Step 4, close the three named disposable test accounts, and remove “Your existing records will remain stored.”

**Pre-planning:** Started from clean Next `1cb33d9` against backend `587e5ed`. Checked the existing deletion, session and profile entry points, the reference profile and installed client-fetching guide.

**Planning:** Require fresh zero-blocker readiness and explicit agreement, submit the existing mutation once, preserve unknown outcomes across session loss, and await browser cookie cleanup before confirmation navigation.

**Implementation process:** Added mutation transport and identity pinning, agreement/freshness/outcome state, persistent dialog ownership, awaitable sign-out with retry, and the focused public confirmation page. Removed the requested sentence. TypeScript, all160 Node tests and the final isolated production build pass. Chrome verified the three approved accounts through success, lost post-commit reply and failed-cookie-cleanup recovery, plus cross-tab logout/reload. Read-only database checks confirmed exactly three deleted accounts with advanced auth versions and zero refresh sessions. Login failed for each. Release source equality, fixture-free browser bundles, local links and whitespace checks passed. Dedicated tabs and owned fixtures were closed, and disposable Mongo files were removed. Updated both READMEs, Next architecture and local records. Step5 broader role/mobile/integration acceptance and production rollout remain pending. No sprint covers November14.

**What I kept as-is:** Nest owns deletion eligibility, affiliation detachment, account writes and session revocation. Existing profile editing and cancellation contracts remain in use.

**What I changed or rejected, and why:** I chose a30-second frontend readiness lifetime. A dedicated deletion transport preserves uncertain outcomes through authentication errors. Automatic approval review rejected a broader destructive API matrix containing additional accounts, so browser deletion verification used the three explicitly approved accounts.

**Something the AI got wrong that I had to catch:** TypeScript caught the AI's initial use of an unsupported MUI Dialog prop. The implementation now guards onClose using installed component types. No owner-reported application defect was identified.

**One decision I can explain without AI:** A lost deletion reply needs recovery feedback because the account may already be closed, and a rejected session alone cannot establish that outcome.

## Account deletion Step 5 checkpoint — 2026-11-14

**Tool(s) used:** Codex, disposable Next/Nest/MongoDB fixture and native Chrome through CUA.

**What I asked for:** Run Step 5 while reusing tests already completed in earlier steps.

**Pre-planning:** I reviewed the existing backend integration cases and Step 3–4 browser evidence, then selected only remaining live role-readiness checks.

**Planning:** Check patient, doctor, clinic, ready-account and unauthenticated behavior without closing additional accounts.

**Implementation process:** A fresh fixture confirmed patient 23-appointment/one-waitlist blockers with cancellation actions, doctor read-only rows, clinic affiliation impact, ready zero-blocker state and unauthenticated rejection. The owned fixture and MongoDB were removed. Chrome changed outside the task and browser access became unavailable before the dedicated local tab opened, so desktop/mobile role-interface completion remains pending. Existing backend integration evidence continues to cover destructive role, concurrency, Google identity, identifier and retained-history behavior.

**What I kept as-is:** Source code, configuration, dependencies and the previously passing checks.

**What I changed or rejected, and why:** I reused prior automated coverage as requested. Automatic approval review rejected a first read-check command because it also contained deletion of an unapproved synthetic account. That command never ran. I reran a read-only version.

**Something the AI got wrong that I had to catch:** The initial command included an unapproved account deletion while preparing a mixed-input check. Automatic approval review stopped it before execution.

**One decision I can explain without AI:** Role readiness can be verified without closing another account, while the existing isolated backend suite already covers the destructive mutation contract and races.

## Account deletion delivery records and integration preparation — 2026-11-14

**Tool(s) used:** Codex, local Git/source/document inspection, apply_patch and documentation checks.

**What I asked for:** Complete Step 6 of the account deletion plan.

**Pre-planning:** Checked clean Next `16173ba`, backend `587e5ed`, the Step 6 requirements and existing delivery evidence. Step 5 retains a browser interface acceptance gap.

**Planning:** Consolidate delivery commits, API/session compatibility and release prerequisites in the existing Next architecture record, and link it from the owning README.

**Implementation process:** Recorded Steps 2–5 evidence, coordinated backend/Next requirements, route and URL/cookie configuration, remaining acceptance and production limits. Updated the owning README and local continuity record. Documentation whitespace, local links, anchors and commit references checked. Earlier tests and builds were reused for this documentation-only task. No sprint covers November 14.

**What I kept as-is:** The existing implementation and completed test evidence.

**What I changed or rejected, and why:** Feedback item 6 remains awaiting final browser acceptance. The backend plan's older status is explicitly identified in the Next record because the worktree instructions protect backend files.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** The frontend and backend commits must be integrated together because the deletion screen depends on the readiness query and transactional deletion response contract.

## Account deletion final browser acceptance and closure — 2026-11-14

**Tool(s) used:** Codex, disposable Next/Nest/MongoDB fixture, native Chrome through CUA and documentation checks.

**What I asked for:** Finish the Step 5 browser checks and close Step 6.

**Pre-planning:** Reused the completed backend, role-interface and destructive-recovery evidence. Preserved the pending Step 6 documentation edits.

**Planning:** Finish the remaining mobile agreement/layout and keyboard checks, then record local delivery closure.

**Implementation process:** Chrome verified patient blocker counts and disabled agreement/deletion, native accessible action labels, heading focus, blocked and ready390×844 layouts, wrapping, visible footer actions, keyboard navigation and Escape trigger-focus restoration. Earlier role and deletion/recovery checks were reused. Password saving was declined, the browser signed out, emulation disabled and dedicated tab closed. The owned fixture was stopped and its disposable database removed. Documentation checks passed. Steps5–6 and feedback6 are delivered locally. Coordinated integration, production and dedicated screen-reader verification remain later work.

**What I kept as-is:** Existing application behavior and earlier passing test evidence.

**What I changed or rejected, and why:** Updated owning README and architecture closure, preserving earlier unavailable-browser checkpoints as history.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Existing role and destructive-flow evidence can be combined with the final mobile checks without closing more disposable accounts.


## FI-03 recovery screens and proxy — 2026-11-19

**Tool(s) used:** Codex, Git/source inspection, TypeScript/Yarn/Node tests, Next production build, loopback HTTP checks and CUA availability inventory.
**What I asked for:** Implement Step4, then continue from the interrupted browser check.
**Pre-planning:** Retained existing Nov17 edits and 165-test/build evidence. Reviewed Next instructions, session lifecycle, Pages Router/layout and backend contracts. Browser host was unavailable and the earlier native Chrome call was interrupted.
**Planning:** Reuse PasswordField, existing origin-gated proxy and clearSession; keep token only in memory and remove URL fragment immediately. Keep acceptance limits explicit and protected backend files untouched.
**Implementation process:** Added forgot/reset routes and controls, strict request/result/error proxy allowlists, UUID retry identity, token capture and no-store/no-referrer response headers, sign-in entry and session-init exclusion. Resumed review added generic network/parser errors, cleanup-only retry after unconfirmed cookie clearing, and refresh-cache clearing only after confirmed reset. Typecheck and 167 tests passed; final worktree and isolated production builds passed, with source equality checked against /private/tmp/fi03-next-release-td59f65g/next (environment files excluded). Two loopback GET header/heading checks passed; the final cache-success condition also passed typecheck and all167 tests. CUA still reports browser host unavailable; interactive desktop/mobile/keyboard and live email/API checks remain incomplete. No sprint covers Nov19. Preview stopped; no live emails, resets or application database operations.
**What I kept as-is:** Backend enforcement, ten-minute link policy, separate send/IP rules, existing authentication/session APIs, dependencies, environment and manual Git workflow.
**What I changed or rejected, and why:** A failed cleanup needs its own retry rather than replaying a committed password reset. Backend plan changes are deferred because Next instructions protect backend folders. Marked Step4 pending interactive acceptance rather than claiming completion from tests/build alone.
**Something the AI got wrong that I had to catch:** Codex's initial screen ignored clearSession's false cleanup result and exposed arbitrary native error messages. Source review caught both; cleanup now reports/retries safely and network/parser errors use generic messages. This was an agent catch, not my manual correction.
**One decision I can explain without AI:** The reset token should disappear from the address bar and remain only in memory, so reload asks for the email link instead of recovering a bearer credential from browser storage.


## FI-03 Step4 browser acceptance and completion — 2026-11-19

**Tool(s) used:** Codex, native Chrome/CUA, isolated Next production build, loopback response stub, TypeScript/Yarn/Node tests and Git/source checks.
**What I asked for:** Do what is needed to finish the pending Step4 acceptance.
**Pre-planning:** Reused the implemented screens/proxy,167-test/build evidence and protected-folder constraints. The browser connector was unavailable, but a bounded native Chrome app call succeeded.
**Planning:** Use a dedicated tab and a loopback stub with no accounts, persistence, email or credential writes, distinguishing UI simulation from Step5 combined acceptance.
**Implementation process:** Verified desktop/390x844 mobile controls and feedback, keyboard submission, neutral request response, unavailable/retry with retained email, reset fragment removal/reload, mismatch/invalid-link disabling and simulated completion/sign-out cleanup. Native testing found a fragment-only same-tab link bug; added hashchange reload with listener cleanup and confirmed the fix. Typecheck,167tests and isolated production build passed after the fix; recovery source matches the release snapshot. Password saving declined; emulation disabled, DevTools/owned tab closed and both preview processes stopped. Updated owning architecture/README/session/bug records. Step4 is locally complete; actual Nest/DB/email/session integration is Step5. No sprint covers November19.
**What I kept as-is:** Backend enforcement, ten-minute lifetime, SMTP/provider configuration, application data, dependencies and manual Git workflow. Protected backend files and shared plan remain untouched.
**What I changed or rejected, and why:** Reload on hashchange ensures a new email link in an already-open tab gets fresh state and prompt URL removal. No CSP weakening was applied; a visible DevTools eval issue has uninvestigated origin and no clean-console claim is made.
**Something the AI got wrong that I had to catch:** Codex initially captured the token only on mount; native Chrome exposed the same-tab fragment case. Codex corrected it and verified it in the browser (NEXT-017). This was an agent catch, not my manual correction.
**One decision I can explain without AI:** A synthetic success response can verify the interface and its cleanup navigation, while only real backend/database acceptance can prove that a password changed and old sessions stopped working.

## Password recovery combined acceptance documentation — 2026-11-19

**Tool(s) used:** Codex, shell/Python, Yarn/TypeScript/Node tests, isolated Next production build; backend-owned real combined fixture and native Chrome.
**What I asked for:** Password recovery Step 5 combined acceptance and operations.
**Pre-planning:** Step4 was committed on Next6e1ca6a; backend2ece2a2 supplied request/reset/worker enforcement.
**Planning:** Build Next without .env files, exercise its actual HTTP proxy against normal Nest AppModule/disposable MongoDB, and keep live email recipient/budget explicit.
**Implementation process:** Updated owning README/architecture with three passing real combined tests, fresh typecheck167tests/production build and release prerequisites. Backend549 tests plus Next167 pass (716 total). Live inbox/reset/sign-in handoff remains pending; one approved reset email accepted by SMTP. Existing Step4 synthetic desktop/mobile/keyboard evidence remains distinct from real-stack acceptance.
**What I kept as-is:** Next code, auth/session boundaries, backend default-off policy, environment/dependencies, and manual commit workflow.
**What I changed or rejected, and why:** Corrected the outdated claim that real Nest/database integration was entirely pending; live inbox/browser and production deployment remain separate.
**Something the AI got wrong that I had to catch:** No AI error identified in these Next documentation changes; backend fixture corrections are recorded in the backend log.
**One decision I can explain without AI:** Run the production Next route itself: helper mocks alone cannot establish the cookie/header behavior of a deployed Next server.


**Final acceptance update:** The owner confirmed both messages arrived and reset/sign-in worked. Aggregate fixture evidence confirms two sends, committed reset, old access rejection and one new session. Native Chrome displayed the confirmation; credential entry was performed by the owner. Test tabs, preview/Nest/Next/mongod processes and disposable Mongo directory were cleaned. The separate reload visual check was inconclusive and is not counted passed. README/architecture close FI-03 local acceptance, retaining the production prerequisites/default-off policy. No new code or tests changed after the 716-test verification.


## Standard booking hours — 2026-11-19

**Tool(s) used:** Codex, shell, Yarn/TypeScript and existing Node tests.

**What I asked for:** Working hours 09:00–17:00 with lunch 12:00–13:30.

**Pre-planning:** Empty slot list was shown for an approved synthetic doctor. The existing UI described days with no saved hours as closed.

**Planning:** Explain the backend standard-hour policy in patient booking and clinic replacement forms.

**Implementation process:** Updated BookPage, TeamSchedules and README copy. yarn typecheck and all167tests passed. Browser host unavailable; no new visual or deployed acceptance claim. No sprint covers this date.

**What I kept as-is:** Existing API clients, forms, confirmation flow and authorization.

**What I changed or rejected, and why:** Empty weekly replacement now describes restoring default hours, matching the separate backend change.

**Something the AI got wrong that I had to catch:** The initial diagnosis assumed the clinic should configure hours manually; I clarified standard hours were intended.

**One decision I can explain without AI:** The backend owns slot rules; the frontend displays their meaning.


## Keep sticky content below the navbar — 2026-11-19

**Tool(s) used:** Codex, shell, Yarn, TypeScript, Sass and existing Node tests. Browser connection retry failed.

**What I asked for:** Keep the booking Your visit card below the navbar while scrolling and apply the same rule to similar content.

**Pre-planning:** The screenshot showed the card behind the sticky header. Its top offset was1rem while the header minimum height was88px plus border. Source search found no other sticky content panels; section anchors and directory results also used fixed scroll offsets.

**Planning:** Publish actual header height as a shell-scoped CSS token, add1rem clearance and reuse it for sticky/scroll targets. Keep mobile flow unchanged.

**Implementation process:** SiteHeader now observes rendered height with ResizeObserver and cleans up on unmount. Landing styles provide desktop/mobile fallback heights and a shared offset. Booking summary, section anchors and directory count scrolling consume it. TypeScript/all167tests/Sass entry compilation and git diff --check passed. Browser host remains unavailable, so visual scrolling/resize verification and deployment are unverified. No sprint covers this date. No backend/dependencies/environment/deployment/staging/commit/push changes.

**What I kept as-is:** Navbar stacking, booking state, appointments, responsive grid and mobile non-sticky summary.

**What I changed or rejected, and why:** Replaced independent fixed offsets with the actual header height so navigation wrapping or menu expansion can adjust clearance.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Sticky content must reserve the header's actual height; raising its z-index would not provide the requested spacing.


## Next.js security upgrade — 2026-11-19

**Tool(s) used:** Codex, Next upgrade CLI and installed security assessor, Yarn4.18.1, GitHub read connector, TypeScript, Node tests, Webpack build, npm advisory audit and local HTTP check.

**What I asked for:** Run next upgrade --agent=security and follow its instructions.

**Pre-planning:** Local dev reported installed Next16.4.1 vulnerable although manifest/lock specified16.4.5. Saved existing sticky navbar edits; stopped owned dev server before dependency writes. Read shared/same-major upgrade instructions and performed duplicate checks across app, branches/history, remote heads and open GitHub PRs; no equivalent work found. gh unavailable, connector supplied provider lookup.

**Planning:** Use stable security target and pinned Yarn; preserve existing source changes, dependency quarantine and package-manager policy. No major-version codemod needed.

**Implementation process:** Requested CLI could not fetch metadata inside sandbox; network-approved rerun reached Yarn but latest canary16.5.0-canary.55 was quarantined. Used already-installed prepareUpgrade security assessor instead of downloading quarantined code; it selected stable16.4.6. yarn add next@16.4.6 succeeded and updated manifest/lock/runtime dependencies. Added next.config.ts with experimental.agentUpgrade=security as directed by upgrade guide. Typecheck/all167tests/production Webpack build passed; recursive audit exited0 with no findings. Patched assessor reports unaffected/no update needed. Dev restarted onlocalhost3000 using16.4.6; HTTP checked separately. No commit/push/PR/deploy, backend/environment or unrelated source changes. No sprint covers this date.

**What I kept as-is:** Existing navbar fixes, Pages Router, React versions, pinned Yarn/node-modules policy and strict package quarantine.

**What I changed or rejected, and why:** Applied only the stable patch target and explicit future security-reminder policy. Did not bypass the canary quarantine or run a major upgrade/codemod.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** The upgrade bootstrap and application target are different packages; I can use installed trusted assessment code and install the safe stable target while retaining quarantine.


## Remove confirmed unused code — 2026-11-19

**Tool(s) used:** Codex, shell, TypeScript, existing tests.

**What I asked for:** Sanitize the codebase and retain used code.

**Pre-planning:** Checked references and the owning worktree instructions before deleting candidates identified in the review.

**Planning:** Remove confirmed unused code first; keep active repeated code for a separately verified refactor.

**Implementation process:** Removed unused BOOK_APPOINTMENT, GET_APPOINTMENT, MY_APPOINTMENTS and their unused APPOINTMENT_FIELDS fragment; deleted apollo/user/mutation.ts. Active booking documents remain in apollo/user/booking.ts. TypeScript with noUnusedLocals/noUnusedParameters passed; all 167 existing tests passed. Symbol-aware export scan and source/test reference checks found no further removable exports outside framework entry points. No live integration/build checks were run.

**What I kept as-is:** Public API behavior, dependencies, operational tools and framework entry points.

**What I changed or rejected, and why:** Removed unused declarations rather than redesigning active behavior. No sprint covers November 19; closed sprint records remain unchanged.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** A declaration with no ordinary caller can still be a framework entry point, so references must be checked before removal.


## FI-09 Step 7a — Booking form state and presentation — 2026-11-22

**Tool(s) used:** Codex, shell/Python, TypeScript AST/typecheck, Yarn/Node tests, React server rendering, Next Webpack, native Chrome and disposable Next/Nest/MongoDB fixture.

**What I asked for:** Start Step7 of the package refactoring plan.

**Pre-planning:** Verified clean Next77c63de/backend919b4a9, instructions/session/bug records and Step7. Traced BookPage/PatientGate/API/session/ActionDialog to backend booking contracts. Read installed Pages Router/useRouter guidance and inspected the MediBridge hook reference; no reference dependency or behavior was copied.

**Planning:** Follow the one-feature-area boundary, starting with BookingForm. Keep shared draft and uncertainty state under the same mounted form; separate directory/selection, slot reads, replacement source and views without new keys, transport or retries.

**Implementation process:** Three hooks/four stable views reduce BookingForm557→121lines; all7effect callbacks/deps/order match AST output. Added9hook-harness/React-SSR cases; types176tests/final isolated build pass. Actual native Chrome→Next→Nest→owned Mongo verified exact links, keyboard/Escape, booking, original display and atomic replacement,390pxlayout/dialog and read-timeout/draft-retaining retry. Actual adapters confirm persisted replacement. Extra submission-outage check inconclusive after native noWindowsAvailable;0target appointments, no lost-mutation acceptance claim. Processes/ports/Mongo files cleaned; browser sign-out/tab/emulation cleanup unavailable. Next architecture/session records updated; backend plan protected by Next no-write rule. No sprint covers date.

**What I kept as-is:** Clients/documents, abort/stale-result guards, exact-link application, field clearing, timezone/date behavior, replacement-source reset, consent/preflight/mutation/reconciliation, identity boundary and refresh/close semantics, including selected-slot reset for a fresh read.

**What I changed or rejected, and why:** Used feature-specific hooks and stable views; kept shared draft state together to retain effect ordering. No generic loading abstraction, remount key, dependency, styling or API change. Remaining Step7areas: PersonalInfo, TeamSchedules, ActionDialog. No backend/Vite/appDB/env/live provider/productionflag/staging/commit/push/merge/deployment changes.

**Something the AI got wrong that I had to catch:** Native sign-in automation assumed Tab from email focused password; it focused Forgot password. Codex corrected with explicit fresh field clicks; no reset occurred (NEXT-014 follow-up). An initial documentation command used root-relative paths from the application cwd and failed before writing; rerun from the worktree root. The extra submission-outage attempt is explicitly inconclusive, not counted passed.

**One decision I can explain without AI:** Moving views must leave the draft and uncertain-request state in the same mounted owner. An uncertain outcome must be reconciled by reads; splitting a component must never cause a second booking mutation.


## FI-09 Step 7b — Personal information state and presentation — 2026-11-23

**Tool(s) used:** Codex, shell/Python, TypeScript AST/typecheck/noUnused checks, Yarn/Node tests, React SSR, Next Webpack, native Chrome and disposable Next/Nest/MongoDB fixture.

**What I asked for:** Continue to PersonalInfo, the next Step7 feature area.

**Pre-planning:** Verified clean Next5703bc3/backend919b4a9, worktree/session/bug records and Step7. Inspected profile/session/upload/username/cropper flows, existing tests, installed Pages Router state guidance and MediBridge PersonalInfo. Preserved project-specific abort, focus, session and image guarantees instead of copying the reference's state/transport behavior.

**Planning:** Separate MyPage shell, PersonalInfo presentation, profile save/edit coordination, image draft handling and stable field/password/image views. Keep original token key, save order and API clients; reuse the existing hook-test harness for concrete booking/profile regression coverage.

**Implementation process:** PersonalInfo558→170lines; added usePersonalInfo/useProfileImage and views. Save/change, MyPage shell and6ordered effects match AST (memberImage parameter substitution). Types/noUnused/187tests(11new)/isolated production build pass. Actual adapters verify8synthetic scenarios: profile,image save/serving,503/no replay,username conflict,postcommit lost reply+explicit read,clinic fields,password invalidation. Native keyboard/edit/cancel/focus and fresh-tab save pass; actual API read confirms save,390pxupper layout/avatar inspected. Browser crop/lower-mobile/outage result remain unverified after native errors; chooser/tabs/DevTools closed, prior Step7a cleanup completed. Owned runner/Nest/Next/Mongo stopped,4ports closed/tempDB+uploads removed. Next architecture/session records updated; backend plan protected. No sprint covers date.

**What I kept as-is:** Profile validation/payloads, username availability and post-busy focus, role/provider fields, password spacing and session-clear redirect, duplicate/crop submit guards, aborted/stale results, blob cleanup, delayed image upload, cached upload reference on failure, explicit retry, MyPage deletion dialog and token-keyed mount.

**What I changed or rejected, and why:** Used feature-specific hooks and stable views; introduced no generic persistence layer, remount key, transport/retry or uncertain-save policy. Shared only the test harness now used by two real suites. No total-source/performance claim. No backend/Vite/appDB/env/dependency/live provider/productionflag/staging/commit/push/merge/deployment changes. TeamSchedules and ActionDialog remain.

**Something the AI got wrong that I had to catch:** Automated SSR checks caught a new assertion expecting lowercase readonly instead of React's readOnly. Corrected the test without production changes. A temporary AST selector incorrectly used a function node as a source file; switched to Identifier.text and reran successfully (NEXT-020). Native select-all did not replace one fixture input reliably; a fresh-tab exact-text selection was used for the confirmed save. No manual owner catch is claimed.

**One decision I can explain without AI:** The uploaded-image reference and draft must survive a failed save, and a second click must not start another request while one is pending. Extraction should retain that mounted state and the original abort/focus sequence rather than recreating it inside view components.


## FI-09 Step 7c — Team and schedule state and presentation — 2026-11-23

**Tool(s) used:** Codex, shell/Python, TypeScript AST/typecheck/noUnused checks, Yarn/Node tests, React SSR, Next Webpack, native Chrome and disposable Next/Nest/MongoDB fixture.

**What I asked for:** Continue to TeamSchedules, the next Step7 feature area.

**Pre-planning:** Verified clean Next2d88903/backend919b4a9, instructions/session/bug records and Step7. Traced WorkspacePage's keyed mount/lock/review boundary, schedule/team clients through careRequest, preview reads, validation and server ownership. Read installed Pages Router guidance; inspected the reference component inventory, which had no matching schedule component to adopt.

**Planning:** Keep mounted draft ownership and WorkspaceReview unchanged. Separate applications, weekly hours, overrides and preview; share only the existing time selector with two callers. Preserve copied review payloads, acknowledgements, timezone and read cancellation without adding retries or an invented saved-hours endpoint.

**Implementation process:** TeamSchedules469→110lines; added2hooks/4views/shared selector. Patch helpers/preview effect/deps/3review expressions match AST. Types/noUnused/198tests(11new)/final isolated build pass. Actual adapters verify10synthetic review/schedule/closure/default/role/lost-reply scenarios. Chrome verifies approval,keyboard/Escape,weekly+closure saves/effective preview,390pxcontrols and503preview outage retaining drafts/recovery. Final API reads confirm browser writes. Signed out/restored viewport/closed DevTools+tab; verified runner73911/Nest74006/Next/Mongo stopped,4ports closed/tempDB+uploads removed. Updated Next architecture/session records; backend plan protected, no sprint covers date.

**What I kept as-is:** Parent tab key, shared draft/date ownership, doctor resets, per-editor acknowledgements, row bounds/validation, pending-only application actions, copied review payloads, actual clients/signals/timezone, preview stale guards, uncertain-result locks and absence of automatic mutation replay.

**What I changed or rejected, and why:** Used feature-specific hooks/views and concrete shared selector; extended the existing test harness to TSX. No new API/dependency/style/transaction or saved-config abstraction. No total-source/performance claim. No backend/Vite/appDB/env/live provider/productionflag/staging/commit/push/merge/deployment changes. ActionDialog remains; prior browser gaps are not closed by this slice.

**Something the AI got wrong that I had to catch:** AST comparison caught formatter-shifted dash whitespace and Codex restored original JSX. Temporary API probes used an unresolved module path, wrong operation filter and assumed lunch-crossing weekday hours must be rejected; corrected the probe against current code and the explicit weekend contract (NEXT-021), without production changes. Native end-time selection was not confirmed as changed, so browser review is recorded as the observed09:00–17:00draft. No manual owner catch is claimed.

**One decision I can explain without AI:** Schedule reviews must hold copied rows and the doctor/date captured when review opens. Confirmation must not silently use later draft edits, and losing a write response must never cause automatic resubmission.


## FI-09 Step 7d — Care dialog state and presentation — 2026-11-23

**Tool(s) used:** Codex, shell/Python, TypeScript AST/typechecks, Yarn/Node tests, React SSR, Next Webpack, native Chrome and disposable Next/Nest/MongoDB fixture.

**What I asked for:** Continue the next refactoring slice and finish the interrupted ActionDialog work.

**Pre-planning:** Verified Next e7e84b4/backend919b4a9, instructions/session/bug records and Step7; traced dialog callers, API preflight/mutation/reconciliation and mounted ownership. Read installed Pages Router guidance before implementation.

**Planning:** Extract feature-specific request/state coordination while retaining the complete Dialog JSX, public props, parent identity keys and original sequence.

**Implementation process:** Extracted useCareAction; view422→251physical lines,222-line hook. AST checks preserve four handlers, profile call, abort cleanup and full JSX. Types/noUnused/210tests(12new)/isolated production build pass; final source matches build. Production hook with real API adapters verifies postcommit lost booking reply→single record/no replay, structured conflict/consent reset, atomic appointment→waitlist and lost withdrawal reply→terminal read/no replay. Native Chrome returned blank capture/no form controls after reload; browser acceptance remains unverified. Closed owned tab, stopped verified runner97065/Nest97099/Mongo; four ports closed/tempDB+uploads removed. Updated architecture/session/NEXT-019. No sprint covers date; backend plan remains protected.

**What I kept as-is:** Public props/JSX, request ordering, consent/forfeit reset, stale/duplicate/abort guards, mounted uncertain state, read-only reconciliation, clients and parent keys.

**What I changed or rejected, and why:** A focused hook isolates coordination with no generic request abstraction, new retry, dependency, API or style change. All four Step7 slices are implemented; browser gaps remain for final acceptance. No staging/commit/push/deploy or protected application changes.

**Something the AI got wrong that I had to catch:** No AI implementation error identified during this task. A resumed record lookup used a Next-relative path from the backend worktree and failed read-only; corrected the cwd. Native blank capture and sandbox-blocked localhost access are environment limits; the integration probe passed with reviewed localhost access. No manual owner catch is claimed.

**One decision I can explain without AI:** A lost response can follow a committed write. Checking current records must preserve the original baseline and must never automatically repeat the mutation.


## FI-09 Step 8 — Close frontend refactoring acceptance — 2026-11-23

**Tool(s) used:** Codex, shell/Python, TypeScript AST/types, Yarn/Node tests/Next Webpack, npm/Jest/oxlint, native Chrome, disposable Next/Nest/Mongo and official BullMQ web documentation.

**What I asked for:** Do Step8 and mark Step7 completed.

**Pre-planning:** Verified clean Next ea8c789/backend919b4a9, instructions/session/bug records, original plan and all four frontend commits. Read installed Pages Router state guidance before removing an unused type.

**Planning:** Review baseline ownership/dependencies, remove only demonstrated unused code, run relevant checks, finish prior browser gaps and maintain each worktree's owning records. The explicit Step8/Step7request authorizes the backend plan/roadmap update.

**Implementation process:** Removed unused CareActionState export. Types/noUnused210tests/fresh isolated production build pass; source matches build, no dependency diff from Next77c63de. Backend959tests/build/full types/lint pass (1,169total); both audits zero. Real hooks/adapters and Chrome verify profile crop/keyboard/zoom,503draft retention and explicit successful retry, real square image readback,390×844lower profile controls. Mobile conflict/replacement resets/requires both consents; keyboard confirm produces ACTIVE receipt. Fresh fixture postcommit503booking and cancel reconcile with1mutation each/1patient appointment. Updated architecture/AI/session/NEXT-019/NEXT-022; plan marks7and8complete locally with limits. Signed out, restored viewport, declined credential saving, closed DevTools/owned tabs; both owned fixture generations stopped, final four ports closed and DB/uploads removed. No sprint covers date.

**What I kept as-is:** Mounted state/parent keys, API clients, request ordering, focus/consent/stale/abort guards, no app mutation retry, backend session/transaction/outbox guarantees. No setup/features change warrants README edits.

**What I changed or rejected, and why:** Deferred BullMQ/Redis for lack of measured need/operating budget; retained Mongo outbox/idempotency and conditional future design. Preserved unresolved destroyed-socket probe (2wire requests/conflict from1native click; transport cause unconfirmed) as NEXT-022. Deterministic postcommit503passes do not certify every transport failure. No appDB/env/flags/dependencies/providers/staging/commit/push/merge/deployment changes.

**Something the AI got wrong that I had to catch:** Codex corrected a syntax error in a temporary cleanup probe and an incomplete native chooser path using observed AX value; no production behavior changed. Initial combined recovery runner nonzero despite3passing assertions was rechecked with instrumentation: Jest/runner exit0, original cause unknown. No manual owner catch is claimed.

**One decision I can explain without AI:** A passing postcommit503reconciliation check and a failing destroyed-socket probe describe different failure modes. I can close the implemented refactor while keeping the unresolved transport finding visible without claiming every connection failure is verified.


## FI-09 Step8 — Socket-loss reconciliation correction — 2026-11-23

**Tool(s) used:** Codex, shell/Python, Git/source review, TypeScript/AST, Yarn/Node/Next Webpack, native Chrome, disposable Next/Nest/Mongo and official Chromium source via web search.

**What I asked for:** Start Step8after I challenged the premature completion claim.

**Pre-planning:** Verified existing uncommitted Step8work and backend919b4a9/Next ea8c789/main f79f81f. Read instructions/session/bug records and actual hook/adapter/contracts. Corrected current plan/roadmap/architecture/session to In progress before investigating; retained earlier passing evidence.

**Planning:** Identify JavaScript fetch versus browser transport replay using fixture-only per-fetch IDs and baseline comparison. Exercise real socket loss, correct the demonstrated recovery gap with no mutation replay, then verify/clean up before closure.

**Implementation process:** Baseline77c63deand current instrumented builds reproduced1fetch/2wire attempts on different TCP ports after pre-header response destruction. Chrome resend cause established; no second app submit. Actual truncated HTTP200body reconciles create/cancel. Recorded scope tradeoff before adding a narrow useCareAction guard: only attempted CREATE with a new owned same-kind/exact-target conflict enters existing reconciliation. Native exact-fault retest reaches CONFIRMED; actual reads verify1target, and ordinary different-slot conflict retains choices. Added10regressions (real Response streams/actual adapter, positive/negative matches, preflight failure and failed/ambiguous recovery):220Next tests/types/noUnused and corrected instrumented/uninstrumented builds pass. Prior959backend tests/checks/audits retained because production backend source/dependencies unchanged;1,179coverage total, not all rerun. Sources match build; tracer absent from production document. Updated plan/roadmap/owning architecture/logs/registers; Step8closed only after fix and verified cleanup. No sprint covers date.

**What I kept as-is:** Existing UI/keys/consents/API/session/backend transactions/policy/feature gates/dependencies, normal conflicts and uncertain read-only/no-app-replay behavior. BullMQ defer and production/provider/container/grace/B-033limits remain.

**What I changed or rejected, and why:** Corrected the false-conflict recovery gap instead of waiving the unfavorable result. Did not override browser networking or add queue/idempotency infrastructure. Temporary fetch-ID scripts/fault middleware are outside repo source. Both synthetic accounts signed out, credential saving declined, owned tab closed and all5ports/processes/DB/uploads cleaned. No staging/commit/push/deploy/appDB/env/live provider changes.

**Something the AI got wrong that I had to catch:** I challenged the claim that Step8was complete while a required socket-disconnect finding remained unresolved. Codex had confused documented limitations with passed acceptance (B-038). It reopened status, established the cause against baseline, added the scoped fix and only then closed acceptance. The recovery gap itself predates the refactor; the premature completion claim was the agent's mistake.

**One decision I can explain without AI:** One JavaScript fetch can appear twice on the wire when a browser retries a reused connection. The client must read current owned state before treating the resulting new exact-slot conflict as a request failure; it must never issue another mutation to check.

## FI-05 Step 3 clinic statistics API adapter — 2026-12-03

**Tool(s) used:** Codex, TypeScript, Node test runner, GraphQL validation and Next.js production build.

**What I asked for:** Implement Step 3 of FI-05.

**Pre-planning:** The backend exposes clinic statistics by scheduled visit date. The Next workspace already shares a bearer-authenticated, no-store transport with booking reads.

**Planning:** Add the query and types in the workspace module and validate the response before it reaches the Statistics tab.

**Implementation process:** Added the API adapter and five tests covering successful and empty results, request scope, error codes, invalid data and cancellation. Typecheck, all 225 tests, schema validation of the query and an isolated production build passed. The Statistics tab and live integration are pending.

**What I kept as-is:** The existing session and workspace transport.

**What I changed or rejected, and why:** The adapter treats incomplete or inconsistent counts as unavailable so the UI can distinguish an error from an empty period.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** The dates describe the requested period. The authenticated clinic determines whose visits are counted.

## FI-05 Step 4 clinic Statistics tab — 2026-12-03

**Tool(s) used:** Codex, TypeScript, Node tests, an isolated Next.js production build and headless Chrome.

**What I asked for:** Update the FI-05 plan and implement Step 4 with a monthly outcomes donut. Plan the line chart as a separate follow-up.

**Pre-planning:** The existing clinic aggregate provides all status and outcome totals. Trend data needs date buckets.

**Planning:** Use the same selected period for the count cards, status bars and donut. Calculate the donut from recorded outcomes and show unresolved visits separately.

**Implementation process:** Added the clinic-only workspace section, clinic date controls, charts and abortable refresh behavior. Typecheck, 230 tests and production build passed. Chrome with synthetic API responses verified keyboard activation, 390px layout, date controls, missing profile timezone fallback, stale/empty states, session expiry and doctor visibility. Combined live-stack acceptance remains Step 5.

**What I kept as-is:** The authenticated statistics query and server count definitions.

**What I changed or rejected, and why:** Used CSS charts and text labels with the existing counts. The usage line remains a follow-up because it needs daily or monthly totals.

**Something the AI got wrong that I had to catch:** The initial Chrome probe sent an ineffective Enter event and timed out. The disposable probe now uses Space with browser key-event metadata and verifies focus and activation.

**One decision I can explain without AI:** Restricting donut percentages to recorded outcomes makes the three slices meaningful. Showing the unresolved count separately makes the denominator clear.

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

## FI-11 detailed doctor and clinic profiles — 2026-12-03

**Tool(s) used:** Codex; Sol 6.1 architecture review and available Terra 6.1
component delegation (the instructed Terra 5.6 was unavailable); TypeScript,
Node tests, isolated Next production build, real Nest/disposable MongoDB and Chrome.

**What I asked for:** Save review suggestions to future improvements and implement
card-linked detailed doctor/clinic pages with photos/background and slot calendars.

**Pre-planning:** I traced the current cards, public member/profile DTOs and public
slot API, inspected installed Next routing docs and the MediBridge reference, and
confirmed that optional background fields required backend support.

**Planning:** I kept Next changes in this worktree and, after explicit permission,
backend fields/roadmap in the backend worktree. I reused clinic-timezone slot reads
and existing booking links, preserving the backend as final booking authority.

**Implementation process:** I added dedicated profile routes, card navigation,
partial-error retries, public backgrounds, My Page doctor edits, clinic doctor
selection, monthly availability and disabled dates. All238tests/types and isolated
production build pass. Real API/Mongo/Chrome acceptance verifies saved background,
wrong-role denial, public pages, photo, full-day disabling, keyboard date selection,
booking link/click-through, clinic calendar, missing-ID state and390px layout with
Los Angeles browser timezone. I visually inspected the mobile screenshot. No sprint
covers December3; closed records are preserved. Production remains unverified.

**What I kept as-is:** Patient booking review/auth/conflict handling, scheduling
rules, image ownership and backend data authority. Main checkout is unchanged.

**What I changed or rejected, and why:** I show five empty stars labeled No patient
ratings yet; actual review submission and score aggregation remain roadmap FI-12.
Backend FI-11–15 contains the shared plan and future suggestions.

**Something the AI got wrong that I had to catch:** Review caught uppercase clinic
IDs passing validation but producing an empty team; I now use the API's canonical
clinic ID. I corrected test-harness method/cwd assumptions and a temporary native
Enter probe (missing Enter text); final checks pass.

**One decision I can explain without AI:** I fetch month availability before
allowing date selection so full dates are disabled rather than discovered afterward.

## FI-13 Step 1 — booking progress and profile handoff — 2026-12-03

**Tool(s) used:** Codex, apply_patch, installed Next documentation/reference source,
TypeScript, Node tests, isolated Webpack build, real Nest/owned Mongo replica and
headless Chrome with in-memory email delivery.

**What I asked for:** Start the refined clearer-booking plan, stopping after its
first implementation step for manual review/commit.

**Pre-planning:** I checked clean next/backend worktrees, owning instructions/logs,
FI-13 scope, current selection/slot/session/dialog flows and real API contracts.
The existing auth return already preserves exact booking parameters.

**Planning:** I opted profile links into one-time verified review, kept legacy
links manual and used completed-read keys so old slot data cannot open a new
selection. I retained the mutation/reconciliation state machine and worktree split.

**Implementation process:** I added profile review intent, useBookingHandoff,
completed slot-read keys, edit/close suppression and accessible progress in form/
dialog. All249tests/types and isolated production build pass. Real API/Chrome
verifies guest sign-in and patient signup return to review with no write, close/
refresh/Back/reload without automatic writes, stale/invalid and legacy links, plus
390px keyboard explicit confirmation yielding one appointment. Email was captured
in memory only; settled mobile screenshot inspected. Steps2–4 and production remain
pending. No sprint covers December3; closed history is unchanged.

**What I kept as-is:** API schema, backend application, patient/session ownership,
booking policies, consent/Keep/Replace, lost-response reconciliation, packages and
main checkout. No staging/commit/push/merge/deployment.

**What I changed or rejected, and why:** I blocked automatic review for waitlists
and replacement links, and kept waitlist progress distinct from confirmation.
I avoided resetting the existing action lifecycle during target/receipt changes.

**Something the AI got wrong that I had to catch:** I corrected the temporary
logout probe to include required JSON/session headers after it was rejected; the
application session boundary was correct. Syntax checking caught an extra bracket
in the temporary browser harness, and I waited for modal animation before its
final screenshot instead of judging a transitional frame.

**One decision I can explain without AI:** A profile link may open a freshly
checked review, but only an explicit confirmation may send the booking request.

## FI-13 Step 2 — monthly booking and waitlist modes — 2026-12-03

**Tool(s) used:** Codex, source/reference/installed-doc review, apply_patch, Yarn,
TypeScript, Node tests, isolated production build and Chrome against real Nest and
owned replica MongoDB. Test faults/flags stayed inside the disposable fixture.

**What I asked for:** Implement Step2 of the refined booking journey in the next
worktree, preserving backend/shared records in their own worktree.

**Pre-planning:** I checked Step1 source and clean Next state, existing dirty shared
backend records, profile availability helpers and public slot/flag contracts.

**Planning:** I kept draft selection separate from keyed monthly results, shared
eligibility/date-grid logic with profiles, and kept explicit appointment/waitlist
choices. Nest remains the authority for availability and final writes.

**Implementation process:** I added monthly read/selection composition, mode-aware
eligible dates/times, stale/read-error suppression, cutoff clock and shared keyboard
calendar; adapted meaningful handoff tests to the composed state and added7tests.
All256tests/types/isolatedbuild pass. Real API/Chrome covers full/closed/held and48h
rules, mode/consent reset, paused enrollment, specialty edits, read outage/retry,
keyboard/390px month navigation and one explicit ACTIVE waitlist plus one explicit
CONFIRMED visit. Profile handoff regression passes. Screenshot inspected; fixture
cleaned. No sprint covers this date; Steps3–4 and rollout remain pending.

**What I kept as-is:** Backend source/API/configuration, booking conflicts,
Keep/Replace, action consent and uncertain-write reconciliation, dependencies,
main checkout and prior backend documentation changes. No Git mutations/deploy.

**What I changed or rejected, and why:** I removed duplicate profile date-grid code,
kept full dates disabled in booking mode while exposing eligible dates in waitlist
mode, and used server eligibility rather than inferred office hours or enrollment.

**Something the AI got wrong that I had to catch:** An existing handoff test caught
that the first monthly snapshot key omitted exact-link/review intent; I added those
inputs so changed entry links abort old reads. I corrected a quoted selector in the
temporary Chrome probe; production UI was unaffected. I also reran a test command
from the correct application directory after a path-only failure.

**One decision I can explain without AI:** A full day can be unavailable to book
but still offer an eligible waitlist; separate modes make that distinction explicit.

## FI-13 Step 3 — clearer review, editing and receipts — 2026-12-04

**Tool(s) used:** Codex, installed Next/MUI declarations and reference/source review,
apply_patch, TypeScript/Node tests, isolated Webpack build and Chrome with real
Nest/owned MongoDB. Fault injection stayed in the temporary acceptance fixture.

**What I asked for:** Implement Step3 of the refined booking journey, preserving
worktree boundaries and the existing booking safety behavior.

**Pre-planning:** I checked clean Next state, existing dirty backend shared records,
review/dialog/action/profile flows, cancellation enforcement and receipt types.

**Planning:** I used one detailed summary, profile-read readiness/retry, explicit
Change time with focus and original-commitment retention, accurate receipt links
and known-slot rejection recovery while retaining uncertain-write reconciliation.

**Implementation process:** I added the detailed review/photo/address/timezone,
essential-profile gate, Change time, Confirm appointment, receipt heading/queue/
links and read-only status labels. All266tests/types/isolatedbuild pass. Real API/
Chrome verifies missing-profile retry, photo fallback,390px/keyboard editing, slot
race, double click, returned detail, explicit atomic replacement, truncated committed
reply with recovery failure and later read-only success, and waitlist receipt.
Screenshot inspected; owned fixture cleaned; no external email. No sprint covers
December4; Step4/production and human usability observation remain pending.

**What I kept as-is:** Backend source/API/config/dependencies, patient ownership,
Keep/Replace and consent semantics, current-query state on ordinary edits,
transaction policy, uncertain-write reconciliation, main checkout and Git state.

**What I changed or rejected, and why:** I block new confirmations until identity/
timezone is known, but allow uncertain requests to recover by reads even if public
profiles fail. Change time preserves a replacement original; it never cancels it.

**Something the AI got wrong that I had to catch:** I noticed during source review
that the first detailed-summary edit covered the original comparison but omitted
the requested visit. I corrected the requested summary before final checks. No
runtime acceptance error was identified in the final implementation.

**One decision I can explain without AI:** A missing public profile can block a new
booking review, but must not block checking whether an earlier request committed.

## FI-10 Step 1 — Browser demo entry — 2026-12-06

**Tool(s) used:** Codex, apply_patch, Yarn, TypeScript, Node tests, Next Webpack,
and headless Chrome DevTools.

**What I asked for:** Start implementing the agreed browser demo plan.

**Pre-planning:** I found FI-10 on the backend worktree, checked the Next
worktree and traced session initialization, sign-in and the shared layout.

**Planning:** I chose plain anchors across the demo boundary and native buttons
to switch fictional roles within the demo shell.

**Implementation process:** I added `/demo`, the sign-in entry, role switcher,
scoped styles and the session bootstrap exception. Typecheck, all 266 existing
tests and the isolated production build passed. Chrome confirmed signed-out
entry, keyboard activation, 390px layout, reload, zero demo API requests or live
session channels, and preservation of synthetic cookie and storage values.
Fixtures, persistence, expiry, reset and appointment actions remain pending.

**What I kept as-is:** I preserved the live sign-in flow and session bootstrap
on existing pages.

**What I changed or rejected, and why:** The role is component state until the
planned browser storage layer is added in Step 2.

**Something the AI got wrong that I had to catch:** I gave the temporary browser
runner a name that collided with its request counter and sent an incomplete
Enter event in the keyboard probe. The runner exposed both problems. I renamed
the launcher and checked native Space activation before recording the pass.

**One decision I can explain without AI:** Loading a new document on entry and
exit keeps the live session lifecycle on the live page.

## FI-10 Step 2 — Persist browser demo sessions — 2026-12-06

**Tool(s) used:** Codex, apply_patch, Yarn, TypeScript, Node tests, Next Webpack,
and headless Chrome DevTools with real IndexedDB.

**What I asked for:** Implement Step 2 of the browser demo plan, including
fixtures, persistence, expiration and reset.

**Pre-planning:** I checked the committed Step 1 shell and the existing
clinic-local date helpers, appointment types and confirmation dialog patterns.

**Planning:** I chose one versioned workspace record and a transaction that
checks the deadline, session ID and generation before each write.

**Implementation process:** I added Seoul-relative fixtures, role persistence,
the countdown, confirmed reset, restart and cross-tab refresh. Typecheck,
266 existing tests and an isolated production build passed. Chrome verified
390px layout, exact expiry, storage denial and rollback, reload, stale
confirmation rejection, visibility recovery and separate browser contexts.
It observed zero demo API calls. A real authenticated round trip and appointment
workflow acceptance are pending.

**What I kept as-is:** I kept the dedicated demo shell and document navigation
added in Step 1. The demo never wrote to the live session or browser storage keys.

**What I changed or rejected, and why:** I retained a minimal marker after
discarding the expired workspace so revisiting the route can offer an explicit
restart and preserve the meaning of the 60-minute limit.

**Something the AI got wrong that I had to catch:** No AI error identified during this task.

**One decision I can explain without AI:** Reset increments the generation in
the same transaction as restoring the fixtures. A confirmation from another
tab that was opened before reset cannot write to the restored workspace.

## FI-10 Step 3 — Local appointment workflows — 2026-12-06

**Tool(s) used:** Codex, apply_patch, Prettier, Yarn, TypeScript, Node tests,
Next Webpack and headless Chrome DevTools with real IndexedDB.

**What I asked for:** Implement the demo booking, calendar, appointment action
and statistics workflows from Step 3.

**Pre-planning:** I checked the committed demo session, reusable calendar grid
and report presentation, and the FI-05 count boundaries.

**Planning:** I used one local action adapter in the existing transaction so
the Patient, Doctor and Clinic views would read the same committed records.

**Implementation process:** I added booking, Patient and Clinic cancellation,
Doctor and Clinic calendars, and completed and no-show outcomes. I reused the
clinic report presentation and counted scheduled visits by Seoul date. Typecheck,
271 tests and the isolated production build passed. Chrome verified the
390px walkthrough, both outcomes, matching report charts, duplicate and stale
confirmation rejection, storage rollback, reload and zero demo API calls.
The session regression suite passed. Classroom acceptance and an authenticated
round trip remain in Step 4.

**What I kept as-is:** I preserved the live statistics loader and existing
calendar behavior for live callers.

**What I changed or rejected, and why:** I defaulted the demo report to the
full fixture period so an exercise that straddles a month boundary shows both
the past and future seeded visits.

**Something the AI got wrong that I had to catch:** The report showed
`1 visits` when a single visit remained unresolved. I spotted it during the
walkthrough and corrected the singular counts before the final checks.

**One decision I can explain without AI:** Checking slot availability inside
the same transaction as booking prevents two tabs from committing the same slot.

## FI-10 Step 4 — Classroom acceptance — 2026-12-06

**Tool(s) used:** Codex, apply_patch, Yarn, TypeScript, Node tests, Chrome DevTools,
production Next, Nest and a disposable MongoDB replica set.

**What I asked for:** Finish FI-10 classroom acceptance and record the result.

**Pre-planning:** I checked the Step 3 commit, existing session and workflow
evidence, and the shared plan's desktop, mobile and live-session checks.

**Planning:** I used a repeatable headless Chrome check for both viewport sizes
and a separate disposable backend for the actual signed-in round trip.

**Implementation process:** I added `yarn test:demo-browser` and ran it against
an isolated production build at 1280px and 390px. Typecheck and 271 tests passed.
Chrome verified role switching, booking, both outcomes, report counts, stale
confirmations, storage denial and rollback, cross-tab refresh and exact expiry.
The signed-in check preserved the refresh cookie, browser storage and real
appointment. Chrome and Nest recorded zero demo requests, and the MongoDB data
matched across all 16 collections.

**What I kept as-is:** The demo and live application source and dependencies
needed no changes for acceptance.

**What I changed or rejected, and why:** I kept the repeatable viewport check
independent of the backend. The signed-in check used a separate synthetic stack.

**Something the AI got wrong that I had to catch:** A selector string initially
failed syntax validation. The first browser probes also advanced after matching
the booking row on the wrong role or the reset dialog’s mention of Patient view.
I corrected the selector and waited for the committed role heading before
asserting its contents. The corrected probes passed.

**One decision I can explain without AI:** Checking requests and comparing the
database during the demo verifies isolation while a real live session exists.

## Automate MedConnect production deployments — 2026-12-08

**Tool(s) used:** Codex, Git fixtures, existing deployment tests, and Vercel documentation.

**What I asked for:** Deploy application fixes, chores, features, and security
updates from GitHub Actions while skipping documentation changes.

**Pre-planning and planning:** I identified the separately hosted API and
frontend and checked how to route Vercel production deployments through Actions.

**Implementation process:** The workflow selects affected apps, uses the
existing VPS deploy script, and runs the Vercel CLI for the frontend. I verified
13 push scenarios, eight mocked VPS checks, and workflow syntax. VPS and Vercel
production access still need verification.
