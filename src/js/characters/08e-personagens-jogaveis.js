/* ---------- 8E. PERSONAGENS JOGÁVEIS (ETAPA 09) ----------
   Heroínas originais do jogo, definidas em dados: identificação, aparência, atributos, animações, habilidades, conjuntos,
   efeitos visuais, trajes, transformações futuras, progressão e interface. Os sistemas (movimento, física, combate,
   habilidades, renderização) são compartilhados; cada personagem só troca a configuração. */
const FEMALE_BODY=(o)=>Object.assign({headR:4.25,neck:2.7,torso:8.4,shoulder:4.0,hip:3.0,thigh:8.5,shin:8.7,ankle:1.1,upperArm:5.9,foreArm:5.5,chestDepth:2.2},o);
Object.assign(CHARACTER_DEFS,{
  mira:{id:'mira',name:'Mira Kastell',titulo:'Tecelã Rúnica',energy:'runica',animStyle:'runica',
    body:FEMALE_BODY({}),
    look:{skin:'#e8bfa0',skinShade:'#c3967a',eyes:'#3f9a6e',brows:'#5a2a1e',lashes:'#1a1012',lips:'#b5525a',fingers:true,
      hair:{style:'flow',color:'#7e2f22',light:'#b6553c',dark:'#4f1c15',len:16,strands:8,wave:1.7,width:1.05,float:0.15,part:'side'},
      outfit:{style:'runecoat',coat:'#1f3d47',coatDark:'#132a31',coatLight:'#2f5b67',trim:'#c9874a',top:'#2a2330',topDark:'#1c1722',armUpper:'#1f3d47',armLower:'#1f3d47',glove:'#1a1418',gloveFingers:false,
        pants:'#1d1a22',pantsDark:'#141218',pantsLight:'#2e2a34',boots:'#2a1d1a',bootsLight:'#4a3428',belt:'#3a2a20',buckle:'#c9874a',shoes:'#241816',soles:'#120c0a',rune:'255,70,80'},
      accessory:'runePendant',accColor:'#ff4a5a'},
    posture:{stance:2.1,armOut:0.9,shoulderRaise:-0.3,idleSway:0.7,lean:0.8},
    motion:{walkSpeed:115,runSpeed:215,accel:15,decel:17,strideWalk:5.6,strideRun:9.0,liftWalk:1.8,liftRun:4.2,armSwingWalk:2.4,armSwingRun:4.6,bob:0.8,backMul:0.76,strafeMul:0.9,turnHead:22,turnChest:12,turnHips:9},
    attributes:{hpMax:100,enMax:120,hpRegen:1.5,enRegen:17,resFisica:0.05,resMagica:0.2,resPsiquica:0.05,resMental:0.1,resCosmica:0.05,forca:1,velocidade:1,defesa:0,concentracao:0.35,precisao:0.88},
    animations:{idleGesture:{kind:'faisca',every:[4,7],dur:1.3},attack:'palma',defend:'cruzado',dodge:'nevoa',interact:'palma',voo:{impl:false},conjurarEmMovimento:{impl:true,camada:'upper'}},
    abilities:{disponiveis:['projetil','esfera','barreira','feixe','onda','recuperacao'],sets:[['projetil','esfera','feixe','onda'],['barreira','recuperacao'],['onda'],[],[]]},
    trajes:{base:{nome:'Casaco rúnico',impl:true},alternativos:[]},formas:{base:{}},transformacoes:[{id:'futura',nome:'Manifestação ampliada (etapas futuras)',impl:false}],
    descricao:'Estudiosa de runas antigas que aprendeu a tecer energia carmesim em selos e padrões instáveis. Elegante, imprevisível e perigosa quando provocada.',
    especialidades:['Selos e barreiras rúnicas','Energia carmesim instável','Combate à média distância'],
    categorias:['Energia rúnica','Selos e proteções','Telecinese rúnica','Ilusões e encantamentos','Constructos e invocações'],
    efeitos:'Estilhaços irregulares, rastros fluidos, selos girando e leve distorção do ar.',
    ui:{tema:'mira',catalogo:'Grimório',catalogoDe:'Grimório de Mira',cor:'#ff5a64',cor2:'#ffb08a',ring:{style:'selo',c1:'255,90,100',c2:'255,176,138',bg:'30,10,14'}}},
  nara:{id:'nara',name:'Nara Vellis',titulo:'Telepata Prismática',energy:'psiquica',animStyle:'psiquica',
    body:FEMALE_BODY({headR:4.2,torso:8.3,shoulder:3.9,thigh:8.6,shin:8.8,upperArm:5.8}),
    look:{skin:'#f2cdb4',skinShade:'#d4a68c',eyes:'#43b077',brows:'#8a3220',lashes:'#20121a',lips:'#c4606e',fingers:true,
      hair:{style:'flow',color:'#c93a1d',light:'#f2703a',dark:'#7e1f10',len:19,strands:9,wave:0.5,width:1.1,float:0.55,part:'middle'},
      outfit:{style:'psisuit',suit:'#2f2846',suitDark:'#211c33',line:'190,140,255',jacket:'#ece8f4',jacketDark:'#bdb6cc',trim:'#b48cff',armUpper:'#ece8f4',armLower:'#2f2846',glove:'#f4f1fa',gloveFingers:true,
        pants:'#2f2846',pantsDark:'#211c33',pantsLight:'#45395f',boots:'#ece8f4',bootsLight:'#ffffff',belt:'#b48cff',buckle:'#ffffff',shoes:'#ece8f4',soles:'#6a4fa0'},
      accessory:'psiLink',accColor:'#c89bff'},
    posture:{stance:2.3,armOut:0.7,shoulderRaise:-0.1,idleSway:1.2,lean:1.1},
    motion:{walkSpeed:120,runSpeed:225,accel:17,decel:18,strideWalk:6.0,strideRun:9.8,liftWalk:2.4,liftRun:5.0,armSwingWalk:3.4,armSwingRun:5.4,bob:1.15,backMul:0.78,strafeMul:0.92,turnHead:26,turnChest:14,turnHips:10},
    attributes:{hpMax:95,enMax:110,hpRegen:1.5,enRegen:18,resFisica:0.03,resMagica:0.05,resPsiquica:0.3,resMental:0.3,resCosmica:0.1,forca:0.95,velocidade:1.04,defesa:0,concentracao:0.5,precisao:0.95},
    animations:{idleGesture:{kind:'tempora',every:[5,8],dur:1.6},attack:'impulso',defend:'palma',dodge:'imagens',interact:'dedos',voo:{impl:false},conjurarEmMovimento:{impl:true,camada:'upper'}},
    abilities:{disponiveis:['projetil','esfera','barreira','feixe','onda','recuperacao'],sets:[['projetil','esfera','feixe','onda'],['barreira','recuperacao'],['onda'],[],[]]},
    trajes:{base:{nome:'Traje prismático',impl:true},alternativos:[]},formas:{base:{}},transformacoes:[{id:'futura',nome:'Forma ampliada (etapas futuras)',impl:false}],
    descricao:'Uma mente sensível a tudo ao redor. Lê emoções, move o que toca com o pensamento e transforma foco em força. Calma na superfície, imensa por dentro.',
    especialidades:['Ondas e barreiras psíquicas','Precisão e concentração','Controle à distância'],
    categorias:['Telecinese','Telepatia e leitura mental','Ondas mentais','Projeção astral','Forma ampliada'],
    efeitos:'Partículas luminosas, ondas concêntricas suaves e leves ondulações telecinéticas.',
    ui:{tema:'nara',catalogo:'Arquivo Psíquico',catalogoDe:'Arquivo Psíquico de Nara',cor:'#e889ff',cor2:'#8fd3ff',ring:{style:'psi',c1:'232,137,255',c2:'170,150,255',bg:'18,10,30'}}},
});
const PLAYABLE=['mira','nara'];
for(const id of PLAYABLE){const D=CHARACTER_DEFS[id];D.forms=D.formas;} // formas e trajes futuros trocam 'look' e 'motion' sem trocar sistemas

// 8E.1 Cabelo longo com física (cadeias de pontos com inércia, gravidade, vento do movimento e flutuação psíquica)
Character.prototype.headScreen=function(){const P=this.lastPose;if(P){const H=P.Hc;return{x:H.x,y:P.root.y+(H.y-P.root.y)*FS-H.z,hd:P.hd};}return{x:this.x,y:this.y-38,hd:{x:Math.cos(this.headYaw),y:Math.sin(this.headYaw)}};};
Character.prototype.updateHair=function(dt){const H=this.look.hair,hs=this.headScreen(),r=this.def.body.headR;
  if(!this.hairSim||this.hairSim.def!==this.def){const n=H.strands||7,m=5,S={def:this.def,n,m,seg:(H.len||22)/m,pts:[],t:0,float:0};for(let i=0;i<n;i++){const u=n>1?i/(n-1)-0.5:0,row=[];row.seg=S.seg*(1-Math.abs(u)*0.55)*(0.92+((i*7)%5)*0.04);for(let k=0;k<=m;k++)row.push({x:hs.x,y:hs.y+k*row.seg,px:hs.x,py:hs.y+k*row.seg});S.pts.push(row);}this.hairSim=S;}
  const S=this.hairSim,hd=hs.hd,ab=this.abilities,cast=ab&&((ab.runs&&ab.runs.some(r=>r.phase!=='recuperacao'))||(ab.tk&&ab.tk.psi&&ab.tk.grip.length>0)),fl=(H.float||0)*(cast?1:0.35);S.float=damp(S.float,fl,4,dt);S.t+=dt;
  const F=S.float,windX=-(this.vx+(this.kv?this.kv.x:0))*0.022,windY=-(this.vy+(this.kv?this.kv.y:0))*0.012,down=this.combat&&this.combat.down>0.3;
  for(let i=0;i<S.n;i++){const u=S.n>1?i/(S.n-1)-0.5:0,row=S.pts[i],ax=hs.x+u*2*r*0.9-hd.x*r*0.5,ay=hs.y-r*0.4+Math.abs(u)*r*0.55;row[0].x=ax;row[0].y=ay;row[0].px=ax;row[0].py=ay;
    for(let k=1;k<=S.m;k++){const p=row[k],vx=(p.x-p.px)*0.9,vy=(p.y-p.py)*0.9;p.px=p.x;p.py=p.y;
      const rx=ax+u*(k<2?k*1.15:2.3+(k-2)*0.45)*(1+F*1.8)+Math.sin(S.t*1.7+i*1.3+k*0.7)*F*k*0.35,ry=ay+k*row.seg*(down?0.45:1-F*0.3);
      p.x+=vx+(rx-p.x)*0.08+windX*k*0.05;p.y+=vy+(ry-p.y)*0.07+windY*k*0.03+0.04;}
    for(let it=0;it<2;it++)for(let k=1;k<=S.m;k++){const a=row[k-1],b=row[k],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-3,df=(d-row.seg)/d;b.x-=dx*df;b.y-=dy*df;}}};
