# RGBA8 页面迁移

当新布局需要搬动素材时，`@atlas.plan_migration` 会找出可以整页保留、从旧纹理复制和从 CPU 上传的部分。旧纹理保持只读，两个素材互换位置、多个页面循环交换和同一图案重复使用都可采用同一套步骤。规划器只处理几何和内容标识，GPU 资源的创建、执行与提交由宿主管理。

## 复现三页循环交换

在仓库根目录运行下面的命令。三张 6×4 页面各有一块 4×3 的图案，每块占 48 B。三张新纹理需要 288 B 暂存空间。

```sh
node --input-type=module <<'JS'
import assert from "node:assert/strict"
import {migration_json} from "./cli/engine.mjs"

const layout = {
  width: 6, height: 4, pages: 3,
  placements: ["a", "b", "c"].map((id, page) =>
    ({id, page, x: 1, y: 1, w: 4, h: 3}))
}
const old = {a: "red", b: "blue", c: "green"}
const next = {a: "blue", b: "green", c: "red"}
const plan = options => JSON.parse(migration_json(JSON.stringify({
  before: layout, after: layout,
  before_ids: [91, 23, 41], after_ids: [91, 23, 41],
  before_keys: old, target_keys: next, max_staging_bytes: "288",
  ...options
})))
const cycle = plan({})
assert.deepEqual(cycle.steps.map(s => s.source), [1, 2, 0])
assert.equal(cycle.copy_bytes, "144")
assert.equal(cycle.upload_bytes, "0")
assert.equal(cycle.staging_bytes, "288")
assert.equal(plan({allow_copy: false}).upload_bytes, "144")
assert.ok(plan({max_staging_bytes: 287}).error)
const replay = plan({before_keys: next, max_staging_bytes: 0})
assert.deepEqual(replay.steps, [])
assert.equal(replay.staging_bytes, "0")
console.log(cycle, replay)
JS
```

示例中的颜色名称代表已知的完整图案。实际接入时，相同尺寸、相同键必须保证每个 RGBA8 字节相同，包括透明像素的 RGB 分量。宿主可以先按摘要查找候选，再逐字节确认相等并分配内容键。仅凭文件名、素材 ID 或未经核实的近似匹配可能让旧像素错误地留在新纹理上。

## 输入与限制

MoonBit 调用形式为 `@atlas.plan_migration(before, after, before_ids~, after_ids~, before_keys~, target_keys~, max_staging_bytes~, max_step_bytes~, allow_copy~)`，返回 `Result[MigrationPlan, String]`。最后三个命名参数可省略。JavaScript 的 `migration_json` 接收和返回 JSON 字符串，失败时仅返回带 `error` 的对象。

| 输入 | 约定 |
| --- | --- |
| `before`、`after` | 两个通过 `validate_layout` 的布局。页宽和页高分别相同，各为 1 到 16384。每代可有 0 到 65536 页。未被矩形覆盖的像素全部为 RGBA(0,0,0,0)。 |
| `before_ids`、`after_ids` | 从各自的稠密页序号映射到物理页 ID。数组长度等于该版本页数，同一版本内必须互异。ID 为非负 Int32。 |
| `before_keys`、`target_keys` | 分别为各自布局中的每个素材 ID 提供一个非空字符串。多余或缺失的 ID 都会被拒绝。不同素材可以拥有相同内容。 |
| `max_staging_bytes` | 含上限，默认 9223372036854775807。可传非负 Int64 十进制字符串，也可传不超过 9007199254740991 的非负 JSON 整数。 |
| `max_step_bytes` | 每个复制或上传步骤的载荷上限，默认 262144 B，范围为 4 到 2147483647。按整像素使用，余下不足 4 B 的部分留空。 |
| `allow_copy` | 默认为 `true`。设为 `false` 时仍会保留未改变的整页，变动页中的素材全部从 CPU 上传。 |

数字字段使用无符号十进制整数记法，JSON 中的重复字段、小数和指数形式会被拒绝。首次加载、丢失旧纹理或页面尺寸变化时，可将 `before` 设为与目标同宽高的零页布局，并传入空的 `before_ids` 与 `before_keys`。有非零留白、边缘扩展或其他额外像素的图集，须把这些像素也纳入互不重叠的矩形，或由宿主直接整页上传。

## 与已有渲染器衔接

[MoonBit 字形缓存](../examples/interop/consumer/tiles/cache.mbt)在读取时核对句柄，重用仍然有效的图像。[pygame-ce 适配器](../examples/pygame_ce/sprite_atlas.py)以有效矩形的实际写入量计费。两者都在提交前保留旧版本。

当原位置和相邻来源都无法提供素材时，规划器才按尺寸和内容建立旧图索引。重复同一版本无需构建该索引。JS 桥接层对常见迁移请求直接读取布局和内容键。遇到扩展字段、不完整输入或不支持的记法时，交给原有解码器完整检查。输入输出格式保持不变。

## 执行与统计

1. `pages` 按新页序号排列。若 `reuse >= 0`，直接引用该旧页序号对应的纹理。物理 ID、所有矩形的位置、尺寸、内容键和数量都相同时才会整页保留。允许素材改名或页序号改变。若 `reuse == -1`，分配与旧纹理独立的全零新页。即便页面刚被清空且没有步骤，也要创建这张零页。
2. 按 `steps` 执行。所有坐标以左上角为原点，单位为像素。`copy` 从旧页 `source` 的 `(sx, sy)` 起读取 `w × h` 像素，`upload` 的 `source` 为 -1，读取目标 CPU 页 `page` 的 `(x, y)`，此时 `sx = x`、`sy = y`。两种步骤都写入新页 `page` 的 `(x, y)`。相邻区域只有来源相同、偏移一致且无间隙时才会合并。
3. 宿主可保存下一步序号，逐帧执行，并自行累计每帧的调用与字节预算。每步的载荷为 `4 × w × h`。旧纹理和目标 CPU 像素必须在整个操作期间保持不变。完成并确认成功后，一起切换映射和纹理，再安全释放不再引用的旧资源。中途取消时丢弃新分配的页面，继续显示旧版本。

`staging_bytes` 计入所有新分配的 RGBA8 基础层，按整页计算。超过上限即返回错误，规划器不会改写原页。旧纹理、CPU 缓冲、驱动对齐、额外 mip 层和后端暂存开销需由宿主另行核算。`copy_bytes` 和 `upload_bytes` 分别累计计划中的复制和上传载荷。JSON 中三者都是十进制字符串。实际提交量还需由执行端记录。

相同内容有多个来源时，先试左邻和上邻的连续来源，再试原物理页的同一位置，最后按旧页序号、纵坐标、横坐标选取第一个匹配。合并后比较横向和纵向分块的调用数，择少采用。这是一种启发式选择。单次计划最多包含 65536 步，超出时会拒绝展开，可提高单步上限后重新规划。

运行 `moon test --target js --deny-warn --filter '*migration*'` 和 `moon test --target native --deny-warn --filter '*migration*'` 可复查像素回放、调用合并、拒绝非法输入和大尺寸字节统计。
