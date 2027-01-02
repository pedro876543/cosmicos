/* ---------- 8RM. REALIDADES ALTERNATIVAS E REESCRITA SUPREMA — ETAPA 16D (V0.16) ----------
   Realidades alternativas são versões modificáveis da MESMA cidade (nada de mapas novos): uma camada de regras e de aparência
   sobre o mundo existente (construções, materiais, vegetação, luz, população, roupas, rotinas, física, tempo e atmosfera).
   Só a realidade ativa é aplicada, e só perto da Mira (aplicação preguiçosa a cada 0,5 s). Cada realidade guarda o seu próprio
   estado dos objetos (o que foi destruído, danificado ou movido numa não aparece na outra). Integração: Travessia, Fenda
   Dimensional (passagem para outra realidade), Dreamwalking (as realidades entram na lista) e Colapso Dimensional.
   Habilidades 19–26: Ruptura, Colapso Dimensional, Reconstrução da Realidade, Reescrita de Identidade, Supressão Coletiva de
   Poderes, Renascimento pela Realidade, Criação de Realidade e Reescrita Suprema (Caos Absoluto). */

const RGOLD='255,214,150',RSC='255,60,100',RCRACK='255,236,220';
const REALITY_DEFS={
  original:{id:'original',nome:'Realidade original',desc:'A cidade como ela é.'},
  retro:{id:'retro',nome:'Realidade retrô',desc:'Cidade dos anos 50: tijolo, madeira, luz dourada, ruas calmas.',build:'rgba(170,105,60,.38)',veg:'rgba(140,150,60,.25)',ground:'rgba(190,140,70,.14)',light:'dourada',mat:'madeira',pop:0.85,
    clothes:['#8a5a3a','#c09060','#6a7a5a','#d8b080','#7a3a2a'],routine:'calmos',speed:0.85,grav:1,time:1,atmos:'poeira',form:'variante_cinza',theme:'retro'},
  mistica:{id:'mistica',nome:'Realidade mística',desc:'Construções de cristal violeta, vegetação luminosa, gravidade leve e tempo mais lento.',build:'rgba(120,60,210,.36)',veg:'rgba(70,220,180,.38)',ground:'rgba(60,20,100,.16)',light:'mistica',mat:'cristal',pop:0.6,
    clothes:['#4a2a7a','#2a5a7a','#7a2a6a','#c0a0f0','#205a5a'],routine:'calmos',speed:0.95,grav:0.45,time:0.8,atmos:'vagalumes',form:'variante_rubra',theme:'jardim'},
  corrompida:{id:'corrompida',nome:'Realidade corrompida',desc:'Ruínas escuras, vegetação morta, céu vermelho, poucas pessoas assustadas e ecos hostis.',build:'rgba(80,8,36,.5)',veg:'rgba(50,30,30,.55)',ground:'rgba(60,0,30,.22)',light:'escarlate',mat:'pedra',pop:0.35,
    clothes:['#2a0a1a','#3a1a2a','#1a1a1a','#5a0a1a'],routine:'apressados',speed:1.3,grav:1.4,time:1.15,atmos:'cinzas',ecos:3,form:'variante_rubra',theme:'corrompida'},
  personalizada:{id:'personalizada',nome:'Realidade personalizada',desc:'Sua realidade: ajuste tudo com a Criação de Realidade.',build:'rgba(240,230,210,.30)',veg:'rgba(255,140,190,.35)',ground:'rgba(255,200,220,.10)',light:'dourada',mat:null,pop:1,
    clothes:['#e080b0','#80c0e0','#f0d080','#a0e0a0','#c0a0f0'],routine:'normais',speed:1,grav:1,time:1,atmos:'petalas',custom:true,form:null,theme:'jardim'},
};
const R_CHOICES={
  build:[['originais',null],['tijolo antigo','rgba(170,105,60,.38)'],['cristal violeta','rgba(120,60,210,.36)'],['ruína escura','rgba(80,8,36,.5)'],['marfim','rgba(240,230,210,.30)'],['jade','rgba(40,170,120,.32)'],['preto e branco','gray']],
  mat:[['originais',null],['madeira','madeira'],['metal','metal'],['cristal','cristal'],['pedra','pedra'],['ouro','ouro']],
  veg:[['original',null],['viva e brilhante','rgba(70,220,120,.32)'],['outono','rgba(220,120,40,.4)'],['morta','rgba(50,30,30,.55)'],['cristalina','rgba(70,220,180,.38)'],['florida','rgba(255,140,190,.35)']],
  light:[['normal',null],['dourada','dourada'],['noite','noite'],['escarlate','escarlate'],['mística','mistica'],['sépia','sepia']],
  pop:[['vazia',0],['reduzida',0.5],['normal',1],['cheia',1.5]],
  clothes:[['originais',null],['retrô',['#8a5a3a','#c09060','#6a7a5a','#d8b080']],['místicas',['#4a2a7a','#2a5a7a','#7a2a6a','#c0a0f0']],['sombrias',['#2a0a1a','#3a1a2a','#1a1a1a']],['coloridas',['#e04060','#40a0e0','#f0c030','#40c070','#a050e0']]],
  routine:[['normais','normais'],['calmas','calmos'],['apressadas','apressados']],
  fisica:[['normal',{grav:1,speed:1}],['leve (gravidade baixa)',{grav:0.4,speed:1.05}],['pesada (gravidade alta)',{grav:1.6,speed:0.85}]],
  time:[['normal',1],['lento',0.7],['acelerado',1.3]],
  atmos:[['nenhuma',null],['poeira dourada','poeira'],['vaga-lumes','vagalumes'],['cinzas','cinzas'],['pétalas','petalas'],['neblina','neblina']],
};
const R_SPEED={normais:1,calmos:0.85,apressados:1.3};
class RealityManager{
  constructor(g){this.g=g;this.cur='original';this.states=new Map();this.layers=[];this.acc=0;this.tint=new Map();this.tintN=0;this.customs=[];this.fallen=[];this.ecos=[];this.extra=[];this.hidden=new Set();this.matSnap=new Map();this.dressed=new Set();this.sped=new Set();this.grav=new Map();this.seq=0;
    try{const L=JSON.parse(localStorage.getItem('swp_realities')||'[]');for(const d of L)if(d&&d.id)this.customs.push(d);const P=JSON.parse(localStorage.getItem('swp_reality_personal')||'null');if(P)Object.assign(REALITY_DEFS.personalizada,P);}catch(e){}}
  def(id){return REALITY_DEFS[id]||this.customs.find(d=>d.id===id)||REALITY_DEFS.original;}
  all(){return Object.values(REALITY_DEFS).concat(this.customs);}
  saveCustoms(){try{localStorage.setItem('swp_realities',JSON.stringify(this.customs));const P=Object.assign({},REALITY_DEFS.personalizada);localStorage.setItem('swp_reality_personal',JSON.stringify(P));}catch(e){}}
  // guarda até 6 realidades criadas: sai a mais antiga que não esteja em uso (nem a recém-criada)
  trimCustoms(keep){while(this.customs.length>6){const i=this.customs.findIndex(d=>d!==keep&&d.id!==this.cur&&!(this.supreme&&this.supreme.def===d));if(i<0)break;this.states.delete(this.customs[i].id);this.customs.splice(i,1);}}
  get visual(){return this.layers.length>0;}
  // camada que vale num ponto para uma propriedade (a camada da Reescrita Suprema fica por cima da realidade ativa)
  layerAt(x,y,prop){for(let i=this.layers.length-1;i>=0;i--){const L=this.layers[i];if(L.props&&!L.props.has(prop))continue;if(L.region&&Math.hypot(x-L.region.x,(y-L.region.y)/0.6)>L.region.R)continue;const v=L.def[prop];if(v===undefined||v===null)continue;return L;}return null;}
  val(x,y,prop,dflt){const L=this.layerAt(x,y,prop);return L?L.def[prop]:dflt;}
  rebuildLayers(){const base=this.cur==='original'?null:{def:this.def(this.cur),props:null,region:null};this.layers=[base,this.supreme].filter(Boolean);this.tint.clear();this.tintN=0;}
  // ---- estado dos objetos por realidade ----
  saveState(id){const os=this.g.objects,S=new Map();for(const{e,orig}of os.reg.values()){if(!os.isModified(e))continue;const isB=e instanceof PhysicsBody;
      S.set(e,{gone:e.state==='destruido'||!!e._removed||(isB&&!this.g.physics.bodies.includes(e)),integ:e.integrity,x:e.x,y:e.y,z:e.z||0,a:e.angle||0,isB});}
    const E=os._env;this.states.set(id,{objs:S,marks:E?E.marks.slice():[],fires:E?E.fires.slice():[]});return S.size;}
  loadState(id){const os=this.g.objects,g=this.g,st=this.states.get(id),E=os._env;
    for(const{e}of os.reg.values()){if(!os.isModified(e)||e.carried||(g.player.carrying===e))continue;if(e._pocket||e._banished)continue;os.restore(e);}
    if(E){E.marks=st?st.marks.slice():[];E.fires=st?st.fires.slice():[];if(E.fac)for(const f of E.fac.splice(0)){const L=f.b&&f.b._fac;if(L){const i=L.indexOf(f.m);if(i>=0)L.splice(i,1);}}}
    if(!st)return 0;let n=0;for(const[e,s]of st.objs){if(s.gone){os.damage(e,1e6);n++;continue;}const lost=(e.integrityMax||0)-s.integ;if(lost>0.5)os.damage(e,lost);if(s.isB&&g.physics.bodies.includes(e)){e.x=e.px=s.x;e.y=e.py=s.y;e.z=e.pz=s.z;e.angle=e.pa=s.a;e.vx=e.vy=e.vz=0;}n++;}return n;}
  // ---- troca da realidade ativa ----
  switchTo(id,o={}){const g=this.g,prev=this.cur;if(id===prev&&!o.force)return false;const C=g._chrono;if(C)C.mute++;
    try{this.saveState(prev);this.unapplyAll();this.cur=id;this.loadState(id);this.rebuildLayers();this.enter();}finally{if(C)C.mute--;}
    const D=this.def(id),p=g.player;g.combat.sfx.play('rShift',p,1);VFX.timed(g.combat.fx,'rwave',{x:p.x,y:p.y,z:0,r:700,dur:1.4,seed:3});g.camera.addTrauma(0.2);
    if(!o.quiet)g.abilities.note(`${D.nome}${D.desc?' — '+D.desc:''}`);this.acc=1;return true;}
  enter(){const g=this.g,D=this.def(this.cur),p=g.player;
    if(D.ecos){for(let k=0;k<D.ecos;k++){const a=k*TAU/D.ecos+0.4,q=g.world.findFree(p.x+Math.cos(a)*150,p.y+Math.sin(a)*90,6);const e=g.combat.spawnEnemy('eco',q.x,q.y,{x:p.x-300,y:p.y-200,w:600,h:400});e._realityEcho=true;this.ecos.push(e);}}
    const pop=D.pop??1;if(pop>1){const n=Math.min(30,Math.round(g.npcs.list.length*(pop-1)));const cats=Object.keys(NPC_CATEGORIES).filter(k=>['civil','pedestre','comerciante','trabalhador'].includes(k));
      for(let i=0;i<n;i++){const a=Math.random()*TAU,d=120+Math.random()*420;const nn=g.npcs.spawn(cats[i%cats.length]||'civil',{x:clamp(p.x+Math.cos(a)*d,60,g.world.width-60),y:clamp(p.y+Math.sin(a)*d*0.7,60,g.world.height-60)},5000+i,false);if(nn){nn._rExtra=true;this.extra.push(nn);}}}}
  unapplyAll(){const g=this.g,MT=g.abilities&&g.abilities.matter;
    for(const e of this.ecos)if(g.combat.enemies.includes(e))g.combat.removeEnemy(e);this.ecos=[];
    for(const n of this.extra)g.npcs.remove(n);this.extra=[];
    for(const n of this.hidden)this.unhide(n);this.hidden.clear();
    for(const[b,S]of this.matSnap){const x=b.x,y=b.y,z=b.z,a=b.angle,st=b.state,ig=b.integrity;try{bodyApply(b,S);}catch(e){}b.x=x;b.y=y;b.z=z;b.angle=a;b.state=st;if(b.props)b.props.state=st;b.integrity=Math.min(ig,b.integrityMax);b._rMat=null;}this.matSnap.clear();
    for(const n of this.dressed)this.undress(n);this.dressed.clear();
    for(const a of this.sped){if(a.combat)a.combat.attrs.removeMod('realidade');a._rSp=null;}this.sped.clear();
    for(const[b,g0]of this.grav){b.gravMul=g0;b._rGrav=null;}this.grav.clear();}
  hide(n){if(n._rHid)return;n._rHid={x:n.x,y:n.y};n.x=n.px=this.g.world.width+3000+(n.id%40)*12;n.y=n.py=200+(n.id%60)*20;this.hidden.add(n);}
  unhide(n){const H=n._rHid;if(!H)return;n._rHid=null;const f=this.g.world.findFree(H.x,H.y,n.radius||6);n.x=n.px=f.x;n.y=n.py=f.y;if(n.ai)n.ai.path=null;}
  dress(n,pal){if(n._rPal===pal)return;if(!n._rDef0)n._rDef0=n.def;n.def=Object.assign({},n._rDef0,{look:JSON.parse(JSON.stringify(n._rDef0.look||{}))});const O=n.def.look.outfit||{};let i=0;
    for(const k of Object.keys(O))if(typeof O[k]==='string'&&O[k][0]==='#'&&!/sole|shoe|belt|buckle/i.test(k))O[k]=shade(pal[(i++ +n.id)%pal.length],/Dark/.test(k)?-0.25:/Light/.test(k)?0.15:0);n._rPal=pal;this.dressed.add(n);}
  undress(n){if(n._rDef0){n.def=n._rDef0;n._rDef0=null;}n._rPal=null;}
  // ---- aplicação preguiçosa perto da Mira ----
  update(dt){const g=this.g,p=g.player;if(this.supreme&&this.supreme.t!=null){this.supreme.t+=dt;}
    for(const F of this.fallen.slice())if(g.combat.time-F.t>30)this.fallen.splice(this.fallen.indexOf(F),1);
    if(!this.layers.length&&!this.hidden.size&&!this.matSnap.size&&!this.dressed.size&&!this.sped.size&&!this.grav.size)return;
    this.acc+=dt;if(this.acc<0.5)return;this.acc=0;const R2=620*620,MT=g.abilities&&g.abilities.matter,RL=g.reality;let budget=8;
    // materiais e gravidade dos objetos
    for(const b of g.physics.bodies){if(b.type!=='dynamic'||b.carried||b._pocket||(b.x-p.x)**2+(b.y-p.y)**2>R2)continue;
      const mat=this.val(b.x,b.y,'mat',null);if((b._rMat||null)!==mat&&MT&&budget>0){if(b._rMat&&this.matSnap.has(b)){const x=b.x,y=b.y,z=b.z,a=b.angle;bodyApply(b,this.matSnap.get(b));b.x=x;b.y=y;b.z=z;b.angle=a;this.matSnap.delete(b);b._rMat=null;}
        if(mat&&TRANSMUTE[mat]&&b.material!==mat){this.matSnap.set(b,bodySnap(b));const n0=RL?RL.list.length:0;try{MT.transmute(b,mat);}catch(e){}if(RL&&RL.list.length>n0)RL.list.splice(n0);b._rMat=mat;budget--;}}
      const gr=this.val(b.x,b.y,'grav',1);if(this.ruptures&&this.ruptures.some(q=>q.bodies.has(b)))continue;if(gr!==1&&b._rGrav!==gr){if(!this.grav.has(b))this.grav.set(b,baseGrav(b));b.gravMul=gr;b._rGrav=gr;b.sleeping=false;}else if(gr===1&&this.grav.has(b)){b.gravMul=this.grav.get(b);this.grav.delete(b);b._rGrav=null;}}
    // pessoas: população, roupas, rotinas e velocidade
    for(const n of g.npcs.list){if(n._rExtra)continue;const H=n._rHid,x=H?H.x:n.x,y=H?H.y:n.y;if((x-p.x)**2+(y-p.y)**2>R2*1.4)continue;
      const pop=this.val(x,y,'pop',1),hid=((n.id*2654435761)>>>0)%100/100>=Math.min(1,pop);if(hid&&!H&&n.combat&&n.combat.alive&&!n.seat)this.hide(n);else if(!hid&&H){this.unhide(n);this.hidden.delete(n);}
      if(n._rHid)continue;const pal=this.val(n.x,n.y,'clothes',null);if(pal)this.dress(n,pal);else if(n._rPal){this.undress(n);this.dressed.delete(n);}}
    for(const a of g.combat.allActors()){if(a===p||!a.combat||a._rHid||(a.x-p.x)**2+(a.y-p.y)**2>R2)continue;const L=this.layerAt(a.x,a.y,'speed');const r=L?(L.def.speed||1)*(R_SPEED[L.def.routine]||1):1;
      if(r!==1&&a._rSp!==r){a.combat.attrs.addMod({id:'realidade',key:'velocidade',mul:r});a._rSp=r;this.sped.add(a);}else if(r===1&&a._rSp){a.combat.attrs.removeMod('realidade');a._rSp=null;this.sped.delete(a);}}}
}
const realmOf=g=>{if(!g._realm){g._realm=new RealityManager(g);realityGroundFx(g);}return g._realm;};

