/* ---------- 8ZF. MUNDO VIVO: DIA E NOITE, CHUVA E REPUTAÇÃO (V0.17C) ----------
   - Relógio da cidade: um dia dura 14 minutos. A luz é um mapa em baixa resolução (1/8 da tela) com furos nos postes, janelas, heroína e
     poderes, ampliado uma vez por quadro; de dia e sem chuva nada é desenhado a mais.
   - Chuva: começa sozinha de tempos em tempos; riscos em um único traço, respingos, som, guarda-chuvas e falas das pessoas.
   - Reputação (-100 a 100): salvar a cidade aproxima as pessoas, ferir civis e quebrar coisas afasta. Muda saudações, medo e reações.
   A opção "Dia, noite e chuva" (menu e pausa) desliga a parte visual. Estado em `swp_mundo`. */
const LIFE={day:840,start:9,rainEvery:[150,330],rainDur:[60,120],lm:8};
const REP_TIERS=[[-60,'Temida','#ff6b6b'],[-20,'Malvista','#ff9a5a'],[20,'Desconhecida','#c9c4d6'],[60,'Querida','#9fe2b8'],[101,'Heroína da cidade','#ffd27a']];
const repTier=v=>REP_TIERS.findIndex(t=>v<t[0]);
const FALAS={boa:['É ela! Que incrível!','Obrigado por cuidar da gente!','Posso tirar uma foto?','Minha filha é sua fã!','Com você aqui eu fico tranquilo.'],ma:['É ela... fique longe!','Por favor, não me machuque!','Vamos sair daqui.','Alguém chame a polícia!'],
  chuva:['Que chuva!','Esqueci o guarda-chuva...','Vai molhar tudo!','Ainda bem que eu trouxe guarda-chuva.'],noite:['Já está tarde.','A cidade fica bonita à noite.','Hora de ir para casa.'],manha:['Bom dia!','Que manhã bonita.']};
Object.assign(SFX,{rainBed:(S,o,t,g)=>{S.hiss(o,t,{dur:0.68,g:0.05*g,type:'highpass',f:2600,q:0.4,a:0.2});S.hiss(o,t+0.05,{dur:0.66,g:0.05*g,f:900,q:0.3,a:0.2});},
  thunder:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:60,f1:26,dur:2,g:0.24*g,a:0.05});for(let i=0;i<4;i++)S.hiss(o,t+i*0.32,{dur:0.6,g:0.12*g/(1+i*0.5),f:420,f1:80,a:0.08});}});
// janelas anotadas quando os prédios são pintados (posição na imagem de cada um)
{const W0=Art.window;Art.window=function(c,x,y,w,h,glass,o={}){if(!o.boarded&&!o.broken&&c.canvas){const m=c.getTransform();(c.canvas._win||(c.canvas._win=[])).push([(m.a*x+m.e)/SPR,(m.d*y+m.f)/SPR,w*m.a/SPR,h*m.d/SPR]);}return W0.call(this,c,x,y,w,h,glass,o);};}

