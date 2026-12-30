# 来源

AtlasPatch 自行实现布局、PNG 适配和测试。项目原创代码使用 MIT 许可证。第三方组件和图像的许可分别列在下方。自由矩形切分与裁剪参考 MaxRects 的算法思路，实现由本项目编写。Jukka Jylänki 在上游 README 中声明 RectangleBinPack 代码归入公有领域。[RectangleBinPack](https://github.com/juj/RectangleBinPack)

随包的 JavaScript 引擎由 MoonBit 编译器生成，含 MoonBit 标准库的代码。标准库的许可证和署名见 licenses 目录。Pillow 由使用者安装。命令行示例的像素素材由 examples/make_demo.py 生成。星港速递的飞船、晶体、空间站及背景在 examples/webgl/ 下用程序生成。

Studio 与星港速递内附 pngjs 7.0.0、JSZip 3.10.1 的离线发行文件。依赖的版权及许可文本随附于 studio/vendor，HTML 构建也会嵌入这些文本及 MoonBit 标准库声明。

Mooncakes 分发包包含 MoonBit 源码、公开接口、测试与包使用说明。0.8.4 的完整源码还包含上述命令行、Studio、星港速递、星港货栈和离线示例。Studio 的 pngjs.cjs 与 pngjs@7.0.0 发布的 browser.js 逐字节相同。其浏览器兼容组件与 Browserify 运行时代码的许可证随完整发行包提供，上游版本见 [pngjs 7.0.0 构建锁文件](https://github.com/pngjs/pngjs/blob/f1c25f943efa/yarn.lock)。[随包第三方许可证](https://github.com/Kleinrat/AtlasPatch/tree/main/studio/vendor)

pngjs 浏览器包中的 `get-intrinsic` 使用了改编自 [Lodash 4.17.15 的 `stringToPath`](https://github.com/lodash/lodash/blob/ddfd9b11a0126db2302cb70ec9973b66baec0975/dist/lodash.js#L6735-L6744) 的路径解析代码。[随附的 Lodash 许可原文](https://github.com/Kleinrat/AtlasPatch/blob/v0.8.4/studio/vendor/lodash-LICENSE)保留了 OpenJS Foundation 和 Underscore.js 的版权与许可声明，并随 Studio 和星港速递嵌入离线 HTML。

## 离线图标升级

`examples/icons` 收录 Twemoji 12.1.5 和 14.0.2 的 PNG 图像，© 2019 Twitter, Inc and other contributors。原图及其衍生图页和补丁中的图像部分沿用 [CC BY 4.0](https://github.com/Kleinrat/AtlasPatch/blob/v0.8.4/examples/icons/fixtures/LICENSE-GRAPHICS)。[素材来源与加工说明](https://github.com/Kleinrat/AtlasPatch/blob/v0.8.4/examples/icons/fixtures/ATTRIBUTION.md)列出上游提交与打包方式。Mooncakes 核心包不含这些图像。

## serve-index 基准图标

`examples/benchmark_serve_index.py` 运行时从 npm 包 `serve-index@1.9.2` 的 `public/icons` 读取 90 张 PNG。[该包的署名说明](https://github.com/expressjs/serve-index/blob/6f86a185446a37a99b2cd9694ce93df996aeba6f/README.md#license)注明 Silk 图标由 FAMFAMFAM 创作并持有版权。AtlasPatch 不随源码或发行包再分发这些图标，`examples/serve-index-results.json` 只记录数量、页数、像素数与字节数。

## Kenney 混合尺寸基准素材

[离线基准](https://github.com/Kleinrat/AtlasPatch/blob/main/benchmarks/mixed-layout.md)使用 Kenney Vleugels 的 [Space Shooter Redux](https://opengameart.org/content/space-shooter-redux)。`benchmarks/kenney-space-shooter-parts.zip` 保留原始 `PNG/Parts/` 目录的 94 张图片和原许可文件，按 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供。这些素材只用于模拟更新和回放验证，Mooncakes 核心包不包含这些图片。

## Git 变更看板

`examples/git-board` 在安装时取得 [Lucide](https://github.com/lucide-icons/lucide) 和 [Sharp](https://github.com/lovell/sharp)，不随项目分发依赖二进制。看板渲染使用 Lucide 图标，生成端随输出保存 Lucide 与 Feather 的 ISC 和 MIT 许可声明。Sharp 采用 Apache-2.0，底层图像处理库 [libvips](https://www.libvips.org/) 采用 LGPL-2.1-or-later。默认统计取自本仓库的三个版本。

## 多页字形演示

`examples/interop` 使用 [mizchi/atlas 0.7.2](https://mooncakes.io/docs/mizchi/atlas@0.7.2) 和 [moonbitstack/moongfx 0.2.2](https://mooncakes.io/docs/moonbitstack/moongfx@0.2.2) 的公开接口，两个包的模块声明均为 Apache-2.0。示例运行时通过 MoonBit 工具链解析依赖。生成的字形取自 moongfx 的 DemoFace 并经应用配色，离线页附带其许可文本。这些第三方库不属于 AtlasPatch 核心的依赖。

字形缓存还通过 [moonbitstack/moonimage 0.3.1](https://mooncakes.io/docs/moonbitstack/moonimage@0.3.1) 的栅格接口裁切图块，再交给 moongfx 软件画布。moonimage 的模块许可为 Apache-2.0，运行示例时解析。

## pygame-ce 车队

`examples/pygame_ce` 使用本项目绘制的车辆和道路。独立运行时需安装 [pygame-ce 2.5.6](https://pypi.org/project/pygame-ce/2.5.6/)（LGPL-2.1-or-later）。完整源码与 Mooncakes 包均不内附该库或 SDL 二进制。

## 图标版本对照

`benchmarks/icon-history` 记录 [Simple Icons](https://github.com/simple-icons/simple-icons) 六个 npm 发行包的来源与完整性摘要，按需在本机读取。仓库与核心包不分发这些 SVG 和栅格化图像。图标及品牌标识的使用请查阅项目的[免责声明与许可说明](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)。回放在隔离工作区中使用 `mizchi/atlas` 及 `moonbitlang/x/fs`，栅格化使用 Git 看板锁定的 Sharp。

## 潮汐港与设备对照

`examples/harbor` 及 `examples/devices` 的图块与图标由本项目代码绘制，按 MIT 许可提供。两份离线网页内嵌 MoonBit 标准库的许可及署名。

`examples/upstream` 的状态栏通过 Mooncakes 引入 [mizchi/canvas 0.9.2](https://mooncakes.io/docs/mizchi/canvas@0.9.2)、[mizchi/atlas 0.7.2](https://mooncakes.io/docs/mizchi/atlas@0.7.2) 和 [mizchi/image 0.5.0](https://mooncakes.io/docs/mizchi/image@0.5.0)，三者均按 Apache-2.0 许可提供。发行包仅含示例源码，依赖在运行时安装。
