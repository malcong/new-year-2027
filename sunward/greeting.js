// Sample the embedded Ma Shan Zheng brush typeface once. The fitted mask is used only as a
// pigment reservoir. Each frame moves separate embers along the strokes.
const festivalWords = '新年快乐',
  glyphClouds = [];
const goldInk = [255, 135, 39],
  redInk = [209, 32, 20],
  fineGold = [255, 189, 86];
const greetingSize = (w) => min(270, w / 4.86);
function prepareGreeting() {
  if (glyphClouds.length) return;
  const panel = sheet(328, 328),
    ctx = panel.getContext('2d', { willReadFrequently: true });
  ctx.font = '286px Brush,serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';
  for (const char of festivalWords) {
    ctx.clearRect(0, 0, 328, 328);
    const box = ctx.measureText(char);
    const y = 164 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) * 0.5;
    ctx.strokeText(char, 164, y);
    ctx.fillText(char, 164, y);
    const pixels = ctx.getImageData(0, 0, 328, 328).data;
    const samples = [];
    for (let v = 5; v < 323; v++) {
      for (let u = 5; u < 323; u++) {
        const j = 4 * (v * 328 + u) + 3;
        if (pixels[j] < 105) continue;
        const gx = pixels[j + 12] - pixels[j - 12],
          gy = pixels[j + 3936] - pixels[j - 3936];
        const edge = abs(gx) + abs(gy) > 37;
        samples.push((u - 164) / 286, (v - 164) / 286, edge ? 1 : 0, edge ? Math.atan2(gx, -gy) : 0);
      }
    }
    glyphClouds.push(new Float32Array(samples));
  }
}
function greeting(w, dt) {
  const { formed, hold, fade } = TL.FIRE;
  const elapsed = dt - (formed + hold + fade - 0.36);
  if (dt >= formed + hold && elapsed <= 2.28) carryGold(w, dt - formed - hold);
  if (elapsed <= 0) return;
  const [a, b, c, d, e, f, h, l] = data;
  const size = greetingSize(w);
  const lens = size / 262;
  const density = (0.46 + 0.54 * lens) * quality;
  const count = floor(5940 * density);
  const thick = lens ** 0.72 / sqrt(density);
  const coda = gate(elapsed, 5.83, 7.13, 9, 10.77);
  const g = view;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (let m = 0; m < 4; m++) {
    const age = elapsed - m * 0.37;
    if (age <= 0) continue;
    const samples = glyphClouds[m];
    const cx = (m - 1.5) * 1.07 * size,
      cy = 413 + 11 * sin(m * 2.4);
    const arrive = S(0, 0.82, age);
    const leaf = 0.46 + 0.54 * cos(1.68 * age - 0.87 * m);
    const sweepTime = age * 1.74 - 0.67 * m;
    const lit = 0.27 + 0.35 * arrive + 0.11 * coda;
    glow(g, cx, cy + 0.14 * size, size * 0.84, redInk, lit * arrive, 0.69);
    glow(g, cx - size * 0.04, cy - 0.22 * size, size * 0.51, goldInk,
      (0.12 + 0.14 * leaf) * arrive, 0.63);
    for (let i = 0; i < count; i++) {
      const j = 9154 + 4911 * m + i;
      const n = 4 * floor((a[j] * samples.length) / 4);
      const x = samples[n],
        y = samples[n + 1],
        edge = samples[n + 2],
        theta = samples[n + 3];
      const launch = 0.043 * e[j] + 0.36 * (y + 0.52) + 0.18 * (x + 0.48) + 0.058 * sin(12 * y + 3 * x);
      const s = S(launch, launch + 0.19 + 0.23 * d[j], age);
      if (!s) continue;
      const free = (1 - s) * size * (0.13 + 0.24 * c[j]);
      const angle = TAU * f[j] + 1.36 * s;
      const wave = sin(2.81 * age + 2 * PI * h[j] + 6 * x + 8 * y);
      const motion = (edge ? 3.8 : 2) * wave * lens;
      const volt = (0.5 + 0.5 * sin(age * 6.5 + b[j] * 57)) ** 4;
      const drift = (age * (0.33 + 0.32 * h[j]) + c[j]) % 1;
      const ember = i % 19 === 0 ? sin(PI * drift) ** 3 : 0;
      const X =
        cx +
        (x - 0.105 * y) * size +
        motion * cos(theta) +
        free * cos(angle) +
        lens * ember * (63 * f[j] - 27);
      const Y = cy + y * size + motion * sin(theta) + free * sin(angle) - lens * ember * 67;
      // Animate the half-light from upper left across the brush ridge.
      // The sampled edge normal picks out a cold glint on the lit side.
      const sweep = (0.5 + 0.5 * cos(sweepTime - x * 3.66 + y * 3.04)) ** 8;
      const bevel = edge ? cos(theta + 0.94 - 0.47 * leaf) : 0;
      const goldEdge = bevel > 0.3 && f[j] > 0.17;
      const radius = thick * (1.45 + 1.96 * b[j] ** 2 + 0.71 * volt + 0.33 * edge);
      const color = volt > 0.977 || (sweep > 0.89 && h[j] > 0.35)
        ? ivory
        : goldEdge ? (i % 3 ? fineGold : ivory)
        : bevel < -0.4 ? redInk
        : y > -0.2 + 0.26 * h[j] + 0.085 * coda + 0.065 * sweep
          ? (i % 4 === 0 ? goldInk : redInk)
          : (i % 3 ? fineGold : goldInk);
      const gain = s * (0.21 + 0.69 * s) *
        (0.52 + 0.45 * c[j] + 0.48 * volt + 0.43 * sweep) *
        (0.79 + 0.17 * edge + 0.28 * bevel) * (1 - 0.37 * ember);
      if (s < 0.98 && i % 5 === 0) dust(X, Y, 15 * lens, 6 * lens, -0.31, nectar, gain * 0.92);
      dust(X, Y, radius * (1.25 + 1.18 * (1 - s)), radius, theta, color, gain);
      if (i % 11 === 1) dust(X, Y, radius * 6, radius * 4, theta, redInk, 0.13 * gain);
      if (goldEdge && i % 3 === 1) {
        dust(X, Y, radius * 2.9, radius * 0.6, theta, fineGold, gain * (0.24 + 0.56 * sweep));
      }
      if (i % 193 === 0 && volt > 0.65) north(g, X, Y, 17 * lens, ivory, (volt - 0.65) * 1.5 * gain);
    }
  }
  g.restore();
}

