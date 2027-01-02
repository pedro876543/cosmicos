/* ---------- 8ZE. DESEMPENHO AUTOMÁTICO E DIFICULDADE (V0.17A) ----------
   Mede o FPS real durante o jogo e, quando ele cai, alivia o desenho por níveis (0 = qualidade escolhida pelo jogador, sem mudança):
   resolução interna menor, personagens e objetos em movimento reaproveitados como imagem por 2–3 quadros, menos partículas e, nos
   níveis altos, sem a camada de iluminação da tela. Quando sobra folga, volta a subir; se a subida derrubar o FPS, espera cada vez mais.
   A dificuldade muda só o dano que os inimigos causam à heroína. Preferências em `swp_jogo` (separadas por modo). */
const GAMEOPT={auto:true,dif:'tranquilo',ceu:true};
const DIFICULDADES={tranquilo:{nome:'Tranquilo',dano:0.5},normal:{nome:'Normal',dano:1},dificil:{nome:'Difícil',dano:1.5}};
const APERF={lv:0,res:[1,0.85,0.72,0.6,0.5],q:[1,0.8,0.6,0.45,0.35],lod:[1,2,2,3,3],min:0.55,ema:0,low:0,ok:0,cool:1.5,wait:12,upT:-99,t:0,frame:0,n:0,fps:60};
function gameoptLoad(){Object.assign(GAMEOPT,{auto:true,dif:'tranquilo',ceu:true});try{const s=JSON.parse(localStorage.getItem(Platform.key('swp_jogo'))||'null');if(s){if(typeof s.auto==='boolean')GAMEOPT.auto=s.auto;if(typeof s.ceu==='boolean')GAMEOPT.ceu=s.ceu;if(DIFICULDADES[s.dif])GAMEOPT.dif=s.dif;}}catch(e){}gameoptSync();}
function gameoptSave(){try{localStorage.setItem(Platform.key('swp_jogo'),JSON.stringify(GAMEOPT));}catch(e){}gameoptSync();}
const aperfKey=()=>Platform.key('swp_nivel')+(Platform.cel?'_2':''); // no celular os níveis mudaram na V0.17.2
function aperfSet(g,lv){lv=clamp(lv,0,APERF.res.length-1);if(lv===APERF.lv)return;APERF.lv=lv;try{localStorage.setItem(aperfKey(),lv);}catch(e){}aperfBody();APERF.cool=1.6;APERF.low=APERF.ok=0;if(g.ready)g._rz=true;}
// painéis sem sombra nos níveis altos: a interface é repintada várias vezes por segundo sobre o jogo
function aperfBody(){document.body.classList.toggle('leve',APERF.lv>=2);}
// Aparelho travado em 30 (modo de pouca energia): baixar um nível não muda nada, então volta à
// qualidade anterior e espera. Um engasgo isolado (abrir um menu, trocar de página) não conta.
function aperfTick(g,dt){const A=APERF;if(!GAMEOPT.auto){if(A.lv)aperfSet(g,0);return;}if(g.state!=='playing'||dt<=0||dt>=0.25||document.hidden)return;
  A.t+=dt;const d=A.ema&&dt>A.ema*2.5?Math.min(dt,A.ema*1.5):dt;A.ema=A.ema?A.ema+(d-A.ema)*Math.min(1,d*2):d;A.fps=1/A.ema;if(A.cool>0){A.cool-=dt;return;}
  if(A.try){const T=A.try;T.t+=dt;if(T.t<2.5)return;A.try=null;if(T.fps>27&&T.fps<33&&A.fps>27&&A.fps<33){A.hold=A.t+T.w;A.holdW=Math.min(300,T.w*2);aperfSet(g,T.lv);return;}A.holdW=45;}
  A.low=A.fps<44?A.low+dt*(A.fps<26?2.5:1):Math.max(0,A.low-dt);A.ok=A.fps>56?A.ok+dt:0;
  if(A.low>1.6&&A.lv<A.res.length-1&&A.t>(A.hold||0)){if(A.t-A.upT<10)A.wait=Math.min(240,A.wait*2.5);A.try={lv:A.lv,fps:A.fps,t:0,w:A.holdW||45};aperfSet(g,A.lv+(A.fps<24?2:1));}
  else if(A.ok>A.wait&&A.lv>0){A.upT=A.t;aperfSet(g,A.lv-1);}}
{const F=Game.prototype.frame;Game.prototype.frame=function(now){if(this._rz){this._rz=false;this.onResize();}const r=F.call(this,now);if(this.ready)aperfTick(this,this.frameDt);APERF.frame++;return r;};}

