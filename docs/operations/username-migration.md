# Offline username migration

Run from `backend/` with an explicitly selected `MONGO_URI` (or the documented
environment fallback) pointing to the database you intend to migrate. A replica set
is required for transactional member updates. This is separate from booking migration.
The API now refuses startup unless the username backfill, unique index, strict
collection validator and record audit all pass. Member schema auto-DDL is disabled;
the migration explicitly installs its indexes after the backfill.

1. Build the backend. Take and verify a database backup before applying changes.
   Stop every API, worker and other member writer, and keep them stopped until the
   migration and startup verification succeed. Old binaries cannot be used as a
   write-enabled rollback after the new collection validation is installed.
2. Run a read-only dry run; it creates no collections or indexes. Use a new private
   report path each time (exclusive creation, mode `0600`). Console output contains
   counts only; reports may contain usernames and account IDs and must not be committed.

   ```bash
   npm run build
   npm run member:username:migrate -- --dry-run --report /private/tmp/username-audit.json
   ```

3. Review invalid/short usernames, normalized collisions and legacy Google accounts
   without trustworthy normalized keys. Resolve all affected accounts explicitly.
   A Google account can retain an already customized valid username by recording
   the same old/new value. Full names and other profile fields are not rewritten.
   All accounts, including inactive/deleted ones, participate in uniqueness.

   Example private resolutions file (replace the sample ID with the reviewed ID):

   ```json
   [
     {
       "memberId": "507f1f77bcf86cd799439011",
       "expectedMemberNick": "old",
       "memberNick": "Chosen#1"
     }
   ]
   ```

4. Repeat the dry run with `--resolutions /private/tmp/reviewed-usernames.json`.
   Unknown/stale/duplicate decisions and remaining conflicts block apply. A
   collection with non-simple default collation requires a separate reviewed data
   migration; this tool refuses it rather than weakening exact key comparisons.
5. With writers still stopped, apply the reviewed file:

   ```bash
   npm run member:username:migrate -- --apply --writers-stopped --resolutions /private/tmp/reviewed-usernames.json
   ```

   Omitting `--resolutions` is allowed for a clean database. Member changes commit
   in one transaction, followed by index installation and collection validation.
   Existing indexes/validation are preserved; no indexes are dropped. If DDL fails
   after backfill, keep writers stopped and rerun the same reviewed file. Completed
   decisions are recognized, so retries do not rename twice. Startup stays blocked
   until final verification passes. Do not delete the unique index to resolve a
   conflict; review the data. The tool is bounded to 100,000 members and does not
   support cyclic username swaps requiring temporary names.
6. Re-run the audit and start the migrated API only after all checks pass. A dry-run
   exit code of `2` means unresolved records; invalid arguments/apply failure use `1`.

`npm run test:username:integration` owns disposable MongoDB processes and tests
migration/recovery, raw database enforcement, case-variant signup/rename races,
Google key writes and CLI reports. It never loads the application database URI.
The database enforcement combines a [unique index](https://www.mongodb.com/docs/manual/core/index-unique/)
with [field-comparison validation](https://www.mongodb.com/docs/manual/core/schema-validation/specify-query-expression-rules/).
