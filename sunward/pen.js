// Arc-length samples for the 2026 brush and the 2027 ignition sites.
const strokeMasters = {
  oldTwo: [
    [-441, -63, 24],
    [-464, -49, 24, -488, -150, 3, -389, -158, 7],
    [-305, -166, 28, -278, -81, 35, -331, -6, 17],
    [-360, 33, 7, -435, 85, 4, -468, 135, 7],
    [-438, 138, 21, -351, 136, 23, -279, 137, 22],
    [-274, 126, 9, -274, 108, 4, -274, 86, 2],
  ],
  oldZero: [
    [-122, -161, 5],
    [-60, -161, 12, -35, -91, 29, -35, 0, 29],
    [-35, 85, 28, -57, 161, 9, -122, 161, 5],
    [-187, 161, 10, -212, 97, 28, -212, 0, 29],
    [-212, -89, 27, -190, -161, 10, -122, -161, 5],
  ],
  oldSix: [
    [445, -161, 3],
    [367, -155, 9, 295, -93, 21, 294, 30, 26],
    [291, 127, 26, 340, 161, 12, 379, 161, 4],
    [429, 161, 9, 454, 117, 29, 454, 50, 26],
    [454, -13, 24, 420, -45, 10, 375, -45, 5],
    [340, -46, 6, 326, -21, 4, 314, 22, 6],
  ],

  2: [
    [-84, -61, 10],
    [-114, -118, 15, -47, -177, 18, 12, -159, 24],
    [99, -137, 36, 90, -47, 35, 36, 10, 24],
    [4, 47, 17, -68, 108, 8, -96, 150, 8],
    [-36, 124, 24, 49, 169, 37, 108, 124, 4],
  ],
  0: [
    [14, -165, 10],
    [84, -165, 23, 100, -79, 35, 88, 5, 32],
    [75, 97, 30, 51, 165, 13, -13, 165, 10],
    [-82, 165, 22, -104, 78, 34, -88, -8, 32],
    [-74, -94, 30, -47, -165, 14, 14, -165, 10],
  ],
  7: [
    [-105, -114, 4],
    [-82, -180, 32, 21, -134, 31, 103, -161, 9],
    [49, -81, 9, -1, -3, 18, -26, 71, 30],
    [-37, 106, 34, -37, 142, 36, -49, 174, 14],
  ],
};
function strokeMap(key) {
  const [first, ...sections] = strokeMasters[key];
  const nodes = [[...first, 0]];
  let length = 0;
  for (const s of sections) {
    const origin = nodes[nodes.length - 1];
    for (let n = 1; n <= 72; n++) {
      const u = n / 72,
        v = 1 - u,
        q = [];
      for (let k = 0; k < 3; k++)
        q[k] = origin[k] * v ** 3 + 3 * s[k] * v * v * u + 3 * s[k + 3] * v * u * u + s[k + 6] * u ** 3;
      const last = nodes[nodes.length - 1];
      length += Math.hypot(q[0] - last[0], q[1] - last[1]);
      nodes.push([...q, length]);
    }
  }
  const values = [];
  let i = 1;
  for (let k = 0; k <= 320; k++) {
    const dist = (k / 320) * length;
    while (i < nodes.length - 1 && nodes[i][3] < dist) i++;
    const l = nodes[i - 1],
      r = nodes[i],
      a = (dist - l[3]) / (r[3] - l[3]);
    values.push([mix(l[0], r[0], a), mix(l[1], r[1], a), mix(l[2], r[2], a)]);
  }
  return values.map(([x, y, r], j) => {
    const from = values[max(j - 2, 0)],
      to = values[min(320, j + 2)];
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    return [x, y, r, -sin(angle), cos(angle)];
  });
}
const oldTwo = strokeMap('oldTwo');
const oldTraces = [oldTwo, strokeMap('oldZero'), oldTwo, strokeMap('oldSix')];
const offsets = [0, 0, 504, 0];
const yearDots = 17880;
let cachedPen;
// Parameterize the particles of the original typeface by distance along a
// brush master. Compute only once, independent of viewport and quality.
function penTimes(word) {
  if (cachedPen?.word === word) return cachedPen.times;
  const times = new Float32Array(yearDots);
  for (let i = 0; i < yearDots; i++) {
    const j = floor((data[1][i] * word.length) / 3) * 3;
    const x = word[j] * 413,
      y = word[j + 1] * 413;
    const digit = x < -255 ? 0 : x < 15 ? 1 : x < 252 ? 2 : 3;
    const trace = oldTraces[digit];
    let nearest = Infinity,
      mark = 0;
    for (let n = 0; n <= 320; n += 4) {
      const v = trace[n],
        dd = (x - offsets[digit] - v[0]) ** 2 + (y - v[1]) ** 2;
      if (dd < nearest) {
        mark = n;
        nearest = dd;
      }
    }
    times[i] = TL.PEN.old[digit] + (TL.PEN.duration * mark) / 320;
  }
  cachedPen = { times, word };
  return times;
}
// Flecks follow the wet, broad part of the brush. A narrowing bundle of
// separate bristles turns and lifts just ahead of it, leaving a dry edge.
function penTip(path, u, cx, base, z, alpha) {
  if (alpha < 0.002) return;
  const g = view,
    [a, b, c, d, e, f, h] = data;
  const n = Math.round(clamp(u) * 320),
    p = path[n];
  const x = cx + p[0] * z,
    y = base + p[1] * z;
  const pressure = (0.63 + 0.37 * sin(PI * clamp(u))) * z;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.lineCap = 'round';
  const skip = quality < 0.38 ? 2 : 1;
  for (let i = 0; i < 24; i += skip) {
    const across = (i - 11.5) / 11.7;
    const reach = floor(26 + 51 * b[i]);
    g.beginPath();
    for (let j = max(0, n - reach); j < n; j += 2) {
      const v = path[j],
        a = (n - j) / reach;
      const r = v[2] * pressure * (across * (1 + 0.21 * a) + 0.09 * cos(j * 0.051 + 5 * across));
      g.lineTo(cx + v[0] * z + v[3] * r, base + v[1] * z + v[4] * r);
    }
    const width = pressure * across * p[2];
    const tip = z * (34 + 47 * d[i]);
    g.quadraticCurveTo(
      x + p[3] * width,
      y + p[4] * width,
      x + 0.31 * p[4] * tip + 0.61 * tip + width * 0.13,
      y - 0.31 * p[3] * tip - tip * 0.94 + width * 0.16,
    );
    g.lineWidth = z * (0.71 + 1.54 * a[i]);
    g.strokeStyle = tint(
      i % 3 ? ivory : apricot,
      alpha * (0.16 + 0.46 * f[i]) * (1 - 0.43 * abs(across)),
    );
    g.stroke();
  }
  g.restore();
  glint(g, x, y, 76 * z, paleGold, 0.88 * alpha, 1.33);
  for (let i = 0; i < 430 * quality; i++) {
    const j = i + 2853,
      m = clamp(u - 0.176 * a[j] ** 2),
      v = path[floor(320 * m)];
    const r = pressure * (2 * b[j] - 1) * (v[2] * 1.15 + 7 + 67 * d[j] ** 6);
    const along = (c[j] - 0.5) * z * (15 + 91 * e[j] ** 6);
    const dx = v[3] * r + v[4] * along,
      dy = v[4] * r - v[3] * along;
    const size = (0.86 + 1.9 * h[j] ** 2) * sqrt(z);
    dust(
      cx + v[0] * z + dx,
      base + v[1] * z + dy,
      size * (1 + 4.4 * f[j]),
      size,
      Math.atan2(-v[3], v[4]),
      i % 3 ? apricot : ivory,
      alpha * (0.19 + 0.78 * e[j]),
    );
  }
}

const firstTwo = strokeMap(2);
const goldTraces = [firstTwo, strokeMap(0), firstTwo, strokeMap(7)];
