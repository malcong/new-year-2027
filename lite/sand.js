// The 2026 brush has more flecks than lanternNumber. Keep the same leading
// samples, so the last frame of the spiral fits the first beat of the 5.
const countGrains = 9090;
const sandLight = 0.10;
const sandEnd = TL.COUNT_IN - 2.24;
function sandLanding(i) {
  return sandEnd - 0.56 + 0.36 * data[0][i] + 0.20 * data[5][i];
}
function sandSize(b) {
  return (2.1 + 1.9 * b * b) / sqrt(quality);
}

// Glyph samples are ordered top to bottom. Divide each row across the
// two sides of the ring and snap it to one of the 365 calendar stars.
function sandStar(row, x) {
  const tick = floor(row * days / 2 + 0.5);
  return -PI / 2 + (x < 0 ? -tick : tick) * TAU / days;
}

function gatherGold(w, t) {
  if (t < sandEnd - 0.56) return;
  const [a, b, c, d, e, f] = data;
  const year = shape('2026'), five = shape('5');
  const dial = dialRadius(w, t);
  const size = min(562, aspect * 769) * 1.062;
  const beat = TL.COUNT_IN;
  for (let i = 0; i < countGrains * quality; i++) {
    if (t < sandLanding(i)) continue;
    const source = 3 * floor(b[i] * year.length / 3);
    const dest = 3 * floor(a[i] * five.length / 3);
    const start = beat - 2.12 + 0.66 * a[i] + 0.36 * d[i];
    const pull = S(start, beat, t);
    const flight = sin(PI * pull);
    const theta = sandStar(a[i], year[source]) + pull * (1.12 + 0.37 * f[i]);
    const r = dial * (1 + flight * 0.22 * (e[i] - 0.5));
    const x = mix(r * cos(theta), size * five[dest], pull);
    const y = mix(r * sin(theta), size * five[dest + 1], pull);
    const angle = theta + 2.27;
    const rad = mix(sandSize(b[i]), (1.96 + 3.68 * b[i] ** 2) / sqrt(quality), pull);
    const light = (0.45 + 1.22 * c[i]) * (0.72 + 0.28 * sin(6 * (t - TL.LEAD) + 23 * e[i]));
    const lum = mix(sandLight, light * 0.88, pull) * (1 - 0.48 * flight);
    let color = i % 3 ? champagne : ivory;
    if (pull > 0.82) color = i % 4 === 0 ? honey : i % 9 === 0 ? beatInks[0] : ivory;
    dust(x, 417 + y, rad * (1 + 2.3 * flight), rad, angle, color, lum);
    if (i % 23 === 0 && pull > 0) {
      dust(x, 417 + y, rad * 7, rad * 5, 0.17, warm, light * 0.11 * pull);
    }
  }
}
