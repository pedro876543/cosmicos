/* ---------- 8DB. DESTRUIÇÃO AMBIENTAL AVANÇADA (ETAPA 15C) ----------
   Amplia o sistema de objetos (7C) sem trocar suas regras de dano:
   - fragmentos e efeitos proporcionais ao material (estilhaços de vidro, pedaços de concreto e poeira, chapas e faíscas de metal,
     lascas de madeira, folhas, flocos de materiais leves);
   - deformação metálica, trincas e rachaduras nos estados danificado e quebrado;
   - carcaças: veículos e estruturas metálicas pesadas não somem ao ser destruídos, ficam amassados e chamuscados;
   - restos no chão por tipo (postes e semáforos caídos, tocos de árvore, cacos de vidro);
   - marcas de impacto no chão e danos parciais nas fachadas dos prédios (janelas quebradas, reboco arrancado, fuligem), só visuais;
   - incêndios simulados curtos em materiais inflamáveis e veículos atingidos por energia.
   Quantidade e duração são limitadas (ENV_LIM). A estrutura do mapa (prédios, chão, colisões dos prédios) nunca é removida, e tudo
   volta ao normal com a restauração do cenário, a Restauração coletiva ou a Reconstrução pelo Caos. */

// 8DB.1 Classes de material e paletas de efeito
const MAT_CLASS={vidro:'vidro',ceramica:'vidro',concreto:'pedra',pedra:'pedra',alvenaria:'pedra',entulho:'pedra',metal:'metal',ferrugem:'metal',
  madeira:'madeira',papel:'leve',plastico:'leve',tecido:'leve',borracha:'leve',organico:'leve',vegetacao:'planta',agua:null};
Object.assign(VFX_PAL,{
  poeira:{core:'235,228,214',hot:'200,192,178',mid:'168,160,148',deep:'120,114,104',dark:'80,76,70',smoke:'150,144,134',spark:'220,214,200'},
  faisca:{core:'255,252,235',hot:'255,214,120',mid:'255,170,60',deep:'200,100,30',dark:'90,50,20',smoke:'70,70,74',spark:'255,246,210'},
  fogo:{core:'255,244,200',hot:'255,170,60',mid:'245,110,30',deep:'190,50,20',dark:'70,20,10',smoke:'58,52,48',spark:'255,214,120'},
  vidro:{core:'240,252,255',hot:'200,236,248',mid:'150,206,224',deep:'100,160,180',dark:'60,90,100',smoke:'200,220,226',spark:'240,252,255'},
  seiva:{core:'220,240,190',hot:'150,200,110',mid:'95,154,74',deep:'63,117,54',dark:'40,70,30',smoke:'120,110,90',spark:'200,230,160'},
});
const ENV_LIM={frag:150,marks:40,markLife:50,fires:8,facade:60,facadePer:7};
const FRAG_SHAPE={vidro:'tri',pedra:'chunk',metal:'plate',madeira:'splinter',planta:'leaf',leve:'flake'};
const POLE_KINDS=['lamp','trafficLight','sign','bollard','hydrant','mailbox'];
const envOf=os=>os._env||(os._env={marks:[],fires:[],fac:[],t:0});

