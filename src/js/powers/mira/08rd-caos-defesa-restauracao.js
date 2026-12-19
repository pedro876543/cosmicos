/* ---------- 8RD. CAOS ABSOLUTO — DEFESA E RESTAURAÇÃO EXTRAORDINÁRIAS (ETAPA 15C) ----------
   Habilidades 17–25 da Etapa 15. Só funcionam com o Caos Absoluto ativo (def.reqAbs, regra de 8RC). Reaproveitam zonas, o campo de
   projéteis da defesa (Ward.projCheck), os segmentos de barreira com colisão real (como a Barreira Projetada), estados, a
   restauração do sistema de objetos (registro dos estados originais) e o motor de efeitos com a paleta do Caos Absoluto.
   Fontes (resumo; cada habilidade guarda a sua em "origem"):
   - Naturais/amplificadas: campos e cúpulas de proteção, barreiras e reflexão de energia (quadrinhos em geral, WandaVision,
     Multiverso da Loucura), cura e reconstrução pela magia do caos (quadrinhos; a reconstrução de Westview em WandaVision é a
     referência extrema), purificação de feitiços e maldições (Scarlet Witch 2015–2017).
   - Adaptações originais do jogo: Proteção dimensional e Resistência à alteração da realidade como estados com potência comparada,
     a Regeneração com custo contínuo, a Restauração coletiva e a Reconstrução limitadas por área e quantidade.
   XGuard é o sistema genérico de proteção contra efeitos dimensionais e alterações da realidade impostos por outras entidades.
   Ele já vale para estados, banimento, possessão e telecinese, e fica pronto para os confrontos futuros entre Mira e Nara. */

// 8RD.1 Estados
Object.assign(STATUS_DEFS,{
  santuario:{label:'Santuário Escarlate',icon:'⌂',color:'#f7c780',dmgTakenMul:0.3,stack:'refresh',cancelOn:['derrotado']},
  protDimensional:{label:'Proteção dimensional',icon:'◎',color:'#f0c46a',stack:'refresh',cancelOn:['derrotado'],magic:true},
  resRealidade:{label:'Resistência à alteração da realidade',icon:'◇',color:'#ffe2a0',stack:'refresh',cancelOn:['derrotado'],magic:true},
});
ABILITY_CATEGORIES.restauracao={label:'Restauração',color:'#9fe2b8'};

// 8RD.2 XGuard: proteção contra efeitos dimensionais e alterações da realidade impostos por outras entidades
const XGUARD_KIND={banido:'dimensional',hexRotina:'realidade',hexFlutua:'realidade',semDefesa:'realidade',azar:'realidade',contido:'realidade',suspenso:'realidade'};
const XGuard={
  st:{dimensional:'protDimensional',realidade:'resRealidade'},label:{dimensional:'efeitos dimensionais',realidade:'alterações da realidade'},
  powerOf(src){if(!src)return 1;const M=src.abilities;if(M&&typeof M.power==='function')return M.power();const T=src.typeKey&&ENEMY_TYPES[src.typeKey];return T&&T.magic?1+0.3*T.magic:1;},
  // 'bloqueado' (potência do atacante até a da proteção), 'reduzido' (acima dela) ou null (sem proteção, ou efeito da própria fonte)
  test(t,kind,src,P){if(!t||!t.combat||!src||src===t)return null;const s=t.combat.status.list.get(this.st[kind]);if(!s||s.source===src)return null;return(P??this.powerOf(src))<=(s.power||1)?'bloqueado':'reduzido';},
  feedback(g,t,kind,res){const cs=g.combat;cs.fx.text(t.x,t.y,44,res==='bloqueado'?'protegida':'resistência parcial','#ffe2a0',9,0.9);VFX.impact(cs.fx,t.x,t.y,14,{pal:'absoluto',r:7,embers:6,dist:false},0.8);cs.sfx.play('xGuard',t,0.7);
    const M=t.abilities;if(M&&M.emit)M.emit(kind==='dimensional'?'defesa:dimensional':'defesa:realidade',{res});if(M&&M.note&&t===g.player)M.note(res==='bloqueado'?`Protegida contra ${this.label[kind]}`:`Resistência parcial: ${this.label[kind]} enfraquecidos`);},
  // para inimigos e personagens futuros: tenta impor um estado respeitando as proteções (power opcional = potência do efeito)
  impose(g,src,t,key,o={}){if(!t||!t.combat)return null;return t.combat.status.add(key,Object.assign({dur:1},o,{source:src,_power:o.power}));},
};
{const SA=StatusSet.prototype.add;StatusSet.prototype.add=function(key,o){const kind=XGUARD_KIND[key],cb=this.o,t=cb&&cb.o;
  if(kind&&o&&o.source&&t&&!this.list.has(key)){const res=XGuard.test(t,kind,o.source,o._power);if(res==='bloqueado'){XGuard.feedback(cb.g,t,kind,res);return null;}if(res==='reduzido'){XGuard.feedback(cb.g,t,kind,res);o=Object.assign({},o,{dur:(o.dur||1)*0.5});}}
  return SA.call(this,key,o);};}
// banimento e possessão (poderes dimensionais) respeitam a proteção do alvo
for(const id of['mira_banimento','mira_possessao']){const B=ABILITY_BEHAVIORS[id];if(!B||!B.execute)continue;const EX=B.execute;B.execute=function(m,r){const t=r.target;
  if(t&&t.combat){const res=XGuard.test(t,'dimensional',m.o,m.power());if(res==='bloqueado'){XGuard.feedback(m.g,t,'dimensional',res);m.note(`${t.name||'O alvo'} está protegido(a) contra efeitos dimensionais`);return;}}return EX.call(this,m,r);};}
// a telecinese (da Mira ou da Nara) não captura quem resiste à alteração da realidade
{const CAN=Telekinesis.prototype.can;Telekinesis.prototype.can=function(e,o2){if(e&&e.combat&&XGuard.test(e,'realidade',this.o,this.M&&this.M.power?this.M.power():1)==='bloqueado')return'alvo protegido contra alteração da realidade';return CAN.call(this,e,o2);};}
// alteração física: dano molecular pela metade e empurrões psíquicos reduzidos
{const AP=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){if(t&&t.combat&&h&&h.source&&h.source!==t){const s=t.combat.status.list.get('resRealidade');
  if(s&&s.source!==h.source&&(h.type==='molecular'||h.type==='psiquico'))h=Object.assign({},h,h.type==='molecular'?{amount:h.amount*0.5}:{knock:(h.knock||0)*0.4});}return AP.call(this,t,h);};}

