function finSpine(points, length, beat, side) {
  const rows = [],
    Z = length / 690;
  for (let j = 0; j < points.length; j++) {
    const [x, y, k] = points[j],
      p0 = points[max(0, j - 1)],
      p1 = points[min(points.length - 1, j + 1)];
    const phi = Math.atan2(p0[1] - p1[1], p0[0] - p1[0]);
    const s = j / 120,
      r = clamp(s / 0.664);
    const radius =
      Z * k * (76 * max(0, sin(PI * r ** 0.72)) ** 0.56 * (1 - 0.86 * r) + 10 * S(0.33, 0.59, s));
    rows.push([x, y, sin(phi), -cos(phi), radius * (side ? 1.08 : 0.92), phi]);
  }
  return { rows, Z, beat, side };
}
const koiCopper = [246, 105, 42],
  koiRouge = [213, 54, 38],
  koiOpal = [159, 223, 250],
  koiLemon = [255, 221, 128];
// The caustic is sampled at the world position of a particle, then modulated
// by the normal of the rolled cross section. The contour is entirely porous.
function waterThreads(body, t, alpha, mode, source = 0) {
  const { rows, Z, beat, side } = body,
    [a, b, c, d, e, f, h, l] = data;
  const flash = mode === 3;
  const sheen = 0.6;
  const k = quality,
    filaments = flash ? 5930 : 5580;
  const width = max(0.67, Z ** 0.65) / sqrt(k);
  const bright = flash ? 1.23 : 1.19;
  const pitch = sin(beat * 0.64);
  const copper = flash ? koiRouge : koiCopper;
  for (let i = 0; i < filaments * k; i++) {
    const j = 30102 + i,
      back = floor(a[j] * 82);
    const row = rows[back];
    const v = i % 6 === 1 ? (i % 4 === 1 ? -1 : 1) * (0.94 + 0.06 * b[j]) : sin((b[j] - 0.5) * 2.96);
    const rim = abs(v),
      normal = sqrt(max(0, 1 - v * v));
    const fog = e[j] ** 7;
    const wind = sin(t * 2.45 + back * 0.093 + 13 * d[j]);
    const shiver = Z * (4 + fog * (24 + 61 * a[j]));
    const across = v * row[4] + shiver * (h[j] - 0.5) + Z * wind * (1.44 + fog * 21);
    const along = shiver * (l[j] - 0.5) + Z * 5 * cos(6.28 * d[j] + beat * 0.65);
    const x = row[0] + row[2] * across - row[3] * along,
      y = row[1] + row[3] * across + row[2] * along;
    const line = (x - source) * 0.0068 + y * 0.004 + sin(0.089 * back + 1.5 * t) * 0.57 - t * 0.61;
    const caustic = (0.5 + 0.5 * cos(2.4 * line + normal * 1.7 + 0.48 * v)) ** 9;
    const facing = clamp(0.53 + v * 0.45 + 0.28 * normal + 0.12 * pitch);
    const reflected = caustic * facing;
    // Interrupted bands of cinnabar and moon white. Colour is attached to
    // the skin even when the highlight travels across the rolling back.
    const patch = cos(0.21 * back - 1.74 + 1.46 * sin(3.1 * v)) + 0.36 * sin(5.69 * v - back * 0.37);
    const keel = i % 6 === 1;
    const stripe = 0.5 + 0.5 * sin(v * 8 + back * 0.06 + beat * 0.63);
    const red = patch > (flash ? -0.54 : -0.25) && abs(v) < 0.984;
    const ink = keel || reflected > 0.67 || c[j] < 0.09
      ? ivory
      : red ? (c[j] > 0.44 ? koiRouge : copper)
        : v < -0.32 && c[j] > 0.42 ? koiOpal : i % 3 ? koiLemon : ivory;
    const weight = (0.24 + 0.87 * d[j]) * (0.69 + 0.31 * sin(beat * 0.91 + 42 * l[j])) * (1 - 0.62 * fog);
    const light =
      alpha *
      bright *
      weight *
      S(82, 69, back) *
      (0.52 + 0.4 * stripe + 0.29 * rim + sheen * (0.96 * reflected + (keel ? 0.58 : 0)));
    let size = width * (1.12 + 2.66 * f[j] ** 4) * (flash ? 0.92 : 1);
    if (i % 19 === 2) size *= 1.57;
    dust(x, y, size * (1.3 + 0.9 * rim), size, row[5], ink, light);
    if (i % 27 === 0)
      dust(x, y, size * 8, size * 3.2, row[5], ink, light * (0.14 + sheen * 0.34 * reflected));
    if (i % 49 === 0 && reflected > 0.17)
      dust(x, y, size * 10, 1.6 * width, -0.4, ivory, light * reflected * sheen);
  }
  // Distributed soft pigment rather than a painted fill.
  for (let i = 2; i < 73; i += 4) {
    const [x, y, nx, ny, r, theta] = rows[i];
    const shine = (0.5 + 0.5 * cos((x - source) * 0.011 + 0.0069 * y - t * 1.4)) ** 4;
    dust(
      x + nx * r * 0.56,
      y + ny * r * 0.56,
      1.47 * r,
      0.61 * r,
      theta,
      balmy,
      alpha * (0.069 + sheen * 0.17 * shine),
    );
    dust(
      x,
      y,
      1.7 * r,
      0.95 * r,
      theta,
      cos(0.21 * i - 1.74) > -0.2 ? koiRouge : (i % 8 === 2 ? koiLemon : pearl),
      alpha * (i < 42 ? 0.172 : 0.093),
    );
    if (shine > 0.76 && i % 12 === 2)
      glint(
        view,
        x + nx * r * 0.84,
        y + ny * r * 0.84,
        31 * width,
        ivory,
        (shine - 0.75) * 2.4 * alpha * sheen,
        1.52,
      );
  }
  // A few tapering filaments turn with the head like delicate gold leaf.
  // These are particles on the current pose, never a second delayed pose.
  for (let sign = -1; sign <= 1; sign += 2) {
    const [x, y, nx, ny, radius, theta] = rows[6];
    const near = 0.76 + sign * 0.16 * pitch;
    const px = x + sign * nx * radius * near;
    const py = y + sign * ny * radius * near;
    dust(px, py, 12 * Z, 7 * Z, theta, koiCopper, alpha * 0.87);
    dust(px, py, 4.2 * Z, 3.3 * Z, theta, ivory, alpha * 2.07);
    const hub = rows[2];
    const bend = sign * (0.77 + 0.13 * sin(beat * 0.81 + sign));
    for (let i = 0; i < 79 * k; i++) {
      const j = 37943 + i;
      const u = a[j];
      const across = (14 * sign + bend * (76 * u - 39 * u * u) + 2.4 * b[j]) * Z;
      const along = Z * u * (73 * u - 14);
      const r = width * (1.1 + b[j]);
      dust(hub[0] + nx * across + ny * along, hub[1] + ny * across - nx * along,
        1.9 * r, r, theta - bend * (1 - u), koiLemon, alpha * (1 - u) * 0.55);
    }
  }
  // Individual riblets open in pairs. Wisps leave the edges on each tail kick.
  for (let n = 0; n < 4; n++) {
    const tail = n < 2,
      sign = n % 2 ? 1 : -1;
    const far = !tail && side && sign === 1;
    // A fin shares the heading of its root as well as the local spine.
    // This keeps the inner lobe from folding across itself in a tight turn.
    const root = rows[tail ? 78 : 26];
    const blade = tail ? 0.58 : 0.23;
    // Stagger a small number of luminous ridges between the loose grains.
    // Project every ridge on the current spine, including at the crest.
    const grains = floor((tail ? 1450 : far ? 266 : 666) * k);
    const steps = k < 0.58 ? 32 : 47;
    const ridges = (tail ? 11 : 7);
    const number = grains + steps * ridges;
    const fan = tail
      ? (flash ? 1.11 : 0.98) * (0.95 + 0.16 * sin(beat * 0.71 + sign))
      : far ? 0.44 : 0.9;
    let prevX = 0, prevY = 0;
    for (let i = 0; i < number; i++) {
      const j = 40190 + n * 2050 + i;
      const silk = i >= grains;
      const ridge = floor((i - grains) / steps), step = (i - grains) % steps;
      const v = silk ? 0.07 + 0.915 * (ridge / (ridges - 1)) ** 0.82 :
        i % 8 === 1 ? 0.967 : b[j] + 0.012 * sin(58 * b[j]);
      const s = silk ? step / (steps - 1) : a[j];
      const span = tail ? 50 : 34;
      const reach = tail ? 0.62 + 0.37 * v : 0.69 + 0.3 * v;
      const back = (tail ? 70 : 21) + s * span * reach;
      const ix = floor(back),
        r = rows[ix],
        r1 = rows[ix + 1],
        p = back - ix;
      const flex = sin(beat - 5 * s + v * 1.51);
      const off = tail
        ? 6 + fan * (s * (18 + 129 * v) + 51 * v * sin(s * PI) + 23 * s * flex)
        : (r[4] * (0.46 + 0.09 * v)) / Z +
          fan * (s * (60 + 61 * v) + 53 * v * sin(PI * s) + 14 * s * flex);
      const sway = tail
        ? s * (28 * sin(beat - 5 * s) + 16 * v * sin(beat - 8 * s + v))
        : 13 * s * sin(beat * 1.09 + sign - 4 * s);
      const curl = sin(beat * 0.85 + 2.1 * v - 6 * s);
      const pleat = sign * s * (4 + 11 * s) * sin(9 * v - 2.7 * s + curl);
      const trail = Z * (tail ? 105 : 48) * s * s * (0.78 + 0.39 * v + curl * 0.23);
      const diff = Z * (off * sign + sway + pleat + (silk ? 0 : h[j] - 0.5) * (5 + 92 * d[j] ** 7 * s));
      const nx = mix(mix(r[2], r1[2], p), root[2], blade);
      const ny = mix(mix(r[3], r1[3], p), root[3], blade);
      const px = mix(r[0], r1[0], p) + nx * diff + (flash ? -1 : 1) * ny * trail;
      const py = mix(r[1], r1[1], p) + ny * diff - (flash ? -1 : 1) * nx * trail;
      if (silk) {
        if (step) {
          const dx = px - prevX, dy = py - prevY;
          const tangent = Math.atan2(dy, dx);
          const length = min(24, sqrt(dx * dx + dy * dy) * 1.43);
          const shimmer = 0.5 + 0.5 * cos(15 * s - beat * 1.45 - 5 * v);
          const fade = (0.22 + 0.78 * shimmer) * gate(s,0,0.19,0.7 + 0.19 * v,1);
          const light = alpha * fade * (0.23 + 0.46 * v + 0.17 * d[j]);
          const hue = v > 0.84 ? koiLemon : s < 0.32 ? koiCopper :
            flash ? apricot : ridge % 2 ? koiOpal : seaGlass;
          const x = px - dx * 0.5, y = py - dy * 0.5;
          dust(x, y, length, width * (1.05 + b[j] * 0.84), tangent, hue, light);
          if (ridge % 2 === 0)
            dust(x, y, length * 1.53, 6.6 * width, tangent, hue, light * 0.16);
        }
        prevX = px;
        prevY = py;
        continue;
      }
      const rib = 0.46 + 0.54 * (0.5 + 0.5 * cos(67 * v + 1.5 * s)) ** 4;
      const shine = (0.36 + 0.53 * f[j]) * (0.67 + sheen * 0.33 * cos(beat * 0.8 + 6.28 * c[j]));
      const lumi =
        alpha *
        shine *
        gate(s, 0, 0.16, 0.74, 1) *
        (far ? 0.36 : 1) *
        (rib + 0.41 * v) *
        (1 - 0.4 * d[j]);
      const hue = i % 4 === 1 ? ivory : v > 0.81 ? koiLemon : s < 0.38 ? copper : flash ? apricot : seaGlass;
      const sz = width * (1.06 + 1.78 * e[j] ** 2);
      dust(px, py, sz * (1.31 + 1.99 * v), sz, r[5] - sign * (0.4 - 0.39 * s), hue, lumi * 1.47);
      if (i % 24 === 2) dust(px, py, sz * 10, sz * 3.4, r[5], hue, lumi * 0.24);
    }
  }
}
function planktonWake({ rows, Z, beat }, t, power) {
  const [a, b, c, d, e, f, h] = data;
  for (let i = 0; i < quality * 2590; i++) {
    const k = 17000 + i,
      side = i % 2 ? 1 : -1,
      j = 41 + floor(a[k] * 190);
    const [x, y, nx, ny, wd, theta] = rows[j];
    const drift = (j - 41) / 190,
      push = sin(beat * 0.63 - 0.11 * j + 8 * c[k]);
    const lateral =
      Z *
      (side * (38 + 24 * push + 53 * b[k] ** 3) +
        (1 + 2 * drift) * (h[k] - 0.5) * (24 + 146 * e[k] ** 4));
    const px = x + nx * lateral,
      py = y + ny * lateral - drift * 54;
    const o = power * gate(drift, 0, 0.34, 0.43, 0.994) * (0.23 + 0.74 * sin(t * 2.3 + 32 * c[k]) ** 4);
    const r = (0.95 + 2.4 * f[k] ** 2) * sqrt(Z);
    const ink = i % 4 === 0 ? seaGlass : i % 3 ? apricot : ivory;
    dust(px, py, r * (1.8 + 4 * e[k] ** 3), r, theta, ink, o);
    if (i % 28 === 0) dust(px, py, r * 11, r * 8, theta, ink, o * 0.3);
  }
}
