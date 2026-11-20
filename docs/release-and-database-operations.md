# Release and database operations

Current instructions, reviewed 20 November 2026. Older dated reports describe their own snapshots, including a former deletion of migrations; they do not override this document or the checked-in tree.

## Fresh disposable database

Use Node 24 and `npm ci`. The repository contains `prisma/migrations/20261102072913_init/migration.sql` and `migration_lock.toml`. The initial migration creates the eight enquiry tables and idempotency indexes. Preserve that history.

Create a **new, empty, disposable** PostgreSQL database using your local PostgreSQL tools. Supply explicit private shell variables pointing to that database (the direct and runtime connections must address the same database). Do not use a live target for this example:

```bash
export DATABASE_URL='postgresql://YOUR_LOCAL_TEST_ROLE@127.0.0.1:YOUR_PORT/YOUR_NEW_DISPOSABLE_DATABASE'
export DIRECT_URL="$DATABASE_URL"
export SUBMISSIONS_ORIGIN='http://localhost:3000'
npm run db:generate
npm run db:migrate:deploy
node node_modules/prisma/build/index.js migrate diff \
  --from-url "$DIRECT_URL" --to-schema-datamodel prisma/schema.prisma --exit-code
node scripts/check-submission-readiness.mjs
npm run dev
```

Replace the example URL before running it. Keep credentials out of logs and command transcripts. The diff command reports whether the fresh database matches the current Prisma schema; the readiness command is read-only. Normal builds generate the client and package the probe; they never migrate a database.

For automated tests, `PG_BIN` or the dedicated loopback `TEST_POSTGRES_URL` lets `npm run test:all` create and destroy its own empty random database. That suite currently provisions from the Prisma schema. The migration path above is independently verified during remediation; it is not a claim that the suite applies migration history.

## Existing or live database

A schema-compatible database can support Prisma Client regardless of its migration ledger. First obtain authorization to inspect the intended target; run the read-only readiness probe with the **application role and application runtime URL**. Use an authorized direct connection for any additional schema/history comparison. Preserve existing data and `_prisma_migrations` records/checksums. A compatible catalog does not authorize a reset, baseline, migration resolve, grant or other DDL.

Any live schema/history/role change needs a separate reviewed target, SQL/migration plan, recovery point and owner authorization. Never automatically apply the initial migration to a populated database or mark it applied to bypass a failure. No workflow or container startup runs migrations. `DIRECT_URL` is CLI-only and is not forwarded to the app container.

## Revision and runtime configuration

The CI checkout explicitly selects `github.sha`. Only after `npm ci`, `npm run test:all` and `npm run check:all` succeed does CI publish its verified SHA. The deploy job still has `needs: ci` and uses that output. The VPS fetches main and rejects a stale/missing/invalid SHA before release preparation. No push or deployment is authorized by merely editing these files.

The remote bootstrap is read with `git show SHA:scripts/prepare-release.sh`. That script validates a full commit ID and the Git archive's embedded commit ID, then extracts into a newly created private temporary directory. Only committed source enters the build; modified/untracked files in `/srv/webphin/apps/college-faqs` are left intact and cannot enter the archive. The temporary source is removed on exit. This requires the final owner changes and remediation to be committed in the eventual CI revision.

`scripts/deploy-release.sh` uses that extracted `compose.yaml`, with an absolute `RELEASE_CONTEXT`. The private runtime `.env` stays in the persistent directory **outside** the context and image; Compose receives it through `--env-file`. Keep that existing file protected and backed up. The context excludes `.env*` (except the public example), Git, dependencies and generated output. Runtime credentials are never build arguments.

The Compose project remains explicitly `college-faqs`, the service remains `college-faqs`, the project directory remains the persistent path, and the host binding remains `127.0.0.1:3002`. Thus releases replace the existing service instead of creating a second project based on a temporary directory name. There are no bind mounts or relative runtime volumes to relocate. The image is tagged `college-faqs-college-faqs:SHA`; its OCI revision label must match the selected SHA **before** startup. The label records source provenance, not a claim of bit-reproducible base images. Keep previous accepted images for operator recovery.

