/* ---------- 8ZK. A LUTA DO COLOSSO (V0.19) ----------
   `g.cave.luta` (ColossusFight). Três fases: Despertar, Fúria e Desespero. Todo ataque é avisado no chão antes de acontecer.
   Os punhos se soltam dos braços, presos por magia. O peito fica coberto por placas: fechado, a armadura segura quase todo o dano; quando ele
   cansa ou perde o equilíbrio, as placas abrem e o cristal vira o ponto fraco. Poderes de controle não o prendem: tiram equilíbrio.
   O alvo dos poderes é `ColossusCore`, um inimigo grande e parado que nenhum poder consegue mover, remover ou converter.
   O roteiro dos ataques usa geradores: `yield` espera o próximo passo da simulação. */
// números por dificuldade: vida, quanto antes do golpe o punho para de seguir (segundos) e multiplicadores da pausa entre ataques e do ponto fraco aberto
const COLOSSO_DIF={tranquilo:{vida:1500,trava:0.46,pausa:1.1,aberto:1.1,teto:1.5,punhos:3},normal:{vida:2000,trava:0.43,pausa:1.1,aberto:1.1,teto:1.25,punhos:3},dificil:{vida:2500,trava:0.37,pausa:0.95,aberto:1,teto:1,punhos:4}};
const COLOSSO={folego:0.7,nomes:['','O despertar','Fúria','Desespero'],corte:[0,1,0.66,0.33],pausa:[0,1.15,0.9,0.7],aviso:[0,1.15,1,0.9],aberto:[0,6,5.4,5],
  // tremor sempre cansa o colosso: é a chance de atacar o cristal
  roteiro:[[],['punho','varre','punho','tremor'],['raio','punho2','fragmentos','varre','tremor'],['espiral','punho2','fissura','raio','varre2','tremor']]};
ENEMY_TYPES.cvFragmento=Object.assign({},ENEMY_TYPES.brawler,{label:'Fragmento do colosso',short:'Criatura de pedra',hp:44,scale:0.74,build:1.25,walk:70,run:150,radius:6,attack:Object.assign({},ENEMY_TYPES.brawler.attack,{name:'Cabeçada de pedra',damage:9}),
  look:r=>{const L=ENEMY_TYPES.tank.look(r);Object.assign(L,{skin:'#6d6070',skinShade:'#463b4a',accessory:'heavyHelm',accColor:'#ff4a62'});for(const k of Object.keys(L.outfit))if(k!=='style'&&typeof L.outfit[k]==='string')L.outfit[k]=/dark|shade|lower|soles|shoes/i.test(k)?'#3a303e':/buckle|print/i.test(k)?'#ff3b52':'#5b4e60';return L;}});
PROJECTILE_TYPES.cvOrbe={label:'Esfera do colosso',behavior:'linear',speed:112,range:620,life:6,radius:6,hitRadius:8,z:12,damage:15,dtype:'energetico',force:120,objForce:600,stagger:0.12,pierce:0,maxHits:1,energy:'hostil',col:'255,60,90',core:'#ffe3e6',fx:{muzzle:'muzzleHostile',hit:'hitHostile'},sound:'',hitSound:'hitEnergy'};
Object.assign(SFX,{
  coRoar:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:95,f1:42,dur:2.1,g:0.34*g,lp:420,a:0.12});S.tone(o,t,{type:'sawtooth',f0:143,f1:60,dur:1.9,g:0.2*g,lp:600,a:0.15});S.hiss(o,t,{dur:2,g:0.32*g,f:900,f1:180,a:0.12});},
  coRise:(S,o,t,g)=>{S.hiss(o,t,{dur:0.5,g:0.12*g,f:500,f1:900,a:0.2});S.tone(o,t,{type:'triangle',f0:70,f1:120,dur:0.5,g:0.1*g,a:0.1});},
  coSlam:(S,o,t,g)=>{S.tone(o,t,{f0:105,f1:26,dur:0.75,g:0.5*g});S.hiss(o,t,{dur:0.55,g:0.34*g,f:1100,f1:120});S.hiss(o,t+0.05,{dur:0.2,g:0.14*g,type:'highpass',f:2600});},
  coSweep:(S,o,t,g)=>{S.hiss(o,t,{dur:0.75,g:0.34*g,f:300,f1:1100,a:0.2});S.tone(o,t,{type:'sawtooth',f0:60,f1:44,dur:0.75,g:0.16*g,lp:240,a:0.1});},
  coCharge:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:110,f1:520,dur:1,g:0.09*g,lp:1400,a:0.5});S.tone(o,t,{type:'sine',f0:220,f1:1040,dur:1,g:0.07*g,a:0.5});},
  coBeam:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:210,f1:170,dur:1.3,g:0.12*g,lp:1800,a:0.03});S.tone(o,t,{type:'square',f0:106,f1:84,dur:1.3,g:0.08*g,lp:900,a:0.03});S.hiss(o,t,{dur:1.3,g:0.12*g,type:'bandpass',f:2400,f1:1500,q:0.8});},
  coOpen:(S,o,t,g)=>{S.hiss(o,t,{dur:0.3,g:0.22*g,f:1600,f1:400});for(const[f,d]of[[523,0.05],[784,0.14],[1046,0.23]])S.tone(o,t+d,{type:'triangle',f0:f,f1:f*1.01,dur:0.9,g:0.08*g,a:0.01});},
  coClose:(S,o,t,g)=>{S.hiss(o,t,{dur:0.22,g:0.24*g,f:700,f1:160});S.tone(o,t,{f0:150,f1:60,dur:0.25,g:0.24*g});},
  coCrack:(S,o,t,g)=>{for(let i=0;i<6;i++)S.hiss(o,t+i*0.09+Math.random()*0.04,{dur:0.1,g:0.2*g,f:2200-i*240,f1:380});S.tone(o,t,{f0:70,f1:28,dur:0.9,g:0.3*g});},
  coOrbs:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:880,f1:220,dur:0.6,g:0.1*g});S.tone(o,t,{type:'sawtooth',f0:160,f1:70,dur:0.5,g:0.12*g,lp:700});},
});
Object.assign(caveSpr,{
  corpo:()=>cached('cvCoB',()=>makeSprite(290,262,c=>{c.translate(145,250);colossusSleep(c,'corpo');})),
  cabeca:()=>cached('cvCoH',()=>makeSprite(88,100,c=>{c.translate(44,244);colossusSleep(c,'cabeca');})),
  punho:s=>cached('cvCoF'+s,()=>makeSprite(96,110,c=>{c.translate(48-101*s,96);colossusSleep(c,s<0?'E':'D');})),
  placa:s=>cached('cvCoP'+s,()=>makeSprite(34,80,c=>{c.translate(s<0?30:4,74);rockFacet(c,[[0,0],[0,-70],[s*9,-68],[s*25,-44],[s*22,-16]],'#6f6070',71+s,{fac:5,cr:2,lw:1.5});c.strokeStyle='rgba(255,60,80,.75)';c.lineWidth=1.3;glyph(c,s*12,-38,7,s*3+77);})),
  entulho:()=>cached('cvCoE',()=>makeSprite(290,150,c=>{c.translate(145,136);const r=new RNG(91);c.fillStyle='rgba(3,1,6,.55)';ell(c,0,-4,130,20);c.fill();const L=[];for(let i=0;i<34;i++){const u=r.range(-1,1);L.push([u*112,-r.range(0,1)*(1-u*u)*62,r.range(12,27)*(1-Math.abs(u)*0.35)]);}L.sort((a,b)=>a[1]-b[1]);
    L.forEach(([x,y,R],i)=>{const P=[];for(let k=0;k<7;k++){const a=k/7*TAU,q=R*r.range(0.7,1.05);P.push([x+Math.cos(a)*q,y+Math.sin(a)*q*0.74]);}rockFacet(c,P,['#574b58','#43394a','#6a5c69'][i%3],i+300,{fac:3,cr:1,lw:1.2});});
    c.save();c.translate(-6,-36);colossusHeadRuin(c);c.restore();for(let i=0;i<30;i++){c.fillStyle=r.chance(0.5)?'rgba(52,84,66,.45)':'rgba(74,108,78,.32)';ell(c,r.range(-95,95),-r.range(0,58),r.range(2,7),r.range(1.2,3));c.fill();}})),
});
function colossusHeadRuin(c){c.rotate(0.34);c.translate(0,186);colossusSleep(c,'cabeca');}

