/* ---------- 8. PERSONAGEM, MOVIMENTO E ANIMAÇÃO ---------- */
/* 8.1 Definições de personagem: corpo, aparência, postura e perfil de movimento ficam em dados.
   Wanda e Jean receberão definições próprias (trajes, cabelos, posturas, formas e animações exclusivas)
   sem alterar o controlador, a física ou o renderizador. */
const CHARACTER_DEFS={
  provisorio:{
    id:'provisorio',name:'Personagem provisório',
    body:{headR:4.4,neck:2.6,torso:8.6,shoulder:4.6,hip:2.9,thigh:8.0,shin:8.2,ankle:1.1,upperArm:6.0,foreArm:5.6,chestDepth:2.4},
    look:{skin:'#dba582',skinShade:'#b9825f',eyes:'#2a1d1a',brows:'#3a2620',
      hair:{style:'short',color:'#3b2621',light:'#61402f'},
      outfit:{style:'casual',jacket:'#3e4c6e',jacketDark:'#2b3552',jacketLight:'#5a6a92',shirt:'#b8483f',shirtShade:'#93372f',
        pants:'#34435f',pantsDark:'#263149',pantsLight:'#4a5a7a',belt:'#2a2420',buckle:'#cdb27a',shoes:'#2b2627',soles:'#e2ddd0',laces:'#e8e2d5'}},
    posture:{stance:2.5,armOut:0.7,shoulderRaise:0,idleSway:1,lean:1},
    motion:{walkSpeed:118,runSpeed:220,accel:16,decel:18,strideWalk:6.2,strideRun:9.6,liftWalk:2.2,liftRun:4.6,armSwingWalk:3.6,armSwingRun:5.6,bob:1,
      backMul:0.76,strafeMul:0.9,turnHead:24,turnChest:13,turnHips:9},
    forms:{base:{}}, // manifestações futuras trocam 'look' e 'motion' sem trocar controles
    animations:{},   // substituições de animação exclusivas da personagem (futuro)
  },
};
/* 8.2 Registro de animações. A locomoção já funciona; as demais estão reservadas e declaram a camada que irão controlar,
   permitindo usar poderes enquanto o personagem se move (camada 'upper' sobre a locomoção). */
const ANIMATIONS={
  idle:{layer:'base',impl:true,label:'Repouso'},start:{layer:'base',impl:true,label:'Iniciando movimento'},
  walk:{layer:'base',impl:true,label:'Caminhada'},run:{layer:'base',impl:true,label:'Corrida'},
  strafe:{layer:'base',impl:true,label:'Movimento lateral'},backpedal:{layer:'base',impl:true,label:'Andando para trás'},
  turn:{layer:'base',impl:true,label:'Virando'},stop:{layer:'base',impl:true,label:'Parando'},
  attack:{layer:'upper',impl:true,label:'Ataque básico'},cast:{layer:'upper',impl:true,label:'Conjuração (disparo de teste)'},
  carry:{layer:'upper',impl:true,label:'Carregando objeto'},sit:{layer:'base',impl:true,label:'Sentado'},talk:{layer:'upper',impl:true,label:'Gesticulando'},alarm:{layer:'upper',impl:true,label:'Alarmado'},charge:{layer:'upper',impl:false,label:'Carregamento de energia'},telekinesis:{layer:'upper',impl:false,label:'Telecinese'},
  defend:{layer:'upper',impl:true,label:'Defesa'},dodge:{layer:'full',impl:true,label:'Esquiva'},
  levitate:{layer:'full',impl:false,label:'Levitação'},fly:{layer:'full',impl:false,label:'Voo'},
  hurt:{layer:'additive',impl:true,label:'Recebendo dano'},transform:{layer:'full',impl:false,label:'Transformação'},
  defeat:{layer:'full',impl:true,label:'Derrota'},interact:{layer:'upper',impl:true,label:'Interação com objetos'},gesture:{layer:'upper',impl:true,label:'Gesto de repouso'},charge2:{layer:'upper',impl:true,label:'Carregamento (habilidade)'},beam:{layer:'upper',impl:true,label:'Canalização'},concentrate:{layer:'upper',impl:true,label:'Concentração'},flyCast:{layer:'upper',impl:false,label:'Conjurar durante o voo'},recover:{layer:'full',impl:false,label:'Recuperação'},
};
// Máquina de estados com camadas: base (locomoção), upper (braços/tronco), head (olhar), fx (efeitos presos a pontos do corpo)
class Animator{
  constructor(){this.base='idle';this.prev='idle';this.time=0;this.blend=1;this.layers={upper:null,head:null,full:null,additive:[]};this.fx=[];this.history=[];}
  setBase(name){if(name===this.base)return;this.prev=this.base;this.base=name;this.time=0;this.blend=0;this.history.push(name);if(this.history.length>8)this.history.shift();}
  // Solicita uma ação; retorna false enquanto a animação estiver apenas reservada
  play(name){const d=ANIMATIONS[name];if(!d||!d.impl)return false;if(d.layer==='base'){this.setBase(name);return true;}this.layers[d.layer]={name,time:0};return true;}
  update(dt){this.time+=dt;this.blend=Math.min(1,this.blend+dt/0.2);for(const k of['upper','head','full'])if(this.layers[k])this.layers[k].time+=dt;}
}
// Pequenos vetores 3D (x,y no chão; z = altura)
const V3=(x,y,z)=>({x,y,z});
function ik2(a,b,l1,l2,bend){
  let dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)||1e-4;const mx=l1+l2-0.02;
  if(d>mx){const s=mx/d;dx*=s;dy*=s;dz*=s;d=mx;}
  const ux=dx/d,uy=dy/d,uz=dz/d,t=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-t*t));
  let bx=bend.x,by=bend.y,bz=bend.z;const k=bx*ux+by*uy+bz*uz;bx-=k*ux;by-=k*uy;bz-=k*uz;const bl=Math.hypot(bx,by,bz)||1;
  return{j:V3(a.x+ux*t+bx/bl*h,a.y+uy*t+by/bl*h,a.z+uz*t+bz/bl*h),e:V3(a.x+dx,a.y+dy,a.z+dz)};
}
const smooth01=t=>t*t*(3-2*t);
const NO_INTENT={mx:0,my:0,run:false,aim:null};

