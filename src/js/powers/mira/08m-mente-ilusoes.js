/* ---------- 8M. MANIPULAÇÃO MENTAL E ILUSÕES (ETAPA 12C) ----------
   Poderes mentais integrados à IA (estados, emoções, memória e percepção dos NPCs e inimigos): hipnose, controle mental com comandos,
   manipulação emocional, sono, paralisia, alteração de memórias, controle coletivo; ilusões individuais, cópias ilusórias, invisibilidade
   perceptiva, pesadelo, ilusão ambiental e confusão. Ao terminar, cada alvo recupera a autonomia (equipe, alvo, estado da IA). */

// 8M.1 Estados mentais (mágicos e negativos: a Purificação e a Dissipação os removem)
const MS=(label,icon,color,o)=>Object.assign({label,icon,color,stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true,mental:true},o||{});
Object.assign(STATUS_DEFS,{
  hipnotizado:MS('Hipnotizado','◎','#ff7ab4',{blocks:{act:true,dodge:true,defend:true}}),
  controlado:MS('Controle mental','♛','#ff5a9a'),
  adormecido:MS('Adormecido','z','#9ab4ff',{blocks:{move:true,act:true,defend:true,dodge:true},down:true}),
  paralisado:MS('Paralisia mental','‖','#c0a0ff',{blocks:{move:true,act:true,defend:true,dodge:true}}),
  confuso:MS('Confuso','?','#ffd27a'),pesadelo:MS('Pesadelo','☾','#8a5aff'),naoPercebe:MS('Não percebe a Mira','◌','#b0b0d0'),
  em_medo:MS('Medo','!','#ffb05a'),em_panico:MS('Pânico','‼','#ff7a3a'),em_calma:MS('Calma','~','#8ae0c0'),em_irritacao:MS('Irritação','✸','#ff6a4a'),
  em_confianca:MS('Confiança','♥','#ffa0c8'),em_hostilidade:MS('Hostilidade','✖','#ff3a5a'),
});
const MIND_KEYS=['hipnotizado','controlado','adormecido','paralisado','confuso','pesadelo','naoPercebe','em_medo','em_panico','em_calma','em_irritacao','em_confianca','em_hostilidade'];
const MIND_EMOTIONS={medo:{k:'em_medo',nome:'Medo'},calma:{k:'em_calma',nome:'Calma'},confusao:{k:'confuso',nome:'Confusão'},irritacao:{k:'em_irritacao',nome:'Irritação'},confianca:{k:'em_confianca',nome:'Confiança'},panico:{k:'em_panico',nome:'Pânico'},hostilidade:{k:'em_hostilidade',nome:'Hostilidade'}};
NPC_STATES.m_mente={label:'Influência mental',update(n,dt){mindTick(n,dt);}};
const hasMind=n=>n&&n.combat&&MIND_KEYS.some(k=>n.combat.status.has(k));
const _onSt12c=Combatant.prototype.onStatus;Combatant.prototype.onStatus=function(key,on,s){_onSt12c.call(this,key,on,s);if(!MIND_KEYS.includes(key))return;const n=this.o,A=this.attrs;
  if(key==='em_irritacao'){if(on)A.addMod({id:'irrit_v',key:'velocidade',mul:1.25});else A.removeMod('irrit_v');}
  if(key==='hipnotizado'){if(on)A.addMod({id:'hip_v',key:'velocidade',mul:0.3});else A.removeMod('hip_v');}
  if(on&&n.brain&&n!==this.g.player){n._mindT0=this.g.combat.time;if(['controlado','adormecido','paralisado','hipnotizado','em_medo','em_panico','pesadelo','em_hostilidade','em_confianca'].includes(key))n.brain.set('m_mente');}
  if(!on&&n.brain&&!hasMind(n))releaseMind(n);};
// devolve a autonomia: equipe original, sem alvo forçado, estado normal da IA
function releaseMind(n){if(n._team0){n.combat.team=n._team0;n._team0=null;}n._cmd=null;n._phantom=null;if(n.enemy){if(n.target&&n.target!==n.game.player)n.target=null;n.ai.mode=null;if(n.brain.stateName==='m_mente'||n.brain.stateName.startsWith('c_'))n.brain.set(n.target?'c_perseguicao':'c_patrulha');}
  else if(n.brain&&n.brain.stateName==='m_mente'){n.ai.mv=null;n.brain.next();}
  const M=n.game.abilities;if(M&&M.mind)M.mind.controlled=M.mind.controlled.filter(x=>x!==n);}
// resistência mental: duração cai com resMental; acima do limiar do domínio o alvo resiste
function mindCheck(M,id,t,base){const res=t.combat.attrs.get('resMental'),L=M.lv(id),hyp=t.combat.status.has('hipnotizado');
  if(!hyp&&res>=0.55+0.08*(L-1))return null;return base*(1-0.7*res*(hyp?0.3:1))*M.dom(id,'duracao');}
function mindApply(M,id,t,key,base,o={}){const dur=mindCheck(M,id,t,base);if(dur==null){M.note(`${t.name} resistiu (${STATUS_DEFS[key].label})`);M.g.combat.fx.text(t.x,t.y,44,'resistiu','#ffd27a',9);return null;}
  const s=t.combat.status.add(key,{dur,source:M.o});if(s){s.power=spellPower(M,id);Object.assign(s,o);}M.mind.link(t);return s;}

// 8M.2 Movimento e decisões sob influência mental (NPCs e inimigos)
function moveTo(n,x,y,run){const A=n.ai;A.run=!!run;if(n.enemy){if(n.clearTo(x,y,n.radius-1)){A.mode='direct';A.goal={x,y};A.stop=6;}else n.goPath(x,y);}else{A.mv={x,y};const g=n.game;if(Math.hypot(x-n.x,y-n.y)>60&&(!A.mvReq||g.combat.time-A.mvReq>1.2)){A.mvReq=g.combat.time;n.brain.requestPath(x,y);}if(A.path)n.brain.follow(1/30);}}
function stopMove(n){const A=n.ai;A.mode=null;A.mv=null;A.path=null;}
function nearestFoe(n,from,R){let best=null,bd=R;for(const e of n.game.combat.enemies){if(e===n||!e.combat.alive)continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<bd){bd=d;best=e;}}return best;}
function mindTick(n,dt){const g=n.game,cs=g.combat,st=n.combat.status,P=g.player,A=n.ai;
  if(st.has('adormecido')||st.has('paralisado')){stopMove(n);return;}
  const cmd=n._cmd;
  if(st.has('controlado')&&cmd){switch(cmd.k){
    case'parado':stopMove(n);A.aim=Math.atan2(P.y-n.y,P.x-n.x);return;
    case'ir':if(Math.hypot(cmd.x-n.x,cmd.y-n.y)<8){stopMove(n);return;}moveTo(n,cmd.x,cmd.y,false);return;
    case'seguir':{const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<28)stopMove(n);else moveTo(n,P.x-Math.cos(P.chestYaw)*20,P.y-Math.sin(P.chestYaw)*20,d>80);return;}
    case'fugir':{const a=Math.atan2(n.y-P.y,n.x-P.x);moveTo(n,n.x+Math.cos(a)*120,n.y+Math.sin(a)*120,true);return;}
    case'atacar':case'proteger':{if(!n.enemy){stopMove(n);return;}const f=cmd.k==='proteger'?nearestFoe(n,P,140):(n.target&&n.target.combat&&n.target.combat.alive&&n.target!==P?n.target:nearestFoe(n,n,260));
      if(!f){if(cmd.k==='atacar')cmd.k='seguir';else{const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<30)stopMove(n);else moveTo(n,P.x,P.y,d>80);}return;}n.target=f;n.chase(dt);return;}
    default:stopMove(n);return;}}
  if(st.has('hipnotizado')){stopMove(n);A.aim=Math.atan2(P.y-n.y,P.x-n.x);return;}
  if(st.has('em_hostilidade')&&n.enemy){const f=nearestFoe(n,n,240);if(f){n.target=f;n.chase(dt);return;}}
  if(st.has('em_panico')){n._panT=(n._panT||0)-dt;if(n._panT<=0){n._panT=0.9;const a=Math.random()*TAU;n._panG={x:n.x+Math.cos(a)*90,y:n.y+Math.sin(a)*90};}moveTo(n,n._panG.x,n._panG.y,true);if(n.combat.action)n.combat.interrupt('pânico');return;}
  if(st.has('em_medo')||st.has('pesadelo')){const a=Math.atan2(n.y-P.y,n.x-P.x)+(st.has('pesadelo')?Math.sin(cs.time*2+n.id)*0.8:0);moveTo(n,n.x+Math.cos(a)*120,n.y+Math.sin(a)*120,true);
    if(st.has('pesadelo')&&n.combat.action&&Math.random()<dt*2)n.combat.interrupt('pesadelo');return;}
  if(st.has('em_confianca')){const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<34)stopMove(n);else moveTo(n,P.x,P.y,false);A.aim=Math.atan2(P.y-n.y,P.x-n.x);return;}
  if(n._phantom){const ph=n._phantom;if(ph.kind==='objeto'){if(Math.hypot(ph.x-n.x,ph.y-n.y)<14){stopMove(n);A.aim=Math.atan2(ph.y-n.y,ph.x-n.x);}else moveTo(n,ph.x,ph.y,false);return;}}
  stopMove(n);}
