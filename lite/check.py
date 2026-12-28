"""Exercise the standalone edition in offline Chromium, using the player's clock."""
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright


def check_dial(page):
    # Cover text tracks the same centre as the artwork in both orientations.
    assert page.evaluate("""() => {
      const face = coverLayout(1000 * innerWidth / innerHeight);
      const heading = $('heading').getBoundingClientRect();
      const buttons = $('actions').getBoundingClientRect();
      const centre = heading.top + heading.height / 2;
      return Math.abs(centre - face.y * innerHeight / 1000) < 1 &&
        centre + 1.18 * face.r * innerHeight / 1000 < buttons.top;
    }""")
    # Match the twelve half-second sweeps to the calendar, including February.
    assert page.evaluate("""() => {
      const jan1 = Date.UTC(2026, 0, 1);
      return monthEnds.length === 12 && monthEnds.every((end, i) => {
        const at = trimIn + i / 2;
        const offset = month => (Date.UTC(2026, month, 1) - jan1) / 86400000;
        return yearDay(at) === offset(i) + 1 &&
          yearDay(at + .49) === end && end === offset(i + 1);
      }) && yearDay(trimIn + 6) === days;
    }""")
    # Each arc must finish before the next beat, even on the shortened last beat.
    assert page.evaluate("""() => {
      const beats = [0, 1, 2, 3, 4];
      return days === 365 && beats.every(i =>
        elapsedSectors(TL.COUNT_IN + i) === i &&
        elapsedSectors(TL.COUNT_IN + i + (i === 4 ? .25 : .65)) === i + 1);
    }""")


def check_playback(page):
    page.click("#start")
    page.wait_for_function("playing && t > 0")
    assert page.evaluate("""runtime === 36 && midnight === 17 &&
      Math.abs(music.duration - runtime) < .1 && Math.abs(music.currentTime - t) < 1""")
    page.keyboard.press("Space")
    page.wait_for_function("!playing && music.paused && !dirty")
    assert page.locator("#pause").get_attribute("aria-label") == "继续播放"

    # Render the year's dissolution, all five beats and both sides of midnight.
    # Times here are player seconds, including the animated tail after 36 s.
    page.evaluate("""() => {
      let last;
      for (const at of [0, .65, 2.6, 6, 8.7, 10.5, 12, 13, 14, 15, 16,
                        16.4, 16.85, 17, 17.4, 20, 24, 27, 31, 36, 45]) {
        frame(trimIn + at, false, 0, at > runtime);
        const current = screenCanvas.toDataURL('image/jpeg', .45);
        if (current === last) throw Error('Still frame at ' + at);
        last = current;
      }
    }""")
    page.locator("#progress").evaluate("""el => {
      el.value = 35.8;
      el.dispatchEvent(new Event('input'));
    }""")
    assert page.evaluate("!playing && t === 35.8")
    page.wait_for_function("!music.seeking && Math.abs(music.currentTime - t) < .1")
    page.click("#pause")
    page.wait_for_selector("#replay")
    assert page.locator("#endSeal").is_hidden()
    page.click("#replay")
    page.wait_for_function("playing && t < 5")
    page.keyboard.press("Escape")
    page.wait_for_selector("#start")


def check_sync(page):
    assert "23:59:43" in page.locator("#syncInfo").text_content()
    page.evaluate("Date.now = () => zero - 18000")
    page.click("#sync")
    page.wait_for_selector("#remain")
    assert page.locator("#remain").text_content() == "00 : 00 : 18"
    # Freeze only the wall clock. Animation frames and audio continue normally.
    for seconds in [-17, -5, -4, -3, -2, -1, 0]:
        page.evaluate("s => { Date.now = () => zero + s * 1000 }", seconds)
        page.wait_for_function("v => synced && playing && t === v", arg=17 + seconds)
    assert page.locator("#progress").is_disabled()
    page.evaluate("Date.now = () => zero + 19000")
    page.wait_for_selector("#endSeal")
    assert page.locator("#replay").is_visible()


html = (Path(__file__).resolve().parents[1] / "docs/lite.html").read_text(encoding="utf-8")
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=which("chromium"))
    for width, height in [(800, 450), (390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
        page.context.set_offline(True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_content(html)
        page.wait_for_function("loaded")
        page.wait_for_selector("#goldYear")
        check_dial(page)
        page.select_option("#quality", "eco")
        page.touchscreen.tap(80, 100)
        page.wait_for_function("""() => {
          const canvas = document.querySelector('#sparks');
          return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height)
            .data.some(v => v > 0);
        }""")
        check_playback(page)
        check_sync(page)
        page.close()
        assert not errors, errors
        print(width, height, "OK")
    browser.close()
