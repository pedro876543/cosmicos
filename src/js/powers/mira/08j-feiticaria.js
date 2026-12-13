/* ---------- 8J. FEITIÇARIA E ENCANTAMENTOS (ETAPA 12A) ----------
   Sistema reutilizável de feitiços sobre o motor de habilidades: tempo de conjuração com gestos e símbolos, duração, intensidade,
   resistência do alvo (resMagica, massa), consumo, interrupção, efeitos temporários e dissipação. Cada efeito mágico guarda o
   conjurador e a potência, usados pela Dissipação, Purificação e Anulação. Inclui um inimigo de teste usuário de magia (Feiticeiro). */

// 8J.1 Dano mágico, estados mágicos e potência dos efeitos
DAMAGE_TYPES.magico.impl=true;
Object.assign(STATUS_DEFS,{
  aprisionado:{label:'Aprisionado',icon:'⛓',color:'#ff5a7a',blocks:{move:true,dodge:true},stack:'max',cancelOn:['derrotado'],magic:true,neg:true},
  amaldicoado:{label:'Amaldiçoado',icon:'☍',color:'#c0304a',stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
  encantado:{label:'Encantamento protetor',icon:'✠',color:'#ffb0c0',dmgTakenMul:0.65,stack:'refresh',cancelOn:['derrotado'],magic:true},
  selado:{label:'Selado',icon:'⊗',color:'#ff8ab0',blocks:{act:true},stack:'max',cancelOn:['derrotado'],magic:true,neg:true},
  resguardoArcano:{label:'Resguardo arcano',icon:'◇',color:'#7ae8c0',dmgTakenMul:0.55,stack:'refresh',cancelOn:['derrotado'],magic:true},
});
for(const k of['azar','contido','resguardado'])if(STATUS_DEFS[k]){STATUS_DEFS[k].magic=true;if(k!=='resguardado')STATUS_DEFS[k].neg=true;}
const CURSE_TIERS=[
  [{key:'velocidade',mul:0.75}],
  [{key:'velocidade',mul:0.7},{key:'forca',mul:0.75},{key:'precisao',add:-0.2}],
  [{key:'velocidade',mul:0.6},{key:'forca',mul:0.65},{key:'precisao',add:-0.3},{key:'resFisica',add:-0.15},{key:'resMagica',add:-0.2},{key:'hpRegen',mul:0}],
];
const CURSE_LABEL={velocidade:'velocidade',forca:'força',precisao:'precisão',resFisica:'resistência física',resMagica:'resistência mágica',hpRegen:'regeneração'};
// potência de um efeito mágico (domínio de quem conjurou); a Dissipação e a Anulação comparam com a própria potência
const spellPower=(M,id)=>1+0.5*((M?M.lv(id):1)-1);
const _onSt12a=Combatant.prototype.onStatus;Combatant.prototype.onStatus=function(key,on,s){_onSt12a.call(this,key,on,s);const A=this.attrs;
  if(key==='amaldicoado'){if(!on)for(let i=0;i<6;i++)A.removeMod('maldicao'+i);}
  if(key==='encantado'){if(on){A.addMod({id:'encanto_rf',key:'resFisica',add:0.15,dur:s.dur+0.1});A.addMod({id:'encanto_rm',key:'resMagica',add:0.2,dur:s.dur+0.1});}else{A.removeMod('encanto_rf');A.removeMod('encanto_rm');}}
  if(!on&&STATUS_DEFS[key]&&STATUS_DEFS[key].magic&&this.g&&this.g.combat&&this.alive&&s.t<s.dur-0.05)this.g.combat.fx.burst('cWisps',this.o.x,this.o.y,14,{scale:0.5});};
function magicStatuses(a){const out=[];if(!a.combat)return out;for(const[k,s]of a.combat.status.list){const D=STATUS_DEFS[k];if(D&&D.magic)out.push([k,s]);}return out;}

// 8J.2 Estado dos encantamentos de objetos, selos e zonas seladas
class Sorcery{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.ench=new Map();this.seals=[];this.fade=[];}
  enchOf(e){if(!e)return null;return this.ench.get(e)||(e._proxyOf&&this.ench.get(e._proxyOf))||(e._lifted&&this.ench.get(e._lifted))||null;}
  key(e){return e._proxyOf||e;}
  enchant(e,kind,o){const k=this.key(e),cur=this.ench.get(k);const E=Object.assign({e:k,kind,t:0,dur:12,power:1,charges:0,src:this.o},o);this.ench.set(k,E);return E;}
  unenchant(e,why){const k=this.key(e),E=this.ench.get(k);if(!E)return;this.ench.delete(k);const b=k._lifted||k;this.fade.push({x:b.x,y:b.y,z:(b.z||0)+6,t:0,col:E.kind==='caos'?'255,70,95':'255,180,200'});
    if(why)this.M.note(`${E.kind==='caos'?'Encantamento de caos':'Encantamento protetor'} desfeito: ${why}`);}
  seal(kind,o){const S=Object.assign({kind,t:0,dur:10,power:1,src:this.o},o);if(S.e)this.seals=this.seals.filter(x=>x.e!==S.e);this.seals.push(S);if(S.e)S.e.sealT=S.dur;return S;}
  unseal(S,why){this.seals=this.seals.filter(x=>x!==S);if(S.e)S.e.sealT=0;this.fade.push({x:S.e?S.e.x:S.x,y:S.e?S.e.y:S.y,z:8,t:0,col:'255,140,180'});if(why)this.M.note(`Selo desfeito: ${why}`);}
  sealOf(e){return this.seals.find(S=>S.e&&(S.e===e||S.e===e._proxyOf))||null;}
  update(dt){const g=this.g,cs=g.combat;
    for(const E of[...this.ench.values()]){E.t+=dt;if(E.t>=E.dur){this.unenchant(E.e,'tempo esgotado');continue;}const b=E.e._lifted||E.e;
      if(E.kind==='caos'&&b instanceof PhysicsBody){const sp=Math.hypot(b.vx||0,b.vy||0);if(E.prev>170&&sp<E.prev*0.45&&E.charges>0){E.charges--;const pw=E.power*this.M.power();
          Mech.explosion(g,this.o,b.x,b.y,24+6*E.power,9*pw,{exclude:[this.o,b],type:'energetico',force:220,fx:'cBurstSmall',label:'Objeto encantado'});this.M.note(`Objeto encantado liberou energia (${E.charges} restante${E.charges===1?'':'s'})`);if(E.charges<=0)this.unenchant(E.e,'energia liberada');}E.prev=sp;}}
    if(this.M.tk)for(const T of this.M.tk.thrown){if(!T.energized&&this.enchOf(T.e)&&this.enchOf(T.e).kind==='caos'){T.energized=true;this.M.note('Arremesso mágico: objeto encantado energizado');this.M.emit('combo:arremessoMagico',{});}}
    for(const S of this.seals.slice()){S.t+=dt;if(S.e)S.e.sealT=S.dur-S.t;if(S.t>=S.dur){this.unseal(S,null);continue;}
      if(S.kind==='obj'){const b=S.e._lifted||S.e;if(b instanceof PhysicsBody){b.vx=b.vy=0;if(b.z>0.5)b.vz=Math.min(b.vz,0);}}
      if(S.kind==='zona')for(const a of cs.allActors()){if(!a.combat||!a.combat.alive||a.combat.team===this.o.combat.team||a.npc&&!a.enemy)continue;const d=Math.hypot(a.x-S.x,a.y-S.y);if(d<S.R+a.radius){const n=norm(a.x-S.x,a.y-S.y);a.x=S.x+n.x*(S.R+a.radius+0.5);a.y=S.y+n.y*(S.R+a.radius+0.5);if(a.kv){a.kv.x+=n.x*60;a.kv.y+=n.y*60;}}}}
    for(const f of this.fade)f.t+=dt;this.fade=this.fade.filter(f=>f.t<0.8);}
  clear(){for(const E of[...this.ench.values()])this.unenchant(E.e,null);for(const S of this.seals.slice())this.unseal(S,null);this.fade.length=0;}
  // Dissipação: remove efeitos mágicos de potência até P; os mais fortes perdem metade do tempo restante
  dispel(x,y,R,P,opt={}){const g=this.g,cs=g.combat,res={removed:0,weakened:0};
    const hit=(s,remove,label)=>{if((s.power||1)<=P){remove();res.removed++;}else{if(s.dur!==Infinity){const left=s.dur-s.t;s.dur=s.t+left*0.5;}res.weakened++;}};
    for(const a of cs.allActors()){if(Math.hypot(a.x-x,a.y-y)>R+(a.radius||6))continue;if(opt.only&&!opt.only(a))continue;for(const[k,s]of magicStatuses(a)){if(a===this.o&&s.source===this.o&&opt.keepOwn)continue;hit(s,()=>a.combat.status.remove(k));}}
    for(const E of[...this.ench.values()]){const b=E.e._lifted||E.e;if(Math.hypot(b.x-x,b.y-y)>R+8)continue;hit({power:E.power,dur:E.dur,t:E.t,set dur2(v){}},()=>this.unenchant(E.e,'dissipado'));if((E.power||1)>P){E.t+= (E.dur-E.t)*0.5;}}
    for(const S of this.seals.slice()){const sx=S.e?S.e.x:S.x,sy=S.e?S.e.y:S.y;if(Math.hypot(sx-x,sy-y)>R+8)continue;if((S.power||1)<=P){this.unseal(S,'dissipado');res.removed++;}else{S.t+=(S.dur-S.t)*0.5;res.weakened++;}}
    for(const p of cs.projectiles.list){if(p.dead||p.dtype!=='magico'||Math.hypot(p.x-x,p.y-y)>R)continue;cs.projectiles.end(p,'fizzle');res.removed++;}
    return res;}
}

