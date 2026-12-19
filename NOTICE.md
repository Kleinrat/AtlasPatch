# 来源

AtlasPatch 的布局、PNG 适配、演示素材和测试在此项目中实现，项目源码使用 MIT 许可证。自由矩形切分与裁剪参考 MaxRects 的算法思路，实现由本项目编写。Jukka Jylänki 在上游 README 中声明 RectangleBinPack 代码归入公有领域。[RectangleBinPack](https://github.com/juj/RectangleBinPack)

随包的 JavaScript 引擎由 MoonBit 编译器生成，含 MoonBit 标准库的代码。标准库的许可证和署名见 licenses 目录。Pillow 由使用者安装。命令行示例的像素素材由 examples/make_demo.py 生成。星港速递的飞船、晶体、空间站及背景在 examples/webgl/ 下用程序生成。

Studio 与星港速递内附 pngjs 7.0.0、JSZip 3.10.1 的离线发行文件。依赖的版权及许可文本随附于 studio/vendor，HTML 构建也会嵌入这些文本及 MoonBit 标准库声明。

Mooncakes 分发包包含 MoonBit 源码、公开接口、测试与包使用说明。GitHub 的完整发行包还包含上述命令行、Studio、星港速递和离线示例。Studio 的 pngjs.cjs 与 pngjs@7.0.0 发布的 browser.js 逐字节相同。其浏览器兼容组件与 Browserify 运行时代码的许可证随完整发行包提供，上游版本见 [pngjs 7.0.0 构建锁文件](https://github.com/pngjs/pngjs/blob/f1c25f943efa/yarn.lock)。[随包第三方许可证](https://github.com/Kleinrat/AtlasPatch/tree/v0.8.0/studio/vendor)

## serve-index 基准图标

`examples/benchmark_serve_index.py` 运行时从 npm 包 `serve-index@1.9.2` 的 `public/icons` 读取 90 张 PNG。该包 README 的 License 一节写明：这些 [Silk](http://www.famfamfam.com/lab/icons/silk/) 图标由 [FAMFAMFAM](http://www.famfamfam.com/) 创作并持有版权。AtlasPatch 不随源码或发行包再分发这些图标，`examples/serve-index-results.json` 只记录数量、页数、像素数与字节数。

## Kenney 混合尺寸基准素材

[离线基准](benchmarks/mixed-layout.md)使用 Kenney Vleugels 的 [Space Shooter Redux](https://opengameart.org/content/space-shooter-redux)。`benchmarks/kenney-space-shooter-parts.zip` 保留原始 `PNG/Parts/` 目录的 94 张图片和原许可文件，按 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供。这些素材只用于模拟更新和回放验证，Mooncakes 核心包不包含这些图片。

## Git 变更看板

`examples/git-board` 在安装时取得 [Lucide](https://www.npmjs.com/package/lucide) 和 [Sharp](https://www.npmjs.com/package/sharp)，不随项目分发依赖二进制。看板渲染使用 Lucide 图标，生成端随输出保存 Lucide 与 Feather 的 ISC 和 MIT 许可声明。Sharp 采用 Apache-2.0，底层图像处理库 [libvips](https://www.libvips.org/) 采用 LGPL-2.1-or-later。默认统计取自本仓库的三个版本。