// IA dos inimigos sob influência: percepção da Mira bloqueada (invisibilidade, calma, confiança), alvos ilusórios e confusão
const _eThink12c=Enemy.prototype.think;Enemy.prototype.think=function(dt){const st=this.combat.status,g=this.game,P=g.player,M=g.abilities,MD=M&&M.mind;
  if(['controlado','adormecido','paralisado','hipnotizado','em_medo','em_panico','pesadelo','em_confianca'].some(k=>st.has(k))||(st.has('em_hostilidade')&&nearestFoe(this,this,240))){if(this.brain.stateName!=='m_mente'&&!(this._cmd&&['atacar','proteger'].includes(this._cmd.k))&&!st.has('em_hostilidade'))this.brain.set('m_mente');if(this.target===P)this.target=null;return;}
  const blind=st.has('naoPercebe')||st.has('em_calma')||(MD&&MD.hiddenIn(P,this));
  if(blind){if(this.target===P){this.target=null;this.brain.set('c_patrulha');}const x=P.x,y=P.y;P.x=-1e5;P.y=-1e5;try{_eThink12c.call(this,dt);}finally{P.x=x;P.y=y;}if(this.target===P)this.target=null;}
  else _eThink12c.call(this,dt);
  if(this._phantom&&this._phantom.kind==='ameaca'){this.target=this._phantom;if(this.brain.stateName!=='c_perseguicao'&&this.brain.stateName!=='c_ataque'&&this.brain.stateName!=='c_recuperacao')this.brain.set('c_perseguicao');}
  if(MD&&MD.decoys.length&&this.target===P&&!this._decoyRoll){this._decoyRoll=1;if(Math.random()<0.6)this.target=MD.decoys[(Math.random()*MD.decoys.length)|0];}
  if(this.target&&this.target.isDecoy&&!this.target.combat.alive)this.target=P;
  if(st.has('confuso')){this._confT=(this._confT||0)-dt;if(this._confT<=0){this._confT=1.4;const opts=g.combat.enemies.filter(e=>e!==this&&e.combat.alive);const r=Math.random();
      if(r<0.35&&opts.length){this.target=null;const e=opts[(Math.random()*opts.length)|0];this.goPath(e.x+40,e.y+20);}else if(r<0.7){this.target=null;this.goPath(this.x+Math.random()*160-80,this.y+Math.random()*160-80);}else this.target=P;}
    if(this.combat.action&&this.combat.action.kind!=='dodge'&&Math.random()<dt*1.2)this.combat.interrupt('confusão');}};
const _nThink12c=NPC.prototype.think;NPC.prototype.think=function(dt){if(!this.enemy&&hasMind(this)){const st=this.combat.status;if(st.has('em_calma')){this.emotion.stress=0;this.emotion.calm=1;}
    if(this.brain.stateName!=='m_mente'&&['controlado','adormecido','paralisado','hipnotizado','em_medo','em_panico','pesadelo','em_confianca','em_hostilidade'].some(k=>st.has(k)))this.brain.set('m_mente');if(this.brain.stateName==='m_mente')return;}
  return _nThink12c.call(this,dt);};
const _nReact12c=NPC.prototype.react;NPC.prototype.react=function(ev,fall){if(hasMind(this)&&!this.combat.status.has('em_calma'))return;return _nReact12c.call(this,ev,fall);};
const _bIntent12c=Brain.prototype.intent;Brain.prototype.intent=function(n){if(this.stateName==='m_mente'&&!n.enemy){const A=n.ai,G=A.path&&A.path.length?A.path[0]:A.mv;if(G){let mx=G.x-n.x,my=G.y-n.y;const l=Math.hypot(mx,my);if(l>3){mx/=l;my/=l;A.aim=Math.atan2(my,mx);return{mx,my,run:!!A.run,aim:A.aim};}}return{mx:0,my:0,run:false,aim:A.aim??n.chestYaw};}return _bIntent12c.call(this,n);};
// dano acorda quem dorme; quem não percebia a Mira passa a percebê-la se for atacado por ela
const _dmg12c=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){const rec=_dmg12c.call(this,t,h);if(t&&t.combat&&rec&&rec.final>0){if(t.combat.status.has('adormecido'))t.combat.status.remove('adormecido');
    if(h.source===this.cs.g.player)t.combat.status.remove('naoPercebe');const M=t.abilities,MD=M&&M.mind;if(MD&&MD.controlled.length&&rec.final>=8&&Math.random()<0.5-0.5*t.combat.attrs.get('concentracao')){const n=MD.controlled[0];n.combat.status.remove('controlado');M.note(`Concentração perdida: ${n.name} se libertou`);}}return rec;};