// 8J.3 Inimigo de teste usuário de magia: conjura projéteis arcanos (interrompíveis) e se protege com um resguardo arcano
PROJECTILE_TYPES.arcano=Object.assign({},PROJECTILE_TYPES.hostil,{label:'Projétil arcano',dtype:'magico',speed:205,damage:10,magic:true});
ENEMY_TYPES.sorcerer=Object.assign({},ENEMY_TYPES.shooter,{label:'Feiticeiro',short:'Usuário de magia',hp:60,magic:2,
  attrs:{resMagica:0.3,resCosmica:0.1,concentracao:0.3,precisao:0.75},
  attack:{name:'Projétil arcano',kind:'ranged',windup:0.85,recover:0.4,cd:1.6,proj:'arcano',alt:{proj:'arcano',chance:0}},
  look:r=>{const L=ENEMY_TYPES.shooter.look(r);L.accessory='visor';L.accColor='#7affc8';Object.assign(L.outfit,{shirt:'#2f8a70',shirtDark:'#1d5a48',coat:'#1e2a2a',coatDark:'#121a1a',armUpper:'#1e2a2a',armLower:'#1e2a2a'});return L;}});
const _enUpd12a=Enemy.prototype.update;Enemy.prototype.update=function(...A){const r=_enUpd12a.apply(this,A);const T=ENEMY_TYPES[this.typeKey]||this.type;
  if(T&&T.magic&&this.combat&&this.combat.alive&&this.target){this._wardCd=(this._wardCd??3)-(A[0]||0);if(this._wardCd<=0&&!this.combat.status.has('selado')){this._wardCd=12;const s=this.combat.status.add('resguardoArcano',{dur:6,source:this});if(s){s.power=T.magic;this.game.combat.fx.burst('cOrbStage',this.x,this.y,14,{scale:0.8});}}}return r;};

