/* ---------- 8F. MIRA · MAGIA DO CAOS E MANIPULAÇÃO DE ENERGIA (ETAPA 10) ----------
   Ataque básico por disparos alternados e habilidades ofensivas de energia carmesim, todas sobre o motor da etapa 08.
   Nomes, visuais e mecânicas são criações do jogo, inspiradas no tipo de poder de feiticeiras de quadrinhos e filmes.
   Lote A: disparos básicos + 01 a 05. */

// 8F.1 Domínio em sete níveis (cada habilidade declara o que evolui; o painel de testes pode alterar o nível)
const DOMINIO_NIVEIS=['Inicial','Aprendiz','Desenvolvido','Especialista','Mestre','Supremo','Transcendente'];
const DOM_CURVE={dano:0.12,alcance:0.05,tamanho:0.07,duracao:0.08,alvos:0.5,forca:0.1,eficiencia:-0.05,visual:0.15};
Object.assign(AbilityManager.prototype,{
  lv(id){const s=this.st.get(id);return s?s.level:1;},
  dom(id,key){const L=this.lv(id)-1,k=DOM_CURVE[key]||0;return key==='alvos'?Math.floor(L*k):Math.max(0.5,1+L*k);},
  power(){return(this.o===this.g.player&&this.g.training&&this.g.training.intMul)||1;},
  cost(def){const b=def.custo||0;return def.efic?Math.round(b*this.dom(def.id,'eficiencia')*10)/10:b;},
  areaOf(def){return def.efic?def.area*this.dom(def.id,'tamanho'):def.area;},
  setLevel(id,L){const s=this.st.get(id),D=this.def(id);if(!s||!D)return;s.level=clamp(L|0,1,D.dominio.max);s.xp=0;},
});

// 8F.2 Pontos das mãos (para disparos, energia entre os dedos e rastros)
function handSocket(o,side){const P=o.lastPose;if(!P)return{x:o.x,y:o.y,z:13,sy:o.y-13};const h=side<0?P.sockets.handL:P.sockets.handR,gy=P.root.y+(h.y-P.root.y)*FS;return{x:h.x,y:gy,z:h.z,sy:gy-h.z};}
function orbPoint(o){const a=handSocket(o,-1),b=handSocket(o,1);return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,sy:(a.sy+b.sy)/2};}
function fxConverge(fx,x,y,z,R,n,cols,o={}){const r=fx.rng;for(let i=0;i<n;i++){if(fx.parts.length>=fx.max)fx.parts.shift();const a=r.next()*TAU,d=R*(0.7+r.next()*0.3),dur=o.dur||0.3,sp=d/dur;
  fx.parts.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*0.6,z:z+(o.dz||0)*r.next(),vx:-Math.cos(a)*sp,vy:-Math.sin(a)*sp*0.6,vz:o.vz||0,age:0,dur,size:(o.size||1.2)*(0.6+r.next()*0.6),col:cols[(r.next()*cols.length)|0],
    glow:true,alpha:1,drag:0,grav:0,grow:0,shape:'mote',jit:0,spin:0,rot:0,sway:0,ph:0,seed:0});}}

// 8F.3 Identidade visual da energia carmesim: núcleo luminoso, estilhaços irregulares, filamentos de fumaça, correntes fluidas e luz temporária
const CC=['255,40,60','255,95,95','255,205,205'],CW=['255,50,70','255,95,110','205,30,60'];
Object.assign(FX_PRESETS,{
  _none:{n:0,spd:[0,0],up:[0,0],life:[0.1,0.1],size:[1,1],cols:['0,0,0']},
  cMuzzle:{n:4,shape:'shard',spd:[30,100],up:[0,30],life:[0.1,0.2],size:[0.7,1.5],cols:CC,jitter:300,spin:12,drag:6,grav:0,light:{r:22,life:0.1,col:'255,40,60',a:0.5}},
  cMuzzleBig:{n:9,shape:'shard',spd:[40,140],up:[0,40],life:[0.12,0.26],size:[0.9,1.9],cols:CC,jitter:340,spin:12,drag:6,grav:0,ring:{r:8,life:0.22,col:'255,60,80',w:1.2,style:'sigil'},light:{r:36,life:0.14,col:'255,40,60',a:0.6}},
  cHit:{n:7,shape:'shard',spd:[40,140],up:[10,70],life:[0.12,0.3],size:[0.8,1.8],cols:CC,jitter:340,spin:14,drag:5,grav:220,light:{r:26,life:0.12,col:'255,40,60',a:0.5}},
  cHitBig:{n:13,shape:'shard',spd:[50,180],up:[10,90],life:[0.15,0.35],size:[1,2.2],cols:CC,jitter:380,spin:14,drag:5,grav:220,ring:{r:14,life:0.3,col:'255,60,80',w:1.4,style:'sigil'},light:{r:44,life:0.18,col:'255,40,60',a:0.6}},
  cBurstSmall:{n:10,shape:'shard',spd:[50,170],up:[20,90],life:[0.15,0.35],size:[1,2],cols:CC,jitter:380,spin:14,drag:5,grav:220,ring:{r:16,life:0.3,col:'255,60,80',w:1.4,style:'sigil'},light:{r:44,life:0.18,col:'255,40,60',a:0.6}},
  cBurst:{n:24,shape:'shard',spd:[60,230],up:[20,130],life:[0.2,0.55],size:[1.2,2.8],cols:CC,jitter:420,spin:14,drag:4,grav:200,ring:{r:28,life:0.45,col:'255,60,80',w:2.4,style:'sigil'},light:{r:70,life:0.3,col:'255,40,60',a:0.7}},
  cBloom:{n:30,shape:'shard',spd:[70,260],up:[30,170],life:[0.25,0.6],size:[1.2,3],cols:CC,jitter:420,spin:14,drag:3.5,grav:220,ring:{r:30,life:0.55,col:'255,60,80',w:2.8,style:'sigil'},light:{r:110,life:0.5,col:'255,40,60',a:0.8}},
  cOrbStage:{n:8,shape:'shard',spd:[20,70],up:[0,30],life:[0.15,0.3],size:[0.7,1.4],cols:CC,jitter:300,spin:12,drag:5,grav:-20,ring:{r:9,life:0.28,col:'255,80,100',w:1.2,style:'sigil'},light:{r:30,life:0.2,col:'255,40,60',a:0.55}},
  cWisp:{n:1,shape:'wisp',spd:[4,18],up:[4,16],life:[0.3,0.55],size:[0.8,1.6],cols:CW,sway:40,jitter:170,drag:3,grav:-25},
  cWisps:{n:6,shape:'wisp',spd:[20,70],up:[8,30],life:[0.4,0.75],size:[0.9,1.8],cols:CW,sway:50,jitter:200,drag:3,grav:-30},
  cSmoke:{n:4,shape:'smoke',spd:[8,26],up:[6,18],life:[0.6,1.1],size:[2,3.6],cols:['70,12,24','45,8,16'],alpha:0.55,sway:25,jitter:60,drag:2,grav:-18,grow:3},
  cGround:{n:20,shape:'shard',spd:[110,230],up:[0,10],life:[0.3,0.6],size:[1,2.2],cols:CC,jitter:200,spin:10,drag:2.6,grav:420},
  cGroundSpark:{n:2,shape:'shard',spd:[20,60],up:[0,20],life:[0.15,0.3],size:[0.7,1.4],cols:CC,jitter:260,spin:12,drag:4,grav:300},
  cStreamHit:{n:3,shape:'shard',spd:[40,150],up:[10,70],life:[0.1,0.24],size:[0.7,1.6],cols:CC,jitter:400,spin:16,drag:4,grav:320,light:{r:30,life:0.12,col:'255,40,60',a:0.45}},
});
// Partículas de filamento (rastro curto, brilho aditivo) e fumaça escura (sem brilho)
const _fxUpd10=FxSystem.prototype.update;FxSystem.prototype.update=function(dt){_fxUpd10.call(this,dt);for(const p of this.parts){if(p.shape!=='wisp'&&p.shape!=='smoke')continue;const T=p.tr||(p.tr=[]);T.push(p.x,p.y-p.z);if(T.length>12)T.splice(0,2);}};
const _fxDraw10=FxSystem.prototype.draw;FxSystem.prototype.draw=function(c,v){const vv=expand(v,40);c.lineCap='round';c.lineJoin='round';
  for(const p of this.parts){if(p.shape!=='smoke'||!inRect(vv,p.x,p.y))continue;const T=p.tr;if(!T||T.length<4)continue;const u=1-p.age/p.dur;c.strokeStyle=`rgba(${p.col},${u*p.alpha})`;c.lineWidth=p.size;c.beginPath();c.moveTo(T[0],T[1]);for(let i=2;i<T.length;i+=2)c.lineTo(T[i],T[i+1]);c.stroke();}
  _fxDraw10.call(this,c,v);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const p of this.parts){if(p.shape!=='wisp'||!inRect(vv,p.x,p.y))continue;const T=p.tr;if(!T||T.length<4)continue;const u=1-p.age/p.dur,n=T.length;
    for(let i=2;i<n;i+=2){const k=i/n;c.strokeStyle=`rgba(${p.col},${u*k*0.8})`;c.lineWidth=p.size*(0.3+k*0.8);c.beginPath();c.moveTo(T[i-2],T[i-1]);c.lineTo(T[i],T[i+1]);c.stroke();}}
  c.restore();};

// Projéteis carmesins: núcleo claro, coroa irregular, dois filamentos entrelaçados no rastro e fumaça
const CHAOS_PROJ={behavior:'linear',z:12,dtype:'energetico',pierce:0,maxHits:1,energy:'caos',col:'255,45,65',core:'#ffe9ea',style:'chaos',hitSound:'hitEnergy'};
Object.assign(PROJECTILE_TYPES,{
  disparo_carmesim:Object.assign({},CHAOS_PROJ,{label:'Disparo carmesim',speed:540,range:300,life:1,radius:2,hitRadius:3.6,damage:6,force:70,objForce:900,stagger:0.08,fx:{muzzle:'_none',hit:'cHit'},sound:'chaosShot'}),
  disparo_carmesim_forte:Object.assign({},CHAOS_PROJ,{label:'Disparo duplo intensificado',speed:500,range:320,life:1.1,radius:3.4,hitRadius:5,damage:14,force:220,objForce:2600,stagger:0.3,fx:{muzzle:'_none',hit:'cHitBig'},sound:'chaosShot2'}),
  projetil_carmesim:Object.assign({},CHAOS_PROJ,{label:'Projétil Carmesim',speed:620,range:380,life:1.2,radius:3,hitRadius:4.6,damage:18,force:200,objForce:2400,stagger:0.25,fx:{muzzle:'_none',hit:'cHitBig'},sound:'chaosBolt'}),
  esfera_instavel:Object.assign({},CHAOS_PROJ,{label:'Esfera Instável',speed:300,range:300,life:2.4,radius:5,hitRadius:6.5,damage:20,force:260,objForce:2600,stagger:0.3,fx:{muzzle:'_none',hit:'cBurst'},sound:'chaosBolt',style:'chaosOrb'}),
});
const _pUpd10=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){_pUpd10.call(this,dt);const fx=this.cs.fx;
  for(const p of this.list){const st=p.def.style;if(st!=='chaos'&&st!=='chaosOrb')continue;p.wt=(p.wt||0)+dt;const every=st==='chaosOrb'?0.025:0.035;if(p.wt<every)continue;p.wt=0;fx.burst('cWisp',p.x,p.y,p.z,{scale:Math.max(1,p.radius/2.5)});if(st==='chaosOrb'&&Math.random()<0.4)fx.burst('cSmoke',p.x,p.y,p.z,{scale:0.4});}};
const _pDraw10=ProjectileSystem.prototype.draw;ProjectileSystem.prototype.draw=function(c,v){const all=this.list,mine=all.filter(p=>p.def.style==='chaos'||p.def.style==='chaosOrb');
  if(!mine.length)return _pDraw10.call(this,c,v);this.list=all.filter(p=>!mine.includes(p));try{_pDraw10.call(this,c,v);}finally{this.list=all;}drawChaosProjectiles(c,v,mine);};
