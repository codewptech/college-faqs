/** Private, read-only check. Does not load .env or expose an HTTP endpoint. */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validOrigin } from "../server/utils/submission-security.ts";
import { databaseFailureReason } from "../server/utils/submission-database-errors.ts";
import {
  readSubmissionCatalog,
  submissionCatalogCompatible,
} from "./submission-schema-contract.mjs";

const deadlineMs = 5_000;

async function probe() {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL.trim(),
    log: [],
    errorFormat: "minimal",
  });
  try {
    await prisma.$connect();
    if (!submissionCatalogCompatible(await readSubmissionCatalog(prisma))) {
      console.log("CATALOG_MISMATCH");
      process.exitCode = 1;
    }
  } catch (error) {
    console.log(databaseFailureReason(error) ?? "DATABASE_CHECK_FAILED");
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

const development = process.argv.includes("--development");
const origin = process.env.SUBMISSIONS_ORIGIN;

if (process.argv.includes("--probe")) {
  // Parent owns the hard deadline, including client initialization/disconnect.
  await probe().catch(() => {
    process.exitCode = 1;
  });
} else if (!process.env.DATABASE_URL?.trim()) {
  console.error("SUBMISSION_NOT_READY (DATABASE_URL_MISSING)");
  process.exitCode = 1;
} else if (
  !(development && origin === undefined) &&
  !validOrigin(origin ?? "", origin ?? "")
) {
  console.error("SUBMISSION_NOT_READY (SUBMISSIONS_ORIGIN_INVALID)");
  process.exitCode = 1;
} else {
  const child = spawn(
    process.execPath,
    [fileURLToPath(import.meta.url), "--probe"],
    {
      stdio: ["ignore", "pipe", "ignore"],
      env: process.env,
    },
  );
  let diagnostic = "";
  child.stdout.on("data", (chunk) => {
    diagnostic += chunk;
  });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    child.kill("SIGKILL");
  }, deadlineMs);
  const code = await new Promise((resolve) => {
    child.once("error", () => resolve(1));
    child.once("close", (status) => resolve(status === 0 ? 0 : 1));
  });
  clearTimeout(timer);
  if (code === 0) {
    console.log(
      "SUBMISSION_READY: eight-model catalog contract and grants compatible.",
    );
  } else {
    const result = diagnostic.trim();
    const reason = timedOut
      ? "PROBE_TIMEOUT"
      : /^[A-Z][A-Z0-9_]{0,39}$/.test(result)
        ? result
        : "DATABASE_CHECK_FAILED";
    console.error(`SUBMISSION_NOT_READY (${reason})`);
  }
  process.exitCode = code;
}
