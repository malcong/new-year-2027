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
    r: min(w * .414, 329 - 52 * compact, max(164, (actionTop - y - 18) * .87)),
  };
}

function dialRadius(w, t, cover = false) {
  if (cover) return coverLayout(w).r;
  const r = min(w * .42, 344);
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
  goldArc(g, 340, 1.6, gold);
  goldArc(g, 345, .85, '#efc579a1');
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
  for (let i=0; i<12; i++) {
    g.save();
    g.rotate(i*PI/6);
    const cardinal = i%3 === 0;
    const half = cardinal ? 11 : 6;
    const tip = cardinal ? 25 : 14;
    // A chased outer rail broken at each month, with a bevelled gold lozenge.
    goldArc(g, 362, 1, '#dbad657a', zenith+.046, zenith+PI/6-.046);
    g.translate(0,-362);
    glow(g,0,0,half*4,champagne,.23);
    g.beginPath();
    g.moveTo(0,-tip); g.lineTo(half,0); g.lineTo(0,tip); g.lineTo(-half,0);
    g.closePath();
    g.strokeStyle = '#ffdc97';
    g.lineWidth = 1.35;
    g.stroke();
    g.beginPath();
    g.moveTo(0,-tip); g.lineTo(half,0); g.lineTo(-half,0); g.lineTo(0,tip);
    g.fillStyle = '#ffc46197';
    g.fill();
    g.restore();
  }
  engraving = tile;
  return tile;
}

// An inclined orbit passes behind the face. The gold crescent is drawn with
// intersecting curves so the night sky shows through its unlit side.
function lunarOrbit(g, t, light) {
  g.save();
  g.rotate(-.4 + .065 * sin(t*.24));
  const rail = g.createRadialGradient(0,0,273,0,0,585);
  rail.addColorStop(0,'#ffe1a000');
  rail.addColorStop(.3,'#ffcc7166');
  rail.addColorStop(.61,'#eed8a3c2');
  rail.addColorStop(1,'#dfa25728');
  g.globalAlpha = light;
  g.strokeStyle = rail;
  for (const offset of [0,9]) {
    g.lineWidth = offset ? .8 : 1.5;
    g.beginPath();
    g.ellipse(0,0,563+offset,232+offset,0,0,TAU);
    g.stroke();
  }
  const phase = 3.58 + t*.061;
  for(let i=0;i<2;i++) {
    const a = phase + PI*i;
    const x = 563*cos(a), y = 232*sin(a);
    const k = light*S(310,380,Math.hypot(x,y));
    if (k <= 0) continue;
    if (i) {
      north(g,x,y,17,champagne,k,.4);
      continue;
    }
    g.save();
    g.translate(x,y);
    g.rotate(-.23);
    g.globalAlpha=k;
    glow(g,0,0,47,[255,186,78],.42);
    g.beginPath();
    g.arc(0,0,15,-PI*.46,PI*.84);
    g.bezierCurveTo(-1,9,9,-3,15*cos(-PI*.46),15*sin(-PI*.46));
    g.fillStyle='#ffe7aa';
    g.fill();
    g.restore();
  }
  g.restore();
}

// Two counter-rotating grains of light, each with a long, tapered wake.
function travellingStars(g,t,light) {
  for(let i=0; i<2; i++) {
    const dir = i ? -1 : 1;
    const radius = i ? 305 : 316;
    const a = i ? 2.8 - t*.234 : -2.48 + t*.325;
    for (let j=0;j<20;j++) {
      const x=a-dir*j*.074, y=x-dir*.075;
      const power=1-j/20;
      g.globalAlpha=light*power*power;
      goldArc(g,radius,1.1+power*1.7,i?'#ffd17a':'#fff6d8',min(x,y),max(x,y));
    }
    const x=radius*cos(a), y=radius*sin(a);
    north(g,x,y,i?13:21,champagne,light);
    g.globalAlpha=light;
    glow(g,x,y,77,champagne,.28,.065);
  }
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
  const beat = elapsedSectors(t);
  const count = cover ? 0 : S(TL.COUNT_IN-.55,TL.COUNT_IN,t);
  const progress = cover ? (t/24)%1 : S(trimIn+.12,13.78,t);
  const head = t>=TL.COUNT_IN && !cover ? beat/TL.COUNTDOWN_SEC : progress;
  const tip = zenith+TAU*head;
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
  g.fillStyle='#fff4c2';
  for (let j=0;j<days;j++) {
    const u=j/days, a=zenith+TAU*u;
    const lit=cover ? .74 : mix(S(u-.018,u,progress),S(u-.012,u,beat/TL.COUNTDOWN_SEC),count);
    const distance=abs(u-head);
    const lead=1-S(0,.055,min(distance,1-distance));
    const pulse=.85+.15*cos(j*3.7+t*3);
    const size=1.5+1.35*lit+2.15*lead;
    g.globalAlpha=light*min(1,.12+.79*lit*pulse+.48*lead);
    g.fillRect(340*cos(a)-size/2,340*sin(a)-size/2,size,size);
  }
  for(let i=0;i<12;i++){
    const a=zenith+TAU*i/12;
    const active=cover ? .81 : S(i/12-.04,i/12,progress);
    north(g,362*cos(a),362*sin(a),i%3?8:16,ivory,light*(.23+.7*active),a);
  }
  const x=340*cos(tip),y=340*sin(tip);
  g.globalAlpha=light;
  glow(g,x,y,65,champagne,.47);
  north(g,x,y,21,ivory,light);
  if (!cover && count===0) {
    g.globalAlpha = light*.95;
    goldArc(g,340,2.1,'#ffda84',zenith,tip);
  }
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
  const writing = cover ? 0 : gate(t,6.93,8.4,12.88,14.45);
  const light=cover ? 1 : (1-S(-.29,-.12,dt))*(1-.43*writing);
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
  if (writing>0) {
    // The written year extends outside the ring on wide screens.
    g.globalCompositeOperation='source-over';
    g.globalAlpha=writing;
    glow(g,0,0,825,[6,9,17],.94,.39);
  }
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
