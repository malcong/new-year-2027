// A tilted disk of mineral dust. Two porous gas layers rotate at different
// speeds. The brighter grains share their spiral, but move in depth as well.
let galaxy;
function armPhase(r) {
  return 4.18 * Math.log(1 + r * 4.65) - 5.8;
}
function starCloud(layer) {
  const size = layer ? 588 : 1050;
  const plate = sheet(size, size), g = plate.getContext('2d');
  const pixels = g.createImageData(size, size), out = pixels.data;
  const random = rng(7127 + layer);
  for (let j = 0, ptr = 0; j < size; j++) {
    const y = (j + 0.5) * 2 / size - 1;
    for (let i = 0; i < size; i++, ptr += 4) {
      const x = (i + 0.5) * 2 / size - 1;
      const r = sqrt(x * x + y * y);
      if (r >= 1) continue;
      const phi = Math.atan2(y, x) - armPhase(r) + layer * 0.46;
      const u = 7 * r + 22 * layer, v = 2.5 * cos(phi), z = 2.5 * sin(phi);
      const wind = filament(u + 0.67 * v, z - 0.39 * u) - 0.5;
      const cloud = filament(2.5 * u + 4 * wind + z, 2.8 * z + v * 0.6 + 3 * wind);
      const grain = 0.74 * fleck(30 * x + wind + 1.1 * cloud, 30 * y + 4 * wind) +
        0.26 * fleck(79 * y - wind, 79 * x - 3 * cloud);
      // Crest, translucent fan and a narrow wake in one advected coordinate.
      const flow = phi + 0.56 * wind + 0.18 * (cloud - 0.5) + 0.061 * sin(u * 6);
      const lane = sin(flow);
      const rib = sin(flow + 0.24 + 0.08 * sin(6 * u + wind) + 0.16 * (grain - 0.5));
      const fine = exp(-abs(lane + 0.15 - 0.23 * grain) * 23);
      const arm = exp(-lane * lane * (4.6 + 7 * r));
      const shadow = 1 - 0.94 * exp(-((lane + 0.13) ** 2) * 188);
      const filigree = exp(-abs(rib) * 13) * (0.58 + 0.42 * sin(139 * rib + 3 * cloud));
      const knots = (0.24 + 1.62 * cloud ** 2) * (0.18 + 1.76 * grain ** 1.8);
      const fringe = S(1, 0.46, r + wind * 0.23);
      const radiance = fringe * (0.23 + 0.77 * S(1, 0.05, r)) * shadow *
        (0.08 + 1.98 * arm + 1.74 * fine + 2.92 * filigree) * knots * (0.5 + random() * 0.99);
      const amber = clamp(0.49 + 0.65 * cos(phi + 0.36) + 0.88 * S(0.29, 0.01, r) + 0.46 * wind);
      const heat = S(0.19, 0, r);
      const frost = (fine + filigree) * (0.57 + 0.38 * cloud);
      out[ptr] = 22 + 230 * amber + 35 * heat + 66 * frost;
      out[ptr + 1] = 150 - 86 * amber + 110 * heat + 29 * grain + 66 * frost;
      out[ptr + 2] = 207 - 157 * amber + 56 * heat + 31 * frost + 19 * layer;
      out[ptr + 3] = 255 * clamp(radiance * (layer ? 0.33 : 0.71));
    }
  }
  g.putImageData(pixels, 0, 0);
  // Fine, broken highlights are baked into the rotating gas, independent
  // of screen resolution. Avoid issuing thousands of paths each frame.
  if (!layer) {
    g.translate(size / 2, size / 2);
    g.scale(size / 2, size / 2);
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 135; ++i) {
      const start = 0.042 + 0.69 * random(), length = 0.04 + 0.15 * random();
      const z = random() - 0.5, q = PI * (i % 2) + z * 0.68;
      g.beginPath();
      for (let k = 0; k <= 62; ++k) {
        const r = start + length * k / 62;
        const a = armPhase(r) + q + 0.06 * sin(21 * r + 3 * z) + 0.007 * random();
        g.lineTo(r * cos(a), r * sin(a));
      }
      g.lineWidth = 0.00048 + 0.0011 * random();
      g.strokeStyle = i % 2 ? '#99ebfa' : '#ffe8b8';
      g.globalAlpha = 0.12 + random() * 0.19;
      g.stroke();
    }
  }
  return plate;
}
function starField(random) {
  const field = sheet(1640, 940), g = field.getContext('2d');
  g.fillStyle = grad(g, 0, 940, ['#060c21', '#091729', '#091b30', '#060d24', '#030819']);
  g.fillRect(0, 0, field.width, field.height);
  glow(g, 390, 518, 770, [20, 76, 109], 0.39, 0.72);
  glow(g, 1191, 388, 623, [134, 44, 34], 0.36, 0.74);
  // Outer tides cross the moving disc on a much slower plane, leaving
  // dark space around the heading. They share the colour of the first dive.
  const deep = sheet(820, 470), ctx = deep.getContext('2d');
  const sheetLight = ctx.createImageData(820, 470);
  for (let j = 0, k = 0; j < 470; j++) {
    for (let i = 0; i < 820; i++, k += 4) {
      const a = i / 820, u = 2 * a - 1, v = j / 470;
      const ridge = v - 0.58 + u * 0.183 + sin(3.78 * u) * 0.18;
      const z = filament(6 * a, 6 * ridge + 19);
      const f = filament(11 * u + 6 * z, 12 * ridge + 4 * z);
      const slit = ridge - (z - 0.5) * 0.57 - (f - 0.5) * 0.11;
      const veil = 0.6 * exp(-abs(slit) * 8) + 0.24 * exp(-ridge * ridge * 12);
      const hue = S(0.51, 0.89, a + 0.17 * f);
      sheetLight.data[k] = 46 + 162 * hue;
      sheetLight.data[k + 1] = 134 - 61 * hue;
      sheetLight.data[k + 2] = 186 - 108 * hue;
      sheetLight.data[k + 3] = 155 * veil * (0.25 + f * f * 2) * (0.44 + random() * 0.64);
    }
  }
  ctx.putImageData(sheetLight, 0, 0);
  g.globalCompositeOperation = 'screen';
  g.drawImage(deep, 0, 0, 1640, 940);
  for (let i = 0; i < 5700; i++) {
    const x = random() * field.width, y = random() * field.height, v = random();
    const r = 0.47 + 0.9 * v ** 12;
    const c = i % 5 ? [174, 213, 245] : paleGold;
    if (v > 0.982) glow(g, x, y, r * 6, c, 0.23);
    oval(g, x, y, r, r, tint(c, 0.1 + 0.71 * v ** 4));
  }
  return field;
}
function prepareSky() {
  if (galaxy) return;
  const random = rng(1173);
  const field = plates.field || starField(random);
  // Preserve the seeded particle positions after skipping field generation.
  if (plates.field) for (let i = 0; i < 820 * 470 + 5700 * 3; i++) random();
  // Precompute the distribution rather than rerolling particles between frames.
  const count = 22500, samples = new Float32Array(count * 6);
  const [, size, light, halo] = data;
  for (let i = 0; i < count; i++) {
    const k = i * 6, r = 0.014 + 0.94 * random() ** 1.07;
    const scatter = random() ** 3;
    const drift = (random() + random() + random() - 1.5);
    samples[k] = r;
    samples[k + 1] = armPhase(r) + (i % 2) * PI + drift * (0.26 + 2.94 * scatter)
      + 0.085 * sin(22 * r + i % 5);
    samples[k + 2] = (random() - 0.5) * (0.052 + scatter * 0.42) * sqrt(r);
    samples[k + 3] = 0.98 + 0.15 * random() + 0.37 * S(0.35, 0.01, r);
    samples[k + 4] = S(0.97, 0.49, r) * (0.61 + random() * 0.69) * (1 - 0.65 * scatter) *
      (0.42 + 1.85 * light[i] ** 2) * (0.5 + 0.77 * S(0.03, 0.23, r));
    samples[k + 5] = 0.93 + 2.74 * size[i] ** 5 + 1.12 * halo[i] ** 16;
  }
  const folds = new Float32Array(2800);
  for (let i = 0; i < folds.length; ++i) folds[i] = armPhase(0.17 + 0.72 * data[0][i + 36000]);
  galaxy = { field, samples, count, folds, gas: [plates.gas0 || starCloud(0), plates.gas1 || starCloud(1)] };
}
const mistBlue = [82, 201, 239], ashRose = [255, 103, 79];
function galaxyCenter(w, t) {
  return 567 - 36 * (1 - S(580, 1510, w)) + 5 * sin(t * 0.27);
}
function frontispiece(w, t, pull) {
  prepareSky();
  const g = view, { field, samples, count, gas, folds } = galaxy;
  const [a, b, c, d, e] = data;
  const bg = max(w * 1.05, 1580);
  g.drawImage(field, -bg * 0.5 + 0.016 * w * sin(t * 0.09), -20, bg, 1040);
  const narrow = 1 - S(580, 1510, w);
  const y0 = galaxyCenter(w, t);
  const radius = min(w * 0.83, 1620) * (1 + 0.023 * sin(t * 0.32)) * (1 - 0.53 * pull);
  const tilt = -0.169 - 0.212 * narrow + 0.038 * sin(t * 0.23);
  const height = 0.287 + 0.27 * narrow + 0.02 * cos(t * 0.19);
  const turn = 0.136 * t - 0.41 + 1.6 * pull;
  const co = cos(tilt), si = sin(tilt);
  splats.begin(w, 1000);
  drift(t, w, 0.83, pull);
  g.save();
  g.translate(0, y0);
  g.rotate(tilt);
  g.globalCompositeOperation = 'screen';
  glow(g, -radius * 0.28, 0, radius * 0.62, [18, 117, 152], 0.41, 0.32);
  glow(g, radius * 0.24, 0, radius * 0.5, [194, 45, 26], 0.4, 0.28);
  for (let n = 1; n >= 0; --n) {
    const R = radius * (n ? 1.13 : 1);
    g.save();
    g.scale(1, height * (n ? 1.32 : 1));
    g.rotate(n ? turn * 0.66 + 0.28 : turn);
    g.drawImage(gas[n], -R, -R, 2 * R, 2 * R);
    g.restore();
  }
  const core = min(300, radius * 0.32) * (1 + 0.085 * sin(1.37 * t));
  glow(g, 0, 0, core * 1.54, shellPink, 0.45, 0.42);
  glow(g, 0, 0, core, warm, 0.62, 0.29);
  glow(g, 0, 0, core * 0.6, ivory, 0.41, 0.085);
  glow(g, 0, 0, core * 1.73, paleGold, 0.47, 0.016);
  g.restore();
  const density = sqrt(min(1, w / 1440) / quality) * (1 - 0.32 * pull);
  for (let i = 0; i < count * quality; i++) {
    const k = 6 * i, r = samples[k];
    const theta = samples[k + 1] + turn + (samples[k + 3] - 1) * sin(t * 0.56 + r * 4);
    const cx = cos(theta), sy = sin(theta), depth = 1 + 0.16 * r * sy;
    const u = r * cx * radius * depth;
    const v = radius * (r * sy * height + samples[k + 2] * cos(t * 0.41 + 5 * a[i]));
    const x = co * u - si * v, y = y0 + si * u + co * v;
    const pulse = 0.68 + 0.32 * sin(1.83 * t + 34 * e[i]);
    const size = samples[k + 5] * density * depth;
    const power = samples[k + 4] * pulse;
    const colour = r < 0.115 || i % 5 === 0 ? ivory :
      i % 2 ? (i % 7 ? mistBlue : pearl) : (i % 3 ? warm : ashRose);
    const angle = tilt + Math.atan2(height * cx, -sy);
    dust(x, y, size * (1.21 + 1.8 * (1 - r)), size, angle, colour, power);
    if (i % 25 === 2) dust(x, y, 9 * size, 5 * size, angle, colour, 0.21 * power);
    if (i % 687 === 8) north(g, x, y, (4 + 15 * d[i]) * min(1.08, density), colour, 0.72 * power);
  }
  // A loose fold of champagne-gold threads glides over the leading wave.
  // It turns slowly so the far rim is still visible as the near lip rises.
  const roll = 0.36 * sin(0.47 * t);
  const lens = min(1, w / 1320) * (1 - 0.6 * pull);
  for (let i = 0; i < folds.length * quality; i++) {
    const k = i + 36000;
    const u = a[k], gold = i % 2;
    const q = 0.17 + 0.72 * u;
    const phi = folds[i] + turn + 0.19 + roll + (gold ? 0 : PI);
    const cx = cos(phi), sy = sin(phi);
    const pressure = 0.38 + 0.62 * cos(6.4 * u + 0.41 * t + 0.3 * b[k]) ** 2;
    const weave = (b[k] - 0.5) * (24 + 75 * sin(8 * u + roll) ** 2) + (c[k] - 0.5) * 16;
    const X = radius * q * cx;
    const Y = radius * q * height * sy + lens * (weave + 55 * sin(7 * u - 0.59 * t));
    const x = co * X - si * Y, y = y0 + si * X + co * Y;
    const r = (0.9 + 1.49 * d[k] ** 2) * density;
    const tiltAngle = tilt + Math.atan2(height * (sy + 3 * cx), cx - 3 * sy);
    const power = gate(u, 0, 0.19, 0.68, 1) * pressure * (0.53 + d[k]) *
      (0.47 + 0.53 * sin(2.1 * t + 8 * e[k]) ** 2);
    dust(x, y, r * (2.4 + 4.2 * e[k]), r, tiltAngle, gold ? paleGold : pearl, power);
    if (i % 23 === 3) dust(x, y, r * 11, r * 7, tiltAngle, gold ? warm : mistBlue, power * 0.18);
  }
  splats.flush();
  north(g, 0, y0, 37 + 6 * sin(1.39 * t), paleGold, 0.96, tilt * 0.44);
  glow(g, 0, 873, min(610, w * 0.49), [3, 8, 25], 0.68, 0.26);
  glow(g, 0, 228, min(900, w * 0.77), [4, 10, 25], 0.82, 0.3);
  glow(g, 0, 259, min(610, w * 0.6), [5, 11, 25], 0.45, 0.19);
}
