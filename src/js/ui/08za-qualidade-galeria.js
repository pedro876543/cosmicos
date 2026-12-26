/* ---------- 8ZA. QUALIDADE GRÁFICA E GALERIA DE PODERES (ETAPA 15.5C) ----------
   - Quatro configurações (Baixa, Média, Alta, Ultra) e ajustes separados: partículas, brilho, iluminação, distorções, fumaça, rastros,
     tremores, flashes, efeitos ambientais e resolução de renderização. A resolução é o ajuste que mais pesa em telas grandes ou de alta
     densidade: a Baixa desenha com 60% dos pixels e sem a densidade extra da tela. As opções da 15D ("menos partículas", "reduzir
     tremores", "reduzir flashes") continuam valendo por cima destes valores.
   - Galeria de demonstração (modo de treinamento): escolher manifestação, categoria e habilidade, executar a habilidade real sobre
     alvos de teste numa área controlada, ver o impacto, trocar a qualidade e repetir. Também abre pelo tutorial de cada habilidade. */
const GFX_KEYS=[['particles','Partículas',0.2,1.4],['glow','Brilho',0,1.2],['light','Iluminação',0,1.2],['distort','Distorções',0,1],['smoke','Fumaça',0,1.4],
  ['trails','Rastros',0,1.3],['shake','Tremores',0,1],['flash','Flashes',0,1],['env','Efeitos ambientais',0.2,1.4],['res','Resolução',0.5,1]];
const GFX_PRESETS={
  baixa:{particles:0.4,glow:0.6,light:0.5,distort:0,smoke:0.4,trails:0.5,shake:0.6,flash:0.6,env:0.4,res:0.6},
  media:{particles:0.7,glow:0.85,light:0.75,distort:0,smoke:0.7,trails:0.8,shake:0.8,flash:0.85,env:0.7,res:0.8},
  alta:{particles:1,glow:1,light:1,distort:1,smoke:1,trails:1,shake:1,flash:1,env:1,res:1},
  ultra:{particles:1.3,glow:1.1,light:1.15,distort:1,smoke:1.2,trails:1.2,shake:1,flash:1,env:1.3,res:1}};
const GFX_NAMES={baixa:'Baixa',media:'Média',alta:'Alta',ultra:'Ultra',custom:'Personalizada'};
const GFX=Object.assign({preset:'alta'},GFX_PRESETS.alta);
const ENV_BASE=Object.assign({},ENV_LIM);
try{const s=JSON.parse(localStorage.getItem(Platform.key('swp_gfx'))||'null');if(s&&s.preset)Object.assign(GFX,s);}catch(e){}
function gfxApply(g){Object.assign(ENV_LIM,{frag:Math.round(ENV_BASE.frag*GFX.env),marks:Math.round(ENV_BASE.marks*GFX.env),fires:Math.max(2,Math.round(ENV_BASE.fires*GFX.env)),facade:Math.round(ENV_BASE.facade*GFX.env)});
  if(g&&g.settings)fxoptApply(g.settings);try{localStorage.setItem(Platform.key('swp_gfx'),JSON.stringify(GFX));}catch(e){}if(g&&g.renderer)g._rz=true;gfxSync();}
// as opções da 15D passam a combinar com a qualidade escolhida
fxoptApply=function(s){FXOPT.particles=Math.min(GFX.particles,s&&s.fxPart?0.5:9);FXOPT.shake=GFX.shake*(s&&s.fxShake?0.35:1);FXOPT.flash=GFX.flash*(s&&s.fxFlash?0.35:1);};
{const TU=VFX.tune;VFX.tune=function(){const r=TU.apply(this,arguments);if(this.lockQ==null)this.q=Math.min(this.q,Math.min(1,FXOPT.particles));return r;};
 const N=VFX.n;VFX.n=function(base){return N.call(this,base*Math.max(1,FXOPT.particles));};
 const BU=FxSystem.prototype.burst;FxSystem.prototype.burst=function(name,x,y,z,o={}){if(FXOPT.particles>1)o=Object.assign({},o,{scale:(o.scale||1)*FXOPT.particles});return BU.call(this,name,x,y,z,o);};
 const GL=VFX.glow;VFX.glow=function(c,x,y,s,col,a,...r){return GL.call(this,c,x,y,s,col,a*GFX.glow,...r);};
 const GR=VFX.ground;VFX.ground=function(c,x,y,r,col,a,...q){return GR.call(this,c,x,y,r,col,a*GFX.light,...q);};
 const DI=VFX.distort;VFX.distort=function(...a){if(GFX.distort<0.5)return;return DI.apply(this,a);};
 const FD=FxSystem.prototype.distort;if(FD)FxSystem.prototype.distort=function(...a){if(GFX.distort<0.5)return;return FD.apply(this,a);};
 const SM=VFX.smoke;VFX.smoke=function(fx,x,y,z,pal,n,o){return SM.call(this,fx,x,y,z,pal,n*GFX.smoke,o);};
 const RB=VFX.ribbon;VFX.ribbon=function(c,T,o={}){if(GFX.trails<0.35)return;return RB.call(this,c,T,GFX.trails===1?o:Object.assign({},o,{a:(o.a??0.5)*Math.min(1.2,GFX.trails)}));};
 const RZ=Renderer.prototype.resize;Renderer.prototype.resize=function(){const r=RZ.call(this),cap=GFX.res<0.7?1:GFX.res<0.9?1.25:CONFIG.render.maxDpr,d=Platform.cel?Math.min(devicePixelRatio||1,2.5*GFX.res):Math.min(devicePixelRatio||1,cap)*GFX.res; // celular: Baixa 1,5 · Média 2 · Alta 2,5
   if(Math.abs(d-this.dpr)>1e-3){this.dpr=d;this.cv.width=Math.max(1,Math.floor(innerWidth*d));this.cv.height=Math.max(1,Math.floor(innerHeight*d));}return r;};}
