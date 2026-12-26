// A low camera follows the current. The waves, light and type share
// one projective plane, with depth measured away from the spectator.
const currentsInk = [
  [90, 219, 255],
  [255, 162, 74],
  [178, 148, 255],
  [255, 93, 129],
  [255, 220, 137],
  [98, 226, 198],
];
const surfaceFocus = (t) => S(TL.COUNT_IN - 0.94, TL.COUNT_IN + 0.04, t);
function countPlane(w, t, pulse) {
  const f = surfaceFocus(t),
    u = t - TL.COUNT_IN;
  const roll = 0.013 * sin(u * 2.07) * f;
  return {
    f,
    u,
    roll,
    horizon: 733 - f * (487 + 13 * max(0, u) + 7 * pulse),
    x: w * 0.027 * sin(1.64 * u - 0.4) * f,
  };
}
function waterRace(w, t, cam, pulse) {
  const { f, u, horizon: H, x: vx, roll } = cam;
  const [a, b, c, d, e, k, h, l] = data;
  const g = view,
    speed = 1 + 0.16 * max(0, u);
  const flow = u * (0.55 + 0.036 * u);
  const focal = 1000 - H;
  const reach = min(w, 2270);
  const op = S(0, 0.53, f) * (1 - S(TL.ZERO - 0.78, TL.ZERO - 0.43, t));
  if (op < 0.001) return;
  g.save();
  g.translate(vx, H);
  g.rotate(roll);
  g.globalAlpha = op;
  const fill = grad(g, 0, focal, ['#263f56', '#152840', '#0d2037', '#0c172d', '#050f1f']);
  g.fillStyle = fill;
  g.fillRect(-w, 0, w * 2, focal + 100);
  g.globalCompositeOperation = 'screen';
  const tone = mixColor([132, 212, 247], [255, 130, 80], S(0.25, 3.82, u));
  glow(g, 0, -13, w * 0.58, tone, 0.52, 0.182);
  glow(g, 0, 2, w * 0.32, paleGold, 0.66, 0.037);
  glow(g, 0, 0, min(w * 0.36, 640), warm, 0.57 + 0.38 * pulse, 0.066);
  // Rows of broken reflection, perspective-compressed at the far shore.
  // Specular caustics move in the opposite direction to passing tracks.
  const { caustic } = makeSeaMaps();
  for (let i = 0; i < 83; i++) {
    const z = i / 83,
      plane = z * z;
    const height = 1 + (focal * (2 * i + 1)) / 6889;
    const stripe = (631 / (0.18 + plane * 2) + u * 93 + 623) % 626;
    const width = 1.56 * w;
    g.globalAlpha = op * (0.093 + 0.109 * z);
    g.drawImage(
      caustic,
      0,
      stripe,
      640,
      4,
      -width * 0.5 + 42 * sin(3 * plane + u),
      plane * focal,
      width,
      height,
    );
  }
  const shimmer = 0.74 + 0.26 * pulse;
  for (let i = 0; i < 2880 * quality; i++) {
    const j = i + 35221,
      q = (a[j] + 5 + flow * 0.23) % 1;
    const z = q * q,
      z2 = z * 1.17;
    const x = (b[j] - 0.5) * w * (1.16 + 0.51 * z) + 16 * sin(46 * d[j] + t) * z;
    const y = z2 * focal + z * 3 * sin(4 * t + 82 * e[j]);
    const r = 3.13 + z * (26 + 102 * c[j]);
    const flicker = 0.63 + 0.37 * cos(51 * e[j] + 9 * t);
    g.globalAlpha =
      op *
      flicker *
      (0.24 + 0.62 * d[j] ** 4) *
      (0.41 + 0.62 * exp(-abs(x) / (w * 0.073 + z * 124))) *
      shimmer;
    g.fillStyle = j % 5 ? '#91bedf' : '#ffc481';
    g.fillRect(x - r, y, r * 2, 0.83 + z * 2.74);
  }
  g.restore();
  splats.begin(w, 1000);
  // Each braid has a different wavelength and overtaking pulse.
  const beams = 12,
    span = reach * 0.33,
    clock = u * 0.87;
  for (let n = 0; n < beams; n++) {
    const side = n % 2 === 0 ? -1 : 1,
      strand = n >> 1;
    const hue = currentsInk[(strand + (n % 2) * 3) % 6];
    const phase = strand * 1.49 + side * 0.92;
    const spread = 0.75 + 0.305 * strand;
    const N = ceil(690 * quality);
    for (let i = 0; i < N; i++) {
      const j = n * 795 + i + 23115;
      const p = (a[j] + 12 - flow * (0.56 + 0.19 * d[j])) % 1;
      const z = p / (3.54 - 2.54 * p);
      const y = z * focal * 1.18,
        size = (0.38 + 1.4 * z) / sqrt(quality);
      const bend = clock + phase + 5.4 * z;
      const curl = 0.158 * sin(bend) + 0.117 * sin(3.1 * z - 2.16 * clock + side * 2);
      const m = side * (spread + 0.16 * sin(bend * 0.55)) + curl;
      const breadth = 0.018 + 0.084 * e[j] ** 4;
      const mist = (c[j] - 0.5) * breadth;
      const x = span * z * (m + mist) + z * 49 * sin(6.28 * e[j] + clock) * k[j] ** 6;
      const altitude = (2 + 14 * z) * sin(5 * z + 2 * phase + clock) + z * 112 * h[j] ** 6;
      const Y = H + y + x * roll - altitude + (b[j] - 0.5) * (1.7 + z * 24) * d[j];
      const dx =
        span *
        (m +
          z *
            (side * 0.432 * cos(bend * 0.55) +
              0.69 * cos(bend) +
              0.3 * cos(3.1 * z - 2.16 * clock + side * 2)));
      const head = (0.5 + 0.5 * cos((p * 1.25 + flow) * TAU + phase)) ** 5;
      const gain =
        op * (0.28 + 0.58 * k[j] + 0.85 * head + 0.34 * pulse) * S(0, 0.15, p) * S(1, 0.955, p);
      const angle = Math.atan2(1.18 * focal, dx);
      const long = (2.8 + z * speed * (8 + 33 * b[j] ** 3)) * size;
      const rad = (1.36 + 1.94 * h[j] ** 2) * size;
      dust(vx + x, Y, long, rad, angle, j % 9 ? hue : ivory, gain * 0.84);
      if (i % 4 === 0)
        dust(vx + x, Y + 2 * altitude + 7 * z, long * 0.83, rad * 2.1, 0.42 * angle, hue, 0.25 * gain);
      if (i % 9 === 0) dust(vx + x, Y, 14 * size, 9 * size, angle, hue, 0.37 * gain);
    }
  }
  splats.flush();
}
// Project each grain through the same pinhole so the feet of every number
// are closer than its top. Flecks shed across the surface on the beat.
function numeral(w, t, cam, pulse, heart) {
  const left = TL.ZERO - t;
  if (left <= TL.BREATH) return;
  const num = min(TL.COUNTDOWN_SEC, ceil(left)),
    glyph = shape(String(num));
  const [a, b, c, d, e, h, k] = data;
  const { horizon: H, x: vx, roll, u } = cam;
  const first = u < 0,
    age = first ? 0 : heart;
  const z = min(1, 0.15 + w / 1350);
  const arrive = first ? S(-0.19, 0, u) : 1;
  const end = num === 1 ? 1 - TL.BREATH : 1;
  const close = S(end - 0.24, end, age);
  const magnify = 1 + 0.104 * pulse + 0.1 * age;
  const center = H + (0.345 + 0.036 * age) * (1000 - H);
  const cy = mix(center, 417, num === 1 ? close : 0);
  const ink = mixColor([184, 242, 253], [255, 187, 82], S(-0.2, 3.5, u));
  const g = view;
  g.save();
  glow(g, 0, cy, 461 * z, [2, 10, 23], 0.85, 0.94);
  g.globalCompositeOperation = 'screen';
  glow(g, 0, cy, 345 * z, ink, (0.22 + 0.13 * pulse) * arrive, 0.94);
  g.restore();
  splats.begin(w, 1000);
  for (let i = 0; i < 10900 * quality; i++) {
    const j = 3 * floor((a[i] * glyph.length) / 3);
    const py = glyph[j + 1],
      px = glyph[j];
    const focus = 1 / (1 - 0.76 * py);
    const gain =
      arrive * (1 - S(end - 0.135, end, age)) * (num === 5 ? 1 : 0.24 + 0.76 * S(0, 0.105, age));
    const peel = i % 5 === 1 ? (c[i] + age * 1.39) % 1 : 0;
    const burst = sin(PI * peel);
    const loose = num === 1 ? 0 : close;
    const start = num === 5 ? 1 - arrive : 1 - S(0, 0.18, age);
    const dx = (px * 568 * z + (35 + 145 * k[i]) * peel * (d[i] - 0.5)) * magnify;
    const dy = (py * 374 * sqrt(z) - peel * 74) * magnify;
    const scale = focus * (1 - 0.78 * start) * (1 - 0.93 * (num === 1 ? close : 0));
    const jump = loose * (0.3 + 0.97 * b[i]);
    const x =
      dx * scale * (1 + 1.25 * jump) +
      vx * (1 - (cy - H) / (1000 - H)) +
      7 * burst * sin(8 * age + 12 * h[i]);
    const y =
      cy +
      dy * scale -
      (cy - H) * 0.77 * start +
      jump * (290 + dy) +
      roll * x +
      sin(24 * py + 13 * t) * 2.33;
    const radius = ((1.5 + 2.7 * e[i] ** 3) * z ** 0.43 * focus) / sqrt(quality);
    const power = gain * (0.63 + 1.16 * h[i]) * (0.67 + 0.33 * sin(t * 9 + 41 * d[i])) * (1 - peel);
    const hue = i % 6 === 0 ? ink : i % 7 ? honey : ivory;
    const angle = Math.atan2(y - H, x - vx);
    dust(x, y, radius * (1.55 + 3.6 * peel + 4 * jump), radius, angle, i % 4 ? ivory : hue, power * 1.16);
    if (i % 6 === 1) dust(x, y + 5.4 * focus, radius * 4.6, radius * 1.14, 0, ink, 0.41 * power);
    if (i % 15 === 1) dust(x, y, 19 * focus, 10 * focus, angle, hue, 0.2 * power);
  }
  splats.flush();
}
