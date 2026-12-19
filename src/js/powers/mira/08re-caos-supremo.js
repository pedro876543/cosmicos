/* ---------- 8RE. CAOS ABSOLUTO — MANIFESTAÇÕES SUPREMAS (ETAPA 15D) ----------
   Habilidades 26–30 da Etapa 15, todas com o Caos Absoluto ativo (def.reqAbs, regra de 8RC):
   26 Avatar do Caos · 27 Julgamento Escarlate · 28 Domínio do Caos · 29 Manifestação de Probabilidade Extrema ·
   30 Caos Absoluto: Liberação Suprema (a principal habilidade da manifestação).
   Fontes: a grande projeção de energia e a descarga final remetem a House of M, Avengers Disassembled e ao clímax de WandaVision e
   do Multiverso da Loucura; a manipulação de probabilidade é o poder clássico da personagem nos quadrinhos (feitiços de
   probabilidade "hex"). O Avatar, o Domínio e a Liberação Suprema como mecânicas são adaptações originais do jogo.
   Diferença entre Domínio e Hex: o Domínio só AMPLIFICA a magia da Mira dentro da região; o Hex (8O) muda as regras da realidade.
   A Probabilidade Extrema usa sorteios reais por evento; alterações profundas de causalidade ficam para a etapa 16. */

// 8RE.1 Estados
Object.assign(STATUS_DEFS,{
  probExtrema:{label:'Probabilidade extrema',icon:'✦',color:'#ffd27a',stack:'refresh',cancelOn:['derrotado']},
  interfDominio:{label:'Interferência do Domínio',icon:'≈',color:'#ff8a9a',stack:'refresh',cancelOn:['derrotado']},
});
const XS_ORIG=(t,c)=>X_ORIG(t,c);

// 8RE.2 Cadastro das habilidades 26–30
Object.assign(ABILITY_DEFS,{
  mira_x_avatar:XD('mira_x_avatar',{nome:'Avatar do Caos',nomeEn:'Chaos Avatar',categoria:'absoluto',sub:'Manifestações supremas',ativacao:'alternancia',canais:[],alvo:'proprio',alcance:0,
    custo:40,custoPorSeg:5,recarga:30,preparo:1,recuperacao:0.3,anim:'absRise',moveMul:0.85,
    desc:'Liga e desliga uma grande figura de energia da Feiticeira Escarlate ao redor da Mira. Ela acompanha as conjurações (ergue as mãos a cada habilidade executada) e amplia os ataques: projéteis da Mira causam 25% mais dano e ficam maiores, explosões ganham 15% de raio e 20% de dano. O corpo da Mira continua o mesmo, dentro da figura.',
    vfx:'Silhueta translúcida dourada e escarlate com coroa, cabelos e capa, braços que acompanham as conjurações',sfx:'Coro grave ao surgir',ambiente:'Amplia os projéteis e explosões da Mira',
    evolucao:'O custo contínuo cai com o domínio.',origem:XS_ORIG('Adaptação original do jogo inspirada nas grandes projeções de energia (House of M, Multiverso da Loucura)')}),
  mira_x_julgamento:XD('mira_x_julgamento',{nome:'Julgamento Escarlate',nomeEn:'Scarlet Judgment',categoria:'absoluto',sub:'Manifestações supremas',ativacao:'selecaoArea',alvo:'circulo',alcance:320,area:95,tipoDano:'energetico',
    custo:60,recarga:40,preparo:0.6,recuperacao:0.6,anim:'absRise',moveMul:0.2,
    desc:'Escolha uma região: runas gigantes giram no chão, feixes descem do céu e se fecham para o centro, descargas menores atingem quem está dentro e puxam os inimigos para o meio. Depois de 2,5 s, uma descarga final de grande intensidade atinge toda a região, rompe barreiras e resguardos e danifica o cenário.',
    vfx:'Três anéis de runas gigantes, feixes convergentes e coluna final',sfx:'Acorde crescente e trovão final',ambiente:'A descarga final danifica objetos, fachadas e o chão',
    evolucao:'Dano e área crescem com o domínio.',origem:XS_ORIG('Inspirada nas descargas concentradas da personagem (quadrinhos, Multiverso da Loucura)',true)}),
  mira_x_dominio:XD('mira_x_dominio',{nome:'Domínio do Caos',nomeEn:'Chaos Dominion',categoria:'absoluto',sub:'Manifestações supremas',ativacao:'selecaoArea',alvo:'circulo',alcance:200,area:120,duracao:18,
    custo:50,recarga:45,preparo:1,recuperacao:0.3,anim:'conjure',moveMul:0.3,
    desc:'Escolha uma região que fica sob o domínio da Mira por 18 s. Com a Mira dentro: feitiços 25% mais intensos, habilidades de área 20% maiores e energia regenerando mais rápido. Runas dentro ganham +1 de potência. Projéteis de energia e magia inimigos que entram perdem velocidade e força, e inimigos dentro sofrem interferência. Diferente do Hex: o Domínio só amplifica a magia, não muda as regras da realidade.',
    vfx:'Grande círculo rúnico com treliça luminosa e partículas subindo',sfx:'Ressonância contínua grave',ambiente:'—',
    evolucao:'Duração e área crescem com o domínio.',origem:XS_ORIG('Adaptação original do jogo')}),
  mira_x_probabilidade:XD('mira_x_probabilidade',{nome:'Probabilidade Extrema',nomeEn:'Extreme Probability',categoria:'absoluto',sub:'Manifestações supremas',ativacao:'selecaoArea',alvo:'circulo',alcance:220,area:70,duracao:10,
    custo:35,recarga:28,preparo:0.5,recuperacao:0.3,anim:'conjure',moveMul:0.5,
    desc:'Escolha uma pequena região: por 10 s, o acaso fica a favor da Mira. Inimigos dentro erram 35% dos golpes, armas travam em 30% dos disparos, projéteis hostis que passam têm 50% de chance de desviar, objetos instáveis tombam em direção aos inimigos, inimigos escorregam (10% a cada meio segundo) e postes ou placas próximos podem cair sobre eles. Os golpes da Mira em quem está dentro têm 20% de chance de sair 50% mais fortes.',
    vfx:'Anel dourado cintilante e fios de probabilidade ligando os alvos',sfx:'Tilintar irregular',ambiente:'Objetos tombam, postes e placas podem cair',
    evolucao:'Área e duração crescem com o domínio.',origem:XS_ORIG('Inspirada nos feitiços de probabilidade da personagem (quadrinhos)',true)}),
  mira_x_suprema:XD('mira_x_suprema',{nome:'Caos Absoluto: Liberação Suprema',nomeEn:'Supreme Release',categoria:'absoluto',sub:'Manifestações supremas',ativacao:'carregamento',alvo:'proprio',alcance:0,carga:3.2,
    intensidade:{fonte:'carga',min:0.35,max:1},tipoDano:'energetico',custoMin:50,
    escala:{recarga:[45,90],dano:[70,135],R:[300,560],custo:[50,100]},consumoTxt:'50 / 75 / 100 conforme a carga',intensTxt:'três intensidades pelo tempo de carga (3,2 s até a máxima)',preparo:0.2,recuperacao:1.4,moveMul:0,anim:'absRise',canais:['maos','concentracao'],cancelaEm:['estado','derrota'],
    desc:'Segure para concentrar: a Mira levita, runas gigantes surgem, objetos próximos vibram e flutuam, partículas convergem, a luz do lugar muda, a câmera se afasta e a aura cresce. Ao soltar, uma gigantesca onda escarlate se expande pelo mapa: atinge e empurra inimigos, desloca objetos, rompe barreiras, desfaz feitiços hostis e destrói projéteis inimigos, danifica o cenário e espalha os civis. Depois, a Mira fica 1,4 s se recompondo.',
    vfx:'Runas gigantes, convergência, escurecimento com luz escarlate, clarão e onda progressiva',sfx:'Coro crescente, explosão grave e eco',ambiente:'Danifica destrutíveis, fachadas e o chão por onde a onda passa',
    evolucao:'Alcance e dano crescem com a carga e o domínio.',origem:XS_ORIG('Inspirada em House of M ("No more mutants"), Avengers Disassembled e no clímax de WandaVision; versão do jogo sem reescrita da realidade',true)}),
});
const XS_IDS=['mira_x_avatar','mira_x_julgamento','mira_x_dominio','mira_x_probabilidade','mira_x_suprema'];
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(XS_IDS.filter(i=>!A.disponiveis.includes(i)));
 ABILITY_SETS.push({id:'supremasX',nome:'Manifestações supremas',slots:Array(10).fill(null)});A.sets[ABILITY_SETS.length-1]=XS_IDS.slice();}