// interface: um seletor com os quatro níveis e "Ajustes avançados" com cada componente, no menu e na pausa
function gfxBlock(pfx){const el=document.createElement('div');el.className='gfx-box';el.dataset.pfx=pfx;
  el.innerHTML=`<div class="row"><label class="tog">Qualidade gráfica <select data-gfx="preset">${Object.entries(GFX_NAMES).map(([k,n])=>`<option value="${k}"${k==='custom'?' disabled':''}>${n}</option>`).join('')}</select></label></div>
   <details><summary>Ajustes avançados</summary><div class="gfx-grid">${GFX_KEYS.map(([k,n,a,b])=>`<label>${n}<input type="range" data-gfx="${k}" min="${a}" max="${b}" step="0.05"><b data-gfxv="${k}"></b></label>`).join('')}</div></details>`;
  el.addEventListener('input',e=>{const k=e.target.dataset.gfx;if(!k)return;const g=window.SWP;if(k==='preset'){Object.assign(GFX,GFX_PRESETS[e.target.value]||{},{preset:e.target.value});}else{GFX[k]=+e.target.value;GFX.preset='custom';}gfxApply(g);});return el;}
function gfxSync(){for(const el of document.querySelectorAll('.gfx-box')){const s=el.querySelector('[data-gfx="preset"]');if(s)s.value=GFX.preset;for(const[k]of GFX_KEYS){const r=el.querySelector(`[data-gfx="${k}"]`),b=el.querySelector(`[data-gfxv="${k}"]`);if(r)r.value=GFX[k];if(b)b.textContent=k==='res'?Math.round(GFX[k]*100)+'%':(+GFX[k]).toFixed(2);}}}
function gfxInsert(){const $=id=>document.getElementById(id);for(const[id,p]of[['optFxPart','opt'],['chkFxPart','chk']]){const lab=$(id)&&$(id).closest('label'),host=lab&&lab.parentElement;if(host&&!document.querySelector(`.gfx-box[data-pfx="${p}"]`))host.insertAdjacentElement('afterend',gfxBlock(p));}gfxSync();}
{const BM=Game.prototype.bindMenu;Game.prototype.bindMenu=function(...a){const r=BM.apply(this,a);gfxInsert();return r;};}
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a),$=id=>document.getElementById(id);gfxInsert();
   if(!this.gallery)this.gallery=new PowerGallery(this);const sb=$('btnSbxSup');if(sb&&!$('btnGallery')){const b=document.createElement('button');b.className='btn sm';b.id='btnGallery';b.textContent='Galeria de poderes';b.onclick=()=>this.gallery.open();sb.insertAdjacentElement('afterend',b);}
   gfxApply(this);return r;};}

