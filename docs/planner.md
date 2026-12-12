# 选择图集更新方案

`plan` 适合同时关心纹理页数、旧图坐标和下载大小的更新。给它一个包含 `atlas.json` 与页面 PNG 的旧图集，以及新版素材目录。它逐个运行所列移动预算，将相同布局合并，再用与 `deliver` 相同的编码器生成自适应补丁和完整 ZIP。几何和解码后的页面像素都相同时，实际传输量为 0；其余情况选文件较小的一种，两者等大选完整 ZIP。

```sh
python3 cli/atlaspatch.py plan atlas-v1 assets-v2 \
  --budgets 0,1,2,4 --strategy traffic --max-pages 2 --output atlas-v2

python3 cli/atlaspatch.py deliver atlas-v1 atlas-v2 --output shipment
```

默认比较 0 到 4。用 `--max-budget N` 可逐档比较 0 到 N，N 最大为 64。`--budgets` 支持最多 65 个不同的非负 Int32 档位，包括超过 64 的稀疏档位。两种参数任选一种。旧图的件数和面积都只计位置发生变化且尺寸相同的幸存素材，面积单位为像素。所有候选采用旧图集的页面尺寸。固定尺寸 RGBA8 纹理的基础层占用量可按页数 × 页宽 × 页高 × 4 字节换算。

## 如何读结果

`candidates` 每项代表一个实际编码的不同布局。`budgets` 列出产生该布局的所有测试预算，ID 取其中最小的预算，如 `budget-0`。`pages`、`anchor_moves`、`moved_area` 和 `transfer_bytes` 分别给出页数、移动件数、移动面积及选中传输的字节数。`mode` 为 `skip`、`patch` 或 `full`。`patch_bytes` 和 `full_bytes` 是各自完整文件的长度。`base` 和 `target` 是图集内容指纹。

`--max-pages`、`--max-anchor-moves`、`--max-moved-area` 和 `--max-transfer-bytes` 都是包含上限的硬约束。`feasible` 列出满足全部约束的方案。`frontier` 列出其中的 Pareto 前沿。若另一个候选的四项成本都不大于本方案，且至少一项更小，本方案就被支配。不同布局若四项成本完全相同，均可保留在前沿。这个前沿仅覆盖已生成、已编码的候选。

| 策略 | 从最优先到最低优先的比较顺序，数值均取小 |
| --- | --- |
| `memory` | 页数、下载字节、移动件数、移动面积 |
| `traffic` | 下载字节、页数、移动件数、移动面积 |
| `stable` | 移动件数、移动面积、页数、下载字节 |
| `balanced` | 四个维度中最差的名次、四维名次之和、`traffic` 的顺序 |

均衡策略对前沿上每项指标分别按成本升序给出从 0 开始的紧密排名，相同成本共享名次。排名衡量相对顺序，成本差值的绝对量级由硬约束表达。最终平局取按字典序最靠前的 ID。`rule` 记录所用规则。`selected` 是胜出 ID。约束无解时它为 `null`，命令打印报告，输出目录不会创建。

`--output` 将胜出布局的实际烘焙结果写入一个新目录，可以直接交给 `diff`、`deliver` 或 `patch`。若 `deliver` 选中补丁，可用 `python3 cli/atlaspatch.py apply atlas-v1 shipment/update.atpatch restored` 回放并校验目标指纹。选中整包时可直接解压 `shipment/atlas.zip`。选中 `skip` 时沿用旧图集。测量期间请使用同一版素材和旧图集；编码时间随不同布局数增长，指定输出时临时空间需容纳各候选的烘焙结果。

## 在 MoonBit 或 JavaScript 中调用

MoonBit 库导出 `choose_update(candidates, policy, ...)`，每个 `UpdateCandidate` 有 `id`、`pages`、`anchor_moves`、`moved_area`、`transfer_bytes`。调用方先为自己的主机编码器测量实际下载大小，再把同一更新的成本交给该纯函数。策略为 `Memory`、`Traffic`、`Stable` 或 `Balanced`。用可选命名参数 `max_pages`、`max_anchor_moves`、`max_moved_area` 和 `max_transfer_bytes` 限制搜索结果。最后两项和对应成本均为 Int64。函数返回 `Result[UpdateDecision, String]`。

JavaScript 可以从 `cli/engine.mjs` 导入 `decision_json`。传入 JSON 文本，返回 JSON 文本。所有数字字段使用非负十进制整数。页数和件数须在 Int32 范围内，面积和字节数超出 JavaScript 安全整数时必须传十进制字符串，最大为 9223372036854775807。

```js
import {decision_json} from "./cli/engine.mjs";

const choice = JSON.parse(decision_json(JSON.stringify({
  strategy: "traffic",
  max_pages: 2,
  candidates: [
    {id: "fixed", pages: 2, anchor_moves: 0, moved_area: 0, transfer_bytes: 11678},
    {id: "compact", pages: 1, anchor_moves: 1, moved_area: "1024", transfer_bytes: 15623}
  ]
})));
console.log(choice.selected); // fixed
```

返回对象含 `selected`、`feasible`、`frontier` 和 `rule`。非法策略、重复或空 ID、负数、越界值、缺失字段等会返回含 `error` 的对象。
