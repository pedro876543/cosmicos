/* ---------- 8RN. TRANSFORMAÇÃO DO CAOS ABSOLUTO: CONCENTRAÇÃO, IMPLOSÃO E EXPLOSÃO (V0.16.3) ----------
   Vale para Computador e Celular. Envolve a sequência da 15A (8RB) sem trocar o traje, a aura nem a amplificação dos poderes:
   1) concentração: a câmera aproxima, o mundo escurece em volta, o chão racha a partir da Mira, raios descem e um coração bate;
   2) implosão: a luz é sugada para o corpo dela e tudo quase apaga;
   3) explosão: instante congelado, clarão, coluna de luz até o céu, raios, três ondas de choque, mandala rúnica e câmera lenta;
   4) resto: brasas caindo e rachaduras incandescentes que esfriam no chão.
   A explosão empurra tudo em volta com mais força e atordoa inimigos próximos por instantes; não causa dano. Respeita as opções de
   tremor, clarão e partículas (8Z) e a opção de animações curtas. */
const ABX={prep:3.6,cut:0.84,dur:2.1,wave:360,push:[190,240],stunR:150,stun:1.4,scar:6,beats:[0.12,0.3,0.45,0.57,0.67,0.75,0.81]};
ABILITY_DEFS.mira_abs_ativar.preparo=ABX.prep;ABILITY_DEFS.mira_abs_ativar.recuperacao=0.8;
Object.assign(SFX,{
  abxRise:(S,o,t,g)=>{const d=ABX.prep*ABX.cut;S.tone(o,t,{type:'sawtooth',f0:38,f1:150,dur:d,g:0.1*g,lp:420,a:d*0.8});S.tone(o,t,{type:'triangle',f0:110,f1:660,dur:d,g:0.05*g,a:d*0.9});S.hiss(o,t,{dur:d,g:0.09*g,type:'bandpass',f:200,f1:3600,q:0.9,a:d*0.9});},
  abxBeat:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:78,f1:36,dur:0.24,g:0.34*g});S.tone(o,t+0.13,{type:'sine',f0:64,f1:32,dur:0.2,g:0.2*g});},
  abxSuck:(S,o,t,g)=>{S.hiss(o,t,{dur:0.5,g:0.16*g,type:'bandpass',f:4200,f1:180,q:1.2,a:0.3});S.tone(o,t,{type:'sine',f0:900,f1:60,dur:0.5,g:0.1*g,a:0.2});},
  abxBoom:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:130,f1:26,dur:1.7,g:0.6*g});S.tone(o,t,{type:'sawtooth',f0:90,f1:30,dur:0.9,g:0.24*g,lp:300});S.hiss(o,t,{dur:0.16,g:0.4*g,type:'highpass',f:1400});S.hiss(o,t,{dur:2.1,g:0.36*g,f:3200,f1:90});
    for(const[f,d]of[[392,0.12],[523,0.16],[784,0.2],[1175,0.26],[1568,0.34]]){S.tone(o,t+d,{type:'triangle',f0:f,f1:f*1.003,dur:1.9,g:0.035*g,a:0.12});}},
  abxAfter:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:70,f1:28,dur:1.1,g:0.3*g});S.hiss(o,t,{dur:1.3,g:0.12*g,f:900,f1:120});},
});

// aparelho lento (FPS medido abaixo de 42): sem zoom contínuo, que obriga a redesenhar o cenário, e menos camadas grandes
const abxLite=g=>!!(g.perf&&g.perf.fps>0&&g.perf.fps<42);