const XS_SET_IDX=ABILITY_SETS.length-1;

// 8RE.3 Comportamentos
const XSB={};
const xZones=(g,k)=>g.combat.zones.filter(z=>z.custom===k&&z.age<z.dur);
const xIn=(z,x,y)=>Math.hypot(x-z.x,y-z.y)<z.r;
// 26 Avatar do Caos
XSB.mira_x_avatar={start(m,r){m._xav={k:0,x:m.o.x,y:m.o.y,pulse:0,t:0,off:false};m.g.combat.sfx.play('xAvatar',m.o);m.note('Avatar do Caos manifestado');},
  end(m,r){if(m._xav)m._xav.off=true;},
  tick(m,r,dt){const A=m._xav;if(!A)return;const o=m.o;A.t+=dt;A.k=Math.min(1,A.k+dt*1.4);const f=1-Math.exp(-dt*5);A.x+=(o.x-A.x)*f;A.y+=(o.y-A.y)*f;A.pulse=Math.max(0,A.pulse-dt*2);}};
function xAvOn(M){return M&&M._xav&&!M._xav.off&&M._xav.k>0.3;}
{const EX=AbilityManager.prototype.execute;AbilityManager.prototype.execute=function(r){const out=EX.call(this,r);if(this._xav&&!this._xav.off&&r&&r.id!=='mira_x_avatar')this._xav.pulse=1;return out;};
 const FI=ProjectileSystem.prototype.fire;ProjectileSystem.prototype.fire=function(owner,key,ang,o={}){const p=FI.call(this,owner,key,ang,o);const M=owner&&owner.abilities;
   if(p&&xAvOn(M)){p.damage*=1.25;p.radius*=1.2;p.hitRadius=(p.hitRadius||p.radius)*1.2;p._xav=1;}
   // 29: armas de quem está sob a probabilidade extrema podem travar
   if(p&&owner&&owner.combat&&owner.combat.status.has('probExtrema')&&Math.random()<0.3){this.cs.fx.text(owner.x,owner.y,40,'travou!','#ffd27a',9,0.8);xProbEv(owner,'trava');p.dead=true;p.life=0;}
   return p;};
 const EXP=Mech.explosion;Mech.explosion=function(g,src,x,y,r,dmg,o={}){const M=src&&src.abilities;if(xAvOn(M)){r*=1.15;dmg*=1.2;M._xav.pulse=1;}return EXP.call(this,g,src,x,y,r,dmg,o);};}
