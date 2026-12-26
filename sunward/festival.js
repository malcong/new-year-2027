// Two characters at a time in the upper sky, printed by the dying sparks.
const wishesInSky = ['平安', '如意', '顺遂', '喜乐', '好运', '幸福'];
const embroidered = [],
  silks = [];
function prepareRevels() {
  if (embroidered.length) return;
  const p = sheet(470, 240),
    ctx = p.getContext('2d', { willReadFrequently: true });
  ctx.font = '213px Brush,serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const word of wishesInSky) {
    ctx.clearRect(0, 0, 470, 240);
    const box = ctx.measureText(word);
    ctx.fillText(word, 235, 120 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
    const bytes = ctx.getImageData(0, 0, 470, 240).data;
    const pos = [];
    for (let j = 3; j < bytes.length; j += 4)
      if (bytes[j] > 114) {
        const n = j >> 2;
        pos.push(((n % 470) - 235) / 213, (floor(n / 470) - 120) / 213);
      }
    embroidered.push(new Float32Array(pos));
  }
  for (const paint of [0, 1, 3, 4, 5, 6, 7, 8]) silks.push(blownGlass(powders[paint]));
}
function blessings(w, dt) {
  const [a, b, c, d, e, f, h] = data,
    g = view;
  const elapsed = dt < 19 ? dt : 10.4 + ((dt - 19) % 8.6);
  for (const [time, bank, word] of salvos.wish) {
    const age = elapsed - time;
    if (age < 0 || age > 2.21) continue;
    const samp = embroidered[word],
      sz = min(111, w * 0.155);
    const x0 = bank * min(w, 2060),
      y0 = w < 1050 ? 194 : 123;
    const tone = powders[[3, 6, 4, 7, 5, 0][word]];
    const reveal = S(0.045, 0.44, age);
    const gone = S(1.46, 2.16, age);
    const opacity = gate(age, 0, 0.1, 1.48, 2.17);
    g.save();
    for (let n = 0; n < 2; n++) glow(g, x0, y0, 2.28 * sz, [5, 12, 33], 0.93 * opacity, 0.69);
    g.globalCompositeOperation = 'screen';
    glow(g, x0, y0, sz * 1.54, tone, 0.65 * (1 - S(0, 0.47, age)) + 0.09 * opacity);
    north(g, x0, y0, 31, ivory, 1 - S(0, 0.41, age));
    g.restore();
    breakShell(x0, y0, sz * 1.75, age, word, 2372 + word, 0.73, 1.65, false, 1);
    for (let i = 0; i < 3250 * quality; i++) {
      const j = 10230 + i + word * 3261,
        q = 2 * floor(a[j] * samp.length * 0.5);
      const u = reveal + 0.23 * sin(reveal * PI) * c[j];
      const angle = TAU * f[j];
      const drift = sz * (0.4 + 1.56 * b[j]) * gone;
      const fly = drift + sz * sin(u * PI) * 0.43;
      const px =
        x0 + sz * samp[q] * u + fly * cos(angle) + 6 * age * age - 4 + 2.5 * sin(3 * age + 41 * c[j]);
      const py =
        y0 + sz * samp[q + 1] * u + fly * sin(angle) + gone * gone * 58 + 2.4 * cos(3 * age + 44 * e[j]);
      const r = ((1.17 + 1.55 * b[j] ** 2) * sqrt(sz / 98)) / sqrt(quality);
      const v = (0.54 + 0.72 * c[j] + 0.4 * sin(age * 14 + 28 * h[j])) * opacity * (0.39 + 0.61 * u);
      dust(px, py, r * (1.4 + 4 * gone), r, angle, i % 6 ? (i % 3 ? ivory : paleGold) : tone, v);
      if (i % 17 === 0) dust(px, py, r * 4, r * 4, angle, tone, v * 0.29);
    }
  }
}
// Trailing smoke trails drift past the following salvo. Bright, then blue-grey.
function driftClouds(w, dt) {
  const g = view;
  const [a, b, c] = data;
  const clock = dt - TL.FIRE.night;
  for (
    let round = max(0, floor((clock - 5.4) / TL.FIRE.cycle));
    round <= floor(clock / TL.FIRE.cycle);
    round++
  ) {
    for (let i = 0; i < salvos.cycle.length; i++) {
      const [at, bank, y, r, hue, rank] = salvos.cycle[i];
      if (rank !== 0) continue;
      const age = clock - round * TL.FIRE.cycle - at;
      if (age <= 0 || age > 5.4) continue;
      const seed = (round * 307 + lightSeed + i * 733) % 54000;
      const swell = min(1.23, 0.46 + w / 2980) * min(1, age * 3);
      const drift = age * (19 + 11 * a[seed]);
      const x = w * Math.sign(bank) * (0.345 + 0.03 * a[seed]) + drift;
      const level = y + 31 - 17 * age + 24 * sin(age * 0.83 + seed);
      const alpha = gate(age, 0.015, 0.56, 1.28, 5.4);
      const shade = hue === 1 ? apricot : hue === 3 || hue === 0 ? shellPink : pearl;
      const cover = 1 - 0.36 * S(0.4, 1.4, age);
      stain(
        g,
        x,
        level,
        r * swell * (1.4 + 0.6 * age),
        r * swell * (1.6 + 0.3 * age),
        -0.46 + 0.46 * b[seed],
        shade,
        0.71 * alpha * cover,
        age * 0.77,
        1,
      );
      stain(
        g,
        x - 26 * swell,
        level + 47,
        swell * r * (1.62 + age * 0.41),
        swell * r * 1.21,
        0.4 - c[seed],
        pearl,
        0.54 * alpha,
        age * 0.53,
        0,
      );
      glow(g, x, level, r * swell * 1.47, powders[hue], 0.19 * alpha * cover, 0.74);
    }
  }
}
function blownGlass(ink) {
  const tile = sheet(192, 248),
    g = tile.getContext('2d');
  g.translate(96, 103);
  const body = new Path2D('M0 104 C-22 100 -80 40 -80 -11 C-80 -118 80 -118 80 -11 C80 40 22 100 0 104Z');
  const paint = g.createRadialGradient(-33, -51, 2, 6, 9, 117);
  for (const [s, k, col, alpha] of [
    [0, 0.64, ivory, 0.9],
    [0.29, 0.19, ivory, 0.95],
    [0.59, 0.03, ivory, 0.96],
    [0.86, 0.6, [18, 10, 36], 0.98],
    [1, 0.37, ivory, 0.95],
  ])
    paint.addColorStop(s, tint(mixColor(ink, col, k), alpha));
  g.fillStyle = paint;
  g.fill(body);
  g.strokeStyle = tint(mixColor(ink, ivory, 0.51), 0.86);
  g.lineWidth = 2.4;
  g.stroke(body);
  g.save();
  g.clip(body);
  g.globalCompositeOperation = 'screen';
  glow(g, 41, 58, 58, ink, 0.92, 1.34);
  oval(g, -41, -51, 10, 26, tint(ivory, 0.76), 0.67);
  oval(g, -21, -73, 6, 4, tint(ivory, 0.46), -0.42);
  g.strokeStyle = tint(paleGold, 0.77);
  g.beginPath();
  g.moveTo(72, 2);
  g.quadraticCurveTo(65, 49, 19, 89);
  g.stroke();
  g.restore();
  g.fillStyle = tint(ink);
  g.beginPath();
  g.moveTo(0, 99);
  g.lineTo(-9, 116);
  g.lineTo(9, 116);
  g.fill();
  return tile;
}
function balloons(w, dt) {
  const [a, b, c, d, e, h] = data,
    g = view;
  const start = TL.FIRE.formed + TL.FIRE.hold + TL.FIRE.fade - 0.49;
  const left = dt - start;
  if (left <= 0 || left > 12.5) return;
  const small = 1 - S(690, 1520, w);
  g.save();
  for (let i = 0; i < 56; i++) {
    const j = 11821 + i;
    const age = left - 6.1 * a[j] ** 1.4;
    const side = i % 2 === 0 ? 1 : -1;
    const z = 0.22 + 0.76 * (i / 55) ** 2;
    const rise = age / (6.21 - 2.22 * z - 0.64 * e[j]);
    if (rise < 0 || rise > 1.22) continue;
    const y = 1089 - 1280 * rise;
    const size = (12 + 38 * z ** 2) * min(1, w / 1260);
    const theta = 1.7 * age + j;
    const avoid = gate(y, 148, 273, 566, 675);
    const drift = 0.017 * sin(theta) + 0.026 * cos(age * 1.21 + 71 * h[j]);
    const edge = 0.299 + 0.182 * b[j] + drift;
    const safe = 2.19 * greetingSize(w) + 1.05 * size;
    const x = side * mix(w * edge, max(w * edge, min(0.49 * w, safe)), avoid);
    const opacity = gate(rise, 0.02, 0.121, 0.853, 1.13) * (0.58 + 0.29 * z) * (1 - small * 0.46 * avoid);
    g.save();
    g.translate(x, y);
    g.rotate(0.17 * sin(theta + 0.26) + 0.083 * side);
    g.scale(size / 80, size / 80);
    g.globalAlpha = opacity;
    g.strokeStyle = 'rgba(252,216,159,.67)';
    g.lineWidth = 2.1;
    g.beginPath();
    g.moveTo(0, 108);
    g.bezierCurveTo(
      77 * sin(theta + 0.14),
      213,
      -52 * cos(theta * 0.75),
      242,
      66 * sin(theta - 1),
      321 + 94 * c[j],
    );
    g.stroke();
    g.drawImage(silks[(i + floor(4 * d[j])) % silks.length], -96, -103);
    g.restore();
  }
  g.restore();
}
