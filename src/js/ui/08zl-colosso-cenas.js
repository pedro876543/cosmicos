/* ---------- 8ZL. CENAS DO COLOSSO (V0.19.1) ----------
   Uma abertura curta antes da primeira luta e um desfecho depois da primeira vitória. `g.cena` (Cena) cuida do que qualquer cena precisa: tira o
   controle sem soltar o jogo, põe as barras e o título, guia a câmera, desacelera o tempo e deixa pular (botão, ou Enter no computador).
   Os roteiros são geradores como os ataques do chefe. Pular chama `fim`, que deixa tudo no estado em que a cena terminaria. Nas tentativas
   seguintes e nas revanches valem as apresentações curtas do 08zk. */
Object.assign(SFX,{
  ceFio:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:196,f1:392,dur:1.6,g:0.07*g,a:0.5});S.tone(o,t,{type:'triangle',f0:294,f1:588,dur:1.6,g:0.05*g,a:0.7});},
  ceBatida:(S,o,t,g)=>{S.tone(o,t,{f0:78,f1:34,dur:0.34,g:0.5*g});S.tone(o,t+0.2,{f0:64,f1:30,dur:0.4,g:0.36*g});},
  ceGolpe:(S,o,t,g)=>{S.tone(o,t,{f0:160,f1:22,dur:1.5,g:0.5*g});S.hiss(o,t,{dur:0.9,g:0.3*g,f:3200,f1:120});S.tone(o,t,{type:'triangle',f0:1320,f1:1300,dur:1.6,g:0.06*g,a:0.005});},
  ceCoracao:(S,o,t,g)=>{for(const[f,d]of[[392,0],[587,0.16],[784,0.32],[1174,0.5]])S.tone(o,t+d,{type:'sine',f0:f,f1:f*1.005,dur:1.5,g:0.055*g,a:0.06});},
});
class Cena{
  constructor(g){this.g=g;this.on=false;this.lento=1;this.cam={x:0,y:0};this.branco=0;const b=document.createElement('button');b.id='cenaPular';b.type='button';b.textContent='Pular';b.addEventListener('click',e=>{e.preventDefault();this.pula();});document.body.appendChild(b);this.bt=b;}
  comeca(x,y,zoom,fim){const g=this.g,M=g.abilities,C=g.camera;this.on=true;this.fim=fim;this.lento=1;this.branco=0;this.anda=null;this.olha=null;this.estende=false;this.t=0;this.pulou=false;
    M.focusLost('cena');if(M.targeting)M.targeting=null;if(M.fly&&M.fly.active)M.fly.clear();if(M.tk)M.tk.releaseAll('cena');if(g.player.carrying)g.drop();try{if(CtxMenu.isOpen)CtxMenu.close();}catch(e){}if(g.touch)g.touch.release();g.input.down.clear();g.input.queue.length=0;g.input.mouse.buttons.fill(false);if(g.hud.inspectOpen)g.hud.closeInspect();
    Object.assign(this.cam,{x:C.x,y:C.y,tx:x,ty:y,v:2.2});C.setFocus(this.cam,1);C.pushZoom('cena',zoom*this.perto);document.body.classList.add('cena','cena-trava');this.titulo('','');g.cave.live.lk=null;this.semTitulo();g.cave.live.el.classList.add('on');this.bt.textContent=Platform.cel?'Pular':'Pular (Enter)';}
  // v: pressa da câmera (maior = mais rápida)
  camera(x,y,zoom,v=2.2){Object.assign(this.cam,{tx:x,ty:y,v});const m=this.g.camera.zoomMods.get('cena');if(m&&zoom)m.factor=zoom*this.perto;}
  // no celular a tela é baixa: a câmera chega mais perto
  get perto(){return Platform.cel?1.18:1;}
  titulo(t,s){const E=this.g.cave.live.el;E.querySelector('b').textContent=t;E.querySelector('span').textContent=s||'';E.classList.add('tit');}
  semTitulo(){this.g.cave.live.el.classList.remove('tit');}
  acaba(){if(!this.on)return;const g=this.g,V=g.cave,C=g.camera;this.on=false;this.lento=1;this.branco=0;this.fim=null;this.anda=this.olha=null;this.estende=false;C.popZoom('cena');if(V.foc)C.setFocus(V.foc,0.9);else C.clearFocus();document.body.classList.remove('cena','cena-trava');V.live.el.classList.remove('on','tit');g.input.down.clear();g.input.queue.length=0;g.input.mouse.buttons.fill(false);if(!this.toca)Musica(1,0.5);this.toca=false;}
  pula(){if(this.on&&this.t>0.4&&this.g.state==='playing')this.pulou=true;}
  passo(dt){const K=this.cam,g=this.g,p=g.player;this.t+=dt;K.x=damp(K.x,K.tx,K.v,dt);K.y=damp(K.y,K.ty,K.v,dt);g.camera.setFocus(K,1);this.branco=Math.max(0,this.branco-dt*1.5);if(this.estende)p.interactT=0.24;
    if(this.anda&&Math.hypot(this.anda.x-p.x,this.anda.y-p.y)<5)this.anda=null;}
  // o que a heroína faz sozinha: caminha até a marca e olha para o ponto
  intent(a,it){const A=this.anda,O=this.olha||A;return Object.assign({},it,{mx:A?A.x-a.x:0,my:A?A.y-a.y:0,run:false,mag:1,aim:O?Math.atan2(O.y-a.y,O.x-a.x):a.chestYaw});}
}
// a trilha abaixa e volta sem trocar de faixa
function Musica(v,d){const A=Music.ctx,G=Music.mix;if(!A||!G)return;const n=A.currentTime,p=G.gain;p.cancelScheduledValues(n);p.setValueAtTime(p.value,n);p.linearRampToValueAtTime(v,n+d);}
const cenaCor=g=>g.charId==='nara'?['190,120,255','240,220,255']:['255,40,70','255,214,206'];

