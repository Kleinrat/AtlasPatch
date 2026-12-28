# 混合尺寸图集更新基准

这组基准固定旧图集，检查更新后的页数和移动的同尺寸旧图数量。常规更新允许移动 1 件。同尺寸新品替换不允许移动保留项。已知可行坐标的合成输入用来计数漏解，公开 PNG 用来测量模拟更新的实际传输字节和补丁回放。完整观测值见 [mixed-layout-results.json](mixed-layout-results.json)。

## 复现

在仓库根目录使用 Node.js 22 或更高版本。仓库带有 PNG、ZIP 组件和素材子集，默认运行可以离线完成。

```sh
node benchmarks/mixed-layout.mjs --check benchmarks/mixed-layout-results.json > /tmp/atlaspatch-current-results.json
```

`--check` 按引擎文件的 SHA-256 找到对应记录，逐项核对。要测一个新编译的引擎，省略 `--check` 即可生成新报告。双引擎模式的第一列是基线，第二列是待测引擎，从 [v0.7.0 发行附件](https://github.com/Kleinrat/AtlasPatch/releases/tag/v0.7.0) 解压旧引擎即可复现两列结果。

```sh
curl -fL https://github.com/Kleinrat/AtlasPatch/releases/download/v0.7.0/AtlasPatch-0.7.0.zip -o /tmp/AtlasPatch-0.7.0.zip
unzip -p /tmp/AtlasPatch-0.7.0.zip AtlasPatch-0.7.0/cli/engine.mjs > /tmp/atlaspatch-070.mjs
node benchmarks/mixed-layout.mjs --check benchmarks/mixed-layout-results.json /tmp/atlaspatch-070.mjs cli/engine.mjs > /tmp/atlaspatch-comparison.json
```

重新编译并准备分发引擎时，先保留上面的基线引擎，再生成单独的候选记录。

```sh
node benchmarks/mixed-layout.mjs /tmp/atlaspatch-070.mjs cli/engine.mjs > /tmp/atlaspatch-candidate-results.json
diff -u benchmarks/mixed-layout-results.json /tmp/atlaspatch-candidate-results.json
```

检查引擎摘要和每组结果的变化。确认后用这份双引擎输出更新记录，重跑带 `--check` 的命令。打包时要求恰好两列，最后一列和 [Simple Icons 连续更新](icon-history/README.md)的引擎摘要都须与实际分发的引擎一致。用 `python3 tests/test_package.py` 可复查这一约束。

脚本在素材摘要不符、图形越界或相交、素材 ID 或尺寸不符、移动超预算、回放不符以及指定的对照记录不符时均以非零状态退出。JSON 中的引擎列按命令行顺序排列。记录中的基线是 v0.7.0 发行包内的 cli/engine.mjs，SHA-256 为 `6da55d783a0ecccfbca55a6acd5497c7fd4539c1faf9794b1daffae8b2c037fe`。

## 高密度合成输入

旧版是一张 128 × 128 页，含四张 64 × 64 方图。保留左上角，其余三块随机切分成矩形。每件新图保留完整大小或者宽高各减 2 像素。生成器同时给出合法的一页布局，旧图移动数为零。脚本用独立的矩形相交检测核对每份可行布局及引擎返回的所有坐标。

每个种子在 12 和 16 件两档各做 600 次试验，每档由两种留白各占 300 次。按原诊断顺序消耗 5 至 10 件输入的随机数，以保留完全相同的 12 和 16 件样本。种子 377213 曾用于选择附加排法，172813 在当时作为换种子验证。20261212 是 v0.6.0 复验时预选的第三个种子。这些定向构造可能出现相同几何，频数只适用于本组输入。

另用一张 128 × 160 页检查固定图标带。把底部图标分割成不同件数，上部可用形状相同。更新后总数为 32、33、37 件，每组均附零移动的一页可行布局。

表中每格为得到多页的试验数。每个种子每档共 600 次。

| 种子 | 12 件，基线 | 12 件，更新后 | 16 件，基线 | 16 件，更新后 |
| --- | ---: | ---: | ---: | ---: |
| 377213，选策略样本 | 6 | 0 | 6 | 1 |
| 172813，历史复测 | 7 | 1 | 3 | 0 |
| 20261212，第三个种子 | 8 | 0 | 7 | 1 |

3,600 次合成更新中，34 次少用一页，其余页数相同。多用页的次数从 37 降至 3。其中，1,800 个恰好铺满的输入从 1 降至 0，另 1,800 个留缝输入从 36 降至 3。32、33、37 件图标带在两版均为一页，保留所有旧图坐标。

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
| 12 | 137 | 136 | 25 | 26 |
| 16 | 112 | 111 | 22 | 23 |
| 32 | 103 | 98 | 20 | 24 |
| 33 | 99 | 96 | 19 | 22 |
| 合计 | 451 | 441 | 86 | 95 |

376 次更新中 10 次少用一页，未出现多用页。省页的代价是额外搬动 9 件。预设 12 次回放两版分别合计 14 页、搬动 2 次、传输 154,751 B。另保留历史上的 33 件、起点 38 的个案，记录为 `page-count-example`。

两列使用同一份当前 Studio 编码器，仅改变布局引擎。两列都包含逐片裁边和第二次 PNG 编码。保持当前引擎和 12 组输入不变，仅使用裁边时交付 171,531 B，增加 PNG 压缩方式的比较后交付 154,751 B。两次回放的目标指纹全部相同。v0.7.0 自带编码器的同组历史测量为 202,551 B。补丁字节受编码器和素材内容影响，几何目标依次优化页数、旧图搬动件数与面积。

其余真实布局和逐个版本的历史变化见 [v0.7.0 基准记录](https://github.com/Kleinrat/AtlasPatch/blob/v0.7.0/benchmarks/mixed-layout.md)。


## 同尺寸新品替换

沿用上面 4 档件数、94 个起点和原图集。对每个旧 ID，在按路径排序的素材集中选第一个同宽同高、未在原图集出现且本轮尚未选用的文件。无匹配时保留原 ID。这样每次替换都有一个已知解，新图可直接占用对应旧图的位置。不同 ID 代表不同素材，禁止移动仍在使用的旧图。

| 件数 | 替换件次 | 更新前总页数 | 基线总页数 | 候选总页数 | 比原布局多用页的次数 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 12 | 816 | 121 | 149 | 120 | 29 → 0 |
| 16 | 1,088 | 101 | 145 | 101 | 44 → 0 |
| 32 | 1,918 | 94 | 140 | 94 | 46 → 0 |
| 33 | 1,956 | 94 | 138 | 94 | 44 → 0 |
| 合计 | 5,778 | 410 | 572 | 409 | 163 → 0 |

报告的 `real.replacementsBySize` 记录了这批模拟更新。每次验证几何、保留项位置及全部素材的 RGBA。起点 0、31、62 还生成并回放补丁，12 组的实际建议交付量从 358,981 B 增至 363,757 B。两侧使用同一个 Studio 编码器。复用空位有利于限制页数，传输量仍需单独测量。

## 用更小的原图换装

同一批旧图集，每三件保留第一件。其余位置从未用过且不在旧图集内的 PNG 中选一张能放入原位置、面积严格更小的原图。先选面积最大的，同面积选路径靠前的，找不到则保留原图。所有图片都保持资源包中的原始像素。更新由脚本模拟，移动预算为零。输出见 `real.smallerParts`。

| 件数 | 替换件次 | 原页数合计 | v0.7.0 页数 | 当前页数 | 比原布局多用页的次数 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 12 | 724 | 121 | 115 | 111 | 3 → 0 |
| 16 | 902 | 101 | 97 | 95 | 2 → 0 |
| 32 | 1,857 | 94 | 94 | 94 | 0 → 0 |
| 33 | 1,939 | 94 | 94 | 94 | 0 → 0 |

376 次更新的总页数从 400 降到 394。固定起点 0、31、62 的 12 组补丁都能回放，两版建议交付量同为 261,658 B。这些起点没有覆盖页数变化的样本。此处新素材都有可用的旧位置。如果替换图变宽、多个新版素材需要同一空位，或跨页投影相撞，仍可能增加页数。
