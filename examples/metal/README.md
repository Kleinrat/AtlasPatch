# 用 Metal 逐页核对字形更新

## 多页字形缓存的滚动和回收

在仓库根目录运行。第一条用 Node.js 22+ 和固定像素检查 CPU 结果，可跨平台运行。第二条需要有可用 Metal 设备、系统苹方和 Xcode 命令行工具的 Mac。脚本离线编译 Swift，退出时清理临时目录。没有 GPU 访问权限、像素不符或命令失败时会以非零状态退出。

```sh
node --test studio/tests/metal_migration.test.mjs
sh examples/metal/migration.sh > migration.json
node -e 'const r=require("./migration.json"); console.table(r.updates); console.log(r.verifiedPages, r.discarded)'
```

可把另一个包含 `migration_json` 和 `reclaim_json` 的本地引擎路径作为脚本的第一个参数。报告含设备、系统、Node 版本、引擎和栅格字形的 SHA-256。查看 `observations` 可逐帧核对物理页号、目标像素摘要和三种方法的实际命令。

[测试数据](migration/workload.mjs)来自一段港口公告中的 168 个不同汉字。CoreText 用 25 点苹方在独立的 32 × 32 格内绘制字形。每页为 256 × 128 RGBA8，共 131,072 B。固定 16 个常用字，另外三页放 96 个字。每个内容键取自整格实际像素，包含颜色和透明区。空隙为全零。Node 从字形独立生成目标页，再对 MoonBit 的输出做 CPU 回放。

[Swift 探针](migration/probe.swift)保留旧纹理，复用未变化的页。每次上传只把目标矩形的紧密行写进共享缓冲区。`MTLBlitCommandEncoder` 执行缓冲区到私有纹理的上传、旧纹理到新纹理的复制，以及所有目标页到共享缓冲区的读回。逐字节比较通过后才一并替换页表和纹理。

默认的 `gaps` 模式只清零有空隙的新页。[独立 CPU 校验](migration/workload.mjs)逐像素标记各步的目标范围，拒绝重叠写入。全部写入互不重叠且完整覆盖整页时，才允许 Metal 跳过该页的预清零。即使只漏写一个透明像素，也要清零。取消试验只执行第一块，仍强制清零全部新页。覆盖标记只在本示例内部传递，调用方若无法保证全覆盖与整版提交，应先清零再回放。

| 报告中的帧 | 可以核对的结果 |
|---|---|
| `cycle` | 物理页 7、99、108 循环交换首行，跨页复制 98,304 B，上传 0 B。三张新页共需 393,216 B，预算少 1 B 时内核拒绝计划。 |
| `scroll1` 到 `scroll8` | 每帧移出 7 个字，引入 7 个新字。迁移每次上传 28,672 B，复制 364,544 B。 |
| `evictRow`、`overwrite`、`refill` | 删除一行，同位置改写一个字的颜色，再补回一行。迁移分别上传 0、4,096、32,768 B。 |
| `remap`、`clearPage` | 只改页表顺序时四页复用。随后清空页 99，上传和复制都是 0 B，仍需清零 131,072 B。 |
| `reclaim` | `reclaim_json` 固定常用字，保留 48 字，最多移动 2 字。实测将“台”和“已”搬到页 7，回收空页 99 和页 108，四页降至两页，减少 262,144 B。迁移跨页复制 8,192 B，上传 0 B。 |
| `release`、`back`、`repeat` | 仅保留固定页，再滚回历史位置，最后重复完全相同的更新。重复时上传、复制、新分配、清零均为 0 B，验收仍读回四页。 |

两次故障注入单列在 `discarded`。第一次实际完成首块 32,768 B 复制后取消，第二次在提交前翻转上传缓冲区首字节的一位。探针核对候选纹理恰好包含预期的部分写入或单字节错误，再逐页读回旧版本，确认内容完整后重试相同计划。这里验证应用层取消和数据损坏，未模拟 GPU 设备丢失。

