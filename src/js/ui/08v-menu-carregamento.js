/* ---------- 8V. MENU INICIAL, CARREGAMENTO REAL E RETORNO AO MENU (ETAPA 14.1C) ----------
   O construtor do Game monta só o essencial (entrada, câmera, som, menu). O mundo inteiro é criado depois da escolha da personagem, por
   uma lista de etapas (Game.loadJobs) executada em blocos de até ~10 ms por quadro; a porcentagem é a soma dos pesos das etapas já
   concluídas. O menu tem cena própria (sem o mapa ao fundo) e "Menu principal" salva e recarrega a página, encerrando a sessão. */

// 8V.1 Cena do menu: fundo escuro, energia escarlate à esquerda, psíquica e cósmica à direita, partículas e as duas heroínas
const MENU_STARS=Array.from({length:160},(_,i)=>{const r=new RNG(900+i);return{x:0.5+r.next()*0.5,y:r.next()*0.9,s:0.4+r.next()*1.3,p:r.next()*TAU};});
function menuGlow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function menuHero(id){const ch=new Character(CHARACTER_DEFS[id],5000,5000),yaw=id==='mira'?Math.PI*0.32:Math.PI*0.68;ch.controller={intent:()=>({mx:0,my:0,run:false,aim:yaw})};ch.headYaw=ch.chestYaw=ch.hipYaw=yaw;return ch;}
function menuHeroTick(ch,dt,t){const id=ch.def.id;dt=clamp(dt||1/60,1/240,0.05);for(let k=0;k<2;k++){ch._flyPose={kind:'hover',k:1,fast:0,bank:0};
    ch.anim.layers.upper=id==='mira'?{name:'tkhold',u:0.5,tx:ch.x+60,ty:ch.y+20,tz:26}:{name:'psilift',u:0.5,ph:'hold'};ch.update(dt/2,STUB_WORLD);ch.x=5000;ch.y=5000;ch.vx=ch.vy=0;}
  ch.z=8+Math.sin(t*1.3+(id==='mira'?0:2))*2.5;ch.anim.layers.upper=id==='mira'?{name:'tkhold',u:0.5,tx:ch.x+60,ty:ch.y+20,tz:26}:{name:'psilift',u:0.5,ph:'hold'};ch.computePose(1,t);ch.updateHair(dt);}
