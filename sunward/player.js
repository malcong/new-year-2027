// Capture the unmodified shell once. Never export a user's draft, transient
// controls or object URLs. Only normalized fields go into the JSON island.
const pristineShell = '<!doctype html>\n' + document.documentElement.outerHTML;
const giftLimits = { to: 10, msg: 36, from: 8 };
const samples = [
  '想把新年的第一束光送给你。',
  '愿你晚归有灯，远行有光。',
  '愿你走过的每一程，都有人同行。',
  '愿所有等待都有回音，所有相遇都恰逢其时。',
];
const defaultMessage = TL.captions[TL.captions.length - 1][2];
function safeField(raw, key) {
  if (typeof raw !== 'string' || raw.includes('\ufffd')) return '';
  const value = raw
    .slice(0, 1024)
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069\u200b\ufeff]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return graphemes(value)
    .slice(0, giftLimits[key])
    .join('')
    .replace(/[\ud800-\udfff]/gu, '');
}
function normalizeGift(obj) {
  if (!obj) return null;
  const to = safeField(obj.to, 'to'),
    msg = safeField(obj.msg, 'msg'),
    from = safeField(obj.from, 'from');
  return to || msg || from ? { to, msg: msg || defaultMessage, from } : null;
}
function readGift() {
  try {
    const query = new URLSearchParams(location.search),
      obj = {};
    const keys = Object.keys(giftLimits);
    if (!keys.some((k) => query.has(k))) return normalizeGift(JSON.parse($('giftData').textContent));
    for (let k of keys) {
      if (query.getAll(k).length > 1) return null;
      let raw = query.get(k) || '';
      if (raw.includes('\ufffd')) return null;
      obj[k] = raw;
    }
    if (/(?:^|[?&])(?:to|msg|from)=[^&]*%(?![a-fA-F0-9]{2})/.test(location.search)) return null;
    return normalizeGift(obj);
  } catch {
    return null;
  }
}
let lightSeed;
let gift = readGift();
function updateGift() {
  lightSeed = 1123;
  for (const c of gift?.from || '') lightSeed = (Math.imul(lightSeed, 29) + c.codePointAt(0)) >>> 0;
  lightSeed %= 6119;
  $('inscription').hidden = !gift;
  $('inscription').textContent = gift
    ? (gift.to ? '致 ' + gift.to + ' · ' : '') + '一份 2027 跨年礼物'
    : '';
}
updateGift();
const fields = Object.keys(giftLimits);
const localPage = !/^https?:$/.test(location.protocol);
const dialog = $('editor');
function popup(el) {
  if (el.showModal) el.showModal();
  else {
    el.setAttribute('open', '');
    el.querySelector('button').focus();
  }
}
function dismiss(el) {
  if (el.close) el.close();
  else el.removeAttribute('open');
  dirty = true;
}
function syncInputs() {
  for (let key of fields) {
    const el = $(key),
      n = giftLimits[key];
    const str = graphemes(el.value.slice(0, 1000)).slice(0, n);
    if (el.value !== str.join('')) el.value = str.join('');
    $(key + 'N').textContent = str.length + ' / ' + n;
  }
  $('manual').hidden = true;
  $('exportGift').textContent = '下载定制 HTML';
  for (const b of $('presets').children)
    b.setAttribute('aria-pressed', String(b.textContent === $('msg').value));
  $('helpGift').textContent = localPage
    ? '本地链接仅适用于本机。跨设备转赠请下载定制 HTML，发送文件即可。'
    : '链接包含明文祝福，可转发给收件人。留空则使用片尾原句。';
}
function edit() {
  for (let key of fields) $(key).value = gift ? gift[key] : '';
  syncInputs();
  popup(dialog);
}
for (let key of fields) {
  $(key).oninput = (e) => {
    if (!e.isComposing) syncInputs();
  };
  $(key).oncompositionend = syncInputs;
}
for (let txt of samples) {
  let b = document.createElement('button');
  b.textContent = txt;
  b.onclick = () => {
    $('msg').value = txt;
    syncInputs();
  };
  $('presets').appendChild(b);
}
function draft() {
  return normalizeGift({ to: $('to').value, msg: $('msg').value, from: $('from').value });
}
function giftURL(next) {
  let url = new URL(location.href);
  url.hash = '';
  url.search = '';
  if (next) for (let k of fields) if (next[k]) url.searchParams.set(k, next[k]);
  return url.href;
}
$('customize').onclick = edit;
$('close').onclick = () => dismiss(dialog);
dialog.addEventListener('close', () => {
  dirty = true;
});
$('applyGift').onclick = () => {
  gift = draft();
  updateGift();
  try {
    history.replaceState(null, '', giftURL(gift));
  } catch {}
  dismiss(dialog);
  home();
};
$('copyGift').onclick = async () => {
  const url = giftURL(draft());
  const manual = $('manual');
  manual.value = url;
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch {}
  if (!ok) {
    manual.hidden = false;
    manual.focus();
    manual.select();
    manual.setSelectionRange(0, url.length);
    try {
      ok = document.execCommand('copy');
    } catch {}
  }
  manual.hidden = ok;
  $('helpGift').textContent = ok
    ? localPage
      ? '已复制本机链接。给其他设备请发送定制 HTML。'
      : '已复制专属链接，可以转赠给 TA。'
    : '浏览器限制了自动复制，请长按下方链接手动复制。';
};
function saveBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 90000);
}
$('exportGift').onclick = () => {
  const value = JSON.stringify(draft())
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
  let root = new DOMParser().parseFromString(pristineShell, 'text/html');
  root.getElementById('giftData').textContent = value;
  saveBlob(
    new Blob(['<!doctype html>\n', root.documentElement.outerHTML], { type: 'text/html;charset=utf-8' }),
    '2027-愿你一路有光.html',
  );
  $('helpGift').textContent = '已生成含画面和配乐的独立网页。请将 HTML 文件发给 TA。';
};
const wishes = [];
$('waiting').addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') || mode !== 'waiting') return;
  if (wishes.length >= 16) wishes.shift();
  wishes.push({
    x: e.clientX / innerWidth,
    y: e.clientY / innerHeight,
    time: performance.now(),
    id: Math.random() * TAU,
  });
  dirty = true;
});
function drawWishes(now) {
  const w = screenCanvas.width,
    h = screenCanvas.height;
  view.save();
  view.globalCompositeOperation = 'lighter';
  for (let i = wishes.length - 1; i >= 0; i--) {
    let a = wishes[i],
      age = (now - a.time) / 1000;
    if (age > 3.65) {
      wishes.splice(i, 1);
      continue;
    }
    let k = S(0, 0.2, age) * S(3.65, 1.7, age);
    for (let j = 0; j < 38; j++) {
      let phase = a.id + j * GOLD,
        t = max(0, age - j * 0.015);
      let x = w * (a.x + 0.032 * sin(2 * t + phase) * t + 0.024 * cos(a.id) * t);
      let y = h * (a.y - 0.13 * t - 0.022 * t * t + 0.012 * sin(t * 4 + phase) * t);
      let r = h * (j === 0 ? 0.013 : 0.001 + (0.0025 * (j % 4)) / 4);
      let g = view.createRadialGradient(x, y, 0, x, y, r * 3.7);
      g.addColorStop(0, '#fff8ce');
      g.addColorStop(0.25, '#ffc675aa');
      g.addColorStop(1, '#fb755100');
      view.globalAlpha = k * (j === 0 ? 0.96 : 0.5);
      view.fillStyle = g;
      view.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    }
  }
  view.restore();
}
// The ordinary player uses monotonic time. The synchronized show follows
// the local wall clock, so a suspended tab re-enters at the right cue.
const main = document.querySelector('main'),
  music = $('score'),
  range = $('progress');
