/* ---------- 8L. RUNAS, CÍRCULOS MÁGICOS, PERCEPÇÃO E RITUAIS (ETAPA 12B) ----------
   Runas funcionais no chão, paredes e objetos (símbolo, área, duração, potência, condição de ativação, resistência, conjurador),
   círculos mágicos formados por runas conectadas (região poligonal ampliada, potência somada, ligar/desligar, remover runas),
   percepção mágica (Z) e rituais nas Ruínas Antigas (proteção, restauração, purificação) com menu contextual reutilizável. */

// 8L.1 Estados das runas
Object.assign(STATUS_DEFS,{
  enfraquecido:{label:'Enfraquecido',icon:'▾',color:'#b43c5a',stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
  suprimido:{label:'Magia suprimida',icon:'⊘',color:'#c878ff',blocks:{act:true},stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
  runaProtecao:{label:'Proteção rúnica',icon:'◈',color:'#ffbed2',dmgTakenMul:0.7,stack:'refresh',cancelOn:['derrotado'],magic:true},
});
const _onSt12b=Combatant.prototype.onStatus;Combatant.prototype.onStatus=function(key,on,s){_onSt12b.call(this,key,on,s);if(key!=='enfraquecido')return;const A=this.attrs;
  if(on){A.addMod({id:'enfraq_f',key:'forca',mul:0.8});A.addMod({id:'enfraq_d',key:'defesa',add:-1});A.addMod({id:'enfraq_r',key:'resFisica',add:-0.1});A.addMod({id:'enfraq_v',key:'velocidade',mul:0.9});}
  else for(const k of['enfraq_f','enfraq_d','enfraq_r','enfraq_v'])A.removeMod(k);};
function runeName(T){return T.nome==='Explosiva'?T.nome:'de '+T.nome;}
const RUNE_TYPES={
  supressao:{id:'mira_runa_supressao',nome:'Supressão Mágica',R:42,seed:21,col:'200,120,255'},
  protecao:{id:'mira_runa_protecao',nome:'Proteção',R:36,seed:3,col:'255,190,215'},
  aprisionamento:{id:'mira_runa_prisao',nome:'Aprisionamento',R:14,seed:9,col:'255,80,110'},
  explosiva:{id:'mira_runa_explosiva',nome:'Explosiva',R:12,seed:14,col:'255,130,60'},
  deteccao:{id:'mira_runa_deteccao',nome:'Detecção',R:95,seed:17,col:'140,220,255'},
  enfraquecimento:{id:'mira_runa_enfraquecer',nome:'Enfraquecimento',R:34,seed:6,col:'190,60,95'},
  restauracao:{id:'mira_runa_restauracao',nome:'Restauração',R:30,seed:11,col:'140,255,175'},
};
function pointInPoly(x,y,P){let ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(((a.y>y)!==(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x))ins=!ins;}return ins;}
const isFoe=(o,a)=>a&&a.combat&&a.combat.alive&&a.combat.team!==o.combat.team&&(a.enemy||!a.npc);
const isAlly=(o,a)=>a&&a.combat&&a.combat.alive&&(a===o||a.combat.team===o.combat.team||(a.npc&&!a.enemy));

// 8L.2 Runas e círculos
class Runes{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.list=[];this.circles=[];this.fade=[];this.residues=[];this.perception=false;this.zones=[];this.restoreMul=1;
    this.M.on&&0;}
  lim(type){return 1+Math.floor((this.M.lv(RUNE_TYPES[type].id)-1)/2);}
  pos(r){if(r.e){const b=r.e._lifted||r.e;if(b._removed&&!b._lifted){return{x:r.x,y:r.y,z:0};}return{x:b.x+r.ox,y:b.y+r.oy,z:(b.z||0)+(r.oz||0)};}return{x:r.x,y:r.y,z:0};}
  power(r){return r.power+(r.circle&&r.circle.on?0.5+0.25*(this.M.lv('mira_circulo')-1):0);}
  inArea(r,a){const p=this.pos(r),d=Math.hypot(a.x-p.x,a.y-p.y);if(d<r.R)return true;return!!(r.circle&&r.circle.on&&pointInPoly(a.x,a.y,r.circle.poly));}
  place(type,x,y){const T=RUNE_TYPES[type],M=this.M,g=this.g,L=M.lv(T.id),own=this.list.filter(r=>r.type===type);
    if(own.length>=this.lim(type))this.remove(own[0],'substituída pela nova runa');if(this.list.length>=16)this.remove(this.list[0],'limite de runas');
    let e=g.selection.at(x,y),surf='chão';if(e&&(e.npc||e.enemy||e===this.o))e=null;
    if(!e){for(const o of g.world.colHash.query({x:x-6,y:y-6,w:12,h:12},[]))if(!o._removed&&!o.passTeam&&distToCollider(o.collider,x,y)<5){e=o;break;}}
    if(e)surf=e.kind==='building'||e.kind==='ruinWall'||TK_FIXED.has(e.kind)?'parede/estrutura':'objeto';
    const b=e&&(e._lifted||e),r={type,T,x,y,e:e||null,ox:e?x-b.x:0,oy:e?y-b.y:0,oz:e?Math.min(14,(b.h||8)*0.6):0,surf,R:T.R*M.dom(T.id,'tamanho'),t:0,dur:(30+6*(L-1))*M.dom(T.id,'duracao'),
      power:spellPower(M,T.id),hp:40+10*(L-1),hpMax:40+10*(L-1),caster:this.o,casterName:this.o.name,charges:type==='aprisionamento'?2:1,arm:0.7,on:true,circle:null,pool:type==='restauracao'?(60+15*(L-1))*this.restoreMul:0,seen:new Set(),acc:0};
    this.list.push(r);this.fade.push({x,y,z:r.oz,t:0,col:T.col,grow:true});g.combat.sfx.play('seal',r,0.6);M.note(`Runa ${runeName(T)} gravada (${surf})`);M.emit('runa:gravada',{r});this.residue(x,y,T.col);return r;}
  remove(r,why){this.list=this.list.filter(x=>x!==r);if(r.circle){const C=r.circle;C.runes=C.runes.filter(x=>x!==r);if(C.runes.length<3)this.breakCircle(C,'runas insuficientes');else this.shape(C);}
    const p=this.pos(r);this.fade.push({x:p.x,y:p.y,z:p.z,t:0,col:r.T.col});if(why)this.M.note(`Runa ${runeName(r.T)} desfeita: ${why}`);}
  residue(x,y,col){this.residues.push({x,y,col,t:0});if(this.residues.length>40)this.residues.shift();}
  shape(C){const pts=C.runes.map(r=>this.pos(r)),cx=pts.reduce((s,p)=>s+p.x,0)/pts.length,cy=pts.reduce((s,p)=>s+p.y,0)/pts.length,k=1.12+0.05*(this.M.lv('mira_circulo')-1);
    C.cx=cx;C.cy=cy;C.poly=pts.map(p=>({x:cx+(p.x-cx)*k,y:cy+(p.y-cy)*k,a:Math.atan2(p.y-cy,p.x-cx)})).sort((a,b)=>a.a-b.a);C.R=Math.max(...C.poly.map(p=>Math.hypot(p.x-cx,p.y-cy)));}
  formCircle(x,y){const M=this.M,max=3+M.lv('mira_circulo'),near=this.list.filter(r=>!r.circle&&r.on).map(r=>({r,d:Math.hypot(this.pos(r).x-x,this.pos(r).y-y)})).filter(o=>o.d<120).sort((a,b)=>a.d-b.d).slice(0,max).map(o=>o.r);
    if(near.length<3)return null;const C={runes:near,on:true,t:0,ritual:null};for(const r of near){r.circle=C;r.t=Math.min(r.t,r.dur*0.25);}this.shape(C);this.circles.push(C);return C;}
  breakCircle(C,why){this.circles=this.circles.filter(x=>x!==C);for(const r of C.runes)r.circle=null;if(why)this.M.note(`Círculo mágico desfeito: ${why}`);}
  circleAt(x,y){return this.circles.find(C=>pointInPoly(x,y,C.poly)||Math.hypot(x-C.cx,y-C.cy)<14)||null;}
  effects(C){const n={};for(const r of C.runes)n[r.T.nome]=(n[r.T.nome]||0)+1;return Object.entries(n).map(([k,v])=>v>1?`${k} ×${v}`:k).join(', ');}
  detonate(r){const p=this.pos(r),pw=this.power(r)*this.M.power();Mech.explosion(this.g,this.o,p.x,p.y,22+5*pw,15*pw,{exclude:[this.o],type:'energetico',force:320,fx:'cBurst',label:'Runa explosiva'});this.remove(r,null);this.M.emit('runa:explosao',{r});}
  damageRune(r,n){r.hp-=n;const p=this.pos(r);this.g.combat.fx.burst('cHit',p.x,p.y,p.z+2,{scale:0.5});if(r.hp<=0)this.remove(r,'destruída por ataques');}
  update(dt){const g=this.g,cs=g.combat,o=this.o,acts=cs.allActors();
    for(const f of this.fade)f.t+=dt;this.fade=this.fade.filter(f=>f.t<0.8);for(const q of this.residues)q.t+=dt;this.residues=this.residues.filter(q=>q.t<30);
    for(const C of this.circles){C.t+=dt;this.shape(C);}
    for(const Z of this.zones){Z.t+=dt;}this.zones=this.zones.filter(Z=>{if(Z.t<Z.dur)return true;this.M.note(`Ritual de ${Z.nome} terminou`);return false;});
    for(const r of this.list.slice()){r.t+=dt;r.arm-=dt;if(r.t>=r.dur){this.remove(r,'tempo esgotado');continue;}if(r.e&&r.e.state==='destruido'){this.remove(r,'superfície destruída');continue;}
      if(!r.on||(r.circle&&!r.circle.on&&r.type!=='deteccao'))continue;const P=this.power(r),p=this.pos(r);
      switch(r.type){
        case'supressao':for(const a of acts){if(!isFoe(o,a)||!this.inArea(r,a))continue;const T=ENEMY_TYPES[a.typeKey];if(!T||!T.magic)continue;
          if(P>=T.magic||(g.combat.time%1.2)<0.6){const s=a.combat.status.add('suprimido',{dur:0.3,source:o});if(s)s.power=P;}if(a.combat.action&&a.combat.action.kind==='cast'&&P>=T.magic)a.combat.interrupt('supressão mágica');}
          for(const q of cs.projectiles.list)if(!q.dead&&q.dtype==='magico'&&q.team!==o.combat.team&&this.inArea(r,q))cs.projectiles.end(q,'fizzle');break;
        case'protecao':for(const a of acts)if(isAlly(o,a)&&this.inArea(r,a)){const s=a.combat.status.add('runaProtecao',{dur:0.3,source:o});if(s)s.power=P;}break;
        case'aprisionamento':if(r.arm>0)break;for(const a of acts){if(!isFoe(o,a)||Math.hypot(a.x-p.x,a.y-p.y)>r.R+(a.radius||6)||a.combat.status.has('aprisionado'))continue;
            const s=a.combat.status.add('aprisionado',{dur:spellResist(a,2.5+0.5*P),source:o});if(s){s.power=P;s.anchors=[0,1,2].map(k=>({a:k*TAU/3,d:12+(a.radius||6)}));}cs.fx.burst('cGroundSpark',p.x,p.y,1);this.M.note(`Runa de Aprisionamento prendeu ${a.name}`);
            if(--r.charges<=0){this.remove(r,null);break;}}break;
        case'explosiva':if(r.arm>0)break;if(acts.some(a=>isFoe(o,a)&&Math.hypot(a.x-p.x,a.y-p.y)<r.R+(a.radius||6)))this.detonate(r);break;
        case'deteccao':for(const a of acts){if(!isFoe(o,a)&&!(a.npc&&!a.enemy))continue;if(!this.inArea(r,a)){r.seen.delete(a);continue;}a._detectT=1.2;if(isFoe(o,a)&&!r.seen.has(a)){r.seen.add(a);this.M.note(`Runa de Detecção: presença de ${a.name}`);this.M.emit('runa:deteccao',{a});}}
          for(const q of cs.projectiles.list)if(!q.dead&&this.inArea(r,q))q._detectT=0.5;break;
        case'enfraquecimento':for(const a of acts)if(isFoe(o,a)&&this.inArea(r,a)){const s=a.combat.status.add('enfraquecido',{dur:0.4,source:o});if(s)s.power=P;}break;
        case'restauracao':{if(r.pool<=0){this.remove(r,'limite de restauração atingido');break;}r.acc+=dt;if(r.acc<0.25)break;const k=r.acc;r.acc=0;
          for(const a of acts){if(!isAlly(o,a)||!this.inArea(r,a)||r.pool<=0)continue;const A=a.combat.attrs,v=Math.min(4*P*k,r.pool,A.get('hpMax')-A.hp);if(v>0){A.hp+=v;r.pool-=v;}}
          for(const b of g.physics.bodies.concat(g.world.colHash.query({x:p.x-r.R,y:p.y-r.R,w:r.R*2,h:r.R*2},[]))){if(r.pool<=0)break;const Pp=b instanceof PhysicsBody?b:b.props;if(!Pp||Pp.integrity==null||b.state==='destruido'||b._removed||!this.inArea(r,b))continue;
            const mx=Pp.integrityMax||Pp.integrity,v=Math.min(12*P*k,r.pool,mx-Pp.integrity);if(v>0){Pp.integrity+=v;r.pool-=v*0.5;}}}break;}}}
  clear(){for(const r of this.list.slice())this.remove(r,null);this.circles.length=0;this.zones.length=0;this.residues.length=0;}
}
// projéteis inimigos: runas e círculos de proteção e zonas de ritual bloqueiam ataques mágicos e reduzem os demais; runas podem ser destruídas
const _col12b=ProjectileSystem.prototype.collide;ProjectileSystem.prototype.collide=function(p){const P=this.g.player,M=P&&P.abilities,RN=M&&M.runes;
  if(RN&&!p.dead&&p.team!==P.combat.team){
    for(const Z of RN.zones)if(Z.kind==='protecao'&&pointInPoly(p.x,p.y,Z.poly)){this.end(p,'block');this.cs.fx.burst('cHit',p.x,p.y,p.z,{scale:0.6});return;}
    for(const r of RN.list){if(!r.on||r.type!=='protecao'||(r.circle&&!r.circle.on))continue;if(!RN.inArea(r,p))continue;if(p.dtype==='magico'){this.end(p,'block');RN.damageRune(r,p.damage*0.5);return;}if(!p._rp){p._rp=1;p.damage*=0.6;}}
    for(const r of RN.list){const q=RN.pos(r);if(Math.hypot(p.x-q.x,p.y-q.y)<6&&Math.abs((p.z||0)-q.z)<16){RN.damageRune(r,p.damage);this.end(p,'hit');return;}}}
  return _col12b.call(this,p);};
// a Dissipação também desfaz runas (e círculos) de potência suficiente
const _disp12b=Sorcery.prototype.dispel;Sorcery.prototype.dispel=function(x,y,R,P,opt){const res=_disp12b.call(this,x,y,R,P,opt),RN=this.M.runes;if(RN)for(const r of RN.list.slice()){const q=RN.pos(r);if(Math.hypot(q.x-x,q.y-y)>R+6)continue;if(r.power<=P){RN.remove(r,'dissipada');res.removed++;}else{r.t+=(r.dur-r.t)*0.5;res.weakened++;}}return res;};
// estados que bloqueiam ações (atordoado, selado, magia suprimida) também impedem iniciar uma conjuração
const _cast12b=Combatant.prototype.startCast;Combatant.prototype.startCast=function(...A){if(this.status.blocks('act'))return;return _cast12b.apply(this,A);};
const _abUpd12b=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd12b.call(this,dt);if(this.runes)this.runes.update(dt);};
// resíduos mágicos: cada poder da Mira (exceto mobilidade) e cada magia inimiga deixa um rastro visível na percepção
const _exec12b=AbilityManager.prototype.execute;AbilityManager.prototype.execute=function(r){const out=_exec12b.call(this,r);if(this.runes&&r.def.categoria!=='mobilidade'){const p=r.target&&r.target.x!=null?r.target:this.o;this.runes.residue(p.x,p.y,'255,90,120');}return out;};

