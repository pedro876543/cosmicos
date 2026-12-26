/* ---------- 8ZG. MISSÕES NA CIDADE (V0.17B) ----------
   Três missões curtas, cada uma dada por uma pessoa fixa da cidade (F ou o botão de ação para conversar). Os passos são dados: cada passo
   tem texto, alvo (seta na tela e no mapa), `enter`, `update` (devolve true quando termina) e, se quiser, tempo limite.
   Recompensas permanentes valem para as duas heroínas e ficam em `swp_missoes` (separado por modo). Refazer é permitido, sem repetir a
   recompensa. Derrota ou tempo esgotado encerram a missão, que pode ser tentada de novo. */
const QUEST_KEY='swp_missoes';
const qPick=(g,x,y,r=9)=>g.world.findFree(x,y,r);
function qFoes(Q,list,x,y){const g=Q.g,home={x:x-170,y:y-170,w:340,h:340};for(const[t,dx,dy]of list){const f=qPick(g,x+dx,y+dy),e=g.combat.spawnEnemy(t,f.x,f.y,home);e._quest=true;Q.foes.push(e);g.combat.fx.burst('dust',f.x,f.y,4,{scale:1.4});}}
const qLeft=Q=>Q.foes.filter(e=>e.combat.alive&&!e._removed&&Q.g.combat.enemies.includes(e));
const qNear=(Q,p,r)=>Math.hypot(Q.g.player.x-p.x,Q.g.player.y-p.y)<r;
const qFight=(txt,list,at)=>({txt:Q=>`${txt} (${qLeft(Q).length})`,enter(Q){Q.foes.length=0;const p=at(Q);qFoes(Q,list,p.x,p.y);},update(Q){return!qLeft(Q).length;},target:Q=>{const p=Q.g.player,L=qLeft(Q);return L.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null;}});
const QUESTS=[
  {id:'mercado',nome:'Assalto no Mercado',giver:{cat:'policial',nome:'Sargento Duarte',x:690,y:946},
    fala:'Um bando tomou o estacionamento do Mercado Municipal e está assustando todo mundo. Meu reforço vai demorar. Você consegue ajudar?',fim:'O mercado pode abrir de novo. A cidade te deve uma!',
    premio:{texto:'+20 de vida máxima',mods:[{key:'hpMax',add:20}]},local:{x:198,y:1480},
    passos:[{txt:()=>'Vá até o estacionamento do Mercado',target:Q=>Q.D.local,update:Q=>qNear(Q,Q.D.local,150)},
      qFight('Derrote os assaltantes',[['brawler',-60,-20],['brawler',60,10]],Q=>Q.D.local),
      qFight('Chegou reforço deles! Derrote todos',[['brawler',-80,20],['shooter',90,-30],['brawler',20,50]],Q=>Q.D.local)]},
  {id:'paginas',nome:'As páginas perdidas',giver:{cat:'pesquisador',nome:'Dra. Lúcia Prado',x:1070,y:930},
    fala:'Três páginas de um livro proibido se espalharam pela cidade. Elas sussurram e atraem gente perigosa. Junte as três e leve até a plataforma das Ruínas Antigas para selar tudo.',fim:'As páginas dormem outra vez. Eu nunca vi tanto controle sobre essa magia.',
    premio:{texto:'+20 de energia máxima',mods:[{key:'enMax',add:20}]},local:{x:2198,y:1986},
    paginas:[{x:820,y:108,foes:null},{x:1560,y:610,foes:[['shooter',50,0]]},{x:2150,y:900,foes:[['brawler',-50,10],['brawler',55,-10]]}],
    passos:[{txt:Q=>`Encontre as páginas (${Q.d.pag.filter(p=>p.ok).length}/3)`,enter(Q){Q.d.pag=Q.D.paginas.map(p=>{const f=qPick(Q.g,p.x,p.y,10);return{x:f.x,y:f.y,foes:p.foes,ok:false,seen:false};});},
        target:Q=>{const p=Q.g.player;return Q.d.pag.filter(q=>!q.ok).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null;},
        update(Q){const g=Q.g;for(const q of Q.d.pag){if(q.ok)continue;if(!q.seen&&q.foes&&qNear(Q,q,190)){q.seen=true;qFoes(Q,q.foes,q.x,q.y);}
            if(qNear(Q,q,24)&&(g.player.z||0)<45){q.ok=true;g.combat.sfx.play('qPage',q,1);VFX.embers(g.combat.fx,q.x,q.y,12,VFX_PAL.darkhold,14,{spd:60,up:70});g.hud.toast('Página recolhida',`${Q.d.pag.filter(p=>p.ok).length} de 3`);}}return Q.d.pag.every(q=>q.ok);}},
      {txt:()=>'Leve as páginas até a plataforma das Ruínas',target:Q=>Q.D.local,update:Q=>qNear(Q,Q.D.local,60)},
      qFight('Proteja o ritual: derrote os invasores',[['sorcerer',0,-95],['brawler',-90,30],['brawler',90,30]],Q=>Q.D.local)]},
  {id:'resgate',nome:'Resgate na fábrica',giver:{cat:'trabalhador',nome:'Mestre Raimundo',x:1296,y:1748},
    fala:'Uma pilha de caixas desabou no pátio da fábrica e prendeu três colegas! Tire as caixas de cima deles: empurre, arremesse ou use a telecinese. Rápido!',fim:'Todos bem! Hoje o almoço é por nossa conta.',
    premio:{texto:'Energia volta 25% mais rápido',mods:[{key:'enRegen',mul:1.25}]},local:{x:1560,y:2010},
    presos:[[-95,-30],[10,45],[100,-15]],
    passos:[{txt:()=>'Vá até o pátio da fábrica',target:Q=>Q.D.local,update:Q=>qNear(Q,Q.D.local,170)},
      {tempo:100,txt:Q=>`Tire as caixas de cima dos trabalhadores (${Q.d.pres.filter(p=>p.ok).length}/3)`,falha:'O tempo acabou e os bombeiros assumiram o resgate.',
        enter(Q){Q.d.pres=Q.D.presos.map(([dx,dy])=>qTrap(Q,Q.D.local.x+dx,Q.D.local.y+dy));},
        target:Q=>{const p=Q.g.player;return Q.d.pres.filter(q=>!q.ok).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null;},
        update(Q){for(const q of Q.d.pres)if(!q.ok&&(q.box.state==='destruido'||!Q.g.physics.bodies.includes(q.box)||Math.hypot(q.box.x-q.x,q.box.y-q.y)>24||(q.box.z||0)>16))qFree(Q,q);return Q.d.pres.every(q=>q.ok);}},
      qFight('Foi sabotagem! Derrote o culpado',[['tank',0,-70]],Q=>Q.D.local)]},
];
Object.assign(SFX,{
  qPage:(S,o,t,g)=>{for(const[f,d]of[[523,0],[784,0.08],[1046,0.16]])S.tone(o,t+d,{type:'triangle',f0:f,dur:0.5,g:0.09*g,a:0.01});S.hiss(o,t,{dur:0.3,g:0.06*g,type:'bandpass',f:2600,f1:1200,q:1});},
  qStart:(S,o,t,g)=>{for(const[f,d]of[[392,0],[523,0.12]])S.tone(o,t+d,{type:'triangle',f0:f,dur:0.4,g:0.1*g,a:0.01});},
  qDone:(S,o,t,g)=>{for(const[f,d]of[[523,0],[659,0.12],[784,0.24],[1046,0.38]])S.tone(o,t+d,{type:'triangle',f0:f,dur:0.9,g:0.1*g,a:0.01});},
  qFail:(S,o,t,g)=>{for(const[f,d]of[[330,0],[262,0.18],[196,0.36]])S.tone(o,t+d,{type:'triangle',f0:f,dur:0.6,g:0.1*g,a:0.01});},
});
// trabalhador preso: caído, parado no lugar, com uma caixa em cima; solto quando a caixa sai de perto, sobe ou quebra
function qTrap(Q,x,y){const g=Q.g,f=qPick(g,x,y,14),n=g.npcs.spawn('trabalhador',{x:f.x,y:f.y},900+Q.d.n++,true);n.x=n.px=f.x;n.y=n.py=f.y;n._quest=true;n.name='Trabalhador preso';n.combat.status.add('derrubado',{dur:9999});
  n.update=function(dt){this.px=this.x=f.x;this.py=this.y=f.y;this.vx=this.vy=0;this.speed=0;this.time+=dt;this.anim.setBase('idle');this.anim.update(dt);if(this.game.t>(this._cry||0)){this._cry=this.game.t+3+Math.random()*3;this.say(this.rng.pick(['Socorro!','Aqui, por favor!','Não consigo sair!']),2);}};
  const box=g.objects.spawn('crate',f.x,f.y-3,{sleeping:true});box._quest=true;n._box=box;Q.d.boxes.push(box);return{x:f.x,y:f.y,n,box,ok:false};}