// 8RM.1 Ganchos: tempo da realidade, desenho de construções e vegetação, NPCs escondidos, derrotados recentes
{const K=Chrono.prototype.k;Chrono.prototype.k=function(e){let k=K.call(this,e);const RM=this.g._realm;if(RM&&RM.layers.length&&e&&e!==this.g.player&&!e._pocket){const t=RM.val(e.x,e.y,'time',1);if(t!==1&&k>0)k*=t;}return k;};
 const B=Chrono.prototype.busy;Chrono.prototype.busy=function(){if(B.call(this))return true;const RM=this.g._realm;return!!(RM&&RM.layers.some(L=>L.def.time&&L.def.time!==1));};}
{const ED=Entity.prototype.draw;Entity.prototype.draw=function(c,...a){const g=window.SWP,RM=g&&g._realm;if(!RM||!RM.layers.length||!this.sprite||!this.isStatic)return ED.call(this,c,...a);
  const k=this.kind,prop=k==='building'?'build':(k==='tree'||k==='hedge'||k==='bush'||k==='planter')?'veg':null;if(!prop)return ED.call(this,c,...a);
  const tint=RM.val(this.x,this.y,prop,null);if(!tint)return ED.call(this,c,...a);const cv=realityTinted(RM,this.sprite,tint,g.renderer);if(!cv)return ED.call(this,c,...a);if(g.renderer._world===c&&g.renderer.blit(this,cv))return;c.drawImage(cv,this.sx,this.sy,this.sprite.w,this.sprite.h);};}