// 8RD.3 Cadastro das habilidades 17–25
const XR_ORIG=(tipo,canon)=>X_ORIG(tipo,canon);
Object.assign(ABILITY_DEFS,{
  mira_x_santuario:XD('mira_x_santuario',{nome:'Santuário Escarlate',nomeEn:'Scarlet Sanctuary',categoria:'defensiva',sub:'Defesa extraordinária',ativacao:'selecaoArea',alvo:'circulo',alcance:220,area:72,duracao:14,
    custo:45,recarga:30,preparo:0.8,recuperacao:0.3,anim:'tklift2',moveMul:0.4,
    desc:'Escolha um lugar: ergue-se uma grande cúpula que protege tudo o que está dentro — a Mira, civis, aliados e objetos. Disparos vindos de fora param na cúpula, inimigos são empurrados para fora, quem está dentro recebe 30% do dano e os objetos quase não se danificam. A cúpula tem resistência própria e cai quando ela acaba.',
    vfx:'Cúpula dourada e escarlate com meridianos de runas, ondulações onde é atingida',sfx:'Acorde grave que se abre',ambiente:'Objetos dentro recebem 15% do dano e quase não são empurrados',
    evolucao:'Resistência, área e duração crescem com o domínio.',origem:XR_ORIG('Inspirada nas cúpulas de proteção da personagem (quadrinhos, Multiverso da Loucura)',true)}),
  mira_x_barreira:XD('mira_x_barreira',{nome:'Barreira do Caos',nomeEn:'Chaos Bulwark',categoria:'defensiva',sub:'Defesa extraordinária',ativacao:'toque',alvo:'direcao',alcance:0,duracao:14,
    custo:30,recarga:16,preparo:0.35,recuperacao:0.2,anim:'tkpush',moveMul:0.5,
    desc:'Ergue um grande arco de energia diante da Mira, na direção do cursor. Tem resistência muito alta, bloqueia passagem e ataques (os disparos da Mira atravessam) e reage a cada golpe: ondas maiores e brilho mais quente nos impactos fortes, rachaduras quando enfraquece, tremulação perto de romper.',
    vfx:'Arco de energia com núcleo dourado; ondulações proporcionais ao dano, rachaduras e estilhaços ao romper',sfx:'Impacto grave, estalo ao romper',ambiente:'Colisão real com pessoas, objetos e projéteis; explosões próximas também a desgastam',
    evolucao:'Resistência e duração crescem com o domínio.',origem:XR_ORIG('Inspirada nas barreiras de energia da personagem (quadrinhos e filmes)',true)}),
  mira_x_reflexao:XD('mira_x_reflexao',{nome:'Reflexão Extraordinária',nomeEn:'Grand Reflection',categoria:'defensiva',sub:'Defesa extraordinária',ativacao:'segurar',alvo:'proprio',alcance:36,
    custo:10,custoPorSeg:7,recarga:6,preparo:0.1,recuperacao:0.2,anim:'tklift2',moveMul:0.5,
    desc:'Segure para manter um campo facetado em volta da Mira que devolve vários ataques ao mesmo tempo, vindos de qualquer direção, para quem os disparou (ou para outro inimigo): energia volta 20% mais forte, magia 10% e ataques psíquicos mais fracos. Ataques físicos passam. Cada ataque acima da capacidade atravessa enfraquecido.',
    vfx:'Esfera de facetas hexagonais que acendem onde algo é refletido',sfx:'Tom cristalino a cada reflexão',ambiente:'Reflete projéteis de energia, magia e psíquicos',
    evolucao:'Capacidade por ataque e reserva de reflexão crescem com o domínio.',origem:XR_ORIG('Inspirada na devolução de ataques energéticos (quadrinhos)',true)}),
  mira_x_protdim:XD('mira_x_protdim',{nome:'Proteção Dimensional',nomeEn:'Dimensional Ward',categoria:'defensiva',sub:'Defesa extraordinária',ativacao:'toque',alvo:'proprio',alcance:0,area:60,duracao:20,
    custo:25,recarga:24,preparo:0.5,recuperacao:0.2,anim:'conjure',moveMul:0.5,
    desc:'Por 20 s, a Mira e os aliados e civis a até 60 px ficam protegidos contra efeitos dimensionais impostos por outros: banimentos, possessões e deslocamentos para outras dimensões. Efeitos com potência até a da proteção falham; os mais fortes duram metade.',
    vfx:'Anel de runas girando aos pés e linhas de contenção verticais',sfx:'Ressonância metálica',ambiente:'—',
    evolucao:'A potência e a duração crescem com o domínio.',origem:XR_ORIG('Adaptação original do jogo (proteções contra o Darkhold e banimentos no Multiverso da Loucura servem de referência)')}),
  mira_x_resreal:XD('mira_x_resreal',{nome:'Resistência à Alteração da Realidade',nomeEn:'Reality Anchor',categoria:'defensiva',sub:'Defesa extraordinária',ativacao:'alternancia',canais:[],alvo:'proprio',alcance:0,
    custo:15,custoPorSeg:3,recarga:10,preparo:0.4,recuperacao:0.2,anim:'conjure',moveMul:0.8,
    desc:'Liga e desliga uma âncora de realidade: alterações impostas por outras entidades — rotinas e gravidade do Hex, infortúnio, contenções, suspensão e captura telecinética — falham se a potência for até a da Mira, ou duram metade se for maior. Também reduz à metade o dano molecular e a 40% os empurrões psíquicos.',
    vfx:'Contorno dourado estável e losangos girando ao redor',sfx:'Zumbido grave contínuo',ambiente:'—',
    evolucao:'A potência cresce com o domínio. Preparada para confrontos com outros alteradores da realidade e telecinéticos (como a Nara).',origem:XR_ORIG('Adaptação original do jogo')}),
  mira_x_regen:XD('mira_x_regen',{nome:'Regeneração Mágica',nomeEn:'Chaos Mending',categoria:'restauracao',sub:'Restauração',ativacao:'alternancia',canais:[],alvo:'proprio',alcance:0,
    custo:8,custoPorSeg:6,recarga:4,preparo:0.3,recuperacao:0.1,anim:null,moveMul:0.9,
    desc:'Liga e desliga a regeneração: a magia recompõe o corpo da Mira aos poucos, gastando energia enquanto houver vida a recuperar. Golpes recebidos atrapalham a concentração e reduzem o ritmo por 1,5 s. Desliga sozinha com a vida completa.',
    vfx:'Fios dourados entrelaçando o corpo e partículas subindo',sfx:'Pulso suave',ambiente:'—',
    evolucao:'O ritmo cresce com o domínio.',origem:XR_ORIG('Inspirada na cura pela magia do caos (quadrinhos)',true)}),
  mira_x_restaura:XD('mira_x_restaura',{nome:'Restauração Coletiva',nomeEn:'Mass Restoration',categoria:'restauracao',sub:'Restauração',ativacao:'selecaoArea',alvo:'circulo',alcance:240,area:90,
    custo:40,recarga:26,preparo:1,recuperacao:0.3,anim:'absRise',moveMul:0.3,
    desc:'Escolha uma área: aliados e civis dentro recuperam vida, e objetos danificados voltam ao estado intacto no lugar onde estão (trincas, amassados, fachadas, marcas no chão e incêndios também). Objetos destruídos precisam da Reconstrução pelo Caos.',
    vfx:'Onda dourada expandindo, fios de luz até cada alvo restaurado',sfx:'Acorde ascendente',ambiente:'Repara objetos danificados, fachadas e marcas; apaga incêndios',
    evolucao:'Cura e área crescem com o domínio.',origem:XR_ORIG('Inspirada na restauração pela magia do caos (quadrinhos, WandaVision)',true)}),
  mira_x_purifica:XD('mira_x_purifica',{nome:'Purificação Extraordinária',nomeEn:'Grand Purification',categoria:'restauracao',sub:'Restauração',ativacao:'selecaoArea',alvo:'circulo',alcance:240,area:70,
    custo:30,recarga:18,preparo:0.6,recuperacao:0.3,anim:'conjure',moveMul:0.4,
    desc:'Escolha uma área: a Mira, os aliados e os civis dentro perdem efeitos negativos — corrupção, maldições, infortúnio, enfraquecimento, atordoamento, contenções, prisões e controles mentais — com potência até 60% acima da magia da Mira. Inimigos na área não são afetados.',
    vfx:'Anel branco-dourado se fechando e colunas de luz sobre quem foi purificado',sfx:'Acorde límpido',ambiente:'—',
    evolucao:'Área e potência crescem com o domínio.',origem:XR_ORIG('Inspirada na remoção de maldições e influências da série Scarlet Witch (2015–2017)',true)}),
  mira_x_reconstroi:XD('mira_x_reconstroi',{nome:'Reconstrução pelo Caos',nomeEn:'Chaos Rebuilding',categoria:'restauracao',sub:'Restauração',ativacao:'selecaoArea',alvo:'circulo',alcance:260,area:110,
    custo:45,recarga:30,preparo:1.2,recuperacao:0.4,anim:'absRise',moveMul:0.2,
    desc:'Escolha uma área: objetos destruídos ali são reconstruídos um a um no lugar e no estado originais, a partir do registro de cada um — os destroços voltam voando e se encaixam. Nunca cria cópias: só refaz o que foi destruído. Um lugar ocupado por alguém ou por outro objeto fica para depois.',
    vfx:'Destroços convergindo em espiral e um clarão dourado a cada objeto refeito',sfx:'Estalos subindo de tom',ambiente:'Até 4 + nível objetos por uso; carcaças de veículos também voltam',
    evolucao:'Quantidade e área crescem com o domínio.',origem:XR_ORIG('Inspirada na reconstrução da realidade (WandaVision) e na Força Vital; limitada a objetos registrados',true)}),
});
const XR_IDS=['mira_x_santuario','mira_x_barreira','mira_x_reflexao','mira_x_protdim','mira_x_resreal','mira_x_regen','mira_x_restaura','mira_x_purifica','mira_x_reconstroi'];
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(XR_IDS.filter(i=>!A.disponiveis.includes(i)));
 ABILITY_SETS.push({id:'defesaX',nome:'Defesa extraordinária',slots:Array(10).fill(null)},{id:'restauraX',nome:'Restauração',slots:Array(10).fill(null)});
 const n=ABILITY_SETS.length;A.sets[n-2]=XR_IDS.slice(0,5);A.sets[n-1]=XR_IDS.slice(5);}
