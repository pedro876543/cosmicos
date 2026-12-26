/* ---------- 8Q. PODERES DIMENSIONAIS (ETAPA 13D) ----------
   Projeção astral avançada (C): a consciência sai do corpo; o corpo fica no local, em concentração (e vulnerável); a forma astral é
   translúcida, atravessa obstáculos, não é percebida pelos inimigos, só usa habilidades mentais e volta ao corpo com C.
   Dreamwalking (Darkhold): ritual → escolha de uma realidade alternativa (uma região existente do mapa modificada) → o corpo fica em
   concentração e o controle passa para uma variante da Mira; usar de novo encerra e devolve o controle ao corpo original.
   Possessão mágica (Darkhold, adaptação do jogo): a Mira fica concentrada e o jogador controla temporariamente um NPC ou inimigo.
   Espelhos dimensionais: fachadas de vidro, vitrines, a fonte e o lago servem para observar, manifestar ou se deslocar.
   Faseamento mágico: atravessa obstáculos por alguns segundos e sempre volta ao estado sólido numa posição válida.
   Banimento dimensional (Darkhold): leva o alvo a um bolsão dimensional separado e o devolve ao fim do efeito.
   Portal místico: passagem entre dois pontos válidos; personagens, objetos e projéteis atravessam. */

// 8Q.1 Variantes da Mira (Dreamwalking) e criaturas das realidades alternativas
{const B=CHARACTER_DEFS.mira.look,F=CHARACTER_DEFS.mira.formas;
 F.variante_rubra={look:Object.assign({},F.darkhold.look,{eyes:'#ffd060',hair:Object.assign({},B.hair,{color:'#d8d0d4',light:'#ffffff',dark:'#9a9098',len:20,strands:10,wave:1.4,float:0.6}),
   outfit:Object.assign({},F.darkhold.look.outfit,{robe:'#4a0a12',robeDark:'#2a050a',robeLight:'#7a1a26',under:'#1a0408',trim:'#e0b040',plate:'#3a0a12',plateLight:'#c09030',rune:'255,200,90',belt:'#c09030',buckle:'#ffe080',glove:'#2a0406'}),accColor:'#ffd060'}),posture:F.darkhold.posture};
 F.variante_cinza={look:{eyes:'#9ab0c0',hair:Object.assign({},B.hair,{color:'#2a2226',light:'#4a3e44',dark:'#140e10'}),
   outfit:Object.assign({},B.outfit,{coat:'#3a3a40',coatDark:'#26262a',coatLight:'#5a5a62',trim:'#d0d0d8',top:'#1a1a1e',topDark:'#101012',armUpper:'#3a3a40',armLower:'#3a3a40',rune:'220,220,235'}),accColor:'#e0e0f0'}};}
ENEMY_TYPES.eco=Object.assign({},ENEMY_TYPES.brawler,{label:'Eco da Realidade Rubra',short:'Eco dimensional',hp:70,look:crimsonLook(ENEMY_TYPES.brawler.look,'#3a0612')});
Object.assign(STATUS_DEFS,{banido:{label:'Banido',icon:'◎',color:'#ff6a8a',blocks:{move:true,act:true,dodge:true,defend:true},stack:'max',cancelOn:['derrotado'],magic:true,neg:true}});

// 8Q.2 Corpo físico deixado no local (projeção astral e Dreamwalking): fica em concentração e pode ser atingido
class BodyCopy{
  constructor(o,form,yaw){const ch=new Character(o.def,o.x,o.y);ch.form=form||o.form;const a=yaw??o.chestYaw;ch.hipYaw=ch.chestYaw=ch.headYaw=a;ch._bodyYaw=a;ch.controller={intent:()=>({mx:0,my:0,run:false,aim:a})};
    this.ch=ch;this.x=o.x;this.y=o.y;this.t=0;}
  update(dt){const ch=this.ch;this.t+=dt;ch.update(dt,STUB_WORLD);ch.x=ch.px=this.x;ch.y=ch.py=this.y;ch.anim.layers.upper={name:'ritual',u:0.5};if(ch.updateHair)ch.updateHair(dt);}
  draw(c,t,alpha=1){const ch=this.ch;c.save();c.globalAlpha=alpha;ch.drawShadow(c,1);ch.draw(c,t,1);c.restore();}
}

