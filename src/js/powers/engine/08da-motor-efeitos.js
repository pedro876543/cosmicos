/* ---------- 8DA. MOTOR DE EFEITOS VISUAIS (ETAPA 15.5A) ----------
   Componentes reutilizáveis para todos os poderes: paletas por manifestação, partículas com reaproveitamento (fumaça, brasas,
   fragmentos), rastros, filamentos, envoltórios em hélice e contorno, auras, ondas expansivas, distorção localizada, luz no chão,
   impactos, dissipação e ancoragem corporal (mãos, punhos e antebraços nas 16 orientações).
   Cada habilidade usa os mesmos componentes com configurações próprias; a Nara poderá usá-los com a paleta psíquica.
   Orçamento automático: se o jogo cair abaixo de ~40 quadros por segundo, a densidade dos efeitos diminui (VFX.q) e as
   distorções são desligadas; volta ao normal quando o desempenho se recupera. */

// 8DA.1 Paletas (núcleo, quente, médio, profundo, escuro, fumaça, faísca)
const VFX_PAL={
  caos:{core:'255,236,238',hot:'255,120,142',mid:'237,37,78',deep:'165,12,48',dark:'81,9,29',smoke:'64,10,24',spark:'255,211,218'},
  darkhold:{core:'255,200,210',hot:'217,76,100',mid:'169,29,61',deep:'101,13,40',dark:'46,16,37',smoke:'16,9,15',spark:'217,76,100'},
  absoluto:{core:'255,241,221',hot:'247,199,128',mid:'255,77,105',deep:'206,23,68',dark:'121,12,49',smoke:'121,12,49',spark:'255,241,221'},
  psiquica:{core:'250,240,255',hot:'226,180,255',mid:'176,110,255',deep:'120,60,210',dark:'50,20,90',smoke:'40,20,70',spark:'240,220,255'},
};

// 8DA.2 Sprites em cache (fumaça com três formatos; brilho usa glowSprite)
const SMOKE_CACHE=new Map();
function smokeSprite(col,v){const key=col+'|'+v;let s=SMOKE_CACHE.get(key);if(s)return s;const cv=makeCanvas(64,64),c=cv.getContext('2d'),r=new RNG(91+v*17);
  for(let i=0;i<7;i++){const x=32+r.range(-11,11),y=32+r.range(-11,11),rr=r.range(9,19),g=c.createRadialGradient(x,y,0,x,y,rr);
    g.addColorStop(0,`rgba(${col},.34)`);g.addColorStop(0.6,`rgba(${col},.14)`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,64,64);}
  SMOKE_CACHE.set(key,cv);return cv;}

