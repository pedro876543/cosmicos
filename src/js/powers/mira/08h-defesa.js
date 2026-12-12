/* ---------- 8H. DEFESA MÁGICA (ETAPA 11B) ----------
   Escudo Escarlate direcional (E), Cúpula Mágica, Barreira Projetada (X), Interceptação Telecinética, Reflexão Mágica,
   Absorção de Energia e Defesa Instintiva. Reaproveita a defesa do combate, projéteis, estados, zonas e o motor de habilidades. */

// 8H.1 Estado defensivo da Mira (escudo, cúpula, barreiras, projéteis interceptados, energia armazenada)
class Ward{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.broken=0;this.dome=null;this.walls=[];this.caught=[];this.stored=0;this.storedT=0;this.mirror=null;this.absorbing=false;this.instT=0;this.ripples=[];this.pool=this.shieldMax();}
  lv(id){return this.M.lv(id);}
  shieldMax(){return 55*this.M.dom('mira_escudo','tamanho')*(1+0.12*(this.lv('mira_escudo')-1));}
  ripple(x,y,z,r,col){this.ripples.push({x,y,z,r:r||10,age:0,dur:0.45,col:col||'255,80,100'});if(this.ripples.length>24)this.ripples.shift();}
  // Escudo direcional: resistência própria, consome energia ao receber golpes, enfraquece e quebra
  guardBlock(h,base){const cb=this.o.combat,cs=this.g.combat,inf=this.M.infinite();if(this.pool<=0)return'break';const cost=Math.round(2+base*0.22);
    if(!inf&&!cb.spend(cost)){return'break';}this.pool-=base*(h.proj?0.8:1.1);const a=cb.guardYaw,o=this.o;this.ripple(o.x+Math.cos(a)*11,o.y+Math.sin(a)*11,14+(o.z||0),8+Math.min(10,base*0.4));cs.sfx.play('shieldHit',o,0.8);
    this.M.gainXp('mira_escudo',0.5);if(this.pool<=0){this.pool=0;this.broken=2.2;cs.fx.burst('cBurstSmall',o.x+Math.cos(a)*11,o.y+Math.sin(a)*11,14,{scale:0.8});cs.fx.text(o.x,o.y,46,'escudo rompido','#ffd27a',10);this.M.note('Escudo Escarlate rompido');return'break';}return'block';}
  // Cúpula: bloqueia projéteis que entram, reduz golpes vindos de fora, afasta inimigos, protege NPCs dentro
  domeUpdate(dt){const D=this.dome,o=this.o,g=this.g,cs=g.combat;if(!D)return;D.x=o.x;D.y=o.y;D.t+=dt;const R=D.R;
    for(const a of cs.allActors()){if(a===o||!a.combat||!a.combat.alive)continue;const d=Math.hypot(a.x-D.x,a.y-D.y);
      if(a.enemy&&d<R+a.radius){const n=norm(a.x-D.x,a.y-D.y);a.kv.x+=n.x*260*dt*4;a.kv.y+=n.y*260*dt*4;if(d<R-2){a.x=D.x+n.x*(R+a.radius);a.y=D.y+n.y*(R+a.radius);}}
      else if(!a.enemy&&d<R)a.combat.status.add('resguardado',{dur:0.3,source:o});}
    o.combat.status.add('resguardado',{dur:0.3,source:o});if(D.pool<=0){this.dropDome('resistência esgotada');}}
  dropDome(reason){if(!this.dome)return;const D=this.dome;this.dome=null;const cs=this.g.combat;cs.fx.burst('cBurst',D.x,D.y,10,{scale:D.R/40});cs.sfx.play('tetherSnap',D);if(reason)this.M.note(`Cúpula Mágica desfeita: ${reason}`);
    const r=this.M.runs.find(r=>r.id==='mira_cupula'&&r.phase!=='recuperacao');if(r)this.M.finish(r,reason||'encerrada');}
  // Barreira projetada: segmento físico temporário (bloqueia movimento, visão e ataques; projéteis da Mira atravessam)
  placeWall(x,y,ang,o2={}){const g=this.g,L=this.lv('mira_barreira'),len=(40+6*(L-1))*(o2.len||1),pool=150*this.M.dom('mira_barreira','tamanho')*(1+0.15*(L-1)),dur=8*this.M.dom('mira_barreira','duracao');
    if(this.walls.length>=1+Math.floor((L-1)/3))this.removeWall(this.walls[0],'substituída');
    const W={x,y,ang,len,pool,max:pool,t:0,dur,segs:[],team:this.o.combat.team};const n=Math.ceil(len/6);
    for(let i=0;i<=n;i++){const u=i/n-0.5,sx=x+Math.cos(ang)*len*u,sy=y+Math.sin(ang)*len*u,seg={kind:'wardWall',collider:{type:'circle',x:sx,y:sy,r:3.6,top:34},x:sx,y:sy,wall:W,ward:this,passTeam:W.team,name:'Barreira Projetada'};
      g.world.colHash.insert(seg,colAABB(seg.collider));W.segs.push(seg);}
    for(const a of g.combat.allActors()){for(const s of W.segs){const d=Math.hypot(a.x-s.x,a.y-s.y);if(d<a.radius+4){const nx=-Math.sin(ang),ny=Math.cos(ang),side=Math.sign((a.x-x)*nx+(a.y-y)*ny)||1;a.x+=nx*side*(a.radius+5-d);a.y+=ny*side*(a.radius+5-d);}}}
    this.walls.push(W);g.combat.fx.burst('cMuzzleBig',x,y,4,{scale:1.2});g.combat.sfx.play('wardWall',W);this.M.note(`Barreira Projetada (${Math.round(len)} px, ${dur.toFixed(0)} s)`);this.M.gainXp('mira_barreira',2);return W;}
  removeWall(W,reason){const g=this.g;for(const s of W.segs){s._removed=true;g.world.colHash.remove(s,colAABB(s.collider));}this.walls=this.walls.filter(w=>w!==W);g.combat.fx.burst('cBurstSmall',W.x,W.y,10,{scale:W.len/40});if(reason)this.M.note(`Barreira desfeita: ${reason}`);}
  wallHit(W,p){W.pool-=p.damage;this.ripple(p.x,p.y,p.z,9,'255,110,130');this.g.combat.sfx.play('shieldHit',p,0.5);if(W.pool<=0)this.removeWall(W,'resistência esgotada');}
  // Interceptação: projéteis presos no ar; podem ser liberados ou redirecionados
  catchUpdate(dt){const o=this.o,cs=this.g.combat,r=this.M.runs.find(r=>r.id==='mira_intercepta'&&r.phase==='manutencao');
    if(r){const L=this.lv('mira_intercepta'),max=2+L,R=48*this.M.dom('mira_intercepta','alcance');r.R=R;
      for(const p of cs.projectiles.list){if(p.dead||p.frozen||p.team===o.combat.team||this.caught.length>=max)continue;if(Math.hypot(p.x-o.x,p.y-o.y)<R){p.frozen=true;p.ph=Math.random()*9;p.fx0=p.x;p.fy0=p.y;p.fz0=p.z;this.caught.push(p);this.ripple(p.x,p.y,p.z,7,'255,170,190');cs.sfx.play('tkGrab',p,0.5);this.M.note('Interceptação: projétil suspenso');this.M.gainXp('mira_intercepta',1);}}}
    const t=cs.time;for(const p of this.caught){p.x=p.fx0+Math.sin(t*3+p.ph)*1.5;p.y=p.fy0+Math.cos(t*2.6+p.ph)*1;p.z=p.fz0+Math.sin(t*4+p.ph)*1.2;}this.caught=this.caught.filter(p=>!p.dead);}
  redirect(){if(!this.caught.length)return false;const o=this.o,cs=this.g.combat,a=this.M.aim(),w=this.g.mouseWorld;
    for(const p of this.caught){const ang=Math.atan2(w.y-p.y,w.x-p.x);p.frozen=false;p.team=o.combat.team;p.owner=o;p.dx=Math.cos(ang);p.dy=Math.sin(ang);p.traveled=0;p.speed=(p.speed||300)*1.15;p.hitSet=new Set();p.hits=0;p.t=0;p.trail.length=0;p.redirected=true;cs.fx.burst('cMuzzle',p.x,p.y,p.z,{dir:ang});}
    this.M.note(`Interceptação: ${this.caught.length} projétil(eis) redirecionado(s)`);this.M.emit('combo:redirecionado',{n:this.caught.length});this.caught=[];cs.sfx.play('tkThrow',o);return true;}
  releaseCaught(){const cs=this.g.combat;for(const p of this.caught){p.frozen=false;cs.projectiles.end(p,'fizzle');}this.caught=[];}
  projCheck(p){const o=this.o,M=this.M,g=this.g,cs=g.combat,cb=o.combat,d=Math.hypot(p.x-o.x,p.y-o.y);
    if(this.dome&&d<this.dome.R){const D=this.dome;D.pool-=p.damage;this.ripple(p.x,p.y,p.z,10,'255,120,140');cs.projectiles.end(p,'block');cs.fx.burst('cHit',p.x,p.y,p.z,{scale:0.6});cs.sfx.play('shieldHit',p,0.6);M.gainXp('mira_cupula',0.5);if(D.pool<=0)this.dropDome('resistência esgotada');return true;}
    // Reflexão: espelho rúnico diante da Mira devolve projéteis na direção da mira; ataques acima da capacidade rompem o espelho
    if(this.mirror&&d<26&&Math.abs(angDiff(M.aim(),Math.atan2(p.y-o.y,p.x-o.x)))<1.05){const L=M.lv('mira_reflexao'),cap=(14+5*(L-1))*M.power(),mul=p.dtype==='energetico'?1.1:0.75;
      if(p.damage>cap){this.mirror=null;const r=M.runs.find(r=>r.id==='mira_reflexao');if(r)M.cancel(r,'espelho rompido');cb.status.add('atordoado',{dur:0.45,source:p.owner});p.damage*=0.5;cs.fx.burst('cBurstSmall',p.x,p.y,p.z);M.note('Reflexão: ataque forte demais rompeu o espelho');return false;}
      const a=M.aim();p.team=cb.team;p.owner=o;p.dx=Math.cos(a);p.dy=Math.sin(a);p.traveled=0;p.damage*=mul;p.hitSet=new Set();p.hits=0;p.t=0;p.trail.length=0;p.x=o.x+p.dx*27;p.y=o.y+p.dy*27;
      this.ripple(p.x,p.y,p.z,9,'255,220,230');cs.sfx.play('reflect',o);M.note(`Reflexão: ${p.def.label||'projétil'} devolvido`);M.emit('defesa:refletido',{p});M.gainXp('mira_reflexao',1);return true;}
    // Absorção: só ataques energéticos
    if(this.absorbing&&d<20&&p.dtype==='energetico'){this.absorb(p);return true;}
    return false;}
  // Absorção: energia armazenada (limite; excesso causa recuo) que fortalece o próximo ataque
  maxStore(){return 60+10*(this.lv('mira_absorcao')-1);}
  absorb(p){const o=this.o,cs=this.g.combat,cb=o.combat,amt=p.damage*(p.intensity??1);cs.projectiles.end(p,'block');cb.attrs.en=Math.min(cb.attrs.get('enMax'),cb.attrs.en+amt*0.5);this.stored+=amt*0.8;this.storedT=0;
    fxConverge(cs.fx,o.x,o.y,14,22,6,['255,80,100','255,190,200'],{dur:0.25,dz:8});this.ripple(o.x,o.y,14,9,'255,190,200');cs.sfx.play('absorb',o);this.M.gainXp('mira_absorcao',1);this.M.emit('defesa:absorvido',{amt});
    if(this.stored>this.maxStore()){const over=this.stored-this.maxStore();this.stored=this.maxStore();cs.damage.apply(o,{type:'energetico',amount:Math.min(12,over*0.4),dir:{x:0,y:1},stagger:0.4,label:'Sobrecarga de absorção',unblockable:true});this.M.note('Absorção: limite excedido (sobrecarga)');}}
  consumeBoost(){if(this.stored<1)return 1;const b=1+this.stored/100;this.M.note(`Energia absorvida liberada: ataque ×${b.toFixed(2)}`);this.M.emit('combo:absorcao',{b});this.stored=0;return b;}
  update(dt){const o=this.o,cb=o.combat,cs=this.g.combat;
    if(this.broken>0)this.broken-=dt;if(!cb.defending&&this.broken<=0)this.pool=Math.min(this.shieldMax(),this.pool+this.shieldMax()*0.25*dt);
    if(cb.defending)cb.guardYaw=this.M.aim();
    this.domeUpdate(dt);for(const W of this.walls.slice()){W.t+=dt;if(W.t>=W.dur)this.removeWall(W,null);}this.catchUpdate(dt);
    if(this.stored>0){this.storedT+=dt;if(this.storedT>6)this.stored=Math.max(0,this.stored-8*dt);}
    this.instT=Math.max(0,this.instT-dt);for(const r of this.ripples)r.age+=dt;this.ripples=this.ripples.filter(r=>r.age<r.dur);}
  clear(){this.dropDome(null);for(const W of this.walls.slice())this.removeWall(W,null);this.releaseCaught();this.stored=0;this.mirror=null;}
}
STATUS_DEFS.resguardado={label:'Resguardado',icon:'◍',color:'#ff8a9a',dmgTakenMul:0.45,stack:'refresh',cancelOn:['derrotado']};
const DEF_IDS=['mira_escudo','mira_cupula','mira_barreira','mira_intercepta','mira_reflexao','mira_absorcao','mira_instintiva'];

