// Colour cues are relative to the first stroke, the five beats and midnight.
// The mountains mask this exposure pass. Reflections sample the finished sky.
const rouge = [206, 43, 42], plumLight = [144, 62, 123], peacock = [30, 160, 168];
function eveningLight(g, w, t) {
  const dt = t - TL.ZERO;
  const eve = gate(t, TL.SURFACE.jump, TL.PEN.old[0], TL.COUNT_IN - 2, TL.COUNT_IN);
  const turn = gate(t, 11.7, 14.4, 15.6, TL.COUNT_IN + 0.4);
  const count = gate(dt, -TL.COUNTDOWN_SEC - 1, -TL.COUNTDOWN_SEC, -0.94, -TL.BREATH);
  const beat = clamp((t - TL.COUNT_IN) / TL.COUNTDOWN_SEC);
  const midnight = gate(dt, -0.02, 0.35, 1.6, 4.9);
  const silver = gate(dt, 5.46, 7.92, 9.27, 11.62);
  const finale = S(9.68, 12.16, dt);
  const live = S(0, 2.72, dt);
  const warmth = gate(dt, 12.15, 15.28, 17.51, 19.57);
  const after = live * (0.46 + 0.32 * cos(dt * 0.79));
  const z = min(w * 0.7, 1030);
  const wash = 0.4 * eve + count * 0.34 + 0.57 * midnight + 0.47 * live;
  if (wash < 0.001) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(g, w * (0.27 + 0.05 * sin(0.43 * t)), 431, z, plumLight,
    0.46 * eve + 0.2 * silver + 0.18 * after, 0.52);
  glow(g, -w * 0.26, 349, z, peacock,
    0.21 * eve + 0.23 * count * (1 - beat) + 0.27 * silver, 0.54);
  glow(g, -w * 0.19, 513, z, rouge,
    0.28 * turn + 0.75 * midnight + 0.34 * finale + 0.18 * after, 0.49);
  glow(g, 0.27 * w, 463, z * 0.82, [237, 57, 40],
    0.37 * eve + 0.43 * midnight + 0.14 * live + 0.17 * warmth, 0.61);
  glow(g, w * (0.11 * cos(t * 0.34)), 591, z, [250, 101, 34],
    0.23 * eve + 0.55 * count * beat + 0.29 * midnight + 0.42 * warmth, 0.31);
  glow(g, w * (0.27 * sin(t * 0.37)), 584, z * 0.85, honey,
    0.21 * turn + 0.16 * midnight + 0.087 * finale, 0.14);
  // The same thread of dye that crosses the old year grazes the distant
  // peaks when the fireworks open up. Two different drift speeds give depth.
  const stria = winterSky();
  const dx = 0.069 * sin(t * 0.23);
  g.globalAlpha = wash * (0.64 - 0.34 * live);
  g.translate(w * dx, 493 + 43 * cos(t * 0.48));
  g.rotate(0.12 * sin(t * 0.28));
  g.drawImage(stria, -0.8 * w, -168, w * 1.6, 237);
  g.globalAlpha = wash * 0.41;
  g.rotate(-0.093);
  g.drawImage(stria, -w * (0.61 + 2 * dx), -65, w * 1.28, 176);
  g.restore();
}

// A point from the centre of the splash skims the lake, then lifts into
// the first stroke of 2026. Across the countdown the same current reverses.
function flyingGold(w, t) {
  const start = TL.SURFACE.fall, end = TL.PEN.old[0];
  const age = (t - start) / (end - start);
  if (age < 0 || age > 1.21) return;
  const [a,b,c,d,e] = data;
  const z = min(1, w * 0.000756);
  const x0 = min(w, 1850) * 0.251;
  const y1 = 416 + z * oldTwo[0][1];
  const fall = S(1.21, 0.99, age);
  for (let i = -1; i < 1920 * quality; i++) {
    const n = i + 22520;
    const tail = i === -1 ? 0 : 0.39 * a[n];
    const u = clamp(age - tail);
    const q = sin(PI * u);
    const drift = 0.156 * q;
    const x = mix(x0, oldTwo[0][0] * z, S(0, 1, u) - drift);
    const y = mix(733, y1, u) - 167 * q;
    if (i === -1) {
      const k = gate(age, 0.01, 0.28, 0.96, 1.05);
      north(view, x, y, (12 + 6 * q) * sqrt(z), paleGold, k, -0.27 + u * 0.75);
      glow(view, x, y, 138 * z, honey, 0.32 * k, 0.62);
      continue;
    }
    const light = fall * gate(u, 0, 0.14, 0.97, 1) * (1 - tail / 0.39);
    if (light < 0.007) continue;
    const thin = (0.6 + b[n] * 0.75) / sqrt(quality);
    const twist = q * z * (17 * sin(12 * u + e[n] * 2.2) + 43 * (c[n] - 0.5) * d[n] ** 4);
    dust(x + twist * 0.35, y + twist, 4.6 * thin, thin, 0.6 - 0.81 * u,
      i % 7 ? paleGold : pearl, light * (0.38 + b[n]));
  }
}