// 8ZK.1 O corpo que os poderes enxergam
class ColossusCore extends Enemy{
  constructor(L,x,y){super(L.g,'cvGuarda',x,y,{x:x-340,y:y-120,w:680,h:480});this.L=L;this.name='Colosso de Pedra';this._big=64;this.bx=x;this.by=y;this._noMind=true;const cb=this.combat,F=L,max=F.max;cb.noDown=true;cb.attrs.setBase('hpMax',max);cb.attrs.setBase('hpRegen',0);for(const k of['defesa','resFisica','resMagica','resCosmica','resMental','resPsiquica'])cb.attrs.setBase(k,0);
    // a vida só muda pela luta: limite por golpe e parada obrigatória em cada troca de fase
    let hp=max;Object.defineProperty(cb.attrs,'hp',{get:()=>hp,set:v=>{if(!(v<hp)){if(F._set)hp=Math.min(v,max);return;}if(F._set){hp=v;return;}if(!F.vulneravel())return;let d=hp-v;if(!F._hit)d*=F.mult();d=Math.min(d,F.teto());F.janela+=d;hp=Math.max(F.piso(),hp-d);}});
    const st=cb.status,add=st.add.bind(st);st.add=(k,o={})=>{const D=STATUS_DEFS[k];if(!D)return null;if(k==='vulneravel')return add(k,o);if(k!=='derrotado'&&k!=='invulneravel')F.abala(7*Math.min(2,o.dur||1),true);return null;};
    cb.defeat=()=>{};cb.interrupt=()=>{};let team='hostil';Object.defineProperty(cb,'team',{get:()=>team,set:()=>{}});}
  update(){} draw(){} drawShadow(){} think(){}
  hold(){this.x=this.px=this.bx;this.y=this.py=this.by;this.z=this.pz=0;this.vx=this.vy=this.vz=0;this.radius=58;this.mass=9e6;if(this.kv)this.kv.x=this.kv.y=0;this.alpha=1;this.removeMe=false;this._banished=null;this.target=this.game.player;this.combat.action=null;this.combat.flinch.x=this.combat.flinch.y=0;}
  describe(){return'Uma montanha viva. Quando as placas do peito se abrem, o cristal fica exposto.';}
}