const zero = new Date(2027, 0, 1, 0, 0, 0).getTime();
const clockTime = () => TL.ZERO + (Date.now() - zero) * 0.001;
let mode = 'poster',
  synced = false,
  t = 0,
  epoch = 0,
  idle = 0,
  loaded = false,
  playing = false;
let renderAt = -1,
  dirty = true,
  checkAt = 0,
  waitSecond = -1,
  coverTime = 3,
  seekHeld = false,
  restore = false;
let wake = null,
  lastToast;
function notice(str) {
  $('notice').textContent = str;
  $('notice').hidden = false;
  clearTimeout(lastToast);
  lastToast = setTimeout(() => ($('notice').hidden = true), 2700);
}
async function keepScreen() {
  if (!navigator.wakeLock || document.hidden || wake || mode === 'poster' || mode === 'end') return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (mode === 'poster' || mode === 'end') {
      lock.release();
      return;
    }
    wake = lock;
    lock.onrelease = () => {
      if (wake === lock) wake = null;
    };
  } catch (e) {}
}
function release() {
  if (wake) wake.release().catch(() => {});
  wake = null;
}
function hide() {
  if (playing && !seekHeld) {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    main.classList.add('hide');
  }
}
function reveal() {
  main.classList.remove('hide');
  clearTimeout(idle);
  if (playing) idle = setTimeout(hide, 3000);
}
function timeText(v) {
  return floor(v / 60) + ':' + String(floor(v % 60)).padStart(2, '0');
}
range.max = TL.DURATION;
const launchDate = new Date(zero - TL.ZERO * 1000);
$('syncInfo').textContent =
  '按设备当地时间 ' + launchDate.toTimeString().slice(0, 8) + ' 起播，请停好车并保持页面在前台。';
