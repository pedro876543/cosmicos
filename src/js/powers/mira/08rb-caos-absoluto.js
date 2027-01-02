/* ---------- 8RB. CAOS ABSOLUTO — TERCEIRA MANIFESTAÇÃO DA MIRA (ETAPA 15A) ----------
   Adaptação original do jogo: um estado extraordinário de domínio da Magia do Caos. Não é uma transformação canônica única; reúne
   ideias de vários momentos de amplificação da personagem (House of M, Children's Crusade, WandaVision, Multiverso da Loucura) sem
   depender do Darkhold. Inclui: modelo próprio (regalia escarlate com filigrana dourada, capa longa em duas camadas, coroa do caos,
   olhos luminosos), cabelo com tabela própria de 16 vistas e estados, aura com estrelas, fragmentos da realidade e runas em órbita,
   transformação em 9 momentos, retorno à forma normal, seletor de manifestações (V) e amplificação dos poderes por modificadores.
   As habilidades extraordinárias (01–30) chegam nas etapas 15B–15D. */

// 8RB.1 Registro da manifestação e forma visual
MANIFESTATIONS.mira.absoluto={nome:'Caos Absoluto',impl:true,
  camadas:{corpo:'base',roupa:'regalia do caos: corpete escarlate com filigrana dourada, capa longa em duas camadas, saia em painéis assimétricos, costuras rúnicas luminosas',
    cabelo:'flow carregado de energia, flutuante',acessorios:'coroa do caos (espira central, chifres laterais, fragmentos flutuantes, halo rúnico)',olhos:'luminosos dourados',
    aura:'escarlate intensa com estrelas, fragmentos da realidade e runas em órbita',energia:'caos absoluto (escarlate, branco e dourado)'},
  nota:'Adaptação original do jogo (não é uma transformação canônica). Ativação pelo seletor de manifestações (V).'};
// Cabelo: 16 vistas próprias (mais volume, menos caimento sobre os ombros, a massa se abre para trás) e estados com flutuação
const HAIR16_ABS=ORIENT16.map(v=>{const sy=Math.sin(v.yaw),sx=Math.cos(v.yaw),fr=Math.max(0,sy),bk=Math.max(0,-sy),sd=Math.abs(sx);
  return{k:v.k,nome:v.nome,view:v.view,drape:+(0.3*fr*fr+0.05*sd*fr).toFixed(3),volume:+(1.04+0.1*bk+0.1*sd).toFixed(3),spread:+(0.95+0.2*fr+0.1*bk).toFixed(3),back:+(0.45+0.42*sd+0.3*bk).toFixed(3)};});
const HAIR_STATE_ABS={
  repouso:{lift:0.42,drop:0.8,wind:0.012,sway:0.55,drape:0.5,stiff:0.85},caminhada:{lift:0.36,drop:0.82,wind:0.016,sway:0.45,drape:0.45,stiff:0.85},
  corrida:{lift:0.25,drop:0.8,wind:0.018,sway:0.25,drape:0.3,stiff:0.85},levitacao:{lift:0.7,drop:0.6,wind:0.014,sway:0.65,drape:0.2,stiff:0.75},
  vooLento:{lift:0.45,drop:0.7,wind:0.022,sway:0.35,drape:0.15,stiff:0.8},vooRapido:{lift:0.2,drop:0.5,wind:0.03,sway:0.15,drape:0.05,stiff:0.88},
  subida:{lift:0.2,drop:0.95,wind:0.016,sway:0.2,drape:0.2,stiff:0.85},descida:{lift:0.8,drop:0.5,wind:0.016,sway:0.3,drape:0.1,stiff:0.8},
  conjuracao:{lift:0.85,drop:0.7,wind:0.014,sway:0.7,drape:0,stiff:0.72},transformacao:{lift:1.2,drop:0.5,wind:0.01,sway:0.95,drape:0,stiff:0.65},
};
{const B=CHARACTER_DEFS.mira.look;
 CHARACTER_DEFS.mira.formas.absoluto={
  look:{eyes:'#ffe2a0',brows:'#4a1410',lips:'#a01a32',
    hair:Object.assign({},B.hair,{color:'#6e1c1a',light:'#c8503e',dark:'#3a0c0c',len:18,strands:10,wave:1.8,width:1.12,float:0.8}),
    outfit:{style:'chaosregalia',bodice:'#7e0c22',bodiceDark:'#480614',bodiceLight:'#b81c38',inset:'#14070b',gold:'#e8b858',goldDark:'#8e6424',glow:'255,214,150',
      cape:'#8a0c22',capeDark:'#4a0614',lining:'#2a0a12',skirt:'#900e26',skirtDark:'#56081a',top:'#14070b',armUpper:'#7e0c22',armLower:'#5c0818',glove:'#16070b',gloveFingers:true,
      pants:'#16070b',pantsDark:'#0c0306',pantsLight:'#2c1018',boots:'#5c0a1a',bootsLight:'#b02234',belt:'#e8b858',buckle:'#fff2c8',shoes:'#2c0810',soles:'#0a0204',trim:'#e8b858',rune:'255,214,150'},
    accessory:'chaosCrown',accColor:'#e8b858'},
  posture:{stance:2.3,armOut:1.7,shoulderRaise:-0.55,idleSway:0.45,lean:-0.15},
  motion:{strideWalk:5.0,armSwingWalk:1.4,armSwingRun:3.2,bob:0.45,liftWalk:1.4},
  hair16:HAIR16_ABS,hairStates:HAIR_STATE_ABS};}