function drawChaosProjectiles(c,v,L){const vv=expand(v,40),t=performance.now()/1000;
  for(const p of L){if(!inRect(vv,p.x,p.y))continue;c.fillStyle='rgba(0,0,0,.18)';ell(c,p.x,p.y,p.radius*1.1,p.radius*0.55);c.fill();}
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  for(const p of L){if(!inRect(vv,p.x,p.y))continue;const T=p.trail,R=p.radius,D=p.def,y0=p.y-p.z;
    if(T.length>2){c.beginPath();c.moveTo(T[0],T[1]-p.z);for(let i=2;i<T.length;i+=2)c.lineTo(T[i],T[i+1]-p.z);c.lineTo(p.x,y0);c.strokeStyle='rgba(255,70,90,.3)';c.lineWidth=R*1.8;c.stroke();
      for(const ph of[0,Math.PI]){c.beginPath();for(let i=0;i<T.length;i+=2){const k=i/T.length,w=Math.sin(i*0.9+t*26+ph)*R*1.1*k,x=T[i]-p.dy*w,y=T[i+1]-p.z+p.dx*w;i?c.lineTo(x,y):c.moveTo(x,y);}c.lineTo(p.x,y0);
        c.strokeStyle=ph?'rgba(255,150,160,.55)':`rgba(${D.col},.7)`;c.lineWidth=Math.max(0.5,R*0.55);c.stroke();}}
    const s=R*(5+Math.sin(t*40+p.x)*0.7);c.globalAlpha=0.6;c.drawImage(glowSprite(D.col),p.x-s,y0-s,s*2,s*2);c.globalAlpha=1;}
  c.restore();
  for(const p of L){if(!inRect(vv,p.x,p.y))continue;const R=p.radius,y0=p.y-p.z,D=p.def,n=D.style==='chaosOrb'?11:7;
    c.fillStyle=`rgba(${D.col},.9)`;c.beginPath();for(let k=0;k<=n;k++){const a=k/n*TAU+t*9,rr=R*(1.1+Math.random()*0.55);const x=p.x+Math.cos(a)*rr,y=y0+Math.sin(a)*rr;k?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();
    c.fillStyle=D.core;c.beginPath();c.arc(p.x,y0,R*0.55,0,TAU);c.fill();
    if(D.style==='chaosOrb'){c.strokeStyle='rgba(255,190,190,.8)';c.lineWidth=0.5;for(let k=0;k<3;k++){const a=t*7+k*TAU/3;c.beginPath();c.arc(p.x,y0,R*(1.5+k*0.25),a,a+1.6);c.stroke();}}}}

// 8F.4 Ataque básico: disparos alternados (direita, esquerda, duplo intensificado). Segurar o botão mantém a sequência
const MIRA_BOLTS=[
  {name:'Disparo carmesim (mão direita)',combo:1,hand:1,windup:0.06,recover:0.13,cd:0,cost:0,damage:6,force:70,objForce:900,speed:540,range:300,radius:2,proj:'disparo_carmesim',moveMul:0.92},
  {name:'Disparo carmesim (mão esquerda)',combo:2,hand:-1,windup:0.06,recover:0.13,cd:0,cost:0,damage:6,force:70,objForce:900,speed:540,range:300,radius:2,proj:'disparo_carmesim',moveMul:0.92},
  {name:'Disparo duplo intensificado',combo:3,hand:0,windup:0.13,recover:0.24,cd:0.28,cost:4,damage:14,force:220,objForce:2600,speed:500,range:320,radius:3.4,proj:'disparo_carmesim_forte',moveMul:0.8,blast:14},
];
function fireBolt(g,o,D,ang){const cs=g.combat,sides=D.hand===0?[1,-1]:[D.hand],hs=sides.map(s=>handSocket(o,s)),n=hs.length,pw=o.abilities?o.abilities.power():1;
  const hx=hs.reduce((a,h)=>a+h.x,0)/n,hy=hs.reduce((a,h)=>a+h.y,0)/n,hz=hs.reduce((a,h)=>a+h.z,0)/n;
  const p=cs.projectiles.fire(o,D.proj,ang,{damage:D.damage*pw,force:D.force,objForce:D.objForce,speed:D.speed,range:D.range,radius:D.radius,hitRadius:D.radius+1.6,ability:'basico',
    onEnd:D.blast?(q,why)=>{if(why!=='fizzle'&&why!=='block')Mech.explosion(g,o,q.x,q.y,D.blast*pw,4*pw,{exclude:[o],force:120,fx:D.blastFx||'cBurstSmall',z:q.z,label:D.blastLabel||'Estouro carmesim'});}:null});
  if(p){p.x=hx+Math.cos(ang)*2;p.y=hy+Math.sin(ang)*2;p.z=clamp(hz,9,13);p.trail.length=0;}
  for(const h of hs)cs.fx.burst(D.muzzle||(D.hand===0?'cMuzzleBig':'cMuzzle'),h.x,h.y,h.z,{dir:ang});return p;}
const _cbUpd10=Combatant.prototype.update;Combatant.prototype.update=function(dt){_cbUpd10.call(this,dt);const A=this.action;if(!A||A.kind!=='bolt')return;const D=A.def;
  if(A.phase==='windup'&&A.t>=D.windup){A.phase='recover';const ang=A.aimFn?A.aimFn():A.aim;A.aim=ang;fireBolt(this.g,this.o,D,ang);}
  if(A.t>=A.total){this.action=null;this.cd.melee=D.cd||0;this.combo=D.combo;this.comboEndT=this.now;}};
const _cbUpA10=Combatant.prototype.upperAnim;Combatant.prototype.upperAnim=function(){const A=this.action;if(A&&A.kind==='bolt')return{name:A.def.anim||'shot',u:clamp(A.t/A.total,0,1),hand:A.def.hand,w:A.def.windup/A.total};return _cbUpA10.call(this);};
const _cbSpd10=Combatant.prototype.speedMul;Combatant.prototype.speedMul=function(){const A=this.action;return _cbSpd10.call(this)*(A&&A.kind==='bolt'?A.def.moveMul:1);};
const _cbLbl10=Combatant.prototype.stateLabel;Combatant.prototype.stateLabel=function(){const A=this.action;if(this.alive&&A&&A.kind==='bolt')return`Disparando (${A.def.combo})`;return _cbLbl10.call(this);};
const _cbInt10=Combatant.prototype.interrupt;Combatant.prototype.interrupt=function(reason){if(this.action&&this.action.kind==='bolt')this.combo=0;return _cbInt10.call(this,reason);};
CombatSystem.prototype.playerBolt=function(){const p=this.g.player,cb=p.combat,A=cb.action;
  if(A){if(A.kind==='bolt'&&A.def.combo+cb.bufN<3){cb.bufN++;cb.buffer=0.4;}return;}
  if(cb.cd.melee>0){cb.bufN=1;cb.buffer=0.2;return;}
  const next=(this.time-cb.comboEndT<0.45&&cb.combo>0&&cb.combo<3)?cb.combo+1:1,BL=p.def.bolts||MIRA_BOLTS;let D=BL[next-1];if(D.cost&&!cb.spend(D.cost))D=BL[0]; // sem energia: disparo simples, sem custo
  const aim=this.playerAim();this.snapAim(p,aim);cb.action={kind:'bolt',def:D,t:0,phase:'windup',aim,aimFn:()=>this.playerAim(),total:D.windup+D.recover};};
const _pAtk10=CombatSystem.prototype.playerAttack;CombatSystem.prototype.playerAttack=function(){const p=this.g.player;if(!(p.def&&p.def.basico==='disparos'))return _pAtk10.call(this);
  const cb=p.combat;if(!cb.can('act'))return;if(p.carrying){this.fx.text(p.x,p.y,44,'solte o objeto (F) para atacar','#ffd27a',10);return;}if(cb.defending)return;if(p.abilities&&p.abilities.runBusy('maos'))return;cb.holdFire=true;this.playerBolt();};
const _pCtl10=CombatSystem.prototype.playerControl;CombatSystem.prototype.playerControl=function(dt){_pCtl10.call(this,dt);const g=this.g,p=g.player,cb=p.combat;if(!(p.def&&p.def.basico==='disparos'))return;
  if(!g.input.mouse.buttons[0]){cb.holdFire=false;return;}
  if(cb.holdFire&&g.state==='playing'&&cb.alive&&!cb.action&&cb.cd.melee<=0&&cb.buffer<=0&&!(g.abilities&&g.abilities.targeting))this.playerAttack();};

// 8F.5 Animações de conjuração próprias (camada 'upper'; os pés continuam livres para andar)
const v3lerp=(a,b,k)=>V3(lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.z,b.z,k));
const MIRA_POSES={
  shot(ch,i,S,C,cf,cr,shZ,L){const u=L.u,w=L.w||0.3,side=L.hand,k=u<w?smooth01(u/w):1-smooth01((u-w)/(1-w))*0.7;
    if(side===0)return V3(S.x+cf.x*(2.5+k*7.5)-cr.x*i*k*2.2,S.y+cf.y*(2.5+k*7.5)-cr.y*i*k*2.2,shZ-2+k*1.6);
    if(i===side)return V3(S.x+cf.x*(2+k*8.5)-cr.x*i*k*1.2,S.y+cf.y*(2+k*8.5)-cr.y*i*k*1.2,shZ-2+k*1.4);
    return V3(C.x+cf.x*3.2+cr.x*i*2.4,C.y+cf.y*3.2+cr.y*i*2.4,shZ-4.2);},
  flick(ch,i,S,C,cf,cr,shZ,L){if(i<0)return V3(C.x+cf.x*2.8-cr.x*2.4,C.y+cf.y*2.8-cr.y*2.4,shZ-4.5);
    if(L.ph==='prep'){const k=smooth01(L.u);return V3(S.x+cf.x*(2-k*1.5)+cr.x*k*0.8,S.y+cf.y*(2-k*1.5)+cr.y*k*0.8,shZ-2+k*3);}
    const k=L.u<0.3?smooth01(L.u/0.3):1-smooth01((L.u-0.3)/0.7)*0.6;return V3(S.x+cf.x*(0.5+k*9.5),S.y+cf.y*(0.5+k*9.5),shZ+1-k*2);},
  orb2(ch,i,S,C,cf,cr,shZ,L){if(L.ph==='rec'){const k=1-smooth01(L.u)*0.6;return V3(C.x+cf.x*(6+k*4)+cr.x*i*2*k,C.y+cf.y*(6+k*4)+cr.y*i*2*k,shZ-2.2+k);}
    const q=L.ph==='charge'?L.u:0,gap=1.6+q*3.2,fw=5.2+q*1.2,wob=Math.sin(ch.time*14+i)*0.3*q;return V3(C.x+cf.x*fw+cr.x*i*gap,C.y+cf.y*fw+cr.y*i*gap,shZ-3+wob+i*0.8*q);},
  stream(ch,i,S,C,cf,cr,shZ,L){const k=L.ph==='prep'?smooth01(L.u):L.ph==='rec'?1-smooth01(L.u)*0.6:1,wv=Math.sin(ch.time*7+i*0.8)*0.6;
    return V3(S.x+cf.x*(2+k*8)-cr.x*i*k*(2.4+wv*0.3),S.y+cf.y*(2+k*8)-cr.y*i*k*(2.4+wv*0.3),shZ-2+k*1.6+wv*0.4);},
  spread(ch,i,S,C,cf,cr,shZ,L){const P0=V3(C.x+cf.x*4.5-cr.x*i*1.2,C.y+cf.y*4.5-cr.y*i*1.2,shZ-0.5);
    if(L.ph==='prep'){const k=smooth01(L.u);return v3lerp(V3(S.x+cf.x*2,S.y+cf.y*2,shZ-6),P0,k);}
    const k=smooth01(Math.min(1,L.u*3)),rel=smooth01(Math.max(0,(L.u-0.6)/0.4));return v3lerp(P0,V3(S.x+cr.x*i*8.5*(1-rel*0.4)+cf.x*1,S.y+cr.y*i*8.5*(1-rel*0.4)+cf.y*1,shZ-0.5-rel*4),k);},
  conjure(ch,i,S,C,cf,cr,shZ,L){if(i<0)return V3(S.x+cf.x*3+cr.x*i*2.2,S.y+cf.y*3+cr.y*i*2.2,shZ-6.5);
    if(L.ph==='prep'){const k=smooth01(Math.min(1,L.u*2.5)),w=ch.time*9;return V3(S.x+cf.x*(3+k*6)+cr.x*Math.cos(w)*1.6*k,S.y+cf.y*(3+k*6)+cr.y*Math.cos(w)*1.6*k,shZ+k*3+Math.sin(w)*1.6*k);}
    const k=smooth01(Math.min(1,L.u*3));return V3(S.x+cf.x*(9-k*2),S.y+cf.y*(9-k*2),shZ+3-k*6);},
};
const _ch10=Character.prototype.combatHand;Character.prototype.combatHand=function(i,S,C,cf,cr,shZ){const L=this.anim.layers.upper;if(L&&!this.carrying&&MIRA_POSES[L.name]){const v=MIRA_POSES[L.name](this,i,S,C,cf,cr,shZ,L);if(v)return v;}return _ch10.call(this,i,S,C,cf,cr,shZ);};
const _hs10=Character.prototype.handSpreadFor;Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper,n=U&&U.name;
  if(n==='shot')return U.hand===0?[1,1]:U.hand>0?[0.5,1]:[1,0.5];if(n==='flick')return[0.5,U.ph==='prep'?0.6:1];if(n==='conjure')return[0.5,U.ph==='rec'?0.05:1];if(MIRA_POSES[n])return[1,1];return _hs10.call(this);};
const _abUp10=AbilityManager.prototype.upperAnim;AbilityManager.prototype.upperAnim=function(){for(const r of this.runs){const D=r.def;if(!D.anim||!MIRA_POSES[D.anim])continue;
    if(r.phase==='preparacao')return{name:D.anim,u:clamp(r.t/Math.max(D.preparo,0.01),0,1),ph:'prep'};if(r.phase==='carregamento')return{name:D.anim,u:r.charge,ph:'charge'};
    if(r.phase==='manutencao')return{name:D.anim,u:0.5,ph:'hold'};if(r.phase==='recuperacao'&&r.t<(D.recuperacao||0.1))return{name:D.anim,u:clamp(r.t/(D.recuperacao||0.1),0,1),ph:'rec'};}
  return _abUp10.call(this);};

// 8F.6 Habilidades ofensivas da Mira (dados)
const MIRA_ORIGEM={canonico:false,tipo:'Adaptação original do jogo',ref:'inspirada no tipo de poder de feiticeiras de quadrinhos e filmes (rajadas de magia instável); nome, visual e mecânica criados para o jogo'};
const MIRA_BASE={dono:'Mira Kastell',dominio:{max:7},desbloqueio:null,origem:MIRA_ORIGEM,efic:true,custoPorSeg:0,duracao:0};
const orbStage=k=>k<0.34?1:k<0.67?2:3;
Object.assign(ABILITY_DEFS,{
  mira_projetil:Object.assign({},MIRA_BASE,{id:'mira_projetil',nome:'Projétil Carmesim',nomeEn:'Crimson Bolt',icone:'mira_projetil',
    desc:'Disparo concentrado e muito rápido. Atinge com força, danifica objetos e estoura numa pequena explosão no impacto.',
    categoria:'ofensiva',sub:'Projéteis',ativacao:'toque',alvo:'direcao',alcance:380,intensidade:{fonte:'dominio'},dano:18,tipoDano:'energetico',custo:8,
    recarga:0.45,grupoRecarga:'disparo',recargaGrupo:0.12,preparo:0.08,recuperacao:0.16,area:12,maxAlvos:1,canais:['maos'],maos:'dir',anim:'flick',moveMul:0.85,
    vfx:'Núcleo claro, coroa instável, dois filamentos entrelaçados e fumaça no rastro; estouro com selo no impacto',sfx:'Estalo agudo e estouro grave',
    cancelaEm:['estado','esquiva','derrota'],compat:['barreira','recuperacao'],ambiente:'Empurra e danifica objetos; quebra vidro e madeira; o estouro atinge o que estiver em volta do impacto',
    evolucao:'Dano, alcance, raio do estouro e eficiência crescem com o domínio. A partir do nível 5 (Mestre) atravessa o primeiro alvo.'}),
  mira_esfera:Object.assign({},MIRA_BASE,{id:'mira_esfera',nome:'Esfera Instável',nomeEn:'Unstable Orb',icone:'mira_esfera',
    desc:'Segure para concentrar energia entre as mãos. A esfera cresce em três intensidades; ao soltar, é lançada e explode em área, atingindo vários alvos e objetos. Na terceira intensidade ela atrai objetos leves e se fragmenta em estouros menores.',
    categoria:'ofensiva',sub:'Projéteis carregados',ativacao:'carregamento',alvo:'direcao',alcance:320,carga:1.5,intensidade:{fonte:'carga',min:0.35,max:1},tipoDano:'energetico',
    niveisCarga:[{dano:16,raio:3.4,area:24,custo:10,vel:330,forca:200,alcance:260},{dano:30,raio:5.2,area:40,custo:18,vel:310,forca:320,alcance:290},{dano:50,raio:7.6,area:60,custo:28,vel:290,forca:480,alcance:320}],
    escala:{recarga:[0.9,2.6]},custoMin:10,costAt(m,r){const N=r.def.niveisCarga[orbStage(r.charge)-1];return Math.round(N.custo*m.dom(r.id,'eficiencia'));},
    consumoTxt:'10 / 18 / 28 conforme a intensidade (1, 2 ou 3)',intensTxt:'três intensidades pelo tempo de carga (1,5 s até a máxima)',
    grupoRecarga:'disparo',recargaGrupo:0.15,preparo:0,recuperacao:0.22,area:60,maxAlvos:12,canais:['maos'],maos:'ambas',anim:'orb2',moveMul:0.6,
    vfx:'Esfera irregular entre as mãos, filamentos ligando os dedos, selos a cada intensidade; explosão com estilhaços, fumaça e luz',sfx:'Zumbido crescente, acorde a cada intensidade e explosão',
    cancelaEm:['estado','esquiva','foco','derrota'],compat:['barreira'],ambiente:'Explosão empurra, lança e quebra objetos; na intensidade 3 atrai objetos leves próximos; reage à Torrente Carmesim',
    evolucao:'Dano, tamanho, alcance, força e eficiência crescem com o domínio. A partir do nível 4 a intensidade 3 se fragmenta em mais estouros.'}),
  mira_torrente:Object.assign({},MIRA_BASE,{id:'mira_torrente',nome:'Torrente Carmesim',nomeEn:'Crimson Torrent',icone:'mira_torrente',
    desc:'Enquanto o botão estiver pressionado, correntes de energia fluem das mãos na direção do cursor, empurrando e ferindo o que encontram. O consumo cresce enquanto ela é mantida; soltar encerra na hora.',
    categoria:'ofensiva',sub:'Correntes contínuas',ativacao:'canalizacao',alvo:'linha',alcance:190,intensidade:{fonte:'dominio'},dano:44,tipoDano:'energetico',custo:4,
    custoBase:11,custoCresc:7,custoMaxT:3,consumoTxt:'4 ao iniciar + 11/s, crescendo 7/s a cada segundo mantido (até 32/s)',
    recarga:0.6,preparo:0.1,recuperacao:0.16,area:0,maxAlvos:1,canais:['maos'],maos:'ambas',anim:'stream',moveMul:0.5,giro:6,intervalo:0.2,pressao:80,
    vfx:'Quatro correntes entrelaçadas e ondulantes, pulsos que percorrem o fluxo, filamentos de fumaça e brilho no ponto de contato',sfx:'Ronco contínuo com chiado',
    cancelaEm:['estado','concentracao','esquiva','foco','energia','derrota'],compat:['barreira'],ambiente:'Pressiona inimigos e objetos para trás; destrói objetos frágeis no caminho; detona a Esfera Instável em voo',
    evolucao:'Dano, alcance, pressão e eficiência crescem com o domínio; o fluxo fica mais largo e denso.'}),
  mira_onda:Object.assign({},MIRA_BASE,{id:'mira_onda',nome:'Onda Carmesim',nomeEn:'Crimson Surge',icone:'mira_onda',
    desc:'Reúne energia junto ao corpo e a libera numa onda que se expande pelo chão, repelindo inimigos, deslocando objetos e causando dano em área.',
    categoria:'controleFisico',sub:'Ondas',ativacao:'toque',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},dano:10,tipoDano:'impacto',forca:380,custo:20,
    recarga:4,preparo:0.2,recuperacao:0.32,area:62,expansao:0.34,maxAlvos:16,canais:['maos'],maos:'ambas',anim:'spread',moveMul:0.4,
    vfx:'Frente de onda irregular com selos, estilhaços correndo pelo chão, luz e distorção',sfx:'Pancada grave com sopro',
    cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Repele pessoas e inimigos, arrasta objetos, quebra objetos frágeis; NPCs próximos reagem com medo',
    evolucao:'Raio, dano, força e eficiência crescem com o domínio; a frente da onda ganha mais estilhaços e selos.'}),
  mira_eclosao:Object.assign({},MIRA_BASE,{id:'mira_eclosao',nome:'Eclosão Carmesim',nomeEn:'Crimson Bloom',icone:'mira_eclosao',
    desc:'Escolha um ponto distante: um selo marca a área enquanto a energia se concentra por um instante e então explode, atingindo todos ali, lançando objetos e iluminando o ambiente.',
    categoria:'ofensiva',sub:'Explosões à distância',ativacao:'selecaoArea',alvo:'circulo',alcance:230,intensidade:{fonte:'dominio'},dano:34,tipoDano:'energetico',forca:340,custo:26,
    recarga:5,preparo:0.55,recuperacao:0.3,area:40,maxAlvos:14,canais:['maos'],maos:'dir',anim:'conjure',moveMul:0.35,
    vfx:'Selo que se fecha sobre a área, energia convergindo, explosão com estilhaços, fumaça, distorção e clarão que ilumina o entorno',sfx:'Acorde subindo e explosão grave',
    cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Destrói objetos frágeis, lança objetos, derruba quem estiver no centro; NPCs reagem ao estrondo',
    evolucao:'Raio, dano, força e eficiência crescem com o domínio; a concentração fica mais curta a partir do nível 4.'}),
});

