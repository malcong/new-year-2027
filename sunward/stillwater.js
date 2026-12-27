// Follow a single articulated fish as the camera rises through the surface.
// The apparent shore travels down the frame. The fish's world trajectory
// and the refracted view share the exact same projected head and spine.
function surfaceAt(t) {
  const { lift, clear } = TL.SURFACE;
  const u = clamp((t - lift) / (clear - lift));
  return mix(-35, 733, u * u * u * (10 - 15 * u + 6 * u * u));
}
function openingPose(w, t) {
  const { jump, fall } = TL.SURFACE;
  const span = fall - jump;
  const u = (t - jump) / span;
  // A strong initial kick and accelerating re-entry. Integrate the speed
  // so the fish and its reflected tail stay on one continuous trajectory.
  const q = u + 0.014 * sin(TAU * clamp(u)) + (0.014 * TAU) * (u - clamp(u)),
    wet = clamp(t / jump);
  const reach = min(w, 1850),
    narrow = 1 - S(550, 1420, w);
  const launchSpeed = (1 + 0.014 * TAU) / span;
  const L =
    min(w * 0.85, 805) *
    (0.57 +
      0.28 * S(0, 2.6, t) +
      0.105 * S(jump - 0.25, jump + 1.43, t) -
      0.29 * S(fall - 1.32, fall + 0.19, t));
  // Match the velocity at the waterline, without braking during the coil.
  const hx = reach * (t < jump
    ? mix(-0.235, -0.108, S(0, 1, wet)) + 0.036 * sin(PI * wet) ** 2 +
      jump * wet * (1 - wet) * (0.078 * (1 - wet) - 0.43 * launchSpeed * wet)
    : -0.108 + 0.43 * q - 0.071 * q * q);
  const height = 561 - 45 * narrow;
  const press = 1.01,
    windup = jump - press;
  const v = clamp((t - press) / windup);
  const startY = 670 - 128 * press;
  const atJump = surfaceAt(jump);
  const rate =
    (surfaceAt(jump + 0.001) - surfaceAt(jump - 0.001)) * 500 - 4 * height * launchSpeed;
  const coil = mix(startY, atJump, S(0, 1, v)) + windup * v * (1 - v) * (-128 * (1 - v) - v ** 4 * rate);
  const hy = t < press ? 670 - 128 * t : t < jump ? coil : surfaceAt(t) - height * 4 * q * (1 - q);
  const beat =
    3.86 * t +
    0.31 * sin(2.25 * t) +
    3.42 * S(1.3, 2.65, t) -
    1.32 * S(2.7, 4.34, t) +
    1.31 * S(4.67, 5.95, t);
  const points = [];
  let x = hx,
    y = hy,
    z = 0,
    follow = q;
  const slow = gate(q, 0.1, 0.48, 0.64, 0.92);
  const last = t < jump ? 231 : 120;
  for (let j = 0; j <= last; j++) {
    const f = j / 120,
      s = min(1, f),
      ds = L / 120;
    const dx = reach * (0.43 - 0.142 * follow),
      dy = height * 4 * (2 * follow - 1);
    // Tail follows arc length along the trajectory, with a travelling flexion.
    const liftAngle = Math.atan2(dy, dx);
    const swim = -0.47 - 0.28 * narrow + 0.16 * sin(4 * wet);
    const heading = mix(swim, liftAngle, S(1.18, 2.51, t - 0.3 * s));
    const bend = sin(beat - 6.54 * f);
    const angle =
      heading + (0.036 + 0.6 * s) * bend * (1 - 0.44 * slow) + 0.13 * cos(0.63 * beat - 4.8 * f);
    const yaw = (0.14 + 0.31 * s) * cos(beat * 0.7 - 5 * f) + narrow * slow * 0.64;
    const perspective = 1620 / (1620 + z);
    points.push([x, y, perspective]);
    x -= ds * perspective * cos(angle) * cos(yaw);
    y -= ds * perspective * sin(angle) * cos(yaw);
    z += ds * sin(yaw);
    follow -= ds / max(625, Math.hypot(dx, dy));
  }
  return finSpine(points, L, beat, false);
}
// Small ripples across the camera glass disappear as it clears the water.
function meniscus(x, t) {
  return (
    (1 - S(TL.SURFACE.jump, TL.SURFACE.clear, t)) *
    (6 * sin(0.019 * x + 2.73 * t) + 4 * sin(0.046 * x - 2.3 * t) + 2 * sin(0.11 * x + 6 * t))
  );
}