function drawHairStrands(c,o){const a=o.a,S=a&&a.hairSim,H=o.L.hair;if(!S){c.fillStyle=H.color;ell(c,o.h.x-o.hd.x*1.4,o.h.y+o.r*1.2,o.r*1.3,o.r*1.8);c.fill();return;}
  const w0=o.r*0.62*(H.width||1),wv=H.wave||0,t=S.t,order=[...S.pts.keys()].sort((p,q)=>Math.abs(q/(S.n-1)-0.5)-Math.abs(p/(S.n-1)-0.5));
  for(const i of order){const row=S.pts[i],L=[],R=[],n=row.length;
    for(let k=0;k<n;k++){const p=row[k],q=row[Math.min(n-1,k+1)],pp=row[Math.max(0,k-1)],dx=q.x-pp.x,dy=q.y-pp.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=w0*(1-k/n*0.78),wav=Math.sin(k*1.5+i*0.9+t*1.2)*wv*0.9*(k/n);
      L.push([p.x+nx*(w+wav),p.y+ny*(w+wav)]);R.push([p.x-nx*(w-wav),p.y-ny*(w-wav)]);}
    c.fillStyle=Math.abs(i/(S.n-1)-0.5)>0.3?H.dark:H.color;c.beginPath();c.moveTo(L[0][0],L[0][1]);for(let k=1;k<n;k++){const m=[(L[k-1][0]+L[k][0])/2,(L[k-1][1]+L[k][1])/2];c.quadraticCurveTo(L[k-1][0],L[k-1][1],m[0],m[1]);}
    const tip=row[n-1];c.lineTo(tip.x,tip.y+1);for(let k=n-1;k>0;k--){const m=[(R[k-1][0]+R[k][0])/2,(R[k-1][1]+R[k][1])/2];c.quadraticCurveTo(R[k][0],R[k][1],m[0],m[1]);}c.lineTo(R[0][0],R[0][1]);c.closePath();c.fill();
    if(i%2===0){c.strokeStyle=H.light;c.globalAlpha=0.45;c.lineWidth=0.5;c.beginPath();c.moveTo(row[0].x,row[0].y);for(let k=1;k<n-1;k++)c.lineTo(row[k].x+Math.sin(k*1.5+i+t*1.2)*wv*0.5,row[k].y);c.stroke();c.globalAlpha=1;}}}
Object.assign(HairStyles,{
  flowUnder(c,o){drawHairStrands(c,o);},
  flow(c,o){const{h,hd,r,L,away}=o,H=L.hair;if(away)drawHairStrands(c,o);
    c.fillStyle=H.color;ell(c,h.x-hd.x*0.9,h.y-0.9,r+0.75,r+0.5);c.fill();c.fillStyle=H.dark;ell(c,h.x-hd.x*1.6,h.y+0.2,r*0.85,r*0.7);c.globalAlpha=away?0.5:0.0;c.fill();c.globalAlpha=1;
    c.strokeStyle=H.light;c.lineWidth=0.7;c.globalAlpha=0.7;c.beginPath();c.arc(h.x-hd.x*0.9-1,h.y-1.6,r*0.62,Math.PI*1.1,Math.PI*1.65);c.stroke();c.globalAlpha=1;},
  flowFront(c,o){const{h,hd,r,L}=o,H=L.hair,fx=h.x+hd.x*1.1,side=H.part==='side';c.fillStyle=H.color;
    c.beginPath();c.moveTo(fx-r*1.05,h.y+r*0.9);c.quadraticCurveTo(fx-r*1.15,h.y-r*0.6,fx-r*0.1+(side?r*0.35:0),h.y-r*0.95);c.quadraticCurveTo(fx+r*1.15,h.y-r*0.7,fx+r*1.05,h.y+r*0.95);
    c.quadraticCurveTo(fx+r*0.75,h.y-r*0.1,fx+(side?r*0.4:r*0.1),h.y-r*0.55);c.quadraticCurveTo(fx+(side?-r*0.3:-r*0.1),h.y-r*0.2,fx-r*0.72,h.y+r*0.1);c.quadraticCurveTo(fx-r*0.8,h.y+r*0.5,fx-r*1.05,h.y+r*0.9);c.fill();
    c.strokeStyle=H.light;c.lineWidth=0.5;c.globalAlpha=0.6;c.beginPath();c.moveTo(fx-r*0.5,h.y-r*0.7);c.quadraticCurveTo(fx+r*0.3,h.y-r*0.9,fx+r*0.8,h.y-r*0.3);c.stroke();c.globalAlpha=1;},
});
// 8E.2 Trajes próprios (silhuetas diferentes: casaco longo com caudas que balançam × traje justo com jaqueta curta e linhas luminosas)
Object.assign(OutfitStyles,{
  runecoat:{torso(c,o){const O=o.O,{Hp,S,C,cf,front,back,a}=o,hy=(Hp[0].y+Hp[1].y)/2,L=15.5,hm=o.hemX,sp=a?Math.min(1,Math.hypot(a.vx,a.vy)/200):0,flx=a?-a.vx*0.02:0,fly=a?-Math.abs(a.vy)*0.006+sp*1.5:0;
      const pan=(x0,x1,o0,o1,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x0,hy-1);c.lineTo(x1,hy-1);c.lineTo(x1+o1+hm*1.4+flx,hy+L-fly+Math.sin(o.t*3+x1)*0.3);c.quadraticCurveTo((x0+x1)/2+hm*1.2+flx,hy+L+1.2-fly,x0+o0+hm*1.4+flx,hy+L-fly);c.closePath();c.fill();
        c.strokeStyle=O.trim;c.lineWidth=0.6;c.beginPath();c.moveTo(x0+o0+hm*1.4+flx,hy+L-0.8-fly);c.quadraticCurveTo((x0+x1)/2+hm*1.2+flx,hy+L+0.4-fly,x1+o1+hm*1.4+flx,hy+L-0.8-fly);c.stroke();};
      const xl=Hp[0].x-1.8,xr=Hp[1].x+1.8,mid=(Hp[0].x+Hp[1].x)/2+cf.x*1.4;
      if(front>0.25){pan(xl,mid-0.9,-3,-0.6,O.coatDark);pan(mid+0.9,xr,0.6,3,O.coatDark);}else pan(xl,xr,-3,3,back>0.2?O.coat:O.coatDark);
      const t=torsoBase(c,o,O.coat);
      if(front>0.15){const w=0.9+front*1.3;c.fillStyle=O.top;c.beginPath();c.moveTo(t.fx-w-1.2,t.top+0.4);c.lineTo(t.fx+w+1.2,t.top+0.4);c.lineTo(t.fx+w*0.6,t.bot+1);c.lineTo(t.fx-w*0.6,t.bot+1);c.closePath();c.fill();
        c.strokeStyle=O.trim;c.lineWidth=0.55;c.beginPath();c.moveTo(t.fx-w-1.4,t.top);c.lineTo(t.fx-w*0.6-0.2,t.bot+1);c.moveTo(t.fx+w+1.4,t.top);c.lineTo(t.fx+w*0.6+0.2,t.bot+1);c.stroke();
        c.fillStyle=O.coatLight;c.beginPath();c.moveTo(t.fx-w-2.2,t.top-0.6);c.lineTo(t.fx-w-0.6,t.top+3.2);c.lineTo(t.fx-w-2.6,t.top+2.4);c.closePath();c.fill();c.beginPath();c.moveTo(t.fx+w+2.2,t.top-0.6);c.lineTo(t.fx+w+0.6,t.top+3.2);c.lineTo(t.fx+w+2.6,t.top+2.4);c.closePath();c.fill();}
      if(back>0.3){c.strokeStyle=O.trim;c.lineWidth=0.5;c.globalAlpha=0.7;c.beginPath();c.arc(C.x,t.top+5,1.6,0,TAU);c.moveTo(C.x,t.top+3.4);c.lineTo(C.x,t.top+6.6);c.stroke();c.globalAlpha=1;}
      beltLine(c,o,O.belt,1.3);if(front>0.3){c.fillStyle=O.buckle;c.fillRect(t.fx-0.9,t.bot+1.5,1.8,1.3);}}},
  psisuit:{torso(c,o){const O=o.O,{S,Hp,C,front,back}=o,t=torsoBase(c,o,O.suit),pulse=0.45+0.35*Math.sin(o.t*2.6);
      c.strokeStyle=`rgba(${O.line},${pulse})`;c.lineWidth=0.55;if(front>0.15){c.beginPath();c.moveTo(S[0].x+1,S[0].y+1.5);c.lineTo(t.fx,t.bot-0.5);c.lineTo(S[1].x-1,S[1].y+1.5);c.stroke();}
      if(back>0.2){c.beginPath();c.moveTo(C.x,t.top+1);c.lineTo(C.x,t.bot);c.stroke();}
      const jb=lerp(t.top,t.bot,0.55),jp=()=>{c.beginPath();c.moveTo(S[0].x-1.4,S[0].y-0.6);c.lineTo(S[1].x+1.4,S[1].y-0.6);c.lineTo(S[1].x+0.6,jb);
        if(front>0.2){c.lineTo(t.fx+1+front*0.6,jb-0.3);c.lineTo(t.fx+0.55,t.top+2.2);c.lineTo(t.fx-0.55,t.top+2.2);c.lineTo(t.fx-1-front*0.6,jb-0.3);}c.lineTo(S[0].x-0.6,jb);c.closePath();};
      jp();c.fillStyle=O.jacket;c.fill();c.save();jp();c.clip();c.fillStyle='rgba(40,30,70,.16)';c.fillRect(t.mx+0.6,t.top-2,14,jb-t.top+3);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(t.mx-8,t.top-1,2,jb-t.top+2);c.restore();
      jp();c.strokeStyle=O.trim;c.lineWidth=0.5;c.stroke();
      if(front>0.2){c.fillStyle=O.jacket;for(const sg of[-1,1]){c.beginPath();c.moveTo(t.fx+sg*0.7,t.top+0.6);c.lineTo(t.fx+sg*2.6,t.top-1.6);c.lineTo(t.fx+sg*2.9,t.top+0.8);c.closePath();c.fill();c.strokeStyle=O.trim;c.lineWidth=0.35;c.stroke();}}
      c.strokeStyle=`rgba(${O.line},${pulse+0.2})`;c.lineWidth=1.1;c.beginPath();c.moveTo(Hp[0].x,Hp[0].y+2.2);c.lineTo(Hp[1].x,Hp[1].y+2.2);c.stroke();}},
});
Object.assign(Accessories,{
  runePendant(c,o){},psiLink(c,o){const{h,hd,r}=o;if(o.away||Math.abs(hd.x)<0.25)return;const s=hd.x>0?-1:1,x=h.x+s*r*0.95-hd.x*0.5,y=h.y+0.6,a=0.6+0.3*Math.sin(performance.now()/300);c.fillStyle=`rgba(200,155,255,${a})`;c.beginPath();c.arc(x,y,0.8,0,TAU);c.fill();},
});
// Pingente rúnico (desenhado com o tronco quando visto de frente)
const _runeTorso=OutfitStyles.runecoat.torso;OutfitStyles.runecoat.torso=function(c,o){_runeTorso.call(this,c,o);if(o.front>0.3){const x=o.C.x+o.cf.x*1.4,y=o.shY+4.2,g=0.6+0.3*Math.sin(o.t*3);c.fillStyle=`rgba(255,80,90,${g})`;c.beginPath();c.moveTo(x,y-1.2);c.lineTo(x+0.9,y);c.lineTo(x,y+1.2);c.lineTo(x-0.9,y);c.closePath();c.fill();c.strokeStyle='rgba(201,135,74,.9)';c.lineWidth=0.3;c.stroke();}};