// 8M.3 Gerenciador mental da Mira: controlados, cópias ilusórias, ilusões, regiões ilusórias, vínculos e brilho dos olhos
class Mind{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.controlled=[];this.decoys=[];this.areas=[];this.links=[];this.glow=0;this.pickPoint=null;this.showMem=false;}
  link(t){this.links.push({t,age:0});if(this.links.length>12)this.links.shift();this.glow=1.2;}
  hiddenIn(P,e){for(const A of this.areas)if(A.mode==='sombras'&&Math.hypot(P.x-A.x,P.y-A.y)<A.R&&Math.hypot(e.x-A.x,e.y-A.y)>A.R)return true;return false;}
  control(t,dur,power,cmd){const s=t.combat.status.add('controlado',{dur,source:this.o});if(!s)return;s.power=power;if(t.enemy&&!t._team0){t._team0=t.combat.team;t.combat.team=this.o.combat.team;}t._cmd={k:cmd||'parado'};t.target=null;
    if(!this.controlled.includes(t))this.controlled.push(t);t.brain.set('m_mente');this.link(t);}
  command(t,k,extra){if(!t.combat.status.has('controlado'))return;t._cmd=Object.assign({k},extra||{});t._decoyRoll=0;if(k==='atacar'||k==='proteger'){if(t.enemy){t.target=null;}}else if(t.brain.stateName!=='m_mente')t.brain.set('m_mente');
    if(k==='soltar'){if(t.enemy){t.disarmedUntil=this.g.combat.time+10;this.M.note(`${t.name} soltou a arma`);}else{if(t.inventory&&t.inventory.length){const it=t.inventory.shift();this.M.note(`${t.name} soltou: ${it.name||it}`);}else this.M.note(`${t.name} não segurava nada`);}t._cmd={k:'parado'};}
    if(k==='retomar'){t.combat.status.remove('controlado');return;}this.M.note(`${t.name}: ${({parado:'permanece parado',ir:'caminha até o local',seguir:'segue a Mira',fugir:'foge',atacar:'ataca outro inimigo',proteger:'protege a Mira'})[k]||k}`);}
  releaseAll(){for(const n of this.controlled.slice())n.combat.status.remove('controlado');for(const a of this.g.combat.allActors())if(a!==this.o&&a.combat&&a._phantom){a._phantom=null;}this.decoys.length=0;this.areas.length=0;}
  spawnDecoys(n,dur){this.decoys.length=0;for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*0.5,d={i,a,ox:Math.cos(a)*30,oy:Math.sin(a)*22,x:this.o.x,y:this.o.y,z:0,vx:0,vy:0,radius:7,name:'Cópia ilusória',isDecoy:true,combat:{alive:true,team:this.o.combat.team,status:{has:()=>false}},t:0,dur,id:-1-i};this.decoys.push(d);}
    for(const e of this.g.combat.enemies)e._decoyRoll=0;}
  pop(d,why){d.combat.alive=false;this.decoys=this.decoys.filter(x=>x!==d);this.g.combat.fx.burst('cWisps',d.x,d.y,12,{scale:0.6});this.g.combat.sfx.play('dispel',d,0.6);for(const e of this.g.combat.enemies)if(e.target===d)e.target=this.g.player;if(why)this.M.note(`Cópia ilusória desfeita (${why})`);}
  update(dt){const g=this.g,cs=g.combat,o=this.o;this.glow=Math.max(0,this.glow-dt);for(const L of this.links)L.age+=dt;this.links=this.links.filter(L=>L.age<1.2);
    // energia e distância dos controlados
    if(this.controlled.length){if(!this.M.infinite()&&!this.M.pay(this.controlled.length*2.2*dt)){this.M.note('Sem energia: controle mental encerrado');for(const n of this.controlled.slice())n.combat.status.remove('controlado');}
      for(const n of this.controlled.slice())if(!n.combat.alive||Math.hypot(n.x-o.x,n.y-o.y)>280){n.combat.status.remove('controlado');this.M.note(`${n.name} saiu do alcance do controle`);}this.glow=Math.max(this.glow,0.3);}
    // cópias ilusórias acompanham a Mira com defasagem e somem ao serem atingidas
    for(const d of this.decoys.slice()){d.t+=dt;if(d.t>=d.dur){this.pop(d,null);continue;}d.a+=dt*0.6;const tx=o.x+Math.cos(d.a)*34,ty=o.y+Math.sin(d.a)*24,px=d.x,py=d.y;d.x+=(tx-d.x)*Math.min(1,dt*3);d.y+=(ty-d.y)*Math.min(1,dt*3);d.z=o.z||0;d.vx=(d.x-px)/dt;d.vy=(d.y-py)/dt;
      for(const p of cs.projectiles.list)if(!p.dead&&p.team!==o.combat.team&&Math.hypot(p.x-d.x,p.y-d.y)<8){cs.projectiles.end(p,'hit');this.pop(d,'atingida');break;}
      if(d.combat.alive)for(const e of cs.enemies){const A=e.combat.action;if(A&&A.kind==='melee'&&A.phase==='active'&&Math.hypot(e.x-d.x,e.y-d.y)<(A.def.range||20)+8){this.pop(d,'atingida');break;}}}
    for(const A of this.areas){A.t+=dt;if(A.mode==='obstaculo'||A.mode==='objeto'||A.mode==='distorcao')for(const a of cs.allActors()){if(a===o||!a.combat||!a.combat.alive||a.combat.team===o.combat.team)continue;const res=a.combat.attrs.get('resMental');if(res>0.5)continue;const d=Math.hypot(a.x-A.x,a.y-A.y);
        if(A.mode==='obstaculo'&&d<A.R*0.5+a.radius){const n=norm(a.x-A.x,a.y-A.y);a.x=A.x+n.x*(A.R*0.5+a.radius+0.5);a.y=A.y+n.y*(A.R*0.5+a.radius+0.5);}
        if(A.mode==='distorcao'&&d<A.R&&a.enemy){a.ai.mode='vec';a.ai.vx=Math.cos(cs.time*3+a.id);a.ai.vy=Math.sin(cs.time*2.3+a.id);}
        if(A.mode==='objeto'&&!a.enemy&&d<150&&!a._phantom&&!hasMind(a)&&a.brain&&a.brain.stateName!=='investigate'){a._lookedAt=a._lookedAt||new Set();if(!a._lookedAt.has(A)){a._lookedAt.add(A);a.brain.set('investigate',{ev:{x:A.x,y:A.y}});a.say('O que é aquilo?',2);}}}}
    this.areas=this.areas.filter(A=>A.t<A.dur);}
}
const _abUpd12c=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd12c.call(this,dt);if(this.mind)this.mind.update(dt);};
// "Caminhar até um local": o próximo clique esquerdo escolhe o destino
const _drain12c=Input.prototype.drain;Input.prototype.drain=function(){const q=_drain12c.call(this),g=window.SWP,MD=g&&g.abilities&&g.abilities.mind;if(!MD||!MD.pickPoint)return q;
  return q.filter(a=>{if(a.action==='attack'){const w=g.mouseWorld,f=MD.pickPoint;MD.pickPoint=null;f(w.x,w.y);return false;}if(a.action==='pause'){MD.pickPoint=null;g.abilities.note('Escolha de destino cancelada');return false;}return true;});};
// alvo "mente": qualquer personagem (NPC ou inimigo) sob o cursor
const _pick12c=Targeting.pick;Targeting.pick=function(g,x,y,mode){if(mode!=='mente')return _pick12c.call(this,g,x,y,mode);let best=null,bd=16;for(const a of g.combat.allActors()){if(a===g.player||!a.combat||!a.combat.alive||!a.brain)continue;const d=Math.hypot(a.x-x,a.y-(a.z||0)-14-y);if(d<bd){bd=d;best=a;}}return best;};
TARGET_MODES.mente='Pessoa ou inimigo sob o cursor';

// 8M.4 Menus de manipulação mental (nome, estado emocional, resistência, memórias, comandos, efeitos e duração)
function mindInfo(t){const st=[...t.combat.status.list.keys()].filter(k=>STATUS_DEFS[k].mental).map(k=>STATUS_DEFS[k].label),e=t.emotion||{},s=t.combat.status.list.get('controlado');
  const emo=e.stress>0.6?'assustado':e.irritation>0.5?'irritado':e.calm>0.6?'calmo':'neutro';
  return[`Emoção: ${emo} · Resistência mental: ${Math.round(t.combat.attrs.get('resMental')*100)}%`,`Memórias: ${(t.memory||[]).length}${st.length?` · Efeitos: ${st.join(', ')}`:''}`].concat(s?[`Controle: ${Math.max(0,s.dur-s.t).toFixed(0)} s`]:[]);}
function controlMenu(M,list){const MD=M.mind,t=list[0],multi=list.length>1,en=list.some(n=>n.enemy);
  const cmd=(k,ex)=>()=>{for(const n of list)MD.command(n,k,ex);};
  CtxMenu.open(M.g,multi?`Controle coletivo (${list.length})`:`Controle mental · ${t.name}`,multi?[list.map(n=>n.name).join(', ')]:mindInfo(t),[
    {label:'Permanecer parado',fn:cmd('parado')},{label:'Caminhar até um local (clique)',fn:()=>{MD.pickPoint=(x,y)=>{for(const n of list)MD.command(n,'ir',{x,y});};M.note('Clique no destino (Esc cancela)');}},
    {label:'Seguir a Mira',fn:cmd('seguir')},{label:'Fugir',fn:cmd('fugir')},{label:'Atacar outro inimigo',disabled:!en,fn:cmd('atacar')},{label:'Proteger a Mira',disabled:!en,fn:cmd('proteger')},
    {label:'Soltar um objeto',fn:cmd('soltar')},{label:'Retomar suas atividades',fn:cmd('retomar')}],t);}
