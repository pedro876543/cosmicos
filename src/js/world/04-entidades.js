/* ---------- 4. ENTIDADES E PROPRIEDADES FÍSICAS ---------- */
let NEXT_ID=0;
class Entity{
  constructor(kind){
    this.id=++NEXT_ID; this.kind=kind; this.x=0; this.y=0; this.sortY=0;
    this.bounds={x:0,y:0,w:0,h:0}; this.collider=null; this.sprite=null; this.sx=0; this.sy=0;
    this.inspect=null; this.occludes=false; this.fade=1; this.isStatic=true; this.tags=new Set();
  }
  setSprite(spr,sx,sy){this.sprite=spr;this.sx=sx;this.sy=sy;this.bounds={x:sx,y:sy,w:spr.w,h:spr.h};}
  draw(c){if(!this.sprite)return;const R=window.SWP&&window.SWP.renderer;if(R&&R._world===c&&R.blit(this))return;c.drawImage(this.sprite.canvas,this.sx,this.sy,this.sprite.w,this.sprite.h);}
  castShadow(c){}
  update(dt,world){}
}
// Propriedades preparadas para telecinese, destruição, transmutação e reconstrução (ainda sem mecânica)
const MATERIALS={ // resistência, densidade (kg/m³), fragilidade (0–1), inflamabilidade (0–1), atrito e elasticidade configuráveis
  madeira:{label:'Madeira',res:120,density:650,fragility:0.3,flammability:0.7,friction:0.45,elasticity:0.25,debris:['#a87a45','#8a5f32','#c9995f']},
  metal:{label:'Metal',res:500,density:7800,fragility:0.05,flammability:0,friction:0.4,elasticity:0.15,debris:['#9aa3ab','#6e777f','#c2c8cd']},
  vidro:{label:'Vidro',res:20,density:2500,fragility:0.95,flammability:0,friction:0.3,elasticity:0.1,debris:['#9fd0c0','#6aa890','#d8f0ff']},
  pedra:{label:'Pedra',res:650,density:2600,fragility:0.15,flammability:0,friction:0.6,elasticity:0.12,debris:['#9a9381','#7a735f','#b3ac9a']},
  concreto:{label:'Concreto',res:420,density:2400,fragility:0.2,flammability:0,friction:0.6,elasticity:0.1,debris:['#a8a398','#8d8980','#c4bfb3']},
  plastico:{label:'Plástico',res:40,density:950,fragility:0.25,flammability:0.5,friction:0.35,elasticity:0.45,debris:['#2f4a3a','#e8611f','#4f7360']},
  papel:{label:'Papel e papelão',res:15,density:300,fragility:0.5,flammability:0.95,friction:0.55,elasticity:0.05,debris:['#c9a26a','#a8834e','#e8dcc0']},
  vegetacao:{label:'Vegetação',res:90,density:600,fragility:0.2,flammability:0.6,friction:0.6,elasticity:0.2,debris:['#3f7536','#5f9a4a','#5a4030']},
  ceramica:{label:'Cerâmica',res:25,density:2000,fragility:0.85,flammability:0,friction:0.5,elasticity:0.1,debris:['#b8623e','#d0784e','#5a4130']},
  borracha:{label:'Borracha',res:300,density:1100,fragility:0.02,flammability:0.6,friction:0.8,elasticity:0.85,debris:['#e0472f']},
  alvenaria:{label:'Alvenaria',res:300,density:1900,fragility:0.35,flammability:0,friction:0.6,elasticity:0.1,debris:['#b4553a','#8e3f2a','#c9c1b0']},
  agua:{label:'Água',res:0,density:1000,fragility:0,flammability:0,friction:0,elasticity:0,debris:['#6fb3d6']},
  ferrugem:{label:'Metal enferrujado',res:220,density:7000,fragility:0.15,flammability:0,friction:0.5,elasticity:0.1,debris:['#7a4a2a','#5a3a2a']},
  entulho:{label:'Concreto e ferragens',res:260,density:2200,fragility:0.3,flammability:0,friction:0.6,elasticity:0.05,debris:['#8e8a82','#6b3f2a']},
  organico:{label:'Orgânico',res:100,density:1000,fragility:0,flammability:0.3,friction:0.6,elasticity:0.1,debris:['#c08a64']},
  tecido:{label:'Tecido e metal',res:60,density:400,fragility:0.2,flammability:0.8,friction:0.5,elasticity:0.1,debris:['#e8e2d6','#c0392b']},
};
const MOBILITY={fixo:'Fixo',ancorado:'Ancorado',pesado:'Pesado',movel:'Móvel',liquido:'Líquido'};
const tkClass=kg=>kg<=120?'leve':kg<=2500?'médio':kg<=30000?'pesado':'massivo';
const fmtMass=kg=>kg>=1000?(kg/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' t':kg<10?(Math.round(kg*10)/10).toLocaleString('pt-BR')+' kg':Math.round(kg)+' kg';
const NATURAL_KINDS=['tree','bush','rock','water'],STRUCT_KINDS=['ruinWall','column','columnDrum','obelisk','fence','hedge','pillar','testWall','gate','stoneBlock'];
// Propriedades universais de objeto (identificação, posição XYZ, dimensões, massa, material, integridade, mobilidade, rotação, temperatura, estado e capacidades)
function makeProps(o,e){
  const mat=o.material||'concreto',M=MATERIALS[mat]||MATERIALS.concreto,mass=o.mass||0;
  const res=Math.round(o.integrity!=null?o.integrity:M.res*(o.resMul||1));
  const size=e.fp?{w:e.fp.w,d:e.fp.h,h:Math.round(e.h)}:e.hw?{w:Math.round(e.hw*2),d:Math.round(e.hd*2),h:Math.round(e.h)}:{w:Math.round((e.r||1)*2),d:Math.round((e.r||1)*2),h:Math.round(e.h)};
  const category=o.category||(NATURAL_KINDS.includes(e.kind)?'natural':STRUCT_KINDS.includes(e.kind)?'estrutural':mass<=25?'leve':mass<=250?'médio':'pesado');
  return{id:e.id,type:e.kind,name:e.name,category,material:mat,mass,resistance:res,integrityMax:res,integrity:res,mobility:o.mobility||'fixo',
    collision:!!e.collider,position:{x:Math.round(e.x),y:Math.round(e.y),z:0},size,rotation:0,temperature:20,state:'intacto',tk:tkClass(mass),
    destructible:o.destructible!==false&&e.kind!=='building'&&mat!=='agua',transmutable:o.transmutable!==false,manipulable:o.mobility!=='fixo'||mass<=30000,pickable:!!o.pickable,
    supportedStates:Object.keys(OBJECT_STATES)};
}
// Objeto do mapa: base retangular (rect) ou circular (x,y,r), altura h, sombra e propriedades físicas
class WorldObject extends Entity{
  constructor(o){
    super(o.kind);
    this.name=o.name||o.kind; this.h=o.h||0; this.shadowType=o.shadow||'box'; this.occludes=!!o.occludes;
    if(o.rect){const r=o.rect;this.fp=r;this.x=r.x+r.w/2;this.y=r.y+r.h;if(o.solid!==false)this.collider={type:'rect',x:r.x,y:r.y,w:r.w,h:r.h,top:o.h||0};}
    else{this.x=o.x;this.y=o.y;this.r=o.r||0;if(o.solid!==false&&o.r)this.collider={type:'circle',x:o.x,y:o.y,r:o.r,top:o.h||0};}
    this.sortY=o.sortY!=null?o.sortY:this.y;
    this.shadowR=o.shadowR||2; this.canopy=o.canopy||null;
    if(o.inspect)this.inspect=o.inspect;
    if(o.sprite)this.setSprite(o.sprite,o.sx,o.sy);
    else this.bounds=this.fp?{...this.fp}:{x:this.x-this.r,y:this.y-this.r,w:this.r*2,h:this.r*2};
    this.props=makeProps(o,this);
  }
  castShadow(c){
    const t=this.shadowType;
    if(t==='box'&&this.fp)Shadow.box(c,this.fp.x,this.fp.y,this.fp.w,this.fp.h,this.h);
    else if(t==='pole')Shadow.pole(c,this.x,this.y,this.h,this.shadowR);
    else if(t==='round')Shadow.pole(c,this.x,this.y,this.h,this.r||this.shadowR);
    else if(t==='tree'){Shadow.pole(c,this.x,this.y,this.canopy.y,2.2);Shadow.blob(c,this.x,this.y,this.canopy.r,this.canopy.y);}
    else if(t==='bush')Shadow.blob(c,this.x,this.y,this.r+3,this.h);
  }
}
const Shadow={
  box(c,x,y,w,d,h){const vx=h*LIGHT.x,vy=h*LIGHT.y;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w+vx,y+vy);c.lineTo(x+w+vx,y+d+vy);c.lineTo(x+vx,y+d+vy);c.lineTo(x,y+d);c.closePath();c.fill();},
  pole(c,x,y,h,r){c.lineCap='round';c.lineWidth=r*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+h*LIGHT.x,y+h*LIGHT.y);c.stroke();},
  blob(c,x,y,r,h){ell(c,x+h*LIGHT.x,y+h*LIGHT.y,r,r*0.82);c.fill();},
};
class Building extends WorldObject{
  constructor(o){
    const pad=o.style==='house'?7:3;
    super({kind:'building',rect:{x:o.x,y:o.y,w:o.w,h:o.d},h:o.h,occludes:true,name:o.name,material:o.material,mass:o.mass,mobility:'fixo',resMul:o.resMul});
    Object.assign(this,o,{fx:o.x,fy:o.y});this.x=o.x+o.w/2;this.y=o.y+o.d;
    this.inspect=o.inspect;
    this.setSprite(makeSprite(o.w+pad*2,o.d+o.h+pad*2,c=>{c.translate(pad,pad);Art.building(c,this);}),o.x-pad,o.y-o.h-pad);
  }
}
class Fountain extends WorldObject{
  constructor(x,y,R){
    super({kind:'fountain',x,y,r:R,h:12,shadow:'round',name:'Fonte da Praça Central',material:'pedra',mass:18000,mobility:'fixo',
      inspect:{k:'Mobiliário urbano · Praça',t:'Fonte da Praça Central',d:'Fonte de pedra com jato central. A água corre sem parar.'}});
    this.R=R;this.bounds={x:x-R-2,y:y-R-34,w:R*2+4,h:R*2+36};
  }
  draw(c,t){
    const{x,y,R}=this,H=12;
    c.fillStyle='#857c70';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
    c.fillStyle='#bdb4a5';c.beginPath();c.arc(x,y-H,R,0,TAU);c.fill();
    c.fillStyle='#a2998b';c.beginPath();c.arc(x,y-H,R-3,0,TAU);c.fill();
    const g=c.createRadialGradient(x-10,y-H-10,4,x,y-H,R-6);g.addColorStop(0,'#6fb3d6');g.addColorStop(1,'#2f6f96');
    c.fillStyle=g;c.beginPath();c.arc(x,y-H,R-7,0,TAU);c.fill();
    c.lineWidth=1.2;
    for(let i=0;i<3;i++){const rr=(((t*12+i*12)%34)+34)%34;c.strokeStyle=`rgba(225,242,255,${0.38*(1-rr/34)})`;c.beginPath();c.arc(x,y-H,rr+6,0,TAU);c.stroke();}
    c.fillStyle='#9b9284';c.fillRect(x-4,y-H-17,8,17);
    c.fillStyle='#c4bbac';ell(c,x,y-H-17,11,4.5);c.fill();
    c.fillStyle='#5aa1c8';ell(c,x,y-H-17.5,8,3);c.fill();
    c.fillStyle='rgba(225,244,255,.85)';
    for(let k=0;k<10;k++){const a=k/10*TAU,p=fract(t*1.3+k*0.37),r=4+p*13,hh=Math.sin(p*Math.PI)*9;c.fillRect(x+Math.cos(a)*r-0.8,y-H-17-hh+Math.sin(a)*r*0.45,1.6,1.6);}
  }
}
// Semáforo: ciclo visual de 12 s (eixo norte-sul alterna com leste-oeste)
class TrafficLight extends WorldObject{
  constructor(o){super(o);this.axis=o.axis;}
  draw(c,t){
    super.draw(c);const p=this.axis==='ns'?t%12:(t+6)%12,s=p<5?2:p<6?1:0;
    const ly=this.sy+[4,9.5,15][s],lx=this.sx+6,col=['#ff4747','#ffc93a','#46f08a'][s];
    c.fillStyle=rgba(['#ff4747','#ffc93a','#46f08a'][s],.28);c.beginPath();c.arc(lx,ly,4.6,0,TAU);c.fill();
    c.fillStyle=col;c.beginPath();c.arc(lx,ly,2.1,0,TAU);c.fill();
  }
}
// Chaminé industrial com fumaça ambiente
class Chimney extends WorldObject{
  draw(c,t){super.draw(c);const x=this.x,y=this.y-this.h-4;
    for(let i=0;i<7;i++){const p=fract(t*0.12+i/7),r=5+p*16;c.fillStyle=`rgba(200,200,205,${0.32*(1-p)})`;c.beginPath();c.arc(x+p*46+Math.sin(t+i)*3,y-p*60,r,0,TAU);c.fill();}}
}