// 8J.4 Portões e objetos selados; objetos encantados resistem mais
const _gateOpen12a=Gate.prototype.setOpen;Gate.prototype.setOpen=function(v,force){if(!force&&this.sealT>0)return'O portão está selado por magia.';return _gateOpen12a.call(this,v,force);};
const _dmgAp12a=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){const P=this.cs.g.player,S=P&&P.abilities&&P.abilities.sorc;
  if(S&&t&&!t.combat&&h&&h.amount>0){const E=S.enchOf(t);if(E)h=Object.assign({},h,{amount:h.amount*(E.kind==='protetor'?0.35:0.5),objForce:h.objForce});}return _dmgAp12a.call(this,t,h);};
const _abUpd12a=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd12a.call(this,dt);if(this.sorc)this.sorc.update(dt);};
// alvo "qualquer": personagem sob o cursor (inclusive a própria Mira), senão objeto ou portão
const _pick12a=Targeting.pick;Targeting.pick=function(g,x,y,mode){if(mode!=='qualquer')return _pick12a.call(this,g,x,y,mode);let best=null,bd=14;
  for(const a of g.combat.allActors()){if(!a.combat||!a.combat.alive)continue;const d=Math.hypot(a.x-x,a.y-(a.z||0)-14-y);if(d<bd){bd=d;best=a;}}if(best)return best;const o=g.selection.at(x,y);return o||null;};
TARGET_MODES.qualquer='Personagem, objeto ou portão sob o cursor';
// a Telecinese não consegue mover objetos selados
const _tkCan12a=Telekinesis.prototype.can;Telekinesis.prototype.can=function(e,o2){const S=this.M.sorc;if(S&&e&&S.sealOf(e))return'objeto selado por magia';return _tkCan12a.call(this,e,o2);};

// 8J.5 Feitiços (dados)
const SP_BASE=Object.assign({},MIRA_BASE,{categoria:'extraordinaria',dominio:{max:7},canais:['maos'],maos:'ambas',anim:'weave',moveMul:0.7,
  origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'inspirada no tipo de feitiçaria e encantamentos de feiticeiras de quadrinhos, filmes e séries; mecânicas, nomes e visuais criados para o jogo'}});