// Each numeral gives up a stream of embers to the first strokes of one
// character. Both ends use the live glyph samples, including on a narrow screen.
function carryGold(w, age) {
  const [a, b, c, d, e, f, h] = data;
  const year = min(1.055, w / 1265), size = greetingSize(w);
  const lens = size / 262, thick = lens ** 0.67 / sqrt(quality);
  for (let m = 0; m < 4; ++m) {
    const target = glyphClouds[m];
    const begin = TL.FIRE.fade - 0.36 + m * 0.37;
    const cx = (m - 1.5) * 1.07 * size;
    const cy = 413 + 11 * sin(m * 2.4);
    // The warm centre of each vortex shifts onto the brush tip as the
    // character starts. The last spiral lives longer than the first.
    const spinSign = m % 2 ? 1 : -1;
    const turn = gate(age, 0.21 + 0.08 * m, 0.84, begin + 0.08, begin + 0.65);
    if (turn > 0.002) {
      const size = 114 * lens;
      const x = cx + spinSign * size * cos((age - begin) * 3.2 + 1.14) * 0.61;
      const y = cy + size * sin((age - begin) * 3.2 + 1.14) * 0.52;
      dust(x, y, 1.24 * size, 0.88 * size, 0, goldInk, 0.22 * turn);
    }
    for (let i = 0; i < 1080 * quality; ++i) {
      const j = 52800 + m * 1100 + i;
      const k = floor(a[j] * target.length / 4) * 4;
      const x = target[k], y = target[k + 1];
      const end = begin + 0.19 + 0.38 * (y + 0.51) + 0.22 * (x + 0.51) + 0.18 * c[j];
      const start = 0.055 + 0.11 * m + 0.36 * d[j];
      if (age <= start || age >= end + 0.09) continue;
      const trace = goldTraces[m][floor(320 * b[j])];
      const u = clamp((age - start) / (end - start));
      const p = u * u * (3 - 2 * u);
      const bend = 4 * u * (1 - u), spin = spinSign * (0.64 + f[j] * 0.76);
      const sx = (yearCentres[m] + trace[0]) * year;
      const sy = 402 + year * trace[1];
      const tx = cx + (x - 0.105 * y) * size, ty = cy + y * size;
      const wind = bend * lens;
      const theta = b[j] * TAU + p * 3.78 + m * 1.34;
      const rc = (86 + 26 * e[j] + 19 * cos(theta * 2 + m * 2)) * lens;
      const fx = cx + spinSign * rc * cos(theta) + wind * spin * (58 - 104 * u);
      const fy = cy + rc * sin(theta) * 0.79 + wind * (100 - 174 * u + spinSign * 19);
      const latch = bend ** 2 * (0.67 + 0.33 * e[j]);
      const px = mix(mix(sx, tx, p), fx, latch) + wind * (18 * cos(e[j] * TAU + 3 * u));
      const py = mix(mix(sy, ty, p), fy, latch) + wind * (14 * sin(5 * u + 6 * a[j]));
      const light = gate(age, start, start + 0.16, end - 0.14, end + 0.09);
      const r = (1.26 + 2.1 * h[j] ** 3) * thick;
      const hue = i % 7 === 0 ? ivory : i % 3 ? fineGold : nectar;
      const tangent = Math.atan2(0.72 * cos(theta), -spinSign * sin(theta));
      dust(px, py, r * (1.22 + 2.07 * bend), r, tangent, hue, light * (0.56 + 0.68 * e[j]));
      if (i % 21 === 1) dust(px, py, r * 7, r * 4, tangent, goldInk, light * 0.27);
    }
  }
}

