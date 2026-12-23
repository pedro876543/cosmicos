/* ---------- 8O. HEX E MANIPULAÇÃO DA REALIDADE (ETAPA 13B) ----------
   Hex (T): região hexagonal onde a Mira reescreve as regras da realidade. Criação com prévia (rolagem muda o tamanho), concentração e
   expansão da barreira; editor (T sobre o Hex) com Ambiente, Personagens, Física, Tempo, Magia, Temas, tamanho, persistência e desfazer.
   Quem entra é transformado conforme as regras; ao sair, volta ao estado anterior (ou mantém, se as alterações forem persistentes).
   Poderes de realidade: Reescrita individual, Supressão de poderes, Probabilidade avançada, Reversão local, Criação de entidades,
   Realidade vinculada, Expulsão, Reescrita ambiental e a Reescrita da Realidade (suprema, local). Tudo passa pelo RealityLog. */

// 8O.1 Estados e entidades
Object.assign(STATUS_DEFS,{
  hexRotina:{label:'Rotina do Hex',icon:'⬡',color:'#ff6a8a',stack:'refresh',cancelOn:['derrotado'],magic:true,mental:true},
  semDefesa:{label:'Sem defesa',icon:'⊘',color:'#ff9a7a',blocks:{defend:true,dodge:true},stack:'max',cancelOn:['derrotado'],magic:true,neg:true},
  hexFlutua:{label:'Gravidade alterada',icon:'⇡',color:'#ff9ac0',blocks:{dodge:true},stack:'refresh',cancelOn:['derrotado'],magic:true},
});
MIND_KEYS.push('hexRotina');
const crimsonLook=(base,k)=>r=>{const L=base(r);L.accColor='#ff3a5a';if(L.outfit)for(const key of Object.keys(L.outfit))if(typeof L.outfit[key]==='string'&&L.outfit[key][0]==='#'&&!/sole|shoe|buckle/i.test(key))L.outfit[key]=shade(k,/Dark/.test(key)?-0.3:/Light/.test(key)?0.2:-0.05);return L;};
ENEMY_TYPES.guardiao=Object.assign({},ENEMY_TYPES.brawler,{label:'Guardião escarlate',short:'Entidade criada',hp:110,look:crimsonLook(ENEMY_TYPES.brawler.look,'#8a1a2e'),summon:true});
ENEMY_TYPES.espirito=Object.assign({},ENEMY_TYPES.brawler,{label:'Espírito animal',short:'Entidade criada',hp:45,scale:0.62,build:0.8,walk:110,run:200,radius:4.6,look:crimsonLook(ENEMY_TYPES.brawler.look,'#c83a5a'),
  attack:Object.assign({},ENEMY_TYPES.brawler.attack,{name:'Mordida espectral',damage:6,range:15}),summon:true});
ENEMY_TYPES.figura=Object.assign({},ENEMY_TYPES.shooter,{label:'Figura escarlate',short:'Entidade criada',hp:60,look:crimsonLook(ENEMY_TYPES.shooter.look,'#a02a48'),summon:true});

// 8O.2 Regiões: hexágono (polígono achatado como o chão) ou círculo
function hexPoly(x,y,R){const P=[];for(let k=0;k<6;k++){const a=k*Math.PI/3;P.push({x:x+Math.cos(a)*R,y:y+Math.sin(a)*R*0.6});}return P;}
const REGION=(o)=>Object.assign({inside(px,py){return this.poly?pointInPoly(px,py,this.poly):Math.hypot(px-this.x,(py-this.y)/0.6)<this.R;}},o);
// temas: usam materiais, objetos, roupas e iluminação (não só filtro de cor)
const THEMES={
  moderna:{nome:'Cidade moderna',mat:'metal',spawn:['poste','arvore'],pal:['#3a4a5a','#5a6a7a','#2a3a4a','#d0d0d8'],ground:null,build:'moderno'},
  retro:{nome:'Cidade retrô',mat:'madeira',spawn:['mesa','cadeira'],pal:['#8a5a3a','#c09060','#6a7a5a','#d8b080'],ground:'rgba(190,140,70,.20)',build:'tijolo',light:'dourada'},
  pb:{nome:'Preto e branco',mat:'pedra',spawn:[],pal:['#202020','#606060','#a0a0a0','#e0e0e0'],ground:'gray',build:'cinza'},
  jardim:{nome:'Jardim encantado',mat:'flores',spawn:['arvore','arvore','cristal'],flowers:5,pal:['#e080b0','#80c080','#f0d080','#a0a0f0'],ground:'rgba(80,170,90,.20)',build:'hera'},
  ruinas:{nome:'Ruínas mágicas',mat:'pedra',spawn:['muro','rocha','rocha'],pal:['#6a5a4a','#8a7a6a','#4a4038','#b0a090'],ground:'rgba(150,135,110,.22)',build:'pedra'},
  corrompida:{nome:'Realidade corrompida',mat:'cristal',spawn:['cristal','cristal'],pal:['#2a0a3a','#4a1a5a','#1a0a1a','#7a2a8a'],ground:'rgba(60,0,70,.22)',build:'corrompido',light:'noite'},
  escarlate:{nome:'Ambiente escarlate',mat:'ouro',spawn:['cristal'],pal:['#8a1a2e','#c83a4a','#5a0a1a','#f0a0b0'],ground:'rgba(210,20,60,.10)',build:'escarlate',light:'escarlate'},
  personalizada:{nome:'Realidade personalizada',custom:true},
};
const BUILD_STYLE={moderno:'rgba(120,170,220,.22)',tijolo:'rgba(170,80,50,.28)',cinza:'gray',hera:'rgba(60,140,60,.30)',pedra:'rgba(150,140,120,.30)',corrompido:'rgba(90,20,110,.35)',escarlate:'rgba(220,30,70,.30)'};
const HEX_IDENT=['Vizinha Sorridente','Vizinho do Leiteiro','Morador da Rua Calma','Senhora das Tortas','Carteiro Simpático','Vendedor de Sorvete','Professora do Bairro','Jardineiro Feliz'];