// 8H.2 Integração com o dano: direção do escudo, bloqueio total de projéteis, reflexão, absorção e defesa instintiva
const _dmgApply11b=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){const M=t&&t.abilities,W=M&&M.ward;
  if(W&&t.combat&&t.combat.alive&&h&&h.amount>0&&!h.unblockable){const cb=t.combat,cs=this.cs;
    if(!cb.defending&&!cb.status.has('resguardado')&&W.instT<=0&&M.passives&&M.passives.has('mira_instintiva')){const L=M.lv('mira_instintiva'),low=cb.attrs.hp<cb.attrs.get('hpMax')*0.6;
      if((h.amount>=14||(low&&h.amount>=7))&&(M.infinite()||cb.attrs.en>=10)){if(!M.infinite())cb.spend(10);W.instT=Math.max(5,14-L*1.2);h=Object.assign({},h,{amount:h.amount*(0.4-0.03*(L-1))});
        cs.fx.burst('cOrbStage',t.x,t.y,14,{scale:1.2});W.ripple(t.x,t.y,14,14,'255,200,210');cs.sfx.play('shieldHit',t);M.note('Defesa Instintiva: proteção automática');M.emit('defesa:instintiva',{});M.gainXp('mira_instintiva',2);}}}
  return _dmgApply11b.call(this,t,h);};
