/* ---------- 8RA. MIRA · ATMOSFERA MÍSTICA — PARTE A (ETAPA 15.5A) ----------
   Identidade visual da Magia do Caos sobre o motor de efeitos (8DA): energia nas mãos ancorada ao esqueleto nas 16 orientações,
   projéteis com núcleo, camadas translúcidas, filamentos, rastro irregular, fragmentos, fumaça e distorção, impactos completos,
   dissipação gradual, luz no chão e telecinese com envoltório progressivo, contornos vivos, partículas que reagem ao movimento,
   rastro de arremesso e dissipação ao soltar. Só visual: dano, alcance, custos, controles e limites não mudam.
   Paleta: Magia do Caos; com a Manifestação Sombria ativa, a energia usa a paleta do Darkhold. */

// 8RA.1 Paleta da Mira conforme a manifestação
function miraPal(o){const M=o&&o.abilities;return M&&M.dk&&M.dk.active?VFX_PAL.darkhold:VFX_PAL.caos;}
VFX.chaosPal=function(){const g=window.SWP,p=g&&g.player;return p&&p.def&&p.def.energy==='runica'?miraPal(p):VFX_PAL.caos;};
function projPal(p){const o=p.owner;return o&&o.def&&o.def.energy==='runica'?miraPal(o):VFX_PAL.caos;}

// 8RA.2 Impactos completos nas predefinições da Magia do Caos (clarão, onda, luz no chão, fumaça, brasas e fragmentos)
Object.assign(FX_PRESETS.cHit,{vfx:{pal:'caos',r:6,smoke:1,embers:3,frag:2,sd:0.26}});
Object.assign(FX_PRESETS.cHitBig,{vfx:{pal:'caos',r:9,smoke:2,embers:5,frag:4,rem:true}});
Object.assign(FX_PRESETS.cBurstSmall,{vfx:{pal:'caos',r:10,smoke:3,embers:5,frag:4}});
Object.assign(FX_PRESETS.cBurst,{vfx:{pal:'caos',r:15,smoke:5,embers:8,frag:7,rem:true,w:1.8}});
Object.assign(FX_PRESETS.cBloom,{vfx:{pal:'caos',r:18,smoke:7,embers:10,frag:9,rem:true,w:2.2}});
Object.assign(FX_PRESETS.cStreamHit,{vfx:{pal:'caos',r:4,embers:1.5,sd:0.2,dist:false}});

// 8RA.3 Energia nas mãos: intensidade proporcional ao poder em uso
miraHandEnergy=(function(F){return function(o){const E=F(o);let pw=0.75;const cb=o.combat,A=cb&&cb.action,M=o.abilities;
  if(A&&A.kind==='bolt')pw=Math.max(pw,A.def.hand===0?1.05:0.8);
  if(M){for(const r of M.runs)if(r.def.maos)pw=Math.max(pw,0.75+clamp((r.def.custo||8)/45,0,0.7)+(r.phase==='carregamento'?(r.charge||0)*0.3:0));
    const T=M.tk;if(T&&T.grip.length){let m=0;for(const en of T.grip)m+=tkMass(en.e);pw=Math.max(pw,0.8+clamp(Math.sqrt(m/T.lvl.mass)*0.6,0,0.6));}}
  E.pw=pw;return E;};})(miraHandEnergy);