// 8O.3 Gerenciador do Hex e das reescritas
class HexManager{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.hex=null;this.placing=null;this.zones=[];this.waves=[];this.summons=[];this.themeZones=[];}
  get R(){return this.g.reality||(this.g.reality=new RealityLog(this.g));}
  maxR(){return 110+25*(this.M.lv('mira_hex')-1);}
  press(){const M=this.M,o=this.o,w=this.g.mouseWorld;if(this.placing){this.confirm();return;}
    if(this.hex){if(this.hex.region.inside(w.x,w.y)||this.hex.region.inside(o.x,o.y))this.editor();else M.note('Use T sobre o Hex para abrir o editor');return;}
    this.placing={R:Math.min(90,this.maxR())};M.note('Hex: escolha o local (rolagem muda o tamanho; clique ou T confirma; Esc cancela)');}
  confirm(){const M=this.M,p=this.placePoint(),R=this.placing.R;this.placing=null;const r=M.start(M.def('mira_hex_foco'),{target:{x:p.x,y:p.y,R}});if(r)M.note('Hex: concentrando energia...');}
  placePoint(){const o=this.o,w=this.g.mouseWorld,d=Math.hypot(w.x-o.x,w.y-o.y),k=d>260?260/d:1;return{x:o.x+(w.x-o.x)*k,y:o.y+(w.y-o.y)*k};}
  activate(x,y,R){const H={x,y,R,t:0,grow:0,rules:{grav:'normal',massMul:1,resMul:1,suspend:false,speedMul:1,time:'normal',freeze:false,suppress:false,protect:false,amplify:false,runes:false,enchant:false,
      light:null,build:null,theme:null,clothes:null,emotion:null,memory:false,routine:null,ident:false,persist:false},inside:new Map(),bound:[],entries:[]};
    H.region=REGION({x,y,R,poly:hexPoly(x,y,R),hex:true});this.hex=H;this.g.camera.addTrauma(0.2);this.g.combat.sfx.play('flyUp',{x,y},1.2);this.M.note(`Hex criado (raio ${Math.round(R)})`);this.M.emit('hex:criado',{H});return H;}
  resize(k){const H=this.hex;if(!H)return;H.R=clamp(H.R*k,60,this.maxR());H.region.R=H.R;H.region.poly=hexPoly(H.x,H.y,H.R);this.M.note(`Hex ${k>1?'ampliado':'reduzido'}: raio ${Math.round(H.R)}`);}
  undo(){const H=this.hex;if(!H)return;for(const[e]of H.inside)this.exit(e,true);for(const E of H.entries.slice())if(!H.rules.persist||E.temp)this.R.revert(E);
    for(const b of H.bound){if(b.enemy)this.unsummon(b);else if(this.M.matter)this.M.matter.dematerialize(b);}H.bound.length=0;this.hex=null;this.M.note('Hex desfeito: a realidade volta ao normal');this.M.emit('hex:desfeito',{});
    this.waves.push({x:H.x,y:H.y,R:H.R,t:0,dur:0.9,col:'255,200,215',done:new Set(),apply:null});}
  log(o,H){const E=this.R.add(o);if(H){H.entries.push(E);E.hex=true;}return E;}
  // entrada e saída: transforma quem entra; ao sair desfaz (ou mantém, se persistente)
  enter(e){const H=this.hex,R=H.rules,S={};H.inside.set(e,S);this.ripple(e);
    if(e instanceof PhysicsBody){S.g0=baseGrav(e);S.m0=e.mass;S.i0=e.integrityMax;if(R.massMul!==1)bodyMass(e,e.mass*R.massMul);if(R.resMul!==1){e.integrityMax=Math.round(e.integrityMax*R.resMul);e.integrity=Math.min(e.integrity*R.resMul,e.integrityMax);}return;}
    if(!e.combat||e===this.o)return;this.applyChar(e,S);}
  exit(e,force){const H=this.hex,S=H&&H.inside.get(e);if(!S)return;H.inside.delete(e);if(!force)this.ripple(e);const keep=H.rules.persist&&!force;
    if(e instanceof PhysicsBody){e.gravMul=S.g0;e._rGrav=null;/* a realidade ativa, se houver, reaplica a dela */if(!e._gone){if(S.m0&&!keep)bodyMass(e,S.m0);if(S.i0&&!keep){e.integrityMax=S.i0;e.integrity=Math.min(e.integrity,S.i0);}}return;}
    if(!e.combat)return;for(const k of['hexRotina','hexFlutua'])e.combat.status.remove(k);e.combat.attrs.removeMod('hexvel');e.combat.attrs.removeMod('hextime');
    if(!keep){if(S.bio&&e._bioOrig){e.def=e._bioOrig.def;e._bioOrig=null;}if(S.name0){e.name=S.name0;}if(S.mem&&e.memory)e.memory=e.memory.filter(m=>m!==S.mem);}}
  applyChar(e,S){const R=this.hex.rules,th=R.theme&&THEMES[R.theme];
    if((R.clothes||th&&th.pal)&&e.def&&!S.bio&&!e.enemy){const pal=R.clothes==='aleatorio'?['#7a2a4a','#2a5a7a','#3a7a3a','#7a6a2a','#4a2a7a']:(th&&th.pal)||['#8a1a2e','#c83a4a'];if(!e._bioOrig){e._bioOrig={def:e.def};e.def=Object.assign({},e.def,{look:JSON.parse(JSON.stringify(e.def.look||{})),body:Object.assign({},e.def.body)});}
      const O=e.def.look.outfit||{};let i=0;for(const k of Object.keys(O))if(typeof O[k]==='string'&&O[k][0]==='#'&&!/sole|shoe|belt|buckle/i.test(k))O[k]=shade(pal[(i++ +e.id)%pal.length],/Dark/.test(k)?-0.25:0);S.bio=true;}
    if(R.ident&&!e.enemy&&!S.name0){S.name0=e.name;e.name=HEX_IDENT[e.id%HEX_IDENT.length];}
    if(R.memory&&e.memory&&!S.mem){S.mem={type:'hex',text:'Sempre morei aqui. Tudo é perfeito.',t:this.g.t,x:e.x,y:e.y,intensity:0.6,by:null};e.memory.push(S.mem);}}
  ripple(e){this.waves.push({x:e.x,y:e.y,R:10,t:0,dur:0.4,col:'255,120,150',done:new Set(),apply:null,small:true});}
  // regras aplicadas continuamente a quem está dentro
  update(dt){const g=this.g,cs=g.combat,o=this.o,H=this.hex;
    for(const W of this.waves.slice()){W.t+=dt;const rad=W.R*smooth01(Math.min(1,W.t/W.dur));if(W.apply){for(const a of cs.allActors())if(!W.done.has(a)&&Math.hypot(a.x-W.x,(a.y-W.y)/0.6)<rad){W.done.add(a);W.apply(a);}
        for(const b of g.physics.bodies)if(!W.done.has(b)&&Math.hypot(b.x-W.x,(b.y-W.y)/0.6)<rad){W.done.add(b);W.apply(b);}}if(W.t>=W.dur&&W.end){const E=W.end;W.end=null;try{E();}catch(err){}}if(W.t>=W.dur+0.3)this.waves.splice(this.waves.indexOf(W),1);}
    for(const Z of this.zones.slice()){Z.t+=dt;if(Z.t>=Z.dur){this.zones.splice(this.zones.indexOf(Z),1);continue;}this.zoneTick(Z,dt);}
    for(const Z of this.themeZones.slice()){Z.t+=dt;if(Z.t>=Z.dur){this.themeZones.splice(this.themeZones.indexOf(Z),1);if(Z.end)Z.end();}}
    for(const s of this.summons.slice()){s.lifeT-=dt;if(s.lifeT<=0||!s.combat.alive)this.unsummon(s);}
    if(!H)return;H.t+=dt;H.grow=Math.min(1,H.t/1.2);const R=H.rules,rg=H.region;
    const ents=cs.allActors().concat(g.physics.bodies);for(const e of ents){const inn=H.grow>=1&&rg.inside(e.x,e.y)&&!e._gone;const was=H.inside.has(e);if(inn&&!was)this.enter(e);else if(!inn&&was)this.exit(e);}
    for(const[e,S]of H.inside){if(e instanceof PhysicsBody){const gm={normal:S.g0,reduzida:0.35,nula:-0.02,invertida:-0.25}[R.grav];e.gravMul=gm;if(R.grav!=='normal')e.sleeping=false;
        if(R.time==='lenta'){e.vx*=Math.exp(-2*dt);e.vy*=Math.exp(-2*dt);}continue;}
      if(e===o){o._hexAmp=R.amplify?1:0;if(R.protect){const s=o.combat.status.add('runaProtecao',{dur:0.3,source:o});if(s)s.power=3;}if(R.enchant){const s=o.combat.status.add('encantado',{dur:0.5,source:o});if(s)s.power=3;}continue;}
      if(!e.combat||!e.combat.alive)continue;const A=e.combat.attrs,foe=e.combat.team!==o.combat.team;
      const sm=R.speedMul*(R.time==='lenta'?0.4:R.time==='rapida'?1.6:1);if(sm!==1)A.addMod({id:'hexvel',key:'velocidade',mul:sm});else A.removeMod('hexvel');
      const fl=R.suspend?16:R.grav==='invertida'?20:R.grav==='nula'?7:0;if(fl){e.combat.status.add('hexFlutua',{dur:0.3,source:o});e.vz=clamp((fl-(e.z||0))*4,-80,80)+PHYS.gravity*dt;}else e.combat.status.remove('hexFlutua');
      if(R.freeze&&foe){const s=e.combat.status.add('paralisado',{dur:0.3,source:o});if(s)s.power=4;}
      if(R.suppress&&foe){const T=ENEMY_TYPES[e.typeKey];if(T&&T.magic){const s=e.combat.status.add('suprimido',{dur:0.3,source:o});if(s)s.power=4;}}
      if(R.protect&&!foe){const s=e.combat.status.add('runaProtecao',{dur:0.3,source:o});if(s)s.power=3;}
      if(R.enchant&&!foe){const s=e.combat.status.add('encantado',{dur:0.5,source:o});if(s)s.power=3;}
      if(R.emotion){const k=MIND_EMOTIONS[R.emotion]&&MIND_EMOTIONS[R.emotion].k;if(k){const s=e.combat.status.add(k,{dur:0.5,source:o});if(s)s.power=3;if(k==='em_calma'&&e.enemy&&e.target===o){e.target=null;e.brain.set('c_patrulha');}}}
      if(R.routine&&!e.enemy&&e.brain){const s=e.combat.status.add('hexRotina',{dur:0.5,source:o});if(s){s.power=3;if(e.brain.stateName!=='m_mente')e.brain.set('m_mente');e._cmd=R.routine==='passear'?{k:'passear'}:R.routine==='seguir'?{k:'seguir'}:{k:'parado'};}}}
    if(!this.hex.inside.has(o))o._hexAmp=0;
    // tempo: projéteis desaceleram/aceleram/param dentro do Hex
    for(const p of cs.projectiles.list){if(p.dead)continue;const inn=rg.inside(p.x,p.y);if(inn&&p._hexS==null&&R.time!=='normal'){p._hexS=p.speed;p.speed*=R.time==='lenta'?0.4:1.6;}else if((!inn||R.time==='normal')&&p._hexS!=null){p.speed=p._hexS;p._hexS=null;}
      if(R.protect&&inn&&p.team!==o.combat.team&&!p._hexP){p._hexP=1;p.damage*=0.5;}}}
  zoneTick(Z,dt){const g=this.g,cs=g.combat,o=this.o;Z.acc=(Z.acc||0)+dt;if(Z.acc<0.5)return;Z.acc=0;const inn=a=>Math.hypot(a.x-Z.x,(a.y-Z.y)/0.6)<Z.R;
    if(Z.kind==='azar')for(const e of cs.enemies)if(e.combat.alive&&inn(e)){const s=e.combat.status.add('azar',{dur:1,source:o});if(s)s.power=2;}
    if(Z.kind==='acidentes'){for(const e of cs.enemies)if(e.combat.alive&&inn(e)&&Math.random()<0.15){e.combat.status.add('derrubado',{dur:0.9,source:o});cs.fx.text(e.x,e.y,40,'tropeçou','#ffd27a',9);}
      const B=g.physics.bodies.filter(b=>b.type==='dynamic'&&inn(b));if(B.length&&Math.random()<0.4){const b=B[(Math.random()*B.length)|0],f=nearestFoe({game:g,x:b.x,y:b.y},b,120);if(f){const n=norm(f.x-b.x,f.y-b.y);b.vx+=n.x*180;b.vy+=n.y*180;b.vz+=60;b.sleeping=false;}}}
    if(Z.kind==='gravidade')for(const b of g.physics.bodies)if(b.type==='dynamic'&&inn(b)){b._zg=1;b.gravMul=0.3;b.sleeping=false;}}
  // entidades criadas: IA existente (inimigos) na equipe da Mira, com ordem fixa e tempo de vida
  summon(type,x,y,cmd,life,bound){const g=this.g,e=g.combat.spawnEnemy(type,x,y,{x:0,y:0,w:g.world.width,h:g.world.height});e._team0='hostil';e.combat.team=this.o.combat.team;e.lifeT=life;e._summoned=true;e.target=null;
    const s=e.combat.status.add('controlado',{dur:life+1,source:this.o});if(s)s.power=9;e._cmd=cmd;e.brain.set('m_mente');e.removeMe=false;this.summons.push(e);if(bound&&this.hex)this.hex.bound.push(e);
    g.combat.fx.burst('cOrbStage',e.x,e.y,10,{scale:0.9});g.combat.fx.burst('cWisps',e.x,e.y,14,{scale:0.8});return e;}
  unsummon(e){this.summons=this.summons.filter(x=>x!==e);if(this.hex)this.hex.bound=this.hex.bound.filter(x=>x!==e);const g=this.g;g.combat.fx.burst('cWisps',e.x,e.y,14,{scale:0.9});e._team0=null;g.combat.removeEnemy(e);}
  // temas numa região (Hex ou círculo): materiais, objetos, roupas, construções e iluminação
  applyTheme(key,reg,H,dur){const T=THEMES[key],M=this.M,MT=M.matter,g=this.g;if(!T||T.custom){if(H)H.rules.theme=key;return 0;}let n=0;
    const ent=[];if(T.mat&&MT)for(const b of g.physics.bodies.slice())if(reg.inside(b.x,b.y)&&!b._created&&b.type==='dynamic'&&n<14){const before=bodySnap(b);MT.transmute(b,T.mat);const E=g.reality.list[g.reality.list.length-1];if(E){E.temp=!H;if(H){H.entries.push(E);E.hex=true;}ent.push(E);}n++;}
    if(MT){const pts=[];for(let k=0;k<T.spawn.length+(T.flowers||0);k++){const a=k*2.4+0.5,d=reg.R*(0.35+0.4*((k*37%10)/10));pts.push({x:reg.x+Math.cos(a)*d,y:reg.y+Math.sin(a)*d*0.6});}
      pts.forEach((p,k)=>{if(g.world.blocked(p.x,p.y,6,0))return;const key2=k<T.spawn.length?T.spawn[k]:'caixa',b=MT.create(key2,p.x,p.y);if(k>=T.spawn.length)MT.transmute(b,'flores');b._hexBound=true;const E=g.reality.list.filter(e=>e.target===b);for(const e of E){g.reality.list.splice(g.reality.list.indexOf(e),1);}
        if(H)H.bound.push(b);else ent.push(this.log({kind:'tema',label:`Objeto do tema ${T.nome}`,target:b,area:{x:b.x,y:b.y,r:6},revert:()=>MT.removeBody(b)},null));});}
    if(H){H.rules.theme=key;H.rules.light=T.light||null;H.rules.build=T.build||null;for(const[e,S]of H.inside)if(e.combat&&e!==this.o){S.bio=false;if(e._bioOrig){e.def=e._bioOrig.def;e._bioOrig=null;}this.applyChar(e,S);}}
    else this.themeZones.push({x:reg.x,y:reg.y,R:reg.R,theme:key,t:0,dur:dur||60,end:()=>{for(const E of ent)g.reality.revert(E);}});
    M.note(`Tema ${T.nome} aplicado${n?` (${n} objeto(s) transmutado(s))`:''}`);return n;}
  // editor do Hex
  editor(){const H=this.hex,M=this.M,g=this.g,R=H.rules,on=b=>b?'ligado':'desligado',sub=(t,opts)=>CtxMenu.open(g,t,[],opts,H),back={label:'↩ Voltar',fn:()=>this.editor()};
    const set=(k,v,msg)=>()=>{R[k]=v;M.note(`Hex · ${msg}`);this.reapply();};
    CtxMenu.open(g,'Editor de realidade · Hex',[`Raio ${Math.round(H.R)} · ${H.inside.size} entidade(s) dentro · tema: ${R.theme?THEMES[R.theme].nome:'nenhum'}`,`Alterações ${R.persist?'persistentes':'temporárias'} ao sair`],[
      {label:'Ambiente',fn:()=>sub('Hex · Ambiente',[
        {label:'Aparência das construções',fn:()=>sub('Construções',Object.keys(BUILD_STYLE).map(k=>({label:k,fn:set('build',k,`construções: ${k}`)})).concat([{label:'original',fn:set('build',null,'construções originais')}]))},
        {label:'Materiais dos objetos',fn:()=>sub('Materiais',['cristal','metal','madeira','pedra','ouro','flores'].map(k=>({label:TRANSMUTE[k].nome,fn:()=>this.materials(k)})))},
        {label:'Transformar vegetação (jardins)',fn:()=>this.applyTheme('jardim',H.region,H)},
        {label:'Iluminação',fn:()=>sub('Iluminação',[['normal',null],['noite','noite'],['dourada','dourada'],['escarlate','escarlate']].map(([n,v])=>({label:n,fn:set('light',v,`iluminação ${n}`)})))},
        {label:'Criar objetos (vinculados ao Hex)',fn:()=>this.createIn(3)},{label:'Remover objetos',fn:()=>this.removeIn(5)},
        {label:'Identidade visual (temas)',fn:()=>this.themes()},back])},
      {label:'Personagens',fn:()=>sub('Hex · Personagens',[
        {label:'Vestuário: cores do tema / aleatório / original',fn:()=>{R.clothes=R.clothes==='aleatorio'?null:R.clothes?'aleatorio':'tema';M.note(`Hex · vestuário: ${R.clothes||'original'}`);this.reapply(true);}},
        {label:'Emoções',fn:()=>sub('Emoções no Hex',[['normal',null],['calma','calma'],['confiança','confianca'],['medo','medo'],['irritação','irritacao']].map(([n,v])=>({label:n,fn:set('emotion',v,`emoção: ${n}`)})))},
        {label:`Memórias simuladas (${on(R.memory)})`,fn:()=>{R.memory=!R.memory;M.note(`Hex · memórias: ${on(R.memory)}`);this.reapply(true);}},
        {label:'Comportamentos e rotinas',fn:()=>sub('Rotinas no Hex',[['normal',null],['passear pelo Hex','passear'],['ficar parado','parado'],['seguir a Mira','seguir']].map(([n,v])=>({label:n,fn:set('routine',v,`rotina: ${n}`)})))},
        {label:`Identidades simuladas (${on(R.ident)})`,fn:()=>{R.ident=!R.ident;M.note(`Hex · identidades: ${on(R.ident)}`);this.reapply(true);}},back])},
      {label:'Física',fn:()=>sub('Hex · Física',[
        {label:`Gravidade (${R.grav})`,fn:()=>sub('Gravidade',['normal','reduzida','invertida','nula'].map(v=>({label:v,fn:set('grav',v,`gravidade ${v}`)})))},
        {label:`Massa dos objetos (×${R.massMul})`,fn:()=>sub('Massa',[[0.25,'×¼'],[1,'normal'],[4,'×4']].map(([v,n])=>({label:n,fn:()=>{R.massMul=v;this.reapply(true);M.note(`Hex · massa ${n}`);}})))},
        {label:`Resistência dos materiais (×${R.resMul})`,fn:()=>sub('Resistência',[[0.5,'×½'],[1,'normal'],[3,'×3']].map(([v,n])=>({label:n,fn:()=>{R.resMul=v;this.reapply(true);M.note(`Hex · resistência ${n}`);}})))},
        {label:`Suspensão de entidades (${on(R.suspend)})`,fn:set('suspend',!R.suspend,`suspensão ${on(!R.suspend)}`)},
        {label:`Velocidade das pessoas (×${R.speedMul})`,fn:()=>sub('Velocidade',[[0.6,'×0,6'],[1,'normal'],[1.4,'×1,4']].map(([v,n])=>({label:n,fn:set('speedMul',v,`velocidade ${n}`)})))},back])},
      {label:'Tempo',fn:()=>sub('Hex · Tempo',[['fluxo normal','normal'],['desaceleração local','lenta'],['aceleração local','rapida']].map(([n,v])=>({label:n,fn:set('time',v,n)})).concat([{label:`Paralisar inimigos (${on(R.freeze)})`,fn:set('freeze',!R.freeze,`paralisação ${on(!R.freeze)}`)},back]))},
      {label:'Magia',fn:()=>sub('Hex · Magia',[['suppress','Suprimir conjurações inimigas'],['protect','Proteção territorial'],['amplify','Amplificar feitiços da Mira'],['runes','Ativar runas (mais potência)'],['enchant','Encantamento coletivo dos aliados']].map(([k,n])=>({label:`${n} (${on(R[k])})`,fn:set(k,!R[k],`${n}: ${on(!R[k])}`)})).concat([back]))},
      {label:'Temas de realidade',fn:()=>this.themes()},
      {label:'Ampliar o Hex',fn:()=>{this.resize(1.25);}},{label:'Reduzir o Hex',fn:()=>{this.resize(0.8);}},
      {label:`Alterações ao sair: ${R.persist?'persistentes':'temporárias'} (trocar)`,fn:()=>{R.persist=!R.persist;M.note(`Hex · alterações ${R.persist?'persistentes':'temporárias'}`);}},
      {label:'Desfazer o Hex',fn:()=>this.undo()}],H);}
  themes(){const H=this.hex;CtxMenu.open(this.g,'Temas de realidade',['Usam objetos, materiais, roupas, construções e luz'],Object.entries(THEMES).map(([k,T])=>({label:T.nome,fn:()=>this.applyTheme(k,H.region,H)})),H);}
  reapply(chars){const H=this.hex;if(!H)return;for(const[e,S]of H.inside){if(e instanceof PhysicsBody){if(S.m0)bodyMass(e,S.m0*H.rules.massMul);if(S.i0){e.integrityMax=Math.round(S.i0*H.rules.resMul);e.integrity=Math.min(e.integrity,e.integrityMax);}}
      else if(chars&&e.combat&&e!==this.o){if(!H.rules.clothes&&!(H.rules.theme&&THEMES[H.rules.theme].pal)&&S.bio&&e._bioOrig){e.def=e._bioOrig.def;e._bioOrig=null;S.bio=false;}if(!H.rules.ident&&S.name0){e.name=S.name0;S.name0=null;}if(!H.rules.memory&&S.mem){e.memory=e.memory.filter(m=>m!==S.mem);S.mem=null;}this.applyChar(e,S);}}}
  materials(k){const H=this.hex,MT=this.M.matter;let n=0;for(const b of this.g.physics.bodies.slice())if(H.region.inside(b.x,b.y)&&!b._hexBound&&b.type==='dynamic'&&n<14){MT.transmute(b,k);const E=this.g.reality.list[this.g.reality.list.length-1];if(E){H.entries.push(E);E.hex=true;}n++;}this.M.note(`Hex · ${n} objeto(s) em ${TRANSMUTE[k].nome}`);}
  createIn(n){const H=this.hex,MT=this.M.matter,keys=['caixa','barril','arvore','rocha','cristal','mesa'];for(let i=0;i<n;i++){const a=Math.random()*TAU,d=H.R*(0.2+0.6*Math.random()),x=H.x+Math.cos(a)*d,y=H.y+Math.sin(a)*d*0.6;if(this.g.world.blocked(x,y,6,0))continue;
      const b=MT.create(keys[(Math.random()*keys.length)|0],x,y);b._hexBound=true;for(const E of this.g.reality.list.filter(e=>e.target===b))this.g.reality.list.splice(this.g.reality.list.indexOf(E),1);H.bound.push(b);}this.M.note('Hex · objetos criados (existem só enquanto o Hex durar)');}
  removeIn(n){const H=this.hex,MT=this.M.matter;let k=0;for(const b of this.g.physics.bodies.slice())if(H.region.inside(b.x,b.y)&&k<n&&!b._hexBound){MT.dematerialize(b);k++;}this.M.note(`Hex · ${k} objeto(s) removido(s)`);}
  clear(){if(this.hex)this.undo();for(const s of this.summons.slice())this.unsummon(s);this.zones.length=0;this.placing=null;for(const Z of this.themeZones)if(Z.end)Z.end();this.themeZones.length=0;}
}
// rotina do Hex: passear por pontos dentro da região
{const MT0=NPC_STATES.m_mente.update;NPC_STATES.m_mente.update=function(n,dt){const c=n._cmd,M=n.game.abilities,HM=M&&M.hexm;
  if(c&&c.k==='passear'&&HM&&HM.hex){const H=HM.hex;if(!c.goal||Math.hypot(c.goal.x-n.x,c.goal.y-n.y)<10||(c.tt=(c.tt||0)+dt)>6){c.tt=0;const a=Math.random()*TAU,d=H.R*0.6*Math.random();c.goal={x:H.x+Math.cos(a)*d,y:H.y+Math.sin(a)*d*0.6};}moveTo(n,c.goal.x,c.goal.y,false);return;}
  if(c&&c.k==='guardar'&&c.at){const f=nearestFoe(n,c.at,110);if(f&&f.combat.team!==n.combat.team){n.target=f;n.chase(dt);return;}if(Math.hypot(c.at.x-n.x,c.at.y-n.y)>10)moveTo(n,c.at.x,c.at.y,false);else stopMove(n);return;}
  return MT0.call(this,n,dt);};}