// no máximo 8 imagens tingidas novas por quadro: a cidade muda em alguns quadros, sem engasgo
function realityTinted(RM,spr,tint,R){let M=RM.tint.get(spr.canvas);if(!M){M=new Map();RM.tint.set(spr.canvas,M);}let cv=M.get(tint);if(cv)return cv;const Z=R&&R._sc;if(Z){if(Z.tf!==Z.frame){Z.tf=Z.frame;Z.tn=0;}if(++Z.tn>8)return null;}
  if(RM.tintN>260){RM.tint.clear();RM.tintN=0;M=new Map();RM.tint.set(spr.canvas,M);}const src=spr.canvas;cv=makeCanvas(src.width,src.height);const c=cv.getContext('2d');c.drawImage(src,0,0);
  if(tint==='gray'){c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.fillRect(0,0,cv.width,cv.height);c.globalCompositeOperation='destination-in';c.drawImage(src,0,0);}
  else{c.globalCompositeOperation='source-atop';c.fillStyle=tint;c.fillRect(0,0,cv.width,cv.height);}M.set(tint,cv);RM.tintN++;return cv;}
{const CD=Character.prototype.draw;Character.prototype.draw=function(...a){if(this._rHid)return;return CD.apply(this,a);};
 const CS=Character.prototype.drawShadow;Character.prototype.drawShadow=function(...a){if(this._rHid)return;return CS.apply(this,a);};}
{const RE=CombatSystem.prototype.removeEnemy;CombatSystem.prototype.removeEnemy=function(e){const RM=this.g._realm||realmOf(this.g);if(e&&!e._realityEcho&&!e._summoned&&!e._dreamEcho&&e.combat&&!e.combat.alive){RM.fallen.push({e,t:this.time,x:e.x,y:e.y,removed:true});if(RM.fallen.length>12)RM.fallen.shift();}return RE.call(this,e);};}
// Dreamwalking: as realidades alternativas entram na lista; a cidade inteira muda enquanto durar
for(const id of['retro','mistica','corrompida','personalizada']){const D=REALITY_DEFS[id];DREAM_REALMS.push({id:'alt_'+id,nome:D.nome,onde:'a cidade inteira',theme:D.theme||'escarlate',form:D.form||'variante_rubra',tint:'rgba(150,0,30,.1)',ecos:0,reality:id,find:W=>{const p=window.SWP.player;return{x:p.x,y:p.y};}});}
{const DS=DimManager.prototype.dreamStart;DimManager.prototype.dreamStart=function(realm){const r=DS.call(this,realm);if(realm&&realm.reality&&this.dream){const RM=realmOf(this.g);this.dream._prevReality=RM.cur;RM.switchTo(realm.reality,{quiet:true});}return r;};
 const DE=DimManager.prototype.dreamEnd;DimManager.prototype.dreamEnd=function(why){const D=this.dream,prev=D&&D.realm&&D.realm.reality?D._prevReality||'original':null;const r=DE.call(this,why);if(prev)realmOf(this.g).switchTo(prev,{quiet:true});return r;};}
// Fenda Dimensional: passagem para outra realidade (a Mira muda a realidade ativa ao atravessar)
{const SU=SpaceManager.prototype.update;SpaceManager.prototype.update=function(dt){const p=this.g.player,before=new Map();for(const P of this.passages)if(P.realB)before.set(P,P.cd.has(p));SU.call(this,dt);
  for(const[P,was]of before)if(!was&&P.cd.has(p)&&this.passages.includes(P)){const nearB=Math.hypot(p.x-P.b.x,p.y-P.b.y)<Math.hypot(p.x-P.a.x,p.y-P.a.y);realmOf(this.g).switchTo(nearB?P.realB:P.realA);}};}
{const FB=ABILITY_BEHAVIORS.mira_s_fenda.execute;ABILITY_BEHAVIORS.mira_s_fenda.execute=function(m,r){FB.call(this,m,r);const g=m.g,o=m.o,p=r.target,S=spaceOf(g),RM=realmOf(g),D=r.def;if(o._pocket||!CtxMenu.opts)return;
  CtxMenu.opts.splice(CtxMenu.opts.length,0,{label:'Para outra realidade',fn:()=>CtxMenu.open(g,'Fenda para outra realidade',[`Agora: ${RM.def(RM.cur).nome}`],RM.all().filter(d=>d.id!==RM.cur).map(d=>({label:d.nome,fn:()=>{if(!m.infinite()&&!o.combat.spend(m.cost(D))){m.fail(D,'energia insuficiente');return;}
    const a={x:p.x,y:p.y},b=g.world.findFree(p.x+46,p.y+10,8),P=S.openPassage(a,{x:b.x,y:b.y},D.duracao+6,'fenda');P.realA=RM.cur;P.realB=d.id;g.combat.sfx.play('sRift',p,1);m.note(`Fenda para a ${d.nome}: atravesse para mudar de realidade; a outra ponta leva de volta`);}})),p)});
  try{CtxMenu.open(g,'Fenda Dimensional',['Para onde a fenda leva?'],CtxMenu.opts.slice(),p);}catch(e){}};}