const XR_SET_IDX=[ABILITY_SETS.length-2,ABILITY_SETS.length-1];

// 8RD.4 Comportamentos
const XRB={};
const xAlly=(g,o,a)=>a===o||(a.combat&&a.combat.team===o.combat.team)||!!a.npc;
const xSancts=g=>g.combat.zones.filter(z=>z.custom==='xsanct'&&z.age<z.dur);
function xRip(z,x,y,zz,r,hot){(z.rip||(z.rip=[])).push({x,y,z:zz,r,age:0,hot});if(z.rip.length>14)z.rip.shift();}
// 17 Santuário Escarlate
XRB.mira_x_santuario={prepTick(m,r){if(Math.random()<0.4){const p=m.targeting?m.targetPoint():r.target;if(p)VFX.embers(m.g.combat.fx,p.x,p.y,4,XPAL,1,{spd:20,up:60,grav:-20});}},
  execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),dur=D.duracao*m.dom(id,'duracao'),pool=(220+30*m.lv(id))*m.power();
    for(const z of xSancts(g))if(z.src===o)z.dur=Math.min(z.dur,z.age+0.4);
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur,interval:0,src:o,team:o.combat.team,custom:'xsanct',pool,max:pool,last:0,acc2:0,rip:[],def:D,label:D.nome,tick:z=>this.tick(m,z)});
    VFX.impact(g.combat.fx,p.x,p.y,6,{pal:'absoluto',r:14,embers:12,dist:false,smoke:2},1);g.combat.sfx.play('xSanct',p);m.note(`Santuário Escarlate erguido (${Math.round(pool)} de resistência, ${dur.toFixed(0)} s)`);m.gainXp(id,2);},
  tick(m,z){const g=m.g,o=m.o,cs=g.combat,dt=Math.max(0,z.age-z.last);z.last=z.age;for(const q of z.rip)q.age+=dt;z.rip=z.rip.filter(q=>q.age<0.6);
    if(z.pool<=0&&z.dur-z.age>0.5){z.dur=z.age+0.5;z.broken=true;VFX.frags(cs.fx,z.x,z.y,30,XPAL,14,{spd:120,up:90});cs.sfx.play('xBreak',z);m.note('Santuário Escarlate rompido: resistência esgotada');}
    if(z.broken||z.dur-z.age<0.3)return;
    for(const a of cs.allActors()){if(!a.combat||!a.combat.alive)continue;const d=Math.hypot(a.x-z.x,a.y-z.y);
      if(xAlly(g,o,a)){if(d<z.r)a.combat.status.add('santuario',{dur:0.35,source:o});}
      else if(d<z.r+a.radius){const n=norm(a.x-z.x,a.y-z.y);a.kv=a.kv||{x:0,y:0};a.kv.x+=n.x*900*dt;a.kv.y+=n.y*900*dt;if(d<z.r-2){a.x=z.x+n.x*(z.r+a.radius);a.y=z.y+n.y*(z.r+a.radius);}}}},
  hit(z,p,amt,cs){z.pool-=amt;xRip(z,p.x,p.y,p.z,6+Math.min(14,amt*0.4),amt>=18);cs.sfx.play('shieldHit',p,0.6);const M=z.src&&z.src.abilities;if(M)M.emit('barreira:absorveu',{amt});}};
{const CO=ProjectileSystem.prototype.collide;ProjectileSystem.prototype.collide=function(p){if(!p.dead&&!p.frozen&&this.cs.zones.length){for(const z of this.cs.zones){if(z.custom!=='xsanct'||z.broken||z.age>=z.dur||p.team===z.team)continue;
    if(Math.hypot(p.x-z.x,p.y-z.y)<z.r&&Math.hypot(p.origin.x-z.x,p.origin.y-z.y)>z.r){XRB.mira_x_santuario.hit(z,p,p.damage*(p.intensity??1),this.cs);this.end(p,'block');return;}}}return CO.call(this,p);};}
{const TO=DamageSystem.prototype.toObject;DamageSystem.prototype.toObject=function(e,h){if(e&&h&&!e.combat&&this.cs.zones.length){for(const z of this.cs.zones)if(z.custom==='xsanct'&&!z.broken&&z.age<z.dur&&Math.hypot(e.x-z.x,e.y-z.y)<z.r){h=Object.assign({},h,{amount:h.amount*0.15,objForce:(h.objForce??(h.knock||0)*8)*0.3,lift:(h.lift||0)*0.3});break;}}return TO.call(this,e,h);};}
// 18 Barreira do Caos: arco com segmentos de colisão real
const XWALL={wallHit(W,p){const amt=p.damage*(p.intensity??1);xWallHurt(W,p.x,p.y,p.z,amt);}};
function xWallHurt(W,x,y,zz,amt){if(W.dead)return;const g=W.g,cs=g.combat,f0=W.pool/W.max;W.pool-=amt;W.heat=Math.min(2,W.heat+amt/30);(W.rip).push({x,y,z:zz,r:5+Math.min(16,amt*0.35),age:0,hot:amt>=20});if(W.rip.length>16)W.rip.shift();
  const f1=W.pool/W.max;for(const th of[0.66,0.33])if(f0>th&&f1<=th){W.cracks.push({u:Math.random(),seed:Math.random()*99});cs.sfx.play('xBreak',{x,y},0.4);}
  cs.sfx.play('shieldHit',{x,y},Math.min(1,0.4+amt/40));if(amt>=25)VFX.embers(cs.fx,x,y,zz,XPAL,4,{spd:90,up:50});const M=W.o.abilities;if(M){M.emit('barreira:absorveu',{amt});M.gainXp('mira_x_barreira',0.3);}
  if(W.pool<=0)xWallRemove(W,'resistência esgotada');}
