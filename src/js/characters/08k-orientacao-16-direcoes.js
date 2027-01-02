/* ---------- 8K. ORIENTAÇÃO DIRECIONAL, MODELOS DE 16 DIREÇÕES E MANIFESTAÇÕES (PS · V0.12.1) ----------
   1) O corpo das personagens jogáveis fica voltado para a direção do movimento (andar, correr, voar); o cursor só define a mira.
      Ao conjurar, atacar, defender, usar telecinese ou selecionar alvos, cabeça, tronco e braços se voltam para o cursor e depois
      retornam naturalmente ao movimento; parada, a personagem mantém a última direção usada.
   2) Modelo de 16 orientações (22,5°): cada personagem tem 16 vistas próprias geradas pelo esqueleto 3D (perspectiva, roupa, cabelo e
      acessórios projetados por vista — sem espelhar nem girar uma imagem). A exibição se fixa na vista mais próxima, com histerese e
      transição suave entre vistas; a ordem das camadas (cabelo sobre/sob o corpo, rosto, perfil) vem da tabela da vista.
   3) Cabelo: raízes acompanham a vista (não atravessam o rosto), troca de camada com transição, reação à corrida e ao voo.
   4) Manifestações: registro por personagem (base, Darkhold, Fênix, Fênix Negra, Fênix Branca da Coroa) com camadas separadas
      (corpo, roupa, cabelo, acessórios, aura, energia). Apenas as formas atuais estão implementadas; as demais ficam preparadas. */

// 8K.1 Tabela das 16 orientações (ângulo 0 = leste; sentido horário na tela)
const ORIENT_STEP=Math.PI/8;
const ORIENT16=['Leste','Leste-sudeste','Sudeste','Sul-sudeste','Sul','Sul-sudoeste','Sudoeste','Oeste-sudoeste','Oeste','Oeste-noroeste','Noroeste','Norte-noroeste','Norte','Norte-nordeste','Nordeste','Leste-nordeste'].map((nome,k)=>{
  const a=k*ORIENT_STEP,sy=Math.sin(a),sx=Math.cos(a),view=sy>0.75?'frente':sy>0.25?'três-quartos de frente':sy>-0.25?'perfil':sy>-0.75?'três-quartos de costas':'costas';
  return{k,nome,sigla:nome.split('-').map(p=>p[0]).join('').toUpperCase(),yaw:a,view,away:sy<-0.3,side:sx>0.2?'direito':sx<-0.2?'esquerdo':'centro',hairSpread:0.35+0.65*Math.abs(sy),hairBack:0.5+0.5*Math.abs(sx)};});
const orientIndex=a=>((Math.round(a/ORIENT_STEP)%16)+16)%16;

// 8K.2 Modelo direcional por personagem: 16 vistas reutilizáveis + estado de exibição (vista atual e transição)
class DirectionalModel{
  constructor(ch){this.ch=ch;this.views=ORIENT16;this.idx={hipYaw:null,chestYaw:null,headYaw:null};this.disp={hipYaw:ch.hipYaw,chestYaw:ch.chestYaw,headYaw:ch.headYaw};this.awayK=0;}
  update(dt){const ch=this.ch;
    for(const k of['hipYaw','chestYaw','headYaw']){const y=ch[k];let i=this.idx[k];
      if(i==null||Math.abs(angDiff(i*ORIENT_STEP,y))>ORIENT_STEP*0.75)i=this.idx[k]=orientIndex(y); // histerese: só troca de vista quando passa bem da fronteira
      this.disp[k]+=angDiff(this.disp[k],i*ORIENT_STEP)*(1-Math.exp(-24*dt));}
    const v=this.view();this.awayK=damp(this.awayK,v.away?1:0,14,dt);}
  view(k='headYaw'){return ORIENT16[this.idx[k]??orientIndex(this.ch[k])];}
}
const isDirChar=ch=>!!(ch.def&&ch.def.orient16);
// 8K.3 A pose é calculada com os ângulos da vista exibida (os ângulos reais seguem usados por movimento e mira)
const _cpPS=Character.prototype.computePose;Character.prototype.computePose=function(alpha,t){const D=this.dir16;if(!D)return _cpPS.call(this,alpha,t);
  const h=this.hipYaw,c=this.chestYaw,d=this.headYaw;this.hipYaw=D.disp.hipYaw;this.chestYaw=D.disp.chestYaw;this.headYaw=D.disp.headYaw;
  try{return _cpPS.call(this,alpha,t);}finally{this.hipYaw=h;this.chestYaw=c;this.headYaw=d;}};
