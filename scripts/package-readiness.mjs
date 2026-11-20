/** Package the existing private probe beside Nitro's generated Prisma Client.
 * Node 24 runs its source TypeScript dependency without a second bundler.
 */
import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

for (const file of [
  "scripts/check-submission-readiness.mjs",
  "scripts/submission-schema-contract.mjs",
  "server/utils/submission-security.ts",
  "server/utils/submission-database-errors.ts",
]) {
  const destination = join(".output/server/private", file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(file, destination);
}