// Filamentos nos dedos, energia circulando pelo punho, esferas instáveis, rastro do gesto, conexão entre as mãos.
// Ancorada ao antebraço (cotovelo → mão) da pose atual; atenuada quando a mão fica atrás do tronco.
drawHandEnergy=function(c,o,t){if(!o.lastPose)return;const E=miraHandEnergy(o),pal=miraPal(o),T=o._htr||(o._htr={l:[],r:[]}),q=VFX.q,pw=E.pw||0.8,A={};
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  for(const s of[-1,1]){const k=s<0?E.L:E.R,tr=s<0?T.l:T.r,h=VFX.anchor(o,s);if(!h)continue;A[s]=h;
    if(k>0.05){tr.push(h.x,h.y);if(tr.length>20)tr.splice(0,2);}else if(tr.length)tr.splice(0,2);
    const I=k*h.oc;if(tr.length>=6)VFX.ribbon(c,tr,{w:0.6+2*Math.max(I,0.2)*pw,col:pal.mid,a:0.55*Math.max(I,0.25),jit:0.5,t,seed:s});
    if(k<=0.05)continue;const x=h.x,y=h.y,dx=h.dx,dy=h.dy,nx=h.nx,ny=h.ny;
    VFX.glow(c,x,y,(2.6+k*4.2)*pw*(1+0.08*Math.sin(t*23+s)),pal.mid,(0.35+0.4*k)*h.oc);VFX.glow(c,x+dx*0.5,y+dy*0.5,1.2+k*1.6,pal.core,0.7*I);
    const rx=1.6+1.1*k*pw,ry=0.6;
    for(let j=0;j<2;j++){const a0=t*(7.5+j*2.7)*(j?-1:1)+s*1.3+j*3.1;let px=null,py=null;
      for(let i=0;i<=7;i++){const th=a0+i*0.27,cs=Math.cos(th),sn=Math.sin(th),X=h.wx+nx*cs*rx+dx*sn*ry,Y=h.wy+ny*cs*rx+dy*sn*ry;
        if(px!=null){c.strokeStyle=`rgba(${i>4?pal.spark:pal.hot},${(sn>0?0.85:0.35)*I})`;c.lineWidth=0.4;c.beginPath();c.moveTo(px,py);c.lineTo(X,Y);c.stroke();}px=X;py=Y;}}
    const nf=1+Math.round((1+3*k)*q),base=Math.atan2(dy,dx);
    for(let j=0;j<nf;j++){const f=nf>1?j/(nf-1)-0.5:0,ph=base+f*1.1+Math.sin(t*9+j*2.1+s)*0.28,L=(1.9+3.1*k)*pw*(0.7+0.3*Math.sin(t*13+j*1.7)),sx=x+dx*0.4,sy=y+dy*0.4,ex=sx+Math.cos(ph)*L,ey=sy+Math.sin(ph)*L,cu=Math.sin(t*15+j*1.7+s)*L*0.55,mx=(sx+ex)/2-Math.sin(ph)*cu,my=(sy+ey)/2+Math.cos(ph)*cu;
      c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(mx,my,ex,ey);c.strokeStyle=`rgba(${pal.mid},${0.3*I})`;c.lineWidth=1.1;c.stroke();c.strokeStyle=`rgba(${pal.spark},${0.75*I})`;c.lineWidth=0.32;c.stroke();}
    const ns=k>0.6?2:1;for(let j=0;j<ns;j++){const fl=0.7+0.3*Math.sin(t*37+j*5+s),d0=1.3+0.6*Math.sin(t*5+j*2),w0=Math.sin(t*11+j*3+s)*1.6*k,ox=x+dx*d0+nx*w0,oy=y+dy*d0+ny*w0,r=(0.45+0.5*k)*fl*pw;
      VFX.glow(c,ox,oy,r*3.4,pal.hot,0.8*I);c.fillStyle=`rgba(${pal.core},${0.85*I})`;c.beginPath();c.arc(ox,oy,r*0.55,0,TAU);c.fill();}}
  const a=A[-1],b=A[1];if(a&&b&&E.L>0.35&&E.R>0.35){const d=Math.hypot(a.x-b.x,a.y-b.y);if(d>1.5&&d<26){const k=Math.min(E.L,E.R)*Math.min(a.oc,b.oc);
    for(let j=0;j<2;j++)VFX.filament(c,a.x,a.y,b.x,b.y,{t,seed:j*2.3,amp:1+d*0.14,col:pal.mid,core:pal.spark,a:0.55*k,w:0.35,spd:12+j*4});}}
  c.restore();};
// Brasas saindo dos dedos (e fumaça escura com o Darkhold)
const _abUpd155=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd155.call(this,dt);const o=this.o;if(!(o.def&&o.def.energy==='runica')||!o.lastPose)return;
  const E=miraHandEnergy(o),fx=this.g.combat.fx,pal=miraPal(o);
  for(const s of[-1,1]){const k=s<0?E.L:E.R;if(k<0.2)continue;if(Math.random()<dt*9*k){const h=handSocket(o,s);VFX.embers(fx,h.x,h.y,h.z,pal,1,{spd:40,min:10,up0:8,up:30,grav:-20,life:0.8});}
    if(pal===VFX_PAL.darkhold&&Math.random()<dt*5*k){const h=handSocket(o,s);VFX.smoke(fx,h.x,h.y,h.z,pal,1,{size:0.45,a:0.55,spd:8});}}};