// 8Q.3 Gerenciador dos poderes dimensionais
const DREAM_REALMS=[
  {id:'rubra',nome:'Realidade Rubra',onde:'Ruínas Antigas',theme:'corrompida',form:'variante_rubra',tint:'rgba(150,0,30,.22)',ecos:3,find:W=>{const r=W.atmos.find(a=>a.kind==='ruins');return r?{x:r.cx??r.core.x,y:r.cy??r.core.y}:{x:W.width*0.8,y:W.height*0.8};}},
  {id:'cinza',nome:'Realidade Cinzenta',onde:'Praça Central',theme:'pb',form:'variante_cinza',tint:'rgba(40,40,50,.25)',ecos:0,find:W=>{const r=W.regions.find(a=>a.kind==='plaza');return r?{x:r.x+r.w/2,y:r.y+r.h/2}:{x:W.width/2,y:W.height/2};}},
];
class DimManager{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.astral=null;this.dream=null;this.possess=null;this.phaseT=0;this.banished=[];this.portal=null;this.placing=null;this.mirrors=null;this.mirT=0;this.observe=null;this.reflex=[];this.acc=0;this.noteCD=0;}
  lv(id){return this.M.lv(id);}
  busy(){return this.astral?'projeção astral':this.dream?'Dreamwalking':this.possess?'possessão':null;}
  // ----- projeção astral -----
  astralPress(){if(this.astral){this.astralEnd();return;}const M=this.M,D=M.def('mira_astral'),w=M.check(D);if(w){M.fail(D,w);return;}if(this.busy()){M.fail(D,`já em ${this.busy()}`);return;}if(!M.infinite()&&!M.pay(15)){M.fail(D,'energia insuficiente');return;}this.astralStart();}
  astralStart(){const o=this.o,g=this.g;this.astral={body:new BodyCopy(o),t:0,R:380+60*(this.lv('mira_astral')-1)};o._astral=true;o._phase=true;g.combat.fx.burst('cOrbStage',o.x,o.y,14,{scale:0.9});g.combat.sfx.play('flyUp',o,0.8);this.M.note('Projeção astral: C volta ao corpo');this.M.gainXp('mira_astral',3);}
  astralEnd(why){const A=this.astral;if(!A)return;const o=this.o,g=this.g;g.combat.fx.burst('cWisps',o.x,o.y,12,{scale:0.8});o.x=o.px=A.body.x;o.y=o.py=A.body.y;o.vx=o.vy=0;o._astral=false;o._phase=this.phaseT>0;this.astral=null;g.camera.snap(o.x,o.y-16,g.world);
    g.combat.fx.burst('cOrbStage',o.x,o.y,10,{scale:0.7});this.M.note(why?`Projeção astral encerrada: ${why}`:'A consciência voltou ao corpo');}
  // ----- Dreamwalking -----
  dreamStart(realm){const o=this.o,g=this.g,W=g.world,HM=this.M.hexm,dk=this.M.dk,R=240,c=realm.find(W),p=W.findFree(c.x,c.y,o.radius||6);
    const D={realm,cx:p.x,cy:p.y,R,body:new BodyCopy(o),form0:o.form,ecos:[],zone:null,t:0};if(HM){HM.applyTheme(realm.theme,REGION({x:p.x,y:p.y,R}),null,99999);D.zone=HM.themeZones[HM.themeZones.length-1];}
    for(let k=0;k<realm.ecos;k++){const a=k*TAU/realm.ecos+0.6,q=W.findFree(p.x+Math.cos(a)*120,p.y+Math.sin(a)*72,6);const e=g.combat.spawnEnemy('eco',q.x,q.y,{x:p.x-R,y:p.y-R*0.6,w:R*2,h:R*1.2});e._dreamEcho=true;D.ecos.push(e);}
    g.combat.fx.burst('cWisps',o.x,o.y,16,{scale:1});o.x=o.px=p.x;o.y=o.py=p.y;o.vx=o.vy=0;o.form=realm.form;o.hairSim=null;this.dream=D;g.camera.snap(o.x,o.y-16,g.world);g.camera.addTrauma(0.25);
    g.combat.fx.burst('cOrbStage',o.x,o.y,16,{scale:1.2});this.M.note(`Dreamwalking: ${realm.nome} (${realm.onde}) — use a habilidade de novo para voltar`);this.M.gainXp('mira_dreamwalk',6);if(dk)dk.bookK=1;}
  dreamEnd(why){const D=this.dream;if(!D)return;const o=this.o,g=this.g;for(const e of D.ecos)if(g.combat.enemies.includes(e))g.combat.removeEnemy(e);if(D.zone)D.zone.t=D.zone.dur;
    g.combat.fx.burst('cWisps',o.x,o.y,16,{scale:1});o.x=o.px=D.body.x;o.y=o.py=D.body.y;o.vx=o.vy=0;const dk=this.M.dk;o.form=dk&&dk.active?'darkhold':D.form0==='darkhold'?'base':D.form0;o.hairSim=null;this.dream=null;g.camera.snap(o.x,o.y-16,g.world);
    g.combat.fx.burst('cOrbStage',o.x,o.y,12,{scale:0.9});this.M.note(why?`Dreamwalking encerrado: ${why}`:'De volta ao corpo original');}
  // ----- possessão -----
  possessStart(e){const o=this.o,L=this.lv('mira_possessao'),P={e,t:0,max:15+3*(L-1),team0:e.combat.team,name:e.name};const s=e.combat.status.add('controlado',{dur:P.max+1,source:o});if(s)s.power=9;
    if(e.enemy){e._team0=e.combat.team;e.combat.team=o.combat.team;e.target=null;}e._cmd={k:'possuido'};e.combat.interrupt&&e.combat.interrupt('possessão');e.brain.set('m_mente');o._frozen=true;this.possess=P;
    this.g.combat.fx.burst('cWisps',e.x,e.y,14,{scale:0.8});this.M.note(`Possessão: controlando ${e.name} (WASD move, clique ataca, Esc encerra)`);this.M.gainXp('mira_possessao',4);}
  possessEnd(why){const P=this.possess;if(!P)return;const e=P.e,o=this.o;this.possess=null;o._frozen=false;if(e.combat){e.combat.status.remove('controlado');if(e.enemy&&e._team0){e.combat.team=e._team0;e._team0=null;}e._cmd=null;
      if(e.combat.alive){e.brain.set(e.enemy?'c_patrulha':'idle',{});if(e.enemy){const s=e.combat.status.add('atordoado',{dur:1.2,source:o});}}}
    this.g.combat.fx.burst('cWisps',e.x,e.y,10,{scale:0.7});this.M.note(why?`Possessão encerrada: ${why}`:`Possessão de ${P.name} encerrada`);}
  possessedAttack(){const P=this.possess;if(!P)return;const e=P.e,T=e.type&&e.type.attack,w=this.g.mouseWorld,aim=Math.atan2(w.y-e.y,w.x-e.x);e.chestYaw=e.headYaw=aim;if(e.ai)e.ai.aim=aim;
    if(!T||!e.combat.can('act')||e.combat.action){this.M.note(`${e.name} não pode atacar agora`);return;}if(T.kind==='melee')e.combat.startMelee(T,aim);else e.combat.startCast(T,aim,T.proj,()=>aim);}
  // ----- faseamento -----
  phaseStart(d){this.phaseT=d;this.o._phase=true;this.g.combat.fx.burst('cWisps',this.o.x,this.o.y,12,{scale:0.7});}
  phaseEnd(){const o=this.o,W=this.g.world;this.phaseT=0;if(this.astral)return;o._phase=false;if(W.blocked(o.x,o.y,(o.radius||6)-0.5,o.z||0)){const f=W.findFree(o.x,o.y,o.radius||6);o.x=o.px=f.x;o.y=o.py=f.y;this.M.note('Faseamento: a Mira voltou ao estado sólido numa posição livre');}
    else this.M.note('Faseamento encerrado');this.g.combat.fx.burst('cOrbStage',o.x,o.y,8,{scale:0.6});}
  // ----- banimento -----
  banish(t,dur){const g=this.g,W=g.world,isB=t instanceof PhysicsBody,pk=W.findFree(40+(this.banished.length%4)*26,CONFIG.world.height-40,8);const B={e:t,x:t.x,y:t.y,t:0,dur,body:isB};
    g.combat.fx.burst('cWisps',t.x,t.y,14,{scale:0.9});t._banished=true;if(isB){t.x=pk.x;t.y=pk.y;if('px'in t){t.px=pk.x;t.py=pk.y;}t.vx=t.vy=t.vz=0;t.sleeping=true;}
    else{const s=t.combat.status.add('banido',{dur:dur+0.5,source:this.o});if(s)s.power=9;t.combat.interrupt&&t.combat.interrupt('banimento');t.combat.invulnerable=()=>true;t.x=t.px=pk.x;t.y=t.py=pk.y;if(t.target===this.o)t.target=null;}
    this.banished.push(B);return B;}
  unbanish(B){const t=B.e,g=this.g,W=g.world;this.banished.splice(this.banished.indexOf(B),1);t._banished=false;const f=W.findFree(B.x,B.y,t.radius||6);
    if(B.body){t.x=f.x;t.y=f.y;if('px'in t){t.px=f.x;t.py=f.y;}t.sleeping=false;}else{delete t.combat.invulnerable;t.combat.status.remove('banido');t.x=t.px=f.x;t.y=t.py=f.y;if(t.combat.alive)t.combat.status.add('atordoado',{dur:0.8,source:this.o});}
    g.combat.fx.burst('cOrbStage',f.x,f.y,10,{scale:0.7});this.M.note(`${t.name||t.label||'Objeto'} voltou do bolsão dimensional`);}
  // ----- portal -----
  portalPlaceStart(a){this.placing={a};this.M.note('Portal: escolha o destino com o cursor (clique confirma, Esc cancela)');}
  portalRange(){return 420+60*(this.lv('mira_portal')-1);}
  portalConfirm(){const P=this.placing,w=this.g.mouseWorld,W=this.g.world;if(!P)return false;const d=Math.hypot(w.x-P.a.x,w.y-P.a.y);
    if(d>this.portalRange()){this.M.note(`Portal: destino fora do alcance (${Math.round(this.portalRange())} px)`);return false;}if(d<40){this.M.note('Portal: destino perto demais da entrada');return false;}if(W.blocked(w.x,w.y,8,0)){this.M.note('Portal: destino inválido (bloqueado)');return false;}
    this.placing=null;this.openPortal(P.a,{x:w.x,y:w.y});return true;}
  openPortal(a,b){const g=this.g;this.portal={a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},t:0,dur:20+2*(this.lv('mira_portal')-1),cd:new Map()};g.combat.sfx.play('flyUp',a,0.9);g.combat.fx.burst('cOrbStage',a.x,a.y,10,{scale:0.8});g.combat.fx.burst('cOrbStage',b.x,b.y,10,{scale:0.8});this.M.note('Portal místico aberto');this.M.gainXp('mira_portal',3);}
  // ----- espelhos -----
  mirrorList(){if(this.mirrors)return this.mirrors;const W=this.g.world,B=[];W.colHash.query({x:0,y:0,w:W.width,h:W.height},B);const L=[];
    for(const b of B){if(b.kind==='building'&&(b.style==='tower'||b.style==='commercial'))L.push({x:b.x,y:b.y+5,nome:b.style==='tower'?`Fachada de vidro · ${b.name||'Torre'}`:`Vitrine · ${b.name||'Loja'}`});
      else if(b.kind==='fountain')L.push({x:b.x,y:b.y+8,nome:`Espelho d'água · ${b.name||'Fonte'}`});else if(b.kind==='pool')L.push({x:b.x,y:b.y,nome:'Superfície da piscina'});}
    const wat=B.filter(b=>b.kind==='water');if(wat.length){let x=0,y=0;for(const w of wat){x+=w.x;y+=w.y;}L.push({x:x/wat.length,y:y/wat.length+10,nome:'Superfície do lago'});}
    for(const m of L){const f=W.findFree(m.x,m.y,6);m.fx=f.x;m.fy=f.y;}return this.mirrors=L;}
  mirrorMenu(){const M=this.M,g=this.g,o=this.o,L=this.mirrorList().map(m=>({m,d:Math.hypot(m.x-o.x,m.y-o.y)})).filter(q=>q.d<900).sort((p,q)=>p.d-q.d).slice(0,6),rng=520+60*(this.lv('mira_espelhos')-1);this.mirT=8;
    if(!L.length){M.note('Nenhuma superfície refletora por perto');return;}
    CtxMenu.open(g,'Espelhos dimensionais',['Superfícies refletoras próximas'],L.map(({m,d})=>({label:`${m.nome} · ${Math.round(d)} px`,fn:()=>CtxMenu.open(g,m.nome,['Ação através do reflexo'],[
      {label:'Observar através do reflexo',fn:()=>this.mirrorObserve(m)},{label:'Manifestar um feitiço pelo reflexo',fn:()=>this.mirrorManifest(m)},
      {label:d<=rng?'Deslocar-se até o reflexo':`Deslocar-se (alcance ${rng} px)`,disabled:d>rng,fn:()=>this.mirrorTravel(m)}],m)})),o);}
  mirrorObserve(m){this.observe={m,t:6};this.M.note(`Observando por ${m.nome} (6 s)`);}
  mirrorManifest(m){const g=this.g,cs=g.combat,o=this.o,pw=this.M.power();let n=0;for(const e of cs.enemies){if(!e.combat.alive||e._summoned||e.combat.team===o.combat.team)continue;if(Math.hypot(e.x-m.fx,e.y-m.fy)<70){cs.damage.apply(e,{type:'magico',amount:18,intensity:pw,source:o,origin:{x:m.fx,y:m.fy},label:'Reflexo'});n++;}}
    const r=new BodyCopy(o,o.form,Math.PI/2);r.x=m.fx;r.y=m.fy;this.reflex.push({b:r,t:0});cs.fx.burst('cOrbStage',m.fx,m.fy,12,{scale:1});g.camera.addTrauma(0.1);this.M.note(`O reflexo da Mira emergiu em ${m.nome}: ${n} alvo(s) atingido(s)`);}
  mirrorTravel(m){const g=this.g,o=this.o;g.combat.fx.burst('cWisps',o.x,o.y,12,{scale:0.8});o.x=o.px=m.fx;o.y=o.py=m.fy;o.vx=o.vy=0;g.camera.snap(o.x,o.y-16,g.world);g.combat.fx.burst('cOrbStage',o.x,o.y,12,{scale:0.8});this.M.note(`Deslocamento pelo reflexo: ${m.nome}`);}
  camTarget(){if(this.observe){const m=this.observe.m;return{pos:()=>({x:m.fx,y:m.fy}),vx:0,vy:0,facing:Math.PI/2};}if(this.possess)return this.possess.e;return null;}
  update(dt){const g=this.g,cs=g.combat,o=this.o;this.noteCD-=dt;if(this.mirT>0)this.mirT-=dt;if(this.observe&&(this.observe.t-=dt)<=0)this.observe=null;
    for(const R of this.reflex.slice()){R.t+=dt;R.b.update(dt);if(R.t>1.2)this.reflex.splice(this.reflex.indexOf(R),1);}
    // corpo deixado no local: atingido por projéteis inimigos → dano e retorno forçado
    const body=this.astral?this.astral.body:this.dream?this.dream.body:null;if(body){body.update(dt);for(const p of cs.projectiles.list){if(p.dead||p.team===o.combat.team)continue;if(Math.hypot(p.x-body.x,p.y-body.y)<8){cs.projectiles.end(p,'corpo');o.combat.attrs.hp=Math.max(1,o.combat.attrs.hp-(p.damage||8));cs.fx.text(body.x,body.y,40,'corpo atingido','#ff8a9a',10);
        if(this.astral)this.astralEnd('o corpo foi atingido');else this.dreamEnd('o corpo foi atingido');break;}}}
    if(this.astral){const A=this.astral;A.t+=dt;if(!this.M.infinite()){if(o.combat.attrs.en<3*dt){this.astralEnd('energia esgotada');}else o.combat.attrs.en-=3*dt;}
      if(this.astral){const dx=o.x-A.body.x,dy=o.y-A.body.y,d=Math.hypot(dx,dy);if(d>A.R){o.x=A.body.x+dx/d*A.R;o.y=A.body.y+dy/d*A.R;}
        this.acc+=dt;if(this.acc>0.4){this.acc=0;for(const e of cs.enemies){if(!e.combat.alive||e._summoned)continue;const s=e.combat.status.add('naoPercebe',{dur:0.6,source:o});if(s)s.power=9;if(e.target===o){e.target=null;e.brain.set('c_patrulha');}}}}}
    if(this.dream){const D=this.dream;D.t+=dt;const dx=o.x-D.cx,dy=(o.y-D.cy)/0.6,d=Math.hypot(dx,dy);if(d>D.R-8){const k=(D.R-8)/d;o.x=D.cx+dx*k;o.y=D.cy+dy*k*0.6;}
      if(o.combat.attrs.hp<o.combat.attrs.get('hpMax')*0.12)this.dreamEnd('a variante ficou gravemente ferida');}
    if(this.possess){const P=this.possess;P.t+=dt;if(P.t>=P.max)this.possessEnd('tempo esgotado');else if(!P.e.combat.alive)this.possessEnd(`${P.name} foi derrotado(a)`);}
    if(this.phaseT>0){this.phaseT-=dt;if(this.phaseT<=0)this.phaseEnd();}
    for(const B of this.banished.slice()){B.t+=dt;if(B.t>=B.dur||(!B.body&&!B.e.combat.alive))this.unbanish(B);}
    const P=this.portal;if(P){P.t+=dt;if(P.t>=P.dur){this.portal=null;this.M.note('O portal se fechou');}else{for(const[k,v]of P.cd)if(v-dt<=0)P.cd.delete(k);else P.cd.set(k,v-dt);
      const tp=(e,from,to,vx,vy)=>{if(P.cd.has(e))return;const n=norm(vx||0.001,vy||1),x=to.x+n.x*12,y=to.y+n.y*12;P.cd.set(e,0.9);cs.fx.burst('cWisps',from.x,from.y,8,{scale:0.6});return{x,y};};
      for(const[A,B]of[[P.a,P.b],[P.b,P.a]]){const near=(x,y,r)=>Math.hypot(x-A.x,(y-A.y)/0.6)<r;
        const acts=cs.allActors();if(!acts.includes(o))acts.push(o);for(const a of acts){if(a._banished||!near(a.x,a.y,9))continue;const q=tp(a,A,B,a.vx,a.vy);if(q){const f=g.world.findFree(q.x,q.y,a.radius||6);a.x=a.px=f.x;a.y=a.py=f.y;if(a===o)g.camera.snap(o.x,o.y-16,g.world);}}
        for(const b of g.physics.bodies){if(b._banished||b.type!=='dynamic'||!near(b.x,b.y,10))continue;const q=tp(b,A,B,b.vx,b.vy);if(q){b.x=q.x;b.y=q.y;if('px'in b){b.px=q.x;b.py=q.y;}b.sleeping=false;}}
        for(const p of cs.projectiles.list){if(p.dead||!near(p.x,p.y,9))continue;const q=tp(p,A,B,p.dx,p.dy);if(q){p.x=q.x;p.y=q.y;if(p.trail)p.trail.length=0;p.origin={x:q.x,y:q.y};}}}}}}
  clear(){if(this.astral)this.astralEnd();if(this.dream)this.dreamEnd();if(this.possess)this.possessEnd();if(this.phaseT>0)this.phaseEnd();for(const B of this.banished.slice())this.unbanish(B);this.portal=null;this.placing=null;this.observe=null;this.reflex.length=0;}
}

