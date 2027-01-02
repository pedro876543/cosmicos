/* ---------- 7A. CAVERNA DO COLOSSO: TRAÇADO, COLISÃO E ARTE (V0.18) ----------
   A caverna fica no mesmo mundo, ao sul da cidade e separada dela por rocha maciça: colisões, navegação e poderes funcionam sem adaptação.
   O contorno vem de um campo (elipses das salas + corredores + ondulação); dele saem os colisores, o desenho do chão e as paredes altas.
   O chão é pintado só ao entrar e descartado ao sair (`caveBake`/`caveFree`). As regras do lugar ficam em `ui/08zi-caverna-jogo.js`. */
const CAVE={x:320,y:2560,w:1640,h:1400,cell:8,wall:50,
  rooms:{entrada:[230,1200,138,104],sala1:[760,1130,218,142],sala2:[1190,930,218,138],salao:[1190,400,352,228]},
  ways:[[42,[230,1200],[470,1128],[640,1160]],[44,[760,1130],[960,1050],[1100,1000]],[40,[1190,930],[1190,520]]],
  spawn:[230,1212],exit:[230,1110],gate:[1190,742],colosso:[1190,262],lights:[],decor:null,loops:null};
const caveIn=(x,y)=>y>CAVE.y-200; // área da caverna (inclui a rocha em volta)
const caveW=p=>({x:CAVE.x+p[0],y:CAVE.y+p[1]});
function caveField(x,y){let d=1e9;for(const k in CAVE.rooms){const[cx,cy,rx,ry]=CAVE.rooms[k],q=Math.hypot((x-cx)/rx,(y-cy)/ry);d=Math.min(d,(q-1)*Math.min(rx,ry));}
  for(const[r,...P]of CAVE.ways)for(let i=1;i<P.length;i++){const[ax,ay]=P[i-1],[bx,by]=P[i],dx=bx-ax,dy=by-ay,u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);d=Math.min(d,Math.hypot(x-ax-dx*u,y-ay-dy*u)-r);}
  const g=clamp(Math.abs(y-CAVE.gate[1])/60+Math.abs(x-CAVE.gate[0])/300,0.12,1); // perto da porta o corredor é reto
  return d+g*(9*Math.sin(x*0.043+y*0.021)+6*Math.sin(x*0.017-y*0.058+2)+3.5*Math.sin(x*0.11+1.3)*Math.sin(y*0.097));}

// 7A.1 Contorno por quadrados marchantes (laços fechados, em coordenadas do mundo)
function caveContours(){const C=CAVE.cell,nx=CAVE.w/C|0,ny=CAVE.h/C|0,F=new Float32Array((nx+1)*(ny+1));for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)F[j*(nx+1)+i]=i===0||j===0||i===nx||j===ny?9:caveField(i*C,j*C);
  const f=(i,j)=>F[j*(nx+1)+i],next=new Map(),pt=new Map(),H=(i,j)=>`h${i},${j}`,V=(i,j)=>`v${i},${j}`;
  const add=k=>{if(pt.has(k))return;const h=k[0]==='h',[i,j]=k.slice(1).split(',').map(Number),a=f(i,j),b=h?f(i+1,j):f(i,j+1),u=a/(a-b);pt.set(k,{x:CAVE.x+(i+(h?u:0))*C,y:CAVE.y+(j+(h?0:u))*C});};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const s=(f(i,j)<0?1:0)|(f(i+1,j)<0?2:0)|(f(i+1,j+1)<0?4:0)|(f(i,j+1)<0?8:0);if(!s||s===15)continue;const T=H(i,j),B=H(i,j+1),L=V(i,j),R=V(i+1,j);
    const seg={1:[[L,T]],2:[[T,R]],3:[[L,R]],4:[[R,B]],5:[[L,T],[R,B]],6:[[T,B]],7:[[L,B]],8:[[B,L]],9:[[B,T]],10:[[T,R],[B,L]],11:[[B,R]],12:[[R,L]],13:[[R,T]],14:[[T,L]]}[s];for(const[a,b]of seg){add(a);add(b);next.set(a,b);}}
  const loops=[];while(next.size){const st=next.keys().next().value,P=[];let k=st;while(next.has(k)){const n=next.get(k);next.delete(k);P.push(pt.get(k));k=n;}if(P.length>12)loops.push(P);}
  CAVE.solid=(i,j)=>f(clamp(i,0,nx),clamp(j,0,ny))+f(clamp(i+1,0,nx),clamp(j,0,ny))+f(clamp(i,0,nx),clamp(j+1,0,ny))+f(clamp(i+1,0,nx),clamp(j+1,0,ny))>=0;CAVE.nx=nx;CAVE.ny=ny;return loops;}
function cavePath(){if(CAVE.path)return CAVE.path;const P=new Path2D();for(const L of CAVE.loops){const n=L.length,m=(a,b)=>[(a.x+b.x)/2,(a.y+b.y)/2];P.moveTo(...m(L[n-1],L[0]));for(let i=0;i<n;i++)P.quadraticCurveTo(L[i].x,L[i].y,...m(L[i],L[(i+1)%n]));P.closePath();}return CAVE.path=P;}

// 7A.2 Colisores: rocha em volta e células cheias unidas em retângulos (sem `props`: nada quebra, move ou transmuta a rocha)
function caveColliders(W){const C=CAVE.cell,put=(x,y,w,h)=>{const o={kind:'caveWall',name:'Rocha',x:x+w/2,y:y+h/2,h:9999,collider:{type:'rect',x,y,w,h,top:9999}};W.colHash.insert(o,colAABB(o.collider));};
  const cityH=CONFIG.world.height,e=CONFIG.world.edge;put(-60,cityH-e,CONFIG.world.width+120,CAVE.y-cityH+e);put(-60,CAVE.y,CAVE.x+60,CAVE.h);put(CAVE.x+CAVE.w,CAVE.y,CONFIG.world.width-CAVE.x-CAVE.w+60,CAVE.h);put(-60,CAVE.y+CAVE.h-4,CONFIG.world.width+120,60);
  let open=new Map();for(let j=0;j<=CAVE.ny;j++){const now=new Map();if(j<CAVE.ny)for(let i=0;i<CAVE.nx;){if(!CAVE.solid(i,j)){i++;continue;}let k=i;while(k<CAVE.nx&&CAVE.solid(k,j))k++;now.set(i+':'+k,[i,k]);i=k;}
    for(const[key,r]of open)if(!now.has(key))put(CAVE.x+r.i*C,CAVE.y+r.j*C,(r.k-r.i)*C,(j-r.j)*C);const nx=new Map();for(const[key,[i,k]]of now)nx.set(key,open.get(key)||{i,k,j});open=nx;}}