const SP_IDS=['mira_aprisionar','mira_maldicao','mira_protecao','mira_encantar','mira_dissipar','mira_selar','mira_purificar','mira_anular'];
Object.assign(ABILITY_DEFS,{
  mira_aprisionar:Object.assign({},SP_BASE,{id:'mira_aprisionar',nome:'Aprisionamento Mágico',nomeEn:'Crimson Shackles',icone:'mira_aprisionar',sub:'Feitiços',
    desc:'Correntes e símbolos escarlates prendem o alvo ao chão. Diferente da Imobilização telecinética, o feitiço se mantém sozinho pela duração, sem exigir controle. Alvos pesados ou com resistência mágica se soltam antes.',
    ativacao:'selecaoAlvo',alvo:'inimigo',alcance:180,intensidade:{fonte:'dominio'},custo:16,recarga:6,preparo:0.45,recuperacao:0.2,
    vfx:'Três âncoras rúnicas no chão, correntes até a cintura e anel de símbolos girando',sfx:'Tilintar de correntes mágicas',cancelaEm:['dano','estado','esquiva','derrota'],compat:['*'],
    ambiente:'Prende ao chão (bloqueia movimento e esquiva); o alvo ainda pode atacar ao redor',evolucao:'Duração +0,5 s por nível (base 4 s); potência maior resiste à Dissipação.'}),
  mira_maldicao:Object.assign({},SP_BASE,{id:'mira_maldicao',nome:'Maldição Escarlate',nomeEn:'Crimson Curse',icone:'mira_maldicao',sub:'Maldições',
    desc:'Carregue para escolher a intensidade e solte sobre o alvo sob o cursor. Intensidade 1: velocidade. Intensidade 2: velocidade, força e precisão. Intensidade 3: também resistências e regeneração.',
    ativacao:'carregamento',carga:1.4,alvo:'inimigo',alcance:190,intensidade:{fonte:'carga',min:1,max:3,niveis:3},custo:10,recarga:5,preparo:0,recuperacao:0.25,anim:'curse',canais:['maos'],
    vfx:'Névoa escura sobre a cabeça e glifo descendente, mais intenso a cada nível de carga',sfx:'Sussurro grave',cancelaEm:['estado','esquiva','derrota'],compat:['*'],
    ambiente:'Afeta atores; o alvo mostra os atributos reduzidos no Grimório de status',evolucao:'Duração (6 s + 1 s por nível) e potência.'}),
  mira_protecao:Object.assign({},SP_BASE,{id:'mira_protecao',nome:'Encantamento Protetor',nomeEn:'Warding Charm',icone:'mira_protecao',sub:'Encantamentos',
    desc:'Envolve a Mira, um NPC, um aliado ou um objeto numa proteção mágica: pessoas recebem 35% menos dano e ganham resistências; objetos recebem 65% menos dano. Mire na própria Mira para se proteger.',
    ativacao:'selecaoAlvo',alvo:'qualquer',alcance:170,intensidade:{fonte:'dominio'},custo:14,recarga:8,preparo:0.4,recuperacao:0.2,
    vfx:'Aura hexagonal rosada e glifo em órbita',sfx:'Acorde suave',cancelaEm:['dano','estado','derrota'],compat:['*'],ambiente:'Pessoas, objetos e veículos',evolucao:'Duração (10 s + 2 s por nível).'}),
  mira_encantar:Object.assign({},SP_BASE,{id:'mira_encantar',nome:'Encantamento de Caos',nomeEn:'Chaos Imbue',icone:'mira_encantar',sub:'Encantamentos',
    desc:'Imbui um objeto com Magia do Caos: ele fica mais resistente (metade do dano) e, ao bater com força, libera pequenas explosões (2 cargas, +1 a cada 3 níveis). Arremessado pela Telecinese, vira um arremesso mágico energizado.',
    ativacao:'selecaoAlvo',alvo:'objeto',alcance:170,intensidade:{fonte:'dominio'},custo:12,recarga:4,preparo:0.5,recuperacao:0.2,
    vfx:'Brilho carmesim e duas runas orbitando o objeto',sfx:'Zumbido crescente',cancelaEm:['dano','estado','derrota'],compat:['*'],ambiente:'Objetos e veículos; combina com toda a Telecinese',evolucao:'Duração (15 s + 3 s por nível), cargas e força das explosões.'}),
  mira_dissipar:Object.assign({},SP_BASE,{id:'mira_dissipar',nome:'Dissipação Mágica',nomeEn:'Unweave',icone:'mira_dissipar',sub:'Contramagia',
    desc:'Desfaz efeitos mágicos numa área: estados mágicos em personagens, encantamentos de objetos, selos e projéteis arcanos. Efeitos de potência maior que a da Mira não somem, mas perdem metade do tempo restante.',
    ativacao:'selecaoArea',alvo:'circulo',alcance:200,area:40,intensidade:{fonte:'dominio'},custo:14,recarga:5,preparo:0.35,recuperacao:0.25,
    vfx:'Onda que desfia os símbolos em fios de luz',sfx:'Rasgo cristalino',cancelaEm:['dano','estado','derrota'],compat:['*'],ambiente:'Não afeta poderes físicos, tecnológicos ou psíquicos',evolucao:'Potência (1 + 0,5 por nível) e raio.'}),
  mira_selar:Object.assign({},SP_BASE,{id:'mira_selar',nome:'Selamento Mágico',nomeEn:'Arcane Seal',icone:'mira_selar',sub:'Selos',
    desc:'Grava um selo no ponto escolhido. Sobre um portão, impede que seja aberto; sobre um objeto, impede que seja movido (nem a Telecinese o tira do lugar); sobre um inimigo, impede ataques e poderes; num local vazio, cria um selo no chão que inimigos não conseguem atravessar.',
    ativacao:'selecaoArea',alvo:'circulo',alcance:190,area:14,intensidade:{fonte:'dominio'},custo:15,recarga:7,preparo:0.5,recuperacao:0.2,
    vfx:'Selo circular com glifo central e inscrições',sfx:'Batida grave',cancelaEm:['dano','estado','derrota'],compat:['*'],ambiente:'Portões, objetos, inimigos e locais',evolucao:'Duração e raio do selo de local.'}),
  mira_purificar:Object.assign({},SP_BASE,{id:'mira_purificar',nome:'Purificação',nomeEn:'Cleanse',icone:'mira_purificar',sub:'Contramagia',
    desc:'Remove estados negativos compatíveis (maldições, infortúnio, aprisionamentos, selos e, nas próximas etapas, efeitos mentais) da Mira ou de quem estiver sob o cursor. Não recupera vida nem energia. Também acalma NPCs assustados.',
    ativacao:'selecaoAlvo',alvo:'qualquer',alcance:160,intensidade:{fonte:'dominio'},custo:10,recarga:6,preparo:0.3,recuperacao:0.2,
    vfx:'Fios claros saindo do alvo e se desfazendo',sfx:'Sino suave',cancelaEm:['dano','derrota'],compat:['*'],ambiente:'Somente estados negativos; potência limitada pelo domínio',evolucao:'Potência (1 + 0,5 por nível).'}),
  mira_anular:Object.assign({},SP_BASE,{id:'mira_anular',nome:'Anulação Mágica',nomeEn:'Spellbreak',icone:'mira_anular',sub:'Contramagia',
    desc:'Interrompe uma magia em execução no alvo: cancela a conjuração, desfaz proteções mágicas compatíveis e apaga os projéteis arcanos que ele lançou. Não afeta poderes físicos, tecnológicos, mutantes ou cósmicos.',
    ativacao:'selecaoAlvo',alvo:'inimigo',alcance:200,intensidade:{fonte:'dominio'},custo:12,recarga:4,preparo:0.12,recuperacao:0.15,anim:'flick',
    vfx:'Glifo partido sobre o alvo',sfx:'Estalo seco',cancelaEm:['estado','derrota'],compat:['*'],ambiente:'Só usuários de magia (ex.: Feiticeiro do painel de testes)',evolucao:'Potência; nível alto deixa o conjurador selado por mais tempo.'}),
});
// gestos: mãos em círculos e dedos traçando símbolos; maldição: mão em garra descendo
MIRA_POSES.weave=function(ch,i,S,C,cf,cr,shZ,L){const w=ch.time*6+(i>0?0:Math.PI),k=0.9;return V3(C.x+cf.x*6.5+cr.x*(i*2.2+Math.cos(w)*1.8*k),C.y+cf.y*6.5+cr.y*(i*2.2+Math.cos(w)*1.8*k),shZ-2+Math.sin(w)*2*k);};
MIRA_POSES.curse=function(ch,i,S,C,cf,cr,shZ,L){if(i<0)return V3(C.x+cf.x*3+cr.x*i*2.4,C.y+cf.y*3+cr.y*i*2.4,shZ-6);const u=L.u??0.5;return V3(S.x+cf.x*7,S.y+cf.y*7,shZ+2-u*4+Math.sin(ch.time*14)*0.4);};