// 27 Julgamento Escarlate
XSB.mira_x_julgamento={prepTick(m,r){const p=m.targeting?m.targetPoint():r.target;if(p&&Math.random()<0.5)VFX.embers(m.g.combat.fx,p.x+(Math.random()-0.5)*80,p.y+(Math.random()-0.5)*48,2,XPAL,1,{spd:20,up:70,grav:-30});},
  execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D)*m.power(),dmg=(90+12*m.lv(id))*m.power();
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur:3.2,interval:0,src:o,custom:'xjudge',last:0,bolt:0.3,fired:false,dmg,label:D.nome,tick:z=>this.tick(m,z)});g.combat.sfx.play('xJudge',p);m.note('Julgamento Escarlate: descarga final em 2,5 s');},
  tick(m,z){const g=m.g,o=m.o,cs=g.combat,dt=Math.max(0,z.age-z.last);z.last=z.age;if(z.age<2.5){
      for(const a of xFoes(g,o,z.x,z.y,z.r)){const n=norm(z.x-a.x,z.y-a.y);a.kv=a.kv||{x:0,y:0};a.kv.x+=n.x*140*dt;a.kv.y+=n.y*140*dt;}
      z.bolt-=dt;if(z.bolt<=0){z.bolt=0.4;const L=xFoes(g,o,z.x,z.y,z.r);if(L.length){const t=L[(Math.random()*L.length)|0];xBolt(cs.fx,t.x+(Math.random()-0.5)*20,t.y-90,t.x,t.y-(t.z||0));Mech.damage(g,o,t,{type:'energetico',amount:6*m.power(),dir:{x:0,y:1},knock:40,label:'Julgamento'});cs.sfx.play('xBolt',t,0.5);}}
      if(o===g.player)g.camera.addTrauma(dt*0.05);return;}
    if(z.fired)return;z.fired=true;for(const a of xFoes(g,o,z.x,z.y,z.r)){if(a.combat.shield)Mech.removeBarrier(g,a.combat.shield);for(const k of['resguardoArcano','protegido'])a.combat.status.remove(k);}
    Mech.explosion(g,o,z.x,z.y,z.r,z.dmg,{exclude:[o],force:620,stagger:0.6,label:'Julgamento Escarlate',type:'energetico'});
    VFX.impact(cs.fx,z.x,z.y,20,{pal:'absoluto',r:z.r*0.4,embers:26,frag:12,smoke:6,dist:true},1.4);xFlash(g,0.55);cs.sfx.play('xBreak',z,1);if(o===g.player)g.camera.addTrauma(0.45);
    m.gainXp('mira_x_julgamento',3);}};
// 28 Domínio do Caos
XSB.mira_x_dominio={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),dur=D.duracao*m.dom(id,'duracao');for(const z of xZones(g,'xdomain'))if(z.src===o)z.dur=Math.min(z.dur,z.age+0.4);
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur,interval:0,src:o,custom:'xdomain',last:0,acc:0,label:D.nome,tick:z=>this.tick(m,z)});g.combat.sfx.play('xDomain',p);m.note(`Domínio do Caos por ${dur.toFixed(0)} s: entre na região para amplificar sua magia`);m.gainXp(id,2);},
  tick(m,z){const g=m.g,o=m.o,cs=g.combat,dt=Math.max(0,z.age-z.last);z.last=z.age;if(z.dur-z.age<0.3)return;
    if(xIn(z,o.x,o.y))Mech.energy(g,o,6*dt);
    for(const q of cs.projectiles.list){if(q.dead||q._xdom||q.team===o.combat.team||(q.dtype!=='energetico'&&q.dtype!=='magico'))continue;if(xIn(z,q.x,q.y)){q._xdom=1;q.speed*=0.6;q.damage*=0.75;cs.fx.text(q.x,q.y,20,'interferência','#ff9aa8',8,0.5);}}
    z.acc+=dt;if(z.acc>=0.4){z.acc=0;for(const a of xFoes(g,o,z.x,z.y,z.r)){a.combat.status.add('interfDominio',{dur:0.6,source:o});const s=a.combat.status.list.get('resguardoArcano');if(s)s.dur=Math.max(0,s.dur-0.4);}}}};
function xDomOf(M){if(!M||!M.o)return null;const g=M.g;if(!g||!g.combat)return null;for(const z of g.combat.zones)if(z.custom==='xdomain'&&z.src===M.o&&z.age<z.dur&&xIn(z,M.o.x,M.o.y))return z;return null;}
{const PW=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){const p=PW.call(this);if(!xDomOf(this))return p;const g=this.g,base=(this.o===g.player&&g.training&&g.training.intMul)||1;return Math.min(X_POWER_CAP*base,p*1.25);};
 const AO=AbilityManager.prototype.areaOf;AbilityManager.prototype.areaOf=function(def){const a=AO.call(this,def);return xDomOf(this)?a*1.2:a;};
 const RP=Runes.prototype.power;Runes.prototype.power=function(r){const v=RP.call(this,r),g=this.M&&this.M.g;if(!g||!g.combat)return v;const p=this.pos(r);for(const z of g.combat.zones)if(z.custom==='xdomain'&&z.src===this.M.o&&z.age<z.dur&&xIn(z,p.x,p.y))return v+1;return v;};}