// 8DB.2 Fragmentos por material
ObjectSystem.prototype.burst=function(x,y,z,mat,n,size,o={}){const cl=MAT_CLASS[mat]||'pedra',cols=(MATERIALS[mat]||MATERIALS.concreto).debris||['#8a8476'],r=new RNG((x*13+y*7+this.fragments.length*31)|0);
  const mul={vidro:1.7,pedra:1.1,metal:0.55,madeira:1,planta:1.3,leve:1}[cl]||1,m=Math.round(n*mul*Math.max(0.4,VFX.q));
  for(let i=0;i<m;i++){if(this.fragments.length>=ENV_LIM.frag)this.fragments.shift();const a=o.dir!=null?o.dir+(r.next()-0.5)*1.6:r.next()*TAU,s=r.range(30,cl==='vidro'?150:110)*(o.spd||1);
    const f={x,y,z:z+r.range(1,Math.max(1.5,size)),vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.8,vz:r.range(60,cl==='planta'?120:200),s:r.range(0.8,2.2)*(size>8?1.4:1),col:r.pick(cols),life:r.range(1.8,3),rot:r.next()*TAU,vr:r.range(-12,12),sh:FRAG_SHAPE[cl]||'chunk'};
    if(cl==='vidro'){f.s*=0.8;f.life*=0.8;}else if(cl==='planta'){f.gm=0.25;f.drag=2.2;f.life*=1.4;}else if(cl==='leve'){f.gm=0.5;f.drag=1.2;}else if(cl==='madeira')f.s*=1.1;
    this.fragments.push(f);}
  const fx=this.g.combat&&this.g.combat.fx;if(!fx||o.quiet)return;const k=Math.min(2,size/8+0.4);
  if(cl==='pedra')VFX.smoke(fx,x,y,z+2,VFX_PAL.poeira,3*k,{size:1+k*0.6,spd:22,a:0.6,life:1.4});
  else if(cl==='metal')VFX.embers(fx,x,y,z+size*0.5,VFX_PAL.faisca,6*k,{spd:150,up:90,grav:220});
  else if(cl==='vidro')VFX.embers(fx,x,y,z+size*0.6,VFX_PAL.vidro,4*k,{spd:90,up:60,grav:200});
  else if(cl==='madeira'||cl==='planta')VFX.smoke(fx,x,y,z+2,cl==='planta'?VFX_PAL.seiva:VFX_PAL.poeira,1.5*k,{size:0.8+k*0.4,spd:14,a:0.4});};
ObjectSystem.prototype.update=function(dt){const G=PHYS.gravity;for(let i=this.fragments.length-1;i>=0;i--){const f=this.fragments[i];if(f.drag){const k=Math.exp(-f.drag*dt);f.vx*=k;f.vy*=k;if(f.vz<0)f.vz*=k;}
    f.vz-=G*(f.gm??1)*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.rot+=f.vr*dt;if(f.sh==='leaf')f.x+=Math.sin(f.life*5+f.rot)*8*dt;
    if(f.z<0){f.z=0;f.vz=-f.vz*(f.sh==='tri'?0.15:0.3);f.vx*=0.55;f.vy*=0.55;f.vr*=0.5;if(Math.abs(f.vz)<20)f.vz=0;}f.life-=dt;if(f.life<=0)this.fragments.splice(i,1);}
  envUpdate(this,dt);};

// 8DB.3 Trincas, rachaduras e deformação metálica nos estados danificado e quebrado
{const SV=ObjectSystem.prototype.staticVisual;ObjectSystem.prototype.staticVisual=function(e){SV.call(this,e);if(!e.sprite||e.state==='intacto'||e._wreck||!e._origSprite||e.sprite===e._origSprite)return;
  const cl=MAT_CLASS[e.props&&e.props.material],cv=e.sprite.canvas,c=cv.getContext('2d'),W=cv.width,H=cv.height,rng=new RNG(e.id*31+7),br=e.state==='quebrado';c.save();c.globalCompositeOperation='source-atop';
  if(cl==='metal'){for(let i=0;i<(br?6:3);i++){const x=rng.range(0.15,0.85)*W,y=rng.range(0.25,0.85)*H,r=rng.range(3,7)*SPR;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y,r,r*0.6,rng.next()*3,0,TAU);c.fill();
      c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=SPR*0.6;c.beginPath();c.arc(x,y-r*0.2,r*0.8,3.6,5.6);c.stroke();}
    if(e.kind==='car'){c.strokeStyle='rgba(235,245,255,.85)';c.lineWidth=SPR*0.45;for(let i=0;i<(br?2:1);i++){const x=rng.range(0.3,0.7)*W,y=rng.range(0.2,0.45)*H;for(let k=0;k<6;k++){const a=k*TAU/6+rng.next()*0.5,L=rng.range(3,7)*SPR;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke();}}}}
  else if(cl==='vidro'){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=SPR*0.5;for(let i=0;i<(br?3:1);i++){const x=rng.range(0.25,0.75)*W,y=rng.range(0.25,0.7)*H;for(let k=0;k<7;k++){const a=k*TAU/7+rng.next()*0.4,L=rng.range(5,12)*SPR;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke();}}}
  else if(cl==='madeira'||cl==='planta'){c.strokeStyle='rgba(30,18,8,.7)';c.lineWidth=SPR*0.7;for(let i=0;i<(br?5:2);i++){const x=rng.range(0.2,0.8)*W,y=rng.range(0.15,0.85)*H;c.beginPath();c.moveTo(x,y);c.lineTo(x+rng.range(-2,2)*SPR,y+rng.range(6,12)*SPR);c.stroke();}}
  c.restore();};}