// 8DA.3 Núcleo do motor
const VFX={
  q:1,dMax:1,_dN:0,_ema:0,_last:0,lockQ:null,
  pal(k){return VFX_PAL[k]||VFX_PAL.caos;},
  chaosPal(){return VFX_PAL.caos;}, // substituída pela Mira (Darkhold troca a paleta)
  // Orçamento pelo intervalo real entre quadros
  tune(){const now=performance.now(),dt=this._last?Math.min(0.25,(now-this._last)/1000):0;this._last=now;this._dN=0;if(this.lockQ!=null){this.q=this.lockQ;return;}if(!(dt>0))return;
    this._ema=this._ema?this._ema*0.94+dt*0.06:dt;const fps=1/this._ema;if(fps<40)this.q=Math.max(0.35,this.q-dt*0.3);else if(fps>52)this.q=Math.min(1,this.q+dt*0.12);},
  n(base){const v=base*this.q,i=Math.floor(v);return i+(Math.random()<v-i?1:0);},
  // Projeção 3D → tela usada pelo esqueleto (profundidade encurtada pelo fator FS)
  proj(P,V){return{x:V.x,y:P.root.y+(V.y-P.root.y)*FS-V.z};},
  // Ancoragem: mão, punho, cotovelo, direção do antebraço na tela e oclusão (mão atrás do tronco)
  anchor(o,side){const P=o.lastPose;if(!P)return null;const arm=P.arms[side<0?0:1];if(!arm)return null;const H=this.proj(P,arm.Hd),E=this.proj(P,arm.E);
    let dx=H.x-E.x,dy=H.y-E.y,l=Math.hypot(dx,dy);if(l<0.3){dx=0;dy=1;l=1;}dx/=l;dy/=l;const C=P.C,bz=Math.abs(arm.Hd.x-C.x);
    const oc=1-0.7*clamp((C.y-0.8-arm.Hd.y)/2.5,0,1)*clamp((5.5-bz)/2,0,1);
    return{x:H.x,y:H.y,ex:E.x,ey:E.y,dx,dy,nx:-dy,ny:dx,wx:H.x-dx*1.5,wy:H.y-dy*1.5,oc,z:arm.Hd.z,gy:P.root.y+(arm.Hd.y-P.root.y)*FS};},
  // ---- desenho imediato ----
  glow(c,x,y,s,col,a){if(a<=0.01||s<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(glowSprite(col),x-s,y-s,s*2,s*2);c.globalAlpha=1;},
  // Luz no chão (achatada), com queda pela altura da fonte
  ground(c,x,y,r,col,a,z=0){const k=a*clamp(1-z/70,0,1);if(k<=0.01)return;c.globalAlpha=k;c.drawImage(glowSprite(col),x-r,y-r*0.45,r*2,r*0.9);c.globalAlpha=1;},
  // Filamento orgânico entre dois pontos (pontas presas, ondulação procedural); camada externa larga e núcleo fino
  filament(c,x0,y0,x1,y1,o){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,n=o.seg||Math.max(5,Math.min(16,Math.ceil(L/5))),t=o.t||0,sd=o.seed||0,amp=o.amp??L*0.12,
      f1=o.f1||2.2,f2=o.f2||5.3,sp=o.spd||9;c.beginPath();
    for(let i=0;i<=n;i++){const u=i/n,env=Math.pow(Math.sin(u*Math.PI),0.8),off=(Math.sin(u*f1*Math.PI+t*sp+sd)*0.65+Math.sin(u*f2*Math.PI-t*sp*1.6+sd*1.7)*0.35)*amp*env;
      const x=x0+dx*u+nx*off,y=y0+dy*u+ny*off;i?c.lineTo(x,y):c.moveTo(x,y);}
    const a=o.a??0.7;if(o.outer!==false){const g0=c.globalCompositeOperation;if(o.so)c.globalCompositeOperation='source-over';c.strokeStyle=`rgba(${o.col},${a*(o.so?0.45:0.32)})`;c.lineWidth=(o.w||0.6)*(o.so?2.2:3.2);c.stroke();c.globalCompositeOperation=g0;}
    c.strokeStyle=`rgba(${o.core||o.col},${a})`;c.lineWidth=o.w||0.6;c.stroke();},
  // Rastro afinado a partir de uma lista [x,y,x,y...] (mais antigo primeiro), com ondulação opcional
  ribbon(c,T,o){const m=T.length>>1;if(m<2)return;const w=o.w||2,a=o.a??0.5,jit=o.jit||0,t=o.t||0,sd=o.seed||0,g0=c.globalCompositeOperation,B=o.bands||4;if(o.so)c.globalCompositeOperation='source-over';
    // desenhado em faixas (poucos traços por rastro): cada faixa mais larga e mais opaca que a anterior
    let px=T[0],py=T[1],b=0;c.beginPath();c.moveTo(px,py);
    for(let i=1;i<m;i++){const k=i/(m-1);let x=T[i*2],y=T[i*2+1];if(jit){const j=Math.sin(i*1.9+t*21+sd)*jit*(1-k*0.6),ddx=x-px,ddy=y-py,l=Math.hypot(ddx,ddy)||1;x+=-ddy/l*j;y+=ddx/l*j;}
      c.lineTo(x,y);px=x;py=y;const nb=Math.min(B-1,Math.floor(k*B*0.999));if(nb!==b||i===m-1){const kk=(b+1)/B;c.strokeStyle=`rgba(${o.col},${a*kk})`;c.lineWidth=Math.max(0.3,w*(0.25+0.75*kk));c.stroke();b=nb;c.beginPath();c.moveTo(x,y);}}
    c.globalCompositeOperation=g0;},
  // Hélice em volta de um cilindro vertical (personagens): metade da frente mais clara; prog revela de baixo para cima
  helix(c,cx,by,h,rx,ry,o){if(o.base&&!o._b){const g0=c.globalCompositeOperation;c.globalCompositeOperation='source-over';this.helix(c,cx,by,h,rx,ry,Object.assign({},o,{_b:1,col:o.base,a:(o.a??0.6)*0.7,w:(o.w||0.6)*2}));c.globalCompositeOperation=g0;}
    const prog=clamp(o.prog??1,0,1);if(prog<=0.01)return;const tu=o.turns||1.6,n=Math.max(8,Math.round(22*prog)),sp=o.spin||0,a=o.a??0.6,col=o.col,w=o.w||0.6;
    for(const ph of o.phases||[0,Math.PI]){let px=null,py=null;for(let i=0;i<=n;i++){const s=i/n*prog,th=s*tu*TAU+sp+ph+(o.seed||0),sn=Math.sin(th),wob=1+0.12*Math.sin(s*9+sp*2),x=cx+Math.cos(th)*rx*wob,y=by-s*h+sn*ry*wob;
      if(px!=null){const fr=sn>0?1:0.35;c.strokeStyle=`rgba(${col},${a*fr*(0.4+0.6*Math.sin(s*Math.PI))})`;c.lineWidth=w*(sn>0?1:0.7);c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke();}px=x;py=y;}}},
  // Contorno vivo em volta de uma silhueta (caixa arredondada x0..x1, y0..y1); a energia corre pela borda; prog revela por dois lados
  contour(c,x0,y0,x1,y1,o){if(o.base&&!o._b){const g0=c.globalCompositeOperation;c.globalCompositeOperation='source-over';this.contour(c,x0,y0,x1,y1,Object.assign({},o,{_b:1,col:o.base,a:(o.a??0.6)*0.7,w:(o.w||0.6)*2.2}));c.globalCompositeOperation=g0;}
    const prog=clamp(o.prog??1,0,1);if(prog<=0.01)return;const N=o.n||28,t=o.t||0,sd=o.seed||0,a=o.a??0.6,cx=(x0+x1)/2,cy=(y0+y1)/2,hw=(x1-x0)/2,hh=(y1-y0)/2,col=o.col,w=o.w||0.6;
    const pt=i=>{const th=i/N*TAU,cs=Math.cos(th),sn=Math.sin(th),sq=0.35,x=Math.sign(cs)*Math.pow(Math.abs(cs),sq),y=Math.sign(sn)*Math.pow(Math.abs(sn),sq),nz=1+0.07*Math.sin(th*5+t*6+sd)+0.05*Math.sin(th*9-t*9+sd*2);return[cx+x*hw*nz,cy+y*hh*nz];};
    const half=Math.ceil(N*prog/2),st=Math.floor(fract(sd*0.13)*N);
    for(const dir of[1,-1]){let p=pt(st);for(let j=1;j<=half;j++){const i=st+dir*j,q=pt(((i%N)+N)%N),fl=0.55+0.45*Math.sin(j*0.9-t*8*dir+sd);
      c.strokeStyle=`rgba(${col},${a*fl})`;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();p=q;}}},
  // Bolha de energia com borda irregular suave (sem tremor aleatório), esticada na direção do movimento
  blob(c,x,y,R,o){const n=o.n||10,t=o.t||0,sd=o.seed||0,dx=o.dx||0,dy=o.dy||0,st=o.stretch||0;c.beginPath();
    for(let k=0;k<=n;k++){const a=k/n*TAU,rr=R*(1+0.2*Math.sin(a*3+t*11+sd)+0.12*Math.sin(a*5-t*17+sd*2));let ex=Math.cos(a)*rr,ey=Math.sin(a)*rr;
      if(st){const al=ex*dx+ey*dy;ex+=dx*al*st;ey+=dy*al*st;}k?c.lineTo(x+ex,y+ey):c.moveTo(x+ex,y+ey);}c.closePath();c.fillStyle=`rgba(${o.col},${o.a??0.6})`;if(o.so){const g0=c.globalCompositeOperation;c.globalCompositeOperation='source-over';c.fill();c.globalCompositeOperation=g0;}else c.fill();},
  // Distorção localizada: copia e amplia levemente a imagem já desenhada (lente) ou só um anel (onda); limitada por quadro
  distort(c,x,y,r,k,ring){if(this._dN>=this.dMax||this.q<0.85||r<=0)return;const m=c.getTransform(),sx=m.a*x+m.e,sy=m.d*y+m.f,R=r*m.a,cv=c.canvas;
    if(R<5||R>420||sx+R<0||sy+R<0||sx-R>cv.width||sy-R>cv.height)return;this._dN++;
    c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.ellipse(sx,sy,R,R*0.72,0,0,TAU);if(ring){const ir=R*(1-ring);c.ellipse(sx,sy,ir,ir*0.72,0,0,TAU);c.clip('evenodd');}else c.clip();
    const s=1+k;c.globalAlpha=0.6;try{c.drawImage(cv,sx-R,sy-R,R*2,R*2,sx-R*s,sy-R*s,R*2*s,R*2*s);}catch(e){}c.restore();},
  // ---- partículas próprias (reaproveitadas) e efeitos temporizados, guardados no FxSystem ----
  emit(fx,kind,x,y,z,o){const L=fx.vp||(fx.vp=[]),pool=fx.vpool||(fx.vpool=[]);if(L.length>=Math.round(300*this.q))return null;const p=pool.pop()||{};
    p.k=kind;p.x=x;p.y=y;p.z=z;p.vx=o.vx||0;p.vy=o.vy||0;p.vz=o.vz||0;p.age=0;p.dur=o.dur||0.6;p.size=o.size||2;p.grow=o.grow||0;p.col=o.col||'255,60,80';p.a=o.a??1;
    p.rot=o.rot||Math.random()*TAU;p.spin=o.spin||0;p.drag=o.drag??2;p.grav=o.grav??0;p.add=o.add??(kind!=='puff');p.v=(Math.random()*3)|0;L.push(p);return p;},
  timed(fx,kind,o){const L=fx.vt||(fx.vt=[]);if(L.length>=Math.round(90*this.q)+10)L.shift();o.kind=kind;o.age=0;L.push(o);return o;},
  // Nuvem de fumaça, brasas e fragmentos em volta de um ponto
  smoke(fx,x,y,z,pal,n,o={}){const r=fx.rng;for(let i=0,m=this.n(n);i<m;i++){const a=r.next()*TAU,s=r.range(4,o.spd||16);
    this.emit(fx,'puff',x+Math.cos(a)*(o.spread||2),y+Math.sin(a)*(o.spread||2)*0.6,z+r.range(0,4),{vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.6,vz:r.range(4,14),dur:r.range(0.6,1.2)*(o.life||1),size:r.range(3,6)*(o.size||1),grow:r.range(5,10)*(o.size||1),col:pal.smoke,a:o.a??0.75,drag:1.4,grav:-6});}},
  embers(fx,x,y,z,pal,n,o={}){const r=fx.rng;for(let i=0,m=this.n(n);i<m;i++){const a=o.dir!=null?o.dir+(r.next()-0.5)*(o.cone||2):r.next()*TAU,s=r.range(o.min||30,o.spd||110);
    this.emit(fx,'ember',x,y,z,{vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.65,vz:r.range(o.up0??10,o.up||70),dur:r.range(0.25,0.6)*(o.life||1),size:r.range(0.6,1.3),col:r.next()<0.5?pal.hot:pal.spark,drag:3,grav:o.grav??140});}},
  frags(fx,x,y,z,pal,n,o={}){const r=fx.rng;for(let i=0,m=this.n(n);i<m;i++){const a=o.dir!=null?o.dir+(r.next()-0.5)*(o.cone||2.4):r.next()*TAU,s=r.range(20,o.spd||90);
    this.emit(fx,'frag',x,y,z,{vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.65,vz:r.range(0,o.up||50),dur:r.range(0.3,0.7)*(o.life||1),size:r.range(0.8,1.8)*(o.size||1),col:r.next()<0.6?pal.mid:pal.deep,spin:r.range(-14,14),drag:2.5,grav:o.grav??90});}},
  // Impacto completo: clarão, onda com distorção, luz no chão, fumaça, brasas e fragmentos (escala pela força)
  impact(fx,x,y,z,cfg,k=1,o={}){const pal=cfg.pal==='caos'?this.chaosPal():this.pal(cfg.pal),R=(cfg.r||10)*k;
    this.timed(fx,'flash',{x,y,z,r:R*0.9,dur:0.14,pal});this.timed(fx,'shock',{x,y,z,r:R*2.1,dur:cfg.sd||0.34,pal,w:cfg.w||1.2,dist:cfg.dist??(R>=12)});
    this.timed(fx,'glight',{x,y,z,r:R*3.2,dur:0.32,col:pal.mid,a:0.42});
    if(cfg.smoke)this.smoke(fx,x,y,z,pal,cfg.smoke*k,{spread:R*0.3,size:0.6+k*0.3});
    if(cfg.embers)this.embers(fx,x,y,z,pal,cfg.embers*k,{dir:o.dir});if(cfg.frag)this.frags(fx,x,y,z,pal,cfg.frag*k,{dir:o.dir});
    if(cfg.rem)this.timed(fx,'remnant',{x,y,z,r:R*0.35,dur:0.4,pal});},
  // Dissipação gradual de uma manifestação (núcleo que encolhe com faíscas, fumaça e o rastro esmaecendo)
  dissipate(fx,x,y,z,R,pal,trail){this.timed(fx,'remnant',{x,y,z,r:R,dur:0.38,pal});this.smoke(fx,x,y,z,pal,2,{size:0.5+R*0.1,a:0.6});this.embers(fx,x,y,z,pal,3,{spd:50,up:30,grav:40});
    if(trail&&trail.length>=6)this.timed(fx,'trailfade',{x,y,z,T:trail.slice(-24),dur:0.3,pal,w:R*1.6});},
  // ---- atualização e desenho dos efeitos do motor ----
  update(fx,dt){const L=fx.vp;if(L&&L.length){let w=0;for(let i=0;i<L.length;i++){const p=L[i];p.age+=dt;if(p.age>=p.dur){fx.vpool.push(p);continue;}const k=Math.exp(-p.drag*dt);
      p.vx*=k;p.vy*=k;p.vz-=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<0){p.z=0;p.vz*=-0.25;p.vx*=0.5;p.vy*=0.5;}p.size+=p.grow*dt;p.rot+=p.spin*dt;L[w++]=p;}L.length=w;}
    const T=fx.vt;if(T&&T.length){let w=0;for(let i=0;i<T.length;i++){const e=T[i];e.age+=dt;if(e.age<e.dur)T[w++]=e;}T.length=w;}},
  drawUnder(c,fx,v){const L=fx.vp,T=fx.vt,vv=expand(v,50);
    if(T&&T.length){c.save();c.globalCompositeOperation='lighter';for(const e of T){if(e.kind!=='glight'||!inRect(vv,e.x,e.y))continue;const u=e.age/e.dur;this.ground(c,e.x,e.y,e.r*(0.7+0.3*u),e.col,e.a*(1-u),e.z);}c.restore();}
    if(L&&L.length){for(const p of L){if(p.k!=='puff'||!inRect(vv,p.x,p.y))continue;const u=p.age/p.dur,al=p.a*(u<0.15?u/0.15:1-(u-0.15)/0.85),s=p.size;if(al<=0.01)continue;
      c.globalAlpha=al;c.drawImage(smokeSprite(p.col,p.v),p.x-s,p.y-p.z-s,s*2,s*2);}c.globalAlpha=1;}},
  drawOver(c,fx,v){const L=fx.vp,T=fx.vt,vv=expand(v,50),t=performance.now()/1000;
    if(T&&T.length){for(const e of T){if(e.kind!=='shock'||!e.dist||!inRect(vv,e.x,e.y))continue;const u=e.age/e.dur;if(u>0.75)continue;this.distort(c,e.x,e.y-e.z,e.r*(0.3+0.7*smooth01(u)),0.07*(1-u),0.35);}}
    // fragmentos em cor sólida (continuam vermelhos sobre fundos claros), com um brilho pequeno por cima
    if(L&&L.length)for(const p of L){if(p.k!=='frag'||!inRect(vv,p.x,p.y))continue;const u=1-p.age/p.dur,y=p.y-p.z,s=p.size,a=p.rot;c.fillStyle=`rgba(${p.col},${u*0.9})`;
      c.beginPath();c.moveTo(p.x+Math.cos(a)*s*1.4,y+Math.sin(a)*s*1.4);c.lineTo(p.x+Math.cos(a+2.4)*s*0.7,y+Math.sin(a+2.4)*s*0.7);c.lineTo(p.x+Math.cos(a+3.9)*s*0.8,y+Math.sin(a+3.9)*s*0.8);c.closePath();c.fill();}
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
    if(L&&L.length)for(const p of L){if(p.k==='puff'||!inRect(vv,p.x,p.y))continue;const u=1-p.age/p.dur,y=p.y-p.z;
      if(p.k==='ember'){this.glow(c,p.x,y,p.size*2.6,p.col,u*0.8);const sp=Math.hypot(p.vx,p.vy-p.vz)*0.025;if(sp>0.3){c.strokeStyle=`rgba(${p.col},${u})`;c.lineWidth=p.size*0.6;c.beginPath();c.moveTo(p.x,y);c.lineTo(p.x-p.vx*0.025,y-(p.vy-p.vz)*0.025);c.stroke();}}
      else if(p.k==='frag')this.glow(c,p.x,y,p.size*1.6,p.col,u*0.35);
      else if(p.k==='mote')this.glow(c,p.x,y,p.size*2,p.col,u*0.7);}
    if(T&&T.length)for(const e of T){if(!inRect(vv,e.x,e.y))continue;const u=e.age/e.dur,y=e.y-e.z,P=e.pal;
      if(e.kind==='flash'){const s=e.r*(0.6+0.8*smooth01(u));this.glow(c,e.x,y,s*2.2,P.mid,(1-u)*0.9);this.glow(c,e.x,y,s,P.core,(1-u));}
      else if(e.kind==='shock'){const rad=e.r*(0.25+0.75*smooth01(u)),al=(1-u);c.globalCompositeOperation='source-over';c.strokeStyle=`rgba(${P.mid},${al*0.55})`;c.lineWidth=e.w*1.8*(1-u*0.6);c.beginPath();c.ellipse(e.x,y,rad,rad*0.6,0,0,TAU);c.stroke();
        c.strokeStyle=`rgba(${P.deep},${al*0.22})`;c.lineWidth=e.w*3*(1-u*0.5);c.beginPath();c.ellipse(e.x,y,rad*0.84,rad*0.84*0.6,0,0,TAU);c.stroke();c.globalCompositeOperation='lighter';
        c.strokeStyle=`rgba(${P.hot},${al*0.5})`;c.lineWidth=e.w*0.45;c.beginPath();c.ellipse(e.x,y,rad,rad*0.6,0,0,TAU);c.stroke();
        c.strokeStyle=`rgba(${P.spark},${al*0.6})`;c.lineWidth=e.w*0.5;for(let j=0;j<5;j++){const a=j*1.257+e.x*0.1,ra=rad*(1.02+0.06*Math.sin(j*3+t*20));c.beginPath();c.ellipse(e.x,y,ra,ra*0.6,0,a,a+0.5);c.stroke();}}
      else if(e.kind==='remnant'){const k=1-smooth01(u),s=e.r*(0.4+0.6*k);this.glow(c,e.x,y,s*4,P.mid,k*0.7);this.glow(c,e.x,y,s*1.5,P.core,k*0.9);
        c.strokeStyle=`rgba(${P.spark},${k*0.7})`;c.lineWidth=0.45;for(let j=0;j<3;j++){const a=((t*23+j*7.3)|0)*2.39+j,l=s*(1.2+fract(a)*1.4);c.beginPath();c.moveTo(e.x,y);c.lineTo(e.x+Math.cos(a)*l*0.5+Math.sin(a*3)*0.6,y+Math.sin(a)*l*0.5);c.lineTo(e.x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();}}
      else if(e.kind==='trailfade'){const k=1-u,T2=e.T,m=T2.length;const Q=new Array(m);for(let i=0;i<m;i+=2){Q[i]=T2[i];Q[i+1]=T2[i+1]-e.z;}this.ribbon(c,Q,{w:e.w*k,col:P.mid,a:0.4*k});}
      else if(this.TIMED_DRAW[e.kind])this.TIMED_DRAW[e.kind](c,e,u,t);}
    c.restore();},
  TIMED_DRAW:{}, // efeitos temporizados registrados pelos módulos de cada personagem
};

// 8DA.4 Integração com o sistema de efeitos existente: atualização compacta (sem remoções uma a uma), orçamento nas explosões
// de partículas, impactos completos nas predefinições marcadas com "vfx" e desenho das camadas do motor
FxSystem.prototype.update=function(dt){const P=this.parts;let w=0;
  for(let i=0;i<P.length;i++){const p=P[i];p.age+=dt;if(p.age>=p.dur)continue;const k=Math.exp(-p.drag*dt);p.vx*=k;p.vy*=k;p.vz-=p.grav*dt;
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<0){p.z=0;p.vz*=-0.3;p.vx*=0.6;p.vy*=0.6;}p.size+=p.grow*dt;P[w++]=p;}P.length=w;
  for(const arr of[this.rings,this.lights,this.texts,this.dist||(this.dist=[])]){let j=0;for(let i=0;i<arr.length;i++){const e=arr[i];e.age+=dt;if(e.age<e.dur)arr[j++]=e;}arr.length=j;}
  VFX.update(this,dt);};
const _fxBurstV=FxSystem.prototype.burst;FxSystem.prototype.burst=function(name,x,y,z,o={}){const P=FX_PRESETS[name];if(!P)return;
  _fxBurstV.call(this,name,x,y,z,o);if(VFX.q<0.999&&P.n>1){const added=Math.min(this.parts.length,Math.round(P.n*(o.scale||1))),drop=added-VFX.n(added);if(drop>0)this.parts.length-=drop;}
  if(P.vfx)VFX.impact(this,x,y,z,P.vfx,Math.max(0.5,o.scale||1),o);};
const _fxDrawV=FxSystem.prototype.draw;FxSystem.prototype.draw=function(c,v){VFX.drawUnder(c,this,v);_fxDrawV.call(this,c,v);VFX.drawOver(c,this,v);};
const _csDrawWorldV=CombatSystem.prototype.drawWorld;CombatSystem.prototype.drawWorld=function(c,v,cam){VFX.tune();return _csDrawWorldV.call(this,c,v,cam);};
