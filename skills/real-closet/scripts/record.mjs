import { spawn } from "node:child_process";
import { constants, existsSync } from "node:fs";
import { chmod, copyFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { setTimeout as delay } from "node:timers/promises";
import { resolveTools } from "./lib/tools.mjs";
import { withBrowser } from "./lib/browser.mjs";

const fps = 30;
export function* tour(count) {
  // Start on the full rack, allow each spring to settle, then close the rack.
  for (let i = 0; i < 15; i++) yield -1;
  for (let item = 0; item < count; item++)
    for (let i = 0; i < 36; i++) yield item;
  for (let i = 0; i < 30; i++) yield -1;
}

async function* frames(call, file) {
  async function evaluate(expression) {
    const result = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || "Page error");
    return result.result.value;
  }
  await call("Emulation.setDeviceMetricsOverride", {
    width: 1088, height: 832, deviceScaleFactor: 1.25, mobile: false,
  });
  await call("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  const url = pathToFileURL(file).href;
  const page = await call("Page.navigate", { url });
  if (page.errorText) throw Error(page.errorText);
  const deadline = Date.now() + 120000;
  while (true) {
    await delay(100);
    if (await evaluate('document.querySelector("main")?.getAttribute("aria-busy") === "false"')) break;
    if (Date.now() > deadline) throw Error("The wardrobe did not finish loading");
  }
  const { count, clip } = await evaluate(`(async () => {
    if (message.textContent || !pieces.length) throw Error(message.textContent || "Empty wardrobe");
    await document.fonts.ready;
    const {x,y,width,height} = document.querySelector(".closet").getBoundingClientRect();
    return { count: pieces.length, clip: {x,y,width,height,scale:1} };
  })()`);
  for (const index of tour(count)) {
    // Use the page's own interaction and physics with a fixed simulation
    // step. Slow machines take longer to encode, never skip garments.
    await evaluate(`(() => {
      select(${index});
      cancelAnimationFrame(frame);
      if (selection >= 0 || last) {
        tick(last + 1000 / ${fps});
        cancelAnimationFrame(frame);
      }
      if (selection !== ${index}) throw Error("Unexpected garment");
    })()`);
    const { data } = await call("Page.captureScreenshot", { format: "jpeg", quality: 96, clip });
    yield Buffer.from(data, "base64");
  }
}

async function encode(ffmpeg, images, video) {
  const proc = spawn(ffmpeg, [
    "-hide_banner", "-loglevel", "error", "-n", "-f", "image2pipe", "-framerate", String(fps),
    "-vcodec", "mjpeg", "-i", "pipe:0", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p",
    "-crf", "17", "-movflags", "+faststart", video,
  ], { stdio: ["pipe", "ignore", "inherit"] });
  const done = new Promise((ok, fail) => {
    proc.on("error", fail);
    proc.on("close", code => code === 0 ? ok() : fail(Error("FFmpeg encoding failed")));
  });
  try {
    await Promise.all([done, pipeline(Readable.from(images), proc.stdin)]);
  } finally {
    if (proc.exitCode === null) proc.kill();
  }
}

export async function record(html) {
  if (!/\.html$/i.test(html)) throw Error("Expected a generated wardrobe HTML file");
  const video = html.replace(/\.html$/i, ".mp4");
  if (!existsSync(html)) throw Error("Missing wardrobe HTML file");
  if (existsSync(video)) throw Error("The matching MP4 already exists");
  const temp = await mkdtemp(join(tmpdir(), "real-closet-"));
  try {
    const file = join(temp, "tour.mp4");
    const tools = await resolveTools(true);
    await withBrowser(tools.chrome, join(temp, "profile"), call => encode(tools.ffmpeg, frames(call, html), file));
    await chmod(file, 0o600);
    await copyFile(file, video, constants.COPYFILE_EXCL);
    return video;
  } catch (error) {
    throw Error("Video not saved. " + error.message +
      ". Check Chrome/Chromium (CHROME_PATH) and FFmpeg with libx264 (FFMPEG_PATH). Retry with node scripts/record.mjs <generated.html>.");
  } finally {
    await rm(temp, { recursive: true, force: true, maxRetries: 3 });
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    console.log(await record(resolve(process.argv[2] || "")));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
