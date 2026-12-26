// The visual and audio cues share salvos.json.
// Cinnabar peony, willow, moon silver, rose, and blue-green brocade.
const powders = [
  [226, 51, 41],
  [255, 159, 51],
  [128, 201, 255],
  [249, 64, 128],
  [41, 221, 182],
  [157, 101, 248],
  [72, 135, 246],
  [239, 88, 174],
  [168, 219, 81],
];
const coals = [
  [255, 168, 78],
  [255, 224, 137],
  [182, 238, 255],
  [255, 150, 116],
  [118, 239, 204],
  [243, 161, 252],
  [90, 226, 252],
  [253, 183, 235],
  [255, 221, 93],
];
// Approximate a spherical shell with a golden-angle distribution. A time
// sample of each trajectory is also the origin of the fine falling ash.
function breakShell(x, y, r, age, type, key, alpha, life, small = false, rank = 0) {
  if (age < 0 || age >= life || alpha < 0.009) return;
  const [a, b, c, d, e, f, h, l] = data;
  const willow = type === 1;
  const z = min(1.1, sqrt(r / 192));
  const seed = (key * 419 + lightSeed) % 56000;
  const count = small
    ? 24
    : rank === 2
      ? 39
      : rank === 1
        ? 74
        : floor((78 + r * 0.32) * (willow ? 1.14 : 1));
  const n = ceil(count * sqrt(quality));
  const sections = small ? 3 : rank === 2 ? 4 : rank === 1 ? 6 : quality < 0.62 ? 7 : 12;
  const powder = powders[type],
    gold = coals[type];
  const u = age / life,
    pop = (1 - S(0, 0.32, u)) * alpha;
  const g = view;
  if (!small) {
    // The flash lights the smoke first, then the individual embers persist.
    glow(g, x, y, r * (0.8 + u), powder, alpha * (0.27 * (1 - u) ** 1.6 + 0.23 * pop), 0.91);
    glow(g, x, y, r * 0.44, gold, 0.65 * pop);
    if (u < 0.23) north(g, x, y, z * 42, ivory, pop, 0.13);
  } else if (pop > 0.01) dust(x, y, 42 * z, 42 * z, 0, gold, 0.96 * pop);
  const reach = willow ? 4.2 : 5.6;
  const silver = type === 2,
    palm = type === 4;
  const windward = seed % 2 ? 1 : -1;
  const weight = small ? 1.17 : 1.64;
  for (let i = 0; i < n; i++) {
    const j = seed + i;
    const span = (willow ? 0.71 : 0.54) + (willow ? 0.29 : 0.46) * d[j],
      p = u / span;
    if (p >= 1) continue;
    const inner = i % 5 === 1;
    const theta =
      palm && !inner
        ? ((i % 12) * TAU) / 12 + 0.115 * (c[j] - 0.5) + TAU * e[seed]
        : i * GOLD + 6.28 * e[seed] + 0.086 * (c[j] - 0.5);
    const depth = (2 * (i + 0.5)) / n - 1;
    const rad =
      r *
      (silver && !inner ? 0.98 : sqrt(1 - depth * depth)) *
      (inner ? 0.54 : 0.94) *
      (silver ? 0.94 + 0.1 * b[j] : 0.85 + 0.32 * b[j]);
    const vx = cos(theta) * rad,
      vy = sin(theta) * rad * 0.97;
    const gravity = r * (willow ? 1.53 : palm ? 0.92 : 0.67) * (0.64 + 0.65 * f[j]);
    const hue = inner ? gold : powder;
    const wind = 0.091 + 0.078 * l[j];
    const bright = alpha * weight * (0.43 + 0.77 * a[j]) * S(1, 0.55, p);
    const fall = willow ? 0.362 : palm ? 0.244 : 0.169;
    const trail = min(u, fall * (0.56 + 0.92 * h[j]));
    let prevX = 0,
      prevY = 0;
    for (let k = 0; k <= sections; k++) {
      const back = k / sections;
      const time = u - trail * back;
      const boom = 1 - exp(-reach * time);
      const X = x + vx * boom + r * wind * time * time * windward;
      const Y = y + vy * boom + gravity * time * time;
      if (k === 0) {
        const s = ((small ? 1.36 : 1.21 + 1.17 * z) * (1 + 0.7 * b[j])) / sqrt(quality);
        const flicker = 0.69 + 0.31 * cos(26 * age + a[j] * 49);
        const light = bright * (0.72 + flicker) * 1.32;
        dust(X, Y, s * 1.26, s, theta, inner || i % 12 === 0 ? ivory : powder, light);
        if (!small) dust(X, Y, s * 5.7, s * 4.65, theta, hue, light * (small ? 0.24 : 0.27));
      } else {
        const dx = prevX - X,
          dy = prevY - Y;
        const q = 1 - back * 0.93;
        const ix = j + 343 * k;
        const shine = bright * q * (willow ? 0.92 : 0.66) * (0.5 + 0.77 * d[ix]);
        const t = Math.atan2(dy, dx);
        const length = sqrt(dx * dx + dy * dy);
        const thick = (small ? 1.05 : 1.82 * (0.82 + 0.68 * e[j])) / sqrt(quality);
        dust(
          (prevX + X) * 0.5,
          (prevY + Y) * 0.5,
          1.45 + length * 1.06,
          thick,
          t,
          k > sections * 0.7 ? gold : hue,
          shine,
        );
        if (!small && c[ix] > 0.48) {
          const spark = thick * (0.67 + 1.4 * f[ix]);
          dust(
            X + back * (b[ix] - 0.5) * 9,
            Y + back * back * 19 * h[ix],
            spark * 1.5,
            spark,
            t,
            gold,
            shine * 1.65,
          );
          if (willow && h[ix] > 0.55)
            dust(
              X + 22 * (c[ix] - 0.5),
              Y + 111 * f[ix] * time + 7,
              spark * 0.81,
              spark * 1.32,
              t,
              ivory,
              bright * (0.46 + 0.38 * cos(age * 12 + 128 * f[ix])),
            );
        }
      }
      prevX = X;
      prevY = Y;
    }
  }
}
// Each figure is an ensemble of tiny, overlapping fireworks. Burst centres
// follow the writing, but no glyph fill, contour or background stroke is drawn.
const yearCentres = [-394, -129, 136, 393];
function fireYear(w, dt) {
  const { first, formed, hold, fade } = TL.FIRE;
  const release = formed + hold;
  if (dt < first || dt >= release + fade) return;
  const z = min(1.055, w / 1265),
    y0 = 402;
  const [a, b, c, d, e, f, h, l] = data;
  const density = sqrt(quality) * min(1, 0.48 + 0.74 * z);
  const count = floor(1860 * density),
    width = sqrt(z / density);
  const g = view;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (let m = 0; m < 4; m++) {
    const path = goldTraces[m],
      x0 = yearCentres[m] * z;
    const time = first + ((formed - first - 0.89) * m) / 3;
    if (dt < time) continue;
    const mines = m === 3 ? 6 : 9;
    for (let k = 0; k < mines; k++) {
      const index = 20013 + 127 * m + k;
      const origin = path[floor((320 * (k + 0.5)) / mines)];
      const x = x0 + origin[0] * z,
        y = y0 + origin[1] * z;
      const burst = time + 0.38 * (k / mines) + 0.064 * b[index];
      const period = 1.21 + 0.35 * a[index];
      const rep = max(0, floor((dt - burst) / period));
      const start = burst + period * rep;
      const light = (rep ? 0.67 : 1.03) * S(release + 0.38, release - 0.48, start);
      if (light)
        breakShell(
          x,
          y,
          z * (rep ? 54 : 79) * (1 + c[index] * 0.6),
          dt - start,
          k % 3 === 0 ? 0 : 1,
          index + rep,
          light,
          rep ? 0.66 : 0.84,
          true,
        );
    }
    for (let i = 0; i < count; i++) {
      const j = 2000 + 2001 * m + i;
      const q = a[j],
        slot = floor(q * mines);
      const origin = path[floor((320 * (slot + 0.5)) / mines)];
      const hit = time + 0.38 * (slot / mines) + 0.064 * b[20013 + 127 * m + slot];
      const age = dt - hit;
      if (age < 0) continue;
      const settle = S(0, 0.26 + 0.21 * d[j], age);
      const loose = S(release + fade * 0.3 * c[j], release + fade * (0.62 + 0.38 * h[j]), dt);
      if (loose >= 1) continue;
      const line = path[floor(320 * q)];
      const angle = TAU * h[j];
      const spray = (0.54 + 0.49 * b[j]) * (9 + line[2] * 0.72 + 52 * f[j] ** 6);
      const step = (2 * e[j] - 1) * spray;
      const shimmer = sin(3 * age + c[j] * TAU);
      const dx = line[0] + step * line[3] + 3.1 * shimmer;
      const dy = line[1] + step * line[4] + 3.7 * cos(2 * age + l[j] * TAU);
      const flight = sin(settle * PI) * (13 + 54 * f[j]);
      const wind = loose * (32 + 192 * d[j]);
      const x = x0 + z * (mix(origin[0], dx, settle) + cos(angle) * (flight + wind) + loose * 68);
      const y =
        y0 + z * (mix(origin[1], dy, settle) + sin(angle) * (flight + wind) + loose * loose * 134);
      const twinkle = (0.5 + 0.5 * cos(8.4 * age + TAU * l[j])) ** 3;
      const s = width * (1.65 + 3.06 * b[j] ** 3 + 1.06 * twinkle);
      const power =
        S(0, 0.12, age) * (0.47 + 1.23 * twinkle + 0.5 * d[j]) * (1 - loose) * (0.94 - 0.51 * f[j] ** 5);
      const ink = i % 5 === 0 ? ivory : i % 4 === 0 ? nectar : i % 9 === 0 ? blush : warm;
      dust(x, y, s * (1.07 + 1.12 * loose + 1.7 * (1 - settle)), s, angle, ink, power);
      if (i % 9 === 0) dust(x, y, s * 6, s * 4, angle, nectar, 0.17 * power);
      if (i % 174 === 5 && twinkle > 0.58) north(g, x, y, 12 * width, ivory, 0.55 * twinkle * power);
    }
  }
  g.restore();
}