// entidades criadas atacam só inimigos reais (nunca a Mira nem outras entidades)
{const NF=nearestFoe;nearestFoe=function(n,from,R){let best=null,bd=R;for(const e of n.game.combat.enemies){if(e===n||!e.combat.alive||e._summoned||e.combat.team===(n.combat?n.combat.team:'jogador'))continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<bd){bd=d;best=e;}}return best;};}
// amplificação de feitiços dentro do Hex e runas ativadas
{const P0=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){return P0.call(this)*(this.o._hexAmp?1.3:1);};
 const RP=Runes.prototype.power;Runes.prototype.power=function(r){const HM=this.M.hexm,H=HM&&HM.hex;const p=this.pos(r);return RP.call(this,r)+(H&&H.rules.runes&&H.region.inside(p.x,p.y)?1:0);};}
// probabilidade: sorte da Mira (golpes mais fortes, inimigos erram) e falhas dos disparos inimigos
{const DA=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){const P=this.cs.g.player,M=P&&P.abilities,HM=M&&M.hexm;
  if(HM&&HM.zones.length&&h&&h.amount>0&&t){const zin=(Z,a)=>a&&Math.hypot(a.x-Z.x,(a.y-Z.y)/0.6)<Z.R;for(const Z of HM.zones){if(Z.kind!=='sorte')continue;
      if(t===P&&zin(Z,P)&&h.source&&h.source!==P&&Math.random()<0.35){this.cs.fx.text(P.x,P.y,44,'errou','#ffd27a',9);return{t,h,final:0,miss:true};}
      if(h.source===P&&zin(Z,t)&&Math.random()<0.35){h=Object.assign({},h,{amount:h.amount*1.6});this.cs.fx.text(t.x,t.y,46,'sorte!','#ffe08a',9);}}}return DA.call(this,t,h);};
 const PF=ProjectileSystem.prototype.fire;ProjectileSystem.prototype.fire=function(owner,key,ang,o){const P=this.g.player,M=P&&P.abilities,HM=M&&M.hexm;
  if(HM&&owner&&owner.enemy&&!owner._summoned){for(const Z of HM.zones)if(Z.kind==='falhas'&&Math.hypot(owner.x-Z.x,(owner.y-Z.y)/0.6)<Z.R&&Math.random()<0.5){this.cs.fx.burst('cSmoke',owner.x,owner.y,14,{scale:0.4});this.cs.fx.text(owner.x,owner.y,40,'falhou','#ffd27a',9);return null;}}return PF.call(this,owner,key,ang,o);};}
