import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { assertPackageContents, requiredPackagePaths } from "../scripts/check-package-contents.mjs";

const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

function packed(paths) {
  return { files: paths.map((path) => ({ path })) };
}

test("package contract includes runtime entry points and documented support files", () => {
  const required = requiredPackagePaths(packageJson, ["docs/usage.md", "tests/fixtures/sample.json"]);
  assert.ok(required.includes("dist/index.js"));
  assert.ok(required.includes("dist/index.d.ts"));
  assert.ok(required.includes("dist/cli.js"));
  assert.ok(required.includes("README.md"));
  assert.ok(required.includes("docs/usage.md"));

  assert.doesNotThrow(() => assertPackageContents(packed(required), packageJson, [
    "docs/usage.md",
    "tests/fixtures/sample.json",
  ]));
});

test("package contract reports missing runtime and support files", () => {
  assert.throws(
    () => assertPackageContents(packed(["README.md"]), packageJson, ["tests/fixtures/sample.json"]),
    /dist\/index\.js[\s\S]*tests\/fixtures\/sample\.json/,
  );
});

test("package contract normalizes ./ entry points", () => {
  assert.deepEqual(
    requiredPackagePaths({ main: "./dist/index.js", types: "./dist/index.d.ts", bin: { toolmirror: "./dist/cli.js" } }, []),
    ["dist/index.js", "dist/index.d.ts", "dist/cli.js", "README.md", "LICENSE", "SECURITY.md", "CHANGELOG.md", "CONTRIBUTING.md"],
  );
});
