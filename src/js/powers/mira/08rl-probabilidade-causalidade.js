/* ---------- 8RL. PROBABILIDADES, CAUSALIDADE E HEX AVANÇADO — ETAPA 16C (V0.16C) ----------
   15 Sorte extraordinária · 16 Azar coletivo · 17 Alteração de resultados · 18 Manipulação de causalidade · editor do Hex ampliado.
   Tudo age sobre regras que o motor já tem (acerto de golpes, ataques dos inimigos, empurrão, explosões, impactos, quebra de objetos,
   barulho que alerta inimigos), com consequência visível (texto e efeito) e reversível (duração, desfazer no menu). A Probabilidade
   Avançada (13B) e a Probabilidade Extrema (15D) continuam como estavam; estas são novas camadas por cima. */

const PGOLD='255,214,122',PVIO='190,110,255',PRED='255,90,120';
Object.assign(STATUS_DEFS,{
  sorteExtra:{label:'Sorte extraordinária',icon:'✦',color:'#ffd67a',stack:'refresh',cancelOn:['derrotado'],magic:true},
  infortunioColetivo:{label:'Azar coletivo',icon:'☍',color:'#be6eff',dmgTakenMul:1.1,stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
  armaFalha:{label:'Equipamento falhou',icon:'⚠',color:'#ffb06a',stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
  falhaProxima:{label:'O próximo ataque falha',icon:'✗',color:'#ffd67a',stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
});
ABILITY_CATEGORIES.prob={label:'Probabilidades e causalidade',color:'#ffd67a'};
// ---- regras de causa e consequência que podem ser alteradas ----
const CAUSAL_RULES={
  reflexo:{nome:'Golpe recebido → recuo do agressor',curto:'golpe → recuo do agressor',desc:'Quem ataca um aliado, um civil ou a Mira na área é empurrado no lugar da vítima.'},
  explosaoCura:{nome:'Explosão → cura',curto:'explosão → cura',desc:'Explosões na área curam aliados, civis e a Mira em vez de ferir (inimigos continuam sendo feridos).'},
  reconstrucao:{nome:'Objeto destruído → se refaz',curto:'quebra → reconstrução',desc:'Objetos destruídos na área se refazem 2,5 s depois (se o lugar estiver livre).'},
  impacto:{nome:'Impacto → sem ferimento',curto:'impacto → sem dano',desc:'Batidas de objetos, quedas e golpes de impacto empurram, mas não ferem ninguém na área.'},
  ruido:{nome:'Barulho de combate → calma',curto:'barulho → calma',desc:'O barulho na área não atrai inimigos: quem estiver perto se acalma e volta à patrulha.'},
};
class ProbManager{
  constructor(g){this.g=g;this.zones=[];this.rules=[];this.rebuild=[];this.timers=[];this.expl=null;this.acc=0;this.calmT=new Map();this.seq=0;}
  ruleAt(kind,x,y){for(const R of this.rules)if(R.kind===kind&&Math.hypot(x-R.x,(y-R.y)/0.6)<=R.R)return R;return null;}
  addRule(kind,x,y,R,dur){if(this.rules.length>=3)this.rules.shift();const Q={id:++this.seq,kind,x,y,R,t:0,dur,n:0,seed:Math.random()*99};this.rules.push(Q);return Q;}
  update(dt){const g=this.g,cs=g.combat,o=g.player,os=g.objects;
    for(const T of this.timers.slice()){T.t-=dt;if(T.t<=0){this.timers.splice(this.timers.indexOf(T),1);try{T.fn();}catch(err){}}}
    for(const Z of this.zones.slice()){Z.t+=dt;if(Z.t>=Z.dur){this.zones.splice(this.zones.indexOf(Z),1);continue;}}
    for(const R of this.rules.slice()){R.t+=dt;if(R.t>=R.dur){this.rules.splice(this.rules.indexOf(R),1);g.abilities.note(`Causalidade restaurada: ${CAUSAL_RULES[R.kind].curto}`);}}
    for(const B of this.rebuild.slice()){B.t-=dt;if(B.t>0)continue;const e=B.e;if(e.state!=='destruido'&&!e._removed){this.rebuild.splice(this.rebuild.indexOf(B),1);continue;}
      const rr=os.reg.get(e.id),at=rr?rr.orig:e;if(!this.ruleAt('reconstrucao',at.x,at.y)){this.rebuild.splice(this.rebuild.indexOf(B),1);continue;}
      if(xRebuildBlocked(g,e,o)){B.t=0.5;continue;}this.rebuild.splice(this.rebuild.indexOf(B),1);os.restore(e);VFX.timed(cs.fx,'xrebuild',{x:at.x,y:at.y,z:0,dur:0.6,cols:(MATERIALS[e.props.material]||MATERIALS.concreto).debris||['#999'],seed:e.id});
      cs.fx.text(at.x,at.y,30,'quebra → reconstrução','#ffd67a',9,1.1);}
    this.acc+=dt;if(this.acc<0.5)return;this.acc=0;
    // azar coletivo: estado nas pessoas dentro, tropeços e pequenas alterações no ambiente
    for(const Z of this.zones){const inn=a=>Math.hypot(a.x-Z.x,(a.y-Z.y)/0.6)<=Z.R;
      for(const e of cs.enemies){if(!e.combat.alive||e._banished||!inn(e))continue;e.combat.status.add('infortunioColetivo',{dur:1.2,source:o});
        if(Math.hypot(e.vx||0,e.vy||0)>25&&Math.random()<0.12*Z.pw){e.combat.status.add('derrubado',{dur:0.8,source:o});cs.fx.text(e.x,e.y,40,'tropeçou (azar)','#c89aff',9);}}
      if(Math.random()<0.5){const L=g.physics.bodies.filter(b=>b.type==='dynamic'&&!b.carried&&(b.mass||0)<40&&inn(b));const b=L[(Math.random()*L.length)|0];if(b){b.vx+=(Math.random()-0.5)*90;b.vy+=(Math.random()-0.5)*60;b.vz+=40;b.sleeping=false;}}}
    // sorte extraordinária: inimigos perto da Mira escorregam de vez em quando
    if(o.combat.status.has('sorteExtra'))for(const e of cs.enemies)if(e.combat.alive&&Math.hypot(e.x-o.x,e.y-o.y)<70&&Math.random()<0.06){e.combat.status.add('derrubado',{dur:0.7,source:o});cs.fx.text(e.x,e.y,40,'escorregou (sorte da Mira)','#ffd67a',9);}}
}
const probOf=g=>g._prob||(g._prob=new ProbManager(g));

// 8RL.1 Ganchos no motor
{const DA=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){const g=this.g,P=g.player,PR=g._prob;if(!t||!h||!t.combat||!(h.amount>0))return DA.call(this,t,h);const cs=this.cs;
  const lucky=P&&P.combat.status.has('sorteExtra'),src=h.source&&h.source.combat?h.source:null;
  if(t===P&&lucky){if(src&&src!==P&&Math.random()<0.35){cs.fx.text(P.x,P.y,44,'sorte: errou','#ffd67a',9);return{t,h,final:0,miss:true};}
    if(!src){h=Object.assign({},h,{amount:h.amount*0.5});cs.fx.text(P.x,P.y,44,'escapou por pouco','#ffd67a',9);}}
  if(src===P&&t!==P&&lucky&&Math.random()<0.25){h=Object.assign({},h,{amount:h.amount*1.8});cs.fx.text(t.x,t.y,46,'golpe de sorte!','#ffd67a',10);}
  // Hex: resistências das pessoas
  const HM=P&&P.abilities&&P.abilities.hexm,H=HM&&HM.hex;if(H&&H.rules.resPeople&&H.region.inside(t.x,t.y)){const foe=t.combat.team!==P.combat.team&&t.enemy;const k=H.rules.resPeople;
    const m=foe?(k==='inimigos'||k==='ambos'?1.35:1):(k==='aliados'||k==='ambos'?0.6:1);if(m!==1)h=Object.assign({},h,{amount:h.amount*m});}
  if(PR&&PR.rules.length){const ally=!t.enemy||t._summoned;
    if(PR.expl&&ally){const R=PR.ruleAt('explosaoCura',t.x,t.y);if(R){const A=t.combat.attrs,heal=h.amount*0.5;A.hp=Math.min(A.get('hpMax'),A.hp+heal);R.n++;cs.fx.text(t.x,t.y,44,`explosão → cura (+${Math.round(heal)})`,'#9affc0',9);return{t,h,final:0,healed:heal};}}
    if(h.type==='impacto'&&!(src&&src.enemy)){const R=PR.ruleAt('impacto',t.x,t.y);if(R){R.n++;cs.fx.text(t.x,t.y,40,'impacto → sem dano','#ffd67a',9);h=Object.assign({},h,{amount:0});}}
    if(src&&ally&&src!==t&&src.combat.team!==t.combat.team&&(h.knock||0)>0){const R=PR.ruleAt('reflexo',t.x,t.y);if(R){const k=h.knock,dir=h.dir||norm(t.x-src.x,t.y-src.y);h=Object.assign({},h,{knock:0});const r=DA.call(this,t,h);
        const kv=src.kv||(src.kv={x:0,y:0}),m=k*(75/(src.mass||75));kv.x-=dir.x*m;kv.y-=dir.y*m;src.combat.status.add('derrubado',{dur:0.5,source:P});R.n++;cs.fx.text(src.x,src.y,44,'golpe → recuo do agressor','#ffd67a',9);return r;}}}
  return DA.call(this,t,h);};}
{const EX=Mech.explosion;Mech.explosion=function(g,...a){const PR=g._prob;if(!PR||!PR.rules.length)return EX.call(this,g,...a);const prev=PR.expl;PR.expl={x:a[1],y:a[2]};try{return EX.call(this,g,...a);}finally{PR.expl=prev;}};}
{const OD=ObjectSystem.prototype.damage;ObjectSystem.prototype.damage=function(e,amt){const was=e&&e.state;const r=OD.call(this,e,amt);const PR=this.g._prob;
  if(PR&&e&&was!=='destruido'&&e.state==='destruido'){const rr=this.reg.get(e.id),at=rr?rr.orig:e;if(PR.ruleAt('reconstrucao',at.x,at.y)&&!PR.rebuild.some(B=>B.e===e)){PR.rebuild.push({e,t:2.5});const R=PR.ruleAt('reconstrucao',at.x,at.y);R.n++;}}return r;};}
{const NO=CombatSystem.prototype.noise;CombatSystem.prototype.noise=function(x,y,src,intensity,text){const PR=this.g._prob,R=PR&&PR.ruleAt('ruido',x,y);if(!R)return NO.call(this,x,y,src,intensity,text);
  for(const e of this.enemies){if(!e.combat.alive||e._summoned||Math.hypot(e.x-x,e.y-y)>140)continue;const last=PR.calmT.get(e)||-9;if(this.time-last<3)continue;PR.calmT.set(e,this.time);
    if(e.target){e.target=null;try{e.brain.set('c_patrulha');}catch(err){}this.fx.text(e.x,e.y,40,'barulho → calma','#ffd67a',9);R.n++;}}};
 const AA=CombatSystem.prototype.alertAround;CombatSystem.prototype.alertAround=function(e){const PR=this.g._prob;if(PR&&PR.ruleAt('ruido',e.x,e.y))return;return AA.call(this,e);};}
{const EA=Enemy.prototype.attack;Enemy.prototype.attack=function(){const st=this.combat.status,cs=this.game.combat;let why=null;
  if(st.has('falhaProxima')){st.remove('falhaProxima');why='o ataque falhou';}
  else if(st.has('armaFalha'))why=this.type.attack.kind==='ranged'?'a arma travou':'o golpe escapou';
  else if(st.has('infortunioColetivo')&&Math.random()<0.3)why=this.type.attack.kind==='ranged'?'disparo falhou (azar)':'golpe falhou (azar)';
  if(why){this.ai.mode=null;cs.fx.text(this.x,this.y,42,why,'#c89aff',9);cs.fx.burst('cSmoke',this.x,this.y,14,{scale:0.35});return;}return EA.call(this);};}
// sorte: os disparos da Mira curvam de leve para o inimigo mais próximo à frente
{const PU=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){const P=this.g.player;if(P&&P.combat.status.has('sorteExtra')){for(const p of this.list){if(p.dead||p.owner!==P)continue;let best=null,bd=150;
    for(const e of this.cs.enemies){if(!e.combat.alive||e._banished)continue;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d<bd&&(dx*p.dx+dy*p.dy)/Math.max(d,1)>0.5){bd=d;best=e;}}
    if(best){const n=norm(best.x-p.x,best.y-p.y),w=Math.min(1,3*dt);let nx=p.dx+(n.x-p.dx)*w,ny=p.dy+(n.y-p.dy)*w;const m=Math.hypot(nx,ny)||1;p.dx=nx/m;p.dy=ny/m;}}}return PU.call(this,dt);};}

