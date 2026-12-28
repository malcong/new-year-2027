// Ring and lettering share the same local coordinate system.
const dialUnit = 340;
const zenith = -PI / 2;
const dialMotion = matchMedia('(prefers-reduced-motion: reduce)');
function coverLayout(w) {
  const compact = 1 - S(335, 570, innerHeight);
  const portrait = 1 - S(620, 1050, w);
  const y = 395 + 25 * portrait - 43 * compact;
  // Reserve space for the lower folds of the silk above the play buttons.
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

// Local polar coordinates, with the opening just above the right shoulder.
const seam = -.81;
const joinTime = 10;
function halfGap(age) {
  return .235 * (1-S(joinTime-1,joinTime,age));
}

function silkRing(g,clock,gap,light) {
  const [a,b,c,d,e] = data;
  const breath = .5+.5*sin(clock*2.09);
  const width = 19+15*breath;
  const first = seam+gap;
  const span = TAU-2*gap;
  const foil = g.createLinearGradient(-275,-175,250,210);
  for(const [p,color] of [[0,'#975321'],[.13,'#fff4be'],[.35,'#d08b32'],
    [.52,'#784521'],[.73,'#ffc767'],[.9,'#fff7d5'],[1,'#c48235']])
    foil.addColorStop(p,color);
  g.lineCap='round';
  // Weave fine filaments through a shared spine, gathering them at both tips.
  const steps=172;
  const paths=[];
  for(let j=0;j<=steps;j++) {
    const u=j/steps, theta=first+span*u;
    const taper=mix(1,S(0,.105,min(u,1-u)),gap/.235);
    const sway=sin(2*theta-clock*.86);
    const curl=sin(3*theta+clock*.63+.7);
    paths.push([cos(theta),sin(theta),taper*width,sway,curl,cos(4*theta-clock)]);
  }
  g.strokeStyle=foil;
  for(let k=0;k<30;k++) {
    const p=k/29, side=2*p-1;
    g.beginPath();
    for(const [x,y,h,s,w,v] of paths) {
      const r=340+h*(side*(s+.53*w)+.42*v*(1-side*side)+.46*w);
      g.lineTo(x*r,y*r);
    }
    g.globalAlpha=light*(k%7===0 ? .84 : .19+.15*sin(p*PI));
    g.lineWidth=k%7===0 ? 1.65 : .85;
    g.stroke();
  }
  for(const [size,alpha] of [[36,.044],[13,.095],[2,.87]]) {
    g.globalAlpha=light*alpha;
    goldArc(g,340,size,foil,first,first+span);
  }
  // The folds catch loose specks. Only a passing glint reveals a facet.
  for(let j=0;j<3200*(.4+.6*quality);j++){
    const u=(a[j]+clock*.016)%1;
    const theta=first+span*u;
    const r=340+width*sin(theta*2-clock*.86)*cos(theta+clock*.5)
      +(b[j]-.5)*(20+163*c[j]**3);
    const size=1+3.6*e[j]**5;
    g.globalAlpha=light*(.25+.72*d[j])*(.62+.38*cos(clock*3+63*e[j]));
    g.fillStyle=j%4 ? '#ffc15e' : '#fff5d7';
    g.fillRect(r*cos(theta),r*sin(theta),size,size);
  }
  for(let j=0;j<12;j++){
    const theta=seam+(j+.5)*TAU/12;
    const shine=max(0,cos(theta-clock*.81))**38;
    const x=340*cos(theta),y=340*sin(theta);
    g.save();
    g.translate(x,y);
    g.rotate(theta);
    g.globalAlpha=light*(.075+.9*shine);
    g.fillStyle='#ffeec1';
    g.beginPath();
    g.moveTo(-6,0);g.lineTo(0,-13);g.lineTo(6,0);g.lineTo(0,13);
    g.fill();
    g.restore();
    north(g,x,y,15,champagne,light*shine,.2);
  }
  for(const angle of [first,first+span])
    north(g,340*cos(angle),340*sin(angle),10,champagne,.8*light*gap/.235);
}

// The first flight ends at the precise point where the brush takes over.
function starPoint(age,cover) {
  if(cover) {
    const phase=TAU*age/11;
    const angle=seam+phase+.26*sin(phase);
    const r=344-61*max(0,cos(phase-1.65))**12+9*sin(3*phase);
    return [r*cos(angle),r*sin(angle)];
  }
  const start=TL.PEN.old[0]-trimIn;
  if(age<=start) {
    const u=S(0,start,age);
    const angle=seam+.235+2.14*sin(PI*u);
    const r=340*(1-u);
    return [r*cos(angle)+u*oldTwo[0][0]*340/665,
      r*sin(angle)+u*(oldTwo[0][1]*340/665-1)-114*sin(TAU*u)*u];
  }
  const u=S(5.18,6.08,age);
  const v=S(6.08,joinTime,age);
  const angle=-.27+sin(PI*v)*.36+v*(seam+.27);
  const r=250+90*v+53*sin(TAU*v);
  return [mix(161,r*cos(angle),u),mix(11,r*sin(angle),u)-42*sin(PI*u)];
}

function dancingStar(g,age,cover,light) {
  if(!cover) light*=1-gate(age,2.2,TL.PEN.old[0]-trimIn,5.1,5.34);
  if(light<.005) return;
  const [a,b,c]=data;
  const [x,y]=starPoint(age,cover);
  let px=x,py=y;
  for(let i=1;i<=46;i++){
    const u=i/46;
    const [tx,ty]=starPoint(age-.53*u,cover);
    g.globalAlpha=light*(1-u)**2;
    g.strokeStyle='#ffe9a4';
    g.lineWidth=3.8*(1-u)+.6;
    g.beginPath();g.moveTo(px,py);g.lineTo(tx,ty);g.stroke();
    for(let j=i*5;j<i*5+5;j++) {
      const spread=6+52*u;
      const size=1+3*c[j];
      g.fillStyle='#ffd188';
      g.fillRect(tx+(a[j]-.5)*spread,ty+(b[j]-.5)*spread,size,size);
    }
    px=tx;py=ty;
  }
  const pulse=cover ? 0 : gate(age,9.77,10,10.05,10.52);
  north(g,x,y,25+3*sin(age*5)+22*pulse,ivory,light,.28*sin(age*3));
  north(g,x,y,11,champagne,light,.76+.28*sin(age*3));
}

function scatterSilk(g,age) {
  const u=clamp((age-joinTime)/1.48);
  if(u<=0 || u>=1) return;
  const [a,b,c,d]=data;
  g.fillStyle='#ffdc94';
  for(let i=0;i<1800*quality;i++) {
    const angle=seam+TAU*a[i]+u*(b[i]-.5)*.65;
    const r=340+(1-exp(-3*u))*(d[i]-.22)*220;
    const s=1+3*c[i];
    g.globalAlpha=(1-u)*S(0,.14,u)*(.24+.76*b[i]);
    g.fillRect(r*cos(angle),r*sin(angle)+64*u*u,s,s);
  }
}

// Each beat lights 73 more days. The final segment closes before the
// contraction so the full circle is visible even at low frame rates.
function elapsedSectors(t) {
  const age=clamp((t-TL.COUNT_IN)/TL.COUNTDOWN_SEC)*TL.COUNTDOWN_SEC;
  const beat=floor(age);
  return beat+S(0,beat===TL.COUNTDOWN_SEC-1 ? .22 : .61,age-beat);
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
  const age=cover ? 0 : t-trimIn;
  const fading=1-S(10.16,11.4,age);
  if(fading>0) {
    silkRing(g,clock,halfGap(age),fading);
    if(motion) dancingStar(g,cover ? clock : age,cover,fading);
  }
  if(!cover && motion) {
    const flash=gate(age,9.96,10.15,10.19,10.63);
    if(flash) {
      g.globalAlpha=.65*flash;
      goldArc(g,340,3,'#fff3be');
      g.globalAlpha=.12*flash;
      goldArc(g,340,25,'#ffbf5e');
    }
    scatterSilk(g,age);
  }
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
