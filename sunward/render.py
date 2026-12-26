"""Optional local MP4 export for this project's trusted standalone HTML."""
import argparse
import base64
import shutil
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('page', type=Path, nargs='?', default=ROOT.parent / 'docs' / 'index.html')
parser.add_argument('--output', type=Path)
parser.add_argument('--width', type=int, default=1280)
parser.add_argument('--height', type=int, default=720)
parser.add_argument('--fps', type=int, default=24)
args = parser.parse_args()
target = args.output or args.page.with_suffix('.mp4')
if target.exists():
    parser.error(f'{target} already exists. Please choose another --output.')
if args.width % 2 or args.height % 2 or min(args.width, args.height, args.fps) < 1:
    parser.error('Use positive fps and even dimensions.')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-webgl'])
    page = browser.new_page(viewport={'width': args.width, 'height': args.height})
    page.context.set_offline(True)
    page.set_content(args.page.read_text(encoding='utf-8'))
    page.wait_for_selector('.loaded main')
    duration, offset = page.evaluate('''()=> {
        requestAnimationFrame=()=>{};
        quality=1; fit(); frame(3,true); startPush();
        window.exportFrame=at=>{
            frame(at);
            return screenCanvas.toDataURL('image/jpeg',.965).split(',')[1]
        };
        return [TL.DURATION,TL.MUSIC_OFFSET]
    }''')
    cmd = [
        'ffmpeg', '-loglevel', 'error', '-n', '-f', 'image2pipe', '-framerate', str(args.fps),
        '-vcodec','mjpeg','-i','-', '-itsoffset', str(-offset), '-i', str(ROOT/'src'/'score.mp3'),
        '-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-crf','19','-preset','veryfast',
        '-threads','2','-c:a','aac','-b:a','160k','-ar','48000','-t', str(duration),
        '-movflags','+faststart', str(target)
    ]
    total = int(duration * args.fps)
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ff:
        for i in range(0, total, 6):
            frames = page.evaluate('times=>times.map(exportFrame)',
                                   [n/args.fps for n in range(i, min(i+6, total))])
            for frame in frames:
                ff.stdin.write(base64.b64decode(frame))
            if i % 96 == 0:
                print(f'{i}/{total}', flush=True)
        ff.stdin.close()
        if ff.wait():
            raise SystemExit('ffmpeg did not finish.')
    browser.close()
