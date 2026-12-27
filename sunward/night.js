// A soft four-point star. The narrow rays are aligned with the sky.
function north(g, x, y, r, colour, alpha, roll = 0) {
  if (alpha < 0.002) return;
  g.save();
  g.translate(x, y);
  g.rotate(roll);
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = clamp(alpha);
  glow(g, 0, 0, r * 5.6, colour, 0.21);
  glow(g, 0, 0, r * 1.64, colour, 0.51);
  glow(g, 0, 0, r * 0.53, ivory, 0.94);
  g.fillStyle = '#fff7dc';
  g.scale(r, r);
  g.beginPath();
  g.moveTo(0, -1.36);
  g.bezierCurveTo(0.023, -0.13, 0.058, -0.07, 0.91, 0);
  g.bezierCurveTo(0.05, 0.04, 0.034, 0.13, 0, 1.44);
  g.bezierCurveTo(-0.041, 0.11, -0.071, 0.041, -0.92, 0);
  g.bezierCurveTo(-0.07, -0.032, -0.027, -0.15, 0, -1.36);
  g.fill();
  g.restore();
}

// After the premiere, the end screen repeats the full lakeshore sequence.
const shellPool = Array.from({ length: salvos.cycle.length }, () => ({}));
let shellCount = 0;
function valley(w, dt) {
  const [a, b, c, d] = data;
  const { night, cycle } = TL.FIRE;
  const clock = dt - night;
  const narrow = 1 - S(555, 1430, w);
  const scale = min(1.09, 0.254 + w * 0.000438);
  shellCount = 0;
  for (
    let round = max(0, floor((clock - 3.69) / cycle));
    round <= floor((clock + 0.94) / cycle);
    round++
  ) {
    for (let i = 0; i < salvos.cycle.length; i++) {
      const [at, bank, y, r, pigment, rank] = salvos.cycle[i];
      const age = clock - round * cycle - at;
      if (age < -0.94 || age > 3.69) continue;
      const seed = (round * 307 + lightSeed + i * 733) % 54000;
      // Vary the smaller secondary colours on later passes.
      const type = round > 0 && rank === 1 ? (pigment + round) % powders.length : pigment;
      const life =
        rank === 2
          ? 0.83 + 0.58 * c[seed]
          : rank === 1
            ? 1.53 + 0.54 * d[seed]
            : type === 1
              ? 3.14 + 0.52 * c[seed]
              : 2.12 + 0.26 * b[seed];
      if (age >= life) continue;
      const shell = shellPool[shellCount++];
      shell.x = w * (bank * (0.96 - 0.09 * narrow) + 0.051 * (a[seed] - 0.5));
      if (rank !== 2 && y > 145) {
        const margin = mix(0.33, 0.355, S(1000, 1600, w));
        shell.x = Math.sign(bank) * max(abs(shell.x), w * (margin + 0.027 * a[seed]));
      }
      shell.y = y + (0.5 - b[seed]) * 53 + narrow * (i % 2 === 0 ? 29 : 2);
      shell.r = r * scale * (0.93 + 0.18 * d[seed]) * (rank === 0 ? 1.113 : 0.95);
      shell.seed = seed;
      shell.type = type;
      shell.rank = rank;
      shell.age = age;
      shell.life = life;
      shell.light = gate(age, 0, 0.14, 0.31, life) * (0.8 + 0.2 * b[seed]);
    }
  }
}
function rise(w, shell) {
  const { x, y, age, seed, rank } = shell;
  if (rank === 1 && seed % 2 === 1) return;
  if (age > 0.29) return;
  const [a, b, c, d] = data,
    ox = w * (0.067 + 0.086 * (b[seed] - 0.5) + ((rank === 2 ? 0.42 : 0.19) * x) / w),
    oy = 716;
  const u = 1 + age / (rank === 2 ? 0.47 : 0.91),
    k = S(0, 0.12, u) * S(0.29, 0, age);
  if (!k) return;
  const pulse = gate(u, 0, 0.06, 0.09, 0.39);
  if (pulse > 0.01) {
    dust(ox, oy, 66, 12, 0, nectar, pulse * 0.55);
    dust(ox, oy, 21, 8, 0, ivory, pulse);
  }
  const steps = ceil((rank ? 76 : 148) * quality);
  for (let i = 0; i < steps; i++) {
    const j = seed + i;
    const s = i / steps;
    const q = u - (rank ? 0.43 : 0.57) * s;
    if (q < 0 || q > 1) continue;
    const wobble = s * s * (11 + 45 * c[j]);
    const X = mix(ox, x, q) + sin(PI * q) * 71 * (a[seed] - 0.44) + (d[j] - 0.5) * wobble;
    const Y = mix(oy, y, q * (1.61 - 0.61 * q)) + s * s * 31 * flickerAt(j, age);
    const r = (1.58 + 2.17 * b[j] ** 3) / sqrt(quality);
    dust(
      X,
      Y,
      r * 2.81,
      r,
      Math.atan2((y - oy) * (1.61 - 1.22 * q), x - ox),
      i % 3 === 1 ? ivory : nectar,
      k * (1 - s) ** 1.4 * (0.56 + a[j] * 1.07),
    );
    if (i === 0) {
      dust(X, Y, 36, 36, 0, nectar, 0.79 * k);
      dust(X, Y, 7, 7, 0, ivory, 2 * k);
    }
  }
}
function flickerAt(i, t) {
  return 0.5 + 0.5 * sin(i * 7.54 + 5 * t);
}
// The six willows of the last volley leave a canopy of slow cooling
// gold. Keep their descent outside the writing and the date seal.
const lastWillows = salvos.cycle.filter(([at, , , , hue, rank]) =>
  at >= TL.FIRE.cycle - 4 && at < TL.FIRE.cycle - 3 && hue === 1 && rank === 0);