// 8RA.4 Projéteis da Magia do Caos
const _scrT=[];
drawChaosProjectiles=function(c,v,L){const vv=expand(v,40),t=performance.now()/1000;
  for(const p of L){if(!inRect(vv,p.x,p.y))continue;c.fillStyle='rgba(0,0,0,.18)';ell(c,p.x,p.y,p.radius*1.1,p.radius*0.55);c.fill();}
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  for(const p of L){if(!inRect(vv,p.x,p.y))continue;const T=p.trail,R=p.radius,D=p.def,y0=p.y-p.z,pal=projPal(p),sd=p._sd??(p._sd=Math.random()*50),orb=D.style==='chaosOrb',ang=Math.atan2(p.dy,p.dx);
    VFX.ground(c,p.x,p.y,R*8,pal.mid,0.2,p.z);
    if(T.length>2){const Q=_scrT;Q.length=0;for(let i=0;i<T.length;i+=2)Q.push(T[i],T[i+1]-p.z);Q.push(p.x,y0);
      VFX.ribbon(c,Q,{w:R*2.3,col:pal.mid,a:0.5,jit:R*0.5,t,seed:sd,so:true});
      for(const ph of[0,Math.PI]){c.beginPath();for(let i=0;i<T.length;i+=2){const k=i/T.length,w=Math.sin(i*0.9+t*26+ph+sd)*R*1.1*k,x=T[i]-p.dy*w,y=T[i+1]-p.z+p.dx*w;i?c.lineTo(x,y):c.moveTo(x,y);}c.lineTo(p.x,y0);
        if(ph){c.strokeStyle=`rgba(${pal.hot},.55)`;c.lineWidth=Math.max(0.4,R*0.35);c.stroke();}else{c.globalCompositeOperation='source-over';c.strokeStyle=`rgba(${pal.deep},.55)`;c.lineWidth=Math.max(0.5,R*0.5);c.stroke();c.globalCompositeOperation='lighter';}}
      const i0=((Q.length>>1)>>1)*2;c.beginPath();c.moveTo(Q[i0],Q[i0+1]);for(let i=i0+2;i<Q.length;i+=2)c.lineTo(Q[i],Q[i+1]);c.strokeStyle=`rgba(${pal.core},.4)`;c.lineWidth=Math.max(0.35,R*0.28);c.stroke();}
    VFX.glow(c,p.x,y0,R*(4.2+Math.sin(t*40+sd)*0.5),pal.mid,0.35);
    VFX.blob(c,p.x,y0,R*1.45,{n:orb?13:9,t,seed:sd,dx:p.dx,dy:p.dy,stretch:orb?0.12:0.5,col:pal.deep,a:0.55,so:true});
    VFX.blob(c,p.x,y0,R*1.0,{n:orb?11:7,t:t*1.3,seed:sd+3,dx:p.dx,dy:p.dy,stretch:orb?0.1:0.35,col:pal.mid,a:0.85,so:true});VFX.glow(c,p.x,y0,R*1.7,pal.hot,0.55);
    c.strokeStyle=`rgba(${pal.spark},.7)`;c.lineWidth=0.45;const nf=orb?4:2;for(let j=0;j<nf;j++){const a0=t*(orb?6:9)*(j%2?-1:1)+j*Math.PI*0.9+sd;c.beginPath();c.ellipse(p.x,y0,R*1.75,R*1.3,ang,a0,a0+1.3);c.stroke();}
    c.strokeStyle=`rgba(${pal.core},.55)`;c.lineWidth=0.35;for(let j=0;j<2;j++){const hs=Math.floor(t*18)+j*7+((sd*10)|0),a=hs*2.399,l=R*(1.3+fract(hs*0.618)*1.3),bx=Math.cos(a),by=Math.sin(a);
      c.beginPath();c.moveTo(p.x+bx*R*0.5,y0+by*R*0.5);c.lineTo(p.x+bx*l*0.55-by*R*0.35,y0+by*l*0.55+bx*R*0.35);c.lineTo(p.x+bx*l,y0+by*l);c.stroke();}
    if(orb){c.strokeStyle=`rgba(${pal.spark},.55)`;c.lineWidth=0.5;for(let j=0;j<2;j++){const a0=t*8+j*Math.PI;c.beginPath();for(let i=0;i<=10;i++){const u=i/10,rr=R*(0.25+u*0.75),aa=a0+u*3.2;i?c.lineTo(p.x+Math.cos(aa)*rr,y0+Math.sin(aa)*rr):c.moveTo(p.x+Math.cos(aa)*rr,y0+Math.sin(aa)*rr);}c.stroke();}}}
  c.restore();
  for(const p of L){if(!inRect(vv,p.x,p.y))continue;const R=p.radius,y0=p.y-p.z,pal=projPal(p),orb=p.def.style==='chaosOrb',pul=1+0.12*Math.sin(t*31+(p._sd||0)),st=orb?0.05:0.4;
    c.fillStyle=`rgba(${pal.core},.95)`;c.beginPath();c.ellipse(p.x,y0,R*0.5*pul*(1+st),R*0.5*pul,Math.atan2(p.dy,p.dx),0,TAU);c.fill();}};
