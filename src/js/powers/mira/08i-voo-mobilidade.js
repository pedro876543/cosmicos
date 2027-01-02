/* ---------- 8I. VOO E MOBILIDADE (ETAPA 11C) ----------
   Voo livre (G) no eixo Z com decolagem, levitação, voo em oito direções, inércia, controle de altitude (Espaço/Ctrl), pouso progressivo,
   sombra proporcional, colisão pela altura das estruturas e câmera que acompanha a altitude. Habilidades: Impulso Escarlate (substitui
   a esquiva da Mira), Ascensão Escarlate e Descida de Impacto. Reaproveita o eixo Z dos atores, a esquiva, o motor de habilidades e a física. */

// 8I.1 Categoria e 6º conjunto (Alt+6)
ABILITY_CATEGORIES.mobilidade={label:'Mobilidade',color:'#ff9a7a'};
ABILITY_SETS.push({id:'mobilidade',nome:'Livre',slots:[null,null,null,null,null,null,null,null,null,null]});
const FLY={hover:16,climb:78,descend:90,maxBase:130,maxPerLv:20,landRate:62};
const IMPULSE_GROUND={name:'Impulso Escarlate',dur:0.3,iframes:0.24,speed:400,decay:5.6,cd:0.6,cost:20};
const IMPULSE_FULL={name:'Impulso Escarlate',dur:0.32,iframes:0.26,speed:600,decay:6.2,cd:0.5,cost:0};

