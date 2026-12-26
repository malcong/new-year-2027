// Sample the embedded Ma Shan Zheng brush typeface once. The fitted mask is used only as a
// pigment reservoir. Each frame moves separate embers along the strokes.
const festivalWords = '新年快乐',
  glyphClouds = [];
const goldInk = [255, 180, 61],
  redInk = [229, 68, 38],
  fineGold = [255, 227, 156];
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
  const elapsed = dt - (formed + hold + fade - 0.18);
  if (elapsed <= 0) return;
  const [a, b, c, d, e, f, h, l] = data;
  const size = greetingSize(w);
  const lens = size / 262;
  const density = (0.46 + 0.54 * lens) * quality;
  const count = floor(5940 * density);
  const thick = lens ** 0.72 / sqrt(density);
  const g = view;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (let m = 0; m < 4; m++) {
    const age = elapsed - m * 0.38;
    if (age <= 0) continue;
    const samples = glyphClouds[m];
    const cx = (m - 1.5) * 1.07 * size,
      cy = 413 + 11 * sin(m * 2.4);
    const arrive = S(0, 0.82, age);
    glow(g, cx, cy, size * 0.86, redInk, 0.42 * arrive, 0.86);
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
      const free = (1 - s) * size * (0.29 + 0.52 * c[j]);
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
      const sweep = (0.5 + 0.5 * cos(age * 2.13 - 1.43 * m - x * 2.91 + y * 3.25)) ** 6;
      const radius = thick * (1.59 + 2.06 * b[j] ** 2 + 0.77 * volt + 0.31 * edge);
      const color =
        volt > 0.81 || sweep > 0.81
          ? ivory
          : y > -0.12 + 0.31 * h[j]
            ? i % 2
              ? goldInk
              : redInk
            : i % 5
              ? fineGold
              : goldInk;
      const gain =
        s * (0.46 + 0.58 * c[j] + 0.68 * volt + 0.45 * sweep) * (0.78 + 0.22 * edge) * (1 - 0.37 * ember);
      if (s < 0.98 && i % 5 === 0) dust(X, Y, 15 * lens, 6 * lens, -0.31, nectar, gain * 0.92);
      dust(X, Y, radius * (1.25 + 1.18 * (1 - s)), radius, theta, color, gain);
      if (i % 11 === 1) dust(X, Y, radius * 6, radius * 4, theta, redInk, 0.24 * gain);
      if (i % 193 === 0 && volt > 0.65) north(g, X, Y, 17 * lens, ivory, (volt - 0.65) * 1.5 * gain);
    }
  }
  g.restore();
}