const _abUpd13b=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd13b.call(this,dt);if(this.hexm)this.hexm.update(dt);};
// prévia do Hex: rolagem muda o tamanho; clique/T confirma; Esc cancela
{const W0=Telekinesis.prototype.wheel;Telekinesis.prototype.wheel=function(w,mod){const HM=this.M.hexm;if(HM&&HM.placing){HM.placing.R=clamp(HM.placing.R*(w>0?0.9:1.1),60,HM.maxR());return true;}return W0.call(this,w,mod);};
 const D0=Input.prototype.drain;Input.prototype.drain=function(){const q=D0.call(this),g=window.SWP,HM=g&&g.abilities&&g.abilities.hexm;if(!HM||!HM.placing)return q;
  return q.filter(a=>{if(a.action==='attack'||a.action==='shoot'){HM.confirm();return false;}if(a.action==='pause'){HM.placing=null;g.abilities.note('Criação do Hex cancelada');return false;}return true;});};}

// 8O.4 Habilidades
const REAL_BASE=Object.assign({},MAT_BASE,{sub:'Realidade',origem:{canonico:true,tipo:'Inspirada na manipulação da realidade e no Hex de quadrinhos e séries (ex.: WandaVision); mecânicas adaptadas para o jogo',ref:'quadrinhos da Feiticeira Escarlate, WandaVision; nomes e visuais originais'}});
const REAL_IDS=['mira_reescrita','mira_supressao_poder','mira_probabilidade','mira_reversao','mira_entidades','mira_reescrita_amb'],HEX_IDS=['mira_hex','mira_vinculo','mira_expulsao'],SUP_IDS=['mira_suprema'];
Object.assign(ABILITY_DEFS,{
  mira_hex:Object.assign({},REAL_BASE,{id:'mira_hex',nome:'Hex',nomeEn:'Hex',icone:'mira_hex',sub:'Hex',ativacao:'toque',alvo:'cursor',alcance:260,custo:0,recarga:0.3,preparo:0,recuperacao:0,anim:null,canais:[],
    desc:'T (ou esta habilidade): escolha o local e o tamanho com a rolagem e confirme; a Mira se concentra e expande uma barreira hexagonal. Dentro dela, as regras da realidade são dela: T sobre o Hex abre o editor (Ambiente, Personagens, Física, Tempo, Magia, Temas, tamanho, persistência e desfazer). Quem entra é transformado; ao sair, volta ao normal (ou mantém, se persistente).',
    ctrlTxt:'T cria/abre o editor · rolagem: tamanho · clique: confirmar · Esc: cancelar',vfx:'Barreira hexagonal escarlate com distorções e partículas',sfx:'Zumbido crescente',evolucao:'Raio máximo 110 + 25 por nível.'}),
  mira_hex_foco:Object.assign({},REAL_BASE,{id:'mira_hex_foco',nome:'Concentração do Hex',icone:'mira_hex',sub:'Hex',ativacao:'toque',alvo:'proprio',alcance:0,custo:30,recarga:3,preparo:1.6,recuperacao:0.3,anim:'ritual',moveMul:0.15,canais:['maos','concentracao'],desc:'Fase de concentração do Hex.',cancelaEm:['dano','estado','derrota'],vfx:'',sfx:'',evolucao:''}),
  mira_vinculo:Object.assign({},REAL_BASE,{id:'mira_vinculo',nome:'Realidade Vinculada',nomeEn:'Bound Reality',icone:'mira_vinculo',sub:'Hex',ativacao:'selecaoArea',alvo:'circulo',area:10,custo:14,recarga:3,
    desc:'Dentro do Hex, cria objetos ou entidades que só existem enquanto ele durar: ao desfazer o Hex, desaparecem de forma coerente.',evolucao:'Mais entidades.',vfx:'Matéria ligada à barreira por fios',sfx:'Acorde'}),
  mira_expulsao:Object.assign({},REAL_BASE,{id:'mira_expulsao',nome:'Expulsão da Realidade',nomeEn:'Cast Out',icone:'mira_expulsao',sub:'Hex',alvo:'qualquer',custo:16,recarga:6,
    desc:'Remove uma pessoa, inimigo ou objeto de dentro do Hex e o coloca num ponto válido do lado de fora.',evolucao:'Alcance maior.',vfx:'O alvo se desfaz e reaparece fora da barreira',sfx:'Estalo'}),
  mira_reescrita:Object.assign({},REAL_BASE,{id:'mira_reescrita',nome:'Reescrita Individual',nomeEn:'Rewrite',icone:'mira_reescrita',alvo:'qualquer',custo:20,recarga:6,
    desc:'Reescreve uma entidade. Pessoas e inimigos: físico (tamanho, força, velocidade), emoção ou comportamento (seguir, ficar parado, fugir) por longo tempo. Objetos: abre as propriedades físicas. Tudo fica no registro da realidade e pode ser desfeito.',evolucao:'Mudanças mais duradouras.'}),
  mira_supressao_poder:Object.assign({},REAL_BASE,{id:'mira_supressao_poder',nome:'Supressão de Poderes',nomeEn:'Power Null',icone:'mira_supressao_poder',alvo:'inimigo',custo:18,recarga:8,
    desc:'Bloqueia por um tempo uma categoria de habilidades do alvo: magia, ataques, mobilidade ou defesa (ou tudo, por menos tempo). Resistência mágica e o tipo de poder contam.',evolucao:'Duração e alvos mais resistentes.'}),
  mira_probabilidade:Object.assign({},REAL_BASE,{id:'mira_probabilidade',nome:'Probabilidade Avançada',nomeEn:'Fate Weave',icone:'mira_probabilidade',ativacao:'selecaoArea',alvo:'circulo',area:60,custo:18,recarga:10,
    desc:'Amplia o Hex do Infortúnio: numa região, escolha sorte da Mira (inimigos erram, golpes dela ficam mais fortes), azar dos inimigos, acidentes (tropeços e objetos rolando contra inimigos) ou falhas nos disparos inimigos.',evolucao:'Raio e duração (15 s + 3 s por nível).'}),
  mira_reversao:Object.assign({},REAL_BASE,{id:'mira_reversao',nome:'Reversão Local',nomeEn:'Unwrite',icone:'mira_reversao',ativacao:'selecaoArea',alvo:'circulo',area:30,custo:16,recarga:5,
    desc:'Restaura um objeto ou uma pequena região ao estado registrado antes das alterações (transmutações, criações, remodelações, desmaterializações) e reconstrói o que foi danificado. Não volta o jogo inteiro nem o progresso.',evolucao:'Raio maior.'}),
  mira_entidades:Object.assign({},REAL_BASE,{id:'mira_entidades',nome:'Criação de Entidades',nomeEn:'Genesis',icone:'mira_entidades',ativacao:'selecaoArea',alvo:'circulo',area:10,custo:22,recarga:10,
    desc:'Materializa entidades mágicas temporárias que usam a IA existente: Guardião (protege a Mira), Espírito animal (acompanha a Mira e ataca) e Figura humana (guarda o local). Somem ao fim do tempo.',evolucao:'Mais entidades (1 + 1 a cada 2 níveis) e duração (30 s + 5 s por nível).'}),
  mira_reescrita_amb:Object.assign({},REAL_BASE,{id:'mira_reescrita_amb',nome:'Reescrita Ambiental',nomeEn:'Remake World',icone:'mira_reescrita_amb',ativacao:'selecaoArea',alvo:'circulo',area:55,custo:24,recarga:10,preparo:0.6,
    desc:'Muda de uma vez materiais, iluminação, gravidade ou vegetação de uma área, ou aplica um tema, sem criar um Hex. As mudanças duram um tempo e se desfazem sozinhas.',evolucao:'Raio e duração.'}),
  mira_suprema:Object.assign({},REAL_BASE,{id:'mira_suprema',nome:'Reescrita da Realidade',nomeEn:'Reality Unbound',icone:'mira_suprema',sub:'Suprema',ativacao:'selecaoArea',alvo:'circulo',area:150,alcance:260,custo:60,recarga:30,
    desc:'Manifestação extraordinária (local): escolha o efeito, e a Mira levita, concentra energia com runas gigantes e libera uma onda escarlate que transforma tudo por onde passa: restaurar, transformar, suprimir poderes, reconstruir objetos, alterar a física, nova configuração ambiental ou modificar comportamentos.',evolucao:'Raio maior.'}),
  mira_suprema_foco:Object.assign({},REAL_BASE,{id:'mira_suprema_foco',nome:'Concentração suprema',icone:'mira_suprema',sub:'Suprema',ativacao:'toque',alvo:'proprio',alcance:0,custo:0,recarga:0,preparo:3,recuperacao:0.6,anim:'ritual',moveMul:0,canais:['maos','concentracao'],cancelaEm:['derrota'],desc:'Fase de concentração.',vfx:'',sfx:'',evolucao:''}),
});
const hexOf=m=>m.hexm;
function placeOutside(g,H,e){for(let k=0;k<24;k++){const a=k*TAU/24+Math.atan2(e.y-H.y,e.x-H.x),d=H.R+20+k;const x=H.x+Math.cos(a)*d,y=H.y+Math.sin(a)*d*0.6;if(!H.region.inside(x,y)&&!g.world.blocked(x,y,(e.radius||6)+1,0))return{x,y};}return null;}
Object.assign(ABILITY_BEHAVIORS,{
  mira_hex:{execute(m){hexOf(m).press();}},
  mira_hex_foco:{prepTick(m,r){const p=r.target;if(Math.random()<0.5)fxConverge(m.g.combat.fx,p.x,p.y,6,p.R*0.6,1,['255,70,100','255,200,215'],{dur:0.6,dz:8});},execute(m,r){const p=r.target;hexOf(m).activate(p.x,p.y,p.R);m.gainXp('mira_hex',6);}},
  mira_vinculo:{execute(m,r){const HM=hexOf(m),H=HM.hex,p=r.target;if(!H||!H.region.inside(p.x,p.y)){m.fail(r.def,'escolha um ponto dentro do Hex');return;}
    CtxMenu.open(m.g,'Realidade vinculada',['Existe só enquanto o Hex durar'],[['caixa','Caixa'],['arvore','Árvore'],['muro','Muro baixo'],['cristal','Cristal']].map(([k,n])=>({label:n,fn:()=>{const b=m.matter.create(k,p.x,p.y);b._hexBound=true;for(const E of m.g.reality.list.filter(e=>e.target===b))m.g.reality.list.splice(m.g.reality.list.indexOf(E),1);H.bound.push(b);m.note(`${n} vinculado ao Hex`);}}))
      .concat([['guardiao','Guardião'],['espirito','Espírito animal'],['figura','Figura humana']].map(([k,n])=>({label:`${n} (entidade)`,fn:()=>{HM.summon(k,p.x,p.y,k==='figura'?{k:'guardar',at:{x:p.x,y:p.y}}:{k:'proteger'},999,true);m.note(`${n} vinculado ao Hex`);}}))),p);m.gainXp('mira_vinculo',2);}},
  mira_expulsao:{execute(m,r){const HM=hexOf(m),H=HM.hex,e=r.target;if(!H){m.fail(r.def,'não há Hex');return;}if(!e||e===m.o||!H.region.inside(e.x,e.y)){m.fail(r.def,'o alvo precisa estar dentro do Hex');return;}
    const t=e instanceof PhysicsBody||e.combat?e:realityTarget(m.g,e);if(!t){m.fail(r.def,'alvo incompatível');return;}const q=placeOutside(m.g,H,t);if(!q){m.fail(r.def,'sem posição válida fora do Hex');return;}
    m.g.combat.fx.burst('cWisps',t.x,t.y,12,{scale:0.8});t.x=t.px=q.x;t.y=t.py=q.y;if(t.vx!=null){t.vx=t.vy=0;}if(t.combat&&t.enemy)t.combat.status.add('atordoado',{dur:1,source:m.o});m.g.combat.fx.burst('cOrbStage',q.x,q.y,10,{scale:0.7});m.note(`${t.name||'Objeto'} expulso do Hex`);m.gainXp('mira_expulsao',3);}},
  mira_reescrita:{execute(m,r){const t=r.target,HM=hexOf(m),RL=m.g.reality||(m.g.reality=new RealityLog(m.g));if(!t){m.fail(r.def,'alvo inválido');return;}if(!t.combat){ABILITY_BEHAVIORS.mira_propriedades.execute(m,r);return;}if(t===m.o){m.fail(r.def,'escolha outra entidade');return;}
    const dur=(40+10*(m.lv('mira_reescrita')-1));const reg=(label,revert)=>RL.add({kind:'reescrita',label:`Reescrita de ${t.name}: ${label}`,target:t,area:{x:t.x,y:t.y,r:8},dur,revert});
    const keep=()=>{if(!t._bioOrig){t._bioOrig={def:t.def};t.def=Object.assign({},t.def,{look:JSON.parse(JSON.stringify(t.def.look||{})),body:Object.assign({},t.def.body)});}};
    CtxMenu.open(m.g,`Reescrita · ${t.name}`,mindInfo(t),[
      {label:'Maior e mais forte',fn:()=>{keep();for(const k of Object.keys(t.def.body))if(typeof t.def.body[k]==='number')t.def.body[k]*=1.2;t.combat.attrs.addMod({id:'rw_f',key:'forca',mul:1.5});reg('maior e mais forte',()=>{if(t._bioOrig){t.def=t._bioOrig.def;t._bioOrig=null;}t.combat.attrs.removeMod('rw_f');});}},
      {label:'Menor e mais fraco',fn:()=>{keep();for(const k of Object.keys(t.def.body))if(typeof t.def.body[k]==='number')t.def.body[k]*=0.8;t.combat.attrs.addMod({id:'rw_f',key:'forca',mul:0.6});reg('menor e mais fraco',()=>{if(t._bioOrig){t.def=t._bioOrig.def;t._bioOrig=null;}t.combat.attrs.removeMod('rw_f');});}},
      {label:'Mais lento',fn:()=>{t.combat.attrs.addMod({id:'rw_v',key:'velocidade',mul:0.5});reg('mais lento',()=>t.combat.attrs.removeMod('rw_v'));}},
      {label:'Emoção: calma',fn:()=>{const s=t.combat.status.add('em_calma',{dur,source:m.o});if(s)s.power=4;if(t.enemy&&t.target===m.o){t.target=null;t.brain.set('c_patrulha');}reg('calma',()=>t.combat.status.remove('em_calma'));}},
      {label:'Emoção: medo',fn:()=>{const s=t.combat.status.add('em_medo',{dur,source:m.o});if(s)s.power=4;reg('medo',()=>t.combat.status.remove('em_medo'));}},
      ...[['seguir','Comportamento: seguir a Mira'],['parado','Comportamento: ficar parado'],['fugir','Comportamento: fugir']].map(([k,n])=>({label:n,fn:()=>{const s=t.combat.status.add('controlado',{dur,source:m.o});if(s)s.power=4;if(t.enemy&&!t._team0){t._team0=t.combat.team;t.combat.team=m.o.combat.team;}t._cmd={k};t.target=null;t.brain.set('m_mente');reg(n.toLowerCase(),()=>t.combat.status.remove('controlado'));}}))],t);m.gainXp('mira_reescrita',3);}},
  mira_supressao_poder:{execute(m,r){const t=r.target;if(!t||!t.combat){m.fail(r.def,'alvo inválido');return;}const L=m.lv('mira_supressao_poder'),res=t.combat.attrs.get('resMagica'),base=(6+1.5*(L-1))*(1-0.6*res),T=ENEMY_TYPES[t.typeKey];
    const ap=(k,d)=>{const s=t.combat.status.add(k,{dur:d,source:m.o});if(s)s.power=spellPower(m,'mira_supressao_poder')+1;return s;};
    CtxMenu.open(m.g,`Supressão de poderes · ${t.name}`,[`Tipo de poder: ${T&&T.magic?'mágico':'físico/tecnológico'} · resistência mágica ${Math.round(res*100)}%`],[
      {label:'Magia (conjurações)',fn:()=>{if(!(T&&T.magic)){m.note(`${t.name} não usa magia`);return;}ap('suprimido',base);t.combat.interrupt&&t.combat.interrupt('supressão');m.note(`Magia de ${t.name} suprimida`);}},
      {label:'Ataques',fn:()=>{ap('selado',base);t.combat.interrupt&&t.combat.interrupt('supressão');m.note(`Ataques de ${t.name} suprimidos`);}},
      {label:'Mobilidade',fn:()=>{ap('aprisionado',base*0.7);m.note(`Mobilidade de ${t.name} suprimida`);}},
      {label:'Defesa e esquiva',fn:()=>{ap('semDefesa',base);m.note(`Defesa de ${t.name} suprimida`);}},
      {label:'Tudo (menos tempo)',fn:()=>{const d=base*0.45;ap('selado',d);ap('aprisionado',d);ap('semDefesa',d);if(T&&T.magic)ap('suprimido',d);m.note(`Todos os poderes de ${t.name} suprimidos`);}}],t);m.gainXp('mira_supressao_poder',3);}},
  mira_probabilidade:{execute(m,r){const p=r.target,R=m.areaOf(r.def),dur=15+3*(m.lv('mira_probabilidade')-1),HM=hexOf(m);
    CtxMenu.open(m.g,'Probabilidade avançada',['Acontecimentos simulados na região'],[['sorte','Sorte da Mira'],['azar','Azar dos inimigos'],['acidentes','Acidentes'],['falhas','Falhas nos disparos inimigos']].map(([k,n])=>({label:n,fn:()=>{HM.zones.push({kind:k,nome:n,x:p.x,y:p.y,R,t:0,dur});m.note(`Probabilidade: ${n} (${dur} s)`);}})),p);m.gainXp('mira_probabilidade',3);}},
  mira_reversao:{execute(m,r){const p=r.target,R=m.areaOf(r.def),RL=m.g.reality||(m.g.reality=new RealityLog(m.g));let n=0;for(const E of RL.inArea(p.x,p.y,R).filter(E=>E.reversible&&!E.hex).reverse()){RL.revert(E);n++;}
    if(m.matter)n+=m.matter.restoreArea(p.x,p.y,R);m.g.combat.fx.burst('cOrbStage',p.x,p.y,6,{scale:R/30});m.note(`Reversão local: ${n} alteração(ões) desfeita(s)`);m.gainXp('mira_reversao',2+n);}},
  mira_entidades:{execute(m,r){const p=r.target,HM=hexOf(m),L=m.lv('mira_entidades'),max=1+Math.floor((L-1)/2),life=30+5*(L-1);
    CtxMenu.open(m.g,'Criação de entidades',[`${HM.summons.length}/${max} ativas · duram ${life} s`],[['guardiao','Guardião (protege a Mira)',{k:'proteger'}],['espirito','Espírito animal (acompanha e ataca)',{k:'proteger'}],['figura','Figura humana (guarda o local)',{k:'guardar',at:{x:p.x,y:p.y}}]].map(([k,n,c])=>({label:n,fn:()=>{
      if(HM.summons.length>=max)HM.unsummon(HM.summons[0]);HM.summon(k,p.x,p.y,c,life,false);m.note(`Entidade criada: ${n.split(' (')[0]}`);m.gainXp('mira_entidades',4);}})),p);}},
  mira_reescrita_amb:{execute(m,r){const p=r.target,R=m.areaOf(r.def),HM=hexOf(m),reg=REGION({x:p.x,y:p.y,R}),dur=30+6*(m.lv('mira_reescrita_amb')-1);
    CtxMenu.open(m.g,'Reescrita ambiental',['Sem Hex: as mudanças se desfazem sozinhas'],[
      {label:'Materiais: metal',fn:()=>HM.themeZones.push(Object.assign(reMat(m,reg,'metal'),{x:p.x,y:p.y,R,t:0,dur,theme:null}))},{label:'Materiais: cristal',fn:()=>HM.themeZones.push(Object.assign(reMat(m,reg,'cristal'),{x:p.x,y:p.y,R,t:0,dur,theme:null}))},
      {label:'Iluminação dourada',fn:()=>HM.themeZones.push({x:p.x,y:p.y,R,t:0,dur,light:'dourada'})},{label:'Iluminação noturna',fn:()=>HM.themeZones.push({x:p.x,y:p.y,R,t:0,dur,light:'noite'})},
      {label:'Gravidade reduzida',fn:()=>{HM.zones.push({kind:'gravidade',x:p.x,y:p.y,R,t:0,dur});setTimeoutFree(HM,p,R,dur);}},
      {label:'Vegetação',fn:()=>HM.applyTheme('jardim',reg,null,dur)},
      ...['retro','pb','corrompida','escarlate'].map(k=>({label:`Tema: ${THEMES[k].nome}`,fn:()=>HM.applyTheme(k,reg,null,dur)}))],p);m.gainXp('mira_reescrita_amb',3);}},
  mira_suprema:{execute(m,r){const p=r.target,R=m.areaOf(r.def),HM=hexOf(m);
    const go=(label,apply,end)=>()=>{const run=m.start(m.def('mira_suprema_foco'),{target:{x:p.x,y:p.y,R}});if(run){run.wave={label,apply,end};m.note(`Reescrita da Realidade: ${label} — concentrando...`);}};
    const reg=REGION({x:p.x,y:p.y,R});
    CtxMenu.open(m.g,'Reescrita da Realidade',['Manifestação local extraordinária'],[
      {label:'Restaurar a região',fn:go('restaurar',null,()=>{const RL=m.g.reality;if(RL)for(const E of RL.inArea(p.x,p.y,R).reverse())RL.revert(E);m.matter&&m.matter.restoreArea(p.x,p.y,R);})},
      {label:'Transformar a região (tema)',fn:()=>CtxMenu.open(m.g,'Transformar em',[],Object.entries(THEMES).filter(([k,T])=>!T.custom).map(([k,T])=>({label:T.nome,fn:go(T.nome,null,()=>HM.applyTheme(k,reg,null,90))})),p)},
      {label:'Suprimir poderes',fn:go('suprimir poderes',a=>{if(a.combat&&a.enemy&&!a._summoned){for(const k of['selado','suprimido']){const s=a.combat.status.add(k,{dur:15,source:m.o});if(s)s.power=6;}a.combat.interrupt&&a.combat.interrupt('reescrita');}})},
      {label:'Reconstruir objetos',fn:go('reconstruir',a=>{if(a instanceof PhysicsBody&&a.integrity<a.integrityMax){a.integrity=a.integrityMax;a.state='intacto';}},()=>{try{m.g.objects.restoreRegion({x:p.x-R,y:p.y-R*0.6,w:R*2,h:R*1.2});}catch(e){}})},
      {label:'Alterar propriedades físicas (gravidade baixa)',fn:go('física alterada',null,()=>{HM.zones.push({kind:'gravidade',x:p.x,y:p.y,R,t:0,dur:30});setTimeoutFree(HM,p,R,30);})},
      {label:'Nova configuração ambiental',fn:go('nova configuração',null,()=>HM.applyTheme('escarlate',reg,null,90))},
      {label:'Modificar comportamentos (calma geral)',fn:go('calma geral',a=>{if(a.combat&&a!==m.o&&!a._summoned){const s=a.combat.status.add('em_calma',{dur:25,source:m.o});if(s)s.power=6;if(a.enemy&&a.target===m.o){a.target=null;a.brain.set('c_patrulha');}}})}],p);}},
  mira_suprema_foco:{prepTick(m,r){const o=m.o;if(!(m.fly&&m.fly.active))o.vz=clamp((18-(o.z||0))*4,-60,60)+PHYS.gravity*CONFIG.sim.step;m.g.camera.addTrauma(0.004);const p=r.target;if(Math.random()<0.7)fxConverge(m.g.combat.fx,o.x,o.y,(o.z||0)+14,60,2,['255,60,90','255,210,220'],{dur:0.5,dz:10});},
    execute(m,r){const W=r.wave,p=r.target,HM=hexOf(m);if(!W)return;m.g.camera.addTrauma(0.45);m.g.combat.sfx.play('slam',p,1.2);HM.waves.push({x:p.x,y:p.y,R:p.R,t:0,dur:1.6,col:'255,40,80',done:new Set(),apply:W.apply,end:W.end,big:true});m.note(`Reescrita da Realidade: ${W.label}`);m.gainXp('mira_suprema',8);}},
});
function reMat(m,reg,k){const E=[];let n=0;for(const b of m.g.physics.bodies.slice())if(reg.inside(b.x,b.y)&&b.type==='dynamic'&&n<14){m.matter.transmute(b,k);E.push(m.g.reality.list[m.g.reality.list.length-1]);n++;}m.note(`Reescrita ambiental: ${n} objeto(s) em ${TRANSMUTE[k].nome}`);return{end:()=>{for(const e of E)m.g.reality.revert(e);}};}
function setTimeoutFree(HM,p,R,dur){HM.themeZones.push({x:p.x,y:p.y,R,t:0,dur,grav:true,end:()=>{for(const b of HM.g.physics.bodies)if(b._zg){b._zg=0;b.gravMul=1;}}});}

