/* ---------- 8ZN. ECOS DO CAOS, PARTE 2: COMBINAÇÕES E ECOS RAROS (V0.21) ----------
   Combinações (`dupla`): nível único; entram no sorteio quando a Mira tem os dois ecos. Raros (`raro`): nível único, só do colosso (uma escolha
   na primeira vitória e uma em cada revanche, até ter os quatro). Os ganchos ficam em 08zm; aqui estão os dados, os efeitos e o desenho. */
Object.assign(ECOS,{
  cadeia:{nome:'Reação em Cadeia',grupo:'Combinação',max:1,dupla:['ricochete','marca'],t:()=>'Os saltos também marcam, e cada explosão da marca lança <b>3</b> disparos nos inimigos perto.',
    ic:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5.5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="18" cy="18.5" r="2"/><path d="m8.7 10.5 7.3-4M9 12h8M8.7 13.5l7.3 4"/>'},
  tempestade:{nome:'Tempestade Contida',grupo:'Combinação',max:1,dupla:['fragmentos','concentracao'],t:()=>'A rajada bem carregada puxa os inimigos para o impacto antes de se partir, e os fragmentos ferem <b>60%</b> mais.',
    ic:'<path d="M12 12c0-1.5 2.5-1.5 2.5.5S12 16 10 15s-2.5-5 .5-6.5 7.5.5 7 4.5-5 6.5-9 5.5"/><path d="M3 6l3 2M21 4l-3 2.5M3 20l2.5-2"/>'},
  passo:{nome:'Passo do Eco',grupo:'Combinação',max:1,dupla:['rastro','reflexo'],t:()=>'A esquiva no instante do golpe deixa uma cópia da Mira, que explode e causa <b>34</b> de dano em volta.',
    ic:'<circle cx="15" cy="6" r="2.5"/><path d="M15 9v6M12 11.5h6M15 15l-2 5M15 15l2 5"/><path d="M7 4.5a2.5 2.5 0 0 0 0 3.5M7 10v5M5 20l2-5" stroke-dasharray="2 2.2"/>'},
  fortaleza:{nome:'Fortaleza Carmesim',grupo:'Combinação',max:1,dupla:['retaliacao','folego'],t:()=>'Cada golpe bloqueado adianta o Segundo Fôlego em <b>6</b> s. Quando ele age, refaz o escudo e atordoa quem está perto por <b>2</b> s.',
    ic:'<path d="M12 3 5 5.5v6c0 4.5 3 7.5 7 9.5 4-2 7-5 7-9.5v-6z"/><path d="M12 16.5s-3.5-2-3.5-4.5a1.8 1.8 0 0 1 3.5-.8 1.8 1.8 0 0 1 3.5.8c0 2.5-3.5 4.5-3.5 4.5z"/>'},
  orbita:{nome:'Órbita Arcana',grupo:'Combinação',max:1,dupla:['impacto','eco'],t:()=>'Arremessar com a telecinese também fortalece os 3 disparos seguintes. Todo disparo fortalecido estoura: <b>12</b> de dano em volta.',
    ic:'<circle cx="12" cy="12" r="2.8"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(-28 12 12)"/><circle cx="20" cy="7.5" r="1.5"/><circle cx="4" cy="16.5" r="1.5"/>'},
  pacto:{nome:'Pacto de Sangue',grupo:'Combinação',max:1,dupla:['sede','furia'],t:()=>'A Fúria começa com a vida abaixo de <b>60%</b>, e enquanto ela dura <b>6%</b> do dano causado volta como vida.',
    ic:'<path d="M12 21c-3.5 0-6-2.3-6-5.5C6 12 9 9.5 12 4c3 5.5 6 8 6 11.5 0 3.2-2.5 5.5-6 5.5z"/><path d="M9 15l2 2 4-4.5"/>'},
  pele:{nome:'Pele de Pedra',grupo:'Raro',raro:true,max:1,t:()=>'Uma casca de pedra anula um golpe inteiro. Ela se refaz a cada <b>14</b> s.',
    ic:'<path d="M12 3l7 4v6c0 4-3 6.5-7 8-4-1.5-7-4-7-8V7z"/><path d="M12 3v6l-4 3 2 4M12 9l5 2.5-1.5 4"/>'},
  punho:{nome:'Punho do Colosso',grupo:'Raro',raro:true,max:1,t:()=>'A rajada carregada até o fim faz um punho de pedra cair no impacto: <b>45</b> de dano e derruba os inimigos.',
    ic:'<path d="M6 12V7.5a1.5 1.5 0 0 1 3 0V7a1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v5c0 3-2 5-5.5 5S6 16 6 12z"/><path d="M4 21.5h16M9 11V8M12 11V7.5M15 11V8"/>'},
  raio:{nome:'Raio do Cristal',grupo:'Raro',raro:true,max:1,t:()=>'O 3º disparo da sequência solta também um raio que atravessa todos na linha: <b>18</b> de dano.',
    ic:'<path d="m7 8 4 4-4 4-4-4z"/><path d="M11 12h11M14 8.5l7-2M14 15.5l7 2"/>'},
  gigante:{nome:'Passo de Gigante',grupo:'Raro',raro:true,max:1,t:()=>'No fim da esquiva o chão treme: <b>16</b> de dano e empurrão em quem está perto.',
    ic:'<path d="M8 3h5v8l5 2.5V17H8z"/><path d="M3 21h18M4.5 17.5 3 16M20.5 15l1.5-1.5"/>'},
});
for(const id in ECOS)if(ECOS[id].max===1)ECOS[id].n=[1];
Object.assign(SFX,{
  ecoPuxa:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:420,f1:70,dur:0.5,g:0.16*g,a:0.03});S.hiss(o,t,{dur:0.45,g:0.07*g,type:'bandpass',f:2400,f1:400,q:1.4,a:0.1});},
  ecoPedra:(S,o,t,g)=>{S.tone(o,t,{f0:110,f1:32,dur:0.5,g:0.4*g});S.hiss(o,t,{dur:0.4,g:0.2*g,f:900,f1:200});},
  ecoRaio:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:1500,f1:300,dur:0.22,g:0.08*g,lp:3200});S.tone(o,t,{type:'triangle',f0:880,f1:440,dur:0.3,g:0.07*g});},
  ecoCasca:(S,o,t,g)=>{S.hiss(o,t,{dur:0.22,g:0.2*g,type:'bandpass',f:1700,f1:500,q:1});S.tone(o,t,{type:'triangle',f0:260,f1:90,dur:0.25,g:0.18*g});},
});
Object.assign(EcoSystem.prototype,{
  // ---- combinações ----
  cadeia(t){const L=this.inimigos(t.x,t.y,130).filter(e=>e!==t&&e.combat.alive);if(!L.length)return;for(let i=0;i<3;i++){const e=L[i%L.length],q=this.solta(t.x,t.y,13,Math.atan2(e.y-t.y,e.x-t.x)+(i-1)*0.5,{damage:7,range:200,radius:2,hitRadius:4.5,force:40});if(q){q.hitSet.add(t);q.marca=true;q.eco={alvo:e,giro:10,espera:0.06};}}},
  puxa(P){(this.puxoes||(this.puxoes=[])).push({x:P.x,y:P.y,t:0,dur:0.45,P:{x:P.x,y:P.y,dx:P.dx,dy:P.dy,damage:P.damage}});this.g.combat.sfx.play('ecoPuxa',P,1);this.g.combat.fx.distort(P.x,P.y,90,0.5);},
  copia(){const g=this.g,p=g.player,cv=makeCanvas(210,270),c=cv.getContext('2d');try{c.setTransform(3,0,0,3,105-p.x*3,225-p.y*3);p.draw(c,g.t,1);}catch(e){return;}c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,40,70,.55)';c.fillRect(0,0,210,270);this.copias=[{x:p.x,y:p.y,t:0,cv}];},
  estilhaca(t){const g=this.g;g.combat.fx.burst('cBurstSmall',t.x,t.y,13,{scale:0.9});this.area(t.x,t.y,34,12,{label:'Órbita Arcana',force:110});},
  // ---- raros ----
  pele(h){if(!this.r('pele')||this.cdPele>0||!(h.amount>=3)||!h.source||h.unblockable)return false;const p=this.g.player,cb=p.combat;if(!cb.alive||cb.defending||cb.invulnerable())return false;this.cdPele=14;const C=this.g.combat;C.sfx.play('ecoCasca',p,1);C.fx.burst('dust',p.x,p.y,14,{scale:1.6});C.fx.burst('spark',p.x,p.y,16,{scale:1.6});C.fx.text(p.x,p.y,50,'Pele de Pedra','#7ae2d6',12,1);this.g.camera.addTrauma(0.15);return true;},
  cai(x,y){(this.punhos||(this.punhos=[])).push({x,y,t:0,bateu:false});},
  raio(q,a){const g=this.g,C=g.combat,x=q.x,y=q.y,W=g.world;let L=250;for(let d=12;d<250;d+=7)if(W.blocked(x+Math.cos(a)*d,y+Math.sin(a)*d,0.8,13)){L=d;break;}
    for(const e of this.inimigos(x,y,270)){const dx=e.x-x,dy=e.y-y,u=dx*Math.cos(a)+dy*Math.sin(a),w=Math.abs(dx*-Math.sin(a)+dy*Math.cos(a)),r=e.radius||6;if(u<-4||u>L+r||w>r+4)continue;C.damage.apply(e,{type:'energetico',amount:18,source:g.player,dir:{x:Math.cos(a),y:Math.sin(a)},knock:60,stagger:0.12,label:'Raio do Cristal',eco:true});C.fx.burst('cHit',x+Math.cos(a)*u,y+Math.sin(a)*u,13);}
    (this.raios||(this.raios=[])).push({x,y,a,L,z:q.z,t:0});C.sfx.play('ecoRaio',g.player,1);},
  // ---- passo fixo ----
  extras(dt){const g=this.g,p=g.player,C=g.combat;if(!this.on){this.puxoes=this.copias=this.punhos=this.raios=null;return;}
    if(this.cdPele>0){this.cdPele-=dt;if(this.cdPele<=0&&this.r('pele')){C.fx.burst('dust',p.x,p.y,8);C.fx.text(p.x,p.y,48,'Pele de Pedra refeita','#7ae2d6',10,1.1);}}
    const A=p.combat.action,d=!!(A&&A.kind==='dodge');if(this._dod&&!d&&this.r('gigante')&&p.combat.alive&&(p.z||0)<20){C.fx.burst('slam',p.x,p.y,1,{scale:1.2});C.fx.distort(p.x,p.y,52,0.3);C.sfx.play('ecoPedra',p,0.6);g.camera.addTrauma(0.14);this.area(p.x,p.y,50,16,{label:'Passo de Gigante',force:260,stagger:0.25});}this._dod=d;
    if(this.puxoes&&this.puxoes.length){for(const q of this.puxoes){q.t+=dt;for(const e of this.inimigos(q.x,q.y,105)){if(e._big)continue;const m=norm(q.x-e.x,q.y-e.y),f=Math.hypot(q.x-e.x,q.y-e.y)>12?Math.min(1,75/(e.mass||75)):0;if(e.kv){e.kv.x=damp(e.kv.x,m.x*260*f,10,dt);e.kv.y=damp(e.kv.y,m.y*260*f,10,dt);}}if(q.t>=q.dur&&!q.fim){q.fim=true;C.fx.burst('cBurst',q.x,q.y,13,{scale:0.9});this.solta3(q.P,1.6);}}this.puxoes=this.puxoes.filter(q=>!q.fim);}
    if(this.copias&&this.copias.length){for(const q of this.copias){q.t+=dt;if(q.t>=0.75&&!q.fim){q.fim=true;C.fx.burst('cBloom',q.x,q.y,14,{scale:1.1});C.sfx.play('ecoMarca',q,1);this.area(q.x,q.y,62,34,{label:'Passo do Eco',force:260,stagger:0.4});}}this.copias=this.copias.filter(q=>!q.fim);}
    if(this.punhos&&this.punhos.length){for(const q of this.punhos){q.t+=dt;if(q.t>=0.42&&!q.bateu){q.bateu=true;C.fx.burst('slam',q.x,q.y,1,{scale:1.9});C.fx.burst('dust',q.x,q.y,4,{scale:2});C.fx.distort(q.x,q.y,80,0.4);C.sfx.play('ecoPedra',q,1);if(Math.hypot(p.x-q.x,p.y-q.y)<320)g.camera.addTrauma(0.35);for(const e of this.area(q.x,q.y,58,45,{label:'Punho do Colosso',force:200,stagger:0.5}))if(!e._big&&!e.combat.noDown&&e.combat.alive)e.combat.status.add('derrubado',{dur:1.1,source:p});}}this.punhos=this.punhos.filter(q=>q.t<1.1);}
    if(this.raios&&this.raios.length){for(const q of this.raios)q.t+=dt;this.raios=this.raios.filter(q=>q.t<0.26);}},
  // ---- desenho ----
  extrasChao(c,v,t){const w=expand(v,80),p=this.g.player;
    for(const q of this.puxoes||[]){if(!inRect(w,q.x,q.y))continue;const u=q.t/q.dur;c.save();c.globalCompositeOperation='lighter';VFX.glow(c,q.x,q.y-10,26+20*u,'255,60,80',0.7);c.strokeStyle='rgba(255,130,140,.75)';c.lineWidth=1.1;for(let i=0;i<3;i++){const r=(1-((u+i/3)%1))*100;c.beginPath();c.ellipse(q.x,q.y,r,r*0.6,0,t*5+i*2,t*5+i*2+4.4);c.stroke();}c.restore();}
    for(const q of this.copias||[]){if(!inRect(w,q.x,q.y))continue;const u=q.t/0.75;c.save();c.globalAlpha=0.55+0.3*Math.sin(q.t*(14+u*30));c.drawImage(q.cv,q.x-35,q.y-75,70,90);c.globalCompositeOperation='lighter';VFX.glow(c,q.x,q.y-14,18+16*u,'255,60,90',0.3+0.5*u);c.restore();}
    for(const q of this.punhos||[]){if(!inRect(w,q.x,q.y))continue;const u=Math.min(1,q.t/0.42),z=(1-u*u)*150,a=q.t<0.1?q.t*10:q.t>0.75?Math.max(0,1-(q.t-0.75)/0.35):1,S=caveSpr.punho(1);c.save();c.globalAlpha=0.45*a*u;c.fillStyle='#070309';ell(c,q.x,q.y,34*(0.5+0.5*u),17*(0.5+0.5*u));c.fill();c.globalAlpha=a;c.translate(q.x,q.y-z-28);c.drawImage(S.canvas,-34,-44,S.w*0.71,S.h*0.71);c.restore();}
    for(const q of this.raios||[]){const k=1-q.t/0.26,x=q.x,y=q.y-q.z,X=x+Math.cos(q.a)*q.L,Y=y+Math.sin(q.a)*q.L;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(const[l,col]of[[9*k,`rgba(60,200,190,${0.35*k})`],[4.5*k,`rgba(120,235,225,${0.7*k})`],[1.6,`rgba(240,255,252,${k})`]]){c.lineWidth=Math.max(0.3,l);c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}VFX.glow(c,X,Y,16,'110,230,220',0.7*k);c.restore();}
    if(this.r('pele')&&!(this.cdPele>0)&&p.combat.alive){c.save();c.translate(p.x,p.y-(p.z||0)-14);c.strokeStyle='rgba(150,226,216,.6)';c.fillStyle='rgba(122,140,146,.9)';c.lineWidth=0.5;for(let i=0;i<4;i++){const a=t*0.9+i*TAU/4,x=Math.cos(a)*14,y=Math.sin(a)*5+Math.sin(t*2+i)*1.5;c.beginPath();c.moveTo(x-2.2,y+1);c.lineTo(x-0.6,y-2.4);c.lineTo(x+2.2,y-0.8);c.lineTo(x+1.2,y+2);c.closePath();c.fill();c.stroke();}c.restore();}},
});