// 8J.6 Mecânicas
const sorcOf=m=>m.sorc;
function spellResist(t,dur){const res=t.combat?t.combat.attrs.get('resMagica'):0,mass=t.mass||75;return dur*(1-0.8*res)*clamp(90/mass,0.55,1.15);}
Object.assign(ABILITY_BEHAVIORS,{
  mira_aprisionar:{execute(m,r){const t=r.target,D=r.def;if(!t||!t.combat||!t.combat.alive){m.fail(D,'alvo inválido');return;}const dur=spellResist(t,(4+0.5*(m.lv(D.id)-1))*m.dom(D.id,'duracao'));
    const s=t.combat.status.add('aprisionado',{dur,source:m.o});if(s){s.power=spellPower(m,D.id);s.anchors=[0,1,2].map(k=>({a:k*TAU/3+Math.random(),d:12+(t.radius||6)}));}
    m.g.combat.fx.burst('cGroundSpark',t.x,t.y,1);m.g.combat.sfx.play('tether',t);m.note(`Aprisionamento em ${t.name}: ${dur.toFixed(1)} s`);m.emit('feitico:aprisionar',{t});m.gainXp(D.id,3);}},
  mira_maldicao:{execute(m,r){const D=r.def,w=m.g.mouseWorld,t=Targeting.pick(m.g,w.x,w.y,'inimigo');if(!t){m.fail(D,Targeting.why(m.g,w.x,w.y,'inimigo'));return;}if(Math.hypot(t.x-m.o.x,t.y-m.o.y)>D.alcance){m.fail(D,`alvo fora do alcance (máximo ${D.alcance})`);return;}
    const tier=clamp(Math.round(r.intensity||1),1,3),dur=spellResist(t,(6+(m.lv(D.id)-1))*m.dom(D.id,'duracao')),curse=CURSE_TIERS[tier-1].map(x=>Object.assign({},x));
    t.combat.status.remove('amaldicoado');const s=t.combat.status.add('amaldicoado',{dur,intensity:tier,source:m.o});
    if(s){s.curse=curse;s.power=spellPower(m,D.id);curse.forEach((x,i)=>t.combat.attrs.addMod(Object.assign({id:'maldicao'+i,dur:dur+0.1,source:'maldicao'},x)));}
    m.g.combat.fx.burst('cSmoke',t.x,t.y,30,{scale:0.6+0.2*tier});m.g.combat.sfx.play('curse',t);m.note(`Maldição Escarlate ${tier} em ${t.name}: ${curse.map(x=>CURSE_LABEL[x.key]).join(', ')} (${dur.toFixed(0)} s)`);m.emit('feitico:maldicao',{t,tier});m.gainXp(D.id,3);}},
  mira_protecao:{execute(m,r){const D=r.def,t=r.target,S=sorcOf(m),dur=(10+2*(m.lv(D.id)-1))*m.dom(D.id,'duracao');if(!t){m.fail(D,'alvo inválido');return;}
    if(t.combat){const s=t.combat.status.add('encantado',{dur,source:m.o});if(s)s.power=spellPower(m,D.id);m.note(`Encantamento Protetor em ${t===m.o?'Mira':t.name} (${dur.toFixed(0)} s)`);}
    else{S.enchant(t,'protetor',{dur:dur*2,power:spellPower(m,D.id)});m.note(`Encantamento Protetor em ${t.name||'objeto'} (${(dur*2).toFixed(0)} s)`);}
    m.g.combat.fx.burst('cOrbStage',t.x,t.y,12,{scale:0.8});m.g.combat.sfx.play('charm',t);m.emit('feitico:protecao',{t});m.gainXp(D.id,3);}},
  mira_encantar:{execute(m,r){const D=r.def,t=r.target,S=sorcOf(m);if(!t||t.combat||!(t instanceof PhysicsBody||t.props)){m.fail(D,'escolha um objeto');return;}if(t.kind==='building'||TK_FIXED.has(t.kind)){m.fail(D,'estrutura grande demais para encantar');return;}
    const L=m.lv(D.id),E=S.enchant(t,'caos',{dur:(15+3*(L-1))*m.dom(D.id,'duracao'),power:spellPower(m,D.id),charges:2+Math.floor((L-1)/3),prev:0});
    m.g.combat.fx.burst('cMuzzleBig',t.x,t.y,8);m.g.combat.sfx.play('charm',t,1.2);m.note(`Encantamento de Caos em ${t.name||'objeto'} (${E.charges} cargas, ${E.dur.toFixed(0)} s)`);m.emit('feitico:encantar',{t});m.gainXp(D.id,3);}},
  mira_dissipar:{execute(m,r){const D=r.def,p=r.target,R=m.areaOf(D),P=spellPower(m,D.id),res=sorcOf(m).dispel(p.x,p.y,R,P,{keepOwn:true});
    sorcOf(m).fade.push({x:p.x,y:p.y,z:2,t:0,col:'255,230,240',R});m.g.combat.fx.burst('cWisps',p.x,p.y,6,{scale:R/35});m.g.combat.sfx.play('dispel',p);
    m.note(`Dissipação: ${res.removed} efeito(s) desfeito(s)${res.weakened?`, ${res.weakened} enfraquecido(s)`:''}`);m.emit('feitico:dissipar',res);m.gainXp(D.id,2+res.removed);}},
  mira_selar:{execute(m,r){const D=r.def,p=r.target,S=sorcOf(m),g=m.g,L=m.lv(D.id),P=spellPower(m,D.id);let e=Targeting.pick(g,p.x,p.y,'qualquer');if(e===m.o)e=null;if(!e){for(const o of g.world.colHash.query({x:p.x-10,y:p.y-10,w:20,h:20},[]))if(o.kind==='gate'&&distToCollider(o.collider,p.x,p.y)<9){e=o;break;}}
    if(e&&e.combat){if(!e.enemy){m.fail(D,'selo em pessoas: só em inimigos');return;}const s=e.combat.status.add('selado',{dur:spellResist(e,4+0.5*(L-1)),source:m.o});if(s)s.power=P;e.combat.interrupt&&e.combat.interrupt('selado');m.note(`Selo em ${e.name}: sem ataques nem poderes`);}
    else if(e&&e.kind==='gate'){S.seal('gate',{e,dur:15+2*(L-1),power:P});if(e.open)0;m.note('Portão selado: não pode ser aberto');}
    else if(e&&(e instanceof PhysicsBody||e.props)){S.seal('obj',{e,dur:12+2*(L-1),power:P});m.note(`Selo em ${e.name||'objeto'}: não pode ser movido`);}
    else{S.seal('zona',{x:p.x,y:p.y,R:m.areaOf(D)*(1+0.08*(L-1)),dur:10+1.5*(L-1),power:P});m.note('Selo de local: inimigos não atravessam');}
    g.combat.fx.burst('cGroundSpark',p.x,p.y,1);g.combat.sfx.play('seal',p);m.emit('feitico:selar',{e});m.gainXp(D.id,3);}},
  mira_purificar:{execute(m,r){const D=r.def,t=r.target&&r.target.combat?r.target:m.o,P=spellPower(m,D.id)+0.5;let n=0,w=0;
    for(const[k,s]of[...t.combat.status.list]){const SD=STATUS_DEFS[k];if(!SD||!SD.neg||k==='derrotado')continue;if((s.power||1)<=P){t.combat.status.remove(k);n++;}else{s.dur=s.t+(s.dur-s.t)*0.5;w++;}}
    if(t.npc&&t.emotion){for(const k of['medo','panico'])if(k in t.emotion)t.emotion[k]=0;}if(t.mind&&t.mind.emotions){for(const k of Object.keys(t.mind.emotions))if(/medo|panico|fear/.test(k))t.mind.emotions[k]=0;}
    m.g.combat.fx.burst('cWisps',t.x,t.y,16,{scale:0.7});m.g.combat.sfx.play('cleanse',t);m.note(`Purificação em ${t===m.o?'Mira':t.name}: ${n} estado(s) removido(s)${w?`, ${w} enfraquecido(s)`:''}`);m.emit('feitico:purificar',{t,n});m.gainXp(D.id,2+n);}},
  mira_anular:{execute(m,r){const D=r.def,t=r.target,cs=m.g.combat,T=t&&(ENEMY_TYPES[t.typeKey]||t.type),P=spellPower(m,D.id)+0.5;if(!t||!t.combat){m.fail(D,'alvo inválido');return;}
    const A=t.combat.action,casting=A&&A.kind==='cast'&&PROJECTILE_TYPES[A.proj]&&PROJECTILE_TYPES[A.proj].dtype==='magico';let n=0;
    if(casting){t.combat.interrupt('anulação');n++;}
    for(const[k,s]of magicStatuses(t)){if(s.source===t&&(s.power||1)<=P){t.combat.status.remove(k);n++;}}
    for(const p of cs.projectiles.list)if(!p.dead&&p.owner===t&&p.dtype==='magico'){cs.projectiles.end(p,'fizzle');n++;}
    if(!n&&!(T&&T.magic)){m.fail(D,'nenhuma magia compatível (poder não mágico)');return;}
    if(n){const s=t.combat.status.add('selado',{dur:1.2+0.3*(m.lv(D.id)-1),source:m.o});if(s)s.power=P;}
    cs.fx.burst('cBurstSmall',t.x,t.y,30,{scale:0.6});cs.sfx.play('dispel',t,1.2);m.note(n?`Anulação em ${t.name}: ${n} efeito(s) mágico(s) interrompido(s)`:`Anulação em ${t.name}: nada em execução`);m.emit('feitico:anular',{t,n});m.gainXp(D.id,2+n*2);}},
});

