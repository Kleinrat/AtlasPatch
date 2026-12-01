# AtlasPatch

一个面向游戏道具、地图标记和 UI 图标的增量纹理图集工具。输入一组 PNG 和可选的旧布局，输出固定大小的图集页、每张素材的坐标，以及可用于局部更新的像素区域。当前版本为本地原型 0.1.0。

## 直接体验

在浏览器中打开随发行包提供的 `AtlasPatch-Demo.html`。切换游戏道具、地图标记和空间碎片，选择页码并标红更新像素。页面离线显示预先计算的真实结果。在磁盘上打包自己的 PNG 使用下方命令。

## 打包自己的图片

需要 Node.js 18+、Python 3.9+ 和 Pillow。随包附有编译好的 MoonBit 引擎。首次使用可在项目目录执行：

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

假设 `art/v1` 和 `art/v2` 是更新前后两批素材。相对文件路径是稳定 ID。换图时保留路径，改名按删除加新增处理。

```sh
python cli/atlaspatch.py pack art/v1 out/v1 --page 128x128
python cli/atlaspatch.py pack art/v2 out/stable --previous out/v1
python cli/atlaspatch.py pack art/v2 out/full --page 128x128
python cli/atlaspatch.py diff out/v1 out/stable --rectangles
python cli/atlaspatch.py diff out/v1 out/full
```

每个输出目录都应使用新名称，并放在输入目录外。打包器递归读取单帧 PNG，以 RGBA 写入 `page-0.png` 等页面。`atlas.json` 记录页宽、页高、页数和每个 ID 的 `page, x, y, w, h`。左上角为原点。仅比较同尺寸页面；跨版本复用页索引时可能出现空的中间页。

`diff --rectangles` 给出新页面上需要复制的矩形。以旧页为起点，把新页对应区域的 RGBA 字节直接覆盖到相同位置，新建页以透明像素初始化，并按 `drop_pages` 丢弃末尾退役页。复制透明像素会清除已经删除的内容。矩形按 16 × 16 的网格合并，支持边缘小块；精确变化像素数单独逐像素计算。

## 直接复用 MoonBit 核心

核心包路径为 `Kleinrat/atlaspatch/src/atlas`。本地源码可在同一模块中 import，独立消费者可通过 MoonBit workspace 引入本地模块。随包的 examples/consumer 是单独声明模块依赖的使用示例，在该目录运行 moon test --target js 即可实测。

```moonbit
let first = @atlas.pack(128, 128, [
  { id: "hero.png", w: 24, h: 32 },
  { id: "coin.png", w: 12, h: 12 },
], None).unwrap()
let next = @atlas.pack(128, 128, [
  { id: "hero.png", w: 24, h: 32 },
  { id: "gem.png", w: 12, h: 12 },
], Some(first)).unwrap()
```

正式调用方应处理 `Result::Err`。页面尺寸、越界、重复 ID、旧布局重叠及过大素材都会返回错误。布局核心只接收尺寸和稳定 ID，返回位置，与 PNG 和文件系统解耦。CLI 的 PNG 读写和像素差异计算由 Python/Pillow 完成。JS 宿主也可以直接从 `cli/engine.mjs` 导入 `layout_json`。

## 布局策略

1. 根据 ID 和尺寸锁定幸存素材的旧页码与坐标。相同尺寸的美术替换也保留位置。
2. 依据锁定矩形切分自由区域，裁去完全包含于其他候选的矩形。
3. 按面积降序、ID 升序处理待排素材。优先选择短边剩余量更小的空位，再比较长边、页码和坐标。所有现有页面均放不下时，新增一页。

全量对照始终使用相同的素材、页尺寸和排布策略，仅省略旧布局。旋转、边距、纹理挤边和自动搬动旧素材以压缩页数尚未实现。游戏使用线性过滤或 mipmap 时，需要在渲染管线中处理采样边缘。当前实现会重新烘焙输出 PNG；局部更新接口供下游纹理上传或拷贝使用。

## 复现实验

```sh
python examples/make_demo.py out/demo
```

打开 `out/demo/AtlasPatch-Demo.html`。可在三个场景目录中检查输入 PNG、三份布局和烘焙后的图集。完整数值和移动 ID 列表在 `out/demo/results.json`。输出目录使用新路径即可再次生成。

| 固定示例 | 增量／全量搬动数 | 增量／全量变化像素 | 增量／全量页数 |
|---|---:|---:|---:|
| 100 件游戏道具，98 个相同 ID | 0 / 94 | 1,063 / 19,034 | 2 / 2 |
| 36 个地图标记，仅两个换色 | 0 / 0 | 484 / 484 | 1 / 1 |
| 32 × 32 页面上的对角碎片 | 0 / 1 | 988 / 742 | 2 / 1 |

搬动仅按共有 ID 的页码或左上角坐标变化计数。像素逐页比较实际 RGBA，任一通道有变化记一个像素，缺失页按透明像素比较。这组数值只描述附带的可复现素材。

## 构建和测试

开发时使用 MoonBit 工具链；已在 macOS ARM64、moon 0.1.20261104 下验证 JS 与 native 核心测试。更新核心后重新生成随包引擎：

```sh
sh scripts/build.sh
moon test --target js
node tests/check_layout.mjs
python tests/test_pixels.py
```

MoonBit 单测覆盖空位复用、非法旧布局、输入校验和退役页。独立 JS 测试用逐像素占用表复查 200 组确定性更新，包含越界、重叠、旧坐标锁定、输入顺序和幂等。Python 测试逐张裁切核对源素材，并用导出的局部矩形复原更新后的页面。

## 项目结构

- `src/atlas`　MoonBit 布局库
- `src/bridge`　MoonBit JSON 接口
- `cli`　PNG 打包、比较和局部更新区域导出
- `examples`　可复现数据和对照演示
- `tests`　独立验证程序

许可证和依赖来源见 [LICENSE](LICENSE) 与 [NOTICE.md](NOTICE.md)。
