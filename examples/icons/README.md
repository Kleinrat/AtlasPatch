# 离线图标升级

这是独立的 Node 消费示例，演示怎样把两版完整的 PNG 图标包交给 AtlasPatch，再从旧页回放出目标图页。它随完整源码提供，Mooncakes 核心包不包含本目录。目录可随整份源码移动。运行需要 Node.js 24，使用内置 `node:zlib` 的 `crc32` 和 `String.prototype.isWellFormed`。无需 npm、GPU 或网络。以下命令在源码根目录执行。

```sh
node examples/icons/run.mjs
node examples/icons/run.mjs --cached
node examples/icons/run.mjs --baseline
```

| 模式 | 预期解码与规划 |
|---|---|
| 无参数 | 两代均从 PNG 开始，新代 3,593 张直接解码、96 张通过 pngjs。等尺寸网格优先，几何或选项不适用时调用公开桥 |
| `--cached` | 每次验证上一代编码和像素，再建索引。3,162 次命中，527 张解码 |
| `--baseline` | 两代使用 pngjs，每次走公开 `migration_json` 通用计划，不依赖命中缓存 |

三个入口都用源码树里的 `cli/engine.mjs`。结果应为 58 页、606 步、上传 10,907,136 B，接收图页摘要 `5af3178d5413701861b2c93ea4159c36fb56de5f55cc54b0b629e9a1f5b7f7a0`。对相同目标再执行一次，像素载荷、图页复制与新增暂存均为 0 B。仍需 238,392 B 的头部与完整核验。选择 `--baseline` 随时切回通用计划，不改写图集、配置或磁盘缓存。

## 集成边界

[运行入口](run.mjs)示范建旧页、生成目标、更新与重复应用。示例在内存中传递头部和像素数据，与命令行的 `.atpatch` ZIP 格式分开。应用端只在 `upgrade` 返回并验证所有目标页成功后替换当前状态。失败时保留原状态，核对输入后重试。旧 PNG 索引缺失、已损坏或代际不匹配会回到冷解码。缓存路径发现旧像素损坏、目标包不可信或回放不匹配时终止。

[接收器](consumer/receiver.mjs)使用独立的可信布局、物理页号、字节上限和整页验证回调。[网格适配](consumer/fast.mjs)调用随附的 [MoonBit 内核](planner/grid.mbt)。每次重新计算迁移，未调整公开库的布局预算。素材固定 72 × 72，8 × 8 个槽组成 576 × 576 页，单步上限 262,144 B。非规则布局和自定义限制应直接使用 [公开 MoonBit API](../../PACKAGE.md)。本目录的 JS 是接入示例，不属于 Mooncakes 的公共接口。

示例的 `catalog` 仅认这两份演示清单，记录按 ID 升序排列。每条记录由 4 字节小端长度和原始 PNG 组成。实际应用应从可信渠道取得自己的 ID、整包和 RGBA 摘要，不能仅依赖文件名、外部传入的哈希或未验证的副作用对象。使用普通不可变记录和独占 Buffer。透明像素的 RGB 也参与校验。图像解码仅在受支持的索引色子集启用直接路径，其他格式使用随附解码器。未引入试验性 Sub 解滤。

同机比较的范围是内存中的原始 PNG 到逐页验证，未计网络、磁盘启动或 GPU。此前共享同一解码器的 80 对中，增量有 63 对耗时较短，80 对进程峰值 RSS 较低，最差仍比全量慢 111.37 ms。该结果仅适用于这两版素材及那次环境，不保证其他图集的尾延迟。

## 来源与许可

示例程序代码沿用 [MIT](../../LICENSE)。Node 使用项目现有的 [pngjs 7.0.0](../../studio/vendor/pngjs.cjs)，见其[许可](../../studio/vendor/pngjs-LICENSE)、[浏览器依赖许可](../../studio/vendor/pngjs-browser-dependencies-LICENSE)、[Lodash 许可](../../studio/vendor/lodash-LICENSE)及[第三方来源](../../NOTICE.md)。生成的内核含 MoonBit 标准库代码，见[许可](../../licenses/MoonBit-core-LICENSE)和[署名](../../licenses/MoonBit-core-NOTICE)。

Twemoji 图标 © 2019 Twitter, Inc and other contributors。12.1.5、14.0.2 上游提交、加工和授权见[署名](fixtures/ATTRIBUTION.md)及 [CC BY 4.0 全文](fixtures/LICENSE-GRAPHICS)。PNG 字节保留原样并增加记录长度，展开的像素、图集及补丁中的图像部分沿用该图像许可。没有上游参与、采纳或背书。
