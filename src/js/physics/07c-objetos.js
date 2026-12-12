/* ---------- 7C. OBJETOS, ESTADOS, DESTRUIÇÃO, SELEÇÃO E RESTAURAÇÃO ---------- */
const OBJECT_STATES={
  intacto:{label:'Intacto',impl:true},danificado:{label:'Danificado',impl:true},quebrado:{label:'Quebrado',impl:true},destruido:{label:'Destruído',impl:true},
  // reservados: dependem de poderes ou sistemas futuros (sem efeitos falsos nesta etapa)
  suspenso:{label:'Suspenso',impl:false},imobilizado:{label:'Imobilizado',impl:false},transformado:{label:'Transformado',impl:false},restaurado:{label:'Restaurado',impl:false},
  energizado:{label:'Energizado',impl:false},congelado:{label:'Congelado',impl:false},emCombustao:{label:'Em combustão',impl:false},
};
class ObjectSystem{
  constructor(game){this.g=game;this.reg=new Map();this.fragments=[];this.debris=[];this.maxFrag=90;this.stats={damaged:0,destroyed:0};}
  register(e){if(!e.props||this.reg.has(e.id))return e;if(e.integrityMax==null){e.integrityMax=e.props.integrityMax;e.integrity=e.integrityMax;e.state='intacto';}
    this.reg.set(e.id,{e,orig:{x:e.x,y:e.y,z:e.z||0,angle:e.angle||0,open:e.open}});return e;}
  spawn(key,x,y,o={}){const A=ARCHETYPES[key];
    const b=new PhysicsBody({kind:key,arch:key,name:A.name,paint:A.paint,shape:A.shape,x,y,z:o.z||0,hw:A.hw,hd:A.hd,r:A.r,h:A.h,mass:A.mass,material:A.material,category:A.category,integrity:A.integrity,
      friction:A.friction,staticFriction:A.staticFriction,restitution:A.restitution,roll:A.roll,angFriction:A.angFriction,pickable:A.pickable,angle:o.angle||0,colors:o.colors,sleeping:o.sleeping!==false,
      inspect:{k:`Objeto ${A.category} · ${MATERIALS[A.material].label}`,t:o.name||A.name,d:A.desc}});
    this.g.physics.add(b);return this.register(b);}
  thresholds(mat){const M=MATERIALS[mat]||MATERIALS.concreto;return{T:lerp(230,45,M.fragility),D:(0.15+M.fragility*1.6)*(1-0.8*M.elasticity)};}
  onImpact(e,dv,other){if(!e||!e.props||!e.props.destructible||e.state==='destruido'||e.kind==='building')return;const{T,D}=this.thresholds(e.props.material);if(dv<=T)return;this.damage(e,(dv-T)*D,other);}
  onStaticHit(o,body,j){if(!o.props||o.kind==='building')return;this.onImpact(o,j/Math.max(o.props.mass||1,1)*1.2,body);}
  damage(e,amt){if(!e.props.destructible||e.state==='destruido'||amt<=0)return;this.register(e);
    e.integrity=Math.max(0,e.integrity-amt);e.props.integrity=Math.round(e.integrity);const r=e.integrity/e.integrityMax;
    const ns=r<=0?'destruido':r<0.35?'quebrado':r<0.75?'danificado':'intacto';if(ns!==e.state)this.setState(e,ns);}
  setState(e,s){const prev=e.state;e.state=s;e.props.state=s;if(s==='danificado'&&prev==='intacto')this.stats.damaged++;
    if(s==='destruido')this.destroy(e);else if(e.isStatic)this.staticVisual(e);this.g.bus.emit('object:state',{e,state:s,prev});}
  staticVisual(e){if(!e.sprite&&!e._origSprite)return;if(!e._origSprite)e._origSprite=e.sprite;if(e.state==='intacto'){e.sprite=e._origSprite;return;}
    const o=e._origSprite,cv=makeCanvas(o.canvas.width,o.canvas.height),c=cv.getContext('2d');c.drawImage(o.canvas,0,0);c.globalCompositeOperation='source-atop';
    c.fillStyle=e.state==='quebrado'?'rgba(30,20,15,.32)':'rgba(30,20,15,.15)';c.fillRect(0,0,cv.width,cv.height);
    const rng=new RNG(e.id*13),n=e.state==='quebrado'?7:3;c.strokeStyle='rgba(15,10,8,.85)';c.lineWidth=SPR;
    for(let i=0;i<n;i++){let x=rng.range(0.2,0.8)*cv.width,y=rng.range(0.2,0.8)*cv.height;c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++){x+=rng.range(-8,8)*SPR;y+=rng.range(-8,8)*SPR;c.lineTo(x,y);}c.stroke();}
    e.sprite={canvas:cv,w:o.w,h:o.h};}
  burst(x,y,z,mat,n,size){const cols=(MATERIALS[mat]||MATERIALS.concreto).debris||['#8a8476','#6f6a5c'],r=new RNG((x*13+y*7)|0);
    for(let i=0;i<n;i++){if(this.fragments.length>=this.maxFrag)this.fragments.shift();const a=r.next()*TAU,s=r.range(30,110);
      this.fragments.push({x,y,z:z+r.range(1,size),vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.8,vz:r.range(60,200),s:r.range(0.8,2.2)*(size>8?1.4:1),col:r.pick(cols),life:r.range(1.8,3),rot:r.next()*TAU,vr:r.range(-12,12)});}}
  destroy(e){const W=this.g.world,size=Math.max(e.h||4,(e.r||e.hw||(e.fp?e.fp.w/2:4)));
    this.burst(e.x,e.y,e.z||0,e.props.material,Math.round(clamp(size*1.2,6,16)),size);
    if(e instanceof PhysicsBody){if(this.g.player.carrying===e)this.g.player.carrying=null;this.g.physics.remove(e);}
    else if(!e._removed){W.renderHash.remove(e,e.bounds);if(e.collider)W.colHash.remove(e,colAABB(e.collider));e._removed=true;}
    this.debris.push({id:e.id,x:e.x,y:e.y,r:clamp(size*1.3,5,18),cols:(MATERIALS[e.props.material]||MATERIALS.concreto).debris||['#777'],seed:e.id});this.stats.destroyed++;}
  restore(e){const rec=this.reg.get(e.id);if(!rec)return;const o=rec.orig,W=this.g.world;
    if(e instanceof PhysicsBody){if(this.g.player.carrying===e){this.g.player.carrying=null;}e.carried=false;this.g.physics.add(e);e.x=e.px=o.x;e.y=e.py=o.y;e.z=e.pz=o.z;e.angle=e.pa=o.angle;e.vx=e.vy=e.vz=e.av=0;e.sleeping=true;}
    else{if(e._removed){W.renderHash.insert(e,e.bounds);if(e.collider)W.colHash.insert(e,colAABB(e.collider));e._removed=false;}if(e.setOpen&&e.open!==o.open)e.setOpen(o.open,true);}
    e.integrity=e.integrityMax;e.state='intacto';e.props.state='intacto';e.props.integrity=Math.round(e.integrityMax);if(e.isStatic)this.staticVisual(e);
    this.debris=this.debris.filter(d=>d.id!==e.id);}
  restoreAll(){let n=0;for(const{e}of this.reg.values()){if(this.isModified(e))n++;this.restore(e);}this.fragments.length=0;return n;}
  restoreRegion(rect){let n=0;for(const{e,orig}of this.reg.values())if(inRect(rect,orig.x,orig.y)){if(this.isModified(e))n++;this.restore(e);}return n;}
  isModified(e){const rec=this.reg.get(e.id);if(!rec)return false;const o=rec.orig;return e.state!=='intacto'||Math.hypot((e.x||0)-o.x,(e.y||0)-o.y)>2||Math.abs((e.z||0)-o.z)>2||(e.open!==o.open);}
  modifiedCount(){let n=0;for(const{e}of this.reg.values())if(this.isModified(e))n++;return n;}
  update(dt){const G=PHYS.gravity;for(let i=this.fragments.length-1;i>=0;i--){const f=this.fragments[i];f.vz-=G*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.rot+=f.vr*dt;
    if(f.z<0){f.z=0;f.vz=-f.vz*0.3;f.vx*=0.55;f.vy*=0.55;f.vr*=0.5;if(Math.abs(f.vz)<20)f.vz=0;}f.life-=dt;if(f.life<=0)this.fragments.splice(i,1);}}
  drawGround(c,v){for(const d of this.debris){if(!inRect(expand(v,30),d.x,d.y))continue;const r=new RNG(d.seed);for(let i=0;i<14;i++){const a=r.next()*TAU,rr=Math.sqrt(r.next())*d.r;c.fillStyle=r.pick(d.cols);c.globalAlpha=0.8;c.fillRect(d.x+Math.cos(a)*rr,d.y+Math.sin(a)*rr*0.7,r.range(1,2.4),r.range(0.8,1.8));}c.globalAlpha=1;}}
  drawFragments(c,v){for(const f of this.fragments){if(!inRect(expand(v,20),f.x,f.y))continue;const a=Math.min(1,f.life*1.5);c.globalAlpha=a*0.3;c.fillStyle='#000';c.fillRect(f.x-f.s*0.5+1,f.y-f.s*0.3,f.s,f.s*0.6);
    c.globalAlpha=a;c.save();c.translate(f.x,f.y-f.z);c.rotate(f.rot);c.fillStyle=f.col;c.fillRect(-f.s/2,-f.s/2,f.s,f.s*0.8);c.restore();}c.globalAlpha=1;}
}
// Portão simples: abre e fecha, trocando a área de colisão entre as posições fechada e aberta
class Gate extends WorldObject{
  constructor(o){
    const L=o.len,th=3,closed=o.axis==='h'?{x:o.x,y:o.y,w:L,h:th}:{x:o.x,y:o.y,w:th,h:L},open=o.axis==='h'?{x:o.x,y:o.y+(o.swing>0?0:-L+th),w:th,h:L}:{x:o.x+(o.swing>0?0:-L+th),y:o.y,w:L,h:th};
    super({kind:'gate',rect:closed,h:24,shadow:'none',name:o.name||'Portão',material:'metal',mass:90,mobility:'fixo',integrity:600,inspect:{k:'Interação · Porta',t:o.name||'Portão',d:'Portão metálico simples. Pode ser aberto e fechado.'}});
    Object.assign(this,{hx:o.x,hy:o.y,len:L,axis:o.axis,swing:o.swing,closedRect:closed,openRect:open,open:false,ang:0,lastT:0});
    const u=expand({x:Math.min(closed.x,open.x),y:Math.min(closed.y,open.y),w:Math.max(closed.x+closed.w,open.x+open.w)-Math.min(closed.x,open.x),h:Math.max(closed.y+closed.h,open.y+open.h)-Math.min(closed.y,open.y)},4);
    this.bounds={x:u.x,y:u.y-26,w:u.w,h:u.h+26};this.sortY=Math.max(closed.y+closed.h,open.y+open.h);
  }
  setOpen(v,force){const W=this.world;if(!W)return'';const rect=v?this.openRect:this.closedRect;
    if(!force){const g=this.game;if(circleVs(g.player.x,g.player.y,g.player.radius,{type:'rect',...rect}))return'Saia da frente para mover o portão.';for(const b of g.physics.bodies)if(!b.carried&&shapeVs(shapeOf({type:'rect',...rect}),b.shape))return'Há um objeto bloqueando o portão.';
      if(g.npcBlock&&g.npcBlock(rect))return'Há alguém no caminho do portão.';}
    W.colHash.remove(this,colAABB(this.collider));this.collider={type:'rect',...rect,top:24};this.fp=rect;W.colHash.insert(this,colAABB(this.collider));this.open=v;return v?'Portão aberto.':'Portão fechado.';}
  get action(){return{label:this.open?'Fechar':'Abrir',run:()=>this.setOpen(!this.open)};}
  draw(c,t){const dt=Math.min(0.1,Math.max(0,t-this.lastT));this.lastT=t;this.ang=damp(this.ang,this.open?1:0,10,dt);
    const base=this.axis==='h'?0:Math.PI/2,a=base+this.swing*this.ang*Math.PI/2*(this.axis==='h'?1:-1),tx=this.hx+Math.cos(a)*this.len,ty=this.hy+Math.sin(a)*this.len,H=24;
    c.fillStyle='rgba(120,128,136,.35)';c.beginPath();c.moveTo(this.hx,this.hy);c.lineTo(tx,ty);c.lineTo(tx,ty-H);c.lineTo(this.hx,this.hy-H);c.closePath();c.fill();
    c.strokeStyle='rgba(210,215,220,.55)';c.lineWidth=0.6;c.beginPath();for(let k=0;k<=1.001;k+=0.1){const x=lerp(this.hx,tx,k),y=lerp(this.hy,ty,k);c.moveTo(x,y);c.lineTo(x,y-H);}c.stroke();
    c.strokeStyle='#4f565d';c.lineWidth=1.6;c.beginPath();c.moveTo(this.hx,this.hy-H);c.lineTo(tx,ty-H);c.moveTo(this.hx,this.hy-2);c.lineTo(tx,ty-2);c.moveTo(tx,ty);c.lineTo(tx,ty-H);c.stroke();
    c.fillStyle='#3a3f46';c.fillRect(this.hx-1.5,this.hy-H-3,3,H+3);if(this.state!=='intacto'){c.strokeStyle='rgba(20,15,10,.6)';c.lineWidth=0.8;c.beginPath();c.moveTo(lerp(this.hx,tx,0.3),lerp(this.hy,ty,0.3)-H*0.8);c.lineTo(lerp(this.hx,tx,0.5),lerp(this.hy,ty,0.5)-H*0.3);c.stroke();}}
}
// Seleção pelo cursor: preparada para seleção múltipla, por área e filtros (material, massa, distância, altura)
class Selection{
  constructor(game){this.g=game;this.hover=null;this.selected=new Set();this._q=[];}
  valid(e){return e&&e.props&&!e._removed&&e.state!=='destruido'&&e.kind!=='building'&&e.kind!=='water'&&!e.carried;}
  pickRect(e){if(e.pickRect)return e.pickRect();if(e.fp)return{x:e.fp.x,y:e.fp.y-(e.h||0),w:e.fp.w,h:e.fp.h+(e.h||0)};const r=Math.max(e.r||3,3);return{x:e.x-r,y:e.y-r-(e.h||0),w:r*2,h:r*2+(e.h||0)};}
  candidates(area){const q=this._q;q.length=0;this.g.world.renderHash.query(expand(area,40),q);for(const b of this.g.world.dynamic)if(b!==this.g.player&&overlap(expand(area,60),b.bounds||area))q.push(b);return q;}
  at(x,y,filter){let best=null;for(const e of this.candidates({x,y,w:1,h:1})){if(!this.valid(e)||(filter&&!this.match(e,filter)))continue;const r=this.pickRect(e);if(inRect(r,x,y)&&(!best||e.sortY>best.sortY))best=e;}return best;}
  inArea(rect,filter){return this.candidates(rect).filter(e=>this.valid(e)&&overlap(this.pickRect(e),rect)&&(!filter||this.match(e,filter)));}
  match(e,f){const P=e.props,pl=this.g.player;if(f.material&&P.material!==f.material)return false;if(f.minMass!=null&&P.mass<f.minMass)return false;if(f.maxMass!=null&&P.mass>f.maxMass)return false;
    if(f.maxDist!=null&&Math.hypot(e.x-pl.x,e.y-pl.y)>f.maxDist)return false;if(f.category&&P.category!==f.category)return false;if(f.zMin!=null&&(e.z||0)<f.zMin)return false;if(f.zMax!=null&&(e.z||0)>f.zMax)return false;return true;}
  select(e,additive){if(!additive)this.selected.clear();if(this.valid(e))this.selected.add(e);}
  clear(){this.selected.clear();}
  update(){const g=this.g;this.hover=g.state==='playing'&&g.input.mouse.inside?this.at(g.mouseWorld.x,g.mouseWorld.y):null;}
}
// Área de testes físicos (reaproveita os arquétipos): caixas leves e pesadas, barris, metálicos, bolas, sensor e barreira cinemática
function buildPhysicsTestArea(game,R){
  const P=game.physics,O=game.objects,W=game.world,rng=new RNG(4242);
  for(let i=0;i<5;i++)O.spawn('testCrate',R.x+30+i*22,R.y+40,{sleeping:false});
  O.spawn('heavyCrate',R.x+R.w-50,R.y+44,{sleeping:false});O.spawn('heavyCrate',R.x+R.w-50,R.y+84,{sleeping:false});
  O.spawn('metalCrate',R.x+60,R.y+110,{sleeping:false});O.spawn('metalCrate',R.x+90,R.y+128,{sleeping:false});
  for(let i=0;i<4;i++)O.spawn('barrel',R.x+150+i*16,R.y+100+(i%2)*14,{sleeping:false,colors:{body:rng.pick(['#2c5aa0','#b3392b','#2e7d6b'])}});
  O.spawn('rubberBall',R.x+200,R.y+60,{sleeping:false,colors:{body:'#e0472f'}});O.spawn('rubberBall',R.x+215,R.y+150,{sleeping:false,colors:{body:'#3a8ad0'}});O.spawn('steelBall',R.x+240,R.y+120,{sleeping:false,colors:{body:'#9aa3ab'}});
  for(let i=0;i<3;i++)O.spawn('bottle',R.x+120+i*8,R.y+64,{sleeping:false,colors:{body:['#3f8a5a','#7a4a1f','#4a7aa0'][i]}});
  O.spawn('vase',R.x+150,R.y+64,{sleeping:false});O.spawn('cardboard',R.x+170,R.y+150,{sleeping:false});O.spawn('cone',R.x+60,R.y+170,{sleeping:false});
  const bar=P.add(new PhysicsBody({kind:'barrier',type:'kinematic',name:'Barreira móvel',paint:'barrier',shape:'box',x:R.x+R.w/2,y:R.y+R.h-26,z:0,hw:22,hd:4,h:12,mass:1e6,friction:0.5,restitution:0.1,material:'metal',category:'pesado',integrity:5000,
    inspect:{k:'Física · Cinemático',t:'Barreira móvel',d:'Movida por sistema, não por forças. Empurra objetos e o personagem.'}}));
  O.register(bar);bar.props.destructible=false;bar.running=true;
  bar.drive=(b,h,t)=>{if(!b.running){b.vx=0;return;}b.phase=(b.phase||0)+h*0.6;const x0=R.x+60,x1=R.x+R.w-60,target=lerp(x0,x1,0.5+0.5*Math.sin(b.phase));b.vx=(target-b.x)/Math.max(h,1e-3)*0.5;b.vy=0;};
  const plate={x:R.x+96,y:R.y+142,w:36,h:26};
  const ps=P.addSensor(new Sensor({name:'Placa de pressão',rect:plate}));
  W.groundFx.push({b:plate,draw:(c,t)=>{const on=ps.active;c.fillStyle=on?'rgba(80,220,140,.85)':'rgba(80,90,100,.9)';rrect(c,plate.x,plate.y,plate.w,plate.h,3);c.fill();c.strokeStyle=on?'#c8ffd8':'#2a2f35';c.lineWidth=1.5;c.stroke();
    c.fillStyle=on?'rgba(255,255,255,.7)':'rgba(255,255,255,.15)';c.font='bold 6px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(on?'ATIVA':'SENSOR',plate.x+plate.w/2,plate.y+plate.h/2+0.5);}});
  P.addSensor(new Sensor({name:'Área de testes físicos',rect:R,filter:o=>o===game.player,onEnter:()=>game.hud.toast('Área de testes físicos','Empurre, pegue (F) e solte objetos. Segure F para inspecionar.'),onExit:()=>{}}));
  game.testArea={R,barrier:bar,drop(){for(const b of P.bodies){if(b.type!=='dynamic'||b.carried||!inRect(R,b.x,b.y))continue;b.z=b.pz=rng.range(25,70);b.vx=b.vy=0;b.vz=0;b.av=rng.range(-2,2);b.sleeping=false;}}};
}
