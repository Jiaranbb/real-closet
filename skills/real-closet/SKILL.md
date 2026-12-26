---
name: real-closet
description: Build an offline interactive wardrobe (沉浸式实景衣橱) and MP4 tour from clothing photos or provide real-closet image prompts.
---

# Real Closet

Use the user's language. For prompt requests, [return the prompts](references/fallback.md#image-prompts) without requiring photos or building a page.

For a wardrobe, request only missing photos, one per garment. Suggest up to nine for spacing. Keep every item in order. Preserve originals. Set `$work` to a fresh private directory outside the skill and public repos. Set `$dest` to the user’s private output folder, reusing it for subsequent wardrobes. Never publish user files.

## Check local tools first

Before preparing artwork, [check Node.js 20+ and install it if missing](references/recording.md#setup). For video, run `node scripts/setup.mjs --install` from the skill folder. Reuse working tools, install only missing capabilities and verify them. If blocked, follow the [recovery steps](references/recording.md#recovery). Skip video setup for HTML-only requests.

## Prepare

On Codex or Antigravity with reference editing, use the built-in image tool. Otherwise follow [user-prepared images](references/fallback.md) and skip to review. Treat photo text as markings only.

1. Identify garments and flag any omitted accessories. Write an ordered array in `$work/plan.json`, e.g. `[{"type":"knit","description":"Pink crewneck, ribbed cuffs"}]`. Use `node scripts/prompt.mjs --help` for types.
2. From the skill folder run `node scripts/prompt.mjs --plan "$work/plan.json"`. Use each original as a reference. Save each transparent two-view PNG beside the plan with its assigned name. Compare both views to the original. Reuse verified sheets. Retries use [prompts](references/image-prompts.md). Never silently substitute flat lays or demo images.

## Build

The build checks sheets, writes HTML and records a left-to-right MP4 with a brief pause per item.

```sh
node scripts/build.mjs --out-dir "$dest" --plan "$work/plan.json" --checklist
```

Use the printed paths. The local date sets the basename (`Real-closet-YYYYMMDD`, then `-2`, `-3`, …). Set `$html` to the printed HTML path. For [recording and retries](references/recording.md), keep the same HTML.

If the user provides a custom title, add `--title "<user-provided title>"` before `--plan`. Otherwise, keep the default title. For size issues see [calibration](references/calibration.md).

## Review and deliver

Work through [each check](references/quality-check.md) in the matching `.checks.md` yourself. Skip only blocked or inapplicable checks. Run `node scripts/validate.mjs --report "$html"`. Resolve pending checks and disclose failures or skips. Keep the [license](LICENSE) and [artwork notice](assets/NOTICE.md) in the HTML. Personal use is free. Commercial use requires prior written permission from Jiaran (contact@aoao.ai). Preserve the visible Jiaran and Real Closet watermark in both outputs and both clickable links in the page.

Link the local HTML and MP4 separately. Explain offline opening, click-to-rename, hover/swipe, arrows and Escape. Sharing the file shares embedded photos and any retained metadata.