// 8E.3 Gestos e mãos: abertura dos dedos por animação; gestos de repouso próprios de cada personagem
Character.prototype.updateGesture=function(dt){const G=this.def.animations&&this.def.animations.idleGesture;if(!G)return;const busy=this.speed>8||this.anim.layers.upper||this.carrying||(this.combat&&!this.combat.alive);
  if(!this.gesture)this.gesture={t:0,next:lerp(G.every[0],G.every[1],Math.random()),on:false};const g=this.gesture;if(this.interactT>0)this.interactT-=dt;
  if(g.on){g.t+=dt;if(busy||g.t>=G.dur){g.on=false;g.t=0;g.next=lerp(G.every[0],G.every[1],Math.random());}
    else if(G.kind==='faisca'&&!g.fx&&g.t>G.dur*0.45&&this.fxHook){g.fx=true;const P=this.lastPose;if(P){const h=P.sockets.handR;this.fxHook('rGesture',h.x,h.y,h.z);}}}
  else if(!busy){g.next-=dt;if(g.next<=0){g.on=true;g.t=0;g.fx=false;}}else g.next=Math.max(g.next,1.2);};
Character.prototype.idleHand=function(i,S,C,cf,cr,shZ){if(this.interactT>0){const k=smooth01(clamp(1-Math.abs(this.interactT-0.22)/0.22,0,1));if(i>0)return this.def.animations&&this.def.animations.interact==='dedos'?V3(S.x+cf.x*(3+k*5),S.y+cf.y*(3+k*5),shZ-3+k*1.5):V3(S.x+cf.x*(2+k*6),S.y+cf.y*(2+k*6),shZ-5-k*4);return null;}
  const g=this.gesture,G=this.def.animations&&this.def.animations.idleGesture;if(!g||!g.on||!G)return null;const u=g.t/G.dur,k=smooth01(Math.min(1,u*3))*smooth01(Math.min(1,(1-u)*3));
  if(G.kind==='faisca'&&i>0)return V3(S.x+cf.x*(1+k*4)+cr.x*k*0.8,S.y+cf.y*(1+k*4)+cr.y*k*0.8,shZ-6+k*3.5);
  if(G.kind==='tempora'&&i<0){const H=this.def.body;return V3(lerp(S.x,C.x+cr.x*i*1.6+cf.x*1.2,k),lerp(S.y,C.y+cr.y*i*1.6+cf.y*1.2,k),lerp(shZ-8,shZ+H.neck+H.headR*0.9,k));}return null;};
Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper,n=U&&U.name,st=this.def.animStyle;if(this.interactT>0)return[0.3,0.9];if(!n){const g=this.gesture;return g&&g.on?[0.6,1]:[0.25,0.25];}
  if(n==='attack')return st==='psiquica'?[1,1]:st==='runica'?[0.85,0.85]:[0,0];if(n==='carry')return[0.5,0.5];if(n==='defend')return st==='psiquica'?[0.4,1]:[0.7,0.7];return[1,1];};

