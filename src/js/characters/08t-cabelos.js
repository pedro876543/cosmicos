/* ---------- 8T. CABELOS ANCORADOS EM 3D (ETAPA 14.1A) ----------
   Substitui, para Mira, Mira Darkhold e Nara (e futuras manifestações com orient16), a cadeia de pontos desenhada na tela por mechas
   simuladas no espaço da pose: cada mecha nasce num ponto do couro cabeludo, cai com gravidade, colide com a cabeça e com o tronco, não
   passa na frente do rosto e é desenhada atrás ou na frente do corpo conforme a sua profundidade real. A tabela HAIR16 (ou a tabela própria da forma, 'hair16'/'hairStates', como no Caos Absoluto) dá a cada uma das
   16 vistas o seu caimento, volume e abertura. Os estados (repouso, caminhada, corrida, levitação, voo lento/rápido, subida, descida,
   conjuração e transformação) mudam a forma de repouso das mechas; a física limita distância, rotação e elasticidade. NPCs não mudam. */

// 8T.1 Parâmetros por orientação (vistas de frente: mechas laterais sobre os ombros; costas: massa completa; perfil: caimento para trás)
const HAIR16=ORIENT16.map(v=>{const sy=Math.sin(v.yaw),sx=Math.cos(v.yaw),fr=Math.max(0,sy),bk=Math.max(0,-sy),sd=Math.abs(sx);
  return{k:v.k,nome:v.nome,view:v.view,drape:+(0.75*fr*fr+0.15*sd*fr).toFixed(3),volume:+(0.88+0.08*bk+0.06*sd).toFixed(3),spread:+(0.8+0.2*fr+0.05*bk).toFixed(3),back:+(0.35+0.4*sd+0.25*bk).toFixed(3)};});
const HAIR_STATES={repouso:'Repouso',caminhada:'Caminhada',corrida:'Corrida',levitacao:'Levitação',vooLento:'Voo lento',vooRapido:'Voo acelerado',subida:'Subida',descida:'Descida',conjuracao:'Conjuração',transformacao:'Transformação'};
const v3sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});

// 8T.2 Estado do cabelo a partir da animação atual
function hairState(ch){const fp=ch._flyPose,ab=ch.abilities,cast=ab&&((ab.runs&&ab.runs.some(r=>r.phase!=='recuperacao'))||(ab.tk&&ab.tk.grip&&ab.tk.grip.length>0)),act=ch.combat&&ch.combat.action;
  if(ch._hairBurst>0)return'transformacao';if(fp){if(fp.kind==='up'||fp.kind==='takeoff')return'subida';if(fp.kind==='down'||fp.kind==='dive'||fp.kind==='land')return'descida';if(fp.kind==='fast')return'vooRapido';if(fp.kind==='slow')return'vooLento';return'levitacao';}
  if(cast||(act&&act.kind==='bolt')||(ch.anim&&ch.anim.layers.upper&&ch.anim.layers.upper.name&&!ch.carrying))return'conjuracao';const sp=Math.hypot(ch.vx||0,ch.vy||0);return sp>150?'corrida':sp>18?'caminhada':'repouso';}
// Como cada estado molda as mechas: lift (flutuação), drop (queda), wind (arrasto do movimento), sway (oscilação), drape (sobre os ombros), stiff (rigidez)
const HAIR_STATE_P={
  repouso:{lift:0,drop:1,wind:0.012,sway:0.25,drape:1,stiff:1},
  caminhada:{lift:0,drop:1,wind:0.016,sway:0.2,drape:0.9,stiff:0.95},
  corrida:{lift:0.05,drop:0.95,wind:0.016,sway:0.12,drape:0.55,stiff:0.85},
  levitacao:{lift:0.35,drop:0.8,wind:0.014,sway:0.45,drape:0.6,stiff:0.8},
  vooLento:{lift:0.2,drop:0.8,wind:0.02,sway:0.25,drape:0.35,stiff:0.85},
  vooRapido:{lift:0.1,drop:0.55,wind:0.028,sway:0.1,drape:0.1,stiff:0.9},
  subida:{lift:0,drop:1.05,wind:0.016,sway:0.1,drape:0.4,stiff:0.9},
  descida:{lift:0.55,drop:0.6,wind:0.016,sway:0.2,drape:0.3,stiff:0.85},
  conjuracao:{lift:0.5,drop:0.88,wind:0.014,sway:0.5,drape:0,stiff:0.8},
  transformacao:{lift:1,drop:0.65,wind:0.01,sway:0.8,drape:0,stiff:0.7},
};

