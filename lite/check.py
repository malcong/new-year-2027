"""Smoke-test the standalone edition without a network connection."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

html = (Path(__file__).resolve().parents[1] / "docs/lite.html").read_text()
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=which("chromium"))
    for width, height in [(800, 450), (390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_content(html)
        page.wait_for_function("loaded")
        page.wait_for_selector("#goldYear")
        page.touchscreen.tap(80, 100)
        page.wait_for_function("""() => {
          const canvas = document.querySelector('#sparks');
          return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height)
            .data.some(v => v > 0);
        }""")
        page.click("#start")
        page.wait_for_function("playing")
        assert page.evaluate("runtime === 36 && midnight === 17 && music.currentTime >= 5")
        assert "23:59:43" in page.locator("#syncInfo").text_content()
        page.evaluate("playing=false; music.pause(); tier='eco'; quality=.36; fit()")
        for at in [5,5.65,7.6,11,13.7,15.5,17,20,21.8,22,22.4,25,29,32,36,41,50]:
            page.evaluate("(v) => {t=v-trimIn; frame(t+trimIn)}", at)
        page.close()
        assert not errors, errors
        print(width, height, "OK")
    browser.close()