// 8RN.1 Imagens prontas (desenhadas uma vez): escurecimento com centro aberto, coluna de luz e leque de raios
const abxImg={};
function abxSprite(k){if(abxImg[k])return abxImg[k];let cv,c;
  if(k==='dark'){cv=makeCanvas(256,256);c=cv.getContext('2d');const g=c.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(14,1,8,0)');g.addColorStop(0.28,'rgba(14,1,8,.45)');g.addColorStop(0.7,'rgba(9,0,6,.93)');g.addColorStop(1,'rgba(6,0,4,1)');c.fillStyle=g;c.fillRect(0,0,256,256);}
  else if(k==='beam'){cv=makeCanvas(128,8);c=cv.getContext('2d');const g=c.createLinearGradient(0,0,128,0);for(const[p,q]of[[0,'255,40,80,0'],[0.22,'255,50,85,.35'],[0.38,'255,150,100,.8'],[0.46,'255,241,221,1'],[0.54,'255,241,221,1'],[0.62,'255,150,100,.8'],[0.78,'255,50,85,.35'],[1,'255,40,80,0']])g.addColorStop(p,`rgba(${q})`);c.fillStyle=g;c.fillRect(0,0,128,8);}
  else{cv=makeCanvas(384,384);c=cv.getContext('2d');const r=new RNG(77);c.translate(192,192);for(let i=0;i<30;i++){const a=i/30*TAU+r.range(-0.08,0.08),w=r.range(0.012,0.06),L=r.range(110,190),g=c.createRadialGradient(0,0,4,0,0,L);g.addColorStop(0,'rgba(255,241,221,.95)');g.addColorStop(0.35,i%2?'rgba(247,199,128,.55)':'rgba(255,60,90,.6)');g.addColorStop(1,'rgba(255,40,80,0)');
      c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-w)*L,Math.sin(a-w)*L);c.lineTo(Math.cos(a+w)*L,Math.sin(a+w)*L);c.closePath();c.fill();}}
  return abxImg[k]=cv;}

// 8RN.2 Rachaduras no chão: crescem com a concentração, estouram na explosão e esfriam depois
function abxCracks(x,y){const r=new RNG((x*13+y*7)|0),L=[];for(let i=0;i<11;i++){let a=i/11*TAU+r.range(-0.2,0.2),px=0,py=0;const P=[[0,0]],n=7,len=r.range(70,135);for(let s=0;s<n;s++){a+=r.range(-0.42,0.42);px+=Math.cos(a)*len/n;py+=Math.sin(a)*len/n*0.6;P.push([px,py]);if(s>1&&s<6&&r.next()<0.45){const b=a+(r.next()<0.5?-1:1)*r.range(0.5,1),l=r.range(10,26);L.push({at:s/n,P:[[px,py],[px+Math.cos(b)*l*0.6,py+Math.sin(b)*l*0.36],[px+Math.cos(b+0.3)*l,py+Math.sin(b+0.3)*l*0.6]]});}}L.push({at:0,P});}return L;}
class AbxScar{
  constructor(A,x,y){this.A=A;this.x=x;this.y=y;this.k=0;this.cool=0;this.lines=abxCracks(x,y);this.b={x:x-140,y:y-90,w:280,h:180};}
  draw(c,t){const hot=1-this.cool,k=this.k;if(k<=0||hot<=0)return;const base=Math.min(1,hot*1.6);c.save();c.translate(this.x,this.y);c.lineCap='round';c.lineJoin='round';
    if(this.boom){c.globalAlpha=0.5*base;c.drawImage(glowSprite('8,2,6'),-62,-37,124,74);c.globalAlpha=1;}
    const path=()=>{c.beginPath();for(const l of this.lines){const f=clamp((k-l.at*0.8)/(1-l.at*0.8||1),0,1)*(l.P.length-1);if(f<=0)continue;c.moveTo(l.P[0][0],l.P[0][1]);for(let i=1;i<=Math.ceil(f);i++){const u=Math.min(1,f-(i-1)),A=l.P[i-1],B=l.P[i];c.lineTo(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u);}}};
    path();c.strokeStyle=`rgba(10,2,8,${0.75*base})`;c.lineWidth=3.2;c.stroke();c.globalCompositeOperation='lighter';const p=0.75+0.25*Math.sin(t*9);
    c.strokeStyle=`rgba(255,50,80,${0.55*hot*p})`;c.lineWidth=2.6;c.stroke();c.strokeStyle=`rgba(255,205,140,${0.95*hot*hot*p})`;c.lineWidth=0.9;c.stroke();c.restore();}
}

