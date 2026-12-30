// 365 lights. A filament lifted out of the lake, then the windows on its banks.
// Analytical positions: a seek and a live performance share the same choreography.
const days = 365;
const ochre = [245, 127, 37], lakeBlue = [74, 195, 229], coral = [232, 66, 48];
function yearLights(w, t) {
  const g = view, [a, b, c, d, e, f, h] = data;
  const dt = t - TL.ZERO;
  const z = min(1, w / 1370), q = sqrt(quality);
  const arrive = S(TL.SURFACE.fall, TL.PEN.old[0] + 1, t);
  const rise = gate(t, 6.03, 10.34, 12.21, TL.COUNT_IN - 1.13);
  const breath = S(-1.14, -TL.BREATH, dt);
  const returnToShore = S(0.08, 1.56, dt);
  const visible = (1 - breath) * arrive + returnToShore;
  if (visible < 0.001) return;
  const count = gate(t, TL.COUNT_IN - 0.38, TL.COUNT_IN, TL.ZERO - 1, TL.ZERO);
  const push = max(0, t - TL.COUNT_IN) % 1;
  const closing = S(12.35, 15.92, t);
  const festive = S(0.1, 1.89, dt);
  const ember = mixColor(paleGold, [241, 58, 26], festive);
  const jadeLight = mixColor(lakeBlue, nectar, S(15.15, 16.83, t));
  for (let i = 0; i < days; ++i) {
    const j = 62900 + i;
    const v = (i + 0.5) / days;
    const dist = 2 * abs(v - 0.5);
    const plane = 0.58 + 0.42 * e[j];
    const run = S(5.8 + (1 - v) * 1.52, 7.8 + (1 - v) * 2.94, t) *
      S(15.49 - 1.98 * v, 13.13 - 1.27 * v, t);
    const swell = 0.5 + 0.5 * sin(5.8 * v + 0.42 * t);
    const waterX = w * (v - 0.5) * (0.71 + 0.093 * sin(v * 17)) + 6 * sin(t * 0.7 + i);
    const bank = 720 - 35 * dist ** 1.8 + 6 * sin(36 * v + 0.7) + (b[j] - 0.5) * 22 * plane;
    const curve = 569 + 73 * sin(6.1 * v + 0.89 * t) - 182 * dist ** 2 +
      42 * sin(10 * v - 0.34 * t) + 82 * (b[j] - 0.5) * (0.32 + 0.68 * dist);
    const angle = -0.19 + 0.21 * cos(7 * v + t);
    const lift = run * (0.61 + 0.39 * rise);
    const draw = S(0, 1, 1 - abs(push - dist * 0.76) * 5) * count * S(0, 0.08, push);
    const roll = 42 * sin(v * 13 - 2 * t) * lift;
    const x = mix(waterX, w * (v - 0.5) * 1.06 + z * roll, lift);
    const y = mix(bank, curve, lift) - draw * (12 + 25 * f[j]);
    const kind = i % 11 === 0 ? ivory : i % 6 === 0 ? ochre :
      i % 4 === 0 ? jadeLight : i % 2 === 1 ? ember : paleGold;
    const twist = 0.61 + 0.39 * sin(4.5 * t + 59 * c[j] + 7 * v);
    const r = (1.65 + 2.57 * a[j] ** 3) * (0.7 + 0.3 * z) / q;
    const pass = 0.48 + 0.52 * cos(12.57 * v + t * 3.05);
    const lantern = plane * (0.26 + twist * 0.69 + 0.53 * pass) * visible *
      (0.74 + 0.62 * returnToShore + 0.74 * draw + 0.17 * closing);
    const strength = lantern * (1 - 0.65 * lift * (1 - S(0.19, 0.84, dist)));
    if (festive && i % 2) dust(x, y, r * 5.1, r * 6.4, angle, rouge, 0.41 * strength * festive);
    dust(x, y, r * (1.05 + 1.14 * lift), r, angle, kind, strength * 1.58);
    if (i % 3 === 1) dust(x, y, r * 6.1, r * 4.3, angle * lift, kind, strength * 0.29);
    if (i % 31 === 3) north(g, x, y, (5 + 6 * h[j]) * q, kind, strength * 0.84);
    // Flecks drawn in the wake collect into strands rather than uniform noise.
    if (lift > 0.04) {
      const strands = quality < 0.6 ? 3 : 7;
      for (let k = 0; k < strands; k++) {
        const m = 4000 + k * 366 + i;
        const spread = (d[m] - 0.5) * (15 + 78 * e[m] ** 3) + sin(t * 2.7 + v * 22 + 2 * k) * 14;
        dust(x + 64 * (a[m] - 0.5), y + spread, r * (1 + c[m] * 2.3), r * 0.42,
          angle, k % 2 ? kind : ivory, strength * lift * (0.38 + 0.58 * swell));
      }
    }
  }
}

