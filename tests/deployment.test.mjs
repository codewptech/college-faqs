import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { context } from "./helpers/context.mjs";

const root = resolve(".");
const prepare = resolve("scripts/prepare-release.sh");
const verify = resolve("scripts/verify-release.sh");
const deploy = resolve("scripts/deploy-release.sh");

test("release archive packages only the selected commit and rejects unavailable or mismatched revisions", () => {
  const dir = mkdtempSync(join(tmpdir(), "college-release-test-"));
  try {
    const repository = join(dir, "persistent");
    mkdirSync(repository);
    const git = (...args) =>
      execFileSync("git", ["-C", repository, ...args], {
        encoding: "utf8",
      }).trim();
    git("init", "--quiet");
    writeFileSync(join(repository, "approved.txt"), "CI-approved source\n");
    git("add", ".");
    git(
      "-c",
      "user.name=Disposable test",
      "-c",
      "user.email=test@example.invalid",
      "commit",
      "--quiet",
      "-m",
      "CI fixture",
    );
    const revision = git("rev-parse", "HEAD");
    writeFileSync(join(repository, "untracked-route.vue"), "unreviewed source");
    writeFileSync(
      join(repository, ".env"),
      "PRIVATE_RUNTIME_MARKER=outside-context\n",
    );
    writeFileSync(join(repository, "approved.txt"), "local modified source\n");
    const output = join(dir, "release");
    execFileSync("bash", [prepare, repository, revision, output]);
    assert.equal(
      readFileSync(join(output, "approved.txt"), "utf8"),
      "CI-approved source\n",
    );
    assert.equal(
      readFileSync(join(output, ".release-revision"), "utf8").trim(),
      revision,
    );
    assert.equal(existsSync(join(output, "untracked-route.vue")), false);
    assert.equal(existsSync(join(output, ".env")), false);
    assert.equal(
      readFileSync(join(repository, "approved.txt"), "utf8"),
      "local modified source\n",
    );
    assert.equal(existsSync(join(repository, "untracked-route.vue")), true);
    for (const value of ["", "main", "0".repeat(40)]) {
      const destination = join(dir, `rejected-${value || "empty"}`);
      assert.notEqual(
        spawnSync("bash", [prepare, repository, value, destination]).status,
        0,
      );
      assert.equal(existsSync(destination), false);
    }
    const mismatch = spawnSync(
      "bash",
      [
        resolve("scripts/deploy-release.sh"),
        output,
        "1".repeat(40),
        repository,
      ],
      { encoding: "utf8" },
    );
    assert.notEqual(mismatch.status, 0);
    assert.match(mismatch.stderr, /packaged revision mismatch/);
    assert.notEqual(
      spawnSync("bash", [prepare, repository, revision, output]).status,
      0,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test(
  "release gate uses the application database and rejects unreachable or incompatible catalogs",
  { timeout: 60_000 },
  async () => {
    const dir = mkdtempSync(join(tmpdir(), "college-release-gate-"));
    const prisma = new PrismaClient({
      datasourceUrl: context.database,
      log: [],
    });
    try {
      // Replace only Docker transport: run the real private probe with the running
      // application's settings. Host DATABASE_URL/DIRECT_URL cannot override them.
      const docker = join(dir, "docker");
      writeFileSync(
        docker,
        `#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
const args=process.argv.slice(2), i=args.indexOf('node');
if (args.includes('-e')) process.exit(0);
const r=spawnSync(process.execPath,[process.env.PROBE_SOURCE],{stdio:'inherit',env:{...process.env,DATABASE_URL:process.env.APPLICATION_DATABASE_URL,SUBMISSIONS_ORIGIN:process.env.APPLICATION_ORIGIN}});
process.exit(r.status ?? 1);
`,
        { mode: 0o700 },
      );
      const gate = (database) =>
        spawnSync("bash", [verify], {
          encoding: "utf8",
          timeout: 25_000,
          env: {
            ...process.env,
            PATH: `${dir}:${process.env.PATH}`,
            PROBE_SOURCE: join(root, "scripts/check-submission-readiness.mjs"),
            APPLICATION_DATABASE_URL: database,
            APPLICATION_ORIGIN: context.origin,
            DATABASE_URL: context.database,
            DIRECT_URL: context.database,
          },
        });
      const good = gate(context.database);
      assert.equal(good.status, 0, good.stderr);
      assert.match(good.stdout, /RELEASE_READY/);
      const unreachable = gate(
        "postgresql://unreachable@127.0.0.1:1/unused?connect_timeout=1",
      );
      assert.notEqual(unreachable.status, 0);
      assert.match(unreachable.stderr, /RELEASE_NOT_READY/);
      let renamed = false;
      try {
        await prisma.$executeRawUnsafe(
          'ALTER TABLE "mba_mentor" RENAME TO "release_gate_missing_table"',
        );
        renamed = true;
        const incompatible = gate(context.database);
        assert.notEqual(incompatible.status, 0);
        assert.match(incompatible.stderr, /RELEASE_NOT_READY/);
        for (const result of [good, unreachable, incompatible]) {
          assert.doesNotMatch(
            result.stdout + result.stderr,
            /postgresql:\/\/|synthetic-only|prisma\.(?:error|query)/,
          );
        }
      } finally {
        if (renamed)
          await prisma.$executeRawUnsafe(
            'ALTER TABLE "release_gate_missing_table" RENAME TO "mba_mentor"',
          );
      }
      assert.equal(
        gate(context.database).status,
        0,
        "readiness recovers after restoring the disposable table",
      );
    } finally {
      await prisma.$disconnect();
      rmSync(dir, { recursive: true, force: true });
    }
  },
);

test("release preflights before replacing the service and restores the prior image after verification fails", () => {
  const dir = mkdtempSync(join(tmpdir(), "college-deploy-"));
  try {
    const release = join(dir, "source");
    const runtime = join(dir, "runtime");
    const revision = "a".repeat(40);
    const log = join(dir, "docker.log");
    mkdirSync(join(release, "scripts"), { recursive: true });
    mkdirSync(runtime);
    writeFileSync(join(release, ".release-revision"), revision);
    writeFileSync(join(runtime, ".env"), "TEST_ONLY=1\n");
    writeFileSync(join(release, "compose.yaml"), "");
    writeFileSync(
      join(release, "scripts/verify-release.sh"),
      'printf "verify\\n" >> "$MOCK_LOG"\nexit "$MOCK_VERIFY"\n',
    );
    writeFileSync(
      join(dir, "docker"),
      `#!/usr/bin/env node
import { appendFileSync } from "node:fs";
const args = process.argv.slice(2);
const command = args[0] === "compose" ? args.find(arg => ["ps", "build", "run", "up", "stop"].includes(arg)) : args[0];
appendFileSync(process.env.MOCK_LOG, command + (command === "up" ? ":" + process.env.RELEASE_SHA : "") + "\\n");
if (command === "ps" && process.env.MOCK_PREVIOUS === "yes") console.log("current-container");
if (command === "inspect") console.log("sha256:" + "b".repeat(64));
if (command === "image" && args[1] === "inspect") console.log("a".repeat(40));
if (command === "run") process.exit(Number(process.env.MOCK_PREFLIGHT));
`,
      { mode: 0o700 },
    );
    const run = ({
      previous = "yes",
      preflight = "0",
      verification = "0",
    } = {}) => {
      writeFileSync(log, "");
      const result = spawnSync("bash", [deploy, release, revision, runtime], {
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${dir}:${process.env.PATH}`,
          MOCK_LOG: log,
          MOCK_PREVIOUS: previous,
          MOCK_PREFLIGHT: preflight,
          MOCK_VERIFY: verification,
        },
      });
      return {
        ...result,
        actions: readFileSync(log, "utf8").trim().split("\n"),
      };
    };
    const preflight = run({ preflight: "1" });
    assert.equal(preflight.status, 1);
    assert.match(preflight.stderr, /before service replacement/);
    assert.ok(!preflight.actions.some((action) => action.startsWith("up:")));

    const rollback = run({ verification: "1" });
    assert.equal(rollback.status, 1);
    assert.match(rollback.stderr, /RELEASE_ROLLED_BACK/);
    assert.deepEqual(rollback.actions.slice(-4), [
      "run",
      `up:${revision}`,
      "verify",
      `up:rollback-${revision}`,
    ]);

    const first = run({ previous: "no", verification: "1" });
    assert.equal(first.status, 1);
    assert.match(first.stderr, /RELEASE_STOPPED/);
    assert.equal(first.actions.at(-1), "stop");

    const success = run();
    assert.equal(success.status, 0, success.stderr);
    assert.match(success.stdout, /Production release accepted/);
    assert.deepEqual(success.actions.slice(-3), [
      "run",
      `up:${revision}`,
      "verify",
    ]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
