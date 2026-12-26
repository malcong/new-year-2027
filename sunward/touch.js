// The touch layer has its own clock. A paused film, the waiting room and an
// exported card never need a scene redraw for the ripples to move or vanish.
(() => {
  const pool = [];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const moon = [164, 224, 248], amber = [255, 201, 120];
  let pending = 0, hold;

  function surface() {
    const canvas = sheet(448, 448);
    canvas.className = 'touchWave';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    main.appendChild(canvas);
    const g = canvas.getContext('2d');
    g.translate(224, 224);
    g.scale(2, 2);
    g.lineCap = 'round';
    return { canvas, g };
  }

  function draw(wave, u) {
    const {g, phase, flat, colour, soft} = wave;
    g.clearRect(-112, -112, 224, 224);
    const fade = (1 - u) ** 1.55;
    const spark = (1 - u) ** 6;
    glow(g, 0, 0, 24 + 45 * u, colour, spark * 0.66, flat);
    glow(g, 0, 0, 9 + 14 * u, ivory, spark * 0.95);
    if (soft) return;

    // Short broken highlights on the crests, with a darker trough underneath.
    for (let i = 0; i < 3; i++) {
      const age = u - 0.113 * i;
      if (age < 0) continue;
      const r = 4 + (1 - (1 - age) ** 2.4) * (96 - 9 * i);
      const k = fade * (1 - i * 0.19) * (i ? S(0, 0.075, age) : 1);
      const angle = phase + 0.61 * i + age * 0.54;
      g.beginPath();
      g.ellipse(0, 1, r, r * flat, 0, 0, TAU);
      g.strokeStyle = tint([4, 14, 37], k * 0.55);
      g.lineWidth = 2.9;
      g.stroke();
      g.beginPath();
      g.ellipse(0, 0, r, r * flat, 0, 0, TAU);
      g.strokeStyle = tint(colour, k * 0.67);
      g.lineWidth = 1.35 - 0.76 * age;
      g.stroke();
      for (let j = 0; j < 4; j++) {
        const a = angle + j * PI / 2;
        g.beginPath();
        g.ellipse(0, 0, r, r * flat, 0, a, a + 0.55 + 0.3 * cos(3 * a));
        g.strokeStyle = tint(colour, k * 0.2);
        g.lineWidth = 4.8;
        g.stroke();
        g.strokeStyle = tint(ivory, k * 0.96);
        g.lineWidth = 1.55;
        g.stroke();
      }
    }
    for (let j = 0; j < 28; ++j) {
      const a = phase + j * GOLD + u * 0.22;
      const v = 0.5 + 0.5 * sin(j * 23.76);
      const r = (21 + 79 * v) * (1 - (1 - u) ** 3);
      const x = r * cos(a), y = r * flat * sin(a) - 9 * sin(PI * u) * (1 - v);
      const shine = fade * (0.57 + 0.43 * sin(21 * u + j));
      g.fillStyle = tint(j % 3 ? ivory : colour, shine);
      g.beginPath();
      g.arc(x, y, 0.65 + 1.1 * v, 0, TAU);
      g.fill();
    }
  }

  function animate(now) {
    pending = 0;
    for (const wave of pool) {
      if (wave.canvas.hidden) continue;
      const u = clamp((now - wave.start) / wave.life);
      if (u >= 1) wave.canvas.hidden = true;
      else {
        draw(wave, u);
        if (!pending) pending = requestAnimationFrame(animate);
      }
    }
  }

  function drop(x, y, small) {
    const available = pool.findIndex(w => w.canvas.hidden);
    const wave = available >= 0 ? pool.splice(available, 1)[0] :
      pool.length < 6 ? surface() : pool.shift();
    pool.push(wave);
    const soft = motion.matches;
    const overLake = (mode === 'end' || (mode === 'movie' && t >= TL.SURFACE.clear)) &&
      y > innerHeight * 0.731;
    const gold = mode === 'end' || (mode === 'movie' && t >= TL.COUNT_IN);
    const size = min(378, max(182, min(innerWidth, innerHeight) * 0.335)) *
      (soft ? 0.56 : small ? 0.6 : 1);
    const {canvas} = wave;
    canvas.style.width = canvas.style.height = size + 'px';
    canvas.style.left = x + 'px';
    canvas.style.top = y + 'px';
    wave.phase = Math.random() * TAU;
    wave.start = performance.now();
    wave.life = soft ? 410 : small ? 715 : 1220;
    wave.flat = small ? 0.9 : overLake ? 0.29 : 0.78;
    wave.colour = gold ? amber : moon;
    wave.soft = soft;
    canvas.hidden = false;
    draw(wave, 0);
    if (!pending) pending = requestAnimationFrame(animate);
  }

  function cancelHold() {
    if (hold) clearTimeout(hold.timer);
    hold = null;
  }
  main.addEventListener('pointerdown', (e) => {
    cancelHold();
    if (e.button !== 0 || e.target.closest('dialog, input, select, textarea')) return;
    const {clientX: x, clientY: y} = e;
    drop(x, y, !!e.target.closest('button'));
    if (mode !== 'end' || e.target !== screenCanvas || !e.isPrimary) return;
    hold = {x, y, id: e.pointerId, timer: setTimeout(() => {
      hold = null;
      openEgg();
    }, 780)};
  }, {capture:true, passive:true});
  window.addEventListener('pointermove', e => {
    if (hold && hold.id === e.pointerId &&
        Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 14) cancelHold();
  }, {passive:true});
  for (const event of ['pointerup', 'pointercancel', 'blur', 'resize'])
    window.addEventListener(event, cancelHold);
  document.addEventListener('visibilitychange', cancelHold);
  screenCanvas.addEventListener('contextmenu', e => {
    if (mode === 'end') e.preventDefault();
  });
})();