// 8ZK.2 Punhos: parados no braço, no alto, caindo, presos no chão, varrendo ou voltando
class ColossusFist{
  constructor(L,s){this.L=L;this.s=s;this.isStatic=false;this.reset();}
  home(){const B=CAVE.boss,w=this.L.rk;return{x:B.cx+this.s*101,y:B.cy+6,z:0};}
  reset(){const h=this.home();Object.assign(this,{x:h.x,y:h.y,z:0,m:'casa',t:0,rot:0});}
  get livre(){return this.m==='casa';}
  get sortY(){return this.y+(this.m==='casa'?0.5:0);}
  // cai sobre um ponto que acompanha a heroína e trava pouco antes do golpe
  golpe(dur,o={}){const p=this.L.p;Object.assign(this,{m:'mira',t:0,dur,o,x0:this.x,y0:this.y,z0:this.z,tx:o.x??p.x,ty:o.y??p.y});this.L.sfx('coRise',this,0.8);}
  varrer(y,dur){const L=this.L,w=L.larg(y);Object.assign(this,{m:'arma',t:0,dur,x0:this.x,y0:this.y,z0:this.z,tx:L.H.x+this.s*w,ty:y,fx:L.H.x-this.s*w,bateu:false});L.sfx('coRise',this,0.8);}
  bater(x,y,dur){Object.assign(this,{m:'mira',t:0,dur,o:{fixo:true,tremor:true},x0:this.x,y0:this.y,z0:this.z,tx:x,ty:y});}
  solta(){if(this.m!=='casa'&&this.m!=='volta')Object.assign(this,{m:'volta',t:0,x0:this.x,y0:this.y,z0:this.z});}
  update(dt){const L=this.L,p=L.p;this.t+=dt;const u=clamp(this.t/(this.dur||1),0,1);
    if(this.m==='casa'){const h=this.home();this.x=h.x;this.y=h.y;this.z=0;this.rot=0;}
    else if(this.m==='mira'){const o=this.o;if(!o.fixo&&u<0.66&&this.dur-this.t>L.N.trava){const q=L.dentro(p.x+(p.vx||0)*0.18+(o.dx||0),p.y+(p.vy||0)*0.18+(o.dy||0));this.tx=damp(this.tx,q.x,9,dt);this.ty=damp(this.ty,q.y,9,dt);}const k=smooth01(Math.min(1,u*1.5)),f=u>0.86?(u-0.86)/0.14:0;this.x=lerp(this.x0,this.tx,k);this.y=lerp(this.y0,this.ty,k);this.z=lerp(this.z0,o.tremor?95:150,k)*(1-f*f);this.rot=Math.sin(this.t*26)*0.03*k*(1-f);
      if(u>=1){this.z=0;this.rot=0;this.m='preso';this.t=0;this.dur=o.tremor?0.28:1.05;L.impacto(this,o);}}
    else if(this.m==='preso'){if(this.t>=this.dur)this.solta();}
    else if(this.m==='arma'){const k=smooth01(Math.min(1,u*1.6));this.x=lerp(this.x0,this.tx,k);this.y=lerp(this.y0,this.ty,k);this.z=lerp(this.z0,0,k)+Math.sin(Math.min(1,u*1.6)*Math.PI)*90;this.rot=-this.s*0.25*k+(u>0.7?Math.sin(this.t*40)*0.03:0);if(u>=1){this.m='varre';this.t=0;this.dur=0.66;L.sfx('coSweep',this,1);}}
    else if(this.m==='varre'){const k=u*u*(3-2*u),x=this.x;this.x=lerp(this.tx,this.fx,k);this.z=0;this.rot=-this.s*0.3;if(Math.random()<0.8)L.fx('dust',this.x,this.y,3,{scale:1.1});if(!this.bateu&&(p.z||0)<30&&Math.abs(p.y-this.y)<36&&p.x>Math.min(x,this.x)-40&&p.x<Math.max(x,this.x)+40)this.bateu=L.fere(22,{x:this.x,y:this.y,dir:{x:-this.s,y:0.25},knock:330,down:true,label:'Varrida'});
      if(u>=1){L.g.camera.addTrauma(0.3);L.sfx('cvRock',this,1);this.solta();}}
    else if(this.m==='volta'){const k=smooth01(clamp(this.t/0.62,0,1)),h=this.home();this.x=lerp(this.x0,h.x,k);this.y=lerp(this.y0,h.y,k);this.z=lerp(this.z0,0,k)+Math.sin(k*Math.PI)*80;this.rot=damp(this.rot,0,6,dt);if(k>=1){this.m='casa';this.t=0;L.fx('dust',h.x,h.y,2);}}
    // pedra no chão ocupa espaço
    if(this.z<8&&this.m!=='varre'&&this.m!=='casa'&&p.combat.alive&&(p.z||0)<20){const dx=p.x-this.x,dy=(p.y-this.y+6)*1.3,d=Math.hypot(dx,dy)||1;if(d<36){p.x+=dx/d*(36-d);p.y+=dy/d*(36-d)/1.3;}}}
  draw(c,t){const L=this.L,S=caveSpr.punho(this.s),B=CAVE.boss,a=L.alfa;if(a<=0.01)return;let y=this.y;if(this.m==='casa')y-=Math.sin(t*1.1+this.s)*1.1*L.rk;c.save();c.globalAlpha*=a;if(this.z>2){c.fillStyle=`rgba(3,1,6,${0.5*clamp(1-this.z/220,0.25,1)})`;ell(c,this.x,this.y-4,38-this.z*0.08,16-this.z*0.03);c.fill();}
    c.translate(this.x+(this.m==='casa'?L.ox:0),y-this.z-40);c.rotate(this.rot);c.drawImage(S.canvas,-48,-62,S.w,S.h);if(L.ph>1||L.flash>0){c.globalCompositeOperation='lighter';if(L.ph>1){c.strokeStyle=L.ph>2?'rgba(255,150,90,.8)':'rgba(255,60,80,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(-24,-34);c.lineTo(-10,-22);c.lineTo(-16,-6);c.lineTo(2,6);c.lineTo(-4,24);c.moveTo(20,-30);c.lineTo(12,-12);c.lineTo(24,4);c.lineTo(14,20);c.stroke();}}c.restore();}
}

// 8ZK.3 A luta
class ColossusFight{
  constructor(V){this.V=V;this.g=V.g;this.punhos=[new ColossusFist(this,-1),new ColossusFist(this,1)];this.H=caveW([CAVE.rooms.salao[0],CAVE.rooms.salao[1]]);this.on=false;this.rk=0;this.ph=1;this.max=1500;this.retomar=1;this.zera();
    const E=document.createElement('div');E.id='chefe';E.className='hud';E.style.display='none';E.innerHTML='<b></b><span></span><div class="cb"><u></u><i></i><s style="left:33%"></s><s style="left:66%"></s></div><div class="ce"><i></i></div>';document.body.appendChild(E);this.el=E;this.q={nome:E.children[0],fase:E.children[1],f:E.querySelector('.cb u'),v:E.querySelector('.cb i'),e:E.querySelector('.ce i')};
    const B=CAVE.boss;B.action={label:'',run:()=>''};Object.defineProperty(B,'action',{get:()=>this.on||!V.inside?null:{label:B.morto?'Enfrentar de novo':this.retomar>1?'Desafiar de novo':'Despertar o colosso',run:()=>this.start()},configurable:true});
    if(V.s.venceu)this.ruina(true);this.premio();}
  zera(){this.ondas=[];this.caminhos=[];this.brasas=[];this.fendas=[];this.cria=[];this.tired=0;this.open=0;this.eq=0;this.ox=0;this.flash=0;this.janela=0;this.safeT=0;this.rocT=3;this.olho=0;this.run=null;this.i=0;this.trans=false;this.alfa=1;this.sink=0;this.raioV=null;this.cara=0;for(const f of this.punhos)f.reset();}
  get p(){return this.g.player;}
  get N(){return COLOSSO_DIF[this.dif]||COLOSSO_DIF.tranquilo;} // a dificuldade vale do começo ao fim da tentativa
  sfx(k,at,g){this.g.combat.sfx.play(k,at||null,g);}
  fx(k,x,y,z,o){this.g.combat.fx.burst(k,x,y,z||0,o||{});}
  // ---- medidas do salão
  larg(y){const u=(y-this.H.y)/CAVE.rooms.salao[3];return CAVE.rooms.salao[2]*Math.sqrt(Math.max(0.05,1-u*u))-16;}
  dentro(x,y){const H=this.H,R=CAVE.rooms.salao,dx=(x-H.x)/(R[2]-26),dy=(y-H.y)/(R[3]-20),d=Math.hypot(dx,dy);if(d>1){x=H.x+(x-H.x)/d;y=H.y+(y-H.y)/d;}return{x,y:Math.max(y,CAVE.boss.cy+44)};}
  // ---- dano no colosso
  vulneravel(){return this.on&&!this.trans&&!this.fim;}
  mult(){return this.open>0.5?1.5:0.35;}
  teto(){return Math.max(0,Math.min(this.open>0.5?this.max*0.075:this.max*0.03,this.max*(this.open>0.5?0.13:0.05)-this.janela));}
  piso(){return this.ph<3?Math.ceil(this.max*COLOSSO.corte[this.ph+1]):0;}
  abala(n,ctrl){if(!this.vulneravel()||this.tired>0)return;if(ctrl){if(this.g.t-(this.ctT||-9)<0.5)return;this.ctT=this.g.t;}this.eq=Math.min(100,this.eq+n);}
  // ---- dano na heroína: um golpe por vez, para não somar tudo no mesmo instante
  fere(n,o){const p=this.p;if(!p.combat.alive||this.safeT>0||this.fim||this.trans)return false;const d=o.dir||norm(p.x-o.x||0.1,p.y-o.y||0.1),l=Math.hypot(d.x,d.y)||1,rec=Mech.damage(this.g,this.core,p,{type:o.type||'impacto',amount:n,dir:{x:d.x/l,y:d.y/l},origin:{x:o.x,y:o.y},knock:o.knock||0,stagger:o.stagger??0.25,down:!!o.down,label:o.label});if(rec&&!rec.immune)this.safeT=o.pausa??0.55;return true;}
  // o cristal ferido solta energia, que volta para ela (+2 de vida e +5 de energia por faísca)
  sangra(d){this.gota=(this.gota||0)+d;const q=this.max*0.018;let n=0;while(this.gota>=q&&n<4){this.gota-=q;n++;}this.faiscas(n);}
  faiscas(n){const B=CAVE.boss;for(let i=0;i<n;i++){const a=Math.PI*(0.1+0.8*Math.random());this.V.live.motes.push({x:B.cx,y:B.cy-118,vx:Math.cos(a)*130,vy:Math.sin(a)*80-60,t:-i*0.05});}}
  impacto(f,o){const g=this.g,p=this.p,r=o.tremor?34:46;f.x=f.tx;f.y=f.ty;this.sfx('coSlam',f,1);g.camera.addTrauma(o.tremor?0.34:0.46);this.fx('slam',f.x,f.y,2,{scale:1.5});g.objects.burst(f.x,f.y,2,'pedra',this.V.live.cheap?6:14,16);XLIGHT.add({x:f.x,y:f.y,r:120,a:0.6,dur:0.35,col:'255,120,80'});
    if((p.z||0)<30&&Math.hypot(p.x-f.x,(p.y-f.y)*1.25)<r+4)this.fere(o.tremor?16:26,{x:f.x,y:f.y,knock:300,down:true,label:'Punho de pedra'});if(o.tremor?o.onda:!o.seca)this.ondas.push({x:f.x,y:f.y,r:r*0.8,max:o.onda||(this.ph>1?170:135),hit:false});}
  // ---- início, fim e reinício
  start(){const g=this.g,V=this.V,B=CAVE.boss,p=this.p;if(this.on||V.busy)return'';if(!p.combat.alive)return'';if(p.y>CAVE.door.cy-30)return'Entre no salão primeiro.';const ph=B.morto?1:this.retomar;this.dif=GAMEOPT.dif;this.max=this.N.vida;this.zera();this.fim=false;this.ph=ph;this.on=true;B.morto=false;B.rig=this;B.eye=0;
    this.core=new ColossusCore(this,B.cx,B.cy-14);this._set=true;this.core.combat.attrs.hp=Math.round(this.max*COLOSSO.corte[ph]);this._set=false;this.fant=this.core.combat.attrs.hp/this.max;this.trans=true;
    CAVE.door.setOpen(g.world,false);V.nav();g.objects.restoreRegion(this.area());document.body.classList.add('chefe');this.el.style.display='block';this.rotulo(false);this.run=this.despertar(ph);this.hud(0);return'O chão estremece. As correntes se partem.';}
  // durante a luta ele não é um objeto para inspecionar
  rotulo(v){const I=this.g.world.inspectables,B=CAVE.boss,i=I.indexOf(B);if(v&&i<0)I.push(B);else if(!v&&i>=0)I.splice(i,1);}
  area(){const R=CAVE.rooms.salao;return{x:this.H.x-R[2],y:this.H.y-R[3],w:R[2]*2,h:R[3]*2+40};}
  limpa(){const C=this.g.combat;for(const e of this.cria)if(C.enemies.includes(e))C.removeEnemy(e);this.cria=[];C.projectiles.list=C.projectiles.list.filter(q=>q.owner!==this.core);this.ondas=[];this.caminhos=[];this.brasas=[];this.fendas=[];this.raioV=null;if(this.V.live)this.V.live.rocks=[];}
  acaba(){const g=this.g,C=g.combat;this.limpa();const i=C.enemies.indexOf(this.core);if(i>=0)C.enemies.splice(i,1);this.core=null;this.on=false;this.run=null;this.rotulo(true);Music.hold=0;this.trans=false;document.body.classList.remove('chefe');this.el.style.display='none';CAVE.door.setOpen(g.world,true);this.V.nav();}
  // derrota dela: o colosso volta a dormir; a próxima tentativa começa na fase em que parou
  desiste(){if(!this.on)return;if(this.V.live)this.V.live.endLook();this.retomar=this.fim?1:this.ph;this.acaba();this.zera();this.rk=0;CAVE.boss.rig=null;CAVE.boss.eye=0;if(this.V.foc)this.g.camera.setFocus(this.V.foc,0.9);if(this.V.s.venceu&&!this.retomar)this.ruina(true);}
  ruina(now){const B=CAVE.boss,S=caveSpr.entulho();B.morto=true;B.rig=null;B.sprite=S;B.sx=B.cx-145;B.sy=B.cy-136;B.name='Restos do colosso';this.coracao(26,110);B._insp=B._insp||B.inspect;B.inspect={k:'Caverna do Colosso',t:'Restos do colosso',d:'Um monte de pedra silencioso. Dentro dele, uma faísca vermelha ainda teima em brilhar.'};}
  coracao(h,r){const l=CAVE.lights.find(l=>l.heart);if(l){l.y=CAVE.boss.cy-h;l.r=r;}}
  inteiro(){const B=CAVE.boss;this.coracao(120,210);B.sprite=caveSpr.colosso();B.sx=B.cx-145;B.sy=B.cy-250;if(B._insp)B.inspect=B._insp;B.name='Colosso adormecido';}
  premio(){for(const S of Object.values(this.g.sessions||{})){const A=S.combat&&S.combat.attrs;if(!A)continue;for(const[k,n]of[['hpMax',30],['enMax',30]]){const id='colosso_'+k;if(this.V.s.venceu){if(!A.mods.some(q=>q.id===id))A.addMod({id,key:k,add:n});}else A.removeMod(id);}}}
  // ---- roteiro
  *espera(s){let t=0;while(t<s)t+=yield;}
  *livre(){while(!this.punhos.every(f=>f.livre))yield;}
  *despertar(ph){const B=CAVE.boss,g=this.g,V=this.V,curto=ph>1||V.s.abriu;this.inteiro();this.p.combat.status.add('invulneravel',{dur:curto?2.6:4.6,source:'apresentação'});V.live.look(B.cx,B.cy-112,curto?2.4:4.4,curto?'Colosso de Pedra':'O Colosso desperta',curto?COLOSSO.nomes[ph]:'Mil anos de silêncio acabaram agora.');this.sfx('coCrack',null,1);g.camera.addTrauma(0.4);
    const d=curto?0.9:2;let t=0;while(t<d){t+=yield;this.rk=smooth01(Math.min(1,t/d));this.olho=this.rk;this.ox=Math.sin(t*60)*1.6*(1-this.rk);if(Math.random()<0.3)this.fx('dust',B.cx+(Math.random()-0.5)*230,B.cy-8,60+Math.random()*150,{scale:1.1});}
    this.rk=1;this.ox=0;this.ruge();yield*this.espera(curto?1:1.9);this.trans=false;if(!curto)g.hud.toast('Desvie dos avisos no chão','As placas protegem o peito. Quando elas abrirem, ataque o cristal!');this.run=this.mente();}
  ruge(){const B=CAVE.boss;this.sfx('coRoar',null,1);this.g.camera.addTrauma(0.7);this.grito=1;for(let i=0;i<10;i++)this.fx('dust',B.cx+(Math.random()-0.5)*260,B.cy+10,20+Math.random()*120,{scale:1.2});}
  *mente(){yield*this.espera(0.9);for(;;){while(!this.p.combat.alive)yield;const R=COLOSSO.roteiro[this.ph],k=R[this.i++%R.length];yield*this['a_'+k]();yield*this.espera(COLOSSO.pausa[this.ph]*this.N.pausa);}}
  *a_punho(){const A=COLOSSO.aviso[this.ph],[a,b]=Math.random()<0.5?this.punhos:this.punhos.slice().reverse();a.golpe(A,{seca:this.ph<2});yield*this.espera(0.85);b.golpe(A);yield*this.livre();}
  // só o último punho da sequência solta onda: com uma por punho, a energia não dava para todas as esquivas
  *a_punho2(){const A=COLOSSO.aviso[this.ph];const N=this.ph>2?this.N.punhos:3;for(let n=0;n<N;n++){const f=this.punhos[n%2];while(!f.livre)yield;f.golpe(A*0.94,{seca:n<N-1});yield*this.espera(0.62);}yield*this.livre();}
  *a_varre(){const p=this.p,f=this.punhos[p.x<this.H.x?0:1],y=this.dentro(p.x,p.y).y;f.varrer(y,COLOSSO.aviso[this.ph]+0.1);yield*this.livre();}
  *a_varre2(){const p=this.p,y=this.dentro(p.x,p.y).y,o=y>this.H.y+40?-88:88;this.punhos[0].varrer(y,1);yield*this.espera(0.55);this.punhos[1].varrer(this.dentro(this.H.x,y+o).y,1);yield*this.livre();}
  *a_tremor(){const B=CAVE.boss,L=this.V.live,n=this.ph>1?4:3,p=this.p;for(let i=0;i<n;i++){const ult=i===n-1;this.punhos.forEach(f=>f.bater(B.cx+f.s*74,B.cy+34,ult?0.85:0.62));if(ult)this.punhos[0].o.onda=250;yield*this.espera(ult?0.85:0.62);const q=this.dentro(p.x+(p.vx||0)*0.5,p.y+(p.vy||0)*0.5);if(L.safe(q.x,q.y))this.pedra(q.x,q.y);for(let k=0;k<this.ph;k++){const a=Math.random()*TAU,w=this.dentro(p.x+Math.cos(a)*90,p.y+Math.sin(a)*70);if(L.safe(w.x,w.y))this.pedra(w.x,w.y);}while(this.punhos.some(f=>f.m==='preso'))yield;}
    yield*this.cansa(COLOSSO.aberto[this.ph]*this.N.aberto);}
  pedra(x,y){this.V.live.rockFall(x,y,{src:this.core,dmg:13,dur:1.2});}
  // placas abertas: o cristal fica exposto
  *cansa(d){for(const f of this.punhos)f.solta();this.tired=d;this.eq=0;this.sfx('coOpen',null,1);const B=CAVE.boss;this.g.combat.fx.text(B.cx,B.cy-60,120,'PONTO FRACO',  '#ffd27a',16);if(!this.avisou){this.avisou=true;this.g.hud.toast('O cristal está exposto!','Ataque agora: o dano é muito maior.');}while(this.tired>0)this.tired-=yield;this.tired=0;this.sfx('coClose',null,1);this.g.camera.addTrauma(0.15);yield*this.espera(0.35);}
  *a_fragmentos(){const C=this.g.combat,viv=this.cria.filter(e=>e.combat.alive&&C.enemies.includes(e)).length,n=Math.min(3-viv,this.ph>2?2:3);this.ruge();yield*this.espera(0.5);for(let i=0;i<n;i++){const s=i%2?1:-1,q=this.dentro(this.H.x+s*(150+Math.random()*90),this.H.y+20+Math.random()*90);this.brasas.push({x:q.x,y:q.y,t:-0.9,d:0.1,so:true});yield*this.espera(0.18);setTimeout(()=>{},0);this.nasce=(this.nasce||[]);this.nasce.push({x:q.x,y:q.y,t:0.8});}yield*this.espera(1.1);}
  brota(q){const g=this.g,e=g.combat.spawnEnemy('cvFragmento',q.x,q.y,this.area());e._luta=true;e.leash=expand(this.area(),60);e.target=this.p;e.lastSeenT=g.combat.time;e.brain.set('c_perseguicao');this.cria.push(e);g.objects.burst(q.x,q.y,2,'pedra',9,14);this.fx('cBurstSmall',q.x,q.y,8);this.sfx('cvRock',q,0.9);}
  // raio do cristal: o traço no chão avisa por onde ele vai passar e deixa brasas
  traco(vert){const p=this.p,P=[],s=Math.random()<0.5?1:-1,c=this.dentro(p.x+(p.vx||0)*0.3,p.y+(p.vy||0)*0.3),fase=Math.random()*3;for(let i=0;i<=30;i++){const u=(i/30*2-1)*s,x=c.x+(vert?24*Math.sin(u*2.4+fase):u*215),y=c.y+(vert?u*165:26*Math.sin(u*2.4+fase));if(this.V.live.safe(x,y)&&y>CAVE.boss.cy+30)P.push([x,y]);}return P.length>5?{P,t:0,av:COLOSSO.aviso[this.ph],d:1.25,n:0}:null;}
  *a_raio(){const N=this.ph>2?2:1;this.sfx('coCharge',null,1);for(let i=0;i<N;i++){const T=this.traco(i===1);if(T){T.t=-i*0.5;this.caminhos.push(T);}}while(this.caminhos.length)yield;}
  // o chão abre: rachaduras acesas que viram fendas de magia
  *a_fissura(){const B=CAVE.boss,p=this.p,O={x:B.cx,y:B.cy+26},a0=Math.atan2(p.y-O.y,p.x-O.x);this.punhos.forEach(f=>f.bater(B.cx+f.s*74,B.cy+34,0.7));yield*this.espera(0.7);this.sfx('coCrack',null,1);for(const da of[0,-0.52,0.52]){let x=O.x+da*60,y=O.y,a=a0+da;const P=[[x,y]];for(let i=0;i<22;i++){const b=a+(Math.random()-0.5)*0.9;x+=Math.cos(b)*22;y+=Math.sin(b)*22;if(!this.V.live.safe(x,y)||y<O.y-6)break;P.push([x,y]);}if(P.length>3)this.fendas.push({P,t:0,av:1.25,d:4.2,s:Math.random()*9});}yield*this.espera(1.9);}
  // espiral do Caos: esferas que podem ser bloqueadas, refletidas ou desviadas
  *a_espiral(){const B=CAVE.boss,C=this.g.combat;this.sfx('coCharge',null,1);this.brilho=1.1;yield*this.espera(1.1);for(let w=0;w<4;w++){const n=12,off=(w%2)*0.5;for(let i=0;i<n;i++){const a=Math.PI*(0.05+0.9*(i+off)/(n-0.5));C.projectiles.fire(this.core,'cvOrbe',a);}this.sfx('coOrbs',null,1);this.g.camera.addTrauma(0.14);yield*this.espera(0.85);}yield*this.espera(0.6);}
  // ---- troca de fase
  *muda(ph){const g=this.g,B=CAVE.boss,V=this.V;this.trans=true;this.tired=0;this.eq=0;this.limpa();for(const f of this.punhos)f.solta();this.ph=ph;this.i=0;this.retomar=ph;this.p.combat.status.add('invulneravel',{dur:3.4,source:'apresentação'});V.live.look(B.cx,B.cy-112,3.2,COLOSSO.nomes[ph],ph===2?'A armadura racha. Ele não está mais brincando.':'A montanha inteira vem abaixo.');Music.sting('salao');
    this.sfx('coCrack',null,1);let t=0;while(t<1.1){t+=yield;this.ox=Math.sin(t*64)*2.4;if(Math.random()<0.4)g.objects.burst(B.cx+(Math.random()-0.5)*150,B.cy-8,60+Math.random()*130,'pedra',2,8);}this.ox=0;this.flash=1;XLIGHT.add({x:B.cx,y:B.cy-90,r:320,a:1,dur:0.8,col:'255,70,80'});VFX.embers(g.combat.fx,B.cx,B.cy-40,80,VFX_PAL.caos,V.live.cheap?16:40,{min:60,spd:220,up:190,grav:160,life:1.5});this.ruge();
    const n=norm(this.p.x-B.cx,this.p.y-B.cy);if(this.p.kv&&Math.hypot(this.p.x-B.cx,this.p.y-B.cy)<190){this.p.kv.x+=n.x*260;this.p.kv.y+=n.y*260;}g.objects.restoreRegion(this.area());this.faiscas(18);yield*this.espera(1.9);this.trans=false;this.run=this.mente();}
  *morre(){const g=this.g,B=CAVE.boss,V=this.V;this.fim=true;this.limpa();for(const f of this.punhos)f.solta();this.tired=9;this.p.combat.status.add('invulneravel',{dur:8,source:'vitória'});V.live.look(B.cx,B.cy-100,6.2,'','');document.body.classList.add('cena');this.sfx('coRoar',null,1);let t=0,k=0;
    while(t<2.6){t+=yield;this.ox=Math.sin(t*58)*(1+t);if((k+=0.016)>0.2){k=0;const x=B.cx+(Math.random()-0.5)*170,z=30+Math.random()*170;this.fx('cBurstSmall',x,B.cy,z);g.objects.burst(x,B.cy-4,z,'pedra',3,12);this.sfx('cvRock',B,0.7);g.camera.addTrauma(0.16);}this.brilho=t/2.6*1.6;}
    this.flash=1.4;this.sfx('coSlam',null,1);this.sfx('cvCrystal',null,1);g.camera.addTrauma(0.9);XLIGHT.add({x:B.cx,y:B.cy-110,r:460,a:1,dur:1.4,col:'255,190,180'});VFX.embers(g.combat.fx,B.cx,B.cy-30,100,VFX_PAL.absoluto,V.live.cheap?24:60,{min:70,spd:280,up:240,grav:150,life:2});Music.sting('triunfo');
    t=0;while(t<1.5){t+=yield;const u=Math.min(1,t/1.5);this.sink=u*u;this.ox=Math.sin(t*50)*3*(1-u);if(Math.random()<0.7){g.objects.burst(B.cx+(Math.random()-0.5)*220,B.cy,20+90*(1-u),'pedra',2,16);this.fx('slam',B.cx+(Math.random()-0.5)*200,B.cy,4);}}
    const novo=!V.s.venceu;V.s.venceu=true;V.save();this.acaba();this.rk=0;this.retomar=1;this.ruina();this.zera();yield*this.espera(0);if(novo){this.premio();const A=this.p.combat.attrs;A.hp=A.get('hpMax');A.en=A.get('enMax');if(typeof repAdd==='function')repAdd(g,30,'colosso');}
    setTimeout(()=>{V.live.endLook();if(V.foc)g.camera.setFocus(V.foc,0.9);g.hud.toast('O Colosso caiu',novo?'Você absorveu o coração dele: +30 de vida máxima e +30 de energia máxima.':'A caverna está em silêncio outra vez.');},1400);}
  // ---- passo da simulação
  update(dt){const g=this.g,p=this.p,B=CAVE.boss,C=g.combat;this.safeT-=dt;this.flash=Math.max(0,this.flash-dt*1.4);this.grito=Math.max(0,(this.grito||0)-dt*0.8);this.brilho=Math.max(0,(this.brilho||0)-dt*0.5);this.janela=Math.max(0,this.janela-dt*this.max*(this.open>0.5?0.13:0.05));
    // caiu: nada a fere no chão nem nos primeiros instantes de pé. Sem isso, uma sequência de punhos tirava a vida inteira sem chance de reação
    const cai=p.combat.status.list.get('derrubado');if(cai&&!this.caida)p.combat.status.add('invulneravel',{dur:cai.dur-cai.t+COLOSSO.folego,source:'fôlego'});this.caida=!!cai;
    const K=this.core,A=K.combat.attrs;K.hold();if(!C.enemies.includes(K)&&!this.fim)C.enemies.push(K);
    if(!this.trans&&!this.fim){if(A.hp<=0){this.run=this.morre();}else if(this.ph<3&&A.hp<=this.piso()+0.5)this.run=this.muda(this.ph+1);else if(this.eq>=100&&this.tired<=0){const S=this;S.run=(function*(){C.fx.text(B.cx,B.cy-60,140,'Desequilibrado!','#9fe2b8',14);S.ondas=[];S.caminhos=[];yield*S.cansa(4.2);S.run=S.mente();})();}}
    if(this.eq>0&&this.tired<=0)this.eq=Math.max(0,this.eq-dt*2.2);
    const R=this.run;if(R)R.next(dt);if(!this.on)return;
    this.open=damp(this.open,this.tired>0?1:0,9,dt);this.cara=damp(this.cara,clamp((p.x-B.cx)/220,-1,1),4,dt);for(const f of this.punhos)f.update(dt);
    if(this.nasce){for(const q of this.nasce)if((q.t-=dt)<=0)this.brota(q);this.nasce=this.nasce.filter(q=>q.t>0);}
    // ondas de choque: pular, voar ou esquivar
    for(const o of this.ondas){const r0=o.r;o.r+=(150+this.ph*18)*dt;if(!o.hit&&p.combat.alive&&(p.z||0)<9){const d=Math.hypot(p.x-o.x,(p.y-o.y)*1.25);if(d<o.r+5&&d>r0-9)o.hit=this.fere(10,{x:o.x,y:o.y,knock:150,label:'Onda de choque'});}}this.ondas=this.ondas.filter(o=>o.r<o.max);
    // raio
    this.raioV=null;for(const T of this.caminhos){T.t+=dt;if(T.t<T.av)continue;const u=(T.t-T.av)/T.d;if(u>=1){T.fim=true;continue;}if(!T.som){T.som=true;this.sfx('coBeam',null,1);}const k=u*(T.P.length-1),i=Math.floor(k),a=T.P[i],b=T.P[Math.min(T.P.length-1,i+1)],x=lerp(a[0],b[0],k-i),y=lerp(a[1],b[1],k-i);(this.raioV=this.raioV||[]).push([x,y]);g.camera.trauma=Math.max(g.camera.trauma,0.16);
      if(i>=T.n){T.n=i+1;this.brasas.push({x,y,t:0,d:this.ph>2?2.6:1.9});if(i%2===0)this.fx('cBurstSmall',x,y,3,{scale:0.7});}if((p.z||0)<26&&Math.hypot(p.x-x,(p.y-y)*1.2)<21)this.fere(22,{x,y,type:'energetico',knock:200,label:'Raio do cristal'});}this.caminhos=this.caminhos.filter(T=>!T.fim);
    for(const b of this.brasas){b.t+=dt;if(!b.so&&b.t<b.d-0.25&&(p.z||0)<5&&Math.hypot(p.x-b.x,(p.y-b.y)*1.25)<13)this.fere(9,{x:b.x,y:b.y,type:'energetico',stagger:0,pausa:0.5,label:'Brasas'});}this.brasas=this.brasas.filter(b=>b.t<b.d);
    for(const f of this.fendas){f.t+=dt;if(!f.abriu&&f.t>=f.av){f.abriu=true;this.sfx('coSlam',null,0.9);g.camera.addTrauma(0.4);for(let i=1;i<f.P.length;i+=3)this.fx('cBurstSmall',f.P[i][0],f.P[i][1],4);}if(f.abriu&&f.t<f.av+f.d-0.4&&(p.z||0)<5&&p.combat.alive){let d=1e9;for(let i=1;i<f.P.length;i++)d=Math.min(d,segDist(p.x,p.y,f.P[i-1],f.P[i]));if(d<11)this.fere(14,{x:p.x-(p.vx||1),y:p.y-(p.vy||1),type:'energetico',stagger:0.05,knock:70,pausa:0.6,label:'Fenda de magia'});}}this.fendas=this.fendas.filter(f=>f.t<f.av+f.d);
    // desespero: o teto não para de cair
    if(this.ph>2&&!this.trans&&!this.fim&&p.combat.alive&&(this.rocT-=dt)<=0){this.rocT=(1.5+Math.random()*1.1)*this.N.teto;const a=Math.random()*TAU,d=Math.random()<0.35?8:60+Math.random()*130,q=this.dentro(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*0.8);if(this.V.live.safe(q.x,q.y))this.pedra(q.x,q.y);}
    // o salão fica fechado durante a luta, e ninguém entra no corpo dele
    if(p.combat.alive){const out=p.y>CAVE.door.cy-14||!caveIn(p.x,p.y)||Math.abs(p.x-this.H.x)>CAVE.rooms.salao[2]+30;if(out){const q=caveW([CAVE.gate[0],CAVE.gate[1]-60]),f=g.world.findFree(q.x,q.y,p.radius+1);p.x=p.px=f.x;p.y=p.py=f.y;p.vx=p.vy=0;}if(p.y<B.cy+22&&Math.abs(p.x-B.cx)<132&&p.y>B.cy-90)p.y+=Math.min(6,B.cy+22-p.y);}
    this.quadro(dt);this.hud(dt);}
  // câmera da luta: do rosto dele até os pés dela, sem esconder ninguém atrás das barras
  quadro(dt){const C=this.g.camera,F=this.V.foc,Z=C.zoomMods.get('salao'),p=this.p,B=CAVE.boss,cel=Platform.cel,t=cel?44:48,b=cel?104:100;if(!F||!Z)return;const f=clamp((C.vh-t-b)/(p.y+22-(B.cy-232))/C.userZoom,(cel?0.66:0.85)/C.userZoom,cel?0.7:0.8);this.zf=damp(this.zf||Z.factor,f,2.6,dt);Z.factor=this.zf;const h=C.halfH();F.x=lerp(p.x,B.cx,0.35)+(cel?44/C.zoom:0);F.y=Math.max(B.cy-232-t/C.zoom+h,p.y+22+b/C.zoom-h);}
  hud(dt){const A=this.core&&this.core.combat.attrs;if(!A)return;const v=A.hp/this.max;this.fant=v<this.fant?Math.max(v,this.fant-dt*0.22):v;const Q=this.q,w=(e,k,n)=>{n=Math.round(n*1000)/10;if(this['_'+k]!==n){this['_'+k]=n;e.style.width=n+'%';}};w(Q.v,'v',v);w(Q.f,'f',this.fant);w(Q.e,'e',this.tired>0?1:this.eq/100);const s=this.tired>0?'Ponto fraco exposto':COLOSSO.nomes[this.ph];if(s!==this._s){this._s=s;Q.nome.textContent='Colosso de Pedra';Q.fase.textContent=s;this.el.classList.toggle('aberto',this.tired>0);}}
  // ---- desenho: corpo em peças
  drawBody(c,t){const B=CAVE.boss,rk=this.rk,br=Math.sin(t*(this.tired>0?3.4:1.5)),S=caveSpr.corpo(),h=Math.hypot(this.ox,0);c.save();if(this.sink>0){c.beginPath();c.rect(B.cx-180,B.cy-330,360,340);c.clip();}c.translate(B.cx+this.ox,B.cy+this.sink*190);c.scale(1-0.003*br,(1+0.055*rk)*(1+0.008*br)*(1-this.tired/40*0.3));c.drawImage(S.canvas,-145,-250,S.w,S.h);
    const ad=()=>{c.globalCompositeOperation='lighter';},nm=()=>{c.globalCompositeOperation='source-over';c.globalAlpha=1;};
    // rachaduras da armadura em cada fase
    if(this.ph>1){ad();const q=0.6+0.4*Math.sin(t*(this.ph>2?7:3.4)),L=COLOSSUS_CRACKS;for(let i=0;i<(this.ph>2?L.length:6);i++){const P=L[i];c.beginPath();P.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=this.ph>2?`rgba(255,90,50,${0.4*q})`:`rgba(255,40,64,${0.4*q})`;c.lineWidth=6;c.stroke();c.strokeStyle=this.ph>2?`rgba(255,226,170,${0.75+0.25*q})`:`rgba(255,150,150,${0.65+0.3*q})`;c.lineWidth=1.5;c.stroke();}nm();}
    // cristal e placas
    const o=this.open,puls=0.5+0.5*Math.sin(t*(o>0.3?9:2.2)),bl=this.brilho||0;if(o>0.05||bl>0){ad();VFX.glow(c,0,-122,46+60*o+70*bl,'255,50,70',(0.3+0.5*puls)*Math.max(o,bl));VFX.glow(c,0,-122,20+22*o+26*bl,'255,220,200',(0.35+0.5*puls)*Math.max(o,bl));if(o>0.5){c.strokeStyle=`rgba(255,214,122,${0.5+0.5*puls})`;c.lineWidth=1.6;c.beginPath();c.arc(0,-122,34+5*puls,0,TAU);c.stroke();}nm();}
    for(const s of[-1,1]){const P=caveSpr.placa(s);c.save();c.translate(s*(o*24-1),-89+o*5);c.rotate(s*o*0.42);c.drawImage(P.canvas,s<0?-30:-4,-74,P.w,P.h);c.restore();}
    // cabeça: olha para ela, pende quando cansa e se ergue no rugido
    const H=caveSpr.cabeca(),hx=this.cara*6,hy=-9*rk+15*o-7*(this.grito||0)+br*0.8;c.save();c.translate(hx,hy);c.drawImage(H.canvas,-44,-244,H.w,H.h);if(this.grito>0.05){c.fillStyle='#1a0408';ell(c,0,-162,11,2+8*this.grito);c.fill();ad();VFX.glow(c,0,-160,24,'255,70,60',0.7*this.grito);nm();}
    const e=clamp(this.olho*(1-0.65*o),0,1);if(e>0.02){ad();for(const s of[-1,1]){const x=s*14,y=-184;VFX.glow(c,x,y,20+8*(this.ph-1),this.ph>2?'255,120,60':'255,40,50',0.75*e);c.globalAlpha=e;c.fillStyle=this.ph>2?'#fff3d8':'#ffe2d6';c.beginPath();c.moveTo(x-s*7,y+1.5);c.lineTo(x+s*7,y-5);c.lineTo(x+s*6,y+1.5*e);c.lineTo(x-s*5,y+5*e);c.closePath();c.fill();}nm();}c.restore();
    const fl=Math.max(this.flash*0.8,this.core?this.core.combat.flash*(o>0.5?0.4:0.12):0);if(fl>0.02){ad();VFX.glow(c,0,-110,150,'255,210,200',Math.min(1,fl));nm();}c.restore();}
  // ---- desenho no chão: avisos, ondas, brasas e fendas
  floor(c,t){c.save();c.lineCap='round';c.lineJoin='round';const av=(x,y,r,u)=>{c.fillStyle=`rgba(255,58,44,${0.10+0.16*u})`;ell(c,x,y,r,r*0.8);c.fill();c.fillStyle=`rgba(255,120,70,${0.16+0.2*u})`;ell(c,x,y,r*u,r*0.8*u);c.fill();c.strokeStyle=`rgba(255,196,150,${0.6+0.4*Math.sin(t*18)*u})`;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r,r*0.8,0,0,TAU);c.stroke();};
    for(const f of this.punhos){const u=clamp(f.t/(f.dur||1),0,1);if(f.m==='mira')av(f.tx,f.ty,f.o.tremor?34:48,u);if(f.m==='arma'||f.m==='varre'){const x0=Math.min(f.tx,f.fx),x1=Math.max(f.tx,f.fx),k=f.m==='varre'?1:u;c.fillStyle=`rgba(255,58,44,${0.10+0.2*k})`;rrect(c,x0-20,f.ty-34,x1-x0+40,66,20);c.fill();c.strokeStyle=`rgba(255,196,150,${0.55+0.4*Math.sin(t*18)*k})`;c.lineWidth=2;c.stroke();if(f.m==='arma'){c.strokeStyle='rgba(255,214,170,.75)';c.lineWidth=3;const d=-f.s,w=x1-x0;for(let i=0;i<5;i++){const a=fract(i/5+t*0.7),X=f.tx+d*a*w;c.globalAlpha=Math.sin(a*Math.PI)*k;c.beginPath();c.moveTo(X-d*9,f.ty-13);c.lineTo(X+d*4,f.ty);c.lineTo(X-d*9,f.ty+13);c.stroke();}c.globalAlpha=1;}}}
    for(const T of this.caminhos){const u=clamp(T.t/T.av,0,1),n=T.t<T.av?Math.ceil(u*T.P.length):T.P.length;if(T.t<0||n<2)continue;c.beginPath();for(let i=T.t<T.av?0:Math.max(0,T.n-1);i<n;i++)c.lineTo(T.P[i][0],T.P[i][1]);c.strokeStyle=`rgba(255,58,60,${0.16+0.14*u})`;c.lineWidth=34;c.stroke();c.strokeStyle=`rgba(255,200,170,${0.55+0.4*Math.sin(t*18)})`;c.lineWidth=1.8;c.setLineDash([7,6]);c.stroke();c.setLineDash([]);}
    for(const f of this.fendas){const u=clamp(f.t/f.av,0,1),o=f.abriu?Math.min(1,(f.t-f.av)/0.15,(f.av+f.d-f.t)/0.45):0,L=()=>{c.beginPath();f.P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));};const n=Math.max(2,Math.ceil(u*f.P.length));if(!f.abriu){c.beginPath();for(let i=0;i<n;i++)c.lineTo(f.P[i][0],f.P[i][1]);c.strokeStyle=`rgba(255,60,50,${0.14+0.16*u})`;c.lineWidth=20;c.stroke();c.strokeStyle=`rgba(255,190,140,${0.6+0.4*Math.sin(t*18)})`;c.lineWidth=1.8;c.stroke();}else{L();c.strokeStyle='#050207';c.lineWidth=23*o;c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(200,24,40,.75)';c.lineWidth=15*o;c.stroke();c.strokeStyle=`rgba(255,130,70,${0.7+0.2*Math.sin(t*9+f.s)})`;c.lineWidth=7*o;c.stroke();c.strokeStyle='rgba(255,236,190,.85)';c.lineWidth=2.2*o;c.stroke();c.globalCompositeOperation='source-over';}}
    c.globalCompositeOperation='lighter';for(const b of this.brasas){if(b.so){const k=clamp((b.t+0.9)/0.9,0,1);VFX.glow(c,b.x,b.y,34*k,'255,60,70',0.8);continue;}const k=Math.min(1,(b.d-b.t)/0.6);VFX.glow(c,b.x,b.y,19,'255,70,50',0.5*k);VFX.glow(c,b.x,b.y,7,'255,220,170',0.7*k*(0.7+0.3*Math.sin(t*14+b.x)));}
    for(const o of this.ondas){const k=1-o.r/o.max;for(const[w,a,q]of[[13,0.28,'255,90,70'],[3.5,0.95,'255,222,190']]){c.strokeStyle=`rgba(${q},${a*Math.min(1,k*2.4)})`;c.lineWidth=w;c.beginPath();c.ellipse(o.x,o.y,o.r,o.r*0.8,0,0,TAU);c.stroke();}}c.restore();}
  // ---- por cima: laço mágico dos punhos e o raio
  over(c,t){const B=CAVE.boss;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';if(this.rk>0.5)for(const f of this.punhos){if(f.m==='casa')continue;const x0=B.cx+f.s*98,y0=B.cy-92,x1=f.x,y1=f.y-f.z-58,d=Math.hypot(x1-x0,y1-y0);if(d<14)continue;const n=this.V.live.cheap?5:9,nx=-(y1-y0)/d,ny=(x1-x0)/d;for(const[w,col]of[[7,'rgba(255,40,64,.28)'],[1.9,'rgba(255,190,180,.9)']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=n;i++){const u=i/n,j=Math.sin(u*Math.PI)*(Math.sin(t*17+i*2.3+f.s)*7),sg=Math.sin(u*Math.PI)*Math.min(38,d*0.16);c.lineTo(lerp(x0,x1,u)+nx*j,lerp(y0,y1,u)+ny*j+sg);}c.stroke();}VFX.glow(c,x0,y0,22,'255,60,80',0.7);VFX.glow(c,x1,y1,22,'255,60,80',0.7);}
    if(this.raioV)for(const[x,y]of this.raioV){const x0=B.cx+this.ox,y0=B.cy-128;for(const[w,col]of[[22,'rgba(255,30,50,.22)'],[10,'rgba(255,80,80,.55)'],[3.4,'rgba(255,244,230,.95)']]){c.strokeStyle=col;c.lineWidth=w*(0.9+0.16*Math.sin(t*50));c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y);c.stroke();}VFX.glow(c,x0,y0,44,'255,80,80',0.9);VFX.glow(c,x,y,40,'255,120,80',0.95);VFX.glow(c,x,y,16,'255,250,230',1);}c.restore();}
  luz(hole){const B=CAVE.boss;hole(this.H.x,this.H.y+10,430,0.4);hole(B.cx,B.cy-100,210,0.5+0.3*this.open);for(const f of this.punhos)if(f.m!=='casa')hole(f.x,f.y-f.z-30,80,0.5);if(this.raioV)for(const[x,y]of this.raioV)hole(x,y,120,0.8);for(const f of this.fendas)if(f.abriu)for(let i=1;i<f.P.length;i+=3)hole(f.P[i][0],f.P[i][1],58,0.5);let n=0;for(const b of this.brasas)if(n++%3===0)hole(b.x,b.y,44,0.4);}
}
function segDist(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u);}
const COLOSSUS_CRACKS=(()=>{const r=new RNG(777),L=[];for(const[x,y,n,a]of[[-58,-150,6,0.9],[56,-146,6,2.2],[-30,-88,5,1.4],[34,-84,5,1.7],[-96,-170,5,1.2],[98,-168,5,1.9],[-40,-50,5,1.2],[44,-46,5,1.9],[-70,-120,6,1.3],[72,-112,6,1.8],[-12,-176,4,2.6],[18,-174,4,0.6],[-104,-130,4,1.5],[108,-128,4,1.6]]){const P=[[x,y]];let X=x,Y=y;for(let i=0;i<n;i++){const b=a+r.range(-0.9,0.9);X+=Math.cos(b)*r.range(6,12);Y+=Math.sin(b)*r.range(6,12);P.push([X,Y]);}L.push(P);}return L;})();