// carcaça amassada e chamuscada (cache por objeto)
function wreckSprite(e){const o=e._origSprite||e.sprite,cv=makeCanvas(o.canvas.width,o.canvas.height),c=cv.getContext('2d'),W=cv.width,H=cv.height,rng=new RNG(e.id*17+3);
  c.drawImage(o.canvas,0,Math.round(H*0.06),W,Math.round(H*0.94));c.globalCompositeOperation='source-atop';c.fillStyle='rgba(28,20,18,.55)';c.fillRect(0,0,W,H);
  for(let i=0;i<9;i++){const x=rng.range(0.1,0.9)*W,y=rng.range(0.2,0.9)*H,r=rng.range(3,8)*SPR;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y,r,r*0.55,rng.next()*3,0,TAU);c.fill();
    c.strokeStyle='rgba(200,190,180,.28)';c.lineWidth=SPR*0.6;c.beginPath();c.arc(x,y-r*0.25,r*0.8,3.5,5.7);c.stroke();}
  const g=c.createRadialGradient(W*0.5,H*0.55,2,W*0.5,H*0.55,W*0.6);g.addColorStop(0,'rgba(10,6,5,.55)');g.addColorStop(1,'rgba(10,6,5,0)');c.fillStyle=g;c.fillRect(0,0,W,H);return{canvas:cv,w:o.w,h:o.h};}

// 8DB.4 Destruição: carcaças, restos por tipo e incêndios
{const DS=ObjectSystem.prototype.destroy;ObjectSystem.prototype.destroy=function(e){const P=e.props||{},mat=P.material,cl=MAT_CLASS[mat],ty=e._lastDType,cs=this.g.combat,E=envOf(this);
  const size=Math.max(e.h||4,(e.r||e.hw||(e.fp?e.fp.w/2:4))),wreck=e.isStatic&&cl==='metal'&&(P.mass||0)>=400&&!!e.sprite&&!e._removed;
  if(wreck){if(!e._origSprite)e._origSprite=e.sprite;e._wreck=true;e.sprite=wreckSprite(e);if(e.collider){e._top0=e.collider.top;e.collider.top=Math.round((e.collider.top||e.h||10)*0.65);}
    this.burst(e.x,e.y,e.z||0,mat,Math.round(clamp(size*0.8,6,14)),size);if(e.kind==='car')this.burst(e.x,e.y,(e.h||8)*0.6,'vidro',8,4,{quiet:true});
    this.debris.push({id:e.id,x:e.x,y:e.y,r:clamp(size*1.1,6,18),cols:(MATERIALS[mat]||MATERIALS.concreto).debris||['#777'],seed:e.id});this.stats.destroyed++;
    VFX.smoke(cs.fx,e.x,e.y,(e.h||8)*0.6,VFX_PAL.fogo,4,{size:1.6,spd:12,a:0.7,life:2});}
  else{DS.call(this,e);const d=this.debris.find(d=>d.id===e.id);if(d){d.cl=cl;if(POLE_KINDS.includes(e.kind)){d.pole=true;d.len=clamp(e.h||20,10,40);d.ang=(e.id*2.39)%TAU;d.col=e.kind==='trafficLight'?'#4c5258':e.kind==='hydrant'?'#b8402e':'#6c737a';}
      if(e.kind==='tree'){d.stump=true;d.r=Math.max(d.r,12);}if(cl==='vidro')d.glass=true;}}
  if(cs&&cs.time-(this._envSfxT||-9)>0.08){this._envSfxT=cs.time;cs.sfx.play(cl==='vidro'?'envGlass':cl==='metal'?'envMetal':cl==='madeira'||cl==='planta'?'envWood':'envStone',e,0.8);}
  if(cs){if(e.kind==='tree'||cl==='planta')this.burst(e.x,e.y,(e.canopy?e.canopy.y:e.h||10)*0.8,'vegetacao',10,8,{quiet:true});
    if(POLE_KINDS.includes(e.kind)&&e.kind!=='hydrant'&&e.kind!=='mailbox')VFX.embers(cs.fx,e.x,e.y,(e.h||20)*0.8,VFX_PAL.faisca,10,{spd:120,up:60,grav:200});}
  // incêndio: materiais inflamáveis atingidos por energia ou calor; veículos podem pegar fogo
  const fl=(MATERIALS[mat]||{}).flammability||0,hot=ty==='energetico'||ty==='termico'||ty==='magico';
  if((fl>=0.5&&hot)||(e.kind==='car'&&(hot||Math.random()<0.3)))envIgnite(this,e.x,e.y,clamp(size*0.9,8,18),e.kind==='car'?9:6+fl*4,e.id);};}
