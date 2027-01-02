/* ---------- 12. JOGO ---------- */
class Perf{constructor(){this.fps=0;this.avg=0;this.max=0;this.steps=0;this.col=0;this._n=0;this._t=0;this._sum=0;this._max=0;}
  frame(ms,dt){this._n++;this._t+=dt;this._sum+=ms;this._max=Math.max(this._max,ms);if(this._t>=0.5){this.fps=this._n/this._t;this.avg=this._sum/this._n;this.max=this._max;this._n=0;this._t=0;this._sum=0;this._max=0;}}}
class Game{
  constructor(){
    this.canvas=document.getElementById('game');this.bus=new EventBus();this.input=new Input(this.canvas);
    this.camera=new Camera();this.perf=new Perf();
    this.settings={som:true,vol:0.3,ui:'ambos',fps:false};this.charId=null;this.sessions={};this.previews=null;this.selFrom='menu';
    this.sfx=new SoundFX();this.training={infiniteEnergy:false,invulnerable:false,showHitboxes:false,showInfo:false,showAbility:false};this.defeatT=0;this.input.onGesture=()=>this.sfx.init();
    this.systems=[]; // ganchos para sistemas futuros (NPCs, combate, habilidades, efeitos)
    this.fPress=null;this.prompt='';this.promptHint='';
    this.state='start';this.ready=false;this.acc=0;this.t=0;this.frameDt=0;this.mouseWorld={x:0,y:0};this.inspectTarget=null;this.nearbyCount=0;this.region=null;
    addEventListener('resize',()=>{this._rz=true;}); // aplicado no começo do próximo quadro: mudar o tamanho apaga a tela
    this.bindMenu(); // o mundo só é criado depois da escolha da personagem (Game.loadJobs, seção 8V)
    this.last=performance.now();requestAnimationFrame(t=>this.loop(t));
  }
  registerSystem(s){this.systems.push(s);}
  onResize(){const{w,h}=this.renderer.resize();this.camera.dpr=this.renderer.dpr;this.camera.resize(w,h);}
  bindUI(){
    const $=id=>document.getElementById(id);
    MenuFx.start($('menuBg'));const sv=readSave();if(sv&&CHARACTER_DEFS[sv.char]){$('btnContinue').style.display='';$('btnContinue').textContent=`Continuar com ${CHARACTER_DEFS[sv.char].name}`;}
    $('btnStart').onclick=()=>{this.sfx.init();this.showSelect('menu');};
    $('btnContinue').onclick=()=>{const d=readSave();if(!d)return;this.sfx.init();loadSave(this,d);this.applySettings();this.chooseChar(d.char);};
    $('btnSettings').onclick=()=>{$('setPanel').classList.toggle('open');$('ctlPanel').classList.remove('open');};
    $('btnControls').onclick=()=>{$('ctlPanel').classList.toggle('open');$('setPanel').classList.remove('open');};
    $('optSound').onchange=e=>{this.settings.som=e.target.checked;this.applySettings();};$('optVol').oninput=e=>{this.settings.vol=e.target.value/100;this.applySettings();};
    $('optUi').onchange=e=>{this.settings.ui=e.target.value;this.applySettings();};$('optFps').onchange=e=>{this.settings.fps=e.target.checked;this.applySettings();};
    $('btnSelBack').onclick=()=>this.backFromSelect();
    $('btnSwitch').onclick=()=>{const why=CharFlow.canSwitch(this);if(why){this.hud.toast('Troca indisponível',`Não é possível trocar agora: ${why}.`);return;}this.showSelect('pause');};
    addEventListener('beforeunload',()=>this.save());
    $('btnResume').onclick=()=>this.setPaused(false);
    $('chkFps').onchange=e=>this.hud.toggleFps(e.target.checked);
    $('chkPerf').onchange=e=>this.hud.togglePerf(e.target.checked);
    $('chkNpc').onchange=e=>{this.npcs.debug=e.target.checked;$('npcTools').style.display=e.target.checked?'flex':'none';$('npcDbg').style.display=e.target.checked?'block':'none';};
    const cats=Object.keys(NPC_CATEGORIES);let ci=0;
    $('btnNpcAdd').onclick=()=>{const p=this.player,a=p.facing,n=this.npcs.spawn(cats[ci++%cats.length],{x:p.x+Math.cos(a)*40,y:p.y+Math.sin(a)*40},null,true);this.hud.toast('NPC de teste criado',`${n.name} · ${n.cat.label}`);};
    $('btnNpcDel').onclick=()=>{const k=this.npcs.removeTests();this.hud.toast('NPCs de teste',`${k} removido${k===1?'':'s'}.`);};
    $('btnNpcReset').onclick=()=>{const k=this.npcs.restore();this.hud.toast('NPCs restaurados',`${k} NPCs voltaram ao estado inicial e às rotinas.`);};
    $('btnNpcImpact').onclick=()=>{const p=this.player;this.npcs.simulateImpact(p.x+Math.cos(p.facing)*60,p.y+Math.sin(p.facing)*60);this.camera.addTrauma(0.35);this.hud.toast('Evento de teste','Impacto simulado à frente do personagem: observe as reações ao retomar.');};
    // Som e modo de treinamento (separado da jogabilidade normal)
    $('chkSound').onchange=e=>{this.sfx.init();this.settings.som=e.target.checked;this.applySettings();};
    $('chkTrain').onchange=e=>{$('trainTools').style.display=e.target.checked?'block':'none';};
    const C=this.combat,T=this.training,names={brawler:'corpo a corpo',shooter:'longa distância',tank:'resistente',sorcerer:'usuário de magia'};
    for(const b of document.querySelectorAll('[data-spawn]'))b.onclick=()=>{const e=C.spawnNearPlayer(b.dataset.spawn);this.hud.toast('Inimigo de teste criado',`${e.name} (${names[b.dataset.spawn]}) à frente do personagem.`);};
    $('btnEnemyDel').onclick=()=>{const n=C.removeAll();this.hud.toast('Inimigos removidos',`${n} inimigo${n===1?'':'s'} de teste removido${n===1?'':'s'}.`);};
    $('btnHeal').onclick=()=>{if(!this.player.combat.alive){this.hud.toast('Restaurar','Use “Reaparecer” primeiro.');return;}C.restorePlayer();this.hud.toast('Restaurado','Vida e energia completas; estados negativos removidos.');};
    $('btnArena').onclick=()=>{const n=C.resetArena(false);this.hud.toast('Área de treinamento reiniciada',`5 inimigos recriados${n?`; ${n} objeto${n===1?'':'s'} restaurado${n===1?'':'s'}`:''}.`);};
    $('chkInfEn').onchange=e=>{T.infiniteEnergy=e.target.checked;};
    $('chkInv').onchange=e=>{T.invulnerable=e.target.checked;};
    $('chkHit').onchange=e=>{T.showHitboxes=e.target.checked;};
    $('btnCd').onclick=()=>{this.abilities.restoreCooldowns();this.hud.toast('Recargas restauradas','Todas as habilidades estão disponíveis.');};
    $('chkAb').onchange=e=>{T.showAbility=e.target.checked;$('abilityDbg').style.display=e.target.checked?'block':'none';this.hud.abAcc=1;};
    $('uiMode').onchange=e=>{this.settings.ui=e.target.value;this.applySettings();};
    $('chkDmg').onchange=e=>{T.showInfo=e.target.checked;this.hud.el.combatDbg.style.display=e.target.checked?'block':'none';this.hud.cdbAcc=1;};
    $('btnRespawn').onclick=()=>this.respawn();initTraining10(this);initTraining11(this);if(window.initTraining12)initTraining12(this);if(window.initTraining12c)initTraining12c(this);if(window.initTraining13)initTraining13(this);if(window.initTraining13b)initTraining13b(this);if(window.initTraining13c)initTraining13c(this);if(window.initTraining13d)initTraining13d(this);if(window.initTraining14)setTimeout(()=>initTraining14(this),0);if(window.initTraining131)initTraining131(this);
  }
  save(){writeSave(this);}
  applySettings(){const S=this.settings,$=id=>document.getElementById(id);this.sfx.setVolume(S.vol);this.sfx.setMuted(!S.som);this.abilityHud.setMode(S.ui);this.hud.toggleFps(S.fps);
    $('optSound').checked=S.som;$('chkSound').checked=S.som;$('optVol').value=Math.round(S.vol*100);$('optUi').value=S.ui;$('uiMode').value=S.ui;$('optFps').checked=S.fps;$('chkFps').checked=S.fps;}
  // Seleção de personagem: a partir do menu inicial ou do menu de pausa (fora de combate)
  buildSelect(){const box=document.getElementById('selCards'),A=CHARACTER_DEFS;box.innerHTML=PLAYABLE.map(id=>{const D=A[id],at=D.attributes,col=D.ui.cor,bar=(l,v,m)=>`<div class="stat"><span>${l}</span><i style="width:${Math.round(clamp(v/m,0.05,1)*100)}%"></i></div>`;
      return`<div class="sel-card ${id}" style="--c:${col}"><canvas data-prev="${id}" width="400" height="500"></canvas><div><h3>${D.name}</h3><div class="ttl">${D.titulo} · ${ENERGY_STYLES[D.energy].label}</div><p>${D.descricao}</p>
        <h4>Especialidades</h4><ul>${D.especialidades.map(e=>`<li>${e}</li>`).join('')}</ul>
        <h4>Principais categorias de poderes</h4><div class="chips">${D.categorias.map(e=>`<span>${e}</span>`).join('')}</div>
        <h4>Efeitos visuais característicos</h4><p style="font-size:11.5px;color:var(--muted)">${D.efeitos}</p>
        <h4>Atributos</h4>${bar('Vida',at.hpMax,120)}${bar('Energia',at.enMax,120)}${bar('Res. mágica',at.resMagica,0.4)}${bar('Res. psíquica',at.resPsiquica,0.4)}${bar('Concentração',at.concentracao,0.6)}
        <button class="btn primary" data-pick="${id}">Jogar com ${D.name.split(' ')[0]}</button></div></div>`;}).join('');
    this.previews=[...box.querySelectorAll('canvas[data-prev]')].map(cv=>new CharacterPreview(cv,cv.dataset.prev));for(const b of box.querySelectorAll('[data-pick]'))b.onclick=()=>this.chooseChar(b.dataset.pick);}
  showSelect(from){const $=id=>document.getElementById(id);this.selFrom=from;if(!this.previews)this.buildSelect();if(from==='pause'){this.abilities.focusLost('troca de personagem');$('pause').classList.add('hidden');}
    $('start').classList.add('hidden');$('select').classList.remove('hidden');this.state='select';this.canvas.style.cursor='default';
    for(const b of document.querySelectorAll('[data-pick]'))b.textContent=b.dataset.pick===this.charId?`Continuar com ${CHARACTER_DEFS[b.dataset.pick].name.split(' ')[0]}`:`Jogar com ${CHARACTER_DEFS[b.dataset.pick].name.split(' ')[0]}`;}
  backFromSelect(){const $=id=>document.getElementById(id);$('select').classList.add('hidden');if(this.selFrom==='pause'){$('pause').classList.remove('hidden');this.state='paused';}else{$('start').classList.remove('hidden');this.state='start';}}
  chooseChar(id){const $=id2=>document.getElementById(id2);if(id!==this.charId)CharFlow.apply(this,id);$('select').classList.add('hidden');$('start').classList.add('hidden');$('pause').classList.add('hidden');MenuFx.stop();
    this.state='playing';this.canvas.style.cursor='crosshair';this.canvas.focus();this.input.down.clear();this.input.mouse.buttons.fill(false);this.save();this.hud.toast(CHARACTER_DEFS[id].name,`${CHARACTER_DEFS[id].titulo} · interface e ${CHARACTER_DEFS[id].ui.catalogo} (Tab) adaptados.`);}
  respawn(){if(this.player.combat.alive)return;this.combat.respawnPlayer();document.getElementById('defeat').classList.add('hidden');this.canvas.focus();}
  // Catálogo de habilidades (Tab): pausa a simulação enquanto aberto
  toggleCatalog(open){if(this.state==='start'||this.state==='loading'||this.state==='select')return;if(open===false||this.state==='catalog')this.save();const want=open??this.state!=='catalog';if(want&&this.state!=='playing')return;
    if(want){this.abilities.focusLost('catálogo aberto');this.abilityHud.closeQuick(false);this.state='catalog';this.catalog.open();this.canvas.style.cursor='default';}
    else if(this.state==='catalog'){this.catalog.close();this.state='playing';this.canvas.style.cursor='crosshair';this.canvas.focus();this.input.down.clear();this.input.mouse.buttons.fill(false);}}
  setPaused(p){if(this.state==='start'||this.state==='loading'||this.state==='select')return;if(p)this.save();if(this.state==='catalog'){this.toggleCatalog(false);if(!p)return;}if(p&&this.abilities){this.abilities.focusLost('pausa');this.abilityHud.closeQuick(false);}this.state=p?'paused':'playing';document.getElementById('pause').classList.toggle('hidden',!p);this.canvas.style.cursor=p?'default':'crosshair';if(!p)this.canvas.focus();this.input.down.clear();this.input.mouse.buttons.fill(false);}
  handleActions(){
    for(const a of this.input.drain()){
      if(this.state==='start'||this.state==='loading')continue;
      if(this.state==='select'){if(a.action==='pause')this.backFromSelect();continue;}
      if(a.action==='ringToggle'&&(this.state==='playing'||this.state==='circle')){if(this.catRing)this.catRing.toggle();continue;}
      if(this.state==='circle'){if(a.action==='pause'&&this.catRing)this.catRing.close();continue;}
      if(a.action==='pause'&&this.state==='catalog'){this.toggleCatalog(false);continue;}
      if(a.action==='pause'){this.setPaused(this.state!=='paused');continue;}
      if(a.action==='perf'){this.hud.togglePerf();continue;}
      if(a.action==='info'){this.toggleCatalog();continue;}
      if(this.state==='catalog'&&a.action==='pause'){this.toggleCatalog(false);continue;}
      if(this.state!=='playing')continue;
      if(!this.player.combat.alive){if(a.action==='confirm'&&this.defeatShown)this.respawn();continue;}
      if(a.action==='inspect'){this.fPress={t:0,done:false};}
      if(a.action&&a.action.startsWith('slot')){const i=(+a.action.slice(4)+9)%10;if(a.alt){const j=i+(a.shift?10:0),M=this.abilities,C=catsOf(M)[j],cur=catOfSet(M,M.setIdx),why=selectCategory(this,j,C&&!C.futuro&&cur===j?(C.sets.indexOf(M.setIdx)+1)%C.sets.length:0);if(why)this.hud.toast(C?C.nome:'Categoria',why);}else{this.abilities.selectSlot(i);if(this.abilityHud.quick)this.abilityHud.closeQuick(false);}continue;}
      if(this.abilityHud.quick&&(a.action==='attack'||a.action==='shoot')){this.abilityHud.closeQuick(true);continue;}
      if(a.action==='attack'){if(this.abilities.confirm())continue;if(this.abilities.tk&&this.abilities.tk.onClick(this.input))continue;this.combat.playerAttack();continue;}
      if(a.action==='shoot'){this.abilities.press();continue;}
      if(a.action==='abilityUp'){this.abilities.release();continue;}
      if(a.action==='dodge'){this.combat.playerDodge();continue;}
      if(a.action==='special'){this.abilities.pressSpecial();continue;}
      if(a.action==='tk'){this.abilities.tkPress();continue;}
      if(a.action==='astral'){if(this.abilities.astralPress)this.abilities.astralPress();continue;}
      if(a.action==='transform'){if(this.abilities.dkPress)this.abilities.dkPress();continue;}
      if(a.action==='reality'){if(this.abilities.hexPress)this.abilities.hexPress();continue;}
      if(a.action==='perception'){if(this.abilities.runes)this.abilities.pressId('mira_percepcao');else this.hud.toast('Percepção mágica','Disponível para a Mira.');continue;}
      if(a.action==='flight'){this.abilities.flightPress?this.abilities.flightPress():0;continue;}
      if(a.action==='descend')continue;
      if(a.action==='barrier'){this.abilities.barrierPress?this.abilities.barrierPress():0;continue;}
      if(a.action==='precision'){if(this.abilities.tk)this.abilities.tk.togglePrecision();else this.hud.toast('Precisão','Telecinese disponível para a Mira.');continue;}
      // ações reservadas (1–0, Q, R, T, G, Z, X, C, V, Alt+…) chegam aqui e serão tratadas nas próximas etapas
      this.bus.emit('action',a);
    }
  }
  // Interação contextual: toque em F executa a ação disponível; segurar F inspeciona
  actionFor(e){const p=this.player;if(!p.combat.alive)return null;if(p.carrying)return{label:`Soltar · ${p.carrying.name}`,run:()=>this.drop()};if(!e)return null;
    if(e.npc)return{label:`Conversar · ${e.name}`,run:()=>{const t=e.talkTo();this.hud.openInspect(e);this.hud.el.iD.textContent=`“${t}”`;}};
    if(e.action)return{label:`${e.action.label} · ${e.name}`,run:()=>{const m=e.action.run();this.hud.toast(e.name,m);}};
    if(e instanceof PhysicsBody&&e.pickable&&e.type==='dynamic')return{label:`Pegar · ${e.name}`,run:()=>this.pickUp(e)};
    return{label:`Inspecionar · ${e.name}`,run:()=>this.toggleInspect(e)};}
  toggleInspect(e){if(this.hud.inspectOpen&&this.hud.inspectOpen.e===e)this.hud.closeInspect();else this.hud.openInspect(e);}
  pickUp(b){const p=this.player;if(p.carrying||!b.pickable)return;b.carried=true;b.sleeping=false;p.carrying=b;this.hud.closeInspect();}
  drop(){const p=this.player,b=p.carrying;if(!b)return;const W=this.world,rad=b.r||Math.max(b.hw,b.hd);
    for(const d of[11,8,5,2]){const x=p.x+Math.cos(p.chestYaw)*d,y=p.y+Math.sin(p.chestYaw)*d;
      if(!W.blocked(x,y,rad*0.8)&&!this.physics.bodies.some(o=>o!==b&&!o.carried&&circleVs(x,y,rad*0.8,o.shape))){b.x=b.px=x;b.y=b.py=y;b.z=b.pz=2;b.vx=p.vx*0.3;b.vy=p.vy*0.3;b.vz=0;b.carried=false;b.sleeping=false;p.carrying=null;return;}}
    this.hud.toast('Sem espaço','Não há espaço livre à frente para soltar o objeto.');}
  updateInteraction(dt){const tg=this.inspectTarget,act=this.state==='playing'?this.actionFor(tg):null;
    this.prompt=act?act.label:'';this.promptHint=tg&&!this.player.carrying&&act&&!act.label.startsWith('Inspecionar')?'segure F para inspecionar':'';
    if(this.fPress){if(this.input.isDown('inspect')){this.fPress.t+=dt;if(this.fPress.t>=0.35&&!this.fPress.done){this.fPress.done=true;const e=this.player.carrying||tg;if(e)this.toggleInspect(e);}}
      else{if(!this.fPress.done&&act){act.run();this.player.interactT=0.45;}this.fPress=null;}}}
  fixedUpdate(dt){for(const a of this.world.dynamic.slice())try{a.update(dt,this.world);}catch(e){this.fault(e,'ator',a);}
    try{this.physics.step(dt,[this.player].concat(this.npcs.list));}catch(e){this.fault(e,'física');}
    try{this.objects.update(dt);}catch(e){this.fault(e,'objetos');}
    this.npcs.crowd();for(const s of this.systems)try{s.update&&s.update(dt,this);}catch(e){this.fault(e,'sistema');}}
  // Um erro isolado não pode parar o jogo: fica registrado (console e this.faults), a habilidade que falhou é encerrada e o resto continua
  fault(e,where,a){const L=this.faults||(this.faults=[]),k=String(e&&e.message);let F=L.find(q=>q.k===k&&q.where===where);if(!F){F={k,where,n:0,stack:String(e&&e.stack).slice(0,900)};L.push(F);if(L.length>30)L.shift();console.error('Erro contornado ('+where+'):',e);}F.n++;
    try{const M=this.abilities;if(/AbilityManager|Mech|execute|sustain|Manager/.test(F.stack)&&M&&M.runs)for(const r of M.runs.slice()){try{M.cancel(r,'erro interno');}catch(q){const i=M.runs.indexOf(r);if(i>=0)M.runs.splice(i,1);}}
      if((where==='sistema'||where==='desenho')&&F.n%12===0){const C=this.combat;C.zones.length=0;C.projectiles.list.length=0;if(C.fx.vt)C.fx.vt.length=0;} // erro que se repete: solta efeitos presos
      if(a&&a!==this.player&&(a._faults=(a._faults||0)+1)>5){a._faults=0;if(a.enemy)this.combat.removeEnemy(a);else if(a.npc&&a.brain){a.ai.path=null;a.brain.set('idle',{dur:2});}}}catch(q){}}
  // Ritmo da simulação: 120 passos por segundo em computadores que dão conta; 60 quando os quadros atrasam. Sem isso, um quadro
  // lento pedia mais passos, que deixavam o quadro seguinte ainda mais lento (o jogo caía para 5–10 FPS e não saía de lá).
  // Se nem assim couber no orçamento, o jogo corre um pouco mais devagar (nunca abaixo de metade da velocidade) em vez de travar.
  tunePace(dt,simMs,over){const P=this.pace||(this.pace={slow:0,ok:0,wait:12,k:0,n:0});if(dt<=0||dt>=0.25)return;P.k+=(simMs/(dt*1000)-P.k)*Math.min(1,dt*2); // fração do tempo gasta na simulação
    const eco=CONFIG.sim.step===CONFIG.sim.eco;
    if(!eco){P.slow=dt>1/46||over?P.slow+dt*(over?2:1):Math.max(0,P.slow-dt*0.7);if(P.slow>0.8){CONFIG.sim.step=CONFIG.sim.eco;P.slow=P.ok=0;P.n++;}}
    else{P.ok=dt<1/54&&P.k<0.16?P.ok+dt:Math.max(0,P.ok-dt*2);if(P.ok>P.wait){CONFIG.sim.step=CONFIG.sim.fine;P.ok=0;P.wait=Math.min(180,P.wait*2.5);}}}
  // o próximo quadro é sempre agendado, mesmo que este falhe
  loop(now){requestAnimationFrame(t=>this.loop(t));try{this.frame(now);}catch(e){this.fault(e,'quadro');this.acc=0;}}
  frame(now){
    const f0=performance.now(),dt=clamp((now-this.last)/1000,0,0.25);this.last=now;this.frameDt=dt;this.t+=dt;
    this.handleActions();
    const wheel=this.input.takeWheel();if(this.state==='playing'){const T=this.abilities&&this.abilities.tk;if(!(wheel&&T&&T.wheel(wheel,this.input.wheelMod)))this.camera.addZoom(wheel);}
    this.world.stats.collisionChecks=0;let steps=0;
    if(this.state==='playing'){const S=CONFIG.sim.step;this.acc+=dt;const max=Math.round(CONFIG.sim.maxSteps*CONFIG.sim.fine/S),s0=performance.now(),half=this.acc*0.5;let over=false;
      while(this.acc>=S&&steps<max&&!over){this.fixedUpdate(S);this.acc-=S;steps++;over=steps*S>=half&&performance.now()-s0>CONFIG.sim.budget;}
      if(steps>=max||over&&this.acc>=S)this.acc=0;this.tunePace(dt,performance.now()-s0,over);}
    const alpha=this.state==='playing'?this.acc/CONFIG.sim.step:1,CT=(this.abilities&&this.abilities.dim&&this.abilities.dim.camTarget())||this.player,pp=CT.pos(alpha);
    this.camera.update(dt,{x:pp.x,y:pp.y-16,vx:CT.vx||0,vy:CT.vy||0,facing:CT.facing||0},this.world);
    this.mouseWorld=this.camera.toWorld(this.input.mouse.x,this.input.mouse.y);
    const p=this.player,fx=Math.cos(p.facing),fy=Math.sin(p.facing);
    this.inspectTarget=this.state==='playing'?this.world.nearestInspectable(p.x,p.y,CONFIG.inspect.range,fx,fy):null;
    this.region=this.world.regionAt(p.x,p.y);this.selection.update();this.updateInteraction(dt);if(this.state==='playing')this.npcs.processPaths(3);
    if(((this.t*4)|0)!==this._nb){this._nb=(this.t*4)|0;this.nearbyCount=this.world.renderHash.query({x:p.x-150,y:p.y-150,w:300,h:300},[]).length;}
    if(this.state==='playing'&&this.player.combat.alive){if(this.input.isDown('quick'))this.abilityHud.openQuick();else if(this.abilityHud.quick)this.abilityHud.closeQuick(true);}else if(this.abilityHud.quick)this.abilityHud.closeQuick(false);
    this.abilityHud.update(dt,this.t);if(this.state==='select'&&this.previews)for(const pv of this.previews)pv.frame(Math.min(dt,0.05));
    const dead=!this.player.combat.alive,dv=document.getElementById('defeat');
    if(dead&&!this.defeatShown&&this.t>=this.defeatT){this.defeatShown=true;dv.classList.remove('hidden');document.getElementById('btnRespawn').focus();}else if(!dead&&this.defeatShown){this.defeatShown=false;dv.classList.add('hidden');}
    try{this.renderer.render(this,alpha,this.state==='circle'&&this.catRing?this.catRing.t0:this.t);}catch(e){this.fault(e,'desenho');this.onResize();/* limpa recortes e estados que ficaram abertos no contexto */}
    this.hud.update(dt);
    this.perf.steps=steps;this.perf.col=this.world.stats.collisionChecks;this.perf.frame(performance.now()-f0,dt);
  }
}
