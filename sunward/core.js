'use strict';
const TL = (window.TIMELINE = {
  DURATION: 41,
  ZERO: 22,
  COUNTDOWN_SEC: 5,
  MUSIC_OFFSET: 0,
  PUSH: 0.74,
  LEAD: 5.26,
  SURFACE: { lift: 0.68, clear: 2.73, jump: 2.44, fall: 5.63 },
  PEN: { old: [7.34, 8.03, 8.72, 9.38], duration: 0.72 },
  // The retained movement uses its source clock. The player, music and
  // zero-relative cues are always in the new, 41-second local clock.
  CUT: 22,
  REFERENCE_IN: 36,
  get COUNT_IN() {
    return this.ZERO - this.COUNTDOWN_SEC;
  },
  YEAR_OUT: 30.34,
  LEAP: [8.49, 10.19, 12.02],
  BREATH: 0.48,
  FLASH: 0.24,
  FIRE: { first: 0.36, formed: 2.25, hold: 5, fade: 1.22, night: 3, cycle: 16 },
  captions: [
    [23.62, 26.53, '这一年，你走了很远。'],
    [26.93, 30.04, '有些心愿，慢一点也没关系。'],
    [30.46, 34.13, '这一程，辛苦了。'],
    [0, -0.5, '走吧，一起去新的一年。', 'count'],
    [-7.5, -0.48, '愿你归有灯火，行有星光。', 'end'],
  ],
});
const cueTime = (a, b) =>
  b === 'zero'
    ? TL.ZERO + a
    : b === 'count'
      ? (a >= 0 ? TL.COUNT_IN : TL.ZERO) + a
      : b === 'end'
        ? TL.DURATION + a
        : a <= TL.CUT + TL.LEAP[0]
          ? TL.LEAD + a - TL.CUT
          : mix(
              TL.LEAD + TL.LEAP[0],
              TL.COUNT_IN,
              (a - TL.CUT - TL.LEAP[0]) / (TL.REFERENCE_IN - TL.CUT - TL.LEAP[0]),
            );
function preTime(t) {
  const entry = TL.LEAD + TL.LEAP[0];
  return t <= entry
    ? TL.CUT + t - TL.LEAD
    : mix(TL.CUT + TL.LEAP[0], TL.REFERENCE_IN, (t - entry) / (TL.COUNT_IN - entry));
}
let quality = 1,
  tier = 'auto',
  aspect = 1,
  scale = 1;
// Missing WebP support falls back to the original procedural generators.
const plates = {};
const platesReady = Promise.all(Array.from(document.querySelectorAll('[data-plate]'), async image => {
  try {
    if (image.decode) await image.decode();
    if (image.naturalWidth) plates[image.dataset.plate] = image;
  } catch {}
}));
function fit() {
  if (!innerWidth || !innerHeight) return;
  const budget = quality < 0.38 ? 237000 : quality < 0.54 ? 350000 : quality < 0.74 ? 742000 : 1990000;
  const ratio = min(
    devicePixelRatio || 1,
    2,
    1920 / innerWidth,
    sqrt(budget / (innerWidth * innerHeight)),
  );
  const width = max(8, Math.round(innerWidth * ratio));
  const height = max(8, Math.round(innerHeight * ratio));
  if (screenCanvas.width !== width) screenCanvas.width = width;
  if (screenCanvas.height !== height) screenCanvas.height = height;
  // A pixel of rounding should never invalidate a mountain or swim cache.
  aspect = max(1, innerWidth) / max(1, innerHeight);
  scale = min(1, aspect);
}
const mixColor = (a, b, f) => a.map((x, i) => x + (b[i] - x) * clamp(f));
const tint = (a, v = 1) => 'rgba(' + a.map((x) => Math.round(x)).join(',') + ',' + clamp(v) + ')';
const warm = [255, 211, 135],
  ivory = [255, 245, 213],
  flame = [255, 77, 38];
