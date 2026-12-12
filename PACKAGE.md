# AtlasPatch

更新游戏道具、地图标记或界面图标时，可以指定允许移动的旧图数量，比较各布局占用的纹理页和实际传输字节，并规划 RGBA8 局部上传。核心只依赖 MoonBit 标准库。

## 在另一个工程中试用

使用 `moonc -v` 确认编译器为 `1.0.0-rc1` 或更高版本。新电脑需要 Git 和 MoonBit 工具链。[安装 MoonBit](https://www.moonbitlang.com/download/)

第一次试用可以运行 `moon new --user example atlas-trial`，再运行 `cd atlas-trial`。已有 MoonBit 模块可在模块目录运行下列安装命令。

```sh
moon add Kleinrat/atlaspatch@0.7.0
```

在使用方包的 `moon.pkg` 中为下面的测试声明依赖。新建的 `atlas-trial` 可以使用根目录的 `moon.pkg`。

```moonbit
import {
  "Kleinrat/atlaspatch/src/atlas",
} for "test"
```

将下例保存到同一目录的 `atlas_test.mbt`。安装了 Node.js 可以运行 `moon test --target js`，有 C 编译器可以运行 `moon test --target native`。上述新工程应显示 `passed: 1`，表示添加一张新图后，原图仍在原位。要在应用源码里调用这些接口，使用同一导入路径并移除 `for "test"`。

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
```

## 理解布局报告

`pack` 和 `pack_with_report` 使用相同参数，`move_budget` 默认为 0。预算只计算 ID 和尺寸相同的旧图。报告中的 `stable_pages` 是默认页数，`layout` 是选定的排布，`anchor_moves` 和 `moved_area` 记录移动的旧图件数及其总面积。

`optimal` 为真表示按页数、搬动件数、搬动面积的优先顺序已证明最优。`proof` 给出依据，包括达到下界、网格容量或完整搜索。大规模混合尺寸更新有搜索上限，`proof` 为 `none` 时只说明缺少证明。布局证明不涉及补丁的字节数。[查看 37 件局部更新演示](https://kleinrat.github.io/AtlasPatch/?scene=local)

`diff_placements` 同时返回移动素材的新旧矩形。`patch_regions(width, height, tile, runs)` 接收按行排列的脏网格段，以半开区间 `[start, end)` 表示列范围。输出像素矩形会裁切至页面边缘。调用方负责读取图像并找出变动网格。请在生产代码中处理这些接口返回的 `Result`。

## 选择方案与上传纹理

`choose_update` 接收同一次更新的多份 `UpdateCandidate`，比较页数、移动件数、移动面积和调用方测得的传输字节。可选 `Memory`、`Traffic`、`Stable` 或 `Balanced`。先按上限过滤，再从可行的候选中选择。没有满足约束的方案时，`selected` 为 `None`。

`plan_uploads` 接收与 `patch_regions` 相同的前四项参数。可用 `call_cost` 和 `max_calls` 调节调用开销和每页调用上限。返回的上传框可能覆盖少量未改像素，调用方应从同一份完整的目标图页读取。`bytes` 和 `full_bytes` 分别是计划写入和整页写入的 RGBA8 字节数。

混合尺寸布局在满足密铺条件时可进行有上限的精确覆盖回溯。`cover_nodes` 计入 `search_nodes`。`cover_limit_hit` 标记是否有方向触及上限。最终证明状态请读取 `optimal` 和 `proof`。

[两个接口的可运行测试](https://github.com/Kleinrat/AtlasPatch/blob/v0.7.0/examples/consumer/update_test.mbt) · [WebGL 2 试玩](https://kleinrat.github.io/AtlasPatch/arcade.html)

[源码和验证记录](https://github.com/Kleinrat/AtlasPatch) · [下载 PNG 工具和离线 Studio](https://github.com/Kleinrat/AtlasPatch/releases/tag/v0.7.0) · [在线示例](https://kleinrat.github.io/AtlasPatch/)