const _pColl11b=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){const all=this.list,fr=all.filter(p=>p.frozen);
  if(fr.length)this.list=all.filter(p=>!p.frozen);try{_pColl11b.call(this,dt);}finally{if(fr.length)this.list=this.list.concat(fr.filter(p=>!p.dead));}
};

// Cada subpasso do projétil passa primeiro pelas defesas da Mira (cúpula, espelho, absorção) antes de testar colisões
const _pCol11b=ProjectileSystem.prototype.collide;ProjectileSystem.prototype.collide=function(p){const P=this.g.player,M=P&&P.abilities,W=M&&M.ward;
  if(W&&!p.dead&&!p.frozen&&P.combat.alive&&p.team!==P.combat.team&&W.projCheck(p))return;return _pCol11b.call(this,p);};
const _cbUpA11b=Combatant.prototype.upperAnim;Combatant.prototype.upperAnim=function(){const W=this.o.abilities&&this.o.abilities.ward;if(W&&this.defending&&!this.action)return{name:'shield',u:0.5,a:this.guardYaw??this.o.facing};return _cbUpA11b.call(this);};
const _abUpd11b=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){_abUpd11b.call(this,dt);if(this.ward)this.ward.update(dt);};
// Energia armazenada fortalece o próximo poder ofensivo (inclui a Esfera Instável)
const _abExec11b=AbilityManager.prototype.execute;AbilityManager.prototype.execute=function(r){if(this.ward&&r.def.categoria==='ofensiva'&&this.ward.stored>=1){this._boost=this.ward.consumeBoost();try{return _abExec11b.call(this,r);}finally{this._boost=1;}}return _abExec11b.call(this,r);};
const _abPow11b=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){return _abPow11b.call(this)*(this._boost||1);};

