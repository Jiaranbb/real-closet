# Record a wardrobe

Use `build.mjs --out-dir` for every normal delivery, including flat lays and existing sheets. Use the same destination across builds. Each set gets a local calendar date and the first free number, skipping names already used by HTML, MP4 or a checklist. The first two lines of successful output are the absolute HTML and MP4 paths.

Chrome or Chromium renders only the generated page in a temporary profile. FFmpeg encodes a silent H.264 MP4 at 30 fps. The opening lasts 0.5 seconds. Each garment gets 1.2 seconds including its turn, then the rail closes over 1 second. The recorder uses the page’s animation at fixed time steps. It does not capture the desktop.

If recording fails, keep the HTML and checklist. Locate installed Chrome or Chromium and FFmpeg with libx264. Set `CHROME_PATH` and/or `FFMPEG_PATH` to their executable paths if necessary. Retry on the generated page from this build only.

```sh
node scripts/record.mjs "$html"
```

An existing MP4 is never replaced. For revised artwork or title, build a new set. If recording is blocked, explain why and deliver the working HTML with the video checks marked as skipped. The legacy `--out file.html` command builds just the page when HTML alone is explicitly requested.
