/* ---------- 8G. TELECINESE E MANIPULAÇÃO FÍSICA (ETAPA 11A) ----------
   Telecinese livre (Q) com captura pelo cursor, altura pela rolagem e arremesso pelo botão esquerdo, dez habilidades telecinéticas,
   modo de precisão (T), controle de pessoas (estado "suspenso"), veículos e estruturas convertidos em corpos físicos ao serem erguidos.
   Reaproveita física (X, Y, Z), materiais, dano, estados e o motor de habilidades. */

// 8G.1 Evolução: massa máxima, alvos, alcance, força, velocidade de manipulação, resistência a interrupção e eficiência
const TK_LEVELS=[
  {mass:15,n:1,range:150,throw:1,speed:5,res:0,eff:1,label:'pequenos objetos'},
  {mass:60,n:1,range:170,throw:1.15,speed:5.5,res:0.1,eff:0.95,label:'objetos médios'},
  {mass:200,n:2,range:190,throw:1.3,speed:6,res:0.2,eff:0.9,label:'pessoas e objetos maiores'},
  {mass:3000,n:2,range:210,throw:1.5,speed:6.5,res:0.3,eff:0.85,label:'veículos'},
  {mass:3000,n:4,range:230,throw:1.7,speed:7,res:0.45,eff:0.8,label:'vários veículos'},
  {mass:9000,n:5,range:250,throw:1.9,speed:7.5,res:0.6,eff:0.75,label:'grandes estruturas manipuláveis'},
  {mass:12000,n:8,range:280,throw:2.2,speed:8,res:0.75,eff:0.7,label:'domínio coletivo em grande escala'},
];
STATUS_DEFS.suspenso={label:'Suspenso',icon:'⇡',color:'#ff7a8a',blocks:{move:true,act:true,defend:true,dodge:true},stack:'refresh',cancelOn:['derrotado']};
ABILITY_CHANNELS.telecinese='Telecinese';TARGET_MODES.tk='Objeto, veículo ou personagem sob o cursor';
const TK_FIXED=new Set(['building','fountain',...NATURAL_KINDS,...STRUCT_KINDS]);
function tkMass(e){return e.combat?(e.mass||75):e instanceof PhysicsBody?e.mass:(e.props&&e.props.mass)||0;}
function tkLiftableStatic(e){return!!(e&&e.isStatic&&e.props&&!e._removed&&e.state!=='destruido'&&!TK_FIXED.has(e.kind)&&['pesado','ancorado','movel'].includes(e.props.mobility)&&e.props.mass>0&&e.sprite&&e.collider);}
// Veículos e estruturas soltas viram corpos físicos ao serem erguidos (o original volta com "Restaurar cenário")
function tkProxy(g,e){if(e._lifted)return e._lifted;const C=e.collider,W=g.world;g.objects.register(e);W.renderHash.remove(e,e.bounds);W.colHash.remove(e,colAABB(C));e._removed=true;
  const rect=C.type==='rect',cx=rect?C.x+C.w/2:C.x,cy=rect?C.y+C.h/2:C.y;
  const b=new PhysicsBody({kind:'tkProxy',name:e.name,paint:'tkSprite',shape:rect?'box':'circle',x:cx,y:cy,z:0,hw:rect?C.w/2:undefined,hd:rect?C.h/2:undefined,r:rect?undefined:C.r,h:Math.max(4,e.h||8),
    mass:e.props.mass,material:e.props.material,category:e.props.category||'pesado',integrity:e.props.integrityMax||e.props.integrity||300,sleeping:false,inspect:e.inspect});
  b._proxyOf=e;b._spr=e.sprite;b._so={x:e.sx-cx,y:e.sy-cy};e._lifted=b;g.physics.add(b);return b;}
function tkVehicleBody(g,x,y){const car=[...g.world.statics||[]].find(s=>s.kind==='car'&&s.sprite)||null;let src=car;if(!src){const q=[];g.world.renderHash.query({x:0,y:0,w:g.world.width,h:g.world.height},q);src=q.find(s=>s.kind==='car'&&s.sprite);}if(!src)return null;
  const C=src.collider,cx=C.x+C.w/2,cy=C.y+C.h/2,b=new PhysicsBody({kind:'tkVehicle',name:'Veículo de teste',paint:'tkSprite',shape:'box',x,y,z:0,hw:C.w/2,hd:C.h/2,h:src.h||12,mass:src.props.mass||1300,material:'metal',category:'pesado',integrity:600,sleeping:false,
    inspect:{k:'Veículo de teste',t:src.name,d:'Veículo criado pelo painel de testes.'}});b._spr=src.sprite;b._so={x:src.sx-cx,y:src.sy-cy};g.physics.add(b);g.objects.register(b);return b;}
BodyPainters.tkSprite=function(c,b,p){const s=b._spr;if(!s)return;c.drawImage(s.canvas,p.x+b._so.x,p.y-p.z+b._so.y,s.w,s.h);};
BodyPainters.tkWeapon=function(c,b,p){c.save();c.translate(p.x,p.y-p.z-b.h);c.rotate(p.angle);c.fillStyle='#2a2630';c.fillRect(-b.hw,-b.hd,b.hw*2,b.hd*2);c.fillStyle=b.colors&&b.colors.glint||'#ff5a6a';c.fillRect(b.hw*0.2,-b.hd*0.6,b.hw*0.6,b.hd*1.2);c.restore();};
// Deformação visual por esmagamento (achatamento proporcional à pressão)
const _pbDraw11=PhysicsBody.prototype.draw;PhysicsBody.prototype.draw=function(c,t,alpha){const k=this.crush||0;if(!k)return _pbDraw11.call(this,c,t,alpha);const p=this.ipos(alpha);
  c.save();c.translate(p.x,p.y);c.scale(1+k*0.22,1-k*0.45);c.translate(-p.x,-p.y);_pbDraw11.call(this,c,t,alpha);c.restore();};
Object.assign(ARCHETYPES,{
  tkArma:{name:'Arma de energia',category:'leve',material:'metal',shape:'box',hw:3.4,hd:1.4,h:2,mass:3,integrity:150,paint:'tkWeapon',pickable:true,desc:'Arma retirada de um inimigo por telecinese.'},
  tkEquip:{name:'Equipamento de combate',category:'leve',material:'metal',shape:'box',hw:2.8,hd:2,h:2.4,mass:4,integrity:150,paint:'tkWeapon',pickable:true,desc:'Equipamento retirado de um inimigo por telecinese.'},
});
const _objRestore11=ObjectSystem.prototype.restore;ObjectSystem.prototype.restore=function(e){
  if(e._proxyOf){this.g.physics.remove(e);this.reg.delete(e.id);this.debris=this.debris.filter(d=>d.id!==e.id);return;}
  if(e._lifted){const b=e._lifted;this.g.physics.remove(b);this.reg.delete(b.id);e._lifted=null;}
  e.crush=0;return _objRestore11.call(this,e);};

