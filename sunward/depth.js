// Underwater part of the tracking shot. The narrow light patches that touch the fish use the same source as the beams.
const seaGlass = [166, 243, 241],
  balmy = [255, 232, 163];
let seaMaps;
function makeSeaMaps() {
  if (seaMaps) return seaMaps;
  if (plates.water) return seaMaps = { surface: plates.water };
  const n = 640,
    surface = sheet(n, n);
  const a = surface.getContext('2d');
  const map = a.createImageData(n, n);
  // Periodic normal field. Reflection and refraction share their wave fronts.
  const waves = Float32Array.from({ length: n * 4 }, (_, i) => sin((TAU * i) / n));
  const si = (u) => waves[floor(1e6 * n + u * (n / TAU)) % n];
  for (let i = 0; i < n * n; i++) {
    let x = ((i % n) * TAU) / n,
      y = (floor(i / n) * TAU) / n;
    const u = x + 0.17 * si(4 * y + si(3 * x)) + 0.071 * si(10 * y - 4 * x) + 0.014 * si(19 * x + 17 * y);
    const v = y + 0.18 * si(3 * x + si(4 * y)) + 0.054 * si(7 * x - 6 * y) + 0.021 * si(25 * x + 19 * y);
    const h =
      si(4 * u + 3 * v) +
      si(8 * v - 3 * u) +
      0.75 * si(9 * u - 7 * v) +
      0.47 * si(13 * v + 7 * u) +
      0.31 * si(23 * u - 16 * v) +
      0.18 * si(41 * u + 27 * v);
    const p = si(9 * u + 6 * v + 0.6 * h) + si(9 * v - 6 * u - 0.3 * h) + si(5 * u - 11 * v + 0.33 * h);
    const q = si(7 * v - 7 * u + 0.41 * p) + si(11 * u + 3 * v + 0.45 * h) + si(5 * v - 2 * u);
    const fold = abs(p + 0.11 * q);
    const ray = 1 / (1 + 29 * fold * fold),
      lens = 1 / (1 + 52 * q * q);
    const edge = clamp(0.29 + 0.24 * h + 0.115 * p);
    const reflection = clamp(0.56 * edge * edge + 0.84 * ray * edge + 0.22 * lens);
    let k = i * 4;
    map.data[k] = 89 + 161 * reflection;
    map.data[k + 1] = 176 + 78 * reflection;
    map.data[k + 2] = 217 + 38 * reflection;
    map.data[k + 3] = 255 * reflection;
  }
  a.putImageData(map, 0, 0);
  return (seaMaps = { surface });
}
function seaLens(w, t) {
  const u = clamp(t / TL.SURFACE.jump);
  return { sx: (0.177 - 0.076 * u) * w, sy: 81 - 61 * u, level: surfaceAt(t), u, t, w };
}
function rippledPlane(cam) {
  const { sx, sy, u, t, w } = cam;
  const g = view,
    { surface } = makeSeaMaps();
  g.save();
  g.globalCompositeOperation = 'screen';
  {
    // Project the underside of the water by horizontal depth slices.
    const maxY = 322 - 103 * u;
    const steps = quality < 0.61 ? 64 : 122;

    for (let j = 0; j < steps; j++) {
      const q = j / steps,
        h = 1 + maxY / steps;
      const y = maxY * q;
      if (y + h < cam.level - 14) continue;
      const d = 1 / (1.19 - q),
        ix = (18 * t + 4 * d) % 420;
      const focus = exp(-(((y - sy) / 122) ** 2));
      const dx = 23 * sin(8 * q + 1.36 * t) + 7 * sin(22 * q - 2.4 * t);
      const scale = (0.7 + (0.3 * w) / 1660) * (1.58 - 0.94 * q);
      const width = 1460 * scale;
      const z = (403 * d - t * 46 + 12 * sin(13 * q + t) + 1280) % 634;
      g.globalAlpha = (0.29 + 0.27 * focus) * S(0.998, 0.41, q);
      let x0 = sx + (dx + ix) * scale;
      x0 -= width * ceil((x0 + w * 0.5) / width);
      for (let x = x0; x < w * 0.5; x += width)
        g.drawImage(surface, 0, z, 640, 4.5, x, y, width + 0.4, h);
    }
    for (let i = 0; i < 225; i++) {
      let j = 39041 + i;
      const dx = (data[0][j] - 0.5) * (135 + 845 * data[1][j]) + sin(i + t) * 36;
      const dy = (data[2][j] - 0.5) * (112 + 122 * data[3][j]) + sin(i + t * 3) * 10;
      const k =
        (1 - S(16, 181, abs(dy) + abs(dx) * 0.27)) * (0.47 + 0.42 * sin(8 * data[4][j] + 2.63 * t));
      if (k <= 0 || sy + dy < cam.level) continue;
      dust(
        sx + dx,
        sy + dy,
        9 + 54 * data[3][j],
        1.3 + 5 * data[4][j],
        0.22 * sin(5 * dy + i + t),
        i % 3 ? seaGlass : ivory,
        k * 0.43,
      );
    }
  }
  g.restore();
}
// Flat light falling through the moving waves, scattered into broad shafts.
// Each shaft is a stretched radial falloff, with no polygonal edge or sun disk.
function radiance(cam) {
  const { sx, sy, t, w } = cam,
    g = view,
    [a, b, c, d, e, f] = data;
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(g, sx, sy, 1070, [54, 158, 154], 0.31, 0.76);
  glow(g, sx, sy, 777, seaGlass, 0.21, 0.37);
  glow(g, sx, sy + 21, 408, [255, 226, 166], 0.33, 0.41);
  // Clusters of shafts diverge from a shared slit of light. The broader
  // cold light is scattered first, the narrower shafts refract at the edge.
  const n = quality < 0.6 ? 18 : 30;
  const drift = 0.082 * sin(1.79 * t);
  for (let i = 0; i < n; i++) {
    const j = 53872 + i;
    const arc = (i % 6) / 5 - 0.5;
    const phi = 0.42 - 0.64 * arc + 0.13 * (a[j] - 0.5) + drift;
    const x = sx + (arc + 0.19 * (b[j] - 0.5)) * min(749, w * 0.48) + 16 * sin(t + d[j] * 6);
    const l = 616 + 414 * d[j];
    g.save();
    g.translate(x, sy);
    g.rotate(phi);
    const opacity = (0.038 + 0.086 * c[j]) * (0.7 + 0.29 * cos(6 * f[j] + 1.42 * t)) * (30 / n);
    const size = 13 + 103 * e[j] ** 2;
    glow(g, 0, 202, size, abs(arc) < 0.16 ? balmy : seaGlass, opacity, l / size);
    if (i % 4 === 0) glow(g, 0, 293, 5, pearl, opacity * 0.48, l / 6);
    g.restore();
  }
  glow(g, -sx * 0.9, 545, min(703, w * 0.47), [50, 152, 171], 0.23, 0.58);
  g.restore();
}
function suspended(cam, front) {
  const { sx, sy, u, t, w } = cam,
    g = view,
    [a, b, c, d, e, f, h] = data;
  const n = front ? (quality < 0.62 ? 35 : 79) : quality < 0.62 ? 1140 : 2270;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const j = 50615 + i + (front ? 2683 : 0),
      z = c[j];
    const speed = front ? 1.24 + 1.3 * z : 0.27 + 0.62 * z;
    const y = ((b[j] * 1500 - speed * t * (11 + 28 * e[j]) + 1800) % 1350) - 132;
    const x =
      (((a[j] * 1.35 + 2.7 - t * 0.018 * speed) % 1.35) - 0.675) * w +
      23 * sin(t * 0.5 + 11 * z + 0.007 * y);
    if (y < cam.level - (front ? 36 : 0)) continue;
    const near = 1 - S(10, 610, abs(x - sx + (y - sy) * 0.49));
    const lum =
      (0.4 + 0.6 * e[j]) * (0.31 + 0.65 * near) * (0.59 + 0.41 * sin(29 * a[j] + t * (0.66 + 2 * d[j])));
    if (!front) {
      let r = 0.82 + 3.6 * h[j] ** 4;
      dust(x, y, r * 1.57, r, -0.75, i % 6 ? pearl : apricot, lum * 1.23);
      if (i % 27 === 0) dust(x, y, r * 8, r * 6, 0, pearl, lum * 0.24);
    } else if (i % 3) {
      const r = 3 + 23 * z ** 6;
      glow(g, x, y, r * 1.34, i % 4 ? pearl : honey, lum * 0.37);
      if (z > 0.82) {
        ring(g, x, y, r, r * 0.93, tint(pearl, 0.19 * lum), 1.34, 0.95, 5.74);
        oval(g, x - r * 0.41, y - r * 0.62, r * 0.35, r * 0.128, tint(ivory, lum * 0.81), -0.59);
      }
    } else {
      const r = 3 + 12 * z ** 4;
      ring(g, x, y, r, r * 0.95, tint(pearl, lum * 0.73), 1.28, 1.87, 6.5);
      oval(g, x - 0.37 * r, y - 0.73 * r, 0.4 * r, 0.16 * r, tint(ivory, lum), -0.47);
      glow(g, x + 0.25 * r, y + 0.66 * r, r * 0.57, pearl, 0.5 * lum, 0.38);
    }
  }
  g.restore();
}
// A small shoal banks away from the leading edge of the koi. Their head and
// mobile tail are separate, so they flash only as the flank turns to the light.
function silverFish(cam) {
  const { t, u, w } = cam,
    g = view,
    [a, b, c, d, e, f] = data;
  g.save();
  const z = min(1, 0.52 + w / 3410);
  for (let group = 0; group < 2; group++) {
    const sign = group === 0 ? 1 : -1;
    for (let i = 0; i < (group ? 14 : 25); i++) {
      const j = 53000 + group * 32 + i;
      const s = a[j],
        depth = 0.4 + 0.68 * b[j],
        bend = (u - 0.12 * s) * 3.4;
      const x =
        sign * (w * (0.44 * u - 0.28 * s + (group ? -0.35 : 0.12)) + 0.038 * w * sin(bend + 3 * c[j]));
      const y =
        (group ? 263 : 554) +
        121 * (b[j] - 0.5) +
        43 * (c[j] - 0.5) +
        55 * sin(bend + 0.7 * s) -
        89 * u +
        17 * cos(t * 2 + c[j]);
      if (y < cam.level) continue;
      const angle = -0.22 + 0.28 * cos(bend + 0.7 * s) + 0.12 * sin(t * 4 + i);
      const flash = (0.5 + 0.5 * cos(4.2 * t - 7 * s + 2 * d[j])) ** 4;
      const body = (0.34 + 0.95 * e[j]) * depth * z * (group ? 0.76 : 1.17);
      const beat = sin(14 * t - 14 * c[j]);
      g.save();
      g.translate(x, y);
      g.scale(sign * body, body);
      g.rotate(angle);
      const vis = gate(x / w, -0.5, -0.38, 0.38, 0.5) * S(0, 32, y - cam.level);
      g.globalAlpha = vis * (0.15 + 0.24 * depth + 0.23 * flash);
      g.fillStyle = group ? '#1b5469' : '#8fcccb';
      g.beginPath();
      g.moveTo(17, 0);
      g.quadraticCurveTo(7, -6, -9, 0.8 * beat);
      g.lineTo(-20, -5 + 3 * beat);
      g.lineTo(-16, 3 * beat);
      g.lineTo(-19, 5 + 3 * beat);
      g.lineTo(-9, 0.8 * beat + 1);
      g.quadraticCurveTo(4, 6, 17, 0);
      g.fill();
      g.restore();
      const angleWorld = angle * sign;
      dust(x, y - 1, body * 15, body * 2.64, angleWorld, pearl, vis * (0.17 + 0.74 * flash));
      dust(x + sign * 5 * body, y - 1, body * 6, body, angleWorld, balmy, vis * flash);
    }
  }
  g.restore();
}
// A moving slit of warm light follows the camera through the waterline.
// Its two caustics are stretched differently by the near and far wave faces.
function sunFold(cam) {
  const {sx, w, t, level} = cam;
  const shift = S(0.65, TL.SURFACE.jump, t);
  const fade = S(TL.SURFACE.clear, 2.01, t);
  const g = view, [a,b,c,d,e,f,h] = data;
  const x0 = mix(sx, -w * 0.108, shift);
  const y0 = max(8, level);
  const aperture = min(514, w * 0.34);
  const sling = 0.39 - 0.12 * shift;
  if (!fade) return;
  g.save();
  g.translate(x0,y0);
  g.globalCompositeOperation = 'screen';
  glow(g, 0, 0, aperture, [251, 194, 123], 0.31 * fade, 0.23);
  glow(g, -76, 49, 634, [36, 148, 158], 0.21 * fade, 0.58);
  for (let j = 0; j < 10; ++j) {
    const k = 3800 + j;
    const bend = sin(1.43 * t + 9 * b[k]);
    const u = a[k] - 0.5;
    const x = aperture * (u + 0.14 * bend);
    g.save();
    g.translate(x,0);
    g.rotate(sling - 0.58 * u + 0.08 * bend);
    const width = 18 + 65 * c[k];
    const col = abs(u) > 0.25 ? seaGlass : balmy;
    const power = fade * (0.038 + 0.072 * f[k]) * (0.69 + 0.31 * cos(2.1*t+8*a[k]));
    glow(g, 0, 112, width, col, power, (423 + 197 * d[k]) / width);
    glow(g, -0.6 * width, 225, width * 0.29, col, 0.66 * power, 1540 / width);
    g.restore();
  }
  g.restore();
  // One small strand of fireflies from the cover spiral disperses in the beam.
  const z = sqrt(quality);
  for (let i = 0; i < 1580 * quality; i++) {
    const k = 64800 + i;
    const height = a[k] * 705;
    const s = (0.8 * t - a[k] * 3.8) + TAU * (b[k] > 0.5 ? 0.5 : 0);
    const reach = aperture * (0.17 + 0.48 * a[k]);
    const x = x0 - height * sling + reach * (cos(s) + (e[k] - 0.5) * (0.12 + 1.26 * c[k] ** 3));
    const y = y0 + height + 26 * sin(s) + (h[k] - 0.5) * (29 + 308 * c[k] ** 3);
    if (y < level) continue;
    const exposure = (0.58 + 0.42 * sin(7 * e[k] + 2.88 * t)) *
      S(0, 38, y - level) * S(1, 0.05, a[k]) * fade;
    const r = (1.12 + 2.8 * d[k] ** 3) / z;
    dust(x, y, r * 1.68, r, -1.1, i % 5 ? seaGlass : balmy, 0.59 * exposure);
    if (!(i % 29)) dust(x, y, r * 6, r * 4, 0, balmy, 0.25 * exposure);
  }
}
function seaSequence(cam) {
  const { w } = cam,
    g = view;
  g.save();
  g.fillStyle = grad(g, 0, 1000, ['#0d4652', '#09354a', '#06243d', '#081735', '#090f28']);
  g.fillRect(-w / 2, 0, w, 1000);
  if (cam.level < 320) rippledPlane(cam);
  radiance(cam);
  sunFold(cam);
  suspended(cam, false);
  if (cam.level < 665) silverFish(cam);
  suspended(cam, true);
  const border = g.createRadialGradient(0, 451, 185, 0, 497, Math.hypot(w * 0.58, 545));
  border.addColorStop(0, '#03092f00');
  border.addColorStop(0.64, '#00193419');
  border.addColorStop(1, '#00051ac4');
  g.fillStyle = border;
  g.fillRect(-w / 2, 0, w, 1000);
  g.restore();
}