// 8RM.2 Cadastro das habilidades
const R_ORIG=(ref,c=false)=>({canonico:c,tipo:c?'Canônico, adaptado para o jogo':'Adaptação original do jogo',ref});
const RALT_BASE=Object.assign({},SP_BASE,{categoria:'realidades',sub:'Realidades alternativas',anim:'weave',moveMul:0.6,preparo:0.5,recuperacao:0.3,intensidade:{fonte:'dominio'},cancelaEm:['estado','derrota'],compat:['barreira'],canais:['maos'],maos:'ambas',duracao:0,area:0});
ABILITY_CATEGORIES.realidades={label:'Realidades alternativas',color:'#ff7aa0'};
Object.assign(STATUS_DEFS,{supColetiva:{label:'Poderes restringidos',icon:'⊗',color:'#ff7aa0',stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
  rupturaR:{label:'Propriedades rompidas',icon:'⚡',color:'#ffd2dc',blocks:{defend:true,dodge:true},stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true}});
Object.assign(ABILITY_DEFS,{
  mira_r_travessia:Object.assign({},RALT_BASE,{id:'mira_r_travessia',nome:'Travessia de Realidades',nomeEn:'Reality Crossing',icone:'mira_r_travessia',ativacao:'toque',alvo:'proprio',alcance:0,custo:30,recarga:8,preparo:1.2,
    desc:'Leva a Mira (e a cidade inteira à volta dela) para outra realidade: original, retrô, mística, corrompida, personalizada ou uma criada por você. Cada realidade guarda o próprio estado dos objetos; só a realidade ativa é aplicada. Também dá para atravessar por uma Fenda Dimensional ou pelo Dreamwalking.',
    vfx:'Onda de reescrita que percorre a cidade',sfx:'Acorde grave que muda de tom',ambiente:'Troca construções, materiais, vegetação, luz, população, roupas, rotinas, física, tempo e atmosfera',evolucao:'—',
    origem:R_ORIG('Inspirada em House of M e em Westview (WandaVision), onde a Feiticeira Escarlate substitui a realidade de uma região')}),
  mira_r_criacao:Object.assign({},RALT_BASE,{id:'mira_r_criacao',nome:'Criação de Realidade',nomeEn:'Reality Creation',icone:'mira_r_criacao',ativacao:'toque',alvo:'proprio',alcance:0,custo:20,recarga:4,preparo:0.6,
    desc:'Monta uma realidade alternativa nova, passo a passo: construções, materiais, vegetação, iluminação, população, roupas, rotinas, física, tempo e atmosfera. Ela usa o mapa e as entidades existentes (é a mesma cidade, reescrita) e fica guardada para usar quando quiser (até 6). Também edita a Realidade personalizada.',
    vfx:'Esboço da realidade nova em fios de luz',sfx:'Notas que se somam',ambiente:'—',evolucao:'—',origem:R_ORIG('Adaptação do jogo inspirada em House of M e Westview')}),
  mira_r_ruptura:Object.assign({},RALT_BASE,{id:'mira_r_ruptura',nome:'Ruptura da Realidade',nomeEn:'Reality Rupture',icone:'mira_r_ruptura',ativacao:'selecaoArea',alvo:'circulo',alcance:280,area:90,custo:28,recarga:14,duracao:8,
    desc:'Racha a realidade numa área por 8 s: o espaço se distorce, objetos ficam leves e flutuam, inimigos ficam lentos, sem defesa e tremem de lugar, e projéteis que entram se espalham. No Caos Absoluto a área é maior, dura 12 s e fere os inimigos dentro.',
    vfx:'Rachaduras luminosas no chão e no ar, fragmentos de vidro e distorção',sfx:'Vidro rachando e zumbido',ambiente:'Objetos flutuam enquanto durar',evolucao:'Mais forte no Caos Absoluto.',origem:R_ORIG('Adaptação do jogo')}),
  mira_r_colapso:Object.assign({},RALT_BASE,{id:'mira_r_colapso',nome:'Colapso Dimensional',nomeEn:'Dimensional Collapse',icone:'mira_r_colapso',ativacao:'toque',alvo:'proprio',alcance:0,custo:16,recarga:4,
    desc:'Encerra dimensões e manifestações dimensionais criadas antes: dimensão de bolso, fendas, portal ou dobra, prisões e banimentos, Dreamwalking e a realidade alternativa ativa (volta à original). Todos voltam em segurança ao mundo principal, em posições válidas.',
    vfx:'Implosão de espelhos e fragmentos voltando ao lugar',sfx:'Implosão abafada',ambiente:'Limpa dimensões encerradas',evolucao:'—',origem:R_ORIG('Adaptação do jogo')}),
  mira_r_reconstrucao:Object.assign({},RALT_BASE,{id:'mira_r_reconstrucao',nome:'Reconstrução da Realidade',nomeEn:'Reality Rebuild',icone:'mira_r_reconstrucao',ativacao:'selecaoArea',alvo:'circulo',alcance:280,area:120,custo:30,recarga:16,preparo:1,
    desc:'Uma onda devolve a área ao estado registrado do mundo: estruturas e objetos destruídos, danificados ou deslocados voltam, materiais transmutados voltam ao original, marcas e incêndios somem. Lugares ocupados ficam sem refazer; nada é duplicado. No Caos Absoluto, a área é muito maior.',
    vfx:'Fragmentos voltando ao lugar e rachaduras se fechando',sfx:'Rebobinar com sinos',ambiente:'Reconstrução progressiva',evolucao:'Área ×2,2 no Caos Absoluto.',origem:R_ORIG('Inspirada na restauração de Westview (WandaVision)',true)}),
  mira_r_identidade:Object.assign({},RALT_BASE,{id:'mira_r_identidade',nome:'Reescrita de Identidade',nomeEn:'Identity Rewrite',icone:'mira_r_identidade',ativacao:'selecaoAlvo',alvo:'qualquer',alcance:220,custo:22,recarga:8,
    desc:'Reescreve quem uma pessoa ou inimigo simulado é: nova identidade (nome e roupas), memória (esquece a Mira e o combate, ou passa a vê-la como amiga), comportamento (pacífico) e propriedades (vida, força ou velocidade). Dá para desfazer a qualquer momento usando de novo no mesmo alvo.',
    vfx:'Contorno do alvo se reescrevendo em linhas de luz',sfx:'Sussurro e sino',ambiente:'—',evolucao:'—',origem:R_ORIG('Inspirada em House of M e Westview, onde as pessoas recebem identidades e memórias novas',true)}),
  mira_r_supressao:Object.assign({},RALT_BASE,{id:'mira_r_supressao',nome:'Supressão Coletiva de Poderes',nomeEn:'Mass Power Suppression',icone:'mira_r_supressao',ativacao:'selecaoArea',alvo:'circulo',alcance:260,area:100,custo:26,recarga:16,duracao:12,
    desc:'Restringe uma categoria de habilidades dos inimigos numa área por 12 s: magia, golpes físicos, armas e disparos ou mobilidade (esquiva e corrida). A resistência mágica de cada um diminui o efeito e a chance de ser atingido; nunca é uma vitória automática.',
    vfx:'Selos de supressão girando no chão e sobre os alvos',sfx:'Selo se fechando',ambiente:'—',evolucao:'—',origem:R_ORIG('Inspirada em "No more mutants" (House of M), em escala local e temporária')}),
  mira_r_renascimento:Object.assign({},RALT_BASE,{id:'mira_r_renascimento',nome:'Renascimento pela Realidade',nomeEn:'Reality Rebirth',icone:'mira_r_renascimento',ativacao:'selecaoArea',alvo:'circulo',alcance:240,area:90,custo:40,recarga:30,preparo:1.4,
    desc:'Adaptação de jogabilidade: traz de volta uma pessoa ou inimigo derrotado na área nos últimos 30 s, desde que exista um registro válido do estado anterior dele (do registro temporal). Volta com parte da vida, no lugar registrado, como era antes.',
    vfx:'Silhueta se recompondo a partir de fios de luz',sfx:'Coro suave',ambiente:'—',evolucao:'—',origem:R_ORIG('Adaptação de jogabilidade (não canônica)')}),
  mira_r_suprema:XD('mira_r_suprema',{nome:'Caos Absoluto: Reescrita Suprema',nomeEn:'Supreme Rewrite',categoria:'absoluto',sub:'Reescrita suprema',ativacao:'toque',alvo:'proprio',alcance:0,custo:50,recarga:40,preparo:4,recuperacao:0.8,anim:'absRise',moveMul:0,canais:['maos','concentracao'],cancelaEm:['derrota'],
    desc:'Na escala de House of M: a Mira concentra energia e substitui a configuração de uma região grande (ou da cidade inteira) por outra realidade preparada, escolhendo quais propriedades reescrever. Inclui a opção de restaurar a realidade original. Funciona dentro dos limites do mundo do jogo.',
    vfx:'Coluna escarlate, céu rachado e onda de reescrita',sfx:'Coro grave crescente',ambiente:'Reescreve construções, materiais, vegetação, luz, população, roupas, rotinas, física, tempo e atmosfera',evolucao:'—',origem:R_ORIG('Inspirada em House of M (2005)',true)}),
});
const RALT_IDS=['mira_r_travessia','mira_r_criacao','mira_r_ruptura','mira_r_colapso','mira_r_reconstrucao','mira_r_identidade','mira_r_supressao','mira_r_renascimento'];
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(RALT_IDS.concat(['mira_r_suprema']).filter(i=>!A.disponiveis.includes(i)));
 ABILITY_SETS.push({id:'realidades',nome:'Realidades alternativas',slots:Array(10).fill(null)});A.sets[ABILITY_SETS.length-1]=RALT_IDS.slice();
 ABILITY_SETS.push({id:'supremaR',nome:'Reescrita suprema',slots:Array(10).fill(null)});A.sets[ABILITY_SETS.length-1]=['mira_r_suprema'];}
const RALT_SET_IDX=ABILITY_SETS.length-2,RSUP_SET_IDX=ABILITY_SETS.length-1;
const rAbs=m=>!!(m._abs&&m._abs.active);
const rRefund=(m,D)=>{if(!m.infinite()){const A=m.o.combat.attrs;A.en=Math.min(A.get('enMax'),A.en+m.cost(D));}};
const rPay=(m,D,c)=>{if(m.infinite()||m.o.combat.spend(c??m.cost(D)))return true;m.fail(D,'energia insuficiente');return false;};
// alvo da Reescrita de Identidade: qualquer pessoa ou inimigo vivo (não a Mira)
{const CK=AbilityManager.prototype.check;AbilityManager.prototype.check=function(def){const w=CK.call(this,def);if(w)return w;if(def&&def.categoria==='realidades'&&this.o._pocket)return'indisponível na dimensão de bolso';return null;};}

// 8RM.3 Comportamentos
function realityMenu(m,title,lines,fn,filter){const RM=realmOf(m.g);CtxMenu.open(m.g,title,lines,RM.all().filter(filter||(()=>true)).map(d=>({label:`${d.nome}${d.id===RM.cur?' (atual)':''}`,fn:()=>fn(d)})),{x:m.o.x,y:m.o.y});}
function creationWizard(m,D,target){const g=m.g,RM=realmOf(g),N=target||{id:'custom_'+Date.now().toString(36),nome:`Realidade criada ${RM.customs.length+1}`,desc:'Criada pela Mira.',custom:true,pop:1,routine:'normais',speed:1,grav:1,time:1};
  const steps=[['build','Construções'],['mat','Materiais dos objetos'],['veg','Vegetação'],['light','Iluminação'],['pop','População'],['clothes','Roupas das pessoas'],['routine','Rotinas'],['fisica','Regras físicas'],['time','Regras temporais'],['atmos','Atmosfera']];
  const step=i=>{if(i>=steps.length){finish();return;}const[k,label]=steps[i];CtxMenu.open(g,`Criação de Realidade · ${i+1}/${steps.length}: ${label}`,[N.nome],R_CHOICES[k].map(([n,v])=>({label:n,fn:()=>{if(k==='fisica'){N.grav=v.grav;N.speed=v.speed;}else N[k]=v;N.desc=(N.desc||'');step(i+1);}})).concat([{label:'↷ Pular este passo',fn:()=>step(i+1)}]),{x:m.o.x,y:m.o.y});};
  const finish=()=>{const summ=`${N.build?'construções':'—'} · ${N.mat||'materiais originais'} · luz ${N.light||'normal'} · população ×${N.pop} · tempo ×${N.time} · ${N.atmos||'sem atmosfera'}`;N.desc=`Criada pela Mira: ${summ}.`;
    if(!target){RM.customs.push(N);RM.trimCustoms(N);}RM.saveCustoms();if(RM.cur===N.id)RM.switchTo(N.id,{force:true});
    CtxMenu.open(g,`${N.nome} pronta`,[summ],[{label:'Entrar nela agora',fn:()=>{if(rPay(m,ABILITY_DEFS.mira_r_travessia,15))RM.switchTo(N.id);}},{label:'Guardar para depois',fn:()=>m.note(`${N.nome} guardada (Travessia de Realidades, Fenda ou Dreamwalking)`)}],{x:m.o.x,y:m.o.y});m.gainXp(D.id,4);};
  step(0);}
function rupture(m,p,R,dur){const g=m.g,RM=realmOf(g),cs=g.combat,abs=rAbs(m);const Z={x:p.x,y:p.y,R,t:0,dur,abs,seed:Math.random()*99,bodies:new Map(),acc:0};RM.ruptures=(RM.ruptures||[]);RM.ruptures.push(Z);
  for(const b of g.physics.bodies)if(b.type==='dynamic'&&!b.carried&&Math.hypot(b.x-p.x,b.y-p.y)<=R){const P=RM.ruptures.find(q=>q!==Z&&q.bodies.has(b)),S=P?P.bodies.get(b):{g0:baseGrav(b),m0:b.mass};Z.bodies.set(b,S);b.gravMul=-0.12;if(!P)bodyMass(b,b.mass*0.3); /* rupturas sobrepostas guardam sempre os valores originais */b.sleeping=false;b.vz+=60;b.av+=(Math.random()-0.5)*4;}
  for(const q of cs.projectiles.list)if(!q.dead&&Math.hypot(q.x-p.x,q.y-p.y)<=R){const a=Math.random()*TAU;q.dx=Math.cos(a);q.dy=Math.sin(a);}
  cs.sfx.play('rCrack',p,1);g.camera.addTrauma(abs?0.4:0.2);return Z;}