// 8J.7 Desenho: conjuração (sigilo no ar), correntes, maldições, proteções, objetos encantados, selos e dissipação
const SIGIL_PREP=(c,M,r,t,lw)=>{const h=handPoint(M.o),u=clamp(r.t/Math.max(0.05,r.def.preparo),0,1),R=3+u*6,y=h.y-h.z;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,110,130,${0.4+0.5*u})`;c.lineWidth=lw*1.2;
  c.beginPath();c.arc(h.x,y,R,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();c.lineWidth=0.5;drawGlyph(c,h.x,y,R*0.45,t*2,r.def.id.length);
  if(r.target&&r.target.x!=null){const p=r.target;c.strokeStyle=`rgba(255,110,130,${0.25+0.4*u})`;c.lineWidth=lw;ell(c,p.x,p.y,(8+u*10),(8+u*10)*0.6);c.stroke();}c.restore();};
for(const id of SP_IDS)if(!PREP_DRAW[id])PREP_DRAW[id]=SIGIL_PREP;
function drawSorcery(c,g,t,lw){const M=g.abilities,S=M&&M.sorc;c.save();c.globalCompositeOperation='lighter';const v=g.camera;
  for(const a of g.combat.allActors()){if(!a.combat||!a.combat.status.list.size)continue;const st=a.combat.status,z=a.z||0;
    const sA=st.list.get('aprisionado');if(sA){const ax=a.x,ay=a.y;c.strokeStyle='rgba(255,80,105,.85)';c.lineWidth=0.9;for(const A of sA.anchors||[]){const x=ax+Math.cos(A.a)*A.d,y=ay+Math.sin(A.a)*A.d*0.6;c.setLineDash([2,1.5]);c.beginPath();c.moveTo(x,y);c.lineTo(ax,ay-z-9);c.stroke();c.setLineDash([]);drawGlyph(c,x,y,2.2,t,3);}
      c.strokeStyle=`rgba(255,120,140,${0.6+0.3*Math.sin(t*6)})`;ell(c,ax,ay-z-9,(a.radius||6)+3,((a.radius||6)+3)*0.45);c.stroke();for(let k=0;k<5;k++){const an=t*2+k*TAU/5;drawGlyph(c,ax+Math.cos(an)*((a.radius||6)+3),ay-z-9+Math.sin(an)*((a.radius||6)+3)*0.45,1.2,an,k);}}
    const sC=st.list.get('amaldicoado');if(sC){const k=sC.intensity||1,y=a.y-z-36;c.globalCompositeOperation='source-over';c.fillStyle=`rgba(40,0,10,${0.25+0.1*k})`;for(let j=0;j<2+k;j++){const an=t*1.5+j*2.1;c.beginPath();c.arc(a.x+Math.cos(an)*4,y+Math.sin(an*1.3)*1.5,2.5+k*0.6,0,TAU);c.fill();}
      c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(200,30,60,${0.7})`;c.lineWidth=0.8;drawGlyph(c,a.x,y+4+Math.sin(t*3)*1,2+k*0.4,Math.PI,k+7);}
    const sE=st.list.get('encantado');if(sE){c.strokeStyle=`rgba(255,180,200,${0.35+0.15*Math.sin(t*4)})`;c.lineWidth=lw*1.2;ell(c,a.x,a.y-z-12,(a.radius||6)+4,16);c.stroke();const an=t*2;c.lineWidth=0.6;drawGlyph(c,a.x+Math.cos(an)*9,a.y-z-14+Math.sin(an)*4,1.5,an,2);}
    const sS=st.list.get('selado');if(sS){const y=a.y-z-40;c.strokeStyle='rgba(255,150,190,.9)';c.lineWidth=0.9;c.beginPath();c.arc(a.x,y,4,0,TAU);c.moveTo(a.x-2.8,y-2.8);c.lineTo(a.x+2.8,y+2.8);c.moveTo(a.x+2.8,y-2.8);c.lineTo(a.x-2.8,y+2.8);c.stroke();}
    const sW=st.list.get('resguardoArcano');if(sW){c.strokeStyle=`rgba(120,240,200,${0.4+0.2*Math.sin(t*5)})`;c.lineWidth=lw*1.3;const R=(a.radius||6)+5;c.beginPath();c.moveTo(a.x,a.y-z-34);c.lineTo(a.x+R,a.y-z-16);c.lineTo(a.x,a.y-z+2);c.lineTo(a.x-R,a.y-z-16);c.closePath();c.stroke();}
    if(a.combat.action&&a.combat.action.kind==='cast'&&PROJECTILE_TYPES[a.combat.action.proj]&&PROJECTILE_TYPES[a.combat.action.proj].dtype==='magico'){const u=clamp(a.combat.action.t/0.85,0,1);c.strokeStyle=`rgba(120,255,200,${0.4+0.5*u})`;c.lineWidth=0.7;drawGlyph(c,a.x+Math.cos(a.chestYaw)*8,a.y+Math.sin(a.chestYaw)*8-z-16,2+u*2,t*4,5);}}
  if(S){for(const E of S.ench.values()){const b=E.e._lifted||E.e,z=(b.z||0)+(b.h||8)*0.6,k=1-Math.max(0,E.t-(E.dur-2))/2,col=E.kind==='caos'?'255,60,90':'255,170,195';
      c.globalAlpha=0.5*k;const s=10+(b.r||b.hw||6);c.drawImage(glowSprite(col),b.x-s,b.y-z-s,s*2,s*2);c.globalAlpha=1;c.strokeStyle=`rgba(${col},${0.8*k})`;c.lineWidth=0.7;
      for(let j=0;j<(E.kind==='caos'?2:1);j++){const an=t*2.4+j*Math.PI;drawGlyph(c,b.x+Math.cos(an)*(s*0.7),b.y-z+Math.sin(an)*(s*0.35),1.8,an,j+4);}}
    for(const Z of S.seals){const k=Math.min(1,(Z.dur-Z.t)/0.8);if(Z.kind==='zona'){c.strokeStyle=`rgba(255,120,170,${0.6*k})`;c.lineWidth=lw*1.5;ell(c,Z.x,Z.y,Z.R,Z.R*0.6);c.stroke();ell(c,Z.x,Z.y,Z.R*0.8,Z.R*0.48);c.stroke();c.lineWidth=0.6;for(let j=0;j<8;j++){const an=j*TAU/8+t*0.3;drawGlyph(c,Z.x+Math.cos(an)*Z.R*0.9,Z.y+Math.sin(an)*Z.R*0.54,1.6,an,j);}drawGlyph(c,Z.x,Z.y,Z.R*0.25,t*0.5,9);}
      else{const e=Z.e._lifted||Z.e,x=e.x,y=e.y-(e.z||0)-14;c.strokeStyle=`rgba(255,150,190,${0.85*k})`;c.lineWidth=0.9;c.beginPath();c.arc(x,y,5,0,TAU);c.stroke();drawGlyph(c,x,y,2.6,0,11);}}
    for(const f of S.fade){const u=f.t/0.8,R=f.R?f.R*(0.6+u*0.5):6+u*14;c.strokeStyle=`rgba(${f.col},${0.7*(1-u)})`;c.lineWidth=0.8;ell(c,f.x,f.y-(f.R?0:f.z),R,R*0.6);c.stroke();for(let j=0;j<6;j++){const an=j*TAU/6+u*2;drawGlyph(c,f.x+Math.cos(an)*R,f.y-(f.R?0:f.z)+Math.sin(an)*R*0.6-u*8,1.4*(1-u),an,j);}}}
  c.restore();}