// 8I.2 Estado de voo da Mira
class Flight{
  constructor(M){patchCamera11c();this.M=M;this.g=M.g;this.o=M.o;this.active=false;this.phase=null;this.alt=0;this.t=0;this.trail=[];this.trailT=0;this.dive=null;this.landT=0;this.roof=0;this.prevZ=0;this.dz=0;this.rings=[];this.dash=null;this.yawRate=0;this.prevYaw=0;this.lowWarn=0;}
  lv(){return this.M.lv('mira_voo');}
  maxAlt(){return FLY.maxBase+FLY.maxPerLv*(this.lv()-1);}
  // topo da estrutura mais alta sob a personagem (estruturas sem altura definida não podem ser sobrevoadas)
  roofAt(x,y,r){const q=this.g.world.colHash.query({x:x-r,y:y-r,w:r*2,h:r*2},[]);let top=0;for(const o of q){if(o._removed||o.passTeam)continue;const t=o.collider.top;if(!t||t>=999)continue;if(distToCollider(o.collider,x,y)<r&&t>top)top=t;}return top;}
  takeoff(){const o=this.o,cs=this.g.combat;if(this.active){if(this.phase==='landing'){this.phase='air';this.alt=Math.max(o.z,FLY.hover);this.M.note('Voo retomado');}return;}
    this.active=true;this.phase='takeoff';this.t=0;this.alt=Math.max(FLY.hover,o.z);this.dive=null;this.trail.length=0;
    cs.fx.burst('cGround',o.x,o.y,1,{scale:0.9});cs.fx.burst('cWisps',o.x,o.y,4,{scale:0.7});cs.sfx.play('flyUp',o);this.M.note('Voo: decolagem');this.M.emit('voo:decolagem',{});}
  land(reason){if(!this.active||this.phase==='landing'||this.phase==='dive')return;this.phase='landing';this.t=0;if(reason)this.M.note(`Voo: pouso (${reason})`);this.M.emit('voo:pouso',{reason});}
  stop(){const o=this.o;this.active=false;this.phase=null;this.dive=null;if(this.regenMod){o.combat.attrs.removeMod('voo');this.regenMod=false;}o._flyPose=null;o._flyMotion=null;if(this.o===this.g.player)this.g.camera.zOff=0;}
  touchdown(){const o=this.o,cs=this.g.combat;this.stop();o.z=0;o.vz=0;this.landT=0.35;cs.fx.burst('dust',o.x,o.y,1,{scale:1});cs.sfx.play('flyLand',o);this.M.note('Voo: pouso concluído');
    const r=this.M.find('mira_voo');if(r)this.M.finish(r,'pouso');}
  clear(){const o=this.o;this.stop();o.z=0;o.vz=0;this.trail.length=0;this.rings.length=0;this.landT=0;}
  // Impulso Escarlate: explosão controlada que lança a Mira na direção do movimento (ou da mira), em terra ou no ar
  dirNow(){const I=this.g.input;if(I.stick)return Math.atan2(I.stick.y,I.stick.x);const mx=(I.isDown('moveRight')?1:0)-(I.isDown('moveLeft')?1:0),my=(I.isDown('moveDown')?1:0)-(I.isDown('moveUp')?1:0);return mx||my?Math.atan2(my,mx):this.M.aim();}
  impulseFx(ang,strong){const o=this.o,cs=this.g.combat,z=(o.z||0)+9;cs.fx.burst(strong?'cBurst':'cBurstSmall',o.x-Math.cos(ang)*4,o.y-Math.sin(ang)*4,z,{scale:strong?0.75:0.5});cs.fx.burst('cMuzzle',o.x,o.y,z,{dir:ang+Math.PI});
    cs.sfx.play('impulse',o,strong?1:0.7);this.dash={x0:o.x,y0:o.y,z,ang,t:0,dur:strong?0.42:0.32,strong};}
  impulse(strong){const o=this.o,cb=o.combat,ang=this.dirNow();cb.startDodge(ang,IMPULSE_FULL);this.impulseFx(ang,true);
    if(strong){const pw=this.M.power();Mech.radial(this.g,o,o.x,o.y,30,200*pw,{damage:3*pw,stagger:0.2,filters:{notTeam:cb.team,maxMass:150},label:'Impulso Escarlate'});}
    this.M.gainXp('mira_impulso',2);this.M.emit('mobilidade:impulso',{ang});}
  // Ascensão Escarlate: subida rápida com onda que afasta inimigos e objetos leves
  ascend(){const o=this.o,cs=this.g.combat,M=this.M,pw=M.power();if(!this.active||this.phase==='landing'){if(!M.find('mira_voo')){const r=M.start(M.def('mira_voo'));if(!r)this.takeoff();}else this.takeoff();}
    const gain=(70+8*(M.lv('mira_ascensao')-1))*M.dom('mira_ascensao','alcance');this.phase='air';this.alt=Math.min(this.maxAlt(),Math.max(o.z,FLY.hover)+gain);o.vz=Math.max(o.vz,260);
    const R=46*M.dom('mira_ascensao','tamanho');Mech.radial(this.g,o,o.x,o.y,R,280*pw,{damage:5*pw*M.dom('mira_ascensao','dano'),stagger:0.35,filters:{notTeam:o.combat.team,maxMass:180},label:'Ascensão Escarlate'});
    this.rings.push({x:o.x,y:o.y,z:1,r0:6,r1:R,t:0,dur:0.5,col:'255,90,110'});cs.fx.burst('cGround',o.x,o.y,1,{scale:R/40});cs.fx.burst('cWisps',o.x,o.y,6,{scale:0.9});cs.sfx.play('flyUp',o,1.2);
    M.note(`Ascensão Escarlate: +${Math.round(gain)} de altitude`);M.emit('mobilidade:ascensao',{gain});M.gainXp('mira_ascensao',2);}
  // Descida de Impacto: mergulho acelerado; o impacto cresce com a altura inicial
  startDive(){this.dive={z0:this.o.z,t:0};this.phase='dive';this.M.note(`Descida de Impacto (altura ${Math.round(this.o.z)})`);this.g.combat.sfx.play('dive',this.o);}
  impact(){const o=this.o,g=this.g,cs=g.combat,M=this.M,z0=this.dive?this.dive.z0:o.z,pw=M.power(),R=clamp(34+z0*0.45,40,120)*M.dom('mira_impacto','tamanho'),dmg=(8+z0*0.22)*pw*M.dom('mira_impacto','dano');
    Mech.explosion(g,o,o.x,o.y,R,dmg,{exclude:[o],type:'impacto',force:260+z0*1.5,stagger:0.5,fx:'cBurst',label:'Descida de Impacto'});
    this.rings.push({x:o.x,y:o.y,z:1,r0:8,r1:R,t:0,dur:0.6,col:'255,70,90'});this.rings.push({x:o.x,y:o.y,z:1,r0:4,r1:R*0.6,t:-0.08,dur:0.5,col:'255,200,210'});
    for(let k=0;k<6;k++){const a=k*TAU/6+Math.random()*0.4;cs.fx.burst('cGroundSpark',o.x+Math.cos(a)*R*0.4,o.y+Math.sin(a)*R*0.4,1);}cs.fx.burst('dust',o.x,o.y,1,{scale:1.6});
    g.camera.addTrauma(Math.min(0.6,0.2+z0/300));cs.noise(o.x,o.y,o,1,'Algo caiu do céu com um estrondo');M.note(`Descida de Impacto: raio ${Math.round(R)}, dano ${dmg.toFixed(0)}`);M.emit('mobilidade:impacto',{R,dmg});M.gainXp('mira_impacto',3);}
  update(dt){const o=this.o,g=this.g,cs=g.combat,M=this.M,I=g.input,pl=o===g.player;
    this.landT=Math.max(0,this.landT-dt);if(this.dash){this.dash.t+=dt;if(this.dash.t>this.dash.dur)this.dash=null;}
    for(const r of this.rings)r.t+=dt;this.rings=this.rings.filter(r=>r.t<r.dur);for(const p of this.trail)p.a-=dt*2.2;this.trail=this.trail.filter(p=>p.a>0);
    if(!this.active){if(o._flyPose){o._flyPose=null;o._flyMotion=null;}return;}
    if(!o.combat.alive){this.stop();return;}
    // no ar a energia não se regenera: o voo tem custo real
    if(!this.regenMod){o.combat.attrs.addMod({id:'voo',key:'enRegen',mul:0,source:'voo'});this.regenMod=true;}
    this.t+=dt;this.dz=(o.z-this.prevZ)/dt;this.prevZ=o.z;const yr=angDiff(this.prevYaw,o.moveYaw)/dt;this.prevYaw=o.moveYaw;this.yawRate=damp(this.yawRate,clamp(yr,-8,8),8,dt);
    const roof=this.roofAt(o.x,o.y,o.radius);this.roof=roof;const up=pl&&I.isDown('dodge'),down=pl&&I.isDown('descend'),boost=pl&&I.isDown('run');
    if(this.phase==='takeoff'&&this.t>0.45)this.phase='air';
    if(this.phase==='air'){if(up)this.alt+=FLY.climb*dt*(1+0.05*(this.lv()-1));if(down)this.alt-=FLY.descend*dt;this.alt=clamp(this.alt,roof+6,this.maxAlt());}
    let vzSet=null;if(this.phase==='landing'){const rate=clamp((o.z-roof)*2.2,26,FLY.landRate*1.8);this.alt=Math.max(roof,o.z);vzSet=-rate;
      if(o.z<=roof+0.8){if(roof>2){this.phase='air';this.alt=roof+8;M.note('Voo: não há onde pousar sobre a estrutura');const r=M.find('mira_voo');if(!r)M.start(M.def('mira_voo'));}else{this.touchdown();return;}}}
    if(this.phase==='dive'){const D=this.dive;D.t+=dt;o.vz=-Math.min(700,320+900*D.t)+PHYS.gravity*dt;o.vx*=Math.exp(-2*dt);o.vy*=Math.exp(-2*dt);
      if(o.z+o.vz*dt<=roof+0.5){o.z=roof;this.impact();if(roof>2){this.phase='air';this.alt=roof+8;this.dive=null;}else{this.stop();o.z=0;o.vz=0;this.landT=0.5;const r=M.find('mira_voo');if(r)M.finish(r,'impacto');return;}}}
    else if(vzSet!=null){o.vz=vzSet+PHYS.gravity*dt;}
    else{const want=(this.alt-o.z)*7;o.vz=clamp(want,-170,this.phase==='air'&&o.vz>200?o.vz*0.97:170)+PHYS.gravity*dt;}
    if(o.z<roof){o.z=roof;}
    // energia: levitar é barato; deslocar, acelerar e subir custam mais (eficiência melhora com o domínio)
    if(this.phase!=='landing'&&this.phase!=='dive'&&!M.infinite()){const rate=(0.8+1.4*clamp(o.speed/140,0,1)+(boost&&o.speed>30?2.6:0)+(up?1:0))*M.dom('mira_voo','eficiencia');
      if(!M.pay(rate*dt)){this.land('energia esgotada');M.fail(M.def('mira_voo'),'energia insuficiente');}
      else if(o.combat.attrs.en<12&&this.lowWarn<=0){this.lowWarn=4;cs.fx.text(o.x,o.y,o.z+46,'energia baixa','#ffd27a',9);}}
    this.lowWarn-=dt;
    // movimento aéreo: mais rápido, com inércia (aceleração e frenagem mais suaves); Shift acelera
    const L=this.lv();o._flyMotion={walk:1.3+0.05*(L-1),run:1.85+0.08*(L-1),acc:0.42+0.03*(L-1),dec:0.32+0.03*(L-1)};
    // pose de voo
    const sp=o.speed,fast=clamp((sp-90)/200,0,1);let kind;
    if(this.phase==='takeoff')kind='takeoff';else if(this.phase==='dive')kind='dive';else if(this.phase==='landing')kind=o.z<14?'land':'down';
    else if(this.dz>25)kind='up';else if(this.dz<-25)kind='down';else if(sp>150)kind='fast';else if(sp>25)kind='slow';else kind='hover';
    o._flyPose={kind,k:this.phase==='takeoff'?clamp(this.t/0.45,0,1):1,fast,bank:clamp(this.yawRate*0.5,-3,3)};
    // rastro de energia nos pés
    this.trailT-=dt;if(this.trailT<=0&&(sp>40||Math.abs(this.dz)>30)&&o.lastPose){this.trailT=0.035;const f=o.lastPose.sockets.feet;if(f&&f.length)this.trail.push({x:(f[0].x+f[1].x)/2,y:(f[0].y+f[1].y)/2,z:(f[0].z+f[1].z)/2,a:1,w:0.6+fast});if(this.trail.length>24)this.trail.shift();}
    if(pl)g.camera.zOff=o.z;}
}