function ruptureUpdate(g,dt){const RM=g._realm;if(!RM||!RM.ruptures||!RM.ruptures.length)return;const cs=g.combat,o=g.player;
  for(const Z of RM.ruptures.slice()){Z.t+=dt;if(Z.t>=Z.dur){for(const[b,S]of Z.bodies){if(RM.ruptures.some(q=>q!==Z&&q.bodies.has(b)))continue;b.gravMul=S.g0;b._rGrav=null;RM.grav.delete(b);if(g.physics.bodies.includes(b))bodyMass(b,S.m0);b.sleeping=false;}for(const e of cs.enemies)if(e._rRup===Z){e._rRup=null;e.combat.attrs.removeMod('ruptura');}RM.ruptures.splice(RM.ruptures.indexOf(Z),1);continue;}
    Z.acc+=dt;if(Z.acc<0.5)continue;Z.acc=0;const inn=a=>Math.hypot(a.x-Z.x,a.y-Z.y)<=Z.R;
    for(const e of cs.enemies){if(!e.combat.alive||e._banished)continue;if(inn(e)){e.combat.status.add('rupturaR',{dur:0.8,source:o});if(e._rRup!==Z){e._rRup=Z;e.combat.attrs.addMod({id:'ruptura',key:'velocidade',mul:0.5});}
        if(Math.random()<0.35){const f=g.world.findFree(e.x+(Math.random()-0.5)*24,e.y+(Math.random()-0.5)*16,e.radius||6),x0=e.x,y0=e.y;e.x=e.px=f.x;e.y=e.py=f.y;VFX.timed(cs.fx,'sshard',{x:x0,y:y0,z:16,to:{x:f.x,y:f.y},dur:0.25,seed:e.id});}
        if(Z.abs)Mech.damage(g,o,e,{type:'energetico',amount:4,label:'Ruptura da Realidade',stagger:0.05});}else if(e._rRup===Z){e._rRup=null;e.combat.attrs.removeMod('ruptura');}}
    for(const q of cs.projectiles.list)if(!q.dead&&!q._rRup&&inn(q)){q._rRup=1;const a=Math.random()*TAU;q.dx=Math.cos(a);q.dy=Math.sin(a);}}}
function collapseMenu(m){const g=m.g,o=m.o,d=m.dim,S=g._space,RM=realmOf(g),items=[];const safe=(n,what)=>{m.note(`Colapso Dimensional: ${what}${n?` — ${n} entidade(s) de volta em segurança`:''}`);VFX.timed(g.combat.fx,'rwave',{x:o.x,y:o.y,z:0,r:260,dur:0.8,seed:9,rev:1});g.combat.sfx.play('rCollapse',o,1);};
  if(S&&S.pocket)items.push({label:'Dimensão de bolso',fn:()=>{const n=o._pocket?S.leavePocket('desfazer'):S.collapsePocketFromOutside();safe(n,'dimensão de bolso encerrada');}});
  if(S&&S.passages.length)items.push({label:`Fendas dimensionais (${S.passages.length})`,fn:()=>{const n=S.passages.length;for(const P of S.passages.slice())S.closePassage(P);safe(0,`${n} fenda(s) fechada(s)`);}});
  if(d&&d.portal)items.push({label:d.portal.dobra?'Dobra espacial':'Portal místico',fn:()=>{d.portal=null;safe(0,'passagem fechada');}});
  if(d&&d.banished.length)items.push({label:`Prisões e banimentos (${d.banished.length})`,fn:()=>{const n=d.banished.length;for(const B of d.banished.slice())d.unbanish(B);safe(n,'bolsões abertos');}});
  if(d&&d.dream)items.push({label:'Dreamwalking',fn:()=>{d.dreamEnd('colapso dimensional');safe(0,'Dreamwalking encerrado');}});
  if(RM.cur!=='original')items.push({label:`${RM.def(RM.cur).nome} (voltar à original)`,fn:()=>{RM.switchTo('original');safe(0,'realidade alternativa encerrada');}});
  if(RM.supreme)items.push({label:'Reescrita Suprema ativa',fn:()=>{RM.supreme=null;RM.rebuildLayers();RM.acc=1;safe(0,'reescrita desfeita');}});
  if(!items.length){m.fail(ABILITY_DEFS.mira_r_colapso,'não há dimensões ou manifestações dimensionais abertas');return false;}
  const orig=items.map(i=>i.fn);if(items.length>1)items.push({label:'Colapsar tudo',fn:()=>{for(const f of orig)try{f();}catch(e){}}});
  CtxMenu.open(g,'Colapso Dimensional',['Escolha o que encerrar; tudo volta em segurança'],items,{x:o.x,y:o.y});return true;}
function rebuildArea(m,p,R){const g=m.g,os=g.objects,cs=g.combat,o=m.o,RL=g.reality;let n=0,busy=0;const L=[];
  for(const{e,orig}of os.reg.values()){if(Math.hypot(orig.x-p.x,orig.y-p.y)>R||!os.isModified(e)||e.carried||e._pocket||e._banished)continue;L.push({e,orig,d:Math.hypot(orig.x-p.x,orig.y-p.y)});}
  L.sort((a,b)=>a.d-b.d);const Wv={x:p.x,y:p.y,R,t:0,dur:1.6,list:L,i:0,n:0,busy:0};(realmOf(g).rebuilds||(realmOf(g).rebuilds=[])).push(Wv);
  if(RL&&RL.list)for(const E of RL.list.slice().reverse()){const A=E.area;if(!A||E.hex)continue;if(Math.hypot(A.x-p.x,A.y-p.y)<=R+(A.r||0)&&/transmut|tema|propried|material|criad|matéria|reescrita amb/i.test((E.kind||'')+(E.label||''))){try{RL.revert(E);n++;}catch(err){}}}
  const E=os._env;if(E){const inR=q=>Math.hypot(q.x-p.x,q.y-p.y)<=R;E.marks=E.marks.filter(q=>!inR(q));E.fires=E.fires.filter(q=>!inR(q));}
  return{n:L.length+n};}
function rebuildUpdate(g,dt){const RM=g._realm;if(!RM||!RM.rebuilds||!RM.rebuilds.length)return;const os=g.objects,cs=g.combat;
  for(const W of RM.rebuilds.slice()){W.t+=dt;const front=W.R*Math.min(1,W.t/W.dur);while(W.i<W.list.length&&W.list[W.i].d<=front){const{e,orig}=W.list[W.i++];if((e.state==='destruido'||e._removed||e._wreck)&&xRebuildBlocked(g,e,g.player)){W.busy++;continue;}const was=e.state;os.restore(e);W.n++;
      VFX.timed(cs.fx,'xrebuild',{x:orig.x,y:orig.y,z:0,dur:0.6,cols:(MATERIALS[e.props.material]||MATERIALS.concreto).debris||['#999'],seed:e.id});}
    if(W.t>=W.dur+0.3){RM.rebuilds.splice(RM.rebuilds.indexOf(W),1);g.abilities.note(`Reconstrução da Realidade: ${W.n} objeto(s) de volta${W.busy?` · ${W.busy} lugar(es) ocupado(s)`:''}`);}}}
function identityMenu(m,t,D){const g=m.g,o=m.o,RL=g.reality||(g.reality=new RealityLog(g)),names=['Clara Vance','Otto Brenner','Lia Moreau','Dario Quint','Nina Ashby','Hugo Pell','Vera Lune','Theo Marsh'];
  const reg=(label,revert)=>{const E=RL.add({kind:'identidade',label:`Identidade de ${t.name}: ${label}`,target:t,area:{x:t.x,y:t.y,r:8},dur:Infinity,revert});(t._idEntries||(t._idEntries=[])).push(E);return E;};
  const done=msg=>{if(!rPay(m,D))return false;g.combat.sfx.play('rIdent',t,1);VFX.timed(g.combat.fx,'rident',{x:t.x,y:t.y,z:0,dur:1,seed:t.id||1});m.note(`Reescrita de Identidade: ${msg}`);m.gainXp(D.id,3);return true;};
  const opts=[
    {label:'Nova identidade (nome e roupas)',fn:()=>{const n0=t.name,d0=t.def,pal=R_CHOICES.clothes[1+((t.id||0)%4)][1];if(!done(`${n0} agora é ${names[(t.id||0)%names.length]}`))return;t.name=names[(t.id||0)%names.length];
      t.def=Object.assign({},d0,{look:JSON.parse(JSON.stringify(d0.look||{}))});const O=t.def.look.outfit||{};let i=0;for(const k of Object.keys(O))if(typeof O[k]==='string'&&O[k][0]==='#'&&!/sole|shoe|belt|buckle/i.test(k))O[k]=shade(pal[(i++)%pal.length],/Dark/.test(k)?-0.25:0);
      reg('nova identidade',()=>{t.name=n0;t.def=d0;});}},
    {label:'Memória: esquecer a Mira e o combate',fn:()=>{if(!done(`${t.name} esqueceu a Mira`))return;const mem0=t.memory?t.memory.slice():null;if(t.memory)t.memory.length=0;if(t.enemy){t.target=null;t.lastSeenT=-99;try{t.brain.set('c_patrulha');}catch(e){}}
      t._idForget=g.combat.time+12;reg('memórias apagadas',()=>{if(mem0&&t.memory)t.memory.splice(0,t.memory.length,...mem0);t._idForget=0;});}},
    {label:'Memória: a Mira é uma amiga (não ataca mais)',fn:()=>{if(!done(`${t.name} agora vê a Mira como amiga`))return;t._idFriend=true;if(t.enemy){t.target=null;try{t.brain.set('c_patrulha');}catch(e){}}if(t.memory)t.memory.push({type:'hex',text:'A Mira sempre foi minha amiga.',t:g.t,x:t.x,y:t.y,intensity:0.8,by:o});reg('amizade com a Mira',()=>{t._idFriend=false;});}},
    {label:'Comportamento: pacífico (para de lutar)',fn:()=>{if(!done(`${t.name} ficou pacífico`))return;t._idPeace=true;t._idFriend=true;if(t.enemy){t.target=null;try{t.brain.set('c_patrulha');}catch(e){}}const s=t.combat.status.add('em_calma',{dur:9999,source:o});if(s)s.power=6;
      reg('pacífico',()=>{t._idPeace=false;t._idFriend=false;t.combat.status.remove('em_calma');});}},
    {label:'Propriedades: mais vida (×1,5)',fn:()=>{if(!done(`${t.name} com mais vida`))return;t.combat.attrs.addMod({id:'id_hp',key:'hpMax',mul:1.5});reg('mais vida',()=>t.combat.attrs.removeMod('id_hp'));}},
    {label:'Propriedades: mais fraco (força ×0,5)',fn:()=>{if(!done(`${t.name} mais fraco`))return;t.combat.attrs.addMod({id:'id_f',key:'forca',mul:0.5});reg('mais fraco',()=>t.combat.attrs.removeMod('id_f'));}},
    {label:'Propriedades: mais rápido (×1,4)',fn:()=>{if(!done(`${t.name} mais rápido`))return;t.combat.attrs.addMod({id:'id_v',key:'velocidade',mul:1.4});reg('mais rápido',()=>t.combat.attrs.removeMod('id_v'));}},
  ];
  if(t._idEntries&&t._idEntries.length)opts.push({label:`Desfazer a reescrita (${t._idEntries.length} alteração(ões))`,fn:()=>{for(const E of t._idEntries.slice().reverse())try{RL.revert(E);}catch(e){}t._idEntries=[];m.note(`Identidade de ${t.name} restaurada`);}});
  CtxMenu.open(g,`Reescrita de Identidade · ${t.name}`,[t.enemy?'Inimigo':'Pessoa simulada'],opts,t);}