// 8L.3 Menu contextual reutilizável (rituais; manipulação mental na 12C). Esc fecha sem acionar outras ações; 1–9 escolhem.
const CtxMenu={el:null,opts:null,open(g,title,lines,opts,at){this.close();const d=document.createElement('div');d.id='ctxMenu';
    d.style.cssText='position:fixed;z-index:55;min-width:190px;max-width:280px;background:#1a1220f0;border:1px solid #7a3a52;border-radius:10px;padding:8px 10px;color:#f3e6ea;font:12px system-ui;box-shadow:0 8px 30px #0008';
    const r=g.renderer.cv.getBoundingClientRect(),s=at?g.camera.toScreen(at.x,at.y):{x:g.input.mouse.x,y:g.input.mouse.y};d.style.left=Math.min(innerWidth-300,r.left+s.x+14)+'px';d.style.top=Math.max(8,Math.min(innerHeight-260,r.top+s.y-30))+'px';
    d.innerHTML=`<div style="font-weight:600;margin-bottom:4px">${title}</div>`+(lines||[]).map(l=>`<div style="opacity:.8;font-size:11px">${l}</div>`).join('');
    opts.forEach((o,i)=>{const b=document.createElement('button');b.className='btn sm';b.style.cssText='display:block;width:100%;text-align:left;margin-top:4px';b.textContent=`${i+1}. ${o.label}`;if(o.disabled){b.disabled=true;b.style.opacity=0.5;}b.onclick=e=>{e.stopPropagation();this.pick(i);};d.appendChild(b);});
    const h=document.createElement('div');h.style.cssText='opacity:.55;font-size:10px;margin-top:5px';h.textContent='1–9 escolhe · Esc fecha';d.appendChild(h);document.body.appendChild(d);this.el=d;this.opts=opts;this.g=g;},
  pick(i){const o=this.opts&&this.opts[i];if(!o||o.disabled)return;this.close();o.fn();},
  close(){if(this.el)this.el.remove();this.el=null;this.opts=null;},get isOpen(){return!!this.el;}};
