"""Export a trusted Lite HTML file and its embedded score as a UI-free MP4."""
import argparse
import base64
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

DEFAULT_PAGE = Path(__file__).resolve().parents[1] / "docs" / "lite.html"


def render(page, args, target, score):
    # The visual cues use the original timeline. Lite's own MP3 starts at zero.
    duration, source = page.evaluate("""opening => {
        window.requestAnimationFrame = () => {};
        quality = 1;
        fit();
        window.exportFrame = at => {
            frame(trimIn + at);
            return screenCanvas.toDataURL('image/jpeg', .965).split(',')[1];
        };
        const end = opening ? TL.COUNT_IN - trimIn : runtime;
        return [end, document.getElementById('score').getAttribute('src')];
    }""", args.opening)
    header, _, payload = source.partition(",")
    if header != "data:audio/mpeg;base64" or not payload:
        raise SystemExit("The page must contain an embedded MP3 score.")
    score.write_bytes(base64.b64decode(payload, validate=True))

    cmd = [
        "ffmpeg", "-loglevel", "error", "-n",
        "-f", "image2pipe", "-framerate", str(args.fps), "-vcodec", "mjpeg", "-i", "-",
        "-i", str(score), "-t", str(duration),
        "-vf", f"scale={args.width}:{args.height}:out_range=tv,format=yuv420p",
        "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-threads", "2",
        "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", str(target)
    ]
    total = round(duration * args.fps)
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ff:
        # Batch frames to limit browser round trips without buffering the film.
        for start in range(0, total, 6):
            times = [i / args.fps for i in range(start, min(start + 6, total))]
            for frame in page.evaluate("times => times.map(exportFrame)", times):
                ff.stdin.write(base64.b64decode(frame))
            if start % 96 == 0:
                print(f"{start + len(times)}/{total}", flush=True)
        ff.stdin.close()
        if ff.wait():
            raise SystemExit("FFmpeg export failed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("page", type=Path, nargs="?", default=DEFAULT_PAGE)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--opening", action="store_true", help="Stop before the first countdown beat.")
    parser.add_argument("--width", type=int, default=1280)
    parser.add_argument("--height", type=int, default=720)
    parser.add_argument("--fps", type=int, default=24)
    args = parser.parse_args()
    target = args.output or args.page.with_suffix(".mp4")
    if target.exists():
        parser.error(f"{target} already exists. Please choose another --output.")
    if args.width % 2 or args.height % 2 or min(args.width, args.height, args.fps) < 1:
        parser.error("Use positive fps and even dimensions.")

    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--disable-webgl", "--disable-gpu"])
        page = browser.new_page(viewport={"width": args.width, "height": args.height})
        page.context.set_offline(True)
        page.set_content(args.page.read_text(encoding="utf-8"))
        page.wait_for_selector(".loaded main", timeout=60000)
        render(page, args, target, Path(tmp) / "score.mp3")
        browser.close()
    print(target)


if __name__ == "__main__":
    main()