## Private release gate and failure handling

The workflow runs the candidate image's private database probe in a one-off Compose container before replacing the running service. This uses the candidate's runtime environment without publishing the service's host port. If this probe fails, the workflow stops before replacement.

Compose waits for the existing DB-independent `GET /api/health`. Then `scripts/verify-release.sh` verifies liveness and executes:

```bash
docker compose [the same global project/config options] exec -T college-faqs \
  node .output/server/private/scripts/check-submission-readiness.mjs
```

There is no public readiness endpoint. `exec` runs as the image's non-root user in the **running application container**, with its runtime `DATABASE_URL`, origin, role, filesystem/client and network namespace. No alternate/admin URL is supplied; a valid host `DIRECT_URL` or host database URL cannot make an unavailable application connection pass. Each Docker command is bounded to 15 seconds; the probe itself kills its child after five seconds. Invalid origin, connection/catalog/grant failure or timeout exits nonzero and prevents the success message.

The probe reads PostgreSQL catalogs only: required eight-table columns/types/lengths/nullability/defaults, usable primary/idempotency indexes, SELECT/INSERT privileges, schema USAGE, UUID function EXECUTE and RLS disabled under its existing contract. It prints only readiness categories, never URLs, query data, credentials or driver errors. It does **not** write a synthetic enquiry, initialize schema, inspect student rows, or prove arbitrary triggers/check constraints, live migration history, TLS policy or downstream follow-up. Local production-build persistence tests complement this read-only release gate.

`SUBMISSION_NOT_READY` plus `RELEASE_NOT_READY` means the release failed. The script retains the running image under a rollback tag before the build. If startup or verification fails after replacement, it restores the prior image using the current runtime configuration and confirms container health. If this is a first deployment, it stops the unverified service. A restore or stop failure is reported explicitly; an operator should inspect the service before retrying. On a restored version, verify the submission readiness appropriate to that image separately. Runtime configuration changes and database changes are separate operations and are outside this image rollback.

Production sign-off still needs an authorized hosted CI/deploy run and verification of the real proxy/origin, Neon connectivity/TLS/roles/schema, enquiry saving and recovery procedure. Local disposable results do not establish those hosted conditions.

## Diagnosing a development submission 503

Run `npm run db:check:dev` in the project root using the same runtime variables as `npm run dev`. With an alternate dotenv file, use `node --env-file=.env.local scripts/check-submission-readiness.mjs --development` and launch Nuxt with that same file. The command reads PostgreSQL catalogs with the application credential and never applies migrations.

| Diagnostic                           | Meaning and next check                                                                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL_MISSING`               | The environment reaching the app or probe has no usable database URL. Run from the project root and check the selected dotenv file.                                 |
| `SUBMISSIONS_ORIGIN_INVALID`         | An explicitly set origin is malformed. Use an exact browser origin such as `http://localhost:3000`, with the same hostname and port used in the browser.            |
| `P1000`, `P1010`                     | Verify the intended database role, credentials, and access.                                                                                                         |
| `P1001`, `P1002`, `P1017`            | Verify endpoint reachability and connection stability from the laptop.                                                                                              |
| `P1011`, `P1012`, `P1013`            | Verify TLS or the connection-string configuration.                                                                                                                  |
| `CATALOG_MISMATCH`, `P2021`, `P2022` | Check that the URL targets the intended database/schema and that the schema and grants match the app. Review the existing-database instructions before any changes. |
| `PROBE_TIMEOUT`                      | The bounded catalog probe did not finish. Check reachability and retry once after confirming the target is available.                                               |

The app returns `DATABASE_UNAVAILABLE` for recognized database failures. Its terminal logs a reason code without the database URL, credentials, or submitted details. If `/api/health` also returns `503 Dev server is unavailable`, check Nuxt's startup output: the dev worker is failing before the submission handler runs.