// Fumaça residual e fragmentos soltos durante o voo
const _pUpd155=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){_pUpd155.call(this,dt);const fx=this.cs.fx;
  for(const p of this.list){const st=p.def.style;if(p.dead||(st!=='chaos'&&st!=='chaosOrb'))continue;const pal=projPal(p),orb=st==='chaosOrb';p._vs=(p._vs||0)+dt;p._vf=(p._vf||0)+dt;
    if(p._vs>(orb?0.05:0.08)){p._vs=0;VFX.smoke(fx,p.x,p.y,p.z,pal,orb?1:0.7,{size:0.35+p.radius*0.08,a:0.45,spd:6,life:0.7});}
    if(p._vf>(orb?0.04:0.07)){p._vf=0;VFX.frags(fx,p.x,p.y,p.z,pal,1,{dir:Math.atan2(-p.dy,-p.dx),cone:2.2,spd:30,up:20,grav:30,size:0.6,life:0.7});}}};
// Dissipação gradual: ao perder força o projétil se desfaz em faíscas e fumaça; o rastro esmaece em todos os finais
const _pEnd155=ProjectileSystem.prototype.end;ProjectileSystem.prototype.end=function(p,why){const ch=!p.dead&&(p.def.style==='chaos'||p.def.style==='chaosOrb');
  if(ch&&why==='fizzle'){p.dead=true;if(p.onEnd)p.onEnd(p,why);VFX.dissipate(this.cs.fx,p.x,p.y,p.z,p.radius*1.6,projPal(p),p.trail);return;}
  _pEnd155.call(this,p,why);if(ch&&p.trail&&p.trail.length>=6)VFX.timed(this.cs.fx,'trailfade',{x:p.x,y:p.y,z:p.z,T:p.trail.slice(-24),dur:0.25,pal:projPal(p),w:p.radius*1.8});};

// 8RA.5 Torrente e esfera em carga: luz no chão, fumaça na ponta, filamentos orgânicos das mãos até a esfera e distorção
{const DS=drawStream;drawStream=function(c,r,B,t){const pal=VFX.chaosPal(),dx=B.x1-B.x0,dy=B.y1-B.y0,W=B.w||1;c.save();c.globalCompositeOperation='lighter';
   for(let k=1;k<=3;k++)VFX.ground(c,B.x0+dx*k/3,B.y0+dy*k/3,12*W,pal.mid,0.22,B.z);c.restore();VFX.distort(c,B.x1,B.y1-B.z,9*W,0.05,0);DS(c,r,B,t);
   const g=window.SWP;if(g&&g.combat&&Math.random()<0.35*VFX.q){const fx=g.combat.fx;VFX.smoke(fx,B.x1,B.y1,B.z,pal,1,{size:0.6*W,a:0.5,spd:12});VFX.embers(fx,B.x1,B.y1,B.z,pal,1,{spd:80});}};}
{const DO=drawUnstableOrb;drawUnstableOrb=function(c,M,r,t,cam){const o=M.o,pal=miraPal(o),st=r.stage||orbStage(r.charge),N=r.def.niveisCarga[st-1],rad=N.raio*M.dom('mira_esfera','tamanho'),p=orbPoint(o);
   c.save();c.globalCompositeOperation='lighter';VFX.ground(c,o.x,o.y,rad*5,pal.mid,0.12+st*0.05,0);c.restore();VFX.distort(c,p.x,p.sy,rad*2.4,0.04+st*0.015,0);DO(c,M,r,t,cam);
   c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(const s of[-1,1]){const h=VFX.anchor(o,s);if(!h)continue;for(let j=0;j<2;j++)VFX.filament(c,h.x,h.y,p.x,p.sy,{t,seed:s*3+j*1.7,amp:1.2+st*0.5,col:pal.mid,core:pal.spark,a:0.5*h.oc,w:0.35,spd:11+j*3,so:true});}c.restore();};}