// 7A.3 Arte das peças
function rockFacet(c,pts,col,seed,o={}){const r=new RNG(seed*97+13);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}const P=()=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();};
  c.save();P();c.fillStyle=col;c.fill();c.clip();const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(255,226,232,.20)');g.addColorStop(0.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(6,2,12,.62)');c.fillStyle=g;c.fillRect(x0,y0,x1-x0,y1-y0);
  const w=x1-x0,h=y1-y0;for(let i=0;i<(o.fac??4);i++){const x=r.range(x0,x1),y=r.range(y0,y1);c.fillStyle=r.chance(0.5)?'rgba(255,235,240,.055)':'rgba(8,3,14,.14)';c.beginPath();c.moveTo(x,y);c.lineTo(x+r.range(-w,w)*0.5,y+r.range(0.1,0.6)*h);c.lineTo(x+r.range(-w,w)*0.5,y-r.range(0,0.4)*h);c.closePath();c.fill();}
  c.strokeStyle='rgba(8,3,12,.5)';c.lineWidth=0.7;for(let i=0;i<(o.cr??2);i++){let x=r.range(x0,x1),y=r.range(y0,y1);c.beginPath();c.moveTo(x,y);for(let k=0;k<3;k++){x+=r.range(-0.18,0.18)*w;y+=r.range(-0.05,0.24)*h;c.lineTo(x,y);}c.stroke();}
  c.restore();P();c.strokeStyle=o.line||'#120c16';c.lineWidth=o.lw||1.1;c.lineJoin='round';c.stroke();}
const CRYSTAL_COL={rubro:['#ff5a6e','#c0142e','#5a0616','255,60,84'],ciano:['#8ff4e4','#2aa79a','#0c4a48','70,230,210']};
function drawCrystal(c,x,y,h,w,a,K){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-w,0);c.lineTo(-w*0.86,-h*0.7);c.lineTo(0,-h);c.lineTo(w*0.9,-h*0.66);c.lineTo(w,0);c.closePath();const g=c.createLinearGradient(-w,-h,w,0);g.addColorStop(0,K[0]);g.addColorStop(0.5,K[1]);g.addColorStop(1,K[2]);c.fillStyle=g;c.fill();
  c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(-w*0.86,-h*0.7);c.lineTo(0,-h);c.lineTo(-w*0.12,-h*0.6);c.lineTo(-w*0.3,0);c.lineTo(-w,0);c.closePath();c.fill();c.strokeStyle='rgba(20,2,8,.65)';c.lineWidth=0.7;c.beginPath();c.moveTo(-w,0);c.lineTo(-w*0.86,-h*0.7);c.lineTo(0,-h);c.lineTo(w*0.9,-h*0.66);c.lineTo(w,0);c.moveTo(0,-h);c.lineTo(-w*0.12,-h*0.6);c.lineTo(w*0.9,-h*0.66);c.moveTo(-w*0.12,-h*0.6);c.lineTo(-w*0.1,0);c.stroke();c.restore();}