// Galeria de demonstração
const GAL_SPAWN={agressor:'brawler',atirador:'shooter',feiticeiro:'sorcerer',inimigo:'brawler'};
class PowerGallery{
  constructor(g){this.g=g;this.spawned=[];this.last=null;this.prev=null;const el=document.createElement('div');el.id='gallery';el.className='hidden';
    el.innerHTML=`<div class="gal-h">Galeria de poderes <button class="btn sm" data-gal="close">×</button></div>
      <label>Manifestação <select data-gal="manif"><option value="normal">Feiticeira Escarlate</option><option value="darkhold">Darkhold</option><option value="absoluto">Caos Absoluto</option></select></label>
      <label>Categoria <select data-gal="cat"></select></label><label>Habilidade <select data-gal="ab"></select></label>
      <label>Qualidade <select data-gal="q">${Object.entries(GFX_NAMES).filter(([k])=>k!=='custom').map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>
      <div class="gal-row"><button class="btn sm primary" data-gal="run">Executar</button><button class="btn sm" data-gal="again">Repetir</button></div><div class="gal-msg"></div>`;
    document.body.appendChild(el);this.el=el;const $=k=>el.querySelector(`[data-gal="${k}"]`);this.$=$;
    el.addEventListener('change',e=>{const k=e.target.dataset.gal;if(k==='manif'||k==='cat')this.fill(k);if(k==='q'){Object.assign(GFX,GFX_PRESETS[e.target.value],{preset:e.target.value});gfxApply(this.g);}});
    el.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.gal;if(k==='close')this.close();else if(k==='run')this.run($('ab').value);else if(k==='again'&&this.last)this.run(this.last);});}
  get isOpen(){return!this.el.classList.contains('hidden');}
  cats(){const M=this.g.abilities,man=this.$('manif').value;return catsOf(M).map((C,i)=>({C,i,ids:C.sets.flatMap(s=>(M.sets[s]&&M.sets[s].slots)||[]).filter(id=>id&&ABILITY_DEFS[id]&&!ABILITY_DEFS[id].oculta)}))
    .filter(x=>x.ids.length&&(man==='absoluto'?x.ids.some(id=>ABILITY_DEFS[id].reqAbs):!x.ids.every(id=>ABILITY_DEFS[id].reqAbs)));}
  fill(from){const cs=this.cats(),cat=this.$('cat'),ab=this.$('ab'),man=this.$('manif').value;if(from!=='cat'){cat.innerHTML=cs.map(x=>`<option value="${x.i}">${x.C.nome}</option>`).join('');}
    const cur=cs.find(x=>String(x.i)===cat.value)||cs[0];ab.innerHTML=(cur?cur.ids:[]).filter(id=>man==='absoluto'||!ABILITY_DEFS[id].reqAbs).map(id=>`<option value="${id}">${ABILITY_DEFS[id].nome}</option>`).join('');}
  open(id){const g=this.g;if(g.charId!=='mira'){g.hud.toast('Galeria','A galeria mostra os poderes da Mira.');return;}if(g.state==='paused')g.setPaused(false);if(g.state==='catalog')g.toggleCatalog(false);
    this.el.classList.remove('hidden');this.$('q').value=GFX_PRESETS[GFX.preset]?GFX.preset:'alta';if(!this.prev)this.prev={inf:g.training.infiniteEnergy,inv:g.training.invulnerable};g.training.infiniteEnergy=true;g.training.invulnerable=true;
    if(id&&ABILITY_DEFS[id]){this.$('manif').value=ABILITY_DEFS[id].reqAbs?'absoluto':ABILITY_DEFS[id].proibido?'darkhold':'normal';this.fill();const x=this.cats().find(q=>q.ids.includes(id));if(x){this.$('cat').value=x.i;this.fill('cat');}this.$('ab').value=id;}else this.fill();}
  close(){const g=this.g;this.el.classList.add('hidden');this.clear();if(this.prev){g.training.infiniteEnergy=this.prev.inf;g.training.invulnerable=this.prev.inv;this.prev=null;}}
  clear(){const g=this.g;for(const e of this.spawned){if(e.enemy||g.combat.enemies.includes(e))g.combat.removeEnemy(e);else if(e.npc&&g.npcs.remove)g.npcs.remove(e);else if(g.physics.bodies.includes(e)){g.physics.remove(e);e._removed=true;}}this.spawned.length=0;}
  msg(t){this.el.querySelector('.gal-msg').textContent=t;}
  // manifestação pedida (as transformações usam o próprio sistema de cada forma)
  setManif(man,done){const M=this.g.abilities,A=M.abs,dk=M.dk;const ok=()=>man==='normal'?!(dk&&dk.active)&&!(M._abs&&M._abs.active):man==='darkhold'?!!(dk&&dk.active):!!(M._abs&&M._abs.active);if(ok())return done();
    if(man!=='absoluto'&&M._abs&&M._abs.active)M._abs.deactivate(true);if(man!=='darkhold'&&dk&&dk.active)dk.deactivate();if(man==='darkhold'&&dk&&!dk.active)dk.activate();if(man==='absoluto'){M.abs;M._abs.activate();M._abs.waveT=0;}
    let n=0;const iv=setInterval(()=>{if(ok()||++n>40){clearInterval(iv);done();}},100);}
  spawnFor(D){const g=this.g,p=g.player,W=g.world,T=(D.tutorial&&D.tutorial.t)||[],L=T.length?T:['agressor','caixa'];this.clear();
    L.forEach((k,i)=>{const dx=70+i*26,dy=((i%3)-1)*28,q=W.findFree(p.x+dx,p.y+dy,8);let e=null;
      if(GAL_SPAWN[k])e=g.combat.spawnEnemy(GAL_SPAWN[k],q.x,q.y);else if(k==='caixa')e=g.objects.spawn('testCrate',q.x,q.y,{sleeping:false});else if(k==='npc'&&g.npcs.spawn)e=g.npcs.spawn('civil',{x:q.x,y:q.y},null,true);
      if(e){e._gal=k;this.spawned.push(e);if(e.combat&&e.enemy)e.combat.status.add('imobilizado',{dur:2});}});}
  pick(D){const L=this.spawned,a=D.alvo;if(a==='objeto')return L.find(e=>e._gal==='caixa');if(a==='inimigo')return L.find(e=>e.enemy);if(a==='pessoa'||a==='npc')return L.find(e=>e.npc)||L.find(e=>e.enemy);return L.find(e=>e.enemy)||L.find(e=>e.npc)||L[0];}
  run(id){const g=this.g,M=g.abilities,D=ABILITY_DEFS[id];if(!D)return;this.last=id;const man=D.reqAbs?'absoluto':D.proibido?'darkhold':this.$('manif').value;this.msg(`Preparando: ${D.nome}`);
    this.setManif(man,()=>{this.spawnFor(D);M.restoreCooldowns();for(const r of[...M.runs])M.cancel(r,'galeria');setTimeout(()=>this.cast(D),350);});}
  // mira: o cursor acompanha o alvo durante a execução (a câmera se move e o alvo também)
  aimAt(a,ms){const g=this.g;clearInterval(this._aimIv);const set=()=>{const s=g.camera.toScreen(a.x,a.y-(a.combat?10:0));g.input.mouse.x=s.x;g.input.mouse.y=s.y;g.mouseWorld={x:a.x,y:a.y};};set();const t0=performance.now();this._aimIv=setInterval(()=>{set();if(performance.now()-t0>ms)clearInterval(this._aimIv);},30);}
  cast(D){const g=this.g,M=g.abilities,p=g.player,t=this.pick(D),aim=t||{x:p.x+90,y:p.y};this.aimAt(aim,(D.carga||2.6)*1000+600);
    const tgt=D.ativacao==='selecaoAlvo'?t:D.ativacao==='selecaoArea'?{x:aim.x,y:aim.y}:null,act=D.ativacao,hold=act==='segurar'||act==='canalizacao'||act==='carregamento';
    if(hold)g.input.mouse.buttons[2]=true;const r=M.start(D,Object.assign({},tgt?{target:tgt}:{},hold?{holding:true,charging:act==='carregamento'}:{}));
    if(!r){g.input.mouse.buttons[2]=false;this.msg(`Não foi possível: ${M.lastFail||'veja o tutorial'}`);return;}this.msg(`${D.nome}: em execução`);
    const menu=()=>{if(typeof CtxMenu!=='undefined'&&CtxMenu.opts)CtxMenu.pick(0);};setTimeout(menu,500);setTimeout(menu,1300);
    if(hold)setTimeout(()=>{g.input.mouse.buttons[2]=false;},act==='carregamento'?(D.carga||1.5)*1000+200:2600);
    if(act==='alternancia')setTimeout(()=>{const q=M.find(D.id);if(q)M.finish(q,'galeria');},3200);}
}
// o tutorial de cada habilidade da Mira ganha "Ver na galeria"
{const R=TutorialUI.prototype.render;TutorialUI.prototype.render=function(...a){const out=R.apply(this,a);const b=this.el.querySelector('[data-t="train"]');
  if(b&&this.sel&&ABILITY_DEFS[this.sel]&&this.tab==='mira'&&!this.el.querySelector('[data-gal-open]')){const x=document.createElement('button');x.className='btn sm';x.dataset.galOpen=this.sel;x.textContent='Ver na galeria';
    x.onclick=e=>{e.stopPropagation();const g=this.g,id=this.sel;const go=()=>{this.close();g.gallery&&g.gallery.open(id);};if(!g.ready||g.charId!=='mira'){this.practice(id,'mira');setTimeout(go,1500);}else go();};b.insertAdjacentElement('afterend',x);}
  return out;};}
// a galeria não fica aberta ao trocar de personagem ou voltar ao menu
{const F=Game.prototype.frame;Game.prototype.frame=function(...a){const G=this.gallery;if(G&&G.isOpen&&(this.charId!=='mira'||this.state==='start'))G.close();return F.apply(this,a);};}

// V0.15.5.3: a onda da Restauração Total aparece no minimapa
{const DM=HUD.prototype.drawMinimap;HUD.prototype.drawMinimap=function(){DM.call(this);try{xRestMini(this.mmC,this.g,this.mmS);}catch(e){}};}
