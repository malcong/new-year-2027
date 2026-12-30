"""Smoke-test the built page with an offline Chromium instance.

Only this project's HTML is run.
Run after build.py. Requires Playwright and Chromium, no external assets.
"""
from base64 import b64encode
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-webgl'])
    page = browser.new_page(viewport={'width': 1000, 'height': 560}, accept_downloads=True)
    errors = []
    requests = []
    def observe(request):
        if request.url.startswith(("http:", "https:")):
            requests.append(request.url)
    page.set_default_timeout(60000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', observe)
    page.context.set_offline(True)
    html = (ROOT / 'docs' / 'index.html').read_text(encoding='utf-8')
    mix = b64encode((ROOT / 'sunward' / 'src' / 'score.mp3').read_bytes()).decode('ascii')
    assert html.count('<audio ') == 1 and 'data:audio/mpeg;base64,' + mix in html
    page.set_content(html)
    page.wait_for_selector('.loaded main')
    assert page.evaluate("plates.wide0 === painting.layers[0] && galaxy.field === plates.field && !!plates.field")
    page.evaluate("window.firstPainting = painting")
    for height in (585,610,635,560):
        page.set_viewport_size({"width":1000, "height":height})
    page.wait_for_function("!resizeDue && aspect===1000/560")
    assert page.evaluate("firstPainting===painting && screenCanvas.width>0")
    assert page.evaluate('TL.DURATION===41 && TL.COUNT_IN===17 && TL.ZERO===22 && !gift')
    assert page.evaluate("TL.SURFACE.jump===2.44 && TL.SURFACE.fall===5.63 && TL.MUSIC_OFFSET===0")
    assert not page.locator('input[type="file"]').count()
    for quality in ['high','auto','eco']:
        page.select_option('#quality', quality)
        page.evaluate("""()=>{
            const w=aspect*1000;
            const layers=[0,1,2].map(d=>skyImage(w,d));
            if (new Set(layers).size!==3 || layers.some((c,d)=>c!==skyImage(w,d)))
                throw Error('sky and mountain caches');
            for (let t of [2.4,5.8,11.6,22.33,27.92,31.6,42.5,47.22])frame(t);
            if (tier==='eco') {
                const plate=airPlate, atlas=lightAtlas;
                frame(11.4);
                if(!plate || plate!==airPlate || atlas!==lightAtlas ||
                   !softLights.size || softLights.size>80)throw Error('light cache');
            }
        }""")
    page.evaluate("""()=>{
        const art=galaxy, skin=waterThreads;
        let fish=0;
        waterThreads=()=>fish++;
        try {
            frame(3, true);
            const start=screenCanvas.toDataURL('image/jpeg',.4);
            frame(9, true);
            if(start===screenCanvas.toDataURL('image/jpeg',.4))throw Error('still cover');
            frame(14, true, .9);
        } finally {waterThreads=skin}
        if (fish || !art || art!==galaxy) throw Error('cover or waiting scene');
        if (!document.fonts.check('48px Brush','愿你一路有光元旦'))throw Error('brush font');
        const red=(x,y)=>view.getImageData(Math.floor(screenCanvas.width*x),
                                         Math.floor(screenCanvas.height*y),1,1).data[0];
        frame(TL.ZERO-.15);
        if (red(.5,.417)<130 || red(.07,.08)>30) throw Error('midnight star contrast');
        const before=red(.55,.417);
        frame(TL.ZERO+.067);
        if (red(.55,.417)<before+40 || red(.07,.08)>60)throw Error('local gold flash');
        const capture=at=>{
            frame(at,false,0,true);
            return screenCanvas.toDataURL('image/jpeg',.65);
        };
        // Each cue must contribute pixels on its own, including after playback.
        for (const [name,when] of [
            ['eveningLight', 11.9], ['flyingGold', TL.SURFACE.fall+.79],
            ['fiveTides', TL.COUNT_IN+1.49], ['lastDrop', TL.DURATION-.9],
            ['lastDrop', TL.DURATION+.05],
        ]) {
            const render=window[name], withCue=capture(when);
            try {
                window[name]=()=>{};
                if(withCue===capture(when)) throw Error('missing '+name+' at '+when);
            } finally { window[name]=render }
        }
        const bridge=carryGold;
        const at=TL.ZERO+TL.FIRE.formed+TL.FIRE.hold+.84;
        const embers=capture(at);
        try {
            carryGold=()=>{};
            if (embers===capture(at)) throw Error('no sparks between the year and greeting');
        } finally {carryGold=bridge}
        const seal=dateSeal, january=capture(TL.DURATION), december=capture(11.68);
        try {
            dateSeal=()=>{};
            if (january===capture(TL.DURATION))throw Error('missing New Year seal');
            if (december===capture(11.68))throw Error('missing year-end seal');
        } finally {dateSeal=seal}
        const lift=yearLights, launch=shoreFire;
        try {
            const stream=capture(10.68);
            yearLights=()=>{};
            if (stream===capture(10.68)) throw Error('no lights from the lake');
            yearLights=lift;
            const show=capture(TL.ZERO+1.63);
            shoreFire=()=>{};
            if (show===capture(TL.ZERO+1.63)) throw Error('no firecrackers on the shore');
        } finally {yearLights=lift;shoreFire=launch}
        const cuts = [0.01,.28,1.54,2.08,2.10,3.7,4,5.3,6.91,7.4,7.89,8.39,8.49,9.16,10,10.66,11.5,13.46,
            14.74,15.34,16.28,17.37,18.63,19.6,20,21.5,22,23.3,24.22,24.65,25.71,26.24,
            26.61,26.98,27.3,31.84,32.3,34.7,36.6,37.54,38.6,40.51,42.6,44.1];
        for(const time of cuts) frame(time);
        for (const width of [480, 1778, 2800]) {
            let previous;
            for(let i=0; i<=173; ++i){
                const {rows,Z}=openingPose(width,i/30);
                if(!Number.isFinite(Z)||rows.some(r=>r.some(x=>!Number.isFinite(x))) ||
                    Math.abs(rows[0][0])>width*.435)throw Error('invalid fish trajectory');
                if(previous && (Math.abs(previous.Z-Z)>.025 ||
                   Math.hypot(previous.x-rows[0][0],previous.y-rows[0][1])>52))
                    throw Error('discontinuous swim at '+i/30);
                previous={x:rows[0][0],y:rows[0][1],Z};
            }
            const leap=TL.SURFACE;
            for (const at of [leap.jump,leap.fall]){
                if(Math.abs(openingPose(width,at).rows[0][1]-surfaceAt(at))>.01)
                    throw Error('missed water contact');
            }
            const course = watercourse(width);
            // Each segment of the turn must keep moving, including on narrow displays.
            const delta=1/60;
            for (let s=8.72;s<TL.LEAP[2];s+=delta) {
                const a=course.pos(course.distance(s)), b=course.pos(course.distance(s+delta));
                const speed=Math.hypot(b[0]-a[0],b[1]-a[1])/delta;
                if(!(speed>175 && speed<1250)) throw Error('sudden turn at '+s+' speed '+speed+' width '+width);
            }
            let high=0, low=100;
            const fire=TL.FIRE;
            // Confirm every interval has lit shells, including the live ending.
            for(let i=0;i<=1440;i++){
                valley(width,fire.night+1+i/24);
                let active=0;
                for(let j=0;j<shellCount;j++){
                    const {x,y,r,light}=shellPool[j];
                    if(!Number.isFinite(x+y+r+light) || Math.abs(x)>.468*width || y<10 || y>662)
                        throw Error('invalid firework projection');
                    if(light>.06)active++;
                }
                high=Math.max(high,active);
                low=Math.min(low,active);
            }
            if(low<1 || high-low<3)throw Error('gap or no build-up in valley fireworks');
        }
        const word=shape("2026");
        const timing=penTimes(word);
        const digits=new Set();
        if(timing!==penTimes(word))throw Error('pen cache');
        for(let i=0;i<timing.length;i++){
            const x=413*word[Math.floor(data[1][i]*word.length/3)*3];
            const digit=x< -255?0:x<15?1:x<252?2:3;
            digits.add(digit);
            const d=timing[i]-TL.PEN.old[digit];
            if(!Number.isFinite(d)||d<-.001||d>TL.PEN.duration+.001)
                throw Error("old year timing");
        }
        if(digits.size!==4||TL.SURFACE.fall>TL.PEN.old[0])throw Error("old year strokes");
        if (goldTraces.length!==4 || TL.FIRE.formed>2.3 || TL.FIRE.hold!==5)throw Error('gold');
        if(salvos.cycle.length!==171 || TL.FIRE.night!==3 ||
           TL.FIRE.cycle!==TL.DURATION-TL.ZERO-TL.FIRE.night ||
           salvos.first.length!==10 || salvos.wish.length!==6 ||
           salvos.cycle.some(([at],i,a)=>at<0 || at>=TL.FIRE.cycle || (i && at<a[i-1][0])))
           throw Error('firework timing');
        if(days!==365 || salvos.banks.length!==10 ||
           salvos.banks.some(([at,dir,len,bias,height])=>at<0 || len<=0 ||
               at+len>TL.DURATION-TL.ZERO || Math.abs(dir)!==1 ||
               Math.abs(bias)>.35 || !(height>0))) throw Error('shoreline cues');
        if(glyphClouds.length!==4 || glyphClouds.some(a=>a.length<1024) ||
           TL.captions.some(v=>v[2].includes('新年快乐')) ||
           TL.captions.filter(v=>v[3]==='end').length!==1)throw Error('greeting');
        const line=TL.captions.find(v=>v[3]==='count');
        if (!(cueTime(line[0],'count')===17 && cueTime(line[1],'count')===21.5))
            throw Error('countdown caption');
        const r=watercourse(1800);
        const pts=[8.82,10.74,12.02].map(s=>r.pos(r.distance(s)));
        if (!(pts[0][0]<-536 && pts[0][1]>540 && pts[1][0]>397 && pts[1][1]<260 &&
              Math.abs(pts[2][0])<5 && Math.abs(pts[2][1]-738)<5)) throw Error('leap route');
        if (!document.fonts.check('212px Brush') || embroidered.length!==6 ||
            embroidered.some(p=>p.length<3500))throw Error('festival');
        for(let n=0;n<5;n++){
           const time=TL.COUNT_IN+n+.29;
           frame(time);
           if(!(roundDigits[String(5-n)] instanceof Path2D))throw Error('round countdown');
        }
        if(glyphs.has('6'))throw Error('premature count');
        for(let ct=0;ct<=17;ct+=.1)
           if(Math.abs(cueTime(preTime(ct))-ct)>.0001)throw Error('cue mapping');
        if(TL.FIRE.night>TL.FIRE.formed+TL.FIRE.hold)throw Error('late sky transition');
        if (!['1','2','3','4','5','2026'].every(k=>glyphs.has(k)))throw Error('glyph');
    }""")
    def tap_wave(x, y, touch=False):
        (page.touchscreen.tap if touch else page.mouse.click)(x, y)
        assert page.evaluate('''([x,y])=>Array.from(document.querySelectorAll('.touchWave:not([hidden])'))
            .some(c=>{const r=c.getBoundingClientRect();return Math.abs(r.left+r.width/2-x)<1 &&
                Math.abs(r.top+r.height/2-y)<1 && c.getContext('2d').getImageData(224,224,1,1).data[3]>0})''',[x,y])

    def clean_end():
        assert set(page.locator('button:visible').evaluate_all('els=>els.map(e=>e.id)'))=={'sound','full','replay'}
        assert page.locator('#replay').evaluate('''b=>b.offsetHeight>=44 &&
            getComputedStyle(b).backgroundColor==='rgba(0, 0, 0, 0)' &&
            getComputedStyle(b).borderTopWidth==='0px' ''')

    def check_tools():
        assert page.evaluate("""()=>{
            const box=id=>document.getElementById(id).getBoundingClientRect();
            const f=box('full'), s=box('sound');
            return f.top>innerHeight*.72 && f.left>=0 && f.right<innerWidth*.3 && s.bottom<innerHeight*.25 &&
                f.width>=44 && f.height>=44 && $('full').contains(
                    document.elementFromPoint(f.left+f.width/2,f.top+f.height/2));
        }""")

    def verify_exit():
        page.wait_for_function("!document.fullscreenElement && $('full').getAttribute('aria-label')==='全屏'")
        assert page.evaluate("mode==='end' && !playing && !document.querySelector('dialog[open]')")
        clean_end()

    check_tools()
    tap_wave(230, 253)
    page.click('#start')
    page.wait_for_function("playing && mode==='movie'")
    page.wait_for_function("!!document.fullscreenElement && !music.paused")
    tap_wave(450, 185)
    assert page.evaluate("playing && !main.classList.contains('hide')")
    page.click('#pause')
    page.evaluate('seek(18.1)')
    tap_wave(496, 288)
    page.wait_for_selector('.touchWave:not([hidden])',state='detached',timeout=5000)
    assert page.evaluate('!playing && t===18.1')
    check_tools()
    page.mouse.dblclick(490,230)
    assert page.evaluate("!!document.fullscreenElement && mode==='movie'")
    page.evaluate("end()")
    clean_end()
    check_tools()
    tap_wave(500, 244)
    assert page.evaluate("!!document.fullscreenElement")
    page.mouse.dblclick(508,300)
    verify_exit()
    page.mouse.dblclick(422,280)
    verify_exit()
    tap_wave(696, 456)
    assert not page.locator('dialog[open]').count()
    page.mouse.move(466, 203)
    page.mouse.down()
    page.mouse.move(510, 236)
    page.wait_for_timeout(870)
    page.mouse.up()
    assert not page.locator('dialog[open]').count()
    page.mouse.down()
    page.wait_for_timeout(950)
    page.mouse.up()
    assert not page.locator('dialog[open]').count()
    assert page.evaluate("mode==='end' && !screenCanvas.hasAttribute('role')")
    clean_end()
    page.click('#replay')
    page.wait_for_function("mode==='movie' && playing && t<3")
    assert not page.evaluate('isFullscreen()')
    page.keyboard.press('Escape')
    page.wait_for_selector('#customize')
    page.click('#customize')
    page.fill('#to','小满')
    page.fill('#msg','所愿皆成真。')
    page.fill('#from','阿岚')
    export = Path(tmp) / 'gift.html'
    with page.expect_download() as event:
        page.click('#exportGift')
    event.value.save_as(export)
    page.close()
    page = browser.new_page(viewport={'width':410,'height':830},accept_downloads=True,has_touch=True)
    page.set_default_timeout(60000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', observe)
    page.context.set_offline(True)
    page.set_content(export.read_text(encoding='utf-8'))
    page.wait_for_selector('.loaded main')
    assert page.evaluate('gift.to==="小满" && gift.from==="阿岚" && gift.msg==="所愿皆成真。"')
    assert not page.locator('input[type="file"]').count()
    check_tools()
    page.evaluate('()=>{window.delta=-60; Date.now=()=>zero+delta*1000}')
    page.click('#sync')
    page.wait_for_function("mode==='waiting'")
    tap_wave(140, 408, touch=True)
    assert page.evaluate('wishes.length===1')
    for seconds in [-22, -5, -1, 0, 19]:
        page.evaluate('value=>window.delta=value', seconds)
        page.wait_for_function('t===TL.ZERO+window.delta')
    assert page.evaluate("mode==='end'&&witness")
    clean_end()
    tap_wave(215, 374, touch=True)
    assert not page.locator('dialog[open]').count()
    assert page.evaluate("!!document.fullscreenElement")
    page.touchscreen.tap(180,318)
    page.touchscreen.tap(185,323)
    verify_exit()
    assert page.evaluate("witness")
    assert page.locator('dialog').count()==2 and page.locator('dialog#editor').count()==1
    clean_end()
    assert page.locator('#endSeal').is_visible()
    assert not requests, requests
    assert not errors, errors
    browser.close()
    print('PASS — offline playback, three quality settings, continuous swim, water contact, pen, leap, countdown, layered vista, midnight star, continuous fireworks, year-to-wish transition, seal, rotating cover, brush lettering, six wishes, text gift, midnight, touch ripples, cover tools, mouse and touch fullscreen exit, quiet ending, no long-press popup, witness seal')
