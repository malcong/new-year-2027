// The brush strokes and the water share one family of pigments.
const nectar = [255, 158, 59],
  blush = [255, 145, 125],
  fog = [173, 222, 227],
  scarlet = [232, 59, 26];
function arrive(p) {
  const [a, b, c, d, , f, h, j] = data,
    word = shape('2026');
  const time = p - TL.CUT,
    w = aspect * 1000,
    sw = dialRadius(w,TL.PEN.old[0]) / 665;
  const nibClock = cueTime(p),
    times = penTimes(word);
  // Preserve enough space between the grains in a narrow composition.
  const q = (0.96 * sw ** 0.69) / sqrt(quality);

  if (nibClock >= sandEnd) return;
  const dial = nibClock >= 13 ? dialRadius(w, nibClock) : 0;
  const silk = sw;
  const sweepGold = mix(-1.28, 1.28, S(4.46, 7.68, time));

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
    // Use the score clock here: preTime accelerates just after the seal lifts.
    const sweep = dial ? S(13 + 0.50 * (1 - u) + 0.23 * j[i], sandLanding(i), nibClock) : 0;
    if (sweep >= 1) continue;
    const flight = sin(PI * sweep);
    let tilt = angle;
    let size = q * (1.7 + 3.36 * j[i] ** 2);
    if (sweep > 0) {
      // Peel off clockwise. The two halves settle on their own side of the dial.
      const arc = sandStar(a[i], fx) - (1 - sweep) * (0.94 + 0.30 * c[i]);
      const radius = dial * (1 + flight * (f[i] - 0.5) * 0.24);
      x = mix(x, radius * cos(arc), sweep);
      y = mix(y, 1 + radius * sin(arc), sweep);
      tilt = arc + 0.94;
      size = mix(size, sandSize(b[i]), sweep);
    }
    const glint = 0.72 + 0.28 * cos(5 * p + 64 * h[i]);
    const glimmer = S(0.28, 0, abs((fx - fy * 0.45) / (502 * sw) - sweepGold));
    const copper = h[i] + 0.19 * sin(0.009 * fy + 1.7 * nibClock) + 0.0031 * fy;
    const rim = copper > 0.95 ? ochre : copper > 0.65 ? warm : pearl;
    let color = i % 6 === 0 ? ivory : i % 5 === 0 ? paleGold : rim;
    if (age < 0.28 && b[i] < 0.6) color = apricot;
    if (glimmer > 0.54 && i % 3) color = paleGold;
    if (glimmer > 0.07 && i % 251 === 0)
      north(view, x, 416 + y, (6 + 8 * j[i]) * sw, paleGold, glimmer * 0.95, 0.16);
    const penLight = glint * (0.47 + 1.16 * d[i] + 0.83 * glimmer) * sqrt(ready) *
      (0.86 + 0.14 * sin(8 * time + fx * 0.012));
    // Only the grains used by the countdown remain after touchdown.
    const held = i < countGrains * quality ? sandLight : 0;
    const lum = mix(penLight / (1 + 2.1 * flight), held, S(0.63, 1, sweep));
    if (sweep > 0.12) color = i % 3 ? champagne : ivory;
    dust(
      x + (1 - sweep) * 1.02 * sin(p + 19 * a[i]),
      416 + y + (1 - sweep) * cos(p * 0.89 + 19 * h[i]),
      size * (1 + 2.4 * flight),
      size,
      tilt,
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
    goldSky(g, w, t, true);
    finishSilk(g, w, t);
    g.restore();
    return;
  }
  if (dt >= 0) {
    g.fillStyle = "#1B2735";
    g.fillRect(-w/2,733,w,267);
    sky(w, scene, shade, red);
  }
  if (dt < 2) goldSky(g, w, t, false);
  splats.begin(w);
  g.save();
  if (dt > 0 && dt < 0.42) {
    let tremor = 1 - S(0, 0.42, dt);
    g.translate(4 * sin(dt * 101) * tremor, 5 * cos(dt * 83) * tremor);
  }
  if (dt < 0) {
    flyingGold(w, t);
    if (t > TL.PEN.old[0] - 0.11 && p < TL.REFERENCE_IN) arrive(p);
    if (t >= 13 && t < TL.COUNT_IN) gatherGold(w, t);
    if (t >= TL.COUNT_IN) {
      midnightSky(w, t, pulse);
      fiveTides(w, t);
      glow(g, 0, 417, 434, [255, 155, 55], 0.127 + 0.068 * pulse);
      lanternNumber(t, heart, pulse);
    }
  } else {
    nightShow(w, dt, scene);
    dawnRing(w, dt);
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
  if (dt >= 0) {
    g.save();
    g.globalAlpha = S(0, 2, dt);
    lake(w, scene, red, center, pulse);
    g.restore();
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
  if (dt < 0) dialLettering(g, w, t);
  midnightStar(g, w, dt);
  lastDrop(g, w, t);
  finishSilk(g, w, t);
  // Only reveal the December stamp once the last day has been lit.
  const seal = gate(t,trimIn+6,trimIn+6.4,12.96,13.63);
  if (seal) dateSeal(g,min(w,885),seal,true);
  newYearMark(g, w, dt);
  g.restore();
  if (!still) {
    lettering(t);
  }
}
