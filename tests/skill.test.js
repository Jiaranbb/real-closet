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
  const skill = join(dir, "real-closet");
  cpSync(new URL("../skills/real-closet/", import.meta.url), skill, { recursive: true });
  const input = join(dir, "private photo.webp"),
    output = join(dir, "closet", "wardrobe.html");
  cpSync(join(skill, "assets/backing.webp"), input);
  const run = (...args) =>
    spawnSync(process.execPath, [join(skill, "scripts/build.mjs"), "--out", ...args], {
      cwd: dir,
      encoding: "utf8",
    });
  const seven = [input, "--clip", input, input, input, input, input, "--clip", input];
  assert.notEqual(run(output).status, 0);
  for (const n of [1, 6, 8, 9, 10, 14]) {
    const path = join(dir, n + ".html");
    const build = run(path, ...Array(n).fill(input));
    assert.equal(build.status, 0, build.stderr);
    const page = readFileSync(path, "utf8");
    assert.equal(page.match(/data:image\/webp;base64,/g)?.length, n + 1);
    assert.ok(!page.includes("<nav") && !page.includes("PageDown"));
  }
  const named = join(dir, "named.html");
  assert.notEqual(run(named, "--title", " ", input).status, 0);
  assert.equal(run(named, "--title", '春夏 "<tag>" & $&', input).status, 0);
  const custom = readFileSync(named, "utf8");
  assert.ok(custom.includes('data-title="春夏 &quot;&lt;tag&gt;&quot; &amp; $&amp;"'));
  const result = run(output, ...seven);
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(output, "utf8");
  const license = readFileSync(new URL("../LICENSE", import.meta.url), "utf8");
  assert.match(license, /个人使用免费，商用需授权/);
  assert.match(license, /Free for personal use\. Commercial use requires prior authorization\./);
  assert.match(license, /contact@aoao\.ai/);
  const artwork = readFileSync(new URL("../assets/NOTICE.md", import.meta.url), "utf8");
  assert.equal(readFileSync(join(skill, "assets/NOTICE.md"), "utf8"), artwork);
  assert.match(artwork, /个人使用免费，商用需授权/);
  for (const page of [html, custom]) assert.ok(page.includes(artwork));
  assert.match(license, /Copyright .*Jiaran/);
  assert.doesNotMatch(license, /watermark|visible attribution/i);
  assert.equal(readFileSync(join(skill, "LICENSE"), "utf8"), license);
  for (const page of [html, custom]) assert.ok(page.startsWith("<!--\n" + license));
  assert.ok(html.includes('data-title=""'));
  assert.ok(html.includes('const defaultName = "我的衣柜 2026"'));
  assert.ok(html.includes("（点击修改）"));
  const id = (page) => page.match(/data-wardrobe="([^"]+)"/)[1];
  assert.notEqual(id(html), id(custom));
  assert.ok(!html.includes(dir) && !html.includes("private photo"));
  assert.ok(html.includes("default-src 'none'"));
  assert.equal(html.match(/data:image\/webp;base64,/g)?.length, 8);
  assert.ok(!html.includes("<nav") && !html.includes("PageDown"));
  const demo = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const file of ["frame.css", "title.js"]) {
    assert.ok(demo.includes("./skills/real-closet/assets/" + file));
    assert.ok(html.includes(readFileSync(join(skill, "assets", file), "utf8")));
  }
  // The same footer must render before JavaScript runs, even when the title changes.
  const footer = (page) => page.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/g) ?? [];
  const credits = footer(demo);
  assert.equal(credits.length, 1);
  for (const page of [html, custom]) {
    assert.deepEqual(footer(page.split("<script>")[0]), credits);
  }
  assert.deepEqual(
    [...credits[0].matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => m.slice(1)),
    [["https://c.aoao.ai/", "Jiaran"], ["https://github.com/Jiaranbb/real-closet", "Real Closet"]],
  );
  const js = html.match(/<script>([\s\S]+?)<\/script>/)[1];
  new Script(js);
  assert.ok(js.includes("function wardrobeHooks("));
  assert.deepEqual(
    JSON.parse(js.match(/const items = (.+);/)[1]).map((item) => item.clip),
    [false, true, false, false, false, false, true],
  );
  assert.notEqual(run(output, ...seven).status, 0);
  assert.equal(readFileSync(output, "utf8"), html);
  assert.notEqual(run(join(skill, "unsafe.html"), ...seven).status, 0);
  const template = join(skill, "assets/wardrobe.html");
  const source = readFileSync(template, "utf8");
  for (const missing of [credits[0], 'href="https://c.aoao.ai/"', ">Real Closet</a>"]) {
    writeFileSync(template, source.replace(missing, ""));
    const broken = run(join(dir, "missing-credit.html"), input);
    assert.notEqual(broken.status, 0);
    assert.match(broken.stderr, /Missing required Real Closet footer credit/);
  }
  writeFileSync(template, source);
  writeFileSync(input, "not an image");
  assert.notEqual(run(join(dir, "invalid.html"), ...seven).status, 0);
});
