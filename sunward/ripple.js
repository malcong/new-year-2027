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
  const retract = S(hit + 0.41, 13.52, clock);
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
      (1 - S(12.8, 13.8, clock)) *
      gate(phase, 0, 0.12, 1.01, 1.1) *
      (0.3 + 1.15 * c[i]) *
      (0.72 + 0.28 * sin(age * 3.56 + e[i] * 23));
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