// 8RB.2 Roupa: regalia do caos (corpete, gola dourada, ombreiras curvas, saia em painéis assimétricos, capa longa com três pontas)
Object.assign(OutfitStyles,{
  chaosregalia:{
    // capa: atrás do corpo de frente; por cima vista de costas. Acompanha a direção do corpo e a velocidade.
    hood(c,o){const O=o.O,{S,C,cf,Hp,a,t}=o,hy=(Hp[0].y+Hp[1].y)/2,vx=a?a.vx:0,vy=a?a.vy:0,sp=Math.min(1,Math.hypot(vx,vy)/220),bx=-cf.x*5-vx*0.03,lift=sp*7,top=Math.min(S[0].y,S[1].y);
      const L=22-lift*0.6,bot=hy+L-lift,w0=Math.abs(S[1].x-S[0].x)/2+1.4,cx=(S[0].x+S[1].x)/2,sw=k=>Math.sin(t*2.2+k*1.7)*1.1*(0.5+sp);
      const edge=s=>[cx+s*w0,top+0.8,cx+s*(w0+2)+bx*0.5+sw(s),hy+3,cx+s*(w0+2.8)+bx+sw(s+2),bot-2];
      const path=()=>{const l=edge(-1),r=edge(1);c.beginPath();c.moveTo(l[0],l[1]);c.quadraticCurveTo(l[2],l[3],l[4],l[5]);
        // três pontas na barra
        const xs=[l[4],cx-w0*0.55+bx+sw(4),cx+bx*1.1+sw(5),cx+w0*0.55+bx+sw(6),r[4]],ys=[l[5],bot+1.5,bot+4.5,bot+1.5,r[5]];
        for(let k=1;k<5;k++){const mx=(xs[k-1]+xs[k])/2,my=(ys[k-1]+ys[k])/2-(k%2?3.2:-0.5);c.quadraticCurveTo(mx,my+(k%2?0:2.5),xs[k],ys[k]);}
        c.quadraticCurveTo(r[2],r[3],r[0],r[1]);c.closePath();};
      path();c.fillStyle=o.back>0.2?O.cape:O.capeDark;c.fill();
      if(o.front>0.2){c.save();path();c.clip();c.fillStyle=O.lining;c.globalAlpha=0.45;c.fillRect(cx-w0*0.8,top,w0*1.6,bot-top+6);c.restore();}
      c.save();path();c.clip();c.strokeStyle='rgba(20,0,6,.35)';c.lineWidth=0.7;for(const f of[-0.5,0,0.5]){c.beginPath();c.moveTo(cx+f*w0*0.8,top+3);c.quadraticCurveTo(cx+f*w0+bx*0.4+sw(f*3),hy+4,cx+f*w0*1.3+bx+sw(f*3+1),bot+2);c.stroke();}c.restore();
      path();c.strokeStyle=O.gold;c.lineWidth=0.55;c.stroke();
      if(o.back>0.3){const ey=top+7,er=2.6;c.strokeStyle=O.gold;c.lineWidth=0.45;c.beginPath();c.arc(cx+bx*0.15,ey,er,0,TAU);c.stroke();
        c.save();c.globalCompositeOperation='lighter';const gp=0.55+0.35*Math.sin(t*2.6);c.fillStyle=`rgba(${O.glow},${gp})`;c.beginPath();for(let k=0;k<8;k++){const an=k*Math.PI/4-Math.PI/2,rr=k%2?0.7:2.2;k?c.lineTo(cx+bx*0.15+Math.cos(an)*rr,ey+Math.sin(an)*rr):c.moveTo(cx+bx*0.15+Math.cos(an)*rr,ey+Math.sin(an)*rr);}c.closePath();c.fill();
        c.strokeStyle=`rgba(${O.glow},${gp*0.7})`;c.lineWidth=0.35;for(const f of[-0.45,0.45]){c.beginPath();c.moveTo(cx+f*w0,ey+er+1.5);c.quadraticCurveTo(cx+f*w0*1.05+bx*0.4,hy+4,cx+f*w0*1.15+bx*0.8,bot-5);c.stroke();}c.restore();}
      // runas luminosas ao longo da barra
      c.save();c.globalCompositeOperation='lighter';const gl=0.45+0.3*Math.sin(t*3.1);c.fillStyle=`rgba(${O.glow},${gl})`;
      for(let k=0;k<7;k++){const u=(k+0.5)/7,x=lerp(cx-w0-3,cx+w0+3,u)+bx*0.9+sw(k),y=bot-3.2+Math.sin(u*Math.PI)*2.2;c.fillRect(x-0.35,y-0.35,0.7,0.7);}c.restore();},
    torso(c,o){const O=o.O,{Hp,S,C,cf,front,back,a,t}=o,hy=(Hp[0].y+Hp[1].y)/2,L=19,hm=o.hemX,sp=a?Math.min(1,Math.hypot(a.vx,a.vy)/200):0,flx=a?-a.vx*0.022:0,fly=sp*2.2;
      // saia em painéis: curvos (não rasgados), assimétricos, abertos na frente sobre as pernas escuras
      const pan=(x0,x1,o0,o1,col,len,glow)=>{c.fillStyle=col;c.beginPath();c.moveTo(x0,hy-1);c.lineTo(x1,hy-1);
        const ex1=x1+o1+hm*1.4+flx,ex0=x0+o0+hm*1.4+flx,ey=hy+len-fly+Math.sin(t*2.4+x1)*0.5;c.lineTo(ex1,ey);c.quadraticCurveTo((ex0+ex1)/2,ey+2.4,ex0,ey-1.2);c.closePath();c.fill();
        c.strokeStyle=O.gold;c.lineWidth=0.5;c.beginPath();c.moveTo(ex1,ey-0.5);c.quadraticCurveTo((ex0+ex1)/2,ey+1.6,ex0,ey-1.7);c.stroke();
        if(glow){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${O.glow},${0.35+0.25*Math.sin(t*3+x0)})`;c.lineWidth=0.35;c.beginPath();c.moveTo(lerp(x0,ex0,0.15),hy+2);c.lineTo(lerp(x0,ex0,0.85),ey-3);c.stroke();c.restore();}};
      const xl=Hp[0].x-2,xr=Hp[1].x+2,mid=(Hp[0].x+Hp[1].x)/2+cf.x*1.4;
      if(back>0.3)pan(xl-0.4,xr+0.4,-3.8,3.8,O.skirtDark,L+3,false);
      if(front>0.25){pan(xl,mid-1.6,-4.2,-1.4,O.skirt,L-1,true);pan(mid+1.6,xr,1.4,4.2,O.skirt,L+1.5,true);
        c.fillStyle=O.skirtDark;c.beginPath();c.moveTo(xl+0.6,hy);c.lineTo(xl-2.6+hm+flx,hy+L*0.55);c.lineTo(xl+1.2,hy+L*0.35);c.closePath();c.fill();}
      else pan(xl,xr,-3.8,3.8,back>0.2?O.skirt:O.skirtDark,L,true);
      const T=torsoBase(c,o,O.bodice);
      // costuras rúnicas luminosas dos ombros à cintura
      c.save();c.globalCompositeOperation='lighter';const gl=0.4+0.3*Math.sin(t*2.8);c.strokeStyle=`rgba(${O.glow},${gl})`;c.lineWidth=0.4;
      for(const k of[0,1]){c.beginPath();c.moveTo(S[k].x+(k?-1.2:1.2),S[k].y+1.2);c.quadraticCurveTo(lerp(S[k].x,T.fx,0.5),lerp(T.top,T.bot,0.5),T.fx+(k?0.8:-0.8),T.bot-0.4);c.stroke();}c.restore();
      if(front>0.15){const w=0.9+front*1.2;
        // inserto escuro em V com filigrana dourada
        c.fillStyle=O.inset;c.beginPath();c.moveTo(T.fx-w-1.3,T.top+0.3);c.lineTo(T.fx+w+1.3,T.top+0.3);c.lineTo(T.fx,T.bot-0.6);c.closePath();c.fill();
        c.strokeStyle=O.gold;c.lineWidth=0.45;c.beginPath();c.moveTo(T.fx-w-1.5,T.top+0.1);c.lineTo(T.fx,T.bot-0.3);c.lineTo(T.fx+w+1.5,T.top+0.1);c.stroke();
        c.lineWidth=0.3;for(const s of[-1,1]){c.beginPath();c.moveTo(T.fx+s*(w+0.6),T.top+2.2);c.quadraticCurveTo(T.fx+s*(w+2.4),T.top+4.2,T.fx+s*(w+0.9),T.top+6.4);c.quadraticCurveTo(T.fx+s*(w-0.4),T.top+7.6,T.fx+s*1.1,T.bot-1.6);c.stroke();}
        // emblema no peito: estrela de quatro pontas dentro de um anel
        const ey=T.top+4.8,pu=0.6+0.4*Math.sin(t*3.3);c.strokeStyle=O.gold;c.lineWidth=0.35;c.beginPath();c.arc(T.fx,ey,1.6,0,TAU);c.stroke();
        c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(${O.glow},${0.55+0.4*pu})`;c.beginPath();for(let k=0;k<8;k++){const an=k*Math.PI/4-Math.PI/2,rr=k%2?0.45:1.5;k?c.lineTo(T.fx+Math.cos(an)*rr,ey+Math.sin(an)*rr):c.moveTo(T.fx+Math.cos(an)*rr,ey+Math.sin(an)*rr);}c.closePath();c.fill();
        c.globalAlpha=0.5*pu;c.drawImage(glowSprite(O.glow),T.fx-3.5,ey-3.5,7,7);c.restore();}
      if(back>0.3){c.strokeStyle=O.gold;c.lineWidth=0.4;c.globalAlpha=0.8;c.beginPath();c.arc(C.x,T.top+5,1.9,0,TAU);c.stroke();c.beginPath();for(let k=0;k<4;k++){const an=k*Math.PI/2+t*0.3;c.moveTo(C.x,T.top+5);c.lineTo(C.x+Math.cos(an)*2.6,T.top+5+Math.sin(an)*2.6);}c.stroke();c.globalAlpha=1;}
      // cinto dourado largo com joia
      beltLine(c,o,O.gold,1.9);if(front>0.25){c.fillStyle=O.goldDark;c.beginPath();c.arc(T.fx,T.bot+2.2,1.15,0,TAU);c.fill();c.fillStyle=O.buckle;c.beginPath();c.arc(T.fx,T.bot+2.2,0.65,0,TAU);c.fill();}
      // gola dourada alta (à frente do pescoço quando de frente)
      const top=Math.min(S[0].y,S[1].y),nx=C.x+cf.x*1.2;c.strokeStyle=O.gold;c.lineWidth=0.75;c.beginPath();c.moveTo(S[0].x+1.4,top+0.3);c.quadraticCurveTo(nx,top+(front>0.2?2.4:-1.2),S[1].x-1.4,top+0.3);c.stroke();
      if(back>0.2){c.fillStyle=O.bodiceDark;c.beginPath();c.moveTo(nx-3,top+0.4);c.lineTo(nx-2.2,top-3.6);c.lineTo(nx,top-2.6);c.lineTo(nx+2.2,top-3.6);c.lineTo(nx+3,top+0.4);c.closePath();c.fill();c.strokeStyle=O.gold;c.lineWidth=0.35;c.stroke();}
      // ombreiras curvas com borda dourada e uma pequena chama dourada
      for(let k=0;k<2;k++){const s=S[k],dx=s.x-C.x,sg=dx>=0?1:-1;c.fillStyle=O.bodiceLight;c.beginPath();c.ellipse(s.x+sg*0.9,s.y-0.2,2.7,1.7,sg*0.35,0,TAU);c.fill();
        c.strokeStyle=O.gold;c.lineWidth=0.4;c.stroke();c.fillStyle=O.gold;c.beginPath();c.moveTo(s.x+sg*1.6,s.y-1.2);c.quadraticCurveTo(s.x+sg*3.4,s.y-3.2,s.x+sg*2.8,s.y-4.4);c.quadraticCurveTo(s.x+sg*2.4,s.y-2.6,s.x+sg*0.6,s.y-1.3);c.closePath();c.fill();}}},
});

