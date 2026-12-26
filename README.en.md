# real-closet · An interactive wardrobe from your photos

[![AI Skill](https://img.shields.io/badge/AI-Skill-111111?style=flat-square)](skills/real-closet/SKILL.md)
[![Offline HTML](https://img.shields.io/badge/HTML-Offline-A65D32?style=flat-square)](https://jiaranbb.github.io/real-closet/)
[![Codex](https://img.shields.io/badge/Codex-Supported-222222?style=flat-square)](#what-you-need)
[![Antigravity](https://img.shields.io/badge/Antigravity-Supported-6B5B95?style=flat-square)](#what-you-need)
![WeChat](https://img.shields.io/badge/WeChat-evadebot-07C160?style=flat-square&logo=wechat&logoColor=white)
[![X](https://img.shields.io/badge/X-%40_jiaran-000000?style=flat-square&logo=x&logoColor=white)](https://x.com/_jiaran)
[![GitHub](https://img.shields.io/badge/GitHub-Jiaranbb-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Jiaranbb)

[中文](README.md) · **[Try the wardrobe](https://jiaranbb.github.io/real-closet/)** · [Quick start](#quick-start) · [HD video](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4) · [Issues](https://github.com/Jiaranbb/real-closet/issues) · [Contact](SUPPORT.md#support)

**Send one photo per garment and browse your own clothes on a wooden rail.** With the `real-closet` AI skill, your agent hangs the pieces in your chosen order and gives you an offline interactive page and a video tour.

[![Browse nine garments in the oak wardrobe. Click for the HD video.](assets/demo/wardrobe.gif)](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4)

## Quick start

Send this to your agent.

```text
Install and use this skill to make my wardrobe https://github.com/Jiaranbb/real-closet
```

1. **Send your photos.** Send one per item in the order you want them hung. Start with **nine or fewer** so you can see each piece clearly. There’s no item limit.
2. **Build the wardrobe.** Your agent prepares the images, adjusts proportions and checks each piece. It delivers two files by default.
3. **Browse or share.** Double-click the HTML file to browse with your mouse or finger. Click the title to rename the wardrobe. Share the MP4 for a guided tour.

| Example file | What you get |
| --- | --- |
| `Real-closet-20261225.html` | An offline wardrobe you can browse in any order. |
| `Real-closet-20261225.mp4` | A left-to-right tour that pauses on each piece and ends with the full wardrobe. |

Both filenames use the local date. A second wardrobe in the same folder on the same day adds `-2` to both names, followed by `-3`, `-4` and so on.

If the agent needs a restart, reopen it and ask it to use real-closet to make your wardrobe.

<details>
<summary>More ways to install · ZIP and command line</summary>

[Download the latest skill](https://github.com/Jiaranbb/real-closet/releases/latest/download/real-closet.zip), unzip it and give your agent the entire `real-closet` folder. In this repository the skill lives in [skills/real-closet](skills/real-closet).

With the [Skills CLI](https://github.com/vercel-labs/skills), run

```sh
npx skills add Jiaranbb/real-closet --skill real-closet
```

If Codex is installed in its default location, you can also run

```sh
python3 ~/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py \
  --repo Jiaranbb/real-closet --path skills/real-closet
```

</details>

### Image generation

The result depends on how well your model generates images. We recommend **Codex or Antigravity** with reference-image editing enabled.

If your agent’s model cannot generate images, you’ll need to prepare them yourself. After installing the skill, ask your agent for the [built-in image prompts](skills/real-closet/references/image-prompts.md).

```text
Give me the real-closet prompts for preparing garment images.
```

Copy the prompt into another image generator and provide the original garment photo as a reference. Generate one transparent PNG per garment with both front and side views. Send the finished images back to your agent in order to build the wardrobe.

## Use cases

Personal use is free. Product promotions and online storefronts require [prior commercial authorization](LICENSE).

| Use case | How to use it |
| --- | --- |
| **Personal recap** | Hang your nine favorite pieces from the year or quarter together to look back at your style. |
| **New arrivals** | Turn seasonal picks into a browsable collection and share the page with customers in private messages or group chats. |
| **Fashion storefront** | Embed the wardrobe on your site and connect it to your store so shoppers can view details and buy each item. |

## What you need

| Your setup | What to send | What you’ll see |
| --- | --- | --- |
| Codex or Antigravity with reference-image editing | One clear photo per item, worn, laid flat, hanging or in a product shot | Your agent creates front and angled views using its image tool |
| Separate image generator | One transparent PNG per item with the front on the left and the side view on the right | Both views appear in your wardrobe |
| Flat lays only | A full front flat lay of each item, preferably a transparent PNG | The page simulates a turn from one image, with less detail in profile |
| Just browsing | [Open the demo](https://jiaranbb.github.io/real-closet/) | No installation or photos required |

### What needs to be installed?

**Your agent checks your computer first, installs only what’s missing and verifies the result.** Working tools are reused.

- **HTML** requires Node.js 20 or newer and local file access.
- **Video** requires Chrome or Chromium and FFmpeg with libx264. The agent tests frame capture and encoding. If needed, it uses npm to install recording tools in `~/.real-closet/tools` for your user account. The initial download requires an internet connection.

Ask for HTML only to skip video setup. If recording is blocked, keep the page and [record the video later](skills/real-closet/references/recording.md#recovery).

A browser is all you need to open the finished page. The wardrobe displays at up to 1024 × 768 pixels and scales down on smaller screens.

## Highlights

- **🪵 A hanger for each garment.** Shirts, knits and dresses sit on wooden hangers. Trousers and skirts hang from clips. In paired views the pieces face inward.
- **📐 Automatic proportions.** The page estimates scale from shoulders, hems, sleeves and side profiles, then compares outerwear with lighter layers.
- **🔎 Item-by-item review.** The builder checks transparency and the gap between views. Your agent follows a [checklist](skills/real-closet/references/quality-check.md) to compare garments with their photos and check motion, the title and credits. Failed or skipped checks require a reason.
- **📁 One offline file.** Images and interactions travel together in the HTML. The review notes stay in a separate local file.

## FAQ

**How do I browse?**

Hover to open a piece and move away to close it. On a touchscreen, tap or swipe, lift to keep a piece open and tap empty space to reset. With a keyboard, Tab to the rack, use ← and → to browse, Home and End to jump to the first or last piece, and Escape to reset.

**Why might my wardrobe look different from the demo?**

The demo uses nine custom textures from the women’s wardrobe in [嗷嗷衣橱](https://github.com/Jiaranbb/ootd). Your results depend on your photos and the generated artwork. Keep collars, cuffs and hems fully visible. Fine lettering and complex prints can vary. The proportions are visual estimates and cannot determine clothing sizes.

**How do I share a new title?**

Click the title, press Enter to save or Escape to cancel. Save an empty name to restore the preset. Edits stay in your current browser. To share a custom title, tell your agent the name when it builds the file.

**Where do my photos go?**

Your agent’s image tool handles photo editing. The builder and viewer run locally. **Sharing the HTML also shares the embedded garment images and any retained metadata.** Please remove personal details before [reporting a problem](SUPPORT.md#support).

## Development and releases

[Skill instructions](skills/real-closet/SKILL.md) · [Image prompts](skills/real-closet/references/image-prompts.md) · [Calibration](skills/real-closet/references/calibration.md) · [Scripts](skills/real-closet/scripts) · [Release notes](https://github.com/Jiaranbb/real-closet/releases)

<details>
<summary>Run the demo locally, explore the animation or replace the artwork</summary>

### Run locally

```sh
git clone https://github.com/Jiaranbb/real-closet.git
cd real-closet
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8000/). A still preview remains visible without WebGL 2. Reduced motion skips the spring animation.

### How it works

- [Motion and hit testing](src/women/rack.js) use a 700 × 525 design plane with the rail at y = 83. The selected piece reserves room for its front view. Damped springs move the surrounding hangers and let the hem trail behind the shoulders.
- [Vector hooks](skills/real-closet/assets/hooks.js) are shared by the demo and the skill. The left and right hooks face inward. The center hook rests nearly edge-on. Each tip sits behind the rail while the stem follows the wooden hanger. Adjust the front and side attachment points in [wires.js](src/women/wires.js) when changing the artwork.
- [Geometry](src/women/geometry.js) samples alpha contours from a front atlas and models the pleats, folds and sleeve depth of each garment. Five layers and a separate coat texture form the side atlas.
- [Rendering](src/renderer.js) blends the meshes as they turn. The [shaders](src/women/shaders.js) give front views warm overhead light. Drawing stops once the clothes settle.

### Replace the artwork

The [texture folder](assets/women) contains a three-by-three front atlas, `fronts.webp`, ordered left to right along the rail. The five layers from `01_coats.webp` to `05_trousers.webp` supply angled views. The final coat has its own texture, `side_8_coat.webp`. Replace `backing.webp` for the cabinet and `preview.webp` for the loading state.

Update names and hook positions in [rack.js](src/women/rack.js) and the crop boundaries in [geometry.js](src/women/geometry.js). The mesh uses a 1122 × 1402 reference grid while the GPU samples the full-resolution atlas.

Run `node --test` with Node.js 20+ to check assets, hit testing, layout and motion.

</details>

## Related projects

- [嗷嗷衣橱](https://github.com/Jiaranbb/ootd) · Organize clothes, log outfits and try on pieces on your Mac.
- [dreamy-photo](https://github.com/Jiaranbb/dreamy-photo) · Give photos a cinematic or slow-shutter look while preserving the subject.
- [ecommerce-helper](https://github.com/Jiaranbb/ecommerce-helper) · Research new products and prepare product pages and social assets.
- [report-helper](https://github.com/Jiaranbb/report-helper) · Research a topic and produce a PDF report with sources.

## About the author

**[Jiaran 嘉然](https://c.aoao.ai/)** · Independent developer / AI Builder

WeChat official account **嘉然学习笔记** · WeChat `evadebot` · [X @_jiaran](https://x.com/_jiaran) · [More projects](https://github.com/Jiaranbb?tab=repositories) · [Support](SUPPORT.md#support)

## License

**[Free for personal use. Commercial use requires prior authorization.](LICENSE)** [Contact Jiaran](mailto:contact@aoao.ai) for written permission.

See the [artwork terms](assets/NOTICE.md) for the demo textures, empty cabinet and video.