function xWallRemove(W,reason){if(W.dead)return;W.dead=true;const g=W.g,cs=g.combat;for(const s of W.segs){s._removed=true;g.world.colHash.remove(s,colAABB(s.collider));}
  if(W.zone)W.zone.dur=Math.min(W.zone.dur,W.zone.age+(reason?0.5:0.01));const M=W.o.abilities;if(M&&M._xwall===W)M._xwall=null;
  if(reason){for(let i=0;i<W.segs.length;i+=3){const s=W.segs[i];VFX.frags(cs.fx,s.x,s.y,18,XPAL,2,{spd:70,up:60});}cs.sfx.play('xBreak',W,0.9);if(M)M.note(`Barreira do Caos rompida: ${reason}`);}}
XRB.mira_x_barreira={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,ang=m.aim(),R=30,span=2.6,dur=D.duracao*m.dom(id,'duracao'),pool=(320+45*m.lv(id))*m.power(),cs=g.combat;
    if(m._xwall)xWallRemove(m._xwall,null);const W={g,o,cx:o.x,cy:o.y,R,ang,span,pool,max:pool,heat:0,rip:[],cracks:[],segs:[],t:0,team:o.combat.team};const n=Math.ceil(R*span/4.5);
    for(let i=0;i<=n;i++){const a=ang-span/2+span*i/n,sx=o.x+Math.cos(a)*R,sy=o.y+Math.sin(a)*R,seg={kind:'chaosWall',collider:{type:'circle',x:sx,y:sy,r:3.4,top:42},x:sx,y:sy,wall:W,ward:XWALL,passTeam:W.team,name:'Barreira do Caos'};
      g.world.colHash.insert(seg,colAABB(seg.collider));W.segs.push(seg);}
    for(const a of cs.allActors()){if(a===o)continue;for(const s of W.segs){const d=Math.hypot(a.x-s.x,a.y-s.y);if(d<a.radius+4){const n2=norm(a.x-o.x,a.y-o.y);a.x+=n2.x*(a.radius+6-d);a.y+=n2.y*(a.radius+6-d);}}}
    W.zone=Mech.zone(g,{x:o.x,y:o.y,r:R+10,dur,interval:0,src:o,custom:'xwall',W,last:0,label:D.nome,tick:z=>{const dt=Math.max(0,z.age-z.last);z.last=z.age;W.t+=dt;W.heat=Math.max(0,W.heat-dt*1.2);for(const q of W.rip)q.age+=dt;W.rip=W.rip.filter(q=>q.age<0.55);if(!W.dead&&z.dur-z.age<0.05)xWallRemove(W,null);}});
    m._xwall=W;VFX.impact(cs.fx,o.x+Math.cos(ang)*R,o.y+Math.sin(ang)*R,10,{pal:'absoluto',r:10,embers:10,dist:false},1);cs.sfx.play('xWall',o);m.note(`Barreira do Caos erguida (${Math.round(pool)} de resistência, ${dur.toFixed(0)} s)`);m.gainXp(id,2);}};
// explosões próximas desgastam a barreira
{const EX=Mech.explosion;Mech.explosion=function(g,src,x,y,r,dmg,o={}){const Q=EX.call(this,g,src,x,y,r,dmg,o);try{const M=g.abilities,W=M&&M._xwall;if(W&&!W.dead&&src!==W.o&&!(src&&src.combat&&src.combat.team===W.team)){let best=null,bd=r;for(const s of W.segs){const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=s;}}
  if(best)xWallHurt(W,best.x,best.y,12,dmg*0.6*(1-bd/(r+1)));}}catch(err){}return Q;};}
// 19 Reflexão Extraordinária (campo em volta da Mira; vários ataques ao mesmo tempo)
XRB.mira_x_reflexao={start(m,r){const W=wardOf(m);W.xrefl={bud:this.budMax(m),fl:[]};m.note('Reflexão Extraordinária ligada');},end(m,r){wardOf(m).xrefl=null;},
  budMax(m){return(90+15*m.lv('mira_x_reflexao'))*m.power();},cap(m){return(36+6*m.lv('mira_x_reflexao'))*m.power();},
  tick(m,r,dt){const X=wardOf(m).xrefl;if(!X)return;const B=this.budMax(m);X.bud=Math.min(B,X.bud+B*0.5*dt);for(const f of X.fl)f.age+=dt;X.fl=X.fl.filter(f=>f.age<0.4);}};
{const PC=Ward.prototype.projCheck;Ward.prototype.projCheck=function(p){const X=this.xrefl;if(X&&!p._xrf){const o=this.o,M=this.M,cs=this.g.combat,d=Math.hypot(p.x-o.x,p.y-o.y);
  if(d<36){const comp=p.dtype==='energetico'?1.2:p.dtype==='magico'?1.1:p.dtype==='psiquico'?0.8:0;const amt=p.damage*(p.intensity??1);
    if(!comp){if(!p._xinc){p._xinc=1;cs.fx.text(p.x,p.y,24,'incompatível','#c8b8a0',8,0.6);}}
    else if(amt>XRB.mira_x_reflexao.cap(M)||X.bud<amt){p._xrf=1;p.damage*=0.5;X.fl.push({a:Math.atan2(p.y-o.y,p.x-o.x),age:0,over:true});cs.fx.text(o.x,o.y,48,'forte demais: atravessou','#ffd27a',9,0.8);cs.sfx.play('xBreak',o,0.4);}
    else{X.bud-=amt;const src=p.owner;let t=src&&src.combat&&src.combat.alive&&src.combat.team!==o.combat.team?src:null;if(!t){const f=xFoes(this.g,o,o.x,o.y,300);t=f[0]||null;}
      const a=t?Math.atan2(t.y-o.y,t.x-o.x):Math.atan2(p.y-o.y,p.x-o.x);p._xrf=1;p.team=o.combat.team;p.owner=o;p.dx=Math.cos(a);p.dy=Math.sin(a);p.traveled=0;p.damage*=comp;p.speed=(p.speed||250)*1.1;p.hitSet=new Set();p.hits=0;p.t=0;p.trail.length=0;
      p.x=o.x+Math.cos(Math.atan2(p.y-o.y,p.x-o.x))*38;p.y=o.y+Math.sin(Math.atan2(p.y-o.y,p.x-o.x))*38;X.fl.push({a:Math.atan2(p.y-o.y,p.x-o.x),age:0});
      cs.sfx.play('reflect',o,0.8);M.emit('defesa:refletido',{p});M.gainXp('mira_x_reflexao',0.6);return true;}}}
  return PC.call(this,p);};}