const caveSpr={
  cristal:(v,col)=>cached(`cvCr${v}${col}`,()=>makeSprite(48,50,c=>{const r=new RNG(v*31+7),K=CRYSTAL_COL[col],n=4+v%2;c.translate(24,45);c.fillStyle='rgba(4,1,8,.5)';ell(c,0,0,17,5);c.fill();const L=[];for(let i=0;i<n;i++){const u=(i/(n-1)-0.5)*2;L.push([u*11,r.range(-1,1.5),(1-Math.abs(u)*0.45)*r.range(24,38),r.range(3.2,5.2),u*0.5+r.range(-0.08,0.08)]);}L.sort((a,b)=>b[2]-a[2]);for(const[x,y,h,w,a]of L)drawCrystal(c,x,y,h,w,a,K);
    for(let i=0;i<5;i++)rockFacet(c,[[-16+i*7,2],[-13+i*7,-r.range(3,6)],[-8+i*7,-r.range(2,5)],[-7+i*7,2]],'#3b323e',v*9+i,{fac:1,cr:0,lw:0.7});})),
  estalagmite:v=>cached('cvSt'+v,()=>makeSprite(40,70,c=>{const r=new RNG(v*53+3),h=[34,48,60][v%3],w=[11,13,12][v%3];c.translate(20,64);c.fillStyle='rgba(4,1,8,.5)';ell(c,1,0,w+5,5.5);c.fill();const sp=(x,hh,ww,s)=>rockFacet(c,[[x-ww,1],[x-ww*0.7,-hh*0.35],[x-ww*0.35,-hh*0.7],[x+r.range(-1.5,1.5),-hh],[x+ww*0.32,-hh*0.66],[x+ww*0.72,-hh*0.3],[x+ww,1.5]],'#4a3f4e',s,{fac:5,cr:2});sp(-w*0.75,h*0.45,w*0.55,v+9);sp(w*0.8,h*0.36,w*0.5,v+19);sp(0,h,w,v+1);})),
  cogumelo:v=>cached('cvMu'+v,()=>makeSprite(30,24,c=>{const r=new RNG(v*17+5);c.translate(15,20);for(let i=0;i<4;i++){const x=-9+i*6+r.range(-1,1),h=r.range(4,10),w=r.range(3.6,5.4);c.strokeStyle='#9fd8cf';c.lineWidth=1.4;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+1,-h*0.5,x,-h);c.stroke();c.fillStyle='#1d7f78';c.beginPath();c.ellipse(x,-h,w,w*0.95,0,Math.PI,0);c.closePath();c.fill();c.fillStyle='rgba(150,255,238,.85)';c.beginPath();c.ellipse(x-w*0.15,-h-w*0.12,w*0.62,w*0.6,0,Math.PI,0);c.fill();c.fillStyle='#d9fff8';for(let k=0;k<2;k++)c.fillRect(x+r.range(-w*0.6,w*0.4),-h-r.range(0.6,1.8),0.8,0.8);}})),
  saida:()=>cached('cvSa',()=>makeSprite(120,104,c=>{c.translate(60,98);// arco de pedra com degraus que sobem para a luz
    const g=c.createLinearGradient(0,-78,0,0);g.addColorStop(0,'#fff3d6');g.addColorStop(0.35,'#d9b98a');g.addColorStop(1,'#4b3a36');c.fillStyle=g;c.beginPath();c.moveTo(-26,0);c.lineTo(-26,-50);c.quadraticCurveTo(-24,-78,0,-80);c.quadraticCurveTo(24,-78,26,-50);c.lineTo(26,0);c.closePath();c.fill();
    for(let i=0;i<8;i++){const y=-i*7,w=26-i*1.6;c.fillStyle=`rgba(${96+i*14},${78+i*13},${72+i*11},1)`;c.fillRect(-w,y-7,w*2,7);c.fillStyle='rgba(20,10,14,.35)';c.fillRect(-w,y-1.6,w*2,1.6);}
    const B=[[-44,0,20,-22],[-45,-22,20,-22],[-42,-44,19,-22],[24,0,20,-22],[25,-22,20,-22],[23,-44,19,-22]];B.forEach(([x,y,w,h],i)=>rockFacet(c,[[x,y],[x+1,y+h],[x+w-1,y+h+1],[x+w,y]],'#5b4e58',i+3,{fac:3,cr:1}));
    for(let i=0;i<5;i++){const a0=Math.PI+i*Math.PI/5+0.02,a1=a0+Math.PI/5-0.04,p=(a,R)=>[Math.cos(a)*R,-62+Math.sin(a)*R*0.86];rockFacet(c,[p(a0,27),p(a0,44),p((a0+a1)/2,46),p(a1,44),p(a1,27)],i===2?'#6d5a62':'#5b4e58',i+31,{fac:2,cr:1});}
    c.fillStyle='rgba(255,90,100,.85)';c.beginPath();c.arc(0,-98,2.6,0,TAU);c.fill();})),
  colosso:()=>cached('cvCo',()=>makeSprite(290,262,c=>{c.translate(145,250);colossusSleep(c);})),
};
// O colosso adormecido, de joelhos, com os punhos no chão e a cabeça caída
// parte: undefined = inteiro (dormindo) · 'corpo' · 'cabeca' · 'E'/'D' = punho esquerdo/direito
function colossusSleep(c,parte){const q=k=>!parte||parte===k,B='#574b58',D='#43394a',L='#6a5c69';const m=(p,s)=>p.map(([x,y])=>[x*s,y]);if(q('corpo')){c.fillStyle='rgba(3,1,6,.6)';ell(c,0,-4,134,22);c.fill();
  // costas e ombros
  rockFacet(c,[[-70,-92],[-84,-150],[-58,-196],[-20,-214],[24,-212],[62,-194],[86,-148],[68,-92]],D,1,{fac:9,cr:5,lw:1.6});
  for(const s of[-1,1]){rockFacet(c,m([[34,-196],[62,-226],[74,-190]],s),D,3+s,{lw:1.3});rockFacet(c,m([[58,-184],[92,-204],[92,-164]],s),D,6+s,{lw:1.3});}
  // pernas dobradas
  for(const s of[-1,1])rockFacet(c,m([[8,-6],[10,-48],[38,-62],[66,-44],[70,-8],[40,2]],s),D,11+s,{fac:6,cr:3,lw:1.5});
  // tronco
  rockFacet(c,[[-50,-44],[-66,-104],[-62,-160],[-24,-178],[26,-178],[64,-158],[66,-102],[50,-44],[0,-34]],B,21,{fac:12,cr:6,lw:1.7});
  rockFacet(c,[[-46,-60],[-54,-96],[-14,-84],[-4,-52]],D,22,{lw:1});rockFacet(c,[[46,-60],[54,-96],[14,-84],[4,-52]],D,23,{lw:1});
  rockFacet(c,[[-58,-110],[-56,-152],[-20,-164],[-18,-120],[-34,-104]],L,24,{fac:5,cr:2,lw:1.2});rockFacet(c,[[58,-110],[56,-152],[20,-164],[18,-120],[34,-104]],L,25,{fac:5,cr:2,lw:1.2});
  // cristal no peito, dentro de uma fenda
  c.fillStyle='#0f060c';c.beginPath();c.moveTo(0,-154);c.lineTo(17,-132);c.lineTo(13,-104);c.lineTo(0,-92);c.lineTo(-14,-104);c.lineTo(-17,-132);c.closePath();c.fill();c.strokeStyle='#2a1420';c.lineWidth=2;c.stroke();
  drawCrystal(c,0,-96,46,9,0,CRYSTAL_COL.rubro);drawCrystal(c,-7,-98,26,5,-0.3,CRYSTAL_COL.rubro);drawCrystal(c,7,-98,28,5,0.3,CRYSTAL_COL.rubro);}
  // braços: ombreiras, antebraços e punhos apoiados
  for(const s of[-1,1]){if(q('corpo')){rockFacet(c,m([[56,-126],[60,-172],[84,-190],[116,-172],[122,-134],[98,-112]],s),L,31+s,{fac:8,cr:3,lw:1.6});rockFacet(c,m([[70,-122],[104,-118],[118,-134],[124,-92],[112,-70],[80,-72]],s),D,35+s,{fac:5,cr:2,lw:1.4});}if(!q(s<0?'E':'D'))continue;
    rockFacet(c,m([[74,-78],[118,-78],[134,-40],[126,-14],[76,-14],[68,-44]],s),B,39+s,{fac:8,cr:4,lw:1.6});rockFacet(c,m([[66,-24],[84,-34],[122,-34],[138,-18],[134,4],[104,10],[70,6]],s),L,43+s,{fac:6,cr:2,lw:1.6});
    c.strokeStyle='#120c16';c.lineWidth=1.2;for(let i=0;i<3;i++){const x=s*(84+i*15);c.beginPath();c.moveTo(x,-28);c.lineTo(x+s*1.5,6);c.stroke();}
    c.strokeStyle='rgba(255,60,80,.5)';c.lineWidth=1.3;for(let i=0;i<4;i++)glyph(c,s*(86+(i%2)*20),-62+Math.floor(i/2)*18,6,s*7+i+60);}
  // cabeça caída sobre o peito
  if(q('cabeca')){rockFacet(c,[[-26,-164],[-32,-192],[-20,-216],[18,-216],[32,-192],[26,-164],[10,-152],[-10,-152]],L,51,{fac:7,cr:3,lw:1.6});rockFacet(c,[[-30,-196],[-22,-210],[22,-210],[30,-196],[14,-190],[0,-186],[-14,-190]],B,52,{fac:3,cr:1,lw:1.2});
  c.fillStyle='#0b050a';for(const s of[-1,1]){c.beginPath();c.moveTo(s*6,-183);c.lineTo(s*21,-190);c.lineTo(s*20,-182);c.lineTo(s*8,-178);c.closePath();c.fill();}c.fillStyle='#140a12';c.fillRect(-10,-164,20,2.4);
  for(const s of[-1,1]){rockFacet(c,m([[20,-212],[34,-238],[38,-206]],s),D,55+s,{lw:1.3});}}
  // musgo, rachaduras acesas e correntes partidas
  if(q('corpo')){const r=new RNG(404);for(let i=0;i<46;i++){const x=r.range(-118,118),y=-r.range(70,210);if(Math.abs(x)>70&&y>-120)continue;c.fillStyle=r.chance(0.5)?'rgba(52,84,66,.42)':'rgba(74,108,78,.30)';ell(c,x,y,r.range(2,7),r.range(1.2,3));c.fill();}
  c.strokeStyle='rgba(255,48,70,.55)';c.lineWidth=1;for(const P of[[[-15,-122],[-32,-114],[-40,-128],[-54,-120]],[[15,-118],[30,-106],[36,-92],[52,-86]],[[-4,-94],[-10,-78],[-2,-64],[-8,-50]],[[14,-138],[30,-146],[44,-140]]]){c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}}
  c.strokeStyle='#2c2630';c.lineWidth=2.2;for(const s of[-1,1])if(q(s<0?'E':'D'))for(let i=0;i<6;i++){c.beginPath();c.ellipse(s*(128+i*2),-60+i*9,2.6,4.6,s*0.3+(i%2)*1.2,0,TAU);c.stroke();}}
