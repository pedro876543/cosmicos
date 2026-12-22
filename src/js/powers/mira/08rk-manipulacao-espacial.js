/* ---------- 8RK. MANIPULAÇÃO ESPACIAL E DIMENSIONAL — ETAPA 16B (V0.16B) ----------
   08 Teletransporte · 09 Distorção espacial · 10 Dobra espacial (reaproveita o Portal Místico da 13D) · 11 Deslocamento coletivo ·
   12 Prisão dimensional (reaproveita o bolsão do Banimento, com libertação voluntária) · 13 Fenda dimensional (passagem entre dois
   pontos ou até a dimensão de bolso) · 14 Dimensão de bolso.
   A dimensão de bolso é um pequeno ambiente fora da área da cidade (a leste do mapa), com física, colisões e câmera próprias:
   só ela é simulada lá (poucas entidades), a cidade continua igual. Ao desfazer a dimensão, tudo o que estava lá volta ao
   mundo principal em posições válidas. */

const SPK='255,120,160',SMIR='214,226,255',SVOID='12,6,18';
const SPACE_LIM={passages:3,group:10,pocketObjs:12,pocketMass:900,carry:6};
// ---- estado espacial (g._space) ----
class SpaceManager{
  constructor(g){this.g=g;this.fields=[];this.passages=[];this.place=null;this.pocket=null;this.seq=0;}
  get M(){return this.g.abilities;}
  // ---- dimensão de bolso ----
  pocketMake(){const W=this.g.world;if(this.pocket)return this.pocket;const P={x:W.width+900,y:W.height/2,R:210,pillars:[],objs:new Set(),entry:null,inside:false,t:0,seed:Math.random()*99};
    const r=new RNG(77);for(let i=0;i<5;i++){const a=i*TAU/5+0.3;P.pillars.push({x:P.x+Math.cos(a)*P.R*0.62,y:P.y+Math.sin(a)*P.R*0.62*0.6,r:9,h:r.range(26,44)});}
    this.pocket=P;W.groundFx.push({b:{x:P.x-P.R*2,y:P.y-P.R*2,w:P.R*4,h:P.R*4},draw:(c,t)=>drawPocketGround(c,P,t)});return P;}
  inPocketPt(x,y,P=this.pocket){return!!P&&Math.hypot(x-P.x,(y-P.y)/0.6)<=P.R+40;}
  pocketFree(x,y,r=6){const P=this.pocket;if(!P)return false;if(Math.hypot(x-P.x,(y-P.y)/0.6)>P.R-r)return false;for(const q of P.pillars)if(Math.hypot(x-q.x,y-q.y)<q.r+r)return false;return true;}
  pocketSpot(x,y,r=6){const P=this.pocket;for(let rad=0;rad<P.R;rad+=6)for(let a=0;a<TAU;a+=Math.PI/8){const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad*0.6;if(this.pocketFree(px,py,r))return{x:px,y:py};if(rad===0)break;}return{x:P.x,y:P.y};}
  movable(b){return b&&b.type==='dynamic'&&!b._banished&&b.state!=='destruido'&&(b.mass||0)<=SPACE_LIM.pocketMass;}
  // move uma entidade (ator, corpo ou projétil) para um ponto, preservando velocidade e estados
  moveTo(e,x,y,toPocket){const g=this.g,isA=!!e.combat,r=e.radius||6;let f;
    if(toPocket)f=this.pocketSpot(x,y,r);else{f=g.world.findFree(x,y,r+1);}
    if(e.trail)e.trail.length=0;e.x=f.x;e.y=f.y;if('px'in e){e.px=f.x;e.py=f.y;}if('pz'in e)e.pz=e.z;if(e.sleeping!==undefined&&!e.combat)e.sleeping=false;
    if(e.origin)e.origin={x:f.x,y:f.y};const was=!!e._pocket;e._pocket=!!toPocket;const P=this.pocket;
    if(P&&!isA&&!e.dx){if(toPocket)P.objs.add(e);else P.objs.delete(e);}
    if(e.ai)e.ai.path=null;if(e===g.player){g.camera.snap(e.x,e.y-16,g.world);}
    if(was!==!!toPocket&&e===g.player)this.onPlayerPlane(!!toPocket);return f;}
  onPlayerPlane(inside){const g=this.g,P=this.pocket;if(P)P.inside=inside;
    if(inside){for(const e of g.combat.enemies)if(e.target===g.player){e.target=null;try{e.brain.set('c_patrulha');}catch(err){}}this.M.note('Dimensão de bolso: a cidade continua lá fora; use a habilidade de novo para voltar');}}
  enterPocket(carry){const g=this.g,o=g.player,P=this.pocketMake(),M=this.M;P.entry={x:o.x,y:o.y};
    const take=new Set();for(const en of(M.tk?M.tk.grip:[]))if(en.kind==='body'&&this.movable(en.e))take.add(en.e);
    if(carry)for(const b of g.physics.bodies)if(take.size<SPACE_LIM.carry&&this.movable(b)&&!b._pocket&&Math.hypot(b.x-o.x,b.y-o.y)<55)take.add(b);
    const ox=o.x,oy=o.y;spaceFx(g,o.x,o.y,'out');this.moveTo(o,P.x,P.y+P.R*0.12,true);spaceFx(g,o.x,o.y,'in');
    let n=0;for(const b of take){if(P.objs.size>=SPACE_LIM.pocketObjs)break;this.moveTo(b,o.x+(b.x-ox),o.y+(b.y-oy),true);b.vx=b.vy=0;n++;}
    g.combat.sfx.play('sPocket',o,1);return n;}
  leavePocket(mode){const g=this.g,o=g.player,P=this.pocket,M=this.M;if(!P)return 0;const E=P.entry||{x:g.world.width/2,y:g.world.height/2};
    const take=new Set();if(mode==='todos'||mode==='desfazer'){for(const b of P.objs)take.add(b);}else for(const en of(M.tk?M.tk.grip:[]))if(en.kind==='body'&&en.e._pocket)take.add(en.e);
    const ox=o.x,oy=o.y;spaceFx(g,o.x,o.y,'out');this.moveTo(o,E.x,E.y,false);spaceFx(g,o.x,o.y,'in');let n=0;
    for(const b of take){this.moveTo(b,o.x+(b.x-ox)*0.6,o.y+(b.y-oy)*0.6,false);n++;}
    // atores que estejam lá (ex.: alvos levados pela fenda) também voltam ao desfazer
    if(mode==='desfazer'){for(const a of g.combat.allActors())if(a._pocket&&a!==o){this.moveTo(a,E.x+(Math.random()-0.5)*60,E.y+(Math.random()-0.5)*40,false);n++;}
      for(const pp of this.passages.slice())if(pp.b.pocket||pp.a.pocket)this.closePassage(pp);P.objs.clear();this.g.world.groundFx=this.g.world.groundFx.filter(f=>!f.b||f.b.x!==P.x-P.R*2);this.pocket=null;this.pocketRegion=null;}
    g.combat.sfx.play('sPocket',o,0.8);return n;}
  collapsePocketFromOutside(){const g=this.g,P=this.pocket;if(!P)return 0;const E=P.entry||{x:g.player.x,y:g.player.y};let n=0;
    for(const b of[...P.objs]){this.moveTo(b,E.x+(Math.random()-0.5)*70,E.y+(Math.random()-0.5)*40,false);n++;}
    for(const a of g.combat.allActors())if(a._pocket){this.moveTo(a,E.x,E.y,false);n++;}
    for(const pp of this.passages.slice())if(pp.b.pocket||pp.a.pocket)this.closePassage(pp);g.world.groundFx=g.world.groundFx.filter(f=>!f.b||f.b.x!==P.x-P.R*2);this.pocket=null;this.pocketRegion=null;return n;}
  // ---- passagens (fendas) ----
  openPassage(a,b,dur,kind){if(this.passages.length>=SPACE_LIM.passages)this.closePassage(this.passages[0]);const P={id:++this.seq,kind,a,b,t:0,dur,cd:new Map(),seed:Math.random()*99};this.passages.push(P);return P;}
  closePassage(P){const i=this.passages.indexOf(P);if(i>=0)this.passages.splice(i,1);spaceFx(this.g,P.a.x,P.a.y,'close');spaceFx(this.g,P.b.x,P.b.y,'close');}
  // ---- passo fixo ----
  // sem dimensão de bolso aberta, nada pode ficar fora da cidade (ex.: objeto desmaterializado lá dentro que voltou depois de ela fechar)
  sweep(){const g=this.g,W=g.world,o=g.player,E=this.lastEntry||{x:o.x,y:o.y};for(const b of g.physics.bodies)if(!b.carried&&!b._banished&&(b._pocket||b.x>W.width+30)){this.moveTo(b,E.x+(Math.random()-0.5)*60,E.y+(Math.random()-0.5)*40,false);b.vx=b.vy=0;}
    for(const a of g.combat.allActors())if(!a._rHid&&!a._banished&&(a._pocket||a.x>W.width+30))this.moveTo(a,E.x,E.y,false);}
  update(dt){const g=this.g,cs=g.combat,o=g.player;if(this.pocket){if(this.pocket.entry)this.lastEntry=this.pocket.entry;}else if((this._sw=(this._sw||0)+dt)>1){this._sw=0;this.sweep();}
    for(const F of this.fields.slice()){F.t+=dt;if(F.t>=F.dur){this.fields.splice(this.fields.indexOf(F),1);continue;}this.distortTick(F,dt);}
    for(const P of this.passages.slice()){P.t+=dt;if(P.t>=P.dur){this.closePassage(P);this.M.note('A fenda dimensional se fechou');continue;}
      for(const[k,v]of P.cd)if(v-dt<=0)P.cd.delete(k);else P.cd.set(k,v-dt);
      for(const[A,B]of[[P.a,P.b],[P.b,P.a]]){const near=(x,y,r)=>Math.abs(x-A.x)<r&&Math.abs(y-A.y)<r*1.6;
        const cross=(e,vx,vy)=>{if(P.cd.has(e)){P.cd.set(e,0.6);return false;}P.cd.set(e,0.6);const n=norm(vx||0.001,vy||1);spaceFx(g,A.x,A.y,'out');this.moveTo(e,B.x+n.x*22,B.y+n.y*14,!!B.pocket);spaceFx(g,B.x,B.y,'in');return true;};
        const acts=cs.allActors();if(!acts.includes(o))acts.push(o);for(const a of acts){if(a._banished||(a.combat&&!a.combat.alive)||!!a._pocket!==!!A.pocket||!near(a.x,a.y,11))continue;cross(a,a.vx,a.vy);}
        for(const b of g.physics.bodies){if(!this.movable(b)||b.carried||!!b._pocket!==!!A.pocket||!near(b.x,b.y,12))continue;cross(b,b.vx,b.vy);}
        for(const p of cs.projectiles.list){if(p.dead||!near(p.x,p.y,10))continue;if(P.cd.has(p)){P.cd.set(p,0.6);continue;}P.cd.set(p,1);this.moveTo(p,B.x+p.dx*14,B.y+p.dy*10,!!B.pocket);p._pocket=!!B.pocket;}}}
    const P=this.pocket;if(P){P.t+=dt;
      for(const b of[...P.objs]){if(!g.physics.bodies.includes(b)||b.state==='destruido'){P.objs.delete(b);continue;}const dx=b.x-P.x,dy=(b.y-P.y)/0.6,d=Math.hypot(dx,dy);if(d>P.R-6){const k=(P.R-6)/d;b.x=P.x+dx*k;b.y=P.y+dy*k*0.6;const n=norm(dx,dy*0.6),vn=b.vx*n.x+b.vy*n.y;if(vn>0){b.vx-=vn*n.x*1.6;b.vy-=vn*n.y*1.6;}}}
      for(const p of cs.projectiles.list)if(p._pocket&&!p.dead&&Math.hypot(p.x-P.x,(p.y-P.y)/0.6)>P.R+60)cs.projectiles.end(p,'fizzle');}}
  // ---- distorção ----
  distortTick(F,dt){const g=this.g,cs=g.combat,o=g.player,R=F.R,k=F.pw;const inF=(x,y)=>Math.hypot(x-F.x,y-F.y)<=R;
    const acc=(x,y)=>{const dx=x-F.x,dy=y-F.y,d=Math.max(8,Math.hypot(dx,dy)),n={x:dx/d,y:dy/d},s=1-d/R;
      if(F.rule==='espiral')return{x:(-n.y*1.0-n.x*0.25)*s,y:(n.x*1.0-n.y*0.25)*s};if(F.rule==='repulsao')return{x:n.x*s,y:n.y*s};if(F.rule==='atracao')return{x:-n.x*s,y:-n.y*s};return{x:0,y:0};};
    for(const p of cs.projectiles.list){if(p.dead||!inF(p.x,p.y))continue;
      if(F.rule==='inversao'){if(!p._sinv||p._sinv!==F.id){p._sinv=F.id;p.dx=-p.dx;p.dy=-p.dy;p.hitSet&&p.hitSet.clear();p.traveled=Math.max(0,p.traveled-60);if(p.trail)p.trail.length=0;}continue;}
      const a=acc(p.x,p.y),w=4.2*k*dt;let nx=p.dx+a.x*w,ny=p.dy+a.y*w;const m=Math.hypot(nx,ny)||1;p.dx=nx/m;p.dy=ny/m;}
    for(const b of g.physics.bodies){if(b.type!=='dynamic'||b.carried||b._banished||!inF(b.x,b.y))continue;
      if(F.rule==='inversao'){const s=Math.hypot(b.vx,b.vy);if(s>40&&b._sinv!==F.id){b._sinv=F.id;b.vx=-b.vx;b.vy=-b.vy;}continue;}const a=acc(b.x,b.y),fk=1100*k*dt;b.vx+=a.x*fk;b.vy+=a.y*fk;b.sleeping=false;}
    for(const e of cs.allActors()){if(e===o||!e.combat||!e.combat.alive||e._banished||!inF(e.x,e.y))continue;
      if(F.rule==='inversao'){if(e.kv){e.kv.x-=(e.vx||0)*2.4*dt*k;e.kv.y-=(e.vy||0)*2.4*dt*k;}continue;}const a=acc(e.x,e.y);if(e.kv){e.kv.x+=a.x*520*k*dt*(1-(e.combat.attrs.get('resMagica')||0)*0.6);e.kv.y+=a.y*520*k*dt*(1-(e.combat.attrs.get('resMagica')||0)*0.6);}}}
}
const spaceOf=g=>g._space||(g._space=new SpaceManager(g));
{const RA=World.prototype.regionAt;World.prototype.regionAt=function(x,y){const g=window.SWP,S=g&&g._space;if(S&&S.pocket&&x>this.width&&S.inPocketPt(x,y))return S.pocketRegion||(S.pocketRegion={name:'Dimensão de bolso',kind:'dimensao',x:S.pocket.x-S.pocket.R,y:S.pocket.y-S.pocket.R,w:S.pocket.R*2,h:S.pocket.R*2});return RA.call(this,x,y);};}
function spaceFx(g,x,y,kind){const fx=g.combat.fx,pal=VFX_PAL.caos;if(kind==='out'||kind==='in'){VFX.frags(fx,x,y,14,pal,10,{spd:70});VFX.smoke(fx,x,y,8,pal,6,{spd:18});VFX.timed(fx,'sripple',{x,y,z:0,r:kind==='in'?26:20,dur:0.5,seed:x});}
  else VFX.timed(fx,'sripple',{x,y,z:0,r:30,dur:0.6,seed:y});}