function drawMenuHero(c,ch,x,y,sc,d,t){const id=ch.def.id,col=id==='mira'?'230,40,70':'220,120,255',hc=y-sc*30;
  menuGlow(c,x,hc,sc*30,col,0.22+0.05*Math.sin(t*2));
  c.save();c.translate(x,hc);if(id==='mira'){c.rotate(t*0.08);c.strokeStyle='rgba(255,80,100,.35)';c.lineWidth=1.2;c.beginPath();c.arc(0,0,sc*19,0,TAU);c.stroke();c.beginPath();c.arc(0,0,sc*15.5,0,TAU);c.stroke();
      for(let k=0;k<16;k++){const a=k/16*TAU;drawGlyph(c,Math.cos(a)*sc*17.2,Math.sin(a)*sc*17.2,sc*0.9,a+Math.PI/2,k);}}
    else for(let k=0;k<4;k++){const u=fract(t*0.3+k/4);c.strokeStyle=`rgba(230,140,255,${0.4*(1-u)})`;c.lineWidth=1.4;c.beginPath();c.ellipse(0,0,sc*(6+u*18),sc*(5+u*14),0,0,TAU);c.stroke();}
  c.restore();
  c.save();c.setTransform(d*sc,0,0,d*sc,d*(x-5000*sc),d*(y-5000*sc));ch.draw(c,t,1);c.restore();c.setTransform(d,0,0,d,0,0);}
{const MF=MenuFx;
  MF.start=function(cv){if(this.cv&&this.run)return;this.cv=cv;this.c=cv.getContext('2d');this.p=[];this.t0=null;this.run=true;const loop=t=>{if(!this.run)return;this.frame(t/1000);requestAnimationFrame(loop);};requestAnimationFrame(loop);};
  MF.frame=function(t){const cv=this.cv,d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;if(cv.width!==W*d||cv.height!==H*d){cv.width=W*d;cv.height=H*d;}const c=this.c;c.setTransform(d,0,0,d,0,0);
    if(this.t0==null)this.t0=t;const dt=clamp(t-(this.lt||t),0,0.05);this.lt=t;const fade=smooth01(clamp((t-this.t0)/1.4,0,1));
    if(!this.heroes&&typeof Character!=='undefined')this.heroes=[menuHero('mira'),menuHero('nara')];
    const bg=c.createLinearGradient(0,0,W,0);bg.addColorStop(0,'#14050a');bg.addColorStop(0.5,'#07050b');bg.addColorStop(1,'#0c0716');c.fillStyle=bg;c.fillRect(0,0,W,H);
    // céu cósmico à direita
    for(const s of MENU_STARS){const a=(0.35+0.65*Math.abs(Math.sin(t*0.8+s.p)))*fade;c.fillStyle=`rgba(235,220,255,${a*0.7})`;c.fillRect(s.x*W,s.y*H,s.s,s.s);}
    menuGlow(c,W*0.8,H*0.42,W*0.34,'150,60,220',0.16*fade);menuGlow(c,W*0.9,H*0.2,W*0.16,'255,150,90',0.06*fade);
    // energia escarlate à esquerda: fios do caos
    menuGlow(c,W*0.2,H*0.55,W*0.34,'200,20,50',0.18*fade);c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<7;k++){const ph=t*0.35+k*0.9;c.strokeStyle=`rgba(255,${50+k*10},${70+k*5},${0.08*fade})`;c.lineWidth=2+k%3;c.beginPath();c.moveTo(-20,H*(0.3+k*0.08));
      c.bezierCurveTo(W*0.15,H*(0.2+0.25*Math.sin(ph)),W*0.28,H*(0.7+0.2*Math.cos(ph*1.3)),W*0.46,H*(0.45+0.1*Math.sin(ph*0.7)));c.stroke();}
    // ondas psíquicas à direita
    for(let k=0;k<5;k++){const u=fract(t*0.12+k/5);c.strokeStyle=`rgba(220,130,255,${0.16*(1-u)*fade})`;c.lineWidth=1.5;c.beginPath();c.ellipse(W*0.8,H*0.52,W*(0.03+u*0.3),H*(0.02+u*0.22),0,0,TAU);c.stroke();}c.restore();
    // partículas: brasas escarlates sobem à esquerda; partículas rosa-violeta à direita
    if(this.p.length<150&&Math.random()<0.95){const left=Math.random()<0.5;this.p.push({x:left?Math.random()*W*0.45:W*0.55+Math.random()*W*0.45,y:H+8,vy:-(18+Math.random()*46),vx:(Math.random()-0.5)*14,life:0,max:5+Math.random()*5,left,s:0.8+Math.random()*1.8});}
    c.save();c.globalCompositeOperation='lighter';for(let i=this.p.length-1;i>=0;i--){const q=this.p[i];q.life+=dt;q.x+=q.vx*dt+Math.sin(t*1.4+i)*0.15;q.y+=q.vy*dt;if(q.life>q.max||q.y<-10){this.p.splice(i,1);continue;}
      const a=Math.sin(q.life/q.max*Math.PI)*fade;c.fillStyle=q.left?`rgba(255,${90+((i*37)%90)},90,${0.75*a})`:`rgba(${220+((i*13)%35)},150,255,${0.7*a})`;c.fillRect(q.x,q.y,q.s,q.s);}c.restore();
    // heroínas
    if(this.heroes&&W>720){const sc=clamp(H*0.0098,4.2,9),y=H*0.86;c.globalAlpha=fade;for(const ch of this.heroes)menuHeroTick(ch,dt,t);
      drawMenuHero(c,this.heroes[0],W*0.17,y,sc,d,t);drawMenuHero(c,this.heroes[1],W*0.83,y,sc,d,t);c.globalAlpha=1;}
    const vg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');c.fillStyle=vg;c.fillRect(0,0,W,H);
    const cg=c.createLinearGradient(W*0.32,0,W*0.68,0);cg.addColorStop(0,'rgba(5,3,9,0)');cg.addColorStop(0.5,'rgba(5,3,9,.45)');cg.addColorStop(1,'rgba(5,3,9,0)');c.fillStyle=cg;c.fillRect(W*0.32,0,W*0.36,H);};}

