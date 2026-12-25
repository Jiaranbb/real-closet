# Check proportions

Use the normal build first. Open the file with `#review` appended to its URL. Compare the numbered front and side views at the same scale. Heights are cabinet units, not physical measurements. The renderer estimates proportions from the silhouette and balances outer layers against lighter tops.

- If a coat looks smaller than a shirt or long sleeves stretch a cropped jacket, compare the original photo with the inferred cut. Correct the matching plan entry and rebuild to a new file. For ambiguous items use `top` or `bottom` to estimate the finer cut. List supported types with `node scripts/prompt.mjs --help`.
- Use `short-jacket` for a cropped jacket with long sleeves, `bulky` for thick boxy outerwear, `coat` for a long outer layer and `long-dress` for a floor-length dress. Ask the user only about an unclear garment identity, never for scale factors.
- If a change requires a different hanger or side direction, regenerate the affected views. Preserve the order and reuse all good sheets. Do not stretch a view or hide a garment to make the layout fit.

## Existing sheets and exceptional overrides

For prebuilt sheets without a plan, use one `--sheet` per file for automatic classification. An explicit cut is optional. Only if the user supplies a title, add `--title "<user-provided title>"` immediately after the output path.

```sh
node scripts/build.mjs --out "$work/revised.html" \
  --sheet "$work/01.png" --sheet=short-jacket "$work/02.png" --checklist
```

Only reuse an explicit hanging length when the user has already approved locking it. Place `--drop N` immediately before its `--sheet` flag. N is the distance from the wood apex to the lowest cuff or hem (60–355 cabinet units). Cabinet bounds still apply. Do not combine individual flags with `--plan`.