function envIgnite(os,x,y,r,dur,id){const E=envOf(os),g=os.g,near=E.fires.find(f=>Math.hypot(f.x-x,f.y-y)<r);if(near){near.dur=Math.max(near.dur,near.t+dur);return near;}
  if(E.fires.length>=ENV_LIM.fires)E.fires.shift();const f={x,y,r,t:0,dur,acc:0,em:0,id,seed:Math.random()*99};E.fires.push(f);if(g.combat){g.combat.sfx.play('envFire',f,0.7);g.combat.noise(x,y,null,0.7,'Fogo por perto');}return f;}

// 8DB.5 Reação aos golpes (faíscas, poeira, cacos) e tipo do último dano
{const DM=ObjectSystem.prototype.damage;ObjectSystem.prototype.damage=function(e,amt){const st=e.state;DM.call(this,e,amt);const cs=this.g.combat;if(!cs||amt<4||e.state==='destruido'||st==='destruido')return;
  const T=cs.time;if(T-(e._envT||-9)<0.15)return;e._envT=T;const cl=MAT_CLASS[e.props&&e.props.material],z=(e.z||0)+(e.h||8)*0.5;
  if(cl==='metal'){VFX.embers(cs.fx,e.x,e.y,z,VFX_PAL.faisca,3+Math.min(5,amt/8),{spd:130,up:70,grav:220});cs.sfx.play('envMetal',e,0.35);}
  else if(cl==='pedra'){this.burst(e.x,e.y,z*0.6,e.props.material,2,3,{quiet:true});VFX.smoke(cs.fx,e.x,e.y,z*0.6,VFX_PAL.poeira,1,{size:0.8,spd:12,a:0.5});}
  else if(cl==='vidro'){this.burst(e.x,e.y,z,e.props.material,3,3,{quiet:true});cs.sfx.play('envGlass',e,0.3);}
  else if(cl==='madeira'||cl==='planta')this.burst(e.x,e.y,z,e.props.material,2,3,{quiet:true});};}
{const TO=DamageSystem.prototype.toObject;DamageSystem.prototype.toObject=function(e,h){if(e&&h)e._lastDType=h.type;return TO.call(this,e,h);};}

// 8DB.6 Marcas de impacto no chão e danos nas fachadas dos prédios
const SCORCH_CV=(()=>{let cv=null;return()=>{if(cv)return cv;cv=makeCanvas(64,64);const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(12,8,8,.75)');g.addColorStop(0.55,'rgba(26,16,14,.45)');g.addColorStop(1,'rgba(26,16,14,0)');
  c.fillStyle=g;c.fillRect(0,0,64,64);const r=new RNG(77);c.strokeStyle='rgba(8,5,5,.7)';c.lineWidth=1.2;for(let i=0;i<9;i++){let x=32,y=32;const a=i*TAU/9+r.range(-0.3,0.3);c.beginPath();c.moveTo(x,y);for(let k=1;k<=4;k++){x=32+Math.cos(a+r.range(-0.25,0.25))*k*7;y=32+Math.sin(a+r.range(-0.25,0.25))*k*7;c.lineTo(x,y);}c.stroke();}return cv;};})();
function envMark(os,x,y,r,a=1){const E=envOf(os),m=E.marks.find(m=>Math.hypot(m.x-x,m.y-y)<Math.max(6,m.r*0.5));if(m){m.r=Math.min(30,Math.max(m.r,r));m.a=Math.min(1,m.a+0.3*a);m.t=0;return m;}
  if(E.marks.length>=ENV_LIM.marks)E.marks.shift();const k={x,y,r:clamp(r,4,30),a:clamp(a,0.3,1),t:0};E.marks.push(k);return k;}