// 8RA.6 Telecinese: envoltório progressivo, contornos vivos, brilho conforme o esforço, aura discreta, partículas que reagem
// ao movimento, filamentos até a mão, rastro de arremesso e dissipação ao soltar. Cada alvo tem a própria manifestação.
VFX.TIMED_DRAW.tkrel=function(c,e,u,t){const ent=e.ent,x=ent&&!ent._removed?ent.x:e.x,gy=ent&&!ent._removed?ent.y:e.y,z=ent?(ent.z||0):e.z,k=1-u,P=e.pal,g=window.SWP,T=g&&g.abilities&&g.abilities.tk;
  if(T&&T.thrown.some(Th=>Th.e===ent))return;const ex=1+u*0.7;
  if(e.actor)VFX.helix(c,x,gy-z,e.hh,e.sz*1.05*ex,e.sz*0.45*ex,{prog:1,turns:1.6,spin:t*2.4+e.seed,col:P.hot,base:P.mid,a:0.55*k,w:0.55});
  else VFX.contour(c,x-e.hw*ex,gy-z-e.top*ex,x+e.hw*ex,gy-z+e.bot*ex,{prog:1-u*0.5,t,seed:e.seed,col:P.hot,base:P.mid,a:0.6*k,w:0.6});
  VFX.glow(c,x,gy-z-e.hh*0.5,e.sz*2*ex,P.mid,0.25*k);};
function tkShape(e){const actor=!!e.combat,hh=actor?24:(e.h||8),r=e.r||0,hw=actor?7:Math.max(4,(e.hw||r||4))+1.5,hd=actor?4:Math.max(2,(e.hd||r||3));return{actor,hh,hw,sz:actor?7:Math.max(5,hw),top:hh+hd*0.5+1.5,bot:hd*0.5+1.5};}
function tkHookRelease(M){if(M._vfx155)return;M._vfx155=1;M.bus.on('tk:solto',d=>{const e=d&&d.e;if(!e)return;const fx=M.g.combat.fx,S=tkShape(e),pal=miraPal(M.o);
  VFX.timed(fx,'tkrel',Object.assign({x:e.x,y:e.y,z:e.z||0,ent:e,pal,seed:(e.id||1)*1.37,dur:0.6},S));VFX.embers(fx,e.x,e.y,(e.z||0)+S.hh*0.5,pal,4,{spd:40,up0:10,up:40,grav:-15,life:1.2});VFX.smoke(fx,e.x,e.y,(e.z||0)+S.hh*0.4,pal,2,{size:0.6,a:0.5});});}