// 8H.3 Habilidades defensivas (dados)
const DEF_BASE=Object.assign({},MIRA_BASE,{categoria:'defensiva',dominio:{max:7},canais:['aura'],maos:'dir',
  origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'inspirada no tipo de escudo e proteção mágica de feiticeiras de quadrinhos e filmes; mecânicas, nomes e visuais criados para o jogo'}});
Object.assign(ABILITY_DEFS,{
  mira_escudo:Object.assign({},DEF_BASE,{id:'mira_escudo',nome:'Escudo Escarlate',nomeEn:'Crimson Ward',icone:'mira_escudo',sub:'Escudos',
    desc:'Segure E para erguer um escudo de energia voltado para o cursor. Bloqueia projéteis por completo, reduz golpes físicos e gasta energia a cada ataque recebido. Tem resistência própria: enfraquece e se rompe quando ela acaba, recarregando depois. Dá para andar enquanto defende.',
    ativacao:'segurar',alvo:'direcao',alcance:0,intensidade:{fonte:'dominio'},custo:0,recarga:0.15,preparo:0,recuperacao:0,anim:null,moveMul:1,canais:[],ctrlTxt:'Segure E (ou o botão direito quando equipada) · o cursor define a direção',
    consumoTxt:'2 + 22% do dano de cada ataque bloqueado (mais 3/s mantido)',vfx:'Painel curvo translúcido com hexágonos, ondulações nos impactos, estilhaços ao romper',sfx:'Zumbido e impacto abafado',cancelaEm:['derrota'],compat:['*'],
    ambiente:'Bloqueia projéteis de qualquer tipo pela frente; golpes físicos são reduzidos',evolucao:'Resistência maior e ângulo de cobertura mais largo a cada nível.'}),
  mira_cupula:Object.assign({},DEF_BASE,{id:'mira_cupula',nome:'Cúpula Mágica',nomeEn:'Crimson Dome',icone:'mira_cupula',sub:'Barreiras',
    desc:'Liga e desliga uma cúpula ao redor da Mira. Protege em todas as direções: bloqueia projéteis que tentam entrar, reduz o dano de quem está dentro (incluindo NPCs próximos) e afasta inimigos. Consome energia continuamente e se desfaz quando a resistência acaba.',
    ativacao:'alternancia',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:12,custoPorSeg:5,recarga:3,preparo:0.25,recuperacao:0.2,anim:'tklift2',maos:'ambas',moveMul:0.8,area:28,
    vfx:'Esfera translúcida com padrão hexagonal e ondulações onde é atingida',sfx:'Zumbido grave contínuo',cancelaEm:['derrota','energia'],compat:['*'],ambiente:'Pessoas dentro recebem 45% do dano; inimigos são empurrados para fora',evolucao:'Raio e resistência crescem com o domínio.'}),
  mira_barreira:Object.assign({},DEF_BASE,{id:'mira_barreira',nome:'Barreira Projetada',nomeEn:'Projected Barrier',icone:'mira_barreira',sub:'Barreiras',
    desc:'Ergue uma parede de energia num ponto do cenário. Ela bloqueia passagem, visão e ataques inimigos, protegendo quem está atrás; os disparos da Mira atravessam. Pela barra, a rolagem gira a orientação antes de confirmar; pela tecla X, surge na hora sob o cursor.',
    ativacao:'selecaoArea',alvo:'circulo',alcance:200,intensidade:{fonte:'dominio'},custo:16,recarga:4,preparo:0.2,recuperacao:0.2,area:22,anim:'conjure',moveMul:0.6,canais:['maos'],
    ctrlTxt:'X (instantânea sob o cursor) ou botão direito + rolagem para girar + botão esquerdo para posicionar',
    vfx:'Parede translúcida com hexágonos e ondulações',sfx:'Estalo cristalino',cancelaEm:['estado','derrota'],compat:['*'],ambiente:'Colisão real (pessoas, objetos e projéteis); bloqueia linha de visão; desaparece com o tempo ou ao esgotar a resistência',
    evolucao:'Comprimento, resistência e duração crescem; nível 4 permite 2 barreiras simultâneas e nível 7 permite 3.'}),
  mira_intercepta:Object.assign({},DEF_BASE,{id:'mira_intercepta',nome:'Interceptação Telecinética',nomeEn:'Kinetic Interception',icone:'mira_intercepta',sub:'Interceptação',
    desc:'Liga um campo telecinético: projéteis inimigos que chegam perto ficam suspensos no ar. O botão esquerdo os redireciona para o cursor; desligar o campo os libera e eles se desfazem.',
    ativacao:'alternancia',alvo:'proprio',alcance:48,intensidade:{fonte:'dominio'},custo:8,custoPorSeg:4,recarga:2,preparo:0,recuperacao:0.1,anim:null,moveMul:0.9,canais:['telecinese'],
    vfx:'Projéteis parados com aura e anel de captura',sfx:'Zumbido ao capturar',cancelaEm:['derrota','energia'],compat:['*'],ambiente:'Projéteis redirecionados passam a ser da Mira e atingem inimigos',evolucao:'Captura 2 + nível projéteis; raio cresce com o domínio.'}),
  mira_reflexao:Object.assign({},DEF_BASE,{id:'mira_reflexao',nome:'Reflexão Mágica',nomeEn:'Arcane Reflection',icone:'mira_reflexao',sub:'Reflexão',
    desc:'Segure para manter um espelho rúnico diante da Mira, voltado para o cursor. Projéteis que o atingem voltam na direção da mira — energéticos ficam mais fortes, físicos mais fracos. Ataques acima da capacidade rompem o espelho e atordoam a Mira.',
    ativacao:'segurar',alvo:'direcao',alcance:24,intensidade:{fonte:'dominio'},custo:6,custoPorSeg:6,recarga:2.5,preparo:0.1,recuperacao:0.15,anim:'tkpush',maos:'ambas',moveMul:0.6,canais:['maos','aura'],
    vfx:'Espelho rúnico com reflexos claros',sfx:'Tom cristalino ao refletir',cancelaEm:['estado','esquiva','derrota','energia'],compat:[],ambiente:'Considera tipo e força do ataque',evolucao:'Capacidade de reflexão cresce a cada nível.'}),
  mira_absorcao:Object.assign({},DEF_BASE,{id:'mira_absorcao',nome:'Absorção de Energia',nomeEn:'Energy Absorption',icone:'mira_absorcao',sub:'Absorção',
    desc:'Segure para absorver ataques energéticos que chegam: metade vira energia da Mira e o resto fica armazenado (até um limite; o excesso causa sobrecarga). A energia armazenada fortalece o próximo poder ofensivo, inclusive a Esfera Instável, e se dissipa aos poucos. Adaptação de jogabilidade.',
    ativacao:'segurar',alvo:'proprio',alcance:18,intensidade:{fonte:'dominio'},custo:4,custoPorSeg:3,recarga:1.5,preparo:0.08,recuperacao:0.15,anim:'tkpull',maos:'ambas',moveMul:0.6,canais:['maos','aura'],
    vfx:'Energia convergindo para as mãos e anel de energia armazenada',sfx:'Sucção grave',cancelaEm:['estado','esquiva','derrota'],compat:[],ambiente:'Só absorve ataques energéticos; físicos passam',evolucao:'Limite de armazenamento cresce (60 + 10 por nível).'}),
  mira_instintiva:Object.assign({},DEF_BASE,{id:'mira_instintiva',nome:'Defesa Instintiva',nomeEn:'Instinctive Ward',icone:'mira_instintiva',sub:'Passivas',
    desc:'Passiva (ativa enquanto o conjunto em que está equipada for o conjunto selecionado): quando um golpe forte vai acertar a Mira desprotegida — ou um golpe médio com a vida abaixo de 60% — uma pequena proteção surge sozinha e reduz o dano. Custa 10 de energia e tem recarga própria; não deixa a Mira invulnerável.',
    ativacao:'passiva',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},custo:10,recarga:12,preparo:0,recuperacao:0,anim:null,moveMul:1,canais:[],
    vfx:'Clarão esférico curto',sfx:'Zumbido curto',cancelaEm:[],compat:['*'],ambiente:'Condições: dano ≥ 14, ou ≥ 7 com vida abaixo de 60%; sem escudo ou cúpula ativos',evolucao:'Redução maior e recarga menor a cada nível.'}),
});