// 8RN.3 Concentração e implosão
{const B=ABILITY_BEHAVIORS.mira_abs_ativar,PT=B.prepTick;B.prepTick=function(m,r,...a){PT.call(this,m,r,...a);const A=m.abs,o=m.o,g=m.g,cs=g.combat,fx=cs.fx,d=r.def.preparo,u=clamp(r.t/Math.max(d,0.01),0,1),long=d>1.5,cam=g.camera,D=r.data;
   if(!D.abx){D.abx={beat:0};A.pre={u:0,long,lite:abxLite(g)};A.dropScar();A.scar=new AbxScar(A,o.x,o.y);g.world.groundFx.push(A.scar);if(o===g.player&&!A.pre.lite)cam.pushZoom('absx',long?1.24:1.1);if(long)cs.sfx.play('abxRise',o,1);}
   const S=D.abx,z=o.z||0;A.pre.u=u;A.scar.k=0.55*smooth01(clamp((u-0.12)/0.72,0,1));
   if(long&&S.beat<ABX.beats.length&&u>=ABX.beats[S.beat]){const k=(S.beat+1)/ABX.beats.length;S.beat++;A.pulse=1;cs.sfx.play('abxBeat',o,0.6+0.5*k);cam.addTrauma(0.1+0.16*k);VFX.frags(fx,o.x,o.y,2,VFX_PAL.absoluto,3+Math.round(5*k),{spd:26+40*k,up:50+50*k});}
   if(u>=ABX.cut&&!S.cut){S.cut=1;if(o===g.player&&!A.pre.lite)cam.pushZoom('absx2',1.16);cs.sfx.play('abxSuck',o,1);}
   // sobe mais alto que antes; quem já voa mantém a altitude
   if(!(m.fly&&m.fly.active)&&u>0.4){const zt=26*smooth01((u-0.4)/0.42);if(o.z<zt)o.z=zt;o.vz=0;A.hoverZ=Math.max(A.hoverZ,o.z);}
   if(u<ABX.cut){if(Math.random()<(0.25+u*0.4)*VFX.q){const an=Math.random()*TAU,R=20+Math.random()*70;VFX.embers(fx,o.x+Math.cos(an)*R,o.y+Math.sin(an)*R*0.6,1,VFX_PAL.absoluto,1,{spd:12,up:60+60*u,grav:-30,life:1});}}
   else fxConverge(fx,o.x,o.y,z+16,90,2,['255,241,221','255,77,105'],{dur:0.22,dz:20});};}

