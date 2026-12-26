// The first movement lives in the paper itself. No horizon, horizon reflection,
// literal seasons, calendar medallions or landscape sprites are used here.
const jade = [82, 195, 186],
  pearl = [188, 242, 235],
  mineral = [44, 134, 151],
  cinnabar = [240, 75, 46],
  shellPink = [255, 175, 133],
  honey = [255, 176, 74],
  paleGold = [255, 225, 157],
  deepSea = [43, 104, 132];
let waterCopy;
function preserveWater() {
  const w = screenCanvas.width,
    h = screenCanvas.height;
  if (!waterCopy || waterCopy.width !== w || waterCopy.height !== ceil(h * 0.271))
    waterCopy = sheet(w, ceil(h * 0.271));
  waterCopy
    .getContext('2d')
    .drawImage(screenCanvas, 0, h * 0.729, w, h * 0.271, 0, 0, w, waterCopy.height);
  return waterCopy;
}

// A seeded, periodic value field shared by pigment and feathered edges.
const field = Float32Array.from({ length: 65536 }, rng(70275));
function fleck(x, y) {
  const X = floor(x),
    Y = floor(y),
    a = (Y & 255) << 8,
    b = ((Y + 1) & 255) << 8,
    j = X & 255,
    k = (X + 1) & 255;
  let u = x - X,
    v = y - Y;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  return mix(mix(field[a + j], field[a + k], u), mix(field[b + j], field[b + k], u), v);
}
function filament(x, y) {
  return (
    0.5 * fleck(x, y) +
    0.253 * fleck(y * 2.1, -2.1 * x) +
    0.14 * fleck(x * 4.4, y * 4.4) +
    0.072 * fleck(y * 9.2, -9.2 * x) +
    0.035 * fleck(x * 17.8, y * 17.8)
  );
}
let silkPaper, oxide, veilBase;
// Marbling is computed once. Its contour ridges pool like dilute mineral colour
// collecting on an uneven fibre. Two different projections move in parallax.
function grind() {
  if (silkPaper) return;
  const W = 891,
    H = 540;
  silkPaper = sheet(W, H);
  oxide = sheet(W, H);
  const q = silkPaper.getContext('2d'),
    o = oxide.getContext('2d'),
    d = q.createImageData(W, H),
    e = o.createImageData(W, H),
    a = d.data,
    b = e.data;
  let r = rng(529);
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i += 4) {
      const X = x / W,
        Y = y / H;
      let u = 5.9 * X + 2.4 * Y,
        v = Y * 4.3 - X * 1.7;
      let f = filament(u + 18, v + 0.87),
        z = filament(u * 0.85 - 6, v * 0.94 + 6);
      let m = filament(u + 2.85 * f, v + 2.2 * z);
      let swirl = v + 2.33 * z + 0.7 * m + 2.48 * f;
      let intensity = filament(2 * u + m, 2.19 * swirl);
      let veins = abs(m + 0.23 * intensity - 0.65);
      let stria = exp(-99 * veins) + 0.54 * exp(-150 * abs(veins - 0.035));
      let val = (0.1 + 0.89 * intensity ** 2 + stria * 0.31) * (0.62 + 0.38 * cos(swirl * 3.4));
      let dist = (Y - 0.71 + 0.27 * X + f * 0.21 - 0.08) * 3;
      let stain = exp(-dist * dist) * (0.43 + 1.36 * val) * (0.62 + 0.48 * sin(swirl * 7.3));
      let k = val * 0.66 + stain * 0.46,
        g = (r() - 0.5) * (4.9 + 8 * k);
      a[i] = 3 + g + 28 * k;
      a[i + 1] = 12 + g + 74 * k;
      a[i + 2] = 25 + g + 87 * k;
      a[i + 3] = 255;
      b[i] = 38 + 110 * k + 56 * stria;
      b[i + 1] = 16 + 54 * k;
      b[i + 2] = 12 + 41 * k;
      b[i + 3] = 255 * min(1, stain * 0.85 + stria * 0.14);
    }
  q.putImageData(d, 0, 0);
  o.putImageData(e, 0, 0);
}
function silkGround(w, t, cover, opacity) {
  grind();
  let W = max(w, 1230),
    u = sin(t * 0.173),
    z = 1.16 + 0.045 * sin(0.32 * t);
  if (!veilBase || veilBase.width !== screenCanvas.width || veilBase.height !== screenCanvas.height)
    veilBase = sheet(screenCanvas.width, screenCanvas.height);
  // Use an isolated pass only during the handoff to the old year.
  const g = opacity === 1 ? view : veilBase.getContext('2d');
  g.save();
  if (g !== view) {
    let s = veilBase.height * 0.001;
    g.setTransform(s, 0, 0, s, veilBase.width * 0.5, 0);
  }
  g.drawImage(silkPaper, -W * (z * 0.5 + 0.052 * u), 500 - 500 * z + 31 * cos(0.34 * t), W * z, 1000 * z);
  let ember = cover ? 0.26 : gate(t, 9.7, 16.5, 17.92, 21.64);
  let tide = cover ? 0.65 : gate(t, 3.2, 7.1, 8.9, 14.8) + 0.58 * gate(t, 18.2, 20.7, 22, 24.73);

  g.globalCompositeOperation = 'screen';
  if (ember > 0.002) {
    g.globalAlpha = ember * 0.95;
    g.drawImage(oxide, -W * (0.64 - 0.078 * u), -110 + 60 * cos(0.28 * t), W * 1.26, 1290);
    g.globalAlpha = 1;
  }
  glow(g, -0.24 * w + 107 * u, 486 + 62 * cos(t * 0.45), 790, jade, 0.065 + 0.188 * tide, 0.62);
  glow(
    g,
    0.19 * w - 82 * u,
    365 + 55 * u,
    636,
    mixColor(shellPink, cinnabar, ember),
    0.025 + ember * 0.3,
    0.76,
  );
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = grad(g, 0, 1000, ['#020819c1', '#0511243b', '#06162725', '#020c1f82', '#020817f4']);
  g.fillRect(-w * 0.5, 0, w, 1000);
  if (cover) glow(g, 0, 183, 664, [3, 10, 23], 0.68, 0.38);
  g.restore();
  if (g !== view) {
    view.save();
    view.globalAlpha = opacity;
    view.drawImage(veilBase, -w / 2, 0, w, 1000);
    view.restore();
  }
}