// 8I.3 Integração: movimento aéreo, pose, câmera, ordem de desenho, esquiva, projéteis e golpes considerando a altura
{const D=Object.getOwnPropertyDescriptor(Character.prototype,'motion');Object.defineProperty(Character.prototype,'motion',{configurable:true,get(){const m=D.get.call(this),F=this._flyMotion;if(!F)return m;
  return Object.assign({},m,{walkSpeed:m.walkSpeed*F.walk,runSpeed:m.runSpeed*F.run,accel:m.accel*F.acc,decel:m.decel*F.dec,strafeMul:Math.max(m.strafeMul,0.94),backMul:Math.max(m.backMul,0.86)});}});}
Object.defineProperty(Character.prototype,'sortY',{configurable:true,get(){return this.y+(this._flyPose&&this.z>6?(this.z-6)*2.2:0);},set(v){}});
const _chUpd11c=Character.prototype.update;Character.prototype.update=function(dt,world){_chUpd11c.call(this,dt,world);const F=this._flyPose;if(!F)return;
  // inclinação do tronco na direção do voo e no sentido das curvas
  const tx=clamp(this.vx*0.028,-5.5,5.5)-Math.sin(this.moveYaw)*F.bank,ty=clamp(this.vy*0.028,-5.5,5.5)+Math.cos(this.moveYaw)*F.bank;this.leanX=damp(this.leanX,tx,6,dt);this.leanY=damp(this.leanY,ty,6,dt);};
