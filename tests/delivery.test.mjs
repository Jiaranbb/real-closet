import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { datedStem, writeDated } from "../skills/real-closet/scripts/lib/output.mjs";
import { tour } from "../skills/real-closet/scripts/record.mjs";

test("local calendar dates, collisions and concurrent deliveries keep each set intact", async t => {
  const dir = await mkdtemp(join(tmpdir(), "real closet "));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const today = new Date(2026, 11, 25, 0, 1);
  const stem = join(dir, "Real-closet-20261225");
  assert.equal(datedStem(new Date(2027, 0, 2, 23, 59)), "Real-closet-20270102");
  assert.equal(await writeDated(dir, "first", today), stem + ".html");
  assert.equal(await writeDated(dir, "second", today), stem + "-2.html");
  await writeFile(stem + "-3.mp4", "old video");
  await writeFile(stem + "-4.checks.md", "old report");
  const paths = await Promise.all(["a", "b"].map(text => writeDated(dir, text, today)));
  assert.deepEqual(paths.sort(), [stem + "-5.html", stem + "-6.html"]);
  assert.equal(await readFile(stem + ".html", "utf8"), "first");
  assert.equal(await readFile(stem + "-3.mp4", "utf8"), "old video");
});

test("the tour pauses at every garment in order before returning to rest", () => {
  for (const n of [1, 2, 9, 12]) {
    const frames = [...tour(n)];
    assert.equal(frames.length, 15 + n * 36 + 30);
    assert.deepEqual(frames.slice(0, 15), Array(15).fill(-1));
    for (let i = 0; i < n; i++) {
      const start = 15 + i * 36;
      assert.deepEqual(frames.slice(start, start + 36), Array(36).fill(i));
    }
    assert.deepEqual(frames.slice(-30), Array(30).fill(-1));
  }
});