// 8F.7 Mecânicas
function miraPrepTime(m,D){return D.id==='mira_eclosao'&&m.lv(D.id)>=4?D.preparo*0.75:D.preparo;}
Object.assign(ABILITY_BEHAVIORS,{
  mira_projetil:{
    execute(m,r){const g=m.g,o=m.o,id='mira_projetil',D=r.def,a=m.aim(),pw=m.power(),L=m.lv(id),blast=D.area*m.dom(id,'tamanho')*pw,h=handSocket(o,1);r.aim=a;
      const p=Mech.projectile(g,o,'projetil_carmesim',a,{damage:D.dano*m.dom(id,'dano')*pw,range:D.alcance*m.dom(id,'alcance'),force:200*m.dom(id,'forca'),ability:id,radius:3*Math.min(1.4,m.dom(id,'tamanho')),
        onHit:(q,t)=>{m.gainXp(id,2);ABILITY_BEHAVIORS.mira_projetil.reactHit(m,q,t);},onEnd:(q,why)=>{if(why==='fizzle'||why==='block')return;Mech.explosion(g,o,q.x,q.y,blast,6*pw*m.dom(id,'dano'),{exclude:[o],force:160,fx:'cBurstSmall',z:q.z,label:'Estouro do Projétil Carmesim'});g.combat.fx.burst('cSmoke',q.x,q.y,q.z,{scale:0.6});}});
      if(p){p.x=h.x+Math.cos(a)*2;p.y=h.y+Math.sin(a)*2;p.z=clamp(h.z,9,13);p.trail.length=0;if(L>=5){p.pierce=1;p.maxHits=2;}}
      g.combat.fx.burst('cMuzzleBig',h.x,h.y,h.z,{dir:a,scale:m.dom(id,'visual')});g.combat.fx.burst('cWisps',h.x,h.y,h.z,{scale:0.5});}},
  mira_esfera:{
    chargeTick(m,r,dt){const g=m.g,o=m.o,fx=g.combat.fx,st=orbStage(r.charge),p=orbPoint(o);
      if(st!==(r.stage||1)){fx.burst('cOrbStage',p.x,p.y,p.z,{scale:0.6+st*0.3});g.combat.sfx.play('orbStage',o);m.note(`Esfera Instável: intensidade ${st}/3`);m.emit('mira_esfera:intensidade',{st});}r.stage=st;
      r.acc=(r.acc||0)+dt;if(r.acc>0.05){r.acc=0;fxConverge(fx,p.x,p.y,p.z,8+st*5,1+st,CC,{dur:0.22,size:0.9});if(Math.random()<0.35*st)fx.burst('cWisp',p.x,p.y,p.z);}
      if(st===3){for(const b of g.physics.bodies){if(b.carried||b.type!=='dynamic'||b.mass>12||Math.abs(b.x-o.x)>48||Math.abs(b.y-o.y)>48)continue;const d=Math.hypot(b.x-o.x,b.y-o.y);if(d>48||d<10)continue;const n=norm(o.x-b.x,o.y-b.y);b.applyImpulse(n.x*b.mass*90*dt,n.y*b.mass*90*dt,b.mass*30*dt);}}},
    execute(m,r){const g=m.g,o=m.o,id='mira_esfera',st=r.stage||orbStage(r.charge),N=r.def.niveisCarga[st-1],pw=m.power(),ds=m.dom(id,'tamanho'),a=m.aim(),p0=orbPoint(o);r.aim=a;
      const q=Mech.projectile(g,o,'esfera_instavel',a,{damage:N.dano*m.dom(id,'dano')*pw,range:N.alcance*m.dom(id,'alcance'),speed:N.vel,radius:N.raio*ds,hitRadius:N.raio*ds+1.5,force:N.forca*m.dom(id,'forca'),objForce:N.forca*10,
        tag:'mira_esfera',ability:id,data:{st,area:N.area*ds*pw,pw,frag:st===3?(m.lv(id)>=4?5:3):0},onHit:(q,t)=>{m.gainXp(id,2);ABILITY_BEHAVIORS.mira_esfera.reactHit(m,q,t);},onEnd:(p,why)=>ABILITY_BEHAVIORS.mira_esfera.burst(m,p,why)});
      if(q){q.x=p0.x+Math.cos(a)*3;q.y=p0.y+Math.sin(a)*3;q.z=clamp(p0.z,9,14);q.trail.length=0;}
      g.combat.fx.burst('cMuzzleBig',p0.x,p0.y,p0.z,{dir:a,scale:0.8+st*0.3});m.note(`Esfera Instável lançada na intensidade ${st}`);},
    burst(m,p,why){const g=m.g,D=p.data;if(why==='block'||(why==='fizzle'&&D.st<2))return;
      Mech.explosion(g,p.owner,p.x,p.y,D.area,p.damage*0.5,{exclude:[p.owner],force:p.force,fx:'cBurst',z:p.z,label:'Explosão da Esfera Instável',stagger:0.25+D.st*0.08});
      g.combat.fx.burst('cSmoke',p.x,p.y,p.z,{scale:0.5+D.st*0.4});g.combat.fx.burst('cWisps',p.x,p.y,p.z,{scale:D.st*0.6});
      if(D.frag){let n=D.frag;Mech.zone(g,{x:p.x,y:p.y,r:D.area,dur:0.1+n*0.1,interval:0.1,src:p.owner,custom:'none',label:'Fragmentos instáveis',tick:z=>{if(n<=0)return;n--;const a=Math.random()*TAU,d=D.area*(0.35+Math.random()*0.6),x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d*0.8;
        Mech.explosion(g,z.src,x,y,14*D.pw,6*D.pw,{exclude:[z.src],force:140,fx:'cBurstSmall',z:4,label:'Fragmento instável'});}});}
      m.gainXp('mira_esfera',3);m.emit('mira_esfera:explodiu',{x:p.x,y:p.y,st:D.st});},
    reacts:{'mira_torrente:tick'(m,ev){for(const p of m.g.combat.projectiles.list){if(p.dead||p.tag!=='mira_esfera'||p.owner!==ev.owner)continue;
      const dx=ev.x1-ev.x0,dy=ev.y1-ev.y0,L2=dx*dx+dy*dy||1,t=clamp(((p.x-ev.x0)*dx+(p.y-ev.y0)*dy)/L2,0,1),d=Math.hypot(ev.x0+dx*t-p.x,ev.y0+dy*t-p.y);if(d>p.radius+4)continue;
      p.data.area=Math.max(p.data.area,30)*1.35;p.damage*=1.3;p.data.st=3;m.note('Reação: a Torrente Carmesim detonou a Esfera Instável');m.emit('mira_esfera:reacao',{p});m.g.combat.projectiles.end(p,'hit');}}}},
  mira_torrente:{
    start(m,r){r.dir=m.aim();r.acc=0;r.wt=0;r.held=0;r.beam=null;},
    tick(m,r,dt){const g=m.g,o=m.o,D=r.def,id=D.id,cs=g.combat;r.held+=dt;
      const rate=(D.custoBase+D.custoCresc*Math.min(r.held,D.custoMaxT))*m.dom(id,'eficiencia');r.rate=rate;if(!m.pay(rate*dt)){m.cancel(r,'energia insuficiente');m.fail(D,'energia insuficiente');return;}
      r.dir+=clamp(angDiff(r.dir,m.aim()),-D.giro*dt,D.giro*dt);const hp=orbPoint(o),len=D.alcance*m.dom(id,'alcance'),x0=o.x+Math.cos(r.dir)*7,y0=o.y+Math.sin(r.dir)*7,hit=ABILITY_BEHAVIORS.feixe.cast(g,o,x0,y0,r.dir,len);
      r.beam={x0,y0,x1:hit.x,y1:hit.y,z:clamp(hp.z,8,15),hit,stream:true,w:m.dom(id,'tamanho')*m.power()};
      r.wt+=dt;if(r.wt>0.045){r.wt=0;const u=Math.random();cs.fx.burst('cWisp',lerp(x0,hit.x,u),lerp(y0,hit.y,u),r.beam.z);cs.fx.burst('cStreamHit',hit.x,hit.y,r.beam.z,{dir:r.dir+Math.PI});}
      r.acc+=dt;if(r.acc<D.intervalo)return;r.acc-=D.intervalo;const pw=m.power(),dir={x:Math.cos(r.dir),y:Math.sin(r.dir)};
      if(hit.t){Mech.damage(g,o,hit.t,{type:'energetico',amount:D.dano*D.intervalo*m.dom(id,'dano')*pw,dir,knock:hit.t.combat?D.pressao*m.dom(id,'forca'):0,objForce:D.pressao*9*m.dom(id,'forca'),lift:0.15,stagger:0.05,label:D.nome,origin:{x:x0,y:y0}});m.gainXp(id,0.5);}
      cs.sfx.play('stream',{x:hit.x,y:hit.y},0.7);cs.noise(hit.x,hit.y,o,0.6,'Uma torrente de energia vermelha por perto');m.emit('mira_torrente:tick',{owner:o,x0,y0,x1:hit.x,y1:hit.y});},
    end(m,r){r.beam=null;}},
  mira_onda:{
    prepTick(m,r,dt){const o=m.o,fx=m.g.combat.fx;r.acc=(r.acc||0)+dt;if(r.acc>0.04){r.acc=0;fxConverge(fx,o.x,o.y,6,26,3,CC,{dur:0.25,dz:16,size:1.1});}},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,cs=g.combat,R=m.areaOf(D)*m.power(),vis=m.dom(id,'visual');
      Mech.zone(g,{x:o.x,y:o.y,r:6,R,dur:D.expansao+0.3,interval:0,src:o,custom:'surge',hit:new Set(),lvl:m.lv(id),label:D.nome,tick:z=>this.front(m,z)});
      cs.fx.burst('cGround',o.x,o.y,0.5,{scale:vis});cs.fx.burst('cWisps',o.x,o.y,6,{scale:vis});cs.fx.burst('cSmoke',o.x,o.y,2,{scale:1.2});cs.fx.lights.push({x:o.x,y:o.y,z:4,r:R*1.4,age:0,dur:0.35,col:'255,40,60',a:0.55});
      cs.fx.distort(o.x,o.y,R*1.2,0.5);cs.sfx.play('surge',o);cs.noise(o.x,o.y,o,0.85,'Uma onda vermelha derrubou coisas por perto');if(o===g.player)g.camera.addTrauma(0.16);m.gainXp(id,2);},
    front(m,z){const g=m.g,D=z.def||m.def('mira_onda'),id=D.id,u=clamp(z.age/D.expansao,0,1),pw=m.power();z.r=lerp(6,z.R,1-(1-u)*(1-u));if(u>=1&&z.done)return;if(u>=1)z.done=true;
      const Q=Targeting.query(g,{type:'circle',x:z.x,y:z.y,r:z.r},{exclude:[z.src],max:D.maxAlvos+m.dom(id,'alvos')*2});
      for(const e of Q.actors.concat(Q.bodies,Q.statics)){if(z.hit.has(e))continue;z.hit.add(e);const ex=e.x??z.x,ey=e.y??z.y,d=Math.hypot(ex-z.x,ey-z.y),k=1-0.45*Math.min(1,d/z.R),dir=norm(ex-z.x,ey-z.y);
        if(e.combat)Mech.damage(g,z.src,e,{type:'impacto',amount:D.dano*m.dom(id,'dano')*pw*k,dir,knock:D.forca*m.dom(id,'forca')*k,stagger:0.35,down:!!(D.derruba&&d<z.R*0.5),label:D.nome,origin:{x:z.x,y:z.y}});
        else Mech.damage(g,z.src,e,{type:'impacto',amount:D.dano*1.4*m.dom(id,'dano')*pw*k,dir,objForce:D.forca*12*m.dom(id,'forca')*k,lift:0.4,label:D.nome});}
      if(Math.random()<0.8){const a=Math.random()*TAU;g.combat.fx.burst('cGroundSpark',z.x+Math.cos(a)*z.r,z.y+Math.sin(a)*z.r*0.6,0.5,{dir:a});}}},
  mira_eclosao:{
    prepTick(m,r,dt){const g=m.g,p=r.target,R=m.areaOf(r.def)*m.power(),u=clamp(r.t/r.def.preparo,0,1),fx=g.combat.fx;r.acc=(r.acc||0)+dt;
      if(!r.sfx){r.sfx=true;g.combat.sfx.play('bloomCharge',p);}
      if(r.acc>0.03){r.acc=0;fxConverge(fx,p.x,p.y,2,R*(1.1-u*0.4),3,CC,{dur:0.25,dz:10,size:1.2});if(Math.random()<0.5)fx.burst('cWisp',p.x+(Math.random()-0.5)*R,p.y+(Math.random()-0.5)*R*0.6,1);}},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,cs=g.combat,p=r.target,pw=m.power(),vis=m.dom(id,'visual');let R=m.areaOf(D)*pw,mul=1;
      const vx=cs.zones.find(z=>z.custom==='vortex'&&z.src===o&&Math.hypot(z.x-p.x,z.y-p.y)<R+z.r);if(vx){mul=1.35;R*=1.15;vx.age=Math.max(vx.age,vx.dur-0.25);m.note('Reação: o Vórtice concentrou os alvos para a Eclosão');m.emit('combo:vortice',{});}
      const Q=Mech.explosion(g,o,p.x,p.y,R,D.dano*m.dom(id,'dano')*pw*mul,{exclude:[o],force:D.forca*m.dom(id,'forca'),fx:'cBloom',z:4,label:D.nome,stagger:0.4});
      for(const a of Q.actors)if(a.combat&&a.combat.alive&&!a.combat.noDown&&Math.hypot(a.x-p.x,a.y-p.y)<R*0.4){a.combat.fallDir=norm(a.x-p.x,a.y-p.y);a.combat.status.add('derrubado',{dur:0.9,source:o});}
      cs.fx.burst('cSmoke',p.x,p.y,3,{scale:1.6*vis});cs.fx.burst('cWisps',p.x,p.y,4,{scale:vis});cs.fx.burst('cGround',p.x,p.y,0.5,{scale:0.6*vis});
      cs.fx.lights.push({x:p.x,y:p.y,z:6,r:R*3.2,age:0,dur:0.6,col:'255,50,70',a:0.6});cs.fx.distort(p.x,p.y,R*1.5,0.55);cs.sfx.play('bloom',p);
      Mech.zone(g,{x:p.x,y:p.y,r:R,dur:1.4,interval:1,src:o,custom:'scar',label:'Marcas da eclosão'});
      if(Math.hypot(g.player.x-p.x,g.player.y-p.y)<220)g.camera.addTrauma(0.3);r.hits=Q.actors.length;m.gainXp(id,1+Q.actors.length*2);m.emit('mira_eclosao:explodiu',{x:p.x,y:p.y,r:R});}},
});
// Concentração mais curta com domínio alto: o preparo é lido na hora de começar
const _abStart10=AbilityManager.prototype.start;AbilityManager.prototype.start=function(def,opts){if(def.id==='mira_eclosao'){const d=Object.assign(Object.create(def),{preparo:miraPrepTime(this,def)});const r=_abStart10.call(this,d,opts);if(r)r.def=d;return r;}return _abStart10.call(this,def,opts);};

// 8F.8 Desenho: energia nas mãos (brilho, filamentos entre os dedos e rastros), carga da esfera, torrente, preparo e zonas
function miraHandEnergy(o){const cb=o.combat,M=o.abilities;let L=0,R=0;const A=cb&&cb.action;
  if(A&&A.kind==='bolt'){const D=A.def,k=A.phase==='windup'?0.4+0.6*A.t/D.windup:Math.max(0,1-(A.t-D.windup)/D.recover);if(D.hand>=0)R=Math.max(R,k);if(D.hand<=0)L=Math.max(L,k);}
  if(M)for(const r of M.runs){if(!r.def.maos)continue;const k=r.phase==='recuperacao'?Math.max(0,1-r.t/(r.def.recuperacao||0.1)):r.phase==='carregamento'?0.5+r.charge*0.5:r.phase==='preparacao'?clamp(r.t/Math.max(0.01,r.def.preparo),0.3,1):1;
    if(r.def.maos!=='esq')R=Math.max(R,k);if(r.def.maos!=='dir')L=Math.max(L,k);}
  return{L:clamp(L,0,1),R:clamp(R,0,1)};}
function drawHandEnergy(c,o,t){if(!o.lastPose)return;const E=miraHandEnergy(o),T=o._htr||(o._htr={l:[],r:[]});c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const s of[-1,1]){const k=s<0?E.L:E.R,tr=s<0?T.l:T.r,h=handSocket(o,s);
    if(k>0.05){tr.push(h.x,h.sy);if(tr.length>16)tr.splice(0,2);}else if(tr.length)tr.splice(0,2);
    for(let i=2;i<tr.length;i+=2){const q=i/tr.length;c.strokeStyle=`rgba(255,50,70,${q*0.5*Math.max(k,0.3)})`;c.lineWidth=0.4+q*2;c.beginPath();c.moveTo(tr[i-2],tr[i-1]);c.lineTo(tr[i],tr[i+1]);c.stroke();}
    if(k<=0.05)continue;const s2=2.5+k*4+Math.sin(t*30+s)*0.6;c.globalAlpha=0.5+0.4*k;c.drawImage(glowSprite('255,40,60'),h.x-s2,h.sy-s2,s2*2,s2*2);c.globalAlpha=1;
    c.strokeStyle=`rgba(255,190,190,${0.55*k})`;c.lineWidth=0.35;for(let j=0;j<3;j++){const a=t*12+j*2.1+s,r1=1.2+Math.random()*1.6*k;c.beginPath();c.moveTo(h.x+Math.cos(a)*0.6,h.sy+Math.sin(a)*0.6);c.quadraticCurveTo(h.x+Math.cos(a+0.8)*r1,h.sy+Math.sin(a+0.8)*r1,h.x+Math.cos(a+1.6)*r1*1.3,h.sy+Math.sin(a+1.6)*r1*1.3);c.stroke();}}
  c.restore();}
