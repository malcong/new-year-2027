// The moving spine carries the light, fins and drifting gold leaf.
// The fish and the luminous trace are drawn in the same coordinates as the lake.
const leafGold = [255, 198, 88],
  persimmon = [255, 91, 43],
  apricot = [255, 211, 155];
// Course of the second swim. Positions are in screen widths from the centre.
// Sample by distance so the nose can slow without shortening the tail.
const leapRoute = [
  [7.12, -1.03, 1020],
  [8.25, -0.55, 795],
  [8.71, -0.366, 688],
  [9.12, -0.242, 450],
  [9.56, -0.036, 286],
  [10.04, 0.191, 193],
  [10.4, 0.277, 225],
  [10.74, 0.248, 332],
  [11.23, 0.132, 458],
  [11.69, 0.046, 575],
  [12.02, 0, 738],
  [12.41, -0.029, 1035],
  [12.9, -0.043, 1244],
];
let trackCache;
function watercourse(w) {
  const prev = trackCache;
  if (prev && prev.w === w) return prev;
  const keys = leapRoute,
    len = keys.length,
    path = [];
  const xfit = w <= 2020 ? w : 2020 + (w - 2020) * 0.55;
  const at = (i, k, u) => {
    const r = keys[i],
      v = keys[i + 1],
      l = keys[max(0, i - 1)],
      n = keys[min(len - 1, i + 2)];
    const sa = (v[k] - l[k]) / (v[0] - l[0]),
      sb = (n[k] - r[k]) / (n[0] - r[0]);
    return mix(r[k], v[k], u * u * (3 - 2 * u)) + u * (1 - u) * (v[0] - r[0]) * ((1 - u) * sa - u * sb);
  };
  let i = 0,
    dist = 0;
  const start = keys[0][0],
    step = 1 / 180,
    H = min(1, 0.58 + w / 3200);
  for (let k = 0; k <= (keys[len - 1][0] - start) * 180; k++) {
    const clock = start + k * step;
    if (i < len - 2 && clock >= keys[i + 1][0]) i++;
    let u = (clock - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
    let y0 = at(i, 2, u);
    let x = at(i, 1, u) * xfit,
      y = y0 < 410 ? 410 + (y0 - 410) * H : y0;
    if (k) dist += Math.hypot(x - path[k - 1][0], y - path[k - 1][1]);
    path.push([x, y, dist]);
  }
  function distance(t) {
    let n = clamp((t - start) / (step * (path.length - 1))) * (path.length - 1),
      j = min(path.length - 2, floor(n));
    return mix(path[j][2], path[j + 1][2], n - j);
  }
  function pos(d) {
    let a = 0,
      b = path.length - 1;
    while (b > a + 1) {
      const m = (a + b) >> 1;
      if (path[m][2] <= d) a = m;
      else b = m;
    }
    const p = path[a],
      q = path[b],
      u = clamp((d - p[2]) / (q[2] - p[2]));
    return [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  }
  return (trackCache = { w, distance, pos });
}
function passTime(time) {
  const [a, b, c] = TL.LEAP;
  const r = [8.49, 10.19, 12.02];
  return time < b ? mix(r[0], r[1], (time - a) / (b - a)) : mix(r[1], r[2], (time - b) / (c - b));
}
function courseBody(w, time, beat) {
  const t = passTime(time),
    river = watercourse(w);
  const distance = river.distance(t);
  const turn = gate(t, 9.76, 10.33, 10.54, 11.18);
  const close = gate(t, 8.74, 9.43, 9.72, 10.58);
  const length = min(w * 0.73, 687) * (0.96 - 0.18 * turn + 0.31 * close);
  const roll = sin(beat * 0.76 - 0.4) * (0.41 + 0.54 * close);
  const Z = (length / 690) * (0.94 + 0.29 * close);
  let rows = [];
  // Filter the curvature across the head. Let the fins and tail sweep wider.
  const raw = [];
  for (let j = -1; j <= 121; j++) {
    let v = max(0, j / 120);
    const d = distance - length * v * (1 + 0.105 * close * (1 - v));
    const width = length * (0.102 - 0.04 * v);
    const p = river.pos(d - width),
      r = river.pos(d + width),
      q = river.pos(d);
    const angle = Math.atan2(r[1] - p[1], r[0] - p[0]);
    const undulation =
      Z * (8 * v + 63 * v * v) * sin(beat - 7.13 * v) + Z * 24 * v * v * cos(0.74 * beat - 11 * v);
    const x = (r[0] + p[0] + q[0] * 4) / 6 - sin(angle) * undulation;
    // The spine lifts off the lake a moment before the tips, then coasts
    // under the crest. Foreshortening keeps the two fins apart in projection.
    const lift = gate(t, 8.93, 9.31, 9.57, 9.91) * S(0.29, 0.86, v) * 71;
    const arc = gate(t, 10.32, 10.69, 10.87, 11.08) * S(0, 0.33, v) * 21;
    const y = (r[1] + p[1] + q[1] * 4) / 6 + cos(angle) * undulation + arc - lift;
    raw.push([x, y]);
  }
  for (let j = 0; j <= 120; j++) {
    let v = j / 120,
      r = clamp(v / 0.664),
      p = raw[j + 1];
    let theta = Math.atan2(raw[j][1] - raw[j + 2][1], raw[j][0] - raw[j + 2][0]);
    let width =
      Z * (69 * pow(max(0, sin(PI * pow(r, 0.76))), 0.62) * (1 - 0.86 * r) + 11 * S(0.3, 0.62, v));
    width *= 1 + 0.045 * cos(beat - 7 * v) + 0.1 * close * (1 - r) + 0.048 * roll;
    rows.push([p[0], p[1], -sin(theta), cos(theta), width, theta]);
  }
  return { rows, Z, river, distance, turn, close, length };
}
function slipstream(w, time, k, body) {
  const { rows, Z, river, distance, turn, close, length } = body;
  const [a, b, c, d, e, f, h, l] = data,
    g = view;
  const low = quality < 0.65;
  const trail = min(w * 0.88, 1260) * 1.22;
  const tail = distance - length * 0.6;
  const root = river.pos(tail),
    base = rows[72];
  const pts = [];
  // The ribbon is advected along the travelled path and widens as it settles.
  for (let i = 0; i <= 110; i++) {
    let u = i / 110,
      q = river.pos(tail - u * trail),
      r = river.pos(tail - u * trail - 2.7);
    let theta = Math.atan2(q[1] - r[1], q[0] - r[0]);
    const width = Z * (27 + 106 * u + 39 * sin(PI * u)) * sqrt(u);
    let off = width * (0.44 * sin(10 * u - time * 3) + 0.15 * sin(21 * u + time * 2));
    const drag = S(0.33, 0, u);
    pts.push([
      q[0] - sin(theta) * off + drag * (base[0] - root[0]),
      q[1] + cos(theta) * off + drag * (base[1] - root[1]),
      theta,
      width,
    ]);
  }
  g.save();
  g.globalCompositeOperation = 'screen';
  const fog = k * (0.16 + 0.19 * turn + 0.09 * close);
  glow(g, rows[26][0], rows[26][1], 328 * Z, persimmon, fog, 0.73);
  const count = low ? 19 : 44;
  for (let j = 0; j < count; j++) {
    const amp = b[j] * 2 - 1;
    g.beginPath();
    const end = clamp(0.41 + 0.65 * f[j]) * 110;
    for (let i = 0; i < end; i++) {
      let [x, y, theta, width] = pts[i],
        v = i / 110;
      const shift =
        width *
        (amp + 0.2 * sin(16 * v + amp * 5 - time * 3) + 0.114 * sin(22 * v + amp * 23 + time * 1.1));
      x -= sin(theta) * shift;
      y += cos(theta) * shift;
      if (i === 0 || sin(19 * v + j + time * 1.7) > 0.89) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.lineWidth = (0.76 + d[j] ** 4 * 2.25) * (low ? 1.3 : 1);
    g.strokeStyle = tint(
      j % 3 === 1 ? pearl : j % 3 === 2 ? apricot : leafGold,
      k * (0.033 + 0.17 * (1 - a[j])) * (low ? 1.27 : 1),
    );
    g.stroke();
  }
  g.restore();
  for (let i = 0; i < (low ? 1540 : 3500); i++) {
    let j = 1980 + i;
    const u = (a[j] + 0.27 * time * (0.65 + c[j])) % 1;
    const n = u * 110,
      m = n | 0,
      pt = pts[m],
      next = pts[m + 1];
    const x = mix(pt[0], next[0], n - m),
      y = mix(pt[1], next[1], n - m),
      q = pt[2];
    const spread = (pt[3] + 21) * (b[j] - 0.5) * (1.48 + 2.81 * h[j] ** 4);
    let r = 1.24 + 3.37 * d[j] ** 4;
    let opacity =
      k * gate(u, 0, 0.14, 0.33, 1) * (0.36 + 0.62 * e[j]) * (0.59 + 0.4 * sin(5 * time + l[j] * 16));
    const px = x - sin(q) * spread,
      py = y + cos(q) * spread;
    dust(
      px,
      py,
      r * (1.32 + 3 * f[j] + turn),
      r,
      q,
      i % 6 ? (i % 3 ? apricot : leafGold) : pearl,
      opacity,
    );
    if (i % 16 === 0) dust(px, py, r * 9, r * 5, q, honey, opacity * 0.22);
  }
  // Pressure wakes fork over the shoulders, peel off the caudal fin
  // and roll into a pair of eddies. Nearby flecks stretch in the current.
  const t0 = time * 0.59,
    particles = low ? 820 : 2320;
  for (let i = 0; i < particles; i++) {
    const j = 10590 + i,
      side = i % 2 ? 1 : -1;
    const u = (b[j] + t0 * (0.81 + 0.46 * d[j])) % 1;
    const projection = clamp((u - 0.03) * 1.44);
    const row = rows[floor(projection * 119)];
    const theta = row[5],
      px = cos(theta),
      py = sin(theta);
    const phase = (u * 7.6 - 2.2) * side + c[j] * 0.51 + sin(time * 5.4 - 7 * u) * 0.52;
    const depth = e[j] ** 5;
    const offset = Z * (15 + depth * 210 + 55 * l[j] + sin(PI * projection) * 83);
    const whirl = Z * (14 + 84 * S(0.2, 0.84, u)) * (0.52 + 0.48 * a[j]);
    const ds = Z * (39 - 137 * u) + cos(phase) * whirl;
    const dn = side * (offset + row[4]) + sin(phase) * whirl;
    const x = row[0] + px * ds - py * dn,
      y = row[1] + py * ds + px * dn;
    const radius = (1.1 + 1.55 * h[j] + 8 * depth ** 3) * (low ? 1.28 : 1);
    const light =
      k *
      gate(u, 0.01, 0.19, 0.48, 1) *
      (0.3 + 0.69 * f[j]) *
      (0.46 + 0.31 * sin(19 * c[j] + 6 * time)) *
      (1 - 0.65 * depth);
    dust(
      x,
      y,
      radius * (1.29 + close * 2.8 + turn),
      radius,
      theta + 0.23 * cos(phase),
      i % 7 === 0 ? pearl : i % 3 === 0 ? cinnabar : apricot,
      light,
    );
    if (depth > 0.88) dust(x, y, radius * 4.8, radius * 2.4, theta, apricot, light * 0.26);
  }
  const sweep = gate(time, 10.12, 10.31, 10.35, 10.89);
  if (sweep > 0) {
    const [x, y] = river.pos(river.distance(10.25));
    glint(g, x, y, 87 * max(0.67, Z), apricot, sweep * k * 0.95, 1.9);
    for (let i = 0; i < (low ? 285 : 650); i++) {
      let angle = TAU * a[i],
        s = clamp((time - 10.14) / 0.64),
        dist = s * (40 + 337 * b[i] ** 2) * min(1, w / 1070);
      dust(
        x + cos(angle) * dist,
        y + sin(angle) * dist * 0.81 + 87 * s * s,
        2 + 8 * e[i],
        1.82,
        angle,
        i % 2 ? pearl : ivory,
        sweep * 0.94 * k * e[i],
      );
    }
  }
}

function leapingCarp(w, t, alpha) {
  if (alpha < 0.001) return;
  const beat = leapBeat(t),
    body = courseBody(w, t, beat);
  slipstream(w, t, alpha * 0.87, body);
  waterThreads({ ...body, beat, side: false }, t, alpha, 3, 0.16 * w);
  brightWake(w, t, alpha, body, beat);
}
// The same lit grains rest in the cover's longer, slowly undulating silhouette.
function coverCarp(w, t, alpha, pull) {
  const beat = t * 0.84,
    points = [];
  const length = min(w * 0.58, 726) * (1 - pull * 0.61);
  let x = length * 0.406 + cos(beat * 0.48) * length * 0.036;
  let y = 559 + 16 * sin(beat * 0.72) - 0.043 * length;
  for (let j = 0; j <= 121; j++) {
    const v = j / 120;
    const theta =
      -0.2 +
      0.088 * sin(beat * 0.75) +
      0.24 * sin(beat - 0.86 - 5 * v) +
      0.45 * v * sin(beat * 0.54 - 6 * v) +
      0.43 * v * sin(beat * 1.08 - 8 * v);
    if (j) {
      x -= (cos(theta) * length) / 120;
      y -= (sin(theta) * length) / 120;
    }
    points.push([x, y, 1]);
  }
  const body = finSpine(points, length, beat, false);
  waterThreads(body, t * 0.37, alpha, 3, w * 0.25);
}
function frontispiece(w, t, pull) {
  const g = view,
    z = min(w / 1650, 1.6) * (1 - pull * 0.43),
    zv = min(1.16, w / 1190) * (1 - pull * 0.32);
  let power = 0.87 + 0.12 * sin(0.76 * t);
  drift(t, w, 0.68, pull);
  const path = (pts) => pts.map(([x, y, r]) => [x * z, 539 + y * zv, r * (0.29 + 0.71 * zv)]);
  stain(g, -262 * z, 539, 1143 * z, 432 * zv, -0.15, pearl, 0.54, t * 0.55, 0);
  stain(g, 438 * z, 573, 1023 * z, 256 * zv, -0.33, shellPink, 0.6, 0.4 * t, 1);
  stroke(
    path([
      [-1120, -91, 5],
      [-810, -33, 67],
      [-596, 53 + 40 * sin(0.48 * t), 103],
      [-247, 102, 76],
      [43, 143, 37],
      [323, 83, 25],
      [508, 14, 16],
      [798, -96, 2],
    ]),
    [deepSea, pearl, paleGold],
    t * 0.62,
    0.78,
    171,
    1,
    0,
    0.91,
  );
  stroke(
    path([
      [1024, -20, 3],
      [804, -111, 53],
      [633, -125, 41],
      [494, -72, 27],
      [298, 32, 11],
      [119, 83, 5],
      [-357, 101, 2],
    ]),
    [cinnabar, honey, ivory],
    t * 0.42,
    0.59,
    129,
    1,
    0,
    0.97,
  );
  coverCarp(w, t, power, pull);
  let x = min(379, 0.304 * w) * (1 - pull * 0.89),
    y = 519 - zv * (101 + 13 * sin(0.7 * t));
  north(g, x, y, 23 + 6 * sin(t * 0.68), paleGold, 0.96, -0.14);
  glint(g, x, y, 102, honey, 0.8, 1.83);
}
function goodTide(w, p) {
  const time = p - TL.CUT;
  // A second strip of luminous ink retreats into the lake.
  let f = gate(time, 1.85, 2.88, 4.12, 5.5) + gate(time, 7.9, 9.6, 11.41, 12.06);
  if (f) {
    let q = min(w / 1700, 1.22),
      s = sin(time * 0.97);
    stroke(
      [
        [-1080 * q, 571, 2],
        [-781 * q, 486 + 64 * s, 46],
        [-522 * q, 556 + 94 * s, 56],
        [-43 * q, 644, 29],
        [407 * q, 570 - 21 * s, 36],
        [871 * q, 453, 56],
        [1000 * q, 317, 1],
      ],
      [mineral, pearl, leafGold],
      time,
      0.48 * f,
      167,
      1,
      0,
      0.72,
    );
  }
  const [begin, , splash] = TL.LEAP;
  if (time > 8.42 && time < 11.55) breach(w, time);
  const leap = gate(time, begin, begin + 0.39, splash + 0.01, splash + 0.53);
  if (leap) leapingCarp(w, time, leap);
  if (time > splash - 0.05) waterCrown(w, time);
}
// The palette moves from cool silk to vermilion to the candle colour of the numerals.
function preludeLight(w, p, t) {
  const v = p - TL.CUT,
    left = TL.ZERO - t;
  const k = gate(v, 0.01, 0.51, 12.1, 14.8),
    beat = gate(v, 8.05, 9.68, 11.1, 12.26);
  const g = view;
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(g, -w * 0.28, 402, min(w * 0.57, 915), [33, 129, 165], k * 0.26, 0.62);
  glow(g, 0.29 * w, 416, min(w * 0.7, 946), persimmon, k * (0.217 + 0.21 * beat), 0.75);
  glow(g, 0, 668, min(w * 0.54, 826), [255, 166, 83], k * (0.29 + 0.17 * beat), 0.23);
  glow(g, 0, 687, min(w * 0.32, 381), apricot, k * 0.48, 0.097);
  glow(g, w * 0.14, 662, w * 0.44, leafGold, k * 0.37, 0.016);
  let blush = gate(left, 0.4, 1.54, 13.2, 16.4) * (0.16 + 0.72 * S(5, 0, left));
  glow(g, 0, 714, 520, nectar, blush * 0.58, 0.23);
  glow(g, 0, 704, w * 0.5, persimmon, blush * 0.35, 0.51);
  g.restore();
}
function echoLight(w, p, t, alpha, pulse) {
  if (alpha <= 0) return;
  let g = view;
  let v = p - TL.CUT,
    hit = v - TL.LEAP[2];
  let splash = gate(hit, -0.1, 0.08, 0.25, 1.73);
  let glowK = gate(v, 1.85, 4.33, 11.6, 13.4) * 0.33;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = alpha;
  glow(g, 0, 734, min(w * 0.3, 525), honey, glowK + 0.39 * pulse + 0.47 * splash, 0.12);
  glow(g, 0, 739, 161, ivory, 0.45 * pulse + 0.46 * splash, 0.11);
  if (splash > 0) {
    for (let j = 0; j < 4; j++) {
      let u = clamp((hit - 0.092 * j) * 0.76);
      if (!u) continue;
      let r = u ** 0.58 * 627;
      ring(g, 0, 742 + 18 * u, r, r * 0.064, tint(honey, (1 - u) * splash * 0.7), 2.91 - 1.8 * u, 0, PI);
    }
  }
  g.restore();
}
