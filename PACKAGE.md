# AtlasPatch · MoonBit 增量纹理图集引擎

游戏道具、地图标记或字形已经装进纹理页，下一次更新要搬几件、传多少像素？给 AtlasPatch 旧布局、新素材尺寸和搬动上限，它会规划新布局。再为两版素材提供能准确标识像素内容的键，`plan_migration` 就能规划哪些区域从旧纹理复制、哪些需要上传。渲染器可以分帧执行，校验后一次切换页表。核心只依赖 MoonBit 标准库。

**[试一次跨页更新](https://kleinrat.github.io/AtlasPatch/migration.html)**　点“运行对比”。清仓后四页各剩 1、1、15、15 件。只搬前两件就能释放两页。示例从旧纹理复制 8 KiB，CPU 无需上传像素。选“清仓并换色”再运行，变色的图标需要上传 256 B。[WebGL 2 示例与计量方法](https://github.com/Kleinrat/AtlasPatch/blob/v0.8.4/examples/webgl/migration.md)

## 使用 0.8.4

用 `moonc -v` 确认编译器为 `1.0.0-rc3` 或更高版本。[安装 MoonBit](https://www.moonbitlang.com/download/) 后，JS 测试还需 Node.js，native 测试还需 C 编译器。

- **完整源码**　在含 `moon.mod` 的根目录运行 `(cd examples/consumer && moon test . --target js)`。`examples/moon.work` 会引用同一份源码。要单独试下方三个测试，可将第二段代码保存为 `examples/consumer/atlas_test.mbt` 并在该目录运行 `moon test atlas_test.mbt --target js`。示例工程已声明导入。
- **核心库源码**　如果解压后只有库和测试，在含 `moon.mod` 的目录运行 `moon test --target js`。该包不含示例工程、PNG 工具或离线页面。
- **从 Mooncakes 安装**　在独立模块中使用下方命令。安装后可运行三个测试。

## 在另一个工程中安装

首次试用可运行 `moon new --user example atlas-trial`，再运行 `cd atlas-trial`。已有模块可直接进入模块目录。首次安装前先运行 `moon update` 更新 Mooncakes 索引。

```sh
moon add Kleinrat/atlaspatch@0.8.4
```

在使用方包的 `moon.pkg` 中为下面的测试声明依赖。新建的 `atlas-trial` 可以使用根目录的 `moon.pkg`。

```moonbit
import {
  "Kleinrat/atlaspatch/src/atlas",
} for "test"
```

将下例保存到同一目录的 `atlas_test.mbt`。安装了 Node.js 可以运行 `moon test --target js`，有 C 编译器可以运行 `moon test --target native`。这三个测试分别检查旧图保留原位、右下角上传边界，以及从物理页表回放删减。要在应用源码里调用这些接口，使用同一导入路径并移除 `for "test"`。

```moonbit
///|
test "append a sprite without moving the original" {
  let old = @atlas.pack(16, 16, [{ id: "coin", w: 8, h: 8 }], None).unwrap()
  let report = @atlas.pack_with_report(16, 16, [
    { id: "coin", w: 8, h: 8 },
    { id: "gem", w: 4, h: 4 },
  ], Some(old), move_budget=1).unwrap()
  assert_true(report.optimal && report.layout.pages == 1)
  assert_true(report.anchor_moves == 0 && report.moved_area == 0L)
  let changes = @atlas.diff_layout(old, report.layout).unwrap()
  assert_true(changes.added == ["gem"] && changes.moved.is_empty())
}

///|
test "clip the bottom-right tile to an existing texture" {
  let runs : Array[@atlas.TileRun] = [{ row: 2, start: 2, end: 3 }]
  let plan = @atlas.plan_uploads(10, 9, 4, runs, max_calls=1).unwrap()
  assert_true(plan.bytes == 8L && plan.full_bytes == 360L)
  let r = plan.regions[0]
  assert_true(r.x == 8 && r.y == 8 && r.w == 2 && r.h == 1)
  assert_true(@atlas.plan_uploads(10, 9, 4, []).unwrap().bytes == 0L)
}

///|
test "retire the sparse first page and replay without repacking" {
  let before : @atlas.Layout = {
    width: 4, height: 2, pages: 3,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2 },
      { id: "b", page: 1, x: 0, y: 0, w: 2, h: 2 },
      { id: "c", page: 2, x: 0, y: 0, w: 2, h: 2 },
      { id: "d", page: 1, x: 2, y: 0, w: 2, h: 2 },
    ],
  }
  let ids = [17, 41, 82]
  let cut = @atlas.reclaim_pages(before, ids, ["a", "b", "c", "d"],
    pinned=["c"], move_budget=1).unwrap()
  assert_eq(cut.retired_ids, [17])
  assert_eq(cut.moved, ["a"])
  let delta = @atlas.page_delta(before, ids, cut.layout, cut.page_ids).unwrap()
  let replay = @atlas.replay_pages(before, ids, delta).unwrap()
  assert_eq(replay.pages, 2)
  assert_eq(delta.page_ids, [82, 41])
  let fresh = @atlas.refresh_grid(replay, delta.page_ids,
    ["a", "b", "c", "d", "e"], cell_width=2, cell_height=2,
    fresh_ids=[93], pinned=["c"]).unwrap()
  assert_eq(fresh.added, ["e"])
  assert_eq(fresh.moves, 0)
  assert_eq(fresh.logical_changes, 0)
  assert_eq(fresh.page_ids, [82, 41, 93])
}
```

## 在渲染器中接续更新

`reclaim_pages` 仅处理删减与搬位。`page_ids[i]` 是第 i 个逻辑页对应的物理标识，保留的物理标识允许变更逻辑页号。若图块等大且对齐，调用 `refresh_grid` 时传入上次成功显示的布局、页表和完整目标 ID 集。默认不搬动仍在用的图块。超出旧容量时用 `fresh_ids` 指定恰好所需的新物理页标识。混合尺寸与改尺寸可先使用 `pack_with_report`。传输 `PageDelta` 时请另行绑定基线和目标的页表、布局及整页像素。示例中的 `unwrap()` 仅用于测试。

`plan_migration` 需要宿主提供能标识精确像素的内容键，空隙须为全零。分帧执行时可用 `AtlasStream::new` 保存上次成功的版本。先调用 `begin`，再用 `next_frame` 取出一批操作。执行成功后调用 `acknowledge`。所有批次完成且读回正确后，在同一绘制边界提交新纹理和 `commit`。失败则 `cancel`，设备丢失后走 `device_lost` 和 `restore`。宿主需要保留可重建像素的来源。

## 理解布局报告

`pack` 和 `pack_with_report` 使用相同参数，`move_budget` 默认为 0。预算只计算 ID 和尺寸相同的旧图。图片改名或换成更小的版本时，引擎会尝试复用旧空位，保留真实宽高。`anchor_moves` 和 `moved_area` 记录预算内搬动的件数及其总面积。

请按 `layout.pages` 分配纹理，最多 65,536 页。`stable_pages` 仅记录锁定方案所需的页数，极限情况下可能超过这个上限。锁定方案超限时，引擎仍可尝试重排，找不到合规方案将返回 `Err("too many pages")`。

`optimal` 为真表示按页数、搬动件数、搬动面积的优先顺序已证明最优。`proof` 给出依据，包括达到下界、网格容量或完整搜索。大规模混合尺寸更新有搜索上限，`proof` 为 `none` 时只说明缺少证明。布局证明不涉及补丁的字节数。[查看 37 件局部更新演示](https://kleinrat.github.io/AtlasPatch/?scene=local)

`diff_placements` 同时返回移动素材的新旧矩形。`patch_regions(width, height, tile, runs)` 接收按行排列的脏网格段，以半开区间 `[start, end)` 表示列范围。输出像素矩形会裁切至页面边缘。调用方负责读取图像并找出变动网格。请在生产代码中处理这些接口返回的 `Result`。

## 选择方案与上传纹理

v0.8.0 新增 `update_variants`。传入旧布局和初步目标布局，返回供调用方编码比较的候选。可选内容键提示同尺寸像素复用，`extra_moves` 限制内容交换额外移动的件数。请保留初步目标，逐个测量交付文件后一起交给 `choose_update`。[运行换色示例](https://github.com/Kleinrat/AtlasPatch/blob/v0.8.4/examples/consumer/variants_test.mbt)可检查哪些 ID 交换了坐标。

`choose_update` 接收同一次更新的多份 `UpdateCandidate`，比较页数、移动件数、移动面积和调用方测得的传输字节。可选 `Memory`、`Traffic`、`Stable` 或 `Balanced`。先按上限过滤，再从可行的候选中选择。没有满足约束的方案时，`selected` 为 `None`。

`plan_uploads` 接收与 `patch_regions` 相同的前四项参数。`max_calls` 限制每页写入次数，`call_cost` 将每次调用折算为字节，默认值分别为 32 和 256。比较方案时计算 `bytes + 调用次数 × call_cost`。`bytes` 是所有矩形的 RGBA8 有效字节总数，`full_bytes` 是整页字节数。该成本不预测 GPU 时间。

示例中的 10 × 9 图页使用 4 × 4 分块。右下角只有 2 × 1 个像素，所以一次上传 8 B。上传框允许包含未改像素，也可相互重叠。调用方须从同一份已解码的完整目标图页读取。若纹理尚未初始化或上下文刚恢复，应先整页写入。像素不变时仍需单独处理布局变化。

混合尺寸布局在满足密铺条件时可进行有上限的精确覆盖回溯。`cover_nodes` 计入 `search_nodes`。`cover_limit_hit` 标记是否有方向触及上限。最终证明状态请读取 `optimal` 和 `proof`。

[决策与上传测试](https://github.com/Kleinrat/AtlasPatch/blob/v0.8.4/examples/consumer/update_test.mbt) · [WebGL 2 试玩](https://kleinrat.github.io/AtlasPatch/arcade.html)

## 试用 PNG 工具和离线 Studio

[潮汐港地图编辑器](https://kleinrat.github.io/AtlasPatch/harbor.html)可以精简图集、撤销笔画和恢复中断的更新。[设备配对测试](https://kleinrat.github.io/AtlasPatch/devices.html)可对比设备内复制与直接上传的耗时。Python、Node 和 Studio 在回放前检查 ZIP 成员的 CRC32，遇到损坏的切片或附件会中止更新。

[下载 0.8.4 完整发行包](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/AtlasPatch-0.8.4.zip)并按[校验文件](https://github.com/Kleinrat/AtlasPatch/releases/download/v0.8.4/SHA256SUMS)核对摘要。解压后可直接打开 `studio/AtlasPatch-Studio.html`、`studio/AtlasPatch-Arcade.html`、`out/AtlasPatch-Migration.html`、`out/AtlasPatch-Harbor.html` 或 `out/AtlasPatch-Devices.html`。命令行工具位于 `cli/atlaspatch.py`。仅安装 Mooncakes 库时不包含这些文件。

[源码和验证记录](https://github.com/Kleinrat/AtlasPatch) · [在线示例](https://kleinrat.github.io/AtlasPatch/)
