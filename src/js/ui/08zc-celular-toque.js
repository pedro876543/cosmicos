/* ---------- 8ZC. CONTROLES POR TOQUE (V0.16.3) ----------
   Só existem no modo celular. O jogo continua lendo Input (teclas, botões do mouse e cursor); esta camada traduz os dedos para ele:
   - lado esquerdo: direcional que aparece onde o dedo encosta (Input.stick; no fim do curso, corre);
   - joystick de ataque: tocar atira no mais próximo; puxar atira sem parar naquela direção; segurar parado carrega a rajada (puxar mira, soltar lança);
   - telecinese ligada: o mesmo joystick leva o que está erguido (quanto mais puxa, mais rápido); soltar NÃO arremessa, o alvo fica parado
     no ar. Quem arremessa é o botão de poder, que vira "Arremessar";
   - botão de habilidade: tocar usa a mira automática; arrastar mira; soltar executa (ou mantém, conforme a habilidade);
   - habilidades de escolher alvo ou área: arrastar e soltar confirma; tocar abre a escolha e o próximo toque na tela confirma; X cancela;
   - dois dedos: altura do que a telecinese segura. O zoom é fixo (CEL_VIEW). */
const TOUCH_ICONS={
  atk:'<circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
  dodge:'<path d="M4 6l6 6-6 6M11 6l6 6-6 6"/>',up:'<path d="M12 20V5M5 12l7-7 7 7"/>',down:'<path d="M12 4v15M5 12l7 7 7-7"/>',
  def:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  fly:'<path d="M3 15c5 0 6-8 9-8s4 8 9 8c-3 1-5 .5-6.5-1L12 17l-2.5-3C8 15.5 6 16 3 15z"/>',
  tk:'<path d="M9 9h6v6H9z"/><ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-25 12 12)"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',pause:'<path d="M8 5v14M16 5v14"/>',
};
const touchSvg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${TOUCH_ICONS[k]}</svg>`;
// sensibilidade: faixa sem efeito no centro, curso (px) até o máximo e curva (maior = mais suave perto do centro)
const TSTICK={walk:{R:62,dead:0.14,run:0.95},atk:{R:44,dead:0.3},tk:{R:46,dead:0.12,pow:1.7,v:125},aim:{R:108,min:52,dead:15,pow:1.35},drag:0.55,smooth:20};
const CEL_VIEW=345; // altura do mundo visível no celular, igual em qualquer aparelho
const HOLD_ATIV=new Set(['segurar','canalizacao','carregamento','liberacao']);

// no máximo um pedido de disparo a cada 0,1 s (o ritmo real é o do combate)
const tapGate=T=>{const t=performance.now();if(t-(T._at||0)<100)return false;T._at=t;return true;};
class TouchControls{
  constructor(g){this.g=g;this.I=g.input;this.ptr=new Map();this.dir=Math.PI/2;this.aim=null;this.pt=null;this.keep=0;this.pinch=null;this.sig={};
    const el=this.el=document.createElement('div');el.id='touch';
    const b=(id,ic,lb)=>`<div class="tb" id="tb-${id}" data-b="${id}"><i></i>${ic?touchSvg(ic):'<img alt="">'}<span>${lb}</span></div>`;
    el.innerHTML=`<div id="tWorld"></div><div id="tStick"><b></b></div>
      ${b('atk','atk','Ataque').replace('</div>','<b></b></div>')}${b('ab','','')}${b('dodge','dodge','Esquiva')}${b('def','def','Defesa')}${b('tk','tk','Telecinese')}${b('fly','fly','Voo')}${b('down','down','Descer')}${b('cancel','x','Cancelar')}
      <div id="tb-pause" class="tb sm" data-b="pause">${touchSvg('pause')}</div><button id="tAct" type="button"></button><div id="tTip"></div>
      <div id="tPills"><button type="button" id="tCat"></button><button type="button" id="tPg" aria-label="Próxima página de poderes"></button><button type="button" id="tForm"></button></div>`;
    document.body.appendChild(el);const q=s=>el.querySelector(s);this.world=q('#tWorld');this.stickEl=q('#tStick');this.knob=q('#tStick b');this.b={};for(const e of el.querySelectorAll('[data-b]'))this.b[e.dataset.b]=e;
    this.act=q('#tAct');this.tip=q('#tTip');this.cat=q('#tCat');this.pg=q('#tPg');this.form=q('#tForm');this.abImg=this.b.ab.querySelector('img');this.abLb=this.b.ab.querySelector('span');this.atkKnob=this.b.atk.querySelector('b');
    el.addEventListener('pointerdown',e=>this.down(e));for(const n of['pointerup','pointercancel'])addEventListener(n,e=>this.up(e,n==='pointercancel'));addEventListener('pointermove',e=>this.move(e));
    for(const n of['touchstart','touchmove'])el.addEventListener(n,e=>{if(!e.target.closest('button'))e.preventDefault();},{passive:false}); // sem rolagem, lupa nem mouse simulado
    el.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>{if(Platform.cel)e.preventDefault();});
    this.cat.onclick=()=>{if(g.state==='playing')this.push('ringToggle');};this.pg.onclick=()=>{const M=g.abilities,ci=catOfSet(M,M.setIdx),C=catsOf(M)[ci];if(g.state!=='playing'||!C||C.sets.length<2)return;if(M.targeting)M.targeting=null;selectCategory(g,ci,(C.sets.indexOf(M.setIdx)+1)%C.sets.length);M.selectSlot(0);g.miniHud.flash(true);};this.form.onclick=()=>{if(g.state==='playing')this.push('transform');};
    // pegar, soltar, conversar e acionar: a mesma ação da tecla F
    this.act.onclick=()=>{if(g.state==='playing'&&g.prompt){this.I.down.add('KeyF');this.push('inspect');this._f=2;}};}
  push(action,o){this.I.queue.push(Object.assign({action},o));}
  get M(){return this.g.abilities;}
  get p(){return this.g.player;}
  get playing(){return this.g.state==='playing'&&this.p.combat.alive;}
  // escolha de alvo, área, tamanho do Hex ou destino em andamento
  placing(){const M=this.M;return!!(M.targeting||(M.hexm&&M.hexm.placing)||(M.dim&&M.dim.placing)||(this.g._space&&this.g._space.place));}
  gripping(){const T=this.M.tk;return!!(T&&T.grip.some(e=>e.mode!=='orbit'&&e.mode!=='freeze'));}
  foe(R,cone,skip){const g=this.g,p=this.p;let best=null,bd=R;for(const a of g.combat.enemies){if(!a.combat.alive||Targeting.ally(g,a)||a._pocket!==p._pocket||a._rHid||skip&&skip.held(a))continue;const d=Math.hypot(a.x-p.x,a.y-p.y);if(d>bd)continue;
      if(cone!=null&&Math.abs(angDiff(this.dir,Math.atan2(a.y-p.y,a.x-p.x)))>cone)continue;bd=d;best=a;}return best;}
  spot(e){return e.combat?{x:e.x,y:e.y-(e.z||0)-14}:{x:e.x,y:e.y-(e.z||0)-(e.h||8)*0.5};}
  // alvo válido mais próximo de um ponto, para a habilidade escolhida
  near(x,y,mode,R,reach,ok){const g=this.g,p=this.p,out=[];const add=(e,w)=>{if(e===p||e.carried||e.state==='destruido'||ok&&!ok(e))return;if(reach&&Math.hypot(e.x-p.x,e.y-p.y)>reach)return;const s=this.spot(e),d=Math.hypot(s.x-x,s.y-y)*w;if(d<R)out.push([d,e,s]);};
    if(mode!=='objeto')for(const a of g.combat.allActors()){if(!a.combat||!a.combat.alive)continue;if(mode==='inimigo'&&(!a.enemy||Targeting.ally(g,a)))continue;if(mode==='npc'&&!a.npc)continue;if(mode==='mente'&&!a.brain)continue;add(a,a.enemy?0.6:1);}
    if(!['inimigo','npc','mente'].includes(mode))for(const b of g.physics.bodies)if(b.type==='dynamic')add(b,1.35);
    out.sort((a,b)=>a[0]-b[0]);return out.length?out[0]:null;}
  // mira automática da habilidade: inimigo perto; senão, algo válido; senão, à frente
  auto(D){const p=this.p,reach=D?(this.M.reach(D)||0):0,R=D?Math.max(60,Math.min(reach||240,300)):300,area=D&&D.ativacao==='selecaoArea';
    if(D&&(D.ativacao==='selecaoAlvo'||D.alvo==='tk')){const e=this.foe(R);if(e&&!['npc','objeto'].includes(D.alvo))return{e};const n=this.near(p.x+Math.cos(this.dir)*50,p.y+Math.sin(this.dir)*50,D.alvo,R,R);if(n)return{e:n[1]};return this.ahead(70);}
    const e=this.foe(R,D&&D.alvo==='cursor'?null:undefined);if(e&&!(D&&D.id==='mira_s_teleporte'))return{e};return this.ahead(area?Math.min(120,reach*0.6):120);}
  ahead(d){return{ox:Math.cos(this.dir)*d,oy:Math.sin(this.dir)*d-13};}
  // o cursor do jogo passa a ser um ponto do mundo: um alvo (acompanha) ou um deslocamento a partir da heroína
  point(a){if(!a)return null;if(a.e){if(a.e.combat&&!a.e.combat.alive)return null;return this.spot(a.e);}return{x:this.p.x+a.ox,y:this.p.y+a.oy};}
  cursor(w){const g=this.g,m=this.I.mouse,s=g.camera.toScreen(w.x,w.y);m.x=s.x;m.y=s.y;m.moved=true;g.mouseWorld={x:w.x,y:w.y};}
  // ponto indicado por um botão arrastado: a direção do dedo, com alcance proporcional
  dragPoint(P){const D=P.D,p=this.p,X=P.ax??P.dx,Y=P.ay??P.dy,l=Math.hypot(X,Y)||1,T=TSTICK.aim,tr=clamp(this.room(P)-6,T.min,T.R),k=Math.pow(clamp((l-T.dead)/(tr-T.dead),0,1),T.pow),cir=D&&(['selecaoArea','selecaoAlvo'].includes(D.ativacao)||D.alvo==='cursor'||D.alvo==='tk'),R=cir?(this.M.reach(D)||200)*k:130;
    const a={ox:X/l*R,oy:Y/l*R-(cir?0:13)};
    if(cir&&(D.ativacao==='selecaoAlvo'||D.alvo==='tk')){const n=this.near(p.x+a.ox,p.y+a.oy,D.alvo,46,(this.M.reach(D)||200)*1.02);if(n)return{e:n[1]};}
    else if(!cir){const e=this.foe(260);if(e){const s=this.spot(e);if(Math.abs(angDiff(Math.atan2(Y,X),Math.atan2(s.y+13-p.y,s.x-p.x)))<0.24)return{e};}} // ajuda leve de mira
    return a;}

  // espaço até a borda da tela na direção do arraste: perto da borda o curso encurta, para o alcance máximo continuar possível
  room(P){const l=Math.hypot(P.dx,P.dy)||1,ux=P.dx/l,uy=P.dy/l;return Math.min(ux>0.01?(innerWidth-P.x0)/ux:ux<-0.01?-P.x0/ux:1e4,uy>0.01?(innerHeight-P.y0)/uy:uy<-0.01?-P.y0/uy:1e4);}
  down(e){if(!Platform.cel||e.target.closest('button'))return;const g=this.g;g.sfx.init();const t=e.target.closest('[data-b]'),b=t&&t.dataset.b;
    if(b==='pause'){if(g.state==='playing')this.push('pause');return;}
    if(!this.playing)return;const P={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,dx:0,dy:0,b:b||null,moved:false,t:g.t};
    if(!b){const left=e.clientX<innerWidth*0.4&&e.clientY>innerHeight*0.24,has=[...this.ptr.values()].some(q=>q.kind==='stick');P.kind=left&&!has?'stick':'world';
      if(P.kind==='world'){const W=[...this.ptr.values()].filter(q=>q.kind==='world');if(W.length===1){this.pinch={a:W[0],b:P,d:Math.hypot(W[0].x-P.x,W[0].y-P.y)};W[0].noTap=P.noTap=true;}
        else if(this.placing())this.fromFinger(P);}
      this.ptr.set(P.id,P);if(P.kind==='stick')this.drawStick(P);return;}
    P.kind='btn';t.classList.add('press');this.ptr.set(P.id,P);
    if(b==='atk'){P.D=null;P.mode=this.placing()?'confirm':this.gripping()?'tk':'atk';P.held=0;}
    else if(b==='ab'){const id=this.M.selectedId(),D=P.D=id?ABILITY_DEFS[id]:null;if(this.placing()){P.mode='confirm';return;}if(this.gripping()){P.D=null;P.mode='throw';return;}
      if(!D){this.say('Escolha um poder na barra ou em Poderes');return;}
      if(D.ativacao==='alternancia'&&this.M.find(id)){P.mode='off';return;}
      this.aim=this.auto(D);this.setNow();
      if(HOLD_ATIV.has(D.ativacao)){P.mode='hold';this.I.mouse.buttons[2]=true;this.push('shoot',{mouse:true});}
      else if(D.ativacao==='selecaoArea'||D.ativacao==='selecaoAlvo'){P.mode='sel';this.push('shoot',{mouse:true});}
      else P.mode='tap';}
    else if(b==='dodge'){this.I.down.add('Space');this.push('dodge');}
    else if(b==='down')this.I.down.add('ControlLeft');
    else if(b==='def'){this.aim=this.auto(null);this.setNow();this.I.down.add('KeyE');this.push('defend');}
    else if(b==='fly')this.push('flight');
    else if(b==='tk')this.tkToggle();
    else if(b==='cancel')this.cancel();}
  fromFinger(P){const w=this.g.camera.toWorld(P.x,P.y),T=this.M.targeting,D=T&&T.def;let a={ox:w.x-this.p.x,oy:w.y-this.p.y};if(D&&T.mode==='alvo'){const n=this.near(w.x,w.y,D.alvo,40);if(n)a={e:n[1]};}this.aim=a;this.setNow();}
  setNow(){const w=this.point(this.aim);if(w)this.cursor(w);}
  move(e){const P=this.ptr.get(e.pointerId);if(!P)return;P.x=e.clientX;P.y=e.clientY;P.dx=P.x-P.x0;P.dy=P.y-P.y0;if(!P.moved&&Math.hypot(P.dx,P.dy)>TSTICK.aim.dead)P.moved=true;
    if(P.kind==='stick'){this.drawStick(P);return;}
    if(this.pinch&&(P===this.pinch.a||P===this.pinch.b)){const q=this.pinch,d=Math.hypot(q.a.x-q.b.x,q.a.y-q.b.y);if(this.gripping()){if(Math.abs(d-q.d)>16){this.I.wheel+=d>q.d?-60:60;q.d=d;}}return;}
    if(P.kind==='world'){if(this.placing())this.fromFinger(P);else if(this.gripping()){const z=this.g.camera.zoom,d=TSTICK.drag/z;this.tkMove((P.x-(P.lx??P.x0))*d,(P.y-(P.ly??P.y0))*d);P.lx=P.x;P.ly=P.y;}return;}
    if(P.b==='atk')this.drawAtk(P);if(P.mode==='tk'||P.mode==='atk')return;if(P.b==='cancel')return;if(P.moved&&['hold','sel','tap','throw','confirm'].includes(P.mode)||P.b==='def'&&P.moved){if(P.mode!=='throw')this.aim=this.dragPoint(P);P.over=this.overCancel(P);}}
  overCancel(P){const r=this.b.cancel.getBoundingClientRect();return r.width>0&&P.x>r.left-14&&P.x<r.right+14&&P.y>r.top-14&&P.y<r.bottom+14;}
  up(e,lost){const P=this.ptr.get(e.pointerId);if(!P)return;this.ptr.delete(e.pointerId);if(P.b&&this.b[P.b])this.b[P.b].classList.remove('press');if(this.pinch&&(P===this.pinch.a||P===this.pinch.b)){this.pinch=null;return;}
    if(P.kind==='stick'){this.stickEl.classList.remove('on');this.setStick(0,0);return;}
    const m=this.I.mouse;if(P.b==='dodge')this.I.down.delete('Space');if(P.b==='down')this.I.down.delete('ControlLeft');if(P.b==='def')this.I.down.delete('KeyE');
    if(P.b==='atk')this.atkKnob.style.transform='';
    if(P.mode==='atk'){if(!m.buttons[0]&&!P.stream&&!lost&&this.playing){this.aim=P.moved?this.dragPoint(P):this.auto(null);this.setNow();this.push('attack',{mouse:true});}m.buttons[0]=false;this.keep=0.5;return;}
    if(P.mode==='tk'){if(!P.moved&&!lost&&this.gripping())this.say('Puxe para mover · Arremessar é o botão ao lado');return;} // soltar deixa o alvo parado no ar
    if(P.mode==='hold'){if(P.moved&&!P.over){this.aim=this.dragPoint(P);this.setNow();}m.buttons[2]=false;if(P.over){for(const r of this.M.runs.slice())if(r.phase==='carregamento'||r.phase==='preparacao')this.M.cancel(r,'cancelada');}this.push('abilityUp',{mouse:true});this.keep=0.5;return;}
    if(!this.playing)return;
    if(P.kind==='world'){if(!P.noTap&&!lost&&this.placing()){this.fromFinger(P);this.confirm();}return;}
    if(lost)return;
    if(P.mode==='throw'){if(!P.moved){const f=this.foe(320,null,this.M.tk);if(f)this.aim={e:f};else{const w=this.point(this.aim)||this.point(this.ahead(60)),a=Math.atan2(w.y+13-this.p.y,w.x-this.p.x);this.aim={ox:Math.cos(a)*260,oy:Math.sin(a)*260-13};}}else{if(P.over)return;this.aim=this.dragPoint(P);}this.setNow();this.push('attack',{mouse:true});this.I.down.delete('KeyQ');this.keep=0.4;return;}
    if(P.mode==='off'){this.push('shoot',{mouse:true});this.push('abilityUp',{mouse:true});return;}
    if(P.mode==='tap'){if(P.over)return;this.setNow();this.push('shoot',{mouse:true});this.push('abilityUp',{mouse:true});this.keep=0.6;return;}
    if(P.mode==='sel'){if(P.over){this.cancel();return;}if(P.moved)this.confirm();else if(this.placing())this.say(P.D.ativacao==='selecaoArea'?'Toque no lugar · toque no botão de novo confirma':'Toque no alvo · toque no botão de novo confirma');return;}
    if(P.mode==='confirm'){if(P.over)this.cancel();else this.confirm();}}
  confirm(){this.setNow();this.push('attack',{mouse:true});this.keep=0.6;}
  cancel(){const M=this.M;if(M.targeting)M.targeting=null;else if(this.placing())this.push('pause');for(const r of M.runs.slice())if(r.phase==='carregamento')M.cancel(r,'cancelada');this.aim=null;this.say('');}
  // Telecinese livre: um toque ergue o alvo mais próximo; o dedo na tela move; ataque arremessa; outro toque solta
  tkToggle(){const T=this.M.tk;if(!T)return;if(this.I.down.has('KeyQ')||this.gripping()){this.I.down.delete('KeyQ');T.releaseAll('solto');this.aim=null;return;}
    const R=T.range(),n=this.near(this.p.x+Math.cos(this.dir)*40,this.p.y+Math.sin(this.dir)*40,'tk',R,R,e=>!T.can(e));if(!n){this.say('Nada para erguer por perto');return;}
    this.aim={e:n[1]};this.setNow();this._tkE=n[1];this.I.down.add('KeyQ');this.push('tk');this._tkWait=4;this.keep=0.3;this.say('Joystick move · Arremessar lança · Soltar larga');}
  tkMove(dx,dy){const A=this.aim;if(!A||A.e)return;const R=this.M.tk.range()*0.95;A.ox+=dx;A.oy+=dy;const l=Math.hypot(A.ox,A.oy);if(l>R){A.ox*=R/l;A.oy*=R/l;}}
  setStick(x,y){const I=this.I,l=Math.hypot(x,y);for(const k of['KeyW','KeyA','KeyS','KeyD'])I.down.delete(k);if(l<TSTICK.walk.dead){I.stick=null;I.down.delete('ShiftLeft');return;}
    const a=Math.atan2(y,x);this.dir=a;const W=TSTICK.walk,run=l>W.run;I.stick={x:x/l,y:y/l,run,mag:run?1:lerp(0.35,1,clamp((l-W.dead)/0.62,0,1))};const c=Math.cos(a),s=Math.sin(a);if(c>0.38)I.down.add('KeyD');if(c<-0.38)I.down.add('KeyA');if(s>0.38)I.down.add('KeyS');if(s<-0.38)I.down.add('KeyW');
    const F=this.M.fly;if(F&&F.active&&l>W.run)I.down.add('ShiftLeft');else I.down.delete('ShiftLeft');} // Shift muda o efeito de alguns poderes: em terra, a corrida vem só do direcional
  drawAtk(P){const R=34,l=Math.hypot(P.dx,P.dy)||1,k=Math.min(1,R/l);this.atkKnob.style.transform=`translate(${P.dx*k}px,${P.dy*k}px)`;}
  drawStick(P){const R=TSTICK.walk.R,l=Math.hypot(P.dx,P.dy);if(l>R*1.35){P.x0=P.x-P.dx/l*R*1.35;P.y0=P.y-P.dy/l*R*1.35;P.dx=P.x-P.x0;P.dy=P.y-P.y0;}const k=Math.min(1,R/(l||1));
    this.stickEl.classList.add('on');this.stickEl.style.transform=`translate(${P.x0-70}px,${P.y0-70}px)`;this.knob.style.transform=`translate(${P.dx*k}px,${P.dy*k}px)`;this.setStick(P.dx/R,P.dy/R);this.stickEl.classList.toggle('run',l/R>TSTICK.walk.run);}
  release(){for(const P of this.ptr.values())if(P.b&&this.b[P.b])this.b[P.b].classList.remove('press');this.atkKnob.style.transform='';this.ptr.clear();this.pinch=null;this.aim=null;this.stickEl.classList.remove('on');this.I.stick=null;this.I.down.clear();this.I.mouse.buttons.fill(false);}
  say(t){this.tip.textContent=t;this.tip.classList.toggle('on',!!t);clearTimeout(this._tt);if(t)this._tt=setTimeout(()=>this.tip.classList.remove('on'),3000);}

  // antes de cada quadro: posiciona o cursor do jogo conforme o que os dedos estão fazendo
  update(dt){const g=this.g,I=this.I;if(this._f&&--this._f<=0)I.down.delete('KeyF');
    if(!this.playing){if(this.ptr.size||I.stick)this.release();if(g.state!=='playing')return;}
    this.keep=Math.max(0,this.keep-dt);const grip=this.gripping(),place=this.placing();
    if(I.down.has('KeyQ')&&!grip){if(this._tkWait>0)this._tkWait--;else I.down.delete('KeyQ');} // não conseguiu erguer, ou o alvo se perdeu
    this.sticks(dt,grip);
    if(grip&&!place){const T=this.M.tk,en=T.grip.find(q=>q.mode!=='orbit'&&q.mode!=='freeze');if(this.aim&&!this.aim.e&&!this._gr&&en)this.aim=null;
      if(!this._gr||!this.aim||this.aim.e&&!this.dragging()){const e=en.e;this.aim={ox:e.x-en.off.x-this.p.x,oy:e.y-en.off.y-(en.alt??T.alt)-this.p.y};this.tkMove(0,0);}} // começa exatamente onde o alvo está
    this._gr=grip&&!place;
    const busy=place||grip||this.dragging()||this.keep>0||[...this.ptr.values()].some(P=>P.kind==='btn'&&(P.mode==='atk'&&(P.stream||I.mouse.buttons[0])||['hold','sel'].includes(P.mode))||P.b==='def');
    if(!busy)this.aim=null;let w=this.point(this.aim);if(!w){this.aim=null;w=this.point(this.ahead(120));}this.cursor(w);I.mouse.inside=busy;}
  dragging(){for(const P of this.ptr.values())if(P.kind==='btn'&&P.moved&&P.mode!=='tk'&&P.mode!=='throw')return true;return false;}
  // joystick da direita e suavização do arraste (tira o tremor do dedo)
  sticks(dt,grip){const I=this.I,q=1-Math.exp(-dt*TSTICK.smooth);this.line=this.thr=null;
    for(const P of this.ptr.values()){if(P.kind!=='btn')continue;P.held=(P.held||0)+dt;if(P.held<0.16){P.ax=P.dx;P.ay=P.dy;}else{P.ax+=(P.dx-P.ax)*q;P.ay+=(P.dy-P.ay)*q;}const l=Math.hypot(P.ax,P.ay);
      if(P.mode==='tk'){if(!grip)continue;const S=TSTICK.tk,k=clamp((l/S.R-S.dead)/(1-S.dead),0,1);if(k>0){const v=S.v*Math.pow(k,S.pow)*dt;this.tkMove(P.ax/l*v,P.ay/l*v);}}
      else if(P.mode==='atk'){const cb=this.p.combat,far=l/TSTICK.atk.R>TSTICK.atk.dead;
        if(I.mouse.buttons[0]&&far&&!cb._rc&&this.p.def.basico==='disparos'){I.mouse.buttons[0]=false;P.stream=true;} // puxou antes de carregar: passa a atirar em sequência
        if(I.mouse.buttons[0]){this.aim=far?this.dragPoint(P):this.auto(null);if(far)this.line=1;}
        else if(far){P.stream=true;this.aim=this.dragPoint(P);this.line=1;if(!cb.action&&cb.can('act')&&tapGate(this)){this.setNow();this.push('attack',{mouse:true});}}
        else if(P.stream)this.aim=null;
        else if(P.held>0.14){this.aim=this.auto(null);this.setNow();I.mouse.buttons[0]=true;this.push('attack',{mouse:true});}}
      else if(P.moved&&P.mode==='throw'){this.thr=this.dragPoint(P);this.line=1;} // só indica a direção: o alvo não sai do lugar
      else if(P.moved&&['hold','sel','tap','confirm'].includes(P.mode)||P.moved&&P.b==='def'){this.aim=this.dragPoint(P);if(P.mode!=='sel'&&P.mode!=='confirm')this.line=1;}}}

  // aparência dos botões (só muda o que precisa)
  put(k,v,f){if(this.sig[k]!==v){this.sig[k]=v;f(v);}}
  draw(){const g=this.g,M=this.M,p=this.p,cb=p.combat,on=this.playing;this.put('on',on,v=>this.el.classList.toggle('off',!v));if(!on)return;
    const cls=(b,c,v)=>this.put(b+c,!!v,x=>this.b[b].classList.toggle(c,x)),cd=(b,f)=>this.put(b+'cd',Math.round(clamp(f,0,1)*50)*2,x=>{this.b[b].firstChild.style.background=x?`linear-gradient(to top,rgba(6,4,10,.72) ${x}%,transparent ${x}%)`:'none';});
    const gr=this.gripping(),id=gr?p.def.id+'_tk_arremesso':M.selectedId(),SI=id&&!gr?M.slotInfo(id):null;this.put('ab',id||'',v=>{this.abImg.src=v?iconURL(v):'';this.abImg.style.display=v?'':'none';});
    const lb=gr?'Arremessar':!SI?'Escolha':SI.cd>0.05?SI.cd.toFixed(1)+' s':SI.active&&SI.D.ativacao==='alternancia'?'Desligar':this.placing()?'Confirmar':SI.D.nome;this.put('abl',lb,v=>{this.abLb.textContent=v;});
    cd('ab',SI?SI.cdFrac:0);cls('ab','on',SI&&SI.active);cls('ab','no',SI&&SI.noEnergy&&!SI.active);cls('ab','alvo',this.placing()||gr);
    const F=M.fly,air=!!(F&&F.active);cls('fly','hide',!F);cls('fly','on',air);cls('down','hide',!air);cls('tk','hide',!M.tk);cls('tk','on',gr);this.put('tkl',gr,v=>{this.b.tk.querySelector('span').textContent=v?'Soltar':'Telecinese';});cls('def','on',cb.defending);
    this.put('air',air,v=>{this.b.dodge.querySelector('svg').outerHTML=touchSvg(v?'up':'dodge');this.b.dodge.querySelector('span').textContent=v?'Subir':'Esquiva';});
    cd('dodge',air?0:!cb.can('dodge')?1:cb.cd.dodge/DODGE.cd);cls('atk','on',gr);this.put('atkl',gr?'Mover':this.placing()?'Confirmar':'Ataque',v=>{this.b.atk.querySelector('span').textContent=v;this.b.atk.querySelector('svg').outerHTML=touchSvg(v==='Mover'?'tk':'atk');});
    cls('cancel','hide',!(this.placing()||[...this.ptr.values()].some(P=>P.moved&&['sel','tap','hold','throw'].includes(P.mode))));cls('cancel','on',[...this.ptr.values()].some(P=>P.over));
    const pr=g.prompt&&!g.prompt.startsWith('Inspecionar')&&!this.placing()?g.prompt:'';this.put('act',pr,v=>{this.act.textContent=v;this.act.style.display=v?'':'none';});
    const C=catsOf(M)[catOfSet(M,M.setIdx)];this.put('cat',C?C.nome:'Poderes',v=>{this.cat.innerHTML=`<small>Poderes</small>${v}`;});const np=C?C.sets.length:1;this.put('pg',np>1?`${C.sets.indexOf(M.setIdx)+1}/${np}`:'',v=>{this.pg.style.display=v?'':'none';this.pg.innerHTML=v?`<small>Página</small>${v}`:'';});
    this.put('form',!g.manifSel||!M.abs?'':MANIF_LIST[g.manifSel.cur()].nome,v=>{this.form.style.display=v?'':'none';this.form.innerHTML=`<small>Manifestação</small>${v}`;});}
}