// 8G.2 Controlador telecinético (um por sessão da Mira)
class Telekinesis{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.grip=[];this.alt=18;this.precision=false;this.thrown=[];this.binds=[];this.crushed=new Set();}
  get L(){return clamp(this.M.lv('mira_telecinese'),1,7);}
  get lvl(){return TK_LEVELS[this.L-1];}
  range(){return this.lvl.range*((this.g.training&&this.g.training.tkRange)||1);}
  force(){return((this.g.training&&this.g.training.tkForce)||1)*this.M.power();}
  maxAlt(){return 30+this.L*10;}
  held(e){return this.grip.find(en=>en.e===e)||null;}
  gone(e){if(e.combat)return!e.combat.alive;return e.state==='destruido'||(e instanceof PhysicsBody&&!this.g.physics.bodies.includes(e));}
  // Alvo sob o cursor: personagens, corpos físicos, veículos e estruturas soltas
  pick(x,y){const g=this.g,o=this.o;let best=null,bd=16;
    for(const a of g.combat.allActors()){if(a===o||!a.combat||!a.combat.alive)continue;const d=Math.hypot(a.x-x,a.y-(a.z||0)-14-y);if(d<bd){bd=d;best=a;}}if(best)return best;bd=99;
    for(const b of g.physics.bodies){if(b.carried||b.state==='destruido')continue;const r=(b.r||Math.max(b.hw,b.hd))+4,d=Math.hypot(b.x-x,b.y-b.z-b.h*0.5-y);if(d<r+b.h*0.5&&d<bd){bd=d;best=b;}}if(best)return best;
    const s=g.selection.at(x,y);if(s&&s instanceof PhysicsBody)return s;if(s&&tkLiftableStatic(s))return s;return null;}
  can(e,o2={}){if(!e)return'nada para capturar sob o cursor';if(e===this.o||e.carried)return'alvo indisponível';const m=tkMass(e),max=this.lvl.mass*(o2.massMul||1);
    if(m>max)return`pesado demais para o domínio ${this.L} (${Math.round(m)} kg; máximo ${max} kg)`;const c=e.isStatic?ctrOf(e):e;
    if(Math.hypot(c.x-this.o.x,c.y-this.o.y)>this.range()*(o2.rangeMul||1.15))return'fora do alcance telecinético';
    if(!o2.ignoreLimit&&this.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze').length>=this.lvl.n)return`limite de ${this.lvl.n} alvo(s) no domínio ${this.L}`;return null;}
  capture(e,mode,o2={}){const why=this.can(e,o2);if(why){this.M.fail({nome:o2.nome||'Telecinese'},why);return null;}
    const t=e.isStatic?tkProxy(this.g,e):e,ex=this.held(t);if(ex){ex.mode=mode;ex.run=o2.run||null;return ex;}
    if(!this.M.pay(o2.cost??4)){this.M.fail({nome:o2.nome||'Telecinese'},'energia insuficiente');return null;}
    const cs=this.g.combat,kind=t.combat?'actor':'body',en={e:t,kind,mode,run:o2.run||null,off:o2.off||{x:0,y:0},t:0,alt:o2.alt??null,z0:t.z||0};this.grip.push(en);
    if(kind==='actor'){t.combat.status.add('suspenso',{dur:0.3,source:this.o});t.combat.engagedT=cs.time;
      if(t.react)t.react({id:-1,type:'agressao',x:this.o.x,y:this.o.y,intensity:1,danger:0.95,interest:0.2,text:'Estou flutuando no ar contra a minha vontade!',by:this.o},1);
      if(t.enemy&&!t.target){t.target=this.o;t.lastSeenT=cs.time;}cs.note(`${t.name} foi suspenso(a) por telecinese`);}
    else{this.g.objects.register(t);t.sleeping=false;}
    const c=t;cs.fx.burst('cOrbStage',c.x,c.y,(c.z||0)+6,{scale:0.8});cs.sfx.play('tkGrab',c);this.M.gainXp('mira_telecinese',1);this.M.emit('tk:capturado',{e:t,mode});return en;}
  drop(en,reason){const i=this.grip.indexOf(en);if(i<0)return;this.grip.splice(i,1);const e=en.e;if(en.kind==='body')e.sleeping=false;if(reason)this.M.note(`Telecinese: ${e.name||e.kind} solto(a) — ${reason}`);this.M.emit('tk:solto',{e,reason});}
  releaseAll(reason,filter){for(const en of this.grip.slice())if(!filter||filter(en))this.drop(en,reason);}
  // Arremesso: considera massa e força; horizontal pela mira, vertical para cima ou para baixo; opcionalmente energizado pela magia
  throwEntry(en,dir,o2={}){const g=this.g,cs=g.combat,e=en.e,m=tkMass(e),v=(o2.speed||420)*this.lvl.throw*this.force()*clamp(Math.sqrt(60/Math.max(m,1)),0.3,1.7);this.drop(en,null);
    let vx=dir.x*v,vy=dir.y*v,vz=90;if(o2.vertical==='down'){vx=0;vy=0;vz=-520;}else if(o2.vertical==='up'){vx*=0.15;vy*=0.15;vz=Math.min(520,v*1.2);}
    if(en.kind==='body'){e.sleeping=false;e.vx=vx;e.vy=vy;e.vz=vz;e.lastHitBy=this.o;e.lastHitT=cs.time;}
    else{e.kv.x=vx;e.kv.y=vy;e.vz=Math.max(vz,o2.vertical==='down'?-520:140);e.kvDecay=1.8;e.combat.status.add('atordoado',{dur:0.9,source:this.o});}
    this.thrown.push({e,kind:en.kind,t:0,energized:!!o2.energized,down:o2.vertical==='down',ps:v,air:false,hit:new Set()});
    cs.fx.burst(o2.energized?'cMuzzleBig':'cMuzzle',e.x,e.y,(e.z||0)+5,{dir:Math.atan2(dir.y,dir.x)});cs.sfx.play('tkThrow',e);cs.noise(e.x,e.y,this.o,0.7,'Algo foi arremessado pelo ar');
    this.M.gainXp('mira_telecinese',1);this.M.emit('tk:arremesso',{e,energized:!!o2.energized});}
  onClick(I){const free=this.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze');if(!free.length)return false;
    if(this.precision){for(const en of free)en.lower=true;this.M.note('Precisão: posicionando o(s) objeto(s)');return true;}
    const a=this.M.aim(),dir={x:Math.cos(a),y:Math.sin(a)},sh=I.isDown('run');for(const en of free)this.throwEntry(en,dir,{vertical:sh?((en.e.z||0)>=22?'down':'up'):null});return true;}
  wheel(w,mod){if(!this.grip.some(en=>en.mode!=='orbit'&&en.mode!=='freeze'))return false;
    if(mod==='shift'){for(const en of this.grip)if(en.kind==='body'){en.rot=(en.rot??en.e.angle)+Math.sign(w)*0.22;}}else this.alt=clamp(this.alt-Math.sign(w)*(this.precision?2:6),2,this.maxAlt());return true;}
  togglePrecision(){this.precision=!this.precision;this.g.hud.toast('Telecinese de precisão',this.precision?'Ativada: movimento lento e cuidadoso, rolagem fina, Shift+rolagem gira, botão esquerdo posiciona.':'Desativada.');}
  onHurt(rec){if(!this.grip.length||rec.final<=0)return;const th=9*(1+this.lvl.res*3);if(rec.final>=th){this.releaseAll('perda de concentração',en=>en.mode!=='freeze');this.M.fail({nome:'Telecinese'},'concentração perdida');}}
  speedMul(){const n=this.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze').length;if(!n)return 1;const L=this.L;let m=L<2?0.35:L<4?0.6:1;let mass=0;for(const en of this.grip)mass+=tkMass(en.e);return m*clamp(1-mass/this.lvl.mass*0.25,0.6,1);}
  update(dt){const g=this.g,o=this.o,cs=g.combat,I=g.input,pl=o===g.player,lv=this.lvl,R=this.range();
    for(const en of this.grip.slice()){
      if(this.gone(en.e)){this.drop(en,'alvo perdido');continue;}
      if(en.mode==='q'&&!(pl&&I.isDown('tk')&&g.state==='playing')){this.drop(en,null);continue;}
      if(en.mode==='run'&&(!en.run||!this.M.runs.includes(en.run)||en.run.phase==='recuperacao')){this.drop(en,null);continue;}
      if(en.mode==='freeze'&&cs.time>=en.until){this.drop(en,'imobilização encerrada');continue;}
      const c=en.e;if(Math.hypot(c.x-o.x,c.y-o.y)>R*1.7&&en.mode!=='freeze'){this.drop(en,'fora de alcance');continue;}}
    this.updateThrown(dt);this.updateBinds(dt);
    if(!this.grip.length||!o.combat.alive){if(!o.combat.alive)this.releaseAll('derrota');return;}
    let mass=0;for(const en of this.grip)mass+=tkMass(en.e);const drain=(this.grip.length*1.4+Math.sqrt(mass)*0.3)*lv.eff*(this.precision?0.8:1);
    if(!this.M.pay(drain*dt)){this.releaseAll('energia insuficiente');this.M.fail({nome:'Telecinese'},'energia insuficiente');return;}
    const w=g.mouseWorld,free=this.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze'),orb=this.grip.filter(en=>en.mode==='orbit');let oi=0;
    for(const en of this.grip){en.t+=dt;const e=en.e,m=tkMass(e);let tx,ty,tz;
      if(en.mode==='orbit'){const n=orb.length,a=cs.time*(2.4-0.08*n)+oi*TAU/n,rr=18+n*2.5;oi++;tx=o.x+Math.cos(a)*rr;ty=o.y+Math.sin(a)*rr*0.7;tz=12+Math.sin(cs.time*3+oi)*2;}
      else if(en.mode==='freeze'){tx=en.fx;ty=en.fy;tz=en.fz;}
      else{tz=en.lower?Math.max(0,(e.z||0)-(this.precision?18:40)*dt):Math.min(en.alt??this.alt,en.z0+en.t*(50+this.L*8));let cx=w.x+en.off.x,cy=w.y+en.off.y+tz;const d=Math.hypot(cx-o.x,cy-o.y);if(d>R){cx=o.x+(cx-o.x)*R/d;cy=o.y+(cy-o.y)*R/d;}tx=cx;ty=cy;}
      const inert=1/(1+m/(400*lv.speed)),prec=this.precision&&en.mode!=='orbit'?0.35:1,gain=(lv.speed*1.3*inert+0.8)*prec,maxV=(this.precision?70:300)*Math.max(0.3,Math.sqrt(inert));
      if(en.kind==='body'){e.sleeping=false;const q=Math.min(1,dt*(3+9*inert));e.vx+=(clamp((tx-e.x)*gain,-maxV,maxV)-e.vx)*q;e.vy+=(clamp((ty-e.y)*gain,-maxV,maxV)-e.vy)*q;
        if(en.lower){const sup=e.support||0;e.vz=e.z>sup+0.6?-(this.precision?18:40):0;}else{e.vz=clamp((tz-e.z)*gain*1.3,-220,220)+PHYS.gravity*dt;if(e.z<0.6&&tz>1)e.z=0.6;}e.av*=0.85;if(en.rot!=null){e.angle=en.rot;e.av=0;}
        if(en.lower&&e.z<=(e.support||0)+0.6){this.drop(en,null);this.M.note(`Telecinese: ${e.name} posicionado(a) com cuidado`);continue;}}
      else{e.combat.status.add('suspenso',{dur:0.3,source:o});e.kv.x=clamp((tx-e.x)*gain,-maxV,maxV);e.kv.y=clamp((ty-e.y)*gain,-maxV,maxV);e.kvDecay=7;e.vz=en.lower?((e.z||0)>0.5?-40:0):clamp((tz-(e.z||0))*gain*1.3,-220,220)+PHYS.gravity*dt;
        if(en.lower&&(e.z||0)<0.5){this.drop(en,null);continue;}}
      if(en.mode==='orbit'){for(const p of cs.projectiles.list){if(p.dead||p.team===o.combat.team)continue;const r=(e.r||Math.max(e.hw||4,e.hd||4))+5;if(Math.abs(p.x-e.x)>r||Math.abs(p.y-e.y)>r||Math.abs(p.z-((e.z||0)+(e.h||8)/2))>Math.max(e.h||8,9))continue;
        cs.projectiles.end(p,'block');cs.fx.burst('cHit',p.x,p.y,p.z);cs.sfx.play('block',p,0.6);if(e.props&&e.props.destructible)g.objects.damage(e,p.damage*0.5);this.M.note('Órbita: objeto bloqueou um disparo');this.M.emit('tk:bloqueio',{p});}}}}
  // Objetos e pessoas arremessados: colisões entre si, contra paredes, queda vertical e explosão quando energizados
  updateThrown(dt){const g=this.g,cs=g.combat,o=this.o;
    for(const T of this.thrown){T.t+=dt;const e=T.e;if(this.gone(e)&&!e.combat){if(T.energized&&!T.boom){T.boom=true;Mech.explosion(g,o,e.x,e.y,18+Math.sqrt(tkMass(e))*0.9,16+Math.sqrt(tkMass(e))*0.8,{exclude:[o],force:260,fx:'cBurst',z:(e.z||0)+4,label:'Arremesso energizado'});this.M.note('Arremesso energizado explodiu no impacto');this.M.emit('combo:arremessoEnergizado',{e});}T.done=true;continue;}const sp=T.kind==='body'?Math.hypot(e.vx,e.vy):Math.hypot(e.kv.x,e.kv.y),z=e.z||0;if(z>3)T.air=true;
      let impact=false;
      if(T.kind==='actor'){for(const a of cs.actorsNear(e.x,e.y,20)){if(a===e||a===o||T.hit.has(a)||!a.combat||!a.combat.alive)continue;if(Math.hypot(a.x-e.x,a.y-e.y)>a.radius+e.radius)continue;T.hit.add(a);const dmg=clamp(sp*tkMass(e)/2200,3,40);
          cs.damage.apply(a,{type:'impacto',amount:dmg,source:o,dir:norm(a.x-e.x,a.y-e.y),knock:sp*0.6,stagger:0.4,down:dmg>18,label:`${e.name} arremessado(a)`});cs.damage.apply(e,{type:'impacto',amount:dmg*0.6,source:o,dir:norm(e.x-a.x,e.y-a.y),label:'Colisão'});impact=true;}
        if(T.ps>200&&sp<T.prev*0.45&&T.t>0.05&&!T.wall){T.wall=true;cs.damage.apply(e,{type:'impacto',amount:clamp(T.prev/22,4,30),source:o,dir:{x:0,y:1},stagger:0.3,label:'Impacto contra obstáculo'});cs.fx.burst('dust',e.x,e.y,4);impact=true;}}
      else if(T.prev!=null&&T.prev>140&&sp<T.prev*0.5&&T.t>0.04)impact=true;
      if(T.air&&z<=((e.support||0)+0.5)&&T.t>0.08)impact=true;
      T.prev=sp;
      if(impact&&!T.boom){T.boom=true;const m=tkMass(e);
        if(T.down){const R=18+Math.sqrt(m)*1.6;Mech.radial(g,o,e.x,e.y,R,260,{damage:8+Math.sqrt(m)*1.4,stagger:0.4,type:'impacto',label:'Impacto vertical',filters:{exclude:[o,e]}});cs.fx.burst('dust',e.x,e.y,1,{scale:R/20});cs.fx.burst('waveRing',e.x,e.y,1,{scale:R/50});cs.sfx.play('slam',e);if(Math.hypot(g.player.x-e.x,g.player.y-e.y)<200)g.camera.addTrauma(clamp(m/2000,0.08,0.35));}
        if(T.energized){Mech.explosion(g,o,e.x,e.y,18+Math.sqrt(m)*0.9,16+Math.sqrt(m)*0.8,{exclude:[o],force:260,fx:'cBurst',z:(e.z||0)+4,label:'Arremesso energizado'});this.M.note('Arremesso energizado explodiu no impacto');this.M.emit('combo:arremessoEnergizado',{e});}
        if(!T.down&&!T.energized)T.done=T.kind==='body';}
      if(T.t>2.5||(T.boom&&T.t>0.3))T.done=true;if(T.done&&T.kind==='actor')e.kvDecay=7;}
    this.thrown=this.thrown.filter(T=>!T.done);}
  // Imobilização no chão (com tentativa de fuga de inimigos resistentes)
  updateBinds(dt){const cs=this.g.combat;for(const B of this.binds){const e=B.e;if(cs.time>=B.until||this.gone(e)){B.done=true;continue;}
    if(e.combat){e.combat.status.add('imobilizado',{dur:0.3,source:this.o});e.combat.status.add('contido',{dur:0.3,source:this.o});B.acc=(B.acc||0)+dt;
      if(B.acc>=0.5){B.acc=0;const ch=clamp((tkMass(e)/140)*0.14*(1-0.07*this.L)*(e.enemy?1:0.3),0,0.3);if(Math.random()<ch){B.done=true;e.combat.status.remove('imobilizado');cs.fx.text(e.x,e.y,44,'escapou!','#ffd27a',10);cs.fx.burst('cBurstSmall',e.x,e.y,10,{scale:0.5});this.M.note(`${e.name} escapou da imobilização`);this.M.emit('tk:escapou',{e});}}}
    else{e.vx=e.vy=0;e.av=0;}}this.binds=this.binds.filter(B=>!B.done);}
}
// Integração com o gerenciador de habilidades e com o combate
Object.assign(AbilityManager.prototype,{
  tkPress(){if(!this.tk){this.fail({nome:'Telecinese'},'telecinese disponível para a Mira');return;}const T=this.tk,w=this.g.mouseWorld,e=T.pick(w.x,w.y);
    if(e){T.capture(e,'q',{nome:'Telecinese livre'});return;}if(T.grip.some(en=>en.mode==='sustain'||en.mode==='freeze')){T.releaseAll('liberação voluntária',en=>en.mode==='sustain'||en.mode==='freeze');return;}this.fail({nome:'Telecinese'},'nada para capturar sob o cursor');},
});
const _abUpd11=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd11.call(this,dt);if(this.tk)this.tk.update(dt);};
const _abHurt11=AbilityManager.prototype.onHurt;AbilityManager.prototype.onHurt=function(rec){_abHurt11.call(this,rec);if(this.tk)this.tk.onHurt(rec);};
const _abSpd11=AbilityManager.prototype.speedMul;AbilityManager.prototype.speedMul=function(){return _abSpd11.call(this)*(this.tk?this.tk.speedMul():1);};
const _abUpA11=AbilityManager.prototype.upperAnim;AbilityManager.prototype.upperAnim=function(){const r=_abUpA11.call(this);if(r||!this.tk)return r;const T=this.tk,en=T.grip.find(e=>e.mode!=='orbit'&&e.mode!=='freeze');
  if(en)return{name:'tkhold',u:0.5,tx:en.e.x,ty:en.e.y,tz:(en.e.z||0)+(en.e.combat?14:(en.e.h||8)*0.5),two:T.grip.length>1};if(T.grip.some(e=>e.mode==='orbit'))return{name:'tkorbit',u:0.5,ph:'hold'};return null;};
// Desarmamento: inimigos sem arma não disparam; sem equipamento causam menos dano; recuperam após o tempo
const _sc11=Combatant.prototype.startCast;Combatant.prototype.startCast=function(def,aim,proj,aimFn){const o=this.o;if(o.disarmedUntil&&this.now<o.disarmedUntil){this.cd.shoot=0.8;this.g.combat.fx.text(o.x,o.y,40,'desarmado','#ffd27a',9);return;}return _sc11.call(this,def,aim,proj,aimFn);};
const _dmgApply11=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){const s=h&&h.source;if(s&&s.disarmedUntil&&this.cs.time<s.disarmedUntil&&s.enemy)h=Object.assign({},h,{amount:h.amount*0.6});return _dmgApply11.call(this,t,h);};
const _cbU11=Combatant.prototype.update;Combatant.prototype.update=function(dt){_cbU11.call(this,dt);const o=this.o;if(o.disarmedUntil&&this.now>=o.disarmedUntil){o.disarmedUntil=0;this.g.combat.fx.text(o.x,o.y,44,'reequipado','#ffd27a',9);}};
const _cbUpA11=Combatant.prototype.upperAnim;Combatant.prototype.upperAnim=function(){if(this.status.has('suspenso'))return{name:'flail',u:0.5};return _cbUpA11.call(this);};

