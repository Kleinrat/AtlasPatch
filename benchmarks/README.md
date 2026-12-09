# 静态装箱对照：AtlasPatch 与 moon_binpack

这组对照只回答一个问题：**同一份矩形表、同一页尺寸，两个库各用几页。**

固定条件（脚本与 MoonBit 程序两侧一致）：`padding=0`、`border_padding=0`、`allow_rotation=false`、`auto_grow_pot=false`（关闭 POT 页尺寸增长，仍允许溢出到多页）、MaxRects `BestShortSideFit`。

| 输入 | 页尺寸 | 矩形 | AtlasPatch | moon_binpack | 面积下界 |
| --- | --- | ---: | ---: | ---: | ---: |
| 35 × 16×16 | 64×64 | 35 | 3 | 3 | 3 |
| 90 × 16×16 | 64×64 | 90 | 6 | 6 | 6 |
| 40 个混合尺寸 | 256×256 | 40 | 1 | 1 | 1 |
| 4 × 32×32 | 64×64 | 4 | 1 | 1 | 1 |

复现：

```sh
moon update
python3 benchmarks/benchmark_binpack.py
python3 benchmarks/benchmark_binpack.py --json benchmarks/binpack-results.json
```

需要 Node.js（AtlasPatch CLI 的引擎）与 MoonBit 工具链。脚本在 `benchmarks/binpack` 里执行 `moon run`，首次运行会从 Mooncakes 解析 `zmjknn/moon_binpack@0.1.1`（Apache-2.0）。记录见 [binpack-results.json](binpack-results.json)。

## 能力边界

- `moon_binpack` 另有旋转、Skyline/Guillotine/Shelf 与 18 种启发式、POT 自增长、挤出烘焙、UV 与多种导出格式；这些不在对照范围。
- AtlasPatch 的**移动预算**决定旧图集更新时允许挪动多少件幸存素材，**可校验补丁**决定这次更新传多少字节并能逐页回放核对；两者都针对“已有图集增量更新”，`moon_binpack` 没有对应概念。
- 因此上表只能说明“静态装箱不落下风”，不能说明两个库等价；补丁字节数只在 AtlasPatch 自己的策略之间比较（见 README 中 4,109 B 与 4,117 B 的 8 B 差）。