### 一次多页实测

Apple M5、macOS 27.0.1、Node 24.24.0。19 帧 × 3 种方案共通过 57 次整版、213 页读回。首次建页时整页写入 524,288 B，两种迁移方案各上传 458,752 B。下表取 `updates` 的后续 18 帧，排除首次建页和两次丢弃的尝试，包含成功重试。

| 方法 | 上传 B | 上传次数 | 纹理间复制 B | 复制次数 | 清零 B |
|---|---:|---:|---:|---:|---:|
| 变化页整写 `whole` | 4,587,520 | 35 | 0 | 0 | 0 |
| 禁用复制 `noCopy` | 4,390,912 | 134 | 0 | 0 | 393,216 |
| 启用复制 `migrate` | 659,456 | 22 | 3,731,456 | 138 | 393,216 |

以 `ATLASPATCH_METAL_CLEAR=always sh examples/metal/migration.sh > always.json` 复跑全部新页预清零的对照。两种迁移方案各有 35 张新页，全部清零需 4,587,520 B。按需清零时仅 `evictRow`、`overwrite`、`clearPage` 各需清零一页，合计少清 4,194,304 B。两档的目标摘要、复制量、上传量和读回结果应逐帧一致。

在这组数据上，启用复制比变化页整写少上传 85.625%，另有 138 次纹理复制，其中跨页字节合计 1,253,376 B。三种方案各读回 8,781,824 B，每次更新新增的纹理峰值均为 393,216 B。整写完整覆盖新页，无需预清零。两种迁移方案的单条上传或复制上限是 32 KiB，验收读回和清零另计。

字节数按命令覆盖的 RGBA8 面积计算。暂存预算只覆盖新纹理的基础层，不含仍在使用的旧页、CPU 图像、上传和读回缓冲区。这个固定工作负载会同步等待 Metal 命令完成。上传减少量不能用于推算总线流量、显存实占、耗时或帧率。尚未验证其他 GPU。

## 配对测量字形更新与离屏渲染

在仓库根目录运行。第一条只需 Node.js 22+，第二条还需要上述 Mac 环境。第三条可以在没有 Metal 的机器上重新核对原始记录和分位数。如另跑了默认的 `migration.sh`，可把它的 JSON 路径作为第三条的第二个参数，逐项比对预检记录。

```sh
node --test studio/tests/metal_migration.test.mjs examples/metal/migration/*.test.mjs
sh examples/metal/benchmark.sh > benchmark.json
node examples/metal/migration/check.mjs benchmark.json
```

[基准程序](migration/benchmark.mjs)先执行上面的 19 帧回放和两次回退检查，固定使用按空隙清零的模式。随后在同一 Swift 进程内按四种顺序轮换整段序列，预热 8 轮、测量 36 轮。每种方法在每个位置出现次数相同。每次从空页表开始，旧页一直保留到新版本通过校验。以下四种方案的输入包含相同的布局、内容键和已生成的目标图。

| 方法 | 生成与执行的更新 |
|---|---|
| `whole` | 比较同一物理页的新旧像素，每张变化页一次写完 128 KiB。 |
| `whole32` | 对同一批变化页分四次写入，每次 32 KiB。 |
| `sameSlot` | 保留上一版已提交的格表，比较同页同格内容键，复制未变的格，上传变化格，合并同一行的相邻命令，每次最多 32 KiB。 |
| `migrate` | 每帧将新布局和内容键转换成格表，调用 MoonBit 固定网格迁移内核，允许按内容跨格和跨页复制，每次最多 32 KiB。 |

[渲染器](migration/benchmark.swift)把更新和绘制编码到同一个 Metal 命令缓冲区。每个有字形的页发起一次实例化绘制，片段着色器从候选纹理读取 32 × 32 像素，按字符顺序排入 512 × 256 的 RGBA8 离屏图。CPU 直接从原始字形格生成独立的画面真值。每次提交完成后逐字节核对所有页和整张离屏图，出错即终止。重复帧仍绘制与读回，上传、复制、分配新页和清零应为零。

