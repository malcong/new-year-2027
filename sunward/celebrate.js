// The visual and audio cues share salvos.json. Each mineral has a cooler
// outer flame and a warmer incandescent centre.
const powders = [
  [224, 34, 17], [255, 157, 43], [151, 206, 248],
  [232, 32, 57], [30, 193, 160], [153, 106, 235],
  [61, 139, 221], [241, 86, 153], [93, 192, 137],
];
const coals = [
  [255, 167, 65], [255, 214, 128], [192, 238, 255],
  [255, 164, 97], [130, 237, 204], [245, 154, 219],
  [144, 223, 248], [255, 173, 207], [255, 215, 107],
];

// Delayed ignition of a second mineral at the outer ends of the stars.
const tips = [
  [237, 52, 31], [244, 93, 31], [99, 174, 231],
  [234, 72, 94], [255, 197, 83], [136, 201, 255],
  [85, 222, 195], [237, 137, 223], [193, 230, 111],
];
// Evaluate every star from its launch time. A shutter samples a short
// section of its trajectory so a low frame rate still shows continuous arcs.
function breakShell(x, y, r, age, type, key, alpha, life, small = false, rank = 0) {
  if (age < 0 || age >= life || alpha < 0.009) return;
  const [a, b, c, d, e, f, h, l] = data;
  const willow = type === 1, palm = type === 4, silver = type === 2;
  const seed = (key * 419 + lightSeed) % 56000;
  const hero = !small && rank === 0 && r > 84;
  const peony = hero && (type === 0 || type === 3 || type === 7);
  const fan = hero && (palm || type === 6);
  const gilded = hero && willow;
  const z = min(1.12, sqrt(r / 192)), fidelity = sqrt(quality) * (quality < 0.38 ? 0.85 : 1);
  const count = small ? 22 : rank === 2 ? 33 : rank === 1 ? 61 :
    floor((69 + r * 0.39) * (willow ? 1.08 : 1));
  const n = ceil(count * fidelity * (peony ? 1.19 : 1));
  const sections = quality < 0.38 ? (small || rank === 2 ? 2 : rank === 1 ? 3 : 5)
    : small ? 3 : rank === 2 ? 3 : rank === 1 ? 5 : quality < 0.62 ? 7 : 11;
  const powder = powders[type], gold = coals[type], tip = tips[type];
  const u = age / life, pop = S(0.19, 0, u) * alpha;
  const g = view;
  if (!small) {
    const aura = alpha * (0.22 * (1 - u) ** 2 + 0.18 * pop);
    glow(g, x, y, r * (0.8 + u), powder, aura, 0.9);
    if (pop > 0.015) {
      dust(x, y, r * 0.48, r * 0.39, 0, gold, pop * 0.62);
      dust(x, y, r * 0.24, r * 0.12, 0, ivory, pop * 1.2);
      if (hero) north(g, x, y, 25 * z, ivory, pop, 0.12);
    }
  } else if (pop > 0.01) dust(x, y, 34 * z, 34 * z, 0, gold, pop * 0.82);
  const wind = r * (0.064 + 0.076 * h[seed]);
  const pitch = TAU * e[seed];
  const families = 9 + floor(4 * c[seed]);
  const petals = 6 + floor(3 * a[seed]);
  const breathe = gate(u, 0.17, 0.45, 0.62, 0.94);
  const reach = willow ? 4.1 : palm ? 4.8 : 5.9;
  const linger = willow ? 0.55 : palm ? 0.31 : hero ? 0.265 : 0.187;
  const width = (small ? 0.94 : 0.84 + 0.28 * z) / sqrt(quality);
  const gain = alpha * (small ? 1.12 : gilded ? 1.56 : hero ? 1.78 : 1.35) *
    (hero ? 0.58 + 0.42 * S(0, 0.16, u) : 1);
  for (let i = 0; i < n; i++) {
    const j = seed + i;
    const span = willow ? 0.76 + 0.24 * d[j] : 0.57 + 0.43 * d[j];
    const p = u / span;
    if (p >= 1) continue;
    const inner = i % 5 === 1;
    const middle = peony && i % 5 === 2;
    // The two peony shells are staggered by half a petal. Fans lift in
    // diverging sprays. A lower necklace of embers completes the arc.
    const theta = fan && !inner
      ? -PI * 0.5 + ((i % families) / (families - 1) - 0.5) * 4.08 +
        (c[j] - 0.5) * 0.18 + 0.33 * (e[seed] - 0.5)
      : palm && !inner
      ? ((i % families) * TAU) / families + 0.12 * (c[j] - 0.5) + pitch
      : i * GOLD + pitch + 0.078 * (c[j] - 0.5);
    const front = 2 * l[j] - 1;
    const perspective = 1 + 0.135 * front;
    const plane = silver || palm ? 0.32 : 0.95;
    const floret = peony ? cos(petals * (theta - pitch)) : 0;
    const rad = r * (peony
      ? (inner ? 0.34 : middle ? 0.59 - 0.094 * floret : 0.961 + 0.167 * floret) *
        (0.957 + 0.086 * b[j]) * (1 + 0.064 * front)
      : sqrt(1 - plane * front * front) * perspective *
        (inner ? 0.46 : 1.03) * (0.876 + 0.224 * b[j]));
    const vx = cos(theta) * rad, vy = sin(theta) * rad * 0.965;
    const gravity = r * (gilded ? 1.68 : willow ? 1.44 : fan ? 1.14 : 0.68) *
      (0.66 + 0.61 * f[j]);
    // A fanned star bends under drag, a willow straightens as it drops.
    const curl = fan ? r * (c[j] - 0.5) * 0.68 : 0;
    const late = u > 0.31 + 0.19 * b[j];
    // A second colour opens at the tips after the initial gold flash.
    const hotTip = !small && !inner && willow;
    const hue = inner ? gold : middle ? gold : powder;
    const bright = gain * (0.48 + 0.64 * a[j]) * (1 + 0.33 * front) * S(1, 0.49, p);
    const trail = min(u * 0.92, linger * (0.73 + 0.74 * h[j]));
    const thick = width * (1.23 + 0.88 * e[j]) * perspective;
    // Multiplicative recurrence tabulates drag with two exponentials per
    // trajectory, independent of the number of samples along the tail.
    const step = trail / sections, ratio = exp(reach * step);
    let drag = exp(-reach * u), prevX = 0, prevY = 0;
    for (let k = 0; k <= sections; k++, drag *= ratio) {
      const time = u - step * k;
      const X = x + vx * (1 - drag) + wind * time * time + curl * time * (1 - time);
      const Y = y + vy * (1 - drag) + gravity * time * time;
      // Leave a gap of dark air above the water. Late willow tips lose
      // their heat first, while their earlier, higher sparks remain visible.
      const heat = Y < 580 ? 1 : S(715, 580, Y);
      if (!k) {
        const s = width * (small ? 1.37 : 1.41 + 1.05 * z) * (0.85 + 0.53 * b[j]);
        const flicker = cos((17 + 13 * e[j]) * age + a[j] * 49);
        const light = bright * heat * (1.64 + 0.61 * flicker);
        const head = inner || i % 11 === 0 ? ivory :
          hotTip && p < 0.17 + 0.12 * f[j] ? gold : late && !small ? tip : hue;
        dust(X, Y, s * 1.62, s, theta, head, light);
        if (!small) dust(X, Y, s * 5, s * 4, theta, hue, light * (peony ? 0.21 : 0.17));
        if (peony && !inner && breathe > 0.01) {
          // Secondary grains catch the light from the still burning tip.
          const flame = light * breathe;
          dust(X, Y, 3.8 * s, 2.4 * s, theta, tip, 0.27 * flame);
          if (i % 7 === 0) dust(X, Y, 1.6 * s, s, theta, ivory, 0.53 * flame);
        }
        if (fan && !inner && late && i % 3 === 1) {
          // Tiny amber and cyan beads separate from the peacock spray.
          for (let m = -1; m <= 1; ++m) {
            const offset = 0.12 * r * breathe * m;
            dust(X - offset * sin(theta), Y + offset * cos(theta) + u * r * 0.085,
              s * 1.93, s, theta, m ? gold : tip, light * breathe * 1.05);
          }
        }
        if (hero && i % 3 === 0 && u > 0.26) {
          // Short branching crackle. Children inherit the parent's momentum.
          const split = u - (0.26 + 0.28 * c[j]);
          const bloom = gate(split, 0, 0.035, 0.063, 0.28);
          if (bloom > 0) {
            const spread = r * 0.18 * (1 - exp(-11 * split));
            for (let m = 0; m < 5; m++) {
              const q = j + 429 * m;
              const sub = TAU * f[q];
              dust(X + spread * cos(sub), Y + spread * sin(sub) + r * split * split,
                s * 2.08, s * 0.78, sub, m % 3 ? gold : ivory, light * bloom * h[q]);
            }
          }
        }
      } else {
        const dx = prevX - X, dy = prevY - Y;
        const back = k / sections, ix = j + 343 * k;
        const t = Math.atan2(dy, dx), length = sqrt(dx * dx + dy * dy);
        // Fade close-spaced samples near the apex instead of burning them white.
        const exposure = min(1, length * 0.37 + 0.075) * S(0, 0.077, time);
        const shine = bright * (1 - 0.91 * back) * (gilded ? 1.34 : willow ? 1.63 : 1.12) *
          (0.54 + 0.64 * d[ix]) * exposure * heat;
        dust((prevX + X) * 0.5, (prevY + Y) * 0.5, 0.74 + length * 1.22,
          thick * (1 - 0.42 * back), t, back > (peony ? 0.79 : 0.61) ? gold : late && back < 0.3 ? tip : hue, shine);
        if (!small && c[ix] > 0.58) {
          const spark = thick * (0.55 + 1.06 * f[ix]);
          dust(X + back * (b[ix] - 0.5) * 12, Y + back * back * 21 * h[ix],
            spark * 1.53, spark, t, peony && b[ix] > 0.19 ? powder : gold, shine * 1.91);
          if (gilded && h[ix] > 0.36 && u > 0.17) {
            const fall = 0.24 * r * f[ix] * u * u;
            const rain = bright * heat * S(0.17, 0.44, u) *
              (0.51 + 0.48 * cos(age * 13 + 128 * f[ix]));
            dust(X + 21 * (c[ix] - 0.5) + fall * 0.16, Y + 2 * fall + 3,
              spark * 0.86, spark * (1.72 + 2.76 * u), -0.11, ivory, rain * 1.28);
          }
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
  const count = floor(2200 * density),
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
    const cool = S(5.86, 7.43, dt);
    // A glint runs the full arc length, followed by a warm, feathery wake.
    const brush = (dt - time - 0.19) / 0.69;
    const echo = (dt - time - 2.06) * 0.54;
    const mark = brush < 1.32 ? brush : echo;
    if (mark >= 0 && mark < 1.12) {
      const site = path[floor(320 * clamp(mark))];
      const alpha = gate(mark, 0, 0.11, 0.94, 1.12) * (brush < 1.32 ? 1 : 0.77);
      north(g, x0 + z * site[0], y0 + z * site[1], 23 * z, warm, alpha);
    }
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
      const j = 2000 + 2240 * m + i;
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
        S(0, 0.12, age) * (0.51 + 1.24 * twinkle + 0.55 * d[j]) * (1 - loose) * (0.94 - 0.51 * f[j] ** 5);
      const wash = (line[1] + 168) / 339;
      const ink = i % 7 === 0 ? ivory : f[j] < cool * 0.74 ? pearl :
        wash > 0.48 + 0.37 * h[j] ? (i % 4 ? goldInk : coral) : fineGold;
      const gleam = S(0.17, 0, abs(mark - q)) * settle;
      const filament = i % 3 === 0 && settle > 0.94 && loose < 0.03;
      dust(x, y, s * (1.07 + 1.12 * loose + 1.7 * (1 - settle) + (filament ? 0.9 : 0)),
        s * (filament ? 0.77 : 1), filament ? Math.atan2(-line[3], line[4]) : angle,
        gleam > 0.72 && i % 2 ? ivory : ink, power * (1.05 + 0.91 * gleam));
      if (i % 10 === 0) dust(x, y, s * 6, s * 4, angle, wash > 0.5 ? coral : nectar, 0.18 * power);
      if (i % 174 === 5 && twinkle > 0.58) north(g, x, y, 12 * width, ivory, 0.55 * twinkle * power);
    }
  }
  g.restore();
}
