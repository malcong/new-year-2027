"""Build a self-contained page with font notices retained in every exported gift."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent
shared = root.parent / "sunward"

def source(name):
    path = root / name
    return path if path.is_file() else shared / name

scripts = ("core.js","numerals.js","engine.js","ink.js","veil.js","night.js","gold.js","dial.js","sand.js","ripple.js","celebrate.js","pen.js","greeting.js","festival.js","newyear.js","evening.js","film.js","player.js","touch.js")
assets = ("serif.woff", "bodoni.woff","brush.woff", "score.mp3")
licenses = ("notoserifsc.txt", "bodonimoda.txt","mashanzheng.txt")
page = (root / "shell.html").read_text(encoding="utf-8")
code = "'use strict';\nconst salvos = " + (shared / "salvos.json").read_text() + ";\n" + "\n".join(source(name).read_text(encoding="utf-8") for name in scripts)
notices = "\n".join(source(name).read_text(encoding="utf-8") for name in licenses)
page = page.replace("<style>", "<!-- Font licenses\n" + notices + "\n-->\n<style>", 1)
page = page.replace("/*film*/", code)
for name in assets:
    data = b64encode((shared / "src" / name).read_bytes()).decode("ascii")
    page = page.replace("@" + name, data)
out = root.parent / "docs"
out.mkdir(exist_ok=True)
(out / "lite.html").write_text(page, encoding="utf-8")
