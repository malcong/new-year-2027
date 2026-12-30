"""Exercise two screens with and without shared browser storage."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

html = (Path(__file__).resolve().parents[1] / 'docs/index.html').read_text()
errors = []

def screen(context):
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://screen.test/**', lambda route: route.fulfill(content_type='text/html', body=html))
    page.goto('https://screen.test/')
    page.wait_for_selector('.loaded #dual')
    return page

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-webgl'])
    for linked in [True, False]:
        ctx = browser.new_context(viewport={'width': 960, 'height': 540})
        a = screen(ctx)
        b = screen(ctx if linked else browser.new_context(viewport={'width': 800, 'height': 450}))
        if not linked:
            b.evaluate('window.BroadcastChannel=undefined; Element.prototype.requestFullscreen=undefined')
        for page in (a,b):
            page.click('#dual')
        slot = a.input_value('#slot')
        b.select_option('#slot',slot)
        a.bring_to_front()
        a.click('#audible')
        a.wait_for_function("!!document.fullscreenElement",timeout=4000)
        b.bring_to_front()
        b.click('#silent')
        for page in (a,b):
            assert page.evaluate("mode==='waiting' && dualAt") == int(slot)
        if linked:
            b.click('#together', timeout=8000)
        else:
            start = a.evaluate('Date.now()+600')
            for page in (a,b):
                page.evaluate('offset=>{const now=Date.now; Date.now=()=>now()+offset}', int(slot)-start)
        for page in (a,b):
            page.wait_for_function("playing && synced && t>0.1", timeout=8000)
            assert page.evaluate('Math.abs(t-clockTime())<0.65 && t<8')
        assert a.evaluate('!music.muted && !music.paused')
        assert b.evaluate('music.muted')
        b.click('#film')
        b.click('#solo')
        b.click('#pause')
        assert b.evaluate('!playing && !synced && !dualAt')
        assert a.evaluate('playing && synced && dualAt')
        b.click('#home')
        b.click('#start')
        assert b.evaluate('playing && !synced')
        a.evaluate('Date.now=()=>dualAt+42000')
        a.wait_for_function("mode==='end'")
        assert a.evaluate('!witness && !dualAt')
        print('PASS', 'shared browser' if linked else 'isolated browsers without second fullscreen API')
        b.close()
        a.close()
    browser.close()
    assert not errors, errors