function drawUnstableOrb(c,M,r,t,cam){const o=M.o,id='mira_esfera',st=r.stage||orbStage(r.charge),N=r.def.niveisCarga[st-1],p=orbPoint(o),ds=M.dom(id,'tamanho'),lw=1/cam.zoom;
  const within=st===1?r.charge/0.34:st===2?(r.charge-0.34)/0.33:(r.charge-0.67)/0.33,rad=N.raio*ds*(0.75+0.25*clamp(within,0,1))*(0.92+0.08*Math.sin(t*22)),hl=handSocket(o,-1),hr=handSocket(o,1);
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.4+st*0.1;const s=rad*(3+st*0.7);c.drawImage(glowSprite('255,40,60'),p.x-s,p.sy-s,s*2,s*2);c.globalAlpha=1;
  c.strokeStyle='rgba(255,140,150,.7)';c.lineWidth=0.45;for(const h of[hl,hr])for(let j=0;j<2;j++){c.beginPath();c.moveTo(h.x,h.sy);const mx=(h.x+p.x)/2+(Math.random()-0.5)*2.4,my=(h.sy+p.sy)/2+(Math.random()-0.5)*2.4;c.quadraticCurveTo(mx,my,p.x+(h.x-p.x)*0.3,p.sy+(h.sy-p.sy)*0.3);c.stroke();}
  c.restore();
  c.fillStyle='rgba(255,45,65,.92)';c.beginPath();for(let k=0;k<=12;k++){const a=k/12*TAU+t*(4+st*2),rr=rad*(1+(Math.sin(a*3+t*17)*0.12+Math.random()*0.14)*st*0.6);const x=p.x+Math.cos(a)*rr,y=p.sy+Math.sin(a)*rr;k?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();
  c.fillStyle='#ffe9ea';c.beginPath();c.arc(p.x-rad*0.15,p.sy-rad*0.15,rad*0.5,0,TAU);c.fill();
  c.strokeStyle='rgba(255,200,200,.85)';c.lineWidth=0.5;for(let k=0;k<st;k++){const a=t*(5+k)+k*TAU/3;drawGlyph(c,p.x+Math.cos(a)*rad*1.9,p.sy+Math.sin(a)*rad*1.3,rad*0.4,a,k+st);}
  for(let k=0;k<3;k++){c.fillStyle=k<st?'rgba(255,120,130,.95)':'rgba(255,255,255,.18)';c.beginPath();c.arc(p.x-3+k*3,p.sy-rad-4,0.9,0,TAU);c.fill();}
  const a=M.aim(),rg=N.alcance*M.dom(id,'alcance'),ex=o.x+Math.cos(a)*rg,ey=o.y+Math.sin(a)*rg,A=N.area*ds*M.power();c.setLineDash([3*lw,4*lw]);c.strokeStyle=`rgba(255,80,100,${0.25+0.15*st})`;c.lineWidth=lw;c.beginPath();c.moveTo(o.x,o.y-12);c.lineTo(ex,ey-12);c.stroke();c.setLineDash([]);
  c.strokeStyle='rgba(255,80,100,.32)';ell(c,ex,ey,A,A*0.6);c.stroke();}
function drawStream(c,r,B,t){const z=B.z,dx=B.x1-B.x0,dy=B.y1-B.y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,n=Math.max(8,Math.ceil(L/7)),w0=Math.min(1,(r.held||0)*5+0.3),W=B.w||1;
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  for(const[col,w,a]of[['200,20,50',13,0.14],['255,50,70',7,0.24]]){c.strokeStyle=`rgba(${col},${a*w0})`;c.lineWidth=w*W*(0.85+0.15*Math.sin(t*9));c.beginPath();
    for(let k=0;k<=n;k++){const u=k/n,off=Math.sin(u*5-t*7)*1.2*Math.sin(u*Math.PI)*W,x=B.x0+dx*u+nx*off,y=B.y0+dy*u-z+ny*off;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
  for(let s=0;s<5;s++){const ph=s*1.7,amp=(2.4+s*0.9)*W,fr=3+s*1.3,spd=10+s*3;c.strokeStyle=s===0?`rgba(255,228,228,${0.75*w0})`:`rgba(255,${60+s*28},${75+s*18},${(0.75-s*0.1)*w0})`;c.lineWidth=s===0?0.8:1.9-s*0.25;c.beginPath();
    for(let k=0;k<=n;k++){const u=k/n,env=Math.sin(Math.min(1,u*1.6)*Math.PI*0.5)*(1-u*0.15),off=(Math.sin(u*L/fr*0.35-t*spd+ph)+0.5*Math.sin(u*L/fr*0.9+t*spd*0.6+ph*2))*amp*env*(s===0?0.35:1),x=B.x0+dx*u+nx*off,y=B.y0+dy*u-z+ny*off;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
  for(let k=0;k<3;k++){const u=fract(t*2.2+k/3),x=B.x0+dx*u,y=B.y0+dy*u-z,s=(4+Math.sin(u*Math.PI)*3)*W;c.globalAlpha=0.6*Math.sin(u*Math.PI)*w0;c.drawImage(glowSprite('255,60,80'),x-s,y-s,s*2,s*2);}
  const s=(10+Math.sin(t*30)*2)*W;c.globalAlpha=0.8;c.drawImage(glowSprite('255,50,70'),B.x1-s,B.y1-z-s,s*2,s*2);c.globalAlpha=1;c.restore();}
const ZONE_DRAW={
  none(){},
  surge(c,z,t,lw){const u=clamp(z.age/(z.dur-0.3),0,1),fade=z.age>z.dur-0.3?(z.dur-z.age)/0.3:1,R=z.r,n=48;
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,40,60,${0.08*fade})`;ell(c,z.x,z.y,R,R*0.6);c.fill();
    for(const[w,a,j]of[[3.4,0.35,2.2],[1.3,0.9,1.2]]){c.strokeStyle=`rgba(255,${a>0.5?150:50},${a>0.5?160:70},${a*fade})`;c.lineWidth=w*lw*2;c.beginPath();
      for(let k=0;k<=n;k++){const a2=k/n*TAU,rr=R+Math.sin(a2*7+t*14)*j+(Math.random()-0.5)*j;const x=z.x+Math.cos(a2)*rr,y=z.y+Math.sin(a2)*rr*0.6;k?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.stroke();}
    c.strokeStyle=`rgba(255,120,130,${0.6*fade})`;c.lineWidth=0.5;const g=Math.max(6,Math.round(R/6)+z.lvl);for(let k=0;k<g;k++){const a2=k/g*TAU+u;drawGlyph(c,z.x+Math.cos(a2)*R*0.86,z.y+Math.sin(a2)*R*0.86*0.6,1.4,a2,k);}c.restore();},
  scar(c,z,t,lw){const u=z.age/z.dur,a=(1-u)*0.8,R=z.r;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,60,70,${a})`;c.lineWidth=lw*1.6;
    const rng=new RNG((z.x|0)*31+(z.y|0));for(let k=0;k<9;k++){const a0=rng.next()*TAU;let x=z.x,y=z.y;c.beginPath();c.moveTo(x,y);for(let s=0;s<4;s++){const aa=a0+(rng.next()-0.5)*0.9,l=R*0.22*(0.6+rng.next()*0.6);x+=Math.cos(aa)*l;y+=Math.sin(aa)*l*0.6;c.lineTo(x,y);}c.stroke();}
    c.globalAlpha=a*0.5;const s=R*1.2;c.drawImage(glowSprite('255,40,60'),z.x-s,z.y-s*0.6,s*2,s*1.2);c.restore();},
};
const PREP_DRAW={
  mira_eclosao(c,M,r,t,lw){const p=r.target,R=M.areaOf(r.def)*M.power(),u=clamp(r.t/r.def.preparo,0,1),k=1.3-0.3*smooth01(u);c.save();c.globalCompositeOperation='lighter';
    c.fillStyle=`rgba(255,40,60,${0.06+u*0.14})`;ell(c,p.x,p.y,R,R*0.6);c.fill();c.strokeStyle=`rgba(255,90,100,${0.5+u*0.4})`;c.lineWidth=lw*1.6;ell(c,p.x,p.y,R*k,R*k*0.6);c.stroke();ell(c,p.x,p.y,R*k*0.72,R*k*0.72*0.6);c.stroke();
    c.lineWidth=0.6;const n=10;for(let j=0;j<n;j++){const a=j/n*TAU+t*(1+u*4);drawGlyph(c,p.x+Math.cos(a)*R*k*0.86,p.y+Math.sin(a)*R*k*0.86*0.6,1.8,a,j);}
    c.beginPath();for(let j=0;j<6;j++){const a=j*TAU/6-t*0.8,a2=a+TAU/3;c.moveTo(p.x+Math.cos(a)*R*k*0.72,p.y+Math.sin(a)*R*k*0.72*0.6);c.lineTo(p.x+Math.cos(a2)*R*k*0.72,p.y+Math.sin(a2)*R*k*0.72*0.6);}c.stroke();
    c.globalAlpha=0.3+u*0.5;const s=8+u*10;c.drawImage(glowSprite('255,40,60'),p.x-s,p.y-6-s,s*2,s*2);c.restore();},
  mira_onda(c,M,r,t,lw){const o=M.o,u=clamp(r.t/r.def.preparo,0,1),R=10+u*8;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,70,90,${0.3+u*0.5})`;c.lineWidth=lw*1.5;ell(c,o.x,o.y,R,R*0.6);c.stroke();c.restore();},
};
const _abOrb10=AbilityFx.orb;AbilityFx.orb=function(c,M,r,S,t,cam){if(r.id==='mira_esfera')return drawUnstableOrb(c,M,r,t,cam);return _abOrb10.call(this,c,M,r,S,t,cam);};
const _abBeam10=AbilityFx.beam;AbilityFx.beam=function(c,r,B,S,t){if(B.stream)return drawStream(c,r,B,t);return _abBeam10.call(this,c,r,B,S,t);};
const _abDraw10=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw10.call(this,c,g,v,cam,t);const M=g.abilities;if(!M)return;const lw=1/cam.zoom;
  for(const r of M.runs)if(r.phase==='preparacao'&&PREP_DRAW[r.id])PREP_DRAW[r.id](c,M,r,t,lw);if(M.o.def&&M.o.def.energy==='runica')drawHandEnergy(c,M.o,t);};
// Filamentos saindo das mãos enquanto há energia acumulada
const _abUpd10=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd10.call(this,dt);const o=this.o;if(!(o.def&&o.def.energy==='runica')||!o.lastPose)return;const E=miraHandEnergy(o),fx=this.g.combat.fx;
  for(const s of[-1,1]){const k=s<0?E.L:E.R;if(k>0.3&&Math.random()<dt*14*k){const h=handSocket(o,s);fx.burst('cWisp',h.x,h.y,h.z);}}};

// 8F.9 Ícones, sons e interface
Object.assign(ICON_COLORS,{mira_projetil:'#ff4a5e',mira_esfera:'#ff3d55',mira_torrente:'#ff5a6a',mira_onda:'#ff6a78',mira_eclosao:'#ff4258'});
Object.assign(ICON_DRAW,{
  mira_projetil(c,s,col){c.lineCap='round';for(const[ph,a]of[[0,0.8],[Math.PI,0.5]]){c.strokeStyle=col;c.globalAlpha=a;c.lineWidth=s*0.05;c.beginPath();for(let k=0;k<=10;k++){const u=k/10,x=s*(0.14+u*0.46),y=s*(0.66-u*0.2)+Math.sin(u*9+ph)*s*0.05*(1-u);k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.globalAlpha=1;
    c.fillStyle=col;c.beginPath();for(let k=0;k<=7;k++){const a=k/7*TAU,r=s*(0.15+(k%2)*0.05);c.lineTo(s*0.66+Math.cos(a)*r,s*0.44+Math.sin(a)*r);}c.closePath();c.fill();c.fillStyle='#ffe9ea';c.beginPath();c.arc(s*0.66,s*0.44,s*0.07,0,TAU);c.fill();},
  mira_esfera(c,s,col){const g=c.createRadialGradient(s*0.46,s*0.44,s*0.02,s*0.5,s*0.5,s*0.3);g.addColorStop(0,'#fff');g.addColorStop(0.45,col);g.addColorStop(1,'rgba(120,10,30,.9)');c.fillStyle=g;c.beginPath();
    for(let k=0;k<=12;k++){const a=k/12*TAU,r=s*(0.24+(k%3===0?0.05:0));c.lineTo(s*0.5+Math.cos(a)*r,s*0.5+Math.sin(a)*r);}c.closePath();c.fill();c.fillStyle=col;for(let k=0;k<3;k++){c.beginPath();c.arc(s*(0.36+k*0.14),s*0.16,s*0.04,0,TAU);c.fill();}
    c.strokeStyle=col;c.lineWidth=s*0.03;c.beginPath();c.moveTo(s*0.14,s*0.66);c.quadraticCurveTo(s*0.2,s*0.5,s*0.28,s*0.55);c.moveTo(s*0.86,s*0.66);c.quadraticCurveTo(s*0.8,s*0.5,s*0.72,s*0.55);c.stroke();},
  mira_torrente(c,s,col){c.lineCap='round';for(let j=0;j<3;j++){c.strokeStyle=j?col:'#ffe0e0';c.globalAlpha=j?0.75:1;c.lineWidth=s*(j?0.05:0.035);c.beginPath();for(let k=0;k<=16;k++){const u=k/16,x=s*(0.14+u*0.74),y=s*0.5+Math.sin(u*10+j*2.1)*s*0.09*Math.sin(u*Math.PI);k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.globalAlpha=1;
    c.fillStyle=col;c.beginPath();c.arc(s*0.14,s*0.5,s*0.08,0,TAU);c.fill();},
  mira_onda(c,s,col){c.strokeStyle=col;for(let j=0;j<3;j++){c.globalAlpha=1-j*0.28;c.lineWidth=s*(0.06-j*0.012);c.beginPath();for(let k=0;k<=30;k++){const a=k/30*TAU,r=s*(0.14+j*0.12)+Math.sin(a*7)*s*0.015;c.lineTo(s*0.5+Math.cos(a)*r,s*0.56+Math.sin(a)*r*0.62);}c.closePath();c.stroke();}c.globalAlpha=1;
    c.fillStyle=col;c.fillRect(s*0.47,s*0.3,s*0.06,s*0.24);c.beginPath();c.arc(s*0.5,s*0.27,s*0.05,0,TAU);c.fill();},
  mira_eclosao(c,s,col){c.strokeStyle=col;c.lineWidth=s*0.03;c.beginPath();c.ellipse(s*0.5,s*0.7,s*0.34,s*0.12,0,0,TAU);c.stroke();c.fillStyle=col;c.beginPath();
    for(let k=0;k<=12;k++){const a=k/12*TAU-Math.PI/2,r=k%2?s*0.12:s*0.3;c.lineTo(s*0.5+Math.cos(a)*r,s*0.46+Math.sin(a)*r);}c.closePath();c.fill();c.fillStyle='#ffe9ea';c.beginPath();c.arc(s*0.5,s*0.46,s*0.07,0,TAU);c.fill();},
});
Object.assign(SFX,{
  chaosShot:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:700+Math.random()*120,f1:260,dur:0.09,g:0.06*g,lp:1800});S.hiss(o,t,{dur:0.07,g:0.05*g,type:'bandpass',f:1600,f1:700,q:1.4});},
  chaosShot2:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:420,f1:120,dur:0.18,g:0.1*g,lp:1400});S.hiss(o,t,{dur:0.16,g:0.08*g,f:1200,f1:300});},
  chaosBolt:(S,o,t,g)=>{S.tone(o,t,{type:'square',f0:980,f1:200,dur:0.16,g:0.07*g,lp:2400});S.tone(o,t,{f0:160,f1:70,dur:0.14,g:0.16*g});S.hiss(o,t,{dur:0.1,g:0.06*g,type:'highpass',f:2600});},
  orbStage:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:220,f1:440,dur:0.16,g:0.07*g});S.tone(o,t,{type:'sine',f0:330,f1:660,dur:0.2,g:0.05*g});},
  stream:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:110+Math.random()*30,dur:0.12,g:0.045*g,lp:700});S.hiss(o,t,{dur:0.11,g:0.05*g,type:'bandpass',f:900+Math.random()*400,q:1.1});},
  surge:(S,o,t,g)=>{S.tone(o,t,{f0:150,f1:45,dur:0.5,g:0.34*g});S.tone(o,t,{type:'sawtooth',f0:300,f1:90,dur:0.35,g:0.05*g,lp:900});S.hiss(o,t,{dur:0.45,g:0.14*g,f:1400,f1:200,a:0.02});},
  bloomCharge:(S,o,t,g)=>S.tone(o,t,{type:'sine',f0:200,f1:520,dur:0.5,g:0.06*g,a:0.1}),
  bloom:(S,o,t,g)=>{S.tone(o,t,{f0:80,f1:30,dur:0.6,g:0.42*g});S.hiss(o,t,{dur:0.5,g:0.2*g,f:800,f1:150});S.tone(o,t,{type:'sawtooth',f0:600,f1:100,dur:0.3,g:0.05*g,lp:1500});},
});
// Mira: disparos como ataque básico, novas habilidades no lugar das experimentais equivalentes e conjuntos próprios
Object.assign(CHARACTER_DEFS.mira,{basico:'disparos'});CHARACTER_DEFS.mira.animations.attack='disparos';
CHARACTER_DEFS.mira.abilities={disponiveis:['mira_projetil','mira_esfera','mira_torrente','mira_onda','mira_eclosao','barreira','recuperacao'],
  sets:[['mira_projetil','mira_esfera','mira_torrente','mira_onda','mira_eclosao'],[],['barreira','recuperacao'],[],[]],
  setNames:['Magia do Caos','Manifestações avançadas','Proteção (experimental)','Livre','Livre']};
CHARACTER_DEFS.mira.ui.catalogoSub='Magia do Caos · etapa 10';
for(const el of document.querySelectorAll('[data-ver]'))el.textContent=el.dataset.ver==='label'?VERSION.label:`${VERSION.label} | ${VERSION.stage}`; // rótulos de versão sempre vindos de VERSION
/* 8F (lotes B e C): habilidades 06–12, combinações, tecla R (especial), estados de infortúnio e contenção, lançamento vertical e painel de testes */

// 8F.10 Estados e alvos novos
Object.assign(STATUS_DEFS,{
  azar:{label:'Infortúnio',icon:'☍',color:'#ff6a9a',dmgTakenMul:1.25,stack:'refresh',cancelOn:['derrotado']},
  contido:{label:'Contido',icon:'≋',color:'#ff8a8a',blocks:{dodge:true},stack:'refresh',cancelOn:['derrotado']},
});
TARGET_MODES.qualquer='Inimigo, pessoa ou objeto sob o cursor';
const _spd10b=Combatant.prototype.speedMul;Combatant.prototype.speedMul=function(){let m=_spd10b.call(this);if(this.status.has('contido'))m*=0.4;return m;};
function cursorPoint(m,R){const o=m.o,w=m.g.mouseWorld,d=Math.hypot(w.x-o.x,w.y-o.y),k=d>R?R/d:1;return{x:o.x+(w.x-o.x)*k,y:o.y+(w.y-o.y)*k};}
function ctrOf(e){if(e.x!=null&&!isNaN(e.x))return{x:e.x,y:e.y};const C=e.collider;return C.type==='rect'?{x:C.x+C.w/2,y:C.y+C.h/2}:{x:C.x,y:C.y};}
function fxSwirl(fx,x,y,R,n,dir=1){const r=fx.rng;for(let i=0;i<n;i++){if(fx.parts.length>=fx.max)fx.parts.shift();const a=r.next()*TAU,d=R*(0.3+r.next()*0.7),sp=60+r.next()*60;
  fx.parts.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*0.6,z:1+r.next()*14,vx:(-Math.sin(a)*dir-Math.cos(a)*0.35)*sp,vy:(Math.cos(a)*dir-Math.sin(a)*0.35)*sp*0.6,vz:8,age:0,dur:0.35+r.next()*0.3,size:0.8+r.next()*1.2,
    col:CC[(r.next()*3)|0],glow:false,alpha:1,drag:1,grav:0,grow:0,shape:'shard',jit:120,spin:(r.next()-0.5)*20,rot:r.next()*TAU,sway:0,ph:0,seed:0});}}

// Infortúnio: falhas de ataque, pane de equipamento, perda de precisão e de equilíbrio
function hexI(cb){const s=cb.status.list.get('azar');return s?s.intensity:0;}
const _sm10=Combatant.prototype.startMelee;Combatant.prototype.startMelee=function(def,aim){const I=hexI(this);
  if(I&&Math.random()<0.35*I){const o=this.o,cs=this.g.combat;this.status.add('atordoado',{dur:0.45});this.cd.melee=0.6;cs.fx.text(o.x,o.y,40,'golpe falhou!','#ff8ab0',10);cs.fx.burst('cGroundSpark',o.x,o.y,4);cs.note(`${o.name}: o golpe falhou (infortúnio)`);return;}return _sm10.call(this,def,aim);};
const _sc10=Combatant.prototype.startCast;Combatant.prototype.startCast=function(def,aim,proj,aimFn){const I=hexI(this);
  if(I){const o=this.o,cs=this.g.combat;if(Math.random()<0.3*I){this.cd.shoot=1.2;cs.fx.text(o.x,o.y,40,'pane!','#ff8ab0',10);cs.fx.burst('spark',o.x,o.y,12);cs.fx.burst('cSmoke',o.x,o.y,10,{scale:0.4});cs.note(`${o.name}: arma falhou (infortúnio)`);return;}
    const f=aimFn;aimFn=()=>(f?f():aim)+(Math.random()-0.5)*0.7*I;}return _sc10.call(this,def,aim,proj,aimFn);};
const _cbU10b=Combatant.prototype.update;Combatant.prototype.update=function(dt){_cbU10b.call(this,dt);const o=this.o,cs=this.g.combat;
  if(this.alive){const I=hexI(this);if(I){this.tripT=(this.tripT??1)-dt;if(this.tripT<=0){this.tripT=1+Math.random()*1.4;if((o.speed||0)>15&&Math.random()<0.45*I&&!this.status.has('atordoado')){this.status.add('atordoado',{dur:0.35});cs.fx.text(o.x,o.y,40,'tropeçou','#ff8ab0',9);cs.fx.burst('dust',o.x,o.y,1);}}}}
  // queda após lançamento vertical: poeira e dano proporcional à altura
  const z=o.z||0;if(z>1)this.airPeak=Math.max(this.airPeak||0,z);else if(this.airPeak){const h=this.airPeak;this.airPeak=0;if(h>14){cs.fx.burst('dust',o.x,o.y,1,{scale:1+h/40});if(h>28&&this.alive)cs.damage.apply(o,{type:'impacto',amount:h*0.15,dir:{x:0,y:1},label:'Queda',stagger:0.2});}}};

// Projéteis guiados (curvas parciais, acompanham a altura do alvo)
Object.assign(PROJECTILE_TYPES,{missil_carmesim:Object.assign({},CHAOS_PROJ,{label:'Míssil carmesim',speed:360,range:420,life:2,radius:2.2,hitRadius:4,damage:9,force:90,objForce:1000,stagger:0.12,fx:{muzzle:'_none',hit:'cHit'},sound:'chaosShot'})});
PROJECTILE_BEHAVIORS.guiado.impl=true;
const _pUpd10b=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){
  for(const p of this.list){const H=p.homing;if(!H||p.dead)continue;H.t+=dt;if(H.t<H.delay)continue;let tx,ty,tz;
    if(H.target&&H.target.combat&&H.target.combat.alive){tx=H.target.x;ty=H.target.y;tz=(H.target.z||0)+11;}else if(H.point){tx=H.point.x;ty=H.point.y;tz=10;}else continue;
    const want=Math.atan2(ty-p.y,tx-p.x),cur=Math.atan2(p.dy,p.dx),na=cur+clamp(angDiff(cur,want),-H.turn*dt,H.turn*dt);p.dx=Math.cos(na);p.dy=Math.sin(na);p.z=damp(p.z,tz,7,dt);
    if(H.point&&Math.hypot(tx-p.x,ty-p.y)<5)this.end(p,'hit');}
  _pUpd10b.call(this,dt);};

// 8F.11 Habilidades 06–12 (dados)
const swarmCount=(m,r)=>Math.round(lerp(3,7,r.charge))+m.dom('mira_enxame','alvos');
Object.assign(ABILITY_DEFS,{
  mira_enxame:Object.assign({},MIRA_BASE,{id:'mira_enxame',nome:'Enxame Carmesim',nomeEn:'Crimson Swarm',icone:'mira_enxame',
    desc:'Toque para lançar alguns projéteis guiados ou segure para criar mais. Eles saem em sequência, alternando as mãos, fazem curvas e buscam os inimigos à frente. Com o cursor sobre um inimigo, todos se concentram nele. Seguem alvos no ar.',
    categoria:'ofensiva',sub:'Projéteis guiados',ativacao:'carregamento',alvo:'multiplos',alcance:300,carga:1,intensidade:{fonte:'carga',min:0.4,max:1},dano:9,tipoDano:'energetico',
    escala:{recarga:[1.2,2.6]},custoMin:11,costAt(m,r){return Math.round((5+swarmCount(m,r)*2)*m.dom(r.id,'eficiencia'));},consumoTxt:'5 + 2 por projétil (3 a 7 projéteis pela carga, mais com o domínio)',
    intensTxt:'carga define a quantidade de projéteis (toque = 3, carga completa = 7)',ctrlTxt:'Toque ou segure o botão direito e solte; cursor sobre um inimigo concentra todos nele',
    grupoRecarga:'disparo',recargaGrupo:0.15,preparo:0,recuperacao:0.45,maxAlvos:4,canais:['maos'],maos:'ambas',anim:'swarm',moveMul:0.75,
    vfx:'Pequenas esferas girando em volta do corpo durante a carga; projéteis com rastro curvo',sfx:'Disparos rápidos em sequência',
    cancelaEm:['estado','esquiva','foco','derrota'],compat:['barreira'],ambiente:'Atinge inimigos e objetos no caminho; acompanha inimigos lançados ao ar (dano extra em alvos suspensos)',
    evolucao:'Mais projéteis e alvos, mais dano e força a cada nível; o custo por projétil cai com a eficiência.'}),
  mira_lacos:Object.assign({},MIRA_BASE,{id:'mira_lacos',nome:'Laços Carmesins',nomeEn:'Crimson Tethers',icone:'mira_lacos',
    desc:'Segure para lançar filamentos das mãos até o alvo mais próximo do cursor. O dano cresce com o tempo, o alvo fica contido (lento) e, depois de um segundo, preso. O laço se rompe se o alvo sair do alcance. A contenção dura um pouco depois de soltar.',
    categoria:'controleFisico',sub:'Contenção',ativacao:'canalizacao',alvo:'inimigo',alcance:170,intensidade:{fonte:'dominio'},dano:14,tipoDano:'energetico',custo:5,custoBase:9,
    consumoTxt:'5 ao iniciar + 9/s (cada alvo extra soma 30%)',recarga:1.5,preparo:0.12,recuperacao:0.2,maxAlvos:1,canais:['maos'],maos:'ambas',anim:'tether',moveMul:0.55,
    vfx:'Filamentos ondulantes ligando as mãos ao alvo, aura e anéis no chão do alvo; estalo ao romper',sfx:'Zumbido tenso e estalo ao romper',
    cancelaEm:['estado','concentracao','esquiva','foco','energia','derrota'],compat:['barreira'],ambiente:'Puxa levemente o alvo; alvos contidos recebem dano extra da Esfera Instável',
    evolucao:'Dano, alcance e eficiência crescem com o domínio; prende 2 alvos no nível 4 e 3 alvos no nível 7.'}),
  mira_vortice:Object.assign({},MIRA_BASE,{id:'mira_vortice',nome:'Vórtice Carmesim',nomeEn:'Crimson Vortex',icone:'mira_vortice',
    desc:'Escolha uma área para abrir um redemoinho de energia que gira por alguns segundos: causa dano periódico, puxa objetos pequenos, atrapalha a movimentação dos inimigos e se dissipa aos poucos.',
    categoria:'controleFisico',sub:'Zonas',ativacao:'selecaoArea',alvo:'circulo',alcance:220,intensidade:{fonte:'dominio'},dano:10,tipoDano:'energetico',custo:24,recarga:7,preparo:0.3,recuperacao:0.3,
    duracao:4,area:46,maxAlvos:12,canais:['maos'],maos:'ambas',anim:'swirl',moveMul:0.4,
    vfx:'Braços espirais girando, estilhaços em órbita, brilho central que se apaga aos poucos',sfx:'Ronco grave em rotação',
    cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Atrai objetos leves e inimigos para o centro; com a Eclosão Carmesim, concentra os alvos e amplia a explosão',
    evolucao:'Raio, duração, força de atração, peso máximo dos objetos e dano crescem com o domínio.'}),
  mira_hex:Object.assign({},MIRA_BASE,{id:'mira_hex',nome:'Hex do Infortúnio',nomeEn:'Hex of Misfortune',icone:'mira_hex',
    desc:'Escolha um inimigo, pessoa ou objeto. Sobre pessoas, a sorte vira contra elas: ataques falham, armas dão pane, a mira piora, tropeçam e ficam vulneráveis. Objetos frágeis cedem e quebram; os resistentes perdem integridade e sofrem um solavanco.',
    categoria:'controleMental',sub:'Probabilidade',ativacao:'selecaoAlvo',alvo:'qualquer',alcance:260,intensidade:{fonte:'dominio'},dano:0,tipoDano:'impacto',custo:18,recarga:6,preparo:0.25,recuperacao:0.25,
    duracao:6,area:0,maxAlvos:1,canais:['maos'],maos:'dir',anim:'hexcast',moveMul:0.6,
    vfx:'Selo partido pairando sobre o alvo, brilho intermitente e faíscas escuras',sfx:'Acorde desafinado',
    cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Quebra objetos frágeis; abala objetos resistentes; alvos amaldiçoados sofrem mais com o Projétil Carmesim',
    evolucao:'Duração e chance de falhas, panes e tropeços crescem com o domínio.',origem:Object.assign({},MIRA_ORIGEM,{ref:'inspirada nos poderes clássicos de alteração de probabilidade de feiticeiras de quadrinhos; efeito temporário e localizado criado para o jogo'})}),
  mira_erupcao:Object.assign({},MIRA_BASE,{id:'mira_erupcao',nome:'Erupção Carmesim',nomeEn:'Crimson Eruption',icone:'mira_erupcao',
    desc:'Mire um ponto no chão e segure para carregar. Ao soltar, energia irrompe do solo numa coluna que fere e lança inimigos e objetos leves para o alto, deixando rachaduras temporárias.',
    categoria:'ofensiva',sub:'Erupções',ativacao:'carregamento',alvo:'cursor',alcance:220,carga:1.2,intensidade:{fonte:'carga',min:0.35,max:1},tipoDano:'energetico',
    escala:{dano:[18,42],area:[24,44],custo:[14,30],recarga:[1.5,4],lanc:[170,330]},custoMin:14,ctrlTxt:'Mire o chão com o cursor, segure o botão direito para carregar e solte',
    preparo:0,recuperacao:0.35,maxAlvos:12,canais:['maos'],maos:'ambas',anim:'ground',moveMul:0.45,
    vfx:'Rachaduras brilhando no ponto mirado durante a carga, coluna vertical de energia e estilhaços',sfx:'Tremor crescente e estouro',
    cancelaEm:['estado','esquiva','foco','derrota'],compat:['barreira'],ambiente:'Lança inimigos e objetos leves no eixo vertical; a queda causa poeira e dano; alvos no ar ficam vulneráveis ao Enxame Carmesim',
    evolucao:'Área, dano, altura do lançamento e eficiência crescem com o domínio.'}),
  mira_tempestade:Object.assign({},MIRA_BASE,{id:'mira_tempestade',nome:'Tempestade Carmesim',nomeEn:'Crimson Storm',icone:'mira_tempestade',
    desc:'Mire uma região e segure para carregar. Ao soltar, surge uma tempestade instável que provoca explosões menores em pontos variados, correntes de energia entre eles e dano periódico. Mais carga deixa a tempestade maior, mais longa e mais intensa.',
    categoria:'extraordinaria',sub:'Manifestações avançadas',ativacao:'carregamento',alvo:'circulo',alcance:240,carga:1.5,intensidade:{fonte:'carga',min:0.4,max:1},tipoDano:'energetico',
    escala:{area:[55,80],custo:[30,55],dano:[10,17],dur:[4,6],ritmo:[0.42,0.22],recarga:[10,14]},custoMin:30,ctrlTxt:'Mire com o cursor, segure o botão direito para carregar e solte',
    preparo:0,recuperacao:0.45,maxAlvos:20,canais:['maos'],maos:'ambas',anim:'swirl',moveMul:0.35,
    vfx:'Nuvem escura girando, correntes de energia saltando entre pontos, explosões menores',sfx:'Estalos e explosões abafadas',
    cancelaEm:['estado','esquiva','foco','derrota'],compat:['barreira'],ambiente:'Explosões empurram e quebram objetos; correntes contêm quem atravessam. Limite de explosões e partículas para preservar o desempenho',
    evolucao:'Raio, dano, duração e eficiência crescem com o domínio.'}),
  mira_liberacao:Object.assign({},MIRA_BASE,{id:'mira_liberacao',nome:'Liberação Carmesim',nomeEn:'Crimson Unleashing',icone:'mira_liberacao',
    desc:'Mira concentra energia ao redor do corpo, com uma aura crescente e partículas convergindo, e a libera numa grande onda que atinge tudo ao redor com força. Custa muita energia e tem recarga longa. Não é uma transformação.',
    categoria:'extraordinaria',sub:'Manifestações avançadas',ativacao:'toque',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},dano:38,tipoDano:'energetico',forca:650,custo:60,
    recarga:25,preparo:1.3,recuperacao:0.6,area:150,expansao:0.55,derruba:true,maxAlvos:30,canais:['maos','concentracao'],maos:'ambas',anim:'unleash',moveMul:0.05,
    vfx:'Aura crescente, partículas convergindo, selo girando aos pés, onda expansiva enorme com clarão',sfx:'Acorde crescente e explosão profunda',
    cancelaEm:['estado','derrota'],compat:[],ambiente:'Repele e derruba tudo ao redor, lança objetos, quebra objetos frágeis; NPCs entram em pânico',
    evolucao:'Raio, dano e força crescem com o domínio; o custo diminui com a eficiência.'}),
});

// 8F.12 Mecânicas 06–12
Object.assign(ABILITY_BEHAVIORS,{
  mira_enxame:{
    chargeTick(m,r,dt){const n=swarmCount(m,r);if(n!==r.n){r.n=n;const h=orbPoint(m.o);m.g.combat.fx.burst('cMuzzle',h.x,h.y,h.z,{scale:0.6});}},
    targets(m){const g=m.g,o=m.o,D=m.def('mira_enxame'),w=g.mouseWorld,a=m.aim(),f=Targeting.pick(g,w.x,w.y,'inimigo');
      if(f&&Math.hypot(f.x-o.x,f.y-o.y)<=D.alcance*1.2)return{list:[f],focus:true};
      const L=g.combat.enemies.filter(e=>e.combat.alive&&Math.hypot(e.x-o.x,e.y-o.y)<=D.alcance&&Math.abs(angDiff(a,Math.atan2(e.y-o.y,e.x-o.x)))<0.8&&!g.combat.segBlocked(o.x,o.y,e.x,e.y,14))
        .sort((p,q)=>Math.abs(angDiff(a,Math.atan2(p.y-o.y,p.x-o.x)))-Math.abs(angDiff(a,Math.atan2(q.y-o.y,q.x-o.x)))).slice(0,D.maxAlvos+m.dom(D.id,'alvos'));return{list:L,focus:false};},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,n=swarmCount(m,r),pw=m.power(),a=m.aim(),T=this.targets(m),pt=cursorPoint(m,D.alcance);let k=0;r.aim=a;
      Mech.zone(g,{x:o.x,y:o.y,r:0,dur:n*0.07+0.05,interval:0.07,src:o,custom:'none',label:D.nome,tick:()=>{if(k>=n||!o.combat.alive)return;const side=k%2?-1:1,h=handSocket(o,side),tg=T.list.length?T.list[k%T.list.length]:null,
        base=tg?Math.atan2(tg.y-o.y,tg.x-o.x):a,ang=base+side*(0.55+Math.random()*0.6);
        const q=Mech.projectile(g,o,'missil_carmesim',ang,{damage:D.dano*m.dom(id,'dano')*pw,force:90*m.dom(id,'forca'),ability:id,onHit:(p,t)=>this.hit(m,p,t),
          onEnd:(p,why)=>{if(why==='hit'&&!p.hits)g.combat.fx.burst('cHit',p.x,p.y,p.z);}});
        if(q){q.x=h.x;q.y=h.y;q.z=clamp(h.z,9,14);q.trail.length=0;q.homing={target:tg,point:tg?null:pt,turn:7.5,delay:0.08,t:0};}g.combat.fx.burst('cMuzzle',h.x,h.y,h.z,{dir:ang});k++;}});
      m.note(T.focus?`Enxame concentrado em ${T.list[0].name}`:`Enxame: ${n} projéteis${T.list.length?` em ${T.list.length} alvo(s)`:' no ponto mirado'}`);},
    hit(m,p,t){m.gainXp('mira_enxame',1);if(t&&t.combat&&(t.z||0)>6&&t.combat.alive){Mech.damage(m.g,p.owner,t,{type:'energetico',amount:p.damage*0.6,dir:{x:p.dx,y:p.dy},label:'Reação: alvo suspenso'});m.note('Reação: o Enxame atingiu um alvo no ar');m.emit('combo:suspenso',{t});}}},
  mira_lacos:{
    start(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,w=g.mouseWorld,R=D.alcance*m.dom(id,'alcance'),n=1+Math.floor((m.lv(id)-1)/3);
      const pool=g.combat.enemies.filter(e=>e.combat.alive).concat(g.npcs.list.filter(a=>a.combat&&a.combat.alive));
      const cand=pool.filter(e=>Math.hypot(e.x-o.x,e.y-o.y)<=R&&!g.combat.segBlocked(o.x,o.y,e.x,e.y,14)).sort((a,b)=>((a.enemy?0:500)+Math.hypot(a.x-w.x,a.y-w.y))-((b.enemy?0:500)+Math.hypot(b.x-w.x,b.y-w.y)));
      r.links=cand.slice(0,n).map(t=>({t}));r.R=R;r.held=0;r.acc=0;
      if(!r.links.length){m.fail(D,'nenhum alvo ao alcance');m.finish(r,'sem alvo');return;}
      for(const L of r.links){g.combat.fx.burst('cHitBig',L.t.x,L.t.y,14,{scale:0.7});if(L.t.npc&&L.t.react)L.t.react({id:-1,type:'agressao',x:o.x,y:o.y,intensity:1,danger:0.9,interest:0.2,text:'Fios de energia me prenderam',by:o},1);}
      g.combat.sfx.play('tether',o);m.note(`Laços Carmesins em ${r.links.map(L=>L.t.name).join(', ')}`);},
    tick(m,r,dt){const g=m.g,o=m.o,D=r.def,id=D.id;if(!r.links||!r.links.length)return;r.held+=dt;
      const rate=D.custoBase*m.dom(id,'eficiencia')*(1+0.3*(r.links.length-1));if(!m.pay(rate*dt)){m.cancel(r,'energia insuficiente');m.fail(D,'energia insuficiente');return;}
      for(const L of r.links.slice()){const t=L.t,d=Math.hypot(t.x-o.x,t.y-o.y);
        if(!t.combat.alive||d>r.R*1.25){r.links.splice(r.links.indexOf(L),1);g.combat.fx.burst('cBurstSmall',t.x,t.y,14,{scale:0.6});g.combat.sfx.play('tetherSnap',t);m.note(`Laço rompido: ${!t.combat.alive?'alvo derrotado':'alvo fora do alcance'}`);m.emit('mira_lacos:rompido',{t});continue;}
        t.combat.status.add('contido',{dur:0.45,source:o});if(r.held>1)t.combat.status.add('imobilizado',{dur:0.3,source:o});
        const n=norm(o.x-t.x,o.y-t.y);if(t.kv&&d>24){t.kv.x+=n.x*40*dt;t.kv.y+=n.y*40*dt;}}
      if(!r.links.length){m.finish(r,'laços rompidos');return;}
      r.acc+=dt;if(r.acc>=0.25){r.acc-=0.25;const grow=Math.min(2.5,1+r.held*0.6),pw=m.power();
        for(const L of r.links)Mech.damage(g,o,L.t,{type:'energetico',amount:D.dano*0.25*grow*m.dom(id,'dano')*pw,dir:norm(L.t.x-o.x,L.t.y-o.y),knock:0,stagger:0,label:D.nome});m.gainXp(id,0.5);g.combat.sfx.play('tether',o,0.5);}},
    end(m,r){for(const L of r.links||[])if(L.t.combat.alive)L.t.combat.status.add('contido',{dur:1.5,source:m.o});}},
  mira_vortice:{
    prepTick(m,r,dt){r.acc=(r.acc||0)+dt;if(r.acc>0.05){r.acc=0;fxSwirl(m.g.combat.fx,r.target.x,r.target.y,m.areaOf(r.def)*m.power()*0.6,2);}},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D)*m.power(),dur=D.duracao*m.dom(id,'duracao');
      Mech.zone(g,{x:p.x,y:p.y,r:R,dur,interval:0,src:o,custom:'vortex',spin:0,last:0,dmgT:0.5,fxT:0,lvl:m.lv(id),def:D,label:D.nome,tick:z=>this.pull(m,z)});
      g.combat.fx.burst('cMuzzleBig',p.x,p.y,4,{scale:1.2});g.combat.sfx.play('vortex',p);g.combat.noise(p.x,p.y,o,0.7,'Um redemoinho vermelho apareceu por perto');m.note(`Vórtice aberto por ${dur.toFixed(1)} s`);m.gainXp(id,2);},
    pull(m,z){const g=m.g,D=z.def,id=D.id,dt=Math.max(0,z.age-z.last);z.last=z.age;if(dt<=0)return;const k=Math.min(1,(z.dur-z.age)/1)*Math.min(1,z.age/0.3),R=z.r,pw=m.power(),fx=g.combat.fx;z.spin+=dt*(3+2*k);z.k=k;
      const Q=Targeting.query(g,{type:'circle',x:z.x,y:z.y,r:R},{exclude:[z.src],kinds:['actor','body']}),maxM=25*m.dom(id,'forca');
      for(const a of Q.actors){const d=Math.hypot(a.x-z.x,a.y-z.y);if(d<4)continue;const n=norm(z.x-a.x,z.y-a.y),f=170*k*(75/(a.mass||75));if(a.kv){a.kv.x+=(n.x*f-n.y*f*0.5)*dt;a.kv.y+=(n.y*f+n.x*f*0.5)*dt;}a.combat.status.add('contido',{dur:0.3,source:z.src});}
      for(const b of Q.bodies){if(b.type!=='dynamic'||b.carried||b.mass>maxM)continue;const d=Math.hypot(b.x-z.x,b.y-z.y);if(d<5)continue;const n=norm(z.x-b.x,z.y-b.y),sp=95*k*Math.min(1,d/20),dx=(n.x-n.y*0.9)*sp,dy=(n.y+n.x*0.9)*sp,q=Math.min(1,dt*5);b.sleeping=false;b.vx+=(dx-b.vx)*q;b.vy+=(dy-b.vy)*q;if(b.z<0.5&&k>0.3)b.vz=Math.max(b.vz||0,25*k);}
      z.dmgT-=dt;if(z.dmgT<=0){z.dmgT=0.5;for(const t of Q.actors.concat(Q.bodies))Mech.damage(g,z.src,t,{type:'energetico',amount:D.dano*0.5*m.dom(id,'dano')*pw*k,dir:norm(z.x-t.x,z.y-t.y),label:D.nome});if(Q.actors.length)m.gainXp(id,Q.actors.length*0.5);g.combat.sfx.play('vortexTick',z,0.6);}
      z.fxT-=dt;if(z.fxT<=0&&k>0.2){z.fxT=0.06;fxSwirl(fx,z.x,z.y,R,fx.parts.length>320?1:2);}}},
  mira_hex:{
    prepTick(m,r,dt){r.acc=(r.acc||0)+dt;if(r.acc>0.06&&r.target){r.acc=0;const c=ctrOf(r.target);fxConverge(m.g.combat.fx,c.x,c.y,10,16,2,['120,10,40','255,60,110'],{dur:0.25,dz:20,size:1});}},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,t=r.target,cs=g.combat,dur=D.duracao*m.dom(id,'duracao'),I=1+0.1*(m.lv(id)-1),c=ctrOf(t);
      if(t.combat){if(!t.combat.alive){m.note('Infortúnio: alvo já derrotado');return;}t.combat.status.add('azar',{dur,intensity:I,source:o});
        if(t.npc&&t.react)t.react({id:-1,type:'estranho',x:t.x,y:t.y,intensity:0.8,danger:0.6,interest:0.6,text:'Tudo começou a dar errado comigo',by:o},1);m.note(`Infortúnio sobre ${t.name} por ${dur.toFixed(1)} s`);}
      else if(t.props)this.object(m,t,I);
      (m.hexMarks||(m.hexMarks=[])).push({e:t,age:0,dur:t.combat?dur:1});cs.fx.burst('cOrbStage',c.x,c.y,t.combat?40:10,{scale:1});cs.sfx.play('hex',c);m.gainXp(id,3);m.emit('mira_hex:aplicado',{t});},
    object(m,e,I){const g=m.g,o=m.o,mat=e.props.material,c=ctrOf(e),fragile=['vidro','ceramica','madeira','plastico','papel'].includes(mat);
      if(e.props.destructible&&fragile){m.note(`Infortúnio: ${e.name||e.kind} vai ceder`);Mech.zone(g,{x:c.x,y:c.y,r:8,dur:0.9,interval:0.85,src:o,custom:'none',label:'Objeto fragilizado',tick:()=>{Mech.damage(g,o,e,{type:'impacto',amount:400,dir:{x:0,y:1},label:'Quebra por infortúnio'});g.combat.fx.burst('cBurstSmall',c.x,c.y,6,{scale:0.6});}});}
      else{if(e.props.destructible)Mech.damage(g,o,e,{type:'impacto',amount:25*I,dir:{x:0,y:1},label:'Infortúnio'});if(e instanceof PhysicsBody&&e.type==='dynamic'){e.sleeping=false;e.applyImpulse((Math.random()-0.5)*e.mass*120,(Math.random()-0.5)*e.mass*120,e.mass*90);}
        g.combat.fx.burst('spark',c.x,c.y,8);g.combat.fx.burst('cSmoke',c.x,c.y,6,{scale:0.5});m.note(`Infortúnio: ${e.name||e.kind} sofreu um mau funcionamento`);}}},
  mira_erupcao:{
    chargeTick(m,r,dt){r.acc=(r.acc||0)+dt;if(r.acc>0.07){r.acc=0;const D=r.def,p=cursorPoint(m,D.alcance*m.dom(D.id,'alcance'));m.g.combat.fx.burst('cGroundSpark',p.x+(Math.random()-0.5)*10,p.y+(Math.random()-0.5)*6,0.5);}},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,cs=g.combat,S=m.scaled(D,r.charge),pw=m.power(),p=cursorPoint(m,D.alcance*m.dom(id,'alcance')),R=S.area*m.dom(id,'tamanho')*pw,lanc=S.lanc*m.dom(id,'forca');
      const Q=Targeting.query(g,{type:'circle',x:p.x,y:p.y,r:R},{exclude:[o],max:D.maxAlvos+m.dom(id,'alvos')*2});let up=0;
      for(const t of Q.actors){const d=Math.hypot(t.x-p.x,t.y-p.y),k=1-0.4*Math.min(1,d/R);Mech.damage(g,o,t,{type:'energetico',amount:S.dano*m.dom(id,'dano')*pw*k,dir:norm(t.x-p.x,t.y-p.y),knock:60,stagger:0.2,label:D.nome});
        if(t.combat.alive||t.npc){const v=lanc*k*((t.mass||75)>100?0.6:1);t.vz=Math.max(t.vz||0,v);t.z=Math.max(t.z||0,1);if(t.combat.alive)t.combat.status.add('atordoado',{dur:v/340,source:o});up++;}}
      for(const b of Q.bodies){Mech.damage(g,o,b,{type:'energetico',amount:S.dano*0.8*pw,dir:norm(b.x-p.x,b.y-p.y),objForce:300,lift:0.2,label:D.nome});if(b.type==='dynamic'&&!b.carried&&b.mass<60*m.dom(id,'forca')){b.sleeping=false;b.applyImpulse(0,0,b.mass*lanc*1.1);}}
      for(const s of Q.statics)Mech.damage(g,o,s,{type:'energetico',amount:S.dano*pw,dir:{x:0,y:1},label:D.nome});
      Mech.zone(g,{x:p.x,y:p.y,r:R,dur:0.5,interval:1,src:o,custom:'pillar',label:'Coluna de energia'});Mech.zone(g,{x:p.x,y:p.y,r:R,dur:3,interval:1,src:o,custom:'cracks',label:'Rachaduras'});
      cs.fx.burst('cBurst',p.x,p.y,2,{scale:R/30});cs.fx.burst('cGround',p.x,p.y,0.5,{scale:0.6});cs.fx.burst('cWisps',p.x,p.y,10,{scale:1});cs.fx.lights.push({x:p.x,y:p.y,z:10,r:R*2.4,age:0,dur:0.45,col:'255,50,70',a:0.6});
      cs.sfx.play('eruption',p);cs.noise(p.x,p.y,o,0.85,'O chão explodiu em energia vermelha');if(Math.hypot(g.player.x-p.x,g.player.y-p.y)<220)g.camera.addTrauma(0.22);
      if(up){m.note(`Erupção lançou ${up} alvo(s) ao ar`);m.emit('mira_erupcao:lancou',{n:up});}m.gainXp(id,1+up*2);}},
  mira_tempestade:{
    chargeTick(m,r,dt){r.acc=(r.acc||0)+dt;if(r.acc>0.06){r.acc=0;const D=r.def,p=cursorPoint(m,D.alcance);fxSwirl(m.g.combat.fx,p.x,p.y,30+r.charge*30,1);}},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,S=m.scaled(D,r.charge),pw=m.power(),p=cursorPoint(m,D.alcance),R=S.area*m.dom(id,'tamanho')*pw,dur=S.dur*m.dom(id,'duracao');
      Mech.zone(g,{x:p.x,y:p.y,r:R,dur,interval:0,src:o,custom:'storm',last:0,next:0.15,arcT:0.3,dmgT:1,arcs:[],spin:0,S,def:D,label:D.nome,tick:z=>this.tick(m,z)});
      g.combat.sfx.play('storm',p);g.combat.noise(p.x,p.y,o,0.9,'Uma tempestade de energia vermelha começou por perto');m.note(`Tempestade Carmesim por ${dur.toFixed(1)} s`);m.gainXp(id,3);},
    tick(m,z){const g=m.g,D=z.def,id=D.id,S=z.S,dt=Math.max(0,z.age-z.last),pw=m.power(),cs=g.combat,R=z.r,fade=Math.min(1,(z.dur-z.age)/0.6);z.last=z.age;if(dt<=0)return;z.spin+=dt*1.5;z.fade=fade;
      const rnd=()=>{const a=Math.random()*TAU,d=Math.sqrt(Math.random())*R*0.9;return{x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d*0.8};};
      z.next-=dt;if(z.next<=0&&fade>0.3){z.next=S.ritmo;const q=rnd();Mech.explosion(g,z.src,q.x,q.y,13*pw,S.dano*m.dom(id,'dano')*pw,{exclude:[z.src],force:140,fx:cs.fx.parts.length>330?'cHit':'cBurstSmall',z:3,label:'Explosão da tempestade'});}
      z.arcT-=dt;if(z.arcT<=0&&fade>0.3){z.arcT=0.45;const a=rnd(),b=rnd();z.arcs.push({a,b,age:0});if(z.arcs.length>4)z.arcs.shift();cs.sfx.play('arc',a,0.7);
        for(const t of Targeting.query(g,{type:'circle',x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.hypot(b.x-a.x,b.y-a.y)/2+8},{exclude:[z.src],kinds:['actor']}).actors){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy||1,u=clamp(((t.x-a.x)*dx+(t.y-a.y)*dy)/L2,0,1);
          if(Math.hypot(a.x+dx*u-t.x,a.y+dy*u-t.y)<9){Mech.damage(g,z.src,t,{type:'energetico',amount:S.dano*0.8*pw,dir:norm(t.x-z.x,t.y-z.y),label:'Corrente da tempestade'});t.combat.status.add('contido',{dur:0.6,source:z.src});}}}
      for(const A of z.arcs)A.age+=dt;z.arcs=z.arcs.filter(A=>A.age<0.3);
      z.dmgT-=dt;if(z.dmgT<=0){z.dmgT=1;const Q=Targeting.query(g,{type:'circle',x:z.x,y:z.y,r:R},{exclude:[z.src],kinds:['actor']});for(const t of Q.actors)Mech.damage(g,z.src,t,{type:'energetico',amount:6*pw,dir:norm(t.x-z.x,t.y-z.y),label:D.nome});if(Q.actors.length)m.gainXp(id,Q.actors.length*0.5);}}},
  mira_liberacao:{
    prepTick(m,r,dt){const g=m.g,o=m.o,u=clamp(r.t/r.def.preparo,0,1),fx=g.combat.fx;r.acc=(r.acc||0)+dt;if(!r.sfx){r.sfx=true;g.combat.sfx.play('unleashCharge',o);}
      if(r.acc>0.035){r.acc=0;fxConverge(fx,o.x,o.y,4,lerp(70,26,u),2+Math.round(u*3),CC,{dur:0.3,dz:30,size:1.3});if(Math.random()<0.5)fx.burst('cWisp',o.x+(Math.random()-0.5)*12,o.y,4+Math.random()*20);}
      r.ring=(r.ring||0)+dt;if(r.ring>0.32){r.ring=0;fx.burst('cOrbStage',o.x,o.y,1,{scale:0.8+u*1.4});}if(o===g.player&&u>0.6)g.camera.addTrauma(dt*0.25);},
    execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,cs=g.combat,R=D.area*m.dom(id,'tamanho')*m.power();
      Mech.zone(g,{x:o.x,y:o.y,r:8,R,dur:D.expansao+0.4,interval:0,src:o,custom:'surge',hit:new Set(),lvl:7,def:D,label:D.nome,tick:z=>ABILITY_BEHAVIORS.mira_onda.front(m,z)});
      cs.fx.burst('cBloom',o.x,o.y,10,{scale:1.4});cs.fx.burst('cGround',o.x,o.y,0.5,{scale:2.2});cs.fx.burst('cWisps',o.x,o.y,8,{scale:2});cs.fx.burst('cSmoke',o.x,o.y,3,{scale:2});
      cs.fx.lights.push({x:o.x,y:o.y,z:10,r:R*1.8,age:0,dur:0.8,col:'255,40,60',a:0.75});cs.fx.distort(o.x,o.y,R*1.3,0.8);cs.sfx.play('unleash',o);cs.noise(o.x,o.y,o,1,'Uma explosão enorme de energia vermelha');
      if(o===g.player)g.camera.addTrauma(0.45);m.note('Liberação Carmesim');m.gainXp(id,5);m.emit('mira_liberacao:liberada',{R});}},
});

// 8F.13 Animações de conjuração 06–12
Object.assign(MIRA_POSES,{
  swarm(ch,i,S,C,cf,cr,shZ,L){if(L.ph==='rec'){const fl=Math.floor(L.u*6)%2?-1:1,k=i===fl?1:0.3;return V3(S.x+cf.x*(2+k*7),S.y+cf.y*(2+k*7),shZ-2+k);}
    const q=L.ph==='charge'?L.u:0;return V3(S.x+cr.x*i*(2+q*3)+cf.x*(1.5+q),S.y+cr.y*i*(2+q*3)+cf.y*(1.5+q),shZ-6+q*5);},
  tether(ch,i,S,C,cf,cr,shZ,L){const k=L.ph==='prep'?smooth01(L.u):L.ph==='rec'?1-smooth01(L.u):1,tug=Math.sin(ch.time*5+i)*0.8*k;return V3(S.x+cf.x*(2+k*7-tug)-cr.x*i*k*1.2,S.y+cf.y*(2+k*7-tug)-cr.y*i*k*1.2,shZ-1+k*2.2);},
  swirl(ch,i,S,C,cf,cr,shZ,L){const k=L.ph==='prep'||L.ph==='charge'?smooth01(Math.min(1,L.u*2)):L.ph==='rec'?1-smooth01(L.u)*0.7:1,w=ch.time*8+(i>0?Math.PI:0);
    return V3(C.x+cf.x*(5+Math.cos(w)*2*k)+cr.x*(Math.sin(w)*3*k+i*0.6),C.y+cf.y*(5+Math.cos(w)*2*k)+cr.y*(Math.sin(w)*3*k+i*0.6),shZ-2.5+Math.sin(w)*1.8*k);},
  hexcast(ch,i,S,C,cf,cr,shZ,L){if(i<0){const w=ch.time*7;return V3(C.x+cf.x*3.5+Math.cos(w)*1.2*cr.x-cr.x*1.5,C.y+cf.y*3.5+Math.cos(w)*1.2*cr.y-cr.y*1.5,shZ-4+Math.sin(w)*1.2);}
    const k=L.ph==='prep'?smooth01(L.u):L.ph==='rec'?1-smooth01(L.u)*0.6:1;return V3(S.x+cf.x*(2+k*8.5)+cr.x*Math.sin(ch.time*14)*0.3*k,S.y+cf.y*(2+k*8.5)+cr.y*Math.sin(ch.time*14)*0.3*k,shZ-1+k*1.5);},
  ground(ch,i,S,C,cf,cr,shZ,L){if(L.ph==='rec'){const k=smooth01(Math.min(1,L.u*3));return V3(S.x+cf.x*(4+k*2)+cr.x*i*1.5,S.y+cf.y*(4+k*2)+cr.y*i*1.5,shZ-9+k*12);}
    const q=L.ph==='charge'?L.u:0.3;return V3(S.x+cf.x*(4.5+q)+cr.x*i*(1.5+q),S.y+cf.y*(4.5+q)+cr.y*i*(1.5+q),shZ-6-q*4+Math.sin(ch.time*20)*0.25*q);},
  unleash(ch,i,S,C,cf,cr,shZ,L){if(L.ph==='prep'){const k=smooth01(Math.min(1,L.u*2)),sh=Math.sin(ch.time*40)*0.3*L.u;return V3(C.x+cf.x*(2.5+k)-cr.x*i*k*1.6+sh,C.y+cf.y*(2.5+k)-cr.y*i*k*1.6,shZ-1+k*1.5);}
    const k=smooth01(Math.min(1,L.u*4)),rel=smooth01(Math.max(0,(L.u-0.6)/0.4));return V3(S.x+cr.x*i*9*k*(1-rel*0.4)+cf.x*(1-k),S.y+cr.y*i*9*k*(1-rel*0.4)+cf.y*(1-k),shZ+k*4-rel*6);},
});
const _hs10b=Character.prototype.handSpreadFor;Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper,n=U&&U.name;if(n==='hexcast')return[1,0.3];if(n==='tether')return[0.6,0.6];return _hs10b.call(this);};

// 8F.14 Desenho 06–12: carga do enxame, indicador no chão, laços, marcas de infortúnio, contenção, vórtice, tempestade, coluna e rachaduras
function drawSwarmCharge(c,M,r,t,cam){const o=M.o,n=swarmCount(M,r),P=o.lastPose,cz=P?P.Hc.z-6:22,lw=1/cam.zoom;c.save();c.globalCompositeOperation='lighter';
  for(let k=0;k<n;k++){const a=t*4+k*TAU/n,x=o.x+Math.cos(a)*10,y=o.y+Math.sin(a)*6-cz+Math.sin(t*6+k)*1.5;c.globalAlpha=0.85;c.drawImage(glowSprite('255,50,70'),x-6,y-6,12,12);c.fillStyle='#ffe0e0';c.beginPath();c.arc(x,y,1.2,0,TAU);c.fill();}
  c.globalAlpha=1;c.restore();const T=ABILITY_BEHAVIORS.mira_enxame.targets(M),a=M.aim(),D=r.def;c.strokeStyle='rgba(255,80,100,.25)';c.lineWidth=lw;c.setLineDash([3*lw,4*lw]);
  if(!T.focus){for(const s of[-0.8,0.8]){c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+Math.cos(a+s)*D.alcance,o.y+Math.sin(a+s)*D.alcance);c.stroke();}}c.setLineDash([]);
  for(const e of T.list){c.strokeStyle='rgba(255,90,110,.9)';c.lineWidth=lw*1.5;ell(c,e.x,e.y,e.radius+4,(e.radius+4)*0.6);c.stroke();}}
function drawGroundCharge(c,M,r,t,cam){const D=r.def,id=D.id,S=M.scaled(D,r.charge),storm=id==='mira_tempestade',p=cursorPoint(M,D.alcance*(storm?1:M.dom(id,'alcance'))),R=S.area*M.dom(id,'tamanho')*M.power(),lw=1/cam.zoom,k=r.charge;
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,40,60,${0.05+k*0.12})`;ell(c,p.x,p.y,R,R*0.6);c.fill();c.strokeStyle=`rgba(255,90,110,${0.4+k*0.4})`;c.lineWidth=lw*1.4;ell(c,p.x,p.y,R,R*0.6);c.stroke();
  if(storm){for(let j=0;j<3;j++){const a0=t*(1.5+j*0.3)+j*2.1;c.beginPath();for(let s=0;s<=20;s++){const u=s/20,a=a0+u*2.5,rr=R*(0.2+u*0.75);c.lineTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr*0.6);}c.stroke();}}
  else{const rng=new RNG(7);c.strokeStyle=`rgba(255,80,100,${0.5+k*0.4})`;for(let j=0;j<8;j++){const a0=rng.next()*TAU;let x=p.x,y=p.y;c.beginPath();c.moveTo(x,y);for(let s=0;s<3;s++){const aa=a0+(rng.next()-0.5);x+=Math.cos(aa)*R*0.3*k;y+=Math.sin(aa)*R*0.18*k;c.lineTo(x,y);}c.stroke();}}
  c.globalAlpha=0.3+k*0.4;const s=6+k*8;c.drawImage(glowSprite('255,40,60'),p.x-s,p.y-s*0.7,s*2,s*1.4);c.restore();}
const _abOrb10b=AbilityFx.orb;AbilityFx.orb=function(c,M,r,S,t,cam){if(r.id==='mira_enxame')return drawSwarmCharge(c,M,r,t,cam);if(r.id==='mira_erupcao'||r.id==='mira_tempestade')return drawGroundCharge(c,M,r,t,cam);return _abOrb10b.call(this,c,M,r,S,t,cam);};
function drawTethers(c,M,r,t){const o=M.o;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  r.links.forEach((L,idx)=>{const e=L.t,ex=e.x,ey=e.y-(e.z||0)-14;for(const side of[-1,1]){const h=handSocket(o,side);for(let j=0;j<3;j++){const dx=ex-h.x,dy=ey-h.sy,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=Math.sin(t*7+j*2+side+idx)*(4+j*2),w2=Math.sin(t*9+j*3-side)*(3+j);
      c.strokeStyle=j?`rgba(255,${60+j*30},90,${0.55-j*0.12})`:'rgba(255,215,215,.85)';c.lineWidth=j?1.4-j*0.3:0.7;c.beginPath();c.moveTo(h.x,h.sy);c.bezierCurveTo(h.x+dx*0.33+nx*w,h.sy+dy*0.33+ny*w,h.x+dx*0.66+nx*w2,h.sy+dy*0.66+ny*w2,ex,ey);c.stroke();}}
    c.globalAlpha=0.6;c.drawImage(glowSprite('255,40,60'),ex-10,ey-10,20,20);c.globalAlpha=1;});c.restore();}
function drawStatusMarks(c,g,t,lw){c.save();c.globalCompositeOperation='lighter';
  for(const a of g.combat._actors){const cb=a.combat;if(!cb||!cb.alive)continue;
    if(cb.status.has('contido')){for(let k=0;k<2;k++){const u=fract(t*1.4+k/2),rr=(a.radius+3)*(1-u*0.4);c.strokeStyle=`rgba(255,70,90,${0.6*(1-u)})`;c.lineWidth=lw*1.4;ell(c,a.x,a.y-(a.z||0)*0,rr,rr*0.6);c.stroke();}}
    if(cb.status.has('azar')){const x=a.x,y=a.y-(a.z||0)-44,f=0.5+0.4*Math.abs(Math.sin(t*9+a.id));c.strokeStyle=`rgba(255,90,150,${f})`;c.lineWidth=0.6;
      for(let k=0;k<5;k++){const a0=t*1.5+k*TAU/5;c.beginPath();c.arc(x,y,4,a0,a0+0.9);c.stroke();}drawGlyph(c,x,y,1.6,t*2,a.id||0);}}
  const M=g.abilities;if(M&&M.hexMarks){for(const h of M.hexMarks){h.age+=g.frameDt||0.016;if(h.e.combat)continue;const p=ctrOf(h.e),u=h.age/h.dur;c.strokeStyle=`rgba(255,90,150,${1-u})`;c.lineWidth=0.7;c.beginPath();c.arc(p.x,p.y-10,6+u*4,t*3,t*3+4.5);c.stroke();}M.hexMarks=M.hexMarks.filter(h=>h.age<h.dur);}
  c.restore();}
Object.assign(ZONE_DRAW,{
  vortex(c,z,t,lw){const k=z.k??1,R=z.r;c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,30,50,${0.07*k})`;ell(c,z.x,z.y,R,R*0.6);c.fill();
    for(let arm=0;arm<3;arm++){c.strokeStyle=`rgba(255,${80+arm*40},${100+arm*30},${0.55*k})`;c.lineWidth=lw*(2.6-arm*0.6);c.beginPath();for(let s=0;s<=24;s++){const u=s/24,a=z.spin*2+arm*TAU/3+u*3.4,rr=R*(1-u*0.9);c.lineTo(z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6-u*6);}c.stroke();}
    c.strokeStyle=`rgba(255,90,110,${0.3*k})`;c.lineWidth=lw;ell(c,z.x,z.y,R,R*0.6);c.stroke();c.globalAlpha=0.6*k;const s=10+Math.sin(t*8)*2;c.drawImage(glowSprite('255,40,60'),z.x-s,z.y-6-s,s*2,s*2);c.restore();},
  storm(c,z,t,lw){const f=z.fade??1,R=z.r;c.save();c.fillStyle=`rgba(40,5,15,${0.18*f})`;ell(c,z.x,z.y,R,R*0.6);c.fill();c.globalCompositeOperation='lighter';
    for(let k=0;k<5;k++){const a=z.spin+k*TAU/5,x=z.x+Math.cos(a)*R*0.55,y=z.y+Math.sin(a)*R*0.33-18,s=R*0.45;c.globalAlpha=0.22*f;c.drawImage(glowSprite('200,20,50'),x-s,y-s*0.6,s*2,s*1.2);}c.globalAlpha=1;
    c.strokeStyle=`rgba(255,80,100,${0.45*f})`;c.lineWidth=lw*1.4;c.beginPath();for(let s=0;s<=40;s++){const a=s/40*TAU,rr=R+Math.sin(a*6+t*5)*2.5;c.lineTo(z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6);}c.closePath();c.stroke();
    for(const A of z.arcs){const u=A.age/0.3;c.strokeStyle=`rgba(255,${200-u*120},${210-u*120},${1-u})`;c.lineWidth=1.3;c.beginPath();c.moveTo(A.a.x,A.a.y-4);for(let s=1;s<8;s++){const v=s/8;c.lineTo(lerp(A.a.x,A.b.x,v)+(Math.random()-0.5)*7,lerp(A.a.y,A.b.y,v)-4-Math.sin(v*Math.PI)*10+(Math.random()-0.5)*5);}c.lineTo(A.b.x,A.b.y-4);c.stroke();}
    c.restore();},
  pillar(c,z,t,lw){const u=z.age/z.dur,R=z.r,a=1-u,h=60+u*40;c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,z.y,0,z.y-h);g.addColorStop(0,`rgba(255,40,60,${0.55*a})`);g.addColorStop(0.6,`rgba(255,90,110,${0.25*a})`);g.addColorStop(1,'rgba(255,90,110,0)');
    c.fillStyle=g;const w=R*0.7*(1-u*0.4);c.beginPath();c.moveTo(z.x-w,z.y);c.quadraticCurveTo(z.x-w*0.5,z.y-h*0.6,z.x,z.y-h);c.quadraticCurveTo(z.x+w*0.5,z.y-h*0.6,z.x+w,z.y);c.closePath();c.fill();
    c.strokeStyle=`rgba(255,220,220,${0.8*a})`;c.lineWidth=0.8;for(let k=0;k<5;k++){const x=z.x+(k-2)*w*0.35+Math.sin(t*30+k)*1.5;c.beginPath();c.moveTo(x,z.y);c.lineTo(x+Math.sin(k)*2,z.y-h*(0.5+0.4*Math.sin(k*3+1)));c.stroke();}c.restore();},
  cracks(c,z,t,lw){const u=z.age/z.dur,a=(1-u)*0.9,R=z.r;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,60,70,${a})`;c.lineWidth=lw*1.8;const rng=new RNG((z.x|0)*17+(z.y|0)*3);
    for(let k=0;k<11;k++){const a0=rng.next()*TAU;let x=z.x,y=z.y;c.beginPath();c.moveTo(x,y);for(let s=0;s<4;s++){const aa=a0+(rng.next()-0.5)*0.9,l=R*0.26*(0.6+rng.next()*0.6);x+=Math.cos(aa)*l;y+=Math.sin(aa)*l*0.6;c.lineTo(x,y);}c.stroke();}c.restore();},
});
Object.assign(PREP_DRAW,{
  mira_liberacao(c,M,r,t,lw){const o=M.o,u=clamp(r.t/r.def.preparo,0,1),R=12+u*14;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.25+u*0.5;const s=R*2.2;c.drawImage(glowSprite('255,40,60'),o.x-s,o.y-22-s*1.2,s*2,s*2.4);c.globalAlpha=1;
    c.strokeStyle=`rgba(255,90,110,${0.5+u*0.4})`;c.lineWidth=lw*1.6;ell(c,o.x,o.y,R,R*0.6);c.stroke();c.lineWidth=0.6;for(let j=0;j<12;j++){const a=j/12*TAU+t*(1+u*6);drawGlyph(c,o.x+Math.cos(a)*R*0.85,o.y+Math.sin(a)*R*0.85*0.6,1.5,a,j);}
    c.strokeStyle=`rgba(255,150,160,${0.5*u})`;c.lineWidth=0.9;for(let j=0;j<6;j++){const x=o.x+Math.sin(j*2.3+t*3)*8,h=10+((t*40+j*13)%30);c.beginPath();c.moveTo(x,o.y-4);c.lineTo(x+Math.sin(t*9+j)*2,o.y-4-h*u);c.stroke();}c.restore();},
  mira_vortice(c,M,r,t,lw){const p=r.target,R=M.areaOf(r.def)*M.power(),u=clamp(r.t/r.def.preparo,0,1);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,90,110,${0.4+u*0.4})`;c.lineWidth=lw*1.4;ell(c,p.x,p.y,R*(1.2-u*0.2),R*(1.2-u*0.2)*0.6);c.stroke();c.restore();},
  mira_hex(c,M,r,t,lw){if(!r.target)return;const p=ctrOf(r.target),u=clamp(r.t/r.def.preparo,0,1),y=p.y-(r.target.combat?44+(r.target.z||0):12);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,90,150,${0.4+u*0.6})`;c.lineWidth=0.8;
    c.beginPath();c.arc(p.x,y,8-u*4,t*5,t*5+TAU*u);c.stroke();c.restore();},
});
const _abDraw10b=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw10b.call(this,c,g,v,cam,t);const M=g.abilities,lw=1/cam.zoom;drawStatusMarks(c,g,t,lw);if(!M)return;
  for(const r of M.runs)if(r.links&&r.links.length&&r.phase==='manutencao')drawTethers(c,M,r,t);
  if(g.training.showHitboxes){c.save();c.setLineDash([4*lw,3*lw]);c.lineWidth=lw;for(const z of g.combat.zones){if(!z.r)continue;c.strokeStyle='rgba(255,200,120,.8)';ell(c,z.x,z.y,z.R||z.r,(z.R||z.r)*0.6);c.stroke();}
    for(const r of M.runs){if(r.links){c.strokeStyle='rgba(255,200,120,.6)';ell(c,M.o.x,M.o.y,r.R,r.R*0.6);c.stroke();}if(r.beam){c.strokeStyle='rgba(255,200,120,.8)';c.beginPath();c.moveTo(r.beam.x0,r.beam.y0);c.lineTo(r.beam.x1,r.beam.y1);c.stroke();}}c.restore();}};