// 20 Proteção Dimensional / 21 Resistência à alteração da realidade
function xGuardPower(m,id){return(1.5+0.25*(m.lv(id)-1))*m.power();}
XRB.mira_x_protdim={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,dur=D.duracao*m.dom(id,'duracao'),P=xGuardPower(m,id),R=m.areaOf(D);let n=0;
    for(const a of g.combat.allActors()){if(!a.combat||!a.combat.alive||!xAlly(g,o,a)||Math.hypot(a.x-o.x,a.y-o.y)>R+(a.radius||6))continue;const s=a.combat.status.add('protDimensional',{dur,source:o});if(s){s.power=P;n++;VFX.impact(g.combat.fx,a.x,a.y,10,{pal:'absoluto',r:6,embers:5,dist:false},0.7);}}
    g.combat.sfx.play('xGuard',o);m.note(`Proteção Dimensional: ${n} protegido(s) por ${dur.toFixed(0)} s (potência ${P.toFixed(2)})`);m.gainXp(id,1+n);}};
XRB.mira_x_resreal={start(m,r){r.data.P=xGuardPower(m,r.id);this.tick(m,r,0);m.g.combat.sfx.play('xGuard',m.o,0.6);m.note(`Âncora de realidade ligada (potência ${r.data.P.toFixed(2)})`);},
  end(m,r){m.o.combat.status.remove('resRealidade');},
  tick(m,r,dt){const s=m.o.combat.status.add('resRealidade',{dur:0.5,source:m.o});if(s)s.power=r.data.P=xGuardPower(m,r.id);}};
// 22 Regeneração Mágica
XRB.mira_x_regen={start(m,r){r.data.acc=0;r.data.slow=0;m.note('Regeneração Mágica ligada');},
  tick(m,r,dt){const o=m.o,A=o.combat.attrs,max=A.get('hpMax');if(r.data.slow>0)r.data.slow-=dt;const rate=(6+1.2*m.lv(r.id))*m.power()*(r.data.slow>0?0.4:1);r.data.acc+=rate*dt;
    if(r.data.acc>=4){const v=Mech.heal(m.g,o,r.data.acc);r.data.acc=0;if(v>0)m.gainXp(r.id,0.2);}
    if(A.hp>=max-0.01){m.finish(r,'vida completa');m.note('Regeneração Mágica: vida completa');}}};
{const OH=AbilityManager.prototype.onHurt;AbilityManager.prototype.onHurt=function(rec){if(OH)OH.call(this,rec);const r=this.find&&this.find('mira_x_regen');if(r&&rec&&rec.final>0){r.data.slow=1.5;}};}
// 23 Restauração Coletiva
function xRepair(os,e){if(!e||!e.props||e.state==='destruido'||e.state==='intacto'&&!(e.integrity<e.integrityMax))return false;e.integrity=e.integrityMax;e.state='intacto';e.props.state='intacto';e.props.integrity=Math.round(e.integrityMax);if(e.isStatic)os.staticVisual(e);return true;}
XRB.mira_x_restaura={prepTick(m,r){if(Math.random()<0.5){const o=m.o;VFX.embers(m.g.combat.fx,o.x,o.y,10,XPAL,1,{spd:25,up:60,grav:-30});}},
  execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),heal=(35+5*m.lv(id))*m.power(),os=g.objects;let hp=0,na=0,no=0;
    const line=(t,col)=>VFX.timed(cs.fx,'xdrain',{x:p.x,y:p.y,z:10,to:{x:t.x,y:t.y+14,z:(t.z||0)},seed:Math.random()*9,dur:0.7,col:col||XGOLD});
    for(const a of cs.allActors()){if(!a.combat||!a.combat.alive||!xAlly(g,o,a)||Math.hypot(a.x-p.x,a.y-p.y)>R)continue;const v=Mech.heal(g,a,heal);if(v>0){hp+=v;na++;line(a,'159,226,184');}}
    for(const{e}of os.reg.values()){if(Math.hypot(e.x-p.x,e.y-p.y)>R)continue;if(xRepair(os,e)){no++;line({x:e.x,y:e.y-14,z:0});}}
    for(const b of g.physics.bodies)if(!os.reg.has(b.id)&&Math.hypot(b.x-p.x,b.y-p.y)<=R&&xRepair(os,b)){no++;}
    const env=envClear(os,{x:p.x-R,y:p.y-R,w:R*2,h:R*2});
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur:1.1,interval:0,src:o,custom:'xmend',label:D.nome});cs.sfx.play('xMend',p);
    m.note(na||no||env?`Restauração Coletiva: ${na} pessoa(s) (+${Math.round(hp)} de vida), ${no} objeto(s) reparado(s)${env?`, ${env} marca(s)/incêndio(s) desfeito(s)`:''}`:'Restauração Coletiva: nada para restaurar na área');m.gainXp(id,1+na+no);}};
// 24 Purificação Extraordinária
const X_PURGE=['vulneravel','atordoado','imobilizado','enfraquecido','azar','contido','semDefesa','hexRotina','hexFlutua','supCaos','suprimido','corrompido','amaldicoado','acorrentado','aprisionado','selado','suspenso'];
XRB.mira_x_purifica={execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),P=spellPower(m,id)*m.power()*1.6;let n=0,res=0;const who=new Set();
    for(const a of cs.allActors()){if(!a.combat||!a.combat.alive||!xAlly(g,o,a)||Math.hypot(a.x-p.x,a.y-p.y)>R+(a.radius||6))continue;
      for(const[k,s]of[...a.combat.status.list]){const SD=STATUS_DEFS[k];if(!SD||!(SD.neg||X_PURGE.includes(k)))continue;if(k==='derrotado'||k==='derrubado'||k==='banido')continue;if(a===o&&s.source===o&&SD.magic&&!SD.neg)continue;
        if(k==='controlado'&&m.dim&&m.dim.possess&&m.dim.possess.e===a){m.dim.possessEnd('purificação');n++;who.add(a);continue;}
        if((s.power||1)<=P){a.combat.status.remove(k);n++;who.add(a);}else res++;}}
    for(const a of who)VFX.timed(cs.fx,'xpure',{x:a.x,y:a.y,z:0,dur:0.9});
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur:0.9,interval:0,src:o,custom:'xpur',label:D.nome});cs.sfx.play('xPurify',p);
    m.note(n?`Purificação: ${n} efeito(s) removido(s) de ${who.size} pessoa(s)${res?` (${res} resistiram)`:''}`:res?'Purificação: os efeitos aqui são fortes demais':'Purificação: nada a purificar na área');m.gainXp(id,1+n);}};
// 25 Reconstrução pelo Caos (só objetos destruídos com registro; nunca cria entidades novas)
function xRebuildBlocked(g,e,o){const rec=g.objects.reg.get(e.id);if(!rec)return'sem registro';const q=rec.orig,rr=(e.r||Math.max(e.hw||0,e.hd||0)||(e.fp?Math.max(e.fp.w,e.fp.h)/2:6))+2;
  for(const a of g.combat.allActors())if(a.combat&&a.combat.alive&&Math.hypot(a.x-q.x,a.y-q.y)<rr+(a.radius||6))return'ocupado';
  for(const b of g.physics.bodies)if(b!==e&&!b.carried&&Math.hypot(b.x-q.x,b.y-q.y)<rr+(b.r||Math.max(b.hw||0,b.hd||0)))return'ocupado';return null;}