function emotionMenu(M,t,id){CtxMenu.open(M.g,`Manipulação emocional · ${t.name}`,mindInfo(t),Object.entries(MIND_EMOTIONS).map(([k,E])=>({label:E.nome,fn:()=>applyEmotion(M,t,k,id)})),t);}
function applyEmotion(M,t,k,id){const E=MIND_EMOTIONS[k];for(const x of Object.values(MIND_EMOTIONS))if(x.k!==E.k&&x.k!=='confuso')t.combat.status.remove(x.k);
  let key=E.k;if(k==='medo'&&t.combat.status.has('pesadelo'))key='em_panico'; // pesadelo + medo = pânico
  const s=mindApply(M,id,t,key,6+1.5*(M.lv(id)-1));if(!s)return;const e=t.emotion,P=M.o;
  if(e&&!t.enemy){if(k==='medo'||k==='panico'){e.stress=k==='panico'?1:0.85;t.say(k==='panico'?'Socorro!':'Preciso sair daqui!',2);}if(k==='calma'){e.stress=0;e.calm=1;t.say('Está tudo bem...',2);}
    if(k==='irritacao'||k==='hostilidade'){e.irritation=1;t.say(k==='hostilidade'?'Fique longe de mim!':'Que irritante!',2);}if(k==='confianca'){t.say('Posso ajudar?',2);t.relate&&t.relate(P,0.5);}}
  if(t.enemy&&k==='hostilidade'){t._team0=t._team0||t.combat.team;t.combat.team='caos'+t.id;t.target=null;}
  if(t.enemy&&(k==='calma'||k==='confianca')&&t.target===P){t.target=null;t.brain.set('c_patrulha');}
  M.note(`${E.nome} em ${t.name} (${s.dur.toFixed(0)} s)`);M.emit('mente:emocao',{t,k});}
const MEMORY_PRESETS=[{label:'“Vi alguém suspeito ali” (investiga o cursor)',fn:(M,t)=>{const w=M.g.mouseWorld;t.remember&&t.remember('falso','Vi alguém suspeito por aqui',{x:w.x,y:w.y},0.7);if(!t.enemy)t.brain.set('investigate',{ev:{x:w.x,y:w.y}});else{t.target=null;t.goPath(w.x,w.y,true);}}},
  {label:'“Hoje está tudo calmo”',fn:(M,t)=>{t.remember&&t.remember('falso','Hoje está tudo calmo',null,0.2);if(t.emotion){t.emotion.stress=0;t.emotion.calm=1;}if(t.enemy){t.target=null;t.brain.set('c_patrulha');}}},
  {label:'“A Mira me ajudou”',fn:(M,t)=>{t.remember&&t.remember('falso','A Mira me ajudou',null,0.6);if(t.relate)t.relate(M.o,0.6);if(t.enemy&&t.target===M.o){t.target=null;t.brain.set('c_patrulha');}}}];
function memoryMenu(M,t,id){const mem=t.memory||[],ok=t.combat.status.has('hipnotizado')||mindCheck(M,id,t,1)!=null;if(!ok){M.note(`${t.name} resistiu à leitura da mente`);return;}M.mind.link(t);
  const recent=mem.slice(-5).reverse();
  CtxMenu.open(M.g,`Memórias · ${t.name}`,recent.length?recent.map((m,i)=>`${i+1}) ${m.text}${m.by==='jogador'?' (Mira)':''}`):['Nenhuma lembrança recente'],[
    {label:'Remover uma lembrança',disabled:!recent.length,fn:()=>CtxMenu.open(M.g,'Remover qual?',[],recent.map(m=>({label:m.text.slice(0,40),fn:()=>{t.memory.splice(t.memory.indexOf(m),1);M.note(`${t.name} esqueceu: “${m.text}”`);}})),t)},
    {label:'Mudar a interpretação',disabled:!recent.length,fn:()=>CtxMenu.open(M.g,'Reinterpretar qual?',[],recent.map(m=>({label:m.text.slice(0,40),fn:()=>{m.text=`Foi só um mal-entendido: ${m.text.toLowerCase()}`;m.intensity=0.05;m.by=null;if(t.emotion)t.emotion.stress=Math.max(0,t.emotion.stress-0.5);if(t.enemy&&t.target===M.o){t.target=null;t.brain.set('c_patrulha');}M.note(`${t.name} reinterpretou uma lembrança`);}})),t)},
    {label:'Inserir lembrança artificial',fn:()=>CtxMenu.open(M.g,'Inserir',[],MEMORY_PRESETS.map(p=>({label:p.label,fn:()=>{p.fn(M,t);M.note(`Lembrança inserida em ${t.name}`);}})),t)},
    {label:'Esquecer a presença da Mira',fn:()=>{t.memory=mem.filter(m=>m.by!=='jogador');if(t.relations)t.relations.delete(M.o);if(t.emotion)t.emotion.stress=0;if(t.target===M.o)t.target=null;const s=t.combat.status.add('naoPercebe',{dur:8+M.lv(id),source:M.o});if(s)s.power=spellPower(M,id);M.note(`${t.name} esqueceu a Mira`);}}],t);}
function illusionMenu(M,t,id){CtxMenu.open(M.g,`Ilusão · ${t.name}`,mindInfo(t),[
  {label:'Ameaça falsa (ataca ou foge da visão)',fn:()=>makePhantom(M,t,'ameaca',id)},{label:'Objeto inexistente (vai examinar)',fn:()=>makePhantom(M,t,'objeto',id)},{label:'Ambiente alterado (fica desorientado)',fn:()=>{mindApply(M,id,t,'confuso',4+M.lv(id));}}],t);}
function makePhantom(M,t,kind,id){const dur=mindCheck(M,id,t,8+1.5*(M.lv(id)-1));if(dur==null){M.note(`${t.name} não acreditou na ilusão`);return;}const a=Math.atan2(t.y-M.o.y,t.x-M.o.x)+(kind==='ameaca'?0.6:-0.8),R=kind==='ameaca'?50:60;
  const ph={kind,x:t.x+Math.cos(a)*R,y:t.y+Math.sin(a)*R,z:0,vx:0,vy:0,radius:7,isDecoy:true,isPhantom:true,name:'Ilusão',combat:{alive:true,team:'ilusao',status:{has:()=>false}},owner:t,t:0,dur};
  t._phantom=ph;M.mind.link(t);(M.mind.phantoms||(M.mind.phantoms=[])).push(ph);if(!t.enemy&&kind==='ameaca'){t.emotion.stress=0.9;t.brain.set('flee',{ev:{x:ph.x,y:ph.y,intensity:1,danger:1,interest:0,type:'ilusao'}});}
  M.note(`Ilusão (${kind==='ameaca'?'ameaça falsa':'objeto inexistente'}) para ${t.name}: ${dur.toFixed(0)} s`);M.emit('ilusao:individual',{t,kind});}
const _mUpd12c=Mind.prototype.update;Mind.prototype.update=function(dt){_mUpd12c.call(this,dt);if(!this.phantoms)return;for(const ph of this.phantoms){ph.t+=dt;if(ph.t>=ph.dur||!ph.owner.combat.alive){ph.combat.alive=false;if(ph.owner._phantom===ph){ph.owner._phantom=null;if(ph.owner.target===ph)ph.owner.target=null;}}
  else if(ph.kind==='ameaca'&&ph.owner.enemy){const A=ph.owner.combat.action;if(A&&Math.hypot(ph.owner.x-ph.x,ph.owner.y-ph.y)<40&&A.phase==='active'){ph.t+=dt*4;}}}this.phantoms=this.phantoms.filter(p=>p.combat.alive);};

// 8M.5 Habilidades (dados)
const MIND_BASE=Object.assign({},SP_BASE,{categoria:'controleMental',canais:['maos'],maos:'dir',anim:'mindcast',moveMul:0.8,intensidade:{fonte:'dominio'},cancelaEm:['dano','estado','derrota'],compat:['*'],
  origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'inspirada nos tipos de manipulação mental, hipnose e ilusões de feiticeiras de quadrinhos, filmes (ex.: visões induzidas em Vingadores: Era de Ultron) e séries; mecânicas, nomes e visuais criados para o jogo'}});
