/* ---------- 8N. MANIPULAÇÃO DA MATÉRIA (ETAPA 13A) ----------
   Sistema centralizado de alterações da realidade (RealityLog): cada mudança registra estado original e modificado, origem, área,
   duração, intensidade, dependência mágica, reversibilidade, consequências físicas, visuais e comportamentais, e sabe se desfazer.
   Habilidades: Transmutação, Criação de Matéria, Desmaterialização, Duplicação Material, Remodelação, Alteração de Propriedades,
   Restauração Material e Transformação Biológica (limitada). Todas alteram propriedades reais (massa, material, colisão, dimensões). */

// 8N.1 Materiais extras e categoria
MATERIALS.cristal=MATERIALS.cristal||{label:'Cristal',res:160,density:2600,fragility:0.65,flammability:0,friction:0.3,elasticity:0.3,debris:['#bff0ff','#8fe3ff','#e8fbff']};
ABILITY_CATEGORIES.realidade={label:'Realidade',color:'#ff4a6a'};
ABILITY_SETS.push(...['Manipulação da matéria','Manipulação da realidade','Hex e controle territorial','Darkhold','Poderes dimensionais','Manifestações extraordinárias'].map((n,i)=>({id:'livre'+(11+i),nome:'Livre',slots:[null,null,null,null,null,null,null,null,null,null]})));

// 8N.2 Registro central de alterações da realidade
class RealityLog{
  constructor(g){this.g=g;this.list=[];this.seq=0;this.show=false;}
  add(o){const E=Object.assign({id:++this.seq,t:0,dur:Infinity,intensity:1,magic:true,reversible:true,persistent:true,source:'Mira Kastell'},o);this.list.push(E);if(this.list.length>120){const old=this.list.find(e=>!e.keep);if(old)this.list.splice(this.list.indexOf(old),1);}return E;}
  revert(E,why){if(!E||!this.list.includes(E))return false;this.list.splice(this.list.indexOf(E),1);try{if(E.revert)E.revert();}catch(err){console.warn('Reversão falhou',err);}this.g.combat.fx.burst('cWisps',E.area.x,E.area.y,8,{scale:0.6});return true;}
  undoLast(){const E=this.list.filter(e=>e.reversible).pop();return E?(this.revert(E),E):null;}
  revertAll(){const L=this.list.filter(e=>e.reversible).reverse();for(const E of L)this.revert(E);return L.length;}
  inArea(x,y,R){return this.list.filter(E=>Math.hypot(E.area.x-x,E.area.y-y)<R+(E.area.r||0));}
  update(dt){for(const E of this.list.slice()){E.t+=dt;if(E.t>=E.dur)this.revert(E,'tempo');}}
}
// estado físico de um corpo (para registrar e restaurar)
function bodySnap(b){return{kind:b.kind,name:b.name,paint:b.paint,colors:Object.assign({},b.colors),look:b.look?Object.assign({},b.look):null,shapeType:b.shapeType,hw:b.hw,hd:b.hd,r:b.r,h:b.h,mass:baseMass(b),type:b.type,material:b.material,
  restitution:b.restitution,friction:b.friction,integrityMax:b.integrityMax,integrity:b.integrity,fragility:b.props.fragility,gravMul:baseGrav(b),temp:b.props.temperature,scl:b._scl||1,state:b.state};}
// gravidade própria do objeto, sem os efeitos temporários de realidade, Hex ou ruptura: é ela que entra nos registros
function baseGrav(b){const g=window.SWP,RM=g&&g._realm,H=g&&g.abilities&&g.abilities.hexm&&g.abilities.hexm.hex,S=H&&H.inside&&H.inside.get(b);if(RM){const Z=RM.ruptures&&RM.ruptures.find(q=>q.bodies.has(b));if(Z)return Z.bodies.get(b).g0;if(RM.grav.has(b))return RM.grav.get(b);}return S&&S.g0!=null?S.g0:b._zg?1:b.gravMul??1;}
function baseMass(b){const g=window.SWP,RM=g&&g._realm,Z=RM&&RM.ruptures&&RM.ruptures.find(q=>q.bodies.has(b));return Z?Z.bodies.get(b).m0:b.mass;} // a ruptura deixa os objetos leves só enquanto dura
function bodyApply(b,S){b._rGrav=null;Object.assign(b,{kind:S.kind,name:S.name,paint:S.paint,colors:S.colors,look:S.look,shapeType:S.shapeType,hw:S.hw,hd:S.hd,r:S.r,h:S.h,material:S.material,restitution:S.restitution,friction:S.friction,staticFriction:S.friction*1.3,gravMul:S.gravMul,_scl:S.scl});
  bodyMass(b,S.mass,S.type);b.integrityMax=S.integrityMax;b.integrity=Math.min(S.integrity,S.integrityMax);b.state=S.state||'intacto';const P=b.props;P.material=S.material;P.integrityMax=S.integrityMax;P.integrity=b.integrity;P.fragility=S.fragility;P.temperature=S.temp;P.name=S.name;
  P.size=b.hw?{w:Math.round(b.hw*2),d:Math.round(b.hd*2),h:Math.round(b.h)}:{w:Math.round(b.r*2),d:Math.round(b.r*2),h:Math.round(b.h)};b._aabb=null;b.sleeping=false;}
// massa, inércia e mobilidade coerentes (valores limitados para não desestabilizar o motor físico)
function bodyMass(b,m,type){m=clamp(m,0.3,40000);b.mass=m;if(type)b.type=type;b.invMass=b.type==='dynamic'?1/m:0;const I=b.shapeType==='circle'?0.5*m*b.r*b.r:m*((2*b.hw)**2+(2*b.hd)**2)/12;b.inertia=Math.max(1e-3,I);b.invI=b.type==='dynamic'?1/b.inertia:0;
  b.props.mass=Math.round(m);b.props.mobility=b.type==='dynamic'?'movel':'fixo';b.props.tk=tkClass(m);b.pickable=b.type==='dynamic'&&m<=PHYS.carryMax;b.props.pickable=b.pickable;}