class CaveProp extends WorldObject{constructor(o){super(o);this.light=o.light||null;}}
class CaveColossus extends WorldObject{
  constructor(x,y){super({kind:'colossus',rect:{x:x-122,y:y-44,w:244,h:46},h:240,sprite:caveSpr.colosso(),sx:x-145,sy:y-250,shadow:'none',name:'Colosso adormecido',material:'pedra',mass:9e6,mobility:'fixo',destructible:false,transmutable:false,
    inspect:{k:'Caverna do Colosso',t:'Colosso adormecido',d:'Uma montanha em forma de guerreiro. O cristal no peito pulsa devagar, como um coração. Ele está vivo, mas ainda dorme.'}});this.cx=x;this.cy=y;}
  draw(c,t){if(this.rig)return this.rig.drawBody(c,t);const S=this.sprite,b0=Math.sin(t*0.62);c.save();c.translate(this.cx,this.cy);c.scale(1-0.0025*b0,1+0.0075*b0);c.drawImage(S.canvas,this.sx-this.cx,this.sy-this.cy,S.w,S.h);c.restore(); // respira
    const e=this.eye||0;if(e>0.02){c.save();c.globalCompositeOperation='lighter';for(const s of[-1,1]){const x=this.cx+s*14,y=this.cy-184;c.globalAlpha=0.8*e;c.drawImage(glowSprite('255,40,50'),x-26,y-20,52,40);c.globalAlpha=e;c.fillStyle='#ffe2d6';c.beginPath();c.moveTo(x-s*7,y+1.5);c.lineTo(x+s*7,y-5);c.lineTo(x+s*6,y+1.5*e);c.lineTo(x-s*5,y+5*e);c.closePath();c.fill();}c.restore();}
    const k=0.5+0.5*Math.sin(t*1.25),b=k*k*k;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.25+0.55*b;c.drawImage(glowSprite('255,40,64'),this.cx-46,this.cy-166,92,92);c.globalAlpha=0.5*b;c.drawImage(glowSprite('255,190,170'),this.cx-17,this.cy-138,34,34);c.restore();}
}
// Porta selada do salão: uma laje que afunda no chão
class CaveGate extends WorldObject{
  constructor(x,y){super({kind:'caveGate',rect:{x:x-62,y:y-10,w:124,h:14},h:64,shadow:'none',name:'Porta selada',material:'pedra',mass:9e5,mobility:'fixo',destructible:false,transmutable:false,inspect:{k:'Caverna do Colosso',t:'Porta selada',d:'Uma laje coberta de runas. O selo só cai quando os guardiões da caverna forem vencidos.'}});
    this.bounds={x:x-66,y:y-76,w:132,h:84};this.k=0;this.open=false;this.cx=x;this.cy=y;this.spr=cached('cvGa',()=>makeSprite(132,76,c=>{c.translate(66,72);for(let i=0;i<3;i++)for(let j=0;j<2;j++)rockFacet(c,[[-62+i*41.4,-j*32],[-62+i*41.4,-32-j*32],[-20.6+i*41.4,-32-j*32],[-20.6+i*41.4,-j*32]],(i+j)%2?'#54475a':'#4b4050',i*3+j+70,{fac:3,cr:2,lw:1.3});c.strokeStyle='rgba(8,3,12,.8)';c.lineWidth=2;c.strokeRect(-62,-64,124,64);}));}
  setOpen(W,v,now){if(this.open===v&&!now)return;this.open=v;if(now)this.k=v?1:0;const inH=W.colHash.query(expand(this.fp,2),[]).includes(this);if(v&&inH)W.colHash.remove(this,colAABB(this.collider));else if(!v&&!inH)W.colHash.insert(this,colAABB(this.collider));}
  draw(c,t){const g=window.SWP,dt=g?Math.min(0.05,g.frameDt||0):0;if(g&&g.state==='playing')this.k=clamp(this.k+(this.open?dt/2.4:-dt/2.4),0,1);const k=smooth01(this.k),d=60*k,x=this.cx-66,y=this.cy-72+4;if(k>0.995)return;const jit=this.k>0&&this.k<1?Math.sin(t*70)*0.7:0;
    c.save();c.beginPath();c.rect(x,y-2,132,76);c.clip();c.drawImage(this.spr.canvas,x+jit,y+d,132,76);c.globalCompositeOperation='lighter';const p=0.55+0.45*Math.sin(t*1.8);c.strokeStyle=`rgba(255,54,78,${(0.55+0.4*p)*(1-k)})`;c.lineWidth=1.5;const cx=this.cx+jit,cy=this.cy-34+d;c.beginPath();c.arc(cx,cy,19,0,TAU);c.moveTo(cx+13,cy);c.arc(cx,cy,13,0,TAU);c.stroke();const V=g&&g.cave,won=V&&V.won||0,fl=V?clamp(1-(g.t-(V.wonT||-9))/0.7,0,1):0,s0=c.strokeStyle;for(let i=0;i<7;i++){const r=i<3?-1:1,o=i===6,X=cx+(o?0:r*(i%3===1?33:50)),Y=cy+(o?0:(i%3-1)*18);if(i<won){c.strokeStyle='rgba(120,100,124,.4)';if(i===won-1&&fl>0)VFX.glow(c,X,Y,30*fl,'255,220,200',fl);}else{c.strokeStyle=s0;VFX.glow(c,X,Y,o?20:13,'255,50,74',0.7*p*(1-k));}c.lineWidth=1.7;glyph(c,X,Y,o?13:9,i+90);}c.strokeStyle=s0; // um selo por guardião; o último é o do centro
    VFX.glow(c,cx,cy,34,'255,40,64',0.3*p*(1-k));c.restore();}
}
// Passagem no centro da plataforma das Ruínas: círculo de pedra que se abre e mostra a escada
class CaveDoor extends WorldObject{
  constructor(x,y){super({kind:'caveDoor',x,y,r:21,h:2,solid:false,shadow:'none',name:'Selo das Ruínas',material:'pedra',mass:9e5,mobility:'fixo',destructible:false,transmutable:false,inspect:{k:'Ruínas Antigas',t:'Selo das Ruínas',d:'Um círculo de pedra que não faz parte do resto da plataforma. Um ar frio sobe pelas frestas.'}});
    this.collider={type:'circle',x,y,r:21,top:2};this.k=0;this.open=false;this.b={x:x-60,y:y-60,w:120,h:120};}
  draw(){}
  // desenhado no chão, por baixo das pessoas
  floor(c,t){const{x,y}=this,k=smooth01(clamp(this.k,0,1)),R=25;c.save();c.translate(x,y);
    if(k>0.01){c.save();c.beginPath();c.arc(0,0,R*Math.min(1,k*1.4),0,TAU);c.clip();c.fillStyle='#050207';c.fillRect(-R,-R,R*2,R*2);for(let i=6;i>=0;i--){const q=i/6,r=R*(0.98-0.12*i),yy=i*2.1;c.fillStyle=`rgb(${Math.round(104*(1-q)+16)},${Math.round(90*(1-q)+8)},${Math.round(92*(1-q)+14)})`;c.beginPath();c.arc(0,yy*0.6,r,0.12*i,Math.PI+0.12*i);c.closePath();c.fill();c.strokeStyle='rgba(6,2,8,.6)';c.lineWidth=0.8;c.stroke();}
      c.globalCompositeOperation='lighter';c.globalAlpha=0.5+0.18*Math.sin(t*2.1);c.drawImage(glowSprite('255,40,60'),-20,-12,40,40);c.restore();}
    for(let i=0;i<6;i++){const a=i/6*TAU+k*0.5,d=k*22;c.save();c.rotate(a);c.translate(d,0);c.beginPath();c.moveTo(1.5,0);c.arc(0,0,R,-Math.PI/6+0.02,Math.PI/6-0.02);c.closePath();c.fillStyle=i%2?'#8f8774':'#9b927e';if(k>0.02){c.save();c.translate(1.5,2.5);c.fillStyle='rgba(20,12,16,.35)';c.fill();c.restore();c.fillStyle=i%2?'#8f8774':'#9b927e';}c.fill();c.strokeStyle='rgba(50,38,34,.75)';c.lineWidth=1;c.stroke();c.restore();}
    c.globalCompositeOperation='lighter';const p=0.5+0.5*Math.sin(t*2);c.strokeStyle=`rgba(255,52,78,${(0.35+0.4*p)*(1-k*0.6)})`;c.lineWidth=1.3;c.beginPath();c.arc(0,0,R+1.5,0,TAU);c.stroke();for(let i=0;i<8;i++){const a=i/8*TAU+t*0.1;glyph(c,Math.cos(a)*(R*0.68+k*30),Math.sin(a)*(R*0.68+k*30),5,i+140);}c.restore();}
}

