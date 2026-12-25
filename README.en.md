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

If your agent requires a restart after installation, reopen it and ask it to use real-closet. You can also [download the skill ZIP](https://github.com/Jiaranbb/real-closet/releases/download/skill-v2.2.0/real-closet.zip), unzip it and give your agent the entire `real-closet` folder.

- **Codex and Antigravity** with reference-image editing can take one photo per item and prepare a front-facing flat lay, removing people, hangers and backgrounds.
- **Other agents and hosts without reference editing** will ask you for ready-made flat lays. Transparent PNG works best. A white background also works for dark items in JPEG or WebP.
- **Double-click the resulting `wardrobe.html`** to browse offline with a mouse, swipes or arrow keys. The wardrobe uses wooden hangers for tops and clips for bottoms.

The [skill](skills/real-closet/SKILL.md) needs Node.js 20+ and no packages. Your agent's image tools handle photo editing. The builder and webpage run locally. Sharing the HTML also shares the embedded flat lays.

Personal wardrobes turn flat lays using a curved mesh. The developer guide below covers the nine-piece demo, which comes with custom side views.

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

[MIT](LICENSE) for code. See the [demo terms](assets/NOTICE.md) for textures and video.