// 8T.3 Simulação
class HairRig{
  constructor(ch){this.rig=true;this.def=ch.def;this.form=ch.form;this.t=0;this.str=[];this.P=Object.assign({},HAIR_STATE_P.repouso);this.view=Object.assign({},HAIR16[4]);this.state='repouso';}
  build(ch,pose){const H=ch.look.hair,n=H.strands||8,m=6,len=(H.len||18)*1.05;this.n=n;this.m=m;this.seg=len/m;this.len=len;this.str=[];
    for(let i=0;i<n;i++){const u=n>1?(i/(n-1))*2-1:0;this.str.push({u,side:Math.sign(u)||1,pts:[],front:false,depth:0});}this.place(ch,pose,true);}
  frame(ch,pose){const hd=pose.hd,l=Math.hypot(hd.x,hd.y)||1,f={x:hd.x/l,y:hd.y/l},R={x:-f.y,y:f.x};return{H:pose.Hc,f,R,r:ch.def.body.headR};}
  anchor(F,s){const th=s.u*1.75,el=0.38-0.5*Math.abs(s.u),cx=-F.f.x*Math.cos(th)+F.R.x*Math.sin(th),cy=-F.f.y*Math.cos(th)+F.R.y*Math.sin(th),rr=F.r*0.92;
    return{x:F.H.x+cx*rr*Math.cos(el),y:F.H.y+cy*rr*Math.cos(el),z:F.H.z+F.r*Math.sin(el),dx:cx,dy:cy};}
  // forma de repouso da mecha (para onde cada ponto tende), já com o estado, a vista e o movimento
  target(ch,pose,F,s,A,k,wind,dz){const P=this.P,V=this.view,H=ch.look.hair,sl=k*this.seg,q=sl/this.len,i=this.str.indexOf(s),t=this.t;
    const near=s.side*F.f.x,side=clamp((Math.abs(s.u)-0.45)/0.45,0,1),dr=V.drape*P.drape*side*(1+0.5*near),vol=V.volume*(H.width||1);
    const out=F.r*(0.4*vol*V.spread)*Math.min(1,sl/(this.seg*1.6))+P.lift*sl*0.32*(0.6+(H.float||0)),bk=F.r*V.back*Math.min(1,sl/(F.r*2))*(1-dr);
    const fw=F.r*1.5*dr*Math.min(1,sl/(F.r*2.2)),sw=Math.sin(t*1.3+i*0.9+k*0.6)*P.sway*q*(1+(H.float||0)),drop=sl*P.drop*(1-0.25*P.lift*(H.float||0.2));
    let x=A.x+A.dx*out-F.f.x*bk+F.f.x*fw+F.R.x*s.side*dr*F.r*0.5+F.R.x*sw,y=A.y+A.dy*out-F.f.y*bk+F.f.y*fw+F.R.y*s.side*dr*F.r*0.5+F.R.y*sw,z=A.z-drop;
    x+=wind.x*q;y+=wind.y*q;z+=dz*q+Math.sin(t*1.7+i+k*0.7)*P.lift*q*0.6*(H.float||0.2);return{x,y,z};}
  place(ch,pose,hard){const F=this.frame(ch,pose);for(const s of this.str){const A=this.anchor(F,s);if(hard||!s.pts.length){s.pts=[];for(let k=0;k<=this.m;k++){const T=k?this.target(ch,pose,F,s,A,k,{x:0,y:0},0):A;s.pts.push({x:T.x,y:T.y,z:T.z,px:T.x,py:T.y,pz:T.z});}}}}
  update(ch,dt,pose){this.t+=dt;const F=this.frame(ch,pose),H=ch.look.hair,ya=Math.atan2(F.f.y,F.f.x);if(this.ry==null)this.ry=ya;this.ry+=clamp(angDiff(this.ry,ya),-6*dt,6*dt);
    const Fr={H:F.H,r:F.r,f:{x:Math.cos(this.ry),y:Math.sin(this.ry)}};Fr.R={x:-Fr.f.y,y:Fr.f.x};
    // estado e vista (transições suaves dos parâmetros)
    this.state=hairState(ch);const FD=ch.def.forms&&ch.def.forms[ch.form],Pt=((FD&&FD.hairStates)||HAIR_STATE_P)[this.state]||HAIR_STATE_P[this.state],Vt=((FD&&FD.hair16)||HAIR16)[orientIndex(ch.dir16?ch.dir16.disp.headYaw:ch.headYaw)],kp=1-Math.exp(-6*dt);
    for(const key in Pt)this.P[key]+=(Pt[key]-this.P[key])*kp;for(const key of['drape','volume','spread','back'])this.view[key]+=(Vt[key]-this.view[key])*kp;this.view.k=Vt.k;
    if(ch.anim&&ch.anim.layers.upper&&this.state!=='conjuracao')this.P.drape+=(0-this.P.drape)*kp; // braços em ação: mechas vão para as costas
    // movimento: o cabelo fica para trás da velocidade (limitado), e reage à subida e à descida
    const vx=(ch.vx||0)+(ch.kv?ch.kv.x:0),vy=(ch.vy||0)+(ch.kv?ch.kv.y:0),fly=ch.abilities&&ch.abilities.fly,dzv=fly&&ch._flyPose?fly.dz||0:0;
    let wx=-vx*this.P.wind*this.len*0.06,wy=-vy*this.P.wind*this.len*0.06;const wl=Math.hypot(wx,wy),wm=this.len*0.75;if(wl>wm){wx*=wm/wl;wy*=wm/wl;}const dz=clamp(-dzv*0.03,-this.len*0.25,this.len*0.35);
    const stiffBase=this.P.stiff;
    // torso para colisão: elipsoide entre os ombros
    const S0=pose.arms[0].S,S1=pose.arms[1].S,lat=norm(S1.x-S0.x,S1.y-S0.y),hw=Math.hypot(S1.x-S0.x,S1.y-S0.y)/2+1.3,tz=ch.def.body.torso||8,Tc={x:(S0.x+S1.x)/2,y:(S0.y+S1.y)/2,z:(S0.z+S1.z)/2-tz*0.38},ta=hw,tb=2.8,tc=tz*0.62;
    const fw={x:-lat.y,y:lat.x};
    if(!this.lastA)this.lastA={};for(const s of this.str){const A=this.anchor(F,s),p0=s.pts[0];if(!this.lastA[s.u])this.lastA[s.u]={x:A.x,y:A.y,z:A.z};
      if(Math.hypot(s.pts[1].x-A.x,s.pts[1].y-A.y,s.pts[1].z-A.z)>this.seg*3){this.ry=null;this.place(ch,pose,true);return;} // teleporte
      p0.x=p0.px=A.x;p0.y=p0.py=A.y;p0.z=p0.pz=A.z;
      for(let k=1;k<=this.m;k++){const p=s.pts[k],T=this.target(ch,pose,Fr,s,A,k,{x:wx,y:wy},dz),st=1-Math.exp(-dt*(16-k*1.7)*stiffBase);
        let ux=(p.x-p.px)*0.65,uy=(p.y-p.py)*0.65,uz=(p.z-p.pz)*0.65;const ul=Math.hypot(ux,uy,uz),um=this.seg*0.7;if(ul>um){ux*=um/ul;uy*=um/ul;uz*=um/ul;}
        p.px=p.x;p.py=p.y;p.pz=p.z;let mx=ux+(T.x-p.x)*st,my=uy+(T.y-p.y)*st,mz=uz+(T.z-p.z)*st;const ml=Math.hypot(mx,my,mz),mm=this.seg*0.55;if(ml>mm){mx*=mm/ml;my*=mm/ml;mz*=mm/ml;}p.x+=mx;p.y+=my;p.z+=mz;}
      this.lastA[s.u]={x:A.x,y:A.y,z:A.z};
      for(let it=0;it<2;it++)for(let k=1;k<=this.m;k++){const a=s.pts[k-1],p=s.pts[k];
        // comprimento fixo do segmento (sem esticar nem encolher)
        let dx=p.x-a.x,dy=p.y-a.y,dzz=p.z-a.z,d=Math.hypot(dx,dy,dzz)||1e-4,f=this.seg/d;p.x=a.x+dx*f;p.y=a.y+dy*f;p.z=a.z+dzz*f;
        // limite de dobra: a mecha não dobra mais que ~75° entre segmentos
        if(k>=2){const b=s.pts[k-2],ex=a.x-b.x,ey=a.y-b.y,ez=a.z-b.z,el=Math.hypot(ex,ey,ez)||1e-4,cs=(dx*ex+dy*ey+dzz*ez)/(d*el);if(cs<0.26){p.x=a.x+(dx*f*0.5+ex/el*this.seg*0.5);p.y=a.y+(dy*f*0.5+ey/el*this.seg*0.5);p.z=a.z+(dzz*f*0.5+ez/el*this.seg*0.5);}}
        // cabeça: as mechas ficam fora dela
        let hx=p.x-F.H.x,hy=p.y-F.H.y,hz=p.z-F.H.z,hd=Math.hypot(hx,hy,hz),hr=F.r*1.06;if(hd<hr){const g=hr/(hd||1e-4);p.x=F.H.x+hx*g;p.y=F.H.y+hy*g;p.z=F.H.z+hz*g;}const SOFT=k>2?0.5:1;
        // rosto: na altura da cabeça e do pescoço nada passa na frente do rosto; abaixo, só pelas laterais (sobre os ombros)
        hx=p.x-F.H.x;hy=p.y-F.H.y;const fwd=hx*F.f.x+hy*F.f.y,lt=hx*F.R.x+hy*F.R.y,need=p.z>F.H.z-F.r*1.7?F.r*1.08:ta*0.55;
        if(fwd>-F.r*0.15&&Math.abs(lt)<need){const nl=((Math.sign(lt)||s.side)*need-lt)*SOFT;p.x+=F.R.x*nl;p.y+=F.R.y*nl;}
        if(p.z>F.H.z-F.r*1.7&&fwd>F.r*0.55){const c2=(fwd-F.r*0.55)*SOFT;p.x-=F.f.x*c2;p.y-=F.f.y*c2;}
        // tronco
        const lx=p.x-Tc.x,ly=p.y-Tc.y,lz=p.z-Tc.z,L1=lx*lat.x+ly*lat.y,L2=lx*fw.x+ly*fw.y,qq=(L1/ta)**2+(L2/tb)**2+(lz/tc)**2;if(qq<1){const g=1/Math.sqrt(qq||1e-4),n1=L1*g,n2=L2*g;p.x+=(Tc.x+lat.x*n1+fw.x*n2-p.x)*SOFT;p.y+=(Tc.y+lat.y*n1+fw.y*n2-p.y)*SOFT;p.z+=(Tc.z+lz*g-p.z)*SOFT;}
        if(p.z<0.5)p.z=0.5;}
      // camada: atrás ou na frente do corpo conforme a profundidade real (com histerese para não piscar)
      let dsum=0;for(let k=1;k<=this.m;k++)dsum+=s.pts[k].y;s.depth=dsum/this.m-pose.C.y;if(s.front&&s.depth<-0.25)s.front=false;else if(!s.front&&s.depth>0.25)s.front=true;}}
}
Character.prototype.hairInfo=function(){const S=this.hairSim;return S&&S.rig?{estado:HAIR_STATES[S.state],vista:ORIENT16[S.view.k].nome,mechas:S.n,frente:S.str.filter(s=>s.front).length}:null;};
{const U=Character.prototype.updateHair;Character.prototype.updateHair=function(dt){if(!(this.def&&this.def.orient16))return U.call(this,dt);const pose=this.lastPose;if(!pose)return;
  if(this._hairForm!==undefined&&this._hairForm!==this.form)this._hairBurst=1.2;this._hairForm=this.form;if(this._hairBurst>0)this._hairBurst=Math.max(0,this._hairBurst-dt);
  let S=this.hairSim;if(!S||!S.rig||S.def!==this.def||S.form!==this.form||S.n!==(this.look.hair.strands||8)){const old=S&&S.rig?S:null;S=this.hairSim=new HairRig(this);S.build(this,pose);if(old){S.state=old.state;Object.assign(S.P,old.P);}}
  S.update(this,Math.min(dt,0.05),pose);};}