// 8O.5 Desenho: prévia, barreira hexagonal (geometria, energia, distorções, ondulações, partículas), regras visíveis, temas e ondas
function drawHexWall(c,H,t,lw,grow){const P=hexPoly(H.x,H.y,H.R*grow),h=46*grow;c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){const a=P[i],b=P[(i+1)%6],back=(a.y+b.y)/2<H.y;c.fillStyle=`rgba(255,40,70,${back?0.07:0.11})`;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(b.x,b.y-h);c.lineTo(a.x,a.y-h);c.closePath();c.fill();
    c.strokeStyle=`rgba(255,90,120,${0.55+0.2*Math.sin(t*3+i)})`;c.lineWidth=lw*1.6;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.moveTo(a.x,a.y-h);c.lineTo(b.x,b.y-h);c.stroke();
    // células hexagonais na parede, ondulando
    c.strokeStyle=`rgba(255,150,175,${0.22})`;c.lineWidth=0.5;const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(3,Math.floor(L/9));for(let j=0;j<n;j++)for(let k=0;k<4;k++){const u=(j+0.5+(k%2)*0.5)/n;if(u>1)continue;const x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u)-h*(k+0.5)/4+Math.sin(t*2+j+k+i)*1.2,s=3.2;c.beginPath();for(let q=0;q<6;q++){const an=q*Math.PI/3;c.lineTo(x+Math.cos(an)*s,y+Math.sin(an)*s*0.8);}c.closePath();c.stroke();}
    for(let j=0;j<3;j++){const u=((t*0.25+j/3+i*0.17)%1),x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u);c.globalAlpha=0.6;c.drawImage(glowSprite('255,120,150'),x-2,y-((t*20+j*15+i*7)%h)-2,4,4);c.globalAlpha=1;}}
  c.restore();}
