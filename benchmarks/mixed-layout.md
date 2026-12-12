# 混合尺寸图集更新基准

这组基准固定旧图集，检查更新后的页数和移动的同尺寸旧图数量。每次允许移动 1 件。已知可行坐标的合成输入用来计数漏解，公开 PNG 用来测量模拟更新的实际传输字节和补丁回放。完整观测值见 [mixed-layout-results.json](mixed-layout-results.json)。

## 复现

在仓库根目录使用 Node.js 22 或更高版本。仓库带有 PNG、ZIP 组件和素材子集，默认运行可以离线完成。

```sh
node benchmarks/mixed-layout.mjs --check benchmarks/mixed-layout-results.json > /tmp/atlaspatch-current-results.json
```

`--check` 按引擎文件的 SHA-256 找到对应记录，逐项核对。要测一个新编译的引擎，省略 `--check` 即可生成新报告。双引擎模式的第一列是基线，第二列是待测引擎，从 [v0.6.0 发行附件](https://github.com/Kleinrat/AtlasPatch/releases/tag/v0.6.0) 解压旧引擎即可复现两列结果。

```sh
curl -fL https://github.com/Kleinrat/AtlasPatch/releases/download/v0.6.0/AtlasPatch-0.6.0.zip -o /tmp/AtlasPatch-0.6.0.zip
unzip -p /tmp/AtlasPatch-0.6.0.zip AtlasPatch-0.6.0/cli/engine.mjs > /tmp/atlaspatch-060.mjs
node benchmarks/mixed-layout.mjs --check benchmarks/mixed-layout-results.json /tmp/atlaspatch-060.mjs cli/engine.mjs > /tmp/atlaspatch-comparison.json
```

脚本在素材摘要不符、图形越界或相交、素材 ID 或尺寸不符、移动超预算、回放不符以及指定的对照记录不符时均以非零状态退出。JSON 中的引擎列按命令行顺序排列。记录中的基线是 v0.6.0 发行包内的 cli/engine.mjs，SHA-256 为 `360f0a9efe0f32fe87f867cd7bc57bb104fd28de1a6fb3c74f8c7beca781be54`。

## 高密度合成输入

旧版是一张 128 × 128 页，含四张 64 × 64 方图。保留左上角，其余三块随机切分成矩形。每件新图保留完整大小或者宽高各减 2 像素。生成器同时给出合法的一页布局，旧图移动数为零。脚本用独立的矩形相交检测核对每份可行布局及引擎返回的所有坐标。

每个种子在 12 和 16 件两档各做 600 次试验，每档由两种留白各占 300 次。按原诊断顺序消耗 5 至 10 件输入的随机数，以保留完全相同的 12 和 16 件样本。种子 377213 曾用于选择附加排法，172813 在当时作为换种子验证。20261212 是 v0.6.0 复验时预选的第三个种子。这些定向构造可能出现相同几何，频数只适用于本组输入。

另用一张 128 × 160 页检查固定图标带。把底部图标分割成不同件数，上部可用形状相同。更新后总数为 32、33、37 件，每组均附零移动的一页可行布局。

表中每格为得到多页的试验数。每个种子每档共 600 次。

| 种子 | 12 件，基线 | 12 件，更新后 | 16 件，基线 | 16 件，更新后 |
| --- | ---: | ---: | ---: | ---: |
| 377213，选策略样本 | 15 | 6 | 30 | 6 |
| 172813，历史复测 | 20 | 7 | 32 | 3 |
| 20261212，第三个种子 | 25 | 8 | 23 | 7 |

3,600 次合成更新中，108 次少用一页，其余页数相同。多用页的次数从 145 降至 37。其中，1,800 个恰好铺满的输入从 109 降至 1，另 1,800 个留缝输入仍有 36 个。32、33、37 件图标带在两版均为一页，保留所有旧图坐标。

## Kenney 原始游戏素材

使用 Kenney Vleugels 发布的 **Space Shooter Redux**。作者在包内 `license.txt` 中指定 CC0 1.0。仓库附带的 [离线子集](kenney-space-shooter-parts.zip) 保留完整 `PNG/Parts/` 目录中的 94 个原始 PNG 和原许可文件，各 PNG 的字节与作者 ZIP 相同。共 43 种原始尺寸，PNG 总大小为 90,297 字节。[作者发布页](https://opengameart.org/content/space-shooter-redux) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

独立获取作者原包后，可直接把完整 ZIP 传给脚本。以下命令将结果与仓库记录核对。作者原包的 SHA-256 为 `d44a371a8fa1eb5d61a4fed3677954590aa015a78d2afb5f97924cfe02e3f700`，离线子集的 SHA-256 为 `9cc6a78ae4efd1d0ab1d609cd6884e71f2446c26ef9f06b007e3fec75851aa31`。[原始 ZIP](https://opengameart.org/sites/default/files/SpaceShooterRedux.zip)

```sh
curl -fL https://opengameart.org/sites/default/files/SpaceShooterRedux.zip -o /tmp/SpaceShooterRedux.zip
shasum -a 256 /tmp/SpaceShooterRedux.zip benchmarks/kenney-space-shooter-parts.zip
node benchmarks/mixed-layout.mjs --assets /tmp/SpaceShooterRedux.zip --check benchmarks/mixed-layout-results.json > /tmp/atlaspatch-upstream-results.json
```

素材来自同一个公开发行包。更新是为基准设计的模拟场景。将 94 个完整路径按 ASCII 顺序排序，每次前进 37 项并循环取图。先取 12、16、32 或 33 项作为旧版，再向前滑动总数的四分之一（向下取整）。事先选定起点 0、31、62，共 12 次更新做逐像素回放，覆盖 63 张不同原图。随后按同一规则跑全 94 个起点的几何校验，共 376 次，覆盖整组素材，包含上述 12 次。PNG 保留原尺寸和 RGBA 像素，没有缩放。正方形页的边长按下式取 8 的倍数，两版矩形总面积取较大值。

```text
side = 8 × ceil(sqrt(max(oldArea, newArea) / 0.85) / 8)
```

12 次更新的目标矩形总面积为一页的 74.6% 至 83.9%。每次用第一列引擎生成初始图集，再把同一份初始图集传给所有引擎。脚本从新旧页逐张裁出素材与源 RGBA 比对，生成自适应补丁、完整图集 ZIP 并记录实际字节数，然后在旧图上应用补丁，核对还原后的清单和每页全部 RGBA 字节。JSON 保留旧图集和还原图集的 SHA-256。真实更新中仍用了两页的个案，能否在给定预算内降到一页有待验证。

全起点结果如下，每行有 94 次独立更新。页数与移动数按更新累加。

| 更新后的件数 | 基线页数 | 更新后页数 | 基线搬动 | 更新后搬动 |
| ---: | ---: | ---: | ---: | ---: |
| 12 | 137 | 137 | 25 | 25 |
| 16 | 112 | 112 | 22 | 22 |
| 32 | 103 | 103 | 20 | 20 |
| 33 | 99 | 99 | 19 | 19 |
| 合计 | 451 | 451 | 86 | 86 |

376 次更新中页数和搬动数均保持不变。预设 12 次回放中两版分别合计 14 页、搬动 2 次、传输 202,551 B。另保留历史上页数发生变化的 33 件、起点 38 的案例，记录为 `page-count-example`。这 13 组回放的指纹和交付量在本轮两版间均一致。精确覆盖只在面积恰满时启动，本组真实素材未体现额外省页收益。

其余真实布局和逐个版本的历史变化见 [v0.6.0 基准记录](https://github.com/Kleinrat/AtlasPatch/blob/v0.6.0/benchmarks/mixed-layout.md)。