// Pair the year-end and New Year date seals.
function yearEve(g, w, t) {
  const reveal = gate(t, TL.PEN.old[3], 10.32, 12.71, 13.64);
  if (reveal) dateSeal(g, w, reveal, true);
}
function newYearMark(g, w, dt) {
  const start = TL.FIRE.formed + TL.FIRE.hold + TL.FIRE.fade + 1.84;
  if (dt <= start) return;
  dateSeal(g, w, S(start, start + 0.89, dt), false);
}
function dateSeal(g, w, show, eve) {
  const y = 419 + min(195, greetingSize(w) * 0.71 + 11) + (eve ? min(24, w / 50) : 0) + 8 * (1 - show);
  const scale = min(1.12, w / 731);
  g.save();
  g.translate(0, y);
  g.scale(scale, scale);
  g.globalAlpha = 0.93 * show;
  glow(g, 0, 0, 362, [5, 10, 26], 0.72, 0.18);
  const ink = '#ffe5af';
  g.shadowColor = '#080d1f';
  g.shadowBlur = 4;
  spaced(g, eve ? '12' : '01', -95, 0, 36, 4.4, 53, ink, 'DateFace,serif');
  spaced(g, '月', -55, -1, 25, 0, 28, ink);
  spaced(g, eve ? '31' : '01', 71, 0, 36, 4.4, 54, ink, 'DateFace,serif');
  spaced(g, '日', 111, -1, 25, 0, 28, ink);
  g.shadowBlur = 0;
  for (const side of [-1, 1]) {
    const hair = g.createLinearGradient(142 * side, 0, 258 * side, 0);
    hair.addColorStop(0, '#f9c473c2');
    hair.addColorStop(1, '#f9c47300');
    g.fillStyle = hair;
    g.fillRect(142 * side, -0.8, 116 * side, 1.6);
  }
  g.rotate(-0.027);
  g.fillStyle = eve ? '#6c352e' : '#ac3020';
  g.fillRect(-29, -17, 58, 34);
  g.strokeStyle = '#f89060';
  g.lineWidth = 1.15;
  g.strokeRect(-27, -15, 54, 30);
  spaced(g, eve ? '岁末' : '元旦', 0.5, -0.8, 23, 0, 49, '#ffe7bf', 'Brush,Poem,serif');
  g.restore();
}