// inimigos "amigos" ou que esqueceram a Mira não a perseguem
{const EU=Enemy.prototype.update;Enemy.prototype.update=function(dt,world){const r=EU.call(this,dt,world);const g=this.game;if((this._idFriend||(this._idForget&&g.combat.time<this._idForget))&&this.target===g.player){this.target=null;try{this.brain.set('c_patrulha');}catch(e){}}return r;};}
const SUP_KINDS={magia:'Magia (conjurações)',fisico:'Golpes físicos',armas:'Armas e disparos',mobilidade:'Mobilidade (esquiva e corrida)'};
function suppressZone(m,p,R,kind,dur){const RM=realmOf(m.g);(RM.sups||(RM.sups=[])).push({x:p.x,y:p.y,R,kind,t:0,dur,acc:0,seed:Math.random()*99,pw:rAbs(m)?1.4:1});}
function suppressUpdate(g,dt){const RM=g._realm;if(!RM||!RM.sups||!RM.sups.length)return;const cs=g.combat,o=g.player;
  for(const Z of RM.sups.slice()){Z.t+=dt;if(Z.t>=Z.dur){RM.sups.splice(RM.sups.indexOf(Z),1);for(const e of cs.enemies)if(e._supZ===Z){e._supZ=null;e.combat.attrs.removeMod('supcol');}continue;}Z.acc+=dt;if(Z.acc<0.5)continue;Z.acc=0;
    for(const e of cs.enemies){if(!e.combat.alive)continue;const inn=Math.hypot(e.x-Z.x,(e.y-Z.y)/0.6)<=Z.R;if(!inn){if(e._supZ===Z){e._supZ=null;e.combat.attrs.removeMod('supcol');}continue;}
      const res=e.combat.attrs.get('resMagica')||0;if(Math.random()<res*0.6/Z.pw){cs.fx.text(e.x,e.y,40,'resistiu à supressão','#ffb0c0',8);continue;}const T=e.type&&e.type.attack||{};e.combat.status.add('supColetiva',{dur:0.8,source:o});
      if(Z.kind==='magia'&&ENEMY_TYPES[e.typeKey]&&ENEMY_TYPES[e.typeKey].magic){const s=e.combat.status.add('suprimido',{dur:0.8,source:o});if(s)s.power=4;}
      if(Z.kind==='fisico'&&T.kind==='melee')e.combat.status.add('armaFalha',{dur:0.8,source:o});
      if(Z.kind==='armas'&&T.kind==='ranged')e.combat.status.add('armaFalha',{dur:0.8,source:o});
      if(Z.kind==='mobilidade'){e.combat.status.add('semDefesa',{dur:0.8,source:o});if(e._supZ!==Z){e._supZ=Z;e.combat.attrs.addMod({id:'supcol',key:'velocidade',mul:0.55});}}}}}
function reviveList(g,p,R){const RM=realmOf(g),C=g._chrono,L=[];const add=(e,removed)=>{if(L.some(q=>q.e===e))return;const rec=C&&C.hist.get(e);const s=rec&&rec.s.slice().reverse().find(q=>q.alive&&q.hp>0);L.push({e,removed,s});};
  for(const e of g.combat.allActors())if(e!==g.player&&e.combat&&!e.combat.alive&&!e._realityEcho&&!e._dreamEcho&&!e._summoned&&Math.hypot(e.x-p.x,e.y-p.y)<=R)add(e,false);
  for(const F of RM.fallen)if(Math.hypot(F.x-p.x,F.y-p.y)<=R&&!F.e.combat.alive)add(F.e,true);return L;}
function revive(g,it){const e=it.e,s=it.s,cs=g.combat,W=g.world;if(!s)return'sem registro válido do estado anterior';const RM=realmOf(g);
  if(it.removed||!cs.enemies.includes(e)&&e.enemy){if(!cs.enemies.includes(e))cs.enemies.push(e);if(!W.dynamic.includes(e))W.addDynamic(e);if(!W.inspectables.includes(e))W.inspectables.push(e);RM.fallen=RM.fallen.filter(F=>F.e!==e);}
  e.combat.status.remove('derrotado');for(const k of[...e.combat.status.list.keys()])e.combat.status.remove(k);const A=e.combat.attrs;A.hp=Math.max(A.get('hpMax')*0.3,Math.min(A.get('hpMax'),s.hp*0.7));
  const f=W.findFree(s.x,s.y,(e.radius||6)+1);e.x=e.px=f.x;e.y=e.py=f.y;e.alpha=1;e.removeMe=false;if(e.ai){e.ai.timer=0;e.ai.path=null;e.ai.mode=null;}e.target=null;try{e.brain.set(e.enemy?'c_patrulha':'idle',{});}catch(err){}
  VFX.timed(cs.fx,'rident',{x:e.x,y:e.y,z:0,dur:1.2,seed:3});return null;}