const MAT_LOOK={madeira:'wood',metal:'metal',pedra:'stone',cristal:'crystal',vegetacao:'bush',borracha:'rubber',vidro:'crystal',concreto:'stone',plastico:'rubber',papel:'wood',ceramica:'stone',alvenaria:'stone'};
const TRANSMUTE={
  cristal:{nome:'Cristal',mat:'cristal',style:'crystal',col:'#8fe3ff'},metal:{nome:'Metal',mat:'metal',style:'metal',col:'#9aa4ae'},madeira:{nome:'Madeira',mat:'madeira',style:'wood',col:'#a87a45'},
  pedra:{nome:'Pedra',mat:'pedra',style:'stone',col:'#8a8578'},ouro:{nome:'Ouro',mat:'metal',style:'gold',col:'#e6c050',dens:2.3},borracha:{nome:'Borracha',mat:'borracha',style:'rubber',col:'#e0472f'},
  flores:{nome:'Conjunto de flores',mat:'vegetacao',style:'flowers',col:'#5a8a3a',h:4,massMul:0.04},arbusto:{nome:'Vegetação (arbusto)',mat:'vegetacao',style:'bush',col:'#3f7a3a',h:10,massMul:0.08},
  particulas:{nome:'Partículas (desfaz o objeto)',dissolve:true}};
function realityTarget(g,e){if(!e||e.combat||e.kind==='building')return null;if(e instanceof PhysicsBody)return e;if(!e.props||!e.collider)return null;const C=e.collider,w=C.type==='rect'?Math.max(C.w,C.h):C.r*2;if(w>90)return null;return tkProxy(g,e);}

