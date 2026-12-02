# 来源

AtlasPatch 的布局、PNG 适配、演示素材和测试在此项目中实现，项目源码使用 MIT 许可证。自由矩形切分与裁剪基于公开的 MaxRects 算法思路。此版本不包含第三方图集排布器的源码。算法背景见 [Jukka Jylänki 的 RectangleBinPack](https://github.com/juj/RectangleBinPack)。

随包的 JavaScript 引擎由 MoonBit 编译器生成，含 MoonBit 标准库的代码。标准库的许可证和署名见 licenses 目录。Pillow 由使用者安装。示例中的像素素材由 examples/make_demo.py 生成。

Studio 内附 pngjs 7.0.0、JSZip 3.10.1 的离线发行文件。依赖的版权及许可文本随附于 studio/vendor，HTML 构建也会嵌入这些文本及 MoonBit 标准库声明。

Mooncakes 分发包包含 MoonBit 源码、公开接口、测试与包使用说明。GitHub 的完整发行包还包含上述命令行、Studio 和离线示例。Studio 的 pngjs.cjs 与 pngjs@7.0.0 发布的 browser.js 逐字节相同。其浏览器兼容组件与 Browserify 运行时代码的许可证随完整发行包提供，上游版本见 [pngjs 7.0.0 构建锁文件](https://github.com/pngjs/pngjs/blob/f1c25f943efa/yarn.lock)。[随包第三方许可证](https://github.com/Kleinrat/AtlasPatch/tree/v0.5.0/studio/vendor)
