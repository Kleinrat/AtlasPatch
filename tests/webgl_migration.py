"""Run the offline migration build in an isolated Chrome for Testing process."""
import argparse
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading


def run(binary, artifact, fixture=None, *, modules=None):
    if fixture is None:
        fixture = Path(__file__).with_suffix(".html").read_bytes()
    document = artifact.read_bytes()
    done = threading.Event()
    results = []

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def reply(self, data, mime="text/html;charset=utf-8"):
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            if self.path == "/":
                self.reply(fixture)
            elif self.path == "/migration.html":
                self.reply(document)
            elif modules and self.path in modules:
                self.reply(modules[self.path], "text/javascript;charset=utf-8")
            elif self.path == "/hold":
                done.wait(70)
                self.reply(b"", "image/png")
            else:
                self.send_error(404)

        def do_POST(self):
            size = int(self.headers.get("Content-Length", "-1"))
            if self.path != "/result" or not 0 < size < 32768:
                return self.send_error(400)
            results.append(json.loads(self.rfile.read(size)))
            self.reply(b"ok", "text/plain")
            done.set()

    with tempfile.TemporaryDirectory(prefix="atlas-webgl-") as folder, \
            ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        env = dict(os.environ, HOME=folder, TMPDIR=folder)
        args = [str(binary), "--headless", "--disable-background-networking", "--no-first-run",
                "--enable-gpu", "--use-mock-keychain", "--user-data-dir=" + str(Path(folder) / "profile"),
                "--window-size=1360,1100", "--dump-dom"]
        if sys.platform == "darwin":
            args.extend(["--use-gl=angle", "--use-angle=metal"])
        version = subprocess.check_output([str(binary), "--headless", "--version"],
                                          env=env, cwd=folder, text=True, timeout=10).strip()
        if "Chrome for Testing" not in version:
            raise ValueError("Expected a standalone Chrome for Testing binary")
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            proc = subprocess.run([*args, url], env=env, cwd=folder, timeout=80,
                                  stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        finally:
            done.set()
            server.shutdown()
    report = {"artifact": artifact.name, "sha256": hashlib.sha256(document).hexdigest(),
              "browser": version, "result": results[0] if results else None}
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if proc.returncode or len(results) != 1 or not results[0].get("ok"):
        sys.exit("WebGL migration regression failed\n" + proc.stderr[-1600:].decode("utf-8", "replace"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chrome", type=Path, help="standalone Chrome for Testing executable")
    parser.add_argument("artifact", type=Path, nargs="?", default=Path("out/AtlasPatch-Migration.html"))
    args = parser.parse_args()
    run(args.chrome.resolve(), args.artifact.resolve())
