const leafGold = [255, 198, 88],
  persimmon = [255, 91, 43],
  apricot = [255, 211, 155];
const champagne = [243,208,120];
function goldSky(g,w,t,cover) {
  g.save();
  const opacity = cover ? 1 : 1-S(TL.ZERO,TL.ZERO+2,t);
  g.globalAlpha = opacity;
  const skyFill = g.createLinearGradient(0,0,0,1000);
  skyFill.addColorStop(0,'#090A0F');
  skyFill.addColorStop(1,'#1B2735');
  g.fillStyle = skyFill;
  g.fillRect(-w/2,0,w,1000);
  g.globalCompositeOperation = 'screen';
  const [a,b,c,d,e] = data;
  celestialDial(g,w,t,cover,opacity);
  const progress = cover ? 0 : S(5,TL.SURFACE.fall,t);
  const endX = min(w,1850)*0.251;
  const wave = u => 733 + 105*sin((u-.5-endX/w)*7 + (1-progress)*cos(t*.5));
  glow(g,0,732,w*.68,champagne,.12*opacity,.16);
  for(let i=0;i<4800*quality;i++){
    const u = (a[i]+t*.013)%1;
    const x = (u-.5)*w;
    const band = i%4;
    const y = band ? wave(u)+ (b[i]-.5)*(12+290*c[i]**3)
      + 47*sin(11*u+t*.58+band*.7) : b[i]*1000;
    const r = .45+2.3*d[i]**5;
    g.fillStyle = tint(i%5 ? champagne : ivory, (.12+.74*e[i])*(.68+.32*sin(t*2+i)));
    g.fillRect(x,y,r,r);
    if(i%149===0) north(g,x,y,6+r,champagne,.63*opacity,.17);
  }
  for(let i=0;i<21;i++){
    g.beginPath();
    for(let j=0;j<=180;j++){
      const u=j/180;
      g.lineTo(w*(u-.5),wave(u)+ (i-10)*4*sin(u*8+t*.38)+38*sin(u*11+t*.58+i*.1));
    }
    g.lineWidth=i%7 ? .72 : 1.6;
    g.strokeStyle=tint(champagne,i%7 ? .12 : .41);
    g.stroke();
  }
  if(!cover && t<TL.SURFACE.fall){
    const x = mix(-w*.18,endX,progress);
    const y = mix(255,wave(x/w+.5),progress)-70*sin(PI*progress);
    const alpha = gate(t,5,5.18,5.52,5.63);
    glow(g,x,y,154,champagne,.55*alpha);
    north(g,x,y,29,ivory,alpha,t*.46);
  }
  g.restore();
}

function gatherGold(w,t){
  const [a,b,c,d] = data, five = shape('5');
  const z = min(1,aspect*.756);
  for(let i=0;i<5800*quality;i++){
    const u = S(13.4,17,t), k = S(14.6+c[i]*.7,17,t);
    const angle = TAU*(a[i]+u*.86);
    const radius = z*(320+sin(PI*u)*(110+140*d[i]));
    const j = 3*floor(a[i]*five.length/3);
    const size=min(562,aspect*769)*1.062;
    const x=mix(radius*cos(angle),size*five[j],k);
    const y=mix(radius*.56*sin(angle),size*five[j+1],k);
    dust(x,417+y,3+6*(1-k),2,angle+PI/2,i%3?champagne:ivory,
      S(13,14.7,t)*(.22+.66*b[i]));
  }
}

// One mark per day. The last arc becomes a five-second clock.
function celestialDial(g,w,t,cover,opacity) {
  const r = min(w*.43,370);
  const cy = cover ? 420 : 417;
  const phase = cover ? t/39 : t < 17 ? S(5,16.9,t) : (t-17)/5;
  const light = opacity * (cover ? 1 : 1-S(21.35,22,t));
  if(light<=0) return;
  g.save();
  g.translate(0,cy);
  glow(g,0,0,r*1.7,champagne,.105*light,.79);
  for(let i=0;i<365;i++){
    const u=i/365;
    const angle=TAU*u-PI/2;
    const major=i%5===0;
    const shine=(1+cos(angle-TAU*phase+PI/2))**12/4096;
    const len=(major?9:3)+shine*12;
    g.strokeStyle=tint(champagne,light*((major ? 0.31 : 0.14)+shine*.55));
    g.lineWidth=major?1.6:1;
    g.beginPath();
    g.moveTo(r*cos(angle),r*sin(angle));
    g.lineTo((r+len)*cos(angle),(r+len)*sin(angle));
    g.stroke();
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    north(g,(r+24)*cos(a),(r+24)*sin(a),i%3?4:9,champagne,light*.78,a);
  }
  for(let i=0;i<2;i++){
    const a=TAU*phase-PI/2+i*PI;
    const radius=r-9-i*9;
    g.beginPath();
    g.arc(0,0,radius,a-1.6,a);
    g.lineWidth=1.4;
    g.strokeStyle=tint(champagne,light*.44);
    g.stroke();
    north(g,radius*cos(a),radius*sin(a),i?7:15,ivory,light,0);
  }
  g.restore();
  // Oblique meteor trails outside the lettering.
  for(let i=0;i<4;i++){
    const u=(t*.31+i*.25)%1;
    const x=w*((i%2 ? 0.49 : -0.23)-.27*u), y=45+285*u;
    const k=sin(PI*u)**3*light;
    const trail=g.createLinearGradient(x,y,x+138,y-97);
    trail.addColorStop(0,tint(ivory,k*.82));
    trail.addColorStop(1,tint(champagne,0));
    g.strokeStyle=trail;
    g.lineWidth=1.6;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+138,y-97);g.stroke();
    north(g,x,y,6,ivory,k);
  }
  if(cover) return;
  g.save();
  g.textAlign='center';
  g.font=min(w*.042,31)+'px Poem,serif';
  g.fillStyle='#ffe6b4';
  g.globalAlpha=gate(t,5,5.45,6.95,7.55);
  g.fillText('一年，三百六十五个日夜',0,417);
  g.globalAlpha=gate(t,13.85,14.65,16.25,16.88);
  g.fillText('把这一年的光，带去明天',0,720);
  g.globalAlpha=S(16.98,17.03,t)*light;
  g.font=min(w*.046,32)+'px DateFace,serif';
  g.fillText('23 : 59 : '+floor(38+t),0,121);
  g.restore();
}
