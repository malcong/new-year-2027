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
  const landscapeTime=cover && dialMotion.matches ? 3 : t;
  const night = cover ? 1 : 1-S(TL.ZERO-.88,TL.ZERO-.34,t);
  skyDetails(g,w,landscapeTime,night);
  const progress = cover ? 0 : S(5,TL.SURFACE.fall,t);
  const endX = min(w,1850)*0.251;
  const wave = u => 754 + 86*sin((u-.5-endX/w)*7 + (1-progress)*cos(landscapeTime*.5));
  glow(g,0,764,w*.68,champagne,.11*opacity,.16);
  // Paint the veil below the dial; it recedes before midnight.
  const veil = opacity*(cover ? .82 : .32+.32*night);
  g.globalCompositeOperation='lighter';
  for(let i=0;i<4800*quality;i++){
    const u = (a[i]+landscapeTime*.013)%1;
    const x = (u-.5)*w;
    const band = i%4;
    const y = band ? wave(u)+ (b[i]-.5)*(12+290*c[i]**3)
      + 47*sin(11*u+landscapeTime*.58+band*.7) : b[i]*1000;
    const r = .45+2.3*d[i]**5;
    g.fillStyle = i%5 ? '#f3d078' : '#fff5d5';
    g.globalAlpha=veil*(.12+.74*e[i])*(.68+.32*sin(landscapeTime*2+i));
    g.fillRect(x,y,r,r);
    if(i%149===0) north(g,x,y,6+r,champagne,.63*opacity,.17);
  }
  g.globalCompositeOperation='screen';
  g.globalAlpha=veil;
  for(let i=0;i<21;i++){
    g.beginPath();
    for(let j=0;j<=180;j++){
      const u=j/180;
      g.lineTo(w*(u-.5),wave(u)+ (i-10)*4*sin(u*8+landscapeTime*.38)+38*sin(u*11+landscapeTime*.58+i*.1));
    }
    g.lineWidth=i%7 ? .72 : 1.6;
    g.strokeStyle=tint(champagne,i%7 ? .12 : .41);
    g.stroke();
  }
  if (cover || t<TL.ZERO) celestialDial(g,w,t,cover);
  g.restore();
}

function skyDetails(g,w,t,light) {
  if (light<=0) return;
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
}