const _cp11c=Character.prototype.computePose;Character.prototype.computePose=function(alpha,t){const P=_cp11c.call(this,alpha,t),F=this._flyPose,LT=this.abilities&&this.abilities.fly?this.abilities.fly.landT:0;
  if(!F&&!(LT>0))return P;const B=this.def.body,legLen=B.thigh+B.shin,hf=P.hf,hr=P.hr,sp=Math.hypot(this.vx,this.vy),md=sp>5?{x:this.vx/sp,y:this.vy/sp}:hf,feet=[];
  if(!F){// pouso: joelhos flexionam e voltam (amortecimento)
    const k=Math.sin(clamp(LT/0.35,0,1)*Math.PI)*2.4;P.P.z-=k;P.C.z-=k;for(const L of P.legs){L.H.z-=k;const kn=ik2(L.H,L.F,B.thigh,B.shin,V3(hf.x,hf.y,0.15));L.K=kn.j;L.F=kn.e;feet.push(kn.e);}P.sockets.feet=feet;return P;}
  for(const L of P.legs){const i=L.i,H=L.H,ph=t*2.2+i*1.3;let back,down,side=0.7,fwd=0;
    switch(F.kind){
      case'takeoff':{const k=F.k;down=legLen*lerp(0.7,0.9,k);back=lerp(-1.5,1.5,k);break;}
      case'hover':down=legLen*(i>0?0.84:0.9)+Math.sin(ph)*0.5;back=1.6+Math.sin(ph)*0.7;break;
      case'slow':down=legLen*(i>0?0.86:0.92);back=3+Math.sin(ph*1.6)*0.8;break;
      case'fast':down=legLen*lerp(0.88,0.8,F.fast);back=lerp(6,10,F.fast);side=0.45;break;
      case'up':down=legLen*0.97;back=0.6;side=0.4;break;
      case'down':down=legLen*0.76;back=-1.8;fwd=1;side=0.9;break;
      case'land':down=legLen*0.95;back=-0.6;side=0.8;break;
      case'dive':down=legLen*0.98;back=0;side=0.3;break;
      default:down=legLen*0.9;back=2;}
    const Fp=V3(H.x-md.x*back+hr.x*i*side+hf.x*fwd,H.y-md.y*back+hr.y*i*side+hf.y*fwd,H.z-down);
    const kn=ik2(H,Fp,B.thigh,B.shin,V3(hf.x,hf.y,0.2));L.K=kn.j;L.F=kn.e;L.off=0;feet.push(kn.e);}
  P.sockets.feet=feet;return P;};