// 8Q.4 Integrações: movimento sem colisão (fase/astral), restrições de habilidades, dano, câmera, entrada e controle da possessão
{const U=Character.prototype.update;Character.prototype.update=function(dt,world){if(!this._phase||!world||world===STUB_WORLD)return U.call(this,dt,world);
   const own={c:world.hasOwnProperty('collideCircle'),b:world.hasOwnProperty('blocked')},p0=world.physics;world.collideCircle=()=>[];world.blocked=()=>false;world.physics=null;
   try{return U.call(this,dt,world);}finally{if(!own.c)delete world.collideCircle;if(!own.b)delete world.blocked;world.physics=p0;this.x=clamp(this.x,8,world.width-8);this.y=clamp(this.y,8,world.height-8);}};
 const IN=PlayerController.prototype.intent;PlayerController.prototype.intent=function(a){const it=IN.call(this,a);return a._frozen?Object.assign({},it,{mx:0,my:0,run:false}):it;};
 const CK=AbilityManager.prototype.check;AbilityManager.prototype.check=function(def){const w=CK.call(this,def);if(w)return w;const d=this.dim;if(!d)return null;
   if(d.possess&&def.id!=='mira_possessao')return'concentrada na possessão (Esc encerra)';
   if(d.astral&&!(def.astralOk||def.categoria==='controleMental'))return'incompatível com a projeção astral';
   if(d.dream&&['mira_darkhold','mira_dk_ativar','mira_astral','mira_possessao','mira_dream_ritual'].includes(def.id))return'indisponível durante o Dreamwalking';return null;};
 const DA=DamageSystem.prototype.apply;DamageSystem.prototype.apply=function(t,h){if(t&&t._banished)return null;
   if(t&&(t._astral||(t._phase&&t._phaseImm))&&h&&!['psiquico','mental'].includes(h.type)){this.cs.fx.text(t.x,t.y,40,t._astral?'intangível':'faseada','#e0c8ff',9);return{t,h,final:0,immune:true};}
   const r=DA.call(this,t,h);const P=t&&t.abilities&&t.abilities.dim;if(P&&P.possess&&r&&r.final>0&&t===this.cs.g.player)P.possessEnd('a Mira foi atingida');return r;};
 const UP=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){UP.call(this,dt);if(this.dim)this.dim.update(dt);};
 const D0=Input.prototype.drain;Input.prototype.drain=function(){const q=D0.call(this),g=window.SWP,M=g&&g.abilities,d=M&&M.dim;if(!d||!(d.placing||d.possess||d.astral))return q;
   return q.filter(a=>{if(d.placing){if(a.action==='attack'||a.action==='shoot'){d.portalConfirm();return false;}if(a.action==='pause'){d.placing=null;M.note('Portal cancelado');return false;}return true;}
     if(d.possess){if(a.action==='attack'||a.action==='shoot'){d.possessedAttack();return false;}if(a.action==='pause'){d.possessEnd();return false;}if(['tk','barrier','flight','defend','dodge','inspect','reality','transform','astral'].includes(a.action))return false;return true;}
     if(d.astral&&['tk','barrier','flight','attack','shoot','defend','dodge','inspect','reality','transform','precision'].includes(a.action)){if(d.noteCD<=0){d.noteCD=1.5;M.note('A forma astral não interage com o mundo físico (C volta ao corpo)');}return false;}return true;});};
 const MM=NPC_STATES.m_mente.update;NPC_STATES.m_mente.update=function(n,dt){const c=n._cmd;if(c&&c.k==='possuido'){const g=n.game,I=g.input,mx=(I.isDown('moveRight')?1:0)-(I.isDown('moveLeft')?1:0),my=(I.isDown('moveDown')?1:0)-(I.isDown('moveUp')?1:0);
   if(mx||my){const l=Math.hypot(mx,my);moveTo(n,n.x+mx/l*40,n.y+my/l*40,I.isDown('run'));}else stopMove(n);return;}return MM.call(this,n,dt);};
 const DR=Character.prototype.draw;Character.prototype.draw=function(c,t,alpha){if(this._banished)return;if(!(this._astral||this._phase))return DR.call(this,c,t,alpha);const p=this.pos(alpha),z=this.z||0,ast=this._astral;
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.7;const s=20;c.drawImage(glowSprite(ast?'200,160,255':'255,60,90'),p.x-s,p.y-z-20-s,s*2,s*2.2);c.restore();
   c.save();c.globalAlpha=ast?0.45:0.5;const r=DR.call(this,c,t,alpha);c.restore();return r;};
 const DS=Character.prototype.drawShadow;Character.prototype.drawShadow=function(c,alpha){if(this._banished||this._astral)return;return DS.call(this,c,alpha);};
 const PB=PhysicsBody.prototype.draw;PhysicsBody.prototype.draw=function(...A){if(this._banished)return;return PB.apply(this,A);};}
