import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { delimiter, isAbsolute, join } from "node:path";
import { withBrowser } from "./browser.mjs";

const windows = process.platform === "win32";
const home = homedir();
const cache = join(home, ".real-closet", "tools");
const packages = { chrome: "playwright-core@1.66.1", ffmpeg: "ffmpeg-static@5.3.0" };
const toolDir = key => join(cache, packages[key]);
const binary = name => windows ? name + ".exe" : name;

function browsersIn(dir) {
  if (!dir) return [];
  let folders;
  try {
    folders = readdirSync(dir).filter(n => /^chromium(-|_headless_shell-)[0-9]+$/.test(n)).sort().reverse();
  } catch {
    return [];
  }
  const names = [
    "chrome-mac/Chromium.app/Contents/MacOS/Chromium",
    "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
    "chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
    "chrome-linux/chrome", "chrome-linux64/chrome", "chrome-linux-arm64/chrome",
    "chrome-win/chrome.exe", "chrome-win64/chrome.exe",
    "chrome-headless-shell-mac-x64/chrome-headless-shell",
    "chrome-headless-shell-mac-arm64/chrome-headless-shell",
    "chrome-headless-shell-linux64/chrome-headless-shell",
    "chrome-headless-shell-linux-arm64/chrome-headless-shell",
    "chrome-headless-shell-win64/chrome-headless-shell.exe",
  ];
  return folders.flatMap(folder => names.map(name => join(dir, folder, name)));
}

function candidates(key) {
  const dirs = (process.env.PATH || "").split(delimiter).filter(isAbsolute);
  dirs.push("/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/snap/bin", join(home, ".local/bin"));
  const names = key === "chrome" ? ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "chrome-headless-shell"] : ["ffmpeg"];
  const paths = dirs.flatMap(dir => names.map(name => join(dir, binary(name))));
  if (key === "ffmpeg") {
    paths.unshift(process.env.FFMPEG_PATH);
    paths.push(join(toolDir(key), "node_modules/ffmpeg-static", binary("ffmpeg")));
  } else {
    paths.unshift(process.env.CHROME_PATH);
    for (const base of ["/Applications", join(home, "Applications")]) {
      for (const app of ["Google Chrome", "Chromium"])
        paths.push(join(base, app + ".app", "Contents/MacOS", app));
    }
    for (const base of [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]) {
      if (base) paths.push(join(base, "Google/Chrome/Application/chrome.exe"), join(base, "Chromium/Application/chrome.exe"));
    }
    const shared = windows ? process.env.LOCALAPPDATA : process.platform === "darwin" ?
      join(home, "Library/Caches") : process.env.XDG_CACHE_HOME || join(home, ".cache");
    paths.push(...browsersIn(process.env.PLAYWRIGHT_BROWSERS_PATH),
      ...browsersIn(shared && join(shared, "ms-playwright")), ...browsersIn(join(toolDir(key), "browsers")));
  }
  return [...new Set(paths.filter(path => path && existsSync(path)))];
}

async function probe(key, file) {
  if (key === "ffmpeg") {
    // Exercise the actual MP4 encoder. Some builds omit libx264 entirely.
    const output = execFileSync(file, [
      "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pixel_format", "rgb24",
      "-video_size", "16x16", "-i", "pipe:0", "-frames:v", "1", "-c:v", "libx264",
      "-pix_fmt", "yuv420p", "-movflags", "frag_keyframe+empty_moov", "-f", "mp4", "pipe:1",
    ], { input: Buffer.alloc(16 * 16 * 3), timeout: 15000, stdio: "pipe", windowsHide: true });
    if (output.toString("ascii", 4, 8) !== "ftyp") throw Error("No MP4 output");
    return;
  }
  const profile = await mkdtemp(join(tmpdir(), "real-closet-check-"));
  try {
    await withBrowser(file, profile, async call => {
      const { data } = await call("Page.captureScreenshot", { format: "jpeg" });
      if (!data) throw Error("No browser frame");
    });
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 3 });
  }
}

async function install(key) {
  const cwd = toolDir(key);
  await mkdir(cwd, { recursive: true, mode: 0o700 });
  console.error("Real Closet installing " + packages[key] + " in " + cwd);
  const options = { cwd, stdio: ["ignore", 2, 2], timeout: 600000, windowsHide: true };
  // Only fixed arguments. No global installs, lifecycle hooks or wardrobe paths.
  const args = ["install", "--prefix", ".", "--ignore-scripts", "--no-save",
    "--no-package-lock", "--no-audit", "--no-fund", packages[key]];
  if (windows) execFileSync("cmd.exe", ["/d", "/c", "npm.cmd", ...args], options);
  else execFileSync("npm", args, options);
  if (key === "chrome") {
    execFileSync(process.execPath, ["node_modules/playwright-core/cli.js", "install", "chromium", "--no-shell"],
      { ...options, env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: join(cwd, "browsers") } });
  } else {
    execFileSync(process.execPath, ["install.js"], { ...options, cwd: join(cwd, "node_modules/ffmpeg-static") });
  }
}

export async function resolveTools(allowInstall, api = { candidates, probe, install }) {
  const tools = {};
  const errors = [];
  const keys = Object.keys(packages);
  async function find(key) {
    for (const file of api.candidates(key)) {
      try {
        await api.probe(key, file);
        return file;
      } catch (error) {
        console.error("Unusable " + key + " at " + file + " (" + error.message + ")");
      }
    }
  }
  for (const key of keys) tools[key] = await find(key);
  for (const key of keys) {
    if (!tools[key] && allowInstall) {
      try {
        await api.install(key);
        tools[key] = await find(key);
      } catch (error) {
        errors.push(key + " installation failed. " + error.message);
        continue;
      }
    }
    if (!tools[key]) errors.push(key === "chrome" ? "No working Chrome/Chromium" : "No working FFmpeg with libx264");
  }
  if (errors.length) throw Error(errors.join(". "));
  return tools;
}