// Base para personagens jogáveis e futuros NPCs: vida, energia, movimento, colisão e orientação independente da mira
class Actor extends Entity{
  constructor(kind,x,y){
    super(kind);this.isStatic=false;this.x=this.px=x;this.y=this.py=y;this.z=0;this.vz=0;this.mass=75;this.vx=0;this.vy=0;this.ax=0;this.ay=0;
    this.radius=CONFIG.player.radius;this.state='idle';this.controller=null;this.speed=0;
    this._stats={hp:100,hpMax:100,en:100,enMax:100};this.kv={x:0,y:0};this.kvDecay=7;this.combat=null;
  }
  get stats(){const c=this.combat;if(!c)return this._stats;const a=c.attrs;return{hp:a.hp,hpMax:a.get('hpMax'),en:a.en,enMax:a.get('enMax')};}
  pos(alpha){return{x:lerp(this.px,this.x,alpha),y:lerp(this.py,this.y,alpha)};}
  // profundidade de desenho pela posição no chão (corrige ordenação desde a v0.1)
  get sortY(){return this.y;} set sortY(v){}
}
class Character extends Actor{
  constructor(def,x,y){
    super('player',x,y);this.def=def;this.form='base';this.name=def.name;this.anim=new Animator();
    this.facing=Math.PI/2;this.headYaw=this.chestYaw=this.hipYaw=this.moveYaw=Math.PI/2;
    this.walkPhase=0;this.time=0;this.moveBlend=0;this.runBlend=0;this.turning=0;this.turnPhase=0;
    this.carrying=null;this.leanX=0;this.leanY=0;this.hairV=0;this.hairX=0;this.hemX=0;this.hemV=0;this.inputDir=null;this.lastPose=null;
  }
  get motion(){const f=this.def.forms[this.form],m=f&&f.motion;return m?Object.assign({},this.def.motion,m):this.def.motion;}
  get look(){const f=this.def.forms[this.form],l=f&&f.look;return l?Object.assign({},this.def.look,l):this.def.look;}
  update(dt,world){
    const M=this.motion,it=this.controller?this.controller.intent(this):NO_INTENT,cb=this.combat;
    this.px=this.x;this.py=this.y;
    let mx=it.mx,my=it.my;if(cb&&(!cb.can('move')||(cb.action&&cb.action.kind==='dodge'))){mx=0;my=0;} // estados e esquiva bloqueiam o movimento voluntário
    const l=Math.hypot(mx,my);if(l>0){mx/=l;my/=l;} // diagonais normalizadas
    const aim=cb&&(cb.down>0.05||!cb.alive)?this.chestYaw:it.aim!=null?it.aim:this.chestYaw;
    let mul=1;if(l>0){const c=Math.cos(angDiff(this.chestYaw,Math.atan2(my,mx)));mul=c<0?lerp(M.strafeMul,M.backMul,-c):lerp(M.strafeMul,1,c);}
    const max=(it.run&&l>0?M.runSpeed:M.walkSpeed)*(it.mag??1)*mul*(this.carrying?0.85:1)*(cb?cb.speedMul():1),tvx=mx*max,tvy=my*max;
    const k=l>0?((this.vx*tvx+this.vy*tvy)<0?M.decel*1.25:M.accel):M.decel;
    const nvx=damp(this.vx,tvx,k,dt),nvy=damp(this.vy,tvy,k,dt);
    this.ax=(nvx-this.vx)/dt;this.ay=(nvy-this.vy)/dt;this.vx=nvx;this.vy=nvy;
    if(l===0&&Math.hypot(this.vx,this.vy)<3){this.vx=0;this.vy=0;}
    // recuo físico (kv): impulsos de golpes e esquiva somados ao movimento e amortecidos
    const kv=this.kv;const steps=Math.max(1,Math.ceil(Math.hypot(this.vx+kv.x,this.vy+kv.y)*dt/(this.radius*0.5)));
    for(let s=0;s<steps;s++){const sx=this.x,sy=this.y;this.x+=(this.vx+kv.x)*dt/steps;this.y+=(this.vy+kv.y)*dt/steps;
      for(const[nx,ny]of world.collideCircle(this)){const vn=this.vx*nx+this.vy*ny;if(vn<0){this.vx-=vn*nx;this.vy-=vn*ny;}const kn=kv.x*nx+kv.y*ny;if(kn<0){kv.x-=kn*nx*1.3;kv.y-=kn*ny*1.3;}}
      if(world.physics)world.physics.resolveActor(this,dt/steps);
      if(world.blocked(this.x,this.y,this.radius-0.75,this.z)){this.x=sx;this.y=sy;} // evita aprisionamento em cantos
    }
    // eixo Z: gravidade vertical (base para voo, levitação e saltos futuros)
    if(this.z>0||this.vz>0){this.vz-=PHYS.gravity*dt;this.z+=this.vz*dt;if(this.z<=0){this.z=0;this.vz=0;}}
    const kd=Math.exp(-this.kvDecay*dt);kv.x*=kd;kv.y*=kd;if(Math.abs(kv.x)+Math.abs(kv.y)<1){kv.x=0;kv.y=0;}
    const e=CONFIG.world.edge+this.radius;
    if(this.x<e){this.x=e;this.vx=Math.max(0,this.vx);}if(this.x>world.width-e){this.x=world.width-e;this.vx=Math.min(0,this.vx);}
    if(this.y<e){this.y=e;this.vy=Math.max(0,this.vy);}if(this.y>world.height-e){this.y=world.height-e;this.vy=Math.min(0,this.vy);}
    const sp=Math.hypot(this.x-this.px,this.y-this.py)/dt;this.speed=sp;
    // orientação em cascata: cabeça → tronco → quadril (direção da mira separada da direção do movimento)
    const prevHead=this.headYaw;
    this.headYaw+=angDiff(this.headYaw,aim)*(1-Math.exp(-M.turnHead*dt));
    this.chestYaw+=angDiff(this.chestYaw,aim)*(1-Math.exp(-M.turnChest*dt));
    this.facing=this.chestYaw;
    if(sp>4)this.moveYaw+=angDiff(this.moveYaw,Math.atan2(this.y-this.py,this.x-this.px))*(1-Math.exp(-16*dt));
    let hipT=this.chestYaw;const rel=angDiff(this.chestYaw,this.moveYaw);
    if(sp>8){if(Math.abs(rel)<Math.PI*0.58)hipT=this.chestYaw+clamp(rel,-1.05,1.05)*0.75;else hipT=this.chestYaw+clamp(angDiff(this.chestYaw,this.moveYaw+Math.PI),-0.9,0.9)*0.6;}
    this.hipYaw+=angDiff(this.hipYaw,hipT)*(1-Math.exp(-M.turnHips*dt));
    const tw=angDiff(this.hipYaw,this.chestYaw);if(Math.abs(tw)>1.2)this.hipYaw=this.chestYaw-Math.sign(tw)*1.2;
    // passos de giro quando parado
    if(sp<8&&Math.abs(angDiff(this.hipYaw,aim))>0.75)this.turning=Math.min(1,this.turning+dt*7);else this.turning=Math.max(0,this.turning-dt*(sp<8?3:8));
    if(this.turning>0){this.hipYaw+=angDiff(this.hipYaw,aim)*(1-Math.exp(-6*dt*this.turning));this.turnPhase+=dt*15*this.turning;}
    // locomoção: a fase avança pela distância percorrida (pés plantados, sem deslizar)
    this.moveBlend=damp(this.moveBlend,clamp(sp/M.walkSpeed,0,1),14,dt);
    this.runBlend=damp(this.runBlend,clamp((sp-M.walkSpeed)/(M.runSpeed-M.walkSpeed),0,1),9,dt);
    const kph=lerp(Math.PI/(2*M.strideWalk),Math.PI/(2*M.strideRun),this.runBlend);
    this.walkPhase+=sp*dt*kph/Math.max(this.moveBlend,0.35);
    this.time+=dt;
    // inclinação pela aceleração (início e parada) e movimento secundário de cabelo e roupa
    this.leanX=damp(this.leanX,clamp(this.ax*0.0045+kv.x*0.009,-3.6,3.6),9,dt);this.leanY=damp(this.leanY,clamp(this.ay*0.0045+kv.y*0.009,-3.6,3.6),9,dt);
    const yawVel=angDiff(prevHead,this.headYaw)/dt;
    this.hairV+=(-this.vx*0.012-yawVel*0.35-this.hairX)*60*dt;this.hairV*=Math.exp(-9*dt);this.hairX+=this.hairV*dt;this.hairX=clamp(this.hairX,-2.2,2.2);
    this.hemV+=(-this.vx*0.01-this.hemX)*50*dt;this.hemV*=Math.exp(-8*dt);this.hemX+=this.hemV*dt;this.hemX=clamp(this.hemX,-1.8,1.8);
    // classificação do estado de locomoção
    let st;
    if(sp<6){st=this.turning>0.35?'turn':(l===0&&this.anim.base!=='idle'&&this.anim.time<0.25&&['walk','run','strafe','backpedal','stop','start'].includes(this.anim.base))?'stop':'idle';}
    else if(l===0)st='stop';
    else if(sp<max*0.55&&(this.vx*this.ax+this.vy*this.ay)>0)st='start';
    else{const a=Math.abs(rel);st=a<0.75?(this.runBlend>0.5?'run':'walk'):a>2.25?'backpedal':'strafe';}
    if(this.look.hair.style==='flow')this.updateHair(dt);if(this.def.animations&&this.def.animations.idleGesture)this.updateGesture(dt);
    this.state=st;this.anim.setBase(st);this.anim.layers.upper=this.carrying?{name:'carry',time:0}:(cb&&cb.upperAnim())||null;this.anim.update(dt);
    if(this.carrying){const b=this.carrying;b.px=b.x;b.py=b.y;b.pz=b.z;b.pa=b.angle;b.x=this.x+Math.cos(this.chestYaw)*8;b.y=this.y+Math.sin(this.chestYaw)*7+0.5;b.z=11;b.angle=this.chestYaw;b.vx=b.vy=b.vz=b.av=0;}
  }
  // 8.3 Pose: juntas em 3D (x,y no chão, z altura), calculadas por camadas e IK de dois ossos
  computePose(alpha,t){
    const B=this.def.body,M=this.motion,Po=this.def.posture,{x,y}=this.pos(alpha),m=this.moveBlend,run=this.runBlend;
    const hf={x:Math.cos(this.hipYaw),y:Math.sin(this.hipYaw)},hr={x:-hf.y,y:hf.x};
    const cf={x:Math.cos(this.chestYaw),y:Math.sin(this.chestYaw)},cr={x:-cf.y,y:cf.x};
    const md={x:Math.cos(this.moveYaw),y:Math.sin(this.moveYaw)};
    const ph=this.walkPhase,A=lerp(M.strideWalk,M.strideRun,run)*m,lift=lerp(M.liftWalk,M.liftRun,run)*m*(1+0.9*Math.abs(Math.sin(this.moveYaw)));
    const legLen=B.thigh+B.shin,breath=Math.sin(t*2.3)*(1-m),sway=Math.sin(t*0.55)*0.45*Po.idleSway*(1-m);
    const bob=(-Math.cos(2*ph))*(0.45+run*0.9)*m*M.bob;
    const sitting=this.anim.base==='sit',up=this.anim.layers.upper&&this.anim.layers.upper.name;
    const cbd=this.combat,dodging=cbd&&cbd.action&&cbd.action.kind==='dodge';
    const hipZ=sitting?9.5:B.ankle+legLen*0.965-run*1.4+bob+(this.z||0)-(dodging?2.2:0);
    const lat=Math.sin(ph)*0.5*m*(1-run*0.5)+sway;
    const P=V3(x+hr.x*lat+this.leanX*0.25,y+hr.y*lat+this.leanY*0.25,hipZ);
    const lean=(run*1.6+0.2)*m*Po.lean;
    const C=V3(P.x+md.x*lean+this.leanX,P.y+md.y*lean+this.leanY,hipZ+B.torso+breath*0.35);
    if(cbd){C.x+=cbd.flinch.x;C.y+=cbd.flinch.y;C.z-=Math.hypot(cbd.flinch.x,cbd.flinch.y)*0.35;} // reação visual ao dano
    const feet=[],legs=[];
    for(const i of[-1,1]){
      const p=(ph+(i>0?Math.PI:0))%(TAU),u=p/Math.PI;let off,lz=0;
      if(u<1)off=A*(1-2*u);else{const s=u-1;off=A*(-1+2*smooth01(s));lz=Math.sin(s*Math.PI)*lift;}
      if(this.turning>0&&m<0.3)lz=Math.max(lz,Math.max(0,Math.sin(this.turnPhase+(i>0?Math.PI:0)))*1.6*this.turning);
      const base={x:x+hr.x*i*Po.stance,y:y+hr.y*i*Po.stance};
      const F=sitting?V3(base.x+hf.x*7.5,base.y+hf.y*7.5,B.ankle):V3(base.x+md.x*off+hf.x*0.6,base.y+md.y*off+hf.y*0.6,B.ankle+lz);
      const H=V3(P.x+hr.x*i*B.hip,P.y+hr.y*i*B.hip,P.z);
      const kn=ik2(H,F,B.thigh,B.shin,sitting?V3(hf.x,hf.y,1):V3(hf.x,hf.y,0.15));
      feet.push(kn.e);legs.push({i,H,K:kn.j,F:kn.e,off:A>0.01?off/A:0});
    }
    const shZ=C.z+1.2+Po.shoulderRaise+breath*0.25;
    const arms=[];const aAmp=lerp(M.armSwingWalk,M.armSwingRun,run)*m;
    for(const i of[-1,1]){
      const S=V3(C.x+cr.x*i*B.shoulder,C.y+cr.y*i*B.shoulder,shZ);
      const leg=legs.find(L=>L.i===-i),sw=-(leg?leg.off:0)*aAmp; // braço oposto à perna do mesmo lado
      const handZ=S.z-(B.upperArm+B.foreArm)*lerp(0.9,0.55,run)+Math.sin(t*2.3+i)*0.2*(1-m);
      const CH=this.combatHand(i,S,C,cf,cr,shZ);
      const Hd=sitting?V3(P.x+hf.x*6+hr.x*i*2.8,P.y+hf.y*6+hr.y*i*2.8,hipZ+1.2):CH?CH:up==='alarm'?V3(S.x+cf.x*2.2+cr.x*i*1.4,S.y+cf.y*2.2+cr.y*i*1.4,shZ+4):up==='talk'&&i>0?V3(S.x+cf.x*4.6+cr.x*2.4,S.y+cf.y*4.6+cr.y*2.4,shZ-6+Math.sin(t*5+this.id)*1.8):this.carrying?V3(C.x+cf.x*7.5+cr.x*i*(2.2+(this.carrying.hw||this.carrying.r||3)*0.6),C.y+cf.y*7.5+cr.y*i*(2.2+(this.carrying.hw||this.carrying.r||3)*0.6),shZ-7):V3(S.x+cr.x*i*Po.armOut+md.x*sw*-1+cf.x*(0.6+run*2.2),S.y+cr.y*i*Po.armOut+md.y*sw*-1+cf.y*(0.6+run*2.2),handZ);
      const el=ik2(S,Hd,B.upperArm,B.foreArm,V3(-cf.x+cr.x*i*0.35,-cf.y+cr.y*i*0.35,-0.2));
      arms.push({i,S,E:el.j,Hd:el.e});
    }
    const hd={x:Math.cos(this.headYaw),y:Math.sin(this.headYaw)};
    const Hc=V3(C.x+cf.x*0.3+this.leanX*0.3,C.y+cf.y*0.3+this.leanY*0.3,shZ+B.neck+B.headR);
    if(cbd&&cbd.down>0.01)this.downPose(cbd,x,y,B,P,C,legs,arms,Hc);
    const pose={root:{x,y},P,C,legs,arms,Hc,hf,hr,cf,cr,hd,run,m};
    pose.sockets={handL:arms[0].Hd,handR:arms[1].Hd,chest:C,head:Hc,feet:feet}; // pontos de ancoragem para futuros poderes/efeitos
    this.handSpread=this.handSpreadFor?this.handSpreadFor():null;this.lastPose=pose;return pose;
  }
  // 8.3b Poses de combate provisórias na camada 'upper' (golpes, disparo, defesa) — braços independentes da locomoção
  combatHand(i,S,C,cf,cr,shZ){const L=this.anim.layers.upper;if(this.carrying)return null;if(!L||L.u==null)return this.idleHand(i,S,C,cf,cr,shZ);const u=L.u,n=L.name,st=this.def.animStyle;
    if(n==='defend'){if(st==='runica')return V3(C.x+cf.x*4.6-cr.x*i*1.6,C.y+cf.y*4.6-cr.y*i*1.6,shZ-0.2+i*0.6);
      if(st==='psiquica')return i>0?V3(S.x+cf.x*7.6,S.y+cf.y*7.6,shZ-0.8):V3(C.x+cf.x*1.4+cr.x*i*1.7,C.y+cf.y*1.4+cr.y*i*1.7,shZ+this.def.body.neck+this.def.body.headR*0.9);
      return V3(C.x+cf.x*5.2+cr.x*i*1.6,C.y+cf.y*5.2+cr.y*i*1.6,shZ-0.8);}
    if(n==='charge'){const k=smooth01(Math.min(1,u*1.5));return i>0?V3(S.x+cf.x*(3+k*4),S.y+cf.y*(3+k*4),shZ-3+k*1.5):V3(C.x+cf.x*(4+k*3)+cr.x*1.2,C.y+cf.y*(4+k*3)+cr.y*1.2,shZ-2.5+k*1.2);}
    if(n==='beam')return V3(S.x+cf.x*9.2-cr.x*i*(2+Math.sin(this.time*30)*0.15),S.y+cf.y*9.2-cr.y*i*2,shZ-1.4);
    if(n==='concentrate'&&st==='psiquica'){const k=smooth01(Math.min(1,u*2.5)),Bd=this.def.body;return V3(lerp(S.x,C.x+cr.x*i*1.7+cf.x*1.2,k),lerp(S.y,C.y+cr.y*i*1.7+cf.y*1.2,k),lerp(shZ-6,shZ+Bd.neck+Bd.headR*0.9,k));}
    if(n==='concentrate'&&st==='runica'){const w=this.time*6+i*Math.PI;return V3(C.x+cf.x*(5+Math.cos(w)*1.6)+cr.x*Math.sin(w)*2.2,C.y+cf.y*(5+Math.cos(w)*1.6)+cr.y*Math.sin(w)*2.2,shZ-2+Math.sin(w)*1.2);}
    if(n==='concentrate'){const k=smooth01(Math.min(1,u*2));return V3(C.x+cf.x*(2.5+k*1.5)+cr.x*i*0.9,C.y+cf.y*(2.5+k*1.5)+cr.y*i*0.9,shZ-3+k*2+Math.sin(this.time*3)*0.3);}
    if(n==='cast'){if(i<0)return V3(C.x+cf.x*2.5-cr.x*2.2,C.y+cf.y*2.5-cr.y*2.2,shZ-5);const k=u<0.35?smooth01(u/0.35):1-smooth01((u-0.35)/0.65)*0.55;return V3(S.x+cf.x*(2+k*8.5),S.y+cf.y*(2+k*8.5),shZ-2+k*1.5);}
    if(n==='attack'){const c=L.combo||1;
      if(st==='psiquica'&&c<3){const side=c===2?-1:1,k=u<0.35?smooth01(u/0.35)*0.3:smooth01(Math.min(1,(u-0.35)/0.25))*(1-smooth01(Math.max(0,(u-0.7)/0.3))*0.6);if(i===side)return V3(S.x+cf.x*(2+k*8.5),S.y+cf.y*(2+k*8.5),shZ-1.5+k);return V3(C.x+cf.x*2+cr.x*i*1.7,C.y+cf.y*2+cr.y*i*1.7,shZ-4);}
      if(st==='runica'&&c===3){const k=u<0.4?-smooth01(u/0.4)*0.3:smooth01(Math.min(1,(u-0.4)/0.25))*(1-smooth01(Math.max(0,(u-0.7)/0.3))*0.6);return V3(S.x+cf.x*(3+k*8)+cr.x*i*Math.max(0,k)*2.6,S.y+cf.y*(3+k*8)+cr.y*i*Math.max(0,k)*2.6,shZ-1+k*2);}
      if(c===3){const k=u<0.4?-smooth01(u/0.4)*0.4:smooth01(Math.min(1,(u-0.4)/0.25))*(1-smooth01(Math.max(0,(u-0.7)/0.3))*0.7);return V3(S.x+cf.x*(3+k*9)-cr.x*i*0.6,S.y+cf.y*(3+k*9)-cr.y*i*0.6,shZ-2.4+k*1.2);}
      if(c===4){const up=u<0.55,k=up?smooth01(u/0.55):1-smooth01(Math.min(1,(u-0.55)/0.2)),z=up?shZ+k*5.5:lerp(shZ-7,shZ+5.5,k),f=up?1-k*1.5:6+(1-k)*2;return V3(C.x+cf.x*f+cr.x*i*1.8,C.y+cf.y*f+cr.y*i*1.8,z);}
      const side=c===2?-1:1;if(i!==side)return V3(C.x+cf.x*4+cr.x*i*2.2,C.y+cf.y*4+cr.y*i*2.2,shZ-3.2);
      const a=u<0.3?lerp(0.7,1.7,smooth01(u/0.3)):lerp(1.7,-1.0,smooth01(Math.min(1,(u-0.3)/0.35))),ang=this.chestYaw+a*side;return V3(S.x+Math.cos(ang)*8.4,S.y+Math.sin(ang)*8.4,shZ-1.8);}
    return null;}
  // Derrubado/derrotado: interpola as juntas para uma pose deitada na direção do impacto (e de volta ao levantar)
  downPose(cb,x,y,B,P,C,legs,arms,Hc){const d=cb.down,fd=cb.fallDir,s={x:-fd.y,y:fd.x},R=(a,b)=>{a.x=lerp(a.x,b.x,d);a.y=lerp(a.y,b.y,d);a.z=lerp(a.z,b.z,d);};
    const cx=x+fd.x*B.torso,cy=y+fd.y*B.torso;R(P,V3(x,y,2.4));R(C,V3(cx,cy,2.8));
    for(const Lg of legs){const k=Lg.i;R(Lg.H,V3(x+s.x*k*B.hip,y+s.y*k*B.hip,2.4));R(Lg.K,V3(x-fd.x*B.thigh+s.x*k*(B.hip+0.6),y-fd.y*B.thigh+s.y*k*(B.hip+0.6),2.2));
      R(Lg.F,V3(x-fd.x*(B.thigh+B.shin)+s.x*k*(B.hip+1.4),y-fd.y*(B.thigh+B.shin)+s.y*k*(B.hip+1.4),B.ankle+0.8));}
    for(const ar of arms){const k=ar.i;R(ar.S,V3(cx+s.x*k*B.shoulder,cy+s.y*k*B.shoulder,2.8));R(ar.E,V3(cx+s.x*k*(B.shoulder+2.6)-fd.x*3,cy+s.y*k*(B.shoulder+2.6)-fd.y*3,2.2));R(ar.Hd,V3(cx+s.x*k*(B.shoulder+3.4)-fd.x*8,cy+s.y*k*(B.shoulder+3.4)-fd.y*8,1.8));}
    R(Hc,V3(x+fd.x*(B.torso+B.neck+B.headR*0.8),y+fd.y*(B.torso+B.neck+B.headR*0.8),3.4));}
  drawShadow(c,alpha){const p=this.pos(alpha),k=1/(1+(this.z||0)*0.03);c.lineCap='round';c.strokeStyle=`rgba(0,0,0,${0.15*k})`;c.lineWidth=7*k;c.beginPath();c.moveTo(p.x+1,p.y);c.lineTo(p.x+30*LIGHT.x,p.y+30*LIGHT.y);c.stroke();c.fillStyle=`rgba(0,0,0,${0.28*k})`;ell(c,p.x+1,p.y+0.5,7.5*k,3.3*k);c.fill();}
  boundsAt(alpha){const p=this.pos(alpha);return{x:p.x-12,y:p.y-44-(this.z||0),w:24,h:47};}
  get bounds(){return this.boundsAt(1);} set bounds(v){}
  // Clarão ao receber dano: desenha o personagem num quadro auxiliar e tinge apenas a silhueta
  draw(c,t,alpha){const pose=this.computePose(alpha,t),cb=this.combat;if(!cb||cb.flash<0.02){CharacterRenderer.draw(c,this,pose,t);return;}
    const p=this.pos(alpha),S=4,W=84,H=72,cv=FLASH_CV||(FLASH_CV=makeCanvas(W*S,H*S)),fc=cv.getContext('2d');
    fc.setTransform(1,0,0,1,0,0);fc.globalCompositeOperation='source-over';fc.clearRect(0,0,cv.width,cv.height);fc.setTransform(S,0,0,S,(W/2-p.x)*S,(H-14-p.y)*S);CharacterRenderer.draw(fc,this,pose,t);
    fc.setTransform(1,0,0,1,0,0);fc.globalCompositeOperation='source-atop';fc.fillStyle=`rgba(${cb.flashCol},${Math.min(0.8,cb.flash*0.8)})`;fc.fillRect(0,0,cv.width,cv.height);fc.globalCompositeOperation='source-over';
    c.drawImage(cv,p.x-W/2,p.y-H+14,W,H);}
}
/* 8.4 Renderizador do personagem: camadas de corpo, roupa, cabeça e cabelo, cada uma substituível por estilo */
let FLASH_CV=null;
const FS=0.5; // encurtamento da profundidade dentro do corpo (personagem visto quase de frente)
const HairStyles={
  short(c,o){const{h,hd,r,L,away,hx}=o;
    if(away){c.fillStyle=L.hair.color;ell(c,h.x,h.y-0.2,r+0.5,r+0.4);c.fill();c.fillStyle=L.hair.light;ell(c,h.x-1.3,h.y-2,r*0.5,r*0.35);c.fill();
      c.fillStyle=L.hair.color;c.beginPath();c.moveTo(h.x-r*0.8,h.y+r*0.6);c.lineTo(h.x,h.y+r*0.95);c.lineTo(h.x+r*0.8,h.y+r*0.6);c.closePath();c.fill();return;}
    c.fillStyle=L.hair.color;ell(c,h.x-hd.x*1.0+hx*0.3,h.y-0.9,r+0.45,r+0.25);c.fill();},
  shortFront(c,o){const{h,hd,r,L,hx}=o;c.fillStyle=L.hair.color;c.beginPath();
    const fx=h.x+hd.x*1.2+hx*0.5,fy=h.y-r*0.62;c.moveTo(fx-r*0.95,fy+1.2);c.quadraticCurveTo(fx-r*0.4,fy-2.6,fx+r*0.2,fy-1.8);c.quadraticCurveTo(fx+r*0.9,fy-1.4,fx+r*0.98,fy+1.6);c.quadraticCurveTo(fx+r*0.35,fy+0.4,fx+hd.x*1.5,fy+2.2);c.quadraticCurveTo(fx-r*0.3,fy+0.6,fx-r*0.95,fy+1.2);c.fill();
    c.fillStyle=L.hair.light;ell(c,fx-r*0.2-hd.x*0.5,fy-1.2,r*0.45,0.8);c.fill();},
};
const OutfitStyles={
  casual:{
    torso(c,o){const{S,Hp,O,C,cf,side,hemX,front,back,P}=o;
      const pts=[S[0],S[1],Hp[1],Hp[0]];
      c.lineJoin='round';c.fillStyle=O.jacket;c.strokeStyle=O.jacket;c.lineWidth=2.6+4*side;
      c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();c.stroke();
      // barra da jaqueta com balanço
      c.fillStyle=O.jacketDark;c.beginPath();c.moveTo(Hp[0].x-1.2+hemX,Hp[0].y+0.2);c.lineTo(Hp[1].x+1.2+hemX,Hp[1].y+0.2);c.lineTo(Hp[1].x+1.2+hemX*1.4,Hp[1].y+1.8);c.lineTo(Hp[0].x-1.2+hemX*1.4,Hp[0].y+1.8);c.closePath();c.fill();
      // sombra do lado oposto à luz
      c.save();c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.lineWidth=2.6+4*side;c.stroke();c.clip();
      const mx=(S[0].x+S[1].x+Hp[0].x+Hp[1].x)/4;c.fillStyle='rgba(10,12,30,.22)';c.fillRect(mx+0.6,C.y-14,12,30);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(mx-9,C.y-14,3,30);c.restore();
      if(front>0.15){const fx=C.x+cf.x*1.2,top=Math.min(S[0].y,S[1].y)+1,bot=(Hp[0].y+Hp[1].y)/2+0.6,w=0.7+front*0.9;
        c.fillStyle=O.shirt;c.beginPath();c.moveTo(fx-w-0.6,top);c.lineTo(fx+w+0.6,top);c.lineTo(fx+w,bot);c.lineTo(fx-w,bot);c.closePath();c.fill();
        c.fillStyle=O.shirtShade;c.fillRect(fx+w*0.1,top+1.2,w*0.8,bot-top-1.2);
        c.fillStyle=O.jacketLight;c.fillRect(fx-w-0.8,top+1,0.6,bot-top-1);c.fillStyle=O.jacketDark;c.fillRect(fx+w+0.2,top+1,0.6,bot-top-1);
        c.strokeStyle=O.jacketDark;c.lineWidth=0.8;c.beginPath();c.moveTo(fx-w-1.6,top-0.4);c.lineTo(fx-0.3,top+2.4);c.moveTo(fx+w+1.6,top-0.4);c.lineTo(fx+0.3,top+2.4);c.stroke();
        c.fillStyle='rgba(0,0,0,.28)';c.fillRect(fx-w-3.4,bot-3.2,2,0.7);c.fillRect(fx+w+1.4,bot-3.2,2,0.7);}
      if(back>0.15){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(C.x-0.4,Math.min(S[0].y,S[1].y)+3,0.8,(Hp[0].y+Hp[1].y)/2-Math.min(S[0].y,S[1].y)-3);}
      // cinto aparecendo sob a jaqueta
      c.strokeStyle=O.belt;c.lineWidth=1.3;c.beginPath();c.moveTo(Hp[0].x,Hp[0].y+2.3);c.lineTo(Hp[1].x,Hp[1].y+2.3);c.stroke();
      if(front>0.3){c.fillStyle=O.buckle;c.fillRect((Hp[0].x+Hp[1].x)/2+cf.x*0.8-0.8,(Hp[0].y+Hp[1].y)/2+1.7,1.6,1.2);}
    },
    hood(c,o){const{C,cf,O,shY}=o;c.fillStyle=O.jacketDark;ell(c,C.x-cf.x*1.8,shY-0.4,3.6,2.2);c.fill();c.fillStyle=O.jacket;ell(c,C.x-cf.x*1.8,shY-0.9,2.8,1.4);c.fill();},
  },
};
const CharacterRenderer={
  proj(p,ry){return{x:p.x,y:ry+(p.y-ry)*FS-p.z};},
  limb(c,a,b,w,col,hi){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
    if(hi){c.strokeStyle=hi;c.lineWidth=w*0.38;c.beginPath();c.moveTo(a.x-w*0.22,a.y-w*0.12);c.lineTo(b.x-w*0.22,b.y-w*0.12);c.stroke();}},
  draw(c,a,pose,t){
    const L=a.look,O=L.outfit,B=a.def.body,ry=pose.root.y,pr=p=>this.proj(p,ry),outfit=OutfitStyles[O.style]||OutfitStyles.casual,hair=HairStyles[L.hair.style]||HairStyles.short;
    c.lineCap='round';c.lineJoin='round';
    const front=clamp(pose.cf.y,0,1),back=clamp(-pose.cf.y,0,1),side=Math.abs(pose.cf.x);
    const h0=pr(pose.Hc),hoU={a,h:h0,hd:pose.hd,r:B.headR,L,away:pose.hd.y<-0.3,hx:a.hairX};if(HairStyles[L.hair.style+'Under']&&((a.hairSim&&a.hairSim.rig)||!hoU.away||(a._awayK!=null&&a._awayK<0.99)))HairStyles[L.hair.style+'Under'](c,hoU);
    // pernas (mais distante primeiro)
    const legs=pose.legs.slice().sort((p,q)=>p.K.y-q.K.y),pc=O.pants==='legs'?shade(L.skin,-.08):O.pants,pcd=O.pants==='legs'?shade(L.skin,-.25):O.pantsDark,pcl=O.pants==='legs'?shade(L.skin,.12):O.pantsLight;
    for(const Lg of legs){const H=pr(Lg.H),K=pr(Lg.K),F=pr(Lg.F),far=Lg.K.y<pose.P.y-0.5;
      this.limb(c,H,K,3.9,far?pcd:pc,far?null:pcl);this.limb(c,K,F,3.3,far?pcd:pc,far?null:pcl);
      if(O.boots){const B0={x:lerp(K.x,F.x,0.28),y:lerp(K.y,F.y,0.28)};this.limb(c,B0,F,3.6,far?shade(O.boots,-.25):O.boots,far?null:O.bootsLight);}
      const ang=Math.atan2(pose.hf.y*FS,pose.hf.x),sx=F.x+pose.hf.x*0.9,sy=F.y+0.5;
      c.save();c.translate(sx,sy);c.rotate(ang);c.fillStyle=O.soles;ell(c,0,0.5,3.1,1.7);c.fill();c.fillStyle=O.shoes;ell(c,0,0,2.9,1.55);c.fill();c.fillStyle='rgba(255,255,255,.18)';ell(c,0.6,-0.5,1.2,0.5);c.fill();c.restore();}
    const S=pose.arms.map(ar=>pr(ar.S)),Hp=[-1,1].map(i=>pr(V3(pose.P.x+pose.hr.x*i*B.hip*1.15,pose.P.y+pose.hr.y*i*B.hip*1.15,pose.P.z+1)));
    const C=pr(pose.C),ctx={a,t,S,Hp,O,C,cf:pose.cf,side,front,back,hemX:a.hemX,P:pose.P,hr:pose.hr,shY:Math.min(S[0].y,S[1].y),skin:L.skin,col:L.accColor||'#2c5aa0'};
    const au=O.armUpper||O.jacket,al=O.armLower==='skin'?L.skin:(O.armLower||O.jacket),aud=shade(au,-.28),ald=shade(al,-.28);
    const arms=pose.arms.map(ar=>({i:ar.i,S:pr(ar.S),E:pr(ar.E),H:pr(ar.Hd),depth:ar.E.y,far:ar.E.y<pose.C.y-0.4}));
    const drawArm=ar=>{this.limb(c,ar.S,ar.E,3.2,ar.far?aud:au,ar.far?null:shade(au,.2));this.limb(c,ar.E,ar.H,2.8,ar.far?ald:al,null);
      const cx=lerp(ar.E.x,ar.H.x,0.82),cy=lerp(ar.E.y,ar.H.y,0.82);if(O.armLower!=='skin'){c.fillStyle=shade(al,-.3);c.beginPath();c.arc(cx,cy,1.55,0,TAU);c.fill();}
      c.fillStyle=O.glove||L.skin;c.beginPath();c.arc(ar.H.x,ar.H.y+0.3,1.45,0,TAU);c.fill();c.fillStyle=O.glove?shade(O.glove,-.2):L.skinShade;c.beginPath();c.arc(ar.H.x+0.5,ar.H.y+0.7,0.7,0,TAU);c.fill();
      if(L.fingers){const dx=ar.H.x-ar.E.x,dy=ar.H.y-ar.E.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,sp=(a.handSpread||[0.25,0.25])[ar.i>0?1:0];c.strokeStyle=O.gloveFingers?O.glove:L.skin;c.lineWidth=0.55;c.lineCap='round';
        for(let f=-1.5;f<=1.5;f+=1){const an=f*(0.12+sp*0.34),cs=Math.cos(an),sn=Math.sin(an),fx=ux*cs-uy*sn,fy=ux*sn+uy*cs,len=1.4+sp*0.6-Math.abs(f)*0.15;c.beginPath();c.moveTo(ar.H.x+fx*0.9,ar.H.y+0.3+fy*0.9);c.lineTo(ar.H.x+fx*(0.9+len),ar.H.y+0.3+fy*(0.9+len));c.stroke();}
        const ta=-(ar.i>0?1:-1)*(0.9+sp*0.5),tx=ux*Math.cos(ta)-uy*Math.sin(ta),ty=ux*Math.sin(ta)+uy*Math.cos(ta);c.beginPath();c.moveTo(ar.H.x+tx*0.7,ar.H.y+0.3+ty*0.7);c.lineTo(ar.H.x+tx*1.9,ar.H.y+0.3+ty*1.9);c.stroke();}};
    const backItem=()=>{if(L.accessory==='backpack')Accessories.backpack(c,ctx);else if(outfit.hood)outfit.hood(c,ctx);};
    if(front>0.2)backItem();
    for(const ar of arms)if(ar.far)drawArm(ar);
    outfit.torso(c,ctx);
    if(back>0.2)backItem();
    if(L.accessory==='bag')Accessories.bag(c,ctx);
    if(L.accessory==='backpack'&&front>0.2){c.strokeStyle=shade(ctx.col,-.3);c.lineWidth=0.9;c.beginPath();c.moveTo(S[0].x,S[0].y);c.lineTo(S[0].x+(C.x-S[0].x)*0.3,(Hp[0].y+S[0].y)/2);c.moveTo(S[1].x,S[1].y);c.lineTo(S[1].x+(C.x-S[1].x)*0.3,(Hp[1].y+S[1].y)/2);c.stroke();}
    for(const ar of arms)if(!ar.far)drawArm(ar);
    // pescoço e cabeça
    const h=pr(pose.Hc),hd=pose.hd,r=B.headR,away=hd.y<-0.3,hx=a.hairX;
    c.fillStyle=L.skinShade;c.fillRect(h.x-1.4,h.y+r-1.4,2.8,2.8);
    const ho={a,h,hd,r,L,away,hx};
    hair(c,ho);
    if(!away){
      const fx=h.x+hd.x*1.1;c.fillStyle=L.skin;ell(c,fx,h.y+0.4,r-0.15-0.6*Math.abs(hd.x),r-0.1);c.fill();
      if(Math.abs(hd.x)>0.35){const ex=h.x-hd.x*1.9;c.fillStyle=L.skin;ell(c,ex,h.y+0.7,1.1,1.5);c.fill();c.fillStyle=L.skinShade;ell(c,ex+0.2,h.y+0.8,0.5,0.9);c.fill();}
      c.fillStyle='rgba(120,60,40,.16)';ell(c,fx+1.6,h.y+1.4,1.8,2.6);c.fill();
      const hrx=-hd.y,hry=hd.x;
      for(const sgn of[-1,1]){const dx=hd.x*0.75+hrx*sgn*0.42,dy=hd.y*0.75+hry*sgn*0.42;if(dy<-0.12)continue;
        const ex=h.x+dx*r*0.95,ey=h.y+0.5;c.fillStyle='#f4efe8';ell(c,ex,ey,0.95,1.05);c.fill();c.fillStyle=L.eyes;c.fillRect(ex-0.5+hd.x*0.3,ey-0.75,1,1.5);
        c.fillStyle=L.brows;c.fillRect(ex-1,ey-2.1,2,0.6);if(L.lashes){c.fillStyle=L.lashes;c.fillRect(ex-1.05,ey-1.2,2.1,0.45);}}
      if(hd.y>0.45){c.fillStyle=L.lips||'rgba(120,50,40,.55)';c.fillRect(h.x+hd.x*1.6-0.8,h.y+2.7,1.6,L.lips?0.65:0.5);}
      if(Math.abs(hd.x)>0.5){c.fillStyle=L.skinShade;c.beginPath();c.arc(h.x+hd.x*(r+0.2),h.y+1.1,0.7,0,TAU);c.fill();}
      (HairStyles[L.hair.style+'Front']||HairStyles.shortFront)(c,ho);
    }
    if(L.accessory&&Accessories[L.accessory]&&!['bag','backpack'].includes(L.accessory))Accessories[L.accessory](c,Object.assign({},ho,{col:L.accColor||'#2c5aa0'}));
  },
};
// 8.5 Estilos adicionais de roupa, cabelo e acessórios (silhuetas próprias para cada categoria de personagem)
function torsoBase(c,o,col,dark){const{S,Hp,C,side}=o,pts=[S[0],S[1],Hp[1],Hp[0]];c.lineJoin='round';c.fillStyle=col;c.strokeStyle=col;c.lineWidth=2.6+4*side;c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();c.stroke();
  c.save();c.clip();const mx=(S[0].x+S[1].x+Hp[0].x+Hp[1].x)/4;c.fillStyle='rgba(10,12,30,.2)';c.fillRect(mx+0.6,C.y-14,12,30);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(mx-9,C.y-14,3,30);c.restore();
  return{top:Math.min(S[0].y,S[1].y),bot:(Hp[0].y+Hp[1].y)/2,fx:C.x+o.cf.x*1.2,mx};}