原始 `samples` 使用纳秒，`summary` 剔除预热和首次建页。每种方法有 648 次更新，字节合计取一轮的 18 次更新。分位数取排序后第 ⌈p × 样本数⌉ 项。`paired` 对同轮同帧计算迁移减去基线的差值，负数表示更快。各时段的含义如下。

- `wallNs` 从 Node 开始规划到收到 Swift 完成通知，含 APW1 传输、解码与等待。字形栅格化、目标页构造、内容键生成、覆盖预检、读回和故障注入在计时区间外。每次重新规划的结果都与预检计划核对。
- `planNs` 含新输入索引、计划生成和清零标记计算。参考模式还含 MoonBit 通用桥的 JSON 编解码。`packNs` 和 `wireBytes` 单列 JS 打包时间和进程间请求大小。`encodeNs` 含 Metal 分配、清零编码、上传缓冲区填充和复制命令编码。`drawEncodeNs` 是绘制编码，`submitWaitNs` 是提交到同步完成。`applyNs` 为后三项之和。
- `gpuNs` 取同一命令缓冲区的 GPU 起止时间差，覆盖更新与绘制，包含在等待时间内。缺少有效时间戳时对应汇总为 `null`。未单独测量 GPU 上单条复制的耗时。

### 规划器和对照

[MoonBit 源码](migration/grid/grid.mbt)将每页 8 列、4 行的 32 像素字形映射到整数槽位。[适配器](migration/grid-plan.mjs)给完全相同的内容键分配同一整数，0 保留给空槽。索引按物理页和格子匹配，复制来源先延续左侧或上方的平移，随后选择原位或最早的相同内容。合并后仍按像素预算分块。只保存已提交的格表、有限数量的键和工作数组，下一帧的计划每次重新计算。取消后丢弃待提交格表。字典满时按已提交版本重建，不保留过期内容对应关系。

这是 Metal 示例内的独立 MoonBit 编译单元。公开库、JSON 桥及原搜索预算保持原样。非整格布局、超过 16 页或临时步骤空间不足时，回到原来的 `migration_json`。适配器以两个版本的原始内容键和布局为输入。预校验模式须保留不可变的新旧输入。逐帧校验模式保存元数据副本。两种模式都必须在下一次成功提交前保留当前可见纹理。默认调用 `createGridStream(migration_json)` 验证每次传入的普通记录。先调用 `begin(frame)`，设备确认整次更新有效后调用 `commit()`，中断则调用 `cancel()`。若有外部可变数据，先复制成本地快照。静态两版比较可使用 `gridPlan(before, after, migration_json)`。

本例的 `grid` 计时针对生成后保持不变的帧。预检用原始 JSON 引擎检查全部输入和输出，逐像素检查页面覆盖。热循环中，四条路径共用相同输入，每种方法从头开始一轮，两条增量路径各自保留上次成功提交的索引。迁移路径在计时内索引当前目标，预检计划只在读回后用于比对。Swift 收到的场景描述只包含物理页号和绘制批次。每次实际传输的计划都走[同一私有管道](migration/wire.mjs)，包含小端序 16 字节头、每页 4 字节和每步 16 字节。页数和步骤数各最多 65,535。Swift [检查长度与边界](migration/wire.swift)后再写入 Metal。该格式仅用于本机测试进程。

```sh
# 每帧重新检查输入记录，适合没有上游预检的场景
ATLASPATCH_METAL_PLANNER=checked sh examples/metal/benchmark.sh > checked.json
# 只换回通用 JSON 规划，四种方法仍用同一条 APW1 管道
ATLASPATCH_METAL_PLANNER=reference sh examples/metal/benchmark.sh > reference.json
# 按早期同槽对照的做法，每次从旧布局重建格表
ATLASPATCH_METAL_SLOT=rebuild sh examples/metal/benchmark.sh > rebuild.json
```

