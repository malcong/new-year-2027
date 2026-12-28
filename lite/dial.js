// The engraving is drawn in a local coordinate system with a 340-unit radius.
// The day lights, travelling gold and corona all share the same twelve o'clock.
const dialUnit = 340;
const zenith = -PI / 2;
const dialMotion = matchMedia('(prefers-reduced-motion: reduce)');
function coverLayout(w) {
  const compact = 1 - S(335, 570, innerHeight);
  const portrait = 1 - S(620, 1050, w);
  const y = 395 + 25 * portrait - 43 * compact;
  // Leave room below the six o'clock jewel for the two play buttons.
  const actionTop = w <= 1000 ? 1000 - (max(.14 * innerHeight, innerHeight <= 585 ? 94 : 0) + 46)*1000/innerHeight : 1000;
  return {
    y,
    r: min(w * .398, 315 - 52 * compact, max(164, (actionTop - y - 18) * .81)),
  };
}

function dialRadius(w, t, cover = false) {
  if (cover) return coverLayout(w).r;
  const r = mix(min(w * .398, 318), min(w * .42, 344), S(16.4,17,t));
  return mix(coverLayout(w).r, r, S(trimIn, trimIn + 1.25, t));
}

function fitHeading() {
  const {y, r} = coverLayout(1000 * innerWidth / innerHeight);
  const title = $('heading');
  title.style.setProperty('--radius', r * innerHeight / 1000 + 'px');
  title.style.top = (y / 10) + '%';
}
addEventListener('resize', fitHeading);

function goldArc(g, radius, width, color, start = 0, end = TAU) {
  g.beginPath();
  g.arc(0, 0, radius, start, end);
  g.lineWidth = width;
  g.strokeStyle = color;
  g.stroke();
}

// The static dial and stippled halo are painted once, independent of quality.
let engraving;
function clockFace() {
  if (engraving) return engraving;
  const tile = sheet(1440, 1440), g = tile.getContext('2d');
  g.translate(720, 720);
  g.scale(1.5, 1.5);
  const gold = g.createLinearGradient(-218,-306,240,289);
  for (const [at, color] of [[0,'#77411d'],[.12,'#fff2ba'],[.31,'#b87e38'],
    [.48,'#ffe4a1'],[.68,'#8f5d2a'],[.85,'#fce6a5'],[1,'#995521']])
    gold.addColorStop(at, color);
  const rim = g.createRadialGradient(0,0,235,0,0,460);
  for (const [at, color] of [[0,'#8b481100'],[.3,'#be650911'],[.44,'#ffbd502d'],
    [.47,'#ffca6258'],[.5,'#ffae3520'],[.7,'#ffa13707'],[1,'#fbae4700']])
    rim.addColorStop(at, color);
  g.fillStyle = rim;
  g.fillRect(-460,-460,920,920);
  goldArc(g, 348, 2.4, gold);
  goldArc(g, 332, 1.2, '#efc579a1');
  goldArc(g, 315, .85, '#f7c47080');
  goldArc(g, 306, 1.1, '#eab15559');
  for (let i = 0; i < days; i++) {
    const a = zenith + TAU * i / days;
    const length = i % 5 ? 7 : 14;
    g.beginPath();
    g.moveTo(336*cos(a), 336*sin(a));
    g.lineTo((336-length)*cos(a), (336-length)*sin(a));
    g.lineWidth = i % 5 ? 1 : 1.8;
    g.strokeStyle = i % 5 ? '#edc28094' : gold;
    g.stroke();
  }
  for (const end of monthEnds) {
    const a=dayAngle(end);
    goldArc(g,356,1.15,'#d7a35fa8',a-.19,a+.19);
    g.save();
    g.rotate(a);
    g.translate(354,0);
    g.beginPath();
    g.moveTo(-9,0); g.lineTo(0,6); g.lineTo(9,0); g.lineTo(0,-6);
    g.closePath();
    g.fillStyle='#e5ac4f';
    g.fill();
    g.restore();
  }
  engraving = tile;
  return tile;
}

// Place each month at its last day. February occupies 28 lights, March 31.
const monthEnds = [31,59,90,120,151,181,212,243,273,304,334,365];
const dayAngle = day => zenith + TAU * day / days;
function yearDay(t) {
  // Half a second per calendar month, one beat of the prelude. Keep the
  // varying month lengths, so the last light agrees with the December seal.
  const beats = max(0,(t-trimIn)*2);
  const i = floor(beats);
  if (i>=monthEnds.length) return days;
  return mix((monthEnds[i-1] || 0)+1,monthEnds[i],clamp((beats-i)/.96));
}