class WorldLife{
  constructor(g){this.g=g;this.h=LIFE.start;this.rep=0;this.rain=0;this.want=0;this.nextRain=rand2(LIFE.rainEvery);this.snd=0;this.t=0;this.flash=0;this.hurtT=new Map();try{const s=JSON.parse(localStorage.getItem(Platform.key('swp_mundo'))||'null');if(s){if(s.h>=0&&s.h<24)this.h=s.h;this.rep=clamp(+s.rep||0,-100,100);}}catch(e){}
    this.tier=repTier(this.rep);g.bus.on('combat:defeat',({a,h})=>{if(a.enemy&&h&&h.source===g.player&&(a._quest||!inRect(g.combat.zone,a.x,a.y)))repAdd(g,2,'inimigo');});
    g.bus.on('object:state',({e,state})=>{if(state!=='destruido'||e._quest||inRect(g.combat.zone,e.x,e.y))return;const p=g.player;if(this.t-(this.brk||-9)>1.5&&Math.hypot(e.x-p.x,e.y-p.y)<220&&g.npcs.near(e,170).length){this.brk=this.t;repAdd(g,-1,'destruição');}});
    const cap=document.querySelector('#mapBox .cap span');if(cap){cap.id='cidTxt';this.cap=cap;}const q=document.createElement('div');q.id='repBox';q.innerHTML='<span>Reputação</span><b></b>';document.getElementById('status').insertAdjacentElement('beforebegin',q);this.box=q;this.label();}
  save(){try{localStorage.setItem(Platform.key('swp_mundo'),JSON.stringify({h:+this.h.toFixed(2),rep:Math.round(this.rep)}));}catch(e){}}
  label(){const T=REP_TIERS[this.tier];this.box.lastChild.textContent=T[1];this.box.lastChild.style.color=T[2];}
  // 0 = dia claro, 1 = noite fechada
  get night(){const h=this.h;return h>=20||h<5?1:h>=18?smooth01((h-18)/2):h<7?1-smooth01((h-5)/2):0;}
  get dusk(){const h=this.h,k=(a,b)=>Math.max(0,1-Math.abs(h-a)/b);return Math.max(k(18.4,1.4),k(6.2,1.1));}
  update(dt){const g=this.g;this.t+=dt;if(g.cave&&g.cave.inside)return;if(!GAMEOPT.ceu){this.rain=this.want=0;this.h=12;return;}this.h=(this.h+dt*24/LIFE.day)%24;
    this.nextRain-=dt;if(this.nextRain<=0){this.want=this.want?0:rand1(0.55,1);this.nextRain=rand2(this.want?LIFE.rainDur:LIFE.rainEvery);if(this.want)this.wantSay=0;}
    this.rain+=clamp(this.want-this.rain,-dt*0.12,dt*0.12);this.flash=Math.max(0,this.flash-dt*3);
    if(this.rain>0.08&&(this.snd-=dt)<=0){this.snd=0.42;g.combat.sfx.play('rainBed',null,this.rain);if(this.rain>0.7&&Math.random()<0.012){this.flash=1;setTimeout(()=>g.state==='playing'&&g.combat.sfx.play('thunder',null,0.8),700);}}
    if((this.sv=(this.sv||0)+dt)>10){this.sv=0;this.save();}
    if((this.cT=(this.cT||0)+dt)>0.5&&this.cap){this.cT=0;const m=Math.floor(this.h*60/10)*10,s=`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')} · ${this.rain>0.2?'Chuva':this.night>0.5?'Noite':this.dusk>0.4?(this.h>12?'Entardecer':'Amanhecer'):'Dia'}`;if(s!==this._cs){this._cs=s;this.cap.textContent=s;}}}
  // devolve true quando desenhou a luz da tela (já com a vinheta)
  drawSky(c,R,t){if(this.g.cave&&this.g.cave.inside)return this.g.cave.drawLight(c,R,t);if(!GAMEOPT.ceu)return false;const N=this.night,D=this.dusk,W=this.rain;if(N<0.01&&D<0.02&&W<0.02)return false;const g=this.g,cam=g.camera,T=cam._t,d=R.dpr,k=LIFE.lm*d,w=Math.ceil(R.cv.width/k),h=Math.ceil(R.cv.height/k);
    if(APERF.lv>=4){const lamps=this.lamps;lamps.length=0;c.setTransform(1,0,0,1,0,0);const a=Math.min(0.5,0.46*N+0.16*W*(1-N)+0.1*D*(1-N));c.fillStyle=N>0.3||W>0.3?`rgba(10,14,44,${a})`:`rgba(190,90,60,${a})`;c.fillRect(0,0,R.cv.width,R.cv.height);
      if(N>0.05)for(const e of R.vis)if(e.kind==='lamp')lamps.push(e);this.glow(c,R,T,N,46);return true;} // computador muito fraco: cor lisa, sem o mapa de luz
    let L=this.lm;if(!L||L.width!==w||L.height!==h)L=this.lm=makeCanvas(w,h);const q=L.getContext('2d'),s=T.s/k,ox=T.tx/k,oy=T.ty/k,sp=lifeHole(),fl=this.flash*FXOPT.flash;
    q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,w,h);
    const night=0.6*N*(1-0.55*fl);if(night>0){q.fillStyle=`rgba(8,12,42,${night})`;q.fillRect(0,0,w,h);}
    if(W>0.02){q.fillStyle=`rgba(34,46,66,${0.2*W*(1-N*0.6)})`;q.fillRect(0,0,w,h);}
    const lamps=this.lamps;lamps.length=0;if(N>0.05){q.globalCompositeOperation='destination-out';const hole=(x,y,r,a)=>{q.globalAlpha=a;q.drawImage(sp,x*s+ox-r*s,y*s+oy-r*s*0.8,r*2*s,r*1.6*s);};
      for(const e of R.vis)if(e.kind==='lamp'){lamps.push(e);hole(e.x+4,e.y+2,74,0.85*N);}
      const p=g.player;hole(p.x,p.y-(p.z||0)-10,56,0.7*N);const M=g.abilities;if(M.runs.length||p.combat.action)hole(p.x,p.y-14,150,0.6*N);const A=M._abs;if(A&&(A.active||A.bm||A.pre))hole(p.x,p.y-14-(p.z||0),A.bm?420:170,0.75*N);
      let n=0;for(const b of g.combat.projectiles.list){if(++n>14)break;hole(b.x,b.y-(b.z||10),30,0.8*N);}for(const n of g.quests?g.quests.givers:[])hole(n.x,n.y-12,34,0.5*N);}
    q.globalCompositeOperation='source-over';q.globalAlpha=1;if(D>0.02){const G=q.createLinearGradient(0,0,w,h);G.addColorStop(0,`rgba(255,150,60,${0.2*D*(1-W*0.7)})`);G.addColorStop(1,`rgba(150,50,90,${0.16*D*(1-W*0.7)})`);q.fillStyle=G;q.fillRect(0,0,w,h);}
    if(R.ambient)q.drawImage(R.ambient,0,0,w,h);
    c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.drawImage(L,0,0,w*k,h*k);
    this.glow(c,R,T,N,26);
    return true;}
  // brilho das lâmpadas e janelas acesas
  glow(c,R,T,N,z){let wins=0;const lamps=this.lamps;if(N>0.05){c.setTransform(T.s,0,0,T.s,T.tx,T.ty);c.globalCompositeOperation='lighter';c.globalAlpha=0.85*N*GFX.light;const S=glowSprite('255,205,130');for(const e of lamps){const y=e.y-(e.h||56)+2;c.drawImage(S,e.x-z/2,y-z/2,z,z);}
      c.globalAlpha=1;c.fillStyle=`rgba(255,196,104,${0.62*N})`;c.beginPath();for(const e of R.vis){const V=e.sprite&&e.sprite.canvas&&e.sprite.canvas._win;if(!V||e.fade<0.9)continue;for(let i=0;i<V.length;i++){const f=fract((e.id*0.618+i*0.377)*7.13);if(f>0.5)continue;const b=V[i];c.rect(e.sx+b[0],e.sy+b[1],b[2],b[3]);wins++;}}if(wins)c.fill();c.globalCompositeOperation='source-over';}}
  drawRain(c,cam,t){if(this.g.cave&&this.g.cave.inside)return;const W=this.rain;if(W<0.03||!GAMEOPT.ceu)return;const w=cam.vw,h=cam.vh,q=VFX.q,n=Math.round(90*W*Math.max(0.4,q)*Math.min(1.4,w*h/7e5+0.5)),ox=cam._t.tx/this.g.renderer.dpr,oy=cam._t.ty/this.g.renderer.dpr;c.save();c.strokeStyle='rgba(196,214,240,.42)';c.lineWidth=1.1;c.beginPath();
    for(let i=0;i<n;i++){const v=720+(i%5)*90,x=(((i*137.5+ox*0.9-t*v*0.16)%(w+60))+w+60)%(w+60)-30,y=(((i*71.3+oy*0.9+t*v)%(h+60))+h+60)%(h+60)-30;c.moveTo(x,y);c.lineTo(x-2.6,y+15);}c.stroke();
    c.strokeStyle='rgba(210,225,245,.38)';c.lineWidth=1;c.beginPath();const m=Math.round(n*0.3);for(let i=0;i<m;i++){const k=t*2.4+i*0.37,s=Math.floor(k),u=k-s,x=((fract(Math.sin((s*7+i)*12.98)*4375.5)*w+ox)%w+w)%w,y=((fract(Math.sin((s*3+i)*78.23)*2375.5)*h+oy)%h+h)%h,r=1+u*4;c.moveTo(x+r,y);c.ellipse(x,y,r,r*0.5,0,0,TAU);}c.stroke();
    if(this.flash>0.02){c.fillStyle=`rgba(225,232,255,${0.28*this.flash*this.flash*FXOPT.flash})`;c.fillRect(0,0,w,h);}c.restore();}
}
WorldLife.prototype.lamps=[];
const rand1=(a,b)=>a+Math.random()*(b-a),rand2=r=>rand1(r[0],r[1]);
let _hole=null;function lifeHole(){if(_hole)return _hole;const cv=makeCanvas(64,64),c=cv.getContext('2d'),g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(0.45,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);return _hole=cv;}
function repAdd(g,v,why){const L=g.life;if(!L)return;const a=L.tier;L.rep=clamp(L.rep+v,-100,100);L.tier=repTier(L.rep);L.save();if(L.tier!==a){L.label();if(why!=='missão')g.hud.toast(`Reputação: ${REP_TIERS[L.tier][1]}`,L.tier>a?'As pessoas confiam mais em você.':'As pessoas estão com medo de você.');}}