// 29 Probabilidade Extrema (sorteios reais por evento)
function xProbEv(a,k){const z=a&&a._xprobZ;if(z)z.ev[k]=(z.ev[k]||0)+1;}
XSB.mira_x_probabilidade={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),dur=D.duracao*m.dom(id,'duracao');
    const z=Mech.zone(g,{x:p.x,y:p.y,r:R,dur,interval:0,src:o,custom:'xprob',last:0,acc:0,ev:{},threads:[],label:D.nome,tick:q=>this.tick(m,q)});g.combat.sfx.play('xProb',p);m.note(`Probabilidade Extrema por ${dur.toFixed(0)} s`);m.gainXp(id,2);},
  tick(m,z){const g=m.g,o=m.o,cs=g.combat,dt=Math.max(0,z.age-z.last);z.last=z.age;for(const t of z.threads)t.age+=dt;z.threads=z.threads.filter(t=>t.age<0.6);
    if(z.dur-z.age<0.2){if(!z.done){z.done=true;const E=z.ev,n=Object.values(E).reduce((a,b)=>a+b,0);m.note(`Probabilidade Extrema: ${n} acontecimento(s) — erros ${E.erro||0}, travas ${E.trava||0}, desvios ${E.desvio||0}, escorregões ${E.escorregao||0}, quedas ${E.queda||0}, objetos ${E.objeto||0}, golpes de sorte ${E.sorte||0}`);}return;}
    // projéteis hostis que entram: 50% de chance de desviar
    for(const q of cs.projectiles.list){if(q.dead||q._xpr||q.team===o.combat.team)continue;if(!xIn(z,q.x,q.y))continue;q._xpr=1;if(Math.random()<0.5){const s=Math.random()<0.5?-1:1,b=Math.atan2(q.dy,q.dx)+s*(0.5+Math.random()*0.6);q.dx=Math.cos(b);q.dy=Math.sin(b);z.ev.desvio=(z.ev.desvio||0)+1;cs.fx.text(q.x,q.y,18,'desviou','#ffd27a',8,0.5);}}
    z.acc+=dt;if(z.acc<0.5)return;z.acc=0;const foes=xFoes(g,o,z.x,z.y,z.r);
    for(const a of foes){a.combat.status.add('probExtrema',{dur:0.7,source:o});a._xprobZ=z;z.threads.push({x0:z.x,y0:z.y,x1:a.x,y1:a.y-14,age:0});
      if(Math.random()<0.1&&a.combat.can('move')){a.combat.status.add('derrubado',{dur:0.8,source:o});cs.fx.text(a.x,a.y,40,'escorregou','#ffd27a',9,0.8);z.ev.escorregao=(z.ev.escorregao||0)+1;continue;}
      if(Math.random()<0.06){const pole=g.world.renderHash.query({x:a.x-50,y:a.y-50,w:100,h:100},[]).find(e=>e.props&&e.props.destructible&&!e._removed&&e.state!=='destruido'&&['lamp','sign','trafficLight','busStop','bench'].includes(e.kind));
        if(pole){g.objects.register(pole);g.objects.damage(pole,1e6);Mech.damage(g,o,a,{type:'impacto',amount:14,dir:norm(a.x-pole.x,a.y-pole.y),knock:160,stagger:1,label:'Queda de '+(pole.name||'objeto')});a.combat.status.add('atordoado',{dur:1,source:o});cs.fx.text(a.x,a.y,44,'algo caiu!','#ffd27a',9,0.9);z.ev.queda=(z.ev.queda||0)+1;}}}
    for(const b of g.physics.bodies){if(b.carried||b.mass>400||!xIn(z,b.x,b.y)||Math.random()>=0.12)continue;let t=null,bd=70;for(const a of foes){const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<bd){bd=d;t=a;}}
      const n=t?norm(t.x-b.x,t.y-b.y):norm(Math.random()-0.5,Math.random()-0.5),f=(t?260:120);b.sleeping=false;b.vx=(b.vx||0)+n.x*f;b.vy=(b.vy||0)+n.y*f;b.vz=Math.max(b.vz||0,40);z.ev.objeto=(z.ev.objeto||0)+1;}}};
{const AP=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){if(this._xpd)return AP.call(this,t,h);this._xpd=1;try{return xProbApply.call(this,AP,t,h);}finally{this._xpd=0;}};}
function xProbApply(AP,t,h){{if(t&&h&&h.source&&h.source!==t){const S=h.source.combat&&h.source.combat.status;
    if(S&&S.has('probExtrema')&&t.combat&&Math.random()<0.35){this.cs.fx.text(t.x,t.y,40,'errou!','#ffd27a',9,0.7);xProbEv(h.source,'erro');return null;}
    if(t.combat&&t.combat.status.has('probExtrema')&&h.source.abilities&&t._xprobZ&&t._xprobZ.src===h.source&&Math.random()<0.2){h=Object.assign({},h,{amount:(h.amount||0)*1.5});this.cs.fx.text(t.x,t.y,46,'golpe de sorte','#ffd27a',9,0.7);xProbEv(t,'sorte');}}
  return AP.call(this,t,h);}}