const _drain12b=Input.prototype.drain;Input.prototype.drain=function(){const q=_drain12b.call(this);if(!CtxMenu.isOpen)return q;const keep=[];
  for(const a of q){if(a.action==='pause'){CtxMenu.close();continue;}if(a.action&&a.action.startsWith('slot')&&!a.alt){CtxMenu.pick((+a.action.slice(4)+9)%10);continue;}if(a.action==='attack'||a.action==='shoot'){CtxMenu.close();continue;}keep.push(a);}return keep;};
window.CtxMenu=CtxMenu;

// 8L.4 Habilidades: runas, círculo, percepção e ritual
const RUNE_BASE=Object.assign({},SP_BASE,{sub:'Runas',ativacao:'selecaoArea',alvo:'circulo',alcance:200,intensidade:{fonte:'dominio'},preparo:0.45,recuperacao:0.2,anim:'weave',cancelaEm:['dano','estado','derrota'],compat:['*'],
  origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'runas defensivas aparecem em adaptações de feiticeiras (ex.: a série WandaVision mostra runas que restringem magia alheia); as demais runas e todas as mecânicas foram criadas para o jogo'}});
const RUNE_DESC={supressao:'Cria uma área onde outros usuários de magia não conseguem conjurar; a Mira continua livre. Contra magos mais fortes que a runa, a supressão só funciona em parte. Projéteis arcanos inimigos se desfazem ao entrar.',
  protecao:'Protege a região: aliados e civis dentro recebem 30% menos dano; ataques mágicos inimigos são bloqueados (desgastando a runa) e os demais chegam enfraquecidos.',
  aprisionamento:'Armadilha: ao ser pisada por um inimigo, prende-o com correntes rúnicas. Tem 2 cargas.',
  explosiva:'Armadilha que explode quando um inimigo se aproxima. Segure Shift ao usar a habilidade para detonar todas as runas explosivas à distância.',
  deteccao:'Revela presenças, movimentos e projéteis num raio grande e avisa quando um inimigo entra.',
  enfraquecimento:'Inimigos dentro perdem força, defesa, resistência física e velocidade enquanto permanecerem na área.',
  restauracao:'Recupera aos poucos a vida de aliados e a integridade de objetos danificados na área, até esgotar o limite da runa (configurável no painel).'};
