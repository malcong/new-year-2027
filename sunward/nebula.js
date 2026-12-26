// A tilted disk of mineral dust. Two porous gas layers rotate at different
// speeds. The brighter grains share their spiral, but move in depth as well.
let galaxy;
function armPhase(r) {
  return 3.82 * Math.log(1 + r * 3.8) - 4.83;
}
function starCloud(layer) {
  const size = layer ? 680 : 1100;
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
      const grain = filament(30 * x + wind + 1.1 * cloud, 30 * y + 4 * wind);
      const lane = sin(phi + 0.77 * wind + 0.21 * (cloud - 0.5) + 0.1 * sin(u * 6));
      const fine = exp(-abs(lane + 0.15 - 0.23 * grain) * 23);
      const arm = exp(-lane * lane * (4.6 + 7 * r));
      const shadow = 1 - 0.86 * exp(-((lane + 0.22) ** 2) * 74);
      const knots = (0.24 + 1.62 * cloud ** 2) * (0.18 + 1.76 * grain ** 1.8);
      const fringe = S(1, 0.46, r + wind * 0.23);
      const radiance = fringe * (0.23 + 0.77 * S(1, 0.05, r)) * shadow *
        (0.16 + 1.83 * arm + 1.38 * fine) * knots * (0.7 + random() * 0.55);
      const amber = clamp(0.47 + 0.54 * cos(phi + 0.36) + 0.95 * S(0.31, 0.02, r) + wind);
      const heat = S(0.19, 0, r);
      out[ptr] = 42 + 202 * amber + 35 * heat;
      out[ptr + 1] = 154 - 81 * amber + 97 * heat + 31 * grain;
      out[ptr + 2] = 209 - 155 * amber + 66 * heat;
      out[ptr + 3] = 255 * clamp(radiance * (layer ? 0.29 : 0.71));
    }
  }
  g.putImageData(pixels, 0, 0);
  return plate;
}
function prepareSky() {
  if (galaxy) return;
  const field = sheet(1640, 940), g = field.getContext('2d'), random = rng(1173);
  g.fillStyle = grad(g, 0, 940, ['#04091b', '#09182b', '#0c2035', '#050c20', '#030819']);
  g.fillRect(0, 0, field.width, field.height);
  glow(g, 390, 518, 770, [20, 76, 109], 0.39, 0.72);
  glow(g, 1191, 388, 623, [130, 45, 58], 0.34, 0.74);
  for (let i = 0; i < 5700; i++) {
    const x = random() * field.width, y = random() * field.height, v = random();
    const r = 0.47 + 0.9 * v ** 12;
    const c = i % 5 ? [174, 213, 245] : paleGold;
    if (v > 0.982) glow(g, x, y, r * 6, c, 0.23);
    oval(g, x, y, r, r, tint(c, 0.1 + 0.71 * v ** 4));
  }
  // Precompute the distribution rather than rerolling particles between frames.
  const count = 22500, samples = new Float32Array(count * 5);
  for (let i = 0; i < count; i++) {
    const k = i * 5, r = 0.012 + 0.94 * random() ** 1.24;
    const scatter = random() ** 3;
    const drift = (random() + random() + random() - 1.5);
    samples[k] = r;
    samples[k + 1] = armPhase(r) + (i % 2) * PI + drift * (0.32 + 2.94 * scatter)
      + 0.106 * sin(22 * r + i % 5);
    samples[k + 2] = (random() - 0.5) * (0.056 + scatter * 0.48) * sqrt(r);
    samples[k + 3] = 0.98 + 0.15 * random() + 0.37 * S(0.35, 0.01, r);
    samples[k + 4] = S(0.97, 0.49, r) * (0.61 + random() * 0.69) * (1 - 0.65 * scatter);
  }
  galaxy = { field, samples, count, gas: [starCloud(0), starCloud(1)] };
}
const mistBlue = [113, 211, 224], ashRose = [240, 87, 74];
function galaxyCenter(w, t) {
  return 554 - 22 * (1 - S(580, 1510, w)) + 5 * sin(t * 0.27);
}
function frontispiece(w, t, pull) {
  prepareSky();
  const g = view, { field, samples, count, gas } = galaxy;
  const [a, b, c, d, e] = data;
  const bg = max(w * 1.05, 1580);
  g.drawImage(field, -bg * 0.5 + 0.016 * w * sin(t * 0.09), -20, bg, 1040);
  const narrow = 1 - S(580, 1510, w);
  const y0 = galaxyCenter(w, t);
  const radius = min(w * 0.77, 1440) * (1 + 0.023 * sin(t * 0.32)) * (1 - 0.53 * pull);
  const tilt = -0.192 - 0.18 * narrow + 0.038 * sin(t * 0.23);
  const height = 0.296 + 0.23 * narrow + 0.02 * cos(t * 0.19);
  const turn = 0.145 * t - 0.38 + 1.6 * pull;
  const co = cos(tilt), si = sin(tilt);
  splats.begin(w, 1000);
  drift(t, w, 0.83, pull);
  g.save();
  g.translate(0, y0);
  g.rotate(tilt);
  g.globalCompositeOperation = 'screen';
  glow(g, -radius * 0.28, 0, radius * 0.62, [18, 117, 152], 0.41, 0.32);
  glow(g, radius * 0.24, 0, radius * 0.5, [191, 48, 30], 0.37, 0.28);
  for (let n = 1; n >= 0; --n) {
    const R = radius * (n ? 1.13 : 1);
    g.save();
    g.scale(1, height * (n ? 1.42 : 1));
    g.rotate(n ? turn * 0.66 + 0.28 : turn);
    g.drawImage(gas[n], -R, -R, 2 * R, 2 * R);
    g.restore();
  }
  const core = min(300, radius * 0.32) * (1 + 0.085 * sin(1.37 * t));
  glow(g, 0, 0, core * 1.54, shellPink, 0.36, 0.39);
  glow(g, 0, 0, core, warm, 0.53, 0.29);
  glow(g, 0, 0, core * 0.78, ivory, 0.69, 0.1);
  g.restore();
  const density = sqrt(min(1, w / 1440)) / sqrt(quality);
  for (let i = 0; i < count * quality; i++) {
    const k = 5 * i, r = samples[k];
    const theta = samples[k + 1] + turn + (samples[k + 3] - 1) * sin(t * 0.56 + r * 4);
    const cx = cos(theta), sy = sin(theta), depth = 1 + 0.16 * r * sy;
    const u = r * cx * radius * depth;
    const v = radius * (r * sy * height + samples[k + 2] * cos(t * 0.41 + 5 * a[i]));
    const x = co * u - si * v, y = y0 + si * u + co * v;
    const pulse = 0.72 + 0.28 * sin(2.33 * t + 34 * e[i]);
    let size = (0.93 + 2.74 * b[i] ** 5 + 1.12 * d[i] ** 16) * density * depth;
    const power = samples[k + 4] * pulse * (0.42 + 1.55 * c[i] ** 2);
    const colour = r < 0.115 || i % 5 === 0 ? ivory : i % 2 ? (i % 7 ? mistBlue : pearl) : (i % 3 ? warm : ashRose);
    const angle = tilt + Math.atan2(height * cx, -sy);
    dust(x, y, size * (1.23 + 2.08 * (1 - r)), size, angle, colour, power);
    if (i % 25 === 2) dust(x, y, 9 * size, 5 * size, angle, colour, 0.21 * power);
    if (i % 1097 === 8) north(g, x, y, (4 + 12 * d[i]) * density, colour, 0.84 * power);
  }
  splats.flush();
  north(g, 0, y0, 27 + 4 * sin(1.39 * t), paleGold, 0.96, tilt * 0.44);
  glow(g, 0, 228, min(851, w * 0.68), [4, 10, 25], 0.78, 0.28);
}