// 8V.2 Tela de carregamento
const LOAD_TIPS=['H abre o círculo de categorias e pausa o jogo; as teclas 1–0 escolhem a habilidade da categoria.','Segure Q sobre um alvo para a telecinese livre; a rolagem muda a altura e o clique esquerdo arremessa.',
  'Alt + número troca direto de categoria; repetir troca a página.','Tab abre o Grimório (Mira) ou o Arquivo Psíquico (Nara).','G liga o voo da Mira: Espaço sobe, Ctrl desce, Shift acelera.',
  'V ativa a Manifestação Sombria do Darkhold. A corrupção cresce enquanto ela estiver ativa.','F interage com objetos e pessoas; segure F para inspecionar.','E defende na direção do cursor; Espaço é a esquiva.',
  'A energia se recupera em repouso; no ar, a Mira não regenera energia.','T cria um Hex na região do cursor; dentro dele, T abre o editor da realidade.'];
class LoadScreen{
  constructor(g,id){this.g=g;this.id=id;this.D=CHARACTER_DEFS[id];let el=document.getElementById('loadScr');
    if(!el){el=document.createElement('div');el.id='loadScr';el.className='overlay';el.innerHTML='<canvas id="loadBg"></canvas><div class="ld"><div class="ld-title">Scarlet Witch <span>&amp; Phoenix</span></div><canvas id="loadHero" width="220" height="250"></canvas><div class="ld-name"></div><div class="ld-ttl"></div><div class="ld-bar"><i></i></div><div class="ld-row"><span class="ld-step"></span><b class="ld-pct">0%</b></div><div class="ld-tip"></div></div>';document.body.appendChild(el);}
    this.el=el;const q=s=>el.querySelector(s);this.bar=q('.ld-bar i');this.pct=q('.ld-pct');this.stepEl=q('.ld-step');this.tip=q('.ld-tip');this.bg=q('#loadBg');this.hc=q('#loadHero');
    q('.ld-name').textContent=this.D.name;q('.ld-ttl').textContent=`${this.D.titulo} · ${ENERGY_STYLES[this.D.energy].label}`;el.style.setProperty('--lc',id==='mira'?'230,50,80':'215,125,255');
    this.hero=menuHero(id);this.t=0;this.ti=Math.floor(Math.random()*LOAD_TIPS.length);this.nextTip=0;this.k=0;}
  show(){this.el.classList.remove('hidden','out');this.el.style.opacity='';this.t0=performance.now();}
  progress(f,label){this.f=f;const p=Math.floor(f*100)+'%';this.bar.style.width=p;this.pct.textContent=p;this.stepEl.textContent=label;}
  draw(){const now=performance.now()/1000,dt=clamp(now-(this.lt||now),0,0.05);this.lt=now;this.t+=dt;
    if(this.t>=this.nextTip){this.tip.textContent='Dica: '+LOAD_TIPS[this.ti++%LOAD_TIPS.length];this.nextTip=this.t+3.6;}
    const cv=this.bg,d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;if(cv.width!==W*d){cv.width=W*d;cv.height=H*d;}const c=cv.getContext('2d'),col=this.id==='mira'?'200,25,55':'160,70,230';
    c.setTransform(d,0,0,d,0,0);c.fillStyle='#07050b';c.fillRect(0,0,W,H);menuGlow(c,W/2,H*0.42,Math.max(W,H)*0.45,col,0.2);
    c.save();c.globalCompositeOperation='lighter';for(let k=0;k<4;k++){const u=fract(this.t*0.25+k/4);c.strokeStyle=`rgba(${col},${0.25*(1-u)})`;c.lineWidth=1.3;c.beginPath();c.arc(W/2,H*0.42,60+u*Math.max(W,H)*0.4,0,TAU);c.stroke();}c.restore();
    const h=this.hc,hcx=h.getContext('2d');hcx.setTransform(1,0,0,1,0,0);hcx.clearRect(0,0,h.width,h.height);menuHeroTick(this.hero,dt,this.t);const sc=4.4;hcx.setTransform(sc,0,0,sc,110-5000*sc,236-5000*sc);this.hero.draw(hcx,this.t,1);}
  error(e){this.stepEl.textContent='Falha ao carregar: '+(e&&e.message||e);this.stepEl.style.color='#ff9a9a';}
  finish(cb){this.progress(1,'Pronto');this.el.classList.add('out');setTimeout(()=>{this.el.classList.add('hidden');this.el.classList.remove('out');},650);cb();}
}