// braços durante o voo (quando nenhum golpe ou poder ocupa a camada superior)
const _cbUpA11c=Combatant.prototype.upperAnim;Combatant.prototype.upperAnim=function(){const r=_cbUpA11c.call(this);if(r||!this.o._flyPose)return r;return{name:'fly',u:0.5};};
MIRA_POSES.fly=function(ch,i,S,C,cf,cr,shZ){const F=ch._flyPose;if(!F)return null;const w=Math.sin(ch.time*2.4+i)*0.5,sp=Math.hypot(ch.vx,ch.vy),md=sp>5?{x:ch.vx/sp,y:ch.vy/sp}:cf;
  switch(F.kind){
    case'fast':return V3(S.x-md.x*4+cr.x*i*1.6,S.y-md.y*4+cr.y*i*1.6,shZ-8.5);
    case'up':case'takeoff':return V3(S.x+cr.x*i*2.6+cf.x*1,S.y+cr.y*i*2.6+cf.y*1,shZ-10);
    case'down':case'land':return V3(S.x+cr.x*i*5.2+cf.x*2,S.y+cr.y*i*5.2+cf.y*2,shZ-4+w);
    case'dive':return V3(S.x+md.x*3+cr.x*i*1.2,S.y+md.y*3+cr.y*i*1.2,shZ-9.5);
    case'slow':return V3(S.x+cr.x*i*3.4-md.x*1.5,S.y+cr.y*i*3.4-md.y*1.5,shZ-7.5+w*0.6);
    default:return V3(S.x+cr.x*i*4+cf.x*1.5,S.y+cr.y*i*4+cf.y*1.5,shZ-7+w);}};
// câmera acompanha a altitude (e abre levemente o enquadramento) sem prejudicar a mira
// (a classe Camera é definida depois desta seção: o ajuste é aplicado na primeira criação do voo)
function patchCamera11c(){if(Camera.prototype._fly11c)return;Camera.prototype._fly11c=true;const U=Camera.prototype.update;Camera.prototype.update=function(dt,tg,world){const z=this.zOff||0;this.setAltitude(z*0.6);if(z>0.5)tg=Object.assign({},tg,{y:tg.y-z});return U.call(this,dt,tg,world);};}
// no ar, Espaço controla a altitude; em terra, a esquiva da Mira vira o Impulso Escarlate
const _pDodge11c=CombatSystem.prototype.playerDodge;CombatSystem.prototype.playerDodge=function(){const F=this.g.player.abilities&&this.g.player.abilities.fly;if(F&&F.active)return;return _pDodge11c.call(this);};
const _sDodge11c=Combatant.prototype.startDodge;Combatant.prototype.startDodge=function(ang,D){const F=this.o.abilities&&this.o.abilities.fly;if(F&&D===DODGE){_sDodge11c.call(this,ang,IMPULSE_GROUND);F.impulseFx(ang,false);return;}return _sDodge11c.call(this,ang,D);};
// projéteis: disparos feitos no ar descem até o ponto do cursor; inimigos miram para cima quando a Mira voa
const _fire11c=ProjectileSystem.prototype.fire;ProjectileSystem.prototype.fire=function(owner,key,ang,o={}){const p=_fire11c.call(this,owner,key,ang,o);if(!p||p.dead)return p;const g=this.g,P=g.player,oz=(owner&&owner.z)||0,base=p.def.z??13;
  if(oz>1&&owner.combat){p.z+=oz;if(owner===P&&g.input.mouse.moved){const w=g.mouseWorld;p.zA=p.z;p.zB=base;p.zD=Math.max(30,Math.hypot(w.x-owner.x,w.y+13-owner.y));p.zTeam=p.team;}}
  else if(P&&P.z>6&&owner!==P&&owner.combat&&owner.combat.team!==P.combat.team){p.zA=p.z;p.zB=P.z+base*0.7;p.zD=Math.max(30,Math.hypot(P.x-p.x,P.y-p.y));p.zTeam=p.team;}
  return p;};
const _col11c=ProjectileSystem.prototype.collide;ProjectileSystem.prototype.collide=function(p){if(p.zD){if(p.team!==p.zTeam)p.zD=0;else p.z=lerp(p.zA,p.zB,Math.min(1,p.traveled/p.zD));}
  if(p.z<=40)return _col11c.call(this,p);const cs=this.cs,an=cs.actorsNear;cs.actorsNear=function(x,y,r){return an.call(this,x,y,r).filter(a=>p.z<=(a.z||0)+40);};try{return _col11c.call(this,p);}finally{cs.actorsNear=an;}};