// 8RB.3 Coroa do caos: aro dourado, espira central alta, dois chifres laterais curvos, pontas menores e fragmentos flutuando
Object.assign(Accessories,{
  chaosCrown(c,o){const{h,hd,r}=o,t=performance.now()/1000,yaw=Math.atan2(hd.y,hd.x),cy=h.y-r*0.6,sp=[];
    const H={0:9.2,1:4.2,2:7.4,3:2.8,4:2};
    for(let k=-4;k<=4;k++){const az=yaw+k*0.36,dy=Math.sin(az);sp.push({k,x:h.x+Math.cos(az)*r*0.94,y:cy+dy*r*0.3,d:dy,hg:H[Math.abs(k)]});}
    for(let k=0;k<5;k++){const az=yaw+Math.PI+(k-2)*0.42,dy=Math.sin(az);sp.push({k:9,x:h.x+Math.cos(az)*r*0.94,y:cy+dy*r*0.3,d:dy,hg:1.6});}
    sp.sort((p,q)=>p.d-q.d);
    for(const s of sp){const fr=s.d>-0.15,ak=Math.abs(s.k),side=Math.sign(s.k)||0;
      if(ak===2){ // chifres laterais: curvam para fora e para trás
        const ox=side*2.6,c1x=s.x+side*0.6,tipx=s.x+ox+side*0.8,tipy=s.y-s.hg;c.fillStyle=fr?'#a8122c':'#5a0a18';c.beginPath();c.moveTo(s.x-0.9,s.y);c.quadraticCurveTo(c1x-side*0.4,s.y-s.hg*0.6,tipx,tipy);c.quadraticCurveTo(c1x+side*1.2,s.y-s.hg*0.45,s.x+0.9,s.y);c.closePath();c.fill();
        c.strokeStyle=fr?'#f0c46a':'#7a5420';c.lineWidth=0.35;c.stroke();continue;}
      const w=s.k===0?1.15:s.k===9?0.6:0.8,col=s.k===0?(fr?'#c01830':'#600a1a'):(fr?'#e2b050':'#7a5420');c.fillStyle=col;c.beginPath();c.moveTo(s.x-w,s.y);c.lineTo(s.x,s.y-s.hg);c.lineTo(s.x+w,s.y);c.closePath();c.fill();
      if(s.k===0){c.strokeStyle=fr?'#f0c46a':'#7a5420';c.lineWidth=0.4;c.stroke();if(fr){c.fillStyle='#fff0c8';c.beginPath();c.moveTo(s.x,s.y-s.hg*0.62);c.lineTo(s.x+0.55,s.y-s.hg*0.45);c.lineTo(s.x,s.y-s.hg*0.28);c.lineTo(s.x-0.55,s.y-s.hg*0.45);c.closePath();c.fill();}}}
    c.strokeStyle='#e8b858';c.lineWidth=0.8;c.beginPath();c.ellipse(h.x,cy,r*0.94,r*0.3,0,0,Math.PI);c.stroke();
    // joia central e fragmentos flutuando sobre a coroa
    const c0=sp.find(s=>s.k===0);c.save();c.globalCompositeOperation='lighter';
    if(c0&&c0.d>-0.15){c.globalAlpha=0.55+0.3*Math.sin(t*3);c.drawImage(glowSprite('255,214,150'),c0.x-4,c0.y-c0.hg*0.45-4,8,8);}
    for(let j=0;j<3;j++){const an=t*0.8+j*TAU/3,fx=h.x+Math.cos(an)*r*0.75,fy=cy-r*1.75+Math.sin(an)*r*0.22+Math.sin(t*2+j)*0.6,front=Math.sin(an)>-0.2;c.globalAlpha=front?0.9:0.4;
      c.fillStyle='rgba(255,226,170,.9)';c.beginPath();c.moveTo(fx,fy-1.1);c.lineTo(fx+0.5,fy);c.lineTo(fx,fy+1.1);c.lineTo(fx-0.5,fy);c.closePath();c.fill();c.globalAlpha*=0.6;c.drawImage(glowSprite('255,90,110'),fx-2.4,fy-2.4,4.8,4.8);}
    c.restore();},
});