// 8V.3 Execução das etapas em blocos (progresso = etapas concluídas, ponderadas pelo custo)
Game.prototype.beginLoad=function(id,done){if(this._loading||this.ready)return done&&done();this._loading=true;const $=k=>document.getElementById(k);
  $('select').classList.add('hidden');$('start').classList.add('hidden');MenuFx.stop();this.state='loading';this.canvas.style.cursor='default';
  const L=this.loadScreen=new LoadScreen(this,id),jobs=this.loadJobs(),total=jobs.reduce((s,j)=>s+j.w,0);let i=0,dw=0;L.show();L.progress(0,jobs[0].label);this.loadLog=[];
  const tick=()=>{const t0=performance.now();try{do{const j=jobs[i],a=performance.now();j.fn();this.loadLog.push([j.label,+(performance.now()-a).toFixed(1)]);dw+=j.w;i++;}while(i<jobs.length&&performance.now()-t0<10);}
    catch(e){console.error(e);L.error(e);this._loading=false;return;}
    L.progress(dw/total,i<jobs.length?jobs[i].label:'Finalizando carregamento');L.draw();
    if(i<jobs.length){requestAnimationFrame(tick);return;}
    this.ready=true;document.body.classList.add('ready');this._loading=false;this.state='start';this.last=performance.now();L.finish(()=>done&&done());};
  requestAnimationFrame(()=>{L.draw();requestAnimationFrame(tick);});};
Game.prototype.loadJobs=function(){const J=[],add=(label,w,fn)=>J.push({label,w,fn});
  add('Preparando o mundo',2,()=>{this._gen=new CityGenerator(new World(CONFIG.world.width,CONFIG.world.height),CONFIG.world.seed);this.world=this._gen.w;});
  add('Carregando estruturas urbanas',14,()=>{const G=this._gen;G.layout();G.paintRoads();G.medians();});
  {const n=ROWS.length*COLS.length;for(let k=0;k<n;k++)add('Carregando estruturas urbanas',110/n,()=>{const b=this.world.blocks[k];if(b)this._gen[b.plan.t](b);});}
  add('Carregando estruturas urbanas',25,()=>{const G=this._gen;G.intersectionFurniture();G.streetFurniture();});
  add('Carregando estruturas urbanas',25,()=>{const G=this._gen;G.curbParking();G.scatterObjects();G.makeRegions();this._gen=null;});
  add('Inicializando física',3,()=>{this.renderer=new Renderer(this.canvas,this.world);this.hud=new HUD(this);this.physics=new PhysicsWorld(this.world,this.bus);this.world.physics=this.physics;});
  add('Preparando personagens',1,()=>{const sp=this._sp=this.world.findFree(760,961,CONFIG.player.radius+1);this.player=this.world.addDynamic(new Character(CHARACTER_DEFS.provisorio,sp.x,sp.y));this.player.controller=new PlayerController(this);
    this.objects=new ObjectSystem(this);this.physics.objects=this.objects;this.selection=new Selection(this);});
  add('Inicializando objetos',2,()=>{for(const e of this.world.entities)if(e.props)this.objects.register(e);});
  add('Inicializando objetos',2,()=>{for(const s of this.world.spawns)this.objects.spawn(s.k,s.x,s.y,s.o||{});});
  add('Inicializando objetos',1,()=>{buildPhysicsTestArea(this,this.world.testArea);for(const gt of this.world.gates){gt.world=this.world;gt.game=this;this.objects.register(gt);}const D=this.world.devices;
    D.panel.action={label:'Restaurar cenário',run:()=>{const n=this.objects.restoreAll();this.testArea.barrier.running=true;return n?`Cenário restaurado: ${n} objeto${n===1?' voltou':'s voltaram'} ao estado original.`:'Nada a restaurar: o cenário já está no estado original.';}};
    D.lever.action={label:'Soltar objetos do alto',run:()=>{this.testArea.drop();return'Objetos da área de testes erguidos e soltos: observe quedas, quiques e danos.';}};
    Object.defineProperty(D.sw,'action',{get:()=>({label:this.testArea.barrier.running?'Desligar barreira':'Ligar barreira',run:()=>{const b=this.testArea.barrier;b.running=!b.running;return b.running?'Barreira ligada.':'Barreira desligada.';}})});});
  add('Inicializando inteligência artificial',2,()=>{this.npcs=new NPCSystem(this);});
  {const plan=[['civil',8],['pedestre',6],['comerciante',4],['trabalhador',4],['policial',3],['seguranca',2],['pesquisador',2],['visitante',3]],L=[];let i=0;for(const[cat,n]of plan)for(let k=0;k<n;k++)L.push([cat,i++]);
    for(let k=0;k<L.length;k+=4){const part=L.slice(k,k+4);add('Inicializando inteligência artificial',6,()=>{for(const[cat,ii]of part)this.npcs.spawn(cat,null,ii);});}}
  add('Carregando habilidades',3,()=>{this.combat=new CombatSystem(this);this.registerSystem(this.combat);this.abilities=new AbilityManager(this.player,this);
    this.registry={ABILITY_DEFS,ABILITY_BEHAVIORS,ACTIVATIONS,TARGET_MODES,ABILITY_SETS,STATUS_DEFS,DAMAGE_TYPES,PROJECTILE_TYPES,PROJECTILE_BEHAVIORS,FX_PRESETS,ENEMY_TYPES,Targeting,Mech,CHARACTER_DEFS,Character,CharacterPreview,ENERGY_STYLES,STUB_WORLD,DOMINIO_NIVEIS,MIRA_BOLTS,MIRA_POSES};});
  add('Preparando interface',3,()=>{this.abilityHud=new AbilityHUD(this);this.catalog=new AbilityCatalog(this);
    this.input.onBlur=r=>{if(this.state==='playing')this.abilities.focusLost(r);if(this.abilityHud.quick)this.abilityHud.closeQuick(false);};
    this.npcBlock=rect=>this.npcs.list.some(n=>circleVs(n.x,n.y,n.radius,{type:'rect',...rect}));this.mouseWorld={x:this._sp.x,y:this._sp.y+50};this.onResize();});
  {const C=CONFIG.render.chunk,n=Math.ceil(CONFIG.world.height/C)*Math.ceil(CONFIG.world.width/C);for(let k=0;k<n;k++)add('Desenhando o terreno da cidade',13,()=>{if(!this._bake)this._bake=this.renderer.bakeGroundJobs();this._bake[k]();if(k===n-1)this._bake=null;});}
  add('Preparando interface',8,()=>{this.hud.buildMinimap(this.world,this.renderer.chunks);this.camera.snap(this.player.x,this.player.y-16,this.world);});
  add('Finalizando carregamento',4,()=>{this.bindUI();document.getElementById('loadTxt').textContent='';});
  return J;};
