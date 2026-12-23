/* ---------- 8RO. DO DARKHOLD DIRETO PARA O CAOS ABSOLUTO (V0.16.4) ----------
   Escolher Caos Absoluto com o Darkhold ativo não passa mais pela forma normal: a Mira continua na Manifestação Sombria durante toda a
   concentração e troca de forma no instante da explosão. A sequência usa o mesmo motor da 8RN, com uma história própria:
   1) o livro se abre à frente dela e cinco correntes a prendem ao chão; 2) a cada batida uma corrente se parte;
   3) as páginas se soltam, giram em volta dela e queimam do carmesim ao ouro; 4) um eclipse engole livro e páginas;
   5) explosão: onda negra na frente da dourada, eclipse que se desfaz e páginas em chamas caindo.
   Vale para Computador e Celular. Se faltar energia ou houver recarga, ela permanece no Darkhold. */
const ABD={chains:5,pages:20,open:0.12};
Object.assign(SFX,{
  abdChain:(S,o,t,g)=>{for(const[f,d]of[[2100,0],[1480,0.02],[3150,0.045]])S.tone(o,t+d,{type:'square',f0:f,f1:f*0.72,dur:0.13,g:0.05*g,lp:5200});S.hiss(o,t,{dur:0.12,g:0.2*g,type:'bandpass',f:3200,f1:900,q:1.4});S.tone(o,t,{type:'sine',f0:160,f1:50,dur:0.22,g:0.2*g});},
  abdPages:(S,o,t,g)=>{for(let i=0;i<9;i++)S.hiss(o,t+i*0.09+Math.random()*0.04,{dur:0.13,g:0.07*g,type:'bandpass',f:1500+Math.random()*2200,f1:900,q:1.1,a:0.02});for(let i=0;i<4;i++){const f=400+Math.random()*700;S.hiss(o,t+i*0.2,{dur:0.3,g:0.05*g,type:'bandpass',f,f1:f*1.4,q:6,a:0.08});}},
});

// 8RO.1 Seletor e início: a forma sombria só termina dentro de AbsoluteManager.activate, no mesmo instante em que o Caos assume
{const P=ManifestSelector.prototype.pick;ManifestSelector.prototype.pick=function(i){const M=this.g.abilities,dk=M.dk;
  if(i===2&&dk&&dk.active&&!this.why(2)){this.close();if(!M.abs.start())M.note(M.lastFail||'Caos Absoluto indisponível agora: o Darkhold continua ativo');return;}return P.call(this,i);};}
{const ST=AbsoluteManager.prototype.start;AbsoluteManager.prototype.start=function(){const dk=this.M.dk,on=!!(dk&&dk.active),ok=ST.call(this);if(ok&&on){const r=this.M.find('mira_abs_ativar');if(r)r.data.dk=true;this.note('O Caos rompe as correntes do Darkhold...');}return ok;};}

// 8RO.2 Concentração: correntes que se partem, sons e estilhaços
const abdBreak=j=>ABX.beats[Math.min(ABX.beats.length-1,j+2)]; // momento em que a corrente j se rompe
{const B=ABILITY_BEHAVIORS.mira_abs_ativar,PT=B.prepTick;B.prepTick=function(m,r,...a){const was=!!r.data.abx;PT.call(this,m,r,...a);if(!r.data.dk)return;const A=m.abs,o=m.o,cs=m.g.combat,D=r.data,u=A.pre.u,z=o.z||0,long=A.pre.long;
   if(!was){A.pre.dk={x:o.x,y:o.y,broke:0,seed:Math.random()*TAU};if(long)cs.sfx.play('mfDark',o,1);}
   if(m.dk)m.dk.bookK=u<ABX.cut?1:0;
   if(u>0.24&&!D.pages){D.pages=1;cs.sfx.play('abdPages',o,1);}
   while(A.pre.dk.broke<ABD.chains&&u>=abdBreak(A.pre.dk.broke)){const j=A.pre.dk.broke++,q=abdAnchor(A.pre.dk,j);cs.sfx.play('abdChain',o,0.8+j*0.08);const mx=(q.x+o.x)/2,my=(q.y+o.y)/2;
     VFX.frags(cs.fx,mx,my,(z+14)/2,VFX_PAL.darkhold,7,{spd:80,up:70});VFX.embers(cs.fx,mx,my,(z+14)/2,VFX_PAL.absoluto,6,{spd:90,up:60});m.g.camera.addTrauma(0.12);}
   if(Math.random()<0.35*VFX.q*(1-u))VFX.smoke(cs.fx,o.x+(Math.random()-0.5)*20,o.y+(Math.random()-0.5)*8,z+4,VFX_PAL.darkhold,1,{size:1.1,a:0.6});};}