// 8K.4 Orientação: corpo no movimento; cursor só para mira (o tronco vira para o alvo enquanto há conjuração ou ação)
const AIM_ALVOS=new Set(['direcao','cursor','circulo','retangulo','cone','linha','inimigo','objeto','qualquer','npc','tk']);
function engagedNow(a){const g=a.game||(window.SWP),cb=a.combat,M=a.abilities;if(cb){const A=cb.action;if(A&&(A.kind==='melee'||A.kind==='cast'))return true;if(cb.defending)return true;}
  if(M){if(M.targeting)return true;for(const r of M.runs){if(r.phase==='recuperacao')continue;const D=r.def;if(D.canais.includes('maos')||D.canais.includes('telecinese')||AIM_ALVOS.has(D.alvo))return true;}
    if(M.tk&&((M.tk.grip&&M.tk.grip.length)||(M.tk.thrown&&M.tk.thrown.some(t=>t.t<0.25))))return true;}
  const I=g&&g.input;if(I&&a===g.player&&(I.mouse.buttons[0]||I.mouse.buttons[2]))return true;return false;}
const _intentPS=PlayerController.prototype.intent;PlayerController.prototype.intent=function(a){const it=_intentPS.call(this,a);if(!isDirChar(a))return it;
  if(a._engT>0&&it.aim!=null){a._bodyYaw=it.aim;return it;}
  if(it.mx||it.my){const y=Math.atan2(it.my,it.mx);a._bodyYaw=y;return Object.assign({},it,{aim:y});}
  return Object.assign({},it,{aim:a._bodyYaw??a.chestYaw});};
const _chUpdPS=Character.prototype.update;Character.prototype.update=function(dt,world){
  if(isDirChar(this)){if(!this.dir16)this.dir16=new DirectionalModel(this);this._engT=engagedNow(this)?0.45:Math.max(0,(this._engT||0)-dt);}
  _chUpdPS.call(this,dt,world);if(this.dir16){this.dir16.update(dt);this._awayK=this.dir16.awayK;}};
// 8K.5 Cabelo: raízes conforme a vista (não cruzam o rosto em perfil), camada sobre/sob o corpo com transição, vento de corrida e voo
{const H0=Character.prototype.updateHair;Character.prototype.updateHair=function(dt){if(!this.dir16)return H0.call(this,dt);
  const S0=this.hairSim;H0.call(this,dt);const S=this.hairSim;if(!S)return;const hs=this.headScreen(),hd=hs.hd,r=this.def.body.headR,v=this.dir16.view(),fly=this._flyPose?1:0;
  const vx=this.vx+(this.kv?this.kv.x:0),vy=this.vy+(this.kv?this.kv.y:0),dz=this.abilities&&this.abilities.fly?this.abilities.fly.dz||0:0;
  for(let i=0;i<S.n;i++){const u=S.n>1?i/(S.n-1)-0.5:0,row=S.pts[i],ax=hs.x+u*2*r*0.9*v.hairSpread-hd.x*r*0.7*v.hairBack,ay=hs.y-r*0.4+Math.abs(u)*r*0.55*v.hairSpread;
    const dx=ax-row[0].x,dy=ay-row[0].y;row[0].x=ax;row[0].y=ay;row[0].px=ax;row[0].py=ay;
    for(let k=1;k<row.length;k++){const p=row[k],w=k/row.length;p.x+=dx*(1-w*0.6);p.y+=dy*(1-w*0.6); // a mecha acompanha a raiz sem chicotear
      if(fly){p.x+=-vx*0.0016*k;p.y+=-vy*0.0011*k+(dz>20?0.05*k:dz<-20?-0.04*k:0);}}
    // não atravessa o rosto: na vista de frente/três-quartos, pontas que entrariam no rosto voltam para trás da cabeça
    if(!v.away)for(let k=1;k<row.length;k++){const p=row[k],fx=hs.x+hd.x*r*0.9,fy=hs.y+r*0.2,d=Math.hypot(p.x-fx,p.y-fy);if(d<r*0.95&&p.y<hs.y+r*1.2){const n=norm(p.x-fx,p.y-fy);p.x=fx+n.x*r*0.95;p.y=fy+n.y*r*0.95;}}}}}
{const F0=HairStyles.flow,U0=HairStyles.flowUnder;
  HairStyles.flowUnder=function(c,o){const k=o.a&&o.a._awayK!=null?o.a._awayK:0;if(k>0.99)return;c.save();c.globalAlpha*=1-k;U0.call(this,c,o);c.restore();};
  HairStyles.flow=function(c,o){if(!(o.a&&o.a._awayK!=null))return F0.call(this,c,o);const k=o.a._awayK;
    if(k>0.01){c.save();c.globalAlpha*=k;drawHairStrands(c,o);c.restore();}F0.call(this,c,Object.assign({},o,{away:false,_noStrands:true}));
    if(k>0.01){const{h,hd,r,L}=o,H=L.hair;c.save();c.globalAlpha*=0.5*k;c.fillStyle=H.dark;ell(c,h.x-hd.x*1.6,h.y+0.2,r*0.85,r*0.7);c.fill();c.restore();}};}