// 30 Caos Absoluto: Liberação Suprema
XSB.mira_x_suprema={stage(r){return r.charge>=0.8?3:r.charge>=0.4?2:1;},
  chargeTick(m,r,dt){const o=m.o,g=m.g,cs=g.combat,fx=cs.fx,st=this.stage(r),A=m._abs;r.acc=(r.acc||0)+dt;m._xsup={c:r.charge,t:(m._xsup?m._xsup.t:0)+dt};
    if(!r.data.zoom&&o===g.player){r.data.zoom=1;g.camera.pushZoom('xsup',0.78,0);}
    const zt=4+20*r.charge;if(!(m.fly&&m.fly.active)&&o.z<zt){o.z=zt;o.vz=0;if(A)A.hoverZ=Math.max(A.hoverZ,o.z);}
    if(r.acc>0.05){r.acc=0;fxConverge(fx,o.x,o.y,(o.z||0)+14,70+st*30,2+st,[XSC,XGOLD,XWHITE],{dur:0.5,dz:16});}
    if(st!==r.stage){r.stage=st;VFX.impact(fx,o.x,o.y,(o.z||0)+14,{pal:'absoluto',r:8+st*5,embers:6+st*3,frag:3,smoke:1,dist:false},1);cs.sfx.play('xSupCharge',o,0.5+st*0.2);m.note(`Liberação Suprema: intensidade ${st}`);}
    if(Math.random()<0.35)for(const b of g.physics.bodies){const d=Math.hypot(b.x-o.x,b.y-o.y);if(d<220&&b.mass<300&&!b.carried){b.sleeping=false;if(b.z<=0.5)b.vz=Math.max(b.vz||0,8+st*8*Math.random());b.vx=(b.vx||0)+(Math.random()-0.5)*20;b.vy=(b.vy||0)+(Math.random()-0.5)*20;}}
    if(o===g.player)g.camera.addTrauma(dt*0.05*st);},
  execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,id=D.id,S=m.scaled(D,r.charge),pw=m.power(),R=S.R*m.dom(id,'alcance'),dmg=S.dano*pw;m._xsup=null;if(o===g.player)g.camera.popZoom('xsup');
    Mech.zone(g,{x:o.x,y:o.y,r:R,dur:R/320+0.9,interval:0,src:o,custom:'xsupreme',front:0,prev:0,speed:320,hit:new Set(),dmg,pw,acc:0,facc:0,last:0,label:D.nome,tick:z=>this.tick(m,z)});
    xFlash(g,0.9);VFX.impact(cs.fx,o.x,o.y,(o.z||0)+14,{pal:'absoluto',r:40,embers:30,frag:16,smoke:8,dist:true},1.6);cs.sfx.play('xSupRelease',o,1);if(o===g.player)g.camera.addTrauma(0.6);
    cs.noise(o.x,o.y,o,1,'Uma onda de energia gigantesca');for(const n of g.npcs.list)if(Math.hypot(n.x-o.x,n.y-o.y)<R+120&&cs.noise)cs.noise(n.x,n.y,o,0.9,'Uma onda de energia gigantesca');
    m.note(`Liberação Suprema: onda de ${Math.round(R)} px (intensidade ${this.stage(r)})`);m.gainXp(id,4);},
  tick(m,z){const g=m.g,o=m.o,cs=g.combat,dt=Math.max(0,z.age-z.last);z.last=z.age;z.prev=z.front;z.front=Math.min(z.r,z.front+z.speed*dt);
    for(const q of cs.projectiles.list){if(q.dead||q.team===o.combat.team)continue;const d=Math.hypot(q.x-z.x,q.y-z.y);if(d<=z.front+4){cs.projectiles.end(q,'block');VFX.impact(cs.fx,q.x,q.y,q.z||8,{pal:'absoluto',r:4,embers:3,dist:false},0.8);}}
    z.acc+=dt;if(z.acc<0.05&&z.front<z.r)return;z.acc=0;if(z.front>=z.r&&z.age>z.dur-0.2)return;const F=z.front,Q=Targeting.query(g,{type:'circle',x:z.x,y:z.y,r:F+4},{exclude:[o]});
    let budget=28;for(const t of Q.actors.concat(Q.bodies,Q.statics)){if(z.hit.has(t))continue;if(!t.combat&&--budget<0)break;z.hit.add(t);const d=Math.hypot(t.x-z.x,t.y-z.y),f=1-0.45*Math.min(1,d/z.r),dir=norm(t.x-z.x,t.y-z.y);
      if(t.combat){if(t.npc||xAlly(g,o,t)){if(t.npc)Mech.impulse(t,dir.x*120*f,dir.y*120*f);continue;}
        if(t.combat.shield)Mech.removeBarrier(g,t.combat.shield);for(const[k,s]of[...t.combat.status.list]){const SD=STATUS_DEFS[k];if(SD&&SD.magic&&!SD.neg)t.combat.status.remove(k);}
        Mech.damage(g,o,t,{type:'energetico',amount:z.dmg*f,dir,knock:560*f,stagger:0.6,origin:{x:z.x,y:z.y},label:'Liberação Suprema'});}
      else Mech.damage(g,o,t,{type:'energetico',amount:(t.isStatic?70:40)*f*z.pw,dir,objForce:9000*f,lift:0.6,origin:{x:z.x,y:z.y},label:'Liberação Suprema'});}
    // chão e fachadas por onde a frente passa
    z.facc+=0.05;if(z.facc>=0.1){z.facc=0;const os=g.objects;for(let i=0;i<3;i++){const a=Math.random()*TAU;envMark(os,z.x+Math.cos(a)*F,z.y+Math.sin(a)*F,10+Math.random()*10,0.8);}
      for(const b of g.world.colHash.query({x:z.x-F,y:z.y-F,w:F*2,h:F*2},[])){if(b.kind!=='building'||z.hit.has(b))continue;const C=b.collider;if(!C||C.type!=='rect')continue;const cx=clamp(z.x,C.x,C.x+C.w),cy=clamp(z.y,C.y,C.y+C.h);
        if(Math.hypot(cx-z.x,cy-z.y)<=F){z.hit.add(b);envFacade(os,b,cx,cy,8+Math.random()*20,40*z.pw);}}}}};
