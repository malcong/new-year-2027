// The first push against the surface throws spray back. A shallower, faster
// sheet follows the shoulders forward. Every drop is evaluated from its launch
// time, so stepping across the leap in either direction gives the same wake.
function breach(w, v, alpha = 1) {
  const t = passTime(v) - 8.71;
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
  // A single ribbon of water follows the tail. As the tail lifts clear
  // the connection thins, tears into beads and sinks back to the surface.
  if (t > 0.57 && t < 1.67) {
    const k = gate(t, 0.57, 0.89, 1.02, 1.67) * alpha;
    const tail = courseBody(w, v, 1, v * 6.7).rows[98];
    const peel = S(0.95, 1.59, t);
    const x = mix(tail[0], 0.05 * w, peel),
      y = mix(tail[1], 729, peel * peel);
    const xbase = x0 + stretch * (115 * (t - 0.55) + 39);
    const steps = q ? 26 : 46;
    for (let n = 0; n < (q ? 8 : 18); n++) {
      const j = 19760 + n,
        side = 2 * a[j] - 1;
      const limit = 1 - peel * (0.3 + 0.63 * f[j]);
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = (limit * i) / steps;
        const curve = sin(u * PI);
        const ribbon = (0.32 + sin(7 * u - 4 * t + 0.49 * side)) * curve;
        const px =
          mix(xbase, x, u) +
          stretch * (curve * (35 * side - 92 + 36 * sin(u * 4 - 3 * t)) + 41 * side * (1 - u));
        const py = mix(surface, y, u) - z * curve * (104 + 38 * side) + z * 30 * ribbon;
        g.lineTo(px, py);
        const idx = 22170 + n * 53 + i;
        if (b[idx] < 0.61) {
          const drop = 1.2 + 3.4 * c[idx] ** 4;
          const opacity = k * (0.36 + 0.33 * sin(19 * a[idx] + t * 9));
          dust(
            px + (d[idx] - 0.5) * 53,
            py + (e[idx] - 0.5) * 58 + 116 * peel * h[idx],
            drop * 2.8,
            drop,
            -0.5,
            foam,
            opacity,
          );
        }
      }
      g.strokeStyle = tint(n % 3 ? wet : warm, k * (0.032 + 0.148 * b[j]) * (1 - peel) ** 2);
      g.lineWidth = 1.16 + 3.42 * c[j] ** 4;
      g.stroke();
    }
  }
  g.restore();
}
// One flick of the tail propels the return stroke.
function leapBeat(t) {
  const v = passTime(t);
  return 4.07 * v + 1.68 * S(8.62, 9.42, v) + 1.31 * S(10.37, 11.24, v);
}
// Two fine currents coil over the shoulders. Each flick flings a separate
// spray from a fixed point on the course, then gravity takes over.
function brightWake(w, t, alpha, body, beat) {
  const { rows, Z, river, turn, close } = body,
    [a, b, c, d, e, f, h, l] = data;
  const now = passTime(t);
  const scale = min(1, w / 1210);
  for (let i = 0; i < 3100 * quality; i++) {
    const j = i + 59580,
      s = (a[j] + 0.48 * t * (0.78 + 0.32 * h[j])) % 1;
    const sign = i % 2 ? -1 : 1,
      row = rows[floor(8 + s * 111)];
    const spin = (sign * PI) / 2 + beat * 0.88 - 9.5 * s + 0.56 * b[j];
    const tail = s ** 1.63;
    const dist = row[4] * 1.21 + Z * (14 + 118 * tail + S(0.18, 0.48, s) * 17);
    const drag = Z * ((52 + tail * 119) * d[j] ** 6 + 15);
    const off = dist * sin(spin) + (f[j] - 0.5) * drag;
    const along = Z * cos(spin) * 49 * s + drag * (c[j] - 0.5);
    const xx = row[0] + row[2] * off + row[3] * along,
      yy = row[1] + row[3] * off - row[2] * along;
    const clarity = (0.5 + 0.45 * cos(spin)) * (0.5 + 0.5 * sin(27 * d[j] + 12 * t));
    const q = (1.05 + 2.44 * e[j] ** 3) * sqrt(Z);
    const hue = sign > 0 ? (i % 3 ? leafGold : koiCopper) : i % 4 ? pearl : koiOpal;
    const power =
      gate(s, 0.01, 0.17, 0.81, 1) * alpha * (0.14 + clarity) * (0.65 + 0.54 * h[j]) * (1 + 0.43 * turn);
    dust(xx, yy, q * (1.2 + 3 * close), q, row[5], hue, power);
    if (i % 16 === 1) dust(xx, yy, q * 7, q * 4, row[5], hue, power * 0.27);
    if (i % 112 === 1) north(view, xx, yy, 13 * sqrt(Z), hue, power, 0.24 * sin(spin));
  }
  for (const [when, kick, dir] of [
    [8.79, 1.12, 1],
    [9.52, 0.72, -1],
    [10.24, 0.83, 1],
    [11.31, 1, -1],
  ]) {
    const lifetime = now - when;
    if (lifetime < 0 || lifetime > 1.37) continue;
    const [px, py] = river.pos(river.distance(when));
    const strength = gate(lifetime, 0, 0.1, 0.14, 0.65) * alpha;
    glint(view, px, py, 94 * scale, dir === 1 ? apricot : pearl, 0.69 * strength, 1.87);
    for (let i = 0; i < 1540 * quality; i++) {
      const j = i + 50400;
      const age = lifetime - 0.24 * a[j] ** 2;
      if (age <= 0) continue;
      const angle = PI * (0.35 - 0.71 * b[j]) + ((i % 3) - 1) * 0.29;
      const speed = kick * (96 + 519 * e[j] ** 1.6) * (0.6 + 0.4 * scale);
      const vx = dir * speed * cos(angle),
        vy = speed * sin(angle) - 152;
      const drag = (1 - exp(-1.48 * age)) / 1.48;
      const x = px + vx * drag + (c[j] - 0.5) * 61 * scale,
        y = py + vy * drag + 247 * age * age + (h[j] - 0.5) * 36;
      const size = 1.32 + 2.3 * d[j] ** 3;
      const light =
        alpha *
        gate(age, 0.02, 0.13, 0.22, 0.73 + 0.41 * l[j]) *
        (0.4 + 0.65 * d[j]) *
        (0.46 + 0.46 * sin(f[j] * 43 + 8 * t));
      dust(
        x,
        y,
        size * (1 + 3.9 * (1 - S(0, 0.62, age))),
        size,
        Math.atan2(vy + 494 * age * exp(1.48 * age), vx),
        i % 5 === 3 ? pearl : i % 3 ? apricot : ivory,
        light,
      );
      if (i % 89 === 0) north(view, x, y, 6 + 12 * a[j], ivory, light, 0.32);
    }
  }
}