// 8RB.4 Animações próprias: transformação (braços sobem abertos, palmas para cima) e retorno (braços descem); mãos abertas na forma
MIRA_POSES.absRise=function(ch,i,S,C,cf,cr,shZ,L){const u=clamp(L.u??0.6,0,1),a=smooth01(clamp(u/0.45,0,1)),b=smooth01(clamp((u-0.45)/0.4,0,1)),tr=Math.sin(ch.time*15+i)*0.2*b;
  return V3(S.x+cr.x*i*(4+a*5-b*1.5)+cf.x*(1.2-a),S.y+cr.y*i*(4+a*5-b*1.5)+cf.y*(1.2-a),shZ-3+a*4+b*7+tr);};
MIRA_POSES.absReturn=function(ch,i,S,C,cf,cr,shZ,L){const u=smooth01(clamp(L.u??0.5,0,1));return V3(S.x+cr.x*i*(7.5-u*4.5)+cf.x*(0.6+u),S.y+cr.y*i*(7.5-u*4.5)+cf.y*(0.6+u),shZ+8-u*12);};
const _hsAbs=Character.prototype.handSpreadFor;Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper,n=U&&U.name;if(n==='absRise'||n==='absReturn')return[0.85,0.85];if(!n&&this.form==='absoluto')return[0.62,0.62];return _hsAbs.call(this);};
const _cpAbs=Character.prototype.computePose;Character.prototype.computePose=function(a,t){const P=_cpAbs.call(this,a,t);if(this.form==='absoluto'&&P)P.abs=true;return P;};

// 8RB.5 Gerenciador da manifestação (ativação, retorno, manutenção, amplificação e efeitos)
const ABS_MOD={power:1.3,cost:0.8,reach:1.2,dom:{alcance:1.2,tamanho:1.25,duracao:1.25,forca:1.2},alvos:1,tk:{n:2,range:1.2,throw:1.2,mass:1.25,res:0.15,eff:0.85},
  attrs:[{id:'absResM',key:'resMagica',add:0.2},{id:'absResN',key:'resMental',add:0.2},{id:'absResP',key:'resPsiquica',add:0.1}],upkeep:1.5,cd:8,ativar:35};
class AbsoluteManager{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.active=false;this.flashT=0;this.retT=0;this.cd=0;this.waveT=0;this.hoverZ=0;this.vib=new Set();}
  long(){const S=this.g.settings;return !S||S.animLongas!==false;}
  // inicia o ritual de transformação (ou volta à forma normal com a animação de retorno)
  start(){const M=this.M;if(this.active){this.note('Caos Absoluto já está ativo');return false;}if(this.cd>0){M.fail(M.def('mira_absoluto'),`recarga (${this.cd.toFixed(1)} s)`);return false;}
    if(M.find('mira_abs_ativar')||M.find('mira_dk_ativar'))return false;const D=M.def('mira_abs_ativar'),r=M.start(this.long()?D:Object.assign({},D,{preparo:0.6}),{});if(r)this.note('Caos Absoluto: concentrando energia...');return !!r;}
  leave(){const M=this.M;if(!this.active)return false;if(M.find('mira_abs_retorno'))return false;if(!this.long()){this.deactivate();return true;}const r=M.start(M.def('mira_abs_retorno'),{});if(!r)this.deactivate();return true;}
  activate(){const M=this.M,o=this.o,cs=this.g.combat;if(M.dk&&M.dk.active)M.dk.deactivate(true);const why=o.setManifestation('absoluto');if(why){M.note(why);return false;}
    this.active=true;this.flashT=1;this.waveT=1.1;for(const m of ABS_MOD.attrs)o.combat.attrs.addMod(m);
    // onda de energia que se expande: empurra objetos e pessoas próximas (sem dano) e assusta os NPCs
    Mech.radial(this.g,o,o.x,o.y,110,120,{});const fx=cs.fx;VFX.impact(fx,o.x,o.y,(o.z||0)+12,{pal:'absoluto',r:26,smoke:6,embers:14,frag:10,rem:true,w:2.4,dist:true},1.2);
    this.g.camera.addTrauma(0.35);cs.sfx.play('flyUp',o,1.4);cs.sfx.play('chaosShot2',o,1);cs.noise&&cs.noise(o.x,o.y,o,1,'Uma explosão de energia escarlate');
    M.note('Caos Absoluto ativo — poderes amplificados (V abre o seletor)');M.emit('absoluto:ativo',{});return true;}
  deactivate(quiet){if(!this.active)return;const M=this.M,o=this.o;this.active=false;for(const m of ABS_MOD.attrs)o.combat.attrs.removeMod(m.id);o.setManifestation('base');this.retT=0.9;this.cd=ABS_MOD.cd;
    if(!quiet){VFX.dissipate(this.g.combat.fx,o.x,o.y,(o.z||0)+14,6,VFX_PAL.absoluto,null);M.note('Caos Absoluto encerrado');}M.emit('absoluto:inativo',{});}
  note(t){this.M.note(t);}
  update(dt){const o=this.o,M=this.M;if(this.flashT>0)this.flashT=Math.max(0,this.flashT-dt*1.1);if(this.retT>0)this.retT=Math.max(0,this.retT-dt);if(this.waveT>0)this.waveT=Math.max(0,this.waveT-dt);
    if(this.cd>0&&!this.active)this.cd=Math.max(0,this.cd-dt);
    if(this.active){if(!o.combat.alive){this.deactivate(true);return;}if(!M.infinite()){const A=o.combat.attrs;A.en=Math.max(0,A.en-ABS_MOD.upkeep*dt);if(A.en<1){this.emptyT=(this.emptyT||0)+dt;if(!this._warn){this._warn=1;M.note('Caos Absoluto: sem energia — recupere em 3 s ou a forma se desfaz');this.g.combat.fx.text(o.x,o.y,48,'energia esgotando','#ffd27a',10,1.2);}if(this.emptyT>=3){this.emptyT=0;this._warn=0;this.deactivate();M.note('Caos Absoluto: energia esgotada — retorno à forma normal');}}else{this.emptyT=0;this._warn=0;}}}
    // descida suave depois da levitação da transformação (só se não estiver voando)
    if(this.hoverZ>0&&!(M.fly&&M.fly.active)&&!M.find('mira_abs_ativar')){this.hoverZ=Math.max(0,this.hoverZ-dt*16);if(o.z<=this.hoverZ+1.5){o.z=this.hoverZ;o.vz=0;}}}
  clear(){this.deactivate(true);this.cd=0;this.retT=0;this.flashT=0;this.waveT=0;this.hoverZ=0;}
}
Object.defineProperty(AbilityManager.prototype,'abs',{get(){if(this._abs===undefined)this._abs=this.dk?new AbsoluteManager(this):null;return this._abs;},configurable:true});
{const UP=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){UP.call(this,dt);if(this._abs)this._abs.update(dt);};}
// Manifestações incompatíveis: o Darkhold encerra o Caos Absoluto (e vice-versa, em AbsoluteManager.activate)
{const AC=DarkholdManager.prototype.activate;DarkholdManager.prototype.activate=function(){const A=this.M._abs;if(A&&A.active)A.deactivate(true);return AC.call(this);};
 const CL=DarkholdManager.prototype.clear;DarkholdManager.prototype.clear=function(){CL.call(this);if(this.M._abs)this.M._abs.clear();};}