Object.assign(AbilityManager.prototype,{astralPress(){if(!this.dim){this.fail({nome:'Projeção astral'},'disponível para a Mira (Nara: etapa futura)');return;}this.dim.astralPress();}});
{const DP=AbilityManager.prototype.dkPress;AbilityManager.prototype.dkPress=function(){if(this.dim&&(this.dim.dream||this.dim.possess||this.dim.astral)){this.fail({nome:'Manifestação Sombria'},`indisponível durante ${this.dim.busy()}`);return;}return DP.call(this);};}

// 8Q.5 Habilidades dimensionais
const DIM_BASE=Object.assign({},REAL_BASE,{categoria:'dimensional',sub:'Dimensional',anim:'weave',
  origem:{canonico:true,tipo:'Inspirada em poderes dimensionais da Feiticeira Escarlate e do Darkhold (Multiverso da Loucura, quadrinhos); mecânica adaptada para o jogo',ref:'filme Doutor Estranho no Multiverso da Loucura; quadrinhos'}});
ABILITY_CATEGORIES.dimensional={label:'Dimensional',color:'#b48cff'};
const DIM_IDS=['mira_astral','mira_dreamwalk','mira_possessao','mira_espelhos','mira_faseamento','mira_banimento','mira_portal'];
Object.assign(ABILITY_DEFS,{
  mira_astral:Object.assign({},DIM_BASE,{id:'mira_astral',nome:'Projeção Astral',nomeEn:'Astral Drift',icone:'mira_astral',ativacao:'toque',alvo:'proprio',alcance:0,custo:0,recarga:1,preparo:0,recuperacao:0,anim:null,canais:[],astralOk:true,
    desc:'C (ou esta habilidade): a consciência deixa o corpo. A forma astral é translúcida, atravessa obstáculos, não é percebida pelos inimigos e só usa habilidades mentais e a percepção mágica. O corpo fica no local, em concentração; se for atingido, a Mira volta na hora. Consome energia por segundo.',
    ctrlTxt:'C: sair do corpo / voltar',evolucao:'Alcance a partir do corpo (380 + 60 px por nível).',vfx:'Silhueta translúcida violeta e fio até o corpo',sfx:'Sopro etéreo',custoTxt:'15 + 3/s',consumoTxt:'15 ao sair do corpo + 3 por segundo',
    origem:{canonico:true,tipo:'Projeção astral (quadrinhos e Multiverso da Loucura); restrições adaptadas para o jogo',ref:'quadrinhos, filmes'}}),
  mira_dreamwalk:Object.assign({},DIM_BASE,{id:'mira_dreamwalk',nome:'Dreamwalking',nomeEn:'Dreamwalk',icone:'mira_dreamwalk',ativacao:'toque',alvo:'proprio',alcance:0,custo:0,recarga:1,preparo:0,recuperacao:0,anim:null,canais:[],proibido:true,
    desc:'Feitiço do Darkhold: ritual, escolha de uma realidade alternativa (Rubra, nas Ruínas, ou Cinzenta, na Praça Central) e transferência do controle para uma variante da Mira. O corpo original fica em concentração. A variante explora a região alterada e usa habilidades compatíveis. Usar de novo devolve o controle ao corpo original.',
    evolucao:'Ritual mais curto nos níveis altos (domínio do Darkhold).',vfx:'Fenda dimensional, região alterada e variante com traje próprio',sfx:'Eco distorcido',consumoTxt:'30 (ritual)',
    origem:{canonico:true,tipo:'Dreamwalking do Darkhold (Multiverso da Loucura); versão reduzida a uma região alternativa do mapa',ref:'filme Doutor Estranho no Multiverso da Loucura'}}),
  mira_dream_ritual:Object.assign({},DIM_BASE,{id:'mira_dream_ritual',nome:'Ritual do Dreamwalking',icone:'mira_dreamwalk',oculta:true,proibido:true,corrupcao:12,ativacao:'toque',alvo:'proprio',alcance:0,custo:30,recarga:6,preparo:2.5,recuperacao:0.3,anim:'dkRise',moveMul:0,canais:['maos','concentracao'],cancelaEm:['dano','derrota'],desc:'Fase de ritual.',vfx:'',sfx:'',evolucao:''}),
  mira_possessao:Object.assign({},DIM_BASE,{id:'mira_possessao',nome:'Possessão Mágica',nomeEn:'Soul Puppetry',icone:'mira_possessao',alvo:'qualquer',alcance:220,custo:25,recarga:12,preparo:0.6,proibido:true,corrupcao:8,anim:'dkCast',
    desc:'Adaptação do jogo (diferente do Dreamwalking): a Mira fica concentrada e o jogador controla temporariamente um NPC ou inimigo — WASD move, clique ataca (inimigos), Esc encerra. Resistência mental e mágica podem impedir. Termina se a Mira for atingida ou o alvo cair.',
    evolucao:'Duração (15 s + 3 s por nível) e chance contra alvos resistentes.',vfx:'Fio escarlate da Mira ao alvo; olhos do alvo brilham',sfx:'Sussurro duplo',
    origem:{canonico:false,tipo:'Adaptação original do jogo inspirada em possessões ligadas ao Darkhold',ref:'quadrinhos (Darkhold)'}}),
  mira_espelhos:Object.assign({},DIM_BASE,{id:'mira_espelhos',nome:'Espelhos Dimensionais',nomeEn:'Mirror Walk',icone:'mira_espelhos',ativacao:'toque',alvo:'proprio',alcance:0,custo:12,recarga:4,preparo:0.3,
    desc:'Fachadas de vidro, vitrines, o espelho d\'água da fonte e o lago viram pontos de passagem: observar através do reflexo (a câmera vai até lá e revela inimigos), manifestar um feitiço pelo reflexo (um reflexo da Mira emerge e atinge quem estiver perto) ou deslocar-se até ele (alcance limitado).',
    evolucao:'Alcance do deslocamento (520 + 60 px por nível).',vfx:'Superfícies cintilando; reflexo da Mira',sfx:'Vidro vibrando',
    origem:{canonico:true,tipo:'Inspirada no uso de reflexos em Multiverso da Loucura; mecânicas do jogo',ref:'filme Doutor Estranho no Multiverso da Loucura'}}),
  mira_faseamento:Object.assign({},DIM_BASE,{id:'mira_faseamento',nome:'Faseamento Mágico',nomeEn:'Phase Veil',icone:'mira_faseamento',ativacao:'toque',alvo:'proprio',alcance:0,custo:18,recarga:8,preparo:0.2,canais:['aura'],
    desc:'Estado intangível: atravessa objetos, carros, muros e paredes e ignora danos físicos e de energia. Ao terminar, a Mira volta ao estado sólido sempre numa posição válida (se estiver dentro de algo, é deslocada para o espaço livre mais próximo).',
    evolucao:'Duração (3 s + 0,5 s por nível).',vfx:'Silhueta translúcida com contorno escarlate',sfx:'Zumbido grave'}),
  mira_banimento:Object.assign({},DIM_BASE,{id:'mira_banimento',nome:'Banimento Dimensional',nomeEn:'Exile',icone:'mira_banimento',alvo:'qualquer',alcance:220,custo:24,recarga:10,proibido:true,corrupcao:7,anim:'dkCast',
    desc:'Envia o alvo (pessoa, inimigo ou objeto) para um bolsão dimensional separado: ele some do mundo, não age nem pode ser atingido e, ao fim do efeito, volta ao ponto de onde saiu (ou ao espaço livre mais próximo). A resistência mágica encurta o banimento.',
    evolucao:'Duração (5 s + 1 s por nível).',vfx:'Fenda que engole o alvo e um bolsão flutuante no lugar',sfx:'Implosão abafada'}),
  mira_portal:Object.assign({},DIM_BASE,{id:'mira_portal',nome:'Portal Místico',nomeEn:'Gateway',icone:'mira_portal',ativacao:'selecaoArea',alvo:'circulo',area:14,alcance:200,custo:22,recarga:12,
    desc:'Abre uma passagem entre dois pontos válidos: escolha a entrada, depois o destino com o cursor (clique confirma). Personagens, objetos e projéteis que entram num lado saem pelo outro — inclusive objetos arremessados com telecinese.',
    evolucao:'Alcance entre os portais (420 + 60 px por nível) e duração (20 s + 2 s por nível).',vfx:'Anéis de faíscas escarlates girando',sfx:'Rasgo crepitante'}),
});
Object.assign(ABILITY_BEHAVIORS,{
  mira_astral:{execute(m){m.dim.astralPress();}},
  mira_dreamwalk:{execute(m){const d=m.dim;if(d.dream){d.dreamEnd();return;}if(d.busy()){m.note(`Dreamwalking: encerre antes a ${d.busy()}`);return;}if(m.find('mira_dream_ritual'))return;const r=m.start(m.def('mira_dream_ritual'),{});if(r)m.note('Dreamwalking: ritual iniciado');}},
  mira_dream_ritual:{prepTick(m){const o=m.o;if(Math.random()<0.6)fxConverge(m.g.combat.fx,o.x,o.y,(o.z||0)+16,44,1,['170,60,255','255,60,100'],{dur:0.5,dz:10});},
    execute(m){const d=m.dim;CtxMenu.open(m.g,'Dreamwalking',['Realidades alternativas disponíveis'],DREAM_REALMS.map(R=>({label:`${R.nome} · ${R.onde}${R.ecos?' (hostil)':' (silenciosa)'}`,fn:()=>d.dreamStart(R)})),m.o);}},
  mira_possessao:{execute(m,r){const t=r.target,o=m.o,L=m.lv('mira_possessao');if(!t||!t.combat||!t.combat.alive||t===o||t._summoned||t._banished){m.fail(r.def,'alvo incompatível');return;}
    const res=(t.combat.attrs.get('resMental')+t.combat.attrs.get('resMagica'))/2,ch=clamp(0.95-res*0.9+0.05*(L-1),0.15,0.98);
    if(Math.random()>ch){m.note(`${t.name} resistiu à possessão`);m.g.combat.fx.text(t.x,t.y,40,'resistiu','#ffd27a',10);return;}m.dim.possessStart(t);}},
  mira_espelhos:{execute(m){m.dim.mirrorMenu();m.gainXp('mira_espelhos',2);}},
  mira_faseamento:{execute(m){const d=3+0.5*(m.lv('mira_faseamento')-1);m.o._phaseImm=true;m.dim.phaseStart(d);m.note(`Faseamento por ${d.toFixed(1)} s`);m.gainXp('mira_faseamento',2);}},
  mira_banimento:{execute(m,r){let t=r.target;const o=m.o,L=m.lv('mira_banimento');if(t&&!t.combat&&!(t instanceof PhysicsBody))t=null;if(!t||t===o||t._banished||(t.combat&&!t.combat.alive)){m.fail(r.def,'alvo incompatível');return;}
    if(t instanceof PhysicsBody&&t.type!=='dynamic'){m.fail(r.def,'objeto fixo');return;}const res=t.combat?t.combat.attrs.get('resMagica'):0,dur=(5+(L-1))*(1-0.5*res);m.dim.banish(t,dur);m.note(`${t.name||t.label||'Objeto'} banido(a) por ${dur.toFixed(1)} s`);m.gainXp('mira_banimento',3);}},
  mira_portal:{execute(m,r){const p=r.target;if(m.g.world.blocked(p.x,p.y,8,0)){m.fail(r.def,'entrada inválida (bloqueada)');return;}m.dim.portalPlaceStart({x:p.x,y:p.y});}},
});
const _phEnd=DimManager.prototype.phaseEnd;DimManager.prototype.phaseEnd=function(){this.o._phaseImm=false;return _phEnd.call(this);};

