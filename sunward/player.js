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
let dualAt = 0;
const clockTime = () => dualAt ? (Date.now() - dualAt) * 0.001 : TL.ZERO + (Date.now() - zero) * 0.001;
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
  witness = false,
  prevSync = null,
  crossed = false;
function clockBar() {
  range.value = t;
  range.style.setProperty('--p', (t / TL.DURATION) * 100 + '%');
  $('stamp').textContent = timeText(t) + ' / ' + timeText(TL.DURATION);
}
function controls() {
  $('dual').hidden = mode !== 'poster';
  $('solo').hidden = !dualAt || mode !== 'movie';
  $('syncTag').textContent = dualAt ? '定时同播' : '跨年同步中';
  $('quality').hidden = mode !== 'poster';
  $('cover').hidden = mode !== 'poster';
  $('waiting').hidden = mode !== 'waiting';
  $('bar').hidden = mode !== 'movie';
  $('replay').hidden = mode !== 'end';
  updateFilmLabel();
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
  leavePair();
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
  witness = synced && !dualAt && crossed;
  leavePair();
  endStart = performance.now();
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
    notice('本次播放已结束，请重新开始');
    return;
  }
  if (f >= 0) {
    play(f, true);
    return;
  }
  const left = Math.ceil((dualAt ? 0 : TL.ZERO) - f);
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
  beginWait();
};
function beginWait() {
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
  firstFullscreen();
  waitClock();
}
// Use the original gesture for both media and fullscreen. Neither promise
// should delay the other, and a manual exit must survive replay.
let firstStart = true;
function startMovie() {
  if (!loaded) return;
  play();
  firstFullscreen();
}
function firstFullscreen() {
  if (firstStart) {
    firstStart = false;
    setFullscreen(true, true);
  }
}
$('start').onclick = startMovie;
$('replay').onclick = () => play();
$('pause').onclick = togglePlay;
$('home').onclick = $('return').onclick = home;
$('sound').onclick = () => {
  music.muted = !music.muted;
  volume();
  if (!music.muted && playing && music.paused) audioStart();
  reveal();
};
const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function updateFilmLabel() {
  screenCanvas.setAttribute('aria-label', mode === 'end' && isFullscreen()
    ? '新年快乐，双击退出全屏' : '愿你一路有光，跨年短片');
}
let fullscreenBusy = false;
async function setFullscreen(enter, automatic = false) {
  if (fullscreenBusy || enter === isFullscreen()) return;
  fullscreenBusy = true;
  try {
    if (enter) {
      const el = document.documentElement;
      await (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    } else {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    }
  } catch {
    if (!automatic) notice('此浏览器暂不支持全屏');
  } finally {
    fullscreenBusy = false;
    if (!automatic) reveal();
  }
}
$('full').onclick = () => setFullscreen(!isFullscreen());
function leaveEndFullscreen() {
  if (mode === 'end' && !document.querySelector('dialog[open]')) setFullscreen(false);
}
screenCanvas.addEventListener('dblclick', leaveEndFullscreen);
function fullIcon() {
  const full = isFullscreen();
  updateFilmLabel();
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
  if (e.key === 'Escape' && !isFullscreen()) {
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
    if (mode === 'poster') startMovie();
    else if (mode === 'end') play();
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
// CSS fills intermediate sizes. Commit the final buffer and redraw in
// the same frame so a resize cannot leave a cleared canvas on screen.
let resizeDue = 0;
function queueFit() {
  resizeDue = performance.now() + 135;
}
window.addEventListener('resize', queueFit);
document.addEventListener('fullscreenchange', queueFit);
document.addEventListener('webkitfullscreenchange', queueFit);
let slow = 0,
  drawMs = 0;
async function prepareLetters() {
  penTimes(shape('2026'));
  for (let n = TL.COUNTDOWN_SEC; n > 0; --n) {
    await painted();
    shape(String(n));
  }
}
function initialQuality() {
  if (tier === 'eco') return 0.36;
  quality = 1;
  return tier === 'auto' && splats.backend === 'Canvas' ? 0.52 : 1;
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
    if (synced && !dualAt) {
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
  if (resizeDue && now >= resizeDue) {
    resizeDue = 0;
    fit();
    dirty = true;
  }
  if (mode === 'end') {
    if (tier === 'auto' && quality >= 0.54 && quality < 0.64) {
      quality = 0.67;
      fit();
      dirty = true;
    }
    if (!dirty && now - renderAt < (quality < 0.6 ? 90 : 62)) return;
    const endTime = TL.DURATION + (0.78 * (performance.now() - endStart)) / 1000;
    frame(endTime, false, 0, true);
    dirty = false;
    renderAt = now;
    return;
  }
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
  const floorQuality = poster ? 0.49 : 0.34;
  // Keep the same buffers and particle density throughout each leap.
  const tracking = playing && (
    (t > 0.45 && t < TL.SURFACE.fall + 0.52) ||
    (t > TL.LEAD + TL.LEAP[0] - 0.32 && t < TL.COUNT_IN)
  );
  if (
    !resizeDue && !tracking &&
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
// Paint the cover star before preparing the procedural textures.
const painted = () => new Promise(resolve => requestAnimationFrame(resolve));
Promise.all([ready.catch(() => {}), platesReady])
  .catch(() => {})
  .then(painted)
  .then(painted)
  .then(async () => {
    quality = initialQuality();
    fit();
    // Build both acts before unlocking the clock, so drawing the first
    // frame at the transition cannot stall playback on software devices.
    prepareSky();
    frame(coverTime, true);
    document.body.className = 'preview';
    await painted();
    landscape(aspect * 1000);
    warmPigment();
    await painted();
    prepareGreeting();
    prepareRevels();
    await painted();
    makeSeaMaps();
    await painted();
    winterSky();
    for (let depth = 0; depth < 3; ++depth) skyImage(aspect * 1000, depth);
    await painted();
    warmSurface();
    await prepareLetters();
    await painted();
    if (resizeDue) fit();
    watercourse(aspect * 1000);
    loaded = true;
    controls();
    if (resizeDue) frame(coverTime, true);
    document.body.className = 'loaded';
    requestAnimationFrame(tick);
  })
  .catch((err) => {
    console.error(err);
    document.body.innerHTML = '<p>加载失败，请用新版浏览器重新打开文件。</p>';
  });