// fachada: frente (face sul visível) ou cobertura; tipo janela (vidro) ou reboco
function envFacade(os,b,x,y,z,power){if(!b||b.kind!=='building'||power<8)return null;const E=envOf(os),fx=b.fx??b.fp.x,fy=b.fy??b.fp.y,w=b.w??b.fp.w,d=b.d??b.fp.h,H=b.h||20,L=b._fac||(b._fac=[]);
  const front=y>=fy+d-8,mx=clamp(x,fx+4,fx+w-4),zz=front?clamp(z>2?z:6+Math.random()*(H-12),5,H-4):0,my=front?fy+d:clamp(y,fy+3,fy+d-3),r=clamp(3+power*0.12,3,11);
  const near=L.find(m=>m.front===front&&Math.hypot(m.x-mx,(m.y-m.zz)-(my-zz))<r+3);if(near){near.r=Math.min(13,near.r+1.5);near.k=Math.min(1,near.k+0.25);}
  else{if(L.length>=ENV_LIM.facadePer){L[0].r=Math.min(13,L[0].r+1);}else{const m={x:mx,y:my,zz,front,r,k:0.6,win:front&&Math.random()<0.55,seed:Math.random()*999};L.push(m);E.fac.push({b,m});
      if(E.fac.length>ENV_LIM.facade){const o=E.fac.shift(),i=o.b._fac?o.b._fac.indexOf(o.m):-1;if(i>=0)o.b._fac.splice(i,1);}
      os.burst(mx,my,zz,m.win?'vidro':(b.material||'alvenaria'),m.win?6:5,3,{quiet:true});}}
  const cs=os.g.combat;if(cs){VFX.smoke(cs.fx,mx,my,zz,VFX_PAL.poeira,2,{size:1,spd:14,a:0.55});cs.sfx.play('envStone',{x:mx,y:my},0.4);}return true;}