// 8RK.1 Física, atores, câmera (wrapper em 08zb) e projéteis na dimensão de bolso
{const ST=PhysicsWorld.prototype.step;PhysicsWorld.prototype.step=function(dt,actors){const g=window.SWP,S=g&&g._space,P=S&&S.pocket;if(!P||!P.objs.size&&!(g.player&&g.player._pocket))return ST.call(this,dt,actors);
  const all=this.bodies,city=[],pk=[];for(const b of all)(b._pocket?pk:city).push(b);const W=this.w;
  this.bodies=city;let r;try{r=ST.call(this,dt,(actors||[]).filter(a=>!a._pocket));}finally{this.bodies=all;}
  if(pk.length){const PW=Object.create(W,{width:{value:1e7},height:{value:1e7},colHash:{value:{query:(a,out)=>out||[]}}});this.w=PW;this.bodies=pk;
    try{ST.call(this,dt,(actors||[]).filter(a=>a._pocket));}finally{this.w=W;this.bodies=all;}}
  return r;};}
{const U=Character.prototype.update;Character.prototype.update=function(dt,world){const g=window.SWP,S=g&&g._space;if(!this._pocket||!S||!S.pocket||!world||world===STUB_WORLD)return U.call(this,dt,world);
  const P=S.pocket,PW=Object.create(world,{width:{value:1e7},height:{value:1e7},
    blocked:{value:(x,y,r)=>!S.pocketFree(x,y,r||6)},
    collideCircle:{value:(a)=>{const out=[],dx=a.x-P.x,dy=(a.y-P.y)/0.6,d=Math.hypot(dx,dy);if(d>P.R-(a.radius||6)){const n=norm(dx,dy*0.6);out.push([-n.x,-n.y]);const k=(P.R-(a.radius||6))/d;a.x=P.x+dx*k;a.y=P.y+dy*k*0.6;}
      for(const q of P.pillars){const ex=a.x-q.x,ey=a.y-q.y,dd=Math.hypot(ex,ey),m=q.r+(a.radius||6);if(dd<m&&dd>0.01){a.x=q.x+ex/dd*m;a.y=q.y+ey/dd*m;out.push([ex/dd,ey/dd]);}}return out;}}});
  return U.call(this,dt,PW);};}
{const PU=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){const S=this.g._space;if(!S||!S.pocket||!this.list.some(p=>p._pocket))return PU.call(this,dt);
  const W=this.g.world,w0=W.width,h0=W.height,all=this.list,pk=all.filter(p=>p._pocket),city=all.filter(p=>!p._pocket);
  this.list=city;PU.call(this,dt);const c2=this.list;this.list=pk;W.width=1e7;W.height=1e7;try{PU.call(this,dt);}finally{W.width=w0;W.height=h0;}
  for(const p of this.list)p._pocket=true;this.list=c2.concat(this.list);};}
{const FI=ProjectileSystem.prototype.fire;ProjectileSystem.prototype.fire=function(o,...a){const p=FI.call(this,o,...a);if(p&&o&&o._pocket)p._pocket=true;return p;};}
// habilidades que dependem da cidade ficam indisponíveis dentro da dimensão de bolso
let POCKET_OK=null;
{const CK=AbilityManager.prototype.check;AbilityManager.prototype.check=function(def){const w=CK.call(this,def);if(w||!def||!this.o._pocket)return w;
  if(!POCKET_OK){POCKET_OK=new Set(['mira_s_teleporte','mira_s_bolso','mira_s_distorcao','mira_s_fenda','mira_t_paralisacao','mira_t_desaceleracao','mira_t_aceleracao']);
    try{const L=window.SWP_REG&&SWP_REG.CATEGORY_DEFS&&SWP_REG.CATEGORY_DEFS.mira||[];for(const c of L)if(['caos','tk','defesa','mob','combate'].includes(c.id))for(const i of c.sets||[]){const set=CHARACTER_DEFS.mira.abilities.sets[i]||[];for(const id of set)if(id)POCKET_OK.add(id);}}catch(err){}}
  return POCKET_OK.has(def.id)?null:'indisponível na dimensão de bolso (volte ao mundo principal)';};}