// 8N.3 Gerenciador de matéria (animações e efeitos contínuos: gravidade individual, temperatura, dissolução, reconstrução)
class Matter{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;if(!this.g.reality)this.g.reality=new RealityLog(this.g);this.R=this.g.reality;this.fx=[];this.dissolving=[];}
  log(kind,label,target,before,after,o={}){return this.R.add(Object.assign({kind,label,target,before,after,area:{x:target.x,y:target.y,r:Math.max(target.hw||0,target.hd||0,target.r||0)+4}},o));}
  morph(b,col){this.fx.push({b,t:0,dur:0.6,col:col||'255,70,95'});this.g.combat.fx.burst('cWisps',b.x,b.y,(b.z||0)+b.h*0.5,{scale:0.7});this.g.combat.sfx.play('charm',b,0.9);}
  transmute(b,key){const T=TRANSMUTE[key],before=bodySnap(b),M0=MATERIALS[b.material]||MATERIALS.madeira;if(T.dissolve)return this.dematerialize(b,'transmutação em partículas');
    const M1=MATERIALS[T.mat];let mass=b.mass*(M1.density/M0.density)*(T.dens||1)*(T.massMul||1);const h=T.h??b.h;b.h=h;b.material=T.mat;b.paint='transmut';b.look={style:T.style,col:T.col,seed:b.id%7};
    b.restitution=M1.elasticity;b.friction=M1.friction;b.staticFriction=M1.friction*1.3;bodyMass(b,mass);b.props.material=T.mat;b.integrityMax=b.props.integrityMax=Math.round(M1.res*Math.max(0.5,Math.min(3,(b.hw||b.r)/5)));b.integrity=b.props.integrity=b.integrityMax;b.props.fragility=M1.fragility;b.name=`${T.nome} (transmutado)`;b.props.name=b.name;b.state='intacto';b.sleeping=false;
    const after=bodySnap(b);this.morph(b);this.log('transmutacao',`Transmutação: ${before.name} → ${T.nome}`,b,before,after,{physical:`massa ${before.mass.toFixed(0)}→${b.mass.toFixed(0)} kg, material ${before.material}→${T.mat}`,visual:T.nome,revert:()=>{bodyApply(b,before);this.morph(b,'255,200,210');}});
    return b;}
  // matéria criada pela Mira: física e colisão reais; empurra quem estiver no lugar
  create(key,x,y){const g=this.g,C=CREATIONS[key];let b;if(C.arch)b=g.objects.spawn(C.arch,x,y,{sleeping:false});
    else{b=new PhysicsBody(Object.assign({kind:'criado_'+key,name:C.nome,paint:'transmut',x,y,z:0,sleeping:false,category:C.cat||'médio',inspect:{k:'Matéria criada',t:C.nome,d:'Materializado pela Magia do Caos.'}},C.body));b.look={style:C.style,col:C.col,seed:(Math.random()*7)|0};g.physics.add(b);g.objects.register(b);}
    b._created=true;for(const a of g.combat.allActors()){const r=(b.r||Math.max(b.hw,b.hd))+a.radius+1,d=Math.hypot(a.x-b.x,a.y-b.y);if(d<r){const n=d>0.1?norm(a.x-b.x,a.y-b.y):{x:1,y:0};a.x=b.x+n.x*r;a.y=b.y+n.y*r;}}
    this.morph(b);const E=this.log('criacao',`Criação: ${C.nome}`,b,null,bodySnap(b),{physical:`${b.mass.toFixed(0)} kg, colisão ativa`,revert:()=>{this.removeBody(b);}});return b;}
  removeBody(b){const g=this.g;g.physics.remove(b);g.objects.reg.delete(b.id);b._gone=true;}
  dematerialize(e,why){const g=this.g;if(e instanceof PhysicsBody){this.dissolving.push({e,t:0,dur:0.9,kind:'body'});}else{this.dissolving.push({e,t:0,dur:0.9,kind:'static'});}
    g.combat.sfx.play('dispel',e,0.8);return true;}
  finishDissolve(D){const g=this.g,e=D.e,W=g.world;if(D.kind==='body'){const snap=bodySnap(e),pos={x:e.x,y:e.y,z:e.z,angle:e.angle};this.removeBody(e);
      this.log('desmaterializacao',`Desmaterialização: ${e.name}`,{x:pos.x,y:pos.y,r:6},snap,null,{revert:()=>{e._gone=false;e.x=e.px=pos.x;e.y=e.py=pos.y;e.z=pos.z;e.vx=e.vy=e.vz=0;e._diss=0;g.physics.add(e);g.objects.register(e);this.morph(e,'255,200,210');}});}
    else{W.renderHash.remove(e,e.bounds);W.colHash.remove(e,colAABB(e.collider));e._removed=true;e._diss=0;this.log('desmaterializacao',`Desmaterialização: ${e.name}`,{x:e.x,y:e.y,r:8},null,null,{revert:()=>{e._removed=false;W.renderHash.insert(e,e.bounds);W.colHash.insert(e,colAABB(e.collider));}});}}
  duplicate(e){const g=this.g;let b;if(e instanceof PhysicsBody){const S=bodySnap(e);b=new PhysicsBody({kind:S.kind,arch:e.arch,name:`${S.name} (cópia)`,paint:S.paint,shape:S.shapeType,x:e.x,y:e.y,z:0,hw:S.hw,hd:S.hd,r:S.r,h:S.h,mass:S.mass,material:S.material,category:e.props.category,integrity:S.integrityMax,colors:S.colors,sleeping:false,inspect:e.inspect});
      b.look=S.look;b._spr=e._spr;b._so=e._so;b._scl=e._scl;b.restitution=S.restitution;b.gravMul=S.gravMul;}
    else{const C=e.collider,rect=C.type==='rect',cx=rect?C.x+C.w/2:C.x,cy=rect?C.y+C.h/2:C.y;b=new PhysicsBody({kind:'copia',name:`${e.name} (cópia)`,paint:'tkSprite',shape:rect?'box':'circle',x:cx,y:cy,z:0,hw:rect?C.w/2:undefined,hd:rect?C.h/2:undefined,r:rect?undefined:C.r,h:Math.max(4,e.h||8),mass:e.props.mass||50,material:e.props.material,category:e.props.category||'médio',integrity:e.props.integrityMax||100,sleeping:false,inspect:e.inspect});b._spr=e.sprite;b._so={x:e.sx-cx,y:e.sy-cy};}
    // procura um lugar livre ao lado
    const r=(b.r||Math.max(b.hw,b.hd))*2+4;let best=null;for(let k=0;k<8;k++){const a=k*TAU/8,x=b.x+Math.cos(a)*r,y=b.y+Math.sin(a)*r;if(!g.world.blocked(x,y,(b.r||Math.max(b.hw,b.hd)),0)){best={x,y};break;}}if(!best)return null;b.x=b.px=best.x;b.y=b.py=best.y;
    g.physics.add(b);g.objects.register(b);b._created=true;this.morph(b);this.log('duplicacao',`Duplicação material: ${e.name}`,b,null,bodySnap(b),{physical:`${b.mass.toFixed(0)} kg, colisão e integridade próprias`,revert:()=>this.removeBody(b)});return b;}
  remodel(b,how){const before=bodySnap(b),k={maior:[1.5,1.5,1.5],menor:[0.6,0.6,0.6],alongar:[1.7,1,1],achatar:[1.15,1.15,0.45],alto:[1,1,1.8]}[how];if(!k)return;
    const lim=v=>clamp(v,0.8,45);let vol0=(b.hw?b.hw*b.hd:b.r*b.r)*b.h;if(b.shapeType==='circle'){b.r=lim(b.r*Math.sqrt(k[0]*k[1]));}else{b.hw=lim(b.hw*k[0]);b.hd=lim(b.hd*k[1]);}b.h=clamp(b.h*k[2],1,60);
    const vol1=(b.hw?b.hw*b.hd:b.r*b.r)*b.h;b._scl=(b._scl||1)*Math.cbrt(k[0]*k[1]*k[2]);bodyMass(b,b.mass*vol1/Math.max(0.01,vol0));b._aabb=null;b.sleeping=false;
    this.morph(b);this.log('remodelacao',`Remodelação (${how}): ${b.name}`,b,before,bodySnap(b),{physical:`massa ${before.mass.toFixed(0)}→${b.mass.toFixed(0)} kg`,revert:()=>{bodyApply(b,before);this.morph(b,'255,200,210');}});}
  setProp(b,key,val){const before=bodySnap(b);let txt='';
    switch(key){case'massa':bodyMass(b,b.mass*val);txt=`massa ×${val}`;break;case'resistencia':b.integrityMax=b.props.integrityMax=Math.round(clamp(b.integrityMax*val,5,5000));b.integrity=b.props.integrity=b.integrityMax;txt=`resistência ×${val}`;break;
      case'fragilidade':b.props.fragility=clamp(val,0,1);txt=`fragilidade ${val}`;break;case'elasticidade':b.restitution=clamp(val,0,0.92);txt=`elasticidade ${val}`;break;
      case'gravidade':b.gravMul=clamp(val,-0.3,2);b.sleeping=false;if(val<=0)b.vz=Math.max(b.vz,40);txt=`gravidade ×${val}`;break;case'mobilidade':bodyMass(b,b.mass,val);txt=val==='dynamic'?'móvel':'fixo';break;
      case'temperatura':b.props.temperature=val;b.friction=val<0?0.05:MATERIALS[b.material]?MATERIALS[b.material].friction:0.4;txt=`temperatura ${val} °C`;break;}
    this.morph(b,'255,160,120');this.log('propriedade',`Propriedade de ${b.name}: ${txt}`,b,before,bodySnap(b),{physical:txt,revert:()=>{bodyApply(b,before);}});this.M.note(`${b.name}: ${txt}`);}
  restoreArea(x,y,R){const g=this.g;let n=0;for(const E of this.R.inArea(x,y,R).filter(E=>E.kind==='desmaterializacao')){this.R.revert(E);n++;}
    try{n+=g.objects.restoreRegion({x:x-R,y:y-R,w:R*2,h:R*2})||0;}catch(e){}
    for(const b of g.physics.bodies){if(Math.hypot(b.x-x,b.y-y)>R)continue;if(b.integrity<b.integrityMax){b.integrity=b.integrityMax;b.props.integrity=b.integrityMax;b.state='intacto';n++;}fxConverge(g.combat.fx,b.x,b.y,(b.z||0)+b.h*0.5,18,6,['255,200,210','255,90,120'],{dur:0.5,dz:6});}
    return n;}
  update(dt){const g=this.g,P=PHYS.gravity;this.R.update(dt);
    for(const F of this.fx)F.t+=dt;this.fx=this.fx.filter(F=>F.t<F.dur);
    for(const D of this.dissolving.slice()){D.t+=dt;D.e._diss=D.t/D.dur;if(Math.random()<0.6){const e=D.e;g.combat.fx.burst('cWisps',e.x+(Math.random()-0.5)*10,e.y+(Math.random()-0.5)*6,(e.z||0)+Math.random()*(e.h||8),{scale:0.4});}
      if(D.t>=D.dur){this.dissolving.splice(this.dissolving.indexOf(D),1);this.finishDissolve(D);}}
    for(const b of g.physics.bodies){if(b.gravMul!=null&&b.gravMul!==1&&b.type==='dynamic'){b.vz+=P*(1-b.gravMul)*dt;if(b.z>70&&b.vz>0)b.vz=0;b.sleeping=false;}
      const T=b.props.temperature;if(T>=120||T<=-30){for(const a of g.combat.allActors()){if(!a.combat||!a.combat.alive)continue;const r=(b.r||Math.max(b.hw,b.hd))+a.radius+5;if(Math.hypot(a.x-b.x,a.y-b.y)<r&&Math.abs((a.z||0)-(b.z||0))<b.h+4){b._burnT=(b._burnT||0)+dt;if(b._burnT>0.5){b._burnT=0;g.combat.damage.apply(a,{type:'energetico',amount:T>0?4:2,dir:norm(a.x-b.x,a.y-b.y),knock:40,label:T>0?'Objeto incandescente':'Objeto congelado'});}}}}}}
}
const CREATIONS={
  caixa:{nome:'Caixa de madeira',arch:'crate'},barril:{nome:'Barril',arch:'barrel'},mesa:{nome:'Mesa',arch:'table'},cadeira:{nome:'Cadeira',arch:'chair'},lixeira:{nome:'Lixeira',arch:'bin'},cone:{nome:'Cone',arch:'cone'},
  rocha:{nome:'Rocha',style:'stone',col:'#8a8578',cat:'pesado',body:{shape:'circle',r:8,h:9,mass:900,material:'pedra',integrity:400}},
  arvore:{nome:'Árvore pequena',style:'tree',col:'#3f7a3a',cat:'natural',body:{type:'static',shape:'circle',r:4,h:30,mass:300,material:'vegetacao',integrity:250}},
  muro:{nome:'Muro baixo',style:'stone',col:'#9a948a',cat:'estrutural',body:{type:'static',shape:'box',hw:16,hd:3,h:14,mass:2000,material:'concreto',integrity:500}},
  poste:{nome:'Poste',style:'metal',col:'#5a6470',cat:'estrutural',body:{type:'static',shape:'circle',r:1.6,h:40,mass:180,material:'metal',integrity:300}},
  cristal:{nome:'Cristal',style:'crystal',col:'#8fe3ff',cat:'médio',body:{shape:'circle',r:4,h:12,mass:60,material:'cristal',integrity:160}},
};

