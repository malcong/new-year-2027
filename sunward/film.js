let arrival = null;
function startPush() {
  arrival = document.createElement('canvas');
  arrival.width = screenCanvas.width;
  arrival.height = screenCanvas.height;
  arrival.getContext('2d').drawImage(screenCanvas, 0, 0);
}
// The brush strokes and the water share one family of pigments.
const nectar = [255, 158, 59],
  blush = [255, 145, 125],
  fog = [173, 222, 227],
  scarlet = [232, 59, 26];
function currents(t, w, k, eddy) {
  if (k <= 0) return;
  const [a, b, c, d, e, f, h, j, l] = data;
  for (let i = 0; i < 5250 * quality; i++) {
    let u = (a[i] + t * 0.065) % 1,
      v = 6.28 * u,
      side = i % 2 ? -1 : 1;
    let z = b[i] + 0.32 * sin(a[i] * 9 + t * 0.65);
    let r = 0.52 + e[i] * 0.7;
    let swirl = sin(5 * u + 2 * z + 1.1 * t);
    let x = (u - 0.5) * w * 1.3;
    let y =
      577 +
      112 * sin(v + side * 1.2 + 0.47 * t) +
      swirl * (36 + 62 * e[i]) +
      z * 45 +
      (d[i] - 0.5) * 124 * h[i];
    if (eddy) {
      let theta = side * PI + u * 4.1 + t * 1.14 + z * 0.28;
      let rad = 40 + u ** 1.3 * 647 * r;
      x = mix(x, rad * cos(theta), eddy);
      y = mix(y, 419 + rad * sin(theta) * 0.81, eddy);
    }
    let size = (1 + 4 * l[i] ** 4) * r;
    let lum = k * (0.21 + 0.84 * c[i] ** 3) * (0.6 + 0.4 * sin(t * 1.8 + h[i] * 74)) * (1 - 0.3 * d[i]);
    dust(
      x,
      y,
      size * (1 + j[i] * 3),
      size,
      0.32 * cos(v + t * 0.47) + swirl * 0.2,
      i % 5 === 2 ? fog : i % 6 ? warm : ivory,
      lum,
    );
    if (i % 28 === 1) dust(x, y, size * 13, size * 7, 0.5, warm, lum * 0.25);
  }
}
function arrive(p) {
  const [a, b, c, d, e, f, h, j, l] = data,
    word = shape('2026');
  const time = p - TL.CUT,
    w = aspect * 1000,
    sw = min(1, aspect * 0.756);
  const nibClock = cueTime(p),
    times = penTimes(word);
  // Preserve enough space between the grains in a narrow composition.
  const q = (0.96 * sw ** 0.69) / sqrt(quality);

  let pull = S(TL.YEAR_OUT - 0.25, TL.YEAR_OUT + 1.67, p);
  const after = TL.YEAR_OUT - TL.CUT;
  if (time > after + 1.24) return;
  const silk = min(1, w / 1420);
  const sweepGold = mix(-1.28, 1.28, S(4.46, 7.68, time));

  const fish = time > after - 0.6 ? courseBody(w, time, leapBeat(time)).rows : null;
  const glimmer = gate(time, 4.48, 4.68, 4.72, 5.57) + 0.53 * gate(time, 7.9, 8.23, 8.28, 8.97);
  if (glimmer)
    glint(
      view,
      sw * mix(-494, 457, S(4.45, 5.57, time)),
      time < 7 ? 572 : 430,
      109,
      paleGold,
      0.73 * glimmer,
      2.48,
    );
  if (nibClock < TL.PEN.old[3] + 1.25 * TL.PEN.duration) {
    for (let m = 0; m < oldTraces.length; m++) {
      const u = (nibClock - TL.PEN.old[m]) / TL.PEN.duration;
      penTip(oldTraces[m], u, offsets[m] * sw, 416, sw, gate(u, -0.045, 0.06, 1, 1.25));
    }
  }
  for (let i = 0; i < yearDots * quality; i++) {
    let idx = floor((b[i] * word.length) / 3) * 3;
    let fx = word[idx] * sw * 413,
      fy = word[idx + 1] * sw * 413;
    const u = clamp(0.5 + fx / (1150 * silk));
    const age = nibClock - times[i];
    const ready = S(-0.046, 0.072 + 0.08 * h[i], age);
    if (!ready) continue;
    const angle = c[i] * TAU;
    let x = fx,
      y = fy;
    if (ready < 1) {
      const flutter = sw * (1 - ready) * (12 + 92 * d[i] ** 3);
      x += cos(angle + ready) * flutter;
      y += sin(angle + ready) * flutter;
    }
    // Slow individual flecks drift away from the still readable year.
    const flake = i % 17 === 1 ? gate(time, 4.35, 4.94, 8.22, 8.59) : 0;
    if (flake > 0) {
      let u = (a[i] + 0.32 * time) % 1,
        spin = sin(PI * u);
      x += sw * (110 + 73 * b[i]) * u * spin * flake;
      y -= (92 + 112 * f[i]) * u * spin * flake;
    }
    let sweep = S(
      after - 0.58 + 0.57 * (1 - u) + 0.27 * j[i],
      after + 0.42 + 0.61 * u + 0.16 * h[i],
      time,
    );
    if (sweep >= 1) continue;
    if (sweep > 0) {
      let over = sin(sweep * PI);
      const [px, py, vx, vy, width] = fish[floor(65 * a[i] ** 1.39)];
      const nx = px + vx * width * (2 * e[i] - 1),
        ny = py + vy * width * (2 * e[i] - 1);
      const arc = sw * (242 + 290 * f[i]);
      x = mix(x, nx, sweep) + arc * over * (0.79 * u - 0.19 + 0.17 * cos(angle));
      y =
        mix(y, ny - 416, sweep) +
        over *
          (53 * sin(angle) * a[i] -
            244 * sin(PI * (0.08 + 0.98 * u) + 0.8 * sweep) -
            84 * sin(sweep * 4.5 + 2.2 * f[i]));
    }
    let size = q * (1.7 + 3.36 * j[i] ** 2);
    const glint = 0.72 + 0.28 * cos(5 * p + 64 * h[i]);
    const glimmer = S(0.28, 0, abs((fx - fy * 0.45) / (502 * sw) - sweepGold));
    const copper = h[i] + 0.19 * sin(0.009 * fy + 1.7 * nibClock) + 0.0031 * fy;
    const rim = copper > 0.95 ? ochre : copper > 0.65 ? warm : pearl;
    let color = i % 6 === 0 ? ivory : i % 5 === 0 ? paleGold : rim;
    if (age < 0.28 && b[i] < 0.6) color = apricot;
    if (glimmer > 0.54 && i % 3) color = paleGold;
    if (glimmer > 0.07 && i % 251 === 0)
      north(view, x, 416 + y, (6 + 8 * j[i]) * sw, paleGold, glimmer * 0.95, 0.16);
    let lum =
      (glint *
        (0.47 + 1.16 * d[i] + 0.83 * glimmer) *
        sqrt(ready) *
        (1 - S(0.54, 1, sweep)) *
        (0.86 + 0.14 * sin(8 * time + fx * 0.012)) *
        (1 - 0.46 * pull)) /
      (1 + 4.1 * sweep);
    if (sweep > 0.12 && i % 3 === 1) color = i % 2 ? persimmon : apricot;
    dust(
      x + 1.02 * sin(p + 19 * a[i]),
      416 + y + cos(p * 0.89 + 19 * h[i]),
      size * (1 + 3.3 * sweep),
      size,
      sweep > 0 ? -0.41 - 0.75 * sin(u * PI + 4 * sweep) + 0.2 * sin(angle) : angle,
      color,
      lum,
    );
    if (i % 24 === 0) dust(x, 416 + y, size * 5.2, size * 4, angle, color, 0.13 * lum);
  }
}
function smith(dt) {
  const [a, b, c, d, e, f, h, j] = data;
  const flash = gate(dt, 0, 0.095, 0.145, 0.61);
  for (let i = 0; i < 11200 * quality; i++) {
    let lag = (i % 5) * 0.94 + b[i] * 0.64;
    if (i % 9 === 0) lag = 0;
    let u = dt - lag;
    if (u < 0 || u > 2.7) continue;
    let v = 1 - exp(-1.8 * u),
      side = i % 2 ? 1 : -1;
    let radial = i % 9 === 0;
    let theta = a[i] * TAU;
    const force = 0.46 + 0.68 * c[i] ** 0.61;
    let vx = (radial ? force * cos(theta) : side * (0.11 + 0.86 * a[i] - 0.34 * f[i])) * 920;
    let vy = (radial ? force * sin(theta) : -(0.39 + 0.68 * d[i])) * 891;
    let x = (radial ? 0 : side * min(238, aspect * 135)) + vx * v;
    let y = (radial ? 417 : 764) + vy * v + 218 * u * u;
    let speed = 0.19 + e[i] * 0.81;
    let glow = gate(u, 0, 0.06, 0.46 + h[i], 1.56 + j[i]);
    let length = (3 + 32 * (1 - v) + 4 * u) * speed;
    let angle = Math.atan2(vy * (1 - v) * 1.8 + 436 * u, vx * (1 - v));
    const col = c[i] < 0.27 ? scarlet : c[i] < 0.68 ? nectar : c[i] < 0.84 ? paleGold : ivory;
    if (radial && i % 4 === 0 && flash) {
      const radius = 34 + 95 * u;
      dust(x, y, radius * speed, 0.66 + 0.64 * speed, theta, col, flash * speed);
    }
    let lum =
      glow *
      (0.32 + 0.77 * speed) *
      (0.79 + 0.52 * sin(36 * u + 26 * c[i])) *
      S(TL.FIRE.formed + 0.48, 0.83, dt);
    dust(x, y, length, 1.9 * speed + 0.85, angle, col, lum * 1.7);
    if (i % 6 === 0) dust(x, y, length * 2, 13, angle, nectar, lum * 0.31);
  }
}
// The same four-point light seen between the years on the cover contracts
// to a pin, then travels down its own reflection at midnight.
function midnightStar(g, w, dt) {
  if (dt < -TL.BREATH - 0.16 || dt > 1.32) return;
  const pull = S(-TL.BREATH - 0.08, -0.15, dt);
  const dark = gate(dt, -TL.BREATH - 0.16, -0.29, -0.032, 0.041);
  const strike = gate(dt, -0.04, 0.019, 0.036, 0.38);
  const tail = S(1.32, 0.22, dt);
  const gage = min(1, w / 1320);
  g.save();
  g.fillStyle = tint([3, 7, 21], 0.935 * dark);
  g.fillRect(-w / 2, 0, w, 1000);
  g.globalCompositeOperation = 'screen';
  const core = pull * S(0.55, 0.02, dt);
  const size = (11 + 18 * S(-0.11, -0.52, dt) + 31 * strike) * (0.68 + 0.32 * gage);
  const swell = 0.31 * pull + 0.69 * strike;
  glow(g, 0, 417, 99 + 411 * strike, [248, 114, 39], core * swell, 0.87);
  glow(g, 0, 417, 80 + 549 * swell, ivory, 0.65 * core, 0.015);
  north(g, 0, 417, size, paleGold, core);
  const progress = S(-0.012, 0.69, dt);
  const reflected = (0.35 * pull + 0.65 * S(-0.07, 0.061, dt)) * tail;
  glow(g, 0, 729, 82 + 276 * progress, honey, reflected * 0.53, 0.18);
  const [a, b, c, d] = data;
  g.fillStyle = '#ffe2a5';
  for (let i = 0; i < 670 * quality; ++i) {
    const z = b[i] * b[i];
    const k = 1 - abs(z - progress) * 3;
    const x = (a[i] - 0.5) * (28 + 233 * z + 500 * progress) * (0.14 + d[i] ** 2) * gage;
    const y = 739 + 269 * z;
    g.globalAlpha = reflected * (0.38 + max(0, k) * 0.62) * (0.6 + 0.4 * sin(190 * z + 15 * dt + d[i] * 9));
    g.fillRect(x, y, (1.2 + 13 * c[i]) * (0.46 + 3 * z), 1 + d[i] * 2);
  }
  g.restore();
}

