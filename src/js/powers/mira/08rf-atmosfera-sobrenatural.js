/* ---------- 8RF. ATMOSFERA SOBRENATURAL (ETAPA 15.5B) ----------
   Camadas visuais novas, sem mudar nenhuma mecânica, dano, alcance ou controle:
   - kit arcano reutilizável (ARC): anéis com rotação própria, inscrições, figuras geométricas, traços que se completam aos poucos,
     partículas orbitais e pulsos; cada ritual tem uma composição própria (ARC_RITUALS);
   - feitiçaria (prisão, maldição, encanto, selos, dissipação, conjuração inimiga), runas e círculos rúnicos;
   - manipulação mental diferenciada por estado (hipnose, controle, emoções, sono, memória, possessão) e ilusões instáveis que se
     desfazem aos poucos;
   - transmutação em etapas (envolver, rachaduras luminosas, fragmentos, reorganização, energia residual), criação por convergência e
     desmaterialização por fragmentação;
   - fronteira do Hex com interferências, fluxo de energia, fragmentos da realidade, pulsos e transição de quem a atravessa;
   - Darkhold: inscrições subindo das páginas, fumaça sombria, símbolos suspensos, sombra pulsando e dissolução do livro;
   - poderes dimensionais: portais com profundidade, energia nas bordas, fragmentos de espelho, imagens residuais e o fio da
     consciência no Dreamwalking e na projeção astral.
   Tudo reaproveita o motor de efeitos (8DA) e as funções de desenho existentes (são envolvidas, não substituídas), e respeita as
   opções de efeitos (8Z). O kit não tem cores fixas: fica pronto para a Nara usar com a identidade dela. */