// 8N.4 Desenho dos objetos transmutados e criados (materiais com aparência própria, não só cor)
BodyPainters.transmut=function(c,b,p){const L=b.look||{style:'stone',col:'#888'},col=L.col,s=L.style,box=b.shapeType!=='circle';
  if(s==='flowers'){const r=b.r||Math.max(b.hw,b.hd);c.fillStyle='#4a3a28';ell(c,p.x,p.y-p.z,r,r*0.55);c.fill();const pal=['#ff5a7a','#ffd24a','#ffffff','#c86aff','#ff9a3a'];for(let k=0;k<14;k++){const a=k*2.4+L.seed,d=r*0.85*((k*37%10)/10);c.fillStyle='#3f7a3a';c.fillRect(p.x+Math.cos(a)*d-0.3,p.y+Math.sin(a)*d*0.55-p.z-3,0.6,3);c.fillStyle=pal[(k+L.seed)%5];c.beginPath();c.arc(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*0.55-p.z-3.5,1.1,0,TAU);c.fill();}return;}
  if(s==='bush'||s==='tree'){if(s==='tree'){c.fillStyle='#6a4a2a';c.fillRect(p.x-1.2,p.y-p.z-b.h*0.55,2.4,b.h*0.55);}const cy=p.y-p.z-(s==='tree'?b.h*0.75:b.h*0.45),R=s==='tree'?9:(b.r||Math.max(b.hw,b.hd))+1;
    for(const[dx,dy,k]of[[-0.5,0.2,0.75],[0.5,0.25,0.75],[0,-0.3,0.85],[0,0.1,1]]){c.fillStyle=k<0.8?shade(col,-.2):col;ell(c,p.x+dx*R,cy+dy*R,R*k,R*k*0.8);c.fill();}c.fillStyle='rgba(255,255,255,.12)';ell(c,p.x-R*0.3,cy-R*0.4,R*0.4,R*0.25);c.fill();return;}
  const top=s==='gold'?'#f8dc7a':s==='crystal'?'#d8f6ff':shade(col,.2),side=s==='gold'?'#c79a2a':s==='crystal'?'#6ac8ea':col;
  if(box)BodyPainters.box(c,b,p,top,side,(c2,hw,hd)=>{c2.strokeStyle='rgba(0,0,0,.2)';c2.lineWidth=0.5;if(s==='wood'){for(let k=-hd+2;k<hd;k+=2.5){c2.beginPath();c2.moveTo(-hw,k);c2.lineTo(hw,k);c2.stroke();}}
      else if(s==='metal'||s==='gold'){c2.strokeStyle='rgba(255,255,255,.45)';c2.beginPath();c2.moveTo(-hw*0.8,-hd*0.6);c2.lineTo(hw*0.2,hd*0.6);c2.stroke();}
      else if(s==='crystal'){c2.strokeStyle='rgba(255,255,255,.7)';c2.beginPath();c2.moveTo(-hw,0);c2.lineTo(0,-hd);c2.lineTo(hw,0);c2.lineTo(0,hd);c2.closePath();c2.stroke();}
      else if(s==='stone'){c2.fillStyle='rgba(0,0,0,.15)';for(let k=0;k<5;k++)c2.fillRect(((k*13)%10-5)/5*hw*0.8,((k*7)%10-5)/5*hd*0.8,1,1);}});
  else BodyPainters.cyl(c,b,p,side,top);
  if(s==='crystal'||s==='gold'){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.25+0.15*Math.sin(performance.now()/300+b.id);const R=(b.r||Math.max(b.hw,b.hd))+4;c.drawImage(glowSprite(s==='gold'?'255,220,120':'150,230,255'),p.x-R,p.y-p.z-b.h*0.6-R,R*2,R*2);c.restore();}};
