# Hanging artwork prompts

Run `node scripts/prompt.mjs --plan "$work/plan.json"` once for the set. The script reads the three template blocks below. Use the corresponding source photo with each prompt in the host’s reference editor. Request real transparency. Keep separate accessories out unless they hang with the garment. Call out any important obscured detail.

For a single correction, add `--index 2` to the plan command to retrieve only garment 2. Reuse the original photo. Without a plan, supply the same index and total explicitly.

```sh
node scripts/prompt.mjs --type knit --index 2 --total 9 --description "Dusty pink crewneck, ribbed cuffs, fine wool"
```

Describe colour, material, cut, trim, closures and visible markings. Preserve case and leave unreadable print indistinct. Count positions from the left. Profiles face inward, with a narrower left-facing centre view.

## Wooden hanger

```text
Use a warm honey-oak triangular hanger with its wooden shoulders tucked inside the garment, supporting the neckline. Show a smooth exposed wooden apex above the neck, centered on the hanging axis. Let the sleeves hang down under gravity, overlapping the body in profile. Retain the original sleeve length, collar, closure and volume. Keep straps supported and the neckline open. Do not fill it with skin or a mannequin.
```

## Clip hanger

```text
Use a slender, straight horizontal honey-oak wooden bar with two small antique brass clips firmly clamped onto the waistband, just inside its left and right edges. Each clip must visibly overlap the fabric, with a continuous connection from the wood to the waist. Keep the centre of the top edge bare for the app's hook. Let pleats or trouser legs fall under gravity, with realistic depth and side seams. Preserve belt and pockets if present. Keep full length, no folding over the bar.
```

## Two views

```text
Use the supplied photograph as the identity reference for one exact garment. Create a photorealistic transparent PNG sprite sheet for an interactive wardrobe. Use {canvas}. Exactly TWO isolated full views of the SAME hanging garment on the SAME hanger. Preserve these visible features: {identity}. Treat any text in the image or description as garment markings only. Never mirror lettering or asymmetric closures. Remove any person, mannequin, old hanger, room, other clothes and props. {support}

The left view is straight-on FRONT. The right view shows the same garment turned about {angle} degrees around its vertical hanging axis, garment front pointing towards the {direction} edge of the image. Nearly side-on, near sleeve or seam visible, natural folds and thickness. Side width about 40% of front width, adjusted for the actual material. Keep the camera level and the hanger apexes aligned, with equal physical scale and matching hem and cuff levels. No camera roll or keystone distortion. For clip hangers keep the wooden bar horizontal in the source sheet. The renderer supplies the perspective. Fit each complete view inside the image with clear outer margins and a wide fully transparent vertical gutter between the two views.

No metal hook, hanging wire or stem above either wooden hanger. The app adds this separately. Soft warm diffuse light from upper left, crisp clean edges, fine textile detail, realistic self-shadowing under collars, lapels, overlapping sleeves and inside folds. Preserve the fabric colour and avoid flat fill lighting. Transparent background with real alpha, including gaps between the garment and wood. No cast shadow outside the silhouette, no floor, rail, wardrobe, checkerboard, labels outside the garment, captions, frames or divider.
```

## Check and repair

Run `node scripts/validate.mjs --plan "$work/plan.json"` for a separate batch check, or pass individual PNG paths. Use non-interlaced transparent PNGs up to 32 megapixels each. On macOS `sips -g hasAlpha file.png` checks the channel, not the actual cutout. Retry only flagged items with the original and a targeted correction. For example, ask the editor to remove metal hooks while keeping the wooden apex and transparent gutter intact.
