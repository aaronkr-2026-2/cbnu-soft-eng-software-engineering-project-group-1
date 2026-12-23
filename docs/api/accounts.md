# Accounts and profiles

Use this reference for REST sign-in, GraphQL member reads and edits, and image uploads.

## Member authentication (REST)

Set `JWT_ACCESS_SECRET` to a cryptographically random secret of at least 32 bytes
in `.env` (for example, generate one with `openssl rand -hex 48`). Keep it private
and stable across restarts. Startup rejects missing or short secrets.

- `POST /member/email-verification/request` accepts `memberEmail` and a UUID v4
  `requestId`; request/resend returns a challenge ID and server-derived expiry/retry
  seconds. `POST /member/email-verification/verify` accepts the email, `challengeId`
  and six-digit string `code`, returning a single-use `emailVerificationToken`.
  See the [full contract and recovery rules](../../backend/EMAIL_VERIFICATION_PLAN.md#rest-endpoints-and-dtos).
- `POST /member/signup` returns 201. Required fields: `emailVerificationToken`, `memberEmail`,
  `memberPassword` (8–100 characters), `memberPhone` (international format such
  as `+821012345678`), and `memberNick` (Username: 6–40 English letters, numbers,
  or `_ # $ % ! & ?`). Surrounding whitespace is trimmed; capitalization is preserved.
  `memberFullName` is optional. Login still uses email, not username.
- `memberType` defaults to `USER`. `CLINIC` additionally requires `clinicName`;
  `clinicTimezone` defaults to `Asia/Seoul`. `DOCTOR` requires `clinicId` of an
  active clinic, a nonempty `doctorSpecializations` enum array, and
  `professionalLicenseNumber`. Doctors start with `PENDING` clinic affiliation.
  Public signup cannot create `ADMIN` accounts or set approval/status fields.
- `CLINIC` signup requires `location`, for example `"location": "SEOUL"`.
  Supported values match MediBridge: `SEOUL`, `INCHEON`, `BUSAN`, `JEJU`, `DAEGU`,
  `DAEJEON`, `GWANGJU`, `ULSAN`, `SUWON`, `SEJONG`. Missing/unsupported/null values
  are rejected. DOCTOR and USER signup must omit `location`.
- Clinics own city storage. Doctors choose a clinic with `clinicId`; their `location`
  is derived from that current clinic in signup/login/refresh responses, `getMember`,
  and `getDoctors`. Changing the affiliation or the clinic's city is reflected on
  the next response without copying a city onto doctor records. Directory hydration
  uses one batched clinic query. Legacy doctor city values are ignored.
  Missing/inactive/deleted clinics and legacy clinics without a city resolve to no
  city (`null` in GraphQL, omitted in auth JSON). No data migration, workplace-change
  endpoint or browser integration is included. Clinics can edit their own city through
  `updateMember`; doctors continue to inherit it.
- `POST /member/login` accepts `memberEmail` and `memberPassword`, returning 200. Unknown accounts, wrong passwords, non-email accounts, and suspended or
  deleted accounts return the same 401 response. Email is trimmed and lowercased;
  passwords are preserved exactly.
- Both return `{ member, accessToken, refreshToken }`. Member fields are explicitly
  allowlisted; password hashes, provider IDs, phone numbers, and license numbers
  are excluded. Passwords use salted scrypt (`N=32768, r=8, p=3`).
- Access tokens are HS256 JWTs valid for 15 minutes, with issuer `medconnect`,
  audience `medconnect-api`, subject equal to the member ID, and `tokenType=access`.
  The appointment endpoint verifies these claims and current member status;
  issuing a token does not itself protect booking or other routes.
- `POST /member/refresh` accepts `{ "refreshToken": "..." }` and returns
  a new token pair and member data. Refresh tokens are opaque random values;
  only SHA-256 hashes are stored in `member_sessions`. Each session lasts seven
  days from login/signup. Refresh rotates the token atomically without extending
  that deadline; reuse and expired sessions return 401. MongoDB TTL cleanup is
  supplemented by an explicit expiry check.
- Invalid/extra fields return 400; duplicate email, phone, nickname, or license
  returns 409. Authentication responses have `Cache-Control: no-store`.
- Authentication routes share a limit of 20 requests per minute per client IP
  per API process (429 on excess). For multiple instances, use a shared rate-limit
  store; configure trusted proxies explicitly for your deployment.

HTTP tests use Mongoose document validation with an in-memory persistence substitute;
they do not connect to Atlas. Email verification transactions, durable limits and
concurrency have separate disposable replica-set coverage. Separate clinic verification
and logout/revocation remain unimplemented; clinic-owned doctor affiliation review
is available through GraphQL. Protected booking
and appointment lookup are covered in the [appointments reference](appointments.md).

### Google sign-in (REST)

Google sign-in uses `google-auth-library` to verify an ID token. Set
`GOOGLE_CLIENT_ID` to your Google web application's client ID and configure its
authorized JavaScript origins for the frontend. `GOOGLE_CLIENT_SECRET` is not
used by this ID-token flow; keep any configured secret server-only. No Google
API access/refresh tokens are requested or stored.

The Next.js `/auth` page implements the following Google flow. Configure matching
`NEXT_PUBLIC_GOOGLE_CLIENT_ID` and backend `GOOGLE_CLIENT_ID` values, and register
the frontend origin in the Google Web client. Live account sign-in remains unverified:

1. Send `POST /member/google/nonce` with credentials included. It returns
   `{ "nonce": "..." }` and sets a five-minute HttpOnly nonce cookie.
2. Initialize Google Identity Services with the same client ID and the returned
   `nonce`. Its credential callback supplies the Google ID token.
3. Send `POST /member/google/login` with JSON `{ "idToken": "<credential>" }`
   and credentials included, preserving the cookie from step 1. Do not send
   phone, nickname, role, profile, or approval fields.
4. On success, the nonce cookie is cleared and the endpoint returns HTTP 200
   with `{ member, accessToken, refreshToken }`, matching existing authentication.

Google signature/audience/issuer/expiry checks and the token's nonce bind the
identity to this browser's sign-in attempt. The nonce is also a server-signed,
five-minute challenge; it cannot authorize protected appointment routes.
Production uses a Secure, host-only `__Host-medconnect_google_nonce` cookie with
`SameSite=None`; development uses `medconnect_google_nonce` with `SameSite=Lax`.
Use HTTPS in production and configure `CORS_ORIGINS` for the actual frontend.
Cross-site deployments also depend on the browser allowing the nonce cookie;
a same-site frontend/API deployment avoids third-party-cookie restrictions.

New identities become active `USER` accounts with `authProvider=GOOGLE`; phone
and password are omitted. The provider's trimmed display name supplies only the
full name (up to 100 characters). Every new account receives `google_user` plus
exactly eight random digits, such as `google_user00427139`, independently of that
name. Database username collisions are retried up to ten attempts. Both the display
username and its private lowercase key are saved together.
Existing Google usernames require explicit review during legacy migration; they
are never automatically renamed from their provider name.
Verified Google email and picture are copied when supplied. Email is optional;
unverified email is not persisted. Google `sub`, not email/name, identifies the account.

Returning accounts retain their nickname/profile/role. Suspended/deleted accounts
are rejected. Matching an existing email returns 409 without automatic linking
or overwriting; a dedicated account-linking flow is not implemented. This endpoint
cannot register a new doctor, clinic, or admin. Email/password signup still
requires phone and nickname.

Errors: 400 for invalid/extra input; 401 for invalid credentials, missing/mismatched/
expired nonce, or inactive accounts; 409 for account conflicts or exhausted
nickname retries; 503 for missing Google configuration or recognized provider
network/server failures. Both Google endpoints share the existing auth rate limit
and return `Cache-Control: no-store`.

Automated tests use locally signed tokens and a substituted public-key fetch to
exercise the real verification library with simulated persistence. Actual Google
browser sign-in and MongoDB uniqueness races have not been integration-tested.

## Get a User, Doctor, or Clinic member

Public GraphQL lookup of one active `USER`, `DOCTOR`, or `CLINIC` by MongoDB member ID
at `POST /graphql`, without an access token:

```graphql
query GetMember($id: ID!) {
  getMember(id: $id) {
    _id
    memberType
    memberStatus
    memberNick
    memberFullName
    memberImage
    memberAddress
    memberDesc
    clinicId
    clinicName
    clinicTimezone
    doctorClinicStatus
    doctorSpecializations
    location
  }
}
```

Variables: `{ "id": "<member-id>" }`. Doctor profiles include their clinic ID,
affiliation status, and specializations; clinic profiles include their name and
timezone. Both expose optional `location` as a GraphQL `Location` enum. Optional
GraphQL fields return `null` when absent. This lookup does not
require approved doctor affiliation; check `doctorClinicStatus` before offering
booking. It does not populate the related clinic or list a clinic's doctors.

Responses allowlist profile fields, excluding email, phone, password hashes,
license numbers, and authentication provider IDs, with `Cache-Control: no-store`.
Malformed IDs return `BAD_USER_INPUT`. Missing, suspended, deleted, and
`ADMIN` accounts return `NOT_FOUND`. Unavailable persistence returns
`SERVICE_UNAVAILABLE`.
GraphQL application errors appear in the `errors` array with HTTP 200.

Use the `_id` returned by signup/login for an active `USER`, `DOCTOR`, or `CLINIC`.
Signup defaults to `USER` when `memberType` is omitted; those accounts are also
returned by this query. Resolver execution logs include
`MemberResolver.getMember` and `GraphQL Query.getMember` start/completion/failure
messages without logging GraphQL arguments, query text, or response data.
Failure records include the status, with raw exception messages/stacks omitted.

### Public doctor directory

Call `getDoctors` at `POST /graphql` without an access token:

```graphql
query GetDoctors {
  getDoctors {
    _id
    memberNick
    memberFullName
    memberImage
    memberDesc
    doctorSpecializations
    location
  }
}
```

Returns active, nondeleted DOCTOR accounts with `APPROVED` clinic affiliation,
sorted by full name then ID and limited to 100. Uses the same public-field
allowlist as `getMember`, excluding private contact and credential fields.
Clinic details are not populated; pagination and ratings remain pending.
GraphQL application errors use the `errors` array; responses use `Cache-Control: no-store`.

## Image uploads (GraphQL)

Adapted from MediBridge's `imageUploader` and `imagesUploader` mutations using
[`graphql-upload-ts`](https://github.com/meabed/graphql-upload-ts). Send a multipart
POST to `/graphql` with a current Bearer access token and the
`Apollo-Require-Preflight: true` header. Keep Apollo's CSRF protection enabled.

```graphql
mutation UploadImage($file: Upload!, $target: String!) {
  imageUploader(file: $file, target: $target)
}

mutation UploadImages($files: [Upload!]!, $target: String!) {
  imagesUploader(files: $files, target: $target)
}
```

Copyable single-file request (replace the token and image path):

```bash
curl http://localhost:3333/graphql \
  -H 'Authorization: Bearer REPLACE_WITH_ACCESS_TOKEN' \
  -H 'Apollo-Require-Preflight: true' \
  -F 'operations={"query":"mutation($file: Upload!, $target: String!) { imageUploader(file: $file, target: $target) }","variables":{"file":null,"target":"member"}}' \
  -F 'map={"0":["variables.file"]}' \
  -F '0=@/path/to/photo.png;type=image/png'
```

- Targets: `member` (including doctor profile images) and `clinic`.
- Allowed formats: PNG, JPEG (`image/jpeg` or `image/jpg`), and WebP. MIME types
  and file signatures are checked; this does not perform full image decoding or malware scanning.
- Limits: 10 MB per file and 1–5 files per batch/request. Failed batches remove
  files already saved by that batch; failed writes remove temporary files.
- Returned values are public relative URLs such as `/uploads/member/<member-id>/<uuid>.png`.
  The owner ID comes from authentication. Fetch them from the API origin. Original
  filenames are not used as storage paths. Older flat upload URLs remain readable,
  but cannot be newly assigned or automatically deleted without proven ownership.
- Files are stored beneath `UPLOAD_DIR` (default `backend/uploads` when started
  from `backend/`). Temporary files are hidden from static serving. Persist this
  directory across releases; object storage and deletion/retention APIs are not implemented.
- Uploading returns URLs only; Save calls `updateMember` with the new `memberImage`.
  Browser upload/profile integration is pending. Upload only public images;
  these URLs are publicly readable and are not suitable for private medical records.

## My private profile (GraphQL)

The Next.js settings page can load the current account with a Bearer access token;
no member ID argument is accepted:

```graphql
query MyProfile {
  myProfile {
    _id
    memberType
    memberStatus
    memberNick
    memberFullName
    memberEmail
    memberPhone
    memberImage
    memberAddress
    memberDesc
    clinicId
    clinicName
    clinicTimezone
    doctorClinicStatus
    doctorSpecializations
    location
    canChangePassword
  }
}
```

`myProfile: MemberSelf!` derives identity from the authenticated account and reads
fresh profile data from the database. Doctor city remains derived from the current
active clinic. Optional missing fields return `null`. `canChangePassword` is true
for EMAIL accounts and false for Google/other providers, matching updateMember's
password-change rule. The frontend can use it to show password controls; the server
still enforces the rule during Save.

Load this query when opening settings and refresh the displayed profile after Save.
`updateMember.member` returns the same MemberSelf fields, including canChangePassword,
so the frontend can also use that response immediately. Expired/revoked tokens and
inactive/deleted accounts are rejected. Responses use `Cache-Control: no-store`.
Public `getMember`/`getDoctors` do not expose email, phone, or canChangePassword.
Neither self-profile operation exposes password hashes, provider IDs, authVersion,
or tokens. Frontend wiring and live database integration were not verified here.

## Update your member information (GraphQL)

Use one authenticated mutation for profile edits and optional password changes:

```graphql
mutation UpdateMember($input: MemberUpdateInput!) {
  updateMember(input: $input) {
    member {
      _id
      memberFullName
      memberNick
      memberPhone
      memberImage
      location
    }
    requiresLogin
    imageCleanupPending
  }
}
```

Send a Bearer access token. Example variables for a profile edit:

```json
{
  "input": {
    "memberFullName": "Example Name",
    "memberPhone": "+821012345678"
  }
}
```

All fields are optional; omitted fields remain unchanged. Empty updates and explicit
`null` values are rejected. Allowed fields are `memberFullName` (1–100 characters),
`memberNick` (Username: 6–40 English letters, numbers, or `_ # $ % ! & ?`;
case-insensitive unique), `memberPhone` (international format, unique), `memberImage`,
`memberAddress` (up to 300), and `memberDesc` (up to 2,000). Clinics may additionally
edit `clinicName` (1–150) and `location` (Location enum). Empty address/description
strings clear those fields. Account IDs, roles, email/provider, clinic affiliation,
and approval fields are controlled by the server. The authenticated account determines
ownership. Self-deletion accepts only `{ memberStatus: DELETED, deletionAgreement: true }`
as a dedicated `updateMember` branch and returns a nullable `member` with
`requiresLogin: true`. See the [account deletion contract](../../backend/ACCOUNT_DELETION_PLAN.md).
Phone changes update the stored contact; SMS verification is not implemented.
Username edits share signup validation and retain display capitalization after
trimming. The private `memberNickNormalized` field is updated atomically with the
display name; it is excluded from public/auth/self-profile contracts. `Alex_1` and
`alex_1` cannot coexist in a migrated database, while a user can change only the
capitalization of their own username. Suspended/deleted accounts also retain their
username reservation. Frontend availability controls and username labels remain later steps.

For database changes that enforce usernames, see the [offline username migration](../operations/username-migration.md).

To change an EMAIL account's password, include all three fields together, optionally
alongside profile edits:

```json
{
  "input": {
    "currentPassword": "your current password",
    "newPassword": "your replacement password",
    "confirmPassword": "your replacement password"
  }
}
```

The current password is verified, the new pair must match, and the new password must
be 8–100 characters. Password whitespace is preserved. Only its salted hash is stored;
confirmation/current-password values are not saved. Google-only accounts can edit
profiles but cannot set a local password here. Successful password changes increment
the member's internal authentication version: existing access tokens and refresh
sessions become unusable immediately. `requiresLogin: true` tells the frontend to
clear its local session and show login. The API does not issue replacement tokens.
Legacy credentials without a version remain valid only while the member version is zero.

Image flow: choose → validate → `imageUploader` → Save through `updateMember`.
Send the returned owner-scoped URL unchanged (`member` target for users/doctors,
`clinic` for clinics). The backend checks ownership/file existence and claims the
pending image before the database write. After successful Save it deletes only the
previously attached owned local image. An unchanged URL keeps the current image;
`memberImage: ""` removes it. External Google images and unowned legacy files are
never deleted automatically. Hidden persistent attachment markers prevent reuse of
retired URLs and are stored alongside the files; persist the entire `UPLOAD_DIR`.

Validation failures save none of the requested member fields. One conditional MongoDB
update applies profile/password changes; duplicate phone/nickname or concurrent saves
return GraphQL `CONFLICT`. Known failed saves release the new image claim for retry
and retain the old image. An unknown database write outcome conservatively retains
the claim. If old-file deletion fails after Save, the member edit stays successful
and `imageCleanupPending` is true. Unused uploads, retained markers, and cleanup retries
are left for the deferred cleanup tool; no background cleanup/retry job is implemented.

The response's `member` is an authenticated self-profile, including phone/email and
clinic-derived doctor city. Public `getMember`/`getDoctors` continue to exclude contact
and credential fields. Integration tests use real GraphQL validation, password helpers,
and filesystem writes with simulated persistence; live database/browser flows remain
unverified.