let endStart = 0,
  endTime = TL.DURATION,
  witness = false,
  prevSync = null,
  crossed = false;
function clockBar() {
  range.value = t;
  range.style.setProperty('--p', (t / TL.DURATION) * 100 + '%');
  $('stamp').textContent = timeText(t) + ' / ' + timeText(TL.DURATION);
}
function controls() {
  $('quality').hidden = mode !== 'poster';
  $('cover').hidden = mode !== 'poster';
  $('waiting').hidden = mode !== 'waiting';
  $('bar').hidden = mode !== 'movie';
  $('replay').hidden = mode !== 'end';
  screenCanvas.tabIndex = mode === 'end' ? 0 : -1;
  if (mode === 'end') {
    screenCanvas.setAttribute('role', 'button');
    screenCanvas.setAttribute('aria-label', '长按画面或按回车打开彩蛋');
  } else {
    screenCanvas.removeAttribute('role');
    screenCanvas.setAttribute('aria-label', '愿你一路有光，跨年短片');
  }
  $('endSeal').hidden = mode !== 'end' || !witness;
  $('pause').hidden = $('syncTag').hidden = true;
  if (mode === 'movie') $(synced ? 'syncTag' : 'pause').hidden = false;
  $('pause').setAttribute('aria-label', playing ? '暂停' : '继续播放');
  $('playIcon').setAttribute('d', playing ? 'M7.5 5v14M16.5 5v14' : 'M7 5L19 12L7 19Z');
  range.disabled = synced;
  clockBar();
  dirty = true;
}
function volume() {
  $('sound').setAttribute('aria-label', music.muted ? '开启声音' : '静音');
  $('waves').setAttribute(
    'd',
    music.muted ? 'M16 9l6 6M22 9l-6 6' : 'M16 8.6a5 5 0 0 1 0 6.8M19 5.6a9 9 0 0 1 0 12.8',
  );
}
function audioStart() {
  music.currentTime = max(0, t + TL.MUSIC_OFFSET);
  const promise = music.play();
  if (promise)
    promise.catch((e) => {
      if (e.name === 'AbortError' || !playing) return;
      music.muted = true;
      volume();
      reveal();
      notice('点击右上角声音按钮开启配乐');
    });
}
function home() {
  dirty = true;
  mode = 'poster';
  witness = false;
  crossed = false;
  wishes.length = 0;
  playing = false;
  synced = false;
  t = 0;
  seekHeld = false;
  music.pause();
  music.currentTime = 0;
  release();
  $('notice').hidden = true;
  reveal();
  controls();
}
function play(start = 0, sync = false) {
  if (!loaded) return;
  if (mode !== 'movie' || start === 0) {
    witness = false;
    crossed = false;
    prevSync = sync ? Date.now() : null;
    if (start < TL.PUSH && (mode === 'poster' || mode === 'waiting')) startPush();
    else arrival = null;
    wishes.length = 0;
  }
  mode = 'movie';
  synced = sync;
  t = min(TL.DURATION, max(0, start));
  playing = true;
  epoch = performance.now() - t * 1000;
  $('notice').hidden = true;
  hide();
  controls();
  keepScreen();
  audioStart();
}
function pause() {
  if (!playing || synced) return;
  playing = false;
  music.pause();
  release();
  reveal();
  controls();
}
function togglePlay() {
  if (mode === 'movie' && !synced) {
    if (playing) pause();
    else play(t >= TL.DURATION ? 0 : t);
  }
}
function end() {
  witness = synced && crossed;
  endStart = performance.now();
  endTime = TL.DURATION;
  playing = false;
  synced = false;
  mode = 'end';
  t = TL.DURATION;
  music.pause();
  release();
  reveal();
  controls();
}
function waitClock() {
  const f = clockTime();
  if (f >= TL.DURATION) {
    home();
    notice('2027 年已到，点「开始播放」重温跨年');
    return;
  }
  if (f >= 0) {
    play(f, true);
    return;
  }
  const left = Math.ceil(TL.ZERO - f);
  if (left === waitSecond) return;
  waitSecond = left;
  let two = (n) => String(n).padStart(2, '0');
  $('remain').textContent =
    (left >= 86400 ? floor(left / 86400) + ' 天  ' : '') +
    two(floor(left / 3600) % 24) +
    ' : ' +
    two(floor(left / 60) % 60) +
    ' : ' +
    two(left % 60);
}
$('sync').onclick = () => {
  if (!loaded) return;
  if (Date.now() >= zero) {
    notice('2027 年已到，点「开始播放」重温跨年');
    return;
  }
  mode = 'waiting';
  waitSecond = -1;
  keepScreen();
  controls();
  if (clockTime() < 0) {
    // Unlock media on this gesture; rewind silently before the timed start.
    let before = music.muted;
    music.muted = true;
    const p = music.play();
    music.pause();
    music.currentTime = 0;
    music.muted = before;
    if (p) p.catch(() => {});
  }
  waitClock();
};
$('start').onclick = $('replay').onclick = () => play();
$('pause').onclick = togglePlay;
$('home').onclick = $('return').onclick = home;
$('sound').onclick = () => {
  music.muted = !music.muted;
  volume();
  if (!music.muted && playing && music.paused) audioStart();
  reveal();
};
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const el = document.documentElement;
      await (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    }
  } catch (e) {
    notice('此浏览器暂不支持全屏');
  }
  reveal();
};
function fullIcon() {
  let full = document.fullscreenElement || document.webkitFullscreenElement;
  $('corners').setAttribute(
    'd',
    full ? 'M9 4V9H4M15 4V9H20M20 15H15V20M9 20V15H4' : 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
  );
  $('full').setAttribute('aria-label', full ? '退出全屏' : '全屏');
}
document.addEventListener('fullscreenchange', fullIcon);
document.addEventListener('webkitfullscreenchange', fullIcon);
screenCanvas.onclick = () => {
  if (mode === 'movie') {
    if (main.classList.contains('hide')) reveal();
    else hide();
  }
};
range.onpointerdown = () => {
  seekHeld = true;
  restore = playing;
  pause();
};
function seek(f) {
  if (mode !== 'movie' || synced) return;
  t = max(0, min(TL.DURATION, f));
  epoch = performance.now() - t * 1000;
  music.currentTime = max(0, t + TL.MUSIC_OFFSET);
  dirty = true;
  clockBar();
  reveal();
}
range.oninput = () => seek(Number(range.value));
function finishSeek() {
  if (!seekHeld) return;
  seekHeld = false;
  if (restore && t < TL.DURATION) play(t);
  else if (t === TL.DURATION) end();
}
window.addEventListener('pointerup', finishSeek);
window.addEventListener('pointercancel', finishSeek);
window.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.target.tagName === 'SELECT') return;
  if (e.key === 'Tab') {
    reveal();
    return;
  }
  if (e.key === 'Escape' && !document.fullscreenElement) {
    home();
    return;
  }
  if (e.code === 'Space' || e.key === 'Enter') {
    if (
      document.activeElement.tagName === 'BUTTON' &&
      e.key === 'Enter' &&
      !main.classList.contains('hide')
    )
      return;
    e.preventDefault();
    if (mode === 'end' && e.target === screenCanvas) openEgg();
    else if (mode === 'poster' || mode === 'end') play();
    else togglePlay();
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    seek(t + (e.key === 'ArrowRight' ? 5 : -5));
  }
  if (e.key.toLowerCase() === 'm') $('sound').click();
  if (e.key.toLowerCase() === 'f') $('full').click();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    prevSync = null;
    if (playing && !synced) pause();
  } else if (playing || mode === 'waiting') keepScreen();
});
window.addEventListener('resize', () => {
  fit();
  dirty = true;
});
let slow = 0,
  drawMs = 0;