// Rippling fuse, outward-curling gold fountains and short red scatter. Each
// visible front follows the same stereo path and duration as a recorded volley.
function shoreFire(w, dt) {
  const [a, b, c, d, e, f, h] = data;
  const z = min(1, 0.25 + w / 1930), q = sqrt(quality);
  const g = view;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (let m = 0; m < salvos.banks.length; m++) {
    const [at, dir, length, bias, height] = salvos.banks[m];
    const age = dt - at;
    if (age < -0.14 || age > length + 1.14) continue;
    const u = clamp(age / length);
    const center = dir * (u - 0.5) * 0.73 + bias * 0.35;
    const x0 = w * center;
    const level = 721 - 27 * center ** 2;
    const focus = gate(age, -0.13, 0.02, length, length + 0.26);
    const strain = 0.81 + 0.19 * sin(age * 61);
    glow(g, x0, level, min(w * 0.32, 438), coral, 0.46 * focus, 0.27);
    glow(g, x0, level, min(w * 0.3, 256), warm, 0.39 * focus, 0.078);
    glint(g, x0, level - 6, 51 * z, ivory, focus * strain, 2.65);
    const vents = m === 0 ? 4 : 23;
    const sparks = ceil(118 * quality);
    for (let n = 0; n < vents; ++n) {
      const s = n / (vents - 1);
      const start = length * s;
      const clock = age - start;
      if (clock < -0.03 || clock > 1.12) continue;
      const lateral = dir * (s - 0.5) * 0.73 + bias * 0.35;
      const origin = lateral * w;
      const y0 = 721 - 27 * lateral ** 2;
      const peak = (0.47 + 0.53 * S(0.06, 0.28, abs(lateral))) * z * height * (0.49 + 0.44 * cos(7.5 * lateral) ** 2 + 0.27 * b[n + 206 * m]);
      const outward = 0.94 * sin(lateral * 5.32) + 0.17 * dir;
      const head = gate(clock, -0.02, 0.024, 0.071, 0.32);
      if (head > 0) {
        dust(origin, y0, 49 * z, 26 * z, 0, ochre, head);
        dust(origin, y0, 15 * z, 10 * z, 0, ivory, head * 1.4);
      }
      for (let k = 0; k < sparks; ++k) {
        const j = 33100 + n * 127 + (m * 1777) % 22000 + k;
        const fly = clock - 0.145 * a[j];
        if (fly <= 0) continue;
        const life = (0.44 + 0.48 * e[j]) * (0.74 + 0.26 * z);
        const p = fly / life;
        if (p >= 1) continue;
        const high = peak * (0.15 + 0.94 * c[j] ** 2);
        const vx = high * (outward + (f[j] - 0.5) * 0.96);
        const x = origin + vx * p * (1.7 - 0.66 * p);
        const y = y0 - 4 * p * (1 - p) * high;
        const theta = Math.atan2((8 * p - 4) * high, vx * (1.7 - 1.32 * p));
        const hot = gate(p, 0, 0.07, 0.24, 0.96) * (0.57 + 0.78 * b[j]) *
          (0.67 + 0.33 * cos(clock * 46 + d[j] * 17));
        const r = (1.1 + 1.31 * h[j] ** 3) * sqrt(z) / q;
        const color = k % 5 === 1 ? coral : k % 4 === 0 ? ivory : k % 3 ? nectar : warm;
        dust(x, y, r * (1.47 + 6.5 * abs(1 - 2 * p)), r, theta, color, hot * 1.47);
        if (k % 11 === 0) dust(x, y, 9 * r, 4 * r, theta, color, 0.31 * hot);
      }
    }
  }
  g.restore();
}