const RUNE_IDS=Object.values(RUNE_TYPES).map(T=>T.id);
for(const[type,T]of Object.entries(RUNE_TYPES))ABILITY_DEFS[T.id]=Object.assign({},RUNE_BASE,{id:T.id,nome:`Runa ${runeName(T)}`,nomeEn:{supressao:'Null Rune',protecao:'Ward Rune',aprisionamento:'Snare Rune',explosiva:'Blast Rune',deteccao:'Sentinel Rune',enfraquecimento:'Sapping Rune',restauracao:'Mending Rune'}[type],icone:T.id,
  desc:RUNE_DESC[type]+' Pode ser gravada no chão, em paredes, objetos e estruturas; tem resistência própria e pode ser destruída por ataques ou dissipada.',runeType:type,area:T.R,custo:type==='deteccao'?8:12,recarga:2.5,
  vfx:'Runa luminosa que surge traço a traço, com anel de influência',sfx:'Batida cristalina',ambiente:`Raio ${T.R}; ativa por ${type==='explosiva'||type==='aprisionamento'?'proximidade':'presença na área'}`,evolucao:'Mais runas simultâneas (1 + 1 a cada 2 níveis), duração, raio e potência.'});
Object.assign(ABILITY_DEFS,{
  mira_circulo:Object.assign({},SP_BASE,{id:'mira_circulo',nome:'Círculo Mágico',nomeEn:'Sigil Circle',icone:'mira_circulo',sub:'Círculos',ativacao:'selecaoArea',alvo:'circulo',alcance:220,area:120,intensidade:{fonte:'dominio'},custo:10,recarga:1,preparo:0.3,recuperacao:0.2,anim:'weave',
    desc:'Conecta as runas próximas do ponto escolhido (mínimo 3) num círculo mágico: a região delimitada vira a área de efeito de todas elas, ampliada, e cada runa ganha potência. Usar sobre um círculo existente o liga ou desliga. Com Shift, apaga a runa mais próxima do ponto.',
    vfx:'Círculos concêntricos, linhas geométricas entre as runas e inscrições luminosas',sfx:'Acorde grave',cancelaEm:['dano','estado','derrota'],compat:['*'],ambiente:'Mostra os efeitos ativos do círculo',evolucao:'Mais runas por círculo (3 + nível), área e potência somada.'}),
  mira_percepcao:Object.assign({},SP_BASE,{id:'mira_percepcao',nome:'Percepção Mágica',nomeEn:'Witchsight',icone:'mira_percepcao',sub:'Percepção',ativacao:'alternancia',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:2,custoPorSeg:0.6,recarga:0.3,preparo:0,recuperacao:0,anim:null,canais:[],moveMul:1,
    desc:'Z liga e desliga uma visão mágica: o ambiente escurece levemente e ficam destacados runas (com conjurador e tempo), círculos, encantamentos, maldições e outros estados mágicos, objetos energizados, usuários de magia, resíduos de feitiços, áreas de influência e os elementos místicos das ruínas.',
    vfx:'Tons arroxeados e contornos luminosos',sfx:'Zumbido baixo',cancelaEm:['derrota','energia'],compat:['*'],ambiente:'Não revela nada que não seja mágico',evolucao:'Consumo menor.'}),
  mira_ritual:Object.assign({},SP_BASE,{id:'mira_ritual',nome:'Ritual',nomeEn:'Rite',icone:'mira_ritual',sub:'Rituais',ativacao:'toque',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:0,recarga:1,preparo:0,recuperacao:0,anim:null,canais:[],
    desc:'Dentro de um círculo mágico ativo nas Ruínas Antigas, abre a escolha do ritual (Proteção, Restauração ou Purificação). A Mira concentra energia por alguns segundos, com gestos e as runas acendendo uma a uma; andar ou levar dano interrompe. Na plataforma circular o ritual fica mais forte.',
    vfx:'Energia convergindo das runas para o centro, inscrições ascendentes',sfx:'Coral grave crescente',cancelaEm:['derrota'],compat:[],ambiente:'Somente nas Ruínas Antigas; exige círculo com 3+ runas',evolucao:'Efeitos mais fortes e duradouros (+8% por nível).'}),
  mira_ritual_foco:Object.assign({},SP_BASE,{id:'mira_ritual_foco',nome:'Concentração do ritual',icone:'mira_ritual',sub:'Rituais',ativacao:'toque',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:20,recarga:4,preparo:3.6,recuperacao:0.4,anim:'ritual',moveMul:0,canais:['maos','concentracao'],
    desc:'Fase de concentração do ritual escolhido.',cancelaEm:['dano','estado','esquiva','derrota'],compat:[],vfx:'',sfx:'',ambiente:'',evolucao:''}),
});
MIRA_POSES.ritual=function(ch,i,S,C,cf,cr,shZ,L){const w=ch.time*2.2+(i>0?0:Math.PI);return V3(C.x+cf.x*4+cr.x*i*(5.5+Math.cos(w)*0.8),C.y+cf.y*4+cr.y*i*(5.5+Math.cos(w)*0.8),shZ+5+Math.sin(w)*1.2);};
const runesOf=m=>m.runes;
for(const[type,T]of Object.entries(RUNE_TYPES))ABILITY_BEHAVIORS[T.id]={execute(m,r){runesOf(m).place(type,r.target.x,r.target.y);m.gainXp(T.id,3);}};
// Shift + Runa Explosiva: detona todas as runas explosivas da Mira
const _press12b=AbilityManager.prototype.pressId;AbilityManager.prototype.pressId=function(id,byKey){if(id==='mira_runa_explosiva'&&this.runes&&this.o===this.g.player&&this.g.input.isDown('run')){const L=this.runes.list.filter(r=>r.type==='explosiva');
    if(!L.length){this.fail(this.def(id),'nenhuma runa explosiva gravada');return;}for(const r of L)this.runes.detonate(r);this.note(`Comando: ${L.length} runa(s) explosiva(s) detonada(s)`);return;}return _press12b.call(this,id,byKey);};
