// Touch feedback runs independently of the film clock, including while paused.
(() => {
  const pool = [];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = 0, tapStart, lastTap;

  // Feather each trace all the way to transparent. The same three stamps
  // supply the diffuse light, the narrow folds and the drifting flecks.
  function mist(colour) {
    const image = sheet(96, 96);
    glow(image.getContext('2d'), 48, 48, 48, colour, 1);
    return image;
  }
  const moon = mist([134, 206, 243]), amber = mist([255, 175, 99]), pearl = mist(ivory);

  function surface() {
    const canvas = sheet(448, 448);
    canvas.className = 'touchWave';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    main.appendChild(canvas);
    const g = canvas.getContext('2d');
    g.translate(224, 224);
    g.scale(2, 2);
    return { canvas, g };
  }

  function dab(g, ink, x, y, w, h, strength) {
    if (strength < 0.005) return;
    g.globalAlpha = strength;
    g.drawImage(ink, x - w, y - h, 2 * w, 2 * h);
  }

  function draw(wave, u) {
    const {g, phase, lake, ink, soft, drift} = wave;
    g.clearRect(-112, -112, 224, 224);
    // A faint response on contact, then a slow rise and a long release.
    const pressure = (0.12 + 0.88 * S(0, 0.11, u)) * (1 - S(0.12, 0.74, u));
    const spread = soft ? 0 : S(-0.08, 0.78, u);
    const w = 31 + 49 * spread;
    dab(g, ink, 0, 0, w, w * (lake ? 0.32 : 0.86), 0.32 * pressure);
    dab(g, pearl, 0, 0, 10 + 23 * spread, 9 + 9 * spread, 0.32 * pressure);
    if (soft) return;

    // Two irregular banks of light uncurl at slightly different speeds.
    // Water carries them sideways, open air lifts them into a small eddy.
    const flow = 1 - (1 - u) ** 2;
    const lean = lake ? 0 : 0.38 * sin(phase);
    g.save();
    g.rotate(lean);
    for (let j = 0; j < 3; j++) {
      const sign = j === 1 ? -1 : 1;
      const start = j * 0.065;
      const power = gate(u, start, start + 0.19, start + 0.24, 0.94) * (j === 2 ? 0.56 : 1);
      if (power < 0.008) continue;
      const a = (u - start) / (1 - start);
      const radius = (1 - (1 - a) ** 2.2) * (j === 2 ? 64 : 86);
      const direction = phase + j * 2.43 + drift * (a - 0.5);
      for (let i = 0; i < 31; i++) {
        const s = i / 15 - 1;
        const theta = direction + s * (1.1 + a * 0.64);
        const r = radius * (0.86 + 0.12 * sin(3 * theta + phase + a * 3));
        const x = lake ? sign * radius * (0.69 + 0.36 * s) : r * cos(theta);
        const y = lake
          ? radius * (0.076 * sin(3 * s + 5 * a) + (j - 1) * 0.12)
          : r * sin(theta) * 0.72 - 17 * flow;
        const k = power * (lake ? 0.72 : 1) * (1 - s * s) ** 2 * (0.71 + 0.29 * sin(7 * s + phase + 7 * a));
        const size = 10 + 8 * a + 3 * sin(5 * s + direction);
        dab(g, ink, x, y, size, size * (lake ? 0.33 : 0.84), k * 0.092);
        dab(g, pearl, x, y, 6, lake ? 1.9 : 4.5, k * 0.068);
      }
    }

    for (let j = 0; j < 34; ++j) {
      const seed = j * 131 + 2130;
      const delay = 0.22 * data[0][seed];
      const a = clamp((u - delay) / (1 - delay));
      const shine = gate(a, 0, 0.18, 0.26, 0.8 + 0.2 * data[1][seed]);
      if (!shine) continue;
      const angle = phase + j * GOLD + drift * a * (1.64 - data[2][seed]);
      const r = (17 + 75 * data[3][seed]) * (1 - (1 - a) ** 2.4);
      const x = r * cos(angle) + 7 * drift * a;
      const y = r * sin(angle) * (lake ? 0.18 : 0.64) - (lake ? 1 : 31) * a;
      const glint = shine * (lake ? 0.7 : 0.88) * (0.52 + 0.31 * sin(j + 7 * a + phase));
      const size = 1.8 + 2.3 * data[4][seed];
      dab(g, ink, x, y, size * 3, size * (lake ? 1 : 3), glint * 0.28);
      dab(g, pearl, x, y, size * (lake ? 1.92 : 1), size * 0.85, glint);
    }
    g.restore();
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
    const overLake = (mode === 'end' || (mode === 'movie' && t >= midnight)) &&
      y > innerHeight * 0.731;
    const gold = mode === 'end' || (mode === 'movie' && t + trimIn >= TL.COUNT_IN);
    const size = min(448, max(216, min(innerWidth, innerHeight) * 0.42)) *
      (soft ? 0.56 : small ? 0.6 : 1);
    const {canvas} = wave;
    canvas.style.width = canvas.style.height = size + 'px';
    canvas.style.left = x + 'px';
    canvas.style.top = y + 'px';
    wave.phase = Math.random() * TAU;
    wave.start = performance.now();
    wave.life = soft ? 590 : small ? 920 : 1980;
    wave.lake = overLake && !small;
    wave.drift = Math.random() < 0.5 ? -1 : 1;
    wave.ink = gold ? amber : moon;
    wave.soft = soft;
    canvas.hidden = false;
    draw(wave, 0);
    if (!pending) pending = requestAnimationFrame(animate);
  }

  function cancelGesture() {
    tapStart = null;
    lastTap = null;
  }
  main.addEventListener('pointerdown', (e) => {
    if (tapStart || !e.isPrimary || e.target !== screenCanvas || mode !== 'end' || e.button !== 0)
      cancelGesture();
    if (e.button !== 0 || e.target.closest('dialog, input, select, textarea')) return;
    const {clientX: x, clientY: y} = e;
    drop(x, y, !!e.target.closest('button'));
    if (mode !== 'end' || e.target !== screenCanvas || !e.isPrimary) return;
    if (e.pointerType !== 'mouse' && isFullscreen())
      tapStart = {x, y, id: e.pointerId, start: e.timeStamp};
  }, {capture:true, passive:true});
  window.addEventListener('pointermove', e => {
    if (tapStart && tapStart.id === e.pointerId &&
        Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) > 14) cancelGesture();
  }, {passive:true});
  // Touchscreens do not consistently dispatch a native dblclick. Count only
  // completed short taps on the film, leaving the first ripple immediate.
  window.addEventListener('pointerup', e => {
    if (!tapStart || tapStart.id !== e.pointerId) return;
    const {x, y, start} = tapStart;
    tapStart = null;
    if (mode !== 'end' || !isFullscreen() || e.target !== screenCanvas ||
        e.timeStamp - start > 320 ||
        Math.hypot(e.clientX - x, e.clientY - y) > 14) {
      lastTap = null;
      return;
    }
    if (lastTap && e.timeStamp - lastTap.time <= 400 &&
        Math.hypot(x - lastTap.x, y - lastTap.y) <= 44) {
      lastTap = null;
      leaveEndFullscreen();
    } else lastTap = {x, y, time: e.timeStamp};
  });
  for (const event of ['pointercancel', 'blur', 'resize'])
    window.addEventListener(event, cancelGesture);
  for (const event of ['visibilitychange', 'fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(event, cancelGesture);
  screenCanvas.addEventListener('contextmenu', e => {
    if (mode === 'end') e.preventDefault();
  });
})();

// Separate from the film clock so a tap also blooms while paused.
(() => {
  const layer = document.createElement('canvas');
  layer.id = 'sparks';
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText = 'pointer-events:none;position:fixed;inset:0;mix-blend-mode:screen';
  main.insertBefore(layer,$('cover'));
  const ctx = layer.getContext('2d');
  const limited = matchMedia('(prefers-reduced-motion: reduce)');
  const bursts = [];
  let next = 0, active = false;
  function resizeSparks(){
    const ratio = Math.min(devicePixelRatio,1.6);
    layer.width = innerWidth*ratio;
    layer.height = innerHeight*ratio;
    ctx.scale(ratio,ratio);
  }
  resizeSparks();
  addEventListener('resize',resizeSparks);
  function bloom(x,y,auto=false){
    if(limited.matches || document.hidden) return;
    if(bursts.length>=8) bursts.shift();
    bursts.push({x,y,start:performance.now(),seed:Math.random()*6,
      radius:Math.min(innerWidth,innerHeight)*(auto ? 0.26 : 0.19)});
    if(!active) requestAnimationFrame(paint);
    active=true;
  }
  function paint(now){
    ctx.clearRect(0,0,innerWidth,innerHeight);
    ctx.globalCompositeOperation='lighter';
    for(let j=bursts.length-1;j>=0;j--){
      const {x,y,start,seed,radius}=bursts[j];
      const u=Math.max(0,(now-start)/1900);
      if(u>=1){bursts.splice(j,1);continue}
      glow(ctx,x,y,radius*.54,champagne,.65*(1-u)**7);
      for(let i=0;i<108;i++){
        const theta=i*2.39996+seed;
        const r=radius*(.65+.29*sin(37*i+seed)+.08*cos(i));
        const point=v=>[x+r*cos(theta)*(1-Math.exp(-4*v)),
          y+r*sin(theta)*(1-Math.exp(-4*v))+radius*.46*v*v];
        ctx.strokeStyle=i%4?'#f3d078':'#fff6db';
        ctx.globalAlpha=(1-u)**1.6*(.73+.26*cos(32*u+i));
        ctx.lineWidth=i%5?1:2;
        ctx.beginPath();
        ctx.moveTo(...point(Math.max(0,u-.047)));
        ctx.lineTo(...point(u));
        ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    active=bursts.length>0;
    if(active) requestAnimationFrame(paint);
  }
  window.addEventListener('pointerdown',e=>{
    if(e.button===0) bloom(e.clientX,e.clientY);
  },{passive:true,capture:true});
  setInterval(()=>{
    if(!loaded || (mode!=='poster' && mode!=='waiting')) return;
    // Keep automatic shells away from the calendar and its moving hands.
    const side = next++ % 2 ? 1 : -1;
    const narrow = innerWidth < innerHeight*1.28;
    const x = innerWidth*(.5 + side*(narrow ? .29 : .36) + .08*(Math.random()-.5));
    const y = innerHeight*(narrow ? .12 : .18 + .34*Math.random());
    bloom(x,y,true);
  },2100);
})();