const mdef=(id,nome,nomeEn,sub,o)=>Object.assign({},MIND_BASE,{id,nome,nomeEn,icone:id,sub,ativacao:'selecaoAlvo',alvo:'mente',alcance:190,custo:12,recarga:5,preparo:0.35,recuperacao:0.2,vfx:'Filamentos escarlate-violeta até a cabeça do alvo; olhos da Mira brilham',sfx:'Zumbido mental',ambiente:'NPCs e inimigos; considera resistência mental, duração e distância'},o);
const MENTAL_IDS=['mira_hipnose','mira_controle','mira_emocao','mira_sono','mira_paralisia','mira_memoria','mira_controle_coletivo'];
const ILLUSION_IDS=['mira_ilusao','mira_duplicacao','mira_invisibilidade','mira_pesadelo','mira_ilusao_ambiental','mira_confusao'];
Object.assign(ABILITY_DEFS,{
  mira_hipnose:mdef('mira_hipnose','Hipnose','Crimson Trance','Mente',{desc:'Deixa o alvo em estado de sugestão: quase não reage, fica parado olhando para a Mira e não resiste à leitura ou alteração de memórias nem ao controle.',evolucao:'Duração (6 s + 1 s por nível) e capacidade de superar resistências.'}),
  mira_controle:mdef('mira_controle','Controle Mental','Puppet Will','Mente',{custo:16,recarga:8,desc:'Assume o controle de um NPC ou inimigo e abre um menu de comandos: permanecer parado, caminhar até um local, seguir a Mira, fugir, atacar outro inimigo, protegê-la, soltar um objeto ou retomar as atividades. Consome energia enquanto durar; distância, dano e falta de energia podem quebrar o controle. Ao terminar, o alvo recupera a autonomia.',consumoTxt:'16 + 2,2/s por mente controlada',evolucao:'Duração (10 s + 2 s por nível) e alvos mais resistentes.'}),
  mira_emocao:mdef('mira_emocao','Manipulação Emocional','Heartstring','Mente',{desc:'Escolha a emoção do alvo: medo (foge), calma (desiste de lutar), confusão (erra alvos e caminhos), irritação (mais rápido e agressivo), confiança (se aproxima e não ataca), pânico (corre sem rumo) ou hostilidade (ataca quem estiver perto, inclusive aliados).',evolucao:'Duração (6 s + 1,5 s por nível) e intensidade.'}),
  mira_sono:mdef('mira_sono','Indução de Sono','Dream Veil','Mente',{custo:14,recarga:9,desc:'O alvo cai inconsciente por alguns segundos, sem receber dano. Qualquer dano o acorda.',evolucao:'Duração (5 s + 1 s por nível).'}),
  mira_paralisia:mdef('mira_paralisia','Paralisia Mental','Stillmind','Mente',{custo:14,recarga:9,desc:'Interrompe os comandos motores do alvo: ele fica imóvel e consciente (os olhos ainda acompanham a Mira). Dano não desfaz a paralisia.',evolucao:'Duração (3 s + 0,6 s por nível).'}),
  mira_memoria:mdef('mira_memoria','Alteração de Memórias','Mindweave','Mente',{custo:10,recarga:4,desc:'Lê as lembranças recentes do alvo e permite remover uma, mudar sua interpretação, inserir uma lembrança simples (que muda o comportamento) ou fazê-lo esquecer a presença da Mira por um tempo. Alvos hipnotizados não resistem.',evolucao:'Supera resistências maiores.'}),
  mira_controle_coletivo:mdef('mira_controle_coletivo','Controle Mental Coletivo','Choir of Wills','Mente',{ativacao:'selecaoArea',alvo:'circulo',area:50,custo:24,recarga:14,preparo:0.6,desc:'Controla várias pessoas ou inimigos numa área ao mesmo tempo e dá a todos o mesmo comando.',evolucao:'Mais mentes (2 + 1 por nível) e duração.'}),
  mira_ilusao:mdef('mira_ilusao','Ilusão Individual','Mirage','Ilusões',{desc:'Altera a percepção de um alvo: ele vê uma ameaça falsa (ataca ou foge dela), um objeto inexistente (vai examiná-lo) ou o ambiente alterado (fica desorientado). O cenário real não muda.',anim:'mindcast',evolucao:'Duração e alvos mais resistentes.'}),
  mira_duplicacao:mdef('mira_duplicacao','Duplicação Ilusória','Mirror Host','Ilusões',{ativacao:'toque',alvo:'proprio',alcance:0,custo:18,recarga:12,preparo:0.2,canais:['aura'],desc:'Cria cópias ilusórias da Mira que a acompanham. Inimigos podem confundi-las com a verdadeira e atacá-las; uma cópia atingida se desfaz. As cópias imitam os disparos da Mira, mas não causam dano.',evolucao:'Mais cópias (2 + 1 a cada 2 níveis) e duração.'}),
  mira_invisibilidade:mdef('mira_invisibilidade','Invisibilidade Perceptiva','Unseen','Ilusões',{ativacao:'toque',alvo:'proximos',alcance:0,area:170,custo:20,recarga:16,preparo:0.3,canais:['aura'],desc:'Os inimigos próximos deixam de perceber a Mira (ela não fica invisível de verdade). Quem for atacado por ela volta a percebê-la.',evolucao:'Duração (6 s + 1 s por nível) e raio.'}),
  mira_pesadelo:mdef('mira_pesadelo','Pesadelo Induzido','Night Terror','Ilusões',{custo:16,recarga:10,desc:'Visões perturbadoras: o alvo foge desorientado, interrompe ações e treme cercado de sombras e distorções. Combinado com Medo, vira pânico.',evolucao:'Duração (5 s + 1 s por nível).'}),
  mira_ilusao_ambiental:mdef('mira_ilusao_ambiental','Ilusão Ambiental','False World','Ilusões',{ativacao:'selecaoArea',alvo:'circulo',area:42,custo:16,recarga:10,preparo:0.5,desc:'Muda a aparência percebida de uma pequena região: cores, objeto inexistente (NPCs vão olhar), obstáculo ilusório (quem acredita contorna), sombras (esconde a Mira dentro dela), iluminação ou distorção (quem entra se desorienta). É ilusão: nada muda fisicamente.',evolucao:'Duração (15 s + 3 s por nível) e raio.'}),
  mira_confusao:mdef('mira_confusao','Confusão Mental','Muddle','Ilusões',{desc:'O alvo não identifica direito alvos e ameaças: erra caminhos, interrompe ataques e toma decisões erradas.',evolucao:'Duração (5 s + 1 s por nível).'}),
  mira_darkhold:Object.assign({},MIRA_BASE,{id:'mira_darkhold',nome:'Darkhold (não implementado)',nomeEn:'—',icone:'mira_maldicao',categoria:'extraordinaria',sub:'Darkhold',ativacao:'ritual',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:0,recarga:0,preparo:0,recuperacao:0,canais:[],anim:null,
    desc:'Seção reservada do Grimório para os poderes ligados ao livro sombrio. Ainda não implementada: chega na etapa 13.',vfx:'—',sfx:'—',cancelaEm:[],compat:[],ambiente:'—',evolucao:'—',origem:{canonico:false,tipo:'Reservado',ref:'Etapa 13'}}),
});
MIRA_POSES.mindcast=function(ch,i,S,C,cf,cr,shZ,L){const B=ch.def.body;if(i<0)return V3(C.x+cf.x*2+cr.x*i*2.4,C.y+cf.y*2+cr.y*i*2.4,shZ-6.5);const w=Math.sin(ch.time*7)*0.5;return V3(S.x+cf.x*3+cr.x*1.2,S.y+cf.y*3+cr.y*1.2,shZ+B.neck+B.headR*0.9+w);}; // dois dedos na têmpora