// 8RN.4 Explosão
Object.assign(AbsoluteManager.prototype,{
  dropScar(){if(!this.scar)return;const L=this.g.world.groundFx,i=L.indexOf(this.scar);if(i>=0)L.splice(i,1);this.scar=null;},
  boom(){const o=this.o,g=this.g,cs=g.combat,fx=cs.fx,cam=g.camera,long=!this.pre||this.pre.long,z=o.z||0,pl=o===g.player;this.pre=null;
    if(!this.scar){this.scar=new AbxScar(this,o.x,o.y);g.world.groundFx.push(this.scar);}this.scar.boom=true;this.scar.k=1;this.scar.cool=0;
    const lite=abxLite(g);this.bm={t:0,x:o.x,y:o.y,z,k:long?1:0.75,lite};this.hs=long?0.11:0.06;this.slow=long?0.5:0.2;
    if(pl){cam.zoomMods.delete('absx');cam.zoomMods.delete('absx2');if(!lite){cam.pushZoom('absb',long?0.72:0.86,0.35);cam.zoomMods.get('absb').cur=long?0.76:0.9;}cam.addTrauma(1);}
    Mech.radial(g,o,o.x,o.y,ABX.push[0],ABX.push[1],{});for(const e of cs.enemies)if(e.combat.alive&&isFoe(o,e)&&e._pocket===o._pocket&&!e._rHid&&Math.hypot(e.x-o.x,e.y-o.y)<ABX.stunR)e.combat.status.add('atordoado',{dur:ABX.stun,source:o});
    const P=VFX_PAL.absoluto;VFX.embers(fx,o.x,o.y,z+14,P,46,{min:60,spd:260,up:120,grav:90,life:1.6});VFX.frags(fx,o.x,o.y,z+8,P,22,{spd:190,up:150});for(let i=0,n=lite?5:10;i<n;i++){const a=i/n*TAU;VFX.smoke(fx,o.x+Math.cos(a)*24,o.y+Math.sin(a)*14,3,P,1,{size:1.5,a:0.7,spd:40});fx.burst('dust',o.x+Math.cos(a)*30,o.y+Math.sin(a)*18,1,{scale:1.2});}
    cs.sfx.play('abxBoom',o,1);},
  boomTick(dt){if(this.pulse>0)this.pulse=Math.max(0,this.pulse-dt*3);const B=this.bm,o=this.o,g=this.g,fx=g.combat.fx;
    if(this.pre&&!this.active&&!this.M.find('mira_abs_ativar')){this.pre=null;g.camera.popZoom('absx');g.camera.popZoom('absx2');if(this.scar)this.scar.cool=Math.max(this.scar.cool,0.5);} // interrompida
    if(B){B.t+=dt;if(B.t>0.5&&!B.after){B.after=1;if(o===g.player)g.camera.addTrauma(0.4);g.combat.sfx.play('abxAfter',o,0.9);}
      if(Math.random()<dt*26*(1-B.t/ABX.dur)){const a=Math.random()*TAU,R=Math.random()*130;VFX.embers(fx,B.x+Math.cos(a)*R,B.y+Math.sin(a)*R*0.6,70+Math.random()*50,VFX_PAL.absoluto,1,{spd:12,up:-10,grav:26,life:1.8});}
      if(B.t>=ABX.dur)this.bm=null;}
    if(this.scar&&!this.pre){this.scar.cool+=dt/ABX.scar;if(this.scar.cool>=1)this.dropScar();}},
});
{const AC=AbsoluteManager.prototype.activate;AbsoluteManager.prototype.activate=function(...a){const r=AC.apply(this,a);if(r)this.boom();return r;};
 const CL=AbsoluteManager.prototype.clear;AbsoluteManager.prototype.clear=function(...a){const r=CL.apply(this,a);this.bm=null;this.pre=null;this.hs=this.slow=0;this.dropScar();for(const k of['absx','absx2','absb'])this.g.camera.popZoom(k);return r;};}
// instante congelado e câmera lenta: todo o mundo recebe um passo menor (o relógio dos efeitos da explosão continua normal)
{const F=Game.prototype.fixedUpdate;Game.prototype.fixedUpdate=function(dt){const M=this.abilities,A=M&&M._abs;if(!A)return F.call(this,dt);A.boomTick(dt);if(A.hs>0){A.hs-=dt;return;}
  if(A.slow>0){const k=lerp(1,0.3,clamp(A.slow/0.5,0,1));A.slow=Math.max(0,A.slow-dt);return F.call(this,dt*k);}return F.call(this,dt);};}