// 7A.4 Montagem (roda no fim da geração da cidade, sem mexer no sorteio dela)
function caveBuild(W){CAVE.loops=caveContours();CAVE.path=null;caveColliders(W);W.height=CAVE.y+CAVE.h;const r=new RNG(909),P=caveW,L=CAVE.lights=[],add=e=>{W.add(e);return e;},K='Caverna do Colosso';
  const cr=(x,y,v,col='rubro',lr=120)=>{const q=P([x,y]),e=add(new CaveProp({kind:'crystal',x:q.x,y:q.y,r:9,h:26,shadow:'none',occludes:true,sprite:caveSpr.cristal(v,col),sx:q.x-24,sy:q.y-45,name:col==='rubro'?'Cristal rubro':'Cristal das águas',material:'vidro',mass:160,mobility:'fixo',resMul:1.6,inspect:{k:K,t:col==='rubro'?'Cristal rubro':'Cristal das águas',d:col==='rubro'?'Quente ao toque e cheio de energia presa. Se quebrar, explode em cima dos inimigos por perto.':'Frio e transparente. Quebrado, devolve energia e um pouco de vida.'}}));L.push({x:q.x,y:q.y-12,r:lr,col:CRYSTAL_COL[col][3],e,s:r.range(0,9)});};
  const st=(x,y,v)=>{const q=P([x,y]);add(new CaveProp({kind:'stalagmite',x:q.x,y:q.y,r:9,h:40,shadow:'none',occludes:true,sprite:caveSpr.estalagmite(v),sx:q.x-20,sy:q.y-64,name:'Estalagmite',material:'pedra',mass:1400,mobility:'fixo',inspect:{k:K,t:'Estalagmite',d:'Pedra que cresceu gota a gota durante milhares de anos.'}}));};
  const mu=(x,y,v)=>{const q=P([x,y]);add(new CaveProp({kind:'mushroom',x:q.x,y:q.y,r:5,h:4,solid:false,shadow:'none',sprite:caveSpr.cogumelo(v),sx:q.x-15,sy:q.y-20,name:'Cogumelos luminosos',material:'vegetacao',mass:1,mobility:'fixo'}));L.push({x:q.x,y:q.y-6,r:58,col:CRYSTAL_COL.ciano[3],s:r.range(0,9)});};
  const co=(x,y,h,broken,s)=>{const q=P([x,y]);add(new CaveProp({kind:'column',x:q.x,y:q.y,r:9,h,shadow:'none',occludes:true,sprite:makeSprite(24,h+14,c=>{Art.column(c,{r:9,h,broken,runes:true,seed:s});c.globalCompositeOperation='source-atop';c.fillStyle='rgba(38,18,44,.5)';c.fillRect(0,0,24,h+14);}),sx:q.x-12,sy:q.y-h-10,name:'Coluna do templo',material:'pedra',mass:h*80,mobility:'fixo',inspect:{k:K,t:'Coluna do templo',d:'As inscrições contam a mesma história várias vezes: “Não acorde o que segura a montanha.”'}}));};
  // entrada: penumbra azulada
  cr(128,1168,1,'ciano',105);cr(330,1252,2,'ciano',95);mu(160,1262,1);mu(300,1140,2);st(112,1222,1);st(318,1158,0);mu(430,1160,3);mu(520,1098,1);
  // sala 1: água e cogumelos, primeiros cristais rubros
  cr(600,1068,0,'ciano',110);cr(905,1202,3,'rubro',125);cr(770,1012,2,'rubro',115);mu(640,1210,2);mu(700,1236,1);mu(862,1040,3);st(676,1052,2);st(890,1088,1);st(790,1244,0);st(590,1130,1);
  // sala 2: templo começa a aparecer
  cr(1020,890,1,'rubro',125);cr(1362,968,2,'rubro',125);cr(1240,1040,0,'rubro',110);co(1105,860,54,true,71);co(1278,856,62,false,72);st(1050,1000,2);st(1340,880,1);
  // corredor e salão
  cr(1146,700,3,'rubro',90);cr(1234,640,1,'rubro',90);for(const[x,y,h,b,s]of[[930,300,66,false,81],[1450,300,70,false,82],[905,440,40,true,83],[1475,440,62,false,84],[1000,545,66,false,85],[1380,545,36,true,86]])co(x,y,h,b,s);
  cr(880,372,2,'rubro',130);cr(1500,372,1,'rubro',130);cr(985,232,0,'rubro',125);cr(1395,232,3,'rubro',125);cr(1070,590,1,'rubro',105);cr(1312,590,2,'rubro',105);
  let q=P(CAVE.colosso);CAVE.boss=add(new CaveColossus(q.x,q.y));L.push({x:q.x,y:q.y-120,r:210,col:'255,46,70',s:0,heart:true});q=P(CAVE.gate);CAVE.door=add(new CaveGate(q.x,q.y));
  q=P(CAVE.exit);CAVE.out=add(new CaveProp({kind:'caveExit',rect:{x:q.x-44,y:q.y-14,w:88,h:14},h:90,shadow:'none',sprite:caveSpr.saida(),sx:q.x-60,sy:q.y-98,name:'Escada para a superfície',material:'pedra',mass:9e5,mobility:'fixo',destructible:false,transmutable:false,inspect:{k:K,t:'Escada para a superfície',d:'A luz do dia desce pelos degraus.'}}));L.push({x:q.x,y:q.y-20,r:150,col:'255,214,160',s:3});
  const S=CAVE.rooms.salao,R=(k,n,kind)=>{const[x,y,rx,ry]=CAVE.rooms[k];W.regions.push({x:CAVE.x+x-rx,y:CAVE.y+y-ry,w:rx*2,h:ry*2,name:n,kind});};R('salao','Salão do Colosso','caveHall');W.regions.push({x:CAVE.x,y:CAVE.y,w:CAVE.w,h:CAVE.h,name:'Caverna do Colosso',kind:'cave'});
  const A=W.atmos.find(a=>a.kind==='ruins');CAVE.seal=new CaveDoor(A?A.cx:2198,(A?A.cy:1986)-2);W.entities.push(CAVE.seal);W.byId.set(CAVE.seal.id,CAVE.seal);W.inspectables.push(CAVE.seal);W.groundFx.push({b:CAVE.seal.b,draw:(c,t)=>CAVE.seal.floor(c,t)});
  CAVE.decor=null;}
{const MR=CityGenerator.prototype.makeRegions;CityGenerator.prototype.makeRegions=function(){const r=MR.call(this);caveBuild(this.w);return r;};}