// 8RF.1 Kit arcano
const ARC={
  // anel elíptico com traço progressivo (prog), marcas radiais (ticks) e glifos (n) que surgem na ordem
  ring(c,x,y,rx,ry,o){const prog=o.prog??1,rot=o.rot||0,col=o.col,a=o.a??0.6;if(prog<=0||a<=0.01)return;c.strokeStyle=`rgba(${col},${a})`;c.lineWidth=o.lw||0.6;
    if(o.dash)c.setLineDash(o.dash);c.beginPath();c.ellipse(x,y,rx,ry,0,rot,rot+TAU*Math.min(1,prog));c.stroke();if(o.dash)c.setLineDash([]);
    if(o.ticks){const n=o.ticks;c.beginPath();for(let j=0;j<n*prog;j++){const an=rot+j*TAU/n,cx=Math.cos(an),sy=Math.sin(an);c.moveTo(x+cx*rx,y+sy*ry);c.lineTo(x+cx*rx*0.9,y+sy*ry*0.9);}c.stroke();}
    if(o.n){c.lineWidth=0.5;for(let j=0;j<o.n;j++){if(j/o.n>prog)break;const an=rot+(j+0.5)*TAU/o.n;drawGlyph(c,x+Math.cos(an)*rx*(o.gr||1),y+Math.sin(an)*ry*(o.gr||1),o.gs||1.6,an,(o.seed||0)+j);}}},
  // figura estrelada {n/passo}; os lados aparecem um a um conforme prog (traços incompletos que se conectam)
  star(c,x,y,rx,ry,n,step,rot,col,a,prog=1){const P=[];for(let q=0;q<=n;q++){const an=rot+q*step*TAU/n-Math.PI/2;P.push([x+Math.cos(an)*rx,y+Math.sin(an)*ry]);}
    c.strokeStyle=`rgba(${col},${a})`;c.lineWidth=0.6;c.beginPath();c.moveTo(P[0][0],P[0][1]);const L=n*Math.min(1,prog);for(let q=1;q<=Math.ceil(L);q++){const f=Math.min(1,L-(q-1)),A=P[q-1],B=P[q];c.lineTo(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f);}c.stroke();},
  orbit(c,x,y,rx,ry,n,t,spd,col,a,s=2.4){for(let j=0;j<n;j++){const an=t*spd+j*TAU/n;VFX.glow(c,x+Math.cos(an)*rx,y+Math.sin(an)*ry,s,col,a);}},
  pulse(c,x,y,rx,ry,t,col,a,per=1.6){const u=fract(t/per);c.strokeStyle=`rgba(${col},${a*(1-u)})`;c.lineWidth=0.8;c.beginPath();c.ellipse(x,y,rx*(0.3+0.8*u),ry*(0.3+0.8*u),0,0,TAU);c.stroke();},
};
// composições: anéis [raio relativo, velocidade, glifos, marcas], estrela [pontas, passo], orbitais, cores
const ARC_RITUALS={
  prisao:{col:'255,80,110',hi:'255,190,205',rings:[[1,0.25,0,24],[0.8,-0.45,10,0],[0.55,0.7,0,12]],star:[3,1],orb:4},
  selo:{col:'255,150,190',hi:'255,225,235',rings:[[1,0.12,20,0],[0.88,-0.2,0,32],[0.6,0.3,8,0]],star:[8,3],orb:0},
  maldicao:{col:'170,20,50',hi:'255,70,100',rings:[[1,-0.18,7,0],[0.72,0.3,0,14]],star:[5,2],orb:3,dark:true},
  encanto:{col:'255,170,200',hi:'255,230,240',rings:[[1,0.5,6,0]],star:[6,1],orb:2},
  arcano:{col:'120,255,200',hi:'210,255,235',rings:[[1,0.9,5,0],[0.6,-1.2,0,8]],star:[4,1],orb:0},
  supressao:{col:'200,120,255',hi:'235,210,255',rings:[[1,0.15,12,0],[0.7,-0.3,0,18]],star:[6,1],orb:3},
  protecao:{col:'255,190,215',hi:'255,240,245',rings:[[1,0.2,8,0],[0.75,-0.25,0,16]],star:[4,1],orb:2},
  aprisionamento:{col:'255,80,110',hi:'255,190,205',rings:[[1,0.4,0,12],[0.7,-0.6,6,0]],star:[3,1],orb:3},
  explosiva:{col:'255,130,60',hi:'255,220,160',rings:[[1,0.8,0,10],[0.65,-1.1,5,0]],star:[5,2],orb:2},
  deteccao:{col:'140,220,255',hi:'220,245,255',rings:[[1,0.1,0,36],[0.5,0.5,4,0]],star:null,orb:0,eye:true},
  enfraquecimento:{col:'190,60,95',hi:'255,140,170',rings:[[1,-0.2,7,0],[0.7,0.35,0,14]],star:[7,3],orb:2},
  restauracao:{col:'140,255,175',hi:'220,255,230',rings:[[1,0.25,6,0],[0.7,-0.3,0,12]],star:[6,2],orb:3},
};
// qualidade: com o jogo lento (VFX.q baixa) ou "menos partículas", os detalhes finos (glifos e orbitais) são omitidos
const arcQ=()=>Math.min(VFX.q,typeof FXOPT!=='undefined'?FXOPT.particles:1);
function drawRitual(c,x,y,R,key,t,k=1,u=1,seed=0){const S=ARC_RITUALS[key];if(!S||k<=0.01)return;const ry=0.6,lo=arcQ()<0.6;c.save();c.globalCompositeOperation='lighter';
  if(S.dark){c.globalCompositeOperation='source-over';c.fillStyle=`rgba(20,0,8,${0.25*k})`;c.beginPath();c.ellipse(x,y,R,R*ry,0,0,TAU);c.fill();c.globalCompositeOperation='lighter';}
  S.rings.forEach(([f,sp,n,ticks],i)=>{const p=clamp(u*1.5-i*0.25,0,1);ARC.ring(c,x,y,R*f,R*f*ry,{col:i?S.hi:S.col,a:(i?0.45:0.7)*k,lw:i?0.5:0.8,rot:t*sp+seed,prog:p,n:lo?0:n,gs:1.3+R*0.02,ticks,seed:seed*7+i*11});});
  if(S.star)ARC.star(c,x,y,R*0.5,R*0.5*ry,S.star[0],S.star[1],t*0.15+seed,S.col,0.5*k,clamp(u*1.6-0.5,0,1));
  if(S.eye){c.strokeStyle=`rgba(${S.hi},${0.6*k})`;c.lineWidth=0.6;c.beginPath();c.ellipse(x,y,R*0.32,R*0.12,0,0,TAU);c.stroke();VFX.glow(c,x,y,R*0.08+2,S.hi,0.7*k);}
  if(S.orb&&u>0.6&&!lo)ARC.orbit(c,x,y,R*0.9,R*0.9*ry,S.orb,t,0.8,S.hi,0.6*k,1.6+R*0.02);
  ARC.pulse(c,x,y,R,R*ry,t+seed,S.col,0.35*k,2.2);c.restore();}