// Pré-desenho do chão em blocos (mesmo resultado de bakeGround, um bloco do mapa por etapa)
Renderer.prototype.bakeGroundJobs=function(){const W=this.world,C=CONFIG.render.chunk,S=CONFIG.render.groundScale,SZ=C+2,R=this;let P=null;
  const prep=()=>{if(P)return P;const ops=W.groundOps.slice().sort((a,b)=>a.layer-b.layer||a.i-b.i),shCv=makeCanvas(SZ*S,SZ*S);
    P={ops,shCv,sc:shCv.getContext('2d'),casters:W.entities.filter(e=>e.castShadow!==Entity.prototype.castShadow&&e.shadowType!=='none'),aoCasters:W.entities.filter(e=>e.fp&&['building','container','ruinWall','kiosk','busStop','planter','booth'].includes(e.kind))};return P;};
  const jobs=[];for(let y0=0;y0<W.height;y0+=C)for(let x0=0;x0<W.width;x0+=C)jobs.push(()=>{const{ops,shCv,sc,casters,aoCasters}=prep();
    const cv=makeCanvas(SZ*S,SZ*S),c=cv.getContext('2d'),clip={x:x0-1,y:y0-1,w:SZ,h:SZ};c.setTransform(S,0,0,S,-(x0-1)*S,-(y0-1)*S);
    c.fillStyle=PAL.terrain;c.fillRect(clip.x,clip.y,SZ,SZ);for(const op of ops)if(overlap(op.b,clip))op.fn(c,clip);
    c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=5;for(const e of aoCasters)if(overlap(expand(e.fp,6),clip))c.strokeRect(e.fp.x-1.5,e.fp.y-1.5,e.fp.w+3,e.fp.h+3);
    const g=new RNG(x0*7+y0*13+1);c.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<2200;i++)c.fillRect(clip.x+g.next()*SZ,clip.y+g.next()*SZ,1,1);
    c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<1600;i++)c.fillRect(clip.x+g.next()*SZ,clip.y+g.next()*SZ,1,1);
    sc.setTransform(1,0,0,1,0,0);sc.clearRect(0,0,shCv.width,shCv.height);sc.setTransform(S,0,0,S,-(x0-1)*S,-(y0-1)*S);sc.fillStyle='#000';sc.strokeStyle='#000';const reach=expand(clip,260);
    for(const e of casters)if(inRect(reach,e.x,e.y))e.castShadow(sc);c.setTransform(1,0,0,1,0,0);c.globalAlpha=0.32;c.drawImage(shCv,0,0);c.globalAlpha=1;R.chunks.push({x:x0-1,y:y0-1,size:SZ,canvas:cv});});
  return jobs;};