// 8RB.6 Amplificação dos poderes existentes por modificadores da manifestação (sem cópias de habilidades)
{const on=M=>!!(M._abs&&M._abs.active);
 const PW=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){return PW.call(this)*(on(this)?ABS_MOD.power:1);};
 const CO=AbilityManager.prototype.cost;AbilityManager.prototype.cost=function(def){const c=CO.call(this,def);return on(this)&&def&&def.id!=='mira_abs_ativar'?Math.round(c*ABS_MOD.cost*10)/10:c;};
 const DM=AbilityManager.prototype.dom;AbilityManager.prototype.dom=function(id,key){const v=DM.call(this,id,key);if(!on(this))return v;if(key==='alvos')return v+ABS_MOD.alvos;return v*(ABS_MOD.dom[key]||1);};
 const RC=AbilityManager.prototype.reach;AbilityManager.prototype.reach=function(def){return RC.call(this,def)*(on(this)?ABS_MOD.reach:1);};
 // telecinese: mais alvos, alcance, força de arremesso, massa e resistência — sem permitir edifícios (só entidades manipuláveis)
 const LV=Object.getOwnPropertyDescriptor(Telekinesis.prototype,'lvl');Object.defineProperty(Telekinesis.prototype,'lvl',{configurable:true,get(){const b=LV.get.call(this);if(!(this.M&&on(this.M)))return b;
   if(this._absB!==b){const K=ABS_MOD.tk;this._absB=b;this._absL=Object.assign({},b,{n:b.n+K.n,range:Math.round(b.range*K.range),throw:b.throw*K.throw,mass:Math.round(b.mass*K.mass),res:Math.min(0.9,b.res+K.res),eff:b.eff*K.eff,label:b.label+' (Caos Absoluto)'});}return this._absL;}});}

// 8RB.7 Habilidades: manifestação (visível), ritual de transformação e retorno (ocultas)
ABILITY_CATEGORIES.absoluto={label:'Caos Absoluto',color:'#f0c46a'};
const ABS_ORIGEM={canonico:false,tipo:'Adaptação original do jogo: estado extraordinário de domínio da Magia do Caos, inspirado em momentos de amplificação da personagem (House of M, The Children\'s Crusade, WandaVision, Multiverso da Loucura); não é uma transformação canônica única',ref:'quadrinhos, série e filme; nome e visual originais'};
Object.assign(ABILITY_DEFS,{
  mira_absoluto:Object.assign({},REAL_BASE,{id:'mira_absoluto',nome:'Caos Absoluto',nomeEn:'Absolute Chaos',icone:'mira_absoluto',categoria:'absoluto',sub:'Manifestação',ativacao:'toque',alvo:'proprio',alcance:0,custo:0,recarga:1,preparo:0,recuperacao:0,anim:null,canais:[],
    desc:'Terceira manifestação da Mira, escolhida no seletor (V). Sequência: energia nas mãos, objetos vibrando, runas, convergência, levitação, distorção e uma onda que empurra o que está perto; então traje, coroa e aura mudam. Enquanto ativa: poderes ×1,3, custo −20%, alcance de mira +20%, áreas +25%, duração +25%, +1 alvo onde há limite de alvos, telecinese com +2 alvos e mais força, resistências mágica e mental maiores. Mantê-la gasta 1,5 de energia por segundo; ao sair, 8 s de recarga. Os feitiços proibidos continuam exigindo o Darkhold.',
    ctrlTxt:'V abre o seletor de manifestações (ou botão direito com esta habilidade): ativar/voltar à forma normal',vfx:'Runas convergentes, levitação, onda escarlate e dourada, aura com estrelas, fragmentos e runas em órbita',sfx:'Ressonância grave crescente e explosão',evolucao:'Preparado para as habilidades extraordinárias das etapas 15B–15D.',origem:ABS_ORIGEM}),
  mira_abs_ativar:Object.assign({},REAL_BASE,{id:'mira_abs_ativar',nome:'Transformação: Caos Absoluto',icone:'mira_absoluto',categoria:'absoluto',sub:'Manifestação',oculta:true,ativacao:'toque',alvo:'proprio',alcance:0,custo:ABS_MOD.ativar,recarga:1,preparo:2.8,recuperacao:0.5,anim:'absRise',moveMul:0.15,canais:['maos','concentracao'],cancelaEm:['derrota'],desc:'Fase de transformação.',vfx:'',sfx:'',evolucao:'',origem:ABS_ORIGEM}),
  mira_abs_retorno:Object.assign({},REAL_BASE,{id:'mira_abs_retorno',nome:'Retorno à forma normal',icone:'mira_absoluto',categoria:'absoluto',sub:'Manifestação',oculta:true,ativacao:'toque',alvo:'proprio',alcance:0,custo:0,recarga:0.5,preparo:0.6,recuperacao:0.3,anim:'absReturn',moveMul:0.5,canais:['maos'],cancelaEm:['derrota'],desc:'Fase de retorno.',vfx:'',sfx:'',evolucao:'',origem:ABS_ORIGEM}),
});
Object.assign(ABILITY_BEHAVIORS,{
  mira_absoluto:{execute(m){const A=m.abs;if(!A)return;if(A.active)A.leave();else A.start();}},
  mira_abs_ativar:{prepTick(m,r){const A=m.abs,o=m.o,g=m.g,cs=g.combat,u=clamp(r.t/Math.max(r.def.preparo,0.01),0,1),fx=cs.fx;
      // 1) energia nas mãos e 4) convergência: partículas vindo de longe para a personagem
      if(Math.random()<0.5+u*0.5)fxConverge(fx,o.x,o.y,(o.z||0)+16,36+u*30,1+Math.floor(u*2),['255,77,105','247,199,128','255,241,221'],{dur:0.5,dz:10});
      // 2) objetos próximos vibram (pequenos saltos e tremor; nada sai voando)
      if(u>0.1&&Math.random()<0.35){for(const b of g.physics.bodies){if(b.sleeping&&Math.random()<0.5)continue;const d=Math.hypot(b.x-o.x,b.y-o.y);if(d>95||b.mass>1600)continue;const k=1-d/95;b.sleeping=false;b.vx+=(Math.random()-0.5)*28*k;b.vy+=(Math.random()-0.5)*28*k;if(b.z<=0.5)b.vz=Math.max(b.vz||0,(18+Math.random()*22)*k);}}
      // 5) levitação (se não estiver voando); a altitude de voo é preservada
      if(u>0.45&&!(m.fly&&m.fly.active)){const zt=12*smooth01((u-0.45)/0.35);if(o.z<zt){o.z=zt;}o.vz=0;A.hoverZ=Math.max(A.hoverZ,o.z);}
      g.camera.addTrauma(0.002+u*0.004);},
    execute(m){m.abs.activate();m.gainXp('mira_absoluto',5);}},
  mira_abs_retorno:{prepTick(m,r){const o=m.o;if(Math.random()<0.4)m.g.combat.fx.burst('cWisp',o.x,o.y,(o.z||0)+18,{});},execute(m){m.abs.deactivate();}},
});
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(['mira_absoluto','mira_abs_ativar','mira_abs_retorno'].filter(i=>!A.disponiveis.includes(i)));}
Object.assign(ICON_COLORS,{mira_absoluto:'#f0c46a'});
Object.assign(ICON_DRAW,{mira_absoluto:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.5,s*0.14);c.lineTo(s*0.58,s*0.42);c.lineTo(s*0.86,s*0.5);c.lineTo(s*0.58,s*0.58);c.lineTo(s*0.5,s*0.86);c.lineTo(s*0.42,s*0.58);c.lineTo(s*0.14,s*0.5);c.lineTo(s*0.42,s*0.42);c.closePath();c.stroke();
  c.beginPath();c.arc(s*0.5,s*0.5,s*0.38,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.3,s*0.2);c.lineTo(s*0.36,s*0.08);c.lineTo(s*0.42,s*0.18);c.moveTo(s*0.58,s*0.18);c.lineTo(s*0.64,s*0.08);c.lineTo(s*0.7,s*0.2);c.stroke();})});