随源码提供[编译结果](migration/metalgrid.mjs)。同版本编译器下从仓库根目录检查。更换编译器可能改变生成代码，应分别验证源文件构建和随包引擎的行为。

```sh
(cd examples/metal/migration/grid && moon fmt --check && moon check --target js --deny-warn && moon build --release --target js)
cmp examples/metal/migration/grid/_build/js/release/build/metalgrid.js examples/metal/migration/metalgrid.mjs
```

### 外部输入和连续更新

从仓库根目录执行。每条命令都沿用相同的四条基线和 32 KiB 分块限制（整页一次写入的对照除外）。`sameSlot` 保留上一版索引，不额外检查外部记录。迁移在 `checked` 模式下逐帧承担完整字段检查。两个对照都从收到新目标开始计时。

```sh
unset ATLASPATCH_METAL_SLOT ATLASPATCH_METAL_CLEAR
export ATLASPATCH_METAL_PLANNER=checked
export ATLASPATCH_METAL_INPUT=resident ATLASPATCH_METAL_PIXELS=resident ATLASPATCH_METAL_POOL=0
sh examples/metal/benchmark.sh > resident.json
node examples/metal/migration/check.mjs resident.json

export ATLASPATCH_METAL_INPUT=fresh ATLASPATCH_METAL_PIXELS=stream ATLASPATCH_METAL_POOL=1
sh examples/metal/benchmark.sh > stream.json
node examples/metal/migration/check.mjs stream.json
unset ATLASPATCH_METAL_INPUT ATLASPATCH_METAL_PIXELS ATLASPATCH_METAL_POOL ATLASPATCH_METAL_PLANNER
```

- `INPUT=resident` 使用已生成的帧对象。配合 `checked`，每次调用仍重新验证。选 `fresh` 时所有方法都在每次调用前从 JSON 新建布局、物理页号及内容键，默认启用 `checked`，禁止跳过校验的 `grid` 模式。解析时间记在 `decodeNs`，单帧 `wallNs` 从解析完成后开始。
- `PIXELS=resident` 为原来的本机实验，Swift 已持有完整目标图，只传计划。`stream` 模拟像素来自独立进程。Node 在 APW1 计划之后按步骤顺序发送上传矩形的 RGBA8 紧密行，复制步骤不发送像素。Swift 在校验计划范围后，按推导的长度直接读取到 Metal 缓冲，原图只用来校验。缺失或截断立即失败。接收的像素字节为 `receivedBytes`，另计计划 `wireBytes`。两种模式都是本机管道。跨进程收益不能外推到预置完整图像的宿主。
- `POOL=0` 默认按需申请资源。`1` 在同步、读回和接受后回收上一代退出的纹理及等长上传缓冲，每种方法和每轮独立。准备工作先释放多余资源，不复用活跃纹理。记录 `recycledPageBytes` 与 `recycledUploadBytes`，对应从池中取用的资源容量。峰值仍按活跃资源计算。
- `sequences` 每条覆盖首次建页后的 18 次更新。`renderSum` 是 18 个 `wallNs` 之和。`throughDrawNs` 从第一条更新解析前连续计到最后一次渲染完成通知，包含中间的双读回、核对和提交。`throughVerifyNs` 再包括最后一帧的核对、提交和计时记录。校验器的 `continuousVsSameSlot` 按轮配对，负数代表迁移更快。判断稳定性时应多场交替测量，保留所有慢帧，分开比较预置与跨进程结果。
- CPU 发送暂存为预分配的一帧容量，本例最大 524,288 B，仅用于像素流。它和校验用的独立缓冲都不计入图集暂存预算。

### 读回与长尾