function abdAnchor(K,j){const a=K.seed+j*TAU/ABD.chains;return{x:K.x+Math.cos(a)*46,y:K.y+Math.sin(a)*28};}

// 8RO.3 Desenho
function abdPage(c,x,y,s,rot,flip,burn,a){const w=s*Math.max(0.15,Math.abs(Math.cos(flip))),h=s*1.35,mix=(p,q)=>Math.round(p+(q-p)*burn);c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;c.globalCompositeOperation='source-over';
  c.fillStyle=`rgb(${mix(150,255)},${mix(122,190)},${mix(96,95)})`;c.fillRect(-w,-h,w*2,h*2);c.fillStyle=`rgba(${mix(120,255)},${mix(10,90)},${mix(28,40)},.85)`;for(let l=-1;l<=1;l++)c.fillRect(-w*0.7,l*h*0.5-0.15,w*1.4,0.35);
  c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,${mix(50,200)},${mix(75,120)},${0.5+0.5*burn})`;c.lineWidth=0.4;c.strokeRect(-w,-h,w*2,h*2);c.restore();}
function drawAbdPre(c,A,t){const o=A.o,P=A.pre,K=P.dk,u=P.u,z=o.z||0,x=o.x,y=o.y-z-15,cut=clamp((u-ABX.cut)/(1-ABX.cut),0,1);
  // correntes inteiras: elos esticados do chão até ela
  c.globalCompositeOperation='source-over';const grow=clamp(u/ABD.open,0,1);
  for(let j=K.broke;j<ABD.chains;j++){const q=abdAnchor(K,j),L=Math.hypot(x-q.x,y-q.y)*grow,an=Math.atan2(y-q.y,x-q.x),n=Math.floor(L/3.1),near=clamp(1-(abdBreak(j)-u)/0.12,0,1),sh=near*0.9;
    c.strokeStyle=`rgba(255,40,70,${0.25+0.45*near})`;c.lineWidth=1.6;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x+Math.cos(an)*L,q.y+Math.sin(an)*L);c.stroke();
    c.lineWidth=0.9;for(let i=0;i<n;i++){const d=i*3.1+1.5,px=q.x+Math.cos(an)*d+(Math.random()-0.5)*sh,py=q.y+Math.sin(an)*d+(Math.random()-0.5)*sh;c.strokeStyle=near>0.4?(i%2?'#ffb070':'#c22a3e'):(i%2?'#5a1420':'#96203a');c.beginPath();c.ellipse(px,py,1.9,i%2?0.5:1.1,an,0,TAU);c.stroke();}
    c.strokeStyle='rgba(255,60,90,.8)';c.lineWidth=0.6;ell(c,q.x,q.y,3.4,2);c.stroke();}
  // eclipse: disco negro com borda que passa do carmesim ao ouro; engole o livro e as páginas
  if(cut){const R=36*smooth01(Math.min(1,cut*1.6))*(1-0.55*cut);c.globalCompositeOperation='lighter';VFX.glow(c,x,y,R*2.1,'255,120,70',0.9);c.globalCompositeOperation='source-over';c.fillStyle='#070106';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,${Math.round(70+150*cut)},${Math.round(80+80*cut)},.95)`;c.lineWidth=1.4+1.6*cut;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();}
  // páginas arrancadas do livro
  const aim=o.chestYaw,bx=x+Math.cos(aim)*10,by=o.y+Math.sin(aim)*6-z-22,N=P.lite?ABD.pages/2:ABD.pages;
  for(let j=0;j<N;j++){const s=0.22+j/N*0.3,k=clamp((u-s)/0.12,0,1);if(k<=0)continue;const g=clamp((u-s)/(ABX.cut-s),0,1),an=j*2.399+t*(1.6+3.2*g),R=(9+25*g)*(1-smooth01(cut)),h=(fract(j*0.618)-0.35)*44*g*(1-cut),sn=Math.sin(an);
    const px=lerp(bx,x+Math.cos(an)*R,k),py=lerp(by,y+sn*R*0.42-h,k),burn=smooth01(clamp((g-0.35)/0.6,0,1));abdPage(c,px,py,2.1*(1-0.7*cut),an*0.6+j,t*4+j,burn,(sn>0?1:0.5)*(1-cut*0.5));if(burn>0.5&&j%2)VFX.glow(c,px,py,5,'255,150,70',0.5*burn);}
  c.globalAlpha=1;c.globalCompositeOperation='lighter';}
