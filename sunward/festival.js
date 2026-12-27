// Two characters at a time in the upper sky, printed by the dying sparks.
const wishesInSky = ['平安', '如意', '顺遂', '喜乐', '好运', '幸福'];
const embroidered = [];
function prepareRevels() {
  if (embroidered.length) return;
  const p = sheet(470, 240),
    ctx = p.getContext('2d', { willReadFrequently: true });
  ctx.font = '213px Brush,serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const word of wishesInSky) {
    ctx.clearRect(0, 0, 470, 240);
    const box = ctx.measureText(word);
    ctx.fillText(word, 235, 120 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
    const bytes = ctx.getImageData(0, 0, 470, 240).data;
    const pos = [];
    for (let j = 3; j < bytes.length; j += 4)
      if (bytes[j] > 114) {
        const n = j >> 2;
        pos.push(((n % 470) - 235) / 213, (floor(n / 470) - 120) / 213);
      }
    embroidered.push(new Float32Array(pos));
  }
}
function blessings(w, dt) {
  const [a, b, c, d, e, f, h] = data,
    g = view;
  const elapsed = dt < 19 ? dt : 10.4 + ((dt - 19) % 8.6);
  for (const [time, bank, word] of salvos.wish) {
    const age = elapsed - time;
    if (age < 0 || age > 2.21) continue;
    const samp = embroidered[word],
      sz = min(116, w * 0.158);
    const x0 = bank * min(w, 2060),
      y0 = mix(201, 120, S(550, 1180, w));
    const tone = powders[[3, 6, 4, 7, 5, 0][word]];
    const reveal = S(0.045, 0.44, age);
    const gone = S(1.62, 2.16, age);
    const opacity = gate(age, 0, 0.19, 1.65, 2.17);
    g.save();
    for (let n = 0; n < 2; n++) glow(g, x0, y0, 2.28 * sz, [5, 12, 33], 0.93 * opacity, 0.69);
    g.globalCompositeOperation = 'screen';
    glow(g, x0, y0, sz * 1.54, tone, 0.65 * (1 - S(0, 0.47, age)) + 0.09 * opacity);
    north(g, x0, y0, 31, ivory, 1 - S(0, 0.41, age));
    g.restore();
    breakShell(x0, y0, sz * 1.77, age, word, 2372 + word, 0.71, 1.43, false, 1);
    for (let i = 0; i < 3250 * quality; i++) {
      const j = 10230 + i + word * 3261,
        q = 2 * floor(a[j] * samp.length * 0.5);
      const u = reveal + 0.16 * sin(reveal * PI) * c[j];
      const angle = TAU * f[j];
      const drift = sz * (0.06 + 1.16 * b[j]) * gone;
      const fly = drift + sz * sin(u * PI) * 0.43;
      const px =
        x0 + sz * samp[q] * u + fly * cos(angle) + 4.2 * age * age - 3 + 1.46 * sin(3 * age + 41 * c[j]);
      const py =
        y0 + sz * samp[q + 1] * u + fly * sin(angle) + gone * gone * 85 + 1.37 * cos(3 * age + 44 * e[j]);
      const r = ((1.17 + 1.55 * b[j] ** 2) * sqrt(sz / 98)) / sqrt(quality);
      const v = (0.54 + 0.72 * c[j] + 0.4 * sin(age * 14 + 28 * h[j])) * opacity * (0.1 + 0.9 * u);
      dust(px, py, r * (1.4 + 4 * gone), r, angle, i % 7 ? (i % 3 ? ivory : paleGold) : tone, v * (1 - 0.68 * gone));
      if (i % 17 === 0) dust(px, py, r * 4, r * 4, angle, tone, v * 0.29);
    }
  }
}
// Soft, slowly drifting smoke needs far fewer pixels than the sparks.
let smokePlate;
function driftClouds(w, dt) {
  if (dt <= TL.FIRE.night) return;
  const h = min(278, ceil(screenCanvas.height * (quality < 0.54 ? 0.24 : 0.34)));
  const width = ceil(w * h / 1000);
  if (!smokePlate || smokePlate.width !== width || smokePlate.height !== h)
    smokePlate = sheet(width, h);
  const g = smokePlate.getContext('2d', { alpha: false });
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000';
  g.fillRect(0, 0, width, h);
  g.setTransform(width / w, 0, 0, h / 1000, width * 0.5, 0);
  g.globalCompositeOperation = 'screen';
  drawSmoke(g, w, dt);
  view.drawImage(smokePlate, -w * 0.5, 0, w, 1000);
}
function drawSmoke(g, w, dt) {
  const [a, b, c] = data;
  const clock = dt - TL.FIRE.night;
  for (
    let round = max(0, floor((clock - 5.4) / TL.FIRE.cycle));
    round <= floor(clock / TL.FIRE.cycle);
    round++
  ) {
    for (let i = 0; i < salvos.cycle.length; i++) {
      const [at, bank, y, r, hue, rank] = salvos.cycle[i];
      if (rank !== 0) continue;
      const age = clock - round * TL.FIRE.cycle - at;
      if (age <= 0 || age > 5.4) continue;
      const seed = (round * 307 + lightSeed + i * 733) % 54000;
      const swell = min(1.09, 0.254 + w * 0.000438) * min(1, age * 3);
      const drift = age * (19 + 11 * a[seed]);
      const x = w * Math.sign(bank) * (0.342 + 0.037 * a[seed]) + drift;
      const level = y + (0.5 - b[seed]) * 53 - 17 * age + 18 * sin(age * 0.83 + seed);
      const alpha = gate(age, 0.015, 0.56, 1.28, 5.4);
      const shade = hue === 1 ? apricot : hue === 3 || hue === 0 ? shellPink : pearl;
      const cover = 1 - 0.47 * S(0.4, 1.4, age);
      // Flash scatters in the wake before the smoke thins in the wind.
      const pulse = gate(age, 0, 0.09, 0.14, 1.05);
      stain(
        g,
        x,
        level,
        r * swell * (1.4 + 0.6 * age),
        r * swell * (1.6 + 0.3 * age),
        -0.46 + 0.46 * b[seed],
        shade,
        0.53 * alpha * cover + 0.24 * pulse,
        age * 0.77,
        1,
      );
      stain(
        g,
        x - 26 * swell,
        level + 47,
        swell * r * (1.62 + age * 0.41),
        swell * r * 1.21,
        0.4 - c[seed],
        pearl,
        0.26 * alpha,
        age * 0.53,
        0,
      );
      glow(g, x, level, r * swell * 1.53, powders[hue], 0.17 * alpha * cover + 0.35 * pulse, 0.78);
    }
  }
}
