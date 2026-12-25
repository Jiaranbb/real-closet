# Wardrobe Rack · 互动挂衣区

[**在线体验 · Live demo**](https://jiaranbb.github.io/wardrobe-rack/)　·　[English](README.en.md)　·　[嗷嗷衣橱](https://github.com/Jiaranbb/ootd)

从左向右划过挂杆，停在第五件黑色皮衣上。两边的衣服会让出空间，皮衣转向正面，衣摆轻晃几下再停稳。注意挂钩，转身时钩尖始终藏在杆后。

[![十二件衣服斜挂在胡桃木衣橱中，点击进入互动演示](assets/preview.webp)](https://jiaranbb.github.io/wardrobe-rack/)

这是从「嗷嗷衣橱」男士实景中独立出来的挂衣区。用原生 JavaScript 和 WebGL 2 渲染，所有图像都随项目提供。无需账号、API 密钥或打包工具。

| 操作 | 展开衣服 | 收回 |
| --- | --- | --- |
| 鼠标 | 移到衣服上，左右扫过 | 移到空白处或移出画面 |
| 触屏 | 轻点或滑动，松手保留展开状态 | 轻点空白处 |
| 键盘 | Tab 聚焦后按 ← / →，Home 和 End 跳到首尾 | Esc |

## 在本地运行

```sh
git clone https://github.com/Jiaranbb/wardrobe-rack.git
cd wardrobe-rack
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [localhost](http://127.0.0.1:8000/)。浏览器需要通过 HTTP 读取模块和轮廓数据。禁用 WebGL 2 时显示静态预览。开启系统的「减少动态效果」后，选中的衣服直接切换到展开状态。

## 衣服是怎么动起来的

- **确定挂点**　[garments.js](src/garments.js) 描述 12 件衣服的位置与尺寸。[layout.js](src/layout.js) 先给选中衣物留出正面宽度，再向两侧逐件排开。鼠标命中检测使用静止轮廓，衣袖移动不会抢走指针。
- **从侧面翻到正面**　[geometry.js](src/geometry.js) 根据透明度逐行估计衣物边缘，为肩、袖和躯干分配深度。[renderer.js](src/renderer.js) 在转动过程中衔接两张贴图，补上相邻衣服间的阴影。
- **绕挂钩轻摆**　[motion.js](src/motion.js) 用阻尼弹簧控制滑移和转身。挂点的加速度带动衣摆，衣摆比肩部稍晚跟上。运动停止后暂停绘制。
- **挂钩绕过挂杆**　[shaders.js](src/shaders.js) 在挂钩局部坐标中遮住短端，给前侧钩身加上高光。

## 换成自己的素材

每件衣物使用两张透明 WebP，正面为 `assets/<asset>.webp`，侧面为 `assets/side_<asset>.webp`。挂钩中心对齐图片横向中点，图片顶边对齐钩顶。背景和右下方的毛衣盒在 `assets/backing.webp` 中。

按从左到右的顺序编辑 [garments.js](src/garments.js)。基准画布为 960 × 720，挂杆位于 y = 124。`hook` 是挂点横坐标，`hem` 是衣摆纵坐标，`half` 和 `sideHalf` 是正面和侧面的半宽。`turn` 和 `rest` 用角度表示。

[contours.json](assets/contours.json) 按挂放顺序保存每件衣物的可见轮廓。每项是一组闭合路径，每条路径由 `[x, y]` 点组成。没有轮廓时可将对应项设为 `[]`，程序会按挂点和宽度判断。同步替换静态预览 `assets/preview.webp`。

用 Node.js 20 或更高版本执行 `node --test`，检查素材配对、挂点次序、命中和回摆。无需安装依赖。

## 许可

代码和轮廓数据采用 [MIT 许可](LICENSE)。示例图片随演示提供，使用范围见[素材说明](assets/NOTICE.md)。