// objetos dissolvendo, em transformação, quentes ou gelados
{const DB=PhysicsBody.prototype.draw;PhysicsBody.prototype.draw=function(c,...A){const k=this._diss||0;if(k>0){c.save();c.globalAlpha=Math.max(0,1-k);}const r=DB.call(this,c,...A);if(k>0)c.restore();return r;};}
{const TS=BodyPainters.tkSprite;BodyPainters.tkSprite=function(c,b,p){if(!b._scl||b._scl===1)return TS.call(this,c,b,p);c.save();c.translate(p.x,p.y-p.z);c.scale(b._scl,b._scl);c.translate(-p.x,-(p.y-p.z));TS.call(this,c,b,p);c.restore();};}
function drawMatter(c,g,t,lw){const M=g.abilities,MT=M&&M.matter;if(!MT)return;c.save();c.globalCompositeOperation='lighter';
  for(const F of MT.fx){const b=F.b,u=F.t/F.dur,R=(b.r||Math.max(b.hw,b.hd))+4+u*6,y=b.y-(b.z||0)-b.h*0.5;c.strokeStyle=`rgba(${F.col},${0.8*(1-u)})`;c.lineWidth=1;ell(c,b.x,b.y-(b.z||0),R,R*0.6);c.stroke();c.lineWidth=0.5;for(let j=0;j<6;j++){const a=j*TAU/6+u*3;drawGlyph(c,b.x+Math.cos(a)*R,y+Math.sin(a)*R*0.5,1.4,a,j);}}
  for(const D of MT.dissolving){const e=D.e,u=D.t/D.dur;c.strokeStyle=`rgba(255,80,110,${0.7*(1-u)})`;c.lineWidth=0.8;for(let j=0;j<8;j++){const a=j*0.8+u*4,d=4+u*14;c.beginPath();c.moveTo(e.x+Math.cos(a)*d*0.5,e.y-(e.z||0)-6+Math.sin(a)*d*0.3);c.lineTo(e.x+Math.cos(a)*d,e.y-(e.z||0)-8-u*10+Math.sin(a)*d*0.5);c.stroke();}}
  for(const b of g.physics.bodies){const T=b.props.temperature;if(T>=120){c.globalAlpha=0.5+0.2*Math.sin(t*6+b.id);const R=(b.r||Math.max(b.hw,b.hd))+5;c.drawImage(glowSprite('255,120,40'),b.x-R,b.y-(b.z||0)-b.h*0.6-R,R*2,R*2);c.globalAlpha=1;}
    else if(T<=-30){c.strokeStyle='rgba(190,235,255,.8)';c.lineWidth=0.6;for(let j=0;j<5;j++){const a=j*1.26;c.beginPath();c.moveTo(b.x,b.y-(b.z||0)-b.h);c.lineTo(b.x+Math.cos(a)*5,b.y-(b.z||0)-b.h+Math.sin(a)*3);c.stroke();}}
    if(b.gravMul!=null&&b.gravMul<1&&b.z>1){c.strokeStyle='rgba(255,140,170,.4)';c.setLineDash([2,2]);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x,b.y-b.z);c.stroke();c.setLineDash([]);}}
  if(g.reality&&g.reality.show){c.font='3.6px system-ui';c.textAlign='center';for(const E of g.reality.list){const A=E.area;c.strokeStyle='rgba(255,90,130,.7)';c.lineWidth=lw;c.setLineDash([2*lw,2*lw]);ell(c,A.x,A.y,(A.r||6)+4,((A.r||6)+4)*0.6);c.stroke();c.setLineDash([]);c.fillStyle='rgba(255,190,210,.95)';c.fillText(E.label,A.x,A.y-(A.r||6)-10);}}
  c.restore();}
const _abDraw13a=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw13a.call(this,c,g,v,cam,t);drawMatter(c,g,t,1/cam.zoom);};
const _abUpd13a=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd13a.call(this,dt);if(this.matter)this.matter.update(dt);};

// 8N.5 Habilidades (dados)
const MAT_BASE=Object.assign({},SP_BASE,{categoria:'realidade',sub:'Matéria',ativacao:'selecaoAlvo',alvo:'objeto',alcance:190,custo:14,recarga:3,preparo:0.4,recuperacao:0.2,anim:'weave',intensidade:{fonte:'dominio'},cancelaEm:['dano','estado','derrota'],compat:['*'],
  origem:{canonico:true,tipo:'Inspirada em manifestações dos quadrinhos (alteração da matéria pela Magia do Caos); mecânicas adaptadas para o jogo',ref:'quadrinhos da Feiticeira Escarlate e séries; nomes e visuais originais'}});