Object.assign(ABILITY_BEHAVIORS,XSB);
// a carga cancelada também devolve a câmera
{const CA=AbilityManager.prototype.cancel;AbilityManager.prototype.cancel=function(r,why){if(r&&r.id==='mira_x_suprema'){this._xsup=null;if(this.o===this.g.player)this.g.camera.popZoom('xsup');}return CA.call(this,r,why);};}
// clarões respeitam a opção de reduzir flashes (8Z)
function xFlash(g,a){const M=g.abilities;if(!M)return;M._xflash=Math.max(M._xflash||0,a*(typeof FXOPT!=='undefined'?FXOPT.flash:1));}

// 8RE.4 Desenho
function drawAvatar(c,A,o,t,lw){const k=A.k*(A.off?Math.max(0,1-A.fade):1);if(k<=0.01)return;const x=A.x,base=A.y-(o.z||0),H=120,sw=Math.sin(t*1.3)*3,p=A.pulse;
  c.save();c.globalCompositeOperation='lighter';VFX.glow(c,x,base-H*0.5,H*0.7,XSC,0.12*k);
  // capa e corpo
  c.fillStyle=`rgba(${XSC},${0.1*k})`;c.strokeStyle=`rgba(${XGOLD},${0.4*k})`;c.lineWidth=lw*1.4;c.beginPath();c.moveTo(x-12,base-H*0.78);c.quadraticCurveTo(x-34+sw,base-H*0.4,x-44+sw*1.5,base+2);c.lineTo(x+44+sw*1.5,base+2);c.quadraticCurveTo(x+34+sw,base-H*0.4,x+12,base-H*0.78);c.closePath();c.fill();c.stroke();
  // cabelos
  c.strokeStyle=`rgba(${XSC},${0.45*k})`;c.lineWidth=lw*2.2;for(let i=0;i<6;i++){const s=i<3?-1:1,j=i%3;c.beginPath();c.moveTo(x+s*(6+j*2),base-H*0.86);c.quadraticCurveTo(x+s*(16+j*5)+sw,base-H*0.7,x+s*(12+j*6)+sw*1.3,base-H*(0.5-j*0.04));c.stroke();}
  // cabeça e coroa
  c.fillStyle=`rgba(${XGOLD},${0.14*k})`;c.beginPath();c.ellipse(x,base-H*0.86,9,11,0,0,TAU);c.fill();c.strokeStyle=`rgba(${XGOLD},${0.6*k})`;c.lineWidth=lw*1.6;c.stroke();
  c.beginPath();c.moveTo(x-11,base-H*0.9);c.lineTo(x-7,base-H*1.0);c.lineTo(x-3,base-H*0.93);c.lineTo(x,base-H*1.06);c.lineTo(x+3,base-H*0.93);c.lineTo(x+7,base-H*1.0);c.lineTo(x+11,base-H*0.9);c.stroke();
  VFX.glow(c,x-3.5,base-H*0.86,4,XWHITE,0.6*k);VFX.glow(c,x+3.5,base-H*0.86,4,XWHITE,0.6*k);
  // braços acompanham as conjurações
  const up=p>0?smooth01(p):0.15+0.05*Math.sin(t*2);for(const s of[-1,1]){const sx=x+s*14,sy=base-H*0.72,hx=x+s*(30+up*6),hy=base-H*(0.5+up*0.42);c.strokeStyle=`rgba(${XGOLD},${0.5*k})`;c.lineWidth=lw*2;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(x+s*34,sy+6-up*20,hx,hy);c.stroke();VFX.glow(c,hx,hy,8+p*10,XSC,(0.5+p*0.4)*k);}
  c.restore();}