// emissão com limite de frequência (por objeto), respeitando o orçamento do motor de efeitos
function arcEmit(o,key,every){const now=performance.now()/1000;o._arcT=o._arcT||{};if(now-(o._arcT[key]||0)<every)return false;o._arcT[key]=now;return true;}

// 8RF.2 Feitiçaria: círculos próprios por feitiço, fumaça da maldição, fragmentos na dissipação, conjuração inimiga
{const DS=drawSorcery;drawSorcery=function(c,g,t,lw){const cs=g.combat,M=g.abilities,S=M&&M.sorc;
  for(const a of cs.allActors()){if(!a.combat||!a.combat.status.list.size)continue;const st=a.combat.status,R=(a.radius||6);
    const sA=st.list.get('aprisionado');if(sA)drawRitual(c,a.x,a.y,R+12,'prisao',t,Math.min(1,(sA.dur||9)-(sA.t||0)),Math.min(1,(sA.t||1)/0.6),a.id%7);
    const sC=st.list.get('amaldicoado');if(sC){drawRitual(c,a.x,a.y,R+8,'maldicao',t,0.8,1,a.id%5);if(arcEmit(a,'curse',0.18))VFX.smoke(cs.fx,a.x+(Math.random()-0.5)*6,a.y,(a.z||0)+26,VFX_PAL.darkhold,1,{size:0.7,spd:6,a:0.45,life:1.2});}
    if(st.has('encantado'))drawRitual(c,a.x,a.y,R+6,'encanto',t,0.7,1,a.id%3);
    if(a.combat.action&&a.combat.action.kind==='cast'&&a!==g.player){const P=PROJECTILE_TYPES[a.combat.action.proj];if(P&&P.dtype==='magico'){const u=clamp(a.combat.action.t/0.85,0,1);drawRitual(c,a.x,a.y,R+10,'arcano',t,0.4+0.6*u,u,a.id%4);}}}
  if(S){for(const Z of S.seals)if(Z.kind==='zona'){const k=Math.min(1,(Z.dur-Z.t)/0.8);drawRitual(c,Z.x,Z.y,Z.R*1.04,'selo',t,k,Math.min(1,Z.t/0.8),2);}
    for(const f of S.fade)if(!f._arc){f._arc=1;VFX.frags(cs.fx,f.x,f.y,(f.z||0)+4,VFX_PAL.caos||XPAL,f.R?10:5,{spd:60,up:50});}}
  DS(c,g,t,lw);};}

// 8RF.3 Runas: cada tipo com composição própria, surgindo aos poucos; círculos rúnicos com inscrição e ligações progressivas
const RUNE_KEY=new Map(Object.entries(RUNE_TYPES).map(([k,T])=>[T,k]));
drawRuneGlyph=function(c,x,y,s,T,t,u){const key=RUNE_KEY.get(T);c.save();
  if(key&&ARC_RITUALS[key])drawRitual(c,x,y+s*0.4,s*3.4,key,t,0.9,u,T.seed);
  c.strokeStyle=`rgba(${T.col},${0.9*u})`;c.lineWidth=0.7;c.beginPath();c.arc(x,y,s*1.6,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,u*1.4));c.stroke();
  drawGlyph(c,x,y,s*u,Math.sin(t*0.8+T.seed)*0.3,T.seed);drawGlyph(c,x,y,s*0.55*u,Math.PI/4-t*0.4,T.seed+3);
  c.globalCompositeOperation='lighter';VFX.glow(c,x,y,s*1.2,T.col,0.25*u+0.1*Math.sin(t*3+T.seed));c.restore();};
{const DR=drawRunes;drawRunes=function(c,g,t,lw,v){DR(c,g,t,lw,v);const RN=g.abilities&&g.abilities.runes;if(!RN)return;c.save();c.globalCompositeOperation='lighter';
  for(const C of RN.circles){const a=C.on?1:0.35;ARC.ring(c,C.cx,C.cy,C.R*0.72,C.R*0.43,{col:'255,150,180',a:0.4*a,rot:-t*0.12,n:24,gs:1.5,seed:40});ARC.ring(c,C.cx,C.cy,C.R*0.9,C.R*0.54,{col:'255,90,120',a:0.3*a,rot:t*0.08,ticks:40,dash:[2,2]});
    if(C.on)ARC.orbit(c,C.cx,C.cy,C.R*0.62,C.R*0.37,5,t,0.5,'255,200,220',0.5,2);}
  c.restore();};}