function drawAbdBoom(c,A,t,lw){const B=A.bm,q=B.t,k=B.k,x=B.x,y=B.y-B.z-14,e=u=>1-Math.pow(1-clamp(u,0,1),3);c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;
  // onda negra que sai na frente da dourada
  const u=q/0.95;if(u<1){const R=(20+e(u*1.15)*ABX.wave*1.06)*k,a=Math.pow(1-u,1.2);c.strokeStyle=`rgba(8,1,6,${0.85*a})`;c.lineWidth=lw*(26*(1-u)+4);c.beginPath();c.ellipse(x,B.y,R,R*0.6,0,0,TAU);c.stroke();c.strokeStyle=`rgba(190,20,50,${0.8*a})`;c.lineWidth=lw*3;c.beginPath();c.ellipse(x,B.y,R*1.03,R*0.618,0,0,TAU);c.stroke();}
  // filamentos do livro sendo desfeitos
  c.globalCompositeOperation='lighter';if(q<0.7)for(let j=0;j<(B.lite?3:6);j++){const an=j*TAU/6-q*2.2,R=(40+120*e(q/0.6))*k;c.globalCompositeOperation='source-over';VFX.filament(c,x,y,x+Math.cos(an)*R,y+Math.sin(an)*R*0.7,{col:'60,4,20',w:2.6,a:0.8*(1-q/0.7),seed:j*5+Math.floor(t*12),t,amp:R*0.14});}
  // páginas em chamas caindo
  const N=B.lite?12:26;for(let j=0;j<N;j++){const an=j*2.399,R=(30+fract(j*0.618)*150)*e(q/0.7)*k,h=(50+fract(j*0.37)*70)*e(q/0.5)*(1-q/ABX.dur*0.95),a=clamp((ABX.dur-q)/0.7,0,1);if(a<=0)continue;const px=x+Math.cos(an)*R+Math.sin(q*3+j)*5,py=B.y+Math.sin(an)*R*0.6-h;abdPage(c,px,py,2*(1-q/ABX.dur*0.6),q*2+j,q*7+j,1,a);if(!B.lite&&j%2)VFX.glow(c,px,py,6,'255,140,60',0.5*a);}
  c.restore();}
// a cena própria substitui as runas da transformação comum e o anel de implosão
{const D=PREP_DRAW.mira_abs_ativar;PREP_DRAW.mira_abs_ativar=function(c,M,r,t,lw){const A=M._abs;if(!(r.data.dk&&A&&A.pre&&A.pre.dk))return D.call(this,c,M,r,t,lw);c.save();drawAbdPre(c,A,t);c.restore();};}
{const D=drawAbxBoom;drawAbxBoom=function(c,A,v,t,lw){D(c,A,v,t,lw);if(A.bm.dk)drawAbdBoom(c,A,t,lw);};}
{const B0=AbsoluteManager.prototype.boom;AbsoluteManager.prototype.boom=function(){const K=this.pre&&this.pre.dk,o=this.o,fx=this.g.combat.fx;B0.call(this);if(!K)return;this.bm.dk=true;if(this.M.dk){this.M.dk.fadeT=0;this.M.dk.bookK=0;}const z=(o.z||0)+12;
  VFX.frags(fx,o.x,o.y,z,VFX_PAL.darkhold,26,{spd:210,up:130});for(let i=0;i<8;i++){const a=i/8*TAU;VFX.smoke(fx,o.x+Math.cos(a)*18,o.y+Math.sin(a)*11,z,VFX_PAL.darkhold,1,{size:1.7,a:0.8,spd:60});}
  this.g.combat.sfx.play('abdChain',o,1.2);this.note('O Darkhold foi consumido: Caos Absoluto');};}