Object.assign(ZONE_DRAW,{
  xjudge(c,z,t,lw){const u=Math.min(1,z.age/2.5),k=z.age<2.5?Math.min(1,z.age/0.3):Math.max(0,1-(z.age-2.5)/0.7),R=z.r;c.save();c.globalCompositeOperation='lighter';
    for(const[f,dir,n]of[[1,1,22],[0.66,-1,16],[0.33,1,10]]){const rr=R*f;c.strokeStyle=`rgba(${XSC},${0.6*k})`;c.lineWidth=lw*2;c.beginPath();c.ellipse(z.x,z.y,rr,rr*0.6,0,0,TAU);c.stroke();
      c.strokeStyle=`rgba(${XGOLD},${0.7*k})`;c.lineWidth=0.8;for(let j=0;j<n;j++){const a=dir*t*0.6*(1.4-f)+j*TAU/n;drawGlyph(c,z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6,3.4*f+1.4,a,j+f*10);}}
    if(z.age<2.5){for(let j=0;j<6;j++){const a=j*TAU/6+t*0.3,rr=R*(1-u*0.95),bx=z.x+Math.cos(a)*rr,by=z.y+Math.sin(a)*rr*0.6;c.fillStyle=`rgba(${XGOLD},${0.18*k})`;c.fillRect(bx-3,by-160,6,160);c.fillStyle=`rgba(${XWHITE},${0.35*k})`;c.fillRect(bx-1,by-160,2,160);VFX.glow(c,bx,by,10,XGOLD,0.5*k);}
      VFX.ground(c,z.x,z.y,R*u,XSC,0.25*k);}
    else{const q=Math.max(0,1-(z.age-2.5)/0.7);c.fillStyle=`rgba(${XWHITE},${0.35*q})`;c.fillRect(z.x-R*0.18,z.y-260,R*0.36,260);c.fillStyle=`rgba(${XSC},${0.3*q})`;c.fillRect(z.x-R*0.32,z.y-260,R*0.64,260);VFX.ground(c,z.x,z.y,R,XGOLD,0.5*q);}
    c.restore();},
  xdomain(c,z,t,lw){const k=Math.min(1,z.age/0.6,(z.dur-z.age)/0.6),R=z.r;c.save();c.fillStyle=`rgba(${XSC},${0.07*k})`;c.beginPath();c.ellipse(z.x,z.y,R,R*0.6,0,0,TAU);c.fill();c.globalCompositeOperation='lighter';
    c.strokeStyle=`rgba(${XGOLD},${0.55*k})`;c.lineWidth=lw*2;c.beginPath();c.ellipse(z.x,z.y,R,R*0.6,0,0,TAU);c.stroke();c.strokeStyle=`rgba(${XSC},${0.35*k})`;c.lineWidth=lw;c.beginPath();c.ellipse(z.x,z.y,R*0.92,R*0.55,0,0,TAU);c.stroke();
    c.strokeStyle=`rgba(${XGOLD},${0.14*k})`;for(let j=0;j<8;j++){const a=j*TAU/8+t*0.05;c.beginPath();c.moveTo(z.x+Math.cos(a)*R,z.y+Math.sin(a)*R*0.6);c.lineTo(z.x+Math.cos(a+Math.PI*0.62)*R,z.y+Math.sin(a+Math.PI*0.62)*R*0.6);c.stroke();}
    c.strokeStyle=`rgba(${XWHITE},${0.45*k})`;c.lineWidth=0.7;for(let j=0;j<24;j++){const a=-t*0.12+j*TAU/24;drawGlyph(c,z.x+Math.cos(a)*R*0.96,z.y+Math.sin(a)*R*0.58,2.6,a,j+130);}
    for(let j=0;j<10;j++){const ph=(t*0.4+j*0.137)%1,a=j*2.39,rr=R*(0.2+0.75*((j*0.618)%1));VFX.glow(c,z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6-ph*40,3,XGOLD,0.5*k*(1-ph));}c.restore();},
  xprob(c,z,t,lw){const k=Math.min(1,z.age/0.4,(z.dur-z.age)/0.4),R=z.r;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XGOLD},${(0.45+0.2*Math.sin(t*9))*k})`;c.lineWidth=lw*1.6;c.setLineDash([3*lw,5*lw]);c.lineDashOffset=-t*20;
    c.beginPath();c.ellipse(z.x,z.y,R,R*0.6,0,0,TAU);c.stroke();c.setLineDash([]);
    for(let j=0;j<14;j++){const s=Math.sin(t*3+j*12.9898)*43758.5453,ph=s-Math.floor(s),a=j*TAU/14+t*0.2;if(ph>0.55)VFX.glow(c,z.x+Math.cos(a)*R*ph,z.y+Math.sin(a)*R*0.6*ph-6,3,XWHITE,0.7*k*ph);}
    for(const q of z.threads){const u=q.age/0.6;c.strokeStyle=`rgba(${XGOLD},${0.6*(1-u)*k})`;c.lineWidth=lw;c.beginPath();c.moveTo(q.x0,q.y0);c.quadraticCurveTo((q.x0+q.x1)/2+Math.sin(q.age*20)*10,Math.min(q.y0,q.y1)-30,q.x1,q.y1);c.stroke();}c.restore();},
  xsupreme(c,z,t,lw){const F=z.front,k=Math.max(0,Math.min(1,(z.dur-z.age)/0.6)),tail=Math.max(0,1-F/z.r*0.7);if(F<2)return;c.save();c.globalCompositeOperation='lighter';
    for(const[w,col,a]of[[16,XSC,0.35],[7,XGOLD,0.55],[2.4,XWHITE,0.8]]){c.strokeStyle=`rgba(${col},${a*k*(0.5+0.5*tail)})`;c.lineWidth=w*lw*(1+F/300);c.beginPath();c.ellipse(z.x,z.y,F,F*0.6,0,0,TAU);c.stroke();}
    c.strokeStyle=`rgba(${XGOLD},${0.5*k})`;c.lineWidth=0.9;for(let j=0;j<36;j++){const a=j*TAU/36;drawGlyph(c,z.x+Math.cos(a)*F,z.y+Math.sin(a)*F*0.6-6,3.2,a,j+160);}
    if(F<180)VFX.ground(c,z.x,z.y,F,XSC,0.16*k*tail);c.restore();},
});
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);const M=g.abilities;if(!M)return;const lw=1/cam.zoom,o=M.o;
  if(M._xav){const A=M._xav;if(A.off){A.fade=(A.fade||0)+1/60;if(A.fade>=1)M._xav=null;}if(M._xav)drawAvatar(c,A,o,t,lw);}
  const S=M._xsup;if(S){const k=S.c,z=o.z||0;c.save();c.fillStyle=`rgba(10,0,5,${0.32*k})`;c.fillRect(v.x,v.y,v.w,v.h);c.globalCompositeOperation='lighter';VFX.glow(c,o.x,o.y-z-14,90+120*k,XSC,0.35+0.3*k);
    for(const[f,dir,n]of[[1,1,26],[0.68,-1,18],[0.4,1,12]]){const rr=(60+90*k)*f*1.4;c.strokeStyle=`rgba(${XSC},${0.55*k+0.15})`;c.lineWidth=lw*2;c.beginPath();c.ellipse(o.x,o.y,rr,rr*0.6,0,0,TAU);c.stroke();
      c.strokeStyle=`rgba(${XGOLD},${0.65*k+0.2})`;c.lineWidth=0.9;for(let j=0;j<n;j++){const a=dir*t*0.8+j*TAU/n;drawGlyph(c,o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr*0.6,4*f+1,a,j+f*20);}}
    VFX.glow(c,o.x,o.y-z-16,20+30*k,XWHITE,0.3+0.4*k);c.restore();}
  if(M._xflash>0){c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,200,190,${0.5*M._xflash})`;c.fillRect(v.x,v.y,v.w,v.h);c.restore();M._xflash=Math.max(0,M._xflash-1/30);}};}
