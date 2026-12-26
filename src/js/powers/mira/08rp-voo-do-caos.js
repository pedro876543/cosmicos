/* ---------- 8RP. VOO DO CAOS: O VOO DA MIRA NO CAOS ABSOLUTO (V0.17.4) ----------
   Vale para Computador e Celular; os controles, a velocidade e o custo são os do voo comum (08i). Só muda enquanto o Caos Absoluto está ativo:
   decolagem que racha o chão, runas e pedras orbitando, raios escuros e escarlates saindo do corpo, rastro elétrico com pedaços de realidade,
   raios que caem embaixo dela e deixam marcas, estouro nas curvas fechadas e onda no pouso.
   Os raios que caem causam 2 de dano e só em inimigos (nunca em pessoas da cidade nem em objetos). Com FPS baixo ou "partículas" reduzidas a
   versão leve desenha menos; "Reduzir flashes" suaviza o branco dos raios. */
const CFLY={dmg:2,hitR:15,seek:62,every:[1.35,0.5],scar:3.4,trail:0.75,turn:0.85};
const CF_DARK='14,0,8',CF_RED='236,14,40',CF_HOT='255,66,58',CF_CORE='255,214,176',CF_GOLD='247,199,128';
Object.assign(SFX,{
  cflyUp:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:110,f1:30,dur:0.9,g:0.42*g});S.tone(o,t,{type:'sawtooth',f0:50,f1:210,dur:0.7,g:0.1*g,lp:700,a:0.1});S.hiss(o,t,{dur:0.8,g:0.2*g,type:'bandpass',f:500,f1:3000,q:0.8});for(let i=0;i<4;i++)S.hiss(o,t+0.05+i*0.09,{dur:0.07,g:0.14*g,type:'highpass',f:2200});},
  cflyHum:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:46,f1:49,dur:1.15,g:0.06*g,lp:190,a:0.3});S.tone(o,t,{type:'sine',f0:69,f1:73,dur:1.15,g:0.05*g,a:0.3});},
  cflyZap:(S,o,t,g)=>{S.hiss(o,t,{dur:0.09,g:0.13*g,type:'highpass',f:2400});S.hiss(o,t+0.05,{dur:0.22,g:0.08*g,f:1400,f1:200});S.tone(o,t,{type:'square',f0:190,f1:48,dur:0.16,g:0.045*g,lp:900});},
  cflyLand:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:96,f1:26,dur:0.8,g:0.4*g});S.hiss(o,t,{dur:0.7,g:0.16*g,f:1500,f1:120});},
});
ABILITY_DEFS.mira_voo.desc=(ABILITY_DEFS.mira_voo.desc||'')+' No Caos Absoluto, o voo solta raios que caem embaixo dela e atingem de leve os inimigos.';

const cfHash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s);};
const cfLite=g=>abxLite(g)||VFX.q<0.55||FXOPT.particles<0.5||(typeof APERF!=='undefined'&&APERF.lv>=2);
// acrescenta um raio quebrado ao traço atual (determinado pela semente: não cria objetos); ram = ramificação no meio
function cfJag(c,x0,y0,x1,y1,seed,amp,n,ram){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;c.moveTo(x0,y0);let bx=0,by=0;const bi=1+Math.floor(cfHash(seed+0.5)*(n-1));
  for(let i=1;i<n;i++){const u=i/n+(cfHash(seed+i*3.1)-0.5)*0.5/n,j=(cfHash(seed+i*7.3)-0.5)*2*amp*Math.sin(u*Math.PI)**0.5,x=x0+dx*u+nx*j,y=y0+dy*u+ny*j;c.lineTo(x,y);if(i===bi){bx=x;by=y;}}
  c.lineTo(x1,y1);if(ram){const a=Math.atan2(dy,dx)+(cfHash(seed+2.2)<0.5?-1:1)*(0.5+cfHash(seed+4.4)*0.6),l=L*0.32*ram;c.moveTo(bx,by);c.lineTo(bx+Math.cos(a)*l*0.5+nx*amp*0.4,by+Math.sin(a)*l*0.5+ny*amp*0.4);c.lineTo(bx+Math.cos(a-0.25)*l,by+Math.sin(a-0.25)*l);}}