const ruinsCore=g=>{const A=g.world.atmos&&g.world.atmos.find(a=>a.kind==='ruins');return A?A.core:null;};
const ritualSite=g=>(g.world.regions||[]).find(r=>r.kind==='platform');
const RITUALS={
  protecao:{nome:'Proteção',desc:'área protegida temporária',run(m,C,k){const RN=runesOf(m),dur=(35+5*(m.lv('mira_ritual')-1))*k;RN.zones.push({kind:'protecao',nome:'Proteção',poly:C.poly.map(p=>({x:p.x,y:p.y})),cx:C.cx,cy:C.cy,R:C.R,t:0,dur});
    m.note(`Ritual de Proteção: região protegida por ${dur.toFixed(0)} s`);}},
  restauracao:{nome:'Restauração',desc:'restaura objetos danificados no círculo',run(m,C,k){const g=m.g,b={x:C.cx-C.R,y:C.cy-C.R,w:C.R*2,h:C.R*2};let n=0;try{n=g.objects.restoreRegion(b)||0;}catch(e){}
    for(const o of g.world.colHash.query(b,[]).concat(g.physics.bodies)){const P=o instanceof PhysicsBody?o:o.props;if(P&&P.integrity!=null&&o.state!=='destruido'&&pointInPoly(o.x,o.y,C.poly)){P.integrity=P.integrityMax||P.integrity;}}
    m.note(`Ritual de Restauração: objetos do círculo restaurados${typeof n==='number'&&n?` (${n})`:''}`);}},
  purificacao:{nome:'Purificação',desc:'remove efeitos mágicos negativos na região',run(m,C,k){const g=m.g,P=4*k;let n=0;for(const a of g.combat.allActors()){if(!a.combat||!pointInPoly(a.x,a.y,C.poly))continue;
      for(const[key,s]of[...a.combat.status.list]){const D=STATUS_DEFS[key];if(D&&D.neg&&D.magic&&isAlly(m.o,a)&&(s.power||1)<=P){a.combat.status.remove(key);n++;}}if(a.npc&&a.emotion){a.emotion.stress=0;}}
    runesOf(m).residues=runesOf(m).residues.filter(q=>!pointInPoly(q.x,q.y,C.poly));m.note(`Ritual de Purificação: ${n} efeito(s) negativo(s) removido(s)`);}},
};
Object.assign(ABILITY_BEHAVIORS,{
  mira_circulo:{execute(m,r){const RN=runesOf(m),p=r.target,g=m.g;
    if(g.input.isDown('run')){let best=null,bd=24;for(const x of RN.list){const q=RN.pos(x),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=x;}}if(best)RN.remove(best,'apagada pela Mira');else m.fail(r.def,'nenhuma runa perto do ponto');return;}
    const C0=RN.circleAt(p.x,p.y);if(C0){C0.on=!C0.on;m.note(`Círculo mágico ${C0.on?'ativado':'desativado'} (${RN.effects(C0)})`);return;}
    const C=RN.formCircle(p.x,p.y);if(!C){m.fail(r.def,'são necessárias 3 runas próximas');return;}g.combat.sfx.play('charm',{x:C.cx,y:C.cy},0.8);m.note(`Círculo mágico formado com ${C.runes.length} runas: ${RN.effects(C)}`);m.emit('circulo:formado',{C});m.gainXp('mira_circulo',4);}},
  mira_percepcao:{start(m){runesOf(m).perception=true;m.note('Percepção mágica ativada');},end(m){runesOf(m).perception=false;}},
  mira_ritual:{execute(m,r){const RN=runesOf(m),g=m.g,o=m.o,core=ruinsCore(g),C=RN.circleAt(o.x,o.y)||RN.circles.find(C=>Math.hypot(C.cx-o.x,C.cy-o.y)<C.R+30);
    if(!C||!C.on){m.fail(r.def,'é preciso estar num círculo mágico ativo');return;}if(!core||!inRect(core,C.cx,C.cy)){m.fail(r.def,'rituais só podem ser feitos nas Ruínas Antigas');return;}
    const site=ritualSite(g),onSite=!!(site&&Math.hypot(C.cx-(site.x+site.w/2),C.cy-(site.y+site.h/2))<site.w/2+10);
    CtxMenu.open(g,'Ritual',[`Círculo com ${C.runes.length} runas: ${RN.effects(C)}`,onSite?'Plataforma ritual: efeito ampliado':'Fora da plataforma ritual'],
      Object.entries(RITUALS).map(([k,R])=>({label:`${R.nome} — ${R.desc}`,fn:()=>{m.pendingRitual={k,C,onSite};const run=m.start(m.def('mira_ritual_foco'),{target:{x:C.cx,y:C.cy}});if(run){run.ritual=k;run.circle=C;run.onSite=onSite;run.x0=o.x;run.y0=o.y;C.ritual=k;m.note(`Ritual de ${R.nome}: concentrando energia...`);}}})),C?{x:C.cx,y:C.cy}:null);}},
  mira_ritual_foco:{prepTick(m,r){const o=m.o,I=m.g.input,mv=o===m.g.player&&['moveUp','moveDown','moveLeft','moveRight'].some(k=>I.isDown(k));if(mv||Math.hypot(o.x-r.x0,o.y-r.y0)>8){m.cancel(r,'ritual interrompido (movimento)');m.note('Ritual interrompido');if(r.circle)r.circle.ritual=null;return;}
      if(!r.circle||!r.circle.on||!runesOf(m).circles.includes(r.circle)){m.cancel(r,'círculo desfeito');if(r.circle)r.circle.ritual=null;}},
    execute(m,r){const C=r.circle,R=RITUALS[r.ritual];if(!C||!R)return;const k=(r.onSite?1.5:1)*(1+0.08*(m.lv('mira_ritual')-1));R.run(m,C,k);C.ritual=null;
      m.g.combat.fx.burst('cBurst',C.cx,C.cy,8,{scale:C.R/40});m.g.camera.addTrauma(0.15);m.emit('ritual:concluido',{k:r.ritual});m.gainXp('mira_ritual',6);}},
});