XRB.mira_x_reconstroi={prepTick(m,r){const p=m.targeting?m.targetPoint():r.target;if(p&&Math.random()<0.5)VFX.frags(m.g.combat.fx,p.x+(Math.random()-0.5)*60,p.y+(Math.random()-0.5)*36,2,XPAL,1,{spd:20,up:50});},
  execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),max=4+m.lv(id),os=g.objects;
    const L=[];for(const{e,orig}of os.reg.values())if((e.state==='destruido'||e._wreck)&&Math.hypot(orig.x-p.x,orig.y-p.y)<=R)L.push({e,d:Math.hypot(orig.x-p.x,orig.y-p.y)});L.sort((a,b)=>a.d-b.d);
    const sel=L.slice(0,max).map(q=>q.e);if(!sel.length){m.note('Reconstrução: nenhum objeto destruído registrado na área');Mech.zone(g,{x:p.x,y:p.y,r:R,dur:0.6,interval:0,src:o,custom:'xrebuild',items:[],label:D.nome});return;}
    const items=sel.map((e,i)=>{const q=os.reg.get(e.id).orig,cols=(MATERIALS[e.props.material]||MATERIALS.concreto).debris||['#999'];return{e,x:q.x,y:q.y,T:0.35+i*0.32,done:false,anim:false,cols};});
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur:items[items.length-1].T+0.9,interval:0,src:o,custom:'xrebuild',items,last:0,ok:0,busy:0,label:D.nome,tick:z=>this.tick(m,z)});cs.sfx.play('xRebuild',p);
    m.note(`Reconstrução pelo Caos: ${items.length} objeto(s) destruído(s) na área${L.length>max?` (mais ${L.length-max} além do limite)`:''}`);},
  tick(m,z){const g=m.g,cs=g.combat,os=g.objects;for(const it of z.items){if(it.done)continue;
      if(!it.anim&&z.age>=it.T-0.6){it.anim=true;VFX.timed(cs.fx,'xrebuild',{x:it.x,y:it.y,z:0,dur:0.6,cols:it.cols,seed:it.e.id});}
      if(z.age>=it.T){it.done=true;const e=it.e;if(e.state!=='destruido'&&!e._wreck)continue;const why=xRebuildBlocked(g,e,m.o);
        if(why){z.busy++;cs.fx.text(it.x,it.y,20,why==='ocupado'?'lugar ocupado':why,'#ffd27a',9,0.8);continue;}
        os.restore(e);z.ok++;VFX.impact(cs.fx,it.x,it.y,(e.h||8)*0.5,{pal:'absoluto',r:8,embers:8,dist:false},0.9);cs.sfx.play('xMend',e,0.6);m.gainXp('mira_x_reconstroi',1);
        if(z.items.every(q=>q.done))m.note(`Reconstrução concluída: ${z.ok} objeto(s) refeito(s)${z.busy?`, ${z.busy} adiado(s) (lugar ocupado)`:''}`);}}}};
Object.assign(ABILITY_BEHAVIORS,XRB);

