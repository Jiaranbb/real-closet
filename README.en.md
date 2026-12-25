# Real Closet · An immersive, interactive wardrobe

[![Nine garments turn and settle on a light oak wardrobe rail. Click for the HD video.](assets/demo/wardrobe.gif)](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4)

**[Try the demo](https://jiaranbb.github.io/real-closet/)** · [Watch the HD video](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4) · [中文](README.md)

Move from the pleated skirt to the white shirt, then pause on the camel coat. The hangers slide apart, the garment turns towards you, and its hem sways gently before settling.

This standalone demo recreates the women's wardrobe from [嗷嗷衣橱](https://github.com/Jiaranbb/ootd) in JavaScript and WebGL 2. All nine garments and their textures are included. No build step, account or API key is required.

- **Mouse** — Hover over a garment to open it. Move away to reset.
- **Touch** — Tap or drag. Lift to keep a garment open. Tap empty space to reset.
- **Keyboard** — Tab to the rack, then use ← / → or Home / End to browse. Press Escape to reset.

## Hang your own clothes

Send this to your agent.

> Install and use https://github.com/Jiaranbb/real-closet

The installable skill lives in [`skills/real-closet`](skills/real-closet). Send one photo per garment. **We recommend nine or fewer** so each piece has room to stand out. There is no item limit. All garments hang on one rail in the order you provide them.

If your agent requires a restart after installation, reopen it and ask it to use real-closet. You can also [download the skill ZIP](https://github.com/Jiaranbb/real-closet/releases/download/skill-v3.1.0/real-closet.zip), unzip it and give your agent the entire `real-closet` folder.

- **Codex and Antigravity** with reference-image editing can work from one photo per item. Your agent uses the [image prompts](skills/real-closet/references/image-prompts.md) to create front and angled hanging views of each garment.
- **Other agents and hosts without reference editing** will ask for individual front-facing flat lays, preferably transparent PNGs. This simplified version simulates the side view from a single image.
- **Double-click the resulting `wardrobe.html`** to browse offline with a mouse, swipes or arrow keys. Press Esc to close the selected item.

The page estimates proportions from shoulders, cuffs, hems and side profiles, then compares outerwear with lighter layers. You don’t need to enter measurements. The estimates are for display and cannot determine clothing sizes.

The builder checks transparency, silhouettes and spacing in two-view PNGs. Before delivery, the agent uses a [local checklist](skills/real-closet/references/quality-check.md) to compare each piece with its photo, review proportions and motion, and check the title, credits and controls. The agent records a reason for any skipped check. The checklist stays separate from the HTML.

The demo and generated pages display the wardrobe at up to 1024 × 768 pixels and scale it down on smaller screens. Click the frosted title at the top to rename the wardrobe. Press Enter to save or Escape to cancel. Save an empty name to restore the preset. Edits stay in your browser. To share a custom name, ask your agent to include it with `--title` when generating the file.

The light gray watermark inside the wardrobe links to [Jiaran’s other projects](https://c.aoao.ai/) and the [Real Closet source code](https://github.com/Jiaranbb/real-closet).

The [skill](skills/real-closet/SKILL.md) needs Node.js 20+ and no packages. Your agent's image tools handle photo editing. The builder and webpage run locally. Sharing the HTML also shares the embedded garment images.

The developer guide below covers the nine-piece demo with custom artwork. Your wardrobe will vary with the quality of the source photos and generated views.

## Run locally

```sh
git clone https://github.com/Jiaranbb/real-closet.git
cd real-closet
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8000/). A still preview remains visible without WebGL 2. Reduced motion skips the spring animation.

## How it works

- [Motion and hit testing](src/women/rack.js) use a 700 × 525 design plane with the rail at y = 83. The selected piece reserves room for its front view. Damped springs move the surrounding hangers and let the hem trail behind the shoulders.
- [Vector hooks](skills/real-closet/assets/hooks.js) are shared by the demo and the skill. The left and right hooks face inward. The center hook rests nearly edge-on. Each tip sits behind the rail while the stem follows the wooden hanger. Adjust the front and side attachment points in [wires.js](src/women/wires.js) when changing the artwork.
- [Geometry](src/women/geometry.js) samples alpha contours from a front atlas and models the pleats, folds and sleeve depth of each garment. Five layers and a separate coat texture form the side atlas.
- [Rendering](src/renderer.js) blends the meshes as they turn. The [shaders](src/women/shaders.js) give front views warm overhead light. Drawing stops once the clothes settle.

## Replace the artwork

The [texture folder](assets/women) contains a three-by-three front atlas, `fronts.webp`, ordered left to right along the rail. The five layers from `01_coats.webp` to `05_trousers.webp` supply angled views. The final coat has its own texture, `side_8_coat.webp`. Replace `backing.webp` for the cabinet and `preview.webp` for the loading state.

Update names and hook positions in [rack.js](src/women/rack.js) and the crop boundaries in [geometry.js](src/women/geometry.js). The mesh uses a 1122 × 1402 reference grid while the GPU samples the full-resolution atlas.

Run `node --test` with Node.js 20+ to check assets, hit testing, layout and motion.

## License

Starting with 3.0.0, the code uses the project-specific [Real Closet Attribution License](LICENSE). Earlier releases under MIT retain their original terms.

**Keep the attribution watermark visible and legible at the bottom of every wardrobe page.** Keep both [Jiaran](https://c.aoao.ai/) and [Real Closet](https://github.com/Jiaranbb/real-closet) clickable with their original destinations. This applies to the demo, generated offline pages, modifications and embedded wardrobes. You may restyle the credit or translate the surrounding text. Do not remove, hide, cover or crop it, or disable either link.

Retain the license and copyright notice in all copies or substantial portions of the software. Source comments or license files alone do not satisfy the visible credit requirement. Your own photos need no watermark.

See the [demo terms](assets/NOTICE.md) for textures and video.