function qFree(Q,q){const n=q.n;q.ok=true;n._box=null;delete n.update;n.combat.status.remove('derrubado');n.emotion.stress=0;n.say(n.rng.pick(['Obrigado!','Você me salvou!','Ufa, valeu!']),2.6);n.brain.set('idle',{dur:4});Q.g.combat.sfx.play('qPage',q,1);Q.g.hud.toast('Trabalhador solto',`${Q.d.pres.filter(p=>p.ok).length} de 3`);}

class QuestSystem{
  constructor(g){this.g=g;this.cur=null;this.done={};this.givers=[];this.t=0;try{const s=JSON.parse(localStorage.getItem(Platform.key(QUEST_KEY))||'null');if(s&&s.done)this.done=s.done;}catch(e){}
    for(const D of QUESTS){const f=qPick(g,D.giver.x,D.giver.y,9),n=g.npcs.spawn(D.giver.cat,{x:f.x,y:f.y},700+this.givers.length);n.name=D.giver.nome;n.questGiver=D;n.traits.bravery=1;n.traits.nervousness=0;n.cat=Object.assign({},n.cat,{brave:true});
      n.routine=q=>{if(Math.hypot(q.x-f.x,q.y-f.y)>14)q.brain.set('travel',{x:f.x,y:f.y,then:{state:'stay',data:{dur:20,face:Math.PI/2,label:'Esperando ajuda'}}});else q.brain.set('stay',{dur:20,face:Math.PI/2,label:'Esperando ajuda'});};n.brain.next();this.givers.push(n);}
    this.build();this.apply();g.bus.on('combat:defeat',({a})=>{if(a===g.player&&this.cur)this.fail('Você foi derrotada.');});}
  save(){try{localStorage.setItem(Platform.key(QUEST_KEY),JSON.stringify({done:this.done}));}catch(e){}}
  // recompensas permanentes nas duas heroínas
  apply(){for(const S of Object.values(this.g.sessions||{})){const A=S.combat&&S.combat.attrs;if(!A)continue;for(const D of QUESTS)D.premio.mods.forEach((m,i)=>{const id=`missao_${D.id}_${i}`;if(this.done[D.id]){if(!A.mods.some(q=>q.id===id))A.addMod(Object.assign({id},m));}else A.removeMod(id);});}}
  build(){const d=document.createElement('div');d.id='quest';d.className='hud panel';d.innerHTML='<b></b><span></span><em></em>';d.style.display='none';document.body.appendChild(d);this.el=d;
    const k=document.createElement('div');k.id='questDlg';k.className='overlay hidden';k.innerHTML='<div class="card"><h2></h2><div class="sub"></div><p></p><div class="qp"></div><div class="row"><button class="btn primary" data-q="ok"></button><button class="btn" data-q="no">Agora não</button></div></div>';document.body.appendChild(k);this.dlg=k;
    k.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)this.answer(b.dataset.q==='ok');});addEventListener('keydown',e=>{if(this.g.state!=='quest')return;if(e.code==='Enter'||e.code==='KeyF'){if(!e.repeat)this.answer(true);e.preventDefault();e.stopImmediatePropagation();}else if(e.code==='Escape'){this.answer(false);e.preventDefault();e.stopImmediatePropagation();}},true);}
  talk(n){const D=n.questGiver,g=this.g;this.ask=D;const on=this.cur&&this.cur.D===D,busy=this.cur&&!on,$=s=>this.dlg.querySelector(s);$('h2').textContent=D.nome;$('.sub').textContent=n.name;
    $('p').textContent=on?`${this.stepText()}. Quer desistir da missão?`:busy?`Você já está em “${this.cur.D.nome}”. Termine ou desista antes de começar outra.`:this.done[D.id]?`${D.fim} Se quiser, dá para fazer de novo.`:D.fala;
    $('.qp').textContent=on||busy?'':this.done[D.id]?'Recompensa já recebida.':`Recompensa: ${D.premio.texto}`;const ok=$('[data-q="ok"]');ok.textContent=on?'Desistir da missão':busy?'Entendi':'Aceitar missão';$('[data-q="no"]').textContent=on?'Continuar missão':'Agora não';$('[data-q="no"]').style.display=busy?'none':'';
    if(g.touch)g.touch.release();g.input.down.clear();g.abilities.focusLost('conversa');g.state='quest';this.dlg.classList.remove('hidden');if(!Platform.cel)ok.focus();}
  answer(yes){const g=this.g,D=this.ask,on=this.cur&&this.cur.D===D,busy=this.cur&&!on;if(g.state!=='quest')return;this.dlg.classList.add('hidden');g.state='playing';g.input.queue.length=0;g.last=performance.now();if(!Platform.cel)g.canvas.focus();
    if(!yes||busy)return;if(on)this.fail('Você desistiu.');else this.start(D);}
  start(D){this.cur={g:this.g,D,i:-1,d:{n:0,boxes:[]},foes:[],t:0};this.g.combat.sfx.play('qStart',this.g.player,1);this.next();}
  next(){const Q=this.cur;Q.i++;Q.t=0;const S=Q.D.passos[Q.i];if(!S)return this.win();if(S.enter)S.enter(Q);this.g.hud.toast(Q.D.nome,this.stepText());this.show();}
  stepText(){const Q=this.cur;return Q.D.passos[Q.i].txt(Q);}
  clean(){const Q=this.cur,g=this.g;for(const e of Q.foes)if(g.combat.enemies.includes(e)&&e.combat.alive)g.combat.removeEnemy(e);
    for(const q of Q.d.pres||[]){delete q.n.update;q.n._box=null;q.n.combat.status.remove('derrubado');q.n._questEnd=g.t+12;(this.leaving||(this.leaving=[])).push(q.n);}
    for(const b of Q.d.boxes)b._questEnd=g.t+20,(this.trash||(this.trash=[])).push(b);this.cur=null;this.show();}
  win(){const Q=this.cur,D=Q.D,g=this.g,first=!this.done[D.id];this.done[D.id]=(this.done[D.id]||0)+1;this.clean();this.save();this.apply();const a=g.player.combat.attrs;a.hp=a.get('hpMax');a.en=a.get('enMax');g.hud._hw=g.hud._ew=null;
    g.combat.sfx.play('qDone',g.player,1);VFX.embers(g.combat.fx,g.player.x,g.player.y,14,VFX_PAL.absoluto,24,{spd:90,up:110});if(typeof repAdd==='function')repAdd(g,20,'missão');g.hud.toast(`Missão concluída: ${D.nome}`,first?`${D.fim} ${D.premio.texto}.`:D.fim);}
  fail(why){const D=this.cur.D;this.clean();this.g.combat.sfx.play('qFail',this.g.player,1);this.g.hud.toast(`Missão encerrada: ${D.nome}`,`${why} Fale com ${D.giver.nome} para tentar de novo.`);}
  update(dt){const g=this.g,Q=this.cur;this.t+=dt;
    if(this.leaving)this.leaving=this.leaving.filter(n=>{if(g.t<n._questEnd||npcOnView(n))return true;g.npcs.remove(n);return false;});
    if(this.trash)this.trash=this.trash.filter(b=>{if(!g.physics.bodies.includes(b))return false;const v=g.camera.view();if(g.t<b._questEnd||b.carried||inRect(expand(v,40),b.x,b.y))return true;g.physics.remove(b);b._removed=true;return false;});
    if(!Q)return;Q.t+=dt;const S=Q.D.passos[Q.i];if(S.tempo&&Q.t>=S.tempo)return this.fail(S.falha);if(S.update(Q))this.next();else if((this._u=(this._u||0)+dt)>0.2){this._u=0;this.show();}}
  show(){const Q=this.cur,el=this.el;if(!Q){el.style.display='none';this._s='';return;}const S=Q.D.passos[Q.i],T=S.target&&S.target(Q),p=this.g.player,m=T?Math.round(Math.hypot(T.x-p.x,T.y-p.y)/20):0,s=[Q.D.nome,S.txt(Q),(S.tempo?`${Math.max(0,Math.ceil(S.tempo-Q.t))} s`:'')+(S.tempo&&m>3?' · ':'')+(m>3?`${m} m`:'')].join('|');
    if(s!==this._s){this._s=s;const[a,b,c]=s.split('|');el.children[0].textContent=a;el.children[1].textContent=b;el.children[2].textContent=c;}el.style.display='block';const V=document.getElementById('vitals');if(V&&V.offsetHeight!==this._vh){this._vh=V.offsetHeight;el.style.top=V.offsetTop+V.offsetHeight+8+'px';el.style.left=V.offsetLeft+'px';}}
  target(){const Q=this.cur;if(Q){const S=Q.D.passos[Q.i];return S.target&&S.target(Q);}const p=this.g.player;return this.givers.filter(n=>!this.done[n.questGiver.id]).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null;}
  // losango sobre quem dá missão e sobre o alvo; páginas flutuando; seta na borda da tela quando o alvo está fora dela
  drawWorld(c,v,t){const Q=this.cur;for(const n of this.givers)if(overlap(n.bounds,v)&&!(Q&&Q.D!==n.questGiver))qMark(c,n.x,n.y-52+Math.sin(t*3)*2,this.done[n.questGiver.id]?'159,226,184':'255,210,122',1);
    if(!Q)return;for(const q of Q.d.pag||[]){if(q.ok||!inRect(expand(v,30),q.x,q.y))continue;const h=16+Math.sin(t*2.2+q.x)*3;VFX.glow(c,q.x,q.y-h,20,'255,60,90',0.55);abdPage(c,q.x,q.y-h,5,Math.sin(t*1.3)*0.2,Math.sin(t*1.1)*0.7,0,1);}
    const T=this.target();if(T&&inRect(v,T.x,T.y)&&!T.enemy)qMark(c,T.x,T.y-(T.n?30:40)+Math.sin(t*3)*2,'255,120,140',0.9);}
  drawScreen(c,cam,t){if(this.g.cave&&this.g.cave.inside)return;const T=this.target();if(!T||this.g.state!=='playing')return;const s=cam.toScreen(T.x,T.y-16),W=cam.vw,H=cam.vh,mx=Platform.cel?150:120,my=Platform.cel?70:90;if(s.x>20&&s.x<W-20&&s.y>20&&s.y<H-20)return;
    const cx=W/2,cy=H/2,a=Math.atan2(s.y-cy,s.x-cx),k=Math.min((cx-mx)/Math.max(1e-3,Math.abs(Math.cos(a))),(cy-my)/Math.max(1e-3,Math.abs(Math.sin(a)))),x=cx+Math.cos(a)*k,y=cy+Math.sin(a)*k,col=this.cur?'255,120,140':'255,210,122';
    c.save();c.translate(x,y);c.globalAlpha=(this.cur?0.95:0.6)*(0.8+0.2*Math.sin(t*4));c.fillStyle='rgba(17,15,24,.7)';c.beginPath();c.arc(0,0,15,0,TAU);c.fill();c.rotate(a);c.fillStyle=`rgb(${col})`;c.beginPath();c.moveTo(10,0);c.lineTo(-5,-7);c.lineTo(-2,0);c.lineTo(-5,7);c.closePath();c.fill();c.restore();}
  drawMap(c,s,t){const Q=this.cur,dot=(x,y,col,r)=>{c.fillStyle=col;c.strokeStyle='#120a14';c.lineWidth=1.5;c.save();c.translate(x*s,y*s);c.rotate(Math.PI/4);c.fillRect(-r,-r,r*2,r*2);c.strokeRect(-r,-r,r*2,r*2);c.restore();};
    if(!Q)for(const n of this.givers)dot(n.x,n.y,this.done[n.questGiver.id]?'#9fe2b8':'#ffd27a',4);else{for(const q of Q.d.pag||[])if(!q.ok)dot(q.x,q.y,'#ff788c',3.5);const T=this.target();if(T)dot(T.x,T.y,'#ff788c',4+Math.sin(t*5));}}
}
function qMark(c,x,y,col,a){c.save();c.translate(x,y);c.globalAlpha=a;c.globalCompositeOperation='source-over';c.fillStyle='rgba(17,10,20,.8)';c.beginPath();c.moveTo(0,-8);c.lineTo(6.5,0);c.lineTo(0,8);c.lineTo(-6.5,0);c.closePath();c.fill();c.fillStyle=`rgb(${col})`;c.beginPath();c.moveTo(0,-6);c.lineTo(4.7,0);c.lineTo(0,6);c.lineTo(-4.7,0);c.closePath();c.fill();c.fillStyle='#1a1018';c.fillRect(-0.8,-3.2,1.6,3.8);c.fillRect(-0.8,1.4,1.6,1.6);c.restore();}
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(!this.quests){this.quests=new QuestSystem(this);this.systems.push(this.quests);}return r;};
 const PK=Telekinesis.prototype.pick;Telekinesis.prototype.pick=function(...a){const e=PK.apply(this,a);return e&&e._box||e;};const CA=Telekinesis.prototype.capture;Telekinesis.prototype.capture=function(e,...a){return CA.call(this,e&&e._box||e,...a);}; // telecinese sobre o trabalhador preso pega a caixa
 const UI=Game.prototype.updateInteraction;Game.prototype.updateInteraction=function(dt){if(this.quests&&this.state==='playing'&&!this.player.carrying){const p=this.player;let b=null,bd=34;for(const n of this.quests.givers){const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<bd){b=n;bd=d;}}if(b)this.inspectTarget=b;}return UI.call(this,dt);}; // quem dá missão tem prioridade no F
 const AF=Game.prototype.actionFor;Game.prototype.actionFor=function(e){if(e&&e.questGiver&&!this.player.carrying&&this.player.combat.alive&&this.quests)return{label:`Missão · ${e.name}`,run:()=>this.quests.talk(e)};return AF.call(this,e);};
 const EN=CharFlow.ensure;CharFlow.ensure=function(g,id){const n=!(g.sessions&&g.sessions[id]),S=EN.call(this,g,id);if(n&&g.quests)g.quests.apply();return S;};
 const DW=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){DW.call(this,c,g,v,cam,t);if(g.quests)g.quests.drawWorld(c,v,t);};
 const DS=CombatSystem.prototype.drawScreen;CombatSystem.prototype.drawScreen=function(c,cam,v){const r=DS.call(this,c,cam,v);if(this.g.quests)this.g.quests.drawScreen(c,cam,this.g.t);return r;};
 const MM=HUD.prototype.drawMinimap;HUD.prototype.drawMinimap=function(){const r=MM.call(this);if(this.g.quests)this.g.quests.drawMap(this.mmC,this.mmS,this.g.t);return r;};
 const RE=NPCSystem.prototype.removeTests;NPCSystem.prototype.removeTests=function(){const K=this.list.filter(n=>n._quest);for(const n of K)n.isTest=false;const r=RE.call(this);for(const n of K)n.isTest=true;return r;};}
