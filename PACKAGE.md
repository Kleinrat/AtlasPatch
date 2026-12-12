# AtlasPatch

在旧纹理图集上更新素材，保留未变化素材的位置。可以指定允许移动的素材数，用少量坐标变动换取更少的纹理页。MoonBit 库也能校验布局、比较素材坐标、从变化的网格生成需要复制的像素矩形。核心只依赖 MoonBit 标准库。

## 在另一个工程中试用

使用 `moonc -v` 确认编译器为 `1.0.0-rc1` 或更高版本。新电脑需要 Git 和 MoonBit 工具链。[安装 MoonBit](https://www.moonbitlang.com/download/)

第一次试用可以运行 `moon new --user example atlas-trial`，再运行 `cd atlas-trial`。已有 MoonBit 模块可以直接在模块目录安装：

```sh
moon add Kleinrat/atlaspatch@0.6.0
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

[源码和验证记录](https://github.com/Kleinrat/AtlasPatch) · [下载 PNG 工具和离线 Studio](https://github.com/Kleinrat/AtlasPatch/releases/tag/v0.6.0) · [在线示例](https://kleinrat.github.io/AtlasPatch/)