// 8RF.4 Mente: cada estado com sua própria assinatura visual
const MIND_FX={hip:'230,120,255',ctl:'255,200,120',mem:'200,220,255',sono:'150,175,255',pos:'200,20,50',
  emo:{em_medo:'170,170,255',em_panico:'200,150,255',em_calma:'120,230,210',em_irritacao:'255,140,70',em_confianca:'255,215,120',em_hostilidade:'255,70,60'}};
{const DM=drawMind;drawMind=function(c,g,t,lw,v){DM(c,g,t,lw,v);const M=g.abilities,MD=M&&M.mind,cs=g.combat,vv=expand(v,40);c.save();c.globalCompositeOperation='lighter';
  for(const a of cs.allActors()){if(!a.combat||!inRect(vv,a.x,a.y))continue;const st=a.combat.status;if(!st.list.size)continue;const h=headOf(a),z=a.z||0;
    // hipnose: espiral girando diante do rosto e olhos pulsando
    if(st.has('hipnotizado')){c.strokeStyle=`rgba(${MIND_FX.hip},.6)`;c.lineWidth=0.5;c.beginPath();for(let i=0;i<=40;i++){const an=i*0.42-t*4,r=i*0.16;const x=h.x+Math.cos(an)*r,y=h.y-6+Math.sin(an)*r*0.7;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();VFX.glow(c,h.x,h.y,3+Math.sin(t*6),MIND_FX.hip,0.5);}
    // controle: fios descendo do alto até a cabeça e as mãos
    if(st.has('controlado')&&!(M&&M.dim&&M.dim.possess&&M.dim.possess.e===a)){const top=h.y-34;c.strokeStyle=`rgba(${MIND_FX.ctl},.45)`;c.lineWidth=0.4;for(const[dx,dy]of[[0,0],[-7,14],[7,14]]){c.beginPath();c.moveTo(a.x+dx*0.4,top+Math.sin(t*2+dx)*1.5);c.lineTo(h.x+dx,h.y+dy);c.stroke();}c.lineWidth=0.6;drawGlyph(c,a.x,top-2,2,t,6);}
    // emoções: halo com a cor e o ritmo de cada emoção
    for(const k in MIND_FX.emo)if(st.has(k)){const col=MIND_FX.emo[k],fast=k==='em_panico'||k==='em_medo'||k==='em_hostilidade',w=fast?Math.sin(t*14)*1.2:Math.sin(t*2)*0.8;c.strokeStyle=`rgba(${col},${fast?0.5:0.35})`;c.lineWidth=lw*1.2;c.beginPath();c.ellipse(a.x+(fast?w*0.4:0),a.y-z-15,9+w,19+w,0,0,TAU);c.stroke();VFX.glow(c,h.x,h.y-2,8,col,0.18);break;}
    // sono: névoa azul na cabeça e partículas descendo devagar
    if(st.has('adormecido')){VFX.glow(c,h.x,h.y,10,MIND_FX.sono,0.3);for(let j=0;j<3;j++){const u=fract(t*0.25+j/3);VFX.glow(c,h.x+Math.sin(j*2.1+t)*6,h.y-12+u*16,1.6,MIND_FX.sono,0.5*(1-u));}}}
  // memória: fragmentos de quadros girando em volta de quem teve a consciência tocada
  if(MD){for(const L of MD.links){const a=L.t;if(!a||!inRect(vv,a.x,a.y))continue;const h=headOf(a),k=1-L.age/1.2;for(let j=0;j<4;j++){const an=t*1.5+j*TAU/4,x=h.x+Math.cos(an)*12,y=h.y-4+Math.sin(an)*5;c.strokeStyle=`rgba(${MIND_FX.mem},${0.7*k})`;c.lineWidth=0.5;c.save();c.translate(x,y);c.rotate(an*0.5);c.strokeRect(-2.4,-1.8,4.8,3.6);c.restore();}}
    // ilusões: contorno instável, imagem residual e sombra incoerente nas cópias
    for(const d of MD.decoys){const y=d.y-(d.z||0)-16,j=Math.sin(t*23+d.i)*1.3;c.strokeStyle=`rgba(255,140,210,${0.25+0.15*Math.sin(t*9+d.i)})`;c.lineWidth=lw;c.beginPath();c.ellipse(d.x+j,y,8+Math.abs(j),20,0,0,TAU);c.stroke();
      c.globalCompositeOperation='source-over';c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(d.x-6,d.y+3,6,2,0.6,0,TAU);c.fill();c.globalCompositeOperation='lighter';
      if(arcEmit(d,'ill',0.25))VFX.smoke(cs.fx,d.x,d.y,14,VFX_PAL.psiquica||VFX_PAL.caos,1,{size:0.6,spd:5,a:0.3,life:1});}
    for(const A of MD.areas){const k=Math.min(1,(A.dur-A.t)/1.2)*Math.min(1,A.t/0.4);c.setLineDash([3,4]);c.lineDashOffset=-t*10;c.strokeStyle=`rgba(255,160,220,${0.18*k})`;c.lineWidth=lw;c.beginPath();for(let s=0;s<=32;s++){const an=s/32*TAU,w=Math.sin(an*6+t*3)*2;s?c.lineTo(A.x+Math.cos(an)*(A.R+w),A.y+Math.sin(an)*(A.R+w)*0.6):c.moveTo(A.x+Math.cos(an)*(A.R+w),A.y+Math.sin(an)*(A.R+w)*0.6);}c.stroke();c.setLineDash([]);
      for(let j=0;j<5;j++){const ph=fract(t*0.3+j*0.21),an=j*1.9+A.seed;VFX.glow(c,A.x+Math.cos(an)*A.R*0.7,A.y+Math.sin(an)*A.R*0.42-ph*18,1.6,'255,200,235',0.5*k*(1-ph));}}}
  c.restore();};}
// ilusão desfeita: some aos poucos em fumaça, deixando uma silhueta residual
VFX.TIMED_DRAW.arcGhost=function(c,e,u,t){const k=1-u;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,150,215,${0.5*k})`;c.lineWidth=0.7;c.beginPath();c.ellipse(e.x,e.y-16-u*10,8*(1-u*0.4),20*(1-u*0.3),0,0,TAU);c.stroke();VFX.glow(c,e.x,e.y-16-u*10,12,'255,150,215',0.3*k);c.restore();};
{const PO=Mind.prototype.pop;Mind.prototype.pop=function(d,why){const fx=this.g.combat.fx;VFX.timed(fx,'arcGhost',{x:d.x,y:d.y,z:0,dur:0.8});VFX.smoke(fx,d.x,d.y,14,VFX_PAL.psiquica||VFX_PAL.caos,4,{size:1,spd:14,a:0.5,life:1.2});return PO.call(this,d,why);};}

// 8RF.5 Matéria: transmutação em etapas, criação por convergência, desmaterialização por fragmentação
{const DMt=drawMatter;drawMatter=function(c,g,t,lw){DMt(c,g,t,lw);const MT=g.abilities&&g.abilities.matter,cs=g.combat;if(!MT)return;c.save();c.globalCompositeOperation='lighter';
  for(const F of MT.fx){const b=F.b,u=F.t/F.dur,R=(b.r||Math.max(b.hw||0,b.hd||0)||6),cz=b.y-(b.z||0)-(b.h||8)*0.5,col=F.col||'255,70,95';
    if(!F._arc){F._arc=1;if(b._created)fxConverge(cs.fx,b.x,b.y,(b.z||0)+(b.h||8)*0.5,R*3+12,10,[col,'255,220,230'],{dur:0.5,dz:6});}
    // 1) a energia envolve o objeto
    c.strokeStyle=`rgba(${col},${0.6*Math.min(1,u*4)*(1-u)})`;c.lineWidth=0.8;c.beginPath();c.ellipse(b.x,cz,R+3,(b.h||8)*0.6+2,0,0,TAU);c.stroke();
    // 2) rachaduras luminosas na superfície
    if(u>0.15&&u<0.75){const q=Math.min(1,(u-0.15)/0.25)*(1-Math.max(0,(u-0.55)/0.2)),r=new RNG(b.id*13+3);c.strokeStyle=`rgba(255,235,240,${0.8*q})`;c.lineWidth=0.5;for(let i=0;i<6;i++){let x=b.x,y=cz;c.beginPath();c.moveTo(x,y);const an=r.next()*TAU;for(let s=0;s<3;s++){x+=Math.cos(an+r.range(-0.6,0.6))*R*0.35;y+=Math.sin(an+r.range(-0.6,0.6))*R*0.25;c.lineTo(x,y);}c.stroke();}}
    // 3) fragmentos se desprendem
    if(u>0.35&&!F._fr){F._fr=1;VFX.frags(cs.fx,b.x,b.y,(b.z||0)+(b.h||8)*0.5,VFX_PAL.caos||XPAL,6,{spd:40,up:40});}
    // 4) a estrutura se reorganiza (anel de glifos se fechando) e 5) a nova forma se acende
    if(u>0.45){const q=(u-0.45)/0.55;ARC.ring(c,b.x,cz,(R+6)*(1-q*0.6),((b.h||8)*0.6+4)*(1-q*0.6),{col,a:0.6*(1-q),rot:t*3,n:6,gs:1.3,seed:b.id%9});VFX.glow(c,b.x,cz,R+4,col,0.4*q*(1-q)*4);}}
  for(const D of MT.dissolving){const e=D.e,u=D.t/D.dur;if(Math.random()<0.5)VFX.frags(cs.fx,e.x+(Math.random()-0.5)*8,e.y,(e.z||0)+4+Math.random()*10,VFX_PAL.caos||XPAL,1,{spd:30,up:50});VFX.glow(c,e.x,e.y-(e.z||0)-8,10*(1-u)+3,'255,80,110',0.35*(1-u));}
  c.restore();};}

// 8RF.6 Hex: fronteira com interferências, fluxo de energia, fragmentos da realidade, pulsos e travessias
{const DW=drawHexWall;drawHexWall=function(c,H,t,lw,grow){DW(c,H,t,lw,grow);const P=hexPoly(H.x,H.y,H.R*grow),h=46*grow;c.save();c.globalCompositeOperation='lighter';
  const pulse=fract(t/3.2),pk=pulse<0.2?Math.sin(pulse/0.2*Math.PI):0,lo=arcQ()<0.6;
  for(let i=0;i<6;i++){const a=P[i],b=P[(i+1)%6],back=(a.y+b.y)/2<H.y,A=back?0.6:1;
    // faixas de interferência subindo pela parede
    for(let j=0;j<3;j++){const u=fract(t*0.35+j/3+i*0.11),yy=h*u;c.strokeStyle=`rgba(255,150,170,${0.18*A*(1-u)})`;c.lineWidth=0.6;c.beginPath();c.moveTo(a.x,a.y-yy+Math.sin(t*5+j)*0.8);c.lineTo(b.x,b.y-yy+Math.sin(t*5+j+1)*0.8);c.stroke();}
    // energia escarlate escorrendo pela superfície
    c.strokeStyle=`rgba(255,60,90,${0.3*A})`;c.lineWidth=0.7;for(let j=0;j<(lo?1:2);j++){const f=fract(t*0.2+j*0.5+i*0.3);c.beginPath();for(let s=0;s<=8;s++){const v=s/8,x=lerp(a.x,b.x,f+Math.sin(v*6+t*2+j)*0.03),y=lerp(a.y,b.y,f)-h*v;s?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    // pulso que percorre a fronteira
    if(pk>0){c.strokeStyle=`rgba(255,220,230,${0.5*pk*A})`;c.lineWidth=lw*2;c.beginPath();c.moveTo(a.x,a.y-h*pulse*4);c.lineTo(b.x,b.y-h*pulse*4);c.stroke();}
    // runa discreta em cada canto
    c.strokeStyle=`rgba(255,140,165,${0.45*A})`;c.lineWidth=0.5;drawGlyph(c,a.x,a.y-3,2.2,t*0.3+i,i+60);
    // fragmentos da realidade flutuando junto à parede
    if(!lo)for(let j=0;j<2;j++){const ph=fract(t*0.18+j*0.5+i*0.23),x=lerp(a.x,b.x,fract(j*0.37+i*0.19+ph*0.2)),y=lerp(a.y,b.y,fract(j*0.37+i*0.19))-h*ph;c.save();c.translate(x,y);c.rotate(t+i+j);c.strokeStyle=`rgba(255,235,240,${0.55*(1-ph)*A})`;c.lineWidth=0.4;c.strokeRect(-1.5,-1,3,2);c.restore();}}
  // travessias recentes
  for(const X of H._arcX||[]){const u=X.t/0.7;c.strokeStyle=`rgba(255,200,215,${0.8*(1-u)})`;c.lineWidth=lw*1.6;c.beginPath();c.ellipse(X.x,X.y-14,4+u*12,10+u*14,0,0,TAU);c.stroke();VFX.glow(c,X.x,X.y-14,10+u*8,'255,90,120',0.5*(1-u));}
  c.restore();};}
{const DH=drawHex;drawHex=function(c,g,t,lw,v){const HM=g.abilities&&g.abilities.hexm,H=HM&&HM.hex;
  if(H&&H.region){const st=H._arcIn||(H._arcIn=new Map()),L=H._arcX||(H._arcX=[]),dt=1/60;for(const X of L)X.t+=dt;H._arcX=L.filter(X=>X.t<0.7);
    for(const a of g.combat.allActors().concat(g.physics.bodies.filter(b=>!b.sleeping))){if(Math.abs(a.x-H.x)>H.R+30||Math.abs(a.y-H.y)>H.R+30)continue;const ins=H.region.inside(a.x,a.y),was=st.get(a);st.set(a,ins);
      if(was!=null&&was!==ins){H._arcX.push({x:a.x,y:a.y,t:0});VFX.embers(g.combat.fx,a.x,a.y,14,VFX_PAL.caos||XPAL,4,{spd:40,up:40});}}}
  return DH(c,g,t,lw,v);};}

// 8RF.7 Darkhold: inscrições, fumaça, símbolos suspensos, sombra reagindo e dissolução do livro
{const DB=drawDkBook;drawDkBook=function(c,o,k,t,open){DB(c,o,k,t,open);const aim=o.chestYaw,bx=o.x+Math.cos(aim)*10,by=o.y+Math.sin(aim)*6,z=(o.z||0)+22+Math.sin(t*2)*1.5,y=by-z,g=o.game||window.SWP,fx=g&&g.combat&&g.combat.fx,prev=o._dkArcK??0;o._dkArcK=k;
  c.save();c.globalCompositeOperation='source-over';c.fillStyle=`rgba(15,0,6,${(0.18+0.08*Math.sin(t*3))*k})`;c.beginPath();c.ellipse(o.x,o.y,16+2*Math.sin(t*2),7,0,0,TAU);c.fill();c.globalCompositeOperation='lighter';
  if(open){for(let j=0;j<5;j++){const u=fract(t*0.5+j/5),x=bx+Math.sin(j*2.3+t)*5,yy=y-4-u*22;c.strokeStyle=`rgba(255,60,90,${0.7*(1-u)*k})`;c.lineWidth=0.4;drawGlyph(c,x,yy,1.2+u,j+t*0.5,j+30);}
    for(let j=0;j<3;j++){const an=t*0.9+j*TAU/3;c.strokeStyle=`rgba(200,20,50,${0.6*k})`;c.lineWidth=0.5;drawGlyph(c,bx+Math.cos(an)*13,y-2+Math.sin(an)*5,1.8,an,j+70);}
    VFX.glow(c,bx,y-2,9,'200,20,50',0.35*k);if(fx&&arcEmit(o,'dkSmoke',0.16))VFX.smoke(fx,bx,by,z+2,VFX_PAL.darkhold,1,{size:0.8,spd:6,a:0.5,life:1.4});}
  c.restore();if(fx&&prev>0.6&&k<prev&&k<0.6&&!o._dkArcD){o._dkArcD=1;VFX.frags(fx,bx,by,z,VFX_PAL.darkhold,10,{spd:30,up:30});VFX.smoke(fx,bx,by,z,VFX_PAL.darkhold,4,{size:1,spd:10,a:0.6,life:1.6});}
  if(k>0.9)o._dkArcD=0;};}

// 8RF.8 Poderes dimensionais: portais com profundidade, bordas vivas, espelhos e imagens residuais
{const DD=drawDim;drawDim=function(c,g,t,lw){DD(c,g,t,lw);const M=g.abilities,d=M&&M.dim;if(!d)return;const o=M.o;c.save();c.globalCompositeOperation='lighter';
  const portal=(q,k,ph)=>{const cy=q.y-16,s=ph?1:-1;for(let j=1;j<=4;j++){const f=1-j*0.2;c.strokeStyle=`rgba(255,${60+j*30},${90+j*20},${0.35*k*f})`;c.lineWidth=0.6;c.beginPath();c.ellipse(q.x,cy+j*0.6,10*f,17*f,0,0,TAU);c.stroke();}
    c.strokeStyle=`rgba(255,140,170,${0.5*k})`;c.lineWidth=0.5;for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=12;i++){const u=i/12,an=s*(t*2+j*TAU/3)+u*3,r=u*9;const x=q.x+Math.cos(an)*r,y=cy+Math.sin(an)*r*1.6;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    c.strokeStyle=`rgba(255,220,230,${0.6*k})`;c.lineWidth=lw*1.6;c.beginPath();c.ellipse(q.x,cy,10.5,17.5,0,s*t*2,s*t*2+1.2);c.stroke();c.beginPath();c.ellipse(q.x,cy,10.5,17.5,0,s*t*2+Math.PI,s*t*2+Math.PI+1.2);c.stroke();
    shards(q.x,cy,15,k,q.x);};
  const shards=(x,y,R,k,seed)=>{for(let j=0;j<4;j++){const an=t*0.7+j*TAU/4+seed*0.01,px=x+Math.cos(an)*R,py=y+Math.sin(an)*R*0.7;c.save();c.translate(px,py);c.rotate(an*1.3);c.strokeStyle=`rgba(210,225,255,${(0.35+0.3*Math.sin(t*4+j))*k})`;c.lineWidth=0.4;c.beginPath();c.moveTo(-2,-2.6);c.lineTo(2,-1.6);c.lineTo(1,2.6);c.lineTo(-1.6,1.4);c.closePath();c.stroke();c.restore();}};
  const P=d.portal;if(P){const k=Math.min(1,P.t/0.4)*Math.min(1,(P.dur-P.t)/0.6);portal(P.a,k,0);portal(P.b,k,1);}if(d.placing)portal(d.placing.a,1,0);
  // Dreamwalking: o fio da consciência entre a Mira e a variante, fragmentos de espelho na borda e imagens residuais
  if(d.dream){const D=d.dream,b=D.body;c.strokeStyle='rgba(220,210,255,.45)';c.lineWidth=lw;c.setLineDash([2*lw,3*lw]);c.beginPath();c.moveTo(o.x,o.y-(o.z||0)-26);c.quadraticCurveTo((o.x+b.x)/2,Math.min(o.y,b.y)-50,b.x,b.y-26);c.stroke();c.setLineDash([]);
    for(let j=0;j<10;j++){const an=j*TAU/10+t*0.1;shards(D.cx+Math.cos(an)*D.R,D.cy+Math.sin(an)*D.R*0.6-8,4,0.8,j*37);}
    for(let j=1;j<=2;j++){c.strokeStyle=`rgba(255,180,200,${0.18/j})`;c.lineWidth=lw;c.beginPath();c.ellipse(b.x-j*4*Math.cos(t),b.y-16,8,20,0,0,TAU);c.stroke();}}
  if(d.astral){const b=d.astral.body;for(let j=1;j<=2;j++){c.strokeStyle=`rgba(200,170,255,${0.2/j})`;c.lineWidth=lw;c.beginPath();c.ellipse(o.x+Math.sin(t*2+j)*j*3,o.y-(o.z||0)-16,8,20,0,0,TAU);c.stroke();}VFX.glow(c,b.x,b.y-24,6,'200,170,255',0.4);}
  // possessão: duplo sombrio por trás do possuído e olhos acesos
  if(d.possess){const e=d.possess.e,h=headOf(e);c.globalCompositeOperation='source-over';c.fillStyle=`rgba(20,0,8,${0.3+0.1*Math.sin(t*5)})`;c.beginPath();c.ellipse(e.x+2,e.y-(e.z||0)-17,9,21,0,0,TAU);c.fill();c.globalCompositeOperation='lighter';
    for(const s of[-1,1])VFX.glow(c,h.x+s*1.6,h.y,2.2,MIND_FX.pos,0.9);}
  for(const B of d.banished)shards(B.x,B.y-26,16,Math.min(1,B.t/0.4)*Math.min(1,(B.dur-B.t)/0.4),B.x+B.y);
  c.restore();};}
