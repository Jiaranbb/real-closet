# User-prepared images

## Image prompts

When asked for the built-in prompts (e.g. 「给我 real-closet 里图片准备的 prompt」), return copyable text from [the image templates](image-prompts.md). Do not require an image tool or ask for photos first.

- If a plan exists, run `node scripts/prompt.mjs --plan "$work/plan.json"`. Return the prompt text per garment in order, without the JSON wrapper.
- Otherwise, give two complete prompts, one with the wooden hanger for tops and dresses and one with the clip hanger for bottoms. Insert the matching support into the two-view template. Use the supplied photo for identity, a 3:2 canvas for short items or a square for long ones, and a 73-degree inward profile (RIGHT for the left half, LEFT for the right half). For the centre item use LEFT at 78 degrees. Explain how to adjust the direction for the intended position. Leave no unfilled placeholders.

Tell the user to paste each prompt into their chosen reference-image editor with the original garment photo and send back one transparent PNG per garment, front on the left and profile on the right. For a prompt-only request, stop here.

## Build from supplied images

Outside Codex and Antigravity, or when reference editing is unavailable, explain that the user prepares the artwork. Offer the built-in prompts above or accept front flat lays. Reuse suitable images already supplied. For finished two-view PNGs use [the existing-sheet command](calibration.md#existing-sheets-and-exceptional-overrides) and continue to review.

## Flat lays

Explain that this mode simulates the side view and cannot recover hidden details.

「请为每件衣服准备一张完整的正面平铺图，去掉人物和衣架，优先用透明 PNG。建议不超过 9 件。简化版会用正面图模拟侧挂和转身。」

Use Node.js 20+ from the skill folder. Pass isolated PNG, JPEG or WebP files in user order. Place `--clip` before each bottom. Use plain paths for tops, outerwear and dresses. Only if the user supplies a title, add `--title "<user-provided title>"` immediately after the output path.

```sh
node scripts/build.mjs --out "$work/wardrobe.html" \
  --clip "$work/skirt.png" "$work/blouse.png" --checklist
```

Do not run the two-view validator or use `--plan` for flat lays. Look for residual backgrounds and lost white edges in the rendered wardrobe. If a flat lay fails, request a corrected cutout. Continue with the normal review and delivery steps.