// 8ZK.4 Ligação com a caverna
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(this.cave&&!this.cave.luta)this.cave.luta=new ColossusFight(this.cave);return r;};
 const QA=QuestSystem.prototype.apply;QuestSystem.prototype.apply=function(){QA.call(this);const V=this.g.cave;if(V&&V.luta)V.luta.premio();};
 const U=CaveSystem.prototype.update;CaveSystem.prototype.update=function(dt){const r=U.call(this,dt);if(this.inside&&this.luta&&this.luta.on)this.luta.update(dt);return r;};
 const RS=CaveSystem.prototype.respawn;CaveSystem.prototype.respawn=function(){if(this.luta)this.luta.desiste();return RS.call(this);};
 const DP=CaveSystem.prototype.depart;CaveSystem.prototype.depart=function(){if(this.luta)this.luta.desiste();return DP.call(this);};
 const SH=CaveSystem.prototype.show;CaveSystem.prototype.show=function(){SH.call(this);const L=this.luta;if(L&&this.s.porta){const s=L.on?'Derrote o colosso':this.s.venceu?'O colosso foi vencido':'O salão do colosso está aberto';if(s!==this._s2){this._s2=s;this.el.children[1].textContent=s;}}};
 const FL=CaveLive.prototype.floor;CaveLive.prototype.floor=function(c,t){FL.call(this,c,t);const L=this.V.luta;if(L&&L.on)L.floor(c,t);};
 const OV=CaveLive.prototype.over;CaveLive.prototype.over=function(c,t){const L=this.V.luta;if(L&&L.on)L.over(c,t);OV.call(this,c,t);};
 // durante a luta o F não é usado para inspecionar; fora dela, perto do colosso, F desperta
 const UI=Game.prototype.updateInteraction;Game.prototype.updateInteraction=function(dt){const V=this.cave;if(V&&V.inside&&V.luta&&!V.luta.on&&this.state==='playing'&&!this.player.carrying&&distToCollider(CAVE.boss.collider,this.player.x,this.player.y)<95)this.inspectTarget=CAVE.boss;return UI.call(this,dt);};
 // golpes no corpo de pedra (braços, pernas) valem para o colosso
 const TA=DamageSystem.prototype.toActor;DamageSystem.prototype.toActor=function(t,h){const L=t&&t.L;if(!(L instanceof ColossusFight))return TA.call(this,t,h);if(!L.vulneravel())return null;const a0=t.combat.attrs.hp,m=L.mult(),am=h.amount*(h.intensity??1);h=Object.assign({},h,{amount:am*m,intensity:1,knock:0,down:false,stagger:0,status:null});L._hit=true;let r;try{r=TA.call(this,t,h);}finally{L._hit=false;}if(r&&!r.immune){L.abala((a0-t.combat.attrs.hp)*0.55*(L.tired>0?0:1)*1500/L.max+am*0.06);if(L.tired>0&&h.source===this.g.player)L.sangra(a0-t.combat.attrs.hp);}return r;};
 const TO=DamageSystem.prototype.toObject;DamageSystem.prototype.toObject=function(t,h){const L=t===CAVE.boss&&this.g.cave&&this.g.cave.luta;if(L&&L.on&&L.core)return h.source===L.core?null:this.toActor(L.core,h);return TO.call(this,t,h);};
 // o que não faz sentido num ser desse tamanho vira perda de equilíbrio, com aviso
 const nao=(m,t)=>{if(!t||!t._big)return false;t.L.abala(20);m.note('O colosso é grande demais para isso, mas perdeu o equilíbrio');m.g.combat.fx.text(t.x,t.y-40,110,'resistiu','#e9d8ff',11);return true;};
 for(const k of['possessStart','banish']){const f=DimManager.prototype[k];if(f)DimManager.prototype[k]=function(t,...a){if(nao(this.M,t))return null;return f.call(this,t,...a);};}
}