// 8Q.6 Desenho
function drawDim(c,g,t,lw){const M=g.abilities,d=M&&M.dim,cs=g.combat;if(!d)return;const o=M.o;
  if(d.dream){const D=d.dream,R=D.R;c.save();c.beginPath();c.moveTo(D.cx-1600,D.cy-1600);c.lineTo(D.cx+1600,D.cy-1600);c.lineTo(D.cx+1600,D.cy+1600);c.lineTo(D.cx-1600,D.cy+1600);c.closePath();c.moveTo(D.cx+R,D.cy);c.ellipse(D.cx,D.cy,R,R*0.6,0,0,TAU,true);c.closePath();c.fillStyle='rgba(10,0,8,.78)';c.fill();
    c.fillStyle=D.realm.tint;ell(c,D.cx,D.cy,R,R*0.6);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${D.realm.id==='rubra'?'255,40,80':'200,200,230'},${0.55+0.2*Math.sin(t*3)})`;c.lineWidth=lw*2;
    c.beginPath();for(let k=0;k<=72;k++){const a=k/72*TAU,j=1+0.03*Math.sin(a*11+t*4)+0.02*Math.sin(a*23-t*6);const x=D.cx+Math.cos(a)*R*j,y=D.cy+Math.sin(a)*R*0.6*j;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();c.restore();D.body.draw(c,t,0.95);
    c.save();c.font='5px system-ui';c.textAlign='center';c.fillStyle='rgba(255,220,230,.95)';c.fillText(`Dreamwalking · ${D.realm.nome}`,o.x,o.y-(o.z||0)-52);c.restore();}
  if(d.astral){const A=d.astral,b=A.body;b.draw(c,t,1);c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(200,160,255,.5)';c.lineWidth=lw*1.2;c.setLineDash([3*lw,3*lw]);c.beginPath();c.moveTo(b.x,b.y-24);
    c.quadraticCurveTo((b.x+o.x)/2,(b.y+o.y)/2-40,o.x,o.y-(o.z||0)-24);c.stroke();c.setLineDash([]);c.strokeStyle='rgba(200,160,255,.15)';ell(c,b.x,b.y,A.R,A.R*0.6);c.stroke();
    c.font='5px system-ui';c.textAlign='center';c.fillStyle='rgba(230,210,255,.95)';c.fillText('Projeção astral · C volta ao corpo',o.x,o.y-(o.z||0)-52);c.restore();}
  if(d.possess){const e=d.possess.e,P=d.possess;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,40,80,${0.5+0.3*Math.sin(t*6)})`;c.lineWidth=lw*1.3;c.beginPath();c.moveTo(o.x,o.y-26);c.quadraticCurveTo((o.x+e.x)/2,(o.y+e.y)/2-30,e.x,e.y-(e.z||0)-30);c.stroke();
    c.drawImage(glowSprite('255,40,80'),e.x-14,e.y-(e.z||0)-44,28,28);c.font='5px system-ui';c.textAlign='center';c.fillStyle='rgba(255,200,210,.95)';c.fillText(`Possessão · ${Math.ceil(P.max-P.t)} s · Esc encerra`,e.x,e.y-(e.z||0)-50);c.restore();}
  for(const B of d.banished){if(B.prison)continue;const k=Math.min(1,B.t/0.4)*Math.min(1,(B.dur-B.t)/0.4),y=B.y-26+Math.sin(t*2)*2;c.save();c.fillStyle=`rgba(10,0,8,${0.8*k})`;ell(c,B.x,y,9,9);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,80,120,${0.8*k})`;c.lineWidth=lw*1.2;ell(c,B.x,y,9,9);c.stroke();
    c.beginPath();c.arc(B.x,y,11,-Math.PI/2,-Math.PI/2+TAU*(1-B.t/B.dur));c.stroke();c.globalCompositeOperation='source-over';c.fillStyle=`rgba(255,160,190,${0.5*k})`;ell(c,B.x,y+2,2.4,4);c.fill();ell(c,B.x,y-3.5,1.6,1.6);c.fill();c.restore();}
  const P=d.portal,drawPortal=(q,k,ph)=>{c.save();c.globalCompositeOperation='lighter';const rx=10,ry=17,cy=q.y-16;c.fillStyle=`rgba(40,0,20,${0.5*k})`;c.globalCompositeOperation='source-over';ell(c,q.x,cy,rx,ry);c.fill();c.globalCompositeOperation='lighter';
    for(let j=0;j<18;j++){const a=j/18*TAU+t*3*(ph?1:-1),r=1+0.08*Math.sin(t*9+j);c.fillStyle=`rgba(255,${80+((j*37)%120)},${60+((j*17)%60)},${0.8*k})`;c.fillRect(q.x+Math.cos(a)*rx*r-0.6,cy+Math.sin(a)*ry*r-0.6,1.2,1.2);}
    c.strokeStyle=`rgba(255,70,90,${0.7*k})`;c.lineWidth=lw*1.4;ell(c,q.x,cy,rx,ry);c.stroke();c.strokeStyle=`rgba(255,70,90,${0.3*k})`;ell(c,q.x,q.y,10,4);c.stroke();c.restore();};
  if(P){const k=Math.min(1,P.t/0.4)*Math.min(1,(P.dur-P.t)/0.6);drawPortal(P.a,k,0);drawPortal(P.b,k,1);}
  if(d.placing){const a=d.placing.a,w=g.mouseWorld,dd=Math.hypot(w.x-a.x,w.y-a.y),ok=dd<=d.portalRange()&&dd>=40&&!g.world.blocked(w.x,w.y,8,0);drawPortal(a,1,0);c.save();c.setLineDash([4*lw,3*lw]);c.strokeStyle=ok?'rgba(255,120,150,.8)':'rgba(255,200,120,.8)';c.lineWidth=lw;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(w.x,w.y);c.stroke();ell(c,w.x,w.y,10,6);c.stroke();
    ell(c,a.x,a.y,d.portalRange(),d.portalRange()*0.6);c.globalAlpha=0.3;c.stroke();c.restore();}
  if(d.mirT>0||(M.runes&&M.runes.perception)||d.observe){const L=d.mirrorList(),k=d.mirT>0?Math.min(1,d.mirT):0.6;c.save();c.globalCompositeOperation='lighter';for(const m of L){if(Math.hypot(m.x-o.x,m.y-o.y)>950)continue;const sh=0.4+0.3*Math.sin(t*3+m.x);c.strokeStyle=`rgba(200,220,255,${sh*k})`;c.lineWidth=lw;c.strokeRect(m.fx-6,m.fy-14,12,12);
      c.strokeStyle=`rgba(255,120,160,${0.4*k})`;c.beginPath();c.moveTo(m.fx-6,m.fy-2+Math.sin(t*2)*2);c.lineTo(m.fx+6,m.fy-14+Math.sin(t*2)*2);c.stroke();}c.restore();}
  if(d.observe){const m=d.observe.m;c.save();c.strokeStyle='rgba(255,90,120,.9)';c.lineWidth=lw*1.2;for(const e of cs.enemies){if(!e.combat.alive||Math.hypot(e.x-m.fx,e.y-m.fy)>220)continue;ell(c,e.x,e.y-14,9,16);c.stroke();}c.font='5px system-ui';c.textAlign='center';c.fillStyle='rgba(220,230,255,.95)';c.fillText(`Observando por ${m.nome}`,m.fx,m.fy-30);c.restore();}
  for(const R of d.reflex){c.save();c.globalCompositeOperation='lighter';R.b.draw(c,t,Math.max(0,0.7*(1-R.t/1.2)));c.restore();}}
PREP_DRAW.mira_dream_ritual=function(c,M,r,t,lw){const o=M.o,u=clamp(r.t/r.def.preparo,0,1),R=10+u*24;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(180,80,255,${0.3+0.6*u})`;c.lineWidth=lw*1.6;
  c.beginPath();for(let k=0;k<=48;k++){const a=k/48*TAU,j=1+0.12*Math.sin(a*7+t*8)*u;const x=o.x+Math.cos(a)*R*j,y=o.y+Math.sin(a)*R*0.6*j;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();drawHepta(c,o.x,o.y,R*0.8,-t);c.restore();};