// A long brush of mineral pigment behind the skyline. Use the same texture
// twice, bending the upper and lower folds with different travelling waves.
let pigment;
function winterSky() {
  if (plates.dusk) return plates.dusk;
  if (pigment) return pigment;
  const p = sheet(1024, 230), ctx = p.getContext('2d');
  const image = ctx.createImageData(p.width, p.height);
  const rngSky = rng(12132026);
  for (let j = 0, i = 0; j < p.height; ++j) {
    const v = j / p.height;
    for (let k = 0; k < p.width; ++k, i += 4) {
      const u = k / p.width, a = 5.4 * u;
      const vein = 0.33 * fleck(a + 3, 4.6 * v + 19) + 0.15 * fleck(13 * u, 8 * v);
      const line = v - 0.28 - vein - 0.115 * sin(2.5 * a + 1.84 * vein);
      const f = filament(11.6 * u - 0.54 * v, 3 + line * 18.7 + 0.62 * sin(12 * u));
      const b = fleck(a * 11, 70 * line + 2 * f);
      const r = line + 0.19 * (f - 0.49);
      const ridge = 0.51 * exp(-r * r * 27) + 0.44 * exp(-abs(r + 0.06 * b) * 53);
      const z = S(0.18, 0.92, u + 0.27 * (f - 0.5));
      image.data[i] = 29 + 222 * z;
      image.data[i + 1] = 182 - 96 * z + 36 * b;
      image.data[i + 2] = 206 - 125 * z + 12 * f;
      image.data[i + 3] = 255 * clamp(ridge * (0.18 + 0.98 * f * f + 0.36 * b * b) *
        (0.66 + 0.55 * rngSky()) * gate(v,0,0.15,0.82,1) * gate(u,0,0.14,0.87,1));
    }
  }
  ctx.putImageData(image, 0, 0);
  pigment = p;
  return p;
}
function dusk(g, w, t) {
  const phase = gate(t, 0.5, 2.53, 16.45, TL.COUNT_IN + 1.73);
  const gold = gate(t, 3.13, 5.21, 6.12, 9.24);
  if (!phase) return;
  const slide = sin(0.35 * t), width = w * 1.55;
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(g, w * (0.18 + 0.15 * slide), 427, w * 0.49, [165,57,72], 0.3 * phase, 0.68);
  glow(g, w * (0.21 - 0.17 * slide), 592, min(750, w * 0.78), honey, 0.56 * gold, 0.4);
  g.globalAlpha = 0.86 * phase;
  const p = winterSky();
  g.translate(0, 345 + 62 * cos(0.52 * t));
  g.rotate(-0.167 + 0.117 * slide);
  g.drawImage(p, -width * (0.5 - 0.056 * slide), -210, width, 420);
  g.rotate(-0.13);
  g.globalAlpha = 0.41 * phase;
  g.drawImage(p, -width * (0.44 + 0.057 * slide), -112, width * 0.94, 344);
  g.restore();
}

// Keep the loom fixed, shifting only the fine emulsion. Reuse both patterns
// and the lens across playback and device rotation.
let silk, lensMask, silkAspect;
function finishSilk(g, w, t) {
  if (!silk) {
    const tile = sheet(224, 224), f = tile.getContext('2d');
    const img = f.createImageData(224, 224), roll = rng(177);
    for (let y = 0, k = 0; y < 224; ++y) {
      for (let x = 0; x < 224; ++x, k += 4) {
        const n = roll() + roll() - 1 + 0.16 * sin(TAU * x / 3.5) + 0.13 * cos(TAU * y / 4);
        img.data[k] = n > 0 ? 255 : 0;
        img.data[k + 1] = n > 0 ? 238 : 5;
        img.data[k + 2] = n > 0 ? 188 : 15;
        img.data[k + 3] = 199 * abs(n);
      }
    }
    f.putImageData(img, 0, 0);
    silk = g.createPattern(tile, 'repeat');
  }
  g.save();
  if (!lensMask || silkAspect !== w) {
    lensMask = g.createRadialGradient(0,0,0.28,0,0,1.4);
    lensMask.addColorStop(0, '#02082000');
    lensMask.addColorStop(0.57, '#05102808');
    lensMask.addColorStop(1, '#03091c42');
    silkAspect = w;
  }
  g.translate(0, 477);
  g.scale(w / 2, 520);
  g.fillStyle = lensMask;
  g.fillRect(-1, -1, 2, 2.05);
  g.restore();
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const off = floor(t * 8) % 28;
  g.translate(-7 * off, -4 * (off % 12));
  g.globalAlpha = 0.028;
  g.fillStyle = silk;
  g.fillRect(0, 0, screenCanvas.width + 205, screenCanvas.height + 48);
  g.restore();
}