const _melee11c=CombatSystem.prototype.meleeSweep;CombatSystem.prototype.meleeSweep=function(a,A){const az=a.z||0,an=this.actorsNear;this.actorsNear=function(x,y,r){return an.call(this,x,y,r).filter(t=>Math.abs((t.z||0)-az)<26);};try{return _melee11c.call(this,a,A);}finally{this.actorsNear=an;}};
const _abUpd11c=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd11c.call(this,dt);if(this.fly)this.fly.update(dt);};
const _abChk11c=AbilityManager.prototype.check;AbilityManager.prototype.check=function(def){const why=_abChk11c.call(this,def);if(why)return why;
  if(def.id==='mira_impacto'){const F=this.fly;if(!F||!F.active||F.phase==='dive'||this.o.z<20)return'use em voo, acima de 20 de altitude';}return null;};
Object.assign(AbilityManager.prototype,{
  flightPress(){const F=this.fly;if(!F){this.fail({nome:'Voo'},'disponível para a Mira');return;}const r=this.find('mira_voo');
    if(F.active&&F.phase!=='landing'){if(F.phase==='dive')return;if(r)this.finish(r,'pouso');else F.land('voluntário');}else this.pressId('mira_voo');},
});
// proteção: Ctrl+W fecha a aba do navegador e não pode ser bloqueado; enquanto a Mira voa com Ctrl pressionado, o navegador pede confirmação
addEventListener('beforeunload',e=>{const g=window.SWP,F=g&&g.player&&g.player.abilities&&g.player.abilities.fly;if(F&&F.active&&g.input&&g.input.isDown('descend')){e.preventDefault();e.returnValue='';}});

// 8I.4 Habilidades de mobilidade (dados)
const MOB_BASE=Object.assign({},MIRA_BASE,{categoria:'mobilidade',dominio:{max:7},canais:[],maos:'ambas',
  origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'inspirada no tipo de levitação e voo de feiticeiras de quadrinhos e filmes; mecânicas, nomes e visuais criados para o jogo'}});
Object.assign(ABILITY_DEFS,{
  mira_voo:Object.assign({},MOB_BASE,{id:'mira_voo',nome:'Voo Escarlate',nomeEn:'Crimson Flight',icone:'mira_voo',sub:'Voo',
    desc:'G liga e desliga o voo. Decolagem suave, levitação parada, voo em oito direções com inércia e pouso progressivo. Espaço sobe, Ctrl desce, Shift acelera. Acima da altura de uma estrutura, a Mira passa por cima dela; a sombra fica no chão e diminui com a altitude. Dá para disparar, usar telecinese e defesas no ar.',
    ativacao:'alternancia',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:8,custoPorSeg:0,recarga:0.5,preparo:0,recuperacao:0,anim:null,moveMul:1,
    ctrlTxt:'G liga/desliga · Espaço sobe · Ctrl desce · Shift acelera',consumoTxt:'8 na decolagem; sem regeneração de energia no ar; 0,8/s parada, até 2,2/s em movimento, +2,6/s acelerando e +1/s subindo',
    vfx:'Energia escarlate nos pés e mãos, rastro no voo rápido, sombra proporcional',sfx:'Sopro grave na decolagem e no pouso',cancelaEm:['derrota'],compat:['*'],
    ambiente:'Colide com estruturas mais altas que a Mira; não pousa sobre telhados',evolucao:'Altitude máxima (+20 por nível), velocidade, aceleração e eficiência.'}),
  mira_impulso:Object.assign({},MOB_BASE,{id:'mira_impulso',nome:'Impulso Escarlate',nomeEn:'Crimson Surge',icone:'mira_impulso',sub:'Deslocamento',
    desc:'Explosão controlada de energia que lança a Mira na direção do movimento (ou da mira), com invulnerabilidade curta. Funciona em terra e no ar e empurra quem estiver colado nela. Em terra, a esquiva da Mira (Espaço) passou a ser uma versão menor deste impulso.',
    ativacao:'toque',alvo:'direcao',alcance:0,intensidade:{fonte:'dominio'},custo:10,recarga:1.2,preparo:0,recuperacao:0.05,anim:null,moveMul:1,
    vfx:'Estouro carmesim atrás da Mira e rastro de energia',sfx:'Estalo grave',cancelaEm:['derrota'],compat:['*'],ambiente:'Empurra inimigos e objetos leves no ponto de partida',evolucao:'Recarga e custo menores com o domínio.'}),
  mira_ascensao:Object.assign({},MOB_BASE,{id:'mira_ascensao',nome:'Ascensão Escarlate',nomeEn:'Crimson Ascent',icone:'mira_ascensao',sub:'Voo',
    desc:'Subida rápida acompanhada de uma onda de energia no chão, que afasta inimigos e objetos leves próximos. Em terra, decola automaticamente.',
    ativacao:'toque',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:18,recarga:5,preparo:0,recuperacao:0.1,anim:null,moveMul:1,area:46,
    vfx:'Anel de energia que se expande no chão e faíscas subindo',sfx:'Sopro ascendente',cancelaEm:['derrota'],compat:['*'],ambiente:'Onda radial: atores e objetos de até 180 kg',evolucao:'Altura ganha, raio e dano crescem.'}),
  mira_impacto:Object.assign({},MOB_BASE,{id:'mira_impacto',nome:'Descida de Impacto',nomeEn:'Crimson Meteor',icone:'mira_impacto',sub:'Voo',
    desc:'Mergulho acelerado até o chão (não é o pouso normal). No impacto, uma onda de energia e um choque físico atingem tudo ao redor, com raio e dano proporcionais à altura de onde a Mira mergulhou. Só pode ser usada voando acima de 20 de altitude.',
    ativacao:'toque',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:20,recarga:7,preparo:0,recuperacao:0.2,anim:null,moveMul:1,
    vfx:'Rastro vertical, cratera de energia, anéis de choque e faíscas',sfx:'Assobio de queda e estrondo',cancelaEm:['derrota'],compat:['*'],ambiente:'Danifica e empurra atores, objetos e veículos; a câmera treme',evolucao:'Raio e dano crescem com o domínio.'}),
});
Object.assign(ABILITY_BEHAVIORS,{
  mira_voo:{start(m){m.fly.takeoff();},tick(m,r){const F=m.fly;if(!F.active||F.phase==='landing')m.finish(r,'pouso');},end(m){const F=m.fly;if(F.active&&F.phase!=='landing'&&F.phase!=='dive')F.land(null);}},
  mira_impulso:{execute(m){m.fly.impulse(true);}},
  mira_ascensao:{execute(m){m.fly.ascend();}},
  mira_impacto:{execute(m){m.fly.startDive();}},
});

