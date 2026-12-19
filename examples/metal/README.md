# 用 Metal 逐页核对字形更新

在支持共享纹理的 Apple Silicon Mac 上安装 Xcode 命令行工具和 Node.js 22+。在仓库根目录执行下列命令。脚本不联网，不修改系统字体，临时字形页在退出时清理。

```sh
sh examples/metal/run.sh > glyph.json
```

CoreText 在 1024 × 1024 的 RGBA8 图页中逐批绘制 600 个不同的苹方字形。Node 按每个像素的四个通道扫描 4 × 4 瓦片，将变化行段交给 MoonBit 的 `plan_uploads`。Swift 在相同偏移上分别更新 CPU 缓冲和 Metal 纹理，然后用 blit 命令把整张纹理复制回来。每次写入的行距取完整图页的行距。漏写、错位、越界或计划字节数错误都会导致检查失败。

如果缓存分配器知道哪些格子发生了变化，`reported8` 可以跳过逐像素差分。它只读取格子编号和图页尺寸，合并相邻格并转换为 `TileRun`，再交给同一规划器。下面的调用把底行最后两格和上一行第一格标记为变化。索引从左下角的 0 开始，上传坐标从左上角开始。

```js
import {glyphRuns} from "./cells.mjs";
import {uploads_json} from "../../cli/engine.mjs";
const grid={pageSide:1024,cellSide:40,columns:25};
const runs=glyphRuns([25,23,24,24],grid,4);
const plan=JSON.parse(uploads_json(JSON.stringify({
  width:1024,height:1024,tile:4,runs,call_cost:256,max_calls:8
})));
if(plan.error)throw new Error(plan.error);
console.log(plan.regions);
```

仅在分配器能保证完整上报时使用，包括新增、覆盖、清空和搬动前后的格子。若绘制会溢出单格，需标记所有受影响的格子。每张页独立上报，首次分配完整写入。输入必须是数组，页边长和格宽都要能被瓦片边长整除。空数组表示没有变化。缺少变更记录时请比较整页。用 `node --test studio/tests/uploads.test.mjs` 可在仓库根目录复现删除、跨行、乱序和空更新。

先看 `metalAvailable`。为 `true` 时，检查每帧每种方案的 `cpuEqual` 和 `metalBlitEqual` 是否均为 `true`。为 `false` 时只验证 CPU 结果，不计作 GPU 实测。通过 `engineSha256` 核对所用引擎。传入另一个 `cli/engine.mjs` 路径即可测量其他版本。

## 一次实测

Apple M5、macOS 27.0.1、苹方 31、Node 24.22.3。每次调用按 256 B 等效开销规划。首次创建每张纹理均完整写入 4,194,304 B。下表为其后六次追加与一次重复的合计。重复时五种方案均为 0 B、0 次。

| 每步方案 | RGBA8 有效字节 | 写入次数 |
|---|---:|---:|
| 变化页整写 | 25,165,824 | 6 |
| 单框 | 4,217,856 | 6 |
| 最多 8 次 | 3,579,520 | 34 |
| 最多 32 次 | 3,550,336 | 71 |
| 上报格子，最多 8 次 | 3,788,800 | 12 |

按格子上报时，规划输入来自 592 个新增字形的格子编号，省去整页差分所需的 7,340,032 次像素比较。相对每步最多 8 次的像素差分，合计多写 209,280 B，少调用 22 次。此对照程序仍运行全页差分和读回以验证结果。没有测量游戏帧率或驱动流量。

从每步 8 次放宽到 32 次，本机合计仅少写 29,184 B，额外调用 37 次。`payloadBytes` 统计矩形面积乘以 4，包含可能的重复覆盖。驱动流量、分块扫描、规划和 GPU 时间需分开测量。系统字体或渲染版本改变可能影响数值。

这是独立示例，用自建字形格模拟[变化页整写](https://github.com/wzzc-dev/MoUI/blob/3f4ccdd4a93f6c16657713e5d0a72beb23b0f69e/moui_metal_renderer/metal_renderer.mm#L709-L742)。没有接入 MoUI，也没有复制其实现或分发字体文件。
