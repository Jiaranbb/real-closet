import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Script } from "node:vm";

test("an isolated skill builds a portable file without exposing local paths", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "rack test "));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const skill = join(dir, "wardrobe-rack");
  cpSync(new URL("../skills/wardrobe-rack/", import.meta.url), skill, { recursive: true });
  const input = join(dir, "private photo.webp"),
    output = join(dir, "closet", "wardrobe.html");
  cpSync(join(skill, "assets/backing.webp"), input);
  const run = (...args) =>
    spawnSync(process.execPath, [join(skill, "scripts/build.mjs"), "--out", ...args], {
      cwd: dir,
      encoding: "utf8",
    });
  const result = run(output, input, "--clip", input);
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(output, "utf8");
  assert.ok(!html.includes(dir) && !html.includes("private photo"));
  assert.ok(html.includes("default-src 'none'"));
  assert.equal(html.match(/data:image\/webp;base64,/g)?.length, 3);
  const js = html.match(/<script>([\s\S]+?)<\/script>/)[1];
  new Script(js);
  assert.deepEqual(
    JSON.parse(js.match(/const items = (.+);/)[1]).map((item) => item.clip),
    [false, true],
  );
  assert.notEqual(run(output, input).status, 0);
  assert.equal(readFileSync(output, "utf8"), html);
  assert.notEqual(run(join(skill, "unsafe.html"), input).status, 0);
  writeFileSync(input, "not an image");
  assert.notEqual(run(join(dir, "invalid.html"), input).status, 0);
});
