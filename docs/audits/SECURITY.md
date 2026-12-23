# Security audit

This review covers repository configuration, documented controls, and test
coverage for MedConnect. The [reporting policy](../../SECURITY.md) explains how
to report a vulnerability privately.

| Area | Evidence reviewed | Follow-up |
| --- | --- | --- |
| Environment files and dependencies | Root and frontend ignore rules cover `.env` and `node_modules`. Git tracked neither at the time of review. | Review configured repository secret-scanning alerts before release. The file check covers paths in the current snapshot. |
| Sessions and private records | Backend route guards check the current member, and the frontend session proxy handles cookies. The accounts documentation separates public profiles from private data. | Confirm deployed session and origin settings against the runbook. |
| Booking authorization and consistency | The API defines patient and clinic scope. The booking suites cover conflict handling, role boundaries, and transaction behavior. | Run the disposable MongoDB suite for a release that changes the booking policy or storage. |
| Feature dependencies | The lockfiles record the backend npm and frontend Yarn dependency trees. | Review current dependency alerts and validate fixes with both application test suites. |

The review did not evaluate the live hosting configuration, scan Git history
for secret values, or certify the dependency set. See the [backend security
design](../architecture/architecture-backend.md#security-and-configuration),
[account API](../api/accounts.md), and [testing guide](../guides/TESTING.md).
