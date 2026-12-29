"""Place the consumer beside an extracted AtlasPatch module in a temporary directory."""

import shutil
import sys
from pathlib import Path

src = Path(__file__).resolve().parent
package = Path(sys.argv[1]).resolve()
work = Path(sys.argv[2]).resolve()
work.mkdir(exist_ok=True, parents=True)
core = work / "core"
core.mkdir(exist_ok=True)
shutil.copyfile(package / "moon.mod", core / "moon.mod")
shutil.copytree(package / "src/atlas", core / "src/atlas", dirs_exist_ok=True)
adapter = work / "consumer"
cmd = adapter / "cmd"
cmd.mkdir(parents=True, exist_ok=True)
for name in ["moon.pkg", "capture.mbt", "view.mbt", "reuse.mbt", "reuse_wbtest.mbt"]:
    shutil.copyfile(package / "examples/interop/consumer" / name, adapter / name)
(adapter / "moon.mod").write_text(
    """name = "example/atlas-interop"
version = "0.8.2"
import {
  "Kleinrat/atlaspatch@0.8.2",
  "mizchi/atlas@0.7.2",
  "moonbitlang/x@0.5.7",
}
""",
    encoding="utf-8",
)
(cmd / "moon.pkg").write_text(
    """import {
  "example/atlas-interop" @adapter,
  "mizchi/atlas" @host,
  "moonbitlang/core/json",
  "moonbitlang/x/fs",
}
pkgtype(kind: "executable")
""",
    encoding="utf-8",
)
shutil.copyfile(src / "history.mbt", cmd / "history.mbt")
(work / "moon.work").write_text('members = ["core","consumer"]\n', encoding="utf-8")