// 8G.3 Habilidades telecinéticas (dados)
const TK_BASE=Object.assign({},MIRA_BASE,{categoria:'controleFisico',sub:'Telecinese',canais:['telecinese'],maos:'dir',dominio:{max:7},
  origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'inspirada no tipo de telecinese de feiticeiras de quadrinhos e filmes; mecânicas, nomes e visuais criados para o jogo'}});
Object.assign(ABILITY_DEFS,{
  mira_telecinese:Object.assign({},TK_BASE,{id:'mira_telecinese',nome:'Telecinese Livre',nomeEn:'Free Telekinesis',icone:'mira_telecinese',
    desc:'Segure Q com o cursor sobre um objeto, veículo ou personagem para capturá-lo. O alvo sobe aos poucos e segue o cursor; a rolagem controla a altura; o botão esquerdo arremessa na direção da mira (com Shift, arremesso vertical); soltar Q deixa cair. Também funciona segurando o botão direito quando equipada.',
    ativacao:'segurar',alvo:'tk',alcance:150,intensidade:{fonte:'dominio'},dano:0,tipoDano:'impacto',custo:0,recarga:0.2,preparo:0,recuperacao:0.1,maxAlvos:1,anim:null,moveMul:1,
    ctrlTxt:'Segure Q (ou o botão direito) sobre o alvo · rolagem = altura · botão esquerdo = arremessar · Shift+esquerdo = arremesso vertical · B = precisão',
    consumoTxt:'4 ao capturar + manutenção contínua proporcional à massa e ao número de alvos',intensTxt:'pelo domínio telecinético (massa, alvos, alcance, força, velocidade, resistência e eficiência)',
    vfx:'Aura carmesim no alvo, filamentos ligados à mão, partículas orbitando, anel no chão sob o alvo',sfx:'Zumbido grave ao capturar e sopro ao arremessar',cancelaEm:['derrota'],compat:['*'],
    ambiente:'Ergue objetos, veículos (domínio 4+), estruturas soltas (domínio 6+) e pessoas (domínio 3+); colisões, quedas e arremessos causam dano físico; pessoas suspensas reagem com medo',
    evolucao:'1 pequenos objetos · 2 objetos médios · 3 pessoas e objetos maiores · 4 veículos · 5 vários veículos · 6 grandes estruturas manipuláveis · 7 domínio coletivo. Também cresce alcance, força, velocidade, resistência a interrupção e eficiência.'}),
  mira_tk_levitacao:Object.assign({},TK_BASE,{id:'mira_tk_levitacao',nome:'Levitação Telecinética',nomeEn:'Kinetic Lift',icone:'mira_tk_levitacao',
    desc:'Liga e desliga a suspensão do alvo sob o cursor. Ele flutua acompanhando o cursor e a altura da rolagem, sem dano automático; ao desligar, desce suavemente até o chão.',
    ativacao:'alternancia',alvo:'tk',alcance:150,intensidade:{fonte:'dominio'},custo:4,recarga:0.6,preparo:0,recuperacao:0.1,anim:null,moveMul:1,canais:[],
    vfx:'Aura e filamentos suaves',sfx:'Zumbido baixo',cancelaEm:['derrota'],compat:['*'],ambiente:'Movimentação livre e cuidadosa; pessoas param de agir enquanto flutuam',evolucao:'Segue o domínio telecinético; mais domínio sustenta alvos mais pesados por menos energia.'}),
  mira_tk_atracao:Object.assign({},TK_BASE,{id:'mira_tk_atracao',nome:'Atração Telecinética',nomeEn:'Kinetic Pull',icone:'mira_tk_atracao',
    desc:'Segure para puxar objetos e personagens à frente em direção à Mira. Com Shift, eles convergem para o ponto do cursor. A velocidade depende da massa e tudo colide normalmente no caminho.',
    ativacao:'canalizacao',alvo:'cone',alcance:190,intensidade:{fonte:'dominio'},custo:3,custoPorSeg:7,recarga:0.8,preparo:0.08,recuperacao:0.15,anim:'tkpull',moveMul:0.6,canais:['telecinese','maos'],maos:'ambas',
    vfx:'Correntes que fluem em direção às mãos',sfx:'Sopro aspirado',cancelaEm:['estado','esquiva','derrota','energia'],compat:['barreira'],ambiente:'Arrasta objetos e pessoas, que batem em obstáculos no caminho',evolucao:'Mais alvos, massa e força com o domínio.'}),
  mira_tk_repulsao:Object.assign({},TK_BASE,{id:'mira_tk_repulsao',nome:'Repulsão Telecinética',nomeEn:'Kinetic Push',icone:'mira_tk_repulsao',
    desc:'Segure para concentrar e solte para empurrar. Com o cursor sobre um alvo, só ele é lançado na direção da mira; senão, tudo no cone à frente é afastado. A carga define distância e força do impacto.',
    ativacao:'carregamento',alvo:'cone',alcance:170,carga:1,intensidade:{fonte:'carga',min:0.4,max:1},custo:8,custoMin:8,escala:{custo:[8,18],recarga:[0.6,1.6]},recuperacao:0.25,anim:'tkpush',moveMul:0.6,canais:['telecinese','maos'],maos:'ambas',
    vfx:'Onda de choque em cone e distorção',sfx:'Pancada surda',cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Arremessa objetos e pessoas contra obstáculos e outros alvos (dano por impacto)',evolucao:'Força, alcance e massa aumentam com o domínio.'}),
  mira_tk_arremesso:Object.assign({},TK_BASE,{id:'mira_tk_arremesso',nome:'Arremesso Telecinético',nomeEn:'Kinetic Hurl',icone:'mira_tk_arremesso',
    desc:'Arremessa com força o que estiver capturado, energizado pela magia carmesim: explode no primeiro impacto. Sem nada capturado, agarra e arremessa o alvo sob o cursor. Com Shift, arremesso vertical (para baixo se estiver alto). Em órbita, lança um objeto por vez.',
    ativacao:'carregamento',alvo:'direcao',alcance:230,carga:0.8,intensidade:{fonte:'carga',min:0.6,max:1},custo:8,custoMin:8,escala:{custo:[8,16],recarga:[0.5,1.2]},recuperacao:0.25,anim:'tkhurl',moveMul:0.7,
    vfx:'Objeto envolto em energia carmesim, rastro e explosão no impacto',sfx:'Sopro e estouro',cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Considera massa e velocidade; colide com outros alvos; dano por impacto e explosão',evolucao:'Força e velocidade do arremesso crescem com o domínio.'}),
  mira_tk_imobilizacao:Object.assign({},TK_BASE,{id:'mira_tk_imobilizacao',nome:'Imobilização Telecinética',nomeEn:'Kinetic Bind',icone:'mira_tk_imobilizacao',
    desc:'Escolha um alvo para impedi-lo de se mover. No chão, fica preso por alguns segundos; se já estiver suspenso pela telecinese, fica congelado no ar e as mãos ficam livres. Inimigos pesados podem escapar.',
    ativacao:'selecaoAlvo',alvo:'tk',alcance:210,intensidade:{fonte:'dominio'},custo:14,recarga:4,duracao:3,preparo:0.15,recuperacao:0.2,anim:'hexcast',moveMul:0.7,
    vfx:'Anéis carmesins apertando o alvo',sfx:'Zumbido tenso',cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Funciona em inimigos, pessoas e objetos; resistentes tentam escapar',evolucao:'Duração maior e menor chance de fuga com o domínio.'}),
  mira_tk_esmagamento:Object.assign({},TK_BASE,{id:'mira_tk_esmagamento',nome:'Esmagamento Telecinético',nomeEn:'Kinetic Crush',icone:'mira_tk_esmagamento',
    desc:'Segure com o cursor sobre o alvo para aplicar pressão crescente: objetos se deformam e perdem integridade, veículos são compactados, inimigos recebem dano progressivo e ficam presos.',
    ativacao:'canalizacao',alvo:'tk',alcance:200,intensidade:{fonte:'dominio'},custo:5,custoPorSeg:9,recarga:2,preparo:0.12,recuperacao:0.2,anim:'tkcrush',moveMul:0.5,canais:['telecinese','maos'],
    vfx:'Distorção que aperta em volta do alvo, achatamento e estalos',sfx:'Rangido metálico crescente',cancelaEm:['estado','esquiva','derrota','energia'],compat:['barreira'],ambiente:'Deforma e destrói objetos, compacta veículos e estruturas menores',evolucao:'Pressão cresce mais rápido e com mais força a cada nível.'}),
  mira_tk_desarme:Object.assign({},TK_BASE,{id:'mira_tk_desarme',nome:'Desarmamento Telecinético',nomeEn:'Kinetic Disarm',icone:'mira_tk_desarme',
    desc:'Escolha um inimigo para arrancar a arma ou o equipamento das mãos dele. O item fica suspenso pela telecinese e pode ser movido, afastado ou arremessado. Sem arma, atiradores não disparam; sem equipamento, os outros causam menos dano.',
    ativacao:'selecaoAlvo',alvo:'inimigo',alcance:220,intensidade:{fonte:'dominio'},custo:12,recarga:5,duracao:8,preparo:0.15,recuperacao:0.2,anim:'tkpull',moveMul:0.7,
    vfx:'Filamento puxando o item das mãos',sfx:'Estalo metálico',cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Cria o item como objeto físico (pode ser arremessado ou destruído)',evolucao:'Inimigos ficam desarmados por mais tempo com o domínio.'}),
  mira_tk_coletiva:Object.assign({},TK_BASE,{id:'mira_tk_coletiva',nome:'Suspensão Coletiva',nomeEn:'Mass Suspension',icone:'mira_tk_coletiva',
    desc:'Escolha uma área para erguer de uma vez vários objetos e personagens. O grupo segue o cursor e a altura da rolagem; o botão esquerdo arremessa todos; Q sem alvo sob o cursor solta todos.',
    ativacao:'selecaoArea',alvo:'circulo',alcance:200,intensidade:{fonte:'dominio'},custo:16,recarga:5,area:50,preparo:0.3,recuperacao:0.25,anim:'tklift2',maos:'ambas',moveMul:0.6,
    vfx:'Vários alvos envoltos em aura, filamentos para cada um',sfx:'Zumbido em coro',cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Respeita a massa máxima do domínio',evolucao:'Quantidade de alvos: 2 no nível 1 até 14 no nível 7.'}),
  mira_tk_orbita:Object.assign({},TK_BASE,{id:'mira_tk_orbita',nome:'Órbita Telecinética',nomeEn:'Kinetic Orbit',icone:'mira_tk_orbita',
    desc:'Faz objetos próximos (e os já capturados) girarem em volta da Mira. Eles bloqueiam disparos inimigos. Ela pode andar e disparar enquanto isso; o Arremesso Telecinético lança um por vez; desligar solta todos.',
    ativacao:'alternancia',alvo:'proprio',alcance:80,intensidade:{fonte:'dominio'},custo:10,recarga:2,preparo:0,recuperacao:0.1,anim:null,moveMul:1,canais:[],
    vfx:'Objetos em órbita com rastros e aura',sfx:'Zumbido rotativo',cancelaEm:['derrota'],compat:['*'],ambiente:'Proteção física contra projéteis (o objeto sofre o dano)',evolucao:'Mais objetos (3 + nível) e objetos mais pesados com o domínio.'}),
  mira_tk_turbilhao:Object.assign({},TK_BASE,{id:'mira_tk_turbilhao',nome:'Turbilhão Telecinético',nomeEn:'Kinetic Maelstrom',icone:'mira_tk_turbilhao',
    desc:'Cria uma região de forças intensas: objetos leves e médios giram, colidem e são lançados; inimigos são deslocados e erguidos. No fim, tudo é arremessado para fora. Limita a quantidade de entidades.',
    ativacao:'selecaoArea',alvo:'circulo',alcance:220,intensidade:{fonte:'dominio'},custo:28,recarga:10,area:60,duracao:4.5,preparo:0.35,recuperacao:0.3,anim:'swirl',maos:'ambas',moveMul:0.4,
    vfx:'Anéis de distorção girando e filamentos espirais',sfx:'Vento rodopiante',cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],ambiente:'Até 12 objetos e 6 personagens ao mesmo tempo',evolucao:'Raio, duração e massa afetada crescem com o domínio.'}),
});

// 8G.4 Mecânicas das habilidades telecinéticas
const tkOf=m=>m.tk;
Object.assign(ABILITY_BEHAVIORS,{
  mira_telecinese:{start(m,r){const T=tkOf(m);if(!T){m.finish(r,'sem telecinese');return;}const w=m.g.mouseWorld,e=T.pick(w.x,w.y);if(!e){m.fail(r.def,'nada para capturar sob o cursor');m.finish(r,'sem alvo');return;}
      if(!T.capture(e,'run',{run:r,nome:r.def.nome}))m.finish(r,'falhou');},tick(m,r){if(!tkOf(m).grip.some(en=>en.run===r))m.finish(r,'alvo solto');}},
  mira_tk_levitacao:{start(m,r){const T=tkOf(m),w=m.g.mouseWorld,e=T&&T.pick(w.x,w.y);if(!e){m.fail(r.def,'nada para erguer sob o cursor');m.finish(r,'sem alvo');return;}r.en=T.capture(e,'sustain',{nome:r.def.nome,cost:0});if(!r.en)m.finish(r,'falhou');},
    tick(m,r){if(!r.en||!tkOf(m).grip.includes(r.en))m.finish(r,'alvo solto');},end(m,r){if(r.en&&tkOf(m).grip.includes(r.en))r.en.lower=true;}},
  mira_tk_atracao:{start(m,r){r.acc=0;},
    tick(m,r,dt){const g=m.g,o=m.o,T=tkOf(m),D=r.def,sh=g.input.isDown('run'),w=g.mouseWorld,R=T.range(),lv=T.lvl,a=m.aim();r.acc+=dt;if(r.acc<0.04)return;const st=r.acc;r.acc=0;
      const dest=sh?cursorPoint(m,R):{x:o.x,y:o.y},Q=sh?Targeting.query(g,{type:'circle',x:dest.x,y:dest.y,r:80},{exclude:[o],kinds:['actor','body'],max:40}):Targeting.query(g,{type:'cone',x:o.x,y:o.y,r:R,a,half:0.45},{exclude:[o],kinds:['actor','body'],max:40});
      const L=Q.actors.concat(Q.bodies).filter(e=>tkMass(e)<=lv.mass&&!T.held(e)).slice(0,lv.n*2+2);r.n=L.length;const f=T.force();
      for(const e of L){const d=Math.hypot(dest.x-e.x,dest.y-e.y);if(d<(sh?6:24)){if(!e.combat){e.vx*=0.7;e.vy*=0.7;}continue;}const n=norm(dest.x-e.x,dest.y-e.y),m2=tkMass(e),v=230*f*clamp(Math.sqrt(40/Math.max(m2,1)),0.25,1.6)*Math.min(1,d/40);
        if(e.combat){e.kv.x+=(n.x*v-e.kv.x)*0.5;e.kv.y+=(n.y*v-e.kv.y)*0.5;e.combat.status.add('contido',{dur:0.3,source:o});}else{e.sleeping=false;e.vx+=(n.x*v-e.vx)*0.4;e.vy+=(n.y*v-e.vy)*0.4;if(e.onGround&&m2<200)e.vz=Math.max(e.vz,30);e.lastHitBy=o;e.lastHitT=g.combat.time;}}
      if(L.length&&Math.random()<0.6){const e=L[(Math.random()*L.length)|0];g.combat.fx.burst('cWisp',e.x,e.y,(e.z||0)+6);}g.combat.sfx.play('tkPull',o,0.4);if(L.length)m.gainXp(D.id,0.3);}},
  mira_tk_repulsao:{execute(m,r){const g=m.g,o=m.o,T=tkOf(m),D=r.def,cs=g.combat,lv=T.lvl,I=lerp(0.4,1,r.charge)*m.dom(D.id,'forca'),a=m.aim(),w=g.mouseWorld,f=T.force(),R=T.range()*0.85;
      const single=T.pick(w.x,w.y);let L;if(single&&!single.isStatic&&Math.hypot(single.x-o.x,single.y-o.y)<=R)L=[single];else{const Q=Targeting.query(g,{type:'cone',x:o.x,y:o.y,r:R,a,half:0.4},{exclude:[o],kinds:['actor','body']});L=Q.actors.concat(Q.bodies).slice(0,8);}
      L=L.filter(e=>tkMass(e)<=lv.mass*1.5);for(const e of L){T.drop(T.held(e)||{},null);const dir=L.length===1&&single?{x:Math.cos(a),y:Math.sin(a)}:norm(e.x-o.x,e.y-o.y),m2=tkMass(e),v=540*I*f*clamp(Math.sqrt(40/Math.max(m2,1)),0.2,1.6);
        if(e.combat){e.kv.x=dir.x*v;e.kv.y=dir.y*v;e.vz=Math.max(e.vz||0,70*I);e.kvDecay=2.2;cs.damage.apply(e,{type:'impacto',amount:4*I,source:o,dir,stagger:0.5,label:D.nome});T.thrown.push({e,kind:'actor',t:0,ps:v,air:false,hit:new Set()});}
        else{e.sleeping=false;e.vx=dir.x*v;e.vy=dir.y*v;e.vz=Math.max(e.vz,80*I);e.lastHitBy=o;e.lastHitT=cs.time;T.thrown.push({e,kind:'body',t:0,ps:v,air:false,hit:new Set()});}}
      cs.fx.burst('waveRing',o.x+Math.cos(a)*24,o.y+Math.sin(a)*24,6,{scale:0.6+I*0.4});cs.fx.distort(o.x+Math.cos(a)*30,o.y+Math.sin(a)*30,30+I*20,0.35);cs.fx.burst('cWisps',o.x+Math.cos(a)*14,o.y+Math.sin(a)*14,12,{dir:a,scale:0.6});
      cs.sfx.play('tkPush',o);cs.noise(o.x,o.y,o,0.7,'Uma força invisível empurrou tudo');m.note(`Repulsão: ${L.length} alvo(s) empurrado(s)`);m.gainXp(D.id,1+L.length);}},
  mira_tk_arremesso:{execute(m,r){const g=m.g,o=m.o,T=tkOf(m),D=r.def,I=lerp(0.6,1,r.charge),a=m.aim(),dir={x:Math.cos(a),y:Math.sin(a)},sh=g.input.isDown('run'),sp=420*(1+0.4*I)*m.dom(D.id,'forca');
      const free=T.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze'),orb=T.grip.filter(en=>en.mode==='orbit');
      const vert=en=>sh?((en.e.z||0)>=22?'down':'up'):null;
      if(free.length){for(const en of free)T.throwEntry(en,dir,{energized:true,speed:sp,vertical:vert(en)});m.gainXp(D.id,2);return;}
      if(orb.length){const en=orb.sort((p,q)=>Math.abs(angDiff(a,Math.atan2(p.e.y-o.y,p.e.x-o.x)))-Math.abs(angDiff(a,Math.atan2(q.e.y-o.y,q.e.x-o.x))))[0];T.throwEntry(en,dir,{energized:true,speed:sp});m.note('Órbita: um objeto lançado');m.gainXp(D.id,2);return;}
      const w=g.mouseWorld,e=T.pick(w.x,w.y),en=e&&T.capture(e,'sustain',{nome:D.nome,cost:0});if(!en){m.note('Arremesso: nada capturado');return;}en.e.z=Math.max(en.e.z||0,4);T.throwEntry(en,dir,{energized:true,speed:sp,vertical:vert(en)});m.gainXp(D.id,2);}},
  mira_tk_imobilizacao:{execute(m,r){const g=m.g,o=m.o,T=tkOf(m),D=r.def,t=r.target,cs=g.combat,dur=D.duracao*m.dom(D.id,'duracao');if(!t)return;const tt=t.isStatic?null:t;if(!tt){m.note('Imobilização: estruturas já estão paradas');return;}
      const en=T.held(tt);if(en){en.mode='freeze';en.fx=tt.x;en.fy=tt.y;en.fz=tt.z||0;en.until=cs.time+dur;m.note(`Imobilização: ${tt.name} congelado(a) no ar por ${dur.toFixed(1)} s`);}
      else{if(tkMass(tt)>T.lvl.mass*2){m.fail(D,'pesado demais');return;}T.binds.push({e:tt,until:cs.time+dur});m.note(`Imobilização: ${tt.name} preso(a) ao chão por ${dur.toFixed(1)} s`);if(tt.react)tt.react({id:-1,type:'agressao',x:o.x,y:o.y,intensity:1,danger:0.9,interest:0.2,text:'Não consigo me mexer!',by:o},1);}
      cs.fx.burst('cOrbStage',tt.x,tt.y,(tt.z||0)+10,{scale:1.1});cs.sfx.play('tkBind',tt);m.gainXp(D.id,3);m.emit('tk:imobilizado',{e:tt});}},
  mira_tk_esmagamento:{start(m,r){const T=tkOf(m),w=m.g.mouseWorld;let e=T.pick(w.x,w.y);if(!e){m.fail(r.def,'nada sob o cursor');m.finish(r,'sem alvo');return;}
      if(e.isStatic){if(!tkLiftableStatic(e)&&!(e.props&&e.props.destructible)){m.fail(r.def,'estrutura fixa');m.finish(r,'alvo inválido');return;}if(tkLiftableStatic(e)){if(tkMass(e)>T.lvl.mass*2){m.fail(r.def,'pesado demais para esmagar');m.finish(r,'pesado');return;}e=tkProxy(m.g,e);}}
      else if(tkMass(e)>T.lvl.mass*2){m.fail(r.def,'pesado demais para esmagar');m.finish(r,'pesado');return;}r.e=e;r.held=0;r.acc=0;r.fxT=0;m.note(`Esmagamento em ${e.name||e.kind}`);},
    tick(m,r,dt){const g=m.g,o=m.o,e=r.e,cs=g.combat,D=r.def;if(!e||tkOf(m).gone(e)){m.finish(r,'alvo destruído');return;}const c=e.isStatic?ctrOf(e):e;if(Math.hypot(c.x-o.x,c.y-o.y)>tkOf(m).range()*1.3){m.finish(r,'fora de alcance');return;}
      r.held+=dt;const k=Math.min(1,r.held*(0.35+0.06*m.lv(D.id)));r.k=k;r.acc+=dt;r.fxT-=dt;
      if(r.fxT<=0){r.fxT=0.16;cs.fx.distort(c.x,c.y-(e.z||0)-6,8+k*14,0.25);if(Math.random()<0.5)cs.fx.burst('cGroundSpark',c.x,c.y,(e.z||0)+4);}
      if(r.acc<0.25)return;r.acc=0;const pw=m.power()*m.dom(D.id,'dano');
      if(e.combat){e.combat.status.add('imobilizado',{dur:0.35,source:o});cs.damage.apply(e,{type:'impacto',amount:(3+12*k)*pw,source:o,dir:{x:0,y:1},stagger:0,label:D.nome});}
      else{e.crush=Math.max(e.crush||0,k*0.9);g.objects.register(e);g.objects.damage(e,(e.integrityMax||100)*(0.03+0.07*k)*pw);if(e instanceof PhysicsBody){e.vx*=0.5;e.vy*=0.5;}}
      cs.sfx.play('tkCrush',c,0.5+k*0.5);m.gainXp(D.id,0.5);if(k>=1&&!r.maxed){r.maxed=true;m.emit('tk:pressaoMaxima',{e});}}},
  mira_tk_desarme:{execute(m,r){const g=m.g,o=m.o,T=tkOf(m),D=r.def,t=r.target,cs=g.combat;if(!t||!t.enemy||!t.combat.alive){m.fail(D,'escolha um inimigo');return;}if(t.disarmedUntil>cs.time){m.fail(D,'já está desarmado');return;}
      const ranged=t.type.attack.kind!=='melee',dur=D.duracao*m.dom(D.id,'duracao'),key=ranged?'tkArma':'tkEquip',P=t.lastPose,h=P?P.sockets.handR:{x:t.x,y:t.y,z:12};
      const it=g.objects.spawn(key,h.x,P?P.root.y+(h.y-P.root.y)*FS:t.y,{z:Math.max(2,h.z),sleeping:false,name:ranged?'Arma de energia':t.typeKey==='tank'?'Manoplas pesadas':'Soqueiras'});t.disarmedUntil=cs.time+dur;
      cs.fx.text(t.x,t.y,44,ranged?'arma arrancada!':'equipamento arrancado!','#ffd27a',10);cs.fx.burst('cHitBig',it.x,it.y,it.z+4,{scale:0.6});cs.sfx.play('tkDisarm',t);
      T.capture(it,'sustain',{nome:D.nome,cost:0,ignoreLimit:true,alt:22});m.note(`Desarmamento: ${t.name} sem ${ranged?'arma':'equipamento'} por ${dur.toFixed(0)} s`);m.gainXp(D.id,3);m.emit('tk:desarmado',{t});}},
  mira_tk_coletiva:{execute(m,r){const g=m.g,o=m.o,T=tkOf(m),D=r.def,p=r.target,R=m.areaOf(D)*m.power(),lv=T.lvl,n=2+2*(T.L-1);
      const Q=Targeting.query(g,{type:'circle',x:p.x,y:p.y,r:R},{exclude:[o],kinds:['actor','body','static']});
      const cand=Q.actors.concat(Q.bodies,Q.statics.filter(tkLiftableStatic)).filter(e=>tkMass(e)<=lv.mass&&!e.carried).sort((a,b)=>Math.hypot(ctrOf(a).x-p.x,ctrOf(a).y-p.y)-Math.hypot(ctrOf(b).x-p.x,ctrOf(b).y-p.y)).slice(0,n);
      let k=0;for(const e of cand){const c=ctrOf(e),en=T.capture(e,'sustain',{nome:D.nome,cost:0,ignoreLimit:true,rangeMul:1.6,off:{x:(c.x-p.x)*0.6,y:(c.y-p.y)*0.6}});if(en)k++;}
      g.combat.fx.burst('waveRing',p.x,p.y,2,{scale:R/50});g.combat.sfx.play('tkGrab',p);m.note(`Suspensão coletiva: ${k} alvo(s) (limite ${n})`);m.gainXp(D.id,1+k);if(!k)m.fail(D,'nenhum alvo elegível na área');}},
  mira_tk_orbita:{start(m,r){const g=m.g,o=m.o,T=tkOf(m),lv=T.lvl,max=3+T.L;for(const en of T.grip)if(en.mode!=='freeze')en.mode='orbit';
      const near=g.physics.bodies.filter(b=>!b.carried&&b.state!=='destruido'&&b.type==='dynamic'&&!T.held(b)&&b.mass<=Math.min(lv.mass,200)&&Math.hypot(b.x-o.x,b.y-o.y)<=r.def.alcance).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y));
      for(const b of near){if(T.grip.filter(e=>e.mode==='orbit').length>=max)break;T.capture(b,'orbit',{nome:r.def.nome,cost:1,ignoreLimit:true});}
      if(!T.grip.some(e=>e.mode==='orbit')){m.fail(r.def,'nenhum objeto leve por perto');m.finish(r,'sem objetos');return;}m.note(`Órbita: ${T.grip.filter(e=>e.mode==='orbit').length} objeto(s)`);},
    tick(m,r){if(!tkOf(m).grip.some(e=>e.mode==='orbit'))m.finish(r,'órbita vazia');},
    end(m,r){const T=tkOf(m),o=m.o;for(const en of T.grip.filter(e=>e.mode==='orbit')){const e=en.e,n=norm(e.x-o.x,e.y-o.y);T.drop(en,null);if(en.kind==='body'){e.vx=n.x*120;e.vy=n.y*120;e.vz=60;}}}},
  mira_tk_turbilhao:{execute(m,r){const g=m.g,o=m.o,T=tkOf(m),D=r.def,p=r.target,R=m.areaOf(D)*m.power(),dur=D.duracao*m.dom(D.id,'duracao');
      Mech.zone(g,{x:p.x,y:p.y,r:R,dur,interval:0,src:o,custom:'tkstorm',last:0,spin:0,set:new Set(),acts:new Set(),dmgT:1,maxM:T.lvl.mass*0.6,label:D.nome,tick:z=>this.tick(m,z)});
      g.combat.sfx.play('tkStorm',p);g.combat.noise(p.x,p.y,o,0.85,'Um redemoinho invisível ergueu tudo');m.note(`Turbilhão por ${dur.toFixed(1)} s`);m.gainXp(D.id,2);},
    tick(m,z){const g=m.g,dt=Math.max(0,z.age-z.last),cs=g.combat,o=z.src,end=z.age>=z.dur-0.05;z.last=z.age;if(dt<=0)return;z.spin+=dt*4;const fade=Math.min(1,(z.dur-z.age)/0.5);z.k=fade;
      if(z.set.size<12)for(const b of g.physics.bodies){if(z.set.size>=12)break;if(b.carried||b.type!=='dynamic'||b.mass>z.maxM||z.set.has(b))continue;if(Math.hypot(b.x-z.x,b.y-z.y)<z.r)z.set.add(b);}
      if(z.acts.size<6)for(const a of cs.allActors()){if(z.acts.size>=6)break;if(a===o||!a.combat||!a.combat.alive||z.acts.has(a))continue;if(Math.hypot(a.x-z.x,a.y-z.y)<z.r)z.acts.add(a);}
      for(const b of z.set){if(b.state==='destruido')continue;const d=Math.hypot(b.x-z.x,b.y-z.y)||1,n={x:(b.x-z.x)/d,y:(b.y-z.y)/d};
        if(end){b.vx=n.x*320;b.vy=n.y*320;b.vz=160;b.lastHitBy=o;b.lastHitT=cs.time;continue;}const tv=150+60*Math.sin(z.age*3+b.id),q=Math.min(1,dt*4);b.sleeping=false;
        b.vx+=((-n.y*tv-n.x*(d-z.r*0.55)*1.5)-b.vx)*q;b.vy+=((n.x*tv-n.y*(d-z.r*0.55)*1.5)-b.vy)*q;b.vz=clamp((14+Math.sin(z.age*4+b.id)*8-b.z)*4,-150,150)+PHYS.gravity*dt;b.lastHitBy=o;b.lastHitT=cs.time;}
      z.dmgT-=dt;for(const a of z.acts){if(!a.combat.alive)continue;const d=Math.hypot(a.x-z.x,a.y-z.y)||1,n={x:(a.x-z.x)/d,y:(a.y-z.y)/d};
        if(end){a.kv.x=n.x*300;a.kv.y=n.y*300;a.vz=150;a.kvDecay=2.2;a.combat.status.add('atordoado',{dur:0.8,source:o});continue;}
        a.combat.status.add('suspenso',{dur:0.25,source:o});a.kv.x=-n.y*110-n.x*(d-z.r*0.5)*1.2;a.kv.y=n.x*110-n.y*(d-z.r*0.5)*1.2;a.vz=clamp((12+Math.sin(z.age*3+a.id)*5-(a.z||0))*4,-150,150)+PHYS.gravity*dt;
        if(z.dmgT<=0)cs.damage.apply(a,{type:'impacto',amount:3*m.power(),source:o,dir:n,label:'Turbilhão Telecinético'});}
      if(z.dmgT<=0)z.dmgT=1;if(end){z.set.clear();z.acts.clear();cs.fx.burst('waveRing',z.x,z.y,4,{scale:z.r/45});cs.sfx.play('tkPush',z);}
      if(Math.random()<dt*20*fade)cs.fx.burst('cWisp',z.x+(Math.random()-0.5)*z.r*1.6,z.y+(Math.random()-0.5)*z.r,4+Math.random()*16);}},
});

// 8G.5 Animações (mão estendida para o alvo, puxar, empurrar, apertar, arremessar, erguer com as duas mãos, corpo suspenso)
Object.assign(MIRA_POSES,{
  tkhold(ch,i,S,C,cf,cr,shZ,L){if(i>0||L.two){const dx=L.tx-S.x,dy=L.ty-S.y,d=Math.hypot(dx,dy)||1,up=clamp((L.tz-shZ)/50,-0.3,0.9),reach=8.6*(1-Math.abs(up)*0.35),w=Math.sin(ch.time*3+i)*0.4;
      return V3(S.x+dx/d*reach-cr.x*i*(L.two?1.2:0),S.y+dy/d*reach-cr.y*i*(L.two?1.2:0),shZ+up*8+w);}return V3(C.x+cf.x*2.5+cr.x*i*2.2,C.y+cf.y*2.5+cr.y*i*2.2,shZ-5);},
  tkorbit(ch,i,S,C,cf,cr,shZ,L){const w=ch.time*2.4+(i>0?Math.PI:0);return V3(S.x+cr.x*i*(3+Math.cos(w)*1.5)+cf.x*(2+Math.sin(w)*1.5),S.y+cr.y*i*(3+Math.cos(w)*1.5)+cf.y*(2+Math.sin(w)*1.5),shZ-5+Math.sin(w)*1.2);},
  tkpull(ch,i,S,C,cf,cr,shZ,L){const k=L.ph==='prep'?smooth01(L.u):L.ph==='rec'?1-smooth01(L.u):1,pull=(Math.sin(ch.time*6)+1)*0.5*k;return V3(S.x+cf.x*(2+k*7-pull*3)-cr.x*i*k*1.4,S.y+cf.y*(2+k*7-pull*3)-cr.y*i*k*1.4,shZ-1+k*1.5);},
  tkpush(ch,i,S,C,cf,cr,shZ,L){if(L.ph==='charge'){const q=smooth01(Math.min(1,L.u*2));return V3(C.x+cf.x*(3-q)+cr.x*i*(1.8+q),C.y+cf.y*(3-q)+cr.y*i*(1.8+q),shZ-2+q);}
    const k=L.ph==='rec'?(L.u<0.3?smooth01(L.u/0.3):1-smooth01((L.u-0.3)/0.7)*0.6):1;return V3(S.x+cf.x*(2+k*8.5)-cr.x*i*k*1.6,S.y+cf.y*(2+k*8.5)-cr.y*i*k*1.6,shZ-1+k);},
  tkcrush(ch,i,S,C,cf,cr,shZ,L){if(i<0)return V3(C.x+cf.x*2.5-cr.x*2.4,C.y+cf.y*2.5-cr.y*2.4,shZ-5);const sh=Math.sin(ch.time*38)*0.25;return V3(S.x+cf.x*8.6+sh,S.y+cf.y*8.6,shZ+0.5+sh);},
  tkhurl(ch,i,S,C,cf,cr,shZ,L){if(i<0)return V3(C.x+cf.x*3-cr.x*2.2,C.y+cf.y*3-cr.y*2.2,shZ-4.5);if(L.ph==='charge'){const q=smooth01(Math.min(1,L.u*2));return V3(S.x-cf.x*q*2+cr.x*q*2.5,S.y-cf.y*q*2+cr.y*q*2.5,shZ+q*4);}
    const k=smooth01(Math.min(1,L.u*3));return V3(S.x+cf.x*(-1+k*10)+cr.x*(1-k)*2.5,S.y+cf.y*(-1+k*10)+cr.y*(1-k)*2.5,shZ+4-k*5);},
  tklift2(ch,i,S,C,cf,cr,shZ,L){const k=L.ph==='prep'?smooth01(L.u):L.ph==='rec'?1-smooth01(L.u)*0.5:1;return V3(S.x+cf.x*(2+k*4)+cr.x*i*k*1.5,S.y+cf.y*(2+k*4)+cr.y*i*k*1.5,shZ-4+k*10);},
  flail(ch,i,S,C,cf,cr,shZ,L){const w=ch.time*9+i*2;return V3(S.x+cr.x*i*(3+Math.sin(w)*2)+cf.x*Math.cos(w*0.7)*2,S.y+cr.y*i*(3+Math.sin(w)*2)+cf.y*Math.cos(w*0.7)*2,shZ+2+Math.sin(w*1.3)*3);},
});
const _hs11=Character.prototype.handSpreadFor;Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper,n=U&&U.name;if(n==='tkcrush')return[0.5,0.05];if(n==='tkhold')return[0.6,1];if(n==='flail')return[1,1];return _hs11.call(this);};
const _mhe11=miraHandEnergy;miraHandEnergy=function(o){const E=_mhe11(o),T=o.abilities&&o.abilities.tk;if(T&&T.grip.length){E.R=Math.max(E.R,0.7);if(T.grip.length>1)E.L=Math.max(E.L,0.6);}return E;};

// 8G.6 Visual: aura no alvo, filamentos até a mão, partículas orbitais, anel no chão, congelamento, prisão, precisão, altitude e forças
function drawTK(c,g,t,lw){const M=g.abilities,T=M&&M.tk,o=M&&M.o,cs=g.combat,TR=g.training;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  if(T){const h=handSocket(o,1),h2=handSocket(o,-1);
    T.grip.forEach((en,idx)=>{const e=en.e,z=e.z||0,hh=e.combat?24:(e.h||8),sx=e.x,sy=e.y-z-hh*0.5,sz=e.combat?14:Math.max(6,(e.r||Math.max(e.hw||4,e.hd||4))+3),fr=en.mode==='freeze';
      c.globalAlpha=fr?0.5:0.4;c.drawImage(glowSprite(fr?'255,120,140':'255,40,60'),sx-sz*1.6,sy-sz*1.6,sz*3.2,sz*3.2);c.globalAlpha=1;
      c.strokeStyle=`rgba(255,80,100,${0.35+0.2*Math.sin(t*5+idx)})`;c.lineWidth=lw*1.2;ell(c,e.x,e.y,sz*0.9,sz*0.55);c.stroke();
      if(fr){c.strokeStyle='rgba(255,170,180,.7)';c.lineWidth=0.6;for(let k=0;k<3;k++){const yy=sy+(k-1)*hh*0.3;c.beginPath();c.ellipse(sx,yy,sz*0.8,sz*0.25,0,0,TAU);c.stroke();}}
      else if(en.mode!=='orbit'){const hs=idx%2&&T.grip.length>1?h2:h;for(let j=0;j<3;j++){const dx=sx-hs.x,dy=sy-hs.sy,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w1=Math.sin(t*6+j*2+idx)*(3+j*1.5),w2=Math.sin(t*8+j*3)*(2+j);
        c.strokeStyle=j?`rgba(255,${70+j*30},95,${0.45-j*0.1})`:'rgba(255,215,215,.7)';c.lineWidth=j?1.2-j*0.25:0.6;c.beginPath();c.moveTo(hs.x,hs.sy);c.bezierCurveTo(hs.x+dx*0.33+nx*w1,hs.sy+dy*0.33+ny*w1,hs.x+dx*0.66+nx*w2,hs.sy+dy*0.66+ny*w2,sx,sy);c.stroke();}}
      c.fillStyle='rgba(255,170,180,.9)';for(let k=0;k<3;k++){const a=t*3+k*TAU/3+idx,px=sx+Math.cos(a)*sz,py=sy+Math.sin(a)*sz*0.45;c.beginPath();c.arc(px,py,0.7,0,TAU);c.fill();}});
    for(const Th of T.thrown)if(Th.energized&&!Th.boom){const e=Th.e,s=12;c.globalAlpha=0.6;c.drawImage(glowSprite('255,40,60'),e.x-s,e.y-(e.z||0)-6-s,s*2,s*2);c.globalAlpha=1;}
    for(const B of T.binds){const e=B.e,u=fract(t*1.5);for(let k=0;k<2;k++){const rr=(e.radius||6)+4-(fract(u+k/2))*4;c.strokeStyle=`rgba(255,90,110,${0.7})`;c.lineWidth=lw*1.6;ell(c,e.x,e.y,rr,rr*0.6);c.stroke();}}
    for(const r of M.runs)if(r.id==='mira_tk_esmagamento'&&r.e&&r.k){const e=r.e,cc=e.isStatic?ctrOf(e):e,R=(e.combat?14:Math.max(8,(e.r||Math.max(e.hw||4,e.hd||4))+4))*(1.6-r.k*0.6);
      for(let k=0;k<3;k++){const rr=R*(1-(fract(t*2+k/3))*0.5);c.strokeStyle=`rgba(255,80,100,${0.3+r.k*0.5})`;c.lineWidth=lw*(1+r.k*2);ell(c,cc.x,cc.y-(e.z||0)-6,rr,rr*0.7);c.stroke();}}
    if(T.precision&&T.grip.length){c.globalCompositeOperation='source-over';c.setLineDash([3*lw,3*lw]);c.strokeStyle='rgba(255,230,200,.8)';c.lineWidth=lw;for(const en of T.grip){const e=en.e;ell(c,e.x,e.y,12,7);c.stroke();}c.setLineDash([]);}}
  c.restore();
  if(TR&&TR.showAlt){c.save();c.font=`${Math.max(7,9*lw*2)}px "Segoe UI",system-ui,sans-serif`;c.fillStyle='#ffe9b0';c.strokeStyle='rgba(255,230,160,.7)';c.lineWidth=lw;c.setLineDash([2*lw,2*lw]);
    const L=cs.allActors().filter(a=>(a.z||0)>0.5).concat(g.physics.bodies.filter(b=>b.z>0.5));for(const e of L.slice(0,40)){c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x,e.y-e.z);c.stroke();c.fillText(`z ${e.z.toFixed(0)}`,e.x+4,e.y-e.z-2);}c.setLineDash([]);c.restore();}
  if(TR&&TR.showForces){c.save();c.lineWidth=lw*1.3;const v=g.renderer&&g.camera;const arr=(x,y,vx,vy,col)=>{const l=Math.hypot(vx,vy);if(l<15)return;const k=Math.min(40,l*0.12)/l,ex=x+vx*k,ey=y+vy*k*0.6;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();const a=Math.atan2(ey-y,ex-x);c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-Math.cos(a-0.4)*4,ey-Math.sin(a-0.4)*4);c.moveTo(ex,ey);c.lineTo(ex-Math.cos(a+0.4)*4,ey-Math.sin(a+0.4)*4);c.stroke();};
    const p=g.player;for(const b of g.physics.bodies){if(Math.abs(b.x-p.x)>300||Math.abs(b.y-p.y)>220)continue;arr(b.x,b.y-b.z,b.vx,b.vy,'rgba(120,220,255,.9)');}
    for(const a of cs.allActors()){if(Math.abs(a.x-p.x)>300||Math.abs(a.y-p.y)>220||!a.kv)continue;arr(a.x,a.y-(a.z||0)-10,a.kv.x+(a.vx||0),a.kv.y+(a.vy||0),'rgba(255,200,120,.9)');}c.restore();}}
Object.assign(ZONE_DRAW,{tkstorm(c,z,t,lw){const k=z.k??1,R=z.r;c.save();c.globalCompositeOperation='lighter';for(let j=0;j<4;j++){const rr=R*(0.35+j*0.2),a0=z.spin*(1+j*0.3);c.strokeStyle=`rgba(255,${90+j*30},${110+j*20},${0.35*k})`;c.lineWidth=lw*(2-j*0.3);c.beginPath();c.ellipse(z.x,z.y-j*3,rr,rr*0.6,0,a0,a0+4.2);c.stroke();}
  c.strokeStyle=`rgba(255,255,255,${0.12*k})`;c.lineWidth=3;ell(c,z.x,z.y,R*(0.9+0.05*Math.sin(t*6)),R*0.55);c.stroke();c.restore();}});
const _abDraw11=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw11.call(this,c,g,v,cam,t);drawTK(c,g,t,1/cam.zoom);};

// 8G.7 Ícones, sons, conjuntos e painel de testes
Object.assign(ICON_COLORS,{mira_telecinese:'#ff6a7e',mira_tk_levitacao:'#ff8a96',mira_tk_atracao:'#ff6a7e',mira_tk_repulsao:'#ff6a7e',mira_tk_arremesso:'#ff4a5e',mira_tk_imobilizacao:'#ff9aa8',mira_tk_esmagamento:'#ff4a5e',mira_tk_desarme:'#ffb0b8',mira_tk_coletiva:'#ff6a7e',mira_tk_orbita:'#ff7a88',mira_tk_turbilhao:'#ff5a6a'});
const tkIcon=(fn)=>function(c,s,col){c.strokeStyle=col;c.fillStyle=col;c.lineCap='round';c.lineWidth=s*0.04;fn(c,s,col);};
const tkHand=(c,s,x,y)=>{c.beginPath();c.arc(s*x,s*y,s*0.07,0,TAU);c.fill();for(let k=0;k<4;k++){c.beginPath();c.moveTo(s*(x-0.05+k*0.035),s*(y-0.05));c.lineTo(s*(x-0.06+k*0.04),s*(y-0.15));c.stroke();}};
const tkBox=(c,s,x,y,w)=>{c.strokeRect(s*(x-w/2),s*(y-w/2),s*w,s*w);};
Object.assign(ICON_DRAW,{
  mira_telecinese:tkIcon((c,s)=>{tkHand(c,s,0.3,0.78);tkBox(c,s,0.66,0.34,0.22);c.globalAlpha=0.6;c.beginPath();c.moveTo(s*0.34,s*0.62);c.quadraticCurveTo(s*0.4,s*0.4,s*0.56,s*0.4);c.stroke();c.globalAlpha=1;}),
  mira_tk_levitacao:tkIcon((c,s)=>{tkBox(c,s,0.5,0.36,0.24);c.globalAlpha=0.6;for(let k=0;k<3;k++){c.beginPath();c.moveTo(s*(0.38+k*0.12),s*0.58);c.lineTo(s*(0.38+k*0.12),s*0.72);c.stroke();}c.beginPath();c.ellipse(s*0.5,s*0.84,s*0.2,s*0.05,0,0,TAU);c.stroke();}),
  mira_tk_atracao:tkIcon((c,s)=>{tkHand(c,s,0.22,0.6);for(let k=0;k<3;k++){c.globalAlpha=1-k*0.25;c.beginPath();c.arc(s*0.75,s*0.5,s*(0.08+k*0.08),Math.PI*0.6,Math.PI*1.4);c.stroke();}c.globalAlpha=1;}),
  mira_tk_repulsao:tkIcon((c,s)=>{tkHand(c,s,0.22,0.6);for(let k=0;k<3;k++){c.globalAlpha=1-k*0.25;c.beginPath();c.arc(s*0.3,s*0.5,s*(0.22+k*0.13),-0.6,0.6);c.stroke();}c.globalAlpha=1;}),
  mira_tk_arremesso:tkIcon((c,s)=>{tkBox(c,s,0.7,0.32,0.2);c.setLineDash([s*0.05,s*0.04]);c.beginPath();c.moveTo(s*0.18,s*0.78);c.quadraticCurveTo(s*0.3,s*0.3,s*0.58,s*0.34);c.stroke();c.setLineDash([]);}),
  mira_tk_imobilizacao:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.4,s*0.1,0,TAU);c.fill();c.fillRect(s*0.46,s*0.5,s*0.08,s*0.24);for(let k=0;k<3;k++){c.beginPath();c.ellipse(s*0.5,s*(0.42+k*0.15),s*0.26,s*0.06,0,0,TAU);c.stroke();}}),
  mira_tk_esmagamento:tkIcon((c,s)=>{c.fillRect(s*0.32,s*0.52,s*0.36,s*0.14);c.beginPath();c.moveTo(s*0.2,s*0.3);c.lineTo(s*0.32,s*0.46);c.moveTo(s*0.8,s*0.3);c.lineTo(s*0.68,s*0.46);c.moveTo(s*0.5,s*0.18);c.lineTo(s*0.5,s*0.44);c.stroke();}),
  mira_tk_desarme:tkIcon((c,s)=>{c.fillRect(s*0.52,s*0.26,s*0.28,s*0.08);c.fillRect(s*0.58,s*0.3,s*0.06,s*0.12);tkHand(c,s,0.28,0.72);c.globalAlpha=0.6;c.beginPath();c.moveTo(s*0.32,s*0.58);c.quadraticCurveTo(s*0.36,s*0.36,s*0.5,s*0.32);c.stroke();c.globalAlpha=1;}),
  mira_tk_coletiva:tkIcon((c,s)=>{for(const[x,y]of[[0.3,0.4],[0.52,0.28],[0.72,0.42],[0.46,0.52]])tkBox(c,s,x,y,0.14);c.beginPath();c.ellipse(s*0.5,s*0.8,s*0.32,s*0.07,0,0,TAU);c.stroke();}),
  mira_tk_orbita:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.55,s*0.34,s*0.16,0,0,TAU);c.stroke();c.beginPath();c.arc(s*0.5,s*0.5,s*0.08,0,TAU);c.fill();for(const[x,y]of[[0.18,0.55],[0.78,0.48],[0.55,0.7]])tkBox(c,s,x,y,0.1);}),
  mira_tk_turbilhao:tkIcon((c,s)=>{for(let k=0;k<3;k++){c.globalAlpha=1-k*0.25;c.beginPath();c.ellipse(s*0.5,s*(0.62-k*0.12),s*(0.32-k*0.07),s*(0.1-k*0.02),0,0.3,5.8);c.stroke();}c.globalAlpha=1;tkBox(c,s,0.7,0.3,0.1);tkBox(c,s,0.28,0.42,0.08);}),
});
Object.assign(SFX,{
  tkGrab:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:140,f1:260,dur:0.3,g:0.12*g,a:0.03});S.hiss(o,t,{dur:0.25,g:0.05*g,type:'bandpass',f:700,f1:1400,q:2});},
  tkThrow:(S,o,t,g)=>{S.hiss(o,t,{dur:0.22,g:0.12*g,type:'bandpass',f:500,f1:2200,q:1});S.tone(o,t,{f0:200,f1:90,dur:0.18,g:0.08*g});},
  tkPull:(S,o,t,g)=>S.hiss(o,t,{dur:0.12,g:0.04*g,type:'bandpass',f:1600,f1:600,q:1.5}),
  tkPush:(S,o,t,g)=>{S.tone(o,t,{f0:110,f1:45,dur:0.35,g:0.3*g});S.hiss(o,t,{dur:0.3,g:0.12*g,f:1200,f1:250});},
  tkCrush:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:60+Math.random()*30,f1:40,dur:0.2,g:0.07*g,lp:400});S.hiss(o,t,{dur:0.12,g:0.05*g,type:'bandpass',f:2200+Math.random()*800,q:4});},
  tkBind:(S,o,t,g)=>S.tone(o,t,{type:'triangle',f0:330,f1:220,dur:0.3,g:0.07*g}),
  tkDisarm:(S,o,t,g)=>{S.tone(o,t,{type:'square',f0:1200,f1:500,dur:0.1,g:0.05*g,lp:2500});S.hiss(o,t,{dur:0.1,g:0.06*g,type:'highpass',f:3000});},
  tkStorm:(S,o,t,g)=>S.hiss(o,t,{dur:1,g:0.1*g,type:'bandpass',f:400,f1:1200,q:0.8,a:0.2}),
});
CHARACTER_DEFS.mira.telecinese=true;
{const A=CHARACTER_DEFS.mira.abilities,TK=['mira_tk_levitacao','mira_tk_atracao','mira_tk_repulsao','mira_tk_arremesso','mira_tk_imobilizacao','mira_tk_esmagamento','mira_tk_desarme','mira_tk_coletiva','mira_tk_orbita','mira_tk_turbilhao'];
  A.disponiveis=A.disponiveis.concat(['mira_telecinese'],TK);A.sets[3]=TK;A.setNames[3]='Telecinese';}