function monthNames(g, day, light) {
  if (light <= .01) return;
  g.save();
  g.globalCompositeOperation='source-over';
  g.textAlign='center';
  g.textBaseline='middle';
  for (let i=0; i<monthEnds.length; i++) {
    const start = monthEnds[i-1] || 0;
    const end = monthEnds[i];
    const a = dayAngle(end);
    const x = 393*cos(a), y = 382*sin(a);
    const selected = gate(day,start-2,start+2,end,end+3);
    const lit = S(start-1,start+3,day);
    g.globalAlpha = light;
    glow(g,x,y,65,[6,10,18],.96,.58);
    if(selected) {
      glow(g,x,y,56,[250,154,37],.78*selected,.72);
      goldArc(g,351,3,'#ffda80',dayAngle(start)+.013,a-.013);
    }
    g.fillStyle = selected>.4 ? '#fff8cc' : lit ? '#ffde96' : '#ccaf7c';
    g.font = (26+5*selected)+'px Poem,serif';
    g.shadowBlur = 3;
    g.shadowColor = '#070911';
    g.fillText((i+1)+'月',x,y,64);
    g.shadowBlur = 0;
    // The start of each month has a small diamond between names.
    const mid = dayAngle((start+end)/2);
    g.save();
    g.translate(380*cos(mid),380*sin(mid));
    g.rotate(mid+PI/4);
    g.fillStyle = '#eabb6d';
    g.fillRect(-3,-3,6,6);
    g.restore();
  }
  g.restore();
}

// Wide satin orbits seen edge-on behind the dial.
function lunarOrbit(g,t,light) {
  g.save();
  g.rotate(-.38+.09*sin(t*.38));
  const rail = g.createRadialGradient(0,0,342,0,0,625);
  rail.addColorStop(0,'#ffe1a000');
  rail.addColorStop(.20,'#ffcc7155');
  rail.addColorStop(.68,'#eed8a3dc');
  rail.addColorStop(1,'#dfa25740');
  g.globalAlpha=light;
  g.strokeStyle=rail;
  for (const offset of [0,10]) {
    g.lineWidth=offset ? 1 : 1.8;
    g.beginPath();
    g.ellipse(0,0,596+offset,239+offset,0,0,TAU);
    g.stroke();
  }
  for (let i=0; i<2; i++) {
    const a=t*.43+PI*i;
    const x=596*cos(a), y=239*sin(a);
    const k=light*S(385,464,Math.hypot(x,y));
    north(g,x,y,15,ivory,k,.38);
  }
  g.restore();
}

// A warm crescent travels counterclockwise. A white comet runs clockwise.
// Both stay inside the day markers even on narrow phones.
function travellingStars(g,t,light) {
  if(light<=.005) return;
  const [a,b,c,d] = data;
  g.save();
  for (let i=0;i<2;i++) {
    const moon=i===1;
    const dir=moon ? -1 : 1;
    const radius=moon ? 298 : 317;
    const angle=zenith + (t-13)*(moon ? -.45 : .54);
    const tintTail=moon ? '#ffb64d' : '#fff7de';
    const length=moon ? 1.23 : 1.56;
    // Tapered wake and loose gold flecks show the direction of travel.
    for (let j=0;j<36;j++) {
      const u=j/36, v=1-u;
      const start=angle-dir*length*u, end=start-dir*length*.029;
      g.globalAlpha=light*v*v;
      goldArc(g,radius,1+5*v,tintTail,min(start,end),max(start,end));
      g.globalAlpha*=.15;
      goldArc(g,radius,4+14*v,tintTail,min(start,end),max(start,end));
    }
    g.fillStyle=tintTail;
    for (let j=0;j<380;j++) {
      const k=i*380+j;
      const u=(a[k]+t*(.28+.3*d[k]))%1;
      const theta=angle-dir*u*length;
      const r=radius+(b[k]-.5)*(10+37*u)*sin(u*PI);
      const size=1+3.5*c[k]**3;
      g.globalAlpha=light*(1-u)*(.4+.6*d[k]);
      g.fillRect(r*cos(theta),r*sin(theta),size,size);
    }
    const x=radius*cos(angle), y=radius*sin(angle);
    g.globalAlpha=light;
    if(!moon) {
      glow(g,x,y,92,ivory,.42,.06);
      north(g,x,y,30,ivory,light,.17);
      continue;
    }
    g.save();
    g.translate(x,y);
    g.rotate(-.52+.15*cos(t));
    g.scale(1.16,1.16);
    glow(g,0,0,65,[255,184,63],.52);
    // Keep the shadow side dark when the crescent passes over the comet.
    g.globalCompositeOperation='source-over';
    g.fillStyle='#171724';
    g.beginPath(); g.arc(0,0,23,0,TAU); g.fill();
    const gold=g.createLinearGradient(-22,0,12,0);
    gold.addColorStop(0,'#fff9d8');
    gold.addColorStop(.7,'#ffcb64');
    gold.addColorStop(1,'#ed9b33');
    g.fillStyle=gold;
    g.beginPath();
    g.moveTo(7,-23);
    g.bezierCurveTo(-33,-18,-32,24,7,23);
    g.bezierCurveTo(-13,16,-12,-15,7,-23);
    g.fill();
    north(g,10,1,7,champagne,light,.5);
    g.restore();
  }
  g.restore();
}