// ao sair do Caos Absoluto, o avatar some (as habilidades em andamento já são canceladas por 8RC)
{const DA=AbsoluteManager.prototype.deactivate;AbsoluteManager.prototype.deactivate=function(q){const M=this.M;if(this.active&&M._xav)M._xav.off=true;M._xsup=null;if(M.o===M.g.player)M.g.camera.popZoom('xsup');return DA.call(this,q);};}

// 8RE.5 Ícones
Object.assign(ICON_COLORS,Object.fromEntries(XS_IDS.map(id=>[id,'#ffd27a'])));
Object.assign(ICON_DRAW,{
  mira_x_avatar:XI((c,s)=>{c.beginPath();c.arc(s/2,s*0.3,s*0.12,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.38,s*0.42);c.lineTo(s*0.16,s*0.9);c.lineTo(s*0.84,s*0.9);c.lineTo(s*0.62,s*0.42);c.stroke();c.beginPath();c.moveTo(s*0.38,s*0.5);c.lineTo(s*0.14,s*0.24);c.moveTo(s*0.62,s*0.5);c.lineTo(s*0.86,s*0.24);c.stroke();}),
  mira_x_julgamento:XI((c,s)=>{for(const r of[0.42,0.28,0.14]){c.beginPath();c.ellipse(s/2,s*0.72,s*r,s*r*0.45,0,0,TAU);c.stroke();}c.beginPath();c.moveTo(s/2,s*0.06);c.lineTo(s/2,s*0.7);c.stroke();for(const x of[0.2,0.8]){c.beginPath();c.moveTo(s*x,s*0.12);c.lineTo(s*(x+(x<0.5?0.18:-0.18)),s*0.6);c.stroke();}}),
  mira_x_dominio:XI((c,s)=>{c.beginPath();c.ellipse(s/2,s*0.62,s*0.42,s*0.24,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.2,s*0.52);c.lineTo(s*0.8,s*0.72);c.moveTo(s*0.8,s*0.52);c.lineTo(s*0.2,s*0.72);c.stroke();c.beginPath();c.moveTo(s*0.32,s*0.3);c.lineTo(s*0.4,s*0.14);c.lineTo(s/2,s*0.26);c.lineTo(s*0.6,s*0.14);c.lineTo(s*0.68,s*0.3);c.stroke();}),
  mira_x_probabilidade:XI((c,s)=>{c.strokeRect(s*0.22,s*0.22,s*0.38,s*0.38);c.beginPath();c.moveTo(s*0.6,s*0.22);c.lineTo(s*0.78,s*0.4);c.lineTo(s*0.78,s*0.78);c.lineTo(s*0.6,s*0.6);c.moveTo(s*0.22,s*0.6);c.lineTo(s*0.4,s*0.78);c.lineTo(s*0.78,s*0.78);c.stroke();for(const[x,y]of[[0.32,0.32],[0.5,0.5],[0.41,0.41]]){c.beginPath();c.arc(s*x,s*y,s*0.03,0,TAU);c.stroke();}}),
  mira_x_suprema:XI((c,s)=>{for(const r of[0.46,0.32]){c.beginPath();c.arc(s/2,s/2,s*r,0,TAU);c.stroke();}c.beginPath();c.moveTo(s/2,s*0.2);c.lineTo(s*0.58,s*0.42);c.lineTo(s*0.8,s/2);c.lineTo(s*0.58,s*0.58);c.lineTo(s/2,s*0.8);c.lineTo(s*0.42,s*0.58);c.lineTo(s*0.2,s/2);c.lineTo(s*0.42,s*0.42);c.closePath();c.stroke();}),
});

// 8RE.6 Sons (procedurais)
Object.assign(SFX,{
  xAvatar:(S,o,t,g)=>{for(const f of[110,165,220])S.tone(o,t,{type:'sine',f0:f,f1:f*1.01,dur:1.4,g:0.05*g,a:0.4});S.hiss(o,t,{dur:1,g:0.04*g,type:'bandpass',f:900});},
  xJudge:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:80,f1:240,dur:2.4,g:0.05*g,a:1.2});S.tone(o,t+2.4,{type:'sine',f0:70,f1:30,dur:0.8,g:0.14*g});S.hiss(o,t+2.4,{dur:0.9,g:0.14*g,type:'lowpass',f:1200,f1:200});},
  xDomain:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:98,f1:98,dur:1.6,g:0.08*g,a:0.3});S.tone(o,t,{type:'triangle',f0:294,f1:300,dur:1.4,g:0.04*g,a:0.3});},
  xProb:(S,o,t,g)=>{for(let i=0;i<6;i++)S.tone(o,t+i*0.07+Math.random()*0.05,{type:'triangle',f0:900+Math.random()*900,f1:700+Math.random()*900,dur:0.08,g:0.04*g});},
  xSupCharge:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:60,f1:140,dur:0.7,g:0.07*g,a:0.2});S.tone(o,t,{type:'sine',f0:330,f1:440,dur:0.7,g:0.04*g,a:0.2});},
  xSupRelease:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:90,f1:28,dur:1.6,g:0.2*g});S.hiss(o,t,{dur:1.8,g:0.18*g,type:'lowpass',f:2400,f1:150});for(const f of[220,330,440])S.tone(o,t+0.1,{type:'triangle',f0:f,f1:f*0.7,dur:1.5,g:0.04*g,a:0.05});},
});
