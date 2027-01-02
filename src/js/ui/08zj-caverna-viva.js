/* ---------- 8ZJ. CAVERNA VIVA (V0.18.1) ----------
   `g.cave.live` (CaveLive): o que reage à heroína dentro da caverna. Cristais que servem na luta (rubro explode nos inimigos, o das águas
   devolve energia e vida), pedras que caem do teto com aviso no chão (`rockFall`, pronto para o chefe reutilizar), água que ondula, morcegos,
   veias que pulsam com o coração do colosso, selos da porta que se apagam a cada guardião e as apresentações (`look`): a porta e o colosso. */
Object.assign(SFX,{
  cvCrystal:(S,o,t,g)=>{for(const[f,d]of[[1760,0],[2350,0.03],[1320,0.07],[2960,0.1]])S.tone(o,t+d,{type:'triangle',f0:f,f1:f*0.96,dur:0.5,g:0.05*g});S.hiss(o,t,{dur:0.25,g:0.12*g,type:'highpass',f:3500});},
  cvHeal:(S,o,t,g)=>{for(const[f,d]of[[587,0],[880,0.07],[1174,0.14],[1760,0.21]])S.tone(o,t+d,{type:'sine',f0:f,f1:f*1.01,dur:0.6,g:0.06*g,a:0.02});},
  cvCreak:(S,o,t,g)=>{for(let i=0;i<4;i++)S.hiss(o,t+i*0.13,{dur:0.07,g:0.1*g,f:1500-i*180,f1:500});},
  cvRock:(S,o,t,g)=>{S.tone(o,t,{f0:120,f1:34,dur:0.4,g:0.34*g});S.hiss(o,t,{dur:0.35,g:0.22*g,f:1400,f1:200});},
  cvSplash:(S,o,t,g)=>S.hiss(o,t,{dur:0.14,g:0.05*g,type:'bandpass',f:1500,f1:700,q:1.1,a:0.01}),
  cvBats:(S,o,t,g)=>{for(let i=0;i<9;i++)S.tone(o,t+i*0.07+Math.random()*0.04,{type:'triangle',f0:3000+Math.random()*1200,f1:2400,dur:0.05,g:0.022*g});S.hiss(o,t,{dur:1.1,g:0.05*g,type:'bandpass',f:900,f1:1600,a:0.2});},
  cvRune:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:440,f1:110,dur:0.9,g:0.12*g});S.tone(o,t,{type:'sine',f0:660,f1:165,dur:1.1,g:0.07*g});},
  cvWake:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:52,f1:38,dur:2.8,g:0.3*g,lp:190,a:0.5});S.tone(o,t+0.1,{type:'sawtooth',f0:78,f1:55,dur:2.4,g:0.13*g,lp:260,a:0.6});S.hiss(o,t,{dur:2.6,g:0.2*g,f:300,f1:110,a:0.6});},
});
const CAVE_TRAPS=[[985,1045,74],[1105,985,70],[1262,905,80]]; // pontos em que o teto cede (coordenadas da caverna)
class CaveLive{
  constructor(V){this.V=V;this.g=V.g;this.reset();this.trapT=[0,0,0];const g=this.g;
    g.world.groundFx.push({b:{x:CAVE.x,y:CAVE.y,w:CAVE.w,h:CAVE.h},draw:(c,t)=>{if(V.inside)this.floor(c,t);}});
    g.bus.on('object:state',({e,state})=>{if(state==='destruido'&&V.inside&&e.kind==='crystal')this.crystal(e);});
    g.bus.on('combat:defeat',({a})=>{if(a&&a._cave&&V.inside)this.rune();});
    const T=document.createElement('div');T.id='caveTitle';T.innerHTML='<i></i><i></i><div><b></b><span></span></div>';document.body.appendChild(T);this.el=T;}
  reset(){this.rocks=[];this.rip=[];this.bats=[];this.motes=[];this.fuse=[];this.lk=null;this.shakeT=0;this.wade=0;this.batT=0;this.flock=false;this.dripT=1;}
  get cheap(){return APERF.lv>=3;}
  // ---- cristais
  crystal(e){const g=this.g,red=e.name==='Cristal rubro';g.combat.sfx.play('cvCrystal',e,1);if(red){this.fuse.push({x:e.x,y:e.y,t:0.22});return;}
    for(let i=0;i<9;i++){const a=i/9*TAU;this.motes.push({x:e.x,y:e.y-12,vx:Math.cos(a)*90,vy:Math.sin(a)*70,t:-i*0.03});}XLIGHT.add({x:e.x,y:e.y,r:130,a:0.7,dur:0.8,col:'90,240,220'});}
  blow(f){const g=this.g,p=g.player;Mech.explosion(g,p,f.x,f.y,84,36,{exclude:[p],force:260,fx:'cBurst',z:10,label:'Cristal rubro',stagger:0.45});VFX.embers(g.combat.fx,f.x,f.y,10,VFX_PAL.caos,this.cheap?8:20,{min:40,spd:150,up:110,grav:120,life:1});XLIGHT.add({x:f.x,y:f.y,r:190,a:0.9,dur:0.6,col:'255,60,80'});}
  // ---- pedras do teto: sombra que cresce, poeira caindo e o impacto. Fere quem estiver embaixo, inimigos também
  rockFall(x,y,o={}){this.rocks.push(Object.assign({x,y,t:0,dur:1.15,r:25,dmg:11,s:(x*7+y*3)|0,hit:false},o));this.g.combat.sfx.play('cvCreak',{x,y},1);}
  safe(x,y){return caveField(x-CAVE.x,y-CAVE.y)<-14;}
  near(x,y,n,R){let k=0;for(let i=0;i<n*5&&k<n;i++){const a=Math.random()*TAU,d=R*(0.35+0.65*Math.random()),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*0.8;if(!this.safe(X,Y))continue;this.rockFall(X,Y,{dur:1.15+k*0.16});k++;}}
  land(q){const g=this.g,C=g.combat;q.hit=true;C.fx.burst('slam',q.x,q.y,2,{scale:0.8});g.objects.burst(q.x,q.y,2,'pedra',this.cheap?5:11,12);C.sfx.play('cvRock',q,1);if(Math.hypot(g.player.x-q.x,g.player.y-q.y)<220)g.camera.addTrauma(0.22);
    for(const a of[g.player,...C.enemies]){if(!a.combat.alive||(a.z||0)>26||a._big)continue;const d=Math.hypot(a.x-q.x,(a.y-q.y)*1.25);if(d>q.r+(a.radius||6)*0.5)continue;Mech.damage(g,q.src||CAVE.boss,a,{type:'impacto',amount:a===g.player?q.dmg:q.dmg*2.4,dir:norm(a.x-q.x||0.1,a.y-q.y),knock:90,stagger:0.35,origin:{x:q.x,y:q.y},label:'Pedra do teto'});}
    const rp=this.pool(q.x,q.y);if(rp)this.ripple(q.x,q.y,26);}
  // ---- água
  pool(x,y){for(const P of CAVE.decor?CAVE.decor.pool:[])if(((x-P[0])/P[2])**2+((y-P[1])/P[3])**2<0.92)return P;return null;}
  ripple(x,y,r=13){if(this.rip.length<26)this.rip.push({x,y,r,t:0,P:this.pool(x,y)});}
  // ---- morcegos: saem da parede e cruzam a sala
  startle(){const g=this.g,v=g.camera.view(),s=Math.random()<0.5?1:-1,n=this.cheap?6:13;this.batT=26;for(let i=0;i<n;i++)this.bats.push({x:s>0?v.x-20-i*9:v.x+v.w+20+i*9,y:v.y+v.h*(0.18+0.4*Math.random()),vx:s*(170+Math.random()*90),p:Math.random()*9,a:Math.random()*20,t:0});g.combat.sfx.play('cvBats',null,1);}
  // ---- selos da porta
  rune(){const V=this.V;setTimeout(()=>{if(!V.inside)return;const n=V.left();V.won=V.total-n;V.wonT=this.g.t;if(n>0)this.g.combat.sfx.play('cvRune',null,0.8);},350);}
  // ---- apresentações: a câmera vai até o alvo e volta, sem tirar o controle
  look(x,y,dur,title,sub){this.lk={x,y,t:0,dur};if(title){const E=this.el;E.querySelector('b').textContent=title;E.querySelector('span').textContent=sub||'';E.classList.add('on');document.body.classList.add('cena');}}
  endLook(){this.lk=null;this.el.classList.remove('on');document.body.classList.remove('cena');}
  leave(){this.endLook();this.reset();if(CAVE.boss)CAVE.boss.eye=0;}
  update(dt){const g=this.g,V=this.V,p=g.player,C=g.combat;
    for(const f of this.fuse)if((f.t-=dt)<=0)this.blow(f);this.fuse=this.fuse.filter(f=>f.t>0);
    // energia dos cristais das águas voa até ela
    for(const m of this.motes){m.t+=dt;if(m.t<0)continue;const d=norm(p.x-m.x,p.y-12-(p.z||0)-m.y),k=Math.min(1,m.t*2.2);m.vx=damp(m.vx,d.x*330*k,5,dt);m.vy=damp(m.vy,d.y*330*k,5,dt);m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.t>0.35&&Math.hypot(p.x-m.x,p.y-12-(p.z||0)-m.y)<12||m.t>3){m.end=true;const A=p.combat.attrs;if(p.combat.alive){A.en=Math.min(A.get('enMax'),A.en+5);A.hp=Math.min(A.get('hpMax'),A.hp+2);}if(!this.hT||g.t-this.hT>0.5){this.hT=g.t;C.sfx.play('cvHeal',null,0.9);}}}this.motes=this.motes.filter(m=>!m.end);
    for(const q of this.rocks){q.t+=dt;if(!q.hit&&q.t>=q.dur)this.land(q);}this.rocks=this.rocks.filter(q=>q.t<q.dur+0.05);
    CAVE_TRAPS.forEach((z,i)=>{this.trapT[i]-=dt;if(V.s.porta||this.trapT[i]>0||!p.combat.alive)return;const q=caveW(z);if(Math.hypot(p.x-q.x,p.y-q.y)<z[2]){this.trapT[i]=13;this.near(p.x+(p.vx||0)*0.8,p.y+(p.vy||0)*0.8,3,46);}});
    // um golpe muito forte solta pedras do teto perto dos inimigos
    if((this.shakeT-=dt)<=0&&g.camera.trauma>0.62&&!this.lk){this.shakeT=3.5;const e=C.enemies.filter(e=>e.combat.alive&&Math.hypot(e.x-p.x,e.y-p.y)<260);const a=e[(Math.random()*e.length)|0];if(a)this.near(a.x,a.y,2,34);if(this.batT<=0)this.startle();}
    // água: gotas do teto e passos
    if((this.dripT-=dt)<=0&&CAVE.decor){this.dripT=0.5+Math.random()*1.1;const P=CAVE.decor.pool[(Math.random()*CAVE.decor.pool.length)|0],a=Math.random()*TAU,d=Math.random()*0.7;this.ripple(P[0]+Math.cos(a)*P[2]*d,P[1]+Math.sin(a)*P[3]*d,10);}
    if((this.wade-=dt)<=0){this.wade=0.2;for(const a of[p,...C.enemies])if((a.z||0)<3&&Math.hypot(a.vx||0,a.vy||0)>22&&this.pool(a.x,a.y)){this.ripple(a.x,a.y,17);if(a===p)C.sfx.play('cvSplash',a,1);}}
    for(const r of this.rip)r.t+=dt;this.rip=this.rip.filter(r=>r.t<1.1);
    this.batT-=dt;if(!this.flock&&p.x>CAVE.x+560){this.flock=true;this.startle();}for(const b of this.bats){b.t+=dt;b.x+=b.vx*dt;b.y+=Math.sin(b.t*3.1+b.p)*46*dt-10*dt;}this.bats=this.bats.filter(b=>b.t<6);
    // primeira vez no salão: o colosso é apresentado e abre os olhos por um instante
    const B=CAVE.boss;if(!V.s.viu&&!this.lk&&p.combat.alive&&p.y<CAVE.door.cy-70){V.s.viu=true;V.save();this.look(B.cx,B.cy-112,5,'O Colosso Adormecido','Ele segura a montanha há mil anos. Não o acorde.');p.combat.status.add('invulneravel',{dur:5,source:'apresentação'});Music.sting('salao');this.eyeT=1.5;}
    if(this.eyeT>0&&(this.eyeT-=dt)<=0){this.eye=2.2;C.sfx.play('cvWake',null,1);g.camera.addTrauma(0.45);for(let i=0;i<9;i++)C.fx.burst('dust',B.cx+(Math.random()-0.5)*230,B.cy-10,80+Math.random()*100,{scale:1.1});}
    this.eye=Math.max(0,(this.eye||0)-dt);B.eye=damp(B.eye||0,this.eye>0?1:0,this.eye>0?7:3,dt);
    const L=this.lk,F=g.camera;if(L){L.t+=dt;if(L.t>L.dur||!p.combat.alive){this.endLook();if(V.foc)F.setFocus(V.foc,0.9);else F.clearFocus();}else F.setFocus(L,smooth01(Math.min(1,L.t/0.7,(L.dur-L.t)/0.8)));}}
  // ---- desenho no chão
  floor(c,t){const v=this.g.camera.view(),D=CAVE.decor;if(!D)return;c.save();c.lineCap='round';
    for(const[x,y,a,b]of D.pool){if(!inRect(expand(v,60),x,y))continue;c.save();c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.clip();c.globalCompositeOperation='lighter';if(!this.cheap)for(let i=0;i<5;i++){const u=(i+0.5)/5*2-1,yy=y+u*b*0.8,w=a*Math.sqrt(1-u*u)*0.7;c.strokeStyle=`rgba(120,255,235,${0.10+0.07*Math.sin(t*1.3+i*2)})`;c.lineWidth=1.1;c.beginPath();for(let k=0;k<=8;k++){const X=x-w+k/8*w*2;c.lineTo(X,yy+Math.sin(t*1.6+k*0.9+i)*1.3);}c.stroke();}
      for(const r of this.rip){if(!r.P||r.P[0]!==x)continue;const u=r.t/1.1;for(const o of[0,0.28]){const q=u-o;if(q<=0)continue;c.strokeStyle=`rgba(190,255,245,${0.5*(1-u)})`;c.lineWidth=1.2;c.beginPath();c.ellipse(r.x,r.y,r.r*q*1.7,r.r*q*0.8,0,0,TAU);c.stroke();}}c.restore();}
    // a cada batida, um clarão corre pelas veias até o colosso
    const B=CAVE.boss;if(v.y<CAVE.door.cy&&!this.cheap){const u=1-fract(t*1.25/TAU+0.42);c.globalCompositeOperation='lighter';for(let i=0;i<34&&i<D.vein.length;i++){const P=D.vein[i][0],n=P.length;if(n<4)continue;const k=u*(n+3)-1,a=Math.max(0,Math.floor(k)),b=Math.min(n-1,a+2);if(a>=b||k<0)continue;c.strokeStyle='rgba(255,90,100,.30)';c.lineWidth=5;c.beginPath();for(let j=a;j<=b;j++)c.lineTo(P[j][0],P[j][1]);c.stroke();c.strokeStyle='rgba(255,214,206,.85)';c.lineWidth=1.3;c.stroke();}c.globalCompositeOperation='source-over';}
    // aviso das pedras
    for(const q of this.rocks){const u=clamp(q.t/q.dur,0,1),R=q.r;c.globalAlpha=1;c.fillStyle=`rgba(4,1,6,${0.25+0.4*u})`;ell(c,q.x,q.y,R*(0.35+0.65*u),R*0.8*(0.35+0.65*u));c.fill();c.strokeStyle=`rgba(255,120,90,${0.45+0.4*Math.sin(t*16)*u})`;c.lineWidth=1.4;c.setLineDash([5,4]);c.beginPath();c.ellipse(q.x,q.y,R,R*0.8,0,0,TAU);c.stroke();c.setLineDash([]);}
    c.restore();}
  // ---- por cima das pessoas
  over(c,t){for(const q of this.rocks){const f=clamp((q.t-(q.dur-0.32))/0.32,0,1);if(f>0){const z=230*(1-f*f),r=new RNG(q.s);c.save();c.translate(q.x,q.y-z-8);c.rotate(f*2+q.s);c.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,R=q.r*r.range(0.42,0.62);c.lineTo(Math.cos(a)*R,Math.sin(a)*R);}c.closePath();c.fillStyle='#5b4e60';c.fill();c.strokeStyle='#1a121e';c.lineWidth=1.6;c.stroke();c.restore();}else for(let i=0;i<4;i++){const u=fract(t*1.7+i*0.27+q.s*0.1);c.fillStyle=`rgba(190,174,190,${0.5*(1-u)})`;c.fillRect(q.x+Math.sin(i*5+q.s)*q.r*0.6,q.y-130*(1-u),1.4,3.4);}}
    c.fillStyle='#0a060d';for(const b of this.bats){const w=6+2.4*Math.sin(b.t*19+b.p),h=Math.sin(b.t*19+b.p)*4.4;c.beginPath();c.moveTo(b.x,b.y-1.6);c.quadraticCurveTo(b.x-w*0.5,b.y-h-2.5,b.x-w-3,b.y-h);c.lineTo(b.x-w*0.45,b.y+1.6);c.lineTo(b.x,b.y+2.6);c.lineTo(b.x+w*0.45,b.y+1.6);c.lineTo(b.x+w+3,b.y-h);c.quadraticCurveTo(b.x+w*0.5,b.y-h-2.5,b.x,b.y-1.6);c.fill();}
    if(this.motes.length){c.save();c.globalCompositeOperation='lighter';for(const m of this.motes){if(m.t<0)continue;c.globalAlpha=0.9;c.drawImage(glowSprite('90,240,220'),m.x-8,m.y-8,16,16);c.fillStyle='#e6fffa';c.fillRect(m.x-1,m.y-1,2,2);}c.restore();}}
  // ---- depois da escuridão: feixe da saída, névoa e a luz da própria heroína
  air(c,v,t){const g=this.g,p=g.player,o=CAVE.out;c.globalCompositeOperation='lighter';
    if(inRect(expand(v,120),o.x,o.y)){for(let i=0;i<3;i++){c.globalAlpha=(0.13+0.04*Math.sin(t*0.7+i*2))*GFX.light;c.fillStyle=this.shaft||(this.shaft=(()=>{const q=c.createLinearGradient(0,o.y-60,0,o.y+58);q.addColorStop(0,'rgba(255,217,160,.75)');q.addColorStop(0.45,'rgba(255,205,150,.3)');q.addColorStop(1,'rgba(255,190,140,0)');return q;})());c.beginPath();c.moveTo(o.x-15+i*8,o.y-58);c.lineTo(o.x-1+i*8,o.y-58);c.lineTo(o.x+22+i*20,o.y+64);c.lineTo(o.x-34+i*20,o.y+64);c.fill();}}
    c.globalAlpha=0.15*GFX.light;c.drawImage(glowSprite(g.charId==='nara'?'190,130,255':'255,90,90'),p.x-62,p.y-(p.z||0)-60,124,100);
    if(APERF.lv<2){for(let i=0;i<6;i++){const w=v.w*0.75,x=v.x+fract(i*0.37+t*0.006*(i%2?1:-1)-v.x*0.0004)*(v.w+w)-w,y=v.y+v.h*(0.15+0.7*fract(i*0.61));c.globalAlpha=0.05+0.02*Math.sin(t*0.4+i);c.drawImage(glowSprite('150,120,170'),x,y-w*0.12,w,w*0.24);}}
    c.globalAlpha=1;}
}
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(this.cave&&!this.cave.live)this.cave.live=new CaveLive(this.cave);return r;};
 const E0=CaveSystem.prototype.arrive;CaveSystem.prototype.arrive=function(){this.live.reset();this.g.objects.restoreRegion({x:CAVE.x,y:CAVE.y,w:CAVE.w,h:CAVE.h});const r=E0.call(this);this.won=this.s.porta?7:0;this.wonT=-9;return r;};
 const D0=CaveSystem.prototype.depart;CaveSystem.prototype.depart=function(){if(this.live)this.live.leave();return D0.call(this);};
 const U0=CaveSystem.prototype.update;CaveSystem.prototype.update=function(dt){const r=U0.call(this,dt);if(this.inside&&this.live)this.live.update(dt);return r;};
 const O0=CaveSystem.prototype.openDoor;CaveSystem.prototype.openDoor=function(){const r=O0.call(this);if(this.live)this.live.look(CAVE.door.cx,CAVE.door.cy+10,2.6);Music.sting('vitoria');return r;};
 const AF=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){AF.call(this,c,g,v,cam,t);if(g.cave&&g.cave.inside&&g.cave.live)g.cave.live.over(c,t);};}