// 8L.5 Desenho: runas surgindo, círculos, zonas de ritual, concentração e percepção mágica
function drawRuneGlyph(c,x,y,s,T,t,u){c.strokeStyle=`rgba(${T.col},${0.85*u})`;c.lineWidth=0.7;c.beginPath();c.arc(x,y,s*1.6,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,u*1.4));c.stroke();drawGlyph(c,x,y,s*u,0,T.seed);drawGlyph(c,x,y,s*0.55*u,Math.PI/4,T.seed+3);}
function drawRunes(c,g,t,lw,v){const M=g.abilities,RN=M&&M.runes;if(!RN)return;c.save();c.globalCompositeOperation='lighter';
  for(const Z of RN.zones){const k=Math.min(1,(Z.dur-Z.t)/1.5),pl=0.5+0.5*Math.sin(t*2);c.fillStyle=`rgba(255,170,200,${(0.05+0.03*pl)*k})`;c.beginPath();Z.poly.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();
    c.strokeStyle=`rgba(255,190,215,${0.5*k})`;c.lineWidth=lw*1.6;c.stroke();for(const p of Z.poly){c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x,p.y-26);c.stroke();}}
  for(const C of RN.circles){const a=C.on?1:0.35,pl=0.5+0.5*Math.sin(t*1.5);c.strokeStyle=`rgba(255,110,140,${0.55*a})`;c.lineWidth=lw*1.3;c.beginPath();C.poly.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.stroke();
    c.fillStyle=`rgba(255,60,100,${0.05*a+0.03*pl*a})`;c.fill();ell(c,C.cx,C.cy,C.R*0.55,C.R*0.33);c.stroke();ell(c,C.cx,C.cy,C.R*0.35,C.R*0.21);c.stroke();
    c.lineWidth=0.5;for(let i=0;i<C.runes.length;i++)for(let j=i+1;j<C.runes.length;j++){const p=RN.pos(C.runes[i]),q=RN.pos(C.runes[j]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();}
    for(let j=0;j<12;j++){const an=j*TAU/12+t*0.2;drawGlyph(c,C.cx+Math.cos(an)*C.R*0.45,C.cy+Math.sin(an)*C.R*0.27,1.4,an,j);}
    if(C.ritual){const run=M.runs.find(r=>r.id==='mira_ritual_foco'),u=run?clamp(run.t/run.def.preparo,0,1):0;for(let i=0;i<C.runes.length;i++){const p=RN.pos(C.runes[i]),lit=u*C.runes.length>i;if(!lit)continue;
        c.strokeStyle=`rgba(255,200,220,${0.7})`;c.lineWidth=1.2;c.beginPath();c.moveTo(p.x,p.y-2);c.quadraticCurveTo((p.x+C.cx)/2,(p.y+C.cy)/2-20,C.cx,C.cy-10-u*12);c.stroke();}
      fxConverge(g.combat.fx,C.cx,C.cy,12+u*10,C.R*0.6,1,['255,90,120','255,200,220'],{dur:0.5,dz:10});c.globalAlpha=0.6*u;const s=10+u*16;c.drawImage(glowSprite('255,90,120'),C.cx-s,C.cy-10-u*12-s,s*2,s*2);c.globalAlpha=1;}}
  for(const r of RN.list){const p=RN.pos(r),T=r.T,u=Math.min(1,r.t/0.6),k=Math.min(1,(r.dur-r.t)/1.5),off=!r.on||(r.circle&&!r.circle.on),y=p.y-p.z;
    c.globalAlpha=(off?0.35:1)*k;if(!r.circle&&r.type!=='deteccao'){c.strokeStyle=`rgba(${T.col},${0.25+0.1*Math.sin(t*3+r.x)})`;c.lineWidth=lw;c.setLineDash([3*lw,3*lw]);ell(c,p.x,p.y,r.R,r.R*0.6);c.stroke();c.setLineDash([]);}
    if(r.type==='deteccao'&&!off){const sw=(t*1.4+r.x)%1;c.strokeStyle=`rgba(${T.col},${0.3*(1-sw)})`;c.lineWidth=lw;ell(c,p.x,p.y,r.R*sw,r.R*sw*0.6);c.stroke();}
    drawRuneGlyph(c,p.x,y,3.2,T,t,u);if(r.arm>0&&(r.type==='explosiva'||r.type==='aprisionamento')){c.strokeStyle=`rgba(${T.col},.6)`;c.beginPath();c.arc(p.x,y,6,0,TAU*(1-r.arm/0.7));c.stroke();}
    if(r.hp<r.hpMax){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(p.x-4,y+5,8,1);c.fillStyle=`rgba(${T.col},.9)`;c.fillRect(p.x-4,y+5,8*r.hp/r.hpMax,1);}c.globalAlpha=1;}
  for(const f of RN.fade){const u=f.t/0.8;c.strokeStyle=`rgba(${f.col},${0.7*(1-u)})`;c.lineWidth=0.8;const R=f.grow?4+u*10:6+u*12;ell(c,f.x,f.y-f.z,R,R*0.6);c.stroke();}
  for(const a of g.combat.allActors())if(a._detectT>0){a._detectT-=1/60;c.strokeStyle=`rgba(140,220,255,${Math.min(0.8,a._detectT)})`;c.lineWidth=lw*1.2;ell(c,a.x,a.y-(a.z||0)-14,(a.radius||6)+5,18);c.stroke();}
  // percepção mágica
  if(RN.perception){c.globalCompositeOperation='source-over';c.fillStyle='rgba(30,0,50,.22)';c.fillRect(v.x,v.y,v.w,v.h);c.globalCompositeOperation='lighter';c.font='4px system-ui';c.textAlign='center';
    const lab=(x,y,s,col)=>{c.fillStyle=`rgba(${col},.95)`;c.fillText(s,x,y);};
    for(const r of RN.list){const p=RN.pos(r);lab(p.x,p.y-p.z-8,`${r.T.nome} · ${r.casterName} · ${Math.max(0,r.dur-r.t).toFixed(0)}s`,r.T.col);c.strokeStyle=`rgba(${r.T.col},.5)`;c.lineWidth=lw;ell(c,p.x,p.y,r.R,r.R*0.6);c.stroke();}
    for(const C of RN.circles)lab(C.cx,C.cy-C.R*0.6-4,`Círculo ${C.on?'ativo':'inativo'}: ${RN.effects(C)}`,'255,150,180');
    for(const a of g.combat.allActors()){if(!inRect(expand(v,30),a.x,a.y))continue;const ms=magicStatuses(a),T=ENEMY_TYPES[a.typeKey],mage=T&&T.magic||a===M.o;if(!ms.length&&!mage)continue;
      c.strokeStyle=mage?'rgba(150,255,210,.7)':'rgba(255,120,170,.8)';c.lineWidth=lw*1.4;ell(c,a.x,a.y-(a.z||0)-14,(a.radius||6)+4,19);c.stroke();
      if(ms.length)lab(a.x,a.y-(a.z||0)-44,ms.map(([k])=>STATUS_DEFS[k].label).join(' · '),'255,170,200');else if(a!==M.o)lab(a.x,a.y-(a.z||0)-44,'usuário de magia','150,255,210');}
    if(M.sorc){for(const E of M.sorc.ench.values()){const b=E.e._lifted||E.e;lab(b.x,b.y-(b.z||0)-18,E.kind==='caos'?'Encantamento de caos':'Encantamento protetor','255,120,150');}for(const S of M.sorc.seals){const x=S.e?S.e.x:S.x,y=S.e?S.e.y:S.y;lab(x,y-22,'Selo mágico','255,150,190');}}
    if(M.tk)for(const T2 of M.tk.thrown)if(T2.energized){const e=T2.e;c.drawImage(glowSprite('255,70,90'),e.x-9,e.y-(e.z||0)-12,18,18);}
    for(const z of g.combat.zones){if(!inRect(expand(v,z.r),z.x,z.y))continue;c.strokeStyle='rgba(255,120,150,.6)';c.lineWidth=lw;ell(c,z.x,z.y,z.r,z.r*0.6);c.stroke();}
    for(const q of RN.residues){const k=1-q.t/30;c.strokeStyle=`rgba(${q.col},${0.5*k})`;c.lineWidth=0.5;drawGlyph(c,q.x,q.y-3,2.2,q.t*0.3,(q.x|0)%7);}
    const A=g.world.atmos&&g.world.atmos.find(a=>a.kind==='ruins');if(A&&inRect(expand(v,200),A.cx,A.cy)){for(const e of g.world.colHash.query(A,[])){if(e.kind!=='obelisk'&&!(e.name&&/runa|Coluna/.test(e.name)))continue;
        const C=e.collider,x=C.type==='rect'?C.x+C.w/2:C.x,y=C.type==='rect'?C.y+C.h/2:C.y,h=(e.h||20);c.globalAlpha=0.5+0.3*Math.sin(t*2+x);c.drawImage(glowSprite('190,120,255'),x-8,y-h-8,16,16);c.globalAlpha=1;c.strokeStyle='rgba(200,140,255,.8)';c.lineWidth=0.6;drawGlyph(c,x,y-h*0.6,2,t*0.4,(x|0)%9);}
      const S=ritualSite(g);if(S){const cx=S.x+S.w/2,cy=S.y+S.h/2;c.strokeStyle=`rgba(200,140,255,${0.5+0.2*Math.sin(t*1.3)})`;c.lineWidth=lw*1.6;ell(c,cx,cy,S.w/2,S.w/2*0.6);c.stroke();lab(cx,cy-S.w*0.3-6,'Plataforma ritual','200,160,255');}}}
  c.restore();}