const TK_IDS=()=>Object.keys(ABILITY_DEFS).filter(k=>k==='mira_telecinese'||k.startsWith('mira_tk_'));
function initTraining11(g){const $=id=>document.getElementById(id),T=g.training;T.tkForce=1;T.tkRange=1;T.showAlt=false;T.showForces=false;
  $('selTkLv').innerHTML=TK_LEVELS.map((L,i)=>`<option value="${i+1}">${i+1} · ${DOMINIO_NIVEIS[i]} (${L.label})</option>`).join('');
  $('btnTkLv').onclick=()=>{const M=g.abilities,L=+$('selTkLv').value;if(!M.tk){g.hud.toast('Telecinese','Disponível para a Mira.');return;}for(const id of TK_IDS())M.setLevel(id,L);g.fillDom&&g.fillDom();g.save();const lv=TK_LEVELS[L-1];g.hud.toast('Domínio telecinético',`Nível ${L} (${lv.label}): até ${lv.mass} kg, ${lv.n} alvo(s), alcance ${lv.range}.`);};
  $('rngTkF').oninput=e=>{T.tkForce=+e.target.value;$('rngTkFV').textContent=T.tkForce.toFixed(2);};$('rngTkR').oninput=e=>{T.tkRange=+e.target.value;$('rngTkRV').textContent=T.tkRange.toFixed(2);};
  $('chkAlt').onchange=e=>{T.showAlt=e.target.checked;};$('chkForces').onchange=e=>{T.showForces=e.target.checked;};
  for(const b of document.querySelectorAll('[data-tkspawn]'))b.onclick=()=>{const p=g.player,a=p.facing,k=b.dataset.tkspawn,x=p.x+Math.cos(a)*45,y=p.y+Math.sin(a)*45;
    if(k==='vehicle'){const v=tkVehicleBody(g,x,y);g.hud.toast('Veículo de teste',v?`${Math.round(v.mass)} kg à frente da personagem.`:'Nenhum modelo de veículo encontrado.');return;}if(k==='npc'){document.getElementById('btnNpcAdd').click();return;}
    const f=g.world.findFree(x,y,8),e=g.objects.spawn(k,f.x,f.y,{sleeping:false});g.hud.toast('Objeto de teste',`${e.name}: ${e.mass} kg.`);};}
