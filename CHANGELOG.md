# Changelog

## [1.0.0] - Unreleased

The first MedConnect release brings doctor and clinic discovery, appointment
booking, and clinic scheduling into one application.

### Added

- Search doctors and clinics by name, city, and specialty. View doctor
  backgrounds, clinic teams, and available appointment times.
- Book, reschedule, or cancel visits and review appointment history in My
  Appointments. The booking calendar shows times in the clinic's time zone.
- Join or leave eligible waitlists, review booking conflicts, and receive
  in-app notices when the relevant features are enabled.
- Give clinic staff tools to review doctor affiliations, set hours and closures,
  manage phone and walk-in bookings, record visit outcomes, and view appointment
  statistics. Doctors can view their own schedules.
- Manage member profiles with email verification, profile image uploads, and
  Google sign-in when configured.
- Explore patient, doctor, and clinic workflows using fictional records in the
  isolated classroom demo at `/demo`.

### Security

- Enforce participant access to appointment records and keep private contact
  and credential fields out of public profiles.
- Rotate refresh tokens, rate-limit authentication requests, and enforce
  case-insensitive username uniqueness.

### Deployment

- Existing databases require the [username migration](docs/operations/username-migration.md).
- Booking and waitlist activation depend on the
  [booking rollout and readiness checks](docs/operations/booking-policy-v2.md).