// 7A.5 Pintura do chão e das paredes, em blocos
function caveDecor(){if(CAVE.decor)return CAVE.decor;const r=new RNG(5150),inside=(x,y,m=0)=>caveField(x-CAVE.x,y-CAVE.y)<-m,D={blot:[],peb:[],crack:[],vein:[],face:[],pool:[],bone:[]},rp=()=>[r.range(CAVE.x,CAVE.x+CAVE.w),r.range(CAVE.y,CAVE.y+CAVE.h)];
  for(let i=0;i<900;i++){const[x,y]=rp();if(inside(x,y,-20))D.blot.push([x,y,r.range(18,70),r.chance(0.5)]);}for(let i=0;i<5200;i++){const[x,y]=rp();if(inside(x,y,3))D.peb.push([x,y,r.range(0.6,2.6),r.next()]);}
  const walk=(x,y,n,s,j)=>{const P=[[x,y]];let a=r.next()*TAU;for(let k=0;k<n;k++){a+=r.range(-j,j);x+=Math.cos(a)*s;y+=Math.sin(a)*s*0.7;if(!inside(x,y,2))break;P.push([x,y]);}return P;};
  for(let i=0;i<520;i++){const[x,y]=rp();if(inside(x,y,8))D.crack.push(walk(x,y,r.int(3,6),r.range(6,12),0.7));}
  const H=caveW(CAVE.colosso);for(let i=0;i<34;i++)D.vein.push([walk(H.x+r.range(-110,110),H.y+r.range(6,30),r.int(8,20),13,0.45),1]);for(let i=0;i<46;i++){const[x,y]=rp();if(inside(x,y,10)&&y<CAVE.y+1080)D.vein.push([walk(x,y,r.int(3,7),11,0.5),0.6]);}
  for(const[x,y,a,b]of[[690,1150,52,22],[742,1186,34,15],[196,1230,30,12],[840,1120,26,11]]){const q=caveW([x,y]);D.pool.push([q.x,q.y,a,b]);}
  for(let i=0;i<26;i++){const[x,y]=rp();if(inside(x,y,16))D.bone.push([x,y,r.next()*TAU,r.range(0.7,1.2),r.int(0,2)]);}
  for(const L of CAVE.loops)for(let i=0;i<L.length;i++){const p=L[i],n=L[(i+1)%L.length],dx=n.x-p.x;if(Math.abs(dx)<1.5)continue;if(!inside(p.x,p.y+9))continue;D.face.push([p.x,p.y,r.next(),r.next(),r.next()]);}
  return CAVE.decor=D;}
