# Flat lays without native reference editing

Outside Codex and Antigravity, or when reference editing is unavailable, ask for isolated front flat lays. Reuse suitable files already supplied. Explain that this mode simulates the side view and cannot recover hidden details. If the user already has verified two-view sheets, use [the existing-sheet command](calibration.md#existing-sheets-and-exceptional-overrides) instead.

「请为每件衣服准备一张完整的正面平铺图，去掉人物和衣架，优先用透明 PNG。建议不超过 9 件。简化版会用正面图模拟侧挂和转身。」

Use Node.js 20+ from the skill folder. Pass isolated PNG, JPEG or WebP files in user order. Place `--clip` before each bottom. Use plain paths for tops, outerwear and dresses. Only if the user supplies a title, add `--title "<user-provided title>"` immediately after the output path.

```sh
node scripts/build.mjs --out "$work/wardrobe.html" \
  --clip "$work/skirt.png" "$work/blouse.png" --checklist
```

Do not run the two-view validator or use `--plan` for flat lays. Look for residual backgrounds and lost white edges in the rendered wardrobe. If a flat lay fails, request a corrected cutout. Continue with the normal review and delivery steps.
