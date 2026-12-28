"""Build a self-contained page with font notices retained in every exported gift."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent
shared = root.parent / "sunward"

def source(name):
    path = root / name
    return path if path.is_file() else shared / name

scripts = ("core.js","numerals.js","engine.js","ink.js","veil.js","night.js","gold.js","dial.js","sand.js","ripple.js","celebrate.js","pen.js","greeting.js","festival.js","newyear.js","evening.js","film.js","player.js","touch.js")
shared_assets = ("serif.woff", "bodoni.woff", "brush.woff")
lite_assets = ("score.mp3", "stars.woff")
licenses = ("notoserifsc.txt", "bodonimoda.txt","mashanzheng.txt")
page = (root / "shell.html").read_text(encoding="utf-8")
code = "'use strict';\nconst salvos = " + (shared / "salvos.json").read_text() + ";\n" + "\n".join(source(name).read_text(encoding="utf-8") for name in scripts)
notices = "\n".join(source(name).read_text(encoding="utf-8") for name in licenses)
notices = "Noto Serif CJK SC (stars.woff) © 2017-2024 Adobe (http://www.adobe.com/).\n" + notices
page = page.replace("<style>", "<!-- Font licenses\n" + notices + "\n-->\n<style>", 1)
page = page.replace("/*film*/", code)
for name in shared_assets + lite_assets:
    asset = root / name if name in lite_assets else shared / "src" / name
    data = b64encode(asset.read_bytes()).decode("ascii")
    page = page.replace("@" + name, data)
out = root.parent / "docs"
out.mkdir(exist_ok=True)
(out / "lite.html").write_text(page, encoding="utf-8")
