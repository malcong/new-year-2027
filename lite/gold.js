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
  const progress = cover ? 0 : S(0,TL.SURFACE.fall,t);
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
    const x = mix(-w*.42,endX,progress);
    const y = mix(255,wave(x/w+.5),progress)-132*sin(TAU*progress);
    const alpha = gate(t,0,.6,5.45,5.63);
    glow(g,x,y,154,champagne,.55*alpha);
    north(g,x,y,29,ivory,alpha,t*.46);
    g.globalAlpha=gate(t,.6,1.6,3.9,5);
    g.fillStyle='#fff0cd';
    g.textAlign='center';
    g.font=Math.min(48,w*.064)+'px Poem,serif';
    g.fillText('愿你一路有光',0,440);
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