// 8H.4 Mecânicas
const wardOf=m=>m.ward;
Object.assign(ABILITY_BEHAVIORS,{
  mira_escudo:{start(m,r){m.note('Escudo Escarlate erguido');},tick(m,r){if(!m.o.combat.defending&&m.o.combat.cd.defend<=0)m.o.combat.setDefend(true);}},
  mira_cupula:{start(m,r){const W=wardOf(m),L=m.lv('mira_cupula');W.dome={x:m.o.x,y:m.o.y,R:m.areaOf(r.def)*m.power(),pool:120*m.dom('mira_cupula','tamanho')*(1+0.15*(L-1)),t:0};W.dome.max=W.dome.pool;
      m.g.combat.fx.burst('cOrbStage',m.o.x,m.o.y,10,{scale:1.6});m.g.combat.sfx.play('wardWall',m.o);m.note('Cúpula Mágica erguida');},
    tick(m,r){if(!wardOf(m).dome)m.finish(r,'cúpula desfeita');},end(m,r){wardOf(m).dropDome(null);}},
  mira_barreira:{execute(m,r){const o=m.o,p=r.target,a=r.wallAng??(Math.atan2(p.y-o.y,p.x-o.x)+Math.PI/2);wardOf(m).placeWall(p.x,p.y,a);}},
  mira_intercepta:{start(m){m.note('Interceptação ativa');},end(m){wardOf(m).releaseCaught();}},
  mira_reflexao:{start(m,r){wardOf(m).mirror={t:0};m.note('Reflexão Mágica erguida');},tick(m,r){if(!wardOf(m).mirror)m.finish(r,'espelho rompido');},end(m){wardOf(m).mirror=null;}},
  mira_absorcao:{start(m){wardOf(m).absorbing=true;},end(m){wardOf(m).absorbing=false;}},
});
// Escudo via botão direito: segurar a habilidade equivale a segurar E
const _pCtl11b=CombatSystem.prototype.playerControl;CombatSystem.prototype.playerControl=function(dt){const p=this.g.player,M=p.abilities;
  if(M&&M.ward&&M.find('mira_escudo')){const cb=p.combat;if(!cb.defending&&cb.can('defend')&&cb.cd.defend<=0&&!(cb.action&&cb.action.kind==='dodge')&&M.ward.broken<=0){if(cb.action)cb.interrupt('defesa');cb.setDefend(true);}this._forceDef=true;}else this._forceDef=false;
  return _pCtl11b.call(this,dt);};