// 8RD.5 Desenho: cúpula, barreira, restauração, purificação, reconstrução e indicadores
VFX.TIMED_DRAW.xpure=function(c,e,u,t){const k=Math.sin(u*Math.PI),h=60;c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(${XWHITE},${0.25*k})`;c.fillRect(e.x-5,e.y-h,10,h);c.fillStyle=`rgba(${XGOLD},${0.35*k})`;c.fillRect(e.x-2,e.y-h,4,h);VFX.glow(c,e.x,e.y-14,16,XGOLD,0.5*k);c.restore();};
VFX.TIMED_DRAW.xrebuild=function(c,e,u,t){const r=new RNG(e.seed|0),q=smooth01(u);c.save();for(let i=0;i<16;i++){const a=r.next()*TAU+u*2.4,rr=(26+r.next()*18)*(1-q),zz=(r.next()*30)*(1-q)+q*6;c.fillStyle=r.pick(e.cols);c.globalAlpha=0.9;c.fillRect(e.x+Math.cos(a)*rr-1,e.y+Math.sin(a)*rr*0.6-zz-1,2,1.6);}
  c.globalAlpha=1;c.globalCompositeOperation='lighter';VFX.glow(c,e.x,e.y-6,10+12*q,XGOLD,0.5*q);c.restore();};
Object.assign(ZONE_DRAW,{
  xsanct(c,z,t,lw){const R=z.r,H=R*0.85,k=Math.min(1,z.age/0.35,(z.dur-z.age)/0.5),f=Math.max(0,z.pool/z.max),fl=f<0.3?0.6+0.4*Math.sin(t*30):1,A=k*fl;c.save();
    c.fillStyle=`rgba(${XSC},${0.06*A})`;c.beginPath();c.ellipse(z.x,z.y,R,R*0.6,0,0,TAU);c.fill();c.globalCompositeOperation='lighter';
    c.fillStyle=`rgba(${XGOLD},${0.05*A})`;c.beginPath();c.ellipse(z.x,z.y,R,H,0,Math.PI,TAU);c.fill();
    const P=(th,ph)=>[z.x+R*Math.cos(ph)*Math.cos(th),z.y+R*0.6*Math.cos(ph)*Math.sin(th)-H*Math.sin(ph)];
    for(let j=0;j<4;j++){const ph=j*Math.PI/8,rx=R*Math.cos(ph),cy=z.y-H*Math.sin(ph);c.strokeStyle=`rgba(${j?XGOLD:XSC},${(j?0.35:0.6)*A})`;c.lineWidth=lw*(j?1:2);c.beginPath();c.ellipse(z.x,cy,rx,rx*0.6,0,0,TAU);c.stroke();}
    for(let j=0;j<12;j++){const th=j*TAU/12+t*0.15,front=Math.sin(th)>0;c.strokeStyle=`rgba(${front?XGOLD:XSC},${(front?0.38:0.16)*A})`;c.lineWidth=lw*(front?1.2:0.8);c.beginPath();for(let i=0;i<=8;i++){const[x,y]=P(th,i*Math.PI/16);i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    c.strokeStyle=`rgba(${XSC},${0.55*A})`;c.lineWidth=lw*1.6;c.beginPath();c.ellipse(z.x,z.y,R,H,0,Math.PI,TAU);c.stroke();
    c.strokeStyle=`rgba(${XWHITE},${0.45*A})`;c.lineWidth=0.6;for(let j=0;j<16;j++){const th=-t*0.4+j*TAU/16,[x,y]=P(th,0.12);drawGlyph(c,x,y,2.2,th,j+80);}
    for(const q of z.rip){const u=q.age/0.6,rr=q.r*(0.4+u);c.strokeStyle=`rgba(${q.hot?XWHITE:XGOLD},${0.85*(1-u)})`;c.lineWidth=lw*(q.hot?2.4:1.4);c.beginPath();c.ellipse(q.x,q.y-q.z,rr,rr*0.7,0,0,TAU);c.stroke();VFX.glow(c,q.x,q.y-q.z,rr*1.4,XGOLD,0.4*(1-u));}
    c.restore();},
  xwall(c,z,t,lw){const W=z.W;if(!W)return;const k=Math.min(1,z.age/0.25,(z.dur-z.age)/0.4),f=Math.max(0,W.pool/W.max),fl=f<0.3?0.55+0.45*Math.sin(t*28):1,A=k*fl,H=40,hot=Math.min(1,W.heat/1.5);if(A<=0.01)return;
    const P=W.segs.map(s=>[s.x,s.y]);c.save();c.fillStyle=`rgba(${XSC},${(0.22+0.12*hot)*A})`;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=P.length-1;i>=0;i--)c.lineTo(P[i][0],P[i][1]-H);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';c.fillStyle=`rgba(${XGOLD},${(0.1+0.25*hot)*A})`;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]-H*0.2):c.moveTo(p[0],p[1]-H*0.2));for(let i=P.length-1;i>=0;i--)c.lineTo(P[i][0],P[i][1]-H*0.8);c.closePath();c.fill();
    for(const[h,col,w]of[[H,XGOLD,2.4],[H*0.5,XWHITE,1],[0,XSC,3]]){c.strokeStyle=`rgba(${col},${(0.55+0.4*hot)*A})`;c.lineWidth=lw*w;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]-h):c.moveTo(p[0],p[1]-h));c.stroke();}
    c.strokeStyle=`rgba(${XWHITE},${0.5*A})`;c.lineWidth=0.6;P.forEach((p,i)=>{if(i%3===1)drawGlyph(c,p[0],p[1]-H*0.62,2.2,W.ang+t*0.5,i+50);});
    c.globalCompositeOperation='source-over';for(const C of W.cracks){const i=Math.floor(C.u*(P.length-1)),p=P[i],r=new RNG(C.seed|0);c.strokeStyle=`rgba(255,250,235,${0.85*A})`;c.lineWidth=0.8;c.beginPath();let x=p[0],y=p[1]-H*0.85;c.moveTo(x,y);for(let s=0;s<5;s++){x+=r.range(-3,3);y+=H*0.15;c.lineTo(x,y);}c.stroke();}
    c.globalCompositeOperation='lighter';for(const q of W.rip){const u=q.age/0.55,rr=q.r*(0.4+u);c.strokeStyle=`rgba(${q.hot?XWHITE:XGOLD},${0.9*(1-u)})`;c.lineWidth=lw*(q.hot?2.6:1.4);c.beginPath();c.ellipse(q.x,q.y-q.z,rr*0.6,rr,0,0,TAU);c.stroke();VFX.glow(c,q.x,q.y-q.z,rr*1.5,q.hot?XWHITE:XGOLD,0.45*(1-u));}
    c.restore();},
  xmend(c,z,t,lw){const u=z.age/z.dur,rr=z.r*smooth01(Math.min(1,u*1.4)),k=1-u;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XGOLD},${0.7*k})`;c.lineWidth=lw*3;c.beginPath();c.ellipse(z.x,z.y,rr,rr*0.6,0,0,TAU);c.stroke();
    c.strokeStyle=`rgba(159,226,184,${0.5*k})`;c.lineWidth=lw*1.4;c.beginPath();c.ellipse(z.x,z.y,rr*0.8,rr*0.48,0,0,TAU);c.stroke();VFX.ground(c,z.x,z.y,rr,XGOLD,0.25*k);
    for(let j=0;j<14;j++){const a=j*TAU/14+u;drawGlyph(c,z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6-u*10,2.2,a,j+90);}c.restore();},
  xpur(c,z,t,lw){const u=z.age/z.dur,rr=z.r*(1-0.6*smooth01(u)),k=1-u;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XWHITE},${0.8*k})`;c.lineWidth=lw*2.6;c.beginPath();c.ellipse(z.x,z.y,rr,rr*0.6,0,0,TAU);c.stroke();
    c.strokeStyle=`rgba(${XGOLD},${0.55*k})`;c.lineWidth=0.7;for(let j=0;j<18;j++){const a=j*TAU/18-u*3;drawGlyph(c,z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6,2.4,a,j+20);}c.restore();},
  xrebuild(c,z,t,lw){const k=Math.min(1,z.age/0.3,(z.dur-z.age)/0.4);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XGOLD},${0.5*k})`;c.lineWidth=lw*1.4;c.setLineDash([5*lw,4*lw]);c.beginPath();c.ellipse(z.x,z.y,z.r,z.r*0.6,0,0,TAU);c.stroke();c.setLineDash([]);
    for(const it of z.items){if(it.done)continue;c.strokeStyle=`rgba(${XSC},${0.6*k})`;c.lineWidth=lw;c.beginPath();c.ellipse(it.x,it.y,9,5.4,0,0,TAU);c.stroke();drawGlyph(c,it.x,it.y,2.6,t,(it.e.id%9)+10);}c.restore();},
});
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);const M=g.abilities;if(!M)return;const lw=1/cam.zoom,vv=expand(v,40);c.save();c.globalCompositeOperation='lighter';
  // proteções ativas (em quem estiver protegido)
  for(const a of g.combat.allActors()){if(!a.combat||!inRect(vv,a.x,a.y))continue;const S=a.combat.status;
    if(S.has('protDimensional')){for(let j=0;j<10;j++){const ang=t*1.1+j*TAU/10;c.strokeStyle=`rgba(${XGOLD},.55)`;c.lineWidth=0.6;drawGlyph(c,a.x+Math.cos(ang)*12,a.y+Math.sin(ang)*7,1.6,ang,j+100);}
      c.strokeStyle=`rgba(${XGOLD},.22)`;c.lineWidth=lw;for(const s of[-1,1]){c.beginPath();c.moveTo(a.x+s*11,a.y);c.lineTo(a.x+s*9,a.y-34-(a.z||0));c.stroke();}}
    if(S.has('resRealidade')){const z=a.z||0;for(let j=0;j<4;j++){const ang=-t*1.6+j*TAU/4,x=a.x+Math.cos(ang)*14,y=a.y-16-z+Math.sin(ang)*5;c.strokeStyle=`rgba(${XWHITE},.6)`;c.lineWidth=0.7;c.beginPath();c.moveTo(x,y-3);c.lineTo(x+2,y);c.lineTo(x,y+3);c.lineTo(x-2,y);c.closePath();c.stroke();}
      c.strokeStyle=`rgba(${XGOLD},${0.25+0.1*Math.sin(t*3)})`;c.lineWidth=lw*1.2;c.beginPath();c.ellipse(a.x,a.y-16-z,10,20,0,0,TAU);c.stroke();}}
  const o=M.o,W=M.ward;
  if(W&&W.xrefl){const X=W.xrefl,R=36,f=X.bud/XRB.mira_x_reflexao.budMax(M);c.strokeStyle=`rgba(${XGOLD},${0.25+0.25*f})`;c.lineWidth=lw*1.2;c.beginPath();c.ellipse(o.x,o.y-12,R,R*0.75,0,0,TAU);c.stroke();
    for(let j=0;j<12;j++){const a=j*TAU/12+t*0.3,x=o.x+Math.cos(a)*R,y=o.y-12+Math.sin(a)*R*0.75;c.beginPath();for(let s=0;s<6;s++){const b=s*TAU/6;s?c.lineTo(x+Math.cos(b)*3.2,y+Math.sin(b)*2.4):c.moveTo(x+Math.cos(b)*3.2,y+Math.sin(b)*2.4);}c.closePath();c.stroke();}
    for(const q of X.fl){const u=q.age/0.4,x=o.x+Math.cos(q.a)*R,y=o.y-12+Math.sin(q.a)*R*0.75;VFX.glow(c,x,y,10*(1-u)+4,q.over?XSC:XWHITE,0.8*(1-u));}}
  const rg=M.find('mira_x_regen');if(rg&&rg.phase==='manutencao'){const z=o.z||0;for(let j=0;j<3;j++){const ph=t*2+j*2.1;c.strokeStyle=`rgba(${XGOLD},.45)`;c.lineWidth=0.7;c.beginPath();for(let i=0;i<=10;i++){const u=i/10,x=o.x+Math.cos(ph+u*6)*8,y=o.y-z-u*30+Math.sin(ph+u*6)*3;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    VFX.glow(c,o.x,o.y-z-16,14,'159,226,184',0.25+0.1*Math.sin(t*4));}
  c.restore();};}
