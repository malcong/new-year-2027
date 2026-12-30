function grad(g, a, b, stops) {
  let brush = g.createLinearGradient(0, a, 0, b);
  stops.forEach((s, i) => brush.addColorStop(i / (stops.length - 1), s));
  return brush;
}
function oval(g, x, y, r, h, fill, a = 0) {
  g.beginPath();
  g.ellipse(x, y, max(0.01, r), max(0.01, h), a, 0, TAU);
  g.fillStyle = fill;
  g.fill();
}
function ring(g, x, y, r, h, color, line = 1, a = 0, b = TAU) {
  g.strokeStyle = color;
  g.lineWidth = line;
  g.beginPath();
  g.ellipse(x, y, r, h, 0, a, b);
  g.stroke();
}
function pine(g, x, y, size, r, col) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.lineCap = 'round';
  g.fillStyle = col;
  g.strokeStyle = col;
  let dir = r() > 0.5 ? 1 : -1;
  g.scale(dir, 1);
  g.lineWidth = 0.044;
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-0.23, -0.34, 0.11, -0.5, -0.04, -0.92);
  g.stroke();
  for (let k = 0; k < 7; k++) {
    let h = 0.22 + k * 0.107,
      dx = (k % 2 ? -1 : 1) * (0.28 + r() * 0.37) * (1 - h * 0.76),
      dy = -h - r() * 0.19;
    g.lineWidth = 0.02;
    g.beginPath();
    g.moveTo(-0.03, -h);
    g.quadraticCurveTo(dx * 0.73, -h - 0.012, dx, dy);
    g.stroke();
    for (let i = 0; i < 18; i++)
      oval(
        g,
        dx + (r() - 0.5) * 0.43,
        dy - 0.027 + r() * 0.062,
        0.04 + r() * 0.105,
        0.016 + r() * 0.026,
        col,
        -0.12,
      );
  }
  g.restore();
}
let painting = null;
function landscape(w) {
  // sky() projects all three independent plates into the current viewport.
  const key = w < 950 ? 'tall' : 'wide';
  if (painting && painting.key === key) return painting;
  const layers = [0, 1, 2].map(i => plates[key + i]);
  if (layers.every(Boolean)) return painting = { key, layers, preview: [] };
  const r = rng(427),
    ss = min(1.52, 3160 / w),
    C = sheet(w * ss, 750 * ss);
  let g = C.getContext('2d');
  g.scale(ss, ss);
  g.translate(w / 2, 0);
  const left = -w / 2;
  g.fillStyle = grad(g, 0, 745, ['#040d26', '#072343', '#005064', '#478193', '#e9ac66']);
  g.fillRect(left, 0, w, 750);
  glow(g, 0, 625, min(w * 0.56, 908), [255, 202, 132], 0.44, 0.31);
  // A distant arm of the opening spiral lies obliquely behind the valley.
  // Keep its grain locked to the sky, independent of the moving water.
  const veil = sheet(min(1200, ceil(w * 0.62)), 460);
  const vg = veil.getContext('2d'), stars = vg.createImageData(veil.width, veil.height);
  for (let j = 0, i = 0; j < veil.height; ++j) {
    for (let k = 0; k < veil.width; ++k, i += 4) {
      const x = (k / veil.width - 0.5) * w / 1000, y = j / veil.height * 0.75;
      const v = y - 0.183 + 0.21 * x - 0.113 * sin(4.14 * x + 0.67);
      const m = filament(3.6 * x + 33, 6.3 * v - 9);
      const f = filament(x * 9 - 11, 14 * v + 3.3 * m);
      const dy = v + 0.14 * (m - 0.5) + 0.061 * (f - 0.5);
      const ridge = exp(-dy * dy * 92);
      const dust = 0.47 + 0.53 * sin(17 * x - 2 * f);
      const gain = (0.22 + 0.93 * f * f) * (0.36 + 1.22 * m * m) * (0.81 + 0.23 * dust);
      stars.data[i] = 58 + 129 * dust;
      stars.data[i + 1] = 171 + 22 * m;
      stars.data[i + 2] = 207 + 36 * f;
      stars.data[i + 3] = 255 * gain * (0.72 * ridge + 0.49 * exp(-abs(dy + 0.03) * 82));
    }
  }
  vg.putImageData(stars, 0, 0);
  g.save();
  g.globalCompositeOperation = 'screen';
  g.drawImage(veil, left, 0, w, 750);
  const random = rng(7418);
  for (let i = 0; i < min(19200, 10 * w); ++i) {
    const x = (random() - 0.5) * w;
    const y = 183 - 0.21 * x + 113 * sin(0.00414 * x + 0.67) +
      (random() + random() + random() - 1.5) * (95 + 155 * random());
    const grain = random(), a = random();
    const rad = 0.8 + 2.1 * a ** 13;
    g.globalAlpha = (0.17 + 0.78 * grain ** 4) * (0.67 + 0.26 * sin(0.022 * x + y * 0.035));
    g.fillStyle = i % 4 ? '#accbe6' : '#ffda9b';
    g.fillRect(x, y, rad, rad);
  }
  g.restore();
  for (let i = 0; i < 2700; i++) {
    let x = (r() - 0.5) * w,
      y = r() * 570,
      k = r();
    oval(g, x, y, 0.3 + 1.35 * k ** 6, 0.3 + 1.35 * k ** 6, tint(ivory, r() * 0.72 * (0.8 - y / 900)));
  }
  // The two transparent ridge plates are cropped to the bottom of the sky.
  const ranges = [sheet(C.width, ceil(490 * ss)), sheet(C.width, ceil(490 * ss))];
  // Fractal ridges, decreasing atmospheric perspective, dry brush striations.
  const ink = ['#60809a', '#305f7a', '#17475e', '#0b354b', '#092238', '#04142a'];
  for (let j = 0; j < 6; j++) {
    if (j === 0 || j === 4) {
      g = ranges[j === 0 ? 0 : 1].getContext('2d');
      g.setTransform(ss, 0, 0, ss, ss * w / 2, -260 * ss);
    }
    let grid = 2048,
      points = new Float32Array(grid + 1);
    function subdivide(l, b, amp) {
      if (b - l <= 1) return;
      let m = (l + b) >> 1;
      points[m] = (points[l] + points[b]) / 2 + (r() - 0.5) * amp;
      subdivide(l, m, amp * 0.63);
      subdivide(m, b, amp * 0.63);
    }
    subdivide(0, grid, 226);
    let peak = (u, b, width) => exp(-((u - b) ** 2) / width);
    let step = w / grid;
    for (let i = 0; i <= grid; i++) {
      let x = i / grid - 0.5,
        u = abs(x),
        v = x * 2;
      let hills =
        0.76 * peak(x, -0.2 - j * 0.046 + 0.031 * sin(7 * j), 0.0027) +
        0.62 * peak(x, 0.144 + 0.06 * j + 0.048 * sin(j * 3.8), 0.0029) +
        0.53 * peak(x, 0.36 + j * 0.04, 0.00042) +
        0.38 * peak(x, -0.13 - j * 0.048, 0.00061) +
        u * 0.42;
      points[i] =
        581 +
        j * 32.8 +
        points[i] * 0.84 +
        14 * sin(22 * v + 1.5 * j) +
        5 * cos(61 * v + j) -
        hills * (197 + j * 28) -
        u * 31;
      // Lower each ridge about the fixed shoreline and open the distant valley.
      const depth = 0.43 + 0.21 * S(0.035, 0.32, u) + (0.036 * j) / 5;
      points[i] = min(739, 733 - (733 - points[i]) * depth);
    }
    let c = ink[j];
    g.save();
    g.beginPath();
    g.moveTo(left, 750);
    for (let i = 0; i <= grid; i++) g.lineTo(left + i * step, points[i]);
    g.lineTo(w / 2, 750);
    g.closePath();
    g.fillStyle = grad(g, 330, 752, [c, c, j < 4 ? '#54868f' : c]);
    g.fill();
    g.clip();
    for (let i = 0; i < 2600; i++) {
      let l = floor(r() * grid),
        x = left + l * step,
        y = points[l] - 2,
        f = 0.7 + r() ** 1.6 * 87;
      g.fillStyle = r() > 0.37 ? '#00152410' : '#f5f4d507';
      let angle = (x > 0 ? -1 : 1) * 0.52 + 0.25 * cos(x * 0.026 + j);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + f * angle * 0.45 + 5 * sin(i), y + f * 0.62, x + f * angle, y + f);
      g.lineTo(x + r() * 12, y);
      g.fill();
    }
    for (let i = 0; i < 18 && j < 5; i++)
      glow(
        g,
        (r() - 0.5) * w,
        560 + 28 * j + r() * 110,
        125 + r() * 490,
        [253, 235, 202],
        0.08,
        0.05 + r() * 0.055,
      );
    if (j < 4) {
      g.fillStyle = grad(g, 526 + 26 * j, 737, [c + '00', '#90aaac52', '#b1c1b099']);
      g.fillRect(left, 330, w, 420);
    }
    g.restore();
    if (j === 3 || j === 4) {
      for (let i = 0; i < 105; i++) {
        let l = floor(r() * grid),
          x = left + l * step;
        if (abs(x) < w * 0.13 || points[l] > 734) continue;
        pine(g, x, points[l] + 4, 6 + r() ** 3 * 30, r, c);
      }
    }
    if (j > 1) {
      for (let i = 1; i < grid; i++)
        if (points[i] > points[i - 1] && r() < 0.55) {
          g.fillStyle = '#ffd98e66';
          g.fillRect(left + i * step, points[i], step * 1.3, r() * 2 + 0.5);
        }
    }
  }
  for (let side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    let size = min(w * 0.25, 425),
      x = w * 0.5;
    g.fillStyle = '#050f22';
    g.beginPath();
    const bank = u => 604 + 120 * sqrt(u) + 13 * u +
      7 * sin(14 * u + 1.2 * side) + 3 * sin(47 * u) + 2 * cos(89 * u + side);
    for (let i = 0; i <= 240; ++i) {
      const u = i / 240;
      g.lineTo(x - size * u, bank(u) + 1.7 * cos(13.5 * i));
    }
    g.lineTo(x - size, 750);
    g.lineTo(x, 750);
    g.fill();
    for (let i = 0; i < 24; i++) {
      let u = r() * 0.9;
      pine(g, x - size * u, bank(u) + 5, size * (0.075 + r() * 0.16) * (1.1 - u), r, '#050f22');
    }
    g.restore();
  }
  painting = { key, layers: [C, ...ranges], preview: [] };
  return painting;
}
function skyImage(w, depth) {
  const { layers, preview } = landscape(w);
  const image = layers[depth];
  if (quality >= 0.6) return image;
  const width = screenCanvas.width;
  const height = ceil(screenCanvas.height * (depth === 0 ? 0.75 : 0.49));
  if (!preview[depth] || preview[depth].width !== width || preview[depth].height !== height) {
    const small = sheet(width, height);
    small.getContext('2d').drawImage(image, 0, 0, small.width, small.height);
    preview[depth] = small;
  }
  return preview[depth];
}
// Only the diffuse light needs a smaller buffer on software renderers.
// Keep the ridge silhouettes and moving sparks at the full output resolution.
let airPlate;
function airLight(g, w, local) {
  if (quality >= 0.6) {
    dusk(g, w, local);
    eveningLight(g, w, local);
    return;
  }
  const width = ceil(screenCanvas.width * 0.39);
  const height = ceil(screenCanvas.height * 0.39 * 0.75);
  if (!airPlate || airPlate.width !== width || airPlate.height !== height)
    airPlate = sheet(width, height);
  const light = airPlate.getContext('2d', {alpha: false});
  light.setTransform(1, 0, 0, 1, 0, 0);
  light.fillStyle = '#000';
  light.fillRect(0, 0, width, height);
  light.setTransform(width / w, 0, 0, height / 750, width * 0.5, 0);
  dusk(light, w, local);
  eveningLight(light, w, local);
  g.save();
  g.globalCompositeOperation = 'screen';
  g.drawImage(airPlate, -w * 0.5, 0, w, 750);
  g.restore();
}
function sky(w, t, shade, red) {
  const g = view, local = t - TL.CUT + TL.LEAD, dt = local - TL.ZERO;
  const night = S(0.15, 2.4, dt);
  const n = floor(local - TL.COUNT_IN);
  const steps = n < 0 ? 0 : min(TL.COUNTDOWN_SEC, n + S(0, 0.65, local - TL.COUNT_IN - n));
  const breathe = 0.42 + 0.35 * sin(0.57 * local - 0.88) + 0.15 * cos(0.27 * local);
  const push = 0.015 * breathe + 0.074 * gate(local, 2.5, 4.2, 4.44, 6.61) + 0.043 * gate(local, 8.2, 11.76, 12.33, 14.66) + (0.011 * steps) * S(0.56, -0.08, dt);
  const pan = sin(0.37 * local - 0.42);
  const z = 1.018 + push * 0.28;
  g.drawImage(skyImage(w, 0), w * (-0.5 * z + pan * 0.004), 733 * (1 - z), w * z, 750 * z);
  g.fillStyle = tint([4, 10, 28], shade * 0.67 + 0.168 * night);
  g.fillRect(-w / 2, 0, w, 750);
  if (red > 0) {
    g.save();
    g.fillStyle = grad(g, 0, 738, ['#310e22', '#701728', '#b93024', '#ed8d3b']);
    g.globalAlpha = red * 0.91;
    g.fillRect(-w / 2, 0, w, 735);
    g.restore();
  }
  const [a, b, c, d, e, f] = data;
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(g, 0, 654, min(762, w * 0.48), honey, 0.19 + red * 0.58, 0.29);
  for (let i = 0; i < (quality < 0.6 ? 135 : 285); i++) {
    let x = (a[i] - 0.5) * w + 16 * cos(t * 0.32 + 19 * c[i]),
      y = 647 - ((b[i] * 713 + t * (6 + 15 * e[i])) % 713);
    let lum = (0.55 + 0.45 * sin(t * (0.4 + f[i]) + d[i] * 29)) * (0.3 + c[i] * 0.7);
    let k = 0.53 + e[i] ** 5 * 2;
    g.fillStyle = tint(i % 4 ? warm : ivory, lum * 0.85);
    g.fillRect(x, y, k, k);
    if (i % 7 === 0) glow(g, x, y, 4 + k * 5, warm, lum * 0.36);
  }
  g.restore();
  airLight(g, w, local);
  const mid = 1.042 + push * 0.84;
  const near = 1.072 + push * 1.34;
  g.save();
  g.globalAlpha = 0.81 + 0.12 * night;
  g.drawImage(skyImage(w, 1), w * (-0.5 * mid + pan * 0.009), 733 - 473 * mid, w * mid, 490 * mid);
  g.fillStyle = tint([6, 16, 35], 0.14 + shade * 0.39 + 0.11 * night);
  g.fillRect(-w / 2, 0, w, 750);
  g.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; ++i) {
    const x = w * (0.328 * (i - 1) + 0.053 * sin(local * 0.18 + 2 * i));
    const y = 678 - 63 * abs(i - 1) + 9 * cos(0.39 * local + 4 * i);
    const tint = i === 1 ? apricot : i ? shellPink : pearl;
    const blush = 0.26 * gate(local, 5.38, 8.36, 13.77, 16.9) + 0.37 * red;
    if (blush > 0.01) glow(g, x, y - 14, w * 0.33, i === 1 ? honey : rouge, blush, 0.18);
    glow(g, x, y, w * 0.36, tint, (i === 1 ? 0.22 : 0.11) * (1 - 0.69 * night), 0.078);
    glow(g, x - 11, y + 12, w * 0.25, tint, 0.1 * (1 - 0.54 * night), 0.029);
  }
  g.restore();
  g.drawImage(skyImage(w, 2), w * (-0.5 * near + pan * 0.018), 733 - 473 * near, w * near, 490 * near);
}
let reflection = sheet(1, 1);
function lake(w, t, bright, center, pulse) {
  let g = view,
    s = screenCanvas.height / 1000,
    y0 = 733;
  let h = screenCanvas.height * 0.267;
  let R = reflection;
  if (R.width !== screenCanvas.width || R.height !== ceil(h)) {
    R.width = screenCanvas.width;
    R.height = ceil(h);
  }
  let f = R.getContext('2d');
  f.setTransform(1, 0, 0, -1, 0, R.height);
  f.drawImage(screenCanvas, 0, 65 * s, screenCanvas.width, 668 * s, 0, 0, R.width, R.height);
  g.fillStyle = grad(g, y0, 1000, [
    tint(mixColor([23, 64, 81], [83, 38, 42], bright)),
    tint(mixColor([10, 26, 43], [23, 15, 27], bright)),
    tint(mixColor([3, 13, 27], [8, 15, 30], bright)),
  ]);
  g.fillRect(-w / 2, 733, w, 269);
  g.save();
  const midnight = TL.ZERO + TL.CUT - TL.LEAD;
  const absorption = 0.61 - 0.32 * S(midnight, midnight + 4.24, t);
  let rs = R.height / 267;
  for (let y = 0; y < 267; ) {
    let v = y / 267,
      u = 1 + v * 3.4,
      rr = 0.34 * y - 2.4 * t,
      dy = min(267 - y, u * (0.7 + 0.29 * sin(rr)) * (quality < 0.6 ? 2.3 : 1));
    let dx =
      (sin(rr + 3.1 * sin(y * 3.81 + t)) * 0.73 + cos(rr * 1.7 + 2.8 * sin(y * 2.54 + t * 0.55))) *
      u *
      (2 + 4 * v);
    const swell = sin(0.24 * y - 2.3 * t + 2.1 * cos(0.076 * y + t * 0.82));
    dx += v * (3 + 12 * v) * swell;
    g.globalAlpha = (0.83 - absorption * v) * (0.86 + 0.14 * cos(y * 1.75 - t * 1.73));
    // A long wave displaces the reflection vertically as it comes forward.
    const source = clamp(v + v * (1 - v) * (0.095 * swell + 0.044 * sin(2.8 * rr)));
    const margin = max(0.012 * w, abs(dx) + 1);
    g.drawImage(R, 0, source * R.height, R.width, dy * rs,
      dx - w * 0.5 - margin, y0 + y, w + 2 * margin, dy + 1.1);
    y += dy;
  }
  g.globalAlpha = 1;
  // Fog, broken bank lights and their reflections overlap the sampling seam.
  const lit = S(midnight - 0.1, midnight + 1.1, t);
  g.fillStyle = grad(g, 703, 764, ['#06152a00','#06152942','#051327cd','#06142953','#08122800']);
  g.fillRect(-w / 2, 703, w, 61);
  g.fillStyle = grad(g, 733, 1000, ['#07132500', '#030b1b95', '#030a1872']);
  g.fillRect(-w / 2, 733, w, 267);
  g.globalCompositeOperation = 'screen';
  glow(g, center, y0, min(w * 0.57, 747), [220, 199, 162], 0.27 + 0.083 * pulse, 0.037);
  glow(g, center, y0, 288, [255, 177, 83], 0.18, 0.42);
  let [a, b, c, d, e] = data;
  g.fillStyle = '#ffc476';
  for (let j = 0; j < 68; ++j) {
    const i = 35550 + j;
    const x = (a[i] - 0.5) * w * 0.77;
    const bank = 727 + 3 * sin(x * 0.036) - 12 * abs(x / w);
    const y = bank + 7 * (c[i] + e[i] - 1);
    const k = d[i] ** 2 * (0.74 + 0.26 * sin(t * 1.94 + 62 * e[i])) * S(0.39, 0.12, abs(x / w));
    g.globalAlpha = k * (0.31 + 0.67 * lit);
    g.fillRect(x, y, 1.7 + 5 * b[i] ** 3, 1.1 + 1.6 * e[i]);
    if (j % 4 === 1 && k > 0.2) glow(g, x, y, 7 + 20 * c[i], honey, 0.78, 0.84);
    g.globalAlpha *= 0.58;
    g.fillRect(x + 4 * cos(t + j), 1470 - y + 7 * c[i], 4 + 9 * b[i], 1.36);
  }
  g.fillStyle = '#ffda8e';
  for (let i = 0; i < (quality < 0.6 ? 410 : 790); i++) {
    let z = (b[i] + t * 0.035) % 1,
      v = z * z,
      k = 0.37 + 0.36 * sin(4 * t + e[i] * 89 + z * 281) + 0.27 * cos(2.5 * t + 19 * d[i]);
    let x = center + (a[i] - 0.5) * (170 + 500 * z) * c[i] + sin(t + 52 * e[i]) * 14;
    if (i % 4 === 0) x = w * (a[i] - 0.5);
    let y = y0 + v * 270,
      width = (0.28 + d[i] ** 2) * (5 + v * 33);
    let p = clamp(k * (1 - 0.98 * v) * (i % 4 === 0 ? 0.37 : 1));
    g.globalAlpha = p;
    g.fillRect(x, y, width, 0.7 + v * 2.4);
  }
  g.globalAlpha = 1;
  for (let j = 0; j < 3; j++) {
    let k = (t * 0.42 + j * 0.2) % 1;
    ring(
      g,
      center,
      745 + 23 * k,
      k * 510,
      k * (13 + 27 * k),
      tint(warm, (1 - k) * (0.14 + 0.39 * pulse)),
      1 + k * 2,
      0.12 + sin(j),
      PI * 0.94 + sin(j),
    );
  }
  g.restore();
}