const _abDraw13d=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw13d.call(this,c,g,v,cam,t);drawDim(c,g,t,1/cam.zoom);};

// 8Q.7 Ícones, conjunto, Grimório e painel
Object.assign(ICON_COLORS,{mira_astral:'#c8a0ff',mira_dreamwalk:'#b060ff',mira_possessao:'#ff4a7a',mira_espelhos:'#a0d0ff',mira_faseamento:'#ff8aa0',mira_banimento:'#ff6a9a',mira_portal:'#ff7a50'});
Object.assign(ICON_DRAW,{
  mira_astral:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.35,s*0.62,s*0.08,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.35,s*0.7);c.lineTo(s*0.35,s*0.85);c.stroke();c.globalAlpha=0.6;c.beginPath();c.arc(s*0.65,s*0.3,s*0.09,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.65,s*0.39);c.lineTo(s*0.65,s*0.56);c.stroke();c.globalAlpha=1;c.beginPath();c.moveTo(s*0.4,s*0.55);c.quadraticCurveTo(s*0.5,s*0.3,s*0.6,s*0.35);c.stroke();}),
  mira_dreamwalk:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.5,s*0.3,s*0.18,0,0,TAU);c.stroke();c.beginPath();c.arc(s*0.5,s*0.5,s*0.08,0,TAU);c.fill();c.beginPath();c.moveTo(s*0.2,s*0.2);c.lineTo(s*0.8,s*0.8);c.stroke();}),
  mira_possessao:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.3,s*0.35,s*0.08,0,TAU);c.arc(s*0.7,s*0.6,s*0.08,0,TAU);c.fill();c.beginPath();c.moveTo(s*0.33,s*0.42);c.quadraticCurveTo(s*0.4,s*0.75,s*0.65,s*0.55);c.stroke();}),
  mira_espelhos:tkIcon((c,s)=>{c.strokeRect(s*0.28,s*0.18,s*0.44,s*0.64);c.beginPath();c.moveTo(s*0.35,s*0.6);c.lineTo(s*0.6,s*0.3);c.moveTo(s*0.45,s*0.7);c.lineTo(s*0.65,s*0.46);c.stroke();}),
  mira_faseamento:tkIcon((c,s)=>{c.fillRect(s*0.45,s*0.15,s*0.1,s*0.7);c.globalAlpha=0.5;c.beginPath();c.arc(s*0.3,s*0.5,s*0.12,0,TAU);c.stroke();c.globalAlpha=1;c.beginPath();c.arc(s*0.72,s*0.5,s*0.12,0,TAU);c.stroke();}),
  mira_banimento:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.32,0,TAU);c.stroke();c.beginPath();c.arc(s*0.5,s*0.5,s*0.12,0,TAU);c.fill();c.beginPath();for(let k=0;k<4;k++){const a=k*TAU/4;c.moveTo(s*0.5+Math.cos(a)*s*0.18,s*0.5+Math.sin(a)*s*0.18);c.lineTo(s*0.5+Math.cos(a+0.5)*s*0.3,s*0.5+Math.sin(a+0.5)*s*0.3);}c.stroke();}),
  mira_portal:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.3,s*0.5,s*0.12,s*0.25,0,0,TAU);c.stroke();c.beginPath();c.ellipse(s*0.72,s*0.5,s*0.12,s*0.25,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.42,s*0.5);c.lineTo(s*0.6,s*0.5);c.stroke();}),
});
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(DIM_IDS,['mira_dream_ritual']);A.sets[14]=DIM_IDS.slice();}
CHARACTER_DEFS.mira.dimensional=true;
DK_CATS.push(['Dimensionais',['mira_dreamwalk','mira_possessao','mira_banimento','mira_astral','mira_espelhos','mira_faseamento','mira_portal']]);
function initTraining13d(g){const $=id=>document.getElementById(id);if(!$('btnPortalTest'))return;const DM=()=>g.abilities&&g.abilities.dim;
  $('btnPortalTest').onclick=()=>{const d=DM();if(!d){g.hud.toast('Portal','Disponível para a Mira.');return;}const p=g.player,W=g.world,a=W.findFree(p.x+40,p.y,8),b=W.findFree(p.x+40,p.y+220,8);d.openPortal(a,b);g.hud.toast('Portal de teste','Entrada ao lado da Mira, saída 220 px abaixo.');};
  $('btnDreamTest').onclick=()=>{const d=DM();if(!d){g.hud.toast('Dreamwalking','Disponível para a Mira.');return;}if(d.dream){d.dreamEnd();return;}if(d.busy()){g.hud.toast('Dreamwalking',`Encerre antes a ${d.busy()}.`);return;}d.dreamStart(DREAM_REALMS[0]);g.hud.toast('Dreamwalking de teste','Realidade Rubra (sem ritual). Clique de novo para voltar.');};}
window.initTraining13d=initTraining13d;window.DREAM_REALMS=DREAM_REALMS;