function rng(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function sheet(w, h) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
// A few dozen pigments recur in hundreds of soft lights. Reuse one feathered
// stamp per pigment on slower displays. Limit the cache for interpolated colours.
const softLights = new Map();
const lightAtlas = sheet(960, 768);
function glow(g, x, y, r, c, opacity, ratio = 1) {
  if (r <= 0 || opacity <= 0) return;
  if (quality < 0.6 && g === view && opacity <= 1) {
    const key = (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);
    let cell = softLights.get(key);
    if (cell === undefined && softLights.size < 80) {
      cell = softLights.size;
      softLights.set(key, cell);
      glow(lightAtlas.getContext('2d'), cell % 10 * 96 + 48,
        floor(cell / 10) * 96 + 48, 48, c, 1);
    }
    if (cell !== undefined) {
      const a = g.globalAlpha;
      g.globalAlpha = a * opacity;
      g.drawImage(lightAtlas, cell % 10 * 96, floor(cell / 10) * 96, 96, 96,
        x - r, y - r * ratio, r * 2, 2 * r * ratio);
      g.globalAlpha = a;
      return;
    }
  }
  g.save();
  g.translate(x, y);
  g.scale(1, ratio);
  let grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
  for (let [p, v] of [
    [0, 1],
    [0.19, 0.69],
    [0.46, 0.29],
    [0.77, 0.059],
    [1, 0],
  ])
    grad.addColorStop(p, tint(c, v * opacity));
  g.fillStyle = grad;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
}
const $ = (id) => document.getElementById(id);
const screenCanvas = $('film'),
  view = screenCanvas.getContext('2d', { alpha: false });
const { floor, ceil, abs, min, max, sqrt, pow, exp, sin, cos, PI } = Math,
  TAU = 2 * PI,
  GOLD = PI * (3 - sqrt(5));
const clamp = (x) => (x > 1 ? 1 : x < 0 ? 0 : x),
  mix = (a, b, k) => a + (b - a) * k;
function S(a, b, t) {
  let f = clamp((t - a) / (b - a));
  return f * f * (3 - 2 * f);
}
function gate(t, a, b, c, d) {
  return S(a, b, t) * S(d, c, t);
}

const ready = document.fonts
  ? Promise.all([
      document.fonts.load('260px Brush'),
      document.fonts.load('48px Poem'),
      document.fonts.load('180px DateFace'),
    ])
  : Promise.resolve();
let seed = 20837;
function random() {
  return (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const N = 70000,
  data = Array.from({ length: 9 }, () => {
    const row = new Float32Array(N);
    for (let i = 0; i < N; ++i) row[i] = random();
    return row;
  });
const glyphs = new Map();
function shape(word) {
  if (glyphs.has(word)) return glyphs.get(word);
  let b = document.createElement('canvas');
  b.width = 1420;
  b.height = 560;
  let c = b.getContext('2d', { willReadFrequently: true });
  if (/^[1-5]$/.test(word)) paintCountGlyph(c, word);
  else {
    c.font = '514px DateFace,serif';
    c.textAlign = 'center';
    const r = c.measureText(word);
    let cx = 710 + ((r.actualBoundingBoxLeft - r.actualBoundingBoxRight) / 2 || 0);
    c.fillText(word, cx, 280 + ((r.actualBoundingBoxAscent - r.actualBoundingBoxDescent) / 2 || 180));
  }
  let alpha = c.getImageData(0, 0, b.width, b.height).data;
  let n = 0;
  for (let i = 3; i < alpha.length; i += 4) if (alpha[i] >= 82) n++;
  let samples = new Float32Array(n * 3),
    offset = 0;
  for (let y = 2; y < 558; y++)
    for (let x = 2; x < 1418; x++) {
      let j = (y * 1420 + x) * 4 + 3;
      if (alpha[j] < 82) continue;
      samples[offset++] = (x - 710) / 500;
      samples[offset++] = (y - 280) / 500;
      samples[offset++] =
        alpha[j - 8] < 80 || alpha[j + 8] < 80 || alpha[j - 11360] < 80 || alpha[j + 11360] < 80 ? 1 : 0;
    }
  let out = samples.subarray(0, offset);
  glyphs.set(word, out);
  return out;
}
function graphemes(value) {
  return segmenter ? Array.from(segmenter.segment(value), (it) => it.segment) : Array.from(value);
}
const segmenter =
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', { granularity: 'grapheme' }) : null;
const typeFace = 'Poem,"Noto Serif CJK SC","Songti SC","PingFang SC","Microsoft YaHei",serif';
function wrapText(ctx, str, width, space = 0) {
  // Choose all breaks together. Penalize ragged lines and strongly prefer
  // phrase boundaries without leaving an isolated punctuation mark.
  const chars = graphemes(str),
    n = chars.length;
  let advance = [0];
  for (let ch of chars) advance.push(advance[advance.length - 1] + ctx.measureText(ch).width + space);
  const total = advance[n] - space;
  if (total <= width) return [str];
  const target = total / ceil(total / width),
    cost = [0],
    previous = [];
  for (let i = 1; i <= n; i++) {
    cost[i] = Infinity;
    for (let j = i - 1; j >= 0; j--) {
      const w = advance[i] - advance[j] - space;
      if (w > width && j < i - 1) break;
      let score = cost[j] + 1 + ((target - w) / width) ** 2;
      if (j && /^[。，、；：,.!?！？…」）]/u.test(chars[j])) score += 20;
      if (i < n && /[。！？，、；,：]/u.test(chars[i - 1])) score -= 0.16;
      if (i < n && /[a-zA-Z]/.test(chars[i - 1]) && /[a-zA-Z]/.test(chars[i])) score += 0.09;
      if (i - j === 1) score += 0.39;
      if (score < cost[i]) {
        cost[i] = score;
        previous[i] = j;
      }
    }
  }
  const rows = [];
  for (let i = n; i > 0; i = previous[i]) rows.unshift(chars.slice(previous[i], i).join(''));
  return rows;
}
function spaced(ctx, str, x, y, size, gap, maxWidth, color, font = typeFace, reveal) {
  ctx.save();
  ctx.font = size + 'px ' + font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = color;
  const ch = graphemes(str),
    widths = ch.map((s) => ctx.measureText(s).width);
  const len = widths.reduce((a, b) => a + b, 0) + gap * (ch.length - 1);
  ctx.translate(x, y);
  ctx.scale(min(1, maxWidth / max(1, len)), 1);
  let p = -len * 0.5;
  const opacity = ctx.globalAlpha;
  for (let i = 0; i < ch.length; i++) {
    let rise = 0;
    if (reveal !== undefined) {
      const age = reveal - i * min(0.039, 0.38 / max(ch.length - 1, 1));
      const opening = S(0, 0.36, age);
      ctx.globalAlpha = opacity * opening;
      rise = size * 0.18 * (1 - opening);
    }
    ctx.fillText(ch[i], p, rise);
    p += widths[i] + gap;
  }
  ctx.restore();
}
function lettering(t) {
  const w = screenCanvas.width,
    h = screenCanvas.height;
  for (let [a, b, s, anchor] of TL.captions) {
    a = cueTime(a, anchor);
    b = cueTime(b, anchor);
    if (t <= a || t >= b) continue;
    const k = gate(t, a, a + 0.5, b - 0.36, b);
    let custom = anchor === 'end' && gift !== null,
      count = anchor === 'count',
      rows = [];
    let sz = min(h * (custom ? 0.043 : count ? 0.041 : 0.047), w * 0.061),
      width = min(w * 0.91, custom ? w * 0.8 : w * 0.94);
    if (custom) width = min(width, sz * 21.8);
    const gap = sz * ((custom ? 0.09 : 0.117) + 0.05 * S(a, a + 0.88, t));
    if (custom) sz *= min(1, (h * 0.21) / (sz * 5.6));
    view.save();
    if (custom && gift.to) rows.push(['致 ' + gift.to, 0.76]);
    view.font = sz + 'px ' + typeFace;
    let msg = custom ? gift.msg : s;
    let lines = wrapText(view, msg, width, sz * (custom ? 0.15 : 0.18));
    for (let line of lines) rows.push([line, 1]);
    if (custom && gift.from) rows.push(['— ' + gift.from, 0.72]);
    let height = rows.reduce((a, r) => a + sz * 1.39 * r[1], 0);
    let y = min(h * 0.836, h * 0.965 - height * 0.5) - height * 0.5;
    view.globalAlpha = k;
    glow(
      view,
      w * 0.5,
      h * 0.854,
      min(w * 0.59, h * 0.93),
      [1, 8, 20],
      custom ? 0.76 : 0.64,
      max(0.174, (height * 1.2) / w),
    );
    for (let [line, q] of rows) {
      const n = sz * q,
        half = n * 0.695;
      y += half;
      const ink = q < 1 ? '#ffe0ac' : count ? '#ffeaca' : '#fff8e8';
      view.shadowColor = 'rgba(4,10,24,.96)';
      view.shadowBlur = n * 0.23;
      view.shadowOffsetY = n * 0.05;
      view.globalAlpha = S(b, b - 0.39, t);
      spaced(view, line, w * 0.5, y, n, gap * q, width, ink, typeFace, t - a);
      y += half;
    }
    view.restore();
  }
}