// desenho das marcas na fachada (sobre o próprio prédio)
const _bldDraw15c=Building.prototype.draw;Building.prototype.draw=function(c,t){_bldDraw15c.call(this,c,t);const L=this._fac;if(!L||!L.length)return;const H=this.h||20;
  for(const m of L){const cx=m.x,cy=m.front?m.y-m.zz:m.y-H,r=m.r,rng=new RNG(m.seed|0);if(!m.front){c.globalAlpha=0.3*m.k;c.drawImage(SCORCH_CV(),cx-r,cy-r*0.6,r*2,r*1.2);c.globalAlpha=1;continue;}c.globalAlpha=0.55*m.k;c.drawImage(SCORCH_CV(),cx-r*1.8,cy-r*1.4,r*3.6,r*2.8);c.globalAlpha=1;
    c.fillStyle=m.win?'rgba(22,26,34,.9)':'rgba(70,58,52,.85)';c.beginPath();const n=7;for(let i=0;i<n;i++){const a=i*TAU/n,rr=r*(m.win?0.55:0.45)*rng.range(0.6,1.1),px=cx+Math.cos(a)*rr,py=cy+Math.sin(a)*rr*(m.front?1:0.6);i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fill();
    if(m.win){c.strokeStyle='rgba(200,232,245,.75)';c.lineWidth=0.5;for(let i=0;i<5;i++){const a=rng.next()*TAU;c.beginPath();c.moveTo(cx+Math.cos(a)*r*0.5,cy+Math.sin(a)*r*0.5);c.lineTo(cx+Math.cos(a)*r*0.9,cy+Math.sin(a)*r*0.9);c.stroke();}}
    c.strokeStyle='rgba(20,15,14,.7)';c.lineWidth=0.6;for(let i=0;i<4;i++){let x=cx,y=cy;const a=rng.next()*TAU;c.beginPath();c.moveTo(x,y);for(let k=0;k<3;k++){x+=Math.cos(a+rng.range(-0.5,0.5))*r*0.45;y+=Math.sin(a+rng.range(-0.5,0.5))*r*0.45;c.lineTo(x,y);}c.stroke();}}};
// explosões marcam o chão e atingem as fachadas próximas; projéteis que acertam prédios deixam marcas no ponto exato
{const EX=Mech.explosion;Mech.explosion=function(g,src,x,y,r,dmg,o={}){const Q=EX.call(this,g,src,x,y,r,dmg,o);try{const os=g.objects;if(dmg>=10&&!(o.z>30))envMark(os,x,y,Math.min(r*0.45,26),Math.min(1,dmg/40));
    if(dmg>=12){const seen=new Set();for(const b of g.world.colHash.query({x:x-r,y:y-r,w:r*2,h:r*2},[]))if(b.kind==='building'&&!seen.has(b)){seen.add(b);const C=b.collider;if(!C||C.type!=='rect')continue;
      const cx=clamp(x,C.x,C.x+C.w),cy=clamp(y,C.y,C.y+C.h),dd=Math.hypot(cx-x,cy-y);if(dd<=r)envFacade(os,b,cx,cy,(o.z||0)+6+Math.random()*14,dmg*(1-dd/(r+1)));}}}catch(err){}return Q;};}
{const EN=ProjectileSystem.prototype.end;ProjectileSystem.prototype.end=function(p,why){if(why==='wall'&&!p.dead&&p.damage*(p.intensity??1)>=12){try{for(const b of this.g.world.colHash.query({x:p.x-6,y:p.y-6,w:12,h:12},[]))if(b.kind==='building'){envFacade(this.g.objects,b,p.x,p.y,p.z,p.damage*(p.intensity??1));break;}}catch(err){}}return EN.call(this,p,why);};}
// objetos arremessados com muita força contra prédios também marcam a fachada
{const SH=ObjectSystem.prototype.onStaticHit;ObjectSystem.prototype.onStaticHit=function(o,body,j){if(o&&o.kind==='building'&&body){const dv=j/Math.max(body.mass||1,1);if(dv>200)envFacade(this,o,body.x,body.y,(body.z||0)+(body.h||6)*0.5,dv*0.15);}return SH.call(this,o,body,j);};}

// 8DB.7 Incêndios simulados (curtos, limitados, ferem quem fica dentro) e envelhecimento das marcas
function envUpdate(os,dt){const E=os._env;if(!E)return;const g=os.g,cs=g.combat;E.t+=dt;
  for(const m of E.marks){m.t+=dt;}if(E.marks.length&&E.marks[0].t>ENV_LIM.markLife)E.marks=E.marks.filter(m=>m.t<ENV_LIM.markLife);
  for(let i=E.fires.length-1;i>=0;i--){const f=E.fires[i];f.t+=dt;if(f.t>=f.dur){if(cs)VFX.smoke(cs.fx,f.x,f.y,4,VFX_PAL.fogo,3,{size:1.4,spd:10,a:0.6,life:2});E.fires.splice(i,1);continue;}if(!cs)continue;
    f.em-=dt;if(f.em<=0){f.em=0.09;const k=Math.min(1,(f.dur-f.t)/1.5,f.t/0.4);VFX.embers(cs.fx,f.x+(Math.random()-0.5)*f.r,f.y+(Math.random()-0.5)*f.r*0.5,3,VFX_PAL.fogo,1.4*k,{spd:14,min:2,up0:30,up:70,grav:-30,life:1.4});if(Math.random()<0.3)VFX.smoke(cs.fx,f.x,f.y,f.r,VFX_PAL.fogo,1,{size:1.2,spd:8,a:0.5*k,life:1.8});}
    f.acc+=dt;if(f.acc>=0.5){f.acc=0;for(const a of cs.actorsNear(f.x,f.y,f.r+8)){if(!a.combat||!a.combat.alive||(a.z||0)>12)continue;if(Math.hypot(a.x-f.x,(a.y-f.y)*1.4)>f.r+a.radius*0.5)continue;
      cs.damage.apply(a,{type:'termico',amount:2,dir:norm(a.x-f.x,a.y-f.y),knock:30,label:'Fogo',source:null});}}}}
function drawFires(os,c,v){const E=os._env;if(!E||!E.fires.length)return;const t=performance.now()/1000,vv=expand(v,30);c.save();
  for(const f of E.fires){if(!inRect(vv,f.x,f.y))continue;const k=Math.min(1,(f.dur-f.t)/1.5,f.t/0.4);VFX.ground(c,f.x,f.y,f.r*2.2,VFX_PAL.fogo.hot,0.45*k);c.globalCompositeOperation='lighter';
    for(let j=0;j<5;j++){const sx=f.x+Math.sin(f.seed+j*2.1)*f.r*0.55,sy=f.y+Math.cos(f.seed+j*1.7)*f.r*0.25,h=f.r*(1+0.9*k)*(0.55+0.45*Math.abs(Math.sin(t*(7+j)+f.seed+j))),w=f.r*0.28,sw=Math.sin(t*5+j)*w*0.6;
      c.fillStyle=`rgba(245,110,30,${0.5*k})`;c.beginPath();c.moveTo(sx-w,sy);c.quadraticCurveTo(sx-w*0.6+sw,sy-h*0.6,sx+sw*1.4,sy-h);c.quadraticCurveTo(sx+w*0.6+sw,sy-h*0.6,sx+w,sy);c.closePath();c.fill();
      c.fillStyle=`rgba(255,226,150,${0.55*k})`;c.beginPath();c.moveTo(sx-w*0.45,sy);c.quadraticCurveTo(sx-w*0.3+sw,sy-h*0.4,sx+sw,sy-h*0.62);c.quadraticCurveTo(sx+w*0.3+sw,sy-h*0.4,sx+w*0.45,sy);c.closePath();c.fill();}
    VFX.glow(c,f.x,f.y-f.r*0.6,f.r*1.6,VFX_PAL.fogo.hot,0.35*k);c.globalCompositeOperation='source-over';}c.restore();}
ObjectSystem.prototype.drawFragments=function(c,v){const vv=expand(v,20);for(const f of this.fragments){if(!inRect(vv,f.x,f.y))continue;const a=Math.min(1,f.life*1.5),s=f.s;c.globalAlpha=a*0.3;c.fillStyle='#000';c.fillRect(f.x-s*0.5+1,f.y-s*0.3,s,s*0.6);
    c.globalAlpha=a;c.save();c.translate(f.x,f.y-f.z);c.rotate(f.rot);c.fillStyle=f.col;
    switch(f.sh){case'tri':c.beginPath();c.moveTo(-s*0.6,s*0.4);c.lineTo(s*0.1,-s*0.7);c.lineTo(s*0.6,s*0.5);c.closePath();c.fill();if(Math.sin(f.life*20+f.rot*3)>0.6){c.fillStyle='rgba(255,255,255,.9)';c.fillRect(-0.3,-0.3,0.6,0.6);}break;
      case'splinter':c.fillRect(-s,-s*0.18,s*2,s*0.36);break;case'leaf':c.beginPath();c.ellipse(0,0,s*0.7,s*0.35,0,0,TAU);c.fill();break;
      case'plate':c.fillRect(-s*0.7,-s*0.25,s*1.4,s*0.5);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-s*0.7,-s*0.25,s*1.4,s*0.12);break;
      case'flake':c.fillRect(-s*0.5,-s*0.3,s,s*0.6);break;
      default:c.beginPath();c.moveTo(-s*0.5,-s*0.3);c.lineTo(s*0.2,-s*0.55);c.lineTo(s*0.55,s*0.1);c.lineTo(0,s*0.5);c.lineTo(-s*0.5,s*0.3);c.closePath();c.fill();}
    c.restore();}c.globalAlpha=1;drawFires(this,c,v);};
{const DG=ObjectSystem.prototype.drawGround;ObjectSystem.prototype.drawGround=function(c,v){const E=this._env,vv=expand(v,40);
  if(E)for(const m of E.marks){if(!inRect(vv,m.x,m.y))continue;const k=m.a*Math.min(1,(ENV_LIM.markLife-m.t)/8);if(k<=0.02)continue;c.globalAlpha=k*0.85;c.drawImage(SCORCH_CV(),m.x-m.r,m.y-m.r*0.62,m.r*2,m.r*1.24);}c.globalAlpha=1;
  DG.call(this,c,v);
  for(const d of this.debris){if(!inRect(vv,d.x,d.y))continue;if(d.pole){const ex=d.x+Math.cos(d.ang)*d.len,ey=d.y+Math.sin(d.ang)*d.len*0.6;c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=3.2;c.beginPath();c.moveTo(d.x+1,d.y+1.5);c.lineTo(ex+1,ey+1.5);c.stroke();
      c.strokeStyle=d.col||'#6c737a';c.lineWidth=2.2;c.beginPath();c.moveTo(d.x,d.y);c.lineTo(ex,ey);c.stroke();c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=0.6;c.beginPath();c.moveTo(d.x,d.y-0.6);c.lineTo(ex,ey-0.6);c.stroke();}
    if(d.stump){c.fillStyle='#4a3424';ell(c,d.x,d.y-1,3.4,2.2);c.fill();c.fillStyle='#8a6a48';ell(c,d.x,d.y-2.6,3,1.6);c.fill();}
    if(d.glass){const r=new RNG(d.seed+5),t=performance.now()/1000;for(let i=0;i<5;i++){const a=r.next()*TAU,rr=r.next()*d.r;if(Math.sin(t*3+i*1.7+d.seed)>0.7){c.fillStyle='rgba(235,250,255,.85)';c.fillRect(d.x+Math.cos(a)*rr,d.y+Math.sin(a)*rr*0.6,0.8,0.8);}}}}};}

