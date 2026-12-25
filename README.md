# 沉浸式实景衣橱 · Real Closet

[![女士衣橱翻衣演示，点击播放高清版](assets/demo/wardrobe.gif)](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4)

**[在线体验](https://jiaranbb.github.io/real-closet/)**　·　[高清演示 MP4](https://jiaranbb.github.io/real-closet/assets/demo/wardrobe.mp4)　·　[English](README.en.md)

从百褶裙滑到白衬衫，再停在驼色大衣上。衣架沿着挂杆让出空间，选中的衣服转到正面，衣摆轻晃几下慢慢停稳。

这个示例从「[嗷嗷衣橱](https://github.com/Jiaranbb/ootd)」的女士实景独立出来，用原生 JavaScript 和 WebGL 2 渲染九件衣物。贴图随项目提供，无需账号、密钥或打包工具。

| 操作 | 展开 | 收回 |
| --- | --- | --- |
| 鼠标 | 移到衣物上，左右扫过 | 移至空白处或移出画面 |
| 触屏 | 轻点或滑动，松手保留展开状态 | 轻点空白处 |
| 键盘 | Tab 聚焦后按 ← / →，Home 和 End 跳到首尾 | Esc |

## 把自己的衣服挂进去

把这句话发给你的 Agent 即可。

> 帮我安装并使用 https://github.com/Jiaranbb/real-closet

安装目录是 [`skills/real-closet`](skills/real-closet)。首次使用时，Agent 会请你发衣服照片，每件一张。**建议不超过 9 件**，挂得太密会影响展示效果。件数不限，所有衣物都会按顺序挂在同一根杆上。

如果安装后需要重启，重新打开 Agent 后说「用 real-closet 生成沉浸式实景衣橱」。也可以[下载独立技能包](https://github.com/Jiaranbb/real-closet/releases/download/skill-v3.1.0/real-closet.zip)，解压后把整个 `real-closet` 目录交给 Agent 安装。

- **Codex 和 Antigravity** 有参考图编辑能力时，每件发一张照片即可。Agent 会按[生图提示词](skills/real-closet/references/image-prompts.md)制作正面和侧挂两种视角，保留衣物的版型和细节。
- **其他 Agent，或缺少参考图编辑工具的环境** 会请你自备单件正面平铺图。建议使用透明 PNG。简化版会用正面图模拟侧挂和转身。
- **双击生成的 `wardrobe.html`**，就能离线翻看。可以悬停、滑动或用方向键切换，按 Esc 收起。

网页根据肩宽、袖口、衣摆和侧面轮廓估算展示比例，并对照上衣和外套的大小。无需填写尺寸。展示比例是视觉估算，无法用来判断实际尺码。

生成器会检查双视角 PNG 的透明背景、轮廓和间隔。交付前，Agent 会按[验收清单](skills/real-closet/references/quality-check.md)逐件核对原图、挂放比例和翻衣效果，再检查标题、水印和操作。无法验证的项目会注明原因。清单单独保存在本地。

演示与生成的网页都将衣橱画面限制在 1024 × 768 像素以内，小屏等比缩小。点击柜顶的「我的衣柜 2026 （点击修改）」即可改名。按回车保存，按 Esc 取消，清空后保存可恢复预设。改名仅保存在当前浏览器。想把新名称一起分享出去，可以让 Agent 生成时用 `--title` 指定名称。

柜内底部的浅灰色水印保留了两个链接。点击 [Jiaran](https://c.aoao.ai/) 查看作者的其他项目，点击 [Real Closet](https://github.com/Jiaranbb/real-closet) 查看源码。

[技能](skills/real-closet/SKILL.md)使用 Node.js 20+ 生成单个 HTML，无需安装依赖。图片编辑由当前 Agent 的工具处理。生成器和网页均在本地运行。分享 HTML 也会分享其中的衣物图片。

下方开发说明对应首页的女士演示。演示使用九件定制衣物贴图，个人衣橱的效果会随照片和生图质量而变化。

## 在本地运行

```sh
git clone https://github.com/Jiaranbb/real-closet.git
cd real-closet
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 [本地演示](http://127.0.0.1:8000/)。如 WebGL 2 不可用，页面显示静态预览。开启系统的「减少动态效果」后，衣物直接切换到展开状态。

## 翻衣效果如何实现

- [挂点与动效](src/women/rack.js)　画布的逻辑尺寸为 700 × 525，挂杆位于 y = 83。选中一件衣服后，先计算正面需要的空间，再让两侧衣架滑开。阻尼弹簧控制移动和转身，衣摆稍晚跟上。
- [金属挂钩](skills/real-closet/assets/hooks.js)　演示和 Skill 共用矢量曲线。左侧钩口朝右，右侧朝左，中间衣架收起时接近竖直。后侧钩尖藏在杆后，前侧金属丝随木架摆动。更换贴图时，在 [wires.js](src/women/wires.js) 中校准正面和侧面的连接点。
- [衣物网格](src/women/geometry.js)　从正面图集的透明度提取轮廓，分别模拟百褶裙的褶皱、吊带裙的柔软起伏和大衣的肩袖厚度。侧面由五组图层和独立的大衣贴图合成。
- [绘制](src/renderer.js)与[光照](src/women/shaders.js)　转身时衔接正面和斜挂网格，按深度处理遮挡，保留柜顶暖光。衣物停稳后暂停绘制。

## 替换素材

[女士贴图目录](assets/women)中的 `fronts.webp` 是三行三列的正面图集，排列顺序与挂杆从左至右一致。`01_coats.webp` 至 `05_trousers.webp` 保存斜挂分层，`side_8_coat.webp` 补足最右侧大衣。`backing.webp` 和 `preview.webp` 分别是空柜和加载预览。

替换衣物时，在 [rack.js](src/women/rack.js) 中同步更新名称和挂点，在 [geometry.js](src/women/geometry.js) 中核对裁剪边界。正面网格按 1122 × 1402 的参考坐标采样，渲染时使用高清贴图。

使用 Node.js 20 或更新版本运行 `node --test`，检查资源、九件衣物的命中位置、展开顺序和回摆复位。

## 许可

自 3.0.0 起，代码采用项目专用的 [Real Closet 署名许可](LICENSE)。此前按 MIT 许可发布的版本继续适用各自的原许可。

**必须保留衣橱页面底部可见、可读的署名水印**，包括指向作者主页的 [Jiaran](https://c.aoao.ai/) 和指向项目仓库的 [Real Closet](https://github.com/Jiaranbb/real-closet) 两个可点击链接。演示、离线生成页、修改版和嵌入版均适用。可调整样式或翻译说明文字，但不得删除、隐藏、遮挡、裁掉水印或禁用链接。

软件副本或实质性部分还须保留完整许可及版权声明。仅在源码或许可文件中署名不满足页面展示要求。用户自己的照片无需添加水印。

示例贴图和演示视频的使用范围见[素材说明](assets/NOTICE.md)。