// 8I.5 Desenho: rastro, energia nos pés e mãos, anéis de choque e mergulho
function drawFlight(c,g,t,lw){const M=g.abilities,F=M&&M.fly;if(!F)return;const o=M.o,P=o.lastPose;c.save();c.globalCompositeOperation='lighter';
  if(F.trail.length>1){c.lineCap='round';for(let i=1;i<F.trail.length;i++){const a=F.trail[i-1],b=F.trail[i],k=Math.min(a.a,b.a);c.strokeStyle=`rgba(255,70,95,${0.45*k})`;c.lineWidth=(2+3*b.w)*k;c.beginPath();c.moveTo(a.x,a.y-a.z);c.lineTo(b.x,b.y-b.z);c.stroke();
    c.strokeStyle=`rgba(255,200,210,${0.5*k})`;c.lineWidth=0.8*k;c.stroke();}}
  if(F.active&&P){const pulse=0.75+0.25*Math.sin(t*9),boost=o._flyPose&&o._flyPose.kind==='fast'?1.4:1;
    for(const f of P.sockets.feet){const s=(4.5+2*pulse)*boost;c.globalAlpha=0.75;c.drawImage(glowSprite('255,60,85'),f.x-s,f.y-f.z-s+1,s*2,s*2);}
    for(const h of[P.sockets.handL,P.sockets.handR]){const s=3+pulse;c.globalAlpha=0.55;c.drawImage(glowSprite('255,90,110'),h.x-s,h.y-h.z-s,s*2,s*2);}c.globalAlpha=1;
    if(F.phase==='dive'){c.strokeStyle='rgba(255,90,110,.6)';c.lineWidth=3;c.beginPath();c.moveTo(o.x,o.y-o.z-30);c.lineTo(o.x,o.y-o.z-8);c.stroke();c.strokeStyle='rgba(255,220,230,.7)';c.lineWidth=1;c.stroke();
      c.strokeStyle=`rgba(255,80,100,${0.3+0.3*Math.sin(t*20)})`;c.lineWidth=lw*1.5;ell(c,o.x,o.y,10+Math.min(30,o.z*0.25),(10+Math.min(30,o.z*0.25))*0.6);c.stroke();}
    if(o.z>2){c.strokeStyle='rgba(255,90,110,.22)';c.lineWidth=lw;ell(c,o.x,o.y,5,3);c.stroke();}}
  if(F.dash){const D=F.dash,u=D.t/D.dur,x1=o.x,y1=o.y-(o.z||0)-12;c.strokeStyle=`rgba(255,70,95,${0.55*(1-u)})`;c.lineWidth=(D.strong?5:3.5)*(1-u);c.lineCap='round';c.beginPath();c.moveTo(D.x0,D.y0-D.z-3);c.lineTo(x1,y1);c.stroke();
    c.strokeStyle=`rgba(255,220,230,${0.6*(1-u)})`;c.lineWidth=1.2*(1-u);c.stroke();}
  for(const r of F.rings){if(r.t<0)continue;const u=r.t/r.dur,R=lerp(r.r0,r.r1,smooth01(u));c.strokeStyle=`rgba(${r.col},${0.8*(1-u)})`;c.lineWidth=(2.6*(1-u)+0.4)/Math.max(0.5,lw*2);ell(c,r.x,r.y,R,R*0.6);c.stroke();
    c.fillStyle=`rgba(${r.col},${0.08*(1-u)})`;c.fill();}
  c.restore();}
