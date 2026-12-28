// Colour reaches the horizon one beat at a time. The light folds inward with the dial.
function midnightSky(w, t, pulse) {
  const left = TL.ZERO - t,
    r = TL.COUNTDOWN_SEC - left;
  const g = view,
    [a, b, c, d, e, f] = data;
  const scale = min(1, w / 1345);
  const live = gate(r, -0.16, 0.17, TL.COUNTDOWN_SEC - 0.73, TL.COUNTDOWN_SEC - 0.32);
  const pink = S(0.43, 1.94, r),
    red = S(2.26, 3.93, r),
    rush = S(1.4, 4.66, r);
  const vacuum = S(0.99, 0.42, left);
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = live;
  glow(g, 0, 596, min(916, w * 0.75), [53, 126, 167], 0.35 * (1 - pink), 0.48);
  glow(g, 0, 686, w * 0.72, [203, 78, 108], 0.38 * pink, 0.47);
  glow(g, 0, 679, w * 0.59, [226, 65, 38], red * 0.69, 0.28);
  glow(g, 0, 695, w * 0.5, [255, 188, 95], red * (0.63 + 0.18 * pulse), 0.02);
  glow(g, w * 0.29, 261, w * 0.33, [218, 98, 112], 0.12 * pink, 0.46);
  glow(g, -w * 0.26, 304, w * 0.44, [85, 166, 215], 0.15 * (1 - 0.63 * red), 0.32);
  for (let i = 0; i < 3020 * quality; i++) {
    const side = i % 2 ? 1 : -1,
      seed = 42200 + i;
    const u = (a[seed] + r * 0.091 * (0.6 + 0.52 * e[i]) + 0.027 * r * r) % 1;
    const alpha =
      gate(u, 0, 0.14, 0.63, 1) *
      live *
      (0.07 + 0.37 * rush) *
      (0.21 + 0.72 * (0.55 + 0.44 * sin(4 * (t - TL.LEAD) + b[i] * 27)));
    const x0 = side * w * (0.09 + 0.52 * (1 - u)),
      y0 = 626 - 361 * u + sin(u * 5.12 + c[seed] * 1.82) * 112 + 428 * (d[i] - 0.5);
    const x = x0 * (1 - vacuum),
      y = mix(y0, 417, vacuum);
    const theta = Math.atan2(y0 - 417, x0);
    const size = (1.12 + 3.41 * b[i] ** 5) * (1 + pulse * 0.32) * sqrt(scale);
    dust(x, y, size * (1.65 + 3.07 * rush + 7 * vacuum), size, theta, i % 6 ? warm : blush, alpha);
  }
  g.restore();
}

const roundDigits = {};
function lanternNumber(t, heart, pulse) {
  const [a, b, c, d, e, f, h] = data;
  const left = TL.ZERO - t;
  if (left <= TL.BREATH) return;
  const glyph = String(ceil(left)),
    points = shape(glyph);
  const last = ceil(left) < TL.COUNTDOWN_SEC ? shape(String(ceil(left) + 1)) : null;
  const crush = S(TL.BREATH + 0.29, TL.BREATH, left);
  const r = min(562, aspect * 769),
    size = r * (0.96 + 0.102 * pulse) * (1 - 0.96 * crush);
  countSparks(points, size, heart, pulse, left);
  const brush = S(-0.16, 0.71, heart);
  const g = view;
  g.save();
  g.translate(0, 417);
  g.scale(size / 500, size / 500);
  g.globalCompositeOperation = 'screen';
  const path = roundDigits[glyph] || (roundDigits[glyph] = new Path2D(countOutlines[glyph]));
  g.shadowColor = '#ffce84';
  g.shadowBlur = screenCanvas.height * 0.024;
  g.globalAlpha = 0.28 * (last ? S(0, 0.17, heart) : 1);
  const satin = g.createLinearGradient(-92, 102, 85, -110);
  satin.addColorStop(0, '#ef9e4b');
  satin.addColorStop(brush, '#fffad0');
  satin.addColorStop(1, '#ffcb72');
  g.fillStyle = satin;
  g.fill(path, 'evenodd');
  g.restore();
  for (let i = 0; i < 9090 * quality; i++) {
    const j = 3 * floor((a[i] * points.length) / 3);
    let x = points[j] * size,
      y = points[j + 1] * size;
    const transit = last ? 1 - S(0, 0.115 + 0.068 * f[i], heart) : 0;
    const swing = sin(PI * transit);
    if (transit > 0) {
      const k = floor((a[i] * last.length) / 3) * 3;
      x = mix(x, last[k] * r * 0.96, transit) + swing * r * 0.17 * (b[i] - 0.5);
      y = mix(y, last[k + 1] * r * 0.96, transit) + swing * r * 0.12 * (d[i] - 0.5);
    }
    const shine = 1 - S(0, 93, abs(x - y * 0.5 - 655 * (brush - 0.5)));
    const rad = (1.96 + b[i] ** 2 * 3.68) / sqrt(quality);
    const lum =
      (0.45 + 1.22 * c[i]) *
      (0.72 + 0.28 * sin(6 * (t - TL.LEAD) + 23 * e[i])) *
      (1 - 0.32 * swing) *
      (glyph === '1' ? 0.85 : 1);
    const color = i % 4 === 0 ? honey : i % 9 === 0 ? beatInks[TL.COUNTDOWN_SEC - ceil(left)] : ivory;
    dust(
      x,
      417 + y,
      rad * (1 + 1.98 * swing),
      rad,
      1.43 + TAU * h[i],
      color,
      lum * (0.88 + 0.73 * shine),
    );
    if (i % 23 === 0) dust(x, 417 + y, rad * 7, rad * 5, 0.17, warm, lum * (0.11 + 0.19 * shine));
  }
}

// Every second a fresh wave leaves the actual glyph, retaining its local silhouette.
function countSparks(points, size, heart, pulse, left) {
  const [a, b, c, d, e, f, h, j] = data;
  const pulseIndex = ceil(left);
  const beat = left < 1 ? clamp(heart / (1 - TL.BREATH)) : heart;
  const weight = 1 - S(TL.BREATH + 0.22, TL.BREATH, left);
  for (let i = 0; i < 2260 * quality; i++) {
    const n = i + 44700 + pulseIndex * 2317;
    const at = 3 * floor((points.length / 3) * a[n]);
    const start = 0.43 * b[n] ** 2,
      life = 0.32 + 0.56 * c[n];
    const u = (beat - start) / life;
    if (u <= 0 || u >= 1) continue;
    const px = points[at],
      py = points[at + 1];
    const angle = Math.atan2(py, px) + 2.38 * (d[n] - 0.5);
    const v = 1 - (1 - u) ** 2;
    const dist = size * (0.031 + 0.39 * e[n]) * (v + 0.1 * pulse);
    const x = px * size + dist * cos(angle) + 9 * sin(6.28 * f[n] + u * 5);
    const y = 417 + py * size + dist * sin(angle) + 45 * u * u;
    const light = gate(u, 0, 0.12, 0.39, 1) * weight * (0.43 + 0.81 * h[n]) * (1 - S(0.85, 1, beat));
    const radius = (1.25 + 2.78 * j[n] ** 3) / sqrt(quality);
    const color = i % 3 === 0 ? beatInks[TL.COUNTDOWN_SEC - pulseIndex] : i % 2 === 0 ? ivory : apricot;
    dust(x, y, radius * (1 + 2.7 * (1 - v)), radius, angle, color, light);
    if (i % 13 === 0) dust(x, y, radius * 6, radius * 5, angle, color, 0.22 * light);
  }
}
