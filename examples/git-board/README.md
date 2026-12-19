# Git 变更看板

把一个分支相对固定基线的文件增删行数，按变更量从大到小排成 PNG 看板。适合构建机生成卡片、离线展示端复用旧图集的场景。展示端无需 Git 仓库、原始文件或图标库。这是项目作者编写的下游示例，使用真实 Git 统计和第三方渲染器。没有外部团队参与部署。

## 从发行 ZIP 或源码运行

在含有 `cli/` 的项目根目录运行。准备 Python 3.9+、Node.js 22+、npm 和系统字体。依赖装好后，默认样本可断网运行，无需 Git 历史和 MoonBit 编译器。输出路径须为新目录。

```sh
python3 -m pip install -r requirements.txt
npm ci --ignore-scripts --prefix examples/git-board
python3 examples/git-board/board.py out/git-board
python3 examples/git-board/board.py --test-labels out/git-board/reader/2/board.png
```

打开 `out/git-board/reader/2/board.png`。第一张看板有 45 张文件卡片、2 页图集，第二张有 70 张、3 页。终端和 `audit.json` 按帧记录实际交付文件长度、重复交付字节数和整张看板的 RGBA 摘要。文件名过长会缩写，精确路径和行数见 `history.json`。系统字体和 PNG 编码器可能影响字节数，复验比较同一次运行中的画面。

仅复制 `examples/git-board/` 也能运行。用 `--cli /path/to/AtlasPatch/cli/atlaspatch.py` 指向另一份解压好的命令行工具。与 CLI 配套的其他文件保持原目录结构。

## 代入自己的 Git 仓库

```sh
python3 examples/git-board/board.py out/my-board --repo . --revs HEAD~2 HEAD~1 HEAD
```

首个版本为固定基线。之后每个提交生成一帧，重复的提交可以检测零交付。脚本只读已提交的内容，使用 Git 的 `--numstat -z --no-renames`。按 UTF-8 路径计算稳定的 SHA-256 卡片 ID。重命名分开统计，二进制文件标记 BIN，不计入行数。单帧最多 500 条记录。只处理可信的仓库和本机生成的交付包。

随附的 [sample.json](sample.json) 是本仓库三个已发布提交的统计输入，保留了完整提交号和路径。含 Git 标签的克隆可重建并比对，再用六帧检查补丁、重复提交、退回空版本和重新增页。

```sh
python3 examples/git-board/board.py out/git-history --repo . --revs v0.5.3 v0.6.0 v0.7.0
cmp examples/git-board/sample.json out/git-history/history.json
python3 examples/git-board/board.py out/git-chain --repo . --revs v0.5.0 v0.5.1 v0.5.2 v0.5.3 v0.5.3 v0.5.0 v0.6.0
```

## 独立读取和校验

发布端用 Lucide 图标和 SVG 生成 320 × 72 的卡片。AtlasPatch 的 `pack` 将卡片排入 1280 × 432 的图集，后续版本保留同路径的位置。`deliver` 实测整包与补丁，展示端从自己的基线执行 `apply`、解压整包或复用缓存。更新后的图集和视图文件保存在 `reader/序号/`。

读取端需要 Sharp 和 [draw.cjs](draw.cjs)。若 Sharp 缺少 SVG 文字支持，还需要同目录的 [board.py](board.py)、Python 和 Pillow。提供同一帧的 `view.json`、`atlas/atlas.json` 和各页 PNG 即可。下例使用上面的默认输出。

```sh
node examples/git-board/draw.cjs render out/git-board/reader/2/view.json out/git-board/reader/2/atlas out/git-board/replay.png
cmp out/git-board/replay.png out/git-board/reader/2/board.png
```

Sharp 通过 libvips 从各页裁取卡片，按视图顺序合成看板。输出前核对按顺序拼接的卡片 RGBA 和视图元数据的摘要，可发现图集与视图错配。摘要不提供身份认证。发布端另用单张原图生成参照，由 Pillow 检查尺寸及每个 RGBA 字节。两条路径共用看板排版。每帧重新求交付都须为 0 B，已更新的缓存再次强行应用旧补丁则须被拒绝且不创建目标目录。

`atlas_bytes` 为首次缓存文件总长度或实际选择的更新包大小。`view_bytes` 单独计算排序、统计和摘要，未改变时复用。两者相加为 `total_bytes`，不含软件、许可、网络协议和输出 PNG。这里测量本地文件，没有网络吞吐量或 GPU 上传测试。若展示端能直接排版并已安装图标及字体，发送原始统计更简单，体积见 `stats_json_bytes`。

## 字体与空白文字检查

某些 Sharp 构建能画出图标和条形，却忽略 SVG 文字。脚本先测一段字的透明度。如果看不到文字，已有的 Pillow 会按同一模板绘制透明文字层，再交给 Sharp 合成。控制台会显示 `rendering text with Pillow`。直接运行 Node 时默认调用 `python3`，可通过 `GIT_BOARD_PYTHON` 指定装有 Pillow 的解释器。

后备路径依次尝试 Arial、DejaVu Sans 和 Liberation Sans。找不到字体时会中止并提示安装。也可以设置 `GIT_BOARD_FONT` 为可读的 TrueType 字体文件，强制使用指定字体。例如仓库中有中文路径时，可选覆盖对应字符的字体。字体变化会影响图片及交付包大小。

正常运行时还会用 Pillow 检查成品中标题、文件名、目录和行数区域是否有可见像素，避开图标和条形。`--test-labels` 只读 PNG 和同目录的 `view.json`，再在内存里分别遮住标题、首张卡片的文件名和统计，确认三种缺字都能被发现。空看板只检查标题。这项检查能发现空白，无法验证文字拼写或字体的字符覆盖。

## 来源

- [Lucide](https://github.com/lucide-icons/lucide) 1.8.0 提供图标。生成的看板和图集应与输出根目录的 `Lucide-LICENSE.txt` 一起分发，其中包含 Lucide 的 ISC 声明和 Feather 的 MIT 声明。
- [Sharp](https://github.com/lovell/sharp) 0.35.5 通过 [libvips](https://github.com/libvips/libvips) 裁切和合成。Pillow 随 CLI 安装。依赖由使用者安装，仓库未附带安装包。
