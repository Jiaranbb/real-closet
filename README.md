# Wardrobe Rack · 女士挂衣区

[![女士衣橱翻衣演示，点击播放高清版](assets/demo/wardrobe.gif)](https://jiaranbb.github.io/wardrobe-rack/assets/demo/wardrobe.mp4)

**[在线体验](https://jiaranbb.github.io/wardrobe-rack/)**　·　[高清演示 MP4](https://jiaranbb.github.io/wardrobe-rack/assets/demo/wardrobe.mp4)　·　[English](README.en.md)

从百褶裙滑到白衬衫，再停在驼色大衣上。衣架沿着挂杆让出空间，选中的衣服转到正面，衣摆轻晃几下慢慢停稳。

这个示例从「[嗷嗷衣橱](https://github.com/Jiaranbb/ootd)」的女士实景独立出来，用原生 JavaScript 和 WebGL 2 渲染九件衣物。贴图随项目提供，无需账号、密钥或打包工具。

| 操作 | 展开 | 收回 |
| --- | --- | --- |
| 鼠标 | 移到衣物上，左右扫过 | 移至空白处或移出画面 |
| 触屏 | 轻点或滑动，松手保留展开状态 | 轻点空白处 |
| 键盘 | Tab 聚焦后按 ← / →，Home 和 End 跳到首尾 | Esc |

## 在本地运行

```sh
git clone https://github.com/Jiaranbb/wardrobe-rack.git
cd wardrobe-rack
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 [本地演示](http://127.0.0.1:8000/)。如 WebGL 2 不可用，页面显示静态预览。开启系统的「减少动态效果」后，衣物直接切换到展开状态。

## 翻衣效果如何实现

- [挂点与动效](src/women/rack.js)　画布的逻辑尺寸为 700 × 525，挂杆位于 y = 83。选中一件衣服后，先计算正面需要的空间，再让两侧衣架滑开。阻尼弹簧控制移动和转身，衣摆稍晚跟上。
- [衣物网格](src/women/geometry.js)　从正面图集的透明度提取轮廓，分别模拟百褶裙的褶皱、吊带裙的柔软起伏和大衣的肩袖厚度。侧面由五组图层和独立的大衣贴图合成。
- [绘制](src/renderer.js)与[光照](src/women/shaders.js)　转身时衔接正面和斜挂网格，按深度处理遮挡，保留柜顶暖光。衣物停稳后暂停绘制。

## 替换素材

[女士贴图目录](assets/women)中的 `fronts.webp` 是三行三列的正面图集，排列顺序与挂杆从左至右一致。`01_coats.webp` 至 `05_trousers.webp` 保存斜挂分层，`side_8_coat.webp` 补足最右侧大衣。`backing.webp` 和 `preview.webp` 分别是空柜和加载预览。

替换衣物时，在 [rack.js](src/women/rack.js) 中同步更新名称和挂点，在 [geometry.js](src/women/geometry.js) 中核对裁剪边界。正面网格按 1122 × 1402 的参考坐标采样，渲染时使用高清贴图。

使用 Node.js 20 或更新版本运行 `node --test`，检查资源、九件衣物的命中位置、展开顺序和回摆复位。

## 许可

代码采用 [MIT 许可](LICENSE)。示例贴图和演示视频的使用范围见[素材说明](assets/NOTICE.md)。