// 8ZE.1 Resolução interna, iluminação e partículas
{const RZ=Renderer.prototype.resize;Renderer.prototype.resize=function(){const r=RZ.call(this),k=APERF.res[APERF.lv];if(k<1){const d=Math.max(Math.min(Platform.cel?1.5:APERF.min,this.dpr),this.dpr*k);this.dpr=d;this.cv.width=Math.max(1,Math.floor(innerWidth*d));this.cv.height=Math.max(1,Math.floor(innerHeight*d));}return r;};
 const RE=Renderer.prototype.render;Renderer.prototype.render=function(...a){if(APERF.lv<3)return RE.apply(this,a);const amb=this.ambient;this.ambient=null;try{return RE.apply(this,a);}finally{this.ambient=amb;}};
 const TU=VFX.tune;VFX.tune=function(...a){const r=TU.apply(this,a);if(this.lockQ==null)this.q=Math.min(this.q,APERF.q[APERF.lv]);return r;};}

// 8ZE.2 Personagens: nos níveis de alívio, cada um é redesenhado a cada 2 ou 3 quadros (em rodízio) e copiado nos outros, já na posição
// atual. A heroína, quem está com efeito especial (invisível, astral, transformado) e quem está em close não entram.
const LOD_W=112,LOD_H=124,LOD_FOOT=92;let lodSeq=0;
{const D=Character.prototype.draw;Character.prototype.draw=function(c,t,alpha){const g=window.SWP,n=APERF.lod[APERF.lv];
  if(n<2||!g||!g.renderer||c!==g.renderer.c||this===g.player||!(this.npc||this.enemy)||this._astral||this._phase||this._banished||this._rHid||this.ghosts&&this.ghosts.length||this.form&&this.form!=='base'||c.globalAlpha<0.99)return D.call(this,c,t,alpha);
  const T=g.camera._t,s=T.s,W=Math.ceil(LOD_W*s),H=Math.ceil(LOD_H*s),p=this.pos(alpha),z=this.z||0;let K=this._lod;if(!K)K=this._lod={cv:null,s:0,f:-9,id:lodSeq++};
  if(!K.cv||K.s!==s||APERF.frame-K.f>=n&&(APERF.frame+K.id)%n===0||APERF.frame-K.f>n*2){if(!K.cv||K.cv.width!==W||K.cv.height!==H)K.cv=makeCanvas(W,H);const q=K.cv.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);
    q.setTransform(s,0,0,s,(LOD_W/2-p.x)*s,(LOD_FOOT-p.y+z)*s);D.call(this,q,t,alpha);K.s=s;K.f=APERF.frame;}
  c.setTransform(1,0,0,1,0,0);c.drawImage(K.cv,Math.round((p.x-LOD_W/2)*s+T.tx),Math.round((p.y-z-LOD_FOOT)*s+T.ty));c.setTransform(s,0,0,s,T.tx,T.ty);};}