// Escudo rompido não pode ser erguido até recarregar; a Mira usa a resistência do escudo em vez da regra padrão
const _setDef11b=Combatant.prototype.setDefend;Combatant.prototype.setDefend=function(on){const W=this.o.abilities&&this.o.abilities.ward;if(on&&W&&W.broken>0)return;
  if(!on&&W&&this.g.combat._forceDef&&this.o===this.g.player&&this.alive&&W.broken<=0&&!this.status.has('atordoado'))return;_setDef11b.call(this,on);if(W){this.guardBlock=on?(h,b)=>W.guardBlock(h,b):null;this.guardArc=on?1.2+0.06*(W.lv('mira_escudo')-1):null;if(on)this.guardYaw=W.M.aim();}};

// 8H.5 Animação do escudo e desenho das defesas
MIRA_POSES.shield=function(ch,i,S,C,cf,cr,shZ,L){const a=L.a??0,ux=Math.cos(a),uy=Math.sin(a);if(i>0)return V3(S.x+ux*8.2,S.y+uy*8.2,shZ+0.5+Math.sin(ch.time*4)*0.3);return V3(S.x+ux*5-cr.x*1.5,S.y+uy*5-cr.y*1.5,shZ-2.5);};
const _hs11b=Character.prototype.handSpreadFor;Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper;if(U&&U.name==='shield')return[0.7,1];return _hs11b.call(this);};
function hexPane(c,cx,cy,w,h,t,alpha,seed){c.save();c.beginPath();c.rect(cx-w/2,cy-h/2,w,h);c.clip();c.strokeStyle=`rgba(255,170,185,${alpha})`;c.lineWidth=0.5;const s=4.5;
  for(let y=cy-h/2-s;y<cy+h/2+s;y+=s*1.5)for(let x=cx-w/2-s,k=0;x<cx+w/2+s;x+=s*1.732,k++){const ox=(Math.round((y-cy)/(s*1.5))%2)*s*0.866;c.beginPath();for(let j=0;j<6;j++){const an=j*Math.PI/3+Math.PI/6;c.lineTo(x+ox+Math.cos(an)*s*0.95,y+Math.sin(an)*s*0.95);}c.closePath();c.stroke();}c.restore();}