// 8K.6 Manifestações: camadas separadas e troca durante a partida sem perder posição, altitude, movimento, habilidades ou estados
const MANIFESTATIONS={
  mira:{
    base:{nome:'Tecelã Rúnica',impl:true,camadas:{corpo:'base',roupa:'runecoat',cabelo:'flow',acessorios:'tiara rúnica',aura:'carmesim',energia:'caos'}},
    darkhold:{nome:'Manifestação Sombria (Darkhold)',impl:false,etapa:13,
      camadas:{corpo:'base',roupa:'manto sombrio longo com ombreiras angulosas e cauda rasgada',cabelo:'flow, mais volumoso e agitado',acessorios:'tiara rúnica alta e pontiaguda',maos:'dedos escurecidos até a segunda falange',olhos:'brilho carmesim intenso',aura:'carmesim com fumaça negra',energia:'caos corrompido'},
      nota:'Visual original do jogo (sem reproduzir o traje dos filmes). Ativação e 16 vistas completas na etapa 13.'},
  },
  nara:{
    base:{nome:'Telepata Prismática',impl:true,camadas:{corpo:'base',roupa:'traje justo com jaqueta curta',cabelo:'flow',acessorios:'tiara prismática',aura:'psíquica',energia:'psíquica'}},
    fenix:{nome:'Ave Cósmica',impl:false,etapa:17,camadas:{roupa:'traje verde e dourado (desenho original)',simbolo:'emblema de ave original',aura:'chamas cósmicas',cabelo:'reage à energia',energia:'asas de energia'}},
    fenixNegra:{nome:'Ave Cósmica Sombria',impl:false,etapa:17,camadas:{roupa:'traje vermelho e dourado (desenho original)',olhos:'luminosos',aura:'chamas instáveis',postura:'imponente'}},
    fenixBranca:{nome:'Ave Cósmica Suprema',impl:false,etapa:17,camadas:{roupa:'traje branco e dourado (desenho original)',aura:'luz branca e dourada',efeitos:'partículas estelares e distorção cósmica'}},
  },
};
Character.prototype.setManifestation=function(key){const id=this.def.id||Object.keys(CHARACTER_DEFS).find(k=>CHARACTER_DEFS[k]===this.def),R=MANIFESTATIONS[id];if(!R||!R[key])return'manifestação desconhecida';
  if(!R[key].impl)return`${R[key].nome}: preparada, ativação na etapa ${R[key].etapa}`;if(this.def.forms&&!this.def.forms[key])return'sem forma visual';this.form=key;this.hairSim=null;return null;};
for(const id of['mira','nara'])if(CHARACTER_DEFS[id])CHARACTER_DEFS[id].orient16=true;

