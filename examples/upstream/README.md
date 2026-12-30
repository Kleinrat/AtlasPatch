# 用 mizchi/canvas 直接绘制 AtlasPatch 图页

这个小型状态栏有信号、锁、在线标志和电量。电池在两处按不同倍率显示，右上角只露出一部分。锁与半透明的在线标志重叠。删除备用图标后，锁从第二张图页搬到第一张，状态栏应保持原样。接着把低电量图标改成绿色，验证更新未提交时两个位置均保持原图，提交后一起变化。

这是 AtlasPatch 作者侧的接入实验。[mizchi/canvas 0.9.2](https://mooncakes.io/docs/mizchi/canvas@0.9.2) 原包实际执行采样、混合和 PNG 输出。没有修改上游代码，也没有上游采纳或外部试用记录。

## 重放

需要 MoonBit 工具链、Node.js、native 所需的 C 编译器与系统 zlib、Python 3.9+、Pillow 10+。在 AtlasPatch 仓库根目录运行。首次解析需要联网，已有完整 Mooncakes 索引和依赖缓存时可以跳过 `moon update`。

```sh
python3 -m pip install -r requirements.txt
moon update
python3 examples/upstream/run.py out/canvas
python3 examples/upstream/run.py out/canvas-public --registry
```

第一条运行命令读取本地 `src/atlas`。带 `--registry` 的命令把核心换成 [Kleinrat/atlaspatch 0.8.4](https://mooncakes.io/docs/Kleinrat/atlaspatch@0.8.4)。两次都使用本仓库中的示例与适配器。运行脚本在临时工作区装配源码，为 JS 和 native 分别执行 `moon check` 和 `moon run . --release`。结束后保留以下结果。

- `summary.json` 记录解析出的模块版本、来源、许可证、帧像素摘要及图页迁移量。
- `js/`、`native/` 各有七张 PNG 和包含原始图块、图层顺序、缩放与坐标的 `report.json`。先看 `before.png`、`inflight.png`、`retry.png`。
- [run.py](run.py) 直接从 8 × 8 原图用 Pillow 最近邻缩放、合成并裁剪，逐字节核对各张解码后的 144 × 44 RGBA 图像。它没有用页布局生成预期画面。两端比较解码后的像素摘要和迁移回执，允许 PNG 压缩结果不同。

## 接入路径

[main.mbt](main.mbt) 用原创位图创建两张 16 × 16 图页。复用 [capture.mbt](../interop/consumer/capture.mbt) 检查宿主绑定、[view.mbt](../interop/consumer/view.mbt) 执行 AtlasStream 的迁移。每个批次上限 256 B。目标完整校验后才提交。

[render.mbt](render.mbt) 只接收已提交的视图、期望版本和图标列表。每页包装成一个 `ImageData`，每次根据 ID 获取当前句柄，再用 `resolve` 取得逻辑页号。将句柄的 `(x, y, w, h)` 直接传给 `Context::draw_image` 的 `src_rect`，关闭平滑，按整数倍率绘制。整个渲染过程无须先为每个图标生成裁切副本。版本过期、标识不可用或模拟设备丢失时，调用方应保留上一次成功画面。

| 阶段 | 复制 B | 上传 B | 暂存 B | 可见状态 |
|---|---:|---:|---:|---|
| compact | 1,024 | 0 | 1,024 | 两页缩为一页，旧锁句柄失效，画面不变 |
| inflight → cancel | 512 | 256 | 1,024 | 新电池已写入暂存页，在回调内和取消后分别绘制，均显示旧图 |
| retry | 768 | 256 | 1,024 | 两处电池更新，共 444 个像素改变 |
| repeat | 0 | 0 | 0 | 没有迁移调用，画面保持 |
| restore | 0 | 1,024 | 1,024 | 从已提交的 CPU 快照恢复，画面保持 |

过期宿主像素和 1,023 B 的暂存上限均应被拒绝。这里计量的是 CPU 模拟图页迁移中的有效 RGBA8 矩形。每个检查点都会重新绘制状态栏，单独编码 PNG。计数不含整屏重绘、编码、驱动或 GPU 开销。

## 许可与版本

示例代码和现场生成的图标沿用本仓库 [MIT 许可](../../LICENSE)。[canvas-mbt](https://github.com/mizchi/canvas-mbt)、[mizchi/image 0.5.0](https://mooncakes.io/docs/mizchi/image@0.5.0) 和 [mizchi/atlas 0.7.2](https://mooncakes.io/docs/mizchi/atlas@0.7.2) 的模块清单声明 Apache-2.0。运行时由 MoonBit 获取，目录中没有复制这些第三方源码、字体或二进制。canvas 0.9.2 注册表 ZIP 的 SHA-256 为 `fc8597b3654de7460cd555c905b57d5299acefe54502f73587795988551ad1d7`。当前字体依赖链会报告 `Milky2018/moon_yazi@0.1.4` 已弃用。此例没有使用字体绘制。