function trailingGold(w, dt) {
  const clock = dt - TL.FIRE.night;
  const cycle = TL.FIRE.cycle;
  const start = cycle - 4;
  const phase = start + (clock - start) % cycle;
  if (!lastWillows.length || clock < start || phase > cycle + 3) return;
  const [a, b, c, d, e, f, h] = data;
  const lens = min(1, w / 1470), q = sqrt(quality);
  const count = floor(1880 * quality);
  for (let i = 0; i < count; i++) {
    const j = 41500 + i;
    const cue = lastWillows[i % lastWillows.length];
    const at = cue[0] + 0.36 + 1.16 * a[j];
    const age = phase - at;
    const lifetime = 2.18 + 2.31 * c[j];
    if (age < 0 || age >= lifetime) continue;
    const u = age / lifetime;
    const side = Math.sign(cue[1]);
    const seed = 44000 + (i % 102);
    const centre = max(0.246, abs(cue[1])) + 0.163 * (c[seed] - 0.5);
    const distance = (0.043 + 0.071 * b[seed]) * u;
    const lateral = centre + distance + (d[j] - 0.5) * 0.023;
    const x = w * side * lateral + 7 * sin(4 * u + d[j] + a[seed] * TAU) * lens;
    const y = 23 + 101 * f[seed] + 57 * e[j] + (306 + 206 * b[j]) * (0.29 * u + 0.71 * u * u);
    const curtain = S(0.24, 0.36, abs(x) / w) * S(711, 585, y);
    const opacity = gate(u, 0, 0.28, 0.61, 1) * curtain;
    if (opacity < 0.03) continue;
    const shimmer = 0.54 + 0.46 * sin(12 * age + h[j] * 19);
    const heat = opacity * (0.21 + 0.94 * shimmer ** 3) * (0.49 + 0.51 * lens);
    const radius = (1.2 + 1.01 * a[j]) * sqrt(lens) / q;
    const tilt = side * -0.18;
    const ink = i % 7 === 1 ? ivory : i % 3 ? honey : paleGold;
    dust(x, y, radius, radius * (1.3 + 2.87 * u), tilt, ink, heat);
    if (i % 6 === 3) dust(x, y, radius * 3.4, radius * 4, tilt, ink, heat * 0.21);
  }
}
function nightShow(w, dt, scene) {
  const g = view;
  const fade = S(0.91, 2.71, dt);
  const scale = min(1.08, 0.31 + w / 2450);
  valley(w, dt);
  g.save();
  g.globalCompositeOperation = 'screen';
  if (dt < 7.54) {
    for (let i = 0; i < salvos.first.length; i++) {
      const [at, bank, alt, r, type] = salvos.first[i];
      const x = bank * w * (1 + 0.117 * S(660, 1640, w));
      const y = alt * (0.59 + 0.37 * scale);
      const life = type === 1 ? 2.31 : 1.65;
      const strength = (1.12 - 0.49 * S(2.84, 5, dt)) * (r < 160 ? 0.86 : 1);
      breakShell(x, y, r * scale, dt - at, type, 193 + i, strength, life);
    }
  }
  driftClouds(w, dt);
  trailingGold(w, dt);
  let shore = 0;
  for (let i = 0; i < shellCount; i++) {
    const shell = shellPool[i];
    rise(w, shell);
    const { x, y, r, age, type, life, light, seed } = shell;
    if (age < 0) continue;
    const colour = powders[type];
    const rank = shell.rank;
    const strength = (rank === 2 ? 0.72 : rank === 1 ? 0.91 : 1.25) * (0.59 + 0.41 * S(505, 1320, w));
    shore += light * (rank ? 0.2 : 0.68);
    if (rank === 0) {
      const flash = light * S(1.25, 0.1, age);
      glow(g, x, 482, r * 1.85, colour, flash * 0.18 * strength, 0.77);
    }
    breakShell(x, y, r, age, type, seed, strength, life, false, rank);
  }
  g.restore();
  splats.flush();
  splats.begin(w);
  g.save();
  if (fade) {
    g.globalCompositeOperation = 'screen';
    const x0 = min(w, 2140) * 0.083;
    stain(g, -w * 0.178, 564, w * 0.47, 182, -0.08, pearl, fade * (0.13 + 0.034 * shore), scene * 0.24, 1);
    stain(
      g,
      w * 0.18,
      621,
      w * 0.42,
      139,
      0.09,
      shellPink,
      fade * (0.14 + 0.042 * shore),
      scene * 0.28,
      1,
    );
    glow(g, w * 0.068, 533, w * 0.23, [234, 102, 74], fade * shore * 0.018, 0.84);
    glow(g, x0, 546, w * 0.31, nectar, fade * (0.06 + 0.026 * shore), 0.31);
    glow(g, x0, 704, min(w * 0.39, 498), warm, fade * 0.21, 0.076);
    glow(g, 0, 729, min(w * 0.55, 785), pearl, 0.18 * fade, 0.033);
    const [a, b, c, d] = data;
    g.fillStyle = '#ffdb90';
    for (let j = 0; j < 137; j++) {
      const x = w * (0.082 + (a[j] - 0.5) * 0.34 * b[j]),
        y = 699 + 8 * sin((12 * x) / w) + 17 * d[j];
      const op = fade * (0.13 + 0.56 * c[j] ** 3) * (0.71 + 0.29 * cos(scene * 2 + 35 * d[j]));
      if (j % 6 === 1) glow(g, x, y, 13, nectar, op * 0.55);
      g.globalAlpha = op;
      g.fillRect(x, y, 1.2 + 2 * b[j], 1.5);
      g.globalAlpha = 1;
    }
  }
  g.restore();
}
// Coloured glints move across the same rippled reflection as the sky.
function glimmerWater(w, dt) {
  const g = view,
    [a, b, c, d] = data;
  g.save();
  g.globalCompositeOperation = 'screen';
  const gain = S(TL.FIRE.night, TL.FIRE.night + 1.33, dt);
  for (let i = 0; i < shellCount; i++) {
    const { x, y, r, seed, type, light } = shellPool[i];
    const strength = gain * light * (shellPool[i].rank ? 0.42 : 0.95);
    if (strength < 0.02) continue;
    const hue = powders[type],
      cy = 733 + (733 - y) * 0.37;
    g.globalAlpha = 1;
    glow(g, x, cy, r * 1.03, hue, 0.155 * strength, 0.68);
    g.fillStyle = tint(hue);
    for (let j = 0; j < (shellPool[i].rank ? 61 : 133) * quality; j++) {
      const m = seed + j;
      const z = b[m] ** 1.23;
      const sparkle = 0.5 + 0.5 * sin(66 * d[m] + dt * 4.1 + 5 * z);
      const px = x + (a[m] - 0.5) * r * (0.34 + z * 1.22) * c[m] + 12 * sin(59 * z + dt * 2);
      g.globalAlpha = 0.71 * strength * sparkle ** 2 * (1 - 0.53 * z);
      g.fillRect(px, 748 + 249 * z, (0.3 + d[m]) * (3 + 24 * z), 0.85 + 1.92 * z);
    }
  }
  g.restore();
}

