# Wardrobe Rack

[**Try the demo**](https://jiaranbb.github.io/wardrobe-rack/) · [中文](README.md)

Sweep across the rail and pause on the fifth garment, the black leather jacket. Its neighbours slide apart, the jacket turns, and the hem swings gently before settling. Watch the short end of the hook disappear behind the rail.

[![Twelve garments on a walnut wardrobe rail](assets/preview.webp)](https://jiaranbb.github.io/wardrobe-rack/)

The men's rack from [嗷嗷衣橱](https://github.com/Jiaranbb/ootd), extracted as a standalone WebGL 2 demo. All textures are local. No build step, account or API key is required.

- **Mouse** — Hover to open an item. Move away to reset.
- **Touch** — Tap or drag. Lift to keep the garment open. Tap empty space to close.
- **Keyboard** — Tab to the rack. Use ← / → or Home / End to browse and Escape to reset.

## Run locally

```sh
git clone https://github.com/Jiaranbb/wardrobe-rack.git
cd wardrobe-rack
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8000/). Serve it over HTTP so the browser can load modules and contour data. A still preview remains visible without WebGL 2. Reduced motion skips the spring animation.

## How it works

1. [Layout](src/layout.js) reserves space for the selected garment and distributes the remaining hooks outwards. Resting silhouettes keep pointer targets stable while sleeves move.
2. [Geometry](src/geometry.js) samples each front texture's alpha to estimate the shoulder, body and sleeve contours. The [renderer](src/renderer.js) blends the front and side meshes as the garment turns.
3. [Motion](src/motion.js) integrates damped springs in substeps of at most 1/120 second. Hanger acceleration excites a pendulum and the hem lags behind the shoulders. Rendering pauses at rest.
4. The [shaders](src/shaders.js) mask the short end of the hook in local coordinates, brighten its front stem and cast shadows onto neighbouring garments.

## Replace the artwork

Each entry in [garments.js](src/garments.js) points to a transparent front view at `assets/<asset>.webp` and a side view at `assets/side_<asset>.webp`. Centre the hook at the top of both images. The cabinet and folded knits share `assets/backing.webp`. Update `assets/preview.webp` for the loading and fallback state.

List items from left to right in the 960 × 720 design plane. The rail is at y = 124. Set `hook` to the horizontal anchor, `hem` to the bottom edge and `half` / `sideHalf` to the half-width of each view. Angles are in degrees.

[contours.json](assets/contours.json) contains an array of closed paths per garment in rail order. Each path is an array of `[x, y]` points. Use an empty array for an item to fall back to its anchor and dimensions.

Run `node --test` with Node.js 20+ to check the assets, layout, hit testing and motion.

## License

[MIT](LICENSE) for code and contour data. The bundled WebP artwork has [separate demo terms](assets/NOTICE.md).