`benchmark.sh` 默认使用 `ATLASPATCH_METAL_READBACK=auto`。在支持 Apple GPU Family 4、统一内存和当前行对齐的设备上，图页与离屏图各自持有一个共享缓冲区，Metal 在对应纹理上执行更新和绘制。等命令成功完成后，CPU 直接逐字节比较这些缓冲区与独立真值，避免再提交一次读回。比较通过后才允许回收旧资源。其他设备走私有纹理路径，额外提交一次读回，使用 1,048,576 B 的校验缓冲。独立的 `migration.sh` 和启动时故障回放仍用私有纹理。

以下两条命令在同一组四种方案上切换读回。强制直读时若不满足设备条件，程序将报错。两种模式都校验整张图集和整张离屏图。

```sh
export ATLASPATCH_METAL_PLANNER=checked ATLASPATCH_METAL_INPUT=fresh
export ATLASPATCH_METAL_PIXELS=stream ATLASPATCH_METAL_POOL=1
for mode in private direct; do
  ATLASPATCH_METAL_READBACK="$mode" sh examples/metal/benchmark.sh > "$mode.json"
  node examples/metal/migration/check.mjs "$mode.json"
done
unset ATLASPATCH_METAL_PLANNER ATLASPATCH_METAL_INPUT ATLASPATCH_METAL_PIXELS ATLASPATCH_METAL_POOL
```

每行的 `readbackMode` 记录实际路径。`counts.readbackBytes` 是比较的总字节，`readbackBlitBytes` 是其中需要另发复制命令的字节。两者在私有路径相等，直读时后者为零。纹理视图只统计底层分配一次。`receiveNs` 已包含在 `encodeNs` 内。`verifyNs` 覆盖 Swift 端的读回与校验，可能与 Node 收到完成通知的过程重叠。不要把它们再加到连续时钟上。

### 跨行复制和提交等待

`ATLASPATCH_METAL_TRANSFER=auto` 每帧按计划选择传输方式。清空页之后的零散写入、纯上传、单块和整行操作使用 blit。若至少有两块、包含旧页复制、有跨行窄矩形且不需清空，尝试并行传输。四种方案使用同一规则。`parallel` 可单独对照原有的跨行并行路径，`blit` 可关闭并行。三者都不改变复制矩形、字节数、页号和布局搜索预算。

计算管线须可用，且要求像素流、统一内存和直接读回。每个线程搬运四个 RGBA8 像素。窄条按宽度选择每组 8、16 或 32 列，在更多行上分配线程。连续使用同一源或同一目标时只改偏移量，上传行距有变化时仍重新设置。上传源按矩形宽度紧密排列，旧页和目标页按页宽寻址。只在写入互不重叠、源和目标横坐标及宽度都按四个像素对齐、矩形不超过 64 块时并行。`parallel` 同样保留这些约束，条件不符则按原顺序 blit。

默认 `ATLASPATCH_METAL_VERIFY=serial`。完成回调只记时并唤醒宿主，宿主核实命令状态、通知绘制完成、核对所有图页和画面。可显式设置 `ATLASPATCH_METAL_VERIFY=auto` 对照另一种做法，在直接读回且画面不超过 1 MiB 时，回调发出信号后比较画面，宿主同时核对图页。这样能缩短部分核验时间，但实测有时加重唤醒延迟。两种路径均须等全部核验成功才返回完整回执、回收资源并允许下一帧开始。比较失败就终止。始终只有一帧在途。

```sh
for path in auto parallel blit; do
  ATLASPATCH_METAL_TRANSFER="$path" ATLASPATCH_METAL_INPUT=fresh \
  ATLASPATCH_METAL_PLANNER=checked ATLASPATCH_METAL_POOL=1 \
  ATLASPATCH_METAL_PIXELS=stream sh examples/metal/benchmark.sh > "$path.json"
  node examples/metal/migration/check.mjs "$path.json"
done
```

