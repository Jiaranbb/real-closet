# real-closet · 沉浸式实景衣橱

[![AI Skill](https://img.shields.io/badge/AI-Skill-111111?style=flat-square)](skills/real-closet/SKILL.md)
[![离线 HTML](https://img.shields.io/badge/HTML-Offline-A65D32?style=flat-square)](https://jiaranbb.github.io/real-closet/)
[![Codex](https://img.shields.io/badge/Codex-Supported-222222?style=flat-square)](#使用前准备)
[![Antigravity](https://img.shields.io/badge/Antigravity-Supported-6B5B95?style=flat-square)](#使用前准备)
![WeChat](https://img.shields.io/badge/WeChat-evadebot-07C160?style=flat-square&logo=wechat&logoColor=white)
[![X](https://img.shields.io/badge/X-%40_jiaran-000000?style=flat-square&logo=x&logoColor=white)](https://x.com/_jiaran)
[![GitHub](https://img.shields.io/badge/GitHub-Jiaranbb-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Jiaranbb)

[English](README.en.md) · **[在线试用](https://jiaranbb.github.io/real-closet/)** · [30 秒开始](#30-秒开始) · [高清演示](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4) · [问题反馈](https://github.com/Jiaranbb/real-closet/issues) · [联系作者](SUPPORT.md)

**把衣服照片变成能用手指翻看的实景衣橱。** `real-closet` 是一个 AI Skill。每件衣服发一张照片，Agent 会按顺序挂好，生成一个离线互动网页和一段逐件翻看的演示视频。

[![女士衣橱翻衣演示，点击播放高清版](assets/demo/wardrobe.gif)](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4)

## 30 秒开始

把下面这句话发给 Agent。

```text
请安装并使用这个 Skill 帮我做一个互动衣橱 https://github.com/Jiaranbb/real-closet
```

1. **发照片。** 按想挂放的顺序，每件衣服发一张。建议先选 **9 件以内**，方便看清每一件。件数没有硬性上限。
2. **生成衣橱。** Agent 会准备图片、调整比例并逐件检查，默认交付两个文件。
3. **打开或分享。** 双击 HTML，用鼠标或手指翻衣服，点击柜顶的「我的衣柜 2026 （点击修改）」就能改名。想直接展示整组单品，也可以发 MP4 视频。

| 生成文件 | 用途 |
| --- | --- |
| `Real-closet-20261225.html` | 离线互动衣橱，可以自由翻看每件衣服。 |
| `Real-closet-20261225.mp4` | 演示视频，从左向右逐件展开，每件停留片刻，最后回到整柜。 |

文件名中的日期取自生成当天。同一天在同一目录生成第二组时，两个文件都会加上 `-2`，之后依次为 `-3`、`-4`。

如果安装后需要重启，重新打开 Agent，说「用 real-closet 做一个衣橱」即可。

<details>
<summary>其他安装方式 · ZIP 和命令行</summary>

[下载最新版 Skill](https://github.com/Jiaranbb/real-closet/releases/latest/download/real-closet.zip)，解压后把整个 `real-closet` 文件夹交给 Agent。仓库里的安装目录是 [skills/real-closet](skills/real-closet)。

使用 [Skills CLI](https://github.com/vercel-labs/skills) 安装

```sh
npx skills add Jiaranbb/real-closet --skill real-closet
```

已在默认路径安装 Codex 的用户也可以运行

```sh
python3 ~/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py \
  --repo Jiaranbb/real-closet --path skills/real-closet
```

</details>

### 关于生图

衣橱的展示效果取决于模型的生图能力。建议使用 **Codex 或 Antigravity**，并启用参考图编辑功能。

如果你的 Agent 无法生图，你需要自行准备图片。安装 Skill 后，把这句话发给 Agent 即可获取[内置生图提示词](skills/real-closet/references/image-prompts.md)。

```text
给我 real-closet 里图片准备的 prompt
```

把提示词复制到其他生图软件，配合每件衣服的原图，生成一张包含正面和侧挂两种视角的透明 PNG。再把做好的图片按顺序发回 Agent，就可以生成衣橱了。

## 使用场景

个人使用免费。新品推广、嵌入网店等商用场景需[事先取得授权](LICENSE)。

| 场景 | 用法 |
| --- | --- |
| **个人总结** | 挑选今年或本季度最爱的 9 件单品，挂进同一个实景衣橱，回顾自己的穿衣偏好。 |
| **新款展示** | 把当季新品做成可逐件翻看的推荐页，通过私聊或客户群分享给客户。 |
| **嵌入服装电商网站** | 将衣橱嵌入网店，对接店铺系统，为每件单品添加商品详情和购买入口。 |

## 使用前准备

| 你用的工具 | 准备什么 | 展示效果 |
| --- | --- | --- |
| Codex 或 Antigravity，已启用参考图编辑 | 每件一张清晰照片，穿搭照、平铺图、挂拍图或商品图都可以 | Agent 用内置生图工具制作正面和侧挂两种视角 |
| 自己用其他生图软件制作 | 每件一张透明 PNG，左边是正面，右边是侧挂 | 使用两个视角展示衣服 |
| 只有平铺图 | 每件一张完整的正面平铺图，优先用透明 PNG | 用正面图模拟侧挂和转身，侧面细节会少一些 |
| 只想体验 | [打开女士衣橱](https://jiaranbb.github.io/real-closet/) | 无需安装或上传照片 |

### 生成网页和视频需要哪些工具？

**Agent 会先检查本机环境，只安装缺少的工具，装好后再验证。** 已有的工具能正常使用，就不会重复安装。

- **生成网页**需要 Node.js 20 或更高版本，以及本地文件读写权限。
- **录制视频**需要 Chrome 或 Chromium，以及支持 libx264 的 FFmpeg。Agent 会试录一帧并测试编码。缺少录制工具时，会通过 npm 安装到当前用户的 `~/.real-closet/tools` 目录，首次下载需要联网。

只想要网页，可以告诉 Agent「只生成 HTML」，跳过视频依赖安装。如果录制受阻，仍可保留网页，之后再[单独补录视频](skills/real-closet/references/recording.md#recovery)。

打开成品网页只需浏览器。衣橱最大显示为 1024 × 768 像素，在小屏上会等比缩小。

## 核心能力

- **🪵 按衣服选衣架。** 衬衫、针织衫和连衣裙用木衣架，裤子和半裙用夹架。双视角模式下，两侧衣服朝向柜子中央。
- **📐 自动调整比例。** 根据肩宽、衣摆、袖长和侧面轮廓估算挂放大小，再对照内搭和外套的相对比例。
- **🔎 逐件验收。** 脚本检查透明背景和两幅轮廓之间的间隔。Agent 再按[验收清单](skills/real-closet/references/quality-check.md)对照原图，检查翻衣、标题和署名。跳过或未通过的项目需要注明原因。
- **📁 离线保存。** 图片和交互代码都在一个 HTML 文件里。验收记录另存本地，无需一起分享。

## 常见问题

**怎么翻衣服？**

鼠标移到衣服上即可展开，移开收回。触屏轻点或左右滑动，松手后保留展开状态，点空白处收回。键盘用 Tab 聚焦衣橱，按 ← 或 → 切换，Home 和 End 跳到首尾，Esc 收起。

**为什么我的衣橱和演示看起来有差别？**

演示来自[嗷嗷衣橱](https://github.com/Jiaranbb/ootd)的女士实景，使用九件专门制作的衣物贴图。个人衣橱取决于照片和生图效果。尽量拍全衣领、袖口和下摆，减少遮挡。小字和复杂花纹可能有偏差，展示比例也不能用于判断实际尺码。

**怎么把改好的标题一起分享？**

点击标题后按回车保存，Esc 取消，清空并保存可恢复初始名称。网页里的改名只留在当前浏览器。想让别人打开时就看到新名称，生成时直接告诉 Agent 标题。

**照片和文件会发到哪里？**

图片编辑由所选 Agent 的生图工具处理。网页生成和浏览在本地完成。**分享 HTML 也会分享内嵌的衣物图片及可能保留的元数据。** 反馈问题时请先移除私人信息，详见[反馈指南](SUPPORT.md)。

## 开发与更新

[Skill 入口](skills/real-closet/SKILL.md) · [生图提示词](skills/real-closet/references/image-prompts.md) · [比例校准](skills/real-closet/references/calibration.md) · [生成脚本](skills/real-closet/scripts) · [版本记录](https://github.com/Jiaranbb/real-closet/releases)

<details>
<summary>在本地运行女士演示、了解动画原理或替换贴图</summary>

### 在本地运行

```sh
git clone https://github.com/Jiaranbb/real-closet.git
cd real-closet
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 [本地演示](http://127.0.0.1:8000/)。如 WebGL 2 不可用，页面显示静态预览。开启系统的「减少动态效果」后，衣物直接切换到展开状态。

### 翻衣效果如何实现

- [挂点与动效](src/women/rack.js)　画布的逻辑尺寸为 700 × 525，挂杆位于 y = 83。选中一件衣服后，先计算正面需要的空间，再让两侧衣架滑开。阻尼弹簧控制移动和转身，衣摆稍晚跟上。
- [金属挂钩](skills/real-closet/assets/hooks.js)　演示和 Skill 共用矢量曲线。左侧钩口朝右，右侧朝左，中间衣架收起时接近竖直。后侧钩尖藏在杆后，前侧金属丝随木架摆动。更换贴图时，在 [wires.js](src/women/wires.js) 中校准正面和侧面的连接点。
- [衣物网格](src/women/geometry.js)　从正面图集的透明度提取轮廓，分别模拟百褶裙的褶皱、吊带裙的柔软起伏和大衣的肩袖厚度。侧面由五组图层和独立的大衣贴图合成。
- [绘制](src/renderer.js)与[光照](src/women/shaders.js)　转身时衔接正面和斜挂网格，按深度处理遮挡，保留柜顶暖光。衣物停稳后暂停绘制。

### 替换素材

[女士贴图目录](assets/women)中的 `fronts.webp` 是三行三列的正面图集，排列顺序与挂杆从左至右一致。`01_coats.webp` 至 `05_trousers.webp` 保存斜挂分层，`side_8_coat.webp` 补足最右侧大衣。`backing.webp` 和 `preview.webp` 分别是空柜和加载预览。

替换衣物时，在 [rack.js](src/women/rack.js) 中同步更新名称和挂点，在 [geometry.js](src/women/geometry.js) 中核对裁剪边界。正面网格按 1122 × 1402 的参考坐标采样，渲染时使用高清贴图。

使用 Node.js 20 或更新版本运行 `node --test`，检查资源、九件衣物的命中位置、展开顺序和回摆复位。

</details>

## 相关项目

- [嗷嗷衣橱](https://github.com/Jiaranbb/ootd) · 在 Mac 上管理衣物、记录穿搭和试穿。
- [dreamy-photo](https://github.com/Jiaranbb/dreamy-photo) · 保留主体细节，给照片加入电影感或慢门效果。
- [ecommerce-helper](https://github.com/Jiaranbb/ecommerce-helper) · 从新品调研到商品详情图和社交媒体素材。
- [report-helper](https://github.com/Jiaranbb/report-helper) · 让 Agent 做深度调研，生成带来源的 PDF 报告。

## 关于作者

**[嘉然 Jiaran](https://c.aoao.ai/)** · 独立开发者 / AI Builder

公众号 **嘉然学习笔记** · 微信 `evadebot` · [X @_jiaran](https://x.com/_jiaran) · [更多项目](https://github.com/Jiaranbb?tab=repositories) · [支持与反馈](SUPPORT.md)

## 许可

**[个人使用免费，商用需授权](LICENSE)。** 如需商用，请[联系嘉然](mailto:contact@aoao.ai)取得书面授权。

示例贴图、空柜背景和演示视频的使用范围见[素材说明](assets/NOTICE.md)。