// 8RK.2 Escolha de um segundo ponto (destino da dobra, da fenda e do deslocamento coletivo)
{const D0=Input.prototype.drain;Input.prototype.drain=function(){const q=D0.call(this),g=window.SWP,S=g&&g._space;if(!S||!S.place)return q;
  return q.filter(a=>{if(a.action==='attack'||a.action==='shoot'){const P=S.place,w=g.mouseWorld,why=P.validate(w);if(why){g.abilities.note(`${P.label}: ${why}`);return false;}S.place=null;P.done({x:w.x,y:w.y});return false;}
    if(a.action==='pause'){const P=S.place;S.place=null;g.abilities.note(`${P.label}: cancelado`);if(P.cancel)P.cancel();return false;}return true;});};}
function spacePlace(g,label,a,range,done,o={}){const S=spaceOf(g);S.place={label,a,range,done,cancel:o.cancel,min:o.min||0,validate:o.validate||(w=>{const d=Math.hypot(w.x-a.x,w.y-a.y);
  if(d>range)return`destino fora do alcance (${Math.round(range)} px)`;if(d<(o.min||0))return'destino perto demais';if(w.x<8||w.y<8||w.x>g.world.width-8||w.y>g.world.height-8)return'fora do mapa';if(g.world.blocked(w.x,w.y,8,0))return'destino bloqueado';return null;})};
  g.abilities.note(`${label}: escolha o destino com o cursor (clique confirma, Esc cancela)`);}

// 8RK.3 Cadastro das habilidades 08–14
const S_ORIG=(ref,c=false)=>({canonico:c,tipo:c?'Canônico, adaptado para o jogo':'Adaptação original do jogo',ref});
const SPACE_BASE=Object.assign({},SP_BASE,{categoria:'espaco',sub:'Manipulação espacial',anim:'weave',moveMul:0.7,preparo:0.3,recuperacao:0.25,intensidade:{fonte:'dominio'},
  cancelaEm:['estado','derrota'],compat:['barreira'],canais:['maos'],maos:'ambas',duracao:0,area:0});
