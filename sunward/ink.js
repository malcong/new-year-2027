function grad(g, a, b, stops) {
  let brush = g.createLinearGradient(0, a, 0, b);
  stops.forEach((s, i) => brush.addColorStop(i / (stops.length - 1), s));
  return brush;
}
function oval(g, x, y, r, h, fill, a = 0) {
  g.beginPath();
  g.ellipse(x, y, max(0.01, r), max(0.01, h), a, 0, TAU);
  g.fillStyle = fill;
  g.fill();
}
function ring(g, x, y, r, h, color, line = 1, a = 0, b = TAU) {
  g.strokeStyle = color;
  g.lineWidth = line;
  g.beginPath();
  g.ellipse(x, y, r, h, 0, a, b);
  g.stroke();
}
function pine(g, x, y, size, r, col) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.lineCap = 'round';
  g.fillStyle = col;
  g.strokeStyle = col;
  let dir = r() > 0.5 ? 1 : -1;
  g.scale(dir, 1);
  g.lineWidth = 0.044;
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-0.23, -0.34, 0.11, -0.5, -0.04, -0.92);
  g.stroke();
  for (let k = 0; k < 7; k++) {
    let h = 0.22 + k * 0.107,
      dx = (k % 2 ? -1 : 1) * (0.28 + r() * 0.37) * (1 - h * 0.76),
      dy = -h - r() * 0.19;
    g.lineWidth = 0.02;
    g.beginPath();
    g.moveTo(-0.03, -h);
    g.quadraticCurveTo(dx * 0.73, -h - 0.012, dx, dy);
    g.stroke();
    for (let i = 0; i < 18; i++)
      oval(
        g,
        dx + (r() - 0.5) * 0.43,
        dy - 0.027 + r() * 0.062,
        0.04 + r() * 0.105,
        0.016 + r() * 0.026,
        col,
        -0.12,
      );
  }
  g.restore();
}
let painting = null;
function landscape(w) {
  if (painting && abs(painting.w - w) < 4) return painting;
  let r = rng(427),
    ss = min(1.52, 3160 / w),
    C = sheet(w * ss, 750 * ss),
    g = C.getContext('2d');
  g.scale(ss, ss);
  g.translate(w / 2, 0);
  let left = -w / 2;
  g.fillStyle = grad(g, 0, 738, ['#051427', '#102c43', '#25536a', '#83abac', '#ffcf9b']);
  g.fillRect(left, 0, w, 750);
  glow(g, 0, 565, w * 0.46, [255, 210, 149], 0.5, 0.33);
  for (let i = 0; i < 2700; i++) {
    let x = (r() - 0.5) * w,
      y = r() * 570,
      k = r();
    oval(g, x, y, 0.3 + 1.35 * k ** 6, 0.3 + 1.35 * k ** 6, tint(ivory, r() * 0.65 * (0.8 - y / 900)));
  }
  // Keep a transparent cutout of the mountains, including brushwork and pines.
  const ground = sheet(C.width, C.height),
    layer = ground.getContext('2d');
  layer.drawImage(C, 0, 0);
  g.save();
  g.resetTransform();
  g.clearRect(0, 0, C.width, C.height);
  g.restore();
  // Fractal ridges, decreasing atmospheric perspective, dry brush striations.
  let ink = ['#729397', '#4b7883', '#346075', '#1c465b', '#102e41', '#06192b'];
  for (let j = 0; j < 6; j++) {
    let grid = 2048,
      points = new Float32Array(grid + 1);
    function subdivide(l, b, amp) {
      if (b - l <= 1) return;
      let m = (l + b) >> 1;
      points[m] = (points[l] + points[b]) / 2 + (r() - 0.5) * amp;
      subdivide(l, m, amp * 0.63);
      subdivide(m, b, amp * 0.63);
    }
    subdivide(0, grid, 226);
    let peak = (u, b, width) => exp(-((u - b) ** 2) / width);
    let step = w / grid;
    for (let i = 0; i <= grid; i++) {
      let x = i / grid - 0.5,
        u = abs(x),
        v = x * 2;
      let hills =
        0.76 * peak(x, -0.2 - j * 0.046 + 0.031 * sin(7 * j), 0.0027) +
        0.62 * peak(x, 0.144 + 0.06 * j + 0.048 * sin(j * 3.8), 0.0029) +
        0.53 * peak(x, 0.36 + j * 0.04, 0.00042) +
        0.38 * peak(x, -0.13 - j * 0.048, 0.00061) +
        u * 0.42;
      points[i] =
        581 +
        j * 32.8 +
        points[i] * 0.84 +
        14 * sin(22 * v + 1.5 * j) +
        5 * cos(61 * v + j) -
        hills * (197 + j * 28) -
        u * 31;
      // Lower each ridge about the fixed shoreline and open the distant valley.
      const depth = 0.43 + 0.21 * S(0.035, 0.32, u) + (0.036 * j) / 5;
      points[i] = min(739, 733 - (733 - points[i]) * depth);
    }
    let c = ink[j];
    g.save();
    g.beginPath();
    g.moveTo(left, 750);
    for (let i = 0; i <= grid; i++) g.lineTo(left + i * step, points[i]);
    g.lineTo(w / 2, 750);
    g.closePath();
    g.fillStyle = grad(g, 330, 752, [c, c, j < 4 ? '#a7b5aa' : c]);
    g.fill();
    g.clip();
    for (let i = 0; i < 2600; i++) {
      let l = floor(r() * grid),
        x = left + l * step,
        y = points[l] - 2,
        f = 0.7 + r() * 98;
      g.fillStyle = r() > 0.37 ? '#00152410' : '#f5f4d507';
      let angle = (x > 0 ? -1 : 1) * 0.52 + 0.25 * cos(x * 0.026 + j);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + f * angle, y + f);
      g.lineTo(x + r() * 12, y);
      g.fill();
    }
    for (let i = 0; i < 18 && j < 5; i++)
      glow(
        g,
        (r() - 0.5) * w,
        560 + 28 * j + r() * 110,
        125 + r() * 490,
        [253, 235, 202],
        0.08,
        0.05 + r() * 0.055,
      );
    if (j < 4) {
      g.fillStyle = grad(g, 526 + 26 * j, 737, [c + '00', '#bfc4ac71', '#cee0c5be']);
      g.fillRect(left, 330, w, 420);
    }
    g.restore();
    if (j === 3 || j === 4) {
      for (let i = 0; i < 105; i++) {
        let l = floor(r() * grid),
          x = left + l * step;
        if (abs(x) < w * 0.13) continue;
        pine(g, x, points[l] + 4, 6 + r() ** 3 * 30, r, c);
      }
    }
    if (j > 1) {
      for (let i = 1; i < grid; i++)
        if (points[i] > points[i - 1] && r() < 0.55) {
          g.fillStyle = '#ffd98e6e';
          g.fillRect(left + i * step, points[i], step * 1.3, r() * 2 + 0.5);
        }
    }
  }
  for (let side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    let size = min(w * 0.25, 425),
      x = w * 0.5;
    g.fillStyle = '#061522';
    g.beginPath();
    g.moveTo(x, 606);
    g.bezierCurveTo(x - size * 0.39, 648, x - size * 0.23, 689, x - size * 0.9, 710);
    g.lineTo(x - size, 750);
    g.lineTo(x, 750);
    g.fill();
    for (let i = 0; i < 24; i++) {
      let u = r() * 0.7;
      pine(g, x - size * u, 636 + 131 * sqrt(u), size * (0.1 + r() * 0.19) * (1.1 - u), r, '#061522');
    }
    g.restore();
  }
  const ridge = sheet(C.width, C.height),
    rock = ridge.getContext('2d');
  rock.drawImage(C, 0, 0);
  rock.globalCompositeOperation = 'source-atop';
  rock.fillStyle = 'rgba(4,13,29,.68)';
  rock.fillRect(0, 0, C.width, C.height);
  g.save();
  g.resetTransform();
  g.globalCompositeOperation = 'destination-over';
  g.drawImage(ground, 0, 0);
  g.restore();
  // A faint tooth to the paper, fixed in object space.
  let pixels = g.getImageData(0, 0, C.width, C.height),
    d = pixels.data;
  for (let j = 0; j < d.length; j += 4) {
    let v = 7 * (r() - 0.5);
    d[j] += v;
    d[j + 1] += v;
    d[j + 2] += v;
  }
  g.putImageData(pixels, 0, 0);
  painting = { w, C, ridge };
  return painting;
}
function skyImage(w, ridge) {
  const plate = landscape(w);
  const img = ridge ? plate.ridge : plate.C;
  if (quality >= 0.6) return img;
  let cache = ridge ? 'smallRidge' : 'smallSky';
  if (!plate[cache] || plate[cache].width !== screenCanvas.width) {
    const small = sheet(screenCanvas.width, screenCanvas.height * 0.75);
    small.getContext('2d').drawImage(img, 0, 0, small.width, small.height);
    plate[cache] = small;
  }
  return plate[cache];
}
function sky(w, t, shade, red, cover) {
  let g = view,
    img = skyImage(w, false);
  let z = 1.04 + 0.036 * sin(0.27 * t);
  g.fillStyle = '#061727';
  g.fillRect(-w * 0.5, 0, w, 1000);
  g.drawImage(img, -w * z * 0.5, 735 * (1 - z), w * z, 750 * z);
  g.fillStyle = tint([3, 14, 29], shade);
  g.fillRect(-w / 2, 0, w, 750);
  if (red) {
    let gr = grad(g, 0, 738, ['#240e21', '#702630', '#bd4533', '#f2a154']);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = red * 0.68;
    g.fillStyle = gr;
    g.fillRect(-w / 2, 0, w, 735);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'screen';
    glow(g, 0, 669, w * 0.52, [255, 98, 37], red * 0.49, 0.42);
    g.globalCompositeOperation = 'source-over';
  }
  let [a, b, c, d, e, f] = data;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (let i = 0; i < (quality < 0.6 ? 6 : 16); i++) {
    let x = w * (a[i] - 0.5) + sin(0.083 * t + 21 * c[i]) * 121,
      y = 490 + b[i] * 207;
    glow(
      g,
      x,
      y,
      200 + d[i] * 510,
      mixColor(ivory, flame, red),
      (0.032 + 0.057 * f[i]) * (1 - 0.83 * shade),
      0.042 + 0.06 * e[i],
    );
  }
  for (let i = 0; i < (quality < 0.6 ? 135 : 285); i++) {
    let x = (a[i] - 0.5) * w + 16 * cos(t * 0.32 + 19 * c[i]),
      y = 647 - ((b[i] * 713 + t * (6 + 15 * e[i])) % 713);
    let lum = (0.55 + 0.45 * sin(t * (0.4 + f[i]) + d[i] * 29)) * (0.3 + c[i] * 0.7);
    let k = 0.53 + e[i] ** 5 * 2;
    g.fillStyle = tint(i % 4 ? warm : ivory, lum * 0.85);
    g.fillRect(x, y, k, k);
    if (i % 7 === 0) glow(g, x, y, 4 + k * 5, warm, lum * 0.36);
  }
  g.restore();
}
let reflection = sheet(1, 1);
function lake(w, t, bright, center, pulse) {
  let g = view,
    s = screenCanvas.height / 1000,
    y0 = 733;
  let h = screenCanvas.height * 0.267;
  let R = reflection;
  if (R.width !== screenCanvas.width || R.height !== ceil(h)) {
    R.width = screenCanvas.width;
    R.height = ceil(h);
  }
  let f = R.getContext('2d');
  f.setTransform(1, 0, 0, -1, 0, R.height);
  f.drawImage(screenCanvas, 0, 65 * s, screenCanvas.width, 668 * s, 0, 0, R.width, R.height);
  g.fillStyle = grad(g, y0, 1000, [
    tint(mixColor([23, 64, 81], [83, 38, 42], bright)),
    tint(mixColor([10, 26, 43], [23, 15, 27], bright)),
    tint(mixColor([3, 13, 27], [8, 15, 30], bright)),
  ]);
  g.fillRect(-w / 2, 732, w, 270);
  g.save();
  const midnight = TL.ZERO + TL.CUT - TL.LEAD;
  const absorption = 0.7 - 0.33 * S(midnight, midnight + 5, t);
  let rs = R.height / 267;
  for (let y = 0; y < 267; ) {
    let v = y / 267,
      u = 1 + v * 3.4,
      rr = 0.34 * y - 2.4 * t,
      dy = min(267 - y, u * (0.7 + 0.29 * sin(rr)) * (quality < 0.6 ? 2.3 : 1));
    let dx =
      (sin(rr + 3.1 * sin(y * 3.81 + t)) * 0.73 + cos(rr * 1.7 + 2.8 * sin(y * 2.54 + t * 0.55))) *
      u *
      (2 + 4 * v);
    g.globalAlpha = (0.76 - absorption * v) * (0.89 + 0.11 * cos(y * 1.75 - t * 1.73));
    g.drawImage(R, 0, y * rs, R.width, dy * rs, dx - w * 0.511, y0 + y, w * 1.022, dy + 1.1);
    y += dy;
  }
  g.globalAlpha = 1;
  g.fillStyle = grad(g, 733, 1000, ['#07132500', '#050c1bac', '#0208148c']);
  g.fillRect(-w / 2, 733, w, 267);
  g.globalCompositeOperation = 'screen';
  glow(g, center, y0, 280, [255, 175, 67], 0.22, 0.48);
  let [a, b, c, d, e] = data;
  g.fillStyle = '#ffda8e';
  for (let i = 0; i < (quality < 0.6 ? 410 : 790); i++) {
    let z = (b[i] + t * 0.035) % 1,
      v = z * z,
      k = 0.37 + 0.36 * sin(4 * t + e[i] * 89 + z * 281) + 0.27 * cos(2.5 * t + 19 * d[i]);
    let x = center + (a[i] - 0.5) * (170 + 500 * z) * c[i] + sin(t + 52 * e[i]) * 14;
    if (i % 4 === 0) x = w * (a[i] - 0.5);
    let y = y0 + v * 270,
      width = (0.28 + d[i] ** 2) * (5 + v * 33);
    let p = clamp(k * (1 - 0.98 * v) * (i % 4 === 0 ? 0.37 : 1));
    g.globalAlpha = p;
    g.fillRect(x, y, width, 0.7 + v * 2.4);
  }
  g.globalAlpha = 1;
  for (let j = 0; j < 5; j++) {
    let k = (t * 0.42 + j * 0.2) % 1;
    ring(
      g,
      center,
      745 + 23 * k,
      k * 510,
      k * (13 + 27 * k),
      tint(warm, (1 - k) * (0.33 + 0.48 * pulse)),
      1 + k * 2,
      0.12 + sin(j),
      PI * 0.94 + sin(j),
    );
  }
  g.restore();
}
function seal(g, x, y, size, text = '拾年') {
  g.save();
  g.translate(x, y);
  g.scale(size / 28, size / 28);
  g.fillStyle = '#b03723';
  g.fillRect(-15, -28, 30, 56);
  g.strokeStyle = '#ffdb9b';
  g.lineWidth = 0.9;
  g.strokeRect(-13, -26, 26, 52);
  spaced(g, text[0], 0, -11, 19, 0, 22, '#ffefd2');
  spaced(g, text[1], 0, 11, 19, 0, 22, '#ffefd2');
  g.restore();
}