// 8E.4 Identidade energética: cada estilo muda cor, forma, movimento e comportamento dos efeitos (não apenas a cor)
const ENERGY_STYLES={
  teste:{label:'Energia de teste',proj:'energia',sphere:'esfera',orb:'orbCharge',burst:'sphereBurst',spark:'beamSpark',wave:'waveRing',waveExtra:'dust',heal:'heal',rise:'healRise',block:'block',col:'130,200,255',orbCol:'130,200,255',beam:'padrao',barrier:'padrao',dodge:null,flash:'255,255,255'},
  runica:{label:'Magia rúnica carmesim',proj:'energia_runica',sphere:'esfera_runica',orb:'rOrb',burst:'rBurst',spark:'rSpark',wave:'rWave',waveExtra:'rShards',heal:'rHeal',rise:'rRise',block:'rBlock',col:'255,70,80',orbCol:'255,70,85',beam:'caos',barrier:'selo',dodge:'nevoa',flash:'255,200,200'},
  psiquica:{label:'Energia psíquica',proj:'energia_psiquica',sphere:'esfera_psiquica',orb:'pOrb',burst:'pBurst',spark:'pSpark',wave:'pWave',waveExtra:'pMotes',heal:'pHeal',rise:'pRise',block:'pBlock',col:'235,120,230',orbCol:'240,130,235',beam:'psi',barrier:'bolha',dodge:'imagens',flash:'245,215,255'},
};
const RC=['255,80,90','255,150,120','255,215,205'],PC=['245,140,235','185,140,255','255,235,255'];
Object.assign(FX_PRESETS,{
  rMuzzle:{n:6,shape:'shard',spd:[40,130],up:[0,40],life:[0.12,0.26],size:[1,2.2],cols:RC,jitter:320,spin:12,drag:6,grav:0,ring:{r:7,life:0.2,col:'255,90,100',w:1.1,style:'sigil'},light:{r:24,life:0.12,col:'255,70,80',a:0.45}},
  rHit:{n:12,shape:'shard',spd:[50,170],up:[10,90],life:[0.15,0.35],size:[1,2.4],cols:RC,jitter:380,spin:14,drag:5,grav:220,ring:{r:14,life:0.3,col:'255,90,100',w:1.4,style:'sigil'},light:{r:34,life:0.16,col:'255,70,80',a:0.55}},
  rBurst:{n:22,shape:'shard',spd:[60,210],up:[20,120],life:[0.2,0.5],size:[1.2,2.8],cols:RC,jitter:420,spin:14,drag:4,grav:200,ring:{r:28,life:0.42,col:'255,90,100',w:2.2,style:'sigil'},light:{r:52,life:0.24,col:'255,60,70',a:0.6}},
  rSpark:{n:3,shape:'shard',spd:[40,140],up:[10,70],life:[0.1,0.22],size:[0.7,1.5],cols:RC,jitter:400,spin:16,drag:4,grav:320},
  rWave:{n:10,shape:'glyph',spd:[60,120],up:[5,30],life:[0.35,0.6],size:[2,3],cols:RC,spin:4,drag:3,grav:0,ring:{r:54,life:0.5,col:'255,90,100',w:2.6,style:'sigil'},light:{r:60,life:0.2,col:'255,70,80',a:0.35}},
  rShards:{n:14,shape:'shard',spd:[60,200],up:[10,60],life:[0.25,0.5],size:[1,2.2],cols:RC,jitter:300,spin:10,drag:3,grav:120},
  rHeal:{n:16,shape:'mote',spd:[20,60],up:[30,90],life:[0.4,0.8],size:[0.8,1.8],cols:['255,120,110','255,200,140','255,236,190'],glow:true,sway:30,drag:3,grav:-30,ring:{r:18,life:0.5,col:'255,120,110',w:1.4,style:'sigil'},light:{r:34,life:0.3,col:'255,120,100',a:0.45}},
  rRise:{n:1,shape:'shard',spd:[2,8],up:[30,60],life:[0.5,0.9],size:[0.8,1.6],cols:['255,140,120','255,210,160'],spin:6,drag:2,grav:-20,jitter:60},
  rOrb:{n:2,shape:'shard',spd:[8,30],up:[0,18],life:[0.15,0.3],size:[0.6,1.4],cols:RC,jitter:300,spin:12,drag:6,grav:-30},
  rBlock:{n:10,shape:'shard',spd:[60,170],up:[10,60],life:[0.15,0.3],size:[0.8,1.8],cols:RC,jitter:300,spin:14,drag:5,grav:150,ring:{r:12,life:0.25,col:'255,110,110',w:1.8,style:'sigil'},light:{r:28,life:0.14,col:'255,80,90',a:0.5}},
  rMist:{n:3,shape:'mote',spd:[5,25],up:[2,12],life:[0.35,0.6],size:[2.2,3.6],cols:['200,40,60','150,20,40'],glow:true,alpha:0.5,sway:20,drag:3,grav:-15,grow:5},
  rGesture:{n:5,shape:'shard',spd:[10,40],up:[5,25],life:[0.2,0.45],size:[0.6,1.3],cols:RC,jitter:250,spin:12,drag:4,grav:-20,ring:{r:5,life:0.3,col:'255,90,100',w:0.8,style:'sigil'}},
  pMuzzle:{n:5,shape:'mote',spd:[20,70],up:[0,25],life:[0.15,0.3],size:[0.8,1.8],cols:PC,glow:true,sway:40,drag:5,grav:0,ring:{r:9,life:0.3,col:'240,140,235',w:1,style:'ripple'},light:{r:24,life:0.14,col:'230,130,240',a:0.45}},
  pHit:{n:9,shape:'mote',spd:[25,90],up:[5,50],life:[0.25,0.5],size:[0.8,2],cols:PC,glow:true,sway:50,drag:4,grav:40,ring:{r:16,life:0.45,col:'240,150,240',w:1.2,style:'ripple'},light:{r:34,life:0.2,col:'220,130,255',a:0.55}},
  pBurst:{n:12,shape:'mote',spd:[30,120],up:[10,70],life:[0.3,0.6],size:[0.8,1.8],cols:PC,glow:true,sway:60,drag:3,grav:40,ring:{r:32,life:0.6,col:'240,150,240',w:1.8,style:'ripple'},light:{r:46,life:0.26,col:'210,130,255',a:0.38}},
  pSpark:{n:2,shape:'mote',spd:[20,70],up:[5,40],life:[0.15,0.3],size:[0.7,1.5],cols:PC,glow:true,sway:40,drag:4,grav:60},
  pWave:{n:0,spd:[0,0],up:[0,0],life:[0.1,0.1],size:[1,1],cols:PC,ring:{r:58,life:0.6,col:'240,150,240',w:2.2,style:'ripple'},light:{r:60,life:0.25,col:'220,140,255',a:0.35}},
  pMotes:{n:14,shape:'mote',spd:[20,70],up:[10,40],life:[0.4,0.8],size:[0.8,1.8],cols:PC,glow:true,sway:50,drag:2,grav:-10},
  pHeal:{n:16,shape:'mote',spd:[10,40],up:[30,80],life:[0.5,0.9],size:[0.8,1.8],cols:['255,200,250','230,180,255','255,255,255'],glow:true,sway:40,drag:3,grav:-30,ring:{r:18,life:0.6,col:'240,170,250',w:1.2,style:'ripple'},light:{r:34,life:0.3,col:'240,170,255',a:0.45}},
  pRise:{n:1,shape:'mote',spd:[2,8],up:[30,60],life:[0.6,1],size:[0.8,1.6],cols:['255,200,250','220,190,255'],glow:true,sway:30,drag:2,grav:-20},
  pOrb:{n:1,shape:'mote',spd:[4,16],up:[0,10],life:[0.2,0.4],size:[0.6,1.4],cols:PC,glow:true,sway:40,drag:5,grav:-20},
  pBlock:{n:8,shape:'mote',spd:[40,120],up:[10,50],life:[0.2,0.4],size:[0.8,1.6],cols:PC,glow:true,sway:30,drag:5,grav:100,ring:{r:13,life:0.35,col:'240,160,245',w:1.6,style:'ripple'},light:{r:28,life:0.14,col:'230,140,255',a:0.5}},
  pTrail:{n:0,spd:[0,0],up:[0,0],life:[0.1,0.1],size:[1,1],cols:PC,ring:{r:6,life:0.3,col:'240,150,240',w:0.8,style:'ripple'}},
});
// Runas decorativas originais: pequenos glifos de traços (sem alfabeto real)
const GLYPHS=[[[0,-1,0,1],[0,-0.4,0.6,-0.9]],[[-0.6,-1,0.6,1],[0.6,-1,-0.1,0.2]],[[0,-1,0,1],[-0.6,-0.2,0.6,-0.2],[-0.6,0.5,0,1]],[[-0.5,-1,0.5,0],[0.5,0,-0.5,1],[0,-1,0,1]],[[-0.6,1,0,-1],[0,-1,0.6,1],[-0.3,0.2,0.3,0.2]],[[0,-1,0,1],[0,0,0.6,-0.6],[0,0,-0.6,0.6]]];
function drawGlyph(c,x,y,s,rot,seed){const G=GLYPHS[Math.abs(seed|0)%GLYPHS.length],cs=Math.cos(rot),sn=Math.sin(rot);c.beginPath();for(const[a,b,d,e]of G){c.moveTo(x+(a*cs-b*sn)*s,y+(a*sn+b*cs)*s);c.lineTo(x+(d*cs-e*sn)*s,y+(d*sn+e*cs)*s);}c.stroke();}
// Partículas com forma (estilhaço, glifo, ponto luminoso), tremor, giro e balanço
const _burst0=FxSystem.prototype.burst;FxSystem.prototype.burst=function(name,x,y,z,o={}){const P=FX_PRESETS[name];if(!P)return;const n0=this.parts.length;_burst0.call(this,name,x,y,z,o);
  for(let i=n0;i<this.parts.length;i++){const p=this.parts[i];p.shape=P.shape||null;p.jit=P.jitter||0;p.spin=(P.spin||0)*(this.rng.next()-0.5)*2;p.rot=this.rng.next()*TAU;p.sway=P.sway||0;p.ph=this.rng.next()*TAU;p.seed=(this.rng.next()*100)|0;}
  if(P.ring&&P.ring.style){const r=this.rings[this.rings.length-1];r.style=P.ring.style;r.seed=(this.rng.next()*100)|0;}};
const _upd1=FxSystem.prototype.update;FxSystem.prototype.update=function(dt){for(const p of this.parts){if(p.jit){p.vx+=(this.rng.next()-0.5)*p.jit*dt*4;p.vy+=(this.rng.next()-0.5)*p.jit*dt*3;}if(p.spin)p.rot+=p.spin*dt;if(p.sway)p.x+=Math.sin(p.age*6+p.ph)*p.sway*dt;}_upd1.call(this,dt);};
FxSystem.prototype.draw=function(c,v){const vv=expand(v,60),now=performance.now()/1000;
  for(const d of this.dist||[]){if(!inRect(vv,d.x,d.y))continue;const u=d.age/d.dur,R=d.r*(0.3+0.7*smooth01(u));for(let k=0;k<3;k++){const rr=R*(1-k*0.12);c.strokeStyle=`rgba(255,255,255,${(1-u)*(0.16-k*0.04)})`;c.lineWidth=3-k;ell(c,d.x,d.y,rr,rr*0.6);c.stroke();c.strokeStyle=`rgba(0,0,0,${(1-u)*0.07})`;c.lineWidth=1;ell(c,d.x,d.y,rr+2,(rr+2)*0.6);c.stroke();}}
  for(const r of this.rings){if(!inRect(vv,r.x,r.y))continue;const u=r.age/r.dur,y=r.y-r.z;
    if(r.style==='ripple'){for(let k=0;k<3;k++){const uu=clamp(u*1.25-k*0.15,0,1);if(uu<=0)continue;const rad=r.r*smooth01(uu);c.strokeStyle=`rgba(${r.col},${(1-uu)*(0.85-k*0.2)})`;c.lineWidth=r.w*(1-uu*0.5);ell(c,r.x,y,rad,rad*0.6);c.stroke();}continue;}
    const rad=r.r*(0.25+0.75*smooth01(u));c.strokeStyle=`rgba(${r.col},${(1-u)*0.8})`;c.lineWidth=r.w*(1-u*0.6);ell(c,r.x,y,rad,rad*0.6);c.stroke();
    if(r.style==='sigil'){c.lineWidth=Math.max(0.5,r.w*0.5);ell(c,r.x,y,rad*0.72,rad*0.72*0.6);c.stroke();const n=Math.max(6,Math.round(rad/2.2)),rot=u*1.6+(r.seed||0);
      for(let k=0;k<n;k++){const a=k/n*TAU+rot,cx=r.x+Math.cos(a)*rad*0.86,cy=y+Math.sin(a)*rad*0.86*0.6;if(k%3===0){c.lineWidth=0.5;drawGlyph(c,cx,cy,Math.max(0.8,rad*0.07),a,k+(r.seed||0));}else{c.beginPath();c.moveTo(r.x+Math.cos(a)*rad*0.78,y+Math.sin(a)*rad*0.78*0.6);c.lineTo(r.x+Math.cos(a)*rad*0.94,y+Math.sin(a)*rad*0.94*0.6);c.stroke();}}}}
  for(const p of this.parts){if(p.glow||p.shape||!inRect(vv,p.x,p.y))continue;const a=p.alpha*(1-p.age/p.dur);c.fillStyle=`rgba(${p.col},${a})`;c.fillRect(p.x-p.size/2,p.y-p.z-p.size/2,p.size,p.size);}
  c.save();c.globalCompositeOperation='lighter';
  for(const l of this.lights){if(!inRect(vv,l.x,l.y))continue;const u=1-l.age/l.dur;c.globalAlpha=l.a*u;c.drawImage(glowSprite(l.col),l.x-l.r,l.y-l.z-l.r*0.8,l.r*2,l.r*1.6);}
  for(const p of this.parts){if(!inRect(vv,p.x,p.y))continue;const u=1-p.age/p.dur,x=p.x,y=p.y-p.z;
    if(p.shape==='shard'){c.globalAlpha=u;c.fillStyle=`rgba(${p.col},1)`;const s=p.size*1.4,cs=Math.cos(p.rot),sn=Math.sin(p.rot);c.beginPath();c.moveTo(x+cs*s,y+sn*s);c.lineTo(x-sn*s*0.45,y+cs*s*0.45);c.lineTo(x-cs*s*0.7,y-sn*s*0.7);c.closePath();c.fill();}
    else if(p.shape==='glyph'){c.globalAlpha=u;c.strokeStyle=`rgba(${p.col},1)`;c.lineWidth=0.6;drawGlyph(c,x,y,p.size,p.rot,p.seed);}
    else if(p.glow||p.shape==='mote'){const s=p.size*3;c.globalAlpha=u*(p.alpha??1);c.drawImage(glowSprite(p.col),x-s,y-s,s*2,s*2);}}
  c.restore();};