// 8T.4 Desenho: mechas atrás do corpo (antes das pernas) e na frente (depois do corpo, antes do rosto); topo da cabeça com ordem conforme a vista
function drawHairRig(c,o,front){const a=o.a,S=a.hairSim,P=a.lastPose;if(!S||!S.rig||!P)return;const H=o.L.hair,ry=P.root.y,pr=p=>({x:p.x,y:ry+(p.y-ry)*FS-p.z}),t=S.t,wv=H.wave||0;
  const L=S.str.filter(s=>s.front===front).sort((p,q)=>p.depth-q.depth),w0=o.r*0.54*(H.width||1)*S.view.volume,F=S.frame(a,P);
  // a simulação usa a pose do quadro anterior: cada mecha é deslocada inteira até a raiz atual, para nunca se soltar da cabeça
  for(const s of L){const A=S.anchor(F,s),q0=s.pts[0],ox=A.x-q0.x,oy=A.y-q0.y,oz=A.z-q0.z,pts=s.pts.map(q=>pr({x:q.x+ox,y:q.y+oy,z:q.z+oz})),n=pts.length,Lf=[],Rt=[],i=S.str.indexOf(s);
    for(let k=0;k<n;k++){const p=pts[k],q=pts[Math.min(n-1,k+1)],pp=pts[Math.max(0,k-1)],dx=q.x-pp.x,dy=q.y-pp.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=w0*(1-k/n*0.75),wav=Math.sin(k*1.4+i*0.9+t*1.1)*wv*0.6*(k/n);
      Lf.push([p.x+nx*(w+wav),p.y+ny*(w+wav)]);Rt.push([p.x-nx*(w-wav),p.y-ny*(w-wav)]);}
    c.fillStyle=Math.abs(s.u)>0.6?H.dark:H.color;c.beginPath();c.moveTo(Lf[0][0],Lf[0][1]);for(let k=1;k<n;k++)c.quadraticCurveTo(Lf[k-1][0],Lf[k-1][1],(Lf[k-1][0]+Lf[k][0])/2,(Lf[k-1][1]+Lf[k][1])/2);
    const tip=pts[n-1];c.lineTo(tip.x,tip.y+0.6);for(let k=n-1;k>0;k--)c.quadraticCurveTo(Rt[k][0],Rt[k][1],(Rt[k-1][0]+Rt[k][0])/2,(Rt[k-1][1]+Rt[k][1])/2);c.lineTo(Rt[0][0],Rt[0][1]);c.closePath();c.fill();
    if(i%2===0){c.strokeStyle=H.light;c.globalAlpha=0.4;c.lineWidth=0.45;c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(let k=1;k<n-1;k++)c.lineTo(pts[k].x,pts[k].y);c.stroke();c.globalAlpha=1;}}}
