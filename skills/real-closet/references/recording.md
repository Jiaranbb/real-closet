# Record a wardrobe

## Setup

For a wardrobe, check `node --version` first. Use an existing Node.js 20+ runtime, including an installed version manager. If unavailable, install a current LTS release with the user's version manager or platform package manager, then verify the version in the shell that will run the skill. Prefer a user-local install. When no suitable manager exists, use the official [Node.js downloads](https://nodejs.org/en/download). Leave other projects' runtime settings intact.

Before image work, run the following from the skill folder for a normal HTML and video delivery.

```sh
node scripts/setup.mjs --install
```

The script captures a blank browser frame with an isolated profile and encodes a tiny test MP4 using libx264. It checks both tools first, including `CHROME_PATH`, `FFMPEG_PATH`, PATH, common application locations and cached tools. Only a missing or unusable tool needs a download. It installs a private Chromium via Playwright or FFmpeg via ffmpeg-static under `~/.real-closet/tools` using npm, then repeats the failed checks. It never installs npm packages globally. Successful output lists the Node version and working executable paths.

Use `node scripts/setup.mjs --check` for a diagnostic without installation. Prompt requests alone need no installs. For an explicit HTML-only request use `--out file.html` instead of `--out-dir folder` and skip recording.

## Recording

Use `build.mjs --out-dir` for every normal delivery, including flat lays and existing sheets. Use the same destination across builds. Each set gets a local calendar date and the first free number, skipping names already used by HTML, MP4 or a checklist. The first two lines of successful output are the absolute HTML and MP4 paths.

Chrome or Chromium renders only the generated page in a temporary profile. FFmpeg encodes a silent H.264 MP4 at 30 fps. The opening lasts 0.5 seconds. Each garment gets 1.2 seconds including its turn, then the rail closes over 1 second. The recorder uses the page’s animation at fixed time steps. It does not capture the desktop.

## Recovery

If setup fails, read the failed check. Locate any working nonstandard executable and set `CHROME_PATH` or `FFMPEG_PATH` to its absolute path in the recording shell. If npm is missing, enable it through the Node installation and retry setup. If downloads are blocked or the platform needs additional libraries, use the available system package manager for just the missing tool or libraries. Respect system and network permissions. Run `node scripts/setup.mjs --check` again before recording.

If video setup remains blocked, generate the HTML with `--out file.html` using the normal date and next free suffix. Keep the HTML and checklist if recording fails. Once the tools are ready, retry only the video from the generated page.

```sh
node scripts/record.mjs "$html"
```

An existing MP4 is never replaced. For revised artwork or title, build a new set. If recording is blocked, explain why and deliver the working HTML with the video checks marked as skipped.