// três passadas no mesmo traço: borda negra larga, corpo escarlate e um fio quente no centro (cores cheias, sem somar luz: não viram rosa)
function cfStroke(c,w,a){c.lineJoin='round';c.lineCap='round';c.globalCompositeOperation='source-over';c.strokeStyle=`rgba(${CF_DARK},${0.85*a})`;c.lineWidth=w*4.2;c.stroke();
  c.strokeStyle=`rgba(${CF_RED},${0.95*a})`;c.lineWidth=w*2;c.stroke();c.strokeStyle=`rgba(${CF_HOT},${0.8*a})`;c.lineWidth=w*1.05;c.stroke();c.strokeStyle=`rgba(${CF_CORE},${a*(0.35+0.5*FXOPT.flash)})`;c.lineWidth=w*0.42;c.stroke();}
// raio negro: silhueta escura com um contorno vermelho fino
function cfBlack(c,w,a){c.lineJoin='round';c.lineCap='round';c.globalCompositeOperation='source-over';c.strokeStyle=`rgba(${CF_RED},${0.55*a})`;c.lineWidth=w*3;c.stroke();c.strokeStyle=`rgba(${CF_DARK},${0.95*a})`;c.lineWidth=w*1.9;c.stroke();}

// 8RP.1 Marcas no chão: rachadura curta que brilha e esfria (as da decolagem e do pouso são maiores)
class CfScar{
  constructor(g,x,y,s,dur){this.g=g;this.t0=g.t;this.x=x;this.y=y;this.s=s;this.dur=dur;const r=new RNG((x*17+y*11+g.t*60)|0),n=s>0.8?9:5;this.L=[];
    for(let i=0;i<n;i++){let a=i/n*TAU+r.range(-0.35,0.35),px=0,py=0;const P=[[0,0]],l=r.range(26,54)*s;for(let k=0;k<4;k++){a+=r.range(-0.6,0.6);px+=Math.cos(a)*l/4;py+=Math.sin(a)*l/4*0.6;P.push([px,py]);}this.L.push(P);}
    this.b={x:x-70*s,y:y-46*s,w:140*s,h:92*s};}
  get age(){return(this.g.t-this.t0)/this.dur;}
  draw(c,t){const u=this.age;if(u>=1||u<0)return;const hot=1-u,gr=Math.min(1,u*this.dur/0.12);c.save();c.translate(this.x,this.y);c.scale(gr,gr);c.lineCap='round';c.beginPath();for(const P of this.L){c.moveTo(0,0);for(let i=1;i<P.length;i++)c.lineTo(P[i][0],P[i][1]);}
    c.strokeStyle=`rgba(12,2,9,${0.7*Math.min(1,hot*2)})`;c.lineWidth=2.4;c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(240,20,44,${0.85*hot*(0.8+0.2*Math.sin(t*10+this.x))})`;c.lineWidth=1.5;c.stroke();
    if(hot>0.45){c.strokeStyle=`rgba(255,214,160,${(hot-0.45)*1.6})`;c.lineWidth=0.6;c.stroke();}VFX.ground(c,0,0,30*this.s+8,'230,20,40',0.5*hot*hot);c.restore();}
}

// 8RP.2 Comportamento: guardado em `Flight.cf`
Object.assign(Flight.prototype,{
  chaosOn(){const A=this.M._abs;return!!(A&&A.active&&this.o===this.g.player);},
  chaosFx(){return this.cf||(this.cf={pts:[],shards:[],bolts:[],scars:[],waves:[],next:0.8,ang:0,angT:0,hum:0,k:0,on:0,turnT:0,pt:0});},
  chaosScar(x,y,s,dur){const C=this.chaosFx(),W=this.g.world.groundFx,S=new CfScar(this.g,x,y,s,dur);C.scars.push(S);W.push(S);const max=cfLite(this.g)?5:10;while(C.scars.length>max)this.chaosDrop(C.scars[0]);},
  chaosDrop(S){const C=this.cf,W=this.g.world.groundFx;let i=C.scars.indexOf(S);if(i>=0)C.scars.splice(i,1);i=W.indexOf(S);if(i>=0)W.splice(i,1);},
  // raio do corpo até o chão; atinge no máximo dois inimigos bem perto do ponto
  chaosBolt(strong){const o=this.o,g=this.g,cs=g.combat,C=this.chaosFx(),z=o.z||0,ok=a=>isFoe(o,a)&&a.enemy&&a._pocket===o._pocket&&!a._rHid&&!a._banished&&(a.z||0)<z+20;
    const foes=cs.enemies.filter(a=>ok(a)&&Math.hypot(a.x-o.x,a.y-o.y)<CFLY.seek);let x,y;
    if(foes.length&&Math.random()<0.8){const f=foes[Math.floor(Math.random()*foes.length)];x=f.x;y=f.y+1;}else{const a=Math.random()*TAU,r=8+Math.random()*(strong?46:32);x=o.x+Math.cos(a)*r;y=o.y+Math.sin(a)*r*0.65;}
    C.bolts.push({x,y,t:0,dur:strong?0.3:0.24,s:Math.random()*999,w:strong?1.25:1});this.chaosScar(x,y,strong?0.5:0.36,CFLY.scar);VFX.embers(cs.fx,x,y,3,VFX_PAL.absoluto,strong?7:4,{spd:60,up:60,grav:120,life:0.7});
    if(z<150)cs.sfx.play('cflyZap',{x,y},strong?1:0.75);let n=0;for(const a of foes){if(n>=2)break;if(Math.hypot(a.x-x,a.y-y)>CFLY.hitR)continue;n++;cs.damage.apply(a,{type:'energetico',amount:CFLY.dmg,source:o,origin:{x:o.x,y:o.y},label:'Voo do Caos'});}},
  chaosWave(x,y,r,dur,d=0){this.chaosFx().waves.push({x,y,r,dur,t:-d});},
  chaosUpdate(dt){const C=this.cf,on=this.active&&this.chaosOn();if(!C&&!on)return;const o=this.o,g=this.g,cs=g.combat,F=this.chaosFx(),z=o.z||0,lite=cfLite(g);
    for(const L of['pts','shards','bolts','waves'])for(const p of F[L])p.t+=dt;F.pts=F.pts.filter(p=>p.t<CFLY.trail);F.bolts=F.bolts.filter(p=>p.t<p.dur);F.waves=F.waves.filter(p=>p.t<p.dur);
    F.shards=F.shards.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=1-1.6*dt;p.vy*=1-1.6*dt;p.rot+=p.vr*dt;return p.t<p.dur;});
    for(const S of F.scars.slice())if(S.age>=1)this.chaosDrop(S);
    F.on=clamp(F.on+(on?dt*2.6:-dt*4),0,1);if(!on){F.k=0;return;}
    const sp=Math.hypot(o.vx,o.vy);F.k=damp(F.k,clamp(sp/250,0,1),5,dt);const k=F.k;F.turnT-=dt;
    if(z<=3)return;
    // rastro e pedaços de realidade
    if((F.pt-=dt)<=0&&sp>30){F.pt=0.026;F.pts.push({x:o.x,y:o.y,z:z+13,t:0,k});if(Math.random()<(lite?0.2:0.72)*k&&F.shards.length<(lite?9:28)){const a=Math.atan2(o.vy,o.vx)+Math.PI+(Math.random()-0.5)*1.5,s=20+Math.random()*46;
      F.shards.push({x:o.x+(Math.random()-0.5)*12,y:o.y+(Math.random()-0.5)*6,z:z+6+Math.random()*18,vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.7,vz:(Math.random()-0.35)*26,rot:Math.random()*TAU,vr:(Math.random()-0.5)*7,r:3+Math.random()*5.2,t:0,dur:0.8+Math.random()*0.8,s:Math.random()*99});}}
    // curva fechada em velocidade: estouro lateral
    if(sp>80){const a=Math.atan2(o.vy,o.vx);F.angT+=dt;if(F.angT>0.16){const d=Math.abs(angDiff(a,F.ang));if(d>CFLY.turn&&F.turnT<=0){F.turnT=0.7;this.chaosWave(o.x,o.y,46,0.45);F.burst={t:g.t,x:o.x,y:o.y,z:z+14,a:F.ang};this.chaosBolt(true);if(this.o===g.player)g.camera.addTrauma(0.1);}F.ang=a;F.angT=0;}}else F.angT=0;
    // raios que caem: raros parada, frequentes em alta velocidade
    if(z>8&&(F.next-=dt)<=0){this.chaosBolt(k>0.75&&Math.random()<0.4);F.next=lerp(CFLY.every[0],CFLY.every[1],k)*(0.7+Math.random()*0.6)*(lite?1.25:1);}
    if((F.hum-=dt)<=0){F.hum=0.85;cs.sfx.play('cflyHum',null,0.7+0.7*k);}},
  chaosTakeoff(){const o=this.o,g=this.g,cs=g.combat,lite=cfLite(g);this.chaosScar(o.x,o.y,1.25,4.5);this.chaosWave(o.x,o.y,74,0.6);this.chaosWave(o.x,o.y,48,0.55,0.1);this.chaosFx().up={t:g.t,x:o.x,y:o.y};
    VFX.embers(cs.fx,o.x,o.y,4,VFX_PAL.absoluto,lite?10:24,{min:40,spd:150,up:150,grav:120,life:1.2});VFX.frags(cs.fx,o.x,o.y,3,VFX_PAL.absoluto,lite?4:10,{spd:110,up:120});for(let i=0,n=lite?3:6;i<n;i++){const a=i/n*TAU;cs.fx.burst('dust',o.x+Math.cos(a)*18,o.y+Math.sin(a)*11,1,{scale:1.1});}
    XLIGHT.add({x:o.x,y:o.y,r:170,a:0.8,dur:0.6,col:'255,120,100',dark:0});g.camera.addTrauma(0.32);cs.sfx.play('cflyUp',o,1);},
  chaosLand(){const o=this.o,g=this.g,cs=g.combat,lite=cfLite(g);this.chaosScar(o.x,o.y,0.9,3.6);this.chaosWave(o.x,o.y,86,0.6);this.chaosWave(o.x,o.y,56,0.5,0.09);VFX.embers(cs.fx,o.x,o.y,4,VFX_PAL.absoluto,lite?8:18,{min:50,spd:160,up:60,grav:120,life:0.9});
    for(let i=0,n=lite?3:6;i<n;i++){const a=i/n*TAU;cs.fx.burst('dust',o.x+Math.cos(a)*20,o.y+Math.sin(a)*12,1,{scale:1});}XLIGHT.add({x:o.x,y:o.y,r:130,a:0.6,dur:0.4,col:'255,120,100',dark:0});g.camera.addTrauma(0.22);cs.sfx.play('cflyLand',o,0.9);},
});
{const F=Flight.prototype,TK=F.takeoff,TD=F.touchdown,IM=F.impact,UP=F.update,CL=F.clear;
 F.takeoff=function(...a){const novo=!this.active&&(this.o.z||0)<30;const r=TK.apply(this,a);if(novo&&this.active&&this.chaosOn())this.chaosTakeoff();return r;};
 F.touchdown=function(...a){const on=this.chaosOn();const r=TD.apply(this,a);if(on)this.chaosLand();return r;};
 F.impact=function(...a){const on=this.chaosOn();const r=IM.apply(this,a);if(on)this.chaosLand();return r;};
 F.update=function(dt){const r=UP.call(this,dt);this.chaosUpdate(dt);return r;};
 F.clear=function(...a){const r=CL.apply(this,a);if(this.cf){for(const S of this.cf.scars.slice())this.chaosDrop(S);this.cf=null;}return r;};}

// 8RP.3 Desenho
function drawChaosFlight(c,g,F,t,lw){const C=F.cf,o=F.o,z=o.z||0,x=o.x,y=o.y-z-15,k=C.k,on=C.on*clamp(z/8,0,1),lite=cfLite(g),fr=Math.floor(t*(lite?11:16)),P=o.lastPose;c.save();
  // ondas no chão (decolagem, curva e pouso)
  c.globalCompositeOperation='lighter';for(const w of C.waves){if(w.t<0)continue;const u=w.t/w.dur,R=8+w.r*(1-(1-u)**3);c.strokeStyle=`rgba(${CF_RED},${0.85*(1-u)})`;c.lineWidth=5*(1-u)+0.5;c.beginPath();c.ellipse(w.x,w.y,R,R*0.6,0,0,TAU);c.stroke();c.strokeStyle=`rgba(${CF_GOLD},${0.7*(1-u)})`;c.lineWidth=1.1*(1-u)+0.2;c.stroke();}
  // coluna curta da decolagem
  if(C.up){const u=(t-C.up.t)/0.5;if(u>=0&&u<1){const w=(14+16*u)*(1-u*0.4);c.globalCompositeOperation='source-over';c.globalAlpha=(1-u)*(0.45+0.4*FXOPT.flash);c.drawImage(abxSprite('beam'),C.up.x-w,C.up.y-150,w*2,152);c.globalAlpha=1;c.beginPath();for(let j=0;j<(lite?3:6);j++){const a=j*TAU/6+C.up.t,R=26+30*u;cfJag(c,C.up.x,C.up.y-6,C.up.x+Math.cos(a)*R,C.up.y+Math.sin(a)*R*0.6,j*31+fr,5,5,0);}cfStroke(c,0.8,1-u);}else if(u>=1)C.up=null;}
  // rastro: dois raios entrelaçados e um véu escuro
  const T=C.pts,n=T.length;if(n>2){const q=i=>1-T[i].t/CFLY.trail;c.globalCompositeOperation='source-over';c.lineCap='round';
    for(let b=0;b<3;b++){const i0=Math.floor(n*b/3),i1=Math.min(n-1,Math.floor(n*(b+1)/3));if(i1<=i0)continue;const a=q(i0)*0.5+q(i1)*0.5;c.beginPath();c.moveTo(T[i0].x,T[i0].y-T[i0].z);for(let i=i0+1;i<=i1;i++)c.lineTo(T[i].x,T[i].y-T[i].z);c.strokeStyle=`rgba(${CF_DARK},${0.42*a})`;c.lineWidth=3+8*a*T[i1].k;c.stroke();}
    for(let s=lite?0:1;s>=0;s--){c.beginPath();for(let i=0;i<n;i++){const p=T[i],m=T[Math.min(n-1,i+1)],l=T[Math.max(0,i-1)],dx=m.x-l.x,dy=m.y-m.z-l.y+l.z,L=Math.hypot(dx,dy)||1,j=i===n-1?0:(cfHash(i*5.3+fr*1.7+s*40)-0.5)*(5+13*p.k)*(0.4+0.6*q(i)),X=p.x-dy/L*j,Y=p.y-p.z+dx/L*j;i?c.lineTo(X,Y):c.moveTo(X,Y);}
      s?cfBlack(c,0.6+0.5*k,0.85):cfStroke(c,0.5+0.5*k,0.95);}
    // pequenos raios que escapam do rastro
    c.beginPath();let m=0;for(let j=0;j<(lite?2:5);j++){const h=cfHash(fr*3.3+j*17);if(h<0.45)continue;const p=T[Math.floor(h*n)%n],a=cfHash(fr+j*9.1)*TAU,l=(10+20*p.k)*q(T.indexOf(p));cfJag(c,p.x,p.y-p.z,p.x+Math.cos(a)*l,p.y-p.z+Math.sin(a)*l*0.8,fr+j*5,3,4,0);m++;}if(m)cfStroke(c,0.45,0.75);}
  // pedaços de realidade: vidro escuro com borda acesa e um brilho dentro
  for(const p of C.shards){const u=p.t/p.dur,a=Math.min(1,p.t*8)*(1-u),r=p.r*(1-u*0.4),X=p.x,Y=p.y-p.z,m=3+Math.floor(cfHash(p.s)*2.99);c.globalCompositeOperation='source-over';c.beginPath();for(let i=0;i<m;i++){const an=p.rot+i/m*TAU,R=r*(0.65+cfHash(p.s+i)*0.7);i?c.lineTo(X+Math.cos(an)*R,Y+Math.sin(an)*R*0.85):c.moveTo(X+Math.cos(an)*R,Y+Math.sin(an)*R*0.85);}c.closePath();
    c.fillStyle=`rgba(26,4,34,${0.85*a})`;c.fill();c.strokeStyle=cfHash(p.s+9)<0.35?`rgba(${CF_GOLD},${a})`:`rgba(255,40,58,${a})`;c.lineWidth=0.55;c.stroke();c.fillStyle=`rgba(255,240,230,${a*(0.5+0.5*Math.sin(t*14+p.s))})`;c.fillRect(X-0.35,Y-0.35,0.7,0.7);}
  if(on>0.02&&F.active){
    // círculo de runas projetado no chão, embaixo dela
    c.globalCompositeOperation='lighter';const R=17+5*Math.sin(t*1.7)*0.4+8*(1-k),ga=on*0.6*clamp(1.15-z/190,0.3,1);ARC.ring(c,o.x,o.y,R,R*0.6,{col:CF_RED,a:ga,lw:0.8,rot:t*0.7,n:lite?0:10,gs:1.7,seed:4});ARC.ring(c,o.x,o.y,R*0.72,R*0.43,{col:CF_GOLD,a:ga*0.8,lw:0.5,rot:-t*1.1,ticks:16});if(!lite)ARC.star(c,o.x,o.y,R*0.7,R*0.42,6,2,t*0.5,CF_RED,ga*0.7);
    // aura e runas em volta do corpo (somem aos poucos na velocidade alta)
    VFX.glow(c,x,y,24+8*k+2*Math.sin(t*7),'200,10,36',on*0.2);const ha=on*(1-0.75*k);
    if(ha>0.05){const tilt=0.34+0.05*Math.sin(t*0.9);ARC.ring(c,x,y+3,19,19*tilt,{col:CF_GOLD,a:ha*0.7,lw:0.55,rot:t*0.9,n:lite?6:9,gs:2,seed:7});if(!lite){c.save();c.translate(x,y-1);c.rotate(-0.42+0.1*Math.sin(t*0.6));ARC.ring(c,0,0,23,23*0.26,{col:CF_RED,a:ha*0.6,lw:0.5,rot:-t*1.2,n:7,gs:1.7,seed:21});c.restore();}
      // pedras arrancadas do chão, girando devagar entre o solo e ela
      const ns=lite?3:7;for(let j=0;j<ns;j++){const an=t*(0.55+cfHash(j)*0.35)+j*TAU/ns,h=cfHash(j+20),rr=15+h*13,px=o.x+Math.cos(an)*rr,pz=clamp(z*(0.25+0.75*cfHash(j+31)),3,z+14)+Math.sin(t*1.6+j*2)*3,py=o.y+Math.sin(an)*rr*0.5-pz,s=1.1+h*1.7;if(Math.sin(an)<0&&Math.abs(px-x)<6&&Math.abs(py-y)<17)continue;
        c.globalCompositeOperation='source-over';c.globalAlpha=ha;c.fillStyle='#3a3138';c.strokeStyle='rgba(255,80,104,.9)';c.lineWidth=0.4;c.beginPath();for(let i=0;i<5;i++){const a=i/5*TAU+t*(j%2?0.9:-0.7)+j,q=s*(0.75+cfHash(j*7+i)*0.5);i?c.lineTo(px+Math.cos(a)*q,py+Math.sin(a)*q*0.85):c.moveTo(px+Math.cos(a)*q,py+Math.sin(a)*q*0.85);}c.closePath();c.fill();c.stroke();}c.globalAlpha=1;}
    // raios finos saindo das mãos, dos pés e do corpo
    if(P&&P.sockets){const S=P.sockets,src=[S.handL,S.handR,...(S.feet||[]),null],nz=lite?2:3;for(let b=0;b<(lite?1:2);b++){c.beginPath();let m=0;for(let j=b*nz;j<(b+1)*nz;j++){const h=cfHash(fr*2.7+j*13.7);if(h<0.3)continue;const q=src[Math.floor(cfHash(fr*0.5+j*3.9)*src.length)],sx=q?q.x:x,sy=q?q.y-q.z:y,a=Math.atan2(sy-y,sx-x||0.01)+(cfHash(fr+j*5.5)-0.5)*2.2,l=(12+17*h)*(0.8+0.5*k);cfJag(c,sx,sy,sx+Math.cos(a)*l,sy+Math.sin(a)*l,fr*1.3+j*8,3.4,5,j%2?0:0.9);m++;}if(m)b?cfBlack(c,0.42,on*0.9):cfStroke(c,0.36,on*0.95);}}
    // casulo de velocidade: dois arcos à frente
    if(k>0.55){const a=Math.atan2(o.vy-(F.dz||0)*0.4,o.vx),q=(k-0.55)/0.45;c.globalCompositeOperation='lighter';for(let j=0;j<2;j++){c.strokeStyle=`rgba(${j?CF_CORE:CF_RED},${(j?0.45:0.7)*q*on})`;c.lineWidth=j?0.6:1.8;c.beginPath();c.arc(x-Math.cos(a)*5,y-Math.sin(a)*5,22+j*2+1.2*Math.sin(t*30+j),a-0.95,a+0.95);c.stroke();}}}
  // estouro lateral da curva
  if(C.burst){const B=C.burst,u=(t-B.t)/0.32;if(u>=0&&u<1){c.beginPath();for(let j=0;j<(lite?3:6);j++){const a=B.a+(j-2.5)*0.36,R=16+48*u;cfJag(c,B.x,B.y-B.z,B.x+Math.cos(a)*R,B.y-B.z+Math.sin(a)*R*0.8,j*13+fr,5,5,0.7);}cfStroke(c,0.75,1-u);}else if(u>=1)C.burst=null;}
  // raios que caem até o chão
  for(const b of C.bolts){const u=b.t/b.dur,a=(1-u)*(u<0.35||cfHash(fr+b.s)>0.3?1:0.4);c.beginPath();cfJag(c,x,y+6,b.x,b.y,b.s+Math.floor(b.t*22),8+z*0.05,8,0.8);cfStroke(c,0.95*b.w,a);c.globalCompositeOperation='lighter';VFX.glow(c,b.x,b.y,13*b.w,'255,70,50',0.7*a);VFX.ground(c,b.x,b.y,34*b.w,'230,20,40',0.7*a);}
  c.restore();}
// a fita comum do voo dá lugar ao rastro elétrico
{const D=drawFlight;drawFlight=function(c,g,t,lw){const M=g.abilities,F=M&&M.fly,C=F&&F.cf;if(!C)return D(c,g,t,lw);const T=F.trail;if(C.on>0.3)F.trail=[];try{D(c,g,t,lw);}finally{F.trail=T;}drawChaosFlight(c,g,F,t,lw);};}