ABILITY_CATEGORIES.espaco={label:'Manipulação espacial',color:'#ff8ab0'};
Object.assign(STATUS_DEFS,{presoDim:{label:'Prisão dimensional',icon:'◇',color:'#ff8ab0',blocks:{move:true,act:true,dodge:true,defend:true},stack:'max',cancelOn:['derrotado'],magic:true,neg:true}});
Object.assign(ABILITY_DEFS,{
  mira_s_teleporte:Object.assign({},SPACE_BASE,{id:'mira_s_teleporte',nome:'Teletransporte',nomeEn:'Teleport',icone:'mira_s_teleporte',ativacao:'selecaoArea',alvo:'circulo',alcance:300,area:12,custo:12,recarga:2.5,preparo:0.18,recuperacao:0.15,moveMul:0.3,
    desc:'A Mira se desfaz em fragmentos escarlates e fumaça e reaparece no ponto escolhido, se for uma posição válida (dentro do mapa, fora de paredes e obstáculos). Dentro da dimensão de bolso, funciona só dentro dela.',
    vfx:'Fragmentos escarlates, fumaça e ondulação do espaço nos dois pontos',sfx:'Estalo abafado e sopro',ambiente:'—',evolucao:'Alcance 300 → 520 no Caos Absoluto.',
    origem:S_ORIG('A Feiticeira Escarlate se teletransporta em vários quadrinhos e em Doctor Strange no Multiverso da Loucura',true)}),
  mira_s_distorcao:Object.assign({},SPACE_BASE,{id:'mira_s_distorcao',nome:'Distorção Espacial',nomeEn:'Space Warp',icone:'mira_s_distorcao',ativacao:'selecaoArea',alvo:'circulo',alcance:280,area:85,custo:24,recarga:12,duracao:8,
    desc:'Torce o espaço numa região por 8 s, com a regra escolhida no menu: Espiral (trajetórias giram em volta do centro), Repulsão (tudo é empurrado para fora), Atração (tudo é puxado para dentro) ou Inversão (projéteis e objetos que entram voltam para trás). Afeta projéteis, objetos e pessoas; a Mira não é afetada.',
    vfx:'Ondulações, lente distorcida e fragmentos geométricos girando',sfx:'Zumbido que oscila',ambiente:'Objetos e projéteis desviam de verdade',evolucao:'Força cresce com o domínio e no Caos Absoluto.',
    origem:S_ORIG('Adaptação do jogo: distorções de espaço aparecem nas manifestações de caos da Feiticeira Escarlate')}),
  mira_s_dobra:Object.assign({},SPACE_BASE,{id:'mira_s_dobra',nome:'Dobra Espacial',nomeEn:'Space Fold',icone:'mira_s_dobra',ativacao:'selecaoArea',alvo:'circulo',alcance:300,area:14,custo:26,recarga:14,duracao:16,
    desc:'Dobra o espaço e encosta dois pontos distantes (até 1200 px um do outro), abrindo uma passagem por 16 s. Usa o mesmo sistema do Portal Místico: pessoas, objetos e projéteis atravessam. Afaste a câmera (roda do mouse) para escolher destinos longe.',
    vfx:'Vincos de luz entre os dois pontos e espaço dobrado nas bordas',sfx:'Rasgo grave e eco',ambiente:'Substitui um Portal Místico aberto',evolucao:'—',origem:S_ORIG('Adaptação do jogo')}),
  mira_s_coletivo:Object.assign({},SPACE_BASE,{id:'mira_s_coletivo',nome:'Deslocamento Coletivo',nomeEn:'Mass Displacement',icone:'mira_s_coletivo',ativacao:'selecaoArea',alvo:'circulo',alcance:260,area:70,custo:22,recarga:10,
    desc:'Escolha uma área (até 10 pessoas, inimigos e objetos móveis) e depois o destino: todos são levados juntos, mantendo a formação, a velocidade, os estados e as propriedades. Cada um é posto na posição válida mais próxima.',
    vfx:'Cada alvo se desfaz em fragmentos e reaparece no destino',sfx:'Sopro duplo',ambiente:'Objetos fixos e prédios não são levados',evolucao:'—',origem:S_ORIG('Adaptação do jogo')}),
  mira_s_prisao:Object.assign({},SPACE_BASE,{id:'mira_s_prisao',nome:'Prisão Dimensional',nomeEn:'Dimensional Prison',icone:'mira_s_prisao',ativacao:'selecaoAlvo',alvo:'qualquer',alcance:220,custo:20,recarga:8,prisaoAlvo:true,
    desc:'Prende uma pessoa, inimigo ou objeto num espaço separado da realidade: some do mundo, não age e não pode ser atingido. No lugar fica um prisma espelhado. Use de novo clicando no prisma (ou sem alvo) para libertar quem quiser. Dura até 40 s (90 s no Caos Absoluto); a resistência mágica encurta.',
    vfx:'Prisma de espelhos girando no ar no lugar do alvo',sfx:'Vidro se fechando',ambiente:'Volta à posição válida mais próxima de onde saiu',evolucao:'—',origem:S_ORIG('Adaptação do jogo inspirada nas prisões e bolsões de realidade dos quadrinhos')}),
  mira_s_fenda:Object.assign({},SPACE_BASE,{id:'mira_s_fenda',nome:'Fenda Dimensional',nomeEn:'Dimensional Rift',icone:'mira_s_fenda',ativacao:'selecaoArea',alvo:'circulo',alcance:260,area:14,custo:24,recarga:12,duracao:14,
    desc:'Rasga uma abertura no espaço por 14 s. No menu, escolha: para outro ponto da cidade (até 700 px) ou para a dimensão de bolso (cria a dimensão, se ainda não existir). Pessoas, objetos e projéteis que entram saem do outro lado.',
    vfx:'Rasgo vertical com bordas de espelho, profundidade escura e reflexos',sfx:'Rasgo e vento',ambiente:'Até 3 fendas ao mesmo tempo',evolucao:'—',origem:S_ORIG('Adaptação do jogo')}),
  mira_s_bolso:Object.assign({},SPACE_BASE,{id:'mira_s_bolso',nome:'Dimensão de Bolso',nomeEn:'Pocket Dimension',icone:'mira_s_bolso',ativacao:'toque',alvo:'proprio',alcance:0,custo:30,recarga:4,preparo:0.6,
    desc:'Cria um pequeno mundo próprio, separado da cidade: uma plataforma de runas no vazio, com pilares de cristal. A Mira entra levando os objetos que segura com a telecinese e os objetos leves perto dela; pode deixá-los lá e voltar. Use de novo para entrar, voltar, trazer tudo de volta ou desfazer a dimensão.',
    vfx:'Vazio estrelado, plataforma de runas, ilhas flutuantes e cristais',sfx:'Acorde grave que se abre',ambiente:'A cidade continua lá fora; inimigos perdem a Mira de vista',evolucao:'—',origem:S_ORIG('Inspirada nas dimensões de bolso e nas realidades criadas pela Feiticeira Escarlate (Westview, House of M)')}),
});
const S_IDS=['mira_s_teleporte','mira_s_distorcao','mira_s_dobra','mira_s_coletivo','mira_s_prisao','mira_s_fenda','mira_s_bolso'];
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(S_IDS.filter(i=>!A.disponiveis.includes(i)));
 ABILITY_SETS.push({id:'espaco',nome:'Manipulação espacial',slots:Array(10).fill(null)});A.sets[ABILITY_SETS.length-1]=S_IDS.slice();}