function drawHex(c,g,t,lw,v){const M=g.abilities,HM=M&&M.hexm;if(!HM)return;
  if(HM.placing){const p=HM.placePoint(),R=HM.placing.R,P=hexPoly(p.x,p.y,R);c.save();c.setLineDash([4*lw,3*lw]);c.strokeStyle='rgba(255,110,140,.9)';c.lineWidth=lw*1.5;c.beginPath();P.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.stroke();c.setLineDash([]);
    c.font='4px system-ui';c.textAlign='center';c.fillStyle='rgba(255,200,215,.95)';c.fillText(Platform.cel?`Hex · raio ${Math.round(R)}`:`Hex · raio ${Math.round(R)} (rolagem) · clique confirma`,p.x,p.y-R*0.6-6);c.restore();}
  const run=M.runs.find(r=>r.id==='mira_hex_foco');if(run&&run.target){const p=run.target,u=clamp(run.t/run.def.preparo,0,1);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,80,110,${0.4+0.5*u})`;c.lineWidth=lw*2;const P=hexPoly(p.x,p.y,p.R*u);c.beginPath();P.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.stroke();c.restore();}
  for(const Z of HM.themeZones){const k=Math.min(1,(Z.dur-Z.t)/1.5)*Math.min(1,Z.t/0.5),T=Z.theme&&THEMES[Z.theme];c.save();
    if(T&&T.ground){if(T.ground==='gray'){c.globalCompositeOperation='saturation';c.fillStyle=`rgba(128,128,128,${k})`;}else{c.globalCompositeOperation='source-over';c.fillStyle=T.ground.replace(/[\d.]+\)$/,m=>(parseFloat(m)*k)+')');}ell(c,Z.x,Z.y,Z.R,Z.R*0.6);c.fill();}
    if(Z.light||(T&&T.light))lightFill(c,Z.light||T.light,k,()=>{ell(c,Z.x,Z.y,Z.R,Z.R*0.6);});c.restore();}
  for(const Z of HM.zones){const k=Math.min(1,(Z.dur-Z.t)/1.2);c.save();c.globalCompositeOperation='lighter';const col=Z.kind==='sorte'?'255,220,120':Z.kind==='azar'?'190,60,120':Z.kind==='acidentes'?'255,160,80':Z.kind==='falhas'?'170,170,190':'200,140,255';
    c.strokeStyle=`rgba(${col},${0.5*k})`;c.setLineDash([5*lw,4*lw]);c.lineWidth=lw*1.2;ell(c,Z.x,Z.y,Z.R,Z.R*0.6);c.stroke();c.setLineDash([]);c.lineWidth=0.5;for(let j=0;j<6;j++){const an=j*TAU/6+t*0.4;drawGlyph(c,Z.x+Math.cos(an)*Z.R*0.85,Z.y+Math.sin(an)*Z.R*0.51,1.6,an,j+(Z.kind.length));}c.restore();}
  const H=HM.hex;if(H){const R=H.rules,P=H.region.poly,path=()=>{c.beginPath();P.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();};c.save();
    const T=R.theme&&THEMES[R.theme];if(T&&T.ground){path();if(T.ground==='gray'){c.globalCompositeOperation='saturation';c.fillStyle=`rgba(128,128,128,${H.grow})`;}else c.fillStyle=T.ground;c.fill();}
    if(R.build){const st=BUILD_STYLE[R.build];for(const e of g.world.colHash.query({x:H.x-H.R,y:H.y-H.R,w:H.R*2,h:H.R*2},[])){if(e.kind!=='building'||!e.sprite||!H.region.inside(e.x,e.y))continue;c.globalCompositeOperation=st==='gray'?'saturation':'source-over';c.fillStyle=st==='gray'?'rgba(128,128,128,.9)':st;c.fillRect(e.sx,e.sy,e.sprite.w,e.sprite.h*0.8);}}
    if(R.light)lightFill(c,R.light,H.grow,path);
    if(R.time!=='normal'){c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${R.time==='lenta'?'140,200,255':'255,220,120'},.25)`;c.lineWidth=0.6;for(let j=0;j<4;j++){const rr=H.R*(0.25+0.2*j)*(1+0.05*Math.sin(t*(R.time==='lenta'?0.6:3)+j));ell(c,H.x,H.y,rr,rr*0.6);c.stroke();}}
    if(R.grav!=='normal'||R.suspend){c.globalCompositeOperation='lighter';for(let j=0;j<10;j++){const a=j*2.39,d=H.R*0.7*((j*37%10)/10),x=H.x+Math.cos(a)*d,y=H.y+Math.sin(a)*d*0.6,u=(t*0.3+j/10)%1;c.fillStyle=`rgba(255,180,210,${0.5*(1-u)})`;c.fillRect(x,y-u*30*(R.grav==='invertida'?1:0.6),1,1);}}
    c.restore();drawHexWall(c,H,t,lw,H.grow);
    if(M.runes&&M.runes.perception){c.save();c.font='4px system-ui';c.textAlign='center';c.fillStyle='rgba(255,190,210,.95)';const on=Object.entries({grav:R.grav!=='normal'&&'gravidade '+R.grav,time:R.time!=='normal'&&'tempo '+R.time,suppress:R.suppress&&'supressão',protect:R.protect&&'proteção',amplify:R.amplify&&'amplificação',theme:R.theme&&THEMES[R.theme].nome}).map(([k,v])=>v).filter(Boolean);c.fillText(`Hex: ${on.join(' · ')||'sem regras'}`,H.x,H.y-H.R*0.6-52);c.restore();}}
  for(const W of HM.waves){const u=smooth01(Math.min(1,W.t/W.dur)),R=W.R*u,a=W.t>W.dur?Math.max(0,1-(W.t-W.dur)/0.3):1;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${W.col},${0.8*a*(W.small?1-u:1)})`;c.lineWidth=(W.big?3:1.2)*lw*2;ell(c,W.x,W.y,R,R*0.6);c.stroke();
    if(W.big){c.fillStyle=`rgba(255,40,80,${0.1*a})`;ell(c,W.x,W.y,R,R*0.6);c.fill();c.lineWidth=0.7;for(let j=0;j<16;j++){const an=j*TAU/16+t*0.5;drawGlyph(c,W.x+Math.cos(an)*R*0.95,W.y+Math.sin(an)*R*0.57,3,an,j);}}c.restore();}}
function lightFill(c,mode,k,path){if(mode==='noite'){c.globalCompositeOperation='multiply';c.fillStyle=`rgba(60,60,110,${0.6*k})`;}else if(mode==='dourada'){c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,200,90,${0.4*k})`;}else if(mode==='escarlate'){c.globalCompositeOperation='soft-light';c.fillStyle=`rgba(255,40,70,${0.3*k})`;}else return;path();c.fill();c.globalCompositeOperation='source-over';}
PREP_DRAW.mira_suprema_foco=function(c,M,r,t,lw){const o=M.o,u=clamp(r.t/r.def.preparo,0,1),p=r.target;c.save();c.globalCompositeOperation='lighter';
  for(const[R,sp,n]of[[34,0.6,12],[52,-0.4,16]]){const RR=R*(0.6+0.4*u);c.strokeStyle=`rgba(255,70,100,${0.3+0.5*u})`;c.lineWidth=lw*1.5;ell(c,o.x,o.y,RR,RR*0.6);c.stroke();c.lineWidth=0.8;for(let j=0;j<n;j++){const an=j*TAU/n+t*sp;drawGlyph(c,o.x+Math.cos(an)*RR,o.y+Math.sin(an)*RR*0.6,2.6+u*1.5,an,j);}}
  c.strokeStyle=`rgba(255,90,120,${0.25+0.3*u})`;c.setLineDash([4*lw,4*lw]);ell(c,p.x,p.y,p.R*u,p.R*u*0.6);c.stroke();c.setLineDash([]);c.globalAlpha=0.5*u;const s=20+30*u;c.drawImage(glowSprite('255,60,90'),o.x-s,o.y-(o.z||0)-20-s,s*2,s*2);c.restore();};