// 8DB.8 Restauração do cenário: carcaças, marcas, fachadas e incêndios também voltam ao normal
function envClear(os,rect){const E=os._env;if(!E)return 0;let n=0;const inR=(x,y)=>!rect||inRect(rect,x,y);
  const m0=E.marks.length;E.marks=E.marks.filter(m=>!inR(m.x,m.y));n+=m0-E.marks.length;const f0=E.fires.length;E.fires=E.fires.filter(f=>!inR(f.x,f.y));n+=f0-E.fires.length;
  E.fac=E.fac.filter(o=>{if(inR(o.m.x,o.m.y)){const L=o.b._fac,i=L?L.indexOf(o.m):-1;if(i>=0)L.splice(i,1);n++;return false;}return true;});return n;}
{const RS=ObjectSystem.prototype.restore;ObjectSystem.prototype.restore=function(e){if(e&&e._wreck){e._wreck=false;if(e.collider&&e._top0!=null)e.collider.top=e._top0;}const E=this._env;if(E&&e)E.fires=E.fires.filter(f=>f.id!==e.id);return RS.call(this,e);};
 const RA=ObjectSystem.prototype.restoreAll;ObjectSystem.prototype.restoreAll=function(){const n=RA.call(this);envClear(this,null);return n;};
 const RR=ObjectSystem.prototype.restoreRegion;ObjectSystem.prototype.restoreRegion=function(rect){const n=RR.call(this,rect);envClear(this,rect);return n;};}