function drawWard(c,g,t,lw){const M=g.abilities,W=M&&M.ward;if(!W)return;const o=M.o,cb=o.combat,oz=o.z||0;c.save();c.globalCompositeOperation='lighter';c.translate(0,-oz);
  if(cb.defending){const a=cb.guardYaw??o.facing,k=W.pool/W.shieldMax(),fl=k<0.3?0.5+0.5*Math.sin(t*30):1,cx=o.x+Math.cos(a)*11,cy=o.y+Math.sin(a)*11,half=cb.guardArc||1.2;
    c.strokeStyle=`rgba(255,90,110,${(0.5+0.4*k)*fl})`;c.lineWidth=2.2;c.beginPath();for(let j=0;j<=14;j++){const an=a-half*0.7+j/14*half*1.4,x=o.x+Math.cos(an)*11,y=o.y+Math.sin(an)*11*0.6-14;j?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
    c.fillStyle=`rgba(255,50,70,${0.12*fl+0.08*k})`;c.beginPath();for(let j=0;j<=14;j++){const an=a-half*0.7+j/14*half*1.4,x=o.x+Math.cos(an)*11,y=o.y+Math.sin(an)*11*0.6-14;j?c.lineTo(x,y-11):c.moveTo(x,y-11);}for(let j=14;j>=0;j--){const an=a-half*0.7+j/14*half*1.4;c.lineTo(o.x+Math.cos(an)*11,o.y+Math.sin(an)*11*0.6-3);}c.closePath();c.fill();
    hexPane(c,cx,cy-14,22,24,t,0.3*fl*(0.4+k),1);}
  if(W.dome){const D=W.dome,k=D.pool/D.max,R=D.R,pulse=0.5+0.5*Math.sin(t*3);c.fillStyle=`rgba(255,60,80,${0.05+0.03*pulse})`;c.beginPath();c.ellipse(D.x,D.y-R*0.35,R,R*0.95,0,0,TAU);c.fill();
    c.strokeStyle=`rgba(255,120,140,${0.35+0.3*k})`;c.lineWidth=lw*1.6;c.beginPath();c.ellipse(D.x,D.y-R*0.35,R,R*0.95,0,0,TAU);c.stroke();ell(c,D.x,D.y,R,R*0.6);c.stroke();
    c.strokeStyle=`rgba(255,170,185,${0.15+0.1*pulse})`;c.lineWidth=0.5;for(let j=1;j<4;j++){c.beginPath();c.ellipse(D.x,D.y-R*0.35,R*Math.sin(j/4*Math.PI),R*0.95,0,0,TAU);c.stroke();c.beginPath();c.ellipse(D.x,D.y-R*0.35-R*0.95*Math.cos(j/4*Math.PI)*0.9,R*Math.sin(j/4*Math.PI),R*0.3*Math.sin(j/4*Math.PI),0,0,TAU);c.stroke();}}
  c.translate(0,oz);
  for(const Wl of W.walls){const k=Wl.pool/Wl.max,fade=Math.min(1,(Wl.dur-Wl.t)/0.6)*Math.min(1,Wl.t/0.25),h=34,nx=Math.cos(Wl.ang),ny=Math.sin(Wl.ang),x0=Wl.x-nx*Wl.len/2,y0=Wl.y-ny*Wl.len/2,x1=Wl.x+nx*Wl.len/2,y1=Wl.y+ny*Wl.len/2;
    c.fillStyle=`rgba(255,50,70,${(0.1+0.08*k)*fade})`;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x1,y1-h);c.lineTo(x0,y0-h);c.closePath();c.fill();
    c.strokeStyle=`rgba(255,120,140,${(0.5+0.3*k)*fade})`;c.lineWidth=lw*1.5;c.stroke();c.lineWidth=0.5;c.strokeStyle=`rgba(255,170,185,${0.3*fade})`;for(let j=1;j<6;j++){const u=j/6;c.beginPath();c.moveTo(lerp(x0,x1,u),lerp(y0,y1,u));c.lineTo(lerp(x0,x1,u),lerp(y0,y1,u)-h);c.stroke();}
    for(let j=1;j<4;j++){const yy=h*j/4;c.beginPath();c.moveTo(x0,y0-yy);c.lineTo(x1,y1-yy);c.stroke();}}
  for(const p of W.caught){const s=7;c.globalAlpha=0.6;c.drawImage(glowSprite('255,170,190'),p.x-s,p.y-p.z-s,s*2,s*2);c.globalAlpha=1;c.strokeStyle='rgba(255,200,210,.8)';c.lineWidth=0.6;c.beginPath();c.ellipse(p.x,p.y-p.z,5,3,t*2,0,TAU);c.stroke();}
  const ri=M.runs.find(r=>r.id==='mira_intercepta'&&r.phase==='manutencao');if(ri&&ri.R){c.strokeStyle=`rgba(255,160,180,${0.25+0.1*Math.sin(t*4)})`;c.lineWidth=lw;c.setLineDash([3*lw,4*lw]);ell(c,o.x,o.y,ri.R,ri.R*0.6);c.stroke();c.setLineDash([]);}
  if(W.mirror){const a=M.aim(),mx=o.x+Math.cos(a)*16,my=o.y+Math.sin(a)*16-14-oz,px=-Math.sin(a),py=Math.cos(a)*0.6;c.strokeStyle='rgba(255,225,235,.9)';c.lineWidth=1.6;c.beginPath();c.moveTo(mx-px*10,my-py*10-6);c.lineTo(mx+px*10,my+py*10-6);c.lineTo(mx+px*10,my+py*10+8);c.lineTo(mx-px*10,my-py*10+8);c.closePath();c.stroke();
    c.fillStyle=`rgba(255,200,215,${0.14+0.06*Math.sin(t*5)})`;c.fill();c.lineWidth=0.5;drawGlyph(c,mx,my+1,2.4,t,5);}
  if(W.absorbing){fxConverge(g.combat.fx,o.x,o.y,14,20,1,['255,80,100','255,190,200'],{dur:0.3,dz:8});}
  if(W.stored>0){const k=W.stored/W.maxStore(),y=o.y-38-oz;c.strokeStyle=`rgba(255,180,195,${0.4+0.4*k})`;c.lineWidth=1.4;c.beginPath();c.arc(o.x,y,5,-Math.PI/2,-Math.PI/2+TAU*k);c.stroke();}
  for(const r of W.ripples){const u=r.age/r.dur;c.strokeStyle=`rgba(${r.col},${0.9*(1-u)})`;c.lineWidth=1.2*(1-u)+0.3;c.beginPath();c.ellipse(r.x,r.y-r.z,r.r*(0.3+u),r.r*(0.3+u)*0.7,0,0,TAU);c.stroke();}
  c.restore();
  const T=M.targeting;if(T&&T.def.id==='mira_barreira'){const p=M.targetPoint(),a=T.wallAng??(Math.atan2(p.y-o.y,p.x-o.x)+Math.PI/2),L=M.lv('mira_barreira'),len=40+6*(L-1),nx=Math.cos(a),ny=Math.sin(a);
    c.save();c.setLineDash([3*lw,3*lw]);c.strokeStyle='rgba(255,140,160,.9)';c.lineWidth=lw*1.5;c.beginPath();c.moveTo(p.x-nx*len/2,p.y-ny*len/2);c.lineTo(p.x+nx*len/2,p.y+ny*len/2);c.lineTo(p.x+nx*len/2,p.y+ny*len/2-34);c.lineTo(p.x-nx*len/2,p.y-ny*len/2-34);c.closePath();c.stroke();c.restore();}}
