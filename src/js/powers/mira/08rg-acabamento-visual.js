/* ---------- 8RG. ACABAMENTO VISUAL E SONORO (ETAPA 15.5C) ----------
   Só visual e sonoro; nenhuma mecânica muda.
   - Voo: aura que cresce com a velocidade, partículas se desprendendo, faixas de energia na aceleração, ondulação nas mudanças
     bruscas de direção e energia junto aos pés ao pairar (sem propulsão de foguete).
   - Escudos e barreiras: energia circulando pelas bordas, rachaduras luminosas conforme a resistência cai, partículas a cada impacto
     e dissipação gradual quando a defesa some.
   - Iluminação ambiental (XLIGHT): manifestações intensas iluminam o entorno com a cor da magia, projetam sombras temporárias nas
     pessoas próximas e os rituais importantes escurecem o ambiente de leve. Respeita a opção de iluminação (8ZA).
   - Sons de manifestação: cada habilidade executada ganha uma camada que identifica a forma — ressonância da Magia do Caos,
     sussurros abstratos do Darkhold, cristais e reverberação do Caos Absoluto, ruído dimensional nos poderes dimensionais — e
     cada forma tem uma atmosfera sonora discreta e espaçada. */

// 8RG.1 Iluminação ambiental e sombras temporárias
const XLIGHT={list:[],add(o){if(this.list.length>12)this.list.shift();this.list.push(Object.assign({t:0,dur:0.5,r:120,a:0.5,col:'255,60,80',dark:0,shadow:true},o));},
  update(dt){for(const L of this.list){L.t+=dt;if(L.follow){L.x=L.follow.x;L.y=L.follow.y;}}this.list=this.list.filter(L=>L.t<L.dur);},
  k(L){const u=L.t/L.dur;return L.hold?Math.min(1,L.t/0.2)*Math.min(1,(L.dur-L.t)/0.4):Math.sin(Math.min(1,u)*Math.PI)**0.6;}};
function drawXLight(c,g,v){const L=XLIGHT.list;if(!L.length)return;const gl=GFX.light;if(gl<=0.01)return;let dark=0;for(const q of L)dark=Math.max(dark,q.dark*XLIGHT.k(q));
  c.save();if(dark>0.01){c.fillStyle=`rgba(8,0,6,${0.3*dark*gl})`;c.fillRect(v.x,v.y,v.w,v.h);}
  for(const q of L){const k=XLIGHT.k(q)*q.a;if(k<=0.01)continue;
    if(q.shadow)for(const a of g.combat.allActors()){const d=Math.hypot(a.x-q.x,a.y-q.y);if(d<8||d>q.r||!inRect(v,a.x,a.y))continue;const n=norm(a.x-q.x,a.y-q.y),f=(1-d/q.r)*k*gl,len=10+18*(1-d/q.r);
      c.globalCompositeOperation='source-over';c.fillStyle=`rgba(0,0,0,${0.28*f})`;c.beginPath();c.ellipse(a.x+n.x*len*0.5,a.y+n.y*len*0.3,len*0.5,3,Math.atan2(n.y,n.x),0,TAU);c.fill();}
    c.globalCompositeOperation='lighter';VFX.ground(c,q.x,q.y,q.r,q.col,0.16*k);VFX.glow(c,q.x,q.y-12,q.r*0.3,q.col,0.1*k);}
  c.restore();}
const XL_COL={caos:'255,60,80',darkhold:'200,20,50',absoluto:'255,190,120'};
const xlCol=M=>M&&M._abs&&M._abs.active?XL_COL.absoluto:M&&M.dk&&M.dk.active?XL_COL.darkhold:XL_COL.caos;
// manifestações intensas acendem o entorno (o tamanho segue a habilidade); rituais escurecem enquanto se preparam
const XL_BIG={mira_liberacao:[260,0.8,0.9],mira_tempestade:[220,0.6,1.2],mira_erupcao:[180,0.6,0.7],mira_x_liberacao:[300,0.9,1],mira_x_tempestade:[240,0.6,9],mira_x_singularidade:[220,0.8,4],
  mira_x_julgamento:[260,0.7,3.2],mira_x_suprema:[520,1,1.6],mira_x_colunas:[200,0.6,1.5],mira_x_chuva:[200,0.5,3],mira_x_aniquilacao:[200,0.7,1],mira_absoluto:[220,0.8,1.2]};