// 8RB.8 Desenho: aura (atrás), halo rúnico, runas em órbita, estrelas e fragmentos da realidade (atrás e na frente pela profundidade),
// distorção sutil perto do corpo, olhos luminosos, brilho da transformação e dissolução no retorno
const ABS_C={sc:'255,60,90',gold:'247,199,128',white:'255,241,221',deep:'206,23,68'};
function absOrbit(a,t,z0){const L=[];const n=7;for(let j=0;j<n;j++){const an=t*0.55+j*TAU/n,R=12.5+Math.sin(t*1.3+j)*0.8;L.push({x:a.x+Math.cos(an)*R,y:a.y-z0-14+Math.sin(an)*R*0.32+Math.sin(t*2+j)*0.8,d:Math.sin(an),an,j});}return L;}
function absFrags(a,t,z0){const L=[];for(let j=0;j<5;j++){const an=t*0.32+j*2.513,R=15+3*Math.sin(t*0.7+j*1.3),h=6+fract(j*0.37)*22+Math.sin(t*0.9+j)*2;L.push({x:a.x+Math.cos(an)*R,y:a.y-z0-h+Math.sin(an)*R*0.3,d:Math.sin(an),rot:t*0.6+j,s:1.4+fract(j*0.61)*1.4,j});}return L;}
function drawAbsGlyphs(c,L,front,t){c.save();c.globalCompositeOperation='lighter';c.lineWidth=0.45;for(const p of L){if((p.d>0)!==front)continue;const k=front?1:0.45;
  c.strokeStyle=`rgba(${ABS_C.gold},${0.75*k})`;drawGlyph(c,p.x,p.y,1.7,p.an+Math.PI/2,p.j+11);c.globalAlpha=0.35*k;c.drawImage(glowSprite(ABS_C.sc),p.x-3,p.y-3,6,6);c.globalAlpha=1;}c.restore();}