// 8ZF.1 Pessoas: saudação, medo, chuva e hora do dia; guarda-chuva aberto quando chove
{const TH=NPC.prototype.think;NPC.prototype.think=function(dt){const g=this.game,L=g.life,first=this.thinkT-dt<=0;TH.call(this,dt);if(!L||!first||this.enemy||this._quest||this.questGiver)return;const s=this.brain.stateName;
   if(this.perceived.player&&!this.cat.brave&&g.t>(this._repT||0)&&!['flee','shelter','talk','sit'].includes(s)){const p=g.player,d=Math.hypot(p.x-this.x,p.y-this.y);
     if(d<110&&L.tier<=1){this._repT=g.t+rand1(14,24);if(this.rng.chance(L.tier?0.55:0.95)){this.say(this.rng.pick(FALAS.ma),2.2);this.emotion.stress=Math.max(this.emotion.stress,0.5);const a=Math.atan2(this.y-p.y,this.x-p.x);this.brain.set('travel',{x:this.x+Math.cos(a)*170,y:this.y+Math.sin(a)*170,run:true,then:{state:'recover'}});return;}}
     else if(d<90&&L.tier>=3){this._repT=g.t+rand1(18,40);if(this.rng.chance(L.tier===4?0.8:0.45)){this.say(this.rng.pick(FALAS.boa),2.6);this.ai.lookAtPlayer=2.6;this.emotion.stress=0;this.emotion.calm=1;if(s==='travel'||s==='idle')this.brain.set('stay',{dur:2.4,face:{x:p.x,y:p.y},label:'Admirando a heroína'});}}}
   if(g.t>(this._skyT||0)&&!this.bubble&&this.emotion.stress<0.2&&npcOnView(this)){this._skyT=g.t+rand1(25,70);const P=L.rain>0.35?FALAS.chuva:L.night>0.8?FALAS.noite:L.h>6&&L.h<9?FALAS.manha:null;if(P&&this.rng.chance(0.3))this.say(this.rng.pick(P),2.2);}};
 const RE=NPC.prototype.react;NPC.prototype.react=function(ev,fall){const L=this.game.life;if(L&&ev.by===this.game.player&&!this.enemy){const k=L.tier>=4?0.45:L.tier===3?0.7:L.tier<=1?1.3:1;if(k!==1)ev=Object.assign({},ev,{danger:ev.danger*k});}return RE.call(this,ev,fall);};
 const DR=NPC.prototype.draw;NPC.prototype.draw=function(c,t,alpha){const r=DR.call(this,c,t,alpha),L=this.game.life;if(!L||L.rain<0.3||this.enemy||this.seat||this._quest||this._banished||this._rHid||this.id%4===0||this.cat.label==='Trabalhador'||this.combat.down>0.1||(this.z||0)>3||this.status.suspended)return r;
   const p=this.pos(alpha),k=smooth01(clamp((L.rain-0.3)*5,0,1)),x=p.x+2,y=p.y-41,w=15*k,H=['#c0392b','#2c5aa0','#2e7d6b','#e0b23a','#6b4a8a','#3a3a46'][this.id%6];c.strokeStyle='#2a2430';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+1,y+20);c.stroke();
   c.fillStyle=H;c.beginPath();c.moveTo(x-w,y+2);c.quadraticCurveTo(x-w*0.8,y-11*k,x,y-12*k);c.quadraticCurveTo(x+w*0.8,y-11*k,x+w,y+2);c.quadraticCurveTo(x+w*0.66,y-2,x+w*0.33,y+2);c.quadraticCurveTo(x,y-2,x-w*0.33,y+2);c.quadraticCurveTo(x-w*0.66,y-2,x-w,y+2);c.fill();c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=0.7;c.beginPath();c.moveTo(x,y-12*k);c.lineTo(x-w*0.33,y+2);c.moveTo(x,y-12*k);c.lineTo(x+w*0.33,y+2);c.stroke();return r;};}
// 8ZF.2 Ferir civis
{const A=DamageSystem.prototype.toActor;DamageSystem.prototype.toActor=function(t,h){const r=A.call(this,t,h),L=this.g.life;if(L&&r&&r.final>0&&t.npc&&!t._quest&&h&&h.source===this.g.player){const k=L.hurtT.get(t.id)||-9;if(L.t-k>2.5){L.hurtT.set(t.id,L.t);repAdd(this.g,-4,'civil');}}return r;};}
// 8ZF.3 Ligação com o jogo
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(!this.life){this.life=new WorldLife(this);this.systems.push(this.life);}return r;};
 const SV=Game.prototype.save;Game.prototype.save=function(...a){if(this.life)this.life.save();return SV.apply(this,a);};
 const DS=CombatSystem.prototype.drawScreen;CombatSystem.prototype.drawScreen=function(c,cam,v){if(this.g.life)this.g.life.drawRain(c,cam,this.g.t);return DS.call(this,c,cam,v);};}