Object.assign(ColossusFight.prototype,{
  // ---- antes: ela toca o cristal com a magia, o coração responde e a montanha se levanta
  *abertura(){const g=this.g,B=CAVE.boss,C=g.cena,p=this.p,V=this.V;this.inteiro();this.p.combat.status.add('invulneravel',{dur:30,source:'cena'});
    const m=this.dentro(B.cx,B.cy+112);C.comeca(B.cx,B.cy+84,2.3,()=>this.fimAbertura());C.anda=m;C.olha=null;Musica(0.12,1.2);
    let t=0;while(C.anda&&t<3){t+=yield;}C.anda=null;C.olha={x:B.cx,y:B.cy};yield*this.espera(0.45);
    // o fio de magia chega ao cristal, e o coração bate três vezes
    C.estende=true;this.fio=0;this.sfx('ceFio',null,1);t=0;while(t<0.9){t+=yield;this.fio=Math.min(1,t/0.9);}C.camera(B.cx,B.cy-64,1.35,1.9);
    for(let i=0;i<3;i++){this.sfx('ceBatida',null,0.7+i*0.25);this.brilho=0.5+i*0.3;g.camera.addTrauma(0.1+i*0.07);for(let k=0;k<2+i*2;k++)this.fx('dust',B.cx+(Math.random()-0.5)*190,B.cy-8,70+Math.random()*120,{scale:0.9});yield*this.espera(0.95-i*0.17);}
    // um instante de silêncio. Depois, os olhos
    C.estende=false;this.fio=-1;yield*this.espera(0.55);C.camera(B.cx,B.cy-150,1.5,5);this.sfx('cvWake',null,1);t=0;while(t<0.35){t+=yield;this.olho=Math.min(1,t/0.35);}yield*this.espera(0.75);
    // ele se levanta
    C.camera(B.cx,B.cy-84,0.98,1.7);this.sfx('coCrack',null,1);g.camera.addTrauma(0.5);t=0;let n=0;while(t<1.9){t+=yield;this.rk=smooth01(Math.min(1,t/1.9));this.ox=Math.sin(t*60)*1.8*(1-this.rk);if((n+=1)%3===0)this.fx('dust',B.cx+(Math.random()-0.5)*240,B.cy-8,40+Math.random()*190,{scale:1.2});if(n%16===0)g.objects.burst(B.cx+(Math.random()-0.5)*190,B.cy-4,60+Math.random()*130,'pedra',3,9);g.camera.trauma=Math.max(g.camera.trauma,0.24);}this.ox=0;this.rk=1;
    for(const f of this.punhos){f.bater(B.cx+f.s*112,B.cy+46,0.5);yield*this.espera(0.42);}yield*this.espera(0.4);
    // o rugido empurra a heroína
    Musica(1,0.15);this.calada=false;this.ruge();this.sfx('coSlam',null,0.6);if(p.kv){p.kv.y+=150;}this.sopro=1;yield*this.espera(0.3);C.titulo('Colosso de Pedra','O guardião da montanha');yield*this.espera(2.3);this.fimAbertura();},
  fimAbertura(){const g=this.g,p=this.p;this.rk=1;this.olho=1;this.ox=0;this.fio=-1;this.calada=false;for(const f of this.punhos)f.solta();p.combat.status.remove('invulneravel');p.combat.status.add('invulneravel',{dur:1,source:'apresentação'});this.V.s.abriu=true;this.V.save();g.cena.acaba();this.trans=false;
    g.hud.toast('Desvie dos avisos no chão','As placas protegem o peito. Quando elas abrirem, ataque o cristal!');this.safeT=1;this.run=(function*(L){yield*L.espera(0.6);yield*L.mente();})(this);},
  // ---- depois: o golpe final, a queda, o silêncio e o coração que passa para ela
  *desfecho(){const g=this.g,B=CAVE.boss,V=this.V,C=g.cena,p=this.p;this.fim=true;V.s.venceu=true;V.save();this.limpa();for(const f of this.punhos)f.solta();p.combat.status.add('invulneravel',{dur:40,source:'cena'});
    C.comeca(B.cx,B.cy-92,1.25,()=>this.fimDesfecho());C.cam.v=9;C.olha={x:B.cx,y:B.cy};Musica(0,0.1);C.lento=0.07;C.branco=0.85;this.flash=1;this.sfx('ceGolpe',null,1);this.tired=9;yield*this.espera(0.045);C.lento=0.35;yield*this.espera(0.25);C.lento=1;
    // a luz procura saída pelas rachaduras
    this.sfx('coRoar',null,0.9);let t=0,k=0;this.feixes=0.01;while(t<2.5){const d=yield;t+=d;this.feixes=t/2.5;this.ox=Math.sin(t*58)*(0.8+t);this.brilho=0.5+t/2.5*1.3;if((k+=d)>0.2){k=0;const x=B.cx+(Math.random()-0.5)*170,z=30+Math.random()*170;this.fx('cBurstSmall',x,B.cy,z);g.objects.burst(x,B.cy-4,z,'pedra',3,12);this.sfx('cvRock',B,0.7);g.camera.addTrauma(0.17);}}
    C.branco=1;this.flash=1.4;this.sfx('coSlam',null,1);this.sfx('cvCrystal',null,1);g.camera.addTrauma(0.9);XLIGHT.add({x:B.cx,y:B.cy-110,r:460,a:1,dur:1.4,col:'255,190,180'});VFX.embers(g.combat.fx,B.cx,B.cy-30,100,VFX_PAL.absoluto,V.live.cheap?24:60,{min:70,spd:280,up:240,grav:150,life:2});this.feixes=0;C.camera(B.cx,B.cy-30,1.15,1.4);
    t=0;while(t<1.6){t+=yield;const u=Math.min(1,t/1.6);this.sink=u*u;this.ox=Math.sin(t*50)*3*(1-u);if(Math.random()<0.6){g.objects.burst(B.cx+(Math.random()-0.5)*220,B.cy,20+90*(1-u),'pedra',2,16);this.fx('slam',B.cx+(Math.random()-0.5)*200,B.cy,4);}}
    this.cai();for(let i=0;i<12;i++)this.fx('dust',B.cx+(Math.random()-0.5)*250,B.cy+Math.random()*14,6+Math.random()*50,{scale:1.5});
    // silêncio: ela se aproxima, e uma faísca sobe dos restos
    C.camera(B.cx,B.cy+20,1.55,1.3);C.anda=this.dentro(B.cx,B.cy+58);yield*this.espera(1.1);this.coraT={x:B.cx,y:B.cy+4,z:34,s:0};this.sfx('ceCoracao',null,1);t=0;while(t<1.5||C.anda&&t<3.4){t+=yield;const u=smooth01(Math.min(1,t/1.5));this.coraT.s=u;this.coraT.z=34+38*u;}C.anda=null;C.olha={x:B.cx,y:B.cy};
    C.estende=true;yield*this.espera(0.5);const H=this.coraT,z0=H.z,x0=H.x,y0=H.y;t=0;while(t<0.95){t+=yield;const u=Math.min(1,t/0.95),e=u*u;H.x=lerp(x0,p.x,e);H.y=lerp(y0,p.y+1,e);H.z=lerp(z0,16,e)+Math.sin(u*Math.PI)*12;H.s=1-0.55*e;}
    // ela o recebe
    this.coraT=null;C.estende=false;this.anel=0.01;this.sfx('cvHeal',null,1);this.sfx('cvCrystal',null,0.8);g.camera.addTrauma(0.3);XLIGHT.add({x:p.x,y:p.y-12,r:230,a:0.9,dur:1.6,col:cenaCor(g)[0]});VFX.embers(g.combat.fx,p.x,p.y,16,VFX_PAL.caos,V.live.cheap?14:34,{min:30,spd:130,up:130,grav:40,life:1.6});this.recebe();if(!Music.sting('triunfo'))Musica(1,1.5);C.titulo('O coração da montanha','+30 de vida máxima e +30 de energia máxima');yield*this.espera(3.4);this.fimDesfecho();},
  // o corpo dá lugar aos restos, com a luta ainda ligada para a cena continuar
  cai(){if(this.caiu)return;this.caiu=true;this.rk=0;this.sink=0;this.ruina();},
  recebe(){if(this.ganhou)return;this.ganhou=true;this.premio();const A=this.p.combat.attrs;A.hp=A.get('hpMax');A.en=A.get('enMax');if(typeof repAdd==='function')repAdd(this.g,30,'colosso');},
  fimDesfecho(){const g=this.g,p=this.p;g.cena.toca=!g.cena.pulou;this.cai();this.recebe();this.feixes=0;this.coraT=null;this.acaba();this.rk=0;this.retomar=1;this.zera();this.caiu=this.ganhou=false;g.cena.acaba();p.combat.status.remove('invulneravel');p.combat.status.add('invulneravel',{dur:1,source:'apresentação'});g.hud.toast('O Colosso caiu','A porta do salão está aberta. A caverna, enfim, está em silêncio.');},
  // ---- desenho das cenas, por cima das pessoas
  cenaOver(c,t){const g=this.g,B=CAVE.boss,C=g.cena,p=this.p,cor=cenaCor(g);if(!C.on)return;const cx=B.cx+this.ox,cy=B.cy-122;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    if(this.fio>0){const q=handSocket(p,1),x0=q.x,y0=q.y-q.z,n=18,m=Math.max(1,Math.round(n*this.fio));for(const[w,a,col]of[[6,0.3,cor[0]],[1.8,0.95,cor[1]]]){c.strokeStyle=`rgba(${col},${a})`;c.lineWidth=w;c.beginPath();for(let i=0;i<=m;i++){const u=i/n,s=Math.sin(u*Math.PI);c.lineTo(lerp(x0,cx,u)+Math.sin(u*9-t*7)*6*s,lerp(y0,cy,u)+Math.cos(u*7-t*5)*3*s);}c.stroke();}VFX.glow(c,x0,y0,18,cor[0],0.9);const u=this.fio;VFX.glow(c,lerp(x0,cx,u),lerp(y0,cy,u),22,cor[0],0.9);}
    if(this.feixes>0){const f=this.feixes,N=this.V.live.cheap?7:12;for(let i=0;i<N;i++){const ok=clamp(f*1.5-i/N,0,1);if(ok<=0)continue;const a=i*2.399+Math.sin(t*0.9+i)*0.12,w=0.035+0.05*fract(i*0.37),R=120+260*ok;const G=c.createRadialGradient(cx,cy,6,cx,cy,R);G.addColorStop(0,`rgba(255,240,225,${0.75*ok})`);G.addColorStop(0.35,`rgba(255,110,110,${0.34*ok})`);G.addColorStop(1,'rgba(255,40,70,0)');c.fillStyle=G;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a-w)*R,cy+Math.sin(a-w)*R);c.lineTo(cx+Math.cos(a+w)*R,cy+Math.sin(a+w)*R);c.fill();}}
    if(this.sopro>0){const u=1-this.sopro;for(const o of[0,0.16,0.32]){const r=clamp(u-o,0,1);if(r<=0)continue;c.strokeStyle=`rgba(255,214,200,${0.5*(1-r)})`;c.lineWidth=5*(1-r)+1;c.beginPath();c.ellipse(B.cx,B.cy-150,40+r*420,26+r*270,0,0,TAU);c.stroke();}}
    const H=this.coraT;if(H&&H.s>0.01){const y=H.y-H.z,b=0.75+0.25*Math.sin(t*5),s=H.s;VFX.glow(c,H.x,y,58*s,'255,50,80',0.6*b);VFX.glow(c,H.x,y,24*s,'255,190,190',0.9*b);c.globalCompositeOperation='source-over';c.save();c.translate(H.x,y+Math.sin(t*2.2)*1.5);c.rotate(Math.sin(t*1.4)*0.16);c.scale(s,s);drawCrystal(c,0,7.5,15,5.2,0,CRYSTAL_COL.rubro);c.scale(1,-1);drawCrystal(c,0,-7.5,6.5,5.2,0,CRYSTAL_COL.rubro);c.restore();c.globalCompositeOperation='lighter';}
    if(this.anel>0){const u=this.anel,y=p.y-10;for(const o of[0,0.2]){const r=clamp(u-o,0,1);if(r<=0||r>=1)continue;c.strokeStyle=`rgba(${cor[1]},${0.8*(1-r)})`;c.lineWidth=3.5*(1-r)+0.5;c.beginPath();c.ellipse(p.x,y,8+r*130,6+r*96,0,0,TAU);c.stroke();}VFX.glow(c,p.x,y,70*(1-u)+20,cor[0],0.8*(1-u));}
    c.restore();},
});
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(!this.cena)this.cena=new Cena(this);return r;};
 const P=ColossusFight.prototype,DS=P.despertar,MO=P.morre,UP=P.update,OV=P.over,DE=P.desiste;
 // o clarão vem depois da escuridão da caverna; os feixes, o coração e o anel abrem luz nela
 const AR=CaveLive.prototype.air;CaveLive.prototype.air=function(c,v,t){AR.call(this,c,v,t);const C=this.g.cena,br=C&&C.on?Math.min(1,C.branco)*(FXOPT.flash<0.6?0.3:1):0;if(br>0.01){c.globalCompositeOperation='source-over';c.fillStyle=`rgba(255,238,234,${br})`;c.fillRect(v.x-20,v.y-20,v.w+40,v.h+40);}};
 const LZ=P.luz;P.luz=function(hole){LZ.call(this,hole);const B=CAVE.boss,p=this.p;if(!this.g.cena.on)return;if(this.fio>0)hole(lerp(p.x,B.cx,0.5),lerp(p.y,B.cy-120,0.5),150,0.5);if(this.feixes>0)hole(B.cx,B.cy-120,420,0.9*this.feixes);if(this.coraT)hole(this.coraT.x,this.coraT.y-this.coraT.z,120,0.8*this.coraT.s);if(this.anel>0)hole(p.x,p.y-10,200,0.8*(1-this.anel));};
 // a cena completa só na primeira vez; nas outras, a apresentação curta
 P.despertar=function(ph){if(ph>1||this.V.s.abriu)return DS.call(this,ph);this.calada=true;return this.abertura();};
 P.morre=function(){return this.V.s.venceu?MO.call(this):this.desfecho();};
 P.update=function(dt){const C=this.g.cena;if(C.on){const d=dt/C.lento;C.passo(d);this.sopro=Math.max(0,(this.sopro||0)-dt*0.8);if(this.anel>0)this.anel=this.anel+dt*0.8>=1?0:this.anel+dt*0.8;if(C.pulou&&C.fim){const f=C.fim;C.fim=null;this.run=null;f();if(!this.on)return;}}return UP.call(this,dt);};
 P.over=function(c,t){OV.call(this,c,t);this.cenaOver(c,t);};
 P.desiste=function(){if(this.g.cena.on)this.g.cena.acaba();return DE.call(this);};
 // durante a cena ela não recebe comandos; só a pausa e o pular funcionam
 const IT=PlayerController.prototype.intent;PlayerController.prototype.intent=function(a){const it=IT.call(this,a),C=this.g.cena;return C&&C.on&&a===this.g.player?C.intent(a,it):it;};
 const PC=CombatSystem.prototype.playerControl;CombatSystem.prototype.playerControl=function(dt){const C=this.g.cena;if(C&&C.on)return;return PC.call(this,dt);};
 const HA=Game.prototype.handleActions;Game.prototype.handleActions=function(){const C=this.cena;if(C&&C.on&&this.state==='playing'){const q=this.input.queue;if(q.some(a=>a.action==='confirm'))C.pula();this.input.queue=q.filter(a=>a.action==='pause'||a.action==='perf');}return HA.call(this);};
 const FU=Game.prototype.fixedUpdate;Game.prototype.fixedUpdate=function(dt){const C=this.cena;return FU.call(this,C&&C.on?dt*C.lento:dt);};
 const UI=Game.prototype.updateInteraction;Game.prototype.updateInteraction=function(dt){if(this.cena&&this.cena.on){this.fPress=null;this.prompt=this.promptHint='';return;}return UI.call(this,dt);};}