const XL_RITUAL=['mira_ritual_foco','mira_hex_foco','mira_x_julgamento','mira_x_suprema','mira_dk_invocacao','mira_abs_ativar','mira_x_dominio','mira_x_reconstroi'];
{const UP=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){const r=UP.call(this,dt);if(this.o!==this.g.player)return r;XLIGHT.update(dt);
  for(const q of this.runs)if(XL_RITUAL.includes(q.id)&&(q.phase==='preparacao'||q.phase==='carregamento')&&!q._xl){q._xl=1;XLIGHT.add({x:this.o.x,y:this.o.y,follow:this.o,r:150,a:0.5,col:xlCol(this),dark:0.8,dur:Math.max(1,(q.def.preparo||q.def.carga||2)+0.3),hold:true});}
  xSoundAtmos(this,dt);return r;};}
{const EX=AbilityManager.prototype.execute;AbilityManager.prototype.execute=function(r){const out=EX.call(this,r);if(this.o===this.g.player&&r){const B=XL_BIG[r.id];
    if(B){const p=r.target&&r.target.x!=null&&!r.target.combat?r.target:this.o;XLIGHT.add({x:p.x,y:p.y,r:B[0],a:B[1],dur:B[2],col:xlCol(this),dark:B[2]>2?0.35:0});}
    xSoundLayer(this,r);}return out;};}
{const EXP=Mech.explosion;Mech.explosion=function(g,src,x,y,r,dmg,o={}){const Q=EXP.call(this,g,src,x,y,r,dmg,o);if(dmg>=25&&src&&src===g.player)XLIGHT.add({x,y,r:Math.min(260,r*2.4),a:Math.min(0.8,dmg/80),dur:0.45,col:xlCol(g.abilities)});return Q;};}
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){drawXLight(c,g,v);D0.call(this,c,g,v,cam,t);};}

// 8RG.2 Voo e levitação
{const DF=drawFlight;drawFlight=function(c,g,t,lw){DF(c,g,t,lw);const M=g.abilities,F=M&&M.fly;if(!F||!F.active)return;const o=M.o,cs=g.combat,sp=Math.hypot(o.vx||0,o.vy||0),k=clamp(sp/220,0,1),z=o.z||0,col=xlCol(M);
  c.save();c.globalCompositeOperation='lighter';VFX.glow(c,o.x,o.y-z-16,16+14*k,col,0.18+0.25*k);
  // ondulação ao mudar de direção bruscamente
  const ang=Math.atan2(o.vy||0,o.vx||0),S=F._arc||(F._arc={ang,t:0});S.t+=1/60;if(sp>70&&Math.abs(angDiff(ang,S.ang))>0.9&&S.t>0.25){S.t=0;F.rings.push({x:o.x,y:o.y-z*0,t:0,dur:0.45,r0:6,r1:26,col});}if(sp>40)S.ang=ang;
  // faixas de energia durante a aceleração
  const pv=S.sp||0;S.sp=sp;if(sp-pv>6&&sp>90){const n=norm(o.vx,o.vy);for(const s of[-1,1]){c.strokeStyle=`rgba(${col},${0.35*k})`;c.lineWidth=1;c.beginPath();c.moveTo(o.x-n.y*s*6,o.y-z-14+n.x*s*3);c.lineTo(o.x-n.x*34*k-n.y*s*9,o.y-z-14-n.y*20*k+n.x*s*5);c.stroke();}}
  // partículas se desprendendo e energia junto aos pés ao pairar
  if(arcEmit(o,'fly',0.07-0.04*k))VFX.embers(cs.fx,o.x+(Math.random()-0.5)*8,o.y,z+8+Math.random()*16,VFX_PAL.caos||XPAL,1+Math.round(2*k),{spd:10+30*k,up:10,grav:-10,life:0.8});
  if(sp<40&&z>2){ARC.ring(c,o.x,o.y,7+Math.sin(t*3),4.2,{col,a:0.4,rot:t*0.8,n:4,gs:1});}
  c.restore();};}