// Spiral bands use seeded positions, including when seeking backwards.
function orbitDust(g,t,light) {
  const [a,b,c,d,e] = data;
  const n = floor(3350*(.38+.62*quality));
  const reduced = dialMotion.matches;
  g.globalCompositeOperation='lighter';
  g.fillStyle='#ffdc8a';
  for(let i=0;i<n;i++){
    const direction = i%3 ? 1 : -1;
    const theta=TAU*a[i]+direction*t*(.065+.07*c[i]);
    const stream=sin(theta*3-direction*t*.56+direction*.86);
    const r=354+stream*19+(b[i]-.5)*(18+206*d[i]**3);
    const x=r*cos(theta), y=r*sin(theta);
    const shimmer = .64+.36*cos(4*t+67*e[i]);
    const size = .96 + 2.36*c[i]**5;
    g.globalAlpha=light*shimmer*(.21+.77*e[i]);
    g.fillRect(x,y,size,size);
    if (i%113===0 && !reduced) north(g,x,y,4+5*b[i],champagne,light*shimmer);
  }
  g.globalCompositeOperation='screen';
}

// Each beat lights 73 more days. The final segment closes before the
// contraction so the full circle is visible even at low frame rates.
function elapsedSectors(t) {
  const age=clamp((t-TL.COUNT_IN)/TL.COUNTDOWN_SEC)*TL.COUNTDOWN_SEC;
  const beat=floor(age);
  return beat+S(0,beat===TL.COUNTDOWN_SEC-1 ? .22 : .61,age-beat);
}

function starCalendar(g,t,cover,light) {
  const beat=elapsedSectors(t);
  const count=cover ? 0 : S(TL.COUNT_IN-.55,TL.COUNT_IN,t);
  const day=cover ? 1+(days-1)*((t/16)%1) : yearDay(t);
  const head=count===1 ? days*beat/TL.COUNTDOWN_SEC : day;
  const tip=dayAngle(head);
  const angleStep=TAU/TL.COUNTDOWN_SEC;
  if (count>0) {
    for(let j=0;j<TL.COUNTDOWN_SEC;j++){
      const a = zenith + j*angleStep;
      const segment=clamp(beat-j);
      g.globalAlpha=count*light;
      goldArc(g,336,6,'#a273373d',a+.014,a+angleStep-.014);
      if (segment<=.025) continue;
      const end = a + segment*angleStep - .014;
      goldArc(g,336,20,'#ff962250',a+.014,end);
      goldArc(g,336,7,'#ffb938',a+.014,end);
      goldArc(g,336,3,'#fffada',a+.014,end);
      north(g,336*cos(a),336*sin(a),14,champagne,count*light);
    }
  }
  // A dark band isolates each point from the fine metal ticks.
  g.globalAlpha=light*(1-count);
  g.globalCompositeOperation='source-over';
  goldArc(g,340,12,'#0e0e16');
  g.globalCompositeOperation='screen';
  for (let j=1;j<=days;j++) {
    const a=dayAngle(j);
    const lit=mix(S(j-.7,j,day),S(j-.7,j,beat*days/TL.COUNTDOWN_SEC),count);
    const lead=1-S(0,9,abs(j-head));
    const size=2.35+1.4*lit+1.12*lead;
    g.globalAlpha=light*min(1,.26+.74*lit+.6*lead);
    g.fillStyle=lit>.5 ? '#ffe298' : '#c9b384';
    g.fillRect(340*cos(a)-size/2,340*sin(a)-size/2,size,size);
  }
  for(const end of monthEnds) {
    const a=dayAngle(end);
    const k=S(end-4,end,day);
    north(g,354*cos(a),354*sin(a),6+5*k,ivory,light*(.3+.66*k)*(1-count),a);
  }
  const x=340*cos(tip),y=340*sin(tip);
  g.globalAlpha=light;
  glow(g,x,y,46,champagne,.49);
  north(g,x,y,15,ivory,light);
  monthNames(g,day,light*(1-count));
}