`transfer.requested` 记录策略，`pipeline` 表示计算管线是否就绪，`expected` 按预检计划独立计算调度数，`overlap` 标明画面比对能否与宿主工作重叠。`submissions` 与 `samples` 一一对应，`dispatches` 为零也可能表示这一帧没有传输。诊断数据在计时结束后统一导出。旧版 APW1 请求、APM1 回执与独立探针的逐行输出保持兼容。

- `atNs` 相对探针启动时钟。`setupNs + commitNs + completionNs` 严格等于 `submitWaitNs`。从调用 `commit()` 前起算，`handlerNs`、`waitAtNs`、`returnedNs` 分别标记回调入口、即将等待、等待返回。回调可早于 `commit()` 返回。`returnedNs − max(handlerNs, waitAtNs)` 是两侧均到达后宿主恢复所用的时间，含信号传递及可能的抢占。
- `device` 用不含休眠的独立时钟分解从提交前到回调入口的时间。`beforeGpuNs` 包含提交及排队，`afterGpuNs` 是 GPU 结束至回调入口的间隔。缺失或精度不足时省略整段。禁止把这三段与宿主等待相加。
- 并行核验时 `screenEndNs` 表示画面比较完成时刻，可能早于宿主恢复。`verifyNs` 只统计宿主验证图页和等待画面结果的区间。比较新旧路径请用 `throughVerifyNs`，它包括回调、核验、回执和提交。每轮独立计算迁移减同槽的差，再取分位数。


以下两组历史数据使用原先的 blit 路径。

在 Apple M5 上，逐帧解析外部输入、实际传输像素并开启资源池。先对照私有纹理和共享纹理直读，交替各 8 场。迁移的 18 帧连续 `throughVerifyNs` P95 从 21.99 ms 降至 9.70 ms，同槽从 24.17 ms 降至 9.71 ms。这一步两种方案都受益。随后一次独立复验中，直读配合纹理间复制只赢了 6/36 轮。

为此，在直读条件下单独对比两种 GPU 复制方式，交替各 8 场。改为写入底层缓冲区后，迁移的 P95 从 9.45 ms 降至 8.85 ms，配对 P95 从慢 1.90 ms 收窄到慢 1.69 ms。再以新路径追加 8 场。合计 16 场，逐场配对中位数全部快于同槽，均值有 15 场更快。576 轮中快了 408 轮，配对 P50 快 0.732 ms，P95 仍慢 1.748 ms。保留全部慢帧。各组分开测量，不能把两步收益直接相加。这些时间包含完整校验，无法推算游戏帧率或保证每轮领先。

校验路径只接受普通数据对象，按数字下标读取数组。键名与位置列表顺序一致时，一次扫描即可证明一一对应。乱序时只为剩余后缀建集合。内容字典的短索引只用于找候选，完整字符串相等才可复用。未识别字段、混合尺寸和超出适配器容量的输入交回通用桥。每次 `begin` 保存自己的元数据快照，已提交记录与调用方对象分离。像素仍由调用方保证和内容键一致并保持到本次设备更新完成。带副作用的访问器和 Proxy 不在数据合同内。

### 复查 Node 与 Swift 的通信时间

运行上面的流式基准即可得到这些数据。请求仍用 APW1。Node 启动专用探针时显式选择 APM1 固定长度回执，直接调用 `probe benchmark` 仍输出原来的逐行记录。两种增量方案使用相同通道，同时最多有一帧在途。Swift 先通知绘制完成，再在图页和画面验证成功后返回该帧的计数、帧序号和时间。Node 收齐后复核计划与字节数，随后才提交并允许复用发送缓冲。短读、错误次序或只收到完成通知均不能提交。

新记录标有 `reply: "APM1"`，用同机的单调时钟取纳秒时间。Swift 使用包含系统休眠的 `CLOCK_MONOTONIC_RAW`。如果跨进程的时间次序不成立，基准直接报错。旧记录没有这些边界，校验器仍支持它们。