const _abDraw11c=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){drawFlight(c,g,t,1/cam.zoom);_abDraw11c.call(this,c,g,v,cam,t);};

// 8I.6 Ícones, sons e conjunto Mobilidade
Object.assign(ICON_COLORS,{mira_voo:'#ff8a7a',mira_impulso:'#ff6a6a',mira_ascensao:'#ffb08a',mira_impacto:'#ff5a5a'});
Object.assign(ICON_DRAW,{
  mira_voo:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.3,s*0.08,0,TAU);c.fill();c.beginPath();c.moveTo(s*0.5,s*0.38);c.lineTo(s*0.5,s*0.62);c.moveTo(s*0.5,s*0.62);c.lineTo(s*0.42,s*0.76);c.moveTo(s*0.5,s*0.62);c.lineTo(s*0.6,s*0.74);c.moveTo(s*0.32,s*0.48);c.lineTo(s*0.68,s*0.48);c.stroke();c.beginPath();c.ellipse(s*0.5,s*0.9,s*0.18,s*0.04,0,0,TAU);c.stroke();}),
  mira_impulso:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.2,s*0.5);c.lineTo(s*0.8,s*0.5);c.lineTo(s*0.64,s*0.36);c.moveTo(s*0.8,s*0.5);c.lineTo(s*0.64,s*0.64);c.stroke();c.beginPath();c.arc(s*0.22,s*0.5,s*0.1,0,TAU);c.fill();}),
  mira_ascensao:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.5,s*0.78);c.lineTo(s*0.5,s*0.18);c.lineTo(s*0.36,s*0.32);c.moveTo(s*0.5,s*0.18);c.lineTo(s*0.64,s*0.32);c.stroke();c.beginPath();c.ellipse(s*0.5,s*0.82,s*0.32,s*0.08,0,0,TAU);c.stroke();}),
  mira_impacto:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.5,s*0.14);c.lineTo(s*0.5,s*0.66);c.lineTo(s*0.36,s*0.52);c.moveTo(s*0.5,s*0.66);c.lineTo(s*0.64,s*0.52);c.stroke();c.beginPath();c.ellipse(s*0.5,s*0.82,s*0.36,s*0.09,0,0,TAU);c.stroke();c.beginPath();c.ellipse(s*0.5,s*0.82,s*0.2,s*0.05,0,0,TAU);c.stroke();}),
});
Object.assign(SFX,{
  flyUp:(S,o,t,g)=>{S.hiss(o,t,{dur:0.4,g:0.06*g,type:'bandpass',f:500,q:0.8});S.tone(o,t,{type:'sine',f0:120,f1:260,dur:0.4,g:0.06*g});},
  flyLand:(S,o,t,g)=>{S.hiss(o,t,{dur:0.25,g:0.06*g,type:'lowpass',f:500});S.tone(o,t,{type:'sine',f0:180,f1:90,dur:0.2,g:0.05*g});},
  impulse:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:200,f1:80,dur:0.18,g:0.05*g});S.hiss(o,t,{dur:0.15,g:0.06*g,type:'bandpass',f:1400,q:1.2});},
  dive:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:900,f1:300,dur:0.5,g:0.04*g});},
});
{const A=CHARACTER_DEFS.mira.abilities,MOB=['mira_voo','mira_impulso','mira_ascensao','mira_impacto'];A.disponiveis=A.disponiveis.concat(MOB);A.sets[5]=MOB.slice();A.setNames[5]='Mobilidade';}
CHARACTER_DEFS.mira.flight=true;