const _abDraw12a=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw12a.call(this,c,g,v,cam,t);drawSorcery(c,g,t,1/cam.zoom);};

// 8J.8 Ícones, sons, conjuntos e Grimório
Object.assign(ICON_COLORS,{mira_aprisionar:'#ff5a7a',mira_maldicao:'#c0304a',mira_protecao:'#ffb0c0',mira_encantar:'#ff4a6a',mira_dissipar:'#ffe0e8',mira_selar:'#ff8ab0',mira_purificar:'#ffd8e0',mira_anular:'#ff9aa0'});
Object.assign(ICON_DRAW,{
  mira_aprisionar:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.6,s*0.3,s*0.12,0,0,TAU);c.stroke();for(let k=0;k<3;k++){const a=k*TAU/3-Math.PI/2;c.beginPath();c.moveTo(s*0.5+Math.cos(a)*s*0.38,s*0.6+Math.sin(a)*s*0.18+s*0.12);c.lineTo(s*0.5,s*0.4);c.stroke();}c.beginPath();c.arc(s*0.5,s*0.32,s*0.07,0,TAU);c.fill();}),
  mira_maldicao:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.3,s*0.25);c.lineTo(s*0.5,s*0.55);c.lineTo(s*0.7,s*0.25);c.moveTo(s*0.5,s*0.55);c.lineTo(s*0.5,s*0.85);c.stroke();c.beginPath();c.arc(s*0.5,s*0.2,s*0.08,0,TAU);c.stroke();}),
  mira_protecao:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.5,s*0.15);c.lineTo(s*0.8,s*0.3);c.lineTo(s*0.75,s*0.65);c.lineTo(s*0.5,s*0.85);c.lineTo(s*0.25,s*0.65);c.lineTo(s*0.2,s*0.3);c.closePath();c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.35);c.lineTo(s*0.5,s*0.65);c.moveTo(s*0.36,s*0.48);c.lineTo(s*0.64,s*0.48);c.stroke();}),
  mira_encantar:tkIcon((c,s)=>{c.strokeRect(s*0.3,s*0.42,s*0.4,s*0.34);c.beginPath();c.arc(s*0.5,s*0.59,s*0.42,-Math.PI*0.9,-Math.PI*0.1);c.stroke();c.beginPath();c.arc(s*0.5,s*0.2,s*0.06,0,TAU);c.fill();}),
  mira_dissipar:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.3,0,TAU);c.stroke();for(let k=0;k<6;k++){const a=k*TAU/6;c.beginPath();c.moveTo(s*0.5+Math.cos(a)*s*0.34,s*0.5+Math.sin(a)*s*0.34);c.lineTo(s*0.5+Math.cos(a)*s*0.46,s*0.5+Math.sin(a)*s*0.46);c.stroke();}}),
  mira_selar:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.32,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.3,s*0.3);c.lineTo(s*0.7,s*0.7);c.moveTo(s*0.7,s*0.3);c.lineTo(s*0.3,s*0.7);c.stroke();}),
  mira_purificar:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.5,s*0.15);c.bezierCurveTo(s*0.8,s*0.45,s*0.7,s*0.8,s*0.5,s*0.85);c.bezierCurveTo(s*0.3,s*0.8,s*0.2,s*0.45,s*0.5,s*0.15);c.stroke();}),
  mira_anular:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.3,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.18);c.lineTo(s*0.44,s*0.5);c.lineTo(s*0.56,s*0.5);c.lineTo(s*0.5,s*0.82);c.stroke();}),
});
Object.assign(SFX,{
  curse:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:110,f1:70,dur:0.5,g:0.05*g});S.hiss(o,t,{dur:0.4,g:0.04*g,type:'lowpass',f:600});},
  charm:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:520,f1:780,dur:0.35,g:0.05*g});S.tone(o,t,{type:'sine',f0:660,f1:990,dur:0.35,g:0.03*g});},
  dispel:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:1600,f1:400,dur:0.3,g:0.05*g});S.hiss(o,t,{dur:0.25,g:0.05*g,type:'highpass',f:2500});},
  seal:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:160,f1:120,dur:0.4,g:0.08*g});S.tone(o,t,{type:'triangle',f0:480,f1:480,dur:0.2,g:0.03*g});},
  cleanse:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:880,f1:1320,dur:0.5,g:0.04*g});},
});
ABILITY_SETS.push(...['Feitiçaria e encantamentos','Runas e rituais','Manipulação mental','Ilusões e pesadelos'].map((n,i)=>({id:'livre'+(7+i),nome:'Livre',slots:[null,null,null,null,null,null,null,null,null,null]})));
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(SP_IDS);A.sets[6]=SP_IDS.slice();A.sets[7]=[];A.sets[8]=[];A.sets[9]=[];
  A.setNames[6]='Feitiçaria e encantamentos';A.setNames[7]='Runas e rituais';A.setNames[8]='Manipulação mental';A.setNames[9]='Ilusões e pesadelos';}
CHARACTER_DEFS.mira.sorcery=true;