PREP_DRAW.mira_hex_foco=function(){};
const _abDraw13b=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){drawHex(c,g,t,1/cam.zoom,v);_abDraw13b.call(this,c,g,v,cam,t);};

// 8O.6 Ícones, conjuntos e painel
Object.assign(ICON_COLORS,{mira_hex:'#ff3a5a',mira_vinculo:'#ff7a9a',mira_expulsao:'#ffa0b0',mira_reescrita:'#ff5a8a',mira_supressao_poder:'#c878ff',mira_probabilidade:'#ffd27a',mira_reversao:'#a0ffc0',mira_entidades:'#ff6a6a',mira_reescrita_amb:'#ffb08a',mira_suprema:'#ff2a4a'});
const hexIcon=(f)=>tkIcon((c,s)=>{c.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;c.lineTo(s*0.5+Math.cos(a)*s*0.38,s*0.5+Math.sin(a)*s*0.38);}c.closePath();c.stroke();if(f)f(c,s);});
Object.assign(ICON_DRAW,{
  mira_hex:hexIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.08,0,TAU);c.fill();}),mira_vinculo:hexIcon((c,s)=>{c.strokeRect(s*0.4,s*0.42,s*0.2,s*0.2);}),mira_expulsao:hexIcon((c,s)=>{c.beginPath();c.moveTo(s*0.5,s*0.5);c.lineTo(s*0.95,s*0.5);c.lineTo(s*0.82,s*0.4);c.stroke();}),
  mira_reescrita:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.2,s*0.8);c.lineTo(s*0.75,s*0.25);c.lineTo(s*0.82,s*0.32);c.lineTo(s*0.27,s*0.87);c.closePath();c.stroke();}),
  mira_supressao_poder:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.32,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.27,s*0.27);c.lineTo(s*0.73,s*0.73);c.stroke();}),
  mira_probabilidade:tkIcon((c,s)=>{c.strokeRect(s*0.25,s*0.25,s*0.5,s*0.5);for(const[x,y]of[[0.38,0.38],[0.62,0.62],[0.5,0.5]]){c.beginPath();c.arc(s*x,s*y,s*0.05,0,TAU);c.fill();}}),
  mira_reversao:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.3,Math.PI*0.3,Math.PI*2);c.stroke();c.beginPath();c.moveTo(s*0.75,s*0.6);c.lineTo(s*0.82,s*0.38);c.lineTo(s*0.6,s*0.45);c.stroke();}),
  mira_entidades:tkIcon((c,s)=>{for(const x of[0.3,0.7]){c.beginPath();c.arc(s*x,s*0.35,s*0.08,0,TAU);c.fill();c.fillRect(s*(x-0.05),s*0.45,s*0.1,s*0.3);}c.beginPath();c.arc(s*0.5,s*0.8,s*0.08,0,TAU);c.stroke();}),
  mira_reescrita_amb:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.65,s*0.38,s*0.16,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.3,s*0.6);c.lineTo(s*0.3,s*0.3);c.moveTo(s*0.6,s*0.6);c.lineTo(s*0.6,s*0.2);c.stroke();}),
  mira_suprema:tkIcon((c,s)=>{for(const R of[0.18,0.3,0.42]){c.beginPath();c.ellipse(s*0.5,s*0.6,s*R,s*R*0.5,0,0,TAU);c.stroke();}c.beginPath();c.arc(s*0.5,s*0.25,s*0.07,0,TAU);c.fill();}),
});
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(REAL_IDS,HEX_IDS,SUP_IDS,['mira_hex_foco','mira_suprema_foco']);A.sets[11]=REAL_IDS.slice();A.sets[12]=HEX_IDS.slice();A.sets[15]=SUP_IDS.slice();}
CHARACTER_DEFS.mira.hexReality=true;
Object.assign(AbilityManager.prototype,{hexPress(){if(!this.hexm){this.fail({nome:'Hex'},'disponível para a Mira');return;}this.hexm.press();}});
function initTraining13b(g){const $=id=>document.getElementById(id);if(!$('btnHexMake'))return;const HM=()=>g.abilities&&g.abilities.hexm;
  $('btnHexMake').onclick=()=>{const h=HM();if(!h){g.hud.toast('Hex','Disponível para a Mira.');return;}if(h.hex)h.undo();const p=g.player;h.activate(p.x,p.y,+$('rngHexR').value);g.hud.toast('Hex de teste','Hex criado em volta da Mira (T dentro dele abre o editor).');};
  $('btnHexDel').onclick=()=>{const h=HM();if(h&&h.hex){h.undo();g.hud.toast('Hex removido','A realidade voltou ao normal.');}else g.hud.toast('Hex','Não há Hex ativo.');};
  $('rngHexR').oninput=e=>{$('lblHexR').textContent=e.target.value;const h=HM();if(h&&h.hex){h.hex.R=+e.target.value;h.hex.region.R=h.hex.R;h.hex.region.poly=hexPoly(h.hex.x,h.hex.y,h.hex.R);}};
  $('btnNpcRestore').onclick=()=>{let n=0;for(const a of g.npcs.list){if(a._bioOrig){a.def=a._bioOrig.def;a._bioOrig=null;n++;}for(const k of MIND_KEYS)if(a.combat&&a.combat.status.has(k))a.combat.status.remove(k);}g.hud.toast('NPCs restaurados',`${n} aparência(s) restaurada(s) e efeitos removidos.`);};}
window.initTraining13b=initTraining13b;