function drawAbsFrags(c,L,front){for(const f of L){if((f.d>0)!==front)continue;const k=front?1:0.5,s=f.s,pts=[0,1,2,3].map(q=>{const an=f.rot+q*1.7+(q%2)*0.4,rr=s*(q%2?0.6:1);return[f.x+Math.cos(an)*rr,f.y+Math.sin(an)*rr];});
  c.fillStyle=`rgba(30,4,14,${0.55*k})`;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${ABS_C.gold},${0.7*k})`;c.lineWidth=0.3;c.stroke();c.restore();}}
function drawAbsStars(c,a,t,z0,front){c.save();c.globalCompositeOperation='lighter';for(let j=0;j<9;j++){const u=fract(t*0.18+j*0.137),an=j*2.399+t*0.2,R=8+u*14,d=Math.sin(an);if((d>0)!==front)continue;
  const x=a.x+Math.cos(an)*R,y=a.y-z0-4-u*30+d*R*0.25,tw=Math.max(0,Math.sin(t*5+j*1.9)),s=0.6+tw*1.1,al=(1-u)*(0.4+0.6*tw)*(front?1:0.5);
  c.strokeStyle=`rgba(${ABS_C.white},${al})`;c.lineWidth=0.3;c.beginPath();c.moveTo(x-s,y);c.lineTo(x+s,y);c.moveTo(x,y-s);c.lineTo(x,y+s);c.stroke();}c.restore();}
function drawAbsBehind(c,a,t,alpha){const p=a.pos(alpha),z=a.z||0,M=a.abilities,A=M&&M._abs,fl=A?A.flashT:0;
  // distorção real (cópia da imagem) só no clarão da transformação; no resto do tempo, ondulações leves e baratas no ar em volta
  if(fl>0.05)VFX.distort(c,p.x,p.y-z-14,17,0.03+fl*0.04,0);
  else{c.save();c.globalCompositeOperation='lighter';c.lineWidth=0.35;for(let j=0;j<4;j++){const x0=p.x+(j-1.5)*7.5,ph=t*2.2+j*1.7;c.strokeStyle=`rgba(${ABS_C.white},${0.09+0.05*Math.sin(t*3+j)})`;c.beginPath();
    for(let k=0;k<=8;k++){const u=k/8,x=x0+Math.sin(ph+u*6)*1.2*(1-u*0.4),y=p.y-z-2-u*30;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.restore();}
  c.save();c.globalCompositeOperation='lighter';const k=0.75+0.2*Math.sin(t*2.6)+fl*0.6,s=27;c.globalAlpha=Math.min(1,k);c.drawImage(glowSprite(ABS_C.sc),p.x-s,p.y-z-17-s*1.15,s*2,s*2.3);
  c.globalAlpha=0.5;c.drawImage(glowSprite(ABS_C.gold),p.x-9,p.y-z-22,18,18);
  // círculo rúnico no chão, com dois anéis girando em sentidos opostos
  c.globalAlpha=1;c.strokeStyle=`rgba(${ABS_C.gold},.45)`;c.lineWidth=0.45;c.beginPath();c.ellipse(p.x,p.y,15,9,0,0,TAU);c.stroke();c.strokeStyle=`rgba(${ABS_C.sc},.55)`;c.beginPath();c.ellipse(p.x,p.y,12,7.2,0,0,TAU);c.stroke();
  c.strokeStyle=`rgba(${ABS_C.gold},.55)`;for(let j=0;j<10;j++){const an=j*TAU/10+t*0.35;drawGlyph(c,p.x+Math.cos(an)*13.5,p.y+Math.sin(an)*8.1,1.1,an,j+30);}
  // halo rúnico atrás da cabeça
  const P=a.lastPose;if(P){const h=VFX.proj(P,P.Hc);c.strokeStyle=`rgba(${ABS_C.gold},.5)`;c.lineWidth=0.4;c.beginPath();c.ellipse(h.x,h.y-1.5,7.2,7.2,0,0,TAU);c.stroke();
    for(let j=0;j<8;j++){const an=j*TAU/8-t*0.5;drawGlyph(c,h.x+Math.cos(an)*7.2,h.y-1.5+Math.sin(an)*7.2,0.9,an,j+50);}}
  c.restore();const O=absOrbit(p,t,z),F=absFrags(p,t,z);drawAbsFrags(c,F,false);drawAbsGlyphs(c,O,false,t);drawAbsStars(c,p,t,z,false);a._absFx={O,F,p,z};}
function drawAbsFront(c,a,t){const S=a._absFx;if(!S)return;drawAbsFrags(c,S.F,true);drawAbsGlyphs(c,S.O,true,t);drawAbsStars(c,S.p,t,S.z,true);
  // olhos luminosos (mesma posição usada no desenho do rosto)
  const P=a.lastPose;if(P&&P.hd.y>-0.3){const h=VFX.proj(P,P.Hc),hd=P.hd,r=a.def.body.headR,hrx=-hd.y,hry=hd.x;c.save();c.globalCompositeOperation='lighter';
    for(const sg of[-1,1]){const dx=hd.x*0.75+hrx*sg*0.42,dy=hd.y*0.75+hry*sg*0.42;if(dy<-0.12)continue;const ex=h.x+dx*r*0.95,ey=h.y+0.5,fl=0.75+0.25*Math.sin(t*4+sg);
      c.globalAlpha=0.8*fl;c.drawImage(glowSprite(ABS_C.gold),ex-2.2,ey-2.2,4.4,4.4);c.globalAlpha=1;c.fillStyle='rgba(255,246,220,.95)';c.fillRect(ex-0.5,ey-0.55,1,1.1);}c.restore();}
  const A=a.abilities&&a.abilities._abs;if(A&&A.flashT>0){const p=S.p;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=A.flashT*0.9;const s=22*(1.4-A.flashT*0.4);c.drawImage(glowSprite(ABS_C.white),p.x-s,p.y-S.z-16-s,s*2,s*2);c.restore();}}
{const D0=Character.prototype.draw;Character.prototype.draw=function(c,t,alpha){if(this.form!=='absoluto'){const A=this.abilities&&this.abilities._abs;if(A&&A.retT>0)drawAbsReturn(c,this,t,alpha,A.retT);return D0.call(this,c,t,alpha);}
  drawAbsBehind(c,this,t,alpha);const r=D0.call(this,c,t,alpha);drawAbsFront(c,this,t);return r;};}
function drawAbsReturn(c,a,t,alpha,k){const p=a.pos(alpha),z=a.z||0,u=1-k/0.9;c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<10;j++){const an=j*TAU/10+u*1.5,R=10+u*20;c.strokeStyle=`rgba(${ABS_C.gold},${0.7*(1-u)})`;c.lineWidth=0.45;drawGlyph(c,p.x+Math.cos(an)*R,p.y-z-14-u*14+Math.sin(an)*R*0.3,1.6,an,j+30);}
  c.globalAlpha=0.6*(1-u);const s=20+u*10;c.drawImage(glowSprite(ABS_C.sc),p.x-s,p.y-z-16-s,s*2,s*2);c.restore();}
// Sequência visual da transformação (runas que surgem aos poucos, colunas de energia, levitação, distorção, escurecimento discreto)
PREP_DRAW.mira_abs_ativar=function(c,M,r,t,lw){const o=M.o,u=clamp(r.t/Math.max(r.def.preparo,0.01),0,1),z=o.z||0,y0=o.y;
  // escurecimento discreto do ambiente em volta (sem esconder NPCs)
  c.save();c.globalAlpha=0.22*smooth01(Math.min(1,u/0.6));c.fillStyle='#10030a';c.beginPath();c.ellipse(o.x,y0,90,54,0,0,TAU);c.fill();c.restore();
  if(u>0.55)VFX.distort(c,o.x,o.y-z-14,26+u*18,0.03+0.05*(u-0.55),0.4);
  c.save();c.globalCompositeOperation='lighter';
  // 3) runas surgindo uma a uma no chão e subindo em colunas
  const n=Math.floor(clamp((u-0.15)/0.55,0,1)*16);for(let j=0;j<n;j++){const an=j*TAU/16+t*(0.4+u),R=24-u*6;c.strokeStyle=`rgba(${j%3?ABS_C.gold:ABS_C.sc},${0.45+0.45*u})`;c.lineWidth=0.6;drawGlyph(c,o.x+Math.cos(an)*R,y0+Math.sin(an)*R*0.6,1.8,an,j+30);
    if(j%4===0){const h=u*40;c.strokeStyle=`rgba(${ABS_C.sc},${0.25*u})`;c.lineWidth=lw*1.2;c.beginPath();c.moveTo(o.x+Math.cos(an)*R,y0+Math.sin(an)*R*0.6);c.lineTo(o.x+Math.cos(an)*R*0.8,y0+Math.sin(an)*R*0.48-h);c.stroke();}}
  c.strokeStyle=`rgba(${ABS_C.gold},${0.3+0.5*u})`;c.lineWidth=lw*1.3;c.beginPath();c.ellipse(o.x,y0,26-u*6,(26-u*6)*0.6,0,0,TAU);c.stroke();c.strokeStyle=`rgba(${ABS_C.sc},${0.3+0.4*u})`;c.beginPath();c.ellipse(o.x,y0,20-u*4,(20-u*4)*0.6,0,-t,-t+TAU*0.8);c.stroke();
  // energia convergindo para o corpo
  c.globalAlpha=0.2+0.35*u;const s=12+22*u;c.drawImage(glowSprite(ABS_C.sc),o.x-s,o.y-z-18-s,s*2,s*2);c.globalAlpha=0.3*u;c.drawImage(glowSprite(ABS_C.gold),o.x-s*0.5,o.y-z-18-s*0.5,s,s);c.globalAlpha=1;
  for(let j=0;j<6;j++){const an=j*TAU/6+t*2,R=(1-fract(t*0.9+j/6))*30;c.strokeStyle=`rgba(${ABS_C.white},${0.5*u})`;c.lineWidth=0.4;c.beginPath();c.moveTo(o.x+Math.cos(an)*R,o.y-z-16+Math.sin(an)*R*0.5);c.lineTo(o.x+Math.cos(an)*(R+4),o.y-z-16+Math.sin(an)*(R+4)*0.5);c.stroke();}
  c.restore();};
PREP_DRAW.mira_abs_retorno=function(c,M,r,t,lw){const o=M.o,u=clamp(r.t/Math.max(r.def.preparo,0.01),0,1),z=o.z||0;c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<8;j++){const an=j*TAU/8-t,R=14-u*8;c.strokeStyle=`rgba(${ABS_C.gold},${0.6*(1-u)})`;c.lineWidth=0.5;drawGlyph(c,o.x+Math.cos(an)*R,o.y-z-14+u*10+Math.sin(an)*R*0.3,1.4,an,j+30);}c.restore();};
// onda expansiva da transformação (anel duplo dourado e escarlate que percorre ~120 px)
{const D=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D.call(this,c,g,v,cam,t);const M=g.abilities,A=M&&M._abs;if(!A||A.waveT<=0)return;const o=M.o,u=1-A.waveT/1.1,R=12+smooth01(u)*125,lw=1/cam.zoom;
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${ABS_C.gold},${0.8*(1-u)})`;c.lineWidth=lw*3*(1-u*0.6);c.beginPath();c.ellipse(o.x,o.y,R,R*0.6,0,0,TAU);c.stroke();
  c.strokeStyle=`rgba(${ABS_C.sc},${0.6*(1-u)})`;c.lineWidth=lw*6*(1-u*0.6);c.beginPath();c.ellipse(o.x,o.y,R*0.9,R*0.54,0,0,TAU);c.stroke();
  for(let j=0;j<18;j++){const an=j*TAU/18+u;c.strokeStyle=`rgba(${ABS_C.white},${0.6*(1-u)})`;c.lineWidth=0.6;drawGlyph(c,o.x+Math.cos(an)*R*0.95,o.y+Math.sin(an)*R*0.57,2.2,an,j+30);}c.restore();};}