// 8M.6 Mecânicas
const mindOf=m=>m.mind;
Object.assign(ABILITY_BEHAVIORS,{
  mira_hipnose:{execute(m,r){const t=r.target;const s=mindApply(m,'mira_hipnose',t,'hipnotizado',6+(m.lv('mira_hipnose')-1));if(s){if(t.target===m.o)t.target=null;m.note(`${t.name} hipnotizado (${s.dur.toFixed(0)} s)`);m.gainXp('mira_hipnose',3);}}},
  mira_controle:{execute(m,r){const t=r.target,dur=mindCheck(m,'mira_controle',t,10+2*(m.lv('mira_controle')-1));if(dur==null){m.note(`${t.name} resistiu ao controle mental`);return;}
    mindOf(m).control(t,dur,spellPower(m,'mira_controle'),'parado');m.note(`Controle mental em ${t.name} (${dur.toFixed(0)} s)`);m.emit('mente:controle',{t});m.gainXp('mira_controle',4);controlMenu(m,[t]);}},
  mira_emocao:{execute(m,r){emotionMenu(m,r.target,'mira_emocao');m.gainXp('mira_emocao',2);}},
  mira_sono:{execute(m,r){const t=r.target,s=mindApply(m,'mira_sono',t,'adormecido',5+(m.lv('mira_sono')-1));if(s){t.combat.interrupt&&t.combat.interrupt('sono');if(t.target===m.o)t.target=null;m.note(`${t.name} adormeceu (${s.dur.toFixed(0)} s)`);m.gainXp('mira_sono',3);}}},
  mira_paralisia:{execute(m,r){const t=r.target,s=mindApply(m,'mira_paralisia',t,'paralisado',3+0.6*(m.lv('mira_paralisia')-1));if(s){m.note(`${t.name} paralisado (${s.dur.toFixed(1)} s)`);m.gainXp('mira_paralisia',3);}}},
  mira_memoria:{execute(m,r){memoryMenu(m,r.target,'mira_memoria');m.gainXp('mira_memoria',2);}},
  mira_controle_coletivo:{execute(m,r){const p=r.target,R=m.areaOf(r.def),n=2+m.lv('mira_controle_coletivo')-1,MD=mindOf(m);
    const cand=m.g.combat.allActors().filter(a=>a!==m.o&&a.brain&&a.combat&&a.combat.alive&&Math.hypot(a.x-p.x,a.y-p.y)<R).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,n);const got=[];
    for(const t of cand){const dur=mindCheck(m,'mira_controle_coletivo',t,8+1.5*(m.lv('mira_controle_coletivo')-1));if(dur==null){m.g.combat.fx.text(t.x,t.y,44,'resistiu','#ffd27a',9);continue;}MD.control(t,dur,spellPower(m,'mira_controle_coletivo'),'parado');got.push(t);}
    if(!got.length){m.fail(r.def,'nenhuma mente dominada');return;}m.note(`Controle coletivo: ${got.length} mente(s)`);m.gainXp('mira_controle_coletivo',3+got.length);controlMenu(m,got);}},
  mira_ilusao:{execute(m,r){illusionMenu(m,r.target,'mira_ilusao');m.gainXp('mira_ilusao',2);}},
  mira_duplicacao:{execute(m,r){const L=m.lv('mira_duplicacao');mindOf(m).spawnDecoys(2+Math.floor((L-1)/2),(8+L)*m.dom('mira_duplicacao','duracao'));m.g.combat.fx.burst('cWisps',m.o.x,m.o.y,12,{scale:0.9});m.note('Duplicação ilusória');m.gainXp('mira_duplicacao',3);}},
  mira_invisibilidade:{execute(m,r){const R=m.areaOf(r.def),L=m.lv('mira_invisibilidade');let n=0;for(const e of m.g.combat.enemies){if(!e.combat.alive||Math.hypot(e.x-m.o.x,e.y-m.o.y)>R)continue;const s=mindApply(m,'mira_invisibilidade',e,'naoPercebe',6+(L-1));if(s){n++;if(e.target===m.o){e.target=null;e.brain.set('c_patrulha');}}}
    m.note(`Invisibilidade perceptiva: ${n} inimigo(s) deixaram de perceber a Mira`);m.gainXp('mira_invisibilidade',2+n);}},
  mira_pesadelo:{execute(m,r){const t=r.target,s=mindApply(m,'mira_pesadelo',t,'pesadelo',5+(m.lv('mira_pesadelo')-1));if(s){if(t.emotion)t.emotion.stress=1;if(t.target===m.o)t.target=null;if(t.combat.status.has('em_medo')){t.combat.status.remove('em_medo');mindApply(m,'mira_pesadelo',t,'em_panico',4);}m.note(`Pesadelo em ${t.name}`);m.gainXp('mira_pesadelo',3);}}},
  mira_ilusao_ambiental:{execute(m,r){const p=r.target,R=m.areaOf(r.def),L=m.lv('mira_ilusao_ambiental'),MD=mindOf(m),dur=(15+3*(L-1))*m.dom('mira_ilusao_ambiental','duracao');
    const modes={cores:'Cores alteradas',objeto:'Objeto inexistente',obstaculo:'Obstáculo ilusório',sombras:'Sombras',luz:'Iluminação',distorcao:'Distorção'};
    CtxMenu.open(m.g,'Ilusão ambiental',['Nada muda fisicamente: só a percepção'],Object.entries(modes).map(([k,n])=>({label:n,fn:()=>{MD.areas.push({x:p.x,y:p.y,R,mode:k,nome:n,t:0,dur,seed:Math.random()*9});m.note(`Ilusão ambiental: ${n} (${dur.toFixed(0)} s)`);m.gainXp('mira_ilusao_ambiental',3);}})),p);}},
  mira_confusao:{execute(m,r){const t=r.target,s=mindApply(m,'mira_confusao',t,'confuso',5+(m.lv('mira_confusao')-1));if(s){m.note(`${t.name} confuso (${s.dur.toFixed(0)} s)`);m.gainXp('mira_confusao',3);}}},
});
// cópias imitam os disparos da Mira (sem dano)
const _fire12c=ProjectileSystem.prototype.fire;ProjectileSystem.prototype.fire=function(owner,key,ang,o){const p=_fire12c.call(this,owner,key,ang,o);const M=owner&&owner.abilities,MD=M&&M.mind;if(p&&MD&&MD.decoys.length){for(const d of MD.decoys){const w=this.g.mouseWorld;this.cs.fx.burst('cMuzzle',d.x+Math.cos(ang)*8,d.y+Math.sin(ang)*8,(d.z||0)+13,{dir:Math.atan2(w.y-d.y,w.x-d.x)});}}return p;};