function caveBakeJobs(R){const C=CONFIG.render.chunk,SZ=C+2,S=Platform.cel?1.6:1.5,D=caveDecor(),path=cavePath(),H=CAVE.wall,jobs=[];
  for(let y0=CAVE.y;y0<CAVE.y+CAVE.h;y0+=C)for(let x0=CAVE.x;x0<CAVE.x+CAVE.w;x0+=C){let any=false;for(let y=y0;y<=y0+C+H+8&&!any;y+=24)for(let x=x0;x<=x0+C;x+=24)if(caveField(x-CAVE.x,y-CAVE.y)<0){any=true;break;}if(!any)continue;
    jobs.push(()=>{const clip={x:x0-1,y:y0-1,w:SZ,h:SZ},cv=makeCanvas(SZ*S,SZ*S),c=cv.getContext('2d',{alpha:false}),near=(x,y,m)=>x>clip.x-m&&x<clip.x+SZ+m&&y>clip.y-m&&y<clip.y+SZ+m,T=q=>q.setTransform(S,0,0,S,-clip.x*S,-clip.y*S);
      c.fillStyle='#070409';c.fillRect(0,0,cv.width,cv.height);
      // paredes: o contorno do chão empilhado para cima, do topo escuro à base iluminada
      const fv=makeCanvas(SZ*S,SZ*S),f=fv.getContext('2d');for(let i=H;i>=1;i-=2){const u=1-i/H;f.setTransform(S,0,0,S,-clip.x*S,(-clip.y-i)*S);f.fillStyle=`rgb(${Math.round(24+48*u*u)},${Math.round(18+38*u*u)},${Math.round(30+42*u*u)})`;f.fill(path);}
      T(f);f.globalCompositeOperation='source-atop';for(const[x,y,a,b,e]of D.face){if(!near(x,y,70))continue;f.strokeStyle=a<0.55?`rgba(6,2,12,${0.25+0.35*b})`:`rgba(196,170,190,${0.05+0.09*b})`;f.lineWidth=0.8+2.2*e;f.beginPath();f.moveTo(x,y-H*(0.1+0.2*b));f.lineTo(x+(e-0.5)*5,y-H*(0.5+0.5*a));f.stroke();
        if(b>0.9){const h=y-H*(0.25+0.5*a);f.fillStyle='rgba(255,64,88,.9)';f.beginPath();f.moveTo(x,h-4);f.lineTo(x+2,h);f.lineTo(x,h+3);f.lineTo(x-2,h);f.fill();f.drawImage(glowSprite('255,40,70'),x-12,h-12,24,24);}else if(b<0.07){f.fillStyle='rgba(60,92,74,.5)';ell(f,x,y-H*0.9,9,4);f.fill();f.fillRect(x-1,y-H*0.9,1.2,8+a*10);}}
      f.setTransform(S,0,0,S,-clip.x*S,(-clip.y-H+1)*S);f.strokeStyle='rgba(150,120,146,.4)';f.lineWidth=2;f.stroke(path);c.drawImage(fv,0,0);
      // chão
      T(c);c.save();c.clip(path);c.fillStyle='#352c38';c.fillRect(clip.x,clip.y,SZ,SZ);for(const[x,y,r,l]of D.blot)if(near(x,y,80)){c.globalAlpha=0.16;c.drawImage(glowSprite(l?'122,100,120':'8,4,14'),x-r,y-r*0.7,r*2,r*1.4);}c.globalAlpha=1;caveFloorTemple(c,near);
      for(const[x,y,a,b]of D.pool)if(near(x,y,70)){c.fillStyle='rgba(8,4,12,.6)';ell(c,x,y,a+3,b+2);c.fill();const g=c.createLinearGradient(x,y-b,x,y+b);g.addColorStop(0,'#0e2e36');g.addColorStop(1,'#1f6a70');c.fillStyle=g;ell(c,x,y,a,b);c.fill();c.strokeStyle='rgba(160,255,240,.35)';c.lineWidth=1;c.beginPath();c.ellipse(x-a*0.1,y-b*0.15,a*0.7,b*0.55,0,3.4,5.6);c.stroke();}
      c.lineWidth=0.9;for(const P of D.crack){if(!near(P[0][0],P[0][1],80))continue;c.strokeStyle='rgba(8,3,12,.55)';c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
      for(const[x,y,s,k]of D.peb)if(near(x,y,4)){c.fillStyle='rgba(6,2,10,.4)';c.fillRect(x-s*0.4,y,s*1.6,s*0.8);c.fillStyle=k<0.5?'#4d424f':k<0.85?'#5d505d':'#2a222d';c.fillRect(x-s/2,y-s/2,s*1.2,s*0.9);}
      for(const[x,y,a,k,v]of D.bone)if(near(x,y,16)){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k*0.7);c.strokeStyle='#8d8274';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);if(v){c.moveTo(-4,4);c.lineTo(5,6);}c.stroke();if(v>1){c.fillStyle='#978c7e';c.beginPath();c.arc(10,1,3.4,0,TAU);c.fill();c.fillStyle='#120a10';c.fillRect(8.6,0,1.2,1.4);c.fillRect(10.8,0,1.2,1.4);}c.restore();}
      c.globalCompositeOperation='lighter';for(const[P,k]of D.vein){if(P.length<3||!near(P[0][0],P[0][1],240))continue;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=`rgba(190,16,40,${0.32*k})`;c.lineWidth=4;c.stroke();c.strokeStyle=`rgba(255,74,84,${0.75*k})`;c.lineWidth=1.1;c.stroke();}
      c.globalCompositeOperation='source-over';for(const[w,a]of[[46,0.2],[26,0.24],[10,0.3]]){c.strokeStyle=`rgba(4,1,8,${a})`;c.lineWidth=w;c.stroke(path);}c.restore();
      // luz dos cristais já pintada no chão e nas paredes
      c.globalCompositeOperation='lighter';for(const l of CAVE.lights)if(near(l.x,l.y,l.r)){c.globalAlpha=0.3;c.drawImage(glowSprite(l.col),l.x-l.r,l.y-l.r*0.75,l.r*2,l.r*1.5);}c.globalAlpha=1;c.globalCompositeOperation='source-over';
      // sombra das peças
      c.fillStyle='rgba(3,1,6,.4)';for(const e of CAVE.props||[])if(near(e.x,e.y,40)){ell(c,e.x+4,e.y+2,(e.r||10)*1.5,(e.r||10)*0.7);c.fill();}
      R.chunks.push({x:clip.x,y:clip.y,size:SZ,canvas:cv,cave:true});});}
  return jobs;}
