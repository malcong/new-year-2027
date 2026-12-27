// Pearl-like ballistic droplets fan out, hang briefly, then are pulled into
// the exact same sampled sites as the 5. No state is advanced frame by frame.
function waterCrown(w, clock) {
  const hit = TL.LEAP[2],
    age = clock - hit;
  if (age < -0.05) return;
  const g = view,
    [a, b, c, d, e, f, h, l] = data,
    shape5 = shape('5');
  const z = min(1, w / 1370);
  const pressure = gate(age, -0.05, 0.08, 0.16, 0.67);
  const time = 1 - Math.exp(-max(0, age) * 3.4);
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(g, 0, 651, min(w * 0.61, 777), [218, 106, 31], 0.46 * gate(age, -0.02, 0.16, 0.9, 1.98), 0.49);
  glow(g, 0, 711, min(525, w * 0.73), [255, 236, 171], 0.71 * pressure, 0.23);
  glint(g, 0, 714, 328, honey, pressure, 2.21);
  const retract = S(hit + 0.83, 14, clock);
  const cap = min(562, aspect * 769) * 1.062;
  const span = min(783, w * 0.51);
  const layers = quality < 0.6 ? 23 : 49;
  if (retract < 0.94) {
    // Uneven ridges of the hollow water sheet. An outer, faster lip breaks up first.
    for (let i = 0; i < layers; i++) {
      const j = 4522 + i,
        side = i % 2 ? 1 : -1;
      const u = clamp((age - 0.124 * c[j]) * 1.78);
      if (!u) continue;
      const height = 95 + 292 * d[j],
        flight = span * (0.14 + 0.85 * b[j]);
      const x = side * flight * u ** 0.84 * (1 - 0.63 * retract);
      const y = 731 - u * (height * (2 - u) - 79 * u) + 53 * retract;
      const alpha = gate(age, 0, 0.15, 0.68, 1.48) * (0.25 + 0.53 * f[j]) * (1 - u * 0.54);
      const grad = g.createLinearGradient(0, 731, x, y);
      grad.addColorStop(0, '#ff90321a');
      grad.addColorStop(0.6, '#ffd790ad');
      grad.addColorStop(1, '#fff1c134');
      g.strokeStyle = grad;
      for (let p = 0; p < 3; p++) {
        g.globalAlpha = alpha * (p === 0 ? 0.31 : 0.6);
        g.lineWidth = p === 0 ? 11 : 1.62;
        g.beginPath();
        g.moveTo(side * 20, 732);
        g.quadraticCurveTo(x * 0.4 + side * p * 7, y - height * 0.32 * u, x + p * 6, y);
        g.stroke();
      }
    }
  }
  g.globalAlpha = 1;
  const gather = gate(age, 0.6, 1.01, 1.39, 1.88);
  if (gather) glint(g, 0, 451, 110, paleGold, 0.57 * gather, 1.86);
  const count = 9090;
  for (let i = 0; i < count * quality; i++) {
    const idx = floor(a[i] * (shape5.length / 3)) * 3;
    const x5 = shape5[idx] * cap,
      y5 = 417 + shape5[idx + 1] * cap;
    const phase = clamp((age - 0.135 * c[i]) / (0.86 + 0.27 * h[i]));
    if (phase <= 0) continue;
    const hang = 1 - (1 - phase) ** 2.26;
    const side = i % 2 ? -1 : 1,
      throwX = span * (0.014 + 1.034 * h[i]);
    const height = (162 + 425 * (1 - h[i] * 0.39)) * pow(d[i], 0.51);
    const tip = sin(PI * phase);
    const rise = S(12.92 + 0.39 * f[i], 13.88 + 0.12 * e[i], clock);
    const twist = sin(PI * rise),
      drift = 12 * sin(age * 3 + 31 * e[i]);
    const xi = (side * throwX * (0.56 + 0.54 * c[i]) + z * 99 * (b[i] - 0.5)) * hang;
    const yi =
      730 - height * (2 * hang - hang * hang) + 33 * time * time + drift * hang + 64 * tip * (b[i] - 0.5);
    let x = mix(xi, x5, rise) + z * twist * (139 * sin(l[i] * TAU + rise * 4.8) - 74 * side);
    let y = mix(yi, y5, rise) + twist * (83 * cos(h[i] * 16 + rise * 3) - 118);
    const scale = (1.96 + b[i] ** 2 * 3.68) / sqrt(quality);
    const r = scale * (1 - 0.45 * (1 - rise)) + 0.44 * tip;
    const lum =
      gate(phase, 0, 0.12, 1.01, 1.1) * (0.3 + 1.15 * c[i]) * (0.72 + 0.28 * sin(age * 3.56 + e[i] * 23));
    const angle = Math.atan2(-height * (1 - hang) + twist * 78, side * throwX * 0.58);
    const pigment = i % 5 ? ivory : honey;
    dust(x, y, r * (1 + 2.89 * (1 - hang) + twist), r, angle, pigment, lum * (0.67 + 0.37 * rise));
    if (i % 30 === 0) dust(x, y, r * 8, r * 6, angle, apricot, lum * 0.15);
    if (i % 103 === 0 && rise < 0.94) {
      const R = (3.12 + 10 * h[i] ** 6) * sqrt(z) * (1 - rise) * S(0.11, 0.65, phase);
      if (R < 0.65) continue;
      const light = clamp(lum * 0.91);
      glow(g, x, y, R * 3.2, warm, light * 0.38);
      ring(g, x, y, R, 0.91 * R, tint(apricot, 0.81 * light), max(0.71, 0.17 * R), 0.42, 5.71);
      oval(g, x - 0.43 * R, y - 0.43 * R, 0.39 * R, 0.23 * R, tint(ivory, 0.95 * light), -0.71);
      if (i % 309 === 0) north(g, x, y, 17, honey, 0.52 * light, 0.09);
    }
  }
  g.restore();
}
// Colour reaches the horizon one beat at a time. Air flows inward with no dial.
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