function prepareLetters() {
  penTimes(shape('2026'));
  for (let n = TL.COUNTDOWN_SEC; n > 0; --n) shape(String(n));
}
function initialQuality() {
  if (tier === 'eco') return 0.46;
  quality = 1;
  return tier === 'auto' && splats.backend === 'Canvas' ? 0.58 : 1;
}
function tick(now) {
  requestAnimationFrame(tick);
  if (mode === 'waiting') waitClock();
  if (playing) {
    // The salvo transients are baked into the music. For ordinary playback
    // use the decoder position so a delayed audio start can't shift every hit.
    // Seek, audio restrictions and stalls retain a monotonic fallback.
    const instant = performance.now();
    const wall = synced ? clockTime() : (instant - epoch) / 1e3;
    const audioTime = music.currentTime - TL.MUSIC_OFFSET;
    const followAudio =
      !synced &&
      !music.paused &&
      !music.seeking &&
      music.readyState >= 2 &&
      abs(audioTime - wall) < 0.25;
    // Some decoders publish the same timestamp over several refreshes.
    // Glide toward the latest sample instead of repeating or jumping a pose.
    if (followAudio) {
      const correction = max(-0.005, min(0.005, 0.22 * (audioTime - wall)));
      t = max(t, wall + correction);
      epoch = instant - t * 1000;
    } else t = wall;
    if (synced) {
      let ms = Date.now();
      if (!document.hidden && prevSync !== null && prevSync < zero && ms >= zero && ms - prevSync < 1800)
        crossed = true;
      prevSync = document.hidden ? null : ms;
    }
    if (t >= TL.DURATION) end();
    else if (t < 0 && synced) {
      mode = 'waiting';
      playing = false;
      t = 0;
      music.pause();
      controls();
    } else if (now > checkAt) {
      checkAt = now + 360;
      if (!followAudio && !music.paused && !music.seeking && abs(audioTime - t) > (synced ? 0.11 : 0.3))
        music.currentTime = max(0, t + TL.MUSIC_OFFSET);
    }
  }
  if (document.hidden || document.querySelector('dialog[open]')) return;
  if (mode === 'end') {
    if (tier === 'auto' && quality < 0.64) {
      quality = 0.67;
      fit();
      dirty = true;
    }
    if (
      !dirty &&
      (now - renderAt < (quality < 0.6 ? 90 : 62) ||
        $('saveView').hasAttribute('open') ||
        $('editor').hasAttribute('open'))
    )
      return;
    endTime = TL.DURATION + (0.78 * (performance.now() - endStart)) / 1000;
    frame(endTime, false, 0, true);
    dirty = false;
    renderAt = now;
    return;
  }
  if ($('editor').hasAttribute('open')) return;
  let poster = mode === 'poster' || mode === 'waiting';
  if (
    !dirty &&
    ((!poster && !playing) ||
      now - renderAt <
        (playing ? 15 : mode === 'waiting' && !wishes.length && clockTime() < -16 ? 225 : 48))
  )
    return;
  let delta = now - renderAt;
  // Use frame CPU time, so long pauses in the waiting room do not count
  // against quality. The cover doubles as a short device benchmark.
  if (playing || mode === 'poster') {
    const budget = playing ? 43 : 58;
    const weight = drawMs > 4 * budget ? 4 : drawMs > 2 * budget ? 2 : 1;
    slow = drawMs > budget ? slow + weight : max(0, slow - 0.8);
  }
  const floorQuality = poster ? 0.54 : 0.43;
  // Keep the same buffers and particle density throughout each leap.
  const tracking = playing && (
    (t > 0.45 && t < TL.SURFACE.fall + 0.52) ||
    (t > TL.LEAD + TL.LEAP[0] - 0.32 && t < TL.COUNT_IN)
  );
  if (
    !tracking &&
    tier === 'auto' &&
    slow >= 6 &&
    quality > floorQuality + 0.01 &&
    (poster || abs(t - TL.ZERO) > 2)
  ) {
    quality = max(floorQuality, quality * 0.81);
    fit();
    slow = 0;
  }
  if (poster) coverTime += max(0, min(delta, 110)) * 0.001;
  const beginDraw = performance.now();
  frame(poster ? coverTime : t, poster, mode === 'waiting' ? S(-120, 0, clockTime()) : 0);
  if (mode === 'waiting' && wishes.length) drawWishes(performance.now());
  drawMs = performance.now() - beginDraw;
  if (playing && !main.classList.contains('hide')) clockBar();
  dirty = false;
  renderAt = now;
}
$('quality').onchange = (e) => {
  tier = e.currentTarget.value;
  quality = initialQuality();
  fit();
  dirty = true;
  slow = 0;
};
ready
  .catch(() => {})
  .then(() => {
    quality = initialQuality();
    fit();
    // Build both acts before unlocking the clock, so drawing the first
    // frame at the transition cannot stall playback on software devices.
    landscape(aspect * 1000);
    warmPigment();
    prepareGreeting();
    prepareRevels();
    makeSeaMaps();
    winterSky();
    for (let depth = 0; depth < 3; ++depth) skyImage(aspect * 1000, depth);
    warmSurface();
    prepareLetters();
    watercourse(aspect * 1000);
    loaded = true;
    controls();
    frame(coverTime, true);
    document.body.className = 'loaded';
    requestAnimationFrame(tick);
  })
  .catch((err) => {
    console.error(err);
    document.body.innerHTML = '<p>加载失败，请用新版浏览器重新打开文件。</p>';
  });
