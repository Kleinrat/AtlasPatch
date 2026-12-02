# AtlasPatch

在旧纹理图集上更新素材，保留未变化素材的位置。可以指定允许移动的素材数，用少量坐标变动换取更少的纹理页。MoonBit 库也能校验布局、比较素材坐标、从变化的网格生成需要复制的像素矩形。核心只依赖 MoonBit 标准库。

## 在另一个工程中试用

使用 `moonc 1.0.0-rc1` 或更高版本。在已有 MoonBit 模块内运行：

```sh
moon add Kleinrat/atlaspatch@0.5.0
```

在使用方包的 `moon.pkg` 中声明依赖：

```moonbit
import {
  "Kleinrat/atlaspatch/src/atlas",
}
```

将下例保存到同一目录的 `atlas_test.mbt`，运行 `moon test --target js` 或 `moon test --target native`。它验证第二次打包添加一张图后，原图仍在原位。

```moonbit
///|
test "append a sprite without moving the original" {
  let old = @atlas.pack(16, 16, [{ id: "coin", w: 8, h: 8 }], None).unwrap()
  let next = @atlas.pack(16, 16, [
    { id: "coin", w: 8, h: 8 },
    { id: "gem", w: 4, h: 4 },
  ], Some(old)).unwrap()
  let changes = @atlas.diff_layout(old, next).unwrap()
  assert_true(changes.added == ["gem"] && changes.moved.is_empty())
}
```

`pack` 的 `move_budget` 默认为 0。`diff_placements` 同时返回移动素材的新旧矩形。`patch_regions(width, height, tile, runs)` 接收按行排列的脏网格段，以半开区间 `[start, end)` 表示列范围。输出像素矩形会裁切至页面边缘。调用方负责读取图像并找出变动网格。请在生产代码中处理这些接口返回的 `Result`。

[源码和验证记录](https://github.com/Kleinrat/AtlasPatch) · [下载 PNG 工具和离线 Studio](https://github.com/Kleinrat/AtlasPatch/releases/tag/v0.5.0) · [在线示例](https://kleinrat.github.io/AtlasPatch/)
