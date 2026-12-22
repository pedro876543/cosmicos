/* ---------- 7B. FÍSICA 2D COM ALTURA (X, Y, Z) ---------- */
/* Tipos de corpo: estático (colisores do mapa), dinâmico (forças, impulsos, atrito, gravidade, rotação),
   cinemático (movido por controles ou sistemas) e sensor (detecta presença sem bloquear). */
const PHYS={gravity:700,slop:0.25,percent:0.65,iterations:4,playerStrength:90000,pushPower:2.2e6,sleepV:1.5,sleepTime:0.5,maxSub:4,cell:48,carryMax:25};
function obbAxes(a){const c=Math.cos(a),s=Math.sin(a);return[{x:c,y:s},{x:-s,y:c}];}
function obbCorners(o){const[u,v]=obbAxes(o.angle||0);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>({x:o.x+u.x*o.hw*i+v.x*o.hd*j,y:o.y+u.y*o.hw*i+v.y*o.hd*j}));}
function shapeOf(c){if(c.type==='rect')return{type:'obb',x:c.x+c.w/2,y:c.y+c.h/2,hw:c.w/2,hd:c.h/2,angle:0};return c;}
function circleVs(cx,cy,r,s){
  if(s.type==='circle'){const dx=cx-s.x,dy=cy-s.y,d=Math.hypot(dx,dy),m=r+s.r;if(d>=m)return null;const nx=d>1e-6?dx/d:0,ny=d>1e-6?dy/d:1;return{nx,ny,depth:m-d,px:s.x+nx*s.r,py:s.y+ny*s.r};}
  if(s.type==='rect')s=shapeOf(s);
  const[u,v]=obbAxes(s.angle||0),dx=cx-s.x,dy=cy-s.y,lx=dx*u.x+dy*u.y,ly=dx*v.x+dy*v.y;
  const qx=clamp(lx,-s.hw,s.hw),qy=clamp(ly,-s.hd,s.hd),ex=lx-qx,ey=ly-qy,d2=ex*ex+ey*ey;
  if(d2>=r*r)return null;
  let nlx,nly,depth;
  if(d2>1e-9){const d=Math.sqrt(d2);nlx=ex/d;nly=ey/d;depth=r-d;}
  else{const px=s.hw-Math.abs(lx),py=s.hd-Math.abs(ly);if(px<py){nlx=Math.sign(lx)||1;nly=0;depth=px+r;}else{nlx=0;nly=Math.sign(ly)||1;depth=py+r;}}
  return{nx:u.x*nlx+v.x*nly,ny:u.y*nlx+v.y*nly,depth,px:s.x+u.x*qx+v.x*qy,py:s.y+u.y*qx+v.y*qy};
}
function pointInObb(p,o){const[u,v]=obbAxes(o.angle||0),dx=p.x-o.x,dy=p.y-o.y;return Math.abs(dx*u.x+dy*u.y)<=o.hw+0.01&&Math.abs(dx*v.x+dy*v.y)<=o.hd+0.01;}
function obbVsObb(A,B){
  const axes=[...obbAxes(A.angle||0),...obbAxes(B.angle||0)],ca=obbCorners(A),cb=obbCorners(B);let best=1e9,bn=null;
  for(const ax of axes){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of ca){const d=p.x*ax.x+p.y*ax.y;a0=Math.min(a0,d);a1=Math.max(a1,d);}for(const p of cb){const d=p.x*ax.x+p.y*ax.y;b0=Math.min(b0,d);b1=Math.max(b1,d);}
    const o=Math.min(a1,b1)-Math.max(a0,b0);if(o<=0)return null;if(o<best){best=o;bn=ax;}}
  let nx=bn.x,ny=bn.y;if((B.x-A.x)*nx+(B.y-A.y)*ny<0){nx=-nx;ny=-ny;}
  const pts=cb.filter(p=>pointInObb(p,A)).concat(ca.filter(p=>pointInObb(p,B)));
  let px=(A.x+B.x)/2,py=(A.y+B.y)/2;if(pts.length){px=0;py=0;for(const p of pts){px+=p.x;py+=p.y;}px/=pts.length;py/=pts.length;}
  return{nx,ny,depth:best,px,py};
}
function shapeVs(A,B){if(A.type==='circle'){const r=circleVs(A.x,A.y,A.r,B);return r?{nx:-r.nx,ny:-r.ny,depth:r.depth,px:r.px,py:r.py}:null;}if(B.type==='circle')return circleVs(B.x,B.y,B.r,A);return obbVsObb(A,B);}
function shapeAABB(s){if(s.type==='circle')return{x:s.x-s.r,y:s.y-s.r,w:s.r*2,h:s.r*2};const c=obbCorners(s);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of c){x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y);}return{x:x0,y:y0,w:x1-x0,h:y1-y0};}

