"""Optional: regenerate the static paint from this project's procedural JS."""
from base64 import b64decode
from pathlib import Path
import shutil
import subprocess
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
out = root / 'src' / 'paint'
out.mkdir(exist_ok=True)
html = subprocess.check_output([sys.executable, str(root/'build.py'), '--procedural'])
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-webgl'])
    page = browser.new_page(viewport={'width': 1600, 'height': 900})
    page.set_content(html.decode())
    page.wait_for_selector('.loaded main')
    # Gas is only composited in screen mode, so black is transparent to the blend.
    page.evaluate("""() => {
      window.encodePlate = (source, gas) => {
        const ratio = Math.min(1, 1920/source.width);
        const c = sheet(Math.round(source.width*ratio),Math.round(source.height*ratio));
        const g = c.getContext('2d');
        if(gas)g.fillRect(0,0,c.width,c.height);
        g.imageSmoothingQuality='high';
        g.drawImage(source,0,0,c.width,c.height);
        return c.toDataURL('image/webp',0.91).split(',')[1];
      };
    }""")
    def save(name, source):
        data = page.evaluate(f"encodePlate({source}, {str(name.startswith('gas')).lower()})")
        (out / (name+'.webp')).write_bytes(b64decode(data))
    save('water', 'seaMaps.surface')
    save('dusk', 'pigment')
    for n in range(2):
        save(f'mist{n}',f'pools.get(pearl.join()+{n})')
    save('field', 'galaxy.field')
    for i in range(2):
        save(f'gas{i}', f'galaxy.gas[{i}]')
    for name, width in [('wide', 16000/9), ('tall', 560)]:
        page.evaluate('w=>{ painting=null; landscape(w) }', width)
        for i in range(3):
            save(f'{name}{i}',f'painting.layers[{i}]')
    browser.close()