// Projéteis com identidade: rúnico (núcleo com glifo girando, rastro irregular) × psíquico (esfera lisa que deixa ondas)
Object.assign(PROJECTILE_TYPES,{
  energia_runica:Object.assign({},PROJECTILE_TYPES.energia,{label:'Projétil rúnico (experimental)',col:'255,70,80',core:'#ffe3dc',style:'rune',fx:{muzzle:'rMuzzle',hit:'rHit'},speed:420}),
  energia_psiquica:Object.assign({},PROJECTILE_TYPES.energia,{label:'Projétil psíquico (experimental)',col:'240,120,230',core:'#fff0ff',style:'psi',fx:{muzzle:'pMuzzle',hit:'pHit'},speed:450}),
  esfera_runica:Object.assign({},PROJECTILE_TYPES.esfera,{label:'Esfera rúnica',col:'255,70,85',core:'#ffe3dc',style:'rune',fx:{muzzle:'rMuzzle',hit:'rBurst'}}),
  esfera_psiquica:Object.assign({},PROJECTILE_TYPES.esfera,{label:'Esfera psíquica',col:'240,130,235',core:'#fff0ff',style:'psi',fx:{muzzle:'pMuzzle',hit:'pBurst'}}),
});
const _pupd=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){_pupd.call(this,dt);const fx=this.cs.fx;for(const p of this.list){if(p.def.style!=='psi')continue;p.rt=(p.rt||0)+dt;if(p.rt>0.055){p.rt=0;fx.burst('pTrail',p.x,p.y,p.z,{scale:p.radius/2.6});}}};
ProjectileSystem.prototype.draw=function(c,v){const vv=expand(v,30),t=performance.now()/1000;
  for(const p of this.list){if(!inRect(vv,p.x,p.y))continue;c.fillStyle='rgba(0,0,0,.18)';ell(c,p.x,p.y,p.radius*1.1,p.radius*0.55);c.fill();}
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const p of this.list){if(!inRect(vv,p.x,p.y))continue;const D=p.def,T=p.trail,st=D.style;
    for(let i=2;i<T.length;i+=2){const k=i/T.length,j=st==='rune'?Math.sin(i*2.3+t*40)*p.radius*0.6*k:0;c.strokeStyle=`rgba(${D.col},${k*(st==='psi'?0.35:0.55)})`;c.lineWidth=p.radius*(st==='psi'?2.2:1.5)*k;c.beginPath();c.moveTo(T[i-2]-p.dy*j,T[i-1]-p.z+p.dx*j);c.lineTo(T[i]+p.dy*j,T[i+1]-p.z-p.dx*j);c.stroke();}
    const s=p.radius*4.2;c.globalAlpha=0.5;c.drawImage(glowSprite(D.col),p.x-s,p.y-p.z-s,s*2,s*2);c.globalAlpha=1;}
  c.restore();
  for(const p of this.list){if(!inRect(vv,p.x,p.y))continue;const D=p.def,y=p.y-p.z;c.fillStyle=`rgb(${D.col})`;c.beginPath();c.arc(p.x,y,p.radius,0,TAU);c.fill();c.fillStyle=D.core;c.beginPath();c.arc(p.x-p.radius*0.15,y-p.radius*0.15,p.radius*0.5,0,TAU);c.fill();
    if(D.style==='rune'){c.strokeStyle='rgba(255,230,220,.9)';c.lineWidth=0.45;drawGlyph(c,p.x,y,p.radius*1.5,t*8+p.x*0.01,(p.x|0)%6);c.strokeStyle=`rgba(${D.col},.8)`;c.beginPath();c.arc(p.x,y,p.radius*1.7,t*6,t*6+2.2);c.stroke();}
    else if(D.style==='psi'){const k=fract(t*3);c.strokeStyle=`rgba(255,220,255,${(1-k)*0.8})`;c.lineWidth=0.5;c.beginPath();c.arc(p.x,y,p.radius*(1.2+k*1.4),0,TAU);c.stroke();}}};
// Estilo de energia do dono das habilidades
AbilityManager.prototype.style=function(){return ENERGY_STYLES[this.o.def&&this.o.def.energy]||ENERGY_STYLES.teste;};
// 8E.5 Desenho das habilidades por estilo: feixe (caótico × liso com ondas), barreira (selo × bolha), orbe de carga, preparo
const _abDraw=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){const M=g.abilities,save=[];
  // feixes, barreiras e orbes não padronizados são desenhados aqui; o restante segue o desenho base
  if(M){const S=M.style();for(const r of M.runs){if(r.beam&&S.beam!=='padrao'){save.push([r,'beam',r.beam]);r.beam=null;this.beam(c,r,save[save.length-1][2],S,t);}}}
  const shs=g.combat.shields.filter(sh=>sh.style&&sh.style!=='padrao');for(const sh of shs){g.combat.shields.splice(g.combat.shields.indexOf(sh),1);}
  const chargeRuns=M?M.runs.filter(r=>r.phase==='carregamento'&&M.style().orbCol!=='130,200,255'):[];for(const r of chargeRuns){r._ph=r.phase;r.phase='__';}
  _abDraw.call(this,c,g,v,cam,t);
  for(const r of chargeRuns){r.phase=r._ph;this.orb(c,M,r,M.style(),t,cam);}
  for(const sh of shs){g.combat.shields.push(sh);this.shield(c,sh,t,cam);}
  for(const[r,k,b]of save)r.beam=b;};