const S_SET_IDX=ABILITY_SETS.length-1;
// alvo da Prisão: clicar no prisma (ou em nada) abre o menu de libertação
const prisoners=m=>m.dim.banished.filter(B=>B.prison);
{const CF=AbilityManager.prototype.confirm;AbilityManager.prototype.confirm=function(){const T=this.targeting;if(!T||!T.def.prisaoAlvo||T.mode!=='alvo')return CF.call(this);
  const g=this.g,w=g.mouseWorld,L=prisoners(this);const near=L.find(B=>Math.hypot(B.x-w.x,B.y-26-w.y)<16||Math.hypot(B.x-w.x,B.y-w.y)<14);
  if(near||(!Targeting.pick(g,w.x,w.y,'qualquer')&&L.length)){this.targeting=null;prisonMenu(this,near);return true;}return CF.call(this);};}
function prisonMenu(m,focus){const g=m.g,L=prisoners(m);const nm=B=>B.e.name||B.e.label||(B.e.props&&B.e.props.name)||'objeto';
  const opts=[];if(focus)opts.push({label:`Libertar ${nm(focus)}`,fn:()=>{m.dim.unbanish(focus);}});
  for(const B of L)if(B!==focus&&opts.length<5)opts.push({label:`Libertar ${nm(B)} (${Math.max(0,B.dur-B.t).toFixed(0)} s restantes)`,fn:()=>m.dim.unbanish(B)});
  opts.push({label:'Libertar todos',fn:()=>{for(const B of prisoners(m))m.dim.unbanish(B);}});CtxMenu.open(g,'Prisão Dimensional',[`${L.length} prisioneiro(s)`],opts,focus||{x:g.player.x,y:g.player.y});}

// 8RK.4 Comportamentos
const sAbs=m=>!!(m._abs&&m._abs.active);
const sRefund=(m,D)=>{if(!m.infinite()){const A=m.o.combat.attrs;A.en=Math.min(A.get('enMax'),A.en+m.cost(D));}};
Object.assign(ABILITY_BEHAVIORS,{
  mira_s_teleporte:{execute(m,r){const g=m.g,o=m.o,S=spaceOf(g),p=r.target,R=sAbs(m)?520:r.def.alcance;
      const d=Math.hypot(p.x-o.x,p.y-o.y);if(d>R+4){sRefund(m,r.def);m.fail(r.def,`fora do alcance (${R} px)`);return;}
      if(o._pocket){if(!S.pocketFree(p.x,p.y,(o.radius||6)+1)){sRefund(m,r.def);m.fail(r.def,'posição inválida dentro da dimensão');return;}}
      else{const W=g.world;if(p.x<10||p.y<10||p.x>W.width-10||p.y>W.height-10){sRefund(m,r.def);m.fail(r.def,'fora do mapa');return;}if(W.blocked(p.x,p.y,(o.radius||6)+1,0)){sRefund(m,r.def);m.fail(r.def,'posição inválida (obstáculo)');return;}}
      spaceFx(g,o.x,o.y,'out');VFX.timed(g.combat.fx,'sshard',{x:o.x,y:o.y,z:14,to:{x:p.x,y:p.y},dur:0.35,seed:o.x});o.x=o.px=p.x;o.y=o.py=p.y;o.vx=o.vy=0;if(o.kv){o.kv.x=o.kv.y=0;}
      spaceFx(g,o.x,o.y,'in');g.combat.sfx.play('sTele',o,1);m.gainXp(r.def.id,1);}},
  mira_s_distorcao:{execute(m,r){const g=m.g,S=spaceOf(g),p=r.target,R=m.areaOf(r.def)*m.power(),pw=(sAbs(m)?1.6:1)*(0.85+0.15*m.lv(r.def.id));
      const mk=(rule,lab)=>({label:lab,fn:()=>{S.fields.push({id:++S.seq,x:p.x,y:p.y,R,rule,pw,t:0,dur:r.def.duracao,seed:Math.random()*99});g.combat.sfx.play('sWarp',p,1);m.note(`Distorção Espacial (${lab.toLowerCase()}) por ${r.def.duracao} s`);m.gainXp(r.def.id,3);}});
      CtxMenu.open(g,'Distorção Espacial',['Escolha a regra do espaço na região'],[mk('espiral','Espiral'),mk('repulsao','Repulsão'),mk('atracao','Atração'),mk('inversao','Inversão')],p);}},
  mira_s_dobra:{execute(m,r){const g=m.g,p=r.target,o=m.o;if(o._pocket){sRefund(m,r.def);m.fail(r.def,'indisponível na dimensão de bolso');return;}
      if(g.world.blocked(p.x,p.y,8,0)){sRefund(m,r.def);m.fail(r.def,'entrada bloqueada');return;}const D=r.def;sRefund(m,D);
      spacePlace(g,'Dobra Espacial',p,1200,b=>{if(!m.infinite()&&!o.combat.spend(m.cost(D))){m.fail(D,'energia insuficiente');return;}const had=!!m.dim.portal;
          m.dim.portal={a:{x:p.x,y:p.y},b:{x:b.x,y:b.y},t:0,dur:D.duracao,cd:new Map(),dobra:true};g.combat.sfx.play('sFold',p,1);spaceFx(g,p.x,p.y,'in');spaceFx(g,b.x,b.y,'in');
          m.note(`Dobra Espacial: ${Math.round(Math.hypot(b.x-p.x,b.y-p.y))} px encostados por ${D.duracao} s${had?' (o portal anterior foi fechado)':''}`);m.gainXp(D.id,3);},{min:120});}},
  mira_s_coletivo:{execute(m,r){const g=m.g,S=spaceOf(g),p=r.target,R=m.areaOf(r.def)*m.power(),o=m.o,L=[];
      for(const a of g.combat.allActors())if(a!==o&&a.combat&&a.combat.alive&&!a._banished&&!!a._pocket===!!o._pocket&&Math.hypot(a.x-p.x,a.y-p.y)<=R)L.push(a);
      for(const b of g.physics.bodies)if(S.movable(b)&&!b.carried&&!!b._pocket===!!o._pocket&&Math.hypot(b.x-p.x,b.y-p.y)<=R)L.push(b);
      const G=L.slice(0,SPACE_LIM.group);if(!G.length){sRefund(m,r.def);m.fail(r.def,'nenhuma pessoa ou objeto móvel na área');return;}
      const cx=G.reduce((s,e)=>s+e.x,0)/G.length,cy=G.reduce((s,e)=>s+e.y,0)/G.length,D=r.def;sRefund(m,D);m._sgroup=G;
      spacePlace(g,'Deslocamento Coletivo',{x:cx,y:cy},420,dst=>{if(!m.infinite()&&!o.combat.spend(m.cost(D))){m.fail(D,'energia insuficiente');return;}let n=0;
          for(const e of G){if(e.combat&&!e.combat.alive)continue;const vx=e.vx,vy=e.vy,vz=e.vz;spaceFx(g,e.x,e.y,'out');S.moveTo(e,dst.x+(e.x-cx),dst.y+(e.y-cy),!!o._pocket);if(!e.combat){e.vx=vx;e.vy=vy;e.vz=vz;}spaceFx(g,e.x,e.y,'in');n++;}
          m._sgroup=null;g.combat.sfx.play('sTele',dst,1.1);m.note(`Deslocamento Coletivo: ${n} alvo(s) levados juntos`);m.gainXp(D.id,3);},
        {cancel:()=>{m._sgroup=null;},validate:w=>{const d=Math.hypot(w.x-cx,w.y-cy);if(d>420)return'destino fora do alcance (420 px)';if(o._pocket)return S.inPocketPt(w.x,w.y)?null:'fora da dimensão';
          if(w.x<8||w.y<8||w.x>g.world.width-8||w.y>g.world.height-8)return'fora do mapa';if(g.world.blocked(w.x,w.y,8,0))return'destino bloqueado';return null;}});}},
  mira_s_prisao:{execute(m,r){const g=m.g,t=r.target,o=m.o;if(!t||t===o||t._banished||(t.combat&&!t.combat.alive)||(!t.combat&&!(t.type==='dynamic'))){sRefund(m,r.def);m.fail(r.def,t&&!t.combat&&t.type!=='dynamic'?'objeto fixo':'alvo incompatível');return;}
      if(t.combat&&t._summoned){sRefund(m,r.def);m.fail(r.def,'criaturas invocadas não podem ser presas');return;}
      const res=t.combat?(t.combat.attrs.get('resMagica')||0):0,max=(sAbs(m)?90:40)*(1-0.6*res);const B=m.dim.banish(t,max);B.prison=true;
      if(t.combat)t.combat.status.add('presoDim',{dur:max,source:o});g.combat.sfx.play('sPrison',t,1);m.note(`Prisão Dimensional: ${t.name||t.label||'objeto'} preso(a) por até ${max.toFixed(0)} s — use de novo no prisma para libertar`);m.gainXp(r.def.id,3);}},
  mira_s_fenda:{execute(m,r){const g=m.g,S=spaceOf(g),p=r.target,o=m.o,D=r.def;sRefund(m,D);const pay=()=>{if(!m.infinite()&&!o.combat.spend(m.cost(D))){m.fail(D,'energia insuficiente');return false;}return true;};
      const inP=!!o._pocket;if(inP?!S.pocketFree(p.x,p.y,8):g.world.blocked(p.x,p.y,8,0)){m.fail(D,'abertura bloqueada');return;}
      const opts=[];if(!inP)opts.push({label:'Para outro ponto da cidade',fn:()=>spacePlace(g,'Fenda Dimensional',p,700,b=>{if(!pay())return;S.openPassage({x:p.x,y:p.y},{x:b.x,y:b.y},D.duracao,'fenda');g.combat.sfx.play('sRift',p,1);m.note(`Fenda Dimensional aberta por ${D.duracao} s`);m.gainXp(D.id,3);},{min:60})});
      opts.push({label:inP?'Para a cidade (de volta ao ponto de entrada)':(S.pocket?'Para a dimensão de bolso':'Para uma nova dimensão de bolso'),fn:()=>{if(!pay())return;const P=S.pocketMake();
        const a={x:p.x,y:p.y,pocket:inP},b=inP?Object.assign(g.world.findFree((P.entry||{x:g.world.width/2}).x,(P.entry||{y:g.world.height/2}).y,8),{pocket:false}):Object.assign(S.pocketSpot(P.x-P.R*0.55,P.y,10),{pocket:true});
        S.openPassage(a,b,D.duracao,'fenda');if(!P.entry)P.entry={x:p.x,y:p.y};g.combat.sfx.play('sRift',p,1);m.note(`Fenda Dimensional aberta ${inP?'para a cidade':'para a dimensão de bolso'} por ${D.duracao} s`);m.gainXp(D.id,3);}});
      CtxMenu.open(g,'Fenda Dimensional',['Para onde a fenda leva?'],opts,p);}},
  mira_s_bolso:{execute(m,r){const g=m.g,S=spaceOf(g),o=m.o,D=r.def;
      if(!S.pocket){const n=S.enterPocket(true);m.note(`Dimensão de bolso criada${n?` — ${n} objeto(s) levado(s)`:''}`);m.gainXp(D.id,4);return;}
      sRefund(m,D);const pay=c=>{if(!m.infinite()&&!o.combat.spend(c)){m.fail(D,'energia insuficiente');return false;}return true;};const P=S.pocket;
      if(o._pocket)CtxMenu.open(g,'Dimensão de Bolso',[`${P.objs.size} objeto(s) guardado(s) aqui`],[
          {label:'Voltar ao mundo principal (leva o que a telecinese segura)',fn:()=>{const n=S.leavePocket('tk');m.note(`De volta ao mundo principal${n?` com ${n} objeto(s)`:''}`);}},
          {label:'Voltar levando todos os objetos',fn:()=>{const n=S.leavePocket('todos');m.note(`De volta ao mundo principal com ${n} objeto(s)`);}},
          {label:'Desfazer a dimensão (tudo volta comigo)',fn:()=>{const n=S.leavePocket('desfazer');m.note(`Dimensão de bolso desfeita: ${n} entidade(s) voltaram em segurança`);}}],{x:o.x,y:o.y});
      else CtxMenu.open(g,'Dimensão de Bolso',[`${P.objs.size} objeto(s) guardado(s) lá`],[
          {label:'Entrar (10 de energia; leva objetos leves perto e os da telecinese)',fn:()=>{if(!pay(10))return;const n=S.enterPocket(true);m.note(`Dentro da dimensão de bolso${n?` — ${n} objeto(s) levado(s)`:''}`);}},
          {label:'Desfazer a dimensão (os objetos voltam para cá)',fn:()=>{const n=S.collapsePocketFromOutside();m.note(`Dimensão de bolso desfeita: ${n} entidade(s) voltaram em segurança`);}}],{x:o.x,y:o.y});}},
});

