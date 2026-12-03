# 界面效果库

| 样本 | 在线体验 | 来源或源文件 |
| --- | --- | --- |
| 借景 · 山水画廊 | [打开画廊](https://422041308-coder.github.io/ui-effects-gallery/) | [index.html](index.html) |
| 对话节点滚动条 | [打开滚动条演示](https://422041308-coder.github.io/ui-effects-gallery/对话节点滚动条演示.html) | [对话节点滚动条演示.html](对话节点滚动条演示.html) |
| 03 细线描边 | [重描窗格](https://422041308-coder.github.io/ui-effects-gallery/motion-studies.html#s03) | [Anime.js](https://animejs.com/documentation/svg/createdrawable/) |
| 04 弧形画廊 | [山水弧形画带](https://422041308-coder.github.io/ui-effects-gallery/motion-studies.html#s04) | [React Bits 原版](https://reactbits.dev/components/circular-gallery) |
| 05 手绘圈注 | [圈注与划线](https://422041308-coder.github.io/ui-effects-gallery/motion-studies.html#s05) | [Rough Notation](https://roughnotation.com/) |
| 07 分层视差 | [竹坡视差卡](https://422041308-coder.github.io/ui-effects-gallery/motion-studies.html#s07) | [Atropos](https://atroposjs.com/) |

03、05、07 使用本地打包的 Anime.js 4.2.2、Rough Notation 0.5.1 和 Atropos 2.0.2。[查看第三方许可](motion-licenses.txt)。04 使用原生指针事件和 CSS 变换独立实现。四项可下载后离线体验。[示例页面](motion-studies.html) · [交互源码](motion-studies.js) · [页面样式](motion-studies.css)

## 借景 · 山水画廊

![借景画廊预览](preview.jpg)

三幅中国山水画组成一条可交互的画带。选画时，画幅向前移入主位，左侧题签纵向切换，背景同步叠化。薄玻璃画框用暖白双边和弧角表现厚度，底部翻页器使用磨砂玻璃。

下载仓库后打开 `index.html` 即可体验。支持点击画幅、左侧圆点、翻页箭头、键盘左右键和触屏横滑。开启系统的减少动态效果设置后，画面直接切换。全部资源在本地加载。

### 画作来源

图像来自芝加哥艺术博物馆的公共领域馆藏。页面使用局部裁切，题签下方短句为样本配文。

- 沈周《溪云欲雨图》。[馆藏记录](https://www.artic.edu/artworks/13455)
- 王翚《竹坡图》。[馆藏记录](https://www.artic.edu/artworks/84767)
- 蓝瑛《仿古山水册》仿高克恭页。[馆藏记录](https://www.artic.edu/artworks/8209)