function beltLine(c,o,col,w=1.3){const{Hp}=o;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(Hp[0].x,Hp[0].y+2.2);c.lineTo(Hp[1].x,Hp[1].y+2.2);c.stroke();}
Object.assign(OutfitStyles,{
  tee:{torso(c,o){const O=o.O,t=torsoBase(c,o,O.shirt);if(o.front>0.2){c.fillStyle=o.skin;ell(c,t.fx,t.top+0.6,1.6,1.1);c.fill();if(O.print){c.fillStyle=O.print;c.fillRect(t.fx-1.8,t.top+3.2,3.6,2.6);}}
    if(o.back>0.2){c.fillStyle='rgba(0,0,0,.15)';c.fillRect(t.mx-0.3,t.top+2,0.6,t.bot-t.top-2);}beltLine(c,o,O.belt);}},
  skirtTee:{torso(c,o){OutfitStyles.tee.torso(c,o);const{Hp,O}=o;c.fillStyle=O.skirt;c.beginPath();c.moveTo(Hp[0].x-1.4,Hp[0].y+1);c.lineTo(Hp[1].x+1.4,Hp[1].y+1);c.lineTo(Hp[1].x+3+o.hemX,Hp[1].y+9);c.lineTo(Hp[0].x-3+o.hemX,Hp[0].y+9);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect((Hp[0].x+Hp[1].x)/2+0.5,Hp[0].y+2,2.5,7);}},
  apron:{torso(c,o){OutfitStyles.tee.torso(c,o);const{O,front,back,Hp}=o;const t={top:Math.min(o.S[0].y,o.S[1].y),bot:(Hp[0].y+Hp[1].y)/2,fx:o.C.x+o.cf.x*1.4};
    if(front>0.15){const w=2.6+front*1.6;c.fillStyle=O.apron;c.fillRect(t.fx-w,t.top+2.6,w*2,t.bot-t.top+5);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(t.fx+w*0.2,t.top+2.6,w*0.8,t.bot-t.top+5);
      c.strokeStyle=O.apron;c.lineWidth=0.8;c.beginPath();c.moveTo(t.fx-w,t.top+2.8);c.lineTo(t.fx-w*0.5,t.top);c.moveTo(t.fx+w,t.top+2.8);c.lineTo(t.fx+w*0.5,t.top);c.stroke();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(t.fx-1.5,t.bot-1,3,1.6);}
    if(back>0.2){c.strokeStyle=O.apron;c.lineWidth=0.9;c.beginPath();c.moveTo(o.C.x-2.5,t.bot-1);c.lineTo(o.C.x+2.5,t.bot+1.5);c.moveTo(o.C.x+2.5,t.bot-1);c.lineTo(o.C.x-2.5,t.bot+1.5);c.stroke();}}},
  vest:{torso(c,o){const O=o.O,t=torsoBase(c,o,O.shirt);const{S,Hp}=o,ins=0.8;c.fillStyle=O.vest;c.beginPath();c.moveTo(S[0].x+ins,S[0].y+1);c.lineTo(S[1].x-ins,S[1].y+1);c.lineTo(Hp[1].x,Hp[1].y+1.5);c.lineTo(Hp[0].x,Hp[0].y+1.5);c.closePath();c.fill();
    c.fillStyle='#e8eef0';const y1=lerp(t.top,t.bot,0.45),y2=lerp(t.top,t.bot,0.75);c.fillRect(Math.min(Hp[0].x,S[0].x),y1,Math.abs(Hp[1].x-Hp[0].x)+1,1.2);c.fillRect(Math.min(Hp[0].x,S[0].x),y2,Math.abs(Hp[1].x-Hp[0].x)+1,1.2);
    if(o.front>0.2){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(t.fx-0.3,t.top+1,0.6,t.bot-t.top);}beltLine(c,o,O.belt);}},
  police:{torso(c,o){const O=o.O,t=torsoBase(c,o,O.shirt);const{S}=o;c.fillStyle='#14213a';c.fillRect(S[0].x-1.4,S[0].y-0.8,2.4,1.4);c.fillRect(S[1].x-1,S[1].y-0.8,2.4,1.4);
    if(o.front>0.2){c.fillStyle='#d8c070';const bx=t.fx-2.6*o.front,by=t.top+3;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?0.7:1.5;c.lineTo(bx+Math.cos(a)*r,by+Math.sin(a)*r);}c.closePath();c.fill();
      c.fillStyle='rgba(0,0,0,.25)';c.fillRect(t.fx+1,t.top+2.4,2.4,1.6);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(t.fx-0.3,t.top+1,0.6,t.bot-t.top);}
    beltLine(c,o,'#0d0d0f',2);if(o.front>0.2){c.fillStyle=O.buckle;c.fillRect(t.fx-0.9,t.bot+1.6,1.8,1.3);}c.fillStyle='#2a2a2e';c.fillRect(o.Hp[1].x-1,o.Hp[1].y+1,2,3);}},
  security:{torso(c,o){const O=o.O,t=torsoBase(c,o,O.shirt);if(o.front>0.2){c.fillStyle='#e0b23a';c.fillRect(t.fx-3*o.front,t.top+3,2.2,1.4);}
    if(o.back>0.2){c.fillStyle='#e0b23a';c.fillRect(o.C.x-4,t.top+3,8,2.6);c.fillStyle='#1f2226';c.font='bold 1.9px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('SEGURANÇA',o.C.x,t.top+4.4);}beltLine(c,o,'#0d0d0f',1.8);}},
  coat:{torso(c,o){const O=o.O,{Hp}=o;c.fillStyle=O.coat;c.beginPath();c.moveTo(Hp[0].x-1.6,Hp[0].y);c.lineTo(Hp[1].x+1.6,Hp[1].y);c.lineTo(Hp[1].x+2.6+o.hemX*1.3,Hp[1].y+10);c.lineTo(Hp[0].x-2.6+o.hemX*1.3,Hp[0].y+10);c.closePath();c.fill();
    c.fillStyle=O.coatDark;c.fillRect((Hp[0].x+Hp[1].x)/2+0.5,Hp[0].y,2.6,10);const t=torsoBase(c,o,O.coat);
    if(o.front>0.2){const w=0.8+o.front*0.9;c.fillStyle=O.shirt;c.beginPath();c.moveTo(t.fx-w-0.6,t.top);c.lineTo(t.fx+w+0.6,t.top);c.lineTo(t.fx,t.top+5);c.closePath();c.fill();c.strokeStyle=O.coatDark;c.lineWidth=0.7;c.beginPath();c.moveTo(t.fx,t.top+5);c.lineTo(t.fx,t.bot+9);c.stroke();
      c.fillStyle='#3a6ea8';c.fillRect(t.fx-3.6,t.top+2.6,0.6,2.2);}}},
});
Object.assign(HairStyles,{
  long(c,o){const{h,hd,r,L,away,hx}=o;c.fillStyle=L.hair.color;if(away){ell(c,h.x+hx*0.4,h.y+r*0.6,r+1.2,r*1.9);c.fill();ell(c,h.x,h.y-0.3,r+0.5,r+0.4);c.fill();c.fillStyle=L.hair.light;ell(c,h.x-1.2,h.y-2,r*0.5,r*0.35);c.fill();return;}
    ell(c,h.x-hd.x*1.0+hx*0.3,h.y-0.9,r+0.6,r+0.3);c.fill();},
  longUnder(c,o){const{h,hd,r,L,hx}=o;c.fillStyle=L.hair.color;ell(c,h.x-hd.x*1.4+hx*0.6,h.y+r*1.1,r*1.25,r*1.55);c.fill();},
  longFront(c,o){const{h,hd,r,L}=o;c.fillStyle=L.hair.color;const fx=h.x+hd.x*1.1;c.beginPath();c.moveTo(fx-r,h.y+1.5);c.quadraticCurveTo(fx-r*0.9,h.y-r*0.9,fx,h.y-r*0.75);c.quadraticCurveTo(fx+r*0.9,h.y-r*0.9,fx+r,h.y+1.5);c.quadraticCurveTo(fx+r*0.4,h.y-r*0.35,fx,h.y-r*0.45);c.quadraticCurveTo(fx-r*0.4,h.y-r*0.35,fx-r,h.y+1.5);c.fill();},
  bun(c,o){HairStyles.short(c,o);const{h,hd,r,L}=o;c.fillStyle=L.hair.color;c.beginPath();c.arc(h.x-hd.x*2.6,h.y-r*0.85,r*0.5,0,TAU);c.fill();c.fillStyle=L.hair.light;c.beginPath();c.arc(h.x-hd.x*2.6-0.6,h.y-r*0.95,r*0.2,0,TAU);c.fill();},
  bunFront(c,o){HairStyles.longFront(c,o);},
  ponytail(c,o){const{h,hd,r,L,hx}=o;HairStyles.short(c,o);c.strokeStyle=L.hair.color;c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(h.x-hd.x*r*0.9,h.y-r*0.4);c.quadraticCurveTo(h.x-hd.x*r*1.6+hx,h.y+r*0.2,h.x-hd.x*r*1.3+hx*1.6,h.y+r*1.3);c.stroke();},
  ponytailFront(c,o){HairStyles.longFront(c,o);},
  curly(c,o){const{h,hd,r,L,away}=o;c.fillStyle=L.hair.color;for(let i=0;i<10;i++){const a=Math.PI+i/9*Math.PI;c.beginPath();c.arc(h.x-hd.x*0.8+Math.cos(a)*r*0.95,h.y-0.6+Math.sin(a)*r*0.95,r*0.42,0,TAU);c.fill();}
    if(away){ell(c,h.x,h.y,r+0.6,r+0.5);c.fill();}c.fillStyle=L.hair.light;for(let i=0;i<4;i++){c.beginPath();c.arc(h.x-2+i*1.4,h.y-r-0.2,0.6,0,TAU);c.fill();}},
  curlyFront(c,o){const{h,hd,r,L}=o;c.fillStyle=L.hair.color;for(let i=0;i<5;i++){c.beginPath();c.arc(h.x+hd.x*1.1-r*0.7+i*r*0.35,h.y-r*0.72,r*0.32,0,TAU);c.fill();}},
  bald(c,o){const{h,r,L,away}=o;if(away){c.fillStyle=L.skin;ell(c,h.x,h.y,r,r);c.fill();c.fillStyle=L.skinShade;ell(c,h.x+1,h.y+1.2,r*0.8,r*0.7);c.fill();}c.fillStyle='rgba(255,255,255,.18)';ell(c,h.x-1.2,h.y-r*0.6,r*0.4,r*0.22);c.fill();},
  baldFront(c,o){},
});
const Accessories={
  glasses(c,o,dark){if(o.away)return;const{h,hd,r}=o,hrx=-hd.y,hry=hd.x;c.strokeStyle='#1d1d1f';c.lineWidth=0.55;const pts=[];
    for(const s of[-1,1]){const dx=hd.x*0.75+hrx*s*0.42,dy=hd.y*0.75+hry*s*0.42;if(dy<-0.12)continue;const ex=h.x+dx*r*0.95,ey=h.y+0.5;pts.push(ex);c.fillStyle=dark?'#1d1d1f':'rgba(200,230,255,.25)';c.beginPath();c.arc(ex,ey,1.25,0,TAU);c.fill();c.stroke();}
    if(pts.length===2){c.beginPath();c.moveTo(pts[0]+1.2,h.y+0.4);c.lineTo(pts[1]-1.2,h.y+0.4);c.stroke();}},
  glassesDark(c,o){Accessories.glasses(c,o,true);},
  cap(c,o){const{h,hd,r,col}=o;c.fillStyle=col;ell(c,h.x-hd.x*0.3,h.y-r*0.45,r+0.4,r*0.75);c.fill();c.fillStyle=shade(col,-.2);ell(c,h.x+hd.x*r*0.85,h.y-r*0.3+hd.y*0.8,r*0.75,r*0.32);c.fill();c.fillStyle='rgba(255,255,255,.2)';ell(c,h.x-1,h.y-r*0.8,r*0.35,r*0.18);c.fill();},
  policeCap(c,o){const{h,hd,r}=o;c.fillStyle='#14213a';ell(c,h.x,h.y-r*0.55,r+1,r*0.6);c.fill();c.fillRect(h.x-r*0.9,h.y-r*0.55,r*1.8,r*0.45);c.fillStyle='#0a0a0c';ell(c,h.x+hd.x*r*0.8,h.y-r*0.1+hd.y*0.8,r*0.8,r*0.3);c.fill();
    if(!o.away){c.fillStyle='#d8c070';c.beginPath();c.arc(h.x+hd.x*r*0.75,h.y-r*0.45,0.9,0,TAU);c.fill();}},
  helmet(c,o){const{h,r}=o;c.fillStyle='#f2c230';ell(c,h.x,h.y-r*0.35,r+1.1,r*0.85);c.fill();c.fillStyle='#d9a91f';ell(c,h.x,h.y-r*0.05,r+1.6,r*0.32);c.fill();c.fillStyle='rgba(255,255,255,.35)';ell(c,h.x-1.4,h.y-r*0.85,r*0.45,r*0.2);c.fill();c.fillStyle='rgba(0,0,0,.15)';c.fillRect(h.x-0.4,h.y-r*1.15,0.8,r*0.9);},
  hat(c,o){const{h,r}=o;c.fillStyle='#c9b48a';ell(c,h.x,h.y-r*0.2,r*1.9,r*0.75);c.fill();c.fillStyle='rgba(0,0,0,.15)';ell(c,h.x+1,h.y-r*0.05,r*1.7,r*0.5);c.fill();c.fillStyle='#d8c49a';ell(c,h.x,h.y-r*0.6,r*0.95,r*0.6);c.fill();c.fillStyle='#7a3046';c.fillRect(h.x-r*0.95,h.y-r*0.45,r*1.9,1);},
  bag(c,o){const{P,hr,col,S}=o;const x=P.x+hr.x*4.2,y=P.y+hr.y*4.2*FS-P.z+3;c.strokeStyle=shade(col,-.3);c.lineWidth=0.8;c.beginPath();c.moveTo(S[0].x,S[0].y);c.lineTo(x,y-3);c.stroke();c.fillStyle=col;rrect(c,x-2.6,y-3,5.2,4.2,1);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x-2.6,y-1.4,5.2,0.6);},
  backpack(c,o){const{C,cf,col,shY}=o;const x=C.x-cf.x*2.8,y=shY+1.2;c.fillStyle=shade(col,-.2);rrect(c,x-3.6,y,7.2,8.6,2);c.fill();c.fillStyle=col;rrect(c,x-3.2,y+0.4,6.4,5.4,1.8);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x-2.6,y+6,5.2,1.6);},
};

// Controlador do jogador: converte a entrada em intenção (direção de movimento e mira independentes).
class PlayerController{
  constructor(game){this.g=game;}
  intent(a){const I=this.g.input;const S=I.stick,mx=S?S.x:(I.isDown('moveRight')?1:0)-(I.isDown('moveLeft')?1:0),my=S?S.y:(I.isDown('moveDown')?1:0)-(I.isDown('moveUp')?1:0);
    let aim=null;if(I.mouse.moved){const w=this.g.mouseWorld;aim=Math.atan2(w.y-(a.y-16),w.x-a.x);}else if(mx||my)aim=Math.atan2(my,mx);
    return{mx,my,run:S?S.run:I.isDown('run'),mag:S?S.mag:1,aim};}
}