function warmSurface() {
  preserveWater();
  reflection.width = screenCanvas.width;
  reflection.height = ceil(screenCanvas.height * 0.267);
}
function openLake(w, t, scene) {
  const cam = seaLens(w, t);
  const g = view,
    y = surfaceAt(t),
    k = S(TL.SURFACE.lift, TL.SURFACE.clear, t);
  // Keep suspended particles and the fish in one pass through the waterline.
  splats.begin(w, 1000);
  seaSequence(cam);
  if (k > 0) {
    g.save();
    g.beginPath();
    g.moveTo(-w / 2, 0);
    for (let x = -w / 2; x < w / 2 + 8; x += 8) g.lineTo(x, y + meniscus(x, t));
    g.lineTo(w / 2, 0);
    g.closePath();
    g.clip();
    g.translate(0, y - 733);
    sky(w, scene, 0.63, 0);
    g.restore();
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = 1 - S(TL.SURFACE.jump, TL.SURFACE.clear, t);
    glow(g, 0, y, w * 0.79, seaGlass, 0.29, 0.107);
    glow(g, -w * 0.1, y, w * 0.53, warm, 0.31, 0.029);
    g.restore();
  }
  firstLeap(w, t, y);
  splats.flush();
  if (k > 0) {
    const reveal = S(TL.SURFACE.clear - 0.24, TL.SURFACE.clear, t);
    if (reveal > 0) {
      const below = preserveWater();
      lake(w, scene, 0, 0, 0);
      g.globalAlpha = 1 - reveal;
      g.drawImage(below, -w / 2, 729, w, 271);
      g.globalAlpha = 1;
      openingRipples(w, t);
    }
  }
}
function firstLeap(w, t, level) {
  const { jump, fall } = TL.SURFACE;
  const g = view,
    emerge = S(jump - 0.69, jump, t);
  const body = t < fall + 0.65 ? openingPose(w, t) : null;
  g.save();
  g.globalCompositeOperation = 'screen';
  const bright = gate(t, 1.6, jump + 0.1, fall - 0.58, fall + 0.53);
  if (bright) {
    const focus = body.rows[27];
    glow(g, focus[0], focus[1], min(w * 0.32, 362), [245, 136, 76], 0.113 * bright, 0.74);
    glow(g, 0, level - 4, w * 0.41, apricot, 0.19 * bright, 0.13);
  }
  g.restore();
  if (body) {
    waterThreads(body, t, 1 - S(fall + 0.08, fall + 0.58, t), 0, seaLens(w, t).sx);
    if (emerge < 1) planktonWake(body, t, 1 - emerge);
  }
  const [a, b, c, d, e, f, h] = data;
  const z = min(1, 0.26 + w / 1730);
  if (t < TL.SURFACE.clear && t > TL.SURFACE.lift) {
    const light = gate(t, TL.SURFACE.lift, 1.62, jump - 0.02, TL.SURFACE.clear);
    for (let i = 0; i < 1240 * quality; i++) {
      const j = 31960 + i;
      const x = w * (a[j] - 0.5) + 0.72 * sin(4.7 * t + i);
      const y = level + meniscus(x, t) + 32 * (c[j] - 0.27) * b[j] ** 3;
      dust(
        x,
        y,
        3 + 15 * f[j],
        0.9 + 3 * e[j] ** 3,
        0.13 * cos(0.019 * x + 2.73 * t),
        i % 7 ? seaGlass : warm,
        light * (0.18 + 0.71 * d[j] ** 5) * (0.66 + 0.34 * sin(6 * t + i)),
      );
    }
  }
  for (let n = 0; n < 2; n++) {
    const age = t - (n ? fall : jump);
    if (age < -0.17 || age > 2.05) continue;
    const origin = min(w, 1850) * (n ? 0.251 : -0.108);
    glint(g, origin, level, 163 * z, warm, gate(age, -0.15, 0.09, 0.15, 1.08) * 0.71, 2.31);
    // A crown breaks into narrow jets. The rim follows the water while the
    // spray carries the horizontal momentum of the leap.
    impactSilk(origin, level, age, z, n === 1);
    const peak = n ? 1.17 : 0.96;
    const speed = n ? 93 : 43;
    for (let i = 0; i < 3270 * quality; i++) {
      const j = i + 8741 + 6213 * n;
      const plume = i % 5 < 2;
      const jet = plume ? 8600 + i % 24 : j;
      const flight = age + 0.012 - 0.27 * a[j];
      if (flight < 0 || flight > 1.52) continue;
      const sign = i % 2 ? 1 : -1;
      const spread = b[jet];
      const vx = speed + sign * (58 + 426 * spread ** 2 + 37 * (b[j] - 0.5));
      const vy = peak * (206 + 718 * d[jet] ** 2 + 81 * d[j]) * (1 - 0.44 * spread);
      const x = origin + z * (vx * flight + (plume ? 21 : 96) * (h[j] - 0.5));
      const y = level - (vy * flight - 875 * flight * flight) * sqrt(z);
      if (y > level + 3) continue;
      const r = (1.04 + 2.77 * e[j] ** 3) / sqrt(quality);
      const gain = (0.28 + f[j] ** 3) * S(1.36, 0.54, flight) * S(0, 0.086, flight);
      const col = i % 5 === 0 ? warm : i % 3 ? pearl : ivory;
      const angle = Math.atan2(1750 * flight - vy, vx);
      dust(x, y, r * (1.32 + (plume ? 4.6 : 2.15) * S(0.36, 0, flight)), r, angle, col, gain);
      if (i % 28 === 0) dust(x, y, r * 6, r * 5, 0, col, gain * 0.16);
    }
  }
  // One crest peels away from the splash and narrows to the first brush tip.
  if (t > fall) {
    const sw = min(1, aspect * 0.756);
    const stop = TL.PEN.old[0];
    const x0 = min(w, 1850) * 0.251;
    const x1 = oldTwo[0][0] * sw;
    const y1 = 416 + oldTwo[0][1] * sw;
    const elapsed = (t - fall) / (stop - fall);
    for (let i = 0; i < 2280 * quality; i++) {
      const j = 14110 + i;
      const lag = 0.47 * b[j] + 0.18 * f[j] * (0.38 + 0.62 * c[j]);
      const m = (elapsed - lag) / (0.85 - 0.49 * lag);
      if (m <= 0 || m >= 1) continue;
      const fan = sin(m * PI);
      const strand = i % 3;
      const phase = m * 9.38 + 1.71 * strand + 0.63 * c[j];
      const fold = 0.081 * sin(phase) + 0.022 * sin(6 * m + 4 * h[j]);
      const fleck = 0.027 + 0.179 * f[j] ** 4;
      const lateral = sw * fan * (fold + fleck * (h[j] - 0.5));
      const x = mix(x0, x1, S(0, 1, m) - fan * (0.126 + 0.11 * c[j])) + 212 * lateral;
      const y = mix(733, y1, m) - fan * (107 + 57 * d[j]) + 717 * lateral;
      const r = (1.1 + 2.18 * e[j] ** 3) / sqrt(quality);
      const col = i % 7 ? (strand === 1 ? seaGlass : strand === 2 ? koiLemon : apricot) : ivory;
      const light = gate(m, 0, 0.22, 0.93, 1) * (0.36 + 0.83 * c[j]) * (1 - 0.89 * S(0.39, 0.65, lag));
      dust(x, y, 3.24 * r, r, 1.61 - 2.03 * S(0, 0.79, m), col, light);
      if (i % 8 === 0) dust(x, y, 10 * r, 4 * r, 1.61 - 2.03 * S(0, 0.79, m), col, light * 0.26);
    }
  }
}
function openingRipples(w, t) {
  const g = view;
  for (let i = 0; i < 2; i++) {
    const age = t - (i ? TL.SURFACE.fall : TL.SURFACE.jump);
    if (age < 0 || age > 2.28) continue;
    const x = min(w, 1850) * (i ? 0.251 : -0.108);
    // Broken glints on the crests carry farther than the falling droplets.
    const [a, b, c, d] = data;
    const alpha = gate(age, 0, 0.16, 0.43, 2.24);
    const extent = min(621, w * 0.43);
    g.save();
    g.globalCompositeOperation = 'screen';
    g.fillStyle = i ? '#ffd891' : '#b0e5ec';
    for (let j = 0; j < 540 * quality; j++) {
      const k = 15701 + j;
      const v = (age - 0.36 * c[k]) / 1.9;
      if (v <= 0 || v > 1) continue;
      const lateral = 2 * a[k] - 1;
      const r = sqrt(v);
      const width = extent * r;
      const height = 78 * r * (1 - 0.78 * lateral * lateral);
      const px = x + lateral * width;
      const py = 735 + height * (0.4 + 0.58 * b[k]) + 4 * cos(0.05 * px + 7 * age);
      const twinkle = sin(7 * age + k);
      g.globalAlpha = alpha * (1 - v) * (0.16 + 0.49 * d[k]) * (0.62 + 0.38 * twinkle);
      g.fillRect(px, py, 6 + 42 * d[k] ** 3, 0.89 + 1.3 * b[k]);
    }
    g.restore();
  }
}