// 8RK.5 Desenho: dimensão de bolso, distorções, fendas, dobra, prismas e escolha de destino
function drawPocketGround(c,P,t){const R=P.R;c.save();c.fillStyle=`rgb(${SVOID})`;c.fillRect(P.x-R*2.6,P.y-R*2.2,R*5.2,R*4.4);
  const r=new RNG(91);c.globalCompositeOperation='lighter';for(let i=0;i<120;i++){const x=P.x+r.range(-R*2.5,R*2.5),y=P.y+r.range(-R*2.1,R*2.1),a=0.25+0.35*Math.abs(Math.sin(t*0.7+i));c.fillStyle=`rgba(${i%5?SMIR:SPK},${a})`;c.fillRect(x,y,1.2,1.2);}
  for(let i=0;i<5;i++){const a=i*1.37+t*0.04,d=R*(1.25+0.25*(i%2)),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d*0.6-20+Math.sin(t+i)*4;c.fillStyle='rgba(60,30,60,.9)';c.globalCompositeOperation='source-over';
    c.beginPath();c.ellipse(x,y,18+i*3,7+i,0,0,TAU);c.fill();c.fillStyle='rgba(30,12,30,.9)';c.beginPath();c.moveTo(x-16-i*3,y);c.lineTo(x,y+18+i*2);c.lineTo(x+16+i*3,y);c.fill();}
  c.globalCompositeOperation='source-over';const gr=c.createRadialGradient(P.x,P.y,R*0.2,P.x,P.y,R);gr.addColorStop(0,'#3a1a30');gr.addColorStop(0.8,'#24101e');gr.addColorStop(1,'#140810');
  c.fillStyle=gr;c.beginPath();c.ellipse(P.x,P.y,R,R*0.6,0,0,TAU);c.fill();c.fillStyle='#0c0408';c.beginPath();c.ellipse(P.x,P.y+8,R,R*0.6,0,0,Math.PI);c.ellipse(P.x,P.y,R,R*0.6,0,Math.PI,0,true);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${SPK},.55)`;c.lineWidth=1.2;for(const k of[1,0.78,0.5]){c.beginPath();c.ellipse(P.x,P.y,R*k,R*k*0.6,0,0,TAU);c.stroke();}
  for(let i=0;i<16;i++){const a=i*TAU/16+t*0.05;drawGlyph(c,P.x+Math.cos(a)*R*0.89,P.y+Math.sin(a)*R*0.89*0.6-1,3,a,i+300);}
  for(const q of P.pillars){c.globalCompositeOperation='source-over';c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(q.x,q.y,q.r+3,(q.r+3)*0.5,0,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';const h=q.h;c.fillStyle=`rgba(${SMIR},.35)`;c.beginPath();c.moveTo(q.x-q.r*0.7,q.y);c.lineTo(q.x,q.y-h);c.lineTo(q.x+q.r*0.7,q.y);c.lineTo(q.x,q.y+3);c.fill();
    c.strokeStyle=`rgba(${SPK},.8)`;c.lineWidth=0.8;c.stroke();VFX.glow(c,q.x,q.y-h*0.6,10,SPK,0.35+0.15*Math.sin(t*2+q.x));}
  c.restore();}
VFX.TIMED_DRAW.sripple=function(c,e,u){const k=1-u;c.save();c.globalCompositeOperation='lighter';for(let j=0;j<3;j++){const rr=e.r*(0.4+u*(1+j*0.4));c.strokeStyle=`rgba(${j?SMIR:SPK},${0.6*k/(j+1)})`;c.lineWidth=1.1;c.beginPath();c.ellipse(e.x,e.y,rr,rr*0.6,0,0,TAU);c.stroke();}c.restore();};
VFX.TIMED_DRAW.sshard=function(c,e,u){const k=1-u;c.save();c.globalCompositeOperation='lighter';const r=new RNG((e.seed|0)+1);for(let i=0;i<10;i++){const q=clamp(u*1.4-i*0.04,0,1),x=lerp(e.x,e.to.x,q)+r.range(-8,8),y=lerp(e.y,e.to.y,q)-e.z+r.range(-10,6);
  c.fillStyle=`rgba(${i%2?SPK:SMIR},${0.7*k})`;c.beginPath();c.moveTo(x,y-3);c.lineTo(x+2,y);c.lineTo(x,y+3);c.lineTo(x-2,y);c.fill();}c.restore();};
function drawRift(c,x,y,t,a,seed,toPocket){const H=34,r=new RNG((seed*131)|0);c.save();c.globalAlpha=a;c.fillStyle=`rgba(${SVOID},.95)`;c.beginPath();c.moveTo(x,y-H);
  const pts=[];for(let i=1;i<=6;i++){const q=i/7;pts.push([x+(q<0.5?q:1-q)*16+r.range(-2,2),y-H+q*H*1.4]);}for(const[px,py]of pts)c.lineTo(px,py);c.lineTo(x,y+H*0.4);for(const[px,py]of pts.reverse())c.lineTo(2*x-px,py);c.closePath();c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${SPK},.9)`;c.lineWidth=1.2;c.stroke();c.strokeStyle=`rgba(${SMIR},.5)`;c.lineWidth=3;c.stroke();
  for(let i=0;i<8;i++){const an=t*(0.6+i*0.1)+i,d=14+i*2.2,sx=x+Math.cos(an)*d,sy=y-H*0.3+Math.sin(an)*d*0.5;c.fillStyle=`rgba(${SMIR},.55)`;c.beginPath();c.moveTo(sx,sy-3);c.lineTo(sx+2.5,sy);c.lineTo(sx,sy+3);c.lineTo(sx-2.5,sy);c.fill();}
  VFX.glow(c,x,y-H*0.3,26,toPocket?SMIR:SPK,0.35);c.restore();}