const _mex10=Mech.explosion;Mech.explosion=function(g,src,x,y,r,dmg,o){if(g.training&&g.training.showHitboxes)g.combat.hitboxes.push({x,y,r,a:0,half:Math.PI,t:0.3,col:'255,90,110'});return _mex10.call(this,g,src,x,y,r,dmg,o);};

// 8F.15 Combinações (reações do motor de eventos)
Object.assign(ABILITY_BEHAVIORS.mira_esfera,{reactHit(m,q,t){if(t&&t.combat&&t.combat.alive&&(t.combat.status.has('contido')||t.combat.status.has('imobilizado'))){Mech.damage(m.g,q.owner,t,{type:'energetico',amount:q.damage*0.3,dir:{x:q.dx,y:q.dy},label:'Reação: alvo contido'});m.note('Reação: a Esfera atingiu um alvo contido');m.emit('combo:contido',{t});}}});
Object.assign(ABILITY_BEHAVIORS.mira_projetil,{reactHit(m,q,t){if(t&&t.combat&&t.combat.alive&&t.combat.status.has('azar')){Mech.damage(m.g,q.owner,t,{type:'energetico',amount:q.damage*0.5,dir:{x:q.dx,y:q.dy},label:'Reação: infortúnio explorado'});m.note('Reação: o Projétil explorou o infortúnio');m.emit('combo:infortunio',{t});}}});