AbilityFx.beam=function(c,r,B,S,t){const z=B.z,dx=B.x1-B.x0,dy=B.y1-B.y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  if(S.beam==='caos'){for(const[ph,col,w,a]of[[0,'255,60,70',4.5,0.35],[2.1,'255,120,100',2,0.7],[4.2,'255,220,210',0.9,0.95]]){c.strokeStyle=`rgba(${col},${a})`;c.lineWidth=w;c.beginPath();
      for(let k=0;k<=14;k++){const u=k/14,amp=(k===0||k===14)?0:(1.6+Math.sin(t*23+k)*0.8)*Math.sin(u*Math.PI),o=Math.sin(u*9+t*18+ph)*amp+(Math.random()-0.5)*0.9*amp,x=B.x0+dx*u+nx*o,y=B.y0+dy*u-z+ny*o;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    c.globalAlpha=0.7;c.drawImage(glowSprite('255,70,80'),B.x1-9,B.y1-z-9,18,18);}
  else{for(const[col,w,a]of[['230,120,240',6,0.2],['245,170,250',2.8,0.5],['255,245,255',1.1,0.95]]){c.strokeStyle=`rgba(${col},${a})`;c.lineWidth=w;c.beginPath();c.moveTo(B.x0,B.y0-z);c.lineTo(B.x1,B.y1-z);c.stroke();}
    for(let k=0;k<5;k++){const u=(fract(t*1.6+k/5)),x=B.x0+dx*u,y=B.y0+dy*u-z,s=2+u*2.2;c.strokeStyle=`rgba(250,190,255,${0.7*(1-u)})`;c.lineWidth=0.7;c.beginPath();c.ellipse(x,y,s*0.5,s,Math.atan2(dy,dx),0,TAU);c.stroke();}
    c.globalAlpha=0.7;c.drawImage(glowSprite('240,140,240'),B.x1-9,B.y1-z-9,18,18);}
  c.restore();};
AbilityFx.orb=function(c,M,r,S,t,cam){const o=M.o,h=handPoint(o),Sc=M.scaled(r.def,r.charge),rad=Sc.raio*(0.9+0.1*Math.sin(t*20)),sy=h.sy??h.y-h.z,lw=1/cam.zoom;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.55;const s=rad*4;c.drawImage(glowSprite(S.orbCol),h.x-s,sy-s,s*2,s*2);c.restore();c.fillStyle=`rgb(${S.orbCol})`;c.beginPath();c.arc(h.x,sy,rad,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(h.x-rad*0.2,sy-rad*0.2,rad*0.45,0,TAU);c.fill();
  if(S.beam==='caos'){c.strokeStyle='rgba(255,200,190,.85)';c.lineWidth=0.5;for(let k=0;k<3;k++){const a=t*5+k*TAU/3;drawGlyph(c,h.x+Math.cos(a)*rad*1.8,sy+Math.sin(a)*rad*1.2,rad*0.45,a,k);}}
  else for(let k=0;k<2;k++){const u=fract(t*1.8+k/2);c.strokeStyle=`rgba(255,210,255,${0.8*(1-u)})`;c.lineWidth=0.6;c.beginPath();c.arc(h.x,sy,rad*(1.3+u*1.8),0,TAU);c.stroke();}
  const a=M.aim();c.setLineDash([3*lw,4*lw]);c.strokeStyle=`rgba(${S.orbCol},${0.25+0.35*r.charge})`;c.lineWidth=lw;c.beginPath();c.moveTo(o.x,o.y-12);c.lineTo(o.x+Math.cos(a)*Sc.alcance,o.y-12+Math.sin(a)*Sc.alcance);c.stroke();c.setLineDash([]);
  if(Sc.area>4){const ex=o.x+Math.cos(a)*Sc.alcance,ey=o.y+Math.sin(a)*Sc.alcance;c.strokeStyle=`rgba(${S.orbCol},.3)`;ell(c,ex,ey,Sc.area,Sc.area*0.6);c.stroke();}};
AbilityFx.shield=function(c,sh,t,cam){const o=sh.o,R=sh.r,f=sh.flash||0,lw=1/cam.zoom,pulse=0.5+0.5*Math.sin(t*3);
  if(sh.style==='selo'){c.save();c.translate(o.x,o.y);c.strokeStyle=`rgba(255,90,100,${0.5+f*0.4})`;c.lineWidth=lw*1.3;ell(c,0,0,R,R*0.6);c.stroke();ell(c,0,0,R*0.78,R*0.78*0.6);c.stroke();
      c.lineWidth=lw;c.beginPath();for(let k=0;k<6;k++){const a=t*0.6+k*TAU/6,a2=a+TAU/3;c.moveTo(Math.cos(a)*R*0.78,Math.sin(a)*R*0.47);c.lineTo(Math.cos(a2)*R*0.78,Math.sin(a2)*R*0.47);}c.stroke();
      c.lineWidth=0.5;for(let k=0;k<8;k++){const a=-t*0.8+k*TAU/8;drawGlyph(c,Math.cos(a)*R*0.9,Math.sin(a)*R*0.54,1.1,a,k);}c.restore();
    c.fillStyle=`rgba(255,60,70,${0.05+f*0.12})`;c.beginPath();c.ellipse(o.x,o.y-R*0.55,R,R*1.05,0,0,TAU);c.fill();c.strokeStyle=`rgba(255,110,110,${0.3+pulse*0.15+f*0.4})`;c.lineWidth=lw*1.1;c.stroke();
    for(let k=0;k<3;k++){const a=t*1.4+k*TAU/3,x=o.x+Math.cos(a)*R*0.95,y=o.y-R*0.55+Math.sin(a)*R*0.9;c.strokeStyle=`rgba(255,180,170,${0.6+f*0.4})`;c.lineWidth=0.5;drawGlyph(c,x,y,1.2,a,k+2);}}
  else{c.fillStyle=`rgba(230,140,250,${0.07+f*0.12})`;c.beginPath();c.ellipse(o.x,o.y-R*0.55,R,R*1.05,0,0,TAU);c.fill();c.strokeStyle=`rgba(250,190,255,${0.35+pulse*0.2+f*0.4})`;c.lineWidth=lw*1.2;c.stroke();
    for(let k=0;k<3;k++){const u=fract(t*0.5+k/3),yy=o.y-R*0.55+R*1.05*(u*2-1)*0.85,hw=R*Math.sqrt(Math.max(0,1-((u*2-1)*0.85)**2));c.strokeStyle=`rgba(255,220,255,${0.35*Math.sin(u*Math.PI)+f*0.3})`;c.lineWidth=lw;c.beginPath();c.ellipse(o.x,yy,hw,hw*0.22,0,0,TAU);c.stroke();}
    const u=fract(t*0.9);c.strokeStyle=`rgba(240,160,250,${0.5*(1-u)})`;ell(c,o.x,o.y,R*(1+u*0.5),R*(1+u*0.5)*0.6);c.stroke();}};
// 8E.6 Círculo de habilidades personalizado: selo arcano (rúnico) × ondas mentais (psíquico); recolhível
const RING_THEMES={neutro:{style:'neutro',c1:'255,170,190',c2:'255,200,215',bg:'24,12,28'}};
function ringTheme(M){return(M.o.def&&M.o.def.ui&&M.o.def.ui.ring)||RING_THEMES.neutro;}
function drawRingDecor(c,T,R,inner,outer,t){const c1=T.c1,c2=T.c2;
  if(T.style==='selo'){c.save();c.rotate(t*0.07);c.strokeStyle=`rgba(${c1},.55)`;c.lineWidth=0.7;for(let k=0;k<16;k++){const a=k/16*TAU;drawGlyph(c,Math.cos(a)*R*0.935,Math.sin(a)*R*0.935,R*0.03,a+Math.PI/2,k);}c.restore();
    c.save();c.rotate(-t*0.05);c.strokeStyle=`rgba(${c1},.28)`;c.lineWidth=0.8;c.beginPath();for(let k=0;k<6;k++){const a=k*TAU/6,a2=a+TAU/3;c.moveTo(Math.cos(a)*inner*0.86,Math.sin(a)*inner*0.86);c.lineTo(Math.cos(a2)*inner*0.86,Math.sin(a2)*inner*0.86);}c.stroke();c.restore();
    const g=0.35+0.25*Math.sin(t*2.2);c.strokeStyle=`rgba(${c1},${g})`;c.lineWidth=1.4;c.beginPath();c.arc(0,0,R*0.985,0,TAU);c.stroke();}
  else if(T.style==='psi'){for(let k=0;k<3;k++){const rr=R*(0.92+k*0.025);c.strokeStyle=`rgba(${k%2?c2:c1},${0.22+k*0.05})`;c.lineWidth=0.7;c.beginPath();for(let s=0;s<=72;s++){const a=s/72*TAU,w=Math.sin(a*6+t*(2+k)+k)*R*0.012;const x=Math.cos(a)*(rr+w),y=Math.sin(a)*(rr+w);s?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    for(let k=0;k<2;k++){const u=fract(t*0.45+k/2),rr=lerp(inner*0.8,R*0.99,u);c.strokeStyle=`rgba(${c1},${0.4*(1-u)})`;c.lineWidth=1;c.beginPath();c.arc(0,0,rr,0,TAU);c.stroke();}
    c.save();c.rotate(t*0.1);c.strokeStyle=`rgba(${c2},.3)`;c.lineWidth=0.7;c.beginPath();for(let k=0;k<=6;k++){const a=k*TAU/6;const x=Math.cos(a)*inner*0.86,y=Math.sin(a)*inner*0.86;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
      c.fillStyle=`rgba(${c1},.8)`;for(let k=0;k<6;k++){const a=k*TAU/6;c.beginPath();c.arc(Math.cos(a)*inner*0.86,Math.sin(a)*inner*0.86,1.2,0,TAU);c.fill();}c.restore();}
  else{c.save();c.rotate(t*0.08);for(let k=0;k<40;k++){const a=k/40*TAU,l=k%5===0?R*0.05:R*0.022;c.strokeStyle=`rgba(${c1},${k%5===0?0.55:0.28})`;c.beginPath();c.moveTo(Math.cos(a)*(R*0.97-l),Math.sin(a)*(R*0.97-l));c.lineTo(Math.cos(a)*R*0.97,Math.sin(a)*R*0.97);c.stroke();}c.restore();}}
function drawRuneRing(c,M,cx,cy,R,t,o={}){const T=ringTheme(M),n=10,inner=R*0.52,outer=R*0.9,sel=o.hover??M.sel,slots=M.set.slots,step=TAU/n,a0=-Math.PI/2-step/2,c1=T.c1;
  c.save();c.translate(cx,cy);const bg=c.createRadialGradient(0,0,R*0.2,0,0,R);bg.addColorStop(0,`rgba(${T.bg},.8)`);bg.addColorStop(0.75,`rgba(${T.bg},.62)`);bg.addColorStop(1,`rgba(${T.bg},0)`);c.fillStyle=bg;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();
  if(o.mini){const id=slots[sel],I=M.slotInfo(id);c.strokeStyle=`rgba(${c1},.5)`;c.lineWidth=1;c.beginPath();c.arc(0,0,R*0.92,0,TAU);c.stroke();
    for(let i=0;i<n;i++){const s0=a0+i*step+0.06,s1=s0+step-0.12,I2=M.slotInfo(slots[i]);c.strokeStyle=i===sel?`rgba(${c1},1)`:I2?(I2.available?'rgba(255,255,255,.45)':'rgba(255,90,118,.5)'):'rgba(255,255,255,.12)';c.lineWidth=i===sel?3:2;c.beginPath();c.arc(0,0,R*0.82,s0,s1);c.stroke();}
    if(I){const sz=R*0.95;c.globalAlpha=I.available?1:0.5;c.drawImage(abilityIcon(id,64),-sz/2,-sz/2,sz,sz);c.globalAlpha=1;if(I.cd>0){c.strokeStyle='rgba(6,4,10,.8)';c.lineWidth=4;c.beginPath();c.arc(0,0,R*0.66,-Math.PI/2,-Math.PI/2+TAU*I.cdFrac);c.stroke();}}
    c.fillStyle=`rgba(${T.c2},.95)`;c.font='600 9px "Segoe UI",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(`${(sel+1)%10} · ${M.set.nome}`,0,R+9);c.restore();return;}
  c.strokeStyle=`rgba(${c1},.35)`;c.lineWidth=1;c.beginPath();c.arc(0,0,R*0.97,0,TAU);c.stroke();c.beginPath();c.arc(0,0,outer+2,0,TAU);c.stroke();drawRingDecor(c,T,R,inner,outer,t);
  for(let i=0;i<n;i++){const id=slots[i],I=M.slotInfo(id),s0=a0+i*step+0.025,s1=s0+step-0.05,mid=(s0+s1)/2,isSel=i===sel;
    c.beginPath();c.arc(0,0,outer,s0,s1);c.arc(0,0,inner,s1,s0,true);c.closePath();c.fillStyle=isSel?`rgba(${c1},.3)`:I&&I.active?'rgba(120,240,210,.2)':'rgba(255,255,255,.05)';c.fill();
    c.strokeStyle=isSel?`rgba(${T.c2},${0.7+0.3*Math.sin(t*4)})`:'rgba(255,255,255,.12)';c.lineWidth=isSel?1.6:1;c.stroke();
    if(I){c.strokeStyle=ABILITY_CATEGORIES[I.D.categoria].color;c.globalAlpha=0.85;c.lineWidth=2.2;c.beginPath();c.arc(0,0,outer+4,s0+0.06,s1-0.06);c.stroke();c.globalAlpha=1;
      const ir=(inner+outer)/2,sz=(outer-inner)*0.62;c.globalAlpha=I.available?1:0.42;c.drawImage(abilityIcon(id,64),Math.cos(mid)*ir-sz/2,Math.sin(mid)*ir-sz/2,sz,sz);c.globalAlpha=1;
      if(I.cd>0){c.beginPath();c.moveTo(Math.cos(s0)*inner,Math.sin(s0)*inner);c.arc(0,0,outer,s0,s0+(s1-s0)*I.cdFrac);c.arc(0,0,inner,s0+(s1-s0)*I.cdFrac,s0,true);c.closePath();c.fillStyle='rgba(6,4,10,.6)';c.fill();}
      if(I.noEnergy&&!I.active){c.beginPath();c.arc(0,0,inner+2,s0+0.05,s1-0.05);c.strokeStyle='rgba(255,90,118,.9)';c.lineWidth=2;c.stroke();}}
    const kr=outer-5;c.fillStyle=isSel?'#ffd27a':'rgba(239,237,245,.6)';c.font=`600 ${Math.max(8,R*0.075)}px "Segoe UI",system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(String((i+1)%10),Math.cos(s0+0.13)*kr,Math.sin(s0+0.13)*kr);}
  const id=slots[sel],I=M.slotInfo(id);c.beginPath();c.arc(0,0,inner*0.78,0,TAU);c.fillStyle=`rgba(${T.bg},.9)`;c.fill();c.strokeStyle=`rgba(${c1},.45)`;c.lineWidth=1;c.stroke();
  const run=M.runs.find(r=>r.phase==='carregamento');if(run){c.strokeStyle=`rgba(${T.c2},.95)`;c.lineWidth=3;c.beginPath();c.arc(0,0,inner*0.78,-Math.PI/2,-Math.PI/2+TAU*run.charge);c.stroke();}
  if(I){const sz=inner*0.8;c.drawImage(abilityIcon(id,64),-sz/2,-sz*0.72,sz,sz);c.fillStyle='#efedf5';c.font=`600 ${Math.max(8,R*0.072)}px "Segoe UI",system-ui,sans-serif`;c.fillText(I.D.nome.split(' ')[0],0,inner*0.36);
    c.fillStyle=I.noEnergy?'#ff8a9e':'rgba(239,237,245,.6)';c.font=`${Math.max(7,R*0.062)}px "Segoe UI",system-ui,sans-serif`;c.fillText(I.cost?`${I.cost} EN`:'sem custo',0,inner*0.56);}
  else{c.fillStyle='rgba(239,237,245,.45)';c.font=`${Math.max(8,R*0.07)}px "Segoe UI",system-ui,sans-serif`;c.fillText('vazio',0,0);}
  c.fillStyle=`rgba(${T.c2},.9)`;c.font=`600 ${Math.max(8,R*0.07)}px "Segoe UI",system-ui,sans-serif`;c.fillText(`${M.set.nome} · ${M.setIdx>=10?'Alt+Shift+'+(M.setIdx-9):'Alt+'+((M.setIdx+1)%10)}`,0,R+9);c.restore();}

// 8E.7 Esquiva com identidade (névoa carmesim × imagens residuais) e efeitos de golpe/defesa por estilo
const _dodge0=Combatant.prototype.startDodge;Combatant.prototype.startDodge=function(ang,D){_dodge0.call(this,ang,D);const o=this.o,S=ENERGY_STYLES[o.def&&o.def.energy];if(S&&S.dodge){this.dodgeFx=S.dodge;this.dodgeAcc=0;}else this.dodgeFx=null;};
const _cupd=Combatant.prototype.update;Combatant.prototype.update=function(dt){_cupd.call(this,dt);const o=this.o,A=this.action;
  if(A&&A.kind==='dodge'&&this.dodgeFx){this.dodgeAcc+=dt;if(this.dodgeAcc>0.035){this.dodgeAcc=0;if(this.dodgeFx==='nevoa')this.g.combat.fx.burst('rMist',o.x,o.y,8);else if(o.lastPose){(o.ghosts||(o.ghosts=[])).push({pose:o.lastPose,a:0.55,x:o.x,y:o.y});if(o.ghosts.length>6)o.ghosts.shift();}}}
  if(o.ghosts){for(const g of o.ghosts)g.a-=dt*1.8;o.ghosts=o.ghosts.filter(g=>g.a>0);if(!o.ghosts.length)o.ghosts=null;}
  if(A&&A.kind==='melee'&&A.phase==='active'&&!A.fxDone&&o.def&&o.def.energy&&o.lastPose){A.fxDone=true;const h=o.lastPose.sockets.handR,S=ENERGY_STYLES[o.def.energy],k=A.def.combo===3?1.3:0.7;
    this.g.combat.fx.burst(S.energy==='psiquica'||o.def.energy==='psiquica'?'pBlock':'rGesture',h.x+Math.cos(A.aim)*4,h.y+Math.sin(A.aim)*4,h.z,{scale:k});}};
const _flashHit=DamageSystem.prototype.toActor;DamageSystem.prototype.toActor=function(t,h){const S=t.def&&ENERGY_STYLES[t.def.energy];const rec=_flashHit.call(this,t,h);
  if(rec&&S&&rec.blocked){const hx=t.x,hy=t.y;this.cs.fx.burst(S.block,hx,hy,14,{scale:0.8});}if(rec&&S&&!rec.blocked&&rec.final>0&&t.combat)t.combat.flashCol=S.flash;return rec;};
// Imagens residuais da esquiva psíquica (silhuetas tingidas)
const _cdraw=Character.prototype.draw;Character.prototype.draw=function(c,t,alpha){if(this.ghosts){for(const g of this.ghosts){const S=4,W=84,H=72,cv=FLASH_CV||(FLASH_CV=makeCanvas(W*S,H*S)),fc=cv.getContext('2d');
    fc.setTransform(1,0,0,1,0,0);fc.globalCompositeOperation='source-over';fc.clearRect(0,0,cv.width,cv.height);fc.setTransform(S,0,0,S,(W/2-g.x)*S,(H-14-g.y)*S);CharacterRenderer.draw(fc,this,g.pose,t);
    fc.setTransform(1,0,0,1,0,0);fc.globalCompositeOperation='source-atop';fc.fillStyle='rgba(230,140,255,.85)';fc.fillRect(0,0,cv.width,cv.height);fc.globalCompositeOperation='source-over';
    c.globalAlpha=g.a*0.6;c.drawImage(cv,g.x-W/2,g.y-H+14,W,H);c.globalAlpha=1;}}_cdraw.call(this,c,t,alpha);};

// 8E.8 Prévia animada (seleção) e retrato (interface): reaproveitam o mesmo personagem, renderizador e animações
const STUB_WORLD={width:1e5,height:1e5,collideCircle:()=>[],blocked:()=>false,physics:null};
class CharacterPreview{
  constructor(canvas,id){this.cv=canvas;this.c=canvas.getContext('2d');this.id=id;const D=CHARACTER_DEFS[id];this.ch=new Character(D,5000,5000);this.fx=new FxSystem();this.ch.fxHook=(n,x,y,z)=>this.fx.burst(n,x,y,z,{scale:0.8});
    this.dir=Math.PI/2;this.t=0;this.next=2.2;this.ch.controller={intent:()=>({mx:0,my:0,run:false,aim:this.dir})};this.ch.headYaw=this.ch.chestYaw=this.ch.hipYaw=this.dir;this.amb=0;
    canvas.addEventListener('click',()=>{this.dir+=Math.PI/4;this.next=4;});}
  frame(dt){const ch=this.ch,S=ENERGY_STYLES[ch.def.energy];this.t+=dt;this.next-=dt;if(this.next<=0){this.dir+=Math.PI/4;this.next=2.2;}
    for(let k=0;k<2;k++){ch.update(dt/2,STUB_WORLD);if(ch.updateHair)ch.updateHair(dt/2);ch.updateGesture(dt/2);}this.amb+=dt;
    if(this.amb>0.12&&ch.lastPose){this.amb=0;const h=ch.lastPose.sockets[Math.random()<0.5?'handL':'handR'];this.fx.burst(S.rise,h.x+(Math.random()-0.5)*3,h.y,h.z,{scale:0.7});}
    if(Math.random()<dt*0.5)this.fx.burst(S.wave==='rWave'?'rGesture':'pTrail',ch.x+(Math.random()-0.5)*20,ch.y+(Math.random()-0.5)*8,1,{scale:S.wave==='rWave'?1.4:2.4});
    this.fx.update(dt);const c=this.c,W=this.cv.width,H=this.cv.height,s=H/62;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
    const g=c.createRadialGradient(W/2,H*0.86,4,W/2,H*0.86,W*0.45);g.addColorStop(0,`rgba(${S.col},.28)`);g.addColorStop(1,`rgba(${S.col},0)`);c.fillStyle=g;c.fillRect(0,0,W,H);
    c.setTransform(s,0,0,s,W/2-ch.x*s,H*0.86-ch.y*s);c.fillStyle='rgba(0,0,0,.35)';ell(c,ch.x,ch.y+0.5,9,3.6);c.fill();this.fx.draw(c,{x:ch.x-60,y:ch.y-80,w:120,h:120});ch.draw(c,this.t,1);}
}
function renderPortrait(id,size=88){const cv=makeCanvas(size,size),c=cv.getContext('2d'),D=CHARACTER_DEFS[id],ch=new Character(D,5000,5000);ch.controller={intent:()=>({mx:0,my:0,run:false,aim:Math.PI/2*1.08})};
  for(let i=0;i<90;i++){ch.update(1/60,STUB_WORLD);ch.updateHair(1/60);ch.computePose(1,i/60);}const P=ch.lastPose,hs=ch.headScreen(),s=size/22;
  const g=c.createRadialGradient(size/2,size/2,2,size/2,size/2,size*0.7);g.addColorStop(0,`rgba(${D.ui.ring.c1},.35)`);g.addColorStop(1,'rgba(10,8,14,0)');c.fillStyle=g;c.fillRect(0,0,size,size);
  c.setTransform(s,0,0,s,size/2-hs.x*s,size*0.4-hs.y*s);ch.draw(c,1.5,1);return cv;}

// 8E.9 Sessões independentes por personagem (atributos, vida, energia, habilidades, conjuntos e domínio) e troca segura
const CharFlow={
  ensure(g,id){if(!g.sessions)g.sessions={};let S=g.sessions[id];if(S)return S;const p=g.player,D=CHARACTER_DEFS[id],prevC=p.combat,prevA=p.abilities;
    p.combat=new Combatant(p,g,{team:'jogador',attrs:D.attributes});const M=new AbilityManager(p,g);D.abilities.sets.forEach((s,i)=>{if(M.sets[i]){M.sets[i].slots=Array.from({length:10},(_,k)=>s[k]||null);if(D.abilities.setNames)M.sets[i].nome=D.abilities.setNames[i];}});
    M.available=new Set(D.abilities.disponiveis);M.specialId=D.abilities.especial||null;if(D.telecinese)M.tk=new (id==='nara'?PsiTK:Telekinesis)(M);if(D.ward)M.ward=new Ward(M);if(D.flight)M.fly=new Flight(M);if(D.sorcery)M.sorc=new Sorcery(M);if(D.runes)M.runes=new Runes(M);if(D.mind)M.mind=new Mind(M);if(D.matter)M.matter=new Matter(M);if(D.hexReality)M.hexm=new HexManager(M);if(D.darkholdBook)M.dk=new DarkholdManager(M);if(D.dimensional)M.dim=new DimManager(M);S=g.sessions[id]={combat:p.combat,abilities:M};p.combat=prevC;p.abilities=prevA;return S;},
  canSwitch(g){const p=g.player,cb=p.combat;if(!g.charId)return null;if(!cb.alive)return'aguarde reaparecer';if(g.combat.time-cb.lastHurtT<4)return'você recebeu dano há pouco';
    if(g.combat.enemies.some(e=>e.combat.alive&&e.target===p&&Math.hypot(e.x-p.x,e.y-p.y)<450))return'há inimigos em combate por perto';return null;},
  // Cancela habilidades e efeitos incompatíveis da personagem atual antes da troca
  cleanup(g){const p=g.player,M=p.abilities,cs=g.combat;if(M&&M.ward)M.ward.clear();if(M&&M.fly)M.fly.clear();if(M&&M.sorc)M.sorc.clear();if(M&&M.runes){M.runes.clear();M.runes.perception=false;}if(M&&M.mind)M.mind.releaseAll();if(M&&M.hexm)M.hexm.clear();if(M&&M.dim)M.dim.clear();if(M&&M.dk)M.dk.clear();if(window.CtxMenu)CtxMenu.close();if(M&&M.tk){M.tk.releaseAll('troca de personagem');M.tk.thrown.length=0;M.tk.binds.length=0;}if(M){for(const r of M.runs.slice())M.cancel(r,'troca de personagem');M.targeting=null;M.pendingRelease=null;}
    for(const sh of cs.shields.filter(s=>s.o===p))Mech.removeBarrier(g,sh);cs.zones=cs.zones.filter(z=>z.src!==p);cs.projectiles.list=cs.projectiles.list.filter(q=>q.owner!==p);
    const cb=p.combat;if(cb){cb.action=null;cb.setDefend(false);for(const k of[...cb.status.list.keys()])if(k!=='derrotado')cb.status.remove(k);cb.flash=0;cb.down=0;}if(p.carrying)g.drop();p.ghosts=null;p.kv.x=p.kv.y=0;},
  apply(g,id){const p=g.player,D=CHARACTER_DEFS[id];if(g.charId)this.cleanup(g);const S=this.ensure(g,id);
    p.def=D;p.name=D.name;p.form='base';p.hairSim=null;p.gesture=null;p.combat=S.combat;p.abilities=S.abilities;p.fxHook=(n,x,y,z)=>g.combat.fx.burst(n,x,y,z);
    g.abilities=S.abilities;g.abilityHud.M=S.abilities;g.abilityHud.sig='';g.catalog.M=S.abilities;g.charId=id;g.hud._hw=g.hud._ew=g.hud._sig=null;
    document.documentElement.dataset.char=id;const $=i=>document.getElementById(i);$('pName').textContent=D.name;$('pTitle').textContent=D.titulo;
    const pc=$('portrait').getContext('2d');pc.clearRect(0,0,88,88);pc.drawImage(renderPortrait(id,88),0,0);g.save();},
};
// Progresso simples por sessão (configurações e evolução das habilidades) — sem sistema complexo de salvamento
const SAVE_KEY='swp-sessao-v2';
function readSave(){try{const s=localStorage.getItem(Platform.key(SAVE_KEY));return s?JSON.parse(s):null;}catch(e){return null;}}
function writeSave(g){try{if(!g.charId)return;const chars={};for(const[id,S]of Object.entries(g.sessions||{})){const M=S.abilities;chars[id]={sets:M.sets.map(s=>s.slots),setIdx:M.setIdx,sel:M.sel,special:M.specialId||null,mastery:Object.fromEntries([...M.st].filter(([k])=>ABILITY_DEFS[k]).map(([k,s])=>[k,{xp:s.xp,level:s.level,uses:s.uses}]))};}
  localStorage.setItem(Platform.key(SAVE_KEY),JSON.stringify({v:1,char:g.charId,settings:g.settings,chars,at:Date.now()}));}catch(e){}}
function loadSave(g,d){if(d.settings)Object.assign(g.settings,d.settings);for(const[id,C]of Object.entries(d.chars||{})){if(!CHARACTER_DEFS[id])continue;const M=CharFlow.ensure(g,id).abilities;
  (C.sets||[]).forEach((s,i)=>{if(M.sets[i])M.sets[i].slots=s.map(x=>x&&ABILITY_DEFS[x]&&(!M.available||M.available.has(x))?x:null).concat(Array(10).fill(null)).slice(0,10);});M.setIdx=clamp(C.setIdx|0,0,4);M.sel=clamp(C.sel|0,0,9);if(C.special&&ABILITY_DEFS[C.special])M.specialId=C.special;{const DF=CHARACTER_DEFS[id].abilities,have=new Set(M.sets.flatMap(x=>x.slots).filter(Boolean));DF.sets.forEach((x,i)=>x.forEach((a,k)=>{if(a&&!have.has(a)&&M.sets[i]&&!M.sets[i].slots[k]){M.sets[i].slots[k]=a;have.add(a);}}));}
  for(const[k,v]of Object.entries(C.mastery||{})){const s=M.st.get(k);if(s){s.xp=v.xp||0;s.level=v.level||1;s.uses=v.uses||0;}}}}

// 8E.10 Tela inicial imersiva e seleção de personagens
const MenuFx={
  start(cv){this.cv=cv;this.c=cv.getContext('2d');this.p=[];this.run=true;const loop=t=>{if(!this.run)return;this.frame(t/1000);requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  stop(){this.run=false;},resume(){if(this.run)return;this.run=true;const loop=t=>{if(!this.run)return;this.frame(t/1000);requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  frame(t){const cv=this.cv,d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;if(cv.width!==W*d){cv.width=W*d;cv.height=H*d;}const c=this.c;c.setTransform(d,0,0,d,0,0);
    c.fillStyle='rgba(10,6,14,.28)';c.fillRect(0,0,W,H);
    const gl=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);};
    gl(W*0.18,H*0.62,W*0.32,'200,30,50',0.05);gl(W*0.82,H*0.6,W*0.32,'170,90,255',0.05);gl(W*0.5,H*0.28,W*0.18,'255,190,110',0.03+0.015*Math.sin(t));
    if(this.p.length<140&&Math.random()<0.9){const left=Math.random()<0.5;this.p.push({x:left?Math.random()*W*0.45:W*0.55+Math.random()*W*0.45,y:H+10,vy:-(20+Math.random()*50),vx:(Math.random()-0.5)*12,life:0,max:4+Math.random()*5,k:left?'r':'p',s:1+Math.random()*2,rot:Math.random()*6,seed:(Math.random()*10)|0});}
    c.save();c.globalCompositeOperation='lighter';for(const q of this.p){q.life+=1/60;q.x+=q.vx/60+(q.k==='p'?Math.sin(t*1.5+q.seed)*0.3:(Math.random()-0.5)*0.6);q.y+=q.vy/60;q.rot+=0.02;const a=Math.sin(Math.min(1,q.life/q.max)*Math.PI)*0.8;
      if(q.k==='r'){c.strokeStyle=`rgba(255,90,100,${a})`;c.lineWidth=1;drawGlyph(c,q.x,q.y,q.s*2.2,q.rot,q.seed);}else{c.globalAlpha=a;const s=q.s*5;c.drawImage(glowSprite(q.seed%2?'240,140,235':'180,140,255'),q.x-s,q.y-s,s*2,s*2);c.globalAlpha=1;}}
    c.restore();this.p=this.p.filter(q=>q.life<q.max);
    for(let k=0;k<3;k++){const u=fract(t*0.18+k/3),R=lerp(40,Math.max(W,H)*0.7,u);c.strokeStyle=`rgba(232,137,255,${0.12*(1-u)})`;c.lineWidth=1;c.beginPath();c.arc(W*0.82,H*0.6,R,0,TAU);c.stroke();}
    c.save();c.translate(W*0.18,H*0.62);c.rotate(t*0.05);c.strokeStyle='rgba(255,90,100,.1)';c.lineWidth=1;c.beginPath();c.arc(0,0,H*0.36,0,TAU);c.stroke();c.beginPath();for(let k=0;k<6;k++){const a=k*TAU/6,a2=a+TAU/3;c.moveTo(Math.cos(a)*H*0.36,Math.sin(a)*H*0.36);c.lineTo(Math.cos(a2)*H*0.36,Math.sin(a2)*H*0.36);}c.stroke();c.restore();},
};