function glint(g, x, y, r, c, p, stretch = 1) {
  if (p <= 0) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha *= p;
  glow(g, x, y, r * 3.4, c, 0.17, 0.72);
  glow(g, x, y, r, c, 0.52, 0.68);
  glow(g, x, y, r * stretch, c, 0.57, 0.033);
  glow(g, x, y, r * 0.137, ivory, 0.96, 0.76);
  oval(g, x, y, max(1, r * 0.035), max(1, r * 0.032), '#fff9df');
  g.restore();
}
function drift(t, w, power, wait) {
  const [a, b, c, d, e, f, h, j] = data;
  let n = quality < 0.6 ? 650 : 1280;
  for (let i = 0; i < n; i++) {
    let front = i < 42,
      z = c[i],
      dt = t * (0.35 + 0.82 * e[i]),
      wt = 1 - wait * 0.77;
    let x = ((a[i] - 0.5) * w * 1.13 + 45 * sin(dt * 0.36 + 8 * d[i])) * wt;
    let y = 422 + ((b[i] - 0.5) * 825 + 51 * sin(dt * 0.46 + 8 * f[i])) * wt;
    let lum =
      (0.49 + 0.47 * sin(dt * 0.92 + j[i] * 74)) *
      (0.27 + 0.87 * h[i]) *
      power *
      gate(y, -10, 100, 693, 790);
    let r = front ? 9 + 17 * z : 1 + 3.28 * z ** 5;
    let col = i % 4 ? (i % 7 ? paleGold : pearl) : jade;
    dust(x, y, r, r * 0.86, 0.1, col, lum * (front ? 0.17 : 0.8));
    if (!front && i % 14 === 2) dust(x, y, r * 5, r * 3.3, 0.5, col, lum * 0.24);
  }
}
// Each control point records x, y, and the pressure of the brush. Catmull-Rom
// interpolation also transports a local normal for the individual filaments.
function stroke(points, ink, t, k, seed, prefix, tail, energy = 1) {
  if (k < 0.007 || prefix <= tail + 0.003) return;
  let g = view,
    steps = quality < 0.6 ? 88 : 148,
    low = quality < 0.6;
  let path = new Float32Array((steps + 1) * 7);
  let dist = points.length - 1;
  for (let q = 0; q <= steps; q++) {
    let u = q / steps,
      v = u * dist,
      i = min(dist - 1, floor(v)),
      s = v - i,
      j = q * 7;
    let A = points[max(0, i - 1)],
      B = points[i],
      C = points[i + 1],
      D = points[min(dist, i + 2)];
    for (let l = 0; l < 3; l++) {
      let a = A[l],
        b = B[l],
        c = C[l],
        d = D[l];
      path[j + l] = b + 0.5 * s * (c - a + s * (2 * a - 5 * b + 4 * c - d + s * (3 * b - 3 * c + d - a)));
    }
    path[j + 1] += sin(seed + u * 6.5 + t * 0.78) * 13 + 6 * sin(seed * 0.2 + 16 * u - 1.12 * t);
    path[j] += 18 * sin(4 * u + seed + 0.9 * t);
    path[j + 2] =
      max(0.001, path[j + 2]) *
      gate(u, tail - 0.004, tail + 0.14, prefix - 0.16, prefix + 0.002) *
      (0.88 + 0.19 * sin(16 * u + t * 0.97 + seed));
    path[j + 5] = sin(11 * u - 0.73 * t + seed) * 0.5 + 0.43 * cos(26 * u - 1.14 * t + seed);
    path[j + 6] = u;
  }
  let start = max(0, floor(steps * tail)),
    stop = min(steps, ceil(steps * prefix));
  for (let q = start; q <= stop; q++) {
    let j = q * 7,
      a = max(0, j - 7),
      b = min(steps * 7, j + 7);
    let dx = path[b] - path[a],
      dy = path[b + 1] - path[a + 1],
      mag = max(0.01, sqrt(dx * dx + dy * dy));
    let w = path[j + 2];
    path[j + 3] = (-dy / mag) * w;
    path[j + 4] = (dx / mag) * w;
    if (q % 3 === 0 && w > 1) {
      let angle = Math.atan2(dy, dx);
      dust(path[j], path[j + 1], max(44, w * 1.75), w * 2.6, angle, ink[0], 0.053 * k * energy);
      dust(path[j], path[j + 1], max(33, w), w * 1.18, angle, ink[1], 0.041 * k * energy);
    }
  }
  const rng0 = rng(seed);
  const bloomInk = seed === 84 || seed === 35;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.lineJoin = 'round';
  g.lineCap = 'round';
  // Strands split and reunite along the length. Quiet zones become flying white.
  let count = low ? 40 : 87;
  for (let i = 0; i < count; i++) {
    let base = ((i + 0.5) / count) * 2 - 1,
      z = rng0(),
      rough = rng0(),
      seed0 = rng0(),
      hair = i % 4 === 0;
    let off = base + 0.041 * sin(9 * base + t * 0.82 + seed);
    let mass = gate(base, -1.025, -0.68, 0.79, 1.03) * (0.73 + 0.27 * cos(17 * base + t * 0.49));
    let freq = 10 + rough * 4,
      thick = i % 9 === 0;
    let highlight = base > 0.71 || base < -0.87 || abs(base - 0.24) < 0.047;
    let col = highlight ? ink[2] : base < -0.3 ? ink[0] : base < 0.39 ? ink[1] : ink[0];
    let gain = (highlight ? 0.6 : 0.35) * (0.22 + 0.76 * z) * k * mass * energy * (bloomInk ? 0.76 : 1);
    g.strokeStyle = tint(col);
    g.lineWidth = (thick ? 6 + 7 * z : hair ? 1.36 + z : 0.55 + 1.48 * z) * (low ? 1.45 : 1);
    g.globalAlpha = clamp(gain * (thick ? 0.125 : hair ? 0.96 : 0.7) * (low ? 1.65 : 1));
    g.beginPath();
    let startAt = start + floor(seed0 * steps * 0.047),
      end = stop - floor(steps * 0.079 * z);
    for (let j = startAt; j <= end; j++) {
      let a = j * 7,
        u = path[a + 6],
        w = path[a + 2],
        xx = path[a],
        yy = path[a + 1];
      let warp =
        sin(freq * u - t * 0.84 + seed + base * 3) * 0.138 +
        path[a + 5] * 0.12 * sin(base * 6 + seed) +
        0.047 * sin(29 * u + 7 * base - t * 1.7) +
        0.025 * sin(49 * u + base * 17 + seed + t * 0.52);
      let d =
        off +
        warp +
        0.046 * rough * sin(12 * u + seed0 * 40 + t) +
        0.022 * z * cos(49 * u - 2 * t + rough * 4);
      if (bloomInk)
        d += 0.13 * rough * sin(u * 19 - 1.26 * t + base * 8) + 0.11 * cos(u * 11 + 0.75 * t + base * 6);
      let px = xx + path[a + 3] * d,
        py = yy + path[a + 4] * d;
      if (
        j === startAt ||
        w < 2 ||
        sin(13 * u + seed0 * 14 - t * 0.96) + sin(49 * u + base * 32 + t) < -1.41 + 0.53 * rough
      )
        g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();
  // Golden powder, transparent wash, and out-of-focus pigment travel at
  // different velocities. Stable sample indices make backward seeks repeatable.
  let [a, b, c, d, e, f, h, l, m] = data,
    amount = floor((low ? 1670 : 4250) * min(1, 0.53 + energy * 0.41));
  let seedOff = (seed * 211) % 52000;
  for (let i = 0; i < amount; i++) {
    let n = i + seedOff;
    let u = (a[n] + t * (0.037 + 0.062 * m[n])) % 1;
    if (u < tail || u > prefix) continue;
    let j = floor(steps * u),
      q = j * 7,
      v = u * steps - j;
    let w = mix(path[q + 2], path[q + 9], v);
    if (w <= 1) continue;
    let distance = 2 * b[n] - 1;
    let wind = sin(u * 9 - t * 0.73 + seed + distance * 2.8);
    let edge = i % 4 === 0;
    if (edge) distance = 0.785 + 0.13 * distance + 0.12 * wind;
    let dy =
      distance +
      0.133 * wind +
      0.066 * cos(18 * u + distance * 6 - t) +
      0.034 * sin(33 * u + distance * 7 + seed);
    let dev = (edge ? 0.13 : bloomInk ? 2.3 : 1.2) * c[n] ** 4 * (w + 56);
    if (bloomInk)
      dy += 0.12 * sin(17 * u - t + distance * 7) + 0.11 * cos(u * 15 + 0.93 * t + distance * 8);
    let x = mix(path[q], path[q + 7], v) + mix(path[q + 3], path[q + 10], v) * dy + dev * (h[n] - 0.5);
    let y =
      mix(path[q + 1], path[q + 8], v) + mix(path[q + 4], path[q + 11], v) * dy + dev * (l[n] - 0.5);
    let size = (1.32 + 3.45 * f[n] ** 3) * (low ? 1.4 : 1);
    let brightness =
      (0.51 + 0.46 * sin(3 * t + 68 * e[n])) * (0.28 + 1.19 * d[n]) * k * energy * min(1, w * 0.06);
    let colour = edge ? ink[2] : i % 3 ? ink[1] : ink[0];
    let theta = Math.atan2(-path[q + 3], path[q + 4]);
    dust(x, y, size * (1 + 0.72 * m[n]), size, theta, colour, brightness * (edge ? 1.42 : 0.76));
    if (i % 36 === 0) dust(x, y, size * 7, size * 5, theta, colour, 0.27 * brightness);
  }
}

const pools = new Map();
function warmPigment() {
  for (let [colour, n] of [
    [pearl, 1],
    [jade, 0],
    [cinnabar, 0],
    [shellPink, 1],
    [apricot, 1],
    [pearl, 0],
  ])
    stain(view, 0, 0, 0, 0, 0, colour, 0, 0, n);
}
function stain(g, x, y, w, h, angle, ink, alpha, time, n) {
  let key = ink.join() + n,
    stamp = pools.get(key);
  if (!stamp) {
    const W = 450,
      H = 262;
    stamp = sheet(W, H);
    const c = stamp.getContext('2d'),
      pixels = c.createImageData(W, H),
      arr = pixels.data;
    for (let j = 0, i = 0; j < H; j++)
      for (let l = 0; l < W; l++, i += 4) {
        const u = (2 * l) / W - 1,
          v = (2 * j) / H - 1;
        let a = filament(3 * u + 1 + 13 * n, 2.9 * v + 7);
        let b = filament(1.81 * u + 1.58 * a, 1.74 * v + 1.53 * a + 11 * n);
        let k = (u + 0.22 * (a - 0.5)) ** 2 + (v + 0.21 * sin(u * 3.1 + n) + 0.18 * (b - 0.5)) ** 2;
        let density = k + 0.83 * (a - 0.5) + 0.83 * (b - 0.5);
        let edge = abs(density - 0.44);
        let rim =
          0.29 * exp(-edge * 58) +
          0.18 * exp(-abs(edge - 0.036) * 98) +
          0.1 * exp(-abs(edge - 0.078) * 113);
        let val =
          (0.54 * S(0.51, 0.24, density) + rim + 0.3 * S(0.87, 0.66, density)) * (0.015 + 0.95 * b * b);
        arr[i] = ink[0];
        arr[i + 1] = ink[1];
        arr[i + 2] = ink[2];
        arr[i + 3] = 255 * clamp(val * gate(k, -1, 0, 0.46, 0.95));
      }
    c.putImageData(pixels, 0, 0);
    pools.set(key, stamp);
  }
  if (alpha < 0.005) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.translate(x, y);
  for (let i = 0; i < 3; i++) {
    let a = time * 0.48 + n + i * 1.6,
      sy = h * (0.75 + 0.26 * cos(a)),
      sx = w * (1 + 0.26 * sin(a));
    g.save();
    g.rotate(angle + 0.28 * sin(a) + i * 0.067);
    g.globalAlpha = alpha * (i === 0 ? 0.77 : 0.52);
    g.drawImage(stamp, -sx * (0.51 + 0.14 * sin(a)), -sy * 0.5, sx, sy);
    g.restore();
  }
  g.restore();
}