function frame(t, cover = false, waitPull = 0, still = false) {
  const p = preTime(t),
    scene = t + TL.CUT - TL.LEAD,
    dt = t - TL.ZERO,
    w = aspect * 1000;
  const g = view;
  const red = gate(dt, -0.01, 0.19, 0.8, 4.35) * 0.82 +
    gate(dt, 2.75, 4.83, 5.34, 7.14) * 0.22 + S(9.7, 11.81, dt) *
    (0.17 + 0.12 * sin(dt * 1.06) + 0.22 * gate(dt, 14.24, 15.91, 16.52, 18.33));
  const shade = mix(0.26, 0.81, S(22, 27, p)) + 0.085 * S(1, 5, dt);

  const center = 0;
  const heart = t - TL.COUNT_IN - floor(t - TL.COUNT_IN);
  let pulse = dt < 0 && t >= TL.COUNT_IN ? 1 - S(0.02, 0.74, heart) : 0;
  g.save();
  world();
  if (cover) {
    frontispiece(w, t, waitPull);
    finishSilk(g, w, t);
    g.restore();
    return;
  }
  if (t < TL.SURFACE.clear) {
    openLake(w, t, scene);
    finishSilk(g, w, t);
    if (t < TL.PUSH) pushFromCover(g, w, t);
    g.restore();
    return;
  }
  sky(w, scene, dt < 0 ? mix(0.63, shade, S(7.4, 10, t)) : shade, red);
  splats.begin(w);
  g.save();
  if (dt > 0 && dt < 0.42) {
    let tremor = 1 - S(0, 0.42, dt);
    g.translate(4 * sin(dt * 101) * tremor, 5 * cos(dt * 83) * tremor);
  }
  if (dt < 0) {
    yearLights(w, t);
    flyingGold(w, t);
    const v = p - TL.CUT;
    if (t < TL.PEN.old[0] + 0.42) firstLeap(w, t, 733);
    if (t >= TL.LEAD) {
      preludeLight(w, p, t);
      if (p < TL.REFERENCE_IN) goodTide(w, p);
      if (t > TL.PEN.old[0] - 0.11 && p < TL.REFERENCE_IN) arrive(p);
      if (t < TL.COUNT_IN) currents(scene, w, 0.36 * S(8, 10, t) * (1 - S(11.37, 13.4, v)), 0);
    }
    if (t >= TL.COUNT_IN) {
      midnightSky(w, t, pulse);
      fiveTides(w, t);
      glow(g, 0, 417, 434, [255, 155, 55], 0.127 + 0.068 * pulse);
      lanternNumber(t, heart, pulse);
    }
  } else {
    nightShow(w, dt, scene);
    if (dt < TL.FIRE.formed + 0.48) smith(dt);
    yearLights(w, t);
    shoreFire(w, dt);
    titleShade(w, dt);
    blessings(w, dt);
    fireYear(w, dt);
    greeting(w, dt);
  }
  splats.flush();
  g.restore();
  lake(w, scene, red, center, pulse);
  if (dt < 0) {
    if (t < TL.PEN.old[0]) openingRipples(w, t);
    echoLight(w, p, t, 1, pulse);
  }
  if (dt >= 0 && dt < TL.FLASH) {
    const u = dt / TL.FLASH;
    g.save();
    g.globalCompositeOperation = 'screen';
    glow(g, 0, 417, 210 + 1460 * sqrt(u), warm, 0.62 * (1 - u));
    glow(g, 0, 417, 111 + 465 * u, ivory, 1 - u);
    g.restore();
  }
  if (dt >= TL.FIRE.night - 1) glimmerWater(w, dt);
  midnightStar(g, w, dt);
  lastDrop(g, w, t);
  finishSilk(g, w, t);
  yearEve(g, w, t);
  newYearMark(g, w, dt);
  g.restore();
  if (!still) {
    lettering(t);
  }
}

function pushFromCover(g, w, t) {
  let v = S(0, TL.PUSH, t);
  if (arrival) {
    const lens = seaLens(w, t);
    const y = galaxyCenter(w, coverTime);
    const z = 1 + 1.56 * v;
    const focus = S(0, 0.84, t / TL.PUSH);
    const offset = mix(y, lens.sy, focus) - y * z;
    g.globalAlpha = 1 - v;
    g.drawImage(arrival, lens.sx * focus - w * z * 0.5, offset, w * z, 1000 * z);
    g.globalAlpha = 0.53 * sin(v * PI);
    g.globalCompositeOperation = 'screen';
    glow(g, lens.sx * focus, y * z + offset, min(w, 632), pearl, 0.49, 0.31);
  } else {
    g.fillStyle = tint([1, 7, 17], 0.91 * (1 - v));
    g.fillRect(-w / 2, 0, w, 1000);
  }
}