// 8K.7 Painel de testes: visualizador das 16 orientações de cada personagem e das manifestações registradas
function openOrientViewer(g){let ov=document.getElementById('orientViewer');if(ov){ov.remove();return;}
  ov=document.createElement('div');ov.id='orientViewer';ov.style.cssText='position:fixed;inset:calc(4*var(--vh)) calc(6*var(--vw));z-index:60;background:#15111ce8;border:1px solid #5a3a52;border-radius:14px;padding:14px;color:#eee;font:12px system-ui;overflow:auto';
  const ids=['mira','nara'];let cur=g.charId&&ids.includes(g.charId)?g.charId:'mira',fm='base';
  const head=document.createElement('div');head.style.cssText='display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap';ov.appendChild(head);
  const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(8,1fr);gap:6px';ov.appendChild(grid);
  const info=document.createElement('div');info.style.cssText='margin-top:8px;opacity:.85';ov.appendChild(info);
  const draw=()=>{head.innerHTML='';grid.innerHTML='';
    const t=document.createElement('b');t.textContent='Modelos de 16 orientações';head.appendChild(t);
    for(const id of ids){const b=document.createElement('button');b.className='btn sm';b.textContent=CHARACTER_DEFS[id].name;b.style.opacity=id===cur?1:0.6;b.onclick=()=>{cur=id;fm='base';draw();};head.appendChild(b);}
    for(const f of Object.keys(CHARACTER_DEFS[cur].forms||{})){const R=MANIFESTATIONS[cur][f];if(!R||!R.impl)continue;const b=document.createElement('button');b.className='btn sm';b.textContent='Forma: '+R.nome;b.style.opacity=f===fm?1:0.6;b.onclick=()=>{fm=f;draw();};head.appendChild(b);}
    const x=document.createElement('button');x.className='btn sm';x.textContent='Fechar';x.onclick=()=>ov.remove();head.appendChild(x);
    const D=CHARACTER_DEFS[cur],ch=new Character(D,5000,5000);if(fm!=='base'&&D.forms[fm])ch.form=fm;ch.controller={intent:()=>({mx:0,my:0,run:false,aim:Math.PI/2})};
    for(let i=0;i<40;i++){ch.update(1/60,STUB_WORLD);if(ch.updateHair)ch.updateHair(1/60);}
    for(const V of ORIENT16.slice().sort((p,q)=>((p.k+4)%16)-((q.k+4)%16))){const cv=makeCanvas(90,110),c=cv.getContext('2d');ch.hipYaw=ch.chestYaw=ch.headYaw=V.yaw;ch._bodyYaw=V.yaw;
      if(ch.dir16){ch.dir16.idx={hipYaw:V.k,chestYaw:V.k,headYaw:V.k};ch.dir16.disp={hipYaw:V.yaw,chestYaw:V.yaw,headYaw:V.yaw};ch.dir16.awayK=V.away?1:0;ch._awayK=ch.dir16.awayK;}
      ch.hairSim=null;for(let i=0;i<90;i++){ch.computePose(1,i/60);if(ch.updateHair)ch.updateHair(1/60);}
      c.setTransform(2.2,0,0,2.2,45-5000*2.2,100-5000*2.2);ch.drawShadow(c,1);CharacterRenderer.draw(c,ch,ch.computePose(1,0.5),0.5);
      const cell=document.createElement('div');cell.style.cssText='background:#0d0a12;border-radius:8px;text-align:center;padding:2px';cell.appendChild(cv);cv.style.width='100%';
      const l=document.createElement('div');l.textContent=`${V.nome} · ${V.view}`;l.style.cssText='font-size:10px;opacity:.8';cell.appendChild(l);grid.appendChild(cell);}
    const R=MANIFESTATIONS[cur];info.innerHTML='<b>Manifestações:</b> '+Object.entries(R).map(([k,m])=>`${m.nome} — ${m.impl?'ativa':'preparada (etapa '+m.etapa+')'}`).join(' · ');};
  draw();document.body.appendChild(ov);return ov;}

window.MANIFESTATIONS=MANIFESTATIONS;window.openOrientViewer=openOrientViewer;window.ORIENT16=ORIENT16;
document.addEventListener('click',e=>{if(e.target&&e.target.id==='btnOrient16')openOrientViewer(window.SWP);});