// 8RG.3 Escudos e barreiras: bordas vivas, rachaduras luminosas, partículas nos impactos e dissipação
function xCracks(c,x,y,R,k,seed,col){if(k>0.7)return;const r=new RNG(seed|0),n=k<0.35?6:3;c.strokeStyle=`rgba(${col},${0.8})`;c.lineWidth=0.5;for(let i=0;i<n;i++){let px=x+r.range(-R,R)*0.6,py=y+r.range(-R,R)*0.4;c.beginPath();c.moveTo(px,py);for(let s=0;s<3;s++){px+=r.range(-R,R)*0.2;py+=r.range(-R,R)*0.18;c.lineTo(px,py);}c.stroke();}}
VFX.TIMED_DRAW.arcFade=function(c,e,u,t){const k=1-u;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,150,170,${0.7*k})`;c.lineWidth=0.8;
  if(e.kind==='dome'){c.beginPath();c.ellipse(e.x,e.y-e.R*0.35,e.R*(1+u*0.2),e.R*0.95*(1+u*0.2),0,0,TAU);c.stroke();}else{c.beginPath();c.moveTo(e.x0,e.y0-u*10);c.lineTo(e.x1,e.y1-u*10);c.lineTo(e.x1,e.y1-34);c.lineTo(e.x0,e.y0-34);c.closePath();c.stroke();}c.restore();};
{const DW=drawWard;drawWard=function(c,g,t,lw){DW(c,g,t,lw);const M=g.abilities,W=M&&M.ward;if(!W)return;const o=M.o,cb=o.combat,oz=o.z||0,fx=g.combat.fx;c.save();c.globalCompositeOperation='lighter';
  // escudo: brilho correndo pela borda e rachaduras com pouca resistência
  if(cb.defending){const a=cb.guardYaw??o.facing,k=W.pool/W.shieldMax(),half=cb.guardArc||1.2;for(let j=0;j<2;j++){const u=fract(t*0.8+j*0.5),an=a-half*0.7+u*half*1.4;VFX.glow(c,o.x+Math.cos(an)*11,o.y+Math.sin(an)*11*0.6-14-oz,3,'255,200,210',0.7);}
    xCracks(c,o.x+Math.cos(a)*11,o.y+Math.sin(a)*11*0.6-20-oz,12,k,o.id,'255,235,240');}
  // cúpula: energia circulando nas bordas, rachaduras, dissipação ao desfazer
  const D=W.dome;if(D){const k=D.pool/D.max;for(let j=0;j<4;j++){const an=t*1.2+j*TAU/4;VFX.glow(c,D.x+Math.cos(an)*D.R,D.y+Math.sin(an)*D.R*0.6,3,'255,190,200',0.6);}xCracks(c,D.x,D.y-D.R*0.5,D.R,k,7,'255,230,235');W._arcDome={x:D.x,y:D.y,R:D.R};}
  else if(W._arcDome){const q=W._arcDome;W._arcDome=null;VFX.timed(fx,'arcFade',Object.assign({kind:'dome',z:0,dur:0.6},q));VFX.frags(fx,q.x,q.y,20,VFX_PAL.caos||XPAL,10,{spd:60,up:60});}
  // barreiras projetadas: luz correndo no topo, rachaduras por resistência, dissipação ao sumir
  const seen=W._arcWalls||(W._arcWalls=new Map()),now=new Set();
  for(const Wl of W.walls){now.add(Wl);const nx=Math.cos(Wl.ang),ny=Math.sin(Wl.ang),x0=Wl.x-nx*Wl.len/2,y0=Wl.y-ny*Wl.len/2,x1=Wl.x+nx*Wl.len/2,y1=Wl.y+ny*Wl.len/2,k=Wl.pool/Wl.max;seen.set(Wl,{x0,y0,x1,y1});
    const u=fract(t*0.6);VFX.glow(c,lerp(x0,x1,u),lerp(y0,y1,u)-34,3,'255,200,210',0.7);VFX.glow(c,lerp(x1,x0,u),lerp(y1,y0,u),2.4,'255,150,170',0.5);xCracks(c,Wl.x,Wl.y-17,Wl.len*0.5,k,Wl.x+Wl.y,'255,230,235');}
  for(const[Wl,q]of seen)if(!now.has(Wl)){seen.delete(Wl);VFX.timed(fx,'arcFade',Object.assign({kind:'wall',x:(q.x0+q.x1)/2,y:(q.y0+q.y1)/2,z:0,dur:0.6},q));VFX.frags(fx,(q.x0+q.x1)/2,(q.y0+q.y1)/2,17,VFX_PAL.caos||XPAL,8,{spd:50,up:50});}
  // partículas em cada novo impacto
  const nR=W.ripples.length;if(nR>(W._arcR||0)){const r=W.ripples[nR-1];if(r)VFX.embers(fx,r.x,r.y,r.z||10,VFX_PAL.caos||XPAL,4,{spd:60,up:40});}W._arcR=nR;
  c.restore();};}

// 8RG.4 Sons de manifestação e atmosfera sonora
Object.assign(SFX,{
  mfChaos:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:82,f1:70,dur:0.5,g:0.05*g,a:0.03});S.tone(o,t,{type:'triangle',f0:247,f1:240,dur:0.4,g:0.02*g,a:0.03});},
  mfDark:(S,o,t,g)=>{for(let i=0;i<5;i++){const f=600+Math.random()*1800;S.hiss(o,t+i*0.06+Math.random()*0.03,{dur:0.12,g:0.035*g,type:'bandpass',f,f1:f*(0.7+Math.random()*0.6)});}S.tone(o,t,{type:'sawtooth',f0:55,f1:48,dur:0.6,g:0.03*g,lp:300});},
  mfAbs:(S,o,t,g)=>{for(const[f,d]of[[1568,0],[2093,0.05],[2637,0.1]])S.tone(o,t+d,{type:'sine',f0:f,f1:f*1.002,dur:0.7,g:0.018*g,a:0.01});S.tone(o,t,{type:'sine',f0:65,f1:65,dur:0.8,g:0.05*g,a:0.05});},
  mfDim:(S,o,t,g)=>{S.hiss(o,t,{dur:0.5,g:0.05*g,type:'bandpass',f:300,f1:3000});S.tone(o,t,{type:'sine',f0:180,f1:60,dur:0.5,g:0.04*g});},
  amDark:(S,o,t,g)=>{for(let i=0;i<7;i++){const f=500+Math.random()*1500;S.hiss(o,t+i*0.11+Math.random()*0.05,{dur:0.16,g:0.018*g,type:'bandpass',f,f1:f*(0.8+Math.random()*0.4)});}},
  amAbs:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:55,f1:57,dur:2.2,g:0.035*g,a:0.6});S.tone(o,t+0.3,{type:'sine',f0:1760,f1:1764,dur:1.6,g:0.008*g,a:0.4});},
});
function xSoundLayer(M,r){const g=M.g,D=r.def||{},o=M.o;if(!D.id||D.oculta)return;const dim=D.categoria==='dimensional'||/portal|banim|possess|astral|dream/i.test(D.id);
  g.sfx.play(dim?'mfDim':M._abs&&M._abs.active?'mfAbs':M.dk&&M.dk.active?'mfDark':'mfChaos',o,0.7);}
function xSoundAtmos(M,dt){const g=M.g,o=M.o,on=M._abs&&M._abs.active?'amAbs':M.dk&&M.dk.active?'amDark':null;if(!on){M._amT=0;return;}M._amT=(M._amT||0)-dt;if(M._amT>0)return;M._amT=on==='amAbs'?7+Math.random()*4:6+Math.random()*6;g.sfx.play(on,o,0.8);}