Object.assign(ABILITY_BEHAVIORS,{
  mira_r_travessia:{execute(m,r){const D=r.def;rRefund(m,D);realityMenu(m,'Travessia de Realidades',[`Agora: ${realmOf(m.g).def(realmOf(m.g).cur).nome}`],d=>{if(!rPay(m,D))return;realmOf(m.g).switchTo(d.id);m.gainXp(D.id,3);},d=>d.id!==realmOf(m.g).cur);}},
  mira_r_criacao:{execute(m,r){const D=r.def,RM=realmOf(m.g);CtxMenu.open(m.g,'Criação de Realidade',[`${RM.customs.length} realidade(s) criada(s)`],[
      {label:'Criar uma realidade nova (passo a passo)',fn:()=>creationWizard(m,D,null)},
      {label:'Editar a Realidade personalizada',fn:()=>creationWizard(m,D,REALITY_DEFS.personalizada)},
      {label:'Criar uma realidade aleatória',fn:()=>{const N={id:'custom_'+Date.now().toString(36),nome:`Realidade criada ${RM.customs.length+1}`,custom:true};for(const k of['build','mat','veg','light','pop','clothes','routine','time','atmos']){const L=R_CHOICES[k];N[k]=L[(Math.random()*L.length)|0][1];}
        const f=R_CHOICES.fisica[(Math.random()*3)|0][1];N.grav=f.grav;N.speed=f.speed;N.desc='Criada ao acaso pela Mira.';RM.customs.push(N);RM.trimCustoms(N);RM.saveCustoms();m.note(`${N.nome} criada ao acaso — use a Travessia para entrar`);m.gainXp(D.id,3);}},
      ...(RM.customs.length?[{label:'Apagar a realidade criada mais antiga',fn:()=>{const d=RM.customs[0];if(RM.cur===d.id){m.fail(D,'saia dela antes');return;}RM.customs.shift();RM.states.delete(d.id);RM.saveCustoms();m.note(`${d.nome} apagada`);}}]:[])],{x:m.o.x,y:m.o.y});}},
  mira_r_ruptura:{execute(m,r){const p=r.target,abs=rAbs(m),R=m.areaOf(r.def)*m.power()*(abs?1.6:1),dur=abs?12:r.def.duracao;rupture(m,p,R,dur);m.note(`Ruptura da Realidade por ${dur} s${abs?' (Caos Absoluto: fere os inimigos dentro)':''}`);m.gainXp(r.def.id,3);}},
  mira_r_colapso:{execute(m,r){rRefund(m,r.def);const g=m.g;const D=r.def;const ok=collapseMenu(m);if(ok){const O=CtxMenu.opts;if(O)for(const it of O){const f=it.fn;it.fn=()=>{if(!rPay(m,D))return;f();m.gainXp(D.id,3);};}}}},
  mira_r_reconstrucao:{execute(m,r){const p=r.target,R=m.areaOf(r.def)*m.power()*(rAbs(m)?2.2:1);const res=rebuildArea(m,p,R);m.g.combat.sfx.play('rRebuild',p,1);VFX.timed(m.g.combat.fx,'rwave',{x:p.x,y:p.y,z:0,r:R,dur:1.6,seed:5,rev:1});m.gainXp(r.def.id,3);if(!res.n)m.note('Reconstrução da Realidade: nada para reconstruir na área');}},
  mira_r_identidade:{execute(m,r){const t=r.target;rRefund(m,r.def);if(!t||!t.combat||t===m.o||!t.combat.alive||t._summoned){m.fail(r.def,'escolha uma pessoa ou inimigo vivo (não a Mira)');return;}identityMenu(m,t,r.def);}},
  mira_r_supressao:{execute(m,r){const p=r.target,D=r.def,R=m.areaOf(D)*m.power(),dur=D.duracao+(rAbs(m)?6:0);rRefund(m,D);
      CtxMenu.open(m.g,'Supressão Coletiva de Poderes',['Escolha a categoria; a resistência mágica de cada inimigo diminui o efeito'],Object.entries(SUP_KINDS).map(([k,n])=>({label:n,fn:()=>{if(!rPay(m,D))return;suppressZone(m,p,R,k,dur);m.g.combat.sfx.play('rSeal',p,1);m.note(`Supressão Coletiva: ${n.toLowerCase()} por ${dur} s`);m.gainXp(D.id,3);}})),p);}},
  mira_r_renascimento:{execute(m,r){const g=m.g,p=r.target,D=r.def,R=m.areaOf(D)*m.power(),L=reviveList(g,p,R);rRefund(m,D);
      if(!L.length){m.fail(D,'ninguém derrotado na área nos últimos 30 s');return;}
      CtxMenu.open(g,'Renascimento pela Realidade',['Adaptação de jogabilidade: precisa de registro do estado anterior'],L.slice(0,6).map(it=>({label:`${it.e.name||'Alguém'}${it.s?'':' (sem registro)'}`,fn:()=>{if(!it.s){m.fail(D,'sem registro válido do estado anterior');return;}if(!rPay(m,D))return;const why=revive(g,it);if(why){rRefund(m,D);m.fail(D,why);return;}g.combat.sfx.play('rRebirth',it.e,1);m.note(`Renascimento pela Realidade: ${it.e.name} voltou como era antes`);m.gainXp(D.id,4);}})),p);}},
  mira_r_suprema:{prepTick(m,r){const o=m.o,u=clamp(r.t/r.def.preparo,0,1);if(Math.random()<0.7)fxConverge(m.g.combat.fx,o.x,o.y,(o.z||0)+18,60+120*u,2,[XSC,XGOLD,XWHITE],{dur:0.5,dz:12});if(o===m.g.player)m.g.camera.addTrauma(0.003+0.006*u);},
    execute(m,r){const g=m.g,o=m.o,RM=realmOf(g),D=r.def;const props=new Set(['build','mat','veg','light','pop','clothes','routine','speed','grav','time','atmos','ground']);let scope='regiao';
      const PROPS=[['build','construções'],['mat','materiais'],['veg','vegetação'],['light','iluminação'],['pop','população'],['clothes','roupas'],['routine','rotinas'],['grav','física'],['time','tempo'],['atmos','atmosfera']];
      const apply=d=>{const reg=scope==='cidade'?null:{x:o.x,y:o.y,R:560};const pp=new Set(props);if(pp.has('routine'))pp.add('speed');if(pp.has('build'))pp.add('ground');RM.supreme={def:d,props:pp,region:reg,t:0};RM.rebuildLayers();RM.acc=1;
        VFX.timed(g.combat.fx,'rwave',{x:o.x,y:o.y,z:0,r:reg?560:1600,dur:2.2,seed:13});g.combat.sfx.play('rSupreme',o,1.2);g.camera.addTrauma(0.6);m.note(`Reescrita Suprema: ${scope==='cidade'?'a cidade inteira':'a região'} reescrita como ${d.nome} (${[...props].filter(k=>PROPS.some(q=>q[0]===k)).length} propriedade(s))`);m.gainXp(D.id,6);};
      const menu=()=>CtxMenu.open(g,'Reescrita Suprema',[`Alcance: ${scope==='cidade'?'a cidade inteira':'região de raio 560'} · propriedades: ${PROPS.filter(q=>props.has(q[0])).map(q=>q[1]).join(', ')||'nenhuma'}`],[
        {label:'Escolher a realidade e reescrever',fn:()=>realityMenu(m,'Reescrever como…',['Realidades preparadas'],d=>apply(d),d=>d.id!=='original')},
        {label:`Alcance: ${scope==='cidade'?'cidade inteira':'região'} (trocar)`,fn:()=>{scope=scope==='cidade'?'regiao':'cidade';menu();}},
        {label:'Escolher as propriedades',fn:()=>{const sub=()=>CtxMenu.open(g,'Propriedades a reescrever',[],PROPS.map(([k,n])=>({label:`${props.has(k)?'☑':'☐'} ${n}`,fn:()=>{if(props.has(k))props.delete(k);else props.add(k);sub();}})).concat([{label:'↩ Voltar',fn:menu}]),{x:o.x,y:o.y});sub();}},
        {label:'Restaurar a realidade original',fn:()=>{RM.supreme=null;if(RM.cur!=='original')RM.switchTo('original');else{RM.rebuildLayers();}VFX.timed(g.combat.fx,'rwave',{x:o.x,y:o.y,z:0,r:900,dur:1.6,seed:2,rev:1});m.note('Reescrita Suprema: a realidade original foi restaurada');}}],{x:o.x,y:o.y});
      menu();}},
});
TRANS_IDS.push('mira_r_suprema');

// 8RM.4 Desenho: camada da realidade (chão, luz, atmosfera), rupturas, supressões, reconstruções e efeitos
VFX.TIMED_DRAW.rwave=function(c,e,u,t){const k=1-u,R=e.r*(e.rev?1-smooth01(u)*0.9:smooth01(u));c.save();c.globalCompositeOperation='lighter';for(const[w,col,a]of[[8,RSC,0.25],[3,RGOLD,0.5],[1.2,RCRACK,0.7]]){c.strokeStyle=`rgba(${col},${a*k})`;c.lineWidth=w;c.beginPath();c.ellipse(e.x,e.y,R,R*0.6,0,0,TAU);c.stroke();}
  const n=Math.min(48,10+Math.floor(R/20));for(let j=0;j<n;j++){const a=j*TAU/n+t*0.1;drawGlyph(c,e.x+Math.cos(a)*R,e.y+Math.sin(a)*R*0.6-4,3,a,j+500);}c.restore();};