- 查看一帧从打包结束到 Swift 读完请求头的 `ipc.headerNs`、读完请求体的 `bodyNs`、解析和校验至编码开始的 `parseNs`、设备完成到 Node 收到完整完成通知的 `ackNs`。四项相加恰好等于 `wallNs` 减去规划、打包、编码、绘制编码及提交等待。接收像素仍计入 `encodeNs`。首尾两项均可能包含系统调度延迟。
- `sendNs` 与 `queueNs` 分别截至 Node 的请求写入调用返回、所有写入调用返回。二者起点均为打包结束，并与 Swift 读操作重叠。接收回调在收齐 8 字节完成通知时记录绘制时钟，旧程序在逐行读取恢复后记录。跨版本以完整的 `throughVerifyNs` 为主。
- 设备完成后有两条并行时间线。重建整段时，用通知写出、核验准备、读回验证、资源回收、最终回执、Node 恢复和检查提交的时间替换 `ackNs`，再加上外部输入解码和帧间间隔。校验器逐轮重建 `throughDrawNs` 和 `throughVerifyNs`，拒绝重复计费或不完整的分段。各段是经过时间，无法单独证明操作系统抢占、垃圾回收或单次系统调用的 CPU 耗时。

在 Apple M5 上用逐帧外部输入、真实像素流和资源池，对上一版本交替各运行 8 场。每场 36 轮，每轮 18 次更新。迁移整轮 P95 从 11.368 降至 10.979 ms，P99 从 12.185 降至 11.592 ms。迁移比同槽快 189/288 轮，逐场配对中位数均领先，但配对差 P99 从慢 3.660 ms 变为慢 3.768 ms。保留全部慢帧。这是同机一批结果，需在目标机器上重复对照。

### 如何判断收益

查看 `summary.paired.sameSlot.all.wallNs`。迁移耗时减去同轮同帧的同槽耗时，负值代表迁移更快。把 `samples` 中同一轮的 18 个更新相加再配对，检查整轮平均值是否被少数等待较长的帧拉高。不要把两个独立分位数之差当成配对结果。对 `scroll1` 到 `scroll8` 以及没有新页的 `remap`、`release`、`repeat` 应分组查看。

以下是优化逐帧校验前的历史对照，不包含本轮像素流。在 Apple M5、macOS 27.0.1、Node 24.24.0、Swift 6.4 下，原 JSON 方案的一次实测中，迁移相对同槽配对中位数慢 222.4 µs。切换到 MoonBit 格表规划和二进制传输后，两次开发对照均使用保留旧格表的同槽实现。迁移规划中位数分别为 7.1 和 7.5 µs，端到端配对中位数分别快 8.6 和 10.4 µs。整轮耗时差的区间都跨零。该结果限于预检后的固定格子场景，包含等待和绘制，不能据此预测游戏帧率。

| 方法 | 上传 B | 复制 B |
|---|---:|---:|
| whole | 4,587,520 | 0 |
| whole32 | 4,587,520 | 0 |
| sameSlot | 3,682,304 | 708,608 |
| migrate | 659,456 | 3,731,456 |

四种方法在更新期间的新页预算峰值同为 393,216 B。早期私有纹理实测中，将本帧新纹理和上传缓冲的 Metal `allocatedSize` 相加再取峰值，四种方法均为 835,584 B，迁移在 `back` 帧也要重建三页。再计入同一帧仍活跃的旧纹理，迁移的峰值为 1,064,960 B，其余为 1,425,408 B。本机直读时，相同口径下迁移为 950,272 B，同槽为 1,310,720 B。复用页只计一次。以上资源小计不含常驻离屏图、读回、CPU 数据、命令缓冲和驱动缓存，不能代表设备总内存峰值。

## 单页追加字形和局部上传

在支持共享纹理的 Apple Silicon Mac 上安装 Xcode 命令行工具和 Node.js 22+。在仓库根目录执行下列命令。脚本不联网，不修改系统字体，临时字形页在退出时清理。