// ao sair do Caos Absoluto, a barreira e a âncora se desfazem (os campos de 8RC já cancelam as habilidades em andamento)
{const DA=AbsoluteManager.prototype.deactivate;AbsoluteManager.prototype.deactivate=function(q){const M=this.M;if(this.active&&M._xwall)xWallRemove(M._xwall,null);return DA.call(this,q);};}

// 8RD.6 Ícones
Object.assign(ICON_COLORS,Object.fromEntries(XR_IDS.map((id,i)=>[id,i<5?'#f7c780':'#9fe2b8'])));
Object.assign(ICON_DRAW,{
  mira_x_santuario:XI((c,s)=>{c.beginPath();c.arc(s/2,s*0.7,s*0.38,Math.PI,TAU);c.stroke();c.beginPath();c.moveTo(s*0.08,s*0.7);c.lineTo(s*0.92,s*0.7);c.stroke();c.beginPath();c.ellipse(s/2,s*0.7,s*0.16,s*0.36,0,Math.PI,TAU);c.stroke();}),
  mira_x_barreira:XI((c,s)=>{c.beginPath();c.arc(s/2,s*0.9,s*0.5,-2.4,-0.74);c.stroke();c.beginPath();c.arc(s/2,s*0.9,s*0.36,-2.4,-0.74);c.stroke();c.beginPath();c.moveTo(s*0.45,s*0.42);c.lineTo(s*0.52,s*0.55);c.lineTo(s*0.47,s*0.62);c.stroke();}),
  mira_x_reflexao:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.22,0,TAU);c.stroke();for(const a of[0.3,2.4,4.4]){c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.46,s/2+Math.sin(a)*s*0.46);c.lineTo(s/2+Math.cos(a)*s*0.26,s/2+Math.sin(a)*s*0.26);c.lineTo(s/2+Math.cos(a+0.6)*s*0.44,s/2+Math.sin(a+0.6)*s*0.44);c.stroke();}}),
  mira_x_protdim:XI((c,s)=>{c.beginPath();c.ellipse(s/2,s*0.78,s*0.38,s*0.12,0,0,TAU);c.stroke();c.beginPath();c.ellipse(s/2,s*0.42,s*0.12,s*0.22,0,0,TAU);c.stroke();for(const x of[0.16,0.84]){c.beginPath();c.moveTo(s*x,s*0.74);c.lineTo(s*x,s*0.16);c.stroke();}}),
  mira_x_resreal:XI((c,s)=>{c.beginPath();c.moveTo(s/2,s*0.1);c.lineTo(s*0.78,s/2);c.lineTo(s/2,s*0.9);c.lineTo(s*0.22,s/2);c.closePath();c.stroke();c.beginPath();c.moveTo(s/2,s*0.3);c.lineTo(s/2,s*0.7);c.moveTo(s*0.36,s*0.58);c.lineTo(s/2,s*0.7);c.lineTo(s*0.64,s*0.58);c.stroke();}),
  mira_x_regen:XI((c,s)=>{c.beginPath();c.moveTo(s/2,s*0.18);c.lineTo(s/2,s*0.82);c.moveTo(s*0.18,s/2);c.lineTo(s*0.82,s/2);c.stroke();c.beginPath();c.arc(s/2,s/2,s*0.38,0,TAU*0.8);c.stroke();}),
  mira_x_restaura:XI((c,s)=>{for(const r of[0.16,0.3,0.44]){c.beginPath();c.ellipse(s/2,s*0.62,s*r,s*r*0.5,0,0,TAU);c.stroke();}c.beginPath();c.moveTo(s/2,s*0.56);c.lineTo(s/2,s*0.14);c.moveTo(s*0.38,s*0.26);c.lineTo(s/2,s*0.14);c.lineTo(s*0.62,s*0.26);c.stroke();}),
  mira_x_purifica:XI((c,s)=>{c.beginPath();c.ellipse(s/2,s*0.8,s*0.36,s*0.1,0,0,TAU);c.stroke();c.strokeRect(s*0.42,s*0.14,s*0.16,s*0.6);for(const a of[0.5,2.6]){c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.2,s*0.4);c.lineTo(s/2+Math.cos(a)*s*0.4,s*0.3);c.stroke();}}),
  mira_x_reconstroi:XI((c,s)=>{c.strokeRect(s*0.3,s*0.42,s*0.4,s*0.4);c.beginPath();c.moveTo(s*0.3,s*0.42);c.lineTo(s/2,s*0.26);c.lineTo(s*0.7,s*0.42);c.stroke();for(const[x,y]of[[0.12,0.2],[0.86,0.18],[0.14,0.66],[0.88,0.7]]){c.beginPath();c.moveTo(s*x,s*y);c.lineTo(s*(x+(x<0.5?0.1:-0.1)),s*(y+0.05));c.stroke();}}),
});

// 8RD.7 Sons próprios (procedurais)
Object.assign(SFX,{
  xSanct:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:110,f1:220,dur:1,g:0.12*g,a:0.2});S.tone(o,t,{type:'triangle',f0:440,f1:660,dur:0.9,g:0.05*g,a:0.2});S.hiss(o,t,{dur:0.6,g:0.05*g,type:'bandpass',f:1500});},
  xWall:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:90,f1:180,dur:0.4,g:0.1*g});S.tone(o,t,{type:'sine',f0:660,f1:880,dur:0.35,g:0.05*g});},
  xGuard:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:520,f1:520,dur:0.5,g:0.05*g,a:0.05});S.tone(o,t,{type:'sine',f0:780,f1:760,dur:0.6,g:0.04*g});},
  xMend:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:392,f1:784,dur:0.7,g:0.07*g,a:0.1});S.tone(o,t+0.12,{type:'sine',f0:523,f1:1046,dur:0.6,g:0.05*g,a:0.1});},
  xPurify:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:880,f1:660,dur:0.8,g:0.06*g,a:0.05});S.tone(o,t,{type:'sine',f0:1320,f1:990,dur:0.8,g:0.03*g});},
  xRebuild:(S,o,t,g)=>{for(let i=0;i<4;i++)S.tone(o,t+i*0.18,{type:'triangle',f0:300+i*120,f1:360+i*140,dur:0.15,g:0.05*g});S.hiss(o,t,{dur:0.8,g:0.04*g,type:'bandpass',f:800,f1:2400});},
});
