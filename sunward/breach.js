// The first push against the surface throws spray back. A shallower, faster
// sheet follows the shoulders forward. Every drop is evaluated from its launch
// time, so stepping across the leap in either direction gives the same wake.
function breach(w, v, alpha = 1) {
  const t = v - 8.71;
  if (t <= -0.16 || t >= 2.38 || alpha < 0.002) return;
  const g = view,
    [a, b, c, d, e, f, h, l] = data;
  const q = quality < 0.62,
    wet = [162, 226, 250],
    foam = [221, 247, 255];
  const stretch = min(1.23, w / 1540),
    z = 0.52 + 0.48 * min(1, w / 1220);
  const x0 = -w * 0.335,
    surface = 730;
  impactSilk(x0, surface, t, min(1.16, z), false);
  const hit = gate(t, -0.16, 0.049, 0.116, 0.57) * alpha;
  const pressure = gate(t, -0.16, 0.105, 0.47, 1.32) * alpha;
  const wake = gate(t, -0.16, 0.16, 1.25, 2.38) * alpha;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.lineCap = 'round';
  glint(g, x0, surface - 4, min(234, w * 0.31), ivory, 0.96 * hit, 2.8);
  glow(g, x0 - 76 * stretch, 661, 403 * z, wet, 0.24 * pressure, 0.72);
  glow(g, x0 + 104 * stretch, surface - 9, 516 * stretch, apricot, 0.54 * pressure, 0.079);
  // Broken light at the rear edge of the rings. The lake shader reflects
  // these narrow lines separately from the soft centre of the spray.
  for (let i = 0; i < 8; i++) {
    const u = clamp((t + 0.13 - i * 0.057) * 0.52);
    if (u <= 0 || u >= 1) continue;
    const r = stretch * 748 * pow(u, 0.68);
    const y = surface + 2 + 6 * sin(t * 3 + i);
    const flash = gate(u, 0, 0.07, 0.25, 1) * wake;
    for (let k = 0; k < 5; k++) {
      const j = 2900 + i * 5 + k;
      const angle = PI * (1 + k * 0.2 + 0.059 * sin(5 * t + i));
      ring(
        g,
        x0 + u * 141 * stretch,
        y,
        r,
        r * (0.023 + 0.052 * u),
        tint(i % 2 ? ivory : wet, flash * (0.16 + 0.74 * b[j])),
        0.9 + 1.6 * a[j],
        angle,
        angle + 0.35 + 0.22 * c[j],
      );
    }
  }
  if (t > -0.09 && t < 1.88) {
    const count = q ? 24 : 53;
    for (let n = 0; n < count; n++) {
      const j = n + 56930;
      const back = n % 3 !== 1;
      const u = t + 0.061 - 0.33 * c[j] ** 2;
      if (u <= 0) continue;
      // Inclined planes of launch, with correlated horizontal and vertical
      // velocities: a few tall, thin lips over a broad low wave.
      const angle = back ? -0.32 - 0.85 * d[j] : 0.69 + 0.74 * d[j];
      const speed = (back ? 640 : 815) * (1 + 0.37 * h[j]) * (1 - 0.37 * c[j]);
      const vx = stretch * sin(angle) * speed;
      const vy = z * cos(angle) * speed;
      const drag = 0.65 + 0.3 * e[j];
      const root = x0 + stretch * (132 * (b[j] - 0.5) + 52 * c[j]);
      const flight = vy / 622;
      const life = gate(u, 0, 0.075, 0.51, 1.61) * alpha;
      if (u > flight + 0.38 || !life) continue;
      const end = min(u, flight),
        start = min(end, max(0, u - 0.216 - 0.18 * f[j]));
      const x1 = root + (vx * (1 - exp(-drag * end))) / drag;
      const y1 = surface - end * (vy - 622 * end);
      const xx = root + (vx * (1 - exp(-drag * start))) / drag;
      const yy = surface - start * (vy - 622 * start);
      const width = 2.1 + 9 * (1 - d[j]) ** 2;
      if (start < end) {
        const L = life * gate(u, 0, 0.11, 0.36, 1.02) * min(1, (end - start) * 12);
        const col = n % 4 === 0 ? warm : n % 2 ? wet : foam;
        g.beginPath();
        g.moveTo(xx, yy);
        g.quadraticCurveTo(
          xx + (end - start) * vx * exp(-drag * start) * 0.5,
          yy + (end - start) * (0.5 * (1244 * start - vy)),
          x1,
          y1,
        );
        g.strokeStyle = tint(col, L * 0.063);
        g.lineWidth = width;
        g.stroke();
        g.strokeStyle = tint(col, L * 0.31);
        g.lineWidth = 1.35;
        g.stroke();
      }
      // Individual wind-blown beads diverge from each sheet and return
      // under gravity. Motion blur follows the instantaneous velocity.
      for (let i = 0; i < (q ? 31 : 57); i++) {
        const k = 31390 + n * 65 + i;
        const age = u - 0.32 * a[k];
        if (age <= 0) continue;
        const bias = 0.78 + 0.42 * d[k];
        const x =
          root + ((vx * (1 - exp(-drag * age))) / drag) * bias + z * (h[k] - 0.5) * (40 + age * 98);
        const lift = vy * (0.91 + 0.18 * f[k]);
        const y = surface + age * (622 * age - lift) + 16 * (e[k] - 0.5);
        if (y > 731 || abs(x) > w * 0.504) continue;
        const dx = vx * bias * exp(-drag * age),
          dy = 1244 * age - lift;
        const angle = Math.atan2(dy, dx);
        const sparkle = 0.36 + 0.64 * (0.5 + 0.5 * cos(15 * age + e[k] * 31)) ** 3;
        const lum = life * gate(age, 0, 0.05, 0.61, 1.49) * sparkle * (0.57 + 0.69 * l[k]);
        const radius = (1.4 + 3.46 * b[k] ** 4) * (q ? 1.31 : 1) * z;
        const colour = i % 7 === 0 ? apricot : i % 3 === 1 ? wet : foam;
        dust(
          x,
          y,
          radius + 0.012 * (abs(dx) + abs(dy)) * (0.26 + 0.86 * c[k]),
          radius,
          angle,
          colour,
          lum,
        );
        if (i % 9 === 0) dust(x, y, 19, 12, angle, colour, 0.19 * lum);
        if (i === 1 && n % 2 === 0 && radius > 2) {
          const r = radius * (2.3 + 1.3 * b[k]);
          g.globalAlpha = clamp(lum);
          ring(g, x, y, r, r * 0.91, '#b7e6ffbf', 1.45, 1.97, 6.01);
          oval(g, x - 0.41 * r, y - 0.45 * r, r * 0.36, r * 0.24, '#fff6db', -0.78);
          g.globalAlpha = 1;
        }
      }
    }
  }
  g.restore();
}
// One flick of the tail propels the return stroke.
function leapBeat(v) {
  return 3.46 * v + 1.23 * S(8.49, 9.54, v) + 0.78 * S(10.28, 11.59, v);
}
// Two counter-curling lips of the impact sheet. Each filament and its beads
// sample one ballistic path under gravity with lateral water drag.
function impactSilk(x, y, age, z, landing) {
  if (age < 0 || age > 1.64) return;
  const [a,b,c,d,e,f] = data;
  const g = view;
  const height = (landing ? 1.16 : 0.84) * sqrt(z);
  const pressure = gate(age, 0, 0.11, 0.27, 1.16);
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(g, x, y - 22, 277 * z, landing ? koiLemon : seaGlass, pressure * 0.31, 0.33);
  glow(g, x + age * z * 78, y - 3, (122 + 421 * age) * z,
    landing ? koiCopper : seaGlass, pressure * 0.48, 0.069);
  g.restore();
  const steps = quality < 0.61 ? 27 : 43;
  const thickness = sqrt(z / quality);
  for (let j = 0; j < 24; j++) {
    const seed = j + 67510;
    const sign = j % 2 ? 1 : -1;
    const opening = (j + b[seed]) / 24;
    const delay = 0.03 + 0.13 * c[seed] + 0.061 * opening;
    const velocity = (505 + 449 * opening + 127 * e[seed]) * height;
    const kick = (landing ? 94 : 57) + sign * (114 + 464 * (1 - opening) + 148 * d[seed]);
    const drag = 0.67 + 0.62 * a[seed];
    const base = x + z * (sign * 38 + 31 * (a[seed] - 0.5));
    const ink = j % 4 === 1 ? koiLemon : (landing && j % 3 === 2 ? koiCopper : seaGlass);
    for (let n = 0; n < steps; n++) {
      const k = 20130 + j * 43 + n;
      const v = n / steps;
      const flight = age - delay - v * 0.32;
      if (flight <= 0 || flight > 1.34) continue;
      const slowdown = exp(-drag * flight);
      const vy = velocity * (1 - 0.403 * v);
      const dy = flight * (vy - 919 * flight);
      if (dy <= 2) continue;
      const px = base + z * kick * (1 - slowdown) / drag;
      const py = y - dy;
      const tangent = Math.atan2(1838 * flight - vy - velocity * flight * 1.26, kick * z * slowdown);
      const r = thickness * (1.22 + 0.66 * b[k]);
      const strength = (1 - v * v) * (0.52 + 0.36 * f[k]) *
        gate(flight, 0, 0.04, 0.24, 0.68) * S(0, 54, dy);
      dust(px, py, r * 7.3, r, tangent, ink, strength * 0.68);
      if (n % 4 === 0) dust(px, py, r * 12, r * 3.8, tangent, ink, strength * 0.21);
      const spray = z * (10 + 101 * flight);
      const bead = 1.84 * thickness * (0.6 + 1.6 * c[k] ** 4);
      dust(px + spray * (a[k] - 0.5), py + spray * (e[k] - 0.5),
        bead * 1.7, bead, tangent, j % 3 ? ink : ivory,
        gate(flight, 0, 0.07, 0.4, 1.08) * (0.4 + 0.6 * d[k]));
    }
  }
}