```sh
sh examples/metal/run.sh > glyph.json
```

CoreText 在 1024 × 1024 的 RGBA8 图页中逐批绘制 600 个不同的苹方字形。Node 按每个像素的四个通道扫描 4 × 4 瓦片，将变化行段交给 MoonBit 的 `plan_uploads`。Swift 在相同偏移上分别更新 CPU 缓冲和 Metal 纹理，然后用 blit 命令把整张纹理复制回来。每次写入的行距取完整图页的行距。漏写、错位、越界或计划字节数错误都会导致检查失败。

如果缓存分配器知道哪些格子发生了变化，`reported8` 可以跳过逐像素差分。它只读取格子编号和图页尺寸，合并相邻格并转换为 `TileRun`，再交给同一规划器。下面的调用把底行最后两格和上一行第一格标记为变化。索引从左下角的 0 开始，上传坐标从左上角开始。

```js
import {glyphRuns} from "./cells.mjs";
import {uploads_json} from "../../cli/engine.mjs";
const grid={pageSide:1024,cellSide:40,columns:25};
const runs=glyphRuns([25,23,24,24],grid,4);
const plan=JSON.parse(uploads_json(JSON.stringify({
  width:1024,height:1024,tile:4,runs,call_cost:256,max_calls:8
})));
if(plan.error)throw new Error(plan.error);
console.log(plan.regions);
```

仅在分配器能保证完整上报时使用，包括新增、覆盖、清空和搬动前后的格子。若绘制会溢出单格，需标记所有受影响的格子。每张页独立上报，首次分配完整写入。输入必须是数组，页边长和格宽都要能被瓦片边长整除。空数组表示没有变化。缺少变更记录时请比较整页。用 `node --test studio/tests/uploads.test.mjs` 可在仓库根目录复现删除、跨行、乱序和空更新。

先看 `metalAvailable`。为 `true` 时，检查每帧每种方案的 `cpuEqual` 和 `metalBlitEqual` 是否均为 `true`。为 `false` 时只验证 CPU 结果，不计作 GPU 实测。通过 `engineSha256` 核对所用引擎。传入另一个 `cli/engine.mjs` 路径即可测量其他版本。

## 一次实测

Apple M5、macOS 27.0.1、苹方 31、Node 24.22.3。每次调用按 256 B 等效开销规划。首次创建每张纹理均完整写入 4,194,304 B。下表为其后六次追加与一次重复的合计。重复时五种方案均为 0 B、0 次。

| 每步方案 | RGBA8 有效字节 | 写入次数 |
|---|---:|---:|
| 变化页整写 | 25,165,824 | 6 |
| 单框 | 4,217,856 | 6 |
| 最多 8 次 | 3,579,520 | 34 |
| 最多 32 次 | 3,550,336 | 71 |
| 上报格子，最多 8 次 | 3,788,800 | 12 |

按格子上报时，规划输入来自 592 个新增字形的格子编号，省去整页差分所需的 7,340,032 次像素比较。相对每步最多 8 次的像素差分，合计多写 209,280 B，少调用 22 次。此对照程序仍运行全页差分和读回以验证结果。没有测量游戏帧率或驱动流量。

从每步 8 次放宽到 32 次，本机合计仅少写 29,184 B，额外调用 37 次。`payloadBytes` 统计矩形面积乘以 4，包含可能的重复覆盖。驱动流量、分块扫描、规划和 GPU 时间需分开测量。系统字体或渲染版本改变可能影响数值。

这是独立示例，用自建字形格模拟[变化页整写](https://github.com/wzzc-dev/MoUI/blob/3f4ccdd4a93f6c16657713e5d0a72beb23b0f69e/moui_metal_renderer/metal_renderer.mm#L709-L742)。没有接入 MoUI，也没有复制其实现或分发字体文件。