// piso do templo: anéis de lajes no salão e a estrela do selo
function caveFloorTemple(c,near){const q=caveW([CAVE.rooms.salao[0],CAVE.rooms.salao[1]+20]);if(!near(q.x,q.y,420))return;c.save();c.translate(q.x,q.y);c.scale(1,0.66);const R=[60,112,166,222,280];
  for(let k=R.length-1;k>=0;k--){c.fillStyle=k%2?'rgba(96,80,98,.34)':'rgba(70,56,76,.42)';c.beginPath();c.arc(0,0,R[k],0,TAU);c.fill();}c.strokeStyle='rgba(8,3,14,.6)';c.lineWidth=1.8;for(const r of R){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();}
  for(let k=1;k<R.length;k++){const n=8+k*6;for(let i=0;i<n;i++){const a=(i+(k%2)*0.5)/n*TAU;c.beginPath();c.moveTo(Math.cos(a)*R[k-1],Math.sin(a)*R[k-1]);c.lineTo(Math.cos(a)*R[k],Math.sin(a)*R[k]);c.stroke();}}
  c.strokeStyle='rgba(176,20,42,.75)';c.lineWidth=2.4;c.beginPath();for(let i=0;i<=7;i++){const a=-Math.PI/2+i*3/7*TAU;c[i?'lineTo':'moveTo'](Math.cos(a)*104,Math.sin(a)*104);}c.stroke();c.lineWidth=1.6;for(let i=0;i<16;i++){const a=i/16*TAU;glyph(c,Math.cos(a)*139,Math.sin(a)*139,13,i+200);}c.restore();}
function caveFree(R){R.chunks=R.chunks.filter(q=>{if(!q.cave)return true;q.canvas.width=q.canvas.height=0;return false;});const Z=R._sc;if(Z){for(const K of Z.map.values())K.cv.width=K.cv.height=0;Z.map.clear();Z.px=0;}}