// 8F.16 Tecla R: habilidade especial (definida no Grimório), sem alterar a seleção do círculo
Object.assign(AbilityManager.prototype,{
  pressSpecial(){if(this.targeting){this.targeting=null;}const id=this.specialId;if(!id||!this.def(id)||(this.available&&!this.available.has(id))){this.fail({nome:'Especial'},'nenhuma habilidade especial definida');return;}this.pressId(id,true);},
  releaseRun(r){r.holding=false;if(r.phase==='carregamento')this.releaseCharge(r);else if(r.phase==='manutencao'||r.phase==='preparacao')this.finish(r,'voluntário');},
});
const _abUpd10b=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){if(this.o===this.g.player&&this.g.training.noCd){for(const s of this.st.values())s.cd=0;this.groups={};}return _abUpd10b.call(this,dt);};

// 8F.17 Painel de testes: recarga instantânea, intensidade, domínio, restauração do cenário
function initTraining10(g){const $=id=>document.getElementById(id),T=g.training;T.intMul=1;T.noCd=false;
  $('chkNoCd').onchange=e=>{T.noCd=e.target.checked;};
  $('rngInt').oninput=e=>{T.intMul=+e.target.value;$('rngIntV').textContent=T.intMul.toFixed(2);};
  const fill=()=>{const M=g.abilities;if(!M)return;const ids=[...(M.available||new Set(Object.keys(ABILITY_DEFS)))].filter(id=>ABILITY_DEFS[id]);const cur=$('selDomAb').value;
    $('selDomAb').innerHTML=ids.map(id=>`<option value="${id}">${ABILITY_DEFS[id].nome} (n${M.lv(id)})</option>`).join('');if(ids.includes(cur))$('selDomAb').value=cur;};
  $('selDomLv').innerHTML=DOMINIO_NIVEIS.map((n,i)=>`<option value="${i+1}">${i+1} · ${n}</option>`).join('');g.fillDom=fill;
  $('chkTrain').addEventListener('change',fill);$('btnDom').onclick=()=>{const M=g.abilities,id=$('selDomAb').value,L=+$('selDomLv').value;M.setLevel(id,L);fill();g.save();g.hud.toast('Domínio alterado',`${ABILITY_DEFS[id].nome}: nível ${M.lv(id)} (${DOMINIO_NIVEIS[Math.min(6,M.lv(id)-1)]}).`);};
  $('btnDomAll').onclick=()=>{const M=g.abilities,L=+$('selDomLv').value;for(const id of M.available||[])M.setLevel(id,L);fill();g.save();g.hud.toast('Domínio alterado',`Todas as habilidades da personagem no nível ${L} (ou no máximo de cada uma).`);};
  $('btnRestoreAll').onclick=()=>{const W=g.world,n=g.objects.restoreRegion({x:0,y:0,w:W.width,h:W.height});g.combat.zones.length=0;g.hud.toast('Cenário restaurado',`${n} objeto${n===1?'':'s'} restaurado${n===1?'':'s'}.`);};}