function drawHairCap(c,o){const{h,hd,r,L}=o,H=L.hair,away=hd.y<-0.3;c.fillStyle=H.color;ell(c,h.x-hd.x*0.9,h.y-0.9,r+0.75*(H.width||1),r+0.5);c.fill();
  if(away){c.fillStyle=H.dark;c.globalAlpha=0.45;ell(c,h.x-hd.x*1.2,h.y+0.6,r*0.8,r*0.65);c.fill();c.globalAlpha=1;}
  c.strokeStyle=H.light;c.lineWidth=0.7;c.globalAlpha=0.7;c.beginPath();c.arc(h.x-hd.x*0.9-1,h.y-1.6,r*0.62,Math.PI*1.1,Math.PI*1.65);c.stroke();c.globalAlpha=1;}
{const F0=HairStyles.flow,U0=HairStyles.flowUnder;
  HairStyles.flowUnder=function(c,o){const S=o.a&&o.a.hairSim;if(S&&S.rig)return drawHairRig(c,o,false);return U0.call(this,c,o);};
  HairStyles.flow=function(c,o){const S=o.a&&o.a.hairSim;if(!(S&&S.rig))return F0.call(this,c,o);if(o.hd.y<-0.3){drawHairCap(c,o);drawHairRig(c,o,true);}else{drawHairRig(c,o,true);drawHairCap(c,o);}};}
window.HAIR16=HAIR16;window.HairRig=HairRig;