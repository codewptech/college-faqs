import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { loadConfigFromFile } from "@prisma/config";
import { TarArchive } from "archiver";
import readdirGlob from "readdir-glob";

const require = createRequire(import.meta.url);

test("Prisma config merging remains compatible with the scoped cycle-safe dependency", async () => {
  const consumer = createRequire(require.resolve("@prisma/config"));
  const { deepmerge } = await import(
    pathToFileURL(consumer.resolve("deepmerge-ts"))
  );
  const check = {
    schema: "prisma/schema.prisma",
    migrations: { path: "prisma/migrations" },
  };
  const merged = deepmerge(check, { migrations: { seed: "node seed.mjs" } });
  assert.deepEqual(merged, {
    ...check,
    migrations: { path: "prisma/migrations", seed: "node seed.mjs" },
  });
  assert.deepEqual(
    check.migrations,
    { path: "prisma/migrations" },
    "inputs remain unchanged",
  );
  const left = {},
    right = {};
  left.self = left;
  right.self = right;
  assert.doesNotThrow(
    () => deepmerge(left, right),
    "recursive config graphs do not exhaust the stack",
  );
  const dir = await mkdtemp(join(tmpdir(), "college-prisma-config-"));
  try {
    await writeFile(
      join(dir, "prisma.config.mjs"),
      `export default { schema: "prisma/schema.prisma", migrations: { path: "prisma/migrations" } };`,
    );
    const loaded = await loadConfigFromFile({ configRoot: dir });
    assert.equal(loaded.error, undefined);
    assert.equal(loaded.config.schema, join(dir, "prisma/schema.prisma"));
    assert.equal(loaded.config.migrations.path, join(dir, "prisma/migrations"));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("archive traversal preserves glob, brace, dotfile and exclusion behavior with scoped minimatch", async () => {
  const dir = await mkdtemp(join(tmpdir(), "college-archive-"));
  try {
    const source = join(dir, "source");
    await mkdir(join(source, "nested"), { recursive: true });
    for (const name of [
      "a.txt",
      "b.md",
      ".hidden.txt",
      "ignored.txt",
      "nested/c.txt",
      "nested/d.json",
    ])
      await writeFile(join(source, name), `fictional ${name}\n`);
    const options = {
      pattern: "**/*.{txt,md}",
      dot: true,
      ignore: "**/ignored.txt",
      nodir: true,
    };
    const files = await new Promise((resolve, reject) =>
      readdirGlob(source, options, (error, matches) =>
        error ? reject(error) : resolve(matches),
      ),
    );
    assert.deepEqual(files.sort(), [
      ".hidden.txt",
      "a.txt",
      "b.md",
      "nested/c.txt",
    ]);
    const archive = new TarArchive();
    const chunks = [];
    const completed = new Promise((resolve, reject) => {
      archive.on("data", (c) => chunks.push(c));
      archive.on("end", resolve);
      archive.on("error", reject);
      archive.on("warning", reject);
    });
    archive.glob(options.pattern, {
      cwd: source,
      dot: true,
      ignore: options.ignore,
      nodir: true,
    });
    await archive.finalize();
    await completed;
    const target = join(dir, "fixture.tar");
    await writeFile(target, Buffer.concat(chunks));
    const names = execFileSync("tar", ["-tf", target], { encoding: "utf8" })
      .trim()
      .split("\n")
      .sort();
    assert.deepEqual(names, files);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
