import test from "node:test";
import assert from "node:assert/strict";
import { resolveTools } from "../skills/real-closet/scripts/lib/tools.mjs";

function machine(chrome, ffmpeg) {
  const programs = { chrome, ffmpeg };
  const events = [];
  return {
    events,
    candidates: key => programs[key],
    async probe(key, file) {
      events.push("check " + file);
      if (file === "bad") throw Error("missing libx264");
    },
    async install(key) {
      events.push("install " + key);
      programs[key] = ["local-" + key];
    },
  };
}

test("existing tools including fallback candidates are reused without installation", async () => {
  const api = machine(["chrome"], ["bad", "good"]);
  assert.deepEqual(await resolveTools(true, api), { chrome: "chrome", ffmpeg: "good" });
  assert.deepEqual(api.events, ["check chrome", "check bad", "check good"]);
});

test("both tools are checked before adding a missing browser and verifying it", async () => {
  const api = machine([], ["encoder"]);
  assert.deepEqual(await resolveTools(true, api), { chrome: "local-chrome", ffmpeg: "encoder" });
  assert.deepEqual(api.events, ["check encoder", "install chrome", "check local-chrome"]);
});

test("a build without libx264 gets a separate working encoder", async () => {
  const api = machine(["browser"], ["bad"]);
  assert.equal((await resolveTools(true, api)).ffmpeg, "local-ffmpeg");
  assert.deepEqual(api.events, ["check browser", "check bad", "install ffmpeg", "check local-ffmpeg"]);
});

test("check-only mode never installs and failed installs cannot report success", async () => {
  const api = machine([], []);
  await assert.rejects(resolveTools(false, api), /Chrome.*FFmpeg/);
  assert.deepEqual(api.events, []);
  api.install = async key => {
    if (key === "chrome") throw Error("network offline");
  };
  await assert.rejects(resolveTools(true, api), /network offline.*FFmpeg/);
});