// 8ZE.3 Objetos em movimento: imagem por ângulo (passos de 6°), em vez de redesenhar todas as faces a cada quadro
{const P=PhysicsBody.prototype.draw,Q=TAU/60;PhysicsBody.prototype.draw=function(c,t,alpha){const g=window.SWP,Z=g&&g.renderer&&g.renderer._sc;
  if(APERF.lv<1||this.sleeping&&!this.carried||!Z||!Z.on||c!==g.renderer.c||!BODY_CACHEABLE.has(this.paint)||this.crush||this._diss||this._banished||c.globalAlpha<0.99)return P.call(this,c,t,alpha);
  const p=this.ipos(alpha),T=g.camera._t,s=T.s,C=this.colors,a=Math.round(p.angle/Q);let K=this._mv;
  if(!K||K.s!==s||K.a!==a||K.st!==this.state||K.pt!==this.paint||K.cb!==C.body||K.ct!==C.top||K.cs!==C.side||K.h!==this.h||K.w!==this.hw||K.r!==this.r){
    const R=Math.max(this.r||0,Math.hypot(this.hw||0,this.hd||0))+14,W=Math.ceil(R*2*s)+2,H=Math.ceil((this.h+20+R)*s)+2,cv=K&&K.cv.width===W&&K.cv.height===H?K.cv:makeCanvas(W,H),q=cv.getContext('2d');
    q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);q.setTransform(s,0,0,s,0,0);this.paintAt(q,{x:R,y:this.h+20,z:0,angle:a*Q},0);K=this._mv={s,a,st:this.state,pt:this.paint,cb:C.body,ct:C.top,cs:C.side,h:this.h,w:this.hw,r:this.r,cv,R};}
  c.setTransform(1,0,0,1,0,0);c.drawImage(K.cv,Math.round((p.x-K.R)*s+T.tx),Math.round((p.y-p.z-this.h-20)*s+T.ty));c.setTransform(s,0,0,s,T.tx,T.ty);};}

// 8ZE.4 Dificuldade: dano dos inimigos na heroína. Com o jogo engasgando (menos de 28 FPS), o dano cai mais 30%, porque fica difícil reagir
{const A=DamageSystem.prototype.toActor;DamageSystem.prototype.toActor=function(t,h){const s=h&&h.source;if(t===this.g.player&&s&&s!==t&&s.enemy&&h.amount>0){let k=DIFICULDADES[GAMEOPT.dif].dano;if(APERF.fps<28&&this.g.state==='playing')k*=0.7;if(k!==1)h=Object.assign({},h,{amount:h.amount*k});}return A.call(this,t,h);};}

// 8ZE.5 Opções no menu inicial e na pausa
function gameoptSync(){for(const el of document.querySelectorAll('.game-opt')){el.querySelector('[data-go="auto"]').checked=GAMEOPT.auto;el.querySelector('[data-go="ceu"]').checked=GAMEOPT.ceu;el.querySelector('[data-go="dif"]').value=GAMEOPT.dif;}}
function gameoptInsert(){for(const box of document.querySelectorAll('.gfx-box')){if(box.previousElementSibling&&box.previousElementSibling.classList.contains('game-opt'))continue;const el=document.createElement('div');el.className='game-opt row';
    el.innerHTML=`<label class="tog">Dificuldade <select data-go="dif">${Object.entries(DIFICULDADES).map(([k,d])=>`<option value="${k}">${d.nome}</option>`).join('')}</select></label><label class="tog"><input type="checkbox" data-go="auto"> Ajustar o FPS sozinho</label><label class="tog"><input type="checkbox" data-go="ceu"> Dia, noite e chuva</label>`;
    el.addEventListener('change',e=>{const k=e.target.dataset.go;if(k==='auto')GAMEOPT.auto=e.target.checked;else if(k==='ceu')GAMEOPT.ceu=e.target.checked;else if(k==='dif')GAMEOPT.dif=e.target.value;APERF.wait=12;gameoptSave();});box.insertAdjacentElement('beforebegin',el);}gameoptSync();}
{const BM=Game.prototype.bindMenu;Game.prototype.bindMenu=function(...a){const r=BM.apply(this,a);gameoptInsert();gameoptLoad();return r;};
 const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);gameoptInsert();if(GAMEOPT.auto){let lv=0;try{lv=+localStorage.getItem(aperfKey())||0;}catch(e){}APERF.lv=clamp(lv|0,0,APERF.res.length-1);aperfBody();if(APERF.lv)this.onResize();}return r;};}
Platform.hooks.push(()=>gameoptLoad());