// 8RN.5 Desenho no mundo: escuridão, raios, coluna, leque, ondas e mandala
function drawAbxPre(c,A,v,t,lw){const o=A.o,u=A.pre.u,z=o.z||0,x=o.x,y=o.y-z-16,cut=clamp((u-ABX.cut)/(1-ABX.cut),0,1),long=A.pre.long,k=smooth01(clamp(u/0.5,0,1));
  if(A.pre.lite){c.globalAlpha=(long?0.5:0.3)*k+0.25*cut;c.fillStyle='rgb(9,1,6)';c.fillRect(v.x,v.y,v.w,v.h);VFX.glow(c,x,y,46,'255,60,90',0.5*k);}
  else{const R=Math.max(v.w,v.h)*(1.15-0.4*k-0.3*cut);c.globalAlpha=(long?0.76:0.4)*k+0.2*cut;c.drawImage(abxSprite('dark'),x-R,y-R,R*2,R*2);
  c.fillStyle='rgb(6,0,4)';const L=x-R,T=y-R,E=x+R,B=y+R;if(L>v.x)c.fillRect(v.x,v.y,L-v.x,v.h);if(E<v.x+v.w)c.fillRect(E,v.y,v.x+v.w-E,v.h);if(T>v.y)c.fillRect(L,v.y,R*2,T-v.y);if(B<v.y+v.h)c.fillRect(L,B,R*2,v.y+v.h-B);}
  c.globalAlpha=1;c.globalCompositeOperation='lighter';
  if(u>0.25&&!cut&&!A.pre.dk)for(let j=0;j<(A.pre.lite?1:3);j++){const s=Math.floor(t*(7+j)+j*3.3),h=fract(Math.sin(s*12.9+j*7.7)*43758.5);if(h<0.55-u*0.35)continue;const a=h*TAU*7,q=30+fract(h*31)*70,ex=o.x+Math.cos(a)*q,ey=o.y+Math.sin(a)*q*0.6; // raios que descem nas rachaduras
    VFX.filament(c,ex+(fract(h*17)-0.5)*60,v.y-10,ex,ey,{col:j?'255,70,95':'255,215,150',w:1.1+u,a:0.55+0.4*u,seed:s,t,amp:14,seg:12});VFX.glow(c,ex,ey,9+8*u,'255,90,100',0.7);}
  if(A.pulse>0){const q=1-A.pulse,r=74*(1-q)+8;c.strokeStyle=`rgba(255,205,140,${0.7*A.pulse})`;c.lineWidth=lw*(2+3*A.pulse);c.beginPath();c.ellipse(o.x,o.y-z*q,r,r*0.6,0,0,TAU);c.stroke();VFX.glow(c,x,y,26+26*A.pulse,'255,60,90',0.6*A.pulse);}
  if(u>0.5&&!cut&&!A.pre.dk){const w=(u-0.5)*26*(0.85+0.15*Math.sin(t*40));c.globalAlpha=0.5;c.drawImage(abxSprite('beam'),x-w,v.y-4,w*2,o.y-v.y+4);c.globalAlpha=1;}
  if(cut&&!A.pre.dk){const r=70*(1-cut)+4;c.strokeStyle=`rgba(255,241,221,${0.4+0.6*cut})`;c.lineWidth=lw*3;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();VFX.glow(c,x,y,10+18*cut,'255,241,221',0.6+0.4*cut);}}