// 8V.4 Integração: menu sem mundo, escolha → carregamento → jogo, configurações antes do carregamento, retorno ao menu
CHARACTER_DEFS.mira.categorias=CATEGORY_DEFS.mira.map(c=>c.nome);CHARACTER_DEFS.nara.categorias=CATEGORY_DEFS.nara.filter(c=>!c.futuro&&c.id!=='exp').map(c=>c.nome);
Game.prototype.bindMenu=function(){const $=id=>document.getElementById(id);MenuFx.start($('menuBg'));
  const sv=readSave();if(sv&&CHARACTER_DEFS[sv.char]){$('btnContinue').style.display='';$('btnContinue').textContent=`Continuar com ${CHARACTER_DEFS[sv.char].name}`;}
  $('btnStart').onclick=()=>{this.sfx.init();this.showSelect('menu');};
  $('btnContinue').onclick=()=>{const d=readSave();if(!d)return;this.sfx.init();const go=()=>{loadSave(this,d);this.applySettings();this.chooseChar(d.char);};if(this.ready)go();else this.beginLoad(d.char,go);};
  const panels=['setPanel','credPanel'],tog=id=>{for(const p of panels)$(p).classList.toggle('open',p===id&&!$(p).classList.contains('open'));};
  $('btnSettings').onclick=()=>tog('setPanel');$('btnCredits').onclick=()=>tog('credPanel');
  $('optSound').onchange=e=>{this.settings.som=e.target.checked;this.applySettings();};$('optVol').oninput=e=>{this.settings.vol=e.target.value/100;this.applySettings();};$('optFps').onchange=e=>{this.settings.fps=e.target.checked;this.applySettings();};
  $('btnSelBack').onclick=()=>this.backFromSelect();
  const ctl=CONTROLS.map(([k,v])=>`<div><span>${v}</span><span>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join(' ')}</span></div>`).join('');$('ctlStart').innerHTML=ctl;
  $('btnToMenu').onclick=()=>this.toMainMenu();};
{const A=Game.prototype.applySettings;Game.prototype.applySettings=function(){if(this.ready)return A.call(this);const S=this.settings,$=id=>document.getElementById(id);this.sfx.setVolume(S.vol);this.sfx.setMuted(!S.som);$('optSound').checked=S.som;$('optVol').value=Math.round(S.vol*100);$('optFps').checked=S.fps;};}
{const O=Game.prototype.onResize;Game.prototype.onResize=function(){if(this.renderer)return O.call(this);};}
{const C=Game.prototype.chooseChar;Game.prototype.chooseChar=function(id){if(!this.ready)return this.beginLoad(id,()=>C.call(this,id));return C.call(this,id);};}
{const F=Game.prototype.frame;Game.prototype.frame=function(now){if(this.ready)return F.call(this,now);
  const dt=clamp((now-this.last)/1000,0,0.25);this.last=now;this.t+=dt;this.handleActions();if(this.state==='select'&&this.previews)for(const pv of this.previews)pv.frame(Math.min(dt,0.05));
  if(!this._blank){const c=this.canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle='#07050b';c.fillRect(0,0,this.canvas.width,this.canvas.height);this._blank=true;}
  requestAnimationFrame(t=>this.frame(t));};}
// Menu principal a partir da pausa: salva e recarrega a página, encerrando mundo, sistemas, eventos e laços da sessão anterior
Game.prototype.toMainMenu=function(){try{this.save();}catch(e){}this.state='loading';document.body.style.transition='opacity .35s';document.body.style.opacity='0';setTimeout(()=>location.reload(),380);};

window.SWP=new Game();