const _abDraw11b=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw11b.call(this,c,g,v,cam,t);drawWard(c,g,t,1/cam.zoom);};
// Rolagem gira a barreira durante a seleção
const _tkWheel11b=Telekinesis.prototype.wheel;Telekinesis.prototype.wheel=function(w,mod){const T=this.M.targeting;if(T&&T.def.id==='mira_barreira'){const o=this.o,p=this.M.targetPoint();T.wallAng=(T.wallAng??(Math.atan2(p.y-o.y,p.x-o.x)+Math.PI/2))+Math.sign(w)*Math.PI/12;return true;}return _tkWheel11b.call(this,w,mod);};
const _abStart11b=AbilityManager.prototype.start;AbilityManager.prototype.start=function(def,opts){const T=this.targeting,ang=T&&T.wallAng;const r=_abStart11b.call(this,def,opts);if(r&&ang!=null)r.wallAng=ang;return r;};
Object.assign(AbilityManager.prototype,{
  barrierPress(){if(!this.ward){this.fail({nome:'Barreira'},'disponível para a Mira');return;}const D=this.def('mira_barreira');if(this.st.get('mira_barreira').cd>0){this.fail(D,'em recarga');return;}
    if(!this.infinite()&&this.cb.attrs.en<this.cost(D)){this.fail(D,'energia insuficiente');return;}const p=cursorPoint(this,D.alcance);this.pay(this.cost(D));this.st.get('mira_barreira').cd=D.recarga;const o=this.o;this.ward.placeWall(p.x,p.y,Math.atan2(p.y-o.y,p.x-o.x)+Math.PI/2);},
});
// LMB: projéteis interceptados são redirecionados antes do ataque básico
const _tkClick11b=Telekinesis.prototype.onClick;Telekinesis.prototype.onClick=function(I){if(_tkClick11b.call(this,I))return true;const W=this.M.ward;return!!(W&&W.redirect());};

// 8H.6 Ícones, sons, conjuntos e painel
Object.assign(ICON_COLORS,{mira_escudo:'#ff6a7e',mira_cupula:'#ff8a96',mira_barreira:'#ff7a88',mira_intercepta:'#ffb0b8',mira_reflexao:'#ffd0d8',mira_absorcao:'#ff5a6a',mira_instintiva:'#ff9aa8'});
Object.assign(ICON_DRAW,{
  mira_escudo:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.72,s*0.42,-Math.PI*0.85,-Math.PI*0.15);c.lineWidth=s*0.08;c.stroke();c.lineWidth=s*0.03;for(let k=0;k<3;k++){c.beginPath();c.moveTo(s*(0.3+k*0.2),s*0.42);c.lineTo(s*(0.3+k*0.2),s*0.6);c.stroke();}}),
  mira_cupula:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.72,s*0.36,Math.PI,0);c.stroke();c.beginPath();c.ellipse(s*0.5,s*0.72,s*0.36,s*0.08,0,0,TAU);c.stroke();c.beginPath();c.ellipse(s*0.5,s*0.72,s*0.18,s*0.36,0,Math.PI,TAU);c.stroke();c.fillRect(s*0.47,s*0.56,s*0.06,s*0.14);}),
  mira_barreira:tkIcon((c,s)=>{c.strokeRect(s*0.22,s*0.24,s*0.56,s*0.5);for(let k=1;k<4;k++){c.beginPath();c.moveTo(s*(0.22+k*0.14),s*0.24);c.lineTo(s*(0.22+k*0.14),s*0.74);c.stroke();}c.beginPath();c.moveTo(s*0.1,s*0.84);c.lineTo(s*0.9,s*0.84);c.stroke();}),
  mira_intercepta:tkIcon((c,s)=>{for(const[x,y]of[[0.3,0.35],[0.55,0.28],[0.7,0.5]]){c.beginPath();c.arc(s*x,s*y,s*0.05,0,TAU);c.fill();c.beginPath();c.ellipse(s*x,s*y,s*0.1,s*0.06,0,0,TAU);c.stroke();}tkHand(c,s,0.3,0.82);}),
  mira_reflexao:tkIcon((c,s)=>{c.strokeRect(s*0.42,s*0.2,s*0.14,s*0.6);c.beginPath();c.moveTo(s*0.1,s*0.3);c.lineTo(s*0.42,s*0.5);c.lineTo(s*0.12,s*0.72);c.stroke();}),
  mira_absorcao:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.1,0,TAU);c.fill();for(let k=0;k<6;k++){const a=k*TAU/6;c.beginPath();c.moveTo(s*0.5+Math.cos(a)*s*0.38,s*0.5+Math.sin(a)*s*0.38);c.lineTo(s*0.5+Math.cos(a)*s*0.18,s*0.5+Math.sin(a)*s*0.18);c.stroke();}}),
  mira_instintiva:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.32,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.28);c.lineTo(s*0.42,s*0.5);c.lineTo(s*0.56,s*0.5);c.lineTo(s*0.48,s*0.72);c.stroke();}),
});
Object.assign(SFX,{
  shieldHit:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:520,f1:300,dur:0.14,g:0.08*g});S.hiss(o,t,{dur:0.1,g:0.05*g,type:'bandpass',f:2400,q:3});},
  wardWall:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:260,f1:520,dur:0.3,g:0.08*g});S.tone(o,t,{type:'triangle',f0:780,f1:1040,dur:0.25,g:0.04*g});},
  reflect:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:1300,f1:900,dur:0.16,g:0.06*g});S.tone(o,t,{type:'sine',f0:650,f1:450,dur:0.2,g:0.05*g});},
  absorb:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:600,f1:180,dur:0.25,g:0.08*g});S.hiss(o,t,{dur:0.2,g:0.04*g,type:'lowpass',f:900});},
});
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(DEF_IDS);A.sets[4]=DEF_IDS.slice();A.setNames[4]='Defesa';}
CHARACTER_DEFS.mira.ward=true;