// 8DB.9 Sons dos materiais (procedurais)
Object.assign(SFX,{
  envGlass:(S,o,t,g)=>{S.hiss(o,t,{dur:0.35,g:0.1*g,type:'highpass',f:4200});S.tone(o,t,{type:'triangle',f0:3200,f1:2600,dur:0.12,g:0.04*g});S.tone(o,t+0.05,{type:'triangle',f0:4100,f1:3500,dur:0.1,g:0.03*g});},
  envMetal:(S,o,t,g)=>{S.tone(o,t,{type:'square',f0:420,f1:180,dur:0.25,g:0.05*g});S.tone(o,t,{type:'sine',f0:1260,f1:1100,dur:0.4,g:0.03*g});S.hiss(o,t,{dur:0.12,g:0.05*g,type:'bandpass',f:2500});},
  envStone:(S,o,t,g)=>{S.hiss(o,t,{dur:0.45,g:0.11*g,type:'lowpass',f:700,f1:200});S.tone(o,t,{type:'sine',f0:90,f1:45,dur:0.3,g:0.08*g});},
  envWood:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:240,f1:90,dur:0.18,g:0.05*g});S.hiss(o,t,{dur:0.25,g:0.07*g,type:'bandpass',f:900});},
  envFire:(S,o,t,g)=>{S.hiss(o,t,{dur:0.9,g:0.08*g,type:'lowpass',f:900,f1:300,a:0.15});S.tone(o,t,{type:'sine',f0:70,f1:120,dur:0.6,g:0.05*g});},
});
