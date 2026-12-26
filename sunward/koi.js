// The moving spine carries the light, fins and drifting gold leaf.
// Both leaps use the same particle skin.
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
  [9.56, -0.046, 268],
  [10.04, 0.159, 179],
  [10.4, 0.258, 230],
  [10.74, 0.257, 365],
  [11.23, 0.142, 475],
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
  function sample(t) {
    let n = clamp((t - start) / (step * (path.length - 1))) * (path.length - 1),
      j = min(path.length - 2, floor(n));
    return mix(path[j][2], path[j + 1][2], n - j);
  }
  // Travel by arc length through the turn. Match the incoming and
  // outgoing velocity at water contact so the nose never stops at the crest.
  const startTime = 8.71, endTime = TL.LEAP[2], span = endTime - startTime;
  const first = sample(startTime), last = sample(endTime);
  const startSpeed = (sample(startTime + step) - sample(startTime - step)) / (2 * step);
  const endSpeed = (sample(endTime + step) - sample(endTime - step)) / (2 * step);
  function distance(t) {
    if (t <= startTime || t >= endTime) return sample(t);
    const u = (t - startTime) / span;
    return mix(first, last, S(0, 1, u))
      + span * u * (1 - u) * ((1 - u) * startSpeed - u * endSpeed);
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
function courseBody(w, time, beat) {
  const t = time,
    river = watercourse(w);
  const distance = river.distance(t);
  const turn = gate(t, 9.36, 10.29, 11.18, 12.24);
  const close = gate(t, 8.52, 9.3, 9.47, 10.42);
  const length = min(w * 0.73, 687) * (0.94 - 0.13 * turn + 0.14 * close);
  const roll = sin(beat * 0.76 - 0.4) * (0.41 + 0.54 * close);
  const Z = (length / 690) * (0.95 + 0.21 * close);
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
      Z * (7 * v + 46 * v * v) * sin(beat - 7.13 * v) + Z * 13 * v * v * cos(0.74 * beat - 11 * v);
    const x = (r[0] + p[0] + q[0] * 4) / 6 - sin(angle) * undulation;
    // The spine lifts off the lake a moment before the tips, then coasts
    // under the crest. Foreshortening keeps the two fins apart in projection.
    const lift = gate(t, 8.76, 9.36, 9.52, 10.23) * S(0.29, 0.86, v) * 46;
    const arc = gate(t, 10.26, 10.73, 10.85, 11.37) * S(0, 0.33, v) * 16;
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
  return { rows, Z, beat, side: false };
}
function leapingCarp(w, t, alpha) {
  if (alpha < 0.001) return;
  const beat = leapBeat(t),
    body = courseBody(w, t, beat);
  waterThreads(body, t, alpha, 3, 0.16 * w);
}
function goodTide(w, p) {
  const time = p - TL.CUT;
  // A second strip of luminous ink retreats into the lake.
  let f = gate(time, 1.85, 2.88, 4.12, 5.5);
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