// Re-render the exact end-card phase at print resolution. Keep the film's
// canvas and its clock intact while the detached square is being drawn.
function lightPrint(at) {
  const canvas = screenCanvas,
    context = view,
    level = quality;
  const oldAspect = aspect,
    oldScale = scale,
    oldPainting = painting;
  const tile = document.createElement('canvas');
  try {
    screenCanvas = tile;
    view = tile.getContext('2d', { alpha: false, willReadFrequently: true });
    quality = 1;
    fit(1200);
    frame(at, false, 0, true, true);
  } finally {
    screenCanvas = canvas;
    view = context;
    quality = level;
    aspect = oldAspect;
    scale = oldScale;
    painting = oldPainting;
    dirty = true;
  }
  return tile;
}
function makeCard(at, custom, witnessStamp, now = new Date()) {
  const art = lightPrint(at);
  const print = document.createElement('canvas');
  print.width = 1080;
  print.height = 1920;
  const g = print.getContext('2d'),
    cx = 540;
  let bg = g.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#121329');
  bg.addColorStop(0.42, '#090a19');
  bg.addColorStop(0.78, '#140f20');
  bg.addColorStop(1, '#211222');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1080, 1920);
  let glow = g.createRadialGradient(574, 751, 70, 574, 751, 870);
  glow.addColorStop(0, '#bd52563d');
  glow.addColorStop(1, '#80152f00');
  g.fillStyle = glow;
  g.fillRect(0, 0, 1080, 1920);
  for (let j = 0; j < 5200; j++) {
    let x = data[0][j] * 1080,
      y = data[1][j] * 1920;
    let r = 0.7 + 2.8 * data[2][j] ** 7;
    g.globalAlpha = 0.1 + 0.66 * data[3][j] ** 6;
    g.fillStyle = j % 3 ? '#ffcea1' : '#fff4e4';
    g.fillRect(x, y, r, r);
  }
  g.globalAlpha = 1;
  let a = art.getContext('2d'),
    fade = a.createLinearGradient(0, 0, 0, 1200);
  for (let [p, v] of [
    [0, 0],
    [0.035, 0],
    [0.147, 1],
    [0.77, 1],
    [1, 0],
  ])
    fade.addColorStop(p, 'rgba(0,0,0,' + v + ')');
  a.globalCompositeOperation = 'destination-in';
  a.fillStyle = fade;
  a.fillRect(0, 0, 1200, 1200);
  g.globalCompositeOperation = 'screen';
  g.drawImage(art, 0, 314, 1080, 1080);
  g.globalCompositeOperation = 'source-over';
  const gold = '#f8cd91',
    ivory = '#fff0d5',
    pale = '#e3b792';
  function rule(x, y, w) {
    let gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, '#e9bb7100');
    gr.addColorStop(0.5, '#e9bb71bb');
    gr.addColorStop(1, '#e9bb7100');
    g.fillStyle = gr;
    g.fillRect(x, y, w, 1.6);
  }
  function star(x, y, n) {
    g.save();
    g.translate(x, y);
    g.scale(n, n);
    g.fillStyle = gold;
    g.beginPath();
    g.moveTo(0, -1);
    for (let i = 0; i < 4; i++) {
      g.quadraticCurveTo(0, 0, 1, 0);
      g.rotate(PI / 2);
    }
    g.fill();
    g.restore();
  }
  g.strokeStyle = '#e8b98055';
  g.lineWidth = 1.4;
  g.strokeRect(40, 40, 1000, 1840);
  for (let x of [40, 1040]) for (let y of [40, 1880]) star(x, y, 10);
  g.shadowColor = '#f0884c66';
  g.shadowBlur = 24;
  spaced(g, '2027', cx, 177, 154, 8, 760, ivory, 'DateFace,serif');
  seal(g, 927, 159, 42, '拾年');
  spaced(g, '新年光签', cx, 316, 40, 18, 698, gold);
  g.shadowBlur = 0;
  rule(170, 318, 203);
  rule(707, 318, 203);
  star(cx, 1163, 15);
  rule(300, 1163, 212);
  rule(568, 1163, 212);
  const sign = custom && custom.from,
    recipient = custom && custom.to;
  const msg = custom ? custom.msg : defaultMessage;
  let n = custom ? 49 : 56;
  g.font = n + 'px ' + typeFace;
  let lines = wrapText(g, msg, 853, 3);
  while (lines.length > 3 && n > 35) {
    n -= 2;
    g.font = n + 'px ' + typeFace;
    lines = wrapText(g, msg, 853, 3);
  }
  if (recipient) spaced(g, '致 ' + recipient, cx, 1230, 37, 5, 890, gold);
  let y = 1384 - (lines.length - 1) * n * 0.89;
  for (let line of lines) {
    spaced(g, line, cx, y, n, 3, 892, ivory);
    y += n * 1.78;
  }
  if (sign) spaced(g, '— ' + sign, cx, 1540, 36, 4, 843, gold);

  rule(172, 1642, 736);
  const pad = (n) => String(n).padStart(2, '0');
  const stamp =
    [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('.') +
    '  ' +
    [pad(now.getHours()), pad(now.getMinutes()), pad(now.getSeconds())].join(':');
  if (witnessStamp) {
    g.strokeStyle = '#ffc97cbb';
    g.lineWidth = 1.6;
    g.strokeRect(185, 1704, 710, 93);
    g.strokeStyle = '#ffc97c66';
    g.strokeRect(192, 1711, 696, 79);
    star(185, 1750, 9);
    star(895, 1750, 9);
    spaced(g, '2027.01.01 00:00:00 · 零点见证', cx, 1750, 33, 3, 646, '#ffe2a6');
  } else {
    spaced(g, stamp, cx, 1750, 33, 5, 808, gold);
    star(213, 1750, 8);
    star(867, 1750, 8);
  }
  return print;
}
let lastCardURL = null;
function openEgg() {
  if (mode === 'end' && !document.querySelector('dialog[open]')) popup($('egg'));
}
$('eggClose').onclick = () => dismiss($('egg'));
$('save').onclick = () => saveCard();
function saveCard() {
  if (mode !== 'end') return;
  $('save').disabled = true;
  try {
    const card = makeCard(endTime, gift, witness, new Date());
    $('cardLink').download = '2027-新年光签.png';
    card.toBlob((blob) => {
      $('save').disabled = false;
      if (!blob) {
        notice('光签未能生成，请再试一次');
        return;
      }
      if (lastCardURL) URL.revokeObjectURL(lastCardURL);
      lastCardURL = URL.createObjectURL(blob);
      $('card').src = lastCardURL;
      $('cardLink').href = lastCardURL;
      if (mode === 'end' && $('egg').hasAttribute('open')) {
        dismiss($('egg'));
        popup($('saveView'));
        $('cardLink').click();
      }
    }, 'image/png');
  } catch (e) {
    $('save').disabled = false;
    notice('光签未能生成，请再试一次');
    console.error(e);
  }
}
$('done').onclick = () => dismiss($('saveView'));