drawTK=function(c,g,t,lw){const M=g.abilities,T=M&&M.tk,o=M&&M.o,cs=g.combat,TR=g.training,dt=Math.min(0.1,g.frameDt||0.016);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  if(T){tkHookRelease(M);const pal=miraPal(o),h=VFX.anchor(o,1)||handSocket(o,1),h2=VFX.anchor(o,-1)||handSocket(o,-1);
    T.grip.forEach((en,idx)=>{const e=en.e,z=e.z||0,S=tkShape(e),hh=S.hh,sz=S.sz,sx=e.x,sy=e.y-z-hh*0.5,fr=en.mode==='freeze',sd=((e.id||idx+1)*1.37)%TAU;
      en._vk=Math.min(1,(en._vk||0)+dt*2.2);const vk=smooth01(en._vk);
      const mx=en._px==null?0:(e.x-en._px)/dt,my=en._py==null?0:(sy-en._py)/dt;en._px=e.x;en._py=sy;const mv=clamp(Math.hypot(mx,my)/180,0,1);en._mv=lerp(en._mv||0,mv,0.2);
      const ef=clamp(Math.sqrt(tkMass(e)/T.lvl.mass)*1.4,0,1),b=(0.5+0.3*ef+0.3*en._mv)*(1+0.12*Math.sin(t*(6+ef*8)+sd));
      VFX.ground(c,e.x,e.y,sz*3.2,pal.mid,0.2*b*vk,z*0.5);
      c.globalCompositeOperation='source-over';c.strokeStyle=`rgba(${pal.mid},${0.55*vk})`;c.lineWidth=lw*1.4;for(let j=0;j<2;j++){const a0=t*(1.6+j*0.7)*(j?-1:1)+sd;c.beginPath();c.ellipse(e.x,e.y,sz*0.95,sz*0.55,0,a0,a0+2.2);c.stroke();}c.globalCompositeOperation='lighter';
      VFX.glow(c,sx,sy,Math.max(sz,hh*0.5)*2.1,pal.mid,0.15*b*vk);
      if(S.actor)VFX.helix(c,e.x,e.y-z,hh,sz*1.05,sz*0.45,{prog:vk,turns:1.6,spin:t*(2.4+ef*2)+sd,col:pal.hot,base:pal.mid,a:0.6*Math.min(1,b),w:0.55});
      else VFX.contour(c,e.x-S.hw,e.y-z-S.top,e.x+S.hw,e.y-z+S.bot,{prog:vk,t,seed:sd*7,col:pal.hot,base:pal.mid,a:0.65*Math.min(1,b),w:0.6});
      if(fr){c.strokeStyle=`rgba(${pal.spark},.7)`;c.lineWidth=0.6;for(let k=0;k<3;k++){const yy=sy+(k-1)*hh*0.3;c.beginPath();c.ellipse(sx,yy,sz*0.8,sz*0.25,0,0,TAU);c.stroke();}}
      else if(en.mode!=='orbit'){const hs=idx%2&&T.grip.length>1?h2:h,hx=hs.x,hy=hs.y??hs.sy,n=2+(ef>0.5?1:0);
        for(let j=0;j<n;j++)VFX.filament(c,hx,hy,sx,sy,{t,seed:sd+j*2.1,amp:3+j*1.8+ef*2,col:pal.mid,core:j?pal.hot:pal.spark,a:(j?0.45:0.7)*Math.min(1,b)*vk,w:j?0.7:0.45,spd:6+j*2,so:true});}
      const lag=clamp(Math.hypot(mx,my)*0.04,0,6),la=Math.atan2(my,mx);for(let k=0;k<4;k++){const a=t*(2.5+ef)+k*TAU/4+sd,px=sx+Math.cos(a)*sz*1.25-Math.cos(la)*lag*(0.5+k*0.2),py=sy+Math.sin(a)*sz*0.5-Math.sin(la)*lag*(0.5+k*0.2);VFX.glow(c,px,py,1.6,pal.spark,0.75*vk);}
      if(en._mv>0.35&&Math.random()<dt*18*en._mv*VFX.q)VFX.embers(cs.fx,e.x+(Math.random()-0.5)*sz,e.y,z+hh*0.5,pal,1,{spd:30,up0:0,up:20,grav:-10,life:0.8});});
    // rastro do arremesso (mais intenso quando energizado) e esmaecimento quando o objeto para
    const seen=M._tkTr||(M._tkTr=new Set());
    for(const Th of T.thrown){const e=Th.e,S=tkShape(e),y=e.y-(e.z||0)-S.hh*0.5,tr=Th._tr||(Th._tr=[]);if(!Th.done&&Th.t<2.5){tr.push(e.x,y);if(tr.length>32)tr.splice(0,2);}seen.add(Th);
      if(tr.length>=12){const tt=tr.slice(0,tr.length-6);VFX.ribbon(c,tt,{w:S.sz*(Th.energized?1.1:0.7),col:pal.mid,a:Th.energized?0.55:0.32,jit:1,t,seed:S.sz,so:true});VFX.ribbon(c,tt,{w:0.8,col:Th.energized?pal.core:pal.hot,a:0.5});}}
    for(const Th of seen)if(!T.thrown.includes(Th)){seen.delete(Th);if(Th._tr&&Th._tr.length>=6)VFX.timed(cs.fx,'trailfade',{x:Th.e.x,y:Th.e.y,z:0,T:Th._tr.slice(),dur:0.35,pal,w:4});}
    for(const Th of T.thrown)if(Th.energized&&!Th.boom){const e=Th.e,s=12;c.globalAlpha=0.6;c.drawImage(glowSprite(pal.mid),e.x-s,e.y-(e.z||0)-6-s,s*2,s*2);c.globalAlpha=1;}
    for(const B of T.binds){const e=B.e,u=fract(t*1.5);for(let k=0;k<2;k++){const rr=(e.radius||6)+4-(fract(u+k/2))*4;c.strokeStyle=`rgba(255,90,110,${0.7})`;c.lineWidth=lw*1.6;ell(c,e.x,e.y,rr,rr*0.6);c.stroke();}}
    for(const r of M.runs)if(r.id==='mira_tk_esmagamento'&&r.e&&r.k){const e=r.e,cc=e.isStatic?ctrOf(e):e,R=(e.combat?14:Math.max(8,(e.r||Math.max(e.hw||4,e.hd||4))+4))*(1.6-r.k*0.6);
      for(let k=0;k<3;k++){const rr=R*(1-(fract(t*2+k/3))*0.5);c.strokeStyle=`rgba(255,80,100,${0.3+r.k*0.5})`;c.lineWidth=lw*(1+r.k*2);ell(c,cc.x,cc.y-(e.z||0)-6,rr,rr*0.7);c.stroke();}}
    if(T.precision&&T.grip.length){c.globalCompositeOperation='source-over';c.setLineDash([3*lw,3*lw]);c.strokeStyle='rgba(255,230,200,.8)';c.lineWidth=lw;for(const en of T.grip){const e=en.e;ell(c,e.x,e.y,12,7);c.stroke();}c.setLineDash([]);}}
  c.restore();
  if(TR&&TR.showAlt){c.save();c.font=`${Math.max(7,9*lw*2)}px "Segoe UI",system-ui,sans-serif`;c.fillStyle='#ffe9b0';c.strokeStyle='rgba(255,230,160,.7)';c.lineWidth=lw;c.setLineDash([2*lw,2*lw]);
    const L=cs.allActors().filter(a=>(a.z||0)>0.5).concat(g.physics.bodies.filter(b=>b.z>0.5));for(const e of L.slice(0,40)){c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x,e.y-e.z);c.stroke();c.fillText(`z ${e.z.toFixed(0)}`,e.x+4,e.y-e.z-2);}c.setLineDash([]);c.restore();}
  if(TR&&TR.showForces){c.save();c.lineWidth=lw*1.3;const arr=(x,y,vx,vy,col)=>{const l=Math.hypot(vx,vy);if(l<15)return;const k=Math.min(40,l*0.12)/l,ex=x+vx*k,ey=y+vy*k*0.6;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();const a=Math.atan2(ey-y,ex-x);c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-Math.cos(a-0.4)*4,ey-Math.sin(a-0.4)*4);c.moveTo(ex,ey);c.lineTo(ex-Math.cos(a+0.4)*4,ey-Math.sin(a+0.4)*4);c.stroke();};
    const p=g.player;for(const b of g.physics.bodies){if(Math.abs(b.x-p.x)>300||Math.abs(b.y-p.y)>220)continue;arr(b.x,b.y-b.z,b.vx,b.vy,'rgba(120,220,255,.9)');}
    for(const a of cs.allActors()){if(Math.abs(a.x-p.x)>300||Math.abs(a.y-p.y)>220||!a.kv)continue;arr(a.x,a.y-(a.z||0)-10,a.kv.x+(a.vx||0),a.kv.y+(a.vy||0),'rgba(255,200,120,.9)');}c.restore();}};