// 8RL.2 Hex ampliado: tempo real (Chrono), probabilidades, resistências, regras de poderes, existência de objetos e configurações salvas
{const HU=HexManager.prototype.update;HexManager.prototype.update=function(dt){HU.call(this,dt);const H=this.hex,g=this.g,o=this.o;const C=g._chrono;
  // fluxo temporal: campo do Chrono ligado ao Hex
  if(H&&H.rules.chrono&&H.rules.chrono!=='rapido'){const kind=H.rules.chrono==='parado'?'stop':'slow';const C2=chronoOf(g);if(!H._tf||H._tf.kind!==kind||!C2.fields.includes(H._tf)){if(H._tf)C2.endField(H._tf,true);H._tf=C2.addField({kind,k:0.3,x:H.x,y:H.y,R:H.R*0.95,dur:1e9,src:o,hex:true});}H._tf.x=H.x;H._tf.y=H.y;H._tf.R=H.R*0.95;}
  else if(H&&H._tf&&C){C.endField(H._tf,true);H._tf=null;}
  if(H&&H.rules.chrono==='rapido'){const C2=chronoOf(g);for(const[e]of H.inside)if(e.combat&&e!==o&&e.combat.alive){const q=C2.ent.get(e);if(q)q.t=0;else C2.ent.set(e,{k:2,t:0,dur:0.6});}}
  if(!H)return;H._pacc=(H._pacc||0)+dt;if(H._pacc<0.5)return;H._pacc=0;const R=H.rules;
  // probabilidades dentro do Hex
  if(R.prob){if(R.prob==='sorte'&&H.region.inside(o.x,o.y))o.combat.status.add('sorteExtra',{dur:0.8,source:o});
    for(const[e]of H.inside){if(!e.combat||e===o||!e.combat.alive||!e.enemy)continue;if(R.prob==='azar')e.combat.status.add('infortunioColetivo',{dur:0.8,source:o});if(R.prob==='falhas')e.combat.status.add('armaFalha',{dur:0.8,source:o});}}
  // regras de poderes: recarga rápida dentro do Hex
  if(R.powers==='recarga'&&H.region.inside(o.x,o.y))for(const s of this.M.st.values())if(s.cd>0)s.cd=Math.max(0,s.cd-0.5);
  if(R.powers==='semAtaques')for(const[e]of H.inside)if(e.combat&&e.enemy&&e.combat.alive)e.combat.status.add('armaFalha',{dur:0.8,source:o});};}
{const CO=AbilityManager.prototype.cost;AbilityManager.prototype.cost=function(def){const c=CO.call(this,def);const H=this.hexm&&this.hexm.hex;return H&&H.rules.powers==='economia'&&H.region.inside(this.o.x,this.o.y)?Math.round(c*0.5*10)/10:c;};}
function hexErase(HM,on){const H=HM.hex,g=HM.g,W=g.world;if(!H)return 0;let n=0;
  if(on){H._erased=H._erased||[];const L=[];W.colHash.query({x:H.x-H.R,y:H.y-H.R,w:H.R*2,h:H.R*2},L);
    for(const e of new Set(L)){if(!e.isStatic||e._removed||e._hexErased||!e.props||e.kind==='building'||e.kind==='house'||e.kind==='car'||(e.collider&&e.collider.type==='rect'&&e.collider.w*e.collider.h>1800))continue;if(!H.region.inside(e.x,e.y))continue;
      W.renderHash.remove(e,e.bounds);if(e.collider)W.colHash.remove(e,colAABB(e.collider));e._hexErased=true;H._erased.push(e);n++;}}
  else{for(const e of H._erased||[]){if(!e._hexErased)continue;e._hexErased=false;W.renderHash.insert(e,e.bounds);if(e.collider)W.colHash.insert(e,colAABB(e.collider));n++;}H._erased=[];}
  return n;}
{const UD=HexManager.prototype.undo;HexManager.prototype.undo=function(){const H=this.hex;if(H){hexErase(this,false);if(H._tf&&this.g._chrono){this.g._chrono.endField(H._tf,true);H._tf=null;}}return UD.call(this);};}
const HEX_PRESET_KEYS=['grav','massMul','resMul','suspend','speedMul','time','freeze','suppress','protect','amplify','runes','enchant','light','build','theme','clothes','emotion','memory','routine','ident','persist','chrono','prob','resPeople','powers','erase'];
function hexPresets(g){if(g._hexPresets)return g._hexPresets;let L=[];try{L=JSON.parse(localStorage.getItem('swp_hex_presets')||'[]')||[];}catch(e){L=[];}return g._hexPresets=L;}
function hexPresetsSave(g){try{localStorage.setItem('swp_hex_presets',JSON.stringify(g._hexPresets||[]));}catch(e){}}
{const ED=HexManager.prototype.editor;HexManager.prototype.editor=function(){const HM=this,H=this.hex,g=this.g,M=this.M;if(!H)return ED.call(this);const R=H.rules;
  const back={label:'↩ Voltar',fn:()=>this.editor()},sub=(t,opts,lines=[])=>CtxMenu.open(g,t,lines,opts.concat([back]),H),on=b=>b?'ligado':'desligado';
  const extra=[
    {label:`Fluxo temporal real (${R.chrono||'normal'})`,fn:()=>sub('Hex · Fluxo temporal',[['normal',null],['tempo parado','parado'],['tempo a 30%','lento'],['tempo acelerado (2×)','rapido']].map(([n,v])=>({label:n,fn:()=>{R.chrono=v;M.note(`Hex · fluxo temporal: ${n}`);}})),['Usa a manipulação temporal: atinge pessoas, objetos, projéteis e efeitos dentro do Hex'])},
    {label:`Probabilidades (${R.prob||'normais'})`,fn:()=>sub('Hex · Probabilidades',[['normais',null],['sorte da Mira','sorte'],['azar dos inimigos','azar'],['equipamentos inimigos falham','falhas']].map(([n,v])=>({label:n,fn:()=>{R.prob=v;M.note(`Hex · probabilidades: ${n}`);}})))},
    {label:`Resistências das pessoas (${R.resPeople||'normais'})`,fn:()=>sub('Hex · Resistências',[['normais',null],['aliados resistentes (−40% de dano)','aliados'],['inimigos frágeis (+35% de dano)','inimigos'],['as duas coisas','ambos']].map(([n,v])=>({label:n,fn:()=>{R.resPeople=v;M.note(`Hex · resistências: ${n}`);}})))},
    {label:`Regras de poderes (${R.powers||'normais'})`,fn:()=>sub('Hex · Regras de poderes',[['normais',null],['poderes da Mira custam metade','economia'],['recargas da Mira mais rápidas','recarga'],['inimigos não conseguem atacar','semAtaques']].map(([n,v])=>({label:n,fn:()=>{R.powers=v;M.note(`Hex · regras de poderes: ${n}`);}})))},
    {label:`Existência dos objetos do cenário (${R.erase?'apagados':'existem'})`,fn:()=>{R.erase=!R.erase;const n=hexErase(HM,R.erase);M.note(R.erase?`Hex · ${n} objeto(s) do cenário deixaram de existir (bancos, postes, placas…)`:`Hex · ${n} objeto(s) voltaram a existir`);}},
    {label:'Configurações salvas',fn:()=>{const L=hexPresets(g);sub('Hex · Configurações salvas',[{label:'Salvar a configuração atual',fn:()=>{const P={nome:`Configuração ${L.length+1}`,rules:{}};for(const k of HEX_PRESET_KEYS)P.rules[k]=R[k];L.push(P);if(L.length>8)L.shift();hexPresetsSave(g);M.note(`Hex · ${P.nome} salva`);}}]
      .concat(L.map((P,i)=>({label:`Aplicar: ${P.nome}`,fn:()=>{const was=R.erase;Object.assign(R,P.rules);if(R.theme&&THEMES[R.theme]&&!THEMES[R.theme].custom)HM.applyTheme(R.theme,H.region,H);if(!!R.erase!==!!was)hexErase(HM,!!R.erase);HM.reapply(true);M.note(`Hex · ${P.nome} aplicada`);}})))
      .concat(L.length?[{label:'Apagar a última configuração salva',fn:()=>{const P=L.pop();hexPresetsSave(g);M.note(`Hex · ${P.nome} apagada`);}}]:[]),[`${L.length} configuração(ões) salva(s) (ficam guardadas no navegador)`]);}},
  ];
  const O=CtxMenu.open;CtxMenu.open=function(gg,title,lines,opts,at){CtxMenu.open=O;const i=opts.findIndex(q=>/Ampliar o Hex/.test(q.label));opts.splice(i<0?opts.length:i,0,...extra);return O.call(this,gg,title,lines,opts,at);};
  try{return ED.call(this);}finally{CtxMenu.open=O;}};}