const MATTER_IDS=['mira_transmutar','mira_criar','mira_desmaterializar','mira_duplicar_mat','mira_remodelar','mira_propriedades','mira_restaurar_mat','mira_bio'];
Object.assign(ABILITY_DEFS,{
  mira_transmutar:Object.assign({},MAT_BASE,{id:'mira_transmutar',nome:'Transmutação',nomeEn:'Transmute',icone:'mira_transmutar',desc:'Transforma o objeto escolhido em outro material ou coisa (cristal, metal, madeira, pedra, ouro, borracha, flores, vegetação ou partículas). Massa, material, resistência, dimensões, elasticidade e aparência mudam de verdade. Abre um menu com as transformações disponíveis. Mirar num inimigo armado transforma a arma em flores (inofensiva).',alvo:'qualquer',evolucao:'Custo menor e objetos maiores.',vfx:'Anel de glifos e matéria se reorganizando',sfx:'Acorde cristalino'}),
  mira_criar:Object.assign({},MAT_BASE,{id:'mira_criar',nome:'Criação de Matéria',nomeEn:'Conjure Matter',icone:'mira_criar',ativacao:'selecaoArea',alvo:'circulo',area:10,desc:'Materializa no ponto escolhido um objeto com física e colisão reais: caixa, barril, mesa, cadeira, lixeira, cone, rocha, árvore pequena, muro baixo, poste ou cristal. Quem estiver no lugar é empurrado para fora.',custo:16,recarga:2,evolucao:'Custo menor.',vfx:'Matéria surgindo em fios escarlates',sfx:'Acorde grave'}),
  mira_desmaterializar:Object.assign({},MAT_BASE,{id:'mira_desmaterializar',nome:'Desmaterialização',nomeEn:'Unmake',icone:'mira_desmaterializar',desc:'Faz o objeto se desintegrar progressivamente e desaparecer. Ele fica registrado e pode voltar com a Restauração Material ou desfazendo a alteração no painel.',evolucao:'Objetos maiores.',vfx:'Desintegração em partículas escarlates',sfx:'Rasgo cristalino'}),
  mira_duplicar_mat:Object.assign({},MAT_BASE,{id:'mira_duplicar_mat',nome:'Duplicação Material',nomeEn:'Replicate',icone:'mira_duplicar_mat',desc:'Cria ao lado uma cópia física do objeto, com massa, colisão e integridade próprias (diferente das cópias ilusórias).',custo:18,recarga:4,evolucao:'Custo menor.',vfx:'Contorno se desdobrando',sfx:'Eco cristalino'}),
  mira_remodelar:Object.assign({},MAT_BASE,{id:'mira_remodelar',nome:'Remodelação',nomeEn:'Reshape',icone:'mira_remodelar',desc:'Muda tamanho, formato e proporções (maior, menor, alongar, achatar, mais alto). A massa acompanha o novo volume e a colisão é atualizada.',evolucao:'Escalas maiores.',vfx:'Glifos esticando o objeto',sfx:'Rangido mágico'}),
  mira_propriedades:Object.assign({},MAT_BASE,{id:'mira_propriedades',nome:'Alteração de Propriedades',nomeEn:'Property Shift',icone:'mira_propriedades',desc:'Altera uma propriedade do objeto: massa, resistência, fragilidade, elasticidade, gravidade individual (até flutuar), mobilidade (fixo/móvel), material, temperatura (incandescente queima, congelado escorrega) ou tamanho. Valores são limitados para manter a física estável.',evolucao:'Faixas mais amplas.',vfx:'Runas sobre o objeto',sfx:'Zumbido'}),
  mira_restaurar_mat:Object.assign({},MAT_BASE,{id:'mira_restaurar_mat',nome:'Restauração Material',nomeEn:'Remake',icone:'mira_restaurar_mat',ativacao:'selecaoArea',alvo:'circulo',area:40,desc:'Reconstrói objetos danificados ou destruídos na área usando o estado original, com fragmentos convergindo, e traz de volta objetos desmaterializados ali.',custo:18,recarga:6,preparo:0.7,evolucao:'Raio maior.',vfx:'Fragmentos convergindo',sfx:'Acorde ascendente'}),
  mira_bio:Object.assign({},MAT_BASE,{id:'mira_bio',nome:'Transformação Biológica',nomeEn:'Reweave Flesh',icone:'mira_bio',alvo:'mente',desc:'Alterações limitadas em pessoas: vestuário, tamanho, força ou velocidade, com opção de restaurar o original. Transformações mais complexas ficam para etapas avançadas.',custo:16,recarga:6,evolucao:'Mais duração e mudanças maiores.',vfx:'Fios escarlates envolvendo o corpo',sfx:'Sussurro'}),
});
// 8N.6 Mecânicas (menus contextuais)
const matOf=m=>m.matter;
function objMenu(m,r,title,opts){const e=r.target;CtxMenu.open(m.g,title,[`${e.name||'Objeto'} · ${(MATERIALS[e.material||(e.props&&e.props.material)]||{}).label||''} · ${Math.round(e.mass||(e.props&&e.props.mass)||0)} kg`],opts,e);}
Object.assign(ABILITY_BEHAVIORS,{
  mira_transmutar:{execute(m,r){const e=r.target,MT=matOf(m);
    if(e&&e.enemy){if(e.disarmedUntil&&e.disarmedUntil>m.g.combat.time){m.fail(r.def,'o alvo já está desarmado');return;}e.disarmedUntil=m.g.combat.time+12;const f=MT.create('caixa',e.x+10,e.y+6);MT.transmute(f,'flores');f.name='Arma transmutada em flores';m.note(`A arma de ${e.name} virou um buquê de flores`);return;}
    if(e&&e.combat){m.fail(r.def,'para pessoas, use a Transformação Biológica');return;}
    if(!e||(!(e instanceof PhysicsBody)&&(!e.props||e.kind==='building'))){m.fail(r.def,'escolha um objeto');return;}
    objMenu(m,r,'Transmutação',Object.entries(TRANSMUTE).map(([k,T])=>({label:T.nome,fn:()=>{const b=realityTarget(m.g,e);if(!b){m.fail(r.def,'estrutura grande demais');return;}MT.transmute(b,k);m.note(`Transmutação: ${b.name}`);m.gainXp('mira_transmutar',3);}})));}},
  mira_criar:{execute(m,r){const p=r.target,MT=matOf(m);CtxMenu.open(m.g,'Criação de matéria',['Escolha o que materializar'],Object.entries(CREATIONS).map(([k,C])=>({label:C.nome,fn:()=>{MT.create(k,p.x,p.y);m.note(`Criado: ${C.nome}`);m.gainXp('mira_criar',3);}})),p);}},
  mira_desmaterializar:{execute(m,r){const e=r.target;if(!e||e.combat||e.kind==='building'||(!(e instanceof PhysicsBody)&&!e.props)){m.fail(r.def,'escolha um objeto');return;}if(!(e instanceof PhysicsBody)){const C=e.collider;if(C&&(C.type==='rect'?Math.max(C.w,C.h):C.r*2)>90){m.fail(r.def,'estrutura grande demais');return;}}
    matOf(m).dematerialize(e);m.note(`Desmaterializando ${e.name}`);m.gainXp('mira_desmaterializar',3);}},
  mira_duplicar_mat:{execute(m,r){const e=r.target;if(!e||e.combat||e.kind==='building'||(!(e instanceof PhysicsBody)&&!e.props)){m.fail(r.def,'escolha um objeto');return;}const b=matOf(m).duplicate(e);if(!b){m.fail(r.def,'sem espaço livre ao lado');return;}m.note(`Cópia material de ${e.name}`);m.gainXp('mira_duplicar_mat',3);}},
  mira_remodelar:{execute(m,r){const e=r.target;objMenu(m,r,'Remodelação',[['maior','Ampliar'],['menor','Reduzir'],['alongar','Alongar'],['achatar','Achatar'],['alto','Mais alto']].map(([k,n])=>({label:n,fn:()=>{const b=realityTarget(m.g,e);if(!b){m.fail(r.def,'objeto incompatível');return;}matOf(m).remodel(b,k);m.note(`Remodelação (${n}): ${b.name}`);m.gainXp('mira_remodelar',3);}})));}},
  mira_propriedades:{execute(m,r){const e=r.target,MT=matOf(m),go=(k,v)=>()=>{const b=realityTarget(m.g,e);if(!b){m.fail(r.def,'objeto incompatível');return;}MT.setProp(b,k,v);m.gainXp('mira_propriedades',2);};
    objMenu(m,r,'Alteração de propriedades',[{label:'Massa ×4',fn:go('massa',4)},{label:'Massa ×¼',fn:go('massa',0.25)},{label:'Resistência ×3',fn:go('resistencia',3)},{label:'Fragilidade máxima',fn:go('fragilidade',1)},{label:'Elasticidade alta',fn:go('elasticidade',0.85)},
      {label:'Gravidade nula (flutua)',fn:go('gravidade',-0.15)},{label:'Mobilidade: fixo / móvel',fn:()=>{const b=realityTarget(m.g,e);if(b)MT.setProp(b,'mobilidade',b.type==='dynamic'?'static':'dynamic');}},
      {label:'Material: metal',fn:()=>{const b=realityTarget(m.g,e);if(b)MT.transmute(b,'metal');}},{label:'Temperatura: incandescente / congelado',fn:()=>{const b=realityTarget(m.g,e);if(b)MT.setProp(b,'temperatura',(b.props.temperature||20)>=120?-40:300);}}]);}},
  mira_restaurar_mat:{execute(m,r){const p=r.target,n=matOf(m).restoreArea(p.x,p.y,m.areaOf(r.def));m.g.combat.fx.burst('cOrbStage',p.x,p.y,6,{scale:1});m.note(`Restauração material: ${n} objeto(s) reconstruído(s)`);m.gainXp('mira_restaurar_mat',2+n);}},
  mira_bio:{execute(m,r){const t=r.target,MT=matOf(m);if(!t||!t.def){m.fail(r.def,'alvo inválido');return;}
    const keep=()=>{if(!t._bioOrig){t._bioOrig={def:t.def};t.def=Object.assign({},t.def,{look:JSON.parse(JSON.stringify(t.def.look||{})),body:Object.assign({},t.def.body)});const E=MT.R.add({kind:'biologica',label:`Transformação biológica: ${t.name}`,target:t,area:{x:t.x,y:t.y,r:8},before:'aparência e atributos originais',revert:()=>{if(t._bioOrig){t.def=t._bioOrig.def;t._bioOrig=null;for(const k of['bio_f','bio_v'])t.combat.attrs.removeMod(k);t.hairSim=null;}}});t._bioE=E;}};
    const pal=['#7a2a4a','#2a5a7a','#3a7a3a','#7a6a2a','#4a2a7a','#1a1a1a','#d8d0c0'],recolor=()=>{const O=t.def.look.outfit||{};for(const k of Object.keys(O))if(typeof O[k]==='string'&&O[k][0]==='#'&&!/sole|shoe|belt|buckle/i.test(k))O[k]=shade(pal[(Math.random()*pal.length)|0],(Math.random()-0.5)*0.3);};
    CtxMenu.open(m.g,`Transformação biológica · ${t.name}`,['Alterações limitadas (reversíveis)'],[
      {label:'Mudar o vestuário',fn:()=>{keep();recolor();m.note(`${t.name}: novo vestuário`);}},
      {label:'Aumentar o tamanho',fn:()=>{keep();for(const k of Object.keys(t.def.body))if(typeof t.def.body[k]==='number')t.def.body[k]*=1.18;m.note(`${t.name} ficou maior`);}},
      {label:'Diminuir o tamanho',fn:()=>{keep();for(const k of Object.keys(t.def.body))if(typeof t.def.body[k]==='number')t.def.body[k]*=0.85;m.note(`${t.name} ficou menor`);}},
      {label:'Mais força',fn:()=>{keep();t.combat.attrs.addMod({id:'bio_f',key:'forca',mul:1.6});m.note(`${t.name}: força ampliada`);}},
      {label:'Mais velocidade',fn:()=>{keep();t.combat.attrs.addMod({id:'bio_v',key:'velocidade',mul:1.35});m.note(`${t.name}: velocidade ampliada`);}},
      {label:'Restaurar o original',disabled:!t._bioOrig,fn:()=>{if(t._bioE)MT.R.revert(t._bioE);m.note(`${t.name} voltou ao original`);}}],t);m.gainXp('mira_bio',2);}},
});
// conjunto 11 (Alt+Shift+1) e ícones
Object.assign(ICON_COLORS,{mira_transmutar:'#ff8aa0',mira_criar:'#ffb0a0',mira_desmaterializar:'#ff5a6a',mira_duplicar_mat:'#ffa0c0',mira_remodelar:'#ffc090',mira_propriedades:'#ffd0a0',mira_restaurar_mat:'#a0ffc0',mira_bio:'#ff90c8'});
Object.assign(ICON_DRAW,{
  mira_transmutar:tkIcon((c,s)=>{c.strokeRect(s*0.15,s*0.4,s*0.25,s*0.25);c.beginPath();c.moveTo(s*0.75,s*0.3);c.lineTo(s*0.88,s*0.52);c.lineTo(s*0.75,s*0.74);c.lineTo(s*0.62,s*0.52);c.closePath();c.stroke();c.beginPath();c.moveTo(s*0.44,s*0.52);c.lineTo(s*0.58,s*0.52);c.stroke();}),
  mira_criar:tkIcon((c,s)=>{c.strokeRect(s*0.3,s*0.4,s*0.4,s*0.35);c.beginPath();c.moveTo(s*0.5,s*0.1);c.lineTo(s*0.5,s*0.32);c.moveTo(s*0.39,s*0.21);c.lineTo(s*0.61,s*0.21);c.stroke();}),
  mira_desmaterializar:tkIcon((c,s)=>{c.strokeRect(s*0.25,s*0.45,s*0.3,s*0.3);for(let k=0;k<6;k++){c.fillRect(s*(0.6+k%3*0.1),s*(0.25+Math.floor(k/3)*0.15),s*0.05,s*0.05);}}),
  mira_duplicar_mat:tkIcon((c,s)=>{c.strokeRect(s*0.18,s*0.35,s*0.32,s*0.32);c.strokeRect(s*0.5,s*0.25,s*0.32,s*0.32);}),
  mira_remodelar:tkIcon((c,s)=>{c.strokeRect(s*0.3,s*0.35,s*0.4,s*0.3);c.beginPath();c.moveTo(s*0.1,s*0.5);c.lineTo(s*0.25,s*0.5);c.moveTo(s*0.75,s*0.5);c.lineTo(s*0.9,s*0.5);c.stroke();}),
  mira_propriedades:tkIcon((c,s)=>{for(const[y,x]of[[0.3,0.35],[0.5,0.65],[0.7,0.45]]){c.beginPath();c.moveTo(s*0.15,s*y);c.lineTo(s*0.85,s*y);c.stroke();c.beginPath();c.arc(s*x,s*y,s*0.06,0,TAU);c.fill();}}),
  mira_restaurar_mat:tkIcon((c,s)=>{c.strokeRect(s*0.35,s*0.4,s*0.3,s*0.3);for(let k=0;k<4;k++){const a=k*TAU/4+0.4;c.beginPath();c.moveTo(s*0.5+Math.cos(a)*s*0.42,s*0.55+Math.sin(a)*s*0.42);c.lineTo(s*0.5+Math.cos(a)*s*0.26,s*0.55+Math.sin(a)*s*0.26);c.stroke();}}),
  mira_bio:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.25,s*0.1,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.35);c.lineTo(s*0.5,s*0.65);c.moveTo(s*0.32,s*0.45);c.lineTo(s*0.68,s*0.45);c.moveTo(s*0.5,s*0.65);c.lineTo(s*0.38,s*0.85);c.moveTo(s*0.5,s*0.65);c.lineTo(s*0.62,s*0.85);c.stroke();}),
});
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(MATTER_IDS);A.sets[10]=MATTER_IDS.slice();
  ['Manipulação da matéria','Manipulação da realidade','Hex e controle territorial','Darkhold','Poderes dimensionais','Manifestações extraordinárias'].forEach((n,i)=>{A.setNames[10+i]=n;if(!A.sets[10+i])A.sets[10+i]=[];});}
CHARACTER_DEFS.mira.matter=true;
function initTraining13(g){const $=id=>document.getElementById(id);if(!$('btnRealUndo'))return;const R=()=>g.reality||(g.reality=new RealityLog(g));
  $('btnRealUndo').onclick=()=>{const E=R().undoLast();g.hud.toast('Desfazer alteração',E?E.label:'Nenhuma alteração registrada.');};
  $('btnRealAll').onclick=()=>{const n=R().revertAll();g.hud.toast('Realidade original',`${n} alteração(ões) desfeita(s).`);};
  $('chkRealShow').onchange=e=>{R().show=e.target.checked;};
  $('btnTransTest').onclick=()=>{const M=g.abilities;if(!M.matter){g.hud.toast('Transmutação','Disponível para a Mira.');return;}const p=g.player,b=g.objects.spawn('crate',p.x+30,p.y+10,{sleeping:false});b.__test=true;M.matter.transmute(b,'cristal');g.hud.toast('Teste de transmutação','Caixa de madeira → cristal à frente da Mira.');};}
window.initTraining13=initTraining13;