// 8M.7 Desenho: filamentos até a cabeça, olhos brilhando, símbolos, sombras e distorções, cópias ilusórias, ilusões e regiões
function headOf(a){const P=a.lastPose;if(P){const H=P.Hc;return{x:H.x,y:P.root.y+(H.y-P.root.y)*FS-H.z,hd:P.hd};}return{x:a.x,y:a.y-(a.z||0)-30,hd:{x:0,y:1}};}
function drawMind(c,g,t,lw,v){const M=g.abilities,MD=M&&M.mind,cs=g.combat;
  if(MD){const o=M.o;c.save();
    // cópias ilusórias: mesma pose da Mira, translúcidas e cintilando
    if(o.lastPose)for(const d of MD.decoys){c.save();c.globalAlpha=0.42+0.12*Math.sin(t*9+d.i);c.translate(d.x-o.x,d.y-o.y);CharacterRenderer.draw(c,o,o.lastPose,t);c.restore();c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,120,200,${0.3+0.2*Math.sin(t*12+d.i)})`;c.lineWidth=lw;ell(c,d.x,d.y-(d.z||0)-16,8,20);c.stroke();c.restore();}
    c.globalCompositeOperation='lighter';
    // ilusões individuais (a Mira as vê como silhuetas fantasmagóricas)
    for(const ph of MD.phantoms||[]){const k=Math.min(1,(ph.dur-ph.t)/1);c.globalAlpha=0.5*k;if(ph.kind==='ameaca'){c.fillStyle='rgba(60,10,40,.9)';ell(c,ph.x,ph.y-16,7,17);c.fill();c.drawImage(glowSprite('255,60,140'),ph.x-6,ph.y-32,12,12);}
      else{c.drawImage(glowSprite('255,220,120'),ph.x-8,ph.y-14,16,16);c.strokeStyle='rgba(255,230,160,.8)';c.lineWidth=0.7;c.strokeRect(ph.x-3,ph.y-9,6,6);}c.globalAlpha=1;
      c.strokeStyle=`rgba(255,120,200,${0.35*k})`;c.setLineDash([2,2]);c.beginPath();const h=headOf(ph.owner);c.moveTo(h.x,h.y);c.lineTo(ph.x,ph.y-14);c.stroke();c.setLineDash([]);}
    // filamentos mentais: da cabeça da Mira até a cabeça dos alvos influenciados
    const ho=headOf(o);const tg=cs.allActors().filter(a=>a!==o&&a.combat&&MIND_KEYS.some(k=>{const s=a.combat.status.list.get(k);return s&&s.source===o;})&&Math.hypot(a.x-o.x,a.y-o.y)<300);
    for(const a of tg.concat(MD.links.map(L=>L.t))){const h=headOf(a),mx=(ho.x+h.x)/2,my=Math.min(ho.y,h.y)-18;for(const[col,w]of[['200,40,120',1.4],['255,170,220',0.5]]){c.strokeStyle=`rgba(${col},${0.35+0.25*Math.sin(t*6+a.id)})`;c.lineWidth=w;c.beginPath();c.moveTo(ho.x,ho.y-1);c.quadraticCurveTo(mx+Math.sin(t*3+a.id)*6,my,h.x,h.y-1);c.stroke();}
      c.lineWidth=0.5;drawGlyph(c,h.x+Math.cos(t*2+a.id)*7,h.y-9+Math.sin(t*2)*1.5,1.4,t,a.id%9);}
    // olhos brilhando durante a manipulação mental
    if(MD.glow>0||tg.length){const k=Math.min(1,Math.max(MD.glow,tg.length?0.6:0)),hd=ho.hd,r=o.def.body.headR;if(hd.y>-0.3){for(const s of[-1,1]){const ex=ho.x+hd.x*r*0.55-hd.y*s*r*0.38,ey=ho.y+0.3;c.globalAlpha=0.9*k;c.drawImage(glowSprite('255,60,140'),ex-2.2,ey-2.2,4.4,4.4);}c.globalAlpha=1;}}
    // regiões de ilusão ambiental
    for(const A of MD.areas){const k=Math.min(1,(A.dur-A.t)/1.2)*Math.min(1,A.t/0.4),R=A.R;c.save();
      if(A.mode==='cores'){c.globalCompositeOperation='color';c.fillStyle=`hsla(${(t*40+A.seed*40)%360},80%,55%,${0.5*k})`;ell(c,A.x,A.y,R,R*0.6);c.fill();}
      else if(A.mode==='sombras'){c.globalCompositeOperation='source-over';c.fillStyle=`rgba(10,0,20,${0.55*k})`;ell(c,A.x,A.y,R,R*0.6);c.fill();for(let j=0;j<5;j++){const an=t*0.7+j*1.3;c.fillStyle=`rgba(0,0,0,${0.3*k})`;ell(c,A.x+Math.cos(an)*R*0.5,A.y+Math.sin(an)*R*0.3,R*0.25,R*0.12);c.fill();}}
      else if(A.mode==='luz'){c.globalCompositeOperation='lighter';c.globalAlpha=0.5*k;c.drawImage(glowSprite('255,235,180'),A.x-R*1.2,A.y-R*0.9,R*2.4,R*1.4);}
      else if(A.mode==='distorcao'){c.globalCompositeOperation='lighter';for(let j=0;j<4;j++){const rr=R*(0.3+0.2*j)+Math.sin(t*4+j)*3;c.strokeStyle=`rgba(${j%2?'120,200,255':'255,90,160'},${0.3*k})`;c.lineWidth=1;c.beginPath();for(let s2=0;s2<=24;s2++){const an=s2/24*TAU,w=Math.sin(an*5+t*6+j)*3;c.lineTo(A.x+Math.cos(an)*(rr+w),A.y+Math.sin(an)*(rr+w)*0.6);}c.stroke();}}
      else if(A.mode==='obstaculo'){c.globalCompositeOperation='source-over';c.globalAlpha=0.75*k;c.fillStyle='#6a6070';c.fillRect(A.x-R*0.5,A.y-R*0.5-16,R,R*0.5+16);c.fillStyle='#857a8a';c.fillRect(A.x-R*0.5,A.y-R*0.5-16,R,5);c.globalAlpha=0.25*k;c.strokeStyle='#ff9ad0';c.strokeRect(A.x-R*0.5,A.y-R*0.5-16,R,R*0.5+16);}
      else if(A.mode==='objeto'){c.globalCompositeOperation='source-over';c.globalAlpha=0.85*k;c.fillStyle='#c9a24a';c.fillRect(A.x-6,A.y-12,12,10);c.fillStyle='#e8c870';c.fillRect(A.x-6,A.y-12,12,3);c.globalCompositeOperation='lighter';c.globalAlpha=0.4*k;c.drawImage(glowSprite('255,220,140'),A.x-10,A.y-18,20,20);}
      c.restore();if(M.runes&&M.runes.perception){c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,140,210,.7)';c.setLineDash([3,3]);c.lineWidth=lw;ell(c,A.x,A.y,R,R*0.6);c.stroke();c.setLineDash([]);c.font='4px system-ui';c.textAlign='center';c.fillStyle='rgba(255,170,220,.95)';c.fillText(`Ilusão: ${A.nome}`,A.x,A.y-R*0.6-3);c.restore();}}
    c.restore();}
  // estados mentais sobre os alvos: símbolos flutuantes, Z do sono, sombras e distorção cromática do pesadelo
  c.save();c.globalCompositeOperation='lighter';for(const a of cs.allActors()){if(!a.combat||!inRect(expand(v,40),a.x,a.y))continue;const st=a.combat.status,z=a.z||0;if(!MIND_KEYS.some(k=>st.has(k)))continue;const h=headOf(a);
    if(st.has('adormecido')){c.fillStyle='rgba(170,190,255,.9)';c.font='5px system-ui';for(let j=0;j<3;j++){const u=((t*0.6+j/3)%1);c.globalAlpha=1-u;c.fillText('z',a.x+6+u*6,a.y-z-12-u*14);}c.globalAlpha=1;}
    if(st.has('hipnotizado')||st.has('controlado')){c.strokeStyle=`rgba(255,110,190,${0.6+0.3*Math.sin(t*5)})`;c.lineWidth=0.7;for(let j=0;j<2;j++){c.beginPath();c.arc(h.x,h.y-8,3+j*2+Math.sin(t*4)*0.5,t*3+j,t*3+j+4);c.stroke();}if(st.has('controlado')){c.lineWidth=0.5;drawGlyph(c,h.x,h.y-14,1.8,t,4);}}
    if(st.has('paralisado')){c.strokeStyle='rgba(200,160,255,.8)';c.lineWidth=0.6;for(let j=0;j<4;j++){const an=j*Math.PI/2+t;c.beginPath();c.moveTo(a.x+Math.cos(an)*4,a.y-z-10+Math.sin(an)*8);c.lineTo(a.x+Math.cos(an)*8,a.y-z-10+Math.sin(an)*14);c.stroke();}c.drawImage(glowSprite('200,160,255'),h.x-2,h.y-1.5,4,3);}
    if(st.has('pesadelo')){c.globalCompositeOperation='source-over';for(let j=0;j<4;j++){const an=t*2+j*1.6;c.fillStyle='rgba(15,0,25,.35)';ell(c,a.x+Math.cos(an)*9,a.y-z-12+Math.sin(an)*5,3,7);c.fill();}c.globalCompositeOperation='lighter';
      c.strokeStyle='rgba(255,40,80,.35)';c.lineWidth=0.8;ell(c,a.x+1.2,a.y-z-15,7,17);c.stroke();c.strokeStyle='rgba(60,140,255,.35)';ell(c,a.x-1.2,a.y-z-15,7,17);c.stroke();}
    if(st.has('confuso')){c.fillStyle='rgba(255,220,120,.9)';c.font='6px system-ui';c.fillText('?',h.x+Math.sin(t*3)*4,h.y-12);}
    for(const k of['em_medo','em_panico','em_calma','em_irritacao','em_confianca','em_hostilidade'])if(st.has(k)){c.fillStyle=STATUS_DEFS[k].color;c.font='5px system-ui';c.fillText(STATUS_DEFS[k].icon,h.x-6,h.y-12+Math.sin(t*4)*1);}}
  c.restore();
  // painel: memórias visíveis sobre os NPCs
  if(MD&&MD.showMem){c.save();c.font='3.6px system-ui';c.textAlign='center';for(const a of cs.allActors()){if(!a.memory||!a.memory.length||!inRect(v,a.x,a.y))continue;const m=a.memory[a.memory.length-1];c.fillStyle='rgba(0,0,0,.55)';const w=c.measureText(m.text).width+4;c.fillRect(a.x-w/2,a.y-(a.z||0)-56,w,6);c.fillStyle='#ffe0f0';c.fillText(m.text,a.x,a.y-(a.z||0)-51.5);}c.restore();}}
const _abDraw12c=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw12c.call(this,c,g,v,cam,t);drawMind(c,g,t,1/cam.zoom,v);};

// 8M.8 Ícones, conjuntos 9 e 10, Grimório e painel de testes
Object.assign(ICON_COLORS,{mira_hipnose:'#ff7ab4',mira_controle:'#ff5a9a',mira_emocao:'#ffa0c8',mira_sono:'#9ab4ff',mira_paralisia:'#c0a0ff',mira_memoria:'#ffb0e0',mira_controle_coletivo:'#ff4a8a',mira_ilusao:'#d08aff',mira_duplicacao:'#ff9ad0',mira_invisibilidade:'#b0b0d0',mira_pesadelo:'#8a5aff',mira_ilusao_ambiental:'#a0e0ff',mira_confusao:'#ffd27a'});
const headIcon=(f)=>tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.42,s*0.24,0,TAU);c.stroke();f(c,s);});
Object.assign(ICON_DRAW,{
  mira_hipnose:headIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.42,s*0.1,0,TAU*0.85);c.stroke();}),
  mira_controle:headIcon((c,s)=>{c.beginPath();c.moveTo(s*0.5,s*0.18);c.lineTo(s*0.5,s*0.02);c.moveTo(s*0.3,s*0.24);c.lineTo(s*0.2,s*0.08);c.moveTo(s*0.7,s*0.24);c.lineTo(s*0.8,s*0.08);c.stroke();}),
  mira_emocao:headIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.08,Math.PI,0);c.stroke();}),
  mira_sono:headIcon((c,s)=>{c.font=`${s*0.3}px sans-serif`;c.fillText('z',s*0.68,s*0.2);}),
  mira_paralisia:headIcon((c,s)=>{c.beginPath();c.moveTo(s*0.42,s*0.3);c.lineTo(s*0.42,s*0.55);c.moveTo(s*0.58,s*0.3);c.lineTo(s*0.58,s*0.55);c.stroke();}),
  mira_memoria:headIcon((c,s)=>{c.beginPath();c.moveTo(s*0.4,s*0.4);c.quadraticCurveTo(s*0.5,s*0.3,s*0.6,s*0.4);c.quadraticCurveTo(s*0.5,s*0.5,s*0.4,s*0.4);c.stroke();}),
  mira_controle_coletivo:tkIcon((c,s)=>{for(const x of[0.28,0.5,0.72]){c.beginPath();c.arc(s*x,s*0.5,s*0.12,0,TAU);c.stroke();}c.beginPath();c.moveTo(s*0.5,s*0.15);c.lineTo(s*0.28,s*0.38);c.moveTo(s*0.5,s*0.15);c.lineTo(s*0.72,s*0.38);c.moveTo(s*0.5,s*0.15);c.lineTo(s*0.5,s*0.38);c.stroke();}),
  mira_ilusao:tkIcon((c,s)=>{c.setLineDash([s*0.06,s*0.05]);c.beginPath();c.arc(s*0.5,s*0.5,s*0.3,0,TAU);c.stroke();c.setLineDash([]);c.beginPath();c.arc(s*0.5,s*0.5,s*0.1,0,TAU);c.fill();}),
  mira_duplicacao:tkIcon((c,s)=>{for(const[x,a]of[[0.3,0.4],[0.5,1],[0.7,0.4]]){c.globalAlpha=a;c.beginPath();c.arc(s*x,s*0.35,s*0.08,0,TAU);c.fill();c.fillRect(s*(x-0.05),s*0.45,s*0.1,s*0.3);}c.globalAlpha=1;}),
  mira_invisibilidade:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.5,s*0.34,s*0.18,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.2,s*0.8);c.lineTo(s*0.8,s*0.2);c.stroke();}),
  mira_pesadelo:headIcon((c,s)=>{c.beginPath();c.arc(s*0.56,s*0.36,s*0.12,Math.PI*0.6,Math.PI*1.9);c.stroke();}),
  mira_ilusao_ambiental:tkIcon((c,s)=>{c.beginPath();for(let k=0;k<=20;k++){const x=s*(0.15+k*0.035);c.lineTo(x,s*0.5+Math.sin(k)*s*0.1);}c.stroke();c.strokeRect(s*0.3,s*0.2,s*0.4,s*0.2);}),
  mira_confusao:headIcon((c,s)=>{c.font=`${s*0.3}px sans-serif`;c.fillText('?',s*0.43,s*0.52);}),
});
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(MENTAL_IDS,ILLUSION_IDS,['mira_darkhold']);A.sets[8]=MENTAL_IDS.slice();A.sets[9]=ILLUSION_IDS.slice();}
CHARACTER_DEFS.mira.mind=true;
function initTraining12c(g){const $=id=>document.getElementById(id);if(!$('chkMem'))return;const MD=()=>g.abilities&&g.abilities.mind;
  $('chkMem').onchange=e=>{const m=MD();if(m)m.showMem=e.target.checked;};
  $('rngResM').oninput=e=>{const v=+e.target.value;for(const a of g.combat.allActors())if(a!==g.player&&a.combat)a.combat.attrs.setBase('resMental',v);$('lblResM').textContent=`${Math.round(v*100)}%`;};
  $('btnEmoReset').onclick=()=>{let n=0;for(const a of g.combat.allActors()){if(a===g.player||!a.combat)continue;for(const k of MIND_KEYS)if(k.startsWith('em_')&&a.combat.status.has(k)){a.combat.status.remove(k);n++;}if(a.emotion){a.emotion.stress=0;a.emotion.irritation=0;a.emotion.calm=0.4;}}g.hud.toast('Emoções restauradas',`${n} emoção(ões) induzida(s) removida(s).`);};
  $('btnMindFree').onclick=()=>{let n=0;for(const a of g.combat.allActors()){if(a===g.player||!a.combat)continue;for(const k of['controlado','hipnotizado','adormecido','paralisado'])if(a.combat.status.has(k)){a.combat.status.remove(k);n++;}}g.hud.toast('NPCs liberados',`${n} efeito(s) de controle encerrado(s).`);};
  $('btnIllusDel').onclick=()=>{const m=MD();let n=0;if(m){n=m.decoys.length+m.areas.length+(m.phantoms||[]).length;m.decoys.length=0;m.areas.length=0;for(const p of m.phantoms||[]){p.combat.alive=false;if(p.owner._phantom===p)p.owner._phantom=null;}m.phantoms=[];}
    for(const a of g.combat.allActors())if(a.combat)for(const k of['confuso','pesadelo','naoPercebe'])if(a.combat.status.has(k)){a.combat.status.remove(k);n++;}g.hud.toast('Ilusões removidas',`${n} ilusão(ões) desfeita(s).`);};}
window.initTraining12c=initTraining12c;