function drawAbxBoom(c,A,v,t,lw){const B=A.bm,q=B.t,k=B.k,x=B.x,y=B.y-B.z-14,f=typeof FXOPT!=='undefined'?FXOPT.flash:1,e=u=>1-Math.pow(1-clamp(u,0,1),3);c.globalCompositeOperation='lighter';
  const s=e(q/0.7);if(q<0.9){const R=(90+260*s)*k*(B.lite?0.6:1);c.save();c.translate(x,y);c.globalAlpha=(1-q/0.9)*(0.35+0.6*f);c.rotate(q*0.5);c.drawImage(abxSprite('rays'),-R,-R,R*2,R*2);if(!B.lite){c.rotate(-q*1.3);c.drawImage(abxSprite('rays'),-R*0.6,-R*0.6,R*1.2,R*1.2);}c.restore();}
  if(q<1.3){const h=1-q/1.3,w=(16+44*Math.pow(h,0.6)*Math.min(1,q/0.05+0.5))*k*(1+0.06*Math.sin(t*60));c.globalAlpha=Math.min(1,h*1.7);c.drawImage(abxSprite('beam'),x-w,v.y-4,w*2,Math.max(1,B.y-v.y+4));c.globalAlpha=1;VFX.ground(c,x,B.y,w*2.6,'255,190,120',0.9*h);
    for(let j=0;j<2;j++)VFX.filament(c,x+(j?-1:1)*w*0.5,B.y,x+(j?1:-1)*w*0.4,v.y-10,{col:j?'255,241,221':'255,70,95',w:1.6,a:0.8*h,seed:j+Math.floor(t*14)*5,t,amp:w*0.5,seg:14});}
  for(const[d,r,w,col]of[[0,1,7,'255,241,221'],[0.1,0.86,13,'255,60,90'],[0.32,0.7,5,'247,199,128']]){const u=(q-d)/1.05;if(u<=0||u>=1)continue;const R=(14+e(u)*ABX.wave*r)*k,a=Math.pow(1-u,1.4);c.strokeStyle=`rgba(${col},${a})`;c.lineWidth=lw*w*(1-u*0.75);c.beginPath();c.ellipse(x,B.y,R,R*0.6,0,0,TAU);c.stroke();
    if(!d&&!B.lite){c.globalAlpha=0.35*a;c.drawImage(glowSprite('255,90,90'),x-R,B.y-R*0.6,R*2,R*1.2);c.globalAlpha=1;}}
  // mandala rúnica atrás e em volta dela
  const m=e(q/0.45),a=clamp((ABX.dur-q)/1.1,0,1)*0.85;if(a>0.01){const R=(20+44*m)*k,n=arcQ()<0.6?0:18;ARC.ring(c,x,y,R,R,{col:'247,199,128',a,lw:0.9,rot:q*0.7,n,gs:2.6,seed:3});ARC.ring(c,x,y,R*0.8,R*0.8,{col:'255,77,105',a:a*0.9,lw:0.8,rot:-q*1.1,ticks:36});
    ARC.star(c,x,y,R*0.78,R*0.78,8,3,q*0.5,'247,199,128',a*0.8);ARC.star(c,x,y,R*0.55,R*0.55,6,1,-q*0.8,'255,77,105',a*0.8);}
  if(q<0.8)for(let j=0;j<(B.lite?4:8);j++){const an=j*TAU/8+q*1.6,R=(26+90*e(q/0.5))*k;VFX.filament(c,x,y,x+Math.cos(an)*R,y+Math.sin(an)*R*0.75,{col:j%2?'255,205,140':'255,60,90',w:1.4,a:1-q/0.8,seed:j*9+Math.floor(t*16),t,amp:R*0.16});}
  VFX.glow(c,x,y,(60+60*(1-s))*k,'255,241,221',Math.max(0,1-q/0.6));}
{const D=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){const M=g.abilities,A=M&&M._abs;if(A&&(A.pre||A.bm)){c.save();if(A.pre)drawAbxPre(c,A,v,t,1/cam.zoom);else drawAbxBoom(c,A,v,t,1/cam.zoom);c.restore();}return D.call(this,c,g,v,cam,t);};}
// clarão de tela inteira (um só, curto; menor com "Reduzir flashes")
{const S=CombatSystem.prototype.drawScreen;CombatSystem.prototype.drawScreen=function(c,cam,v){const M=this.g.abilities,B=M&&M._abs&&M._abs.bm;if(B&&B.t<0.5){const q=1-B.t/0.5;c.save();c.fillStyle=B.t<0.1?'rgb(255,244,228)':'rgb(255,150,130)';c.globalAlpha=(B.t<0.1?0.95:0.7*q*q)*FXOPT.flash*B.k;c.fillRect(0,0,cam.vw,cam.vh);c.restore();}return S.call(this,c,cam,v);};}
