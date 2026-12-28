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
  skyFill.addColorStop(.38,'#070A12');
  skyFill.addColorStop(.76,'#0B1526');
  skyFill.addColorStop(1,'#101F34');
  g.fillStyle = skyFill;
  g.fillRect(-w/2,0,w,1000);
  g.globalCompositeOperation = 'screen';
  const [a,b,c,d,e] = data;
  const landscapeTime=cover && dialMotion.matches ? 3 : t;
  const night = cover ? 1 : 1-S(TL.ZERO-.88,TL.ZERO-.34,t);
  skyDetails(g,w,landscapeTime,night);
  // Leave the lettering on clean midnight blue. A single folded ribbon
  // catches the light below the ring, thinning out behind the captions.
  const veil = opacity*(cover ? 1 : .38+.37*night);
  const phase = landscapeTime*.43;
  const landscape = S(540,1300,w);
  const horizon = mix(687,752,landscape);
  const height = mix(47,94,landscape);
  const ridge = (u,k) => horizon + height*(.65*cos(u*TAU+phase*.48)
    + .32*sin(10*u-phase) + k*(.18+.42*sin(7*u+phase)));
  const gold = g.createLinearGradient(-w/2,0,w/2,0);
  for(const [stop,color] of [[0,'#c18744'],[.18,'#ffe9ac'],[.42,'#965e2870'],
    [.61,'#b37b3b70'],[.82,'#fff1c9'],[1,'#c6883e']])
    gold.addColorStop(stop,color);
  g.strokeStyle=gold;
  for(let i=0;i<16;i++){
    const k=i/7.5-1;
    g.beginPath();
    for(let j=0;j<=144;j++){
      const u=j/144;
      g.lineTo(w*(u-.5),ridge(u,k));
    }
    g.lineWidth=i===0 || i===15 ? 1.5 : .95;
    g.globalAlpha=veil*(i===0 || i===15 ? .64 : .21);
    g.stroke();
  }
  // A few pinpricks follow the silk. No airborne noise in the empty sky.
  g.fillStyle='#ffe7ae';
  const count = min(840,w*.52)*(.55+.45*quality);
  for(let i=0;i<count;i++){
    const u=(a[i]+landscapeTime*.018)%1;
    const x=(u-.5)*w;
    const y=ridge(u,2*b[i]-1)+(c[i]-.5)*(6+60*d[i]**4);
    const twinkle=.64+.36*sin(phase*3+59*e[i]);
    g.globalAlpha=veil*twinkle*(.34+.6*d[i]);
    const size=1+2.3*e[i]**4;
    g.fillRect(x,y,size,size);
    if(i%97===0) north(g,x,y,6+4*d[i],champagne,.82*veil*twinkle,.1);
  }
  if (cover || t<TL.ZERO) celestialDial(g,w,t,cover);
  g.restore();
}

function skyDetails(g,w,t,light) {
  if (light<=0) return;
  // Oblique meteor trails outside the lettering.
  for(let i=0;i<2;i++){
    const u=(t*.21+i*.5)%1;
    const x=w*((i%2 ? 0.49 : -0.23)-.27*u), y=45+285*u;
    const k=sin(PI*u)**4*light*.82;
    const trail=g.createLinearGradient(x,y,x+138,y-97);
    trail.addColorStop(0,tint(ivory,k*.82));
    trail.addColorStop(1,tint(champagne,0));
    g.strokeStyle=trail;
    g.lineWidth=1.6;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+138,y-97);g.stroke();
    north(g,x,y,6,ivory,k);
  }
}