const _abDraw12b=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw12b.call(this,c,g,v,cam,t);drawRunes(c,g,t,1/cam.zoom,v);};

// 8L.6 Ícones, conjunto "Runas e rituais", tecla Z e painel de testes
Object.assign(ICON_COLORS,{mira_circulo:'#ff7a96',mira_percepcao:'#c89bff',mira_ritual:'#ffb8cc'});
for(const[type,T]of Object.entries(RUNE_TYPES)){ICON_COLORS[T.id]=`rgb(${T.col})`;ICON_DRAW[T.id]=tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.34,0,TAU);c.stroke();c.lineWidth=s*0.06;drawGlyph(c,s*0.5,s*0.5,s*0.22,0,T.seed);});}
Object.assign(ICON_DRAW,{
  mira_circulo:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.38,0,TAU);c.stroke();c.beginPath();for(let k=0;k<5;k++){const a=-Math.PI/2+k*TAU*2/5;c.lineTo(s*0.5+Math.cos(a)*s*0.38,s*0.5+Math.sin(a)*s*0.38);}c.closePath();c.stroke();}),
  mira_percepcao:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.5,s*0.36,s*0.2,0,0,TAU);c.stroke();c.beginPath();c.arc(s*0.5,s*0.5,s*0.1,0,TAU);c.fill();}),
  mira_ritual:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.72,s*0.36,s*0.14,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.68);c.lineTo(s*0.5,s*0.2);c.stroke();c.beginPath();c.arc(s*0.5,s*0.2,s*0.08,0,TAU);c.fill();}),
});
const RITE_IDS=RUNE_IDS.concat(['mira_circulo','mira_ritual','mira_percepcao']);
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(RITE_IDS,['mira_ritual_foco']);A.sets[7]=RITE_IDS.slice();}
CHARACTER_DEFS.mira.runes=true;
function initTraining12(g){const $=id=>document.getElementById(id);if(!$('btnRunesDel'))return;
  $('btnRunesDel').onclick=()=>{const RN=g.abilities&&g.abilities.runes;if(RN)RN.clear();g.hud.toast('Runas removidas','Runas, círculos e zonas de ritual apagados.');};
  $('btnSpellsDel').onclick=()=>{let n=0;for(const a of g.combat.allActors())for(const[k]of magicStatuses(a)){a.combat.status.remove(k);n++;}const S=g.abilities&&g.abilities.sorc;if(S)S.clear();g.hud.toast('Feitiços dissipados',`${n} estado(s) mágico(s) e encantamentos removidos.`);};
  $('btnCircleTest').onclick=()=>{const M=g.abilities,RN=M&&M.runes;if(!RN){g.hud.toast('Círculo de teste','Disponível para a Mira.');return;}const p=g.player;['protecao','restauracao','deteccao','enfraquecimento'].forEach((t,k)=>{const a=k*TAU/4+0.4;RN.place(t,p.x+Math.cos(a)*40,p.y+Math.sin(a)*40*0.8);});
    const C=RN.formCircle(p.x,p.y);g.hud.toast('Círculo de teste',C?`Círculo com ${C.runes.length} runas: ${RN.effects(C)}`:'Não foi possível formar o círculo.');};
  $('rngRestore').oninput=e=>{const RN=g.abilities&&g.abilities.runes;if(RN)RN.restoreMul=+e.target.value;$('lblRestore').textContent=`×${(+e.target.value).toFixed(1)}`;};}
window.initTraining12=initTraining12;