// A soft pocket of dark air keeps the tiny sparks of the letters readable.
let titlePlate;
function titleShade(w, dt) {
  const { formed, hold, fade } = TL.FIRE;
  const enter = S(formed + hold, formed + hold + fade, dt);
  const opacity = S(0.22, 1.53, dt);
  if (!opacity) return;
  // Once the title settles, the nine pools of shade are a single static mask.
  if (opacity === 1 && (enter === 0 || enter === 1)) {
    const h = min(480, ceil(screenCanvas.height / 2));
    const width = ceil(w * h / 1000);
    if (!titlePlate || titlePlate.width !== width || titlePlate.height !== h)
      titlePlate = sheet(width, h);
    if (titlePlate.phase !== enter || titlePlate.sceneWidth !== w) {
      const g = titlePlate.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, width, h);
      g.setTransform(width / w, 0, 0, h / 1000, width / 2, 0);
      shadeLetters(g, w, enter, opacity);
      titlePlate.phase = enter;
      titlePlate.sceneWidth = w;
    }
    view.drawImage(titlePlate, -w / 2, 0, w, 1000);
  } else shadeLetters(view, w, enter, opacity);
}
function shadeLetters(g, w, enter, opacity) {
  const sw = min(1.055, w / 1265);
  const cy = mix(402, 417, enter);
  const dx = mix(263 * sw, greetingSize(w) * 1.07, enter);
  const r = mix(264 * sw, 1.15 * greetingSize(w), enter);
  g.save();
  glow(g, 0, cy, 822 * sw, [6, 10, 25], 0.92 * opacity, 0.57 - 0.17 * enter);
  for (let x = -1; x <= 1; x += 2) {
    glow(g, x * 1.52 * dx, cy, 1.31 * r, [9, 9, 25], 0.9 * opacity, 1.27);
    glow(g, x * 1.62 * dx, cy - 0.31 * r, 0.97 * r, [10, 8, 24], 0.84 * opacity, 1.22);
  }
  for (let i = 0; i < 4; i++)
    glow(g, (i - 1.5) * dx, cy, r, [10, 9, 26], opacity * (0.78 + 0.15 * enter), 1.27 - 0.27 * enter);
  g.restore();
}