VFX.TIMED_DRAW.rident=function(c,e,u,t){const k=1-u;c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const y=e.y-u*40-i*6,w=10-i;c.strokeStyle=`rgba(${RGOLD},${0.6*k})`;c.lineWidth=0.8;c.beginPath();c.moveTo(e.x-w,y);c.lineTo(e.x+w,y);c.stroke();}VFX.glow(c,e.x,e.y-16,18,RSC,0.35*k);c.restore();};
function rLight(c,mode,k){if(mode==='noite'){c.globalCompositeOperation='multiply';c.fillStyle=`rgba(60,60,110,${0.55*k})`;}else if(mode==='dourada'){c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,200,90,${0.4*k})`;}
  else if(mode==='escarlate'){c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,40,70,${0.38*k})`;}else if(mode==='mistica'){c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(150,80,255,${0.42*k})`;}else if(mode==='sepia'){c.globalCompositeOperation='color';c.fillStyle=`rgba(170,130,80,${0.35*k})`;}else return false;return true;}
function rAtmos(c,mode,v,t,clip){if(!mode)return;const n=mode==='neblina'?0:70,r=new RNG(7);c.save();if(clip)clip();
  if(mode==='neblina'){c.globalCompositeOperation='source-over';for(let i=0;i<6;i++){const x=v.x+((i*173+t*8)%(v.w+200))-100,y=v.y+v.h*(0.2+0.12*i);VFX.glow(c,x,y,v.w*0.18,'220,220,235',0.12);}c.restore();return;}
  c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const bx=r.next(),by=r.next(),sp=r.range(0.3,1);let x,y,col,a,s=1.2;
    if(mode==='cinzas'){x=v.x+((bx*v.w+t*12*sp)%v.w);y=v.y+((by*v.h+t*30*sp)%v.h);col=i%5?'150,140,140':'255,90,60';a=i%5?0.5:0.8;s=i%5?1.3:1;}
    else if(mode==='petalas'){x=v.x+((bx*v.w+t*20*sp+Math.sin(t+i)*10)%v.w);y=v.y+((by*v.h+t*18*sp)%v.h);col='255,160,200';a=0.6;s=1.6;}
    else if(mode==='vagalumes'){x=v.x+bx*v.w+Math.sin(t*0.7+i)*14;y=v.y+by*v.h+Math.cos(t*0.5+i*1.3)*10;col='170,255,190';a=0.35+0.45*Math.max(0,Math.sin(t*2+i*2.1));s=2;}
    else{x=v.x+((bx*v.w+t*6*sp)%v.w);y=v.y+((by*v.h-t*4*sp+v.h)%v.h);col='255,220,150';a=0.35;}
    if(mode==='vagalumes')VFX.glow(c,x,y,s*2,col,a);else{c.fillStyle=`rgba(${col},${a})`;c.fillRect(x,y,s,s);}}c.restore();}
function drawReality(c,g,t,lw,v){const RM=g._realm;if(!RM)return;c.save();
  for(const L of RM.layers){const d=L.def,k=L.region?Math.min(1,(L.t||0)/1.5+0.001):1,clip=L.region?()=>{c.beginPath();c.ellipse(L.region.x,L.region.y,L.region.R,L.region.R*0.6,0,0,TAU);c.clip();}:null;
    if((!L.props||L.props.has('light'))&&d.light){c.save();if(clip)clip();if(rLight(c,d.light,Math.min(1,k)))c.fillRect(v.x-20,v.y-20,v.w+40,v.h+40);c.restore();}
    if(!L.props||L.props.has('atmos'))rAtmos(c,d.atmos,v,t,clip);
    if(L.region){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${RGOLD},.35)`;c.lineWidth=2*lw;c.setLineDash([10*lw,6*lw]);c.beginPath();c.ellipse(L.region.x,L.region.y,L.region.R,L.region.R*0.6,0,0,TAU);c.stroke();c.restore();}}
  for(const Z of RM.ruptures||[]){const a=Math.min(1,Z.t/0.3)*Math.min(1,(Z.dur-Z.t)/0.6),r=new RNG((Z.seed*53)|0);c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<14;i++){let x=Z.x,y=Z.y;const an=r.next()*TAU;c.strokeStyle=`rgba(${i%3?RCRACK:RSC},${0.7*a})`;c.lineWidth=(i%3?0.8:1.6)*lw;c.beginPath();c.moveTo(x,y);for(let s=0;s<5;s++){const d=Z.R*0.2*(s+1)/1.1;x=Z.x+Math.cos(an+r.range(-0.2,0.2))*d;y=Z.y+Math.sin(an+r.range(-0.2,0.2))*d*0.6;c.lineTo(x,y);}c.stroke();}
    for(let i=0;i<10;i++){const an=r.next()*TAU+t*0.4,d=Z.R*r.range(0.2,0.9),x=Z.x+Math.cos(an)*d,y=Z.y+Math.sin(an)*d*0.6-r.range(10,40)+Math.sin(t*2+i)*3,s=r.range(2,5);c.strokeStyle=`rgba(${RCRACK},${0.6*a})`;c.lineWidth=0.7*lw;c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*0.7,y+s*0.4);c.lineTo(x-s*0.6,y+s*0.5);c.closePath();c.stroke();}
    c.restore();VFX.distort(c,Z.x,Z.y-12,Z.R*0.5,0.07*a,true);}
  for(const Z of RM.sups||[]){const a=Math.min(1,Z.t/0.3)*Math.min(1,(Z.dur-Z.t)/0.5);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,120,160,${0.5*a})`;c.lineWidth=1.2*lw;c.beginPath();c.ellipse(Z.x,Z.y,Z.R,Z.R*0.6,0,0,TAU);c.stroke();
    for(let j=0;j<8;j++){const an=j*TAU/8-t*0.3,x=Z.x+Math.cos(an)*Z.R*0.8,y=Z.y+Math.sin(an)*Z.R*0.48;c.beginPath();c.arc(x,y,4,0,TAU);c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.stroke();}
    for(const e of g.combat.enemies)if(e.combat.status.has('supColetiva')){c.beginPath();c.arc(e.x,e.y-36,3.5,0,TAU);c.moveTo(e.x-2.5,e.y-38.5);c.lineTo(e.x+2.5,e.y-33.5);c.stroke();}c.restore();}
  c.restore();}
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);drawReality(c,g,t,1/cam.zoom,v);};}
// tinta do chão da realidade (antes das entidades)
function realityGroundFx(g){const W=g.world;if(W._rGround)return;W._rGround=true;W.groundFx.push({b:{x:0,y:0,w:W.width,h:CONFIG.world.height},draw:(c,t)=>{const RM=g._realm;if(!RM)return;for(const L of RM.layers){if(L.props&&!L.props.has('ground')&&!L.props.has('build'))continue;const col=L.def.ground;if(!col)continue;c.save();
  if(L.region){c.beginPath();c.ellipse(L.region.x,L.region.y,L.region.R,L.region.R*0.6,0,0,TAU);c.clip();}c.fillStyle=col;c.fillRect(0,0,W.width,CONFIG.world.height);c.restore();}}});}
Object.assign(ICON_COLORS,{mira_r_travessia:'#ff7aa0',mira_r_criacao:'#ffd696',mira_r_ruptura:'#ffd2dc',mira_r_colapso:'#c8a0ff',mira_r_reconstrucao:'#a0ffc8',mira_r_identidade:'#ffb0d0',mira_r_supressao:'#ff7aa0',mira_r_renascimento:'#fff0b0',mira_r_suprema:'#ff3a5a'});
Object.assign(ICON_DRAW,{
  mira_r_travessia:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.38,s/2,s*0.24,0,TAU);c.stroke();c.beginPath();c.arc(s*0.62,s/2,s*0.24,0,TAU);c.stroke();}),
  mira_r_criacao:tkIcon((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.3,0,TAU);c.stroke();c.beginPath();c.moveTo(s/2,s*0.28);c.lineTo(s/2,s*0.72);c.moveTo(s*0.28,s/2);c.lineTo(s*0.72,s/2);c.stroke();}),
  mira_r_ruptura:tkIcon((c,s)=>{c.beginPath();c.moveTo(s/2,s*0.1);c.lineTo(s*0.42,s*0.4);c.lineTo(s*0.58,s*0.5);c.lineTo(s*0.4,s*0.9);c.moveTo(s*0.42,s*0.4);c.lineTo(s*0.2,s*0.5);c.moveTo(s*0.58,s*0.5);c.lineTo(s*0.82,s*0.42);c.stroke();}),
  mira_r_colapso:tkIcon((c,s)=>{for(let i=0;i<6;i++){const a=i*TAU/6;c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.38,s/2+Math.sin(a)*s*0.38);c.lineTo(s/2+Math.cos(a)*s*0.12,s/2+Math.sin(a)*s*0.12);c.stroke();}c.beginPath();c.arc(s/2,s/2,s*0.08,0,TAU);c.fill();}),
  mira_r_reconstrucao:tkIcon((c,s)=>{c.strokeRect(s*0.25,s*0.4,s*0.5,s*0.42);c.beginPath();c.moveTo(s*0.2,s*0.42);c.lineTo(s/2,s*0.18);c.lineTo(s*0.8,s*0.42);c.stroke();c.beginPath();c.arc(s*0.82,s*0.2,s*0.08,0,TAU*0.75);c.stroke();}),
  mira_r_identidade:tkIcon((c,s)=>{c.beginPath();c.arc(s/2,s*0.36,s*0.14,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.24,s*0.86);c.quadraticCurveTo(s/2,s*0.5,s*0.76,s*0.86);c.stroke();c.beginPath();c.moveTo(s*0.7,s*0.2);c.lineTo(s*0.86,s*0.36);c.stroke();}),
  mira_r_supressao:tkIcon((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.32,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.28,s*0.28);c.lineTo(s*0.72,s*0.72);c.stroke();}),
  mira_r_renascimento:tkIcon((c,s)=>{c.beginPath();c.arc(s/2,s*0.3,s*0.1,0,TAU);c.stroke();c.beginPath();c.moveTo(s/2,s*0.4);c.lineTo(s/2,s*0.7);c.moveTo(s*0.3,s*0.5);c.lineTo(s*0.7,s*0.5);c.stroke();for(const x of[0.2,0.8])c.fillRect(s*x,s*0.8,s*0.04,s*0.04);}),
  mira_r_suprema:XI((c,s)=>{c.beginPath();c.moveTo(s*0.2,s*0.8);c.lineTo(s*0.2,s*0.35);c.lineTo(s*0.38,s*0.55);c.lineTo(s/2,s*0.2);c.lineTo(s*0.62,s*0.55);c.lineTo(s*0.8,s*0.35);c.lineTo(s*0.8,s*0.8);c.closePath();c.stroke();}),
});
Object.assign(SFX,{
  rShift:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:110,f1:165,dur:1.2,g:0.1*g,a:0.2});S.tone(o,t+0.2,{type:'triangle',f0:440,f1:660,dur:0.8,g:0.03*g,a:0.1});},
  rCrack:(S,o,t,g)=>{for(let i=0;i<5;i++)S.tone(o,t+i*0.04,{type:'square',f0:2400-i*300,f1:1800-i*200,dur:0.04,g:0.03*g,lp:3000});S.tone(o,t,{type:'sine',f0:90,f1:60,dur:0.8,g:0.08*g});},
  rCollapse:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:300,f1:40,dur:0.7,g:0.1*g,a:0.01});},
  rRebuild:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:200,f1:600,dur:0.6,g:0.04*g,lp:1500,a:0.1});for(const[f,d]of[[784,0.4],[988,0.55]])S.tone(o,t+d,{type:'sine',f0:f,f1:f,dur:0.6,g:0.03*g});},
  rIdent:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:520,f1:780,dur:0.4,g:0.04*g,a:0.1});},
  rSeal:(S,o,t,g)=>{for(let i=0;i<3;i++)S.tone(o,t+i*0.08,{type:'square',f0:300-i*40,f1:280-i*40,dur:0.08,g:0.04*g,lp:1200});},
  rRebirth:(S,o,t,g)=>{for(const[f,d]of[[523,0],[659,0.12],[784,0.24],[1046,0.36]])S.tone(o,t+d,{type:'sine',f0:f,f1:f,dur:1,g:0.035*g,a:0.15});},
  rSupreme:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:55,f1:110,dur:2.5,g:0.14*g,a:0.6});for(const[f,d]of[[220,0.3],[277,0.6],[330,0.9],[440,1.2]])S.tone(o,t+d,{type:'sine',f0:f,f1:f,dur:1.8,g:0.03*g,a:0.3});},
});