// Five unclosed wakes of foil, curved like the carp's dorsal fin. The sky
// changes hue on the drum, leaving the silhouette of each digit clear.
const beatInks = [[81, 189, 209], [98, 160, 231], [217, 99, 139], [237, 67, 37], [255, 135, 44]];
function fiveTides(w, t) {
  const clock = t - TL.COUNT_IN;
  if (clock < 0 || t > TL.ZERO - 0.19) return;
  const [a,b,c,d,e,f] = data;
  const idx = floor(clock), z = min(1, w / 1270);
  const vanish = S(-0.18, -0.6, t - TL.ZERO);
  const fold = S(-0.86, -0.39, t - TL.ZERO);
  const count = floor(2670 * quality);
  for (let beat = max(0, idx - 1); beat <= idx; beat++) {
    const age = clock - beat;
    const light = gate(age, 0, 0.23, 0.54, 1.28) * vanish;
    if (light < 0.001) continue;
    const ink = beatInks[beat];
    const lean = beat % 2 ? 1 : -1;
    const rise = (1 - (1 - clamp(age / 1.22)) ** 2);
    const spread = w * (0.098 + 0.355 * rise);
    const altitude = 694 - 425 * rise;
    const x = lean * spread * (1 - fold);
    const y = mix(altitude, 417, fold);
    glow(view, x, y, min(497, w * 0.36), ink, 0.3 * light, 0.85);
    for (let i = 0; i < count; i++) {
      const j = 11100 + 2800 * beat + i;
      const other = i % 3 === 0;
      const a0 = age - (0.05 + 0.52 * b[j]) * a[j] - (other ? 0.105 : 0);
      if (a0 <= 0) continue;
      const u = 1 - (1 - clamp(a0 / 1.38)) ** 2;
      const sign = other ? -lean : lean;
      const bend = 0.72 * sin(u * 4.2);
      const feather = (0.15 + 0.85 * sin(u * PI)) * (0.28 + 0.72 * z);
      const wav = 33 * sin(8.72 * u + 1.63 * d[j] + 0.82 * beat);
      const cx = w * (0.091 + 0.354 * u + bend * 0.079);
      const cy = 706 - (other ? 353 : 487) * u + 112 * sin(PI * u) + wav;
      const off = (c[j] - 0.5) * (78 + 303 * f[j] ** 3) * feather;
      const xx = (sign * cx + off * 0.83) * (1 - fold);
      const yy = mix(cy + off * 0.67, 417, fold);
      const angle = sign * (0.24 - u * 1.78);
      const power = gate(a0, 0, 0.18, 0.62, 1.19) * light *
        (0.39 + e[j] ** 3) * (other ? 0.64 : 1);
      const r = (0.83 + 2.05 * d[j] ** 4) / sqrt(quality);
      const col = i % 9 === 0 ? ivory : i % 4 ? ink : paleGold;
      dust(xx, yy, r * (2.34 + b[j] * 3.3), r, angle, col, power * 1.26);
      if (i % 21 === 0) dust(xx, yy, r * 11, r * 6, angle, ink, power * 0.33);
    }
  }
}

// The four-point glint from the cover falls from the New Year seal.
// Its ripples pass into the living end frame without restarting on the loop.
function lastDrop(g, w, t) {
  const age = t - (TL.DURATION - 1.045);
  if (age < -0.99 || age > 2.42) return;
  const z = min(1, w / 1260), lens = sqrt(z);
  const surface = 767, stroke = 419 + min(195, greetingSize(w) * 0.71 + 11);
  const [a, b, c, d] = data;
  g.save();
  g.globalCompositeOperation = 'screen';
  const cover = gift ? 0.42 + 0.58 * S(0.11, 0.58, age) : 1;
  const lift = S(-0.99, -0.53, age) * cover;
  const q = clamp(1 + age / 0.73);
  const y = mix(stroke + 31 * lens, surface, q ** 2.72);
  const shine = lift * S(0.45, 0, age);
  const gap = 27 * q ** 3;
  if (shine > 0) {
    glow(g, 0, y - gap * 0.31, 9 * lens, honey, 0.61 * shine, 1 + gap / 7);
    north(g, 0, y, (11 + 9 * q) * lens, paleGold, shine, -0.35 * (1 - q));
    glow(g, 0, surface, (68 + 155 * q) * lens, honey, 0.52 * q * shine, 0.088);
  }
  if (age > 0) {
    const width = min(596, w * 0.44);
    for (let j = 0; j < 3; j++) {
      const u = (age - j * 0.145) / 2.13;
      if (u <= 0 || u >= 1) continue;
      const r = (1 - (1 - u) ** 2.26) * width;
      const opacity = gate(u, 0, 0.045, 0.13, 1) * (1 - j * 0.21) * cover;
      g.fillStyle = j === 1 ? '#ffb65a' : '#ffe6aa';
      for (let i = 0; i < 338 * quality; ++i) {
        const n = 8801 + j * 400 + i;
        const angle = a[n] * TAU;
        const light = (0.5 + 0.5 * sin(15 * angle + 6 * u + b[n] * 2.3)) ** 2;
        const x = r * cos(angle);
        const h = surface + r * 0.061 * sin(angle) + (c[n] - 0.5) * (5 + 17 * d[n] ** 4);
        g.globalAlpha = opacity * (0.06 + 0.67 * light) * (0.28 + 0.66 * d[n]);
        g.fillRect(x, h, (2 + 17 * b[n]) * lens, 1.21 + d[n]);
      }
      g.globalAlpha = 1;
      if (!j) {
        north(g, r, surface, 8 * lens, honey, opacity * 0.83);
        north(g, -r, surface, 8 * lens, honey, opacity * 0.83);
      }
    }
  }
  g.restore();
}