function drawSpace(c,g,t,lw){const S=g._space;const M=g.abilities;c.save();
  if(S){for(const F of S.fields){const a=Math.min(1,F.t/0.3)*Math.min(1,(F.dur-F.t)/0.5),R=F.R;c.globalCompositeOperation='lighter';
      for(let j=0;j<4;j++){const q=((t*(F.rule==='atracao'?-0.25:0.25)+j/4)%1+1)%1,rr=R*(0.25+0.75*q);c.strokeStyle=`rgba(${j%2?SMIR:SPK},${0.4*a*(F.rule==='atracao'?q:1-q)})`;c.lineWidth=1.2*lw;c.beginPath();
        if(F.rule==='espiral'){for(let s=0;s<=40;s++){const an=s/40*TAU*1.5+t*1.2+j,d=rr*(s/40);s?c.lineTo(F.x+Math.cos(an)*d,F.y+Math.sin(an)*d*0.6):c.moveTo(F.x,F.y);}}else c.ellipse(F.x,F.y,rr,rr*0.6,0,0,TAU);c.stroke();}
      const r=new RNG((F.seed*71)|0);for(let i=0;i<10;i++){const an=r.next()*TAU+t*(F.rule==='espiral'?1.2:0.3),d=R*(0.3+r.next()*0.6),x=F.x+Math.cos(an)*d,y=F.y+Math.sin(an)*d*0.6-r.range(6,30),s=r.range(2,5);
        c.strokeStyle=`rgba(${SMIR},${0.6*a})`;c.lineWidth=0.8*lw;c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s,y+s*0.6);c.lineTo(x-s,y+s*0.6);c.closePath();c.stroke();}
      if(F.rule==='inversao'){c.strokeStyle=`rgba(${SPK},${0.5*a})`;c.setLineDash([5*lw,4*lw]);c.lineWidth=1.4*lw;c.beginPath();c.ellipse(F.x,F.y,R,R*0.6,0,0,TAU);c.stroke();c.setLineDash([]);}
      c.globalCompositeOperation='source-over';VFX.distort(c,F.x,F.y-10,R*0.55,0.06*a,true);}
    for(const P of S.passages){const a=Math.min(1,P.t/0.3)*Math.min(1,(P.dur-P.t)/0.5);drawRift(c,P.a.x,P.a.y,t,a,P.seed,P.b.pocket);drawRift(c,P.b.x,P.b.y,t,a,P.seed+1,P.a.pocket);}
    if(S.place){const P=S.place,w=g.mouseWorld,ok=!P.validate(w);c.strokeStyle=ok?`rgba(${SPK},.8)`:'rgba(255,90,90,.8)';c.lineWidth=1.2*lw;c.setLineDash([6*lw,4*lw]);c.beginPath();c.moveTo(P.a.x,P.a.y);c.lineTo(w.x,w.y);c.stroke();c.setLineDash([]);
      c.beginPath();c.ellipse(w.x,w.y,14,8.4,0,0,TAU);c.stroke();if(P.range<2000){c.strokeStyle=`rgba(${SPK},.18)`;c.beginPath();c.ellipse(P.a.x,P.a.y,P.range,P.range*0.6,0,0,TAU);c.stroke();}
      if(M&&M._sgroup)for(const e of M._sgroup){c.strokeStyle=`rgba(${SMIR},.7)`;c.beginPath();c.ellipse(e.x,e.y,9,5,0,0,TAU);c.stroke();}}}
  // dobra espacial: vincos de luz entre os dois pontos do portal
  const Pd=M&&M.dim&&M.dim.portal;if(Pd&&Pd.dobra){const a=Math.min(1,Pd.t/0.3)*Math.min(1,(Pd.dur-Pd.t)/0.5),A=Pd.a,B=Pd.b,n=norm(B.x-A.x,B.y-A.y);c.globalCompositeOperation='lighter';
    for(let j=-2;j<=2;j++){const off=j*5;c.strokeStyle=`rgba(${j?SMIR:SPK},${(0.25-Math.abs(j)*0.05)*a})`;c.lineWidth=(j?0.8:1.6)*lw;c.beginPath();c.moveTo(A.x-n.y*off,A.y+n.x*off);
      const mx=(A.x+B.x)/2-n.y*(off+30*Math.sin(t*1.5)),my=(A.y+B.y)/2+n.x*(off+30*Math.sin(t*1.5));c.quadraticCurveTo(mx,my,B.x-n.y*off,B.y+n.x*off);c.stroke();}
    for(const Q of[A,B])for(let k=0;k<6;k++){const an=k*TAU/6+t*0.8,x=Q.x+Math.cos(an)*20,y=Q.y+Math.sin(an)*12;c.strokeStyle=`rgba(${SMIR},${0.5*a})`;c.lineWidth=0.8*lw;c.beginPath();c.moveTo(Q.x,Q.y);c.lineTo(x,y);c.stroke();}}
  // prismas da prisão dimensional
  if(M&&M.dim)for(const B of M.dim.banished){if(!B.prison)continue;const k=Math.min(1,B.t/0.4),y=B.y-26+Math.sin(t*2)*2;c.globalCompositeOperation='lighter';
    for(let j=0;j<6;j++){const an=j*TAU/6+t*0.9,x1=B.x+Math.cos(an)*9,y1=y+Math.sin(an)*4;c.fillStyle=`rgba(${j%2?SMIR:SPK},${0.22*k})`;c.beginPath();c.moveTo(B.x,y-13);c.lineTo(x1,y1);c.lineTo(B.x+Math.cos(an+1.05)*9,y+Math.sin(an+1.05)*4);c.closePath();c.fill();}
    c.strokeStyle=`rgba(${SMIR},${0.8*k})`;c.lineWidth=0.8*lw;c.beginPath();c.moveTo(B.x,y-13);c.lineTo(B.x+9,y);c.lineTo(B.x,y+13);c.lineTo(B.x-9,y);c.closePath();c.stroke();VFX.glow(c,B.x,y,12,SPK,0.3*k);}
  c.restore();}
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);drawSpace(c,g,t,1/cam.zoom);};}
// a prisão usa o bolsão do Banimento, mas sem o desenho do bolsão (fica o prisma)
{const UB=DimManager.prototype.unbanish;DimManager.prototype.unbanish=function(B){const r=UB.call(this,B);if(B.prison&&B.e.combat)B.e.combat.status.remove('presoDim');return r;};}
Object.assign(ICON_COLORS,{mira_s_teleporte:'#ff8ab0',mira_s_distorcao:'#e08ad0',mira_s_dobra:'#ff9ac0',mira_s_coletivo:'#f08ab0',mira_s_prisao:'#d6e2ff',mira_s_fenda:'#ff7aa0',mira_s_bolso:'#c8a0ff'});
Object.assign(ICON_DRAW,{
  mira_s_teleporte:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.28,s*0.62,s*0.12,0,TAU);c.stroke();c.beginPath();c.arc(s*0.72,s*0.38,s*0.12,0,TAU);c.fill();for(let i=0;i<3;i++){c.fillRect(s*(0.4+i*0.08),s*(0.54-i*0.06),s*0.04,s*0.04);}}),
  mira_s_distorcao:tkIcon((c,s)=>{c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU*2,d=s*0.36*(i/40);i?c.lineTo(s/2+Math.cos(a)*d,s/2+Math.sin(a)*d):c.moveTo(s/2,s/2);}c.stroke();}),
  mira_s_dobra:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.15,s*0.3);c.lineTo(s*0.5,s*0.5);c.lineTo(s*0.15,s*0.7);c.moveTo(s*0.85,s*0.3);c.lineTo(s*0.5,s*0.5);c.lineTo(s*0.85,s*0.7);c.stroke();c.beginPath();c.arc(s/2,s/2,s*0.06,0,TAU);c.fill();}),
  mira_s_coletivo:tkIcon((c,s)=>{for(const[x,y]of[[0.22,0.35],[0.3,0.6],[0.42,0.45]]){c.beginPath();c.arc(s*x,s*y,s*0.06,0,TAU);c.fill();}c.beginPath();c.moveTo(s*0.52,s*0.5);c.lineTo(s*0.86,s*0.5);c.moveTo(s*0.76,s*0.4);c.lineTo(s*0.86,s*0.5);c.lineTo(s*0.76,s*0.6);c.stroke();}),
  mira_s_prisao:tkIcon((c,s)=>{c.beginPath();c.moveTo(s/2,s*0.12);c.lineTo(s*0.8,s/2);c.lineTo(s/2,s*0.88);c.lineTo(s*0.2,s/2);c.closePath();c.stroke();c.beginPath();c.moveTo(s/2,s*0.12);c.lineTo(s/2,s*0.88);c.moveTo(s*0.2,s/2);c.lineTo(s*0.8,s/2);c.stroke();}),
  mira_s_fenda:tkIcon((c,s)=>{c.beginPath();c.moveTo(s/2,s*0.1);c.lineTo(s*0.6,s*0.35);c.lineTo(s*0.46,s*0.55);c.lineTo(s*0.58,s*0.9);c.lineTo(s*0.4,s*0.6);c.lineTo(s*0.54,s*0.4);c.closePath();c.fill();}),
  mira_s_bolso:tkIcon((c,s)=>{c.beginPath();c.ellipse(s/2,s*0.6,s*0.36,s*0.16,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.4,s*0.6);c.lineTo(s/2,s*0.22);c.lineTo(s*0.6,s*0.6);c.stroke();for(const[x,y]of[[0.2,0.25],[0.8,0.3],[0.7,0.12]])c.fillRect(s*x,s*y,s*0.04,s*0.04);}),
});
Object.assign(SFX,{
  sTele:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:700,f1:120,dur:0.25,g:0.07*g,a:0.005});S.tone(o,t+0.12,{type:'triangle',f0:180,f1:520,dur:0.2,g:0.05*g});},
  sWarp:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:110,f1:150,dur:1.4,g:0.08*g,a:0.2});S.tone(o,t,{type:'sine',f0:113,f1:146,dur:1.4,g:0.06*g,a:0.2});},
  sFold:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:80,f1:40,dur:0.7,g:0.07*g,lp:900,a:0.05});S.tone(o,t+0.3,{type:'sine',f0:260,f1:260,dur:0.8,g:0.04*g,a:0.1});},
  sPrison:(S,o,t,g)=>{for(const[f,d]of[[1320,0],[1760,0.06],[990,0.12]])S.tone(o,t+d,{type:'triangle',f0:f,f1:f*0.98,dur:0.35,g:0.04*g});},
  sRift:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:300,f1:60,dur:0.6,g:0.06*g,lp:1400,a:0.02});},
  sPocket:(S,o,t,g)=>{for(const[f,d]of[[98,0],[147,0.1],[196,0.2]])S.tone(o,t+d,{type:'sine',f0:f,f1:f,dur:1.6,g:0.06*g,a:0.3});},
});