// paleta da energia (mãos, projéteis, telecinese) segue a manifestação
{const MP=miraPal;miraPal=function(o){const M=o&&o.abilities;return M&&M._abs&&M._abs.active?VFX_PAL.absoluto:MP(o);};}

// 8RB.9 Círculo de categorias com identidade própria durante o Caos Absoluto (dourado e escarlate, estrelas e anel de runas)
const ABS_RING={style:'absoluto',c1:'247,199,128',c2:'255,77,105',bg:'14,3,8'};
{const RT=ringTheme;ringTheme=function(M){return M._abs&&M._abs.active?ABS_RING:RT(M);};
 const RD=drawRingDecor;drawRingDecor=function(c,T,R,inner,outer,t){if(T.style!=='absoluto')return RD(c,T,R,inner,outer,t);
   c.save();c.rotate(t*0.05);c.strokeStyle='rgba(247,199,128,.55)';c.lineWidth=0.8;for(let k=0;k<24;k++){const a=k/24*TAU;drawGlyph(c,Math.cos(a)*R*0.93,Math.sin(a)*R*0.93,R*0.028,a+Math.PI/2,k+30);}c.restore();
   c.save();c.globalCompositeOperation='lighter';for(let k=0;k<14;k++){const a=k*2.399+t*0.1,rr=R*(0.98+0.04*Math.sin(t+k)),s=R*0.012*(1+Math.sin(t*3+k));c.strokeStyle=`rgba(255,241,221,${0.5+0.4*Math.sin(t*4+k)})`;c.lineWidth=0.6;
     const x=Math.cos(a)*rr,y=Math.sin(a)*rr;c.beginPath();c.moveTo(x-s,y);c.lineTo(x+s,y);c.moveTo(x,y-s);c.lineTo(x,y+s);c.stroke();}c.restore();};}

// 8RB.10 Seletor de manifestações (V): pausa a simulação; 1–3 ou clique escolhem; V ou Esc fecham
const MANIF_LIST=[
  {id:'base',nome:'Feiticeira Escarlate',sub:'Forma normal',cor:'255,70,90',desc:['Magia do Caos, feitiçaria, telecinese, Hex e manipulação da matéria e da realidade.','Sem custo de manutenção.']},
  {id:'darkhold',nome:'Darkhold',sub:'Feitiçaria proibida',cor:'217,76,100',desc:['Libera os feitiços proibidos (invocações, correntes, maldições, selos).','Amplia a Magia do Caos (×1,15 + corrupção); a corrupção sobe com o uso.']},
  {id:'absoluto',nome:'Caos Absoluto',sub:'Poder primordial',cor:'247,199,128',desc:['Poderes ×1,3, custo −20%, alcance +20%, áreas e duração +25%, telecinese com +2 alvos, resistências maiores.','Gasta 1,5 de energia por segundo; ao sair, 8 s de recarga. Não libera os feitiços proibidos.']},
];
class ManifestSelector{
  constructor(g){this.g=g;this.open=false;let el=document.getElementById('manifSel');if(!el){el=document.createElement('div');el.id='manifSel';document.body.appendChild(el);}this.el=el;
    el.addEventListener('click',e=>{const b=e.target.closest('[data-mf]');if(b&&!b.classList.contains('off'))this.pick(+b.dataset.mf);else if(e.target===el)this.close();});}
  cur(){const M=this.g.abilities;return M._abs&&M._abs.active?2:M.dk&&M.dk.active?1:0;}
  why(i){const M=this.g.abilities,cur=this.cur();if(i===cur)return'ativa';if(i===2&&M.abs&&M.abs.cd>0)return`recarga ${M.abs.cd.toFixed(1)} s`;
    if(M.find('mira_dk_ativar')||M.find('mira_abs_ativar')||M.find('mira_abs_retorno'))return'transformação em andamento';return null;}
  show(){const g=this.g,M=g.abilities;if(g.state!=='playing'||!g.player.combat.alive)return;if(M.targeting)M.targeting=null;for(const r of M.runs.slice())if(r.phase==='carregamento')M.cancel(r,'seletor de manifestações');
    this.open=true;g.state='manif';g.input.mouse.buttons.fill(false);if(g.abilityHud.quick)g.abilityHud.closeQuick(false);this.render();this.el.classList.add('open');}
  render(){const cur=this.cur(),c=MANIF_LIST[cur].cor;this.el.style.setProperty('--mf',c);
    this.el.innerHTML=`<div class="mf-box"><div class="mf-h">Manifestações <span>a simulação está pausada · 1–3 ou clique escolhem · V ou Esc fecham</span></div><div class="mf-row">${MANIF_LIST.map((m,i)=>{const w=this.why(i);
      return`<div class="mf-card${i===cur?' cur':''}${w&&w!=='ativa'?' off':''}" data-mf="${i}" style="--c:${m.cor}"><div class="mf-k">${i+1}</div><div class="mf-n">${m.nome}</div><div class="mf-s">${m.sub}</div><ul>${m.desc.map(d=>`<li>${d}</li>`).join('')}</ul><div class="mf-st">${w==='ativa'?'Ativa agora':w?w:i===0?'Voltar a esta forma':'Manifestar'}</div></div>`;}).join('')}</div></div>`;}
  close(){if(!this.open)return;const g=this.g;this.open=false;this.el.classList.remove('open');if(g.state==='manif')g.state='playing';g.input.mouse.buttons.fill(false);g.input.queue=g.input.queue.filter(a=>!a.mouse);g.acc=0;g.canvas.focus();}
  pick(i){const g=this.g,M=g.abilities,w=this.why(i);if(w==='ativa'){this.close();return;}if(w){M.note(`Manifestação: ${w}`);this.render();return;}this.close();const A=M.abs,dk=M.dk;
    if(i===0){if(A&&A.active)A.leave();else if(dk&&dk.active)dk.deactivate();}
    else if(i===1){if(A&&A.active)A.deactivate(true);dk.press();}
    else if(i===2){if(dk&&dk.active)dk.deactivate(true);A.start();}}
  update(){if(this.open&&this.g.state!=='manif'){this.open=false;this.el.classList.remove('open');}}
}
// V: na Mira abre o seletor; nas outras personagens segue o comportamento anterior. Possessão, sonho e forma astral continuam bloqueando.
{const DP=AbilityManager.prototype.dkPress;AbilityManager.prototype.dkPress=function(){const g=this.g;if(!this.abs||this.o!==g.player||!g.manifSel)return DP.call(this);
  if(this.dim&&(this.dim.dream||this.dim.possess||this.dim.astral))return DP.call(this);g.manifSel.show();};}