class PhysicsBody extends Entity{
  constructor(o){
    super(o.kind);this.isStatic=false;this.type=o.type||'dynamic';this.name=o.name;this.inspect=o.inspect||null;this.arch=o.arch||null;
    this.shapeType=o.shape;this.hw=o.hw||0;this.hd=o.hd||0;this.r=o.r||0;this.h=o.h;
    this.x=this.px=o.x;this.y=this.py=o.y;this.z=this.pz=o.z||0;this.angle=this.pa=o.angle||0;
    this.vx=0;this.vy=0;this.vz=0;this.av=0;this.fx=0;this.fy=0;this.fz=0;this.torque=0;
    const M=MATERIALS[o.material]||MATERIALS.madeira;
    this.mass=o.mass;this.invMass=this.type==='dynamic'?1/o.mass:0;
    const I=o.shape==='circle'?0.5*o.mass*o.r*o.r:o.mass*((2*o.hw)**2+(2*o.hd)**2)/12;this.inertia=I;this.invI=this.type==='dynamic'&&!o.noRotate?1/I:0;
    this.friction=o.friction??M.friction;this.staticFriction=o.staticFriction??this.friction*1.3;this.restitution=o.restitution??M.elasticity;
    this.linDamp=o.linDamp??0.15;this.angFriction=o.angFriction??6;this.roll=!!o.roll;
    this.material=o.material;this.paint=o.paint;this.colors=o.colors||{};this.onGround=true;this.support=0;
    this.sleeping=!!o.sleeping;this.sleepT=0;this.carried=false;this.pickable=!!o.pickable&&o.mass<=PHYS.carryMax;
    this.props=makeProps({material:o.material,mass:o.mass,mobility:this.type==='dynamic'?'movel':this.type==='kinematic'?'pesado':'fixo',category:o.category,integrity:o.integrity,pickable:this.pickable},this);
    this.props.bodyType=this.type;this.integrityMax=this.integrity=this.props.integrityMax;this.state='intacto';
  }
  get shape(){return this.shapeType==='circle'?{type:'circle',x:this.x,y:this.y,r:this.r}:{type:'obb',x:this.x,y:this.y,hw:this.hw,hd:this.hd,angle:this.angle};}
  get collider(){return this.shape;}
  set collider(v){}
  get sortY(){return this.y+(this.shapeType==='circle'?this.r*0.5:Math.abs(Math.sin(this.angle))*this.hw*0.5+Math.abs(Math.cos(this.angle))*this.hd*0.5);}
  set sortY(v){}
  get bounds(){const a=shapeAABB(this.shape);return{x:a.x-4,y:a.y-this.z-this.h-4,w:a.w+8,h:a.h+this.z+this.h+8};}
  set bounds(v){}
  applyForce(fx,fy,fz=0){this.fx+=fx;this.fy+=fy;this.fz+=fz;this.sleeping=false;}
  applyImpulse(jx,jy,jz=0,px,py){if(!this.invMass)return;this.sleeping=false;this.vx+=jx*this.invMass;this.vy+=jy*this.invMass;this.vz+=jz*this.invMass;if(px!=null&&this.invI)this.av+=((px-this.x)*jy-(py-this.y)*jx)*this.invI;}
  applyTorque(t){this.torque+=t;this.sleeping=false;}
  update(){}
  ipos(a){return{x:lerp(this.px,this.x,a),y:lerp(this.py,this.y,a),z:lerp(this.pz,this.z,a),angle:this.pa+angDiff(this.pa,this.angle)*a};}
  drawShadow(c,alpha){const p=this.ipos(alpha),k=1/(1+p.z/50),ox=(p.z+this.h*0.5)*LIGHT.x,oy=(p.z+this.h*0.5)*LIGHT.y;
    c.fillStyle=`rgba(0,0,0,${0.3*k})`;
    if(this.shapeType==='circle'){ell(c,p.x+ox,p.y+oy,this.r*(0.9+0.1*k),this.r*0.75*(0.9+0.1*k));c.fill();}
    else{const cs=obbCorners({x:p.x+ox,y:p.y+oy,hw:this.hw,hd:this.hd,angle:p.angle});c.beginPath();cs.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.fill();}}
  draw(c,t,alpha){if(this.sleeping&&!this.carried&&BODY_CACHEABLE.has(this.paint)&&this.drawCached(c))return;this.paintAt(c,this.ipos(alpha),t);}
  paintAt(c,p,t){(BodyPainters[this.paint]||BodyPainters.crate).call(BodyPainters,c,this,p,t);if(this.state!=='intacto')BodyPainters.cracks(c,this,p);}
  // Objeto parado: desenhado uma vez em uma imagem na escala da tela e reaproveitado até mudar (posição, giro, estado, cor, tamanho ou zoom)
  drawCached(c){const g=window.SWP,Z=g&&g.renderer&&g.renderer._sc,T=g&&g.camera&&g.camera._t;if(!Z||!Z.on||!T||c!==g.renderer.c)return false;const s=T.s,C=this.colors;let K=this._bc;
    if(!K||Math.abs(K.s-s)>s*1.5e-4||K.x!==this.x||K.y!==this.y||K.z!==this.z||K.a!==this.angle||K.st!==this.state||K.pt!==this.paint||K.c!==C||K.cb!==C.body||K.ct!==C.top||K.cs!==C.side||K.h!==this.h||K.w!==this.hw||K.d!==this.hd||K.r!==this.r){
      if((Z.bodyF===Z.frame?Z.bodyN:0)>=6)return false;if(Z.bodyF!==Z.frame){Z.bodyF=Z.frame;Z.bodyN=0;}Z.bodyN++;
      const R=Math.max(this.r,Math.hypot(this.hw,this.hd))+14,x0=Math.floor((this.x-R)*s),y0=Math.floor((this.y-this.z-this.h-20)*s),W=Math.ceil(R*2*s)+1,H=Math.ceil((this.h+20+R)*s)+1,cv=K&&K.cv.width===W&&K.cv.height===H?K.cv:makeCanvas(W,H),q=cv.getContext('2d');
      q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);q.setTransform(s,0,0,s,-x0,-y0);this.paintAt(q,{x:this.x,y:this.y,z:this.z,angle:this.angle},0);
      K=this._bc={s,x:this.x,y:this.y,z:this.z,a:this.angle,st:this.state,pt:this.paint,c:C,cb:C.body,ct:C.top,cs:C.side,h:this.h,w:this.hw,d:this.hd,r:this.r,cv,x0,y0};}
    const m=c.getTransform();if(m.a!==s||m.e!==T.tx||m.f!==T.ty||m.b)return false;c.setTransform(1,0,0,1,0,0);c.drawImage(K.cv,K.x0+T.tx,K.y0+T.ty);c.setTransform(s,0,0,s,T.tx,T.ty);return true;}
  pickRect(){const a=shapeAABB(this.shape);return{x:a.x,y:a.y-this.z-this.h,w:a.w,h:a.h+this.h};}
  outline(c){if(this.shapeType==='circle'){c.beginPath();c.arc(this.x,this.y-this.z,this.r+4,0,TAU);c.stroke();return;}
    const cs=obbCorners({x:this.x,y:this.y-this.z,hw:this.hw+3,hd:this.hd+3,angle:this.angle});c.beginPath();cs.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.stroke();}
}
// Pintores que não dependem do tempo: o resultado pode ser guardado em imagem quando o objeto está em repouso
const BODY_CACHEABLE=new Set(['crate','cardboard','brick','metal','heavy','barrier','chair','table','bin','barrel','bottle','stone','vase','cone','ball']);
// Pintores procedurais dos corpos físicos (rotação, altura e estado em tempo real)
const BodyPainters={
  box(c,b,p,top,side,detail){
    const cs=obbCorners({x:p.x,y:p.y,hw:b.hw,hd:b.hd,angle:p.angle}),zb=p.z,zt=p.z+b.h;
    for(let i=0;i<4;i++){const a=cs[i],d=cs[(i+1)%4],nx=d.y-a.y,ny=-(d.x-a.x),l=Math.hypot(nx,ny)||1;if(ny/l<=0.02)continue;
      const lit=clamp(0.75+(-(nx/l)*0.55+(ny/l)*0.15)*0.4,0.45,1.05);c.fillStyle=side;c.beginPath();c.moveTo(a.x,a.y-zb);c.lineTo(d.x,d.y-zb);c.lineTo(d.x,d.y-zt);c.lineTo(a.x,a.y-zt);c.closePath();c.fill();
      c.fillStyle=lit<0.75?`rgba(0,0,0,${0.75-lit})`:`rgba(255,255,255,${(lit-0.75)*0.5})`;c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=0.6;c.stroke();}
    c.save();c.beginPath();cs.forEach((q,i)=>i?c.lineTo(q.x,q.y-zt):c.moveTo(q.x,q.y-zt));c.closePath();c.fillStyle=top;c.fill();c.clip();
    c.translate(p.x,p.y-zt);c.rotate(p.angle);if(detail)detail(c,b.hw,b.hd);c.restore();
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=0.7;c.beginPath();cs.forEach((q,i)=>i?c.lineTo(q.x,q.y-zt):c.moveTo(q.x,q.y-zt));c.closePath();c.stroke();
  },
  cyl(c,b,p,col,top){const r=b.r,zb=p.z,zt=p.z+b.h,x=p.x,y=p.y;const g=c.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,shade(col,.25));g.addColorStop(0.45,col);g.addColorStop(1,shade(col,-.45));
    c.fillStyle=g;c.fillRect(x-r,y-zt,r*2,b.h);ell(c,x,y-zb,r,r*0.5);c.fill();c.fillStyle=top||shade(col,.18);ell(c,x,y-zt,r,r*0.5);c.fill();},
  cracks(c,b,p){const k=b.state==='danificado'?0.5:0.85,rng=new RNG(b.id*31+7),cx=p.x,cy=p.y-p.z-b.h*0.6,R=Math.max(b.r||0,b.hw||0,4);
    c.strokeStyle=`rgba(20,15,10,${k})`;c.lineWidth=0.7;for(let i=0;i<(b.state==='danificado'?2:4);i++){let x=cx+rng.range(-R,R)*0.4,y=cy+rng.range(-R,R)*0.3;c.beginPath();c.moveTo(x,y);for(let j=0;j<3;j++){x+=rng.range(-R,R)*0.45;y+=rng.range(-R,R)*0.35;c.lineTo(x,y);}c.stroke();}
    if(b.state==='quebrado'){c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.arc(cx,cy,R*0.75,0,TAU);c.fill();}},
  crate(c,b,p){const C=b.colors;this.box(c,b,p,C.top||'#c9995f',C.side||'#a87a45',(c,hw,hd)=>{c.fillStyle='rgba(0,0,0,.16)';for(let y=-hd+hd*0.5;y<hd;y+=hd*0.5)c.fillRect(-hw,y,hw*2,0.8);
    c.strokeStyle=C.trim||'#8a5f32';c.lineWidth=Math.min(2,hw*0.25);c.strokeRect(-hw+1,-hd+1,hw*2-2,hd*2-2);c.beginPath();c.moveTo(-hw+1,-hd+1);c.lineTo(hw-1,hd-1);c.stroke();});},
  cardboard(c,b,p){this.box(c,b,p,'#c9a26a','#a8834e',(c,hw,hd)=>{c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-hw,-0.4,hw*2,0.8);c.fillStyle='#d8c48e';c.fillRect(-1.2,-hd,2.4,hd*2);c.fillStyle='rgba(60,40,20,.5)';c.font='bold 2.6px sans-serif';c.textAlign='center';c.fillText('▲▲',hw*0.4,hd*0.6);});},
  brick(c,b,p){this.box(c,b,p,'#b4553a','#8e3f2a',(c,hw,hd)=>{c.fillStyle='rgba(0,0,0,.2)';c.fillRect(-hw*0.35,-hd*0.5,hw*0.7,hd);});},
  metal(c,b,p){const C=b.colors;this.box(c,b,p,C.top||'#9aa3ab',C.side||'#6e777f',(c,hw,hd)=>{c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-hw,-hd,hw*2,1.2);
    c.fillStyle='rgba(0,0,0,.18)';for(let x=-hw+3;x<hw;x+=4)c.fillRect(x,-hd,1,hd*2);c.fillStyle='#e0b23a';c.fillRect(-hw+2,-1,hw*2-4,2);c.fillStyle='#222';for(let x=-hw+2;x<hw-2;x+=4)c.fillRect(x,-1,2,2);});},
  heavy(c,b,p){const C=b.colors;this.box(c,b,p,C.top||'#7d8a6a',C.side||'#5d6a4e',(c,hw,hd)=>{c.strokeStyle='#4a4f55';c.lineWidth=2.4;c.strokeRect(-hw+1.2,-hd+1.2,hw*2-2.4,hd*2-2.4);c.beginPath();c.moveTo(-hw,0);c.lineTo(hw,0);c.moveTo(0,-hd);c.lineTo(0,hd);c.stroke();
    c.fillStyle='#d0202c';c.font='bold 5px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('600 KG',0,-hd*0.5);});},
  barrier(c,b,p){this.box(c,b,p,'#e0b23a','#b88a22',(c,hw,hd)=>{c.fillStyle='#1d1d1f';for(let x=-hw;x<hw;x+=8){c.beginPath();c.moveTo(x,-hd);c.lineTo(x+4,-hd);c.lineTo(x+4+hd,hd);c.lineTo(x+hd,hd);c.closePath();c.fill();}});},
  chair(c,b,p){const cs=obbCorners({x:p.x,y:p.y,hw:b.hw,hd:b.hd,angle:p.angle}),z=p.z;c.strokeStyle='#5f666d';c.lineWidth=0.9;
    for(const q of cs){c.beginPath();c.moveTo(q.x,q.y-z);c.lineTo(q.x,q.y-z-7);c.stroke();}
    const back=[cs[0],cs[1]];c.fillStyle='#9aa3ab';c.beginPath();c.moveTo(back[0].x,back[0].y-z-7);c.lineTo(back[1].x,back[1].y-z-7);c.lineTo(back[1].x,back[1].y-z-b.h);c.lineTo(back[0].x,back[0].y-z-b.h);c.closePath();c.fill();c.stroke();
    c.fillStyle='#b9c0c6';c.beginPath();cs.forEach((q,i)=>i?c.lineTo(q.x,q.y-z-7):c.moveTo(q.x,q.y-z-7));c.closePath();c.fill();c.stroke();},
  table(c,b,p){const r=b.r,x=p.x,y=p.y,z=p.z;c.strokeStyle='#4a4f55';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y-z);c.lineTo(x,y-z-b.h);c.stroke();c.fillStyle='#4a4f55';ell(c,x,y-z,3,1.4);c.fill();
    c.fillStyle='#7d5532';ell(c,x,y-z-b.h+1.2,r,r*0.5);c.fill();c.fillStyle='#a87a45';ell(c,x,y-z-b.h,r,r*0.5);c.fill();c.fillStyle='rgba(255,255,255,.15)';ell(c,x-r*0.3,y-z-b.h-r*0.15,r*0.4,r*0.15);c.fill();
    if(b.colors.umbrella){const uy=y-z-b.h-14;c.strokeStyle='#55595f';c.lineWidth=0.9;c.beginPath();c.moveTo(x,y-z-b.h);c.lineTo(x,uy);c.stroke();
      for(let i=0;i<8;i++){c.fillStyle=i%2?'#f3efe6':b.colors.umbrella;c.beginPath();c.moveTo(x,uy);c.ellipse(x,uy+2,12,6,0,i/8*TAU,(i+1)/8*TAU);c.closePath();c.fill();}}},
  bin(c,b,p){this.cyl(c,b,p,'#2f4a3a','#4f7360');const x=p.x,y=p.y-p.z-b.h;c.fillStyle='#1c2a22';ell(c,x,y,b.r*0.68,b.r*0.3);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x-b.r*0.6,y+b.h*0.4,b.r*1.2,1);},
  barrel(c,b,p){const r=b.r,C=b.colors,zb=p.z,zt=p.z+b.h,x=p.x,y=p.y;this.cyl(c,b,p,C.body||'#2c5aa0');
    c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x-r,y-zb-b.h*0.33,r*2,1);c.fillRect(x-r,y-zb-b.h*0.7,r*2,1);
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=0.8;ell(c,x,y-zt,r*0.8,r*0.4);c.stroke();
    c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(x+Math.cos(p.angle)*r*0.45,y-zt+Math.sin(p.angle)*r*0.22,1.1,0,TAU);c.fill();},
  bottle(c,b,p){const x=p.x,y=p.y,z=p.z,col=b.colors.body||'#3f8a5a';c.fillStyle=rgba(col,.85);rrect(c,x-b.r,y-z-b.h*0.62,b.r*2,b.h*0.62,1);c.fill();c.fillRect(x-0.7,y-z-b.h,1.4,b.h*0.4);
    c.fillStyle='rgba(255,255,255,.45)';c.fillRect(x-b.r+0.5,y-z-b.h*0.55,0.6,b.h*0.45);c.fillStyle='#e8dcc0';c.fillRect(x-b.r,y-z-b.h*0.42,b.r*2,1.6);},
  stone(c,b,p){const rng=new RNG(b.id),x=p.x,y=p.y-p.z;c.fillStyle='#8a8476';c.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU+p.angle,rr=b.r*rng.range(0.75,1.05);c.lineTo(x+Math.cos(a)*rr,y-b.h*0.5+Math.sin(a)*rr*0.7);}c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.18)';ell(c,x-b.r*0.3,y-b.h*0.5-b.r*0.3,b.r*0.4,b.r*0.25);c.fill();c.fillStyle='rgba(0,0,0,.2)';ell(c,x+b.r*0.25,y-b.h*0.2,b.r*0.5,b.r*0.25);c.fill();},
  vase(c,b,p){const x=p.x,y=p.y,z=p.z,r=b.r;c.fillStyle='#b8623e';c.beginPath();c.moveTo(x-r*0.7,y-z);c.lineTo(x+r*0.7,y-z);c.lineTo(x+r,y-z-b.h);c.lineTo(x-r,y-z-b.h);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+r*0.2,y-z-b.h,r*0.8,b.h);c.fillStyle='#d0784e';ell(c,x,y-z-b.h,r,r*0.45);c.fill();
    c.fillStyle='#3f7a36';c.beginPath();c.arc(x,y-z-b.h-2.6,3.4,0,TAU);c.fill();c.fillStyle='#e2425c';c.fillRect(x-1.5,y-z-b.h-4.4,1.4,1.4);c.fillRect(x+1,y-z-b.h-3.2,1.4,1.4);},
  cone(c,b,p){const x=p.x,y=p.y,z=p.z,r=b.r;c.fillStyle='#e8611f';c.fillRect(x-r-0.6,y-z-1.6,r*2+1.2,1.6);
    c.beginPath();c.moveTo(x-r*0.9,y-z-1.4);c.lineTo(x+r*0.9,y-z-1.4);c.lineTo(x+0.8,y-z-b.h);c.lineTo(x-0.8,y-z-b.h);c.closePath();c.fill();
    c.fillStyle='#f4f0e6';c.fillRect(x-r*0.62,y-z-b.h*0.45,r*1.24,1.6);c.fillRect(x-r*0.38,y-z-b.h*0.75,r*0.76,1.3);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+0.3,y-z-b.h,r*0.5,b.h-1.4);},
  ball(c,b,p){const r=b.r,C=b.colors,x=p.x,y=p.y-p.z-r;const g=c.createRadialGradient(x-r*0.35,y-r*0.4,r*0.15,x,y,r);g.addColorStop(0,shade(C.body,.5));g.addColorStop(0.6,C.body);g.addColorStop(1,shade(C.body,-.45));
    c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.strokeStyle=C.stripe||'rgba(255,255,255,.75)';c.lineWidth=r*0.35;c.beginPath();c.moveTo(x+Math.cos(p.angle)*r*1.2,y+Math.sin(p.angle)*r*1.2);c.lineTo(x-Math.cos(p.angle)*r*1.2,y-Math.sin(p.angle)*r*1.2);c.stroke();c.restore();
    c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(x-r*0.35,y-r*0.4,r*0.22,0,TAU);c.fill();},
};
// Arquétipos: propriedades reutilizáveis por tipo de objeto (sem comportamentos repetidos por objeto)
const ARCHETYPES={
  bottle:{name:'Garrafa',category:'leve',material:'vidro',shape:'circle',r:2.2,h:8,mass:0.5,integrity:10,paint:'bottle',pickable:true,roll:true,desc:'Garrafa de vidro vazia. Quebra com facilidade.'},
  brick:{name:'Tijolo',category:'leve',material:'alvenaria',shape:'box',hw:4,hd:2.2,h:3.5,mass:2.5,integrity:70,paint:'brick',pickable:true,desc:'Tijolo maciço de barro cozido.'},
  stone:{name:'Pedra',category:'leve',material:'pedra',shape:'circle',r:3.2,h:4,mass:3,integrity:220,paint:'stone',pickable:true,desc:'Pedra solta do tamanho de um punho.'},
  cardboard:{name:'Caixa de papelão',category:'leve',material:'papel',shape:'box',hw:5.5,hd:5,h:9,mass:1.5,integrity:22,paint:'cardboard',pickable:true,desc:'Caixa de papelão fechada com fita. Amassa fácil.'},
  vase:{name:'Vaso pequeno',category:'leve',material:'ceramica',shape:'circle',r:3.4,h:7,mass:2.5,integrity:12,paint:'vase',pickable:true,desc:'Vaso de cerâmica com uma muda florida.'},
  cone:{name:'Cone de trânsito',category:'leve',material:'plastico',shape:'circle',r:3.6,h:11,mass:3,integrity:70,paint:'cone',pickable:true,desc:'Cone de sinalização com faixas refletivas.'},
  chair:{name:'Cadeira',category:'médio',material:'metal',shape:'box',hw:4,hd:4,h:12,mass:5,integrity:90,paint:'chair',pickable:true,desc:'Cadeira dobrável de alumínio.'},
  table:{name:'Mesa de café',category:'médio',material:'madeira',shape:'circle',r:7,h:11,mass:18,integrity:100,paint:'table',pickable:true,desc:'Mesa redonda de calçada.'},
  bin:{name:'Lixeira',category:'médio',material:'plastico',shape:'circle',r:4.5,h:12,mass:28,integrity:80,paint:'bin',desc:'Lixeira pública com tampa. Pesada demais para carregar, mas pode ser empurrada.'},
  crate:{name:'Caixa de madeira',category:'médio',material:'madeira',shape:'box',hw:9,hd:9,h:16,mass:15,integrity:120,paint:'crate',pickable:true,desc:'Caixote de madeira para hortifrúti.'},
  barrel:{name:'Barril',category:'médio',material:'metal',shape:'circle',r:6,h:14,mass:60,integrity:300,paint:'barrel',roll:true,friction:0.12,staticFriction:0.2,restitution:0.35,angFriction:2,desc:'Barril metálico vazio. Rola por bastante tempo depois de empurrado.'},
  drum:{name:'Tambor cheio',category:'médio',material:'metal',shape:'circle',r:5.5,h:13,mass:180,integrity:350,paint:'barrel',friction:0.5,staticFriction:0.6,restitution:0.1,desc:'Tambor de 200 litros cheio. Difícil de empurrar.'},
  testCrate:{name:'Caixa leve',category:'leve',material:'madeira',shape:'box',hw:9,hd:9,h:16,mass:12,integrity:120,paint:'crate',pickable:true,desc:'12 kg. Desliza com facilidade e gira quando empurrada pela quina.'},
  heavyCrate:{name:'Caixa pesada',category:'pesado',material:'metal',shape:'box',hw:14,hd:12,h:22,mass:600,integrity:900,paint:'heavy',friction:0.6,staticFriction:0.7,restitution:0.05,desc:'600 kg. Pesada demais para ser empurrada por uma pessoa comum.'},
  metalCrate:{name:'Caixa metálica',category:'médio',material:'metal',shape:'box',hw:11,hd:8,h:14,mass:140,integrity:500,paint:'metal',friction:0.4,staticFriction:0.5,restitution:0.15,desc:'140 kg de aço. Move-se devagar quando empurrada.'},
  rubberBall:{name:'Bola de borracha',category:'leve',material:'borracha',shape:'circle',r:4.5,h:9,mass:2,integrity:400,paint:'ball',friction:0.06,staticFriction:0.08,restitution:0.85,roll:true,angFriction:1,pickable:true,desc:'Borracha muito elástica: quica e ricocheteia nas paredes.'},
  steelBall:{name:'Esfera de aço',category:'médio',material:'metal',shape:'circle',r:5,h:10,mass:30,integrity:900,paint:'ball',friction:0.06,staticFriction:0.08,restitution:0.3,roll:true,angFriction:1,desc:'30 kg de aço maciço. Pouco elástica.'},
};
class Sensor{
  constructor(o){this.id=++NEXT_ID;this.name=o.name;this.rect=o.rect;this.occupants=new Set();this.onEnter=o.onEnter;this.onExit=o.onExit;this.filter=o.filter||(()=>true);this.kind='sensor';}
  get active(){return this.occupants.size>0;}
}
class PhysicsWorld{
  constructor(world,bus){this.w=world;this.bus=bus;this.bodies=[];this.sensors=[];this.stats={bodies:0,awake:0,contacts:0,ms:0,sub:1};this._q=[];this._qa=[];this.grid=new Map();this.stamp=0;this.objects=null;this.t=0;}
  add(b){if(!this.bodies.includes(b)){this.bodies.push(b);this.w.addDynamic(b);this.w.inspectables.push(b);}return b;}
  remove(b){for(const arr of[this.bodies,this.w.dynamic,this.w.inspectables]){const i=arr.indexOf(b);if(i>=0)arr.splice(i,1);}}
  addSensor(s){this.sensors.push(s);return s;}
  wake(b){if(b&&b.sleeping){b.sleeping=false;b.sleepT=0;}}
  zOverlap(a,az,ah,b,bz,bh){return az<bz+bh-0.5&&bz<az+ah-0.5;}
  staticNear(aabb){const q=this._q;q.length=0;this.w.colHash.query(expand(aabb,4),q);return q;}
  // Grade incremental: só os corpos que mudaram de lugar, giro ou tamanho são reinseridos. A lista de corpos trocada
  // (dimensão de bolso) ou com itens a mais/a menos refaz a grade inteira.
  buildGrid(){const B=this.bodies,full=this._gridArr!==B||this._gridN!==B.length||this._gridLast!==B[B.length-1];
    if(full){this.grid.clear();this._gridArr=B;this._gridN=B.length;this._gridLast=B[B.length-1];}
    for(let i=0;i<B.length;i++){const b=B[i];
      if(b.carried){if(!full)this.gridDrop(b);else b._gc=null;continue;}
      const s=b._gs0;if(!full&&b._gc&&b._aabb&&s&&s.x===b.x&&s.y===b.y&&s.a===b.angle&&s.w===b.hw&&s.d===b.hd&&s.r===b.r)continue;
      this.gridPut(b,full);}}
  gridPut(b,fresh){const C=PHYS.cell,a=shapeAABB(b.shape),x0=Math.floor(a.x/C),y0=Math.floor(a.y/C),x1=Math.floor((a.x+a.w)/C),y1=Math.floor((a.y+a.h)/C),o=b._gc,g=this.grid;
    b._aabb=a;const s=b._gs0||(b._gs0={});s.x=b.x;s.y=b.y;s.a=b.angle;s.w=b.hw;s.d=b.hd;s.r=b.r;
    if(!fresh&&o){if(o.x0===x0&&o.y0===y0&&o.x1===x1&&o.y1===y1)return;this.gridDrop(b);}
    b._gc={x0,y0,x1,y1};for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=x*4096+y,l=g.get(k);if(l)l.push(b);else g.set(k,[b]);}}
  gridDrop(b){const o=b._gc;if(!o)return;b._gc=null;for(let y=o.y0;y<=o.y1;y++)for(let x=o.x0;x<=o.x1;x++){const l=this.grid.get(x*4096+y),i=l?l.indexOf(b):-1;if(i>=0)l.splice(i,1);}}
  // corpos perto de um ponto: pela grade quando ela vale para a lista atual; senão, a lista inteira
  nearList(x,y,r,out){if(this._gridArr!==this.bodies||this._gridN!==this.bodies.length||this._gridLast!==this.bodies[this.bodies.length-1])return this.bodies;return this.near({x:x-r,y:y-r,w:r*2,h:r*2},out);}
  near(a,out){const C=PHYS.cell,s=++this.stamp;out.length=0;for(let y=Math.floor(a.y/C);y<=Math.floor((a.y+a.h)/C);y++)for(let x=Math.floor(a.x/C);x<=Math.floor((a.x+a.w)/C);x++){const l=this.grid.get(x*4096+y);if(l)for(const b of l)if(b._gs!==s){b._gs=s;out.push(b);}}return out;}
  step(dt,actors){
    const t0=performance.now(),G=PHYS.gravity;let contacts=0;const O=this.objects;
    for(const b of this.bodies){b.px=b.x;b.py=b.y;b.pz=b.z;b.pa=b.angle;}
    const active=this.bodies.filter(b=>!b.sleeping&&!b.carried);
    let vmax=0;for(const b of active)vmax=Math.max(vmax,Math.hypot(b.vx,b.vy));
    const sub=clamp(Math.ceil(vmax*dt/4),dt>0.0125?2:1,PHYS.maxSub),h=dt/sub;/* no passo econômico (1/60) os corpos continuam integrados a 1/120 */this.stats.sub=sub;const nb=[];
    for(let s=0;s<sub;s++){
      this.buildGrid();
      for(const b of active){
        if(b.type==='kinematic'){if(b.drive)b.drive(b,h,this.t);b.x+=b.vx*h;b.y+=b.vy*h;b.angle+=b.av*h;continue;}
        b.vx+=b.fx*b.invMass*h;b.vy+=b.fy*b.invMass*h;b.av+=b.torque*b.invI*h;
        let sup=0;const ab=shapeAABB(b.shape);
        for(const o of this.near(ab,nb)){if(o===b||o.z+o.h>b.z+2)continue;if(shapeVs(o.shape,b.shape))sup=Math.max(sup,o.z+o.h);}
        b.support=sup;
        if(b.z>sup+0.01||b.vz>0){b.vz+=(b.fz*b.invMass-G)*h;b.z+=b.vz*h;b.onGround=false;
          if(b.z<=sup){b.z=sup;const vin=-b.vz;if(b.vz<-60){b.vz=-b.vz*b.restitution;if(b.vz<25)b.vz=0;}else b.vz=0;b.onGround=b.vz===0;
            if(O)O.onImpact(b,vin,null);this.bus&&this.bus.emit('impact',{body:b,v:vin});}}
        else{b.z=sup;b.vz=0;b.onGround=true;}
        if(b.onGround){const sp=Math.hypot(b.vx,b.vy),dec=b.friction*G*h;if(sp<=dec){b.vx=0;b.vy=0;}else{b.vx-=b.vx/sp*dec;b.vy-=b.vy/sp*dec;}
          const ad=b.angFriction*h;b.av=Math.abs(b.av)<=ad?0:b.av-Math.sign(b.av)*ad;}
        const dmp=Math.exp(-b.linDamp*h);b.vx*=dmp;b.vy*=dmp;
        b.x+=b.vx*h;b.y+=b.vy*h;b.angle+=b.av*h;
        if(b.roll&&b.onGround)b.angle+=Math.hypot(b.vx,b.vy)*h/(b.r||4)*0.5;
      }
      for(let it=0;it<PHYS.iterations;it++){
        for(const A of active){
          if(A.carried||A.state==='destruido')continue;
          for(const B of this.near(shapeAABB(A.shape),nb)){if(B===A||B.carried||(!A.invMass&&!B.invMass))continue;if(!B.sleeping&&B.id<A.id&&active.includes(B))continue;
            if(!this.zOverlap(A,A.z,A.h,B,B.z,B.h))continue;const ct=shapeVs(A.shape,B.shape);if(!ct)continue;
            this.wake(B);const j=this.resolve(A,B,ct);contacts++;
            if(it===0&&O&&j>0){O.onImpact(A,j*A.invMass,B);O.onImpact(B,j*B.invMass,A);}}
          if(!A.invMass)continue;
          for(const o of this.staticNear(shapeAABB(A.shape))){if((o.collider.top||999)<=A.z+0.5)continue;const ct=shapeVs(A.shape,shapeOf(o.collider));if(ct){const j=this.resolve(A,null,ct);contacts++;
            if(it===0&&O&&j>0){O.onImpact(A,j*A.invMass,o);O.onStaticHit(o,A,j);}}}
          const W=this.w,e=CONFIG.world.edge,ab=shapeAABB(A.shape);
          if(ab.x<e){A.x+=e-ab.x;A.vx=Math.abs(A.vx)*A.restitution;}if(ab.y<e){A.y+=e-ab.y;A.vy=Math.abs(A.vy)*A.restitution;}
          if(ab.x+ab.w>W.width-e){A.x-=ab.x+ab.w-(W.width-e);A.vx=-Math.abs(A.vx)*A.restitution;}if(ab.y+ab.h>W.height-e){A.y-=ab.y+ab.h-(W.height-e);A.vy=-Math.abs(A.vy)*A.restitution;}
        }
      }
      for(const b of active){b.fx=b.fy=b.fz=b.torque=0;}
    }
    for(const b of active){if(b.type!=='dynamic')continue;
      if(b.onGround&&Math.hypot(b.vx,b.vy)<PHYS.sleepV&&Math.abs(b.av)<0.05&&Math.abs(b.vz)<1){b.sleepT+=dt;if(b.sleepT>PHYS.sleepTime){b.sleeping=true;b.vx=b.vy=b.av=0;}}else b.sleepT=0;}
    this.t+=dt;
    for(const sn of this.sensors){const now=new Set();
      for(const a of actors)if(inRect(sn.rect,a.x,a.y)&&sn.filter(a))now.add(a);
      for(const b of this.bodies)if(b.type==='dynamic'&&!b.carried&&inRect(sn.rect,b.x,b.y)&&sn.filter(b))now.add(b);
      for(const o of now)if(!sn.occupants.has(o)){sn.onEnter&&sn.onEnter(o,sn);this.bus&&this.bus.emit('sensor:enter',{sensor:sn,who:o});}
      for(const o of sn.occupants)if(!now.has(o)){sn.onExit&&sn.onExit(o,sn);this.bus&&this.bus.emit('sensor:exit',{sensor:sn,who:o});}
      sn.occupants=now;}
    this.stats.contacts=contacts;this.stats.bodies=this.bodies.length;this.stats.awake=active.length;this.stats.ms=performance.now()-t0;
  }
  resolve(A,B,ct){
    const nx=ct.nx,ny=ct.ny,iA=A.invMass,iB=B?B.invMass:0,IA=A.invI,IB=B?B.invI:0,sum=iA+iB;if(sum<=0)return 0;
    const corr=Math.max(ct.depth-PHYS.slop,0)/sum*PHYS.percent;A.x-=nx*corr*iA;A.y-=ny*corr*iA;if(B){B.x+=nx*corr*iB;B.y+=ny*corr*iB;}
    if(B&&B.type==='kinematic'&&iA){A.x-=nx*Math.max(ct.depth-PHYS.slop,0)*0.35;A.y-=ny*Math.max(ct.depth-PHYS.slop,0)*0.35;}
    const rax=ct.px-A.x,ray=ct.py-A.y,rbx=B?ct.px-B.x:0,rby=B?ct.py-B.y:0;
    const vax=A.vx-A.av*ray,vay=A.vy+A.av*rax,vbx=B?B.vx-B.av*rby:0,vby=B?B.vy+B.av*rbx:0;
    const rvx=vbx-vax,rvy=vby-vay,vn=rvx*nx+rvy*ny;if(vn>0)return 0;
    const e=Math.min(A.restitution,B?B.restitution:0.3),ran=rax*ny-ray*nx,rbn=rbx*ny-rby*nx,den=sum+ran*ran*IA+rbn*rbn*IB;
    const j=-(1+e)*vn/den;
    A.vx-=nx*j*iA;A.vy-=ny*j*iA;A.av-=ran*j*IA;if(B){B.vx+=nx*j*iB;B.vy+=ny*j*iB;B.av+=rbn*j*IB;}
    let tx=rvx-vn*nx,ty=rvy-vn*ny;const tl=Math.hypot(tx,ty);if(tl<1e-4)return j;tx/=tl;ty/=tl;
    const rat=rax*ty-ray*tx,rbt=rbx*ty-rby*tx,dent=sum+rat*rat*IA+rbt*rbt*IB,mu=Math.sqrt(A.friction*(B?B.friction:0.6));
    const jt=clamp(-(rvx*tx+rvy*ty)/dent,-mu*j,mu*j);
    A.vx-=tx*jt*iA;A.vy-=ty*jt*iA;A.av-=rat*jt*IA;if(B){B.vx+=tx*jt*iB;B.vy+=ty*jt*iB;B.av+=rbt*jt*IB;}
    return j;
  }
  resolveActor(a,dt){
    const ab={x:a.x-a.radius-2,y:a.y-a.radius-2,w:a.radius*2+4,h:a.radius*2+4};
    for(const b of this.nearList(a.x,a.y,a.radius+2,this._qa)){if(b.carried)continue;const sa=b._aabb||shapeAABB(b.shape);if(!overlap(ab,sa))continue;if(!this.zOverlap(a,a.z||0,34,b,b.z,b.h))continue;
      const ct=circleVs(a.x,a.y,a.radius,b.shape);if(!ct)continue;
      a.x+=ct.nx*ct.depth;a.y+=ct.ny*ct.depth;
      const vin=-(a.vx*ct.nx+a.vy*ct.ny);
      if(vin>0){let keep=0;
        if(b.type==='dynamic'){const g=PHYS.gravity,vb=-(b.vx*ct.nx+b.vy*ct.ny),moving=Math.hypot(b.vx,b.vy)>2;
          if(moving||PHYS.playerStrength>b.staticFriction*b.mass*g){this.wake(b);const acc=PHYS.playerStrength/b.mass,nv=Math.min(vin,vb+acc*dt,PHYS.pushPower/(b.friction*b.mass*g)),dv=nv-vb;
            if(dv>0){const jx=-ct.nx*dv*b.mass,jy=-ct.ny*dv*b.mass,av=b.av;b.applyImpulse(jx,jy,0,ct.px,ct.py);b.av=clamp(av+(b.av-av)*0.25,-4,4);}keep=Math.max(0,Math.min(vin,nv));}}
        else if(b.type==='kinematic')keep=Math.max(0,Math.min(vin,-(b.vx*ct.nx+b.vy*ct.ny)));
        const rm=vin-keep;a.vx+=ct.nx*rm;a.vy+=ct.ny*rm;}
    }
  }
  bodyAt(x,y,r){for(const b of this.bodies)if(!b.carried&&circleVs(x,y,r,b.shape))return b;return null;}
}