// 8RL.3 Cadastro das habilidades 15–18
const P_ORIG=(ref,c=false)=>({canonico:c,tipo:c?'Canônico, adaptado para o jogo':'Adaptação original do jogo',ref});
const PROB_BASE=Object.assign({},SP_BASE,{categoria:'prob',sub:'Probabilidades e causalidade',anim:'weave',moveMul:0.7,preparo:0.35,recuperacao:0.25,intensidade:{fonte:'dominio'},cancelaEm:['estado','derrota'],compat:['barreira'],canais:['maos'],maos:'ambas',duracao:0,area:0});
Object.assign(ABILITY_DEFS,{
  mira_p_sorte:Object.assign({},PROB_BASE,{id:'mira_p_sorte',nome:'Sorte Extraordinária',nomeEn:'Extraordinary Luck',icone:'mira_p_sorte',ativacao:'toque',alvo:'proprio',alcance:0,custo:22,recarga:20,duracao:12,canais:[],
    desc:'Por 12 s (18 no Caos Absoluto), o acaso fica a favor da Mira: 35% dos golpes contra ela erram, perigos do ambiente (explosões, objetos, quedas) ferem pela metade, 25% dos golpes dela saem com 1,8× de força, os disparos dela curvam de leve para o inimigo à frente e inimigos colados nela às vezes escorregam.',
    vfx:'Faíscas douradas em volta da Mira e fios de energia instáveis',sfx:'Moeda girando e sino suave',ambiente:'Pequenos acasos favoráveis ao redor',evolucao:'Duração maior no Caos Absoluto.',
    origem:P_ORIG('Os feitiços de probabilidade da Feiticeira Escarlate nos quadrinhos (anos 1960–80): azar para os inimigos, sorte para os aliados',true)}),
  mira_p_azar:Object.assign({},PROB_BASE,{id:'mira_p_azar',nome:'Azar Coletivo',nomeEn:'Mass Misfortune',icone:'mira_p_azar',ativacao:'selecaoArea',alvo:'circulo',alcance:280,area:90,custo:24,recarga:14,duracao:10,
    desc:'Por 10 s, os inimigos na área ficam azarados: 30% dos ataques falham (a arma trava ou o golpe escapa), tropeçam quando correm, recebem um pouco mais de dano e pequenos objetos em volta se mexem sozinhos.',
    vfx:'Linhas de energia violeta tremidas e halo rachado sobre os inimigos',sfx:'Notas desafinadas',ambiente:'Objetos leves se mexem na área',evolucao:'Mais forte e mais longo no Caos Absoluto.',
    origem:P_ORIG('O "hex" de azar clássico da Feiticeira Escarlate nos quadrinhos',true)}),
  mira_p_resultado:Object.assign({},PROB_BASE,{id:'mira_p_resultado',nome:'Alteração de Resultados',nomeEn:'Outcome Shift',icone:'mira_p_resultado',ativacao:'selecaoAlvo',alvo:'qualquer',alcance:240,custo:16,recarga:6,resultadoAlvo:true,
    desc:'Muda o resultado de um acontecimento: num inimigo, o próximo ataque falha ou a arma deixa de funcionar por 8 s; num objeto frágil, ele se quebra; num ponto, os projéteis próximos desviam ou as barreiras da Mira ali resistem mais (recuperam a resistência e duram mais).',
    vfx:'Fios dourados que se reorganizam sobre o alvo',sfx:'Clique de engrenagem e sino',ambiente:'Quebra de objetos frágeis',evolucao:'—',origem:P_ORIG('Adaptação do jogo')}),
  mira_p_causa:Object.assign({},PROB_BASE,{id:'mira_p_causa',nome:'Manipulação de Causalidade',nomeEn:'Causality Twist',icone:'mira_p_causa',ativacao:'selecaoArea',alvo:'circulo',alcance:260,area:110,custo:26,recarga:12,duracao:15,
    desc:'Troca uma relação de causa e consequência do mundo numa área por 15 s: golpe recebido vira recuo do agressor, explosão vira cura para os aliados, objeto destruído se refaz, impacto não fere ou barulho de combate acalma os inimigos. Até 3 trocas ao mesmo tempo; use de novo para desfazer uma.',
    vfx:'Corrente de elos dourados ligando o ícone da causa ao da consequência',sfx:'Elos se fechando',ambiente:'Reconstrução automática de objetos',evolucao:'—',origem:P_ORIG('Adaptação do jogo inspirada na reescrita da realidade de House of M')}),
});
const P_IDS=['mira_p_sorte','mira_p_azar','mira_p_resultado','mira_p_causa'];
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(P_IDS.filter(i=>!A.disponiveis.includes(i)));
 ABILITY_SETS.push({id:'prob',nome:'Probabilidades e causalidade',slots:Array(10).fill(null)});A.sets[ABILITY_SETS.length-1]=P_IDS.slice();}
const P_SET_IDX=ABILITY_SETS.length-1;
const pAbs=m=>!!(m._abs&&m._abs.active);
const pRefund=(m,D)=>{if(!m.infinite()){const A=m.o.combat.attrs;A.en=Math.min(A.get('enMax'),A.en+m.cost(D));}};
const pPay=(m,D,c)=>{if(m.infinite()||m.o.combat.spend(c??m.cost(D)))return true;m.fail(D,'energia insuficiente');return false;};
// alvo da Alteração de Resultados: inimigo, objeto ou ponto
{const CF=AbilityManager.prototype.confirm;AbilityManager.prototype.confirm=function(){const T=this.targeting;if(!T||!T.def.resultadoAlvo||T.mode!=='alvo')return CF.call(this);
  const g=this.g,w=g.mouseWorld,D=T.def,o=this.o;let e=Targeting.pick(g,w.x,w.y,'qualquer');if(!e)e={_point:true,x:w.x,y:w.y};
  if(Math.hypot(e.x-o.x,e.y-o.y)>this.reach(D)){this.fail(D,`fora do alcance (máximo ${Math.round(this.reach(D))})`);return true;}if(this.start(D,{target:e}))this.targeting=null;return true;};}
function fragile(e){const m=e.props&&e.props.material;return e.state!=='destruido'&&!e._removed&&e.props&&e.props.destructible!==false&&((e.integrityMax||999)<=80||['vidro','madeira','plastico','ceramica','papel'].includes(m));}
Object.assign(ABILITY_BEHAVIORS,{
  mira_p_sorte:{execute(m,r){const o=m.o,dur=pAbs(m)?18:r.def.duracao;o.combat.status.add('sorteExtra',{dur,source:o});m.g.combat.sfx.play('pLuck',o,1);VFX.timed(m.g.combat.fx,'pdice',{x:o.x,y:o.y,z:20,dur:0.9,seed:3});m.note(`Sorte Extraordinária por ${dur} s`);m.gainXp(r.def.id,3);}},
  mira_p_azar:{execute(m,r){const g=m.g,p=r.target,PR=probOf(g),R=m.areaOf(r.def)*m.power(),dur=(pAbs(m)?15:r.def.duracao)+0.5*(m.lv(r.def.id)-1);
      PR.zones.push({id:++PR.seq,x:p.x,y:p.y,R,t:0,dur,pw:pAbs(m)?1.6:1,seed:Math.random()*99});g.combat.sfx.play('pBad',p,1);m.note(`Azar Coletivo por ${dur.toFixed(0)} s`);m.gainXp(r.def.id,3);}},
  mira_p_resultado:{execute(m,r){const g=m.g,e=r.target,D=r.def,cs=g.combat,o=m.o;pRefund(m,D);const opts=[],ok=msg=>{cs.sfx.play('pShift',e,1);VFX.timed(cs.fx,'pthreads',{x:e.x,y:e.y,z:18,dur:0.8,seed:e.x});m.note(`Alteração de Resultados: ${msg}`);m.gainXp(D.id,3);};
      if(e.combat&&e.combat.alive&&e.enemy&&!e._banished){opts.push({label:'O próximo ataque dele falha',fn:()=>{if(!pPay(m,D))return;e.combat.status.add('falhaProxima',{dur:20,source:o});ok(`o próximo ataque de ${e.name} vai falhar`);}});
        opts.push({label:'A arma (ou o golpe) dele deixa de funcionar por 8 s',fn:()=>{if(!pPay(m,D))return;e.combat.status.add('armaFalha',{dur:8,source:o});ok(`o equipamento de ${e.name} falhou`);}});}
      else if(e.props&&!e.combat){if(fragile(e))opts.push({label:'O objeto frágil se quebra',fn:()=>{if(!pPay(m,D))return;g.objects.damage(e,1e6);ok('o objeto frágil se quebrou');}});
        if(e.state!=='destruido'&&!e._removed)opts.push({label:'O objeto resiste mais (integridade ×2 por 20 s)',fn:()=>{if(!pPay(m,D))return;const i0=e.integrityMax;e.integrityMax=i0*2;e.integrity=Math.min(e.integrityMax,e.integrity*2);
          probOf(g).timers.push({t:20,fn:()=>{if(e.integrityMax===i0*2){e.integrityMax=i0;e.integrity=Math.min(e.integrity,i0);}}});ok('o objeto ficou mais resistente');}});}
      if(e._point||opts.length===0){const P0={x:e.x,y:e.y};
        opts.push({label:'Os projéteis próximos desviam',fn:()=>{let n=0;for(const p of cs.projectiles.list){if(p.dead||Math.hypot(p.x-P0.x,p.y-P0.y)>90)continue;if(p.team===o.combat.team&&p.owner===o)continue;const a=Math.atan2(p.dy,p.dx)+(Math.random()<0.5?1:-1)*(0.9+Math.random()*0.5);p.dx=Math.cos(a);p.dy=Math.sin(a);p.hitSet&&p.hitSet.clear();n++;}
          if(!n){m.fail(D,'nenhum projétil hostil perto do ponto');return;}if(!pPay(m,D))return;ok(`${n} projétil(eis) desviado(s)`);}});
        opts.push({label:'As barreiras da Mira aqui resistem mais',fn:()=>{const W=wardOf(m),near=q=>Math.hypot(q.x-P0.x,q.y-P0.y)<160;let n=0;
          if(W){for(const w of W.walls)if(near(w)){w.pool=w.max;w.dur+=6;n++;}if(W.dome&&near(W.dome)){W.pool=W.shieldMax?W.shieldMax():W.pool;if(W.dome.dur)W.dome.dur+=6;n++;}}
          const X=m._xwall;if(X&&near({x:X.cx,y:X.cy})){X.pool=X.max;if(X.zone)X.zone.dur+=6;n++;}
          for(const sh of cs.shields)if(sh.o===o&&near(sh.o)){sh.flash=1;sh.mul=Math.min(sh.mul,0.35);n++;}
          if(!n){m.fail(D,'nenhuma barreira da Mira perto do ponto');return;}if(!pPay(m,D))return;ok(`${n} barreira(s) reforçada(s) e mais duradoura(s)`);}});}
      CtxMenu.open(g,'Alteração de Resultados',['Escolha o novo resultado'],opts,e);}},
  mira_p_causa:{execute(m,r){const g=m.g,p=r.target,PR=probOf(g),D=r.def,R=m.areaOf(D)*m.power(),dur=(pAbs(m)?22:D.duracao);pRefund(m,D);
      const opts=Object.entries(CAUSAL_RULES).map(([k,C])=>({label:C.nome,fn:()=>{if(!pPay(m,D))return;PR.addRule(k,p.x,p.y,R,dur);g.combat.sfx.play('pChain',p,1);m.note(`Causalidade: ${C.curto} por ${dur} s — ${C.desc}`);m.gainXp(D.id,3);}}));
      for(const Q of PR.rules)opts.push({label:`Desfazer: ${CAUSAL_RULES[Q.kind].curto} (${Math.max(0,Q.dur-Q.t).toFixed(0)} s, ${Q.n} vez(es))`,fn:()=>{PR.rules.splice(PR.rules.indexOf(Q),1);m.note(`Causalidade restaurada: ${CAUSAL_RULES[Q.kind].curto}`);}});
      CtxMenu.open(g,'Manipulação de Causalidade',['Escolha qual relação de causa e consequência trocar na área'],opts,p);}},
});

// 8RL.4 Desenho
function unstableLine(c,x1,y1,x2,y2,t,seed,amp){const n=10;c.beginPath();for(let i=0;i<=n;i++){const q=i/n,x=lerp(x1,x2,q),y=lerp(y1,y2,q),o=Math.sin(t*14+seed+i*1.7)*amp*Math.sin(q*Math.PI);i?c.lineTo(x+o,y-o*0.6):c.moveTo(x,y);}c.stroke();}
VFX.TIMED_DRAW.pdice=function(c,e,u,t){const k=1-u;c.save();c.globalCompositeOperation='lighter';for(let i=0;i<8;i++){const a=i*TAU/8+u*4,d=10+u*30;VFX.glow(c,e.x+Math.cos(a)*d,e.y-e.z+Math.sin(a)*d*0.5,3,PGOLD,0.8*k);}c.restore();};
VFX.TIMED_DRAW.pthreads=function(c,e,u,t){const k=1-u;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${PGOLD},${0.7*k})`;c.lineWidth=0.8;for(let i=0;i<5;i++){const a=i*1.3+(e.seed||0);unstableLine(c,e.x+Math.cos(a)*22,e.y-e.z+Math.sin(a)*12,e.x,e.y-e.z,t,i,3*k);}c.restore();};
function drawProb(c,g,t,lw){const PR=g._prob,o=g.player;c.save();c.globalCompositeOperation='lighter';
  if(o&&o.combat.status.has('sorteExtra')){const z=(o.z||0)+18;for(let i=0;i<6;i++){const a=t*1.6+i*TAU/6,x=o.x+Math.cos(a)*14,y=o.y-z+Math.sin(a)*7;VFX.glow(c,x,y,2.2,PGOLD,0.7);}
    c.strokeStyle=`rgba(${PGOLD},.35)`;c.lineWidth=0.7*lw;unstableLine(c,o.x-12,o.y-z+8,o.x+12,o.y-z-8,t,1,2);}
  if(PR){for(const Z of PR.zones){const a=Math.min(1,Z.t/0.3)*Math.min(1,(Z.dur-Z.t)/0.5),R=Z.R;c.strokeStyle=`rgba(${PVIO},${0.4*a})`;c.lineWidth=1*lw;const r=new RNG((Z.seed*37)|0);
      for(let i=0;i<8;i++){const a1=r.next()*TAU,a2=a1+r.range(0.6,1.6),d1=R*r.range(0.2,0.95),d2=R*r.range(0.2,0.95);unstableLine(c,Z.x+Math.cos(a1)*d1,Z.y+Math.sin(a1)*d1*0.6,Z.x+Math.cos(a2)*d2,Z.y+Math.sin(a2)*d2*0.6,t,i,4);}
      c.setLineDash([3*lw,5*lw]);c.beginPath();c.ellipse(Z.x,Z.y,R,R*0.6,0,0,TAU);c.stroke();c.setLineDash([]);}
    for(const e of g.combat.enemies){if(!e.combat.alive||!e.combat.status.has('infortunioColetivo'))continue;const y=e.y-38;c.strokeStyle=`rgba(${PVIO},.7)`;c.lineWidth=0.9*lw;c.beginPath();c.ellipse(e.x,y,7,3,0,0.3,TAU-0.3);c.stroke();
      c.beginPath();c.moveTo(e.x-1,y-3);c.lineTo(e.x+1,y);c.lineTo(e.x-1,y+3);c.stroke();}
    for(const R of PR.rules){const a=Math.min(1,R.t/0.3)*Math.min(1,(R.dur-R.t)/0.5);c.strokeStyle=`rgba(${PGOLD},${0.45*a})`;c.lineWidth=1.2*lw;c.setLineDash([8*lw,4*lw]);c.beginPath();c.ellipse(R.x,R.y,R.R,R.R*0.6,0,0,TAU);c.stroke();c.setLineDash([]);
      const x1=R.x-22,x2=R.x+22,y=R.y-30;for(let i=0;i<6;i++){const q=i/5,x=lerp(x1,x2,q),yy=y+Math.sin(t*3+i)*1.5;c.beginPath();c.ellipse(x,yy,3.2,2,i%2?0.6:-0.6,0,TAU);c.stroke();}
      VFX.glow(c,x1-5,y,6,PRED,0.6*a);VFX.glow(c,x2+5,y,6,PGOLD,0.6*a);
      c.globalCompositeOperation='source-over';c.fillStyle=`rgba(255,236,200,${0.85*a})`;c.font=`600 ${9*lw*1.2}px "Segoe UI",system-ui,sans-serif`;c.textAlign='center';c.fillText(CAUSAL_RULES[R.kind].curto,R.x,y-8);c.globalCompositeOperation='lighter';}}
  c.restore();}
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);drawProb(c,g,t,1/cam.zoom);};}
Object.assign(ICON_COLORS,{mira_p_sorte:'#ffd67a',mira_p_azar:'#be6eff',mira_p_resultado:'#ffc08a',mira_p_causa:'#ffb07a'});
Object.assign(ICON_DRAW,{
  mira_p_sorte:tkIcon((c,s)=>{for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;c.beginPath();c.ellipse(s/2+Math.cos(a)*s*0.16,s/2+Math.sin(a)*s*0.16,s*0.13,s*0.09,a,0,TAU);c.stroke();}c.beginPath();c.moveTo(s/2,s/2);c.lineTo(s*0.62,s*0.88);c.stroke();}),
  mira_p_azar:tkIcon((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.3,0.4,TAU-0.4);c.stroke();c.beginPath();c.moveTo(s*0.46,s*0.2);c.lineTo(s*0.54,s*0.45);c.lineTo(s*0.44,s*0.55);c.lineTo(s*0.56,s*0.8);c.stroke();}),
  mira_p_resultado:tkIcon((c,s)=>{c.strokeRect(s*0.2,s*0.3,s*0.26,s*0.26);c.beginPath();c.arc(s*0.33,s*0.43,s*0.03,0,TAU);c.fill();c.beginPath();c.moveTo(s*0.52,s*0.43);c.lineTo(s*0.66,s*0.43);c.moveTo(s*0.6,s*0.36);c.lineTo(s*0.66,s*0.43);c.lineTo(s*0.6,s*0.5);c.stroke();c.strokeRect(s*0.7,s*0.3,s*0.2,s*0.26);}),
  mira_p_causa:tkIcon((c,s)=>{for(const x of[0.28,0.5,0.72]){c.beginPath();c.ellipse(s*x,s/2,s*0.12,s*0.07,x===0.5?0.5:-0.5,0,TAU);c.stroke();}}),
});
Object.assign(SFX,{
  pLuck:(S,o,t,g)=>{for(let i=0;i<5;i++)S.tone(o,t+i*0.06,{type:'triangle',f0:1600+i*120,f1:1500+i*120,dur:0.08,g:0.03*g});S.tone(o,t+0.3,{type:'sine',f0:1046,f1:1046,dur:0.8,g:0.04*g,a:0.01});},
  pBad:(S,o,t,g)=>{for(const[f,d]of[[311,0],[294,0.15],[277,0.3]])S.tone(o,t+d,{type:'sawtooth',f0:f,f1:f*0.97,dur:0.25,g:0.04*g,lp:1200});},
  pShift:(S,o,t,g)=>{S.tone(o,t,{type:'square',f0:900,f1:600,dur:0.05,g:0.03*g,lp:2000});S.tone(o,t+0.08,{type:'sine',f0:880,f1:880,dur:0.5,g:0.04*g});},
  pChain:(S,o,t,g)=>{for(let i=0;i<4;i++)S.tone(o,t+i*0.07,{type:'triangle',f0:700-i*60,f1:650-i*60,dur:0.06,g:0.04*g});},
});
