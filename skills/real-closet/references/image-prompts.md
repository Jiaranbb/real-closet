# Hanging artwork prompts

Make one sprite sheet per item, using that item's reference photograph in the host's native image editor. Keep matching sets together only if they hang as one garment. Identify separate accessories, such as loose arm warmers, before generating. Mention any pieces left out of a hanging view. Use true transparent output. Never ask for a full wardrobe scene. If a worn photo hides part of the garment, preserve visible details and flag important uncertainty.

## Choose the view and support

- Count positions from the left. For the left half set {direction} to RIGHT, for the right half to LEFT. For a single central piece use LEFT and a slightly narrower angle (about 78 degrees). Use the same front orientation in every left panel. Never mirror lettering or asymmetric closures to change direction.
- Replace {identity} with a description grounded in the photograph. Include material, finish, silhouette, colour, fastenings, hem, logos, trim and distinctive marks. Keep labels only where visible in the source. Quote any legible text exactly in the prompt, including case. Check small labels at full resolution. Leave unreadable markings indistinct.
- Replace {support} with one of the following instructions. Use the same lighting and warm honey-oak finish across the set.

### Tops, knitwear, dresses and coats

> Use a warm honey-oak triangular hanger with its wooden shoulders tucked inside the garment, supporting the neckline. Show a smooth exposed wooden apex above the neck, centered on the hanging axis. Let the sleeves hang down under gravity, overlapping the body in profile. Retain the original sleeve length, collar, closure and volume. Keep straps supported and the neckline open. Do not fill it with skin or a mannequin.

### Trousers, skirts and shorts

> Use a slender, straight horizontal honey-oak wooden bar with two small antique brass clips firmly clamped onto the waistband, just inside its left and right edges. Each clip must visibly overlap the fabric, with a continuous connection from the wood to the waist. Keep the centre of the top edge bare for the app's hook. Let pleats or trouser legs fall under gravity, with realistic depth and side seams. Preserve belt and pockets if present. Keep full length, no folding over the bar.

## Send this prompt with the source image

> Use the supplied photograph as the identity reference for one exact garment. Create a photorealistic transparent PNG sprite sheet for an interactive wardrobe. Use a landscape 3:2 canvas for tops or a square for longer garments. Exactly TWO isolated full views of the SAME hanging garment on the SAME hanger. Preserve {identity}. Remove any person, mannequin, old hanger, room, other clothes and props. {support}
>
> The left view is straight-on FRONT. The right view shows the same garment turned about 73 degrees around its vertical hanging axis, garment front pointing towards the {direction} edge of the image. Nearly side-on, near sleeve or seam visible, natural folds and thickness. Side width about 40% of front width, adjusted for the actual material. Keep the camera level and the hanger apexes aligned, with equal physical scale and matching hem and cuff levels. No camera roll or keystone distortion. For clip hangers keep the wooden bar horizontal in the source sheet. The renderer supplies the perspective. Fit each complete view inside the image with clear outer margins and a wide fully transparent vertical gutter between the two views.
>
> No metal hook, hanging wire or stem above either wooden hanger. The app adds this separately. Soft warm diffuse light from upper left, crisp clean edges, fine textile detail, realistic self-shadowing under collars, lapels, overlapping sleeves and inside folds. Preserve the fabric colour and avoid flat fill lighting. Transparent background with real alpha, including gaps between the garment and wood. No cast shadow outside the silhouette, no floor, rail, wardrobe, checkerboard, labels outside the garment, captions, frames or divider.

## Check the sheet before building

- Inspect alpha at the corners and in the gutter. On macOS use `sips -g hasAlpha file.png` plus visual inspection on a contrasting background. A baked checkerboard or white rectangle is unusable.
- Compare both views to the original, including button count, print direction, seam placement, cut and layer order. Avoid invented lettering. Check the apex, hem and sleeves are fully inside the image, with no floating clips, extra hooks or shadows.
- If needed, repeat the prompt with the original and the failed sheet as a secondary layout reference. State the specific correction, e.g. 「保留原图衣服、颜色、领型与两侧构图。去掉两个木衣架上方的金属钩和直杆，保留完整木质顶端和透明间隔。」 For two face-on views specify the near sleeve should hide most of the front in the right view. Recheck the regenerated sheet.
