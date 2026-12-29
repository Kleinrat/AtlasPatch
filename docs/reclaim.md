# 用三张旧图还原两张新图

如果还有新增项，先看[连续更新](refresh-grid.md)。同一批增删必须一起计算所需的容量。

图标库做一次筛选，三张纹理还剩 3、36 和 16 张图标。每张纹理有 36 格。固定页号时，要缩成两页就得搬走最后的 16 张。允许渲染器更新页表时，可以保留后两张纹理，把第一张的 3 个图标填进空位。新页表 `[2, 1]` 表示逻辑页 0 对应原物理页 2，逻辑页 1 保持原样。

## 两分钟复现

使用 0.8.2 完整源码时，先在根目录执行 `python3 studio/build.py`。已解压完整发行包时可跳过构建。打开 `studio/AtlasPatch-Studio.html`，选择“回收图页 · 只发 JSON”。[工作台](../studio/README.md)内置的合成样例与下方命令使用相同像素。也可以先导入自己的旧版目录，再从“补丁与回放”载入回收 JSON。下一次载入回收文件时，基线为上次校验通过的目标。

在项目根目录按[安装步骤](../README.md#打包自己的图片)准备 Python 3.9+、Pillow 和 Node.js 22+。下面各个输出目录都应使用新路径。若已按 README 生成 `out/icons`，跳过第一条命令，沿用同一份数据。第一条命令会生成 90 张带透明像素的测试图，自行验证两种固定页序预算、回收和重复应用。后面的命令模拟只拿到原图集、清单和一份更新文件的接收端。

```sh
python3 examples/reclaim_icons.py out/icons
python3 cli/atlaspatch.py reclaim out/icons/old out/icons/keep.json out/send --move-budget 3 --max-moved-area 768 --max-staging-bytes 36864
python3 cli/atlaspatch.py replay-pages out/icons/old out/send/reclaim.json out/received
python3 cli/atlaspatch.py diff out/received out/send/target --details
python3 cli/atlaspatch.py replay-pages out/received out/send/reclaim.json out/unused
```

`keep.json` 是要保留的原图 ID 字符串数组。第四条命令报告 `changed_pixels` 为 0。最后一条只核对已经提交的目标，返回 `changed=false`，不写 `out/unused`。若第一次规划也没有任何改变，发送端返回 `transfer_bytes=0`，不创建输出目录。

要复验真实素材，把 [serve-index 1.9.2](https://github.com/expressjs/serve-index/tree/v1.9.2) 解包到本机，再用 `python3 examples/reclaim_icons.py out/real --serve-index /path/to/serve-index` 指向含 `package.json` 的目录。项目不分发这些图标。对 `page_white_` 分类进行模拟筛选，在 Python 3.12.14、Pillow 13.0.0 下测得以下文件大小。编码库不同可能改变 PNG 大小。

| 从相同三页起步 | 结果页数 | 物理搬动 | 文件字节 |
| --- | ---: | ---: | ---: |
| 固定页序，预算 3，传统 PNG 交付 | 3 | 0 | 5,012 |
| 固定页序，预算 16，传统 PNG 交付 | 2 | 16 | 10,031 |
| 用传统 PNG 交付重建 `[2, 1]` 对应的稠密页 | 2 | 3 | 10,715 |
| 用 `reclaim.json` 从旧图回放，预算 3 | 2 | 3 | 285 |

第三行核对了相同的稠密布局和 RGBA，传统交付文件本身不传物理标识。最后一行的 285 B 包含物理页表及校验值，接收端需要保存完整的旧布局和旧像素，只适合删减和搬位。新增、改尺寸或改像素请走 [PNG 交付](planner.md)。回收 JSON 由 Studio 或 `replay-pages` 处理，`apply` 用于传统交付文件。Studio 用浏览器端编码器生成同一实图的自适应 PNG 补丁，实测为 10,820 B，和表中 Python 编码的文件大小有差异。

19 个逻辑坐标变化中，16 个可以用旧句柄解析新页号。物理搬动的 3 个需要用 ID 重新查询。按[迁移计划](migration-core.md)，一张新纹理暂存 36,864 B，切换后可释放一页。用 Studio 导入上述实图，在 Chrome for Testing 159 的 WebGL 2 路径上测得更新时复制 19,456 B，上传 0 B，读回并验证 73,728 B。重复应用时复制和上传均为 0 B，仍读回两页校验。这里统计 API 载荷，未计入驱动开销。命令行只执行 CPU 回放并报告计划。另有[WebGL 中断演练](../examples/webgl/migration.md)和 [Metal 读回](../examples/metal/README.md)。

## 如何接入

1. 从 `atlas.json` 读取 `layout` 和同级 `page_ids`。历史图集没有后者时，按 0 到页数减一初始化。物理 ID 是调用方维护的不重复非负 Int32。不能把逻辑下标长久缓存为物理页。切换回传统 `pack` 或 PNG 交付时，请重新建立页表。
2. 调用 [`reclaim_pages`](../src/atlas/reclaim.mbt)。`move_budget` 默认 0，`max_moved_area` 按像素限制，`pinned` 保护物理页及原点。命令行可重复传 `--pin ID`。返回值中的 `moved` 与 `invalidated` 分别列出物理搬动和逻辑坐标变化的保留项，删除项不计入二者。
3. 要跨进程传输，用 `page_delta` 编码，接收方用 `replay_pages` 还原布局。两端共享同一份不可变旧版。若只需在进程内提交，直接将新布局、页表和内容键交给 `AtlasStream.begin`。
4. 用 [`AtlasStream` 示例](../examples/consumer/stream_test.mbt) 逐批执行。`max_bytes` 限制一帧内复制和上传的合计字节，`max_calls` 限制操作数。宿主需自行预算清零、读回、纹理创建和绘制。设备可用时，取消或失败应丢弃暂存资源。设备丢失时先恢复最后提交的版本，旧票据和未确认命令一律作废。跨版本请重新 `resolve` 句柄，返回 `None` 时根据 ID 重新查找。移除后同名重插不能使旧句柄复活。

## 一次试排退哪一页

三张 7×4 纹理的物理 ID 依次是 `2147483647`、`4099`、`73`。第一张只有竖条 a，第二张只有横条 b，第三张有五个方块。最多搬三件，只试一种退页组合。

- 如果退掉第一张，可以把 a 放到第三张左边的 `(0, 0)`，把让位的 g 放到第二张的 `(0, 0)`，再把 b 下移到 `(0, 2)`。搬动面积是 8 + 4 + 12 = 24 像素。
- 本例退掉第二张。c、e 移到第一张右上方，分别落在 `(3, 0)`、`(5, 0)`。腾出的空间能容纳横条 b，它落在原第三张的 `(0, 2)`。结果页表为 `[2147483647, 73]`，原第三张现在是逻辑页 1。搬动面积是 4 + 4 + 12 = 20 像素。

在完整源码根目录用 Node.js 22+ 和 POSIX shell 运行。下面同时核对零次试排保留原布局、一次试排的物理页表和每件素材的落点。坐标从左上角开始，页号从 0 开始。

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { reclaim_json } from './cli/engine.mjs'
const placements = [
  ['a',0,1,0,2,4], ['b',1,0,1,6,2], ['c',2,3,2,2,2],
  ['d',2,2,0,2,2], ['e',2,5,2,2,2], ['f',2,4,0,2,2], ['g',2,0,0,2,2]
].map(([id,page,x,y,w,h]) => ({id,page,x,y,w,h}))
const page_ids = [2147483647,4099,73]
for (const max_trials of [0,1]) {
  const plan = JSON.parse(reclaim_json(JSON.stringify({
    before:{width:7,height:4,pages:3,placements}, page_ids,
    keep:placements.map(p=>p.id), move_budget:3, max_trials, max_retries:0
  })))
  assert.deepEqual([plan.layout.pages,plan.moves,plan.moved_area,plan.trials],
    max_trials ? [2,3,'20',1] : [3,0,'0',0])
  assert.deepEqual(plan.page_ids, max_trials ? [2147483647,73] : page_ids)
  assert.deepEqual(plan.retired_ids, max_trials ? [4099] : [])
  assert.deepEqual(plan.moved, max_trials ? ['b','c','e'] : [])
  const points = items => Object.fromEntries(items.map(p => [p.id,[p.page,p.x,p.y]]))
  assert.deepEqual(points(plan.layout.placements), max_trials ? {
    a:[0,1,0], b:[1,0,2], c:[0,3,0], d:[1,2,0],
    e:[0,5,0], f:[1,4,0], g:[1,0,0]
  } : points(placements))
  console.log(plan.moved, plan.proof, plan.layout)
}
JS
```

一条可行解只说明做得到。这次输出 `proof=none`，不能据此宣称对所有输入都能找到最优解。

## 规划器给出的保证

- 目标依次为页数、物理搬动件数、搬动总面积。节省空间优先，可能需要多搬素材。[实图对照](../benchmarks/reclaim.md)同时列出不减页和设置面积上限后多用页的情况。
- 优先丢弃空页。对齐的等尺寸格子可以互换，按搬动代价移除整页，孔位优先选已经需要重写的页。混合尺寸使用总面积、超过半页宽或高的矩形投影、锁定页及预算推导下界。最多 12 张可退出页时生成所有预算内子集，通常从可省页最多的组合开始。更多页时只尝试有限的排序和组合。
- 如果只给一两次试排，最该先退的未必是素材最少的页。例如在 3×3 的图页上，第一页左上角有一块 2×2 素材，第二页正中一行有三块 1×1 素材。先退第一页，除了搬 2×2，还要给它挪开两块小素材，共搬 6 像素。先退第二页，三块小素材就能直接填进空位，共搬 3 像素。两种做法都只用一页、搬三件。用 `moon test src/atlas/reclaim_wbtest.mbt --target js` 可复验这个例子。
- 当试排上限小于候选数时，最多 6 件的图集会检查尺寸冲突与锁定位置。若上限只有 1 或 2，最多 12 件、实际最多能搬 3 件时，还会比较各素材可用的空窗。7 到 12 件时还支持最多搬 4 件的情况。件数和面积都有限制时，先看最便宜的几件能否一起搬动。内部几何记录至多 256 条且可退出页至多 12 张时，大图也会优先考虑可直接移入空窗的单件，或在未锁定项至多 3 件时检查能共用哪些页。
- 大图中有很多锁定素材时，可以先看剩下的空位。例如两张 5×7 的页已被 70 个锁定格子填满，另三页共有 6 件可动素材。只试一次、最多搬 3 件时，直接按页内面积选可能一页都退不掉。按空位排序可以退一页，搬 3 件、共 11 像素。此例仍返回 `proof=none`。上面的测试命令会同时复验这个例子和两次试排的变体。
- 这项排序适用于一两次试排、最多搬 3 件、4 到 12 件可动素材、剥离整页锁定项后至多 30 张参与试排的非空页且至多 64 条几何记录，且候选数超过试排上限的情况。若首选组合在一条空白带里就能放下，保留原排序。否则在同一块无锁定障碍的矩形内判断横纵方向会挡住哪些素材。单页空窗数一旦超过 24，就回到原先的单件搬移判断。正式试排仍检查参与放置的页面上的所有锁定区域。退掉更多页有时需要复制更多像素，接收端可用迁移计划中的 `copy_bytes` 和 `staging_bytes` 衡量代价。
- 排序会检查尚未试排的页组合，包括部分能直接判定几何可行性的情形。这些检查有计算成本，不生成布局，也不给出最优证明。它们只调整先后次序。上限为零时，混合尺寸仅回收空页，保留其余素材的物理页和位置。对齐的等尺寸格子仍走单独的直接计算路径。
- 锁定素材密集时，先尝试合并同页上整条边相接、合并后仍是矩形的锁定区域，每个方向最多扫描两轮。带缝、只在角上接触或可移动的素材不合并。合并后仍超过下述上限时，求解器可暂时略去两类页。一类完全由锁定素材铺满。另一类有空隙，但其中一块锁定矩形的左右空带都比最窄的可动件窄，上下空带都比最矮的可动件矮。图块不可旋转，要避开这块矩形，至少得放进一条空带。只要有一条空带尺寸恰好合适，就保留这张页。只有缩减后能进入原求解范围才这样处理。下界、预算计费、物理页号和素材 ID 都按原始输入保留。

- 试排次数不够遍历全部候选时，缩减后至多 12 件的布局可按可用空窗排序。若只需退一页且每个候选页最多有 4 件，排序只估算前 4 件的搬动，正式试排仍按原件数和面积预算执行。没有接收页的组合会直接排除。若只剩一张接收页，且有多件素材竞争零散空位，可以把各空窗能放下的最小矩形数量相加。空窗可能重叠，因此总和只是上限。只有上限也不够时才拒绝该组合，每次读取空窗都计入区域探查次数。

- 对只剩一张接收页的多页回收，若排序视图含 7 到 12 件且一轮试排无法覆盖全部候选，规划器还可按行、列估算容量。在固定矩形的边界处划分条带，短于最窄搬入件的空隙不计。对每种搬入件宽度 u，一段长 g 的空隙最多提供 ⌊g/u⌋ 个单位。逐行累加，并与每件需要的 ⌊宽/u⌋ × 高之和比较。列方向同理。容量不足意味着还需移动接收页上的素材。这项检查只调整顺序，既不放置素材，也不作最优证明。九件回归例的一次试排从搬动 6 件、12 像素改为 5 件、15 像素，页数相同。

- 以 [回归测试](../src/atlas/reclaim_wbtest.mbt) 的 3×3 图集为例，65 张锁定页之外还有方块、横条和三个点，中间的点锁定。一次试排把横条搬到三个点上方，减少一张 RGBA8 纹理，常驻少 36 B。若目标页需要新建，复制三个点和横条共需 20 B，另需 36 B 暂存。迁移前请用实际内容键调用 `plan_migration`，分别看 `copy_bytes`、`upload_bytes` 和 `staging_bytes`。布局目标按非空页数、搬动件数、搬动面积依次比较，不保证传输量或暂存最小。

- 内部几何记录至多 64 条且未锁定项至多 12，或记录至多 256 条且未锁定项至多 3 时，在每个页组合内按件数、面积分层放开原位置约束，然后尝试相对位置。每个组合至多 30,000 个节点，合计最多 240,000 个。至多 5 件时沿用小图完整搜索。超过 9 件时每个组合限 120,000 次区域探查，包含大图中预读各件可用窗口的次数。用尽额度后保留已验证可行的方案。其他大图还可试固定页序、局部释放和空位落角。有限预算下仍可能错过更好的布局。
- 试排完成后，混合尺寸布局还可以少复制一页。若一张原本无需重写的页只接收了一件素材，规划器先检查已改动页右侧或底部是否有整条空带可以接收它。没有空带时，将每个角的空闲状态记作一位，扫描页内矩形排除被挡住的位置。每个接收页只考虑一个搬入件，优先让保留面积较大的页面可以整页沿用。最多改一次落点，保持页数、移动件数、面积和页号匹配的权重不变。只检查至多 256 件的结果，不增加试排或重试。改用角落前，还会检查是否有新图块接手了旧图块的位置，保留可能整页复用的方案。若相邻图块可合并上传的机会变少，也会放弃这次改动。回收阶段看不到内容键和单次传输上限，不保证复制量或调用次数全局最小。必须以迁移计划核对实际预算，超限时保留旧版本。
- 若 2 至 12 件从同一行转入仅有一件原位素材的干净页，且移入件同高，规划器可按原来的横向顺序将它们紧排在原位素材下方。仅在紧排宽度与原位素材或整页相同、页号匹配权重不变时采用。同源相邻片段可合并复制，纯上传也可合并。同一批还要换图时，见下方的宿主示例。
- `max_trials` 限制混合尺寸的页组合数，默认 128，范围 0 到 1,024。`max_retries` 限制额外落角试排，默认 8,192，范围 0 到 65,536。两者对应命令行 `--max-trials` 与 `--max-retries`。超大输入还会收紧内部上限。`trials`、`local_releases`、`retries` 和 `search_nodes` 记录不同工作量，不能相加当作毫秒数。
- 多种排序选中相同退页组合时只计一次试排。一次要搬的件数超过 512 或与目标页数的乘积超过 131,072 时，改用 `sweep`。它把同宽高素材排在一起，同一组内跳过已确认放不下的页。每轮对失败页及其空隙的累计检查限制为 131,072，目标页空隙过多时允许放弃该次尝试。
- 仅 `proof` 为 `grid`、`lower_bound` 或 `exhaustive` 时，`optimal` 才为真。`none` 表示没有证明，`limit_hit` 单独记录搜索是否触限。文件大小、暂存空间和 GPU 时间不在最优性保证内。
- 固定物理位置后，[页号分配](../src/atlas/numbering.mbt)优先减少逻辑坐标变化，其次减少页号变化。至多 64 页时直接使用匈牙利算法。更多页先保留可用原下标并补齐空位。每个临时下标对应一个物理页和一个逻辑序号。对能保住原坐标的跨页选择连边，得到各自平衡的独立分量，分量间没有可获得的额外分值。小分量仍精确匹配。大分量先尝试同时取得各行最大值，再尝试各列最大值，遇到并列用增广路径重新分配。两种尝试分别限制在分量大小的 16 倍候选边访问内。两个界都达不到时，再用[稀疏加权匹配](../src/atlas/sparse_matching.mbt)求解。设分量有 k 页、E 条正权边，最多松弛 64k + 4E 条边。中途用完预算就保留已完成的匹配，未配对的页优先使用原序号并补齐。在这一方案与初始映射中选得分较高者，同时报告 `exact_numbering=false`。物理搬动的最优性和编号的最优性可以分别成立。
- `status` 会标出退空页、完成回收，或未能再减页的原因。`capacity` 表示容量下界，`pinned` 表示每页都有锁定项。`move_budget`、`max_moved_area` 和 `joint_budget` 分别表示件数、面积或两项合并后无可行退出页。`geometry` 表示已穷举排除，`search_limit` 或 `unresolved` 时可换预算重试。`--max-staging-bytes` 用于拒绝超出暂存预算的已选方案，调用方可保留旧版本。
- 如果资源将很快回填，可暂缓退页，或在后台准备好下一代再提交。仅靠一次删除无法预知后续驻留时间。[连续增删对照](../benchmarks/reclaim.md#连续增删)同时记录了重新申请、复制和暂存的代价。

## 文件约定

`atlaspatch-reclaim/1` 使用 UTF-8 紧凑 JSON。`base` 与 `target` 是对有序数组 `[格式名, 规范布局, 物理页表, 各逻辑页 RGBA8 的 SHA-256 列表]` 的 SHA-256 小写十六进制摘要。布局字段依次为 `width,height,pages,placements`，每项依次为 `id,page,x,y,w,h`，按 ID 的 UTF-16 代码单元顺序排序。整数使用非负十进制记法。像素按从上到下、从左到右的顺序读取，包括透明像素的 RGB，空白位置必须四通道全零。源和目标必须来自可信来源，摘要只校验内容一致性。

`delta.page_ids` 是新表。`removed` 以 `[起始下标, 数量]` 表示升序、不交叠、不相邻的删除段。`moves` 是升序的 `[旧下标, 新逻辑页, x, y]`。所有下标都相对于**删除前**的有序旧布局。其余保留项按原物理 ID 找到新下标。纯 MoonBit 元数据 API 不持有图像，使用者需自行校验内容身份。CLI 核对原始图集和页表，按旧图重建像素后验证目标摘要，成功才将临时目录改为目标名。重复到达已验证的目标时无需重放旧下标。

## 同一批次还要换一张图

如果已知一张保留图会换色，可以在生成补丁前让它所在的页接收搬入件。[宿主示例](../examples/route_update.mjs) 处理一整行从同一张退役页搬来的图。原接收页没有其他变化，改色页底部有足够的连续空间时，宿主可以省下一张暂存纹理。出现多处编辑、内容键重复、保留页上有删除或原坐标会影响页号分配时，示例沿用原布局。

从仓库根目录运行 `node tests/check_migration.mjs` 可检查一个 4×3 的例子。一次试排后，三个点原本落在无需改色的页上。改用换色页接收后，复制从 36 B 降至 12 B，上传仍为 24 B，暂存从 96 B 降至 48 B。把暂存上限设为 47 B 时规划失败，宿主应保留旧版本。

```js
import { route } from "./examples/route_update.mjs"
import { reclaim_json, migration_json, page_delta_json } from "./cli/engine.mjs"

// q 是回收请求，beforeKeys 和 targetKeys 分别对应旧版和新版中的素材。
const r = JSON.parse(reclaim_json(JSON.stringify(q)))
if (r.error) throw Error(r.error)
const after = route(q, r, beforeKeys, targetKeys)
const transition = { before: q.before, before_ids: q.page_ids, after, after_ids: r.page_ids }
const plan = JSON.parse(migration_json(JSON.stringify({
  ...transition, before_keys: beforeKeys, target_keys: targetKeys
})))
if (plan.error) throw Error(plan.error)
const delta = JSON.parse(page_delta_json(JSON.stringify(transition)))
if (delta.error) throw Error(delta.error)
```

这个选择由宿主显式启用。回收报告描述原布局。请统一用 `after` 生成像素、补丁和迁移计划，并以计划里的字节数核对预算。只在全部步骤成功后切换页表。

## CPU 按需读取像素

小地图取色、点击检测等场景可以直接读取[按行保存的 RGBA8 图集](../examples/rgba_rows.mjs)。它执行同一份迁移计划。旧素材片段保留只读视图，新增颜色写入私有字节数组。每行超过四段时合并为一行，限制后续查询开销。片段直接指向像素，连续更新不会产生逐代回查。

接上例，初始化时传入按旧逻辑页号索引的 `Map<number, Uint8Array>`。每个值为完整一页的 RGBA8 字节，省略的页按全零处理。导入会复制一次，请在多次更新间保留返回的图集。

```js
import { createRowAtlas } from "./examples/rgba_rows.mjs"

const { width, height, pages } = q.before
let atlas = createRowAtlas(width, height, pages, oldImages)
// readUpload(page, x, y, w) 只提供目标行里这 w 个像素的 4*w 个字节。
const update = atlas.apply(plan, readUpload)
const rgba = update.next.read(0, 0, 0) // 至少有一页时，返回无符号 0xRRGGBBAA
atlas = update.next
```

请只传入与当前版本、尺寸及素材键匹配的本地规划结果。回调中途抛错或字节数不符时仍可使用旧图集。用新布局和键重新规划相同目标，复制和上传均为零。

运行 `node tests/check_migration.mjs`。其中一个 3×3 示例迁入两像素横条，并替换三个点中的一个。连续页计划要求复制 16 B、上传 4 B、暂存 36 B。直接读取片段时，实写旧像素 `copyBytes` 为 0 B，新像素 `uploadBytes` 与新增像素缓冲 `stagingBytes` 均为 4 B。计划的暂存上限检查仍按连续页执行。

这些数字不含索引、对象、视图保留的旧行、输入及初次导入成本。需要连续纹理时，`materialize(page)` 会另行分配并写出整页。全屏扫描或 WebGL 上传请继续使用连续页路径。