Object.assign(ICON_COLORS,{mira_enxame:'#ff4a62',mira_lacos:'#ff6a7e',mira_vortice:'#ff4a5e',mira_hex:'#ff6aa0',mira_erupcao:'#ff5060',mira_tempestade:'#ff3d55',mira_liberacao:'#ffd0d4'});
Object.assign(ICON_DRAW,{
  mira_enxame(c,s,col){c.lineCap='round';for(let k=0;k<4;k++){const y0=s*(0.3+k*0.13);c.strokeStyle=col;c.globalAlpha=0.6;c.lineWidth=s*0.03;c.beginPath();c.moveTo(s*0.14,s*0.5);c.quadraticCurveTo(s*0.45,y0-s*0.18+k*s*0.08,s*0.78,y0);c.stroke();c.globalAlpha=1;c.fillStyle=col;c.beginPath();c.arc(s*0.8,y0,s*0.05,0,TAU);c.fill();}},
  mira_lacos(c,s,col){c.lineCap='round';for(let k=0;k<3;k++){c.strokeStyle=k?col:'#ffe0e0';c.lineWidth=s*(k?0.04:0.025);c.beginPath();c.moveTo(s*0.15,s*0.62);c.bezierCurveTo(s*0.35,s*(0.3+k*0.15),s*0.6,s*(0.8-k*0.15),s*0.82,s*0.42);c.stroke();}
    c.strokeStyle=col;c.lineWidth=s*0.04;c.beginPath();c.ellipse(s*0.82,s*0.42,s*0.1,s*0.06,0,0,TAU);c.stroke();},
  mira_vortice(c,s,col){c.strokeStyle=col;c.lineCap='round';for(let a=0;a<3;a++){c.lineWidth=s*(0.06-a*0.012);c.beginPath();for(let k=0;k<=24;k++){const u=k/24,an=a*TAU/3+u*3.6,r=s*0.36*(1-u*0.85);c.lineTo(s*0.5+Math.cos(an)*r,s*0.5+Math.sin(an)*r);}c.stroke();}c.fillStyle='#ffe0e0';c.beginPath();c.arc(s*0.5,s*0.5,s*0.05,0,TAU);c.fill();},
  mira_hex(c,s,col){c.strokeStyle=col;c.lineWidth=s*0.05;for(let k=0;k<5;k++){const a=k*TAU/5-Math.PI/2;c.beginPath();c.arc(s*0.5,s*0.5,s*0.3,a,a+0.85);c.stroke();}c.lineWidth=s*0.035;drawGlyph(c,s*0.5,s*0.5,s*0.14,0,3);},
  mira_erupcao(c,s,col){c.fillStyle=col;c.beginPath();c.moveTo(s*0.32,s*0.78);c.quadraticCurveTo(s*0.42,s*0.4,s*0.5,s*0.14);c.quadraticCurveTo(s*0.58,s*0.4,s*0.68,s*0.78);c.closePath();c.fill();c.strokeStyle=col;c.lineWidth=s*0.03;
    for(const[x1,y1,x2,y2]of[[0.3,0.8,0.12,0.86],[0.7,0.8,0.88,0.84],[0.5,0.82,0.52,0.92]]){c.beginPath();c.moveTo(s*x1,s*y1);c.lineTo(s*x2,s*y2);c.stroke();}c.fillStyle='#ffe0e0';c.fillRect(s*0.48,s*0.3,s*0.04,s*0.4);},
  mira_tempestade(c,s,col){c.fillStyle='rgba(120,10,30,.8)';c.beginPath();c.ellipse(s*0.5,s*0.36,s*0.34,s*0.16,0,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=s*0.045;c.lineJoin='round';
    c.beginPath();c.moveTo(s*0.45,s*0.42);c.lineTo(s*0.36,s*0.62);c.lineTo(s*0.5,s*0.6);c.lineTo(s*0.42,s*0.84);c.stroke();for(const[x,y]of[[0.7,0.7],[0.24,0.74]]){c.fillStyle=col;c.beginPath();c.arc(s*x,s*y,s*0.05,0,TAU);c.fill();}},
  mira_liberacao(c,s,col){const g=c.createRadialGradient(s*0.5,s*0.5,s*0.02,s*0.5,s*0.5,s*0.45);g.addColorStop(0,'#fff');g.addColorStop(0.3,'#ff6070');g.addColorStop(1,'rgba(160,10,30,0)');c.fillStyle=g;c.fillRect(0,0,s,s);
    c.strokeStyle='#ffd0d4';c.lineWidth=s*0.03;for(let k=0;k<8;k++){const a=k*TAU/8;c.beginPath();c.moveTo(s*0.5+Math.cos(a)*s*0.2,s*0.5+Math.sin(a)*s*0.2);c.lineTo(s*0.5+Math.cos(a)*s*0.44,s*0.5+Math.sin(a)*s*0.44);c.stroke();}},
});
Object.assign(SFX,{
  tether:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:180,f1:240,dur:0.2,g:0.05*g});S.hiss(o,t,{dur:0.15,g:0.03*g,type:'bandpass',f:1800,q:3});},
  tetherSnap:(S,o,t,g)=>{S.tone(o,t,{type:'square',f0:900,f1:200,dur:0.12,g:0.06*g,lp:2000});S.hiss(o,t,{dur:0.08,g:0.06*g,type:'highpass',f:2500});},
  vortex:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:70,f1:140,dur:0.6,g:0.08*g,lp:500});S.hiss(o,t,{dur:0.6,g:0.08*g,f:600,f1:1200,a:0.1});},
  vortexTick:(S,o,t,g)=>S.hiss(o,t,{dur:0.3,g:0.05*g,type:'bandpass',f:500,f1:900,q:1}),
  hex:(S,o,t,g)=>{for(const[i,f]of[[0,311],[1,330],[2,294]])S.tone(o,t+i*0.05,{type:'triangle',f0:f,f1:f*0.97,dur:0.35,g:0.05*g,a:0.02});},
  eruption:(S,o,t,g)=>{S.tone(o,t,{f0:60,f1:180,dur:0.3,g:0.32*g});S.hiss(o,t,{dur:0.4,g:0.18*g,f:400,f1:2000});},
  storm:(S,o,t,g)=>{S.tone(o,t,{f0:50,f1:90,dur:0.8,g:0.2*g,a:0.2});S.hiss(o,t,{dur:0.8,g:0.1*g,f:300,f1:900,a:0.2});},
  arc:(S,o,t,g)=>{S.hiss(o,t,{dur:0.1,g:0.08*g,type:'highpass',f:3000});S.tone(o,t,{type:'square',f0:1400,f1:500,dur:0.08,g:0.03*g,lp:3000});},
  unleashCharge:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:80,f1:320,dur:1.3,g:0.07*g,lp:900,a:0.4});S.tone(o,t,{type:'sine',f0:160,f1:640,dur:1.3,g:0.05*g,a:0.4});},
  unleash:(S,o,t,g)=>{S.tone(o,t,{f0:70,f1:25,dur:1,g:0.5*g});S.hiss(o,t,{dur:0.9,g:0.25*g,f:1200,f1:120});S.tone(o,t,{type:'sawtooth',f0:500,f1:60,dur:0.6,g:0.08*g,lp:1200});},
});
// Conjuntos completos da Mira e habilidade especial padrão
Object.assign(CHARACTER_DEFS.mira.abilities,{disponiveis:['mira_projetil','mira_esfera','mira_torrente','mira_onda','mira_eclosao','mira_enxame','mira_lacos','mira_vortice','mira_hex','mira_erupcao','mira_tempestade','mira_liberacao','barreira','recuperacao'],
  sets:[['mira_projetil','mira_esfera','mira_torrente','mira_onda','mira_eclosao','mira_enxame','mira_lacos','mira_vortice','mira_hex','mira_erupcao'],['mira_tempestade','mira_liberacao'],['barreira','recuperacao'],[],[]],especial:'mira_liberacao'});