// A breathing corona on each downbeat. Tangential drift bends the streaks
// into a whirlpool as the last digit is drawn into the central light.
function corona(g,t,light) {
  const age=t-TL.COUNT_IN;
  if(age<0 || dialMotion.matches) return;
  const [a,b,c,d]=data;
  const pulse=1-S(.04,.83,age%1);
  const heat=S(0,4.18,age);
  const last=S(3.76,4.19,age);
  const pull=S(4.31,4.8,age);
  g.save();
  g.rotate(zenith+.46*pull);
  const intensity=light*(.35+.55*heat+.1*pulse);
  const edge = elapsedSectors(t)/TL.COUNTDOWN_SEC;
  const gauze = g.createRadialGradient(0,0,340,0,0,505+100*pull);
  gauze.addColorStop(0,'#fff6c9');
  gauze.addColorStop(.17,'#ffd473');
  gauze.addColorStop(.64,'#ff91257a');
  gauze.addColorStop(1,'#ffa33300');
  g.strokeStyle = gauze;
  for(let i=0;i<720;i++){
    const theta=i*TAU/720;
    const twinkle=.68+.32*sin(t*8+b[i]*16);
    const beam=1-S(0,.04,abs(i/720-edge));
    const active=1-S(edge,edge+.016,i/720);
    const height=(8+(.29+1.21*pulse+heat+last+beam)*(5+38*a[i]**4))*twinkle;
    const length=height*(1+pull*3.2);
    const r=346+5*d[i];
    g.globalAlpha=intensity*(.21+.66*c[i])*twinkle*(.16+.84*active);
    g.lineWidth=.88+1.08*b[i];
    g.beginPath();
    g.moveTo(r*cos(theta),r*sin(theta));
    g.lineTo((r+length)*cos(theta+.23*pull),(r+length)*sin(theta+.23*pull));
    g.stroke();
  }
  g.restore();
}

function celestialDial(g,w,t,cover){
  const dt=t-TL.ZERO;
  const motion = dialMotion.matches ? 0 : 1;
  const clock = cover ? 3+(t-3)*motion : 3+(t-trimIn)*motion;
  const inset=coverLayout(w);
  const cy=cover ? inset.y : mix(inset.y,417,S(trimIn,trimIn+1.25,t));
  const pull=cover ? 0 : S(-.64,-.13,dt);
  const radius = dialRadius(w,t,cover)*(1-.985*pull);

  const light=cover ? 1 : (1-S(-.29,-.12,dt));
  if(light<=0) return;
  g.save();
  g.translate(0,cy);
  g.scale(radius/dialUnit,radius/dialUnit);
  g.globalCompositeOperation='screen';
  g.globalAlpha=light;
  glow(g,0,0,550,champagne,.092,.82);
  const orbitLight=light*(cover ? 1 : 1-S(13,17,t));
  if(orbitLight>0) lunarOrbit(g,clock,orbitLight);
  const count = cover ? 0 : S(TL.COUNT_IN-.55,TL.COUNT_IN,t);
  g.globalAlpha=light*(1-.42*count);
  g.drawImage(clockFace(),-480,-480,960,960);
  orbitDust(g,clock,light);
  travellingStars(g,clock,light*(1-.8*count));
  starCalendar(g,cover ? clock : t,cover,light);
  if(!cover) corona(g,t,light);
  g.restore();
}

// The same 365 lights spring back out through the first salvo, breaking
// formation as air drag slows the grains. The rest of the show is unchanged.
function dawnRing(w, dt) {
  if (dt >= .9 || dialMotion.matches) return;
  const [a,b,c,d] = data;
  const alpha = gate(dt,0,.082,.3,.9);
  const expansion = 1-exp(-3.45*dt);
  const radius = min(w*.78,790)*expansion;
  const drift = S(.08,.66,dt);
  for(let i=0;i<days;i++) {
    const angle = zenith+TAU*i/days+.09*dt;
    const r = radius*(1+(a[i]-.5)*(.018+.54*drift));
    const x = r*cos(angle), y = 417+r*sin(angle)+dt*dt*(82+97*c[i]);
    const size = 1.3+2.6*b[i];
    const light = alpha*(.36+.87*d[i]);
    dust(x,y,size+(1+33*drift)*(1-expansion),size,angle,i%7 ? champagne : ivory,light);
    if (i%5===0) dust(x,y,7*size,4*size,angle,honey,.28*light);
  }
}
