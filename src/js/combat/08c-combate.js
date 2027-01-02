/* ---------- 8C. COMBATE BÁSICO (ETAPA 07) ----------
   Atributos universais · dano centralizado · estados temporários · projéteis · defesa e esquiva
   inimigos de teste (reaproveitam a IA da etapa 06) · reações dos civis · efeitos visuais e sonoros
   Os ataques desta etapa são provisórios: validam a arquitetura e não representam poderes de Wanda ou Jean. */
const norm=(x,y)=>{const l=Math.hypot(x,y)||1;return{x:x/l,y:y/l};};

// 8C.1 Atributos universais (jogador, NPCs e inimigos). impl:false = preparado para etapas futuras
const ATTRIBUTES={
  hpMax:{label:'Vida máxima',impl:true},enMax:{label:'Energia máxima',impl:true},hpRegen:{label:'Regeneração de vida',impl:true},enRegen:{label:'Regeneração de energia',impl:true},
  resFisica:{label:'Resistência física',impl:true},resMental:{label:'Resistência mental',impl:false},resMagica:{label:'Resistência mágica',impl:true},
  resPsiquica:{label:'Resistência psíquica',impl:false},resCosmica:{label:'Resistência cósmica',impl:true},
  forca:{label:'Força',impl:true},velocidade:{label:'Velocidade',impl:true},defesa:{label:'Defesa',impl:true},concentracao:{label:'Concentração',impl:true},precisao:{label:'Precisão',impl:true},
};
// Modificadores: {id, key, add, mul, dur (s; Infinity = permanente), source}. setBase altera o valor permanentemente.
class Attributes{
  constructor(base){this.base=Object.assign({hpMax:100,enMax:100,hpRegen:0,enRegen:0,resFisica:0,resMental:0,resMagica:0,resPsiquica:0,resCosmica:0,forca:1,velocidade:1,defesa:0,concentracao:0.3,precisao:0.8},base);
    this.mods=[];this._c={};this.hp=this.get('hpMax');this.en=this.get('enMax');}
  addMod(m){this.removeMod(m.id);const o=Object.assign({add:0,mul:1,dur:Infinity,t:0},m);this.mods.push(o);this._c={};return o;}
  removeMod(id){const n=this.mods.length;this.mods=this.mods.filter(m=>m.id!==id);if(n!==this.mods.length)this._c={};}
  setBase(k,v){this.base[k]=v;this._c={};}
  get(k){if(k in this._c)return this._c[k];let v=this.base[k]??0,mul=1;for(const m of this.mods)if(m.key===k){v+=m.add;mul*=m.mul;}v*=mul;if(k.startsWith('res'))v=clamp(v,-1,0.95);return this._c[k]=v;}
  update(dt){let ch=false;for(let i=this.mods.length-1;i>=0;i--){const m=this.mods[i];if(m.dur===Infinity)continue;m.t+=dt;if(m.t>=m.dur){this.mods.splice(i,1);ch=true;}}if(ch)this._c={};
    this.hp=Math.min(this.hp,this.get('hpMax'));this.en=Math.min(this.en,this.get('enMax'));}
}

// 8C.2 Categorias de dano: resistências que cada uma usa e multiplicador sobre objetos. impl:false = preparada
const DAMAGE_TYPES={
  fisico:{label:'Físico',res:{resFisica:1},obj:1,impl:true},impacto:{label:'Impacto',res:{resFisica:1},obj:1.25,impl:true},
  energetico:{label:'Energético',res:{resMagica:0.5,resCosmica:0.5},obj:0.9,impl:true},
  magico:{label:'Mágico',res:{resMagica:1},obj:1,impl:false},psiquico:{label:'Psíquico',res:{resPsiquica:1},obj:0,impl:false},mental:{label:'Mental',res:{resMental:1},obj:0,impl:false},
  termico:{label:'Térmico',res:{resFisica:0.5,resMagica:0.5},obj:1,impl:false},cosmico:{label:'Cósmico',res:{resCosmica:1},obj:1,impl:false},
  molecular:{label:'Molecular',res:{resCosmica:0.5,resFisica:0.5},obj:1.5,impl:false},realidade:{label:'Direto à realidade',res:{},obj:1,impl:false},
};
// Suscetibilidade dos materiais da etapa 05 a golpes e disparos (multiplica o dano sobre a integridade)
const MAT_VULN={vidro:1.6,ceramica:1.5,papel:1.3,plastico:1,madeira:0.85,vegetacao:0.55,tecido:1,borracha:0.4,alvenaria:0.5,concreto:0.3,entulho:0.35,pedra:0.3,metal:0.25,ferrugem:0.45,organico:1,agua:0};

// 8C.3 Estados temporários: duração, intensidade, origem e regras de cancelamento. impl:false = preparado
const STATUS_DEFS={
  atordoado:{label:'Atordoado',icon:'✶',color:'#ffd27a',blocks:{move:true,act:true,defend:true,dodge:true},stack:'max',cancelOn:['derrotado']},
  derrubado:{label:'Derrubado',icon:'▼',color:'#ff9a5a',blocks:{move:true,act:true,defend:true,dodge:true},stack:'max',down:true,cancelOn:['derrotado']},
  imobilizado:{label:'Imobilizado',icon:'⛓',color:'#8fb8ff',blocks:{move:true,dodge:true},stack:'max',cancelOn:['derrotado','golpeForte']},
  vulneravel:{label:'Vulnerável',icon:'⚠',color:'#ff6b84',dmgTakenMul:1.35,stack:'refresh',cancelOn:['derrotado']},
  protegido:{label:'Protegido',icon:'◈',color:'#9fe2b8',stack:'refresh',cancelOn:['derrotado','quebraDeGuarda']},
  invulneravel:{label:'Invulnerável',icon:'✧',color:'#e9d8ff',dmgTakenMul:0,stack:'max',cancelOn:[]},
  derrotado:{label:'Derrotado',icon:'✖',color:'#ff5a76',blocks:{move:true,act:true,defend:true,dodge:true},down:true,stack:'max',cancelOn:[]},
  controleMental:{label:'Controle mental',impl:false},sono:{label:'Sono',impl:false},possessao:{label:'Possessão',impl:false},levitacao:{label:'Levitação',impl:false},
  paralisiaTemporal:{label:'Paralisia temporal',impl:false},queimadura:{label:'Queimadura',impl:false},supressao:{label:'Supressão de poderes',impl:false},
};
class StatusSet{
  constructor(owner){this.o=owner;this.list=new Map();}
  add(key,{dur=1,intensity=1,source=null}={}){const D=STATUS_DEFS[key];if(!D||D.impl===false)return null;if(key!=='derrotado'&&this.list.has('derrotado'))return null;
    const cur=this.list.get(key);
    if(cur){if(D.stack==='max'){cur.dur=Math.max(cur.dur-cur.t,dur);cur.t=0;cur.intensity=Math.max(cur.intensity,intensity);}else{cur.dur=dur;cur.t=0;cur.intensity=intensity;}cur.source=source;return cur;}
    const s={key,dur,t:0,intensity,source};this.list.set(key,s);this.o.onStatus(key,true,s);return s;}
  remove(key){const s=this.list.get(key);if(!s)return;this.list.delete(key);this.o.onStatus(key,false,s);}
  has(k){return this.list.has(k);}
  signal(ev){for(const k of[...this.list.keys()]){const D=STATUS_DEFS[k];if(D.cancelOn&&D.cancelOn.includes(ev))this.remove(k);}}
  blocks(flag){for(const k of this.list.keys()){const b=STATUS_DEFS[k].blocks;if(b&&b[flag])return true;}return false;}
  isDown(){for(const k of this.list.keys())if(STATUS_DEFS[k].down)return true;return false;}
  update(dt){for(const[k,s]of[...this.list]){if(s.dur===Infinity)continue;s.t+=dt;if(s.t>=s.dur)this.remove(k);}}
  clear(){for(const k of[...this.list.keys()])this.remove(k);}
}

// 8C.4 Perfis e ações provisórias de teste
const PLAYER_PROFILE={team:'jogador',attrs:{hpMax:100,enMax:100,hpRegen:1.5,enRegen:16,resFisica:0.05,forca:1,velocidade:1,defesa:0,concentracao:0.3,precisao:0.9}};
const CIVIL_PROFILE={team:'civil',lethalGuard:true,attrs:{hpMax:100,enMax:50,hpRegen:5,concentracao:0.1}};
const PLAYER_MELEE=[
  {name:'Golpe de teste 1',combo:1,anim:1,windup:0.07,active:0.09,recover:0.17,cd:0.02,range:21,arc:1.9,damage:8,dtype:'fisico',knock:130,objForce:1800,stagger:0.22,lunge:70,moveMul:0.8},
  {name:'Golpe de teste 2',combo:2,anim:2,windup:0.07,active:0.09,recover:0.17,cd:0.02,range:21,arc:1.9,damage:9,dtype:'fisico',knock:140,objForce:1900,stagger:0.24,lunge:70,moveMul:0.8},
  {name:'Golpe de teste 3 (impacto)',combo:3,anim:3,windup:0.13,active:0.1,recover:0.3,cd:0.35,range:24,arc:1.5,damage:15,dtype:'impacto',knock:330,objForce:4200,stagger:0.45,down:true,finisher:true,lunge:130,moveMul:0.6},
];
const PLAYER_CAST={name:'Projétil energético de teste',windup:0.07,recover:0.14,cd:0.3,cost:9};
const DODGE={name:'Esquiva',dur:0.3,iframes:0.22,speed:330,decay:5.5,cd:0.65,cost:20};
const ENEMY_DODGE={name:'Esquiva lateral',dur:0.3,iframes:0.18,speed:250,decay:6,cd:1.2,cost:0};
const DEFENSE={blockMul:0.28,arc:1.15,costBase:6,costPerDmg:0.35,drain:3,knockMul:0.35};

// 8C.5 Projéteis: propriedades configuráveis. Comportamentos além de 'linear' estão preparados para etapas futuras
const PROJECTILE_BEHAVIORS={linear:{label:'Linear',impl:true},guiado:{label:'Guiado',impl:false},rajada:{label:'Rajada contínua',impl:false},explosao:{label:'Explosão',impl:false},onda:{label:'Onda de energia',impl:false},area:{label:'Ataque de área',impl:false}};
const PROJECTILE_TYPES={
  energia:{label:'Projétil energético de teste',behavior:'linear',speed:430,range:340,life:1.2,radius:2.6,hitRadius:4.2,z:12,damage:12,dtype:'energetico',force:150,objForce:1500,stagger:0.16,pierce:0,maxHits:1,energy:'teste',
    col:'205,160,255',core:'#ffffff',fx:{muzzle:'muzzle',hit:'hitEnergy'},sound:'shoot',hitSound:'hitEnergy'},
  hostil:{label:'Disparo hostil',behavior:'linear',speed:250,range:330,life:1.6,radius:2.6,hitRadius:4,z:13,damage:8,dtype:'energetico',force:130,objForce:1100,stagger:0.18,pierce:0,maxHits:1,energy:'hostil',
    col:'255,110,80',core:'#fff1e0',fx:{muzzle:'muzzleHostile',hit:'hitHostile'},sound:'shootEnemy',hitSound:'hitEnergy',falloff:{near:200,far:330,min:0.6}},
  contencao:{label:'Projétil de contenção',behavior:'linear',speed:215,range:300,life:1.6,radius:3.2,hitRadius:4.6,z:12,damage:4,dtype:'impacto',force:60,objForce:600,stagger:0,pierce:0,maxHits:1,energy:'contenção',
    col:'120,170,255',core:'#e8f4ff',fx:{muzzle:'muzzleBind',hit:'hitBind'},sound:'shootBind',hitSound:'hit',status:[{key:'imobilizado',dur:1.2}]},
};

// 8C.6 Efeitos visuais reutilizáveis: partículas, anéis de choque, luzes temporárias e textos (configuráveis por predefinição)
const FX_PRESETS={
  muzzle:{n:5,spd:[30,110],up:[0,40],life:[0.1,0.22],size:[0.8,1.8],cols:['255,255,255','234,214,255','195,155,255'],glow:true,drag:6,grav:0,ring:{r:7,life:0.16,col:'200,160,255',w:1.2},light:{r:26,life:0.12,col:'200,150,255',a:0.45}},
  muzzleHostile:{n:4,spd:[30,90],up:[0,30],life:[0.1,0.2],size:[0.8,1.6],cols:['255,241,224','255,160,120'],glow:true,drag:6,grav:0,light:{r:22,life:0.12,col:'255,120,80',a:0.4}},
  muzzleBind:{n:4,spd:[20,70],up:[0,30],life:[0.12,0.24],size:[0.8,1.8],cols:['232,244,255','150,195,255'],glow:true,drag:5,grav:0,light:{r:22,life:0.12,col:'130,180,255',a:0.4}},
  hitEnergy:{n:10,spd:[40,150],up:[10,80],life:[0.15,0.35],size:[0.8,2],cols:['255,255,255','226,200,255','176,124,255'],glow:true,drag:5,grav:200,ring:{r:13,life:0.22,col:'210,170,255',w:1.6},light:{r:34,life:0.16,col:'190,140,255',a:0.55}},
  hitHostile:{n:8,spd:[40,140],up:[10,70],life:[0.15,0.3],size:[0.8,1.8],cols:['255,241,224','255,176,138','255,90,90'],glow:true,drag:5,grav:200,ring:{r:11,life:0.2,col:'255,120,90',w:1.4},light:{r:30,life:0.14,col:'255,110,80',a:0.5}},
  hitBind:{n:8,spd:[30,100],up:[5,50],life:[0.2,0.4],size:[0.8,1.8],cols:['232,244,255','158,200,255','90,140,255'],glow:true,drag:5,grav:120,ring:{r:12,life:0.3,col:'140,190,255',w:1.6},light:{r:30,life:0.16,col:'130,180,255',a:0.5}},
  hitPhysical:{n:7,spd:[50,160],up:[20,90],life:[0.12,0.3],size:[0.7,1.6],cols:['255,248,224','255,210,122','255,255,255'],glow:false,drag:4,grav:300,ring:{r:9,life:0.15,col:'255,240,210',w:1.4}},
  spark:{n:6,spd:[50,150],up:[20,100],life:[0.15,0.35],size:[0.6,1.3],cols:['255,255,255','255,210,122','201,196,184'],glow:false,drag:3,grav:420},
  block:{n:9,spd:[60,170],up:[10,60],life:[0.15,0.3],size:[0.7,1.5],cols:['230,255,244','159,226,184','255,255,255'],glow:true,drag:5,grav:150,ring:{r:12,life:0.2,col:'160,240,200',w:2},light:{r:30,life:0.14,col:'150,240,200',a:0.5}},
  guardBreak:{n:14,spd:[60,190],up:[20,90],life:[0.2,0.4],size:[0.8,1.8],cols:['255,255,255','255,214,122','159,226,184'],glow:true,drag:4,grav:250,ring:{r:18,life:0.3,col:'255,214,122',w:2.2}},
  dust:{n:7,spd:[15,50],up:[5,25],life:[0.35,0.7],size:[1.6,3.2],cols:['190,180,165','165,155,145'],alpha:0.5,glow:false,drag:3,grav:-10,grow:3},
  slam:{n:16,spd:[30,110],up:[5,40],life:[0.4,0.8],size:[1.8,3.6],cols:['190,180,165','165,155,145'],alpha:0.55,glow:false,drag:3,grav:-6,grow:4,ring:{r:32,life:0.35,col:'255,225,190',w:2.4}},
  defeat:{n:12,spd:[20,70],up:[5,30],life:[0.5,0.9],size:[1.8,3.4],cols:['190,180,165','165,155,145'],alpha:0.5,glow:false,drag:3,grav:-8,grow:3,ring:{r:20,life:0.4,col:'255,255,255',w:1.4}},
  fizzle:{n:4,spd:[10,40],up:[0,20],life:[0.12,0.25],size:[0.6,1.4],cols:['255,255,255'],glow:true,drag:6,grav:0},
};
const GLOW_CACHE=new Map();
function glowSprite(col){let s=GLOW_CACHE.get(col);if(s)return s;const cv=makeCanvas(64,64),c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,`rgba(${col},1)`);g.addColorStop(0.35,`rgba(${col},.42)`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,64,64);GLOW_CACHE.set(col,cv);return cv;}
class FxSystem{
  constructor(){this.parts=[];this.rings=[];this.lights=[];this.texts=[];this.max=420;this.rng=new RNG(31);}
  burst(name,x,y,z,o={}){const P=FX_PRESETS[name];if(!P)return;const r=this.rng,k=o.scale||1,n=Math.round(P.n*k);
    for(let i=0;i<n;i++){if(this.parts.length>=this.max)this.parts.shift();const a=o.dir!=null?o.dir+(r.next()-0.5)*1.6:r.next()*TAU,s=r.range(P.spd[0],P.spd[1]);
      this.parts.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.75,vz:r.range(P.up[0],P.up[1]),age:0,dur:r.range(P.life[0],P.life[1]),size:r.range(P.size[0],P.size[1])*k,col:r.pick(P.cols),glow:P.glow,alpha:P.alpha??1,drag:P.drag||0,grav:P.grav??PHYS.gravity,grow:P.grow||0});}
    if(P.ring)this.rings.push({x,y,z,r:P.ring.r*k,age:0,dur:P.ring.life,col:P.ring.col,w:P.ring.w});
    if(P.light)this.lights.push({x,y,z,r:P.light.r*k,age:0,dur:P.light.life,col:P.light.col,a:P.light.a});}
  text(x,y,z,txt,col,size=11,dur=0.85){if(this.texts.length>40)this.texts.shift();this.texts.push({x:x+(this.rng.next()-0.5)*8,y,z,txt,col,size,age:0,dur});}
  update(dt){for(let i=this.parts.length-1;i>=0;i--){const p=this.parts[i];p.age+=dt;if(p.age>=p.dur){this.parts.splice(i,1);continue;}const k=Math.exp(-p.drag*dt);p.vx*=k;p.vy*=k;p.vz-=p.grav*dt;
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<0){p.z=0;p.vz*=-0.3;p.vx*=0.6;p.vy*=0.6;}p.size+=p.grow*dt;}
    for(const arr of[this.rings,this.lights,this.texts])for(let i=arr.length-1;i>=0;i--){arr[i].age+=dt;if(arr[i].age>=arr[i].dur)arr.splice(i,1);}}
  draw(c,v){const vv=expand(v,40);
    for(const r of this.rings){if(!inRect(vv,r.x,r.y))continue;const u=r.age/r.dur,rad=r.r*(0.25+0.75*smooth01(u));c.strokeStyle=`rgba(${r.col},${(1-u)*0.8})`;c.lineWidth=r.w*(1-u*0.6);ell(c,r.x,r.y-r.z,rad,rad*0.6);c.stroke();}
    for(const p of this.parts){if(p.glow||!inRect(vv,p.x,p.y))continue;const a=p.alpha*(1-p.age/p.dur);c.fillStyle=`rgba(${p.col},${a})`;c.fillRect(p.x-p.size/2,p.y-p.z-p.size/2,p.size,p.size);}
    c.save();c.globalCompositeOperation='lighter';
    for(const l of this.lights){if(!inRect(vv,l.x,l.y))continue;const u=1-l.age/l.dur;c.globalAlpha=l.a*u;c.drawImage(glowSprite(l.col),l.x-l.r,l.y-l.z-l.r*0.8,l.r*2,l.r*1.6);}
    for(const p of this.parts){if(!p.glow||!inRect(vv,p.x,p.y))continue;const u=1-p.age/p.dur,s=p.size*3;c.globalAlpha=u;c.drawImage(glowSprite(p.col),p.x-s,p.y-p.z-s,s*2,s*2);}
    c.restore();}
  drawTexts(c,cam){c.textAlign='center';c.textBaseline='middle';for(const t of this.texts){const u=t.age/t.dur,sp=cam.toScreen(t.x,t.y-t.z-u*14);c.globalAlpha=u<0.7?1:1-(u-0.7)/0.3;
    c.font=`600 ${t.size}px "Segoe UI",system-ui,sans-serif`;c.fillStyle='rgba(10,8,14,.75)';c.fillText(t.txt,sp.x+1,sp.y+1);c.fillStyle=t.col;c.fillText(t.txt,sp.x,sp.y);}c.globalAlpha=1;}
}

// 8C.7 Sons procedurais (Web Audio, sem arquivos externos), com atenuação por distância, panorâmica e opção de silenciar
class SoundFX{
  constructor(){this.ctx=null;this.muted=false;this.vol=0.3;this.last=new Map();this.listener={x:0,y:0};}
  init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{this.ctx=new AC();this.out=this.ctx.createGain();this.out.gain.value=this.muted?0:this.vol;this.out.connect(this.ctx.destination);
      const len=(this.ctx.sampleRate*0.7)|0,buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate),d=buf.getChannelData(0);let s=12345;for(let i=0;i<len;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1;}this.noiseBuf=buf;}catch(e){this.ctx=null;}}
  setMuted(m){this.muted=m;if(this.out)this.out.gain.value=m?0:this.vol;}
  setVolume(v){this.vol=v;if(this.out&&!this.muted)this.out.gain.value=v;}
  play(name,at,gain=1){const A=this.ctx;if(!A||this.muted||A.state!=='running')return;const f=SFX[name];if(!f)return;const now=A.currentTime;if(now-(this.last.get(name)||0)<0.035)return;this.last.set(name,now);
    let g=gain,pan=0;if(at&&at.x!=null){const dx=at.x-this.listener.x,dy=at.y-this.listener.y;g*=clamp(1-Math.hypot(dx,dy)/650,0,1);pan=clamp(dx/380,-0.8,0.8);if(g<0.03)return;}
    let dest=this.out;if(A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;p.connect(this.out);dest=p;}try{f(this,dest,now,g);}catch(e){}}
  tone(o,t,{type='sine',f0=440,f1=0,dur=0.1,g=0.2,lp=0,a=0.004}){const A=this.ctx,os=A.createOscillator(),ga=A.createGain();os.type=type;os.frequency.setValueAtTime(f0,t);if(f1)os.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    ga.gain.setValueAtTime(0.0001,t);ga.gain.exponentialRampToValueAtTime(Math.max(0.0002,g),t+a);ga.gain.exponentialRampToValueAtTime(0.0001,t+dur);let src=os;if(lp){const fl=A.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;os.connect(fl);src=fl;}
    src.connect(ga);ga.connect(o);os.start(t);os.stop(t+dur+0.03);}
  hiss(o,t,{dur=0.1,g=0.2,type='lowpass',f=1200,f1=0,q=0.7,a=0.003}){const A=this.ctx,s=A.createBufferSource(),fl=A.createBiquadFilter(),ga=A.createGain();s.buffer=this.noiseBuf;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+dur);fl.Q.value=q;
    ga.gain.setValueAtTime(0.0001,t);ga.gain.exponentialRampToValueAtTime(Math.max(0.0002,g),t+a);ga.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(fl);fl.connect(ga);ga.connect(o);s.start(t,Math.random()*0.3);s.stop(t+dur+0.03);}
}
const SFX={
  shoot:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:1250,f1:420,dur:0.12,g:0.11*g,lp:2600});S.hiss(o,t,{dur:0.06,g:0.06*g,type:'highpass',f:2500});},
  shootEnemy:(S,o,t,g)=>S.tone(o,t,{type:'square',f0:520,f1:260,dur:0.13,g:0.06*g,lp:1500}),
  shootBind:(S,o,t,g)=>S.tone(o,t,{type:'triangle',f0:300,f1:900,dur:0.18,g:0.1*g}),
  swing:(S,o,t,g)=>S.hiss(o,t,{dur:0.13,g:0.11*g,type:'bandpass',f:700,f1:2200,q:1.2,a:0.02}),
  hit:(S,o,t,g)=>{S.tone(o,t,{f0:170,f1:60,dur:0.14,g:0.3*g});S.hiss(o,t,{dur:0.05,g:0.14*g,f:2200});},
  hitEnergy:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:900,f1:180,dur:0.16,g:0.08*g,lp:2200});S.tone(o,t,{f0:140,f1:60,dur:0.12,g:0.2*g});},
  thud:(S,o,t,g)=>{S.hiss(o,t,{dur:0.09,g:0.14*g,f:600});S.tone(o,t,{f0:110,f1:55,dur:0.1,g:0.14*g});},
  wall:(S,o,t,g)=>S.hiss(o,t,{dur:0.08,g:0.09*g,type:'bandpass',f:1800,q:1.5}),
  block:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:1350,f1:900,dur:0.22,g:0.12*g});S.hiss(o,t,{dur:0.05,g:0.09*g,type:'highpass',f:3000});},
  guardBreak:(S,o,t,g)=>{S.tone(o,t,{type:'square',f0:420,f1:110,dur:0.3,g:0.09*g,lp:1400});S.hiss(o,t,{dur:0.2,g:0.13*g,f:900});},
  dodge:(S,o,t,g)=>S.hiss(o,t,{dur:0.2,g:0.09*g,type:'bandpass',f:1400,f1:500,q:0.8,a:0.03}),
  break:(S,o,t,g)=>{S.hiss(o,t,{dur:0.35,g:0.2*g,f:3000,f1:400});S.tone(o,t,{f0:90,f1:40,dur:0.25,g:0.16*g});},
  hurt:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:300,f1:140,dur:0.16,g:0.13*g});S.tone(o,t,{f0:150,f1:60,dur:0.14,g:0.22*g});},
  slam:(S,o,t,g)=>{S.tone(o,t,{f0:90,f1:35,dur:0.35,g:0.38*g});S.hiss(o,t,{dur:0.3,g:0.16*g,f:500});},
  defeat:(S,o,t,g)=>S.tone(o,t,{type:'triangle',f0:420,f1:90,dur:0.55,g:0.13*g}),
  noEnergy:(S,o,t,g)=>{S.tone(o,t,{type:'square',f0:150,dur:0.07,g:0.05*g,lp:900});S.tone(o,t+0.09,{type:'square',f0:130,dur:0.07,g:0.05*g,lp:900});},
};

// 8C.8 Componente de combate (atributos + estados + ações + recargas), anexado a jogador, civis e inimigos
class Combatant{
  constructor(owner,game,o={}){this.o=owner;this.g=game;this.team=o.team||'neutro';this.attrs=new Attributes(o.attrs);this.status=new StatusSet(this);this.lethalGuard=!!o.lethalGuard;this.noDown=!!o.noDown;
    this.cd={melee:0,shoot:0,dodge:0,defend:0};this.action=null;this.defending=false;this.combo=0;this.comboEndT=-9;this.buffer=0;this.bufN=0;
    this.lastHurtT=-99;this.lastSpendT=-99;this.engagedT=-99;this.lowEnT=-99;this.flash=0;this.flashCol='255,255,255';this.flinch={x:0,y:0};this.down=0;this.fallDir={x:0,y:1};this.lastCancel='';}
  get now(){return this.g.combat?this.g.combat.time:0;}
  get alive(){return!this.status.has('derrotado');}
  can(flag){return this.alive&&!this.status.blocks(flag);}
  speedMul(){let m=this.attrs.get('velocidade')*(this.o.abilities?this.o.abilities.speedMul():1);if(this.defending)m*=0.5;const A=this.action;if(A&&A.kind==='melee')m*=A.def.moveMul??0.75;else if(A&&A.kind==='cast')m*=0.85;return m;}
  spend(n){if(n<=0)return true;if(this.o===this.g.player&&this.g.training.infiniteEnergy)return true;
    if(this.attrs.en<n){this.lowEnT=this.now;this.g.bus.emit('combat:lowEnergy',{a:this.o});return false;}this.attrs.en-=n;this.lastSpendT=this.now;return true;}
  invulnerable(){return this.status.has('invulneravel')||(this.o===this.g.player&&this.g.training.invulnerable);}
  upperAnim(){const A=this.action;if(A&&A.kind==='melee')return{name:'attack',u:clamp(A.t/A.total,0,1),combo:A.def.anim||1};if(A&&A.kind==='cast')return{name:'cast',u:clamp(A.t/A.total,0,1)};if(this.defending)return{name:'defend',u:0};if(!A&&this.o.abilities)return this.o.abilities.upperAnim();return null;}
  stateLabel(){if(!this.alive)return'Derrotado';const A=this.action;for(const k of['derrubado','atordoado','imobilizado'])if(this.status.has(k))return STATUS_DEFS[k].label;
    if(A&&A.kind==='melee')return`Atacando (golpe ${A.def.combo||1})`;if(A&&A.kind==='cast')return'Disparando';if(A&&A.kind==='dodge')return'Esquivando';if(this.defending)return'Defendendo';return'Livre';}
  onStatus(key,on,s){const D=STATUS_DEFS[key];if(on&&D.blocks&&D.blocks.act)this.interrupt(D.label);if(on&&D.blocks&&D.blocks.defend&&this.defending)this.setDefend(false);
    if(key==='protegido'&&!on)this.defending=false;if(this.o.onCombatStatus)this.o.onCombatStatus(key,on,s);if(this.o.abilities)this.o.abilities.onStatus(key,on);}
  interrupt(reason){const A=this.action;if(!A||A.kind==='dodge')return;if(A.kind==='melee')this.combo=0;this.action=null;this.lastCancel=reason;if(this.g.combat)this.g.combat.note(`${this.o.name}: ação interrompida (${reason})`);}
  setDefend(on){if(on){if(!this.can('defend'))return;if(this.o.abilities)this.o.abilities.onDefend();this.defending=true;this.status.add('protegido',{dur:Infinity,source:'defesa'});}else{this.defending=false;this.status.remove('protegido');}}
  startMelee(def,aim){this.action={kind:'melee',def,t:0,phase:'windup',aim,total:def.windup+def.active+def.recover,hit:new Set()};}
  startCast(def,aim,proj,aimFn){this.action={kind:'cast',def,t:0,phase:'windup',aim,proj,aimFn,total:def.windup+def.recover};this.cd.shoot=def.cd;}
  startDodge(ang,D){this.interrupt('esquiva');if(this.o.abilities)this.o.abilities.onDodge();if(this.defending)this.setDefend(false);const o=this.o,kv=o.kv||(o.kv={x:0,y:0});kv.x=Math.cos(ang)*D.speed;kv.y=Math.sin(ang)*D.speed;o.kvDecay=D.decay;
    this.action={kind:'dodge',def:D,t:0,ang,total:D.dur,aim:ang};this.status.add('invulneravel',{dur:D.iframes,source:'esquiva'});this.cd.dodge=D.cd;
    const cs=this.g.combat;cs.fx.burst('dust',o.x,o.y,1,{dir:ang+Math.PI});cs.sfx.play('dodge',o);}
  defeat(h){this.action=null;this.setDefend(false);this.status.signal('derrotado');this.status.add('derrotado',{dur:Infinity,source:h&&h.source});this.g.bus.emit('combat:defeat',{a:this.o,h});}
  reset(){this.status.clear();this.attrs.hp=this.attrs.get('hpMax');this.attrs.en=this.attrs.get('enMax');this.action=null;this.defending=false;this.down=0;this.flash=0;this.flinch.x=this.flinch.y=0;this.combo=0;this.buffer=0;this.bufN=0;
    for(const k in this.cd)this.cd[k]=0;if(this.o.kv){this.o.kv.x=this.o.kv.y=0;}}
  update(dt){const at=this.attrs,o=this.o,now=this.now;at.update(dt);this.status.update(dt);
    if(this.alive){if(now-this.lastHurtT>4)at.hp=Math.min(at.get('hpMax'),at.hp+at.get('hpRegen')*dt);if(now-this.lastSpendT>0.7&&!this.defending)at.en=Math.min(at.get('enMax'),at.en+at.get('enRegen')*dt);
      if(this.defending&&!(o===this.g.player&&this.g.training.infiniteEnergy)){at.en=Math.max(0,at.en-DEFENSE.drain*dt);}}
    for(const k in this.cd)if(this.cd[k]>0)this.cd[k]-=dt;
    this.flash=Math.max(0,this.flash-dt*6);const fk=Math.exp(-10*dt);this.flinch.x*=fk;this.flinch.y*=fk;
    this.down=damp(this.down,this.status.isDown()?1:0,this.status.isDown()?14:5,dt);
    const A=this.action;if(!A)return;A.t+=dt;const D=A.def,cs=this.g.combat;
    if(A.kind==='melee'){
      if(A.phase==='windup'&&A.t>=D.windup){A.phase='active';const kv=o.kv||(o.kv={x:0,y:0});if(D.lunge){kv.x+=Math.cos(A.aim)*D.lunge;kv.y+=Math.sin(A.aim)*D.lunge;}cs.sfx.play(D.sound||'swing',o);
        if(D.fxActive){const fx=o.x+Math.cos(A.aim)*D.range*0.7,fy=o.y+Math.sin(A.aim)*D.range*0.7;cs.fx.burst(D.fxActive,fx,fy,0);cs.noise(fx,fy,o,0.7,'Um golpe pesado fez o chão tremer');
          const p=this.g.player;if(Math.hypot(p.x-fx,p.y-fy)<160)this.g.camera.addTrauma(0.22);}}
      if(A.phase==='active'){cs.meleeSweep(o,A);if(A.t>=D.windup+D.active)A.phase='recover';}
      if(A.t>=A.total){this.action=null;this.cd.melee=D.cd||0;this.combo=D.combo||1;this.comboEndT=now;}}
    else if(A.kind==='cast'){if(A.phase==='windup'&&A.t>=D.windup){A.phase='recover';const ang=A.aimFn?A.aimFn():A.aim;A.aim=ang;cs.projectiles.fire(o,A.proj,ang,{intensity:D.intensity||1});}if(A.t>=A.total)this.action=null;}
    else if(A.kind==='dodge'){if(A.t>=A.total){this.action=null;o.kvDecay=7;}}
  }
}

// 8C.9 Sistema centralizado de dano: resistências, intensidade, origem, distância, defesa, estados e modificadores ativos
class DamageSystem{
  constructor(cs){this.cs=cs;this.g=cs.g;}
  distMul(h,x,y){const f=h.falloff;if(!f||!h.origin)return 1;const d=Math.hypot(x-h.origin.x,y-h.origin.y);return d<=f.near?1:lerp(1,f.min,clamp((d-f.near)/(f.far-f.near),0,1));}
  resOf(cb,type){const T=DAMAGE_TYPES[type]||DAMAGE_TYPES.fisico;let r=0;for(const[k,w]of Object.entries(T.res))r+=cb.attrs.get(k)*w;return clamp(r,-1,0.95);}
  apply(t,h){if(!t)return null;if(t.combat)return this.toActor(t,h);if(t.props)return this.toObject(t,h);return null;}
  toActor(t,h){
    const cb=t.combat,cs=this.cs,g=this.g;if(!cb.alive)return null;
    const dir=h.dir||(h.origin?norm(t.x-h.origin.x,t.y-h.origin.y):{x:0,y:1}),cz=26*(t.def&&t.def.body?t.def.body.torso/8.6:1);
    if(cb.invulnerable()){cs.fx.text(t.x,t.y,cz+10,'imune','#e9d8ff',10);const rec={t,h,final:0,immune:true,type:h.type};cs.record(rec);return rec;}
    if(t.seat&&t.standUp)t.standUp();
    const base=h.amount*(h.intensity??1),dm=this.distMul(h,t.x,t.y),res=this.resOf(cb,h.type);let stMul=1;
    for(const s of cb.status.list.values()){const D=STATUS_DEFS[s.key];if(D.dmgTakenMul!=null&&s.key!=='invulneravel')stMul*=D.dmgTakenMul;}
    if(cb.shield&&!h.proj){stMul*=cb.shield.mul;if(cb.shield.onHit)cb.shield.onHit(h);}
    let blocked=false,guardBreak=false;
    if(cb.defending&&!h.unblockable&&Math.abs(angDiff(cb.guardYaw??t.chestYaw,Math.atan2(-dir.y,-dir.x)))<(cb.guardArc||DEFENSE.arc)){if(cb.guardBlock){const gr=cb.guardBlock(h,base);blocked=gr==='block';guardBreak=gr==='break';}else if(cb.spend(Math.round(DEFENSE.costBase+base*DEFENSE.costPerDmg)))blocked=true;else guardBreak=true;}
    const def=cb.attrs.get('defesa'),pre=base*dm*(1-res)*stMul*(blocked?(cb.guardBlock?(h.proj?0:0.25):DEFENSE.blockMul):1);
    let final=pre>0?Math.max(1,pre-def):0;final=Math.round(final*10)/10;if(cb.lethalGuard)final=Math.min(final,Math.max(0,cb.attrs.hp-1));
    cb.attrs.hp=Math.max(0,cb.attrs.hp-final);cb.lastHurtT=cs.time;cb.engagedT=cs.time;
    const knock=(h.knock||0)*(75/(t.mass||75))*(1-cb.attrs.get('resFisica')*0.5)*(blocked?DEFENSE.knockMul:1),kv=t.kv||(t.kv={x:0,y:0});kv.x+=dir.x*knock;kv.y+=dir.y*knock;
    cb.flash=blocked?0.55:1;cb.flashCol=blocked?'170,255,215':h.type==='energetico'?'235,205,255':'255,255,255';const fl=blocked?0.8:2.2;cb.flinch.x+=dir.x*fl;cb.flinch.y+=dir.y*fl;
    const hx=t.x-dir.x*t.radius*0.6,hy=t.y-dir.y*t.radius*0.6;
    if(guardBreak){cb.setDefend(false);cb.status.signal('quebraDeGuarda');cb.status.add('atordoado',{dur:0.6,source:h.source});cb.status.add('vulneravel',{dur:2.5,source:h.source});
      cs.fx.burst('guardBreak',hx,hy,cz*0.6);cs.fx.text(t.x,t.y,cz+12,'guarda quebrada','#ffd27a',10);cs.sfx.play('guardBreak',t);}
    if(!blocked&&final>0){const stag=(h.stagger||0)*(1-cb.attrs.get('concentracao')*0.6);
      if(h.down&&!cb.noDown&&stag>0.05){cb.fallDir=dir;cb.status.add('derrubado',{dur:0.8+stag,source:h.source});}else if(stag>0.1)cb.status.add('atordoado',{dur:stag,source:h.source});
      if(final>=15)cb.status.signal('golpeForte');
      if(h.status)for(const s of h.status)cb.status.add(s.key,{dur:s.dur,intensity:s.intensity||1,source:h.source});}
    if(blocked){cs.fx.burst('block',hx,hy,cz*0.6);cs.sfx.play('block',t);}
    else{cs.fx.burst(h.proj?h.proj.def.fx.hit:'hitPhysical',hx,hy,cz*0.6);cs.sfx.play(t===g.player?'hurt':h.proj?h.proj.def.hitSound:'hit',t);}
    const pl=g.player;if(t===pl&&final>0)g.camera.addTrauma(clamp(final/40,0.08,0.4));else if(h.source===pl&&h.heavy)g.camera.addTrauma(0.12);
    if(t===pl||h.source===pl||t.enemy){const col=blocked?'#9fe2b8':t===pl?'#ff8a9e':stMul>1?'#ffb35a':t.npc?'#d8d5e2':'#ffe9a8';cs.fx.text(t.x,t.y,cz+8,blocked?`bloqueado ${final}`:`${final}`,col,blocked?10:11);}
    if(cb.attrs.hp<=0&&!cb.lethalGuard){cb.fallDir=dir;cb.defeat(h);}
    const rec={t,h,final,blocked,guardBreak,base,dm,res,stMul,def,type:h.type};cs.record(rec);if(t.onHurt)t.onHurt(rec);if(t.abilities)t.abilities.onHurt(rec);return rec;}
  toObject(e,h){if(!e.props||e.state==='destruido'||e._removed)return null;const dir=h.dir||{x:0,y:0};
    const M=e.props.material,final=h.amount*(h.intensity??1)*this.distMul(h,e.x,e.y)*(MAT_VULN[M]??0.5)*((DAMAGE_TYPES[h.type]||{}).obj??1);
    if(e instanceof PhysicsBody&&e.type==='dynamic'){const f=Math.min(h.objForce??(h.knock||0)*8,e.mass*350);e.applyImpulse(dir.x*f,dir.y*f,(h.lift||0)*Math.min(f,e.mass*120));e.lastHitBy=h.source;e.lastHitT=this.cs.time;}
    if(e.props.destructible&&e.kind!=='building'&&final>0){this.g.objects.register(e);this.g.objects.damage(e,final);}
    const rec={t:e,h,final,object:true,type:h.type};this.cs.record(rec);return rec;}
}

// 8C.10 Projéteis reutilizáveis: velocidade, direção, alcance, intensidade, dano, tamanho, duração, área de colisão,
// perfuração, número de alvos, força de impacto, tipo de energia e origem
class ProjectileSystem{
  constructor(cs){this.cs=cs;this.g=cs.g;this.list=[];this.max=140;this._q=[];}
  fire(owner,key,ang,o={}){const D=PROJECTILE_TYPES[key];if(!D)return null;const B=PROJECTILE_BEHAVIORS[D.behavior];if(!B||!B.impl)return null;if(this.list.length>=this.max)this.list.shift();
    const cs=this.cs,dx=Math.cos(ang),dy=Math.sin(ang),r0=(owner.radius||6)+3;
    const p={def:D,key,owner,team:owner.combat?owner.combat.team:'neutro',x:owner.x+dx*r0,y:owner.y+dy*r0,z:o.z??D.z,dx,dy,speed:o.speed??D.speed,range:o.range??D.range,intensity:o.intensity??1,
      damage:o.damage??D.damage,dtype:D.dtype,radius:o.radius??D.radius,hitRadius:o.hitRadius??D.hitRadius,pierce:D.pierce,maxHits:D.maxHits,force:o.force??D.force,objForce:o.objForce??D.objForce,status:D.status,life:D.life,tag:o.tag||null,data:o.data||{},onEnd:o.onEnd||null,onHit:o.onHit||null,ability:o.ability||null,t:0,traveled:0,hits:0,hitSet:new Set(),trail:[],nearT:0,dead:false,origin:{x:owner.x,y:owner.y}};
    this.list.push(p);cs.fx.burst(D.fx.muzzle,p.x,p.y,p.z,{dir:ang});cs.sfx.play(D.sound,p);cs.noise(p.x,p.y,owner,0.55,'Disparos de energia por perto');
    this.collide(p);return p;}
  clear(){this.list.length=0;}
  update(dt){const W=this.g.world;
    for(const p of this.list){if(p.dead)continue;p.t+=dt;const dist=p.speed*dt,n=Math.max(1,Math.ceil(dist/(p.hitRadius*0.8))),st=dist/n;
      for(let i=0;i<n&&!p.dead;i++){p.x+=p.dx*st;p.y+=p.dy*st;p.traveled+=st;this.collide(p);if(!p.dead&&(p.traveled>=p.range||p.t>=p.life))this.end(p,'fizzle');}
      p.trail.push(p.x,p.y);if(p.trail.length>14)p.trail.splice(0,2);
      if(!p.dead&&this.cs.time>p.nearT){p.nearT=this.cs.time+0.1;this.nearMiss(p);}
      if(p.x<0||p.y<0||p.x>W.width||p.y>W.height)p.dead=true;}
    if(this.list.some(p=>p.dead))this.list=this.list.filter(p=>!p.dead);}
  collide(p){const cs=this.cs,r=p.hitRadius,dir={x:p.dx,y:p.dy};
    for(const sh of cs.shields){if(sh.team===p.team)continue;const dx=p.x-sh.o.x,dy=p.y-sh.o.y;if(dx*dx+dy*dy>sh.r*sh.r)continue;if(!sh.onProjectile||sh.onProjectile(p)!==false){this.end(p,'block');return;}}
    for(const a of cs.actorsNear(p.x,p.y,r+14)){if(a===p.owner||p.hitSet.has(a))continue;const cb=a.combat;if(!cb||!cb.alive||cb.team===p.team||(a.z||0)>p.z+6)continue;
      const rr=a.radius+r;if((a.x-p.x)**2+(a.y-p.y)**2>rr*rr)continue;p.hitSet.add(a);
      const rec=cs.damage.apply(a,{type:p.dtype,amount:p.damage,intensity:p.intensity,source:p.owner,origin:p.origin,dir,knock:p.force,stagger:p.def.stagger,status:p.status,label:p.def.label,falloff:p.def.falloff,proj:p});
      p.hits++;if(rec&&rec.immune)continue;if(p.onHit&&rec&&rec.final>0)p.onHit(p,a);if(rec&&rec.blocked){this.end(p,'block');return;}if(p.hits>p.pierce||p.hits>=p.maxHits){this.end(p,'hit');return;}}
    for(const b of this.g.physics.bodies){if(b.carried||p.hitSet.has(b)||b.state==='destruido')continue;const br=(b.r||Math.max(b.hw,b.hd))+r;if(Math.abs(b.x-p.x)>br||Math.abs(b.y-p.y)>br)continue;if(p.z>b.z+b.h+2||p.z<b.z-2)continue;
      if(!circleVs(p.x,p.y,r*0.8,b.shape))continue;p.hitSet.add(b);cs.damage.apply(b,{type:p.dtype,amount:p.damage,intensity:p.intensity,source:p.owner,origin:p.origin,dir,objForce:p.objForce,lift:0.25,label:p.def.label,falloff:p.def.falloff});
      p.hits++;if(p.hits>p.pierce||p.hits>=p.maxHits){this.end(p,'obj');return;}}
    const q=this._q;q.length=0;this.g.world.colHash.query({x:p.x-r,y:p.y-r,w:r*2,h:r*2},q);
    for(const o of q){if(o._removed||(o.collider.top||999)<=p.z)continue;if(o.passTeam&&o.passTeam===p.team)continue;if(distToCollider(o.collider,p.x,p.y)>=r*0.7)continue;
      if(o.wall&&o.ward)o.ward.wallHit(o.wall,p);if(o.props)cs.damage.apply(o,{type:p.dtype,amount:p.damage,intensity:p.intensity,source:p.owner,origin:p.origin,dir,label:p.def.label,falloff:p.def.falloff});this.end(p,'wall');return;}}
  end(p,why){if(p.dead)return;p.dead=true;const cs=this.cs,D=p.def;if(p.onEnd)p.onEnd(p,why);
    if(why==='fizzle'){cs.fx.burst('fizzle',p.x,p.y,p.z);return;}if(why==='block')return;
    if(why==='wall'||why==='obj'){cs.fx.burst(D.fx.hit,p.x,p.y,p.z,{scale:0.8});cs.fx.burst('spark',p.x,p.y,p.z,{dir:Math.atan2(-p.dy,-p.dx)});cs.sfx.play(why==='wall'?'wall':'thud',p);cs.noise(p.x,p.y,p.owner,0.5,'Um impacto de energia acertou algo por perto');}}
  // Civis próximos da trajetória reagem diretamente ao perigo
  nearMiss(p){const g=this.g;for(const n of g.npcs.list){if(p.hitSet.has(n)||Math.abs(n.x-p.x)>30||Math.abs(n.y-p.y)>30)continue;if(Math.hypot(n.x-p.x,n.y-p.y)>30||g.combat.time<(n._nmT||0))continue;n._nmT=g.combat.time+1.5;
    n.react({id:-1,type:'combate',x:p.x,y:p.y,intensity:0.7,danger:0.85,interest:0.3,text:'Um disparo passou raspando por mim',by:p.owner===g.player?g.player:null},1);}}
  draw(c,v){const vv=expand(v,30);
    for(const p of this.list){if(!inRect(vv,p.x,p.y))continue;c.fillStyle='rgba(0,0,0,.18)';ell(c,p.x,p.y,p.radius*1.1,p.radius*0.55);c.fill();}
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    for(const p of this.list){if(!inRect(vv,p.x,p.y))continue;const D=p.def,T=p.trail;
      for(let i=2;i<T.length;i+=2){const k=i/T.length;c.strokeStyle=`rgba(${D.col},${k*0.55})`;c.lineWidth=p.radius*1.5*k;c.beginPath();c.moveTo(T[i-2],T[i-1]-p.z);c.lineTo(T[i],T[i+1]-p.z);c.stroke();}
      const s=p.radius*4.2;c.globalAlpha=0.5;c.drawImage(glowSprite(D.col),p.x-s,p.y-p.z-s,s*2,s*2);c.globalAlpha=1;}
    c.restore();
    for(const p of this.list){if(!inRect(vv,p.x,p.y))continue;c.fillStyle=`rgb(${p.def.col})`;c.beginPath();c.arc(p.x,p.y-p.z,p.radius,0,TAU);c.fill();c.fillStyle=p.def.core;c.beginPath();c.arc(p.x-p.radius*0.15,p.y-p.z-p.radius*0.15,p.radius*0.5,0,TAU);c.fill();}}
}

// 8C.11 Inimigos de teste: reaproveitam NPC (percepção, memória, cérebro com estados, navegação A*) com estados de combate próprios
const ENEMY_SKINS=['#f1c7a8','#dba582','#c08a64','#9a6a4a','#6e4a34'];
const ENEMY_TYPES={
  brawler:{label:'Agressor',short:'Corpo a corpo',hp:70,mass:78,radius:6.5,scale:1.02,build:1.1,walk:72,run:150,sight:230,fov:2.6,hearing:300,leash:150,guard:0.45,
    attrs:{resFisica:0.1,resMagica:0.05,defesa:1,concentracao:0.15,precisao:0.7},
    attack:{name:'Soco do agressor',kind:'melee',anim:1,range:19,arc:1.5,windup:0.38,active:0.1,recover:0.45,cd:0.75,damage:10,dtype:'fisico',knock:170,objForce:2200,stagger:0.3,lunge:90,moveMul:0.3},
    look:r=>({hair:{style:'short',color:'#1a1a1a',light:'#3a3a3a'},accessory:'visor',accColor:'#ff4a4a',
      outfit:{style:'casual',jacket:'#3a2228',jacketDark:'#241418',jacketLight:'#5a3440',shirt:'#c0392b',shirtShade:'#8e2a20',pants:'#1f1d22',pantsDark:'#141217',pantsLight:'#34303a',belt:'#111',buckle:'#888',shoes:'#141214',soles:'#3a3a3a'}})},
  shooter:{label:'Atirador',short:'Longa distância',hp:50,mass:68,radius:6.3,scale:0.98,build:0.95,walk:74,run:135,sight:290,fov:2.4,hearing:320,leash:170,guard:0.5,keep:[110,200],
    attrs:{resMagica:0.15,resCosmica:0.15,concentracao:0.1,precisao:0.78},
    attack:{name:'Disparo hostil',kind:'ranged',windup:0.45,recover:0.35,cd:1.35,proj:'hostil',alt:{proj:'contencao',chance:0.22}},
    look:r=>({hair:{style:r.pick(['ponytail','short','bun']),color:'#2a1d1a',light:'#4a3326'},accessory:'visor',accColor:'#ff7a4a',
      outfit:{style:'coat',shirt:'#6a3fa0',shirtDark:'#4a2a70',coat:'#2b2338',coatDark:'#1c1726',armUpper:'#2b2338',armLower:'#2b2338',pants:'#1c1a22',pantsDark:'#121016',pantsLight:'#2e2a36',belt:'#111',buckle:'#888',shoes:'#141214',soles:'#2a2420'}})},
  tank:{label:'Brutamontes',short:'Resistente',hp:190,mass:140,radius:8.6,scale:1.2,build:1.35,walk:46,run:78,sight:210,fov:2.4,hearing:260,leash:140,guard:0.4,noDown:true,
    attrs:{resFisica:0.4,resMagica:0.25,resCosmica:0.25,defesa:3,concentracao:0.85,precisao:0.6},
    attack:{name:'Golpe esmagador',kind:'melee',anim:4,range:26,arc:1.9,windup:0.72,active:0.12,recover:0.7,cd:1.3,damage:22,dtype:'impacto',knock:400,objForce:6000,stagger:0.55,down:true,lunge:60,moveMul:0.2,sound:'slam',fxActive:'slam'},
    look:r=>({hair:{style:'bald',color:'#1a1a1a',light:'#3a3a3a'},accessory:'heavyHelm',accColor:'#ff4a4a',
      outfit:{style:'tee',shirt:'#3a3f46',shirtDark:'#2a2e33',print:'#e0472f',armUpper:'#3a3f46',armLower:'#2a2e33',pants:'#2a2d33',pantsDark:'#1b1d22',pantsLight:'#3e424a',belt:'#111',buckle:'#888',shoes:'#141214',soles:'#2a2420'}})},
};
Object.assign(Accessories,{
  visor(c,o){const{h,hd,r}=o;if(o.away){c.fillStyle='#16121a';c.fillRect(h.x-r,h.y-0.2,r*2,1.3);return;}c.fillStyle='#16121a';c.beginPath();c.ellipse(h.x+hd.x*1.1,h.y+0.45,r*0.98,1.35,0,0,TAU);c.fill();
    c.fillStyle=o.col;c.globalAlpha=0.9;c.fillRect(h.x+hd.x*1.1-r*0.7,h.y+0.15,r*1.4,0.55);c.globalAlpha=1;},
  heavyHelm(c,o){const{h,r}=o;c.fillStyle='#2a2d33';ell(c,h.x,h.y-r*0.3,r+1.3,r*0.95);c.fill();c.fillStyle='#1b1d22';ell(c,h.x,h.y+r*0.1,r+1.6,r*0.38);c.fill();
    c.fillStyle='rgba(255,255,255,.18)';ell(c,h.x-1.3,h.y-r*0.85,r*0.45,r*0.2);c.fill();Accessories.visor(c,o);},
});
// Estados de combate entram como novas chaves da máquina de estados da etapa 06
Object.assign(NPC_STATES,{
  c_patrulha:{label:'Patrulha',enter(n){n.ai.run=false;n.ai.wait=0;n.newPatrol();},update(n,dt){const A=n.ai;const cb=n.combat;cb.attrs.hp=Math.min(cb.attrs.get('hpMax'),cb.attrs.hp+dt*4);
    if(A.wait>0){A.wait-=dt;A.mode=null;if(A.wait<=0)n.newPatrol();return;}if(A.path&&n.brain.follow(dt)){A.mode=null;A.wait=n.rng.range(1,2.8);A.aim=n.chestYaw+n.rng.range(-1.2,1.2);}}},
  c_perseguicao:{label:'Perseguição',enter(n){n.ai.run=true;},update(n,dt){n.chase(dt);}},
  c_ataque:{label:'Ataque',enter(n){n.attack();},update(n,dt){n.ai.mode=null;if(!n.combat.action)n.brain.set('c_recuperacao',{dur:n.type.attack.kind==='melee'?0.35:0.2});}},
  c_defesa:{label:'Defesa',enter(n){const A=n.ai;A.mode=null;A.timer=n.rng.range(0.6,1.0);if(n.type.attack.kind==='ranged'){const t=n.target||n.game.player,a=Math.atan2(t.y-n.y,t.x-n.x)+(n.rng.chance(0.5)?1:-1)*Math.PI/2;n.combat.startDodge(a,ENEMY_DODGE);A.timer=0.35;}else n.combat.setDefend(true);},
    update(n,dt){const A=n.ai;A.timer-=dt;if(A.timer<=0||(n.type.attack.kind==='melee'&&!n.combat.defending))n.brain.set(n.target?'c_perseguicao':'c_patrulha');},exit(n){n.combat.setDefend(false);}},
  c_recuperacao:{label:'Recuperação',enter(n,d){n.ai.timer=d.dur??0.45;n.ai.mode=null;},update(n,dt){const A=n.ai,t=n.target;A.timer-=dt;
    if(t&&n.combat.can('move')&&n.type.attack.kind==='melee'&&A.timer>0.1){const a=Math.atan2(n.y-t.y,n.x-t.x);A.mode='vec';A.vx=Math.cos(a);A.vy=Math.sin(a);A.run=false;}else A.mode=null;
    if(A.timer<=0&&n.combat.can('act'))n.brain.set(t?'c_perseguicao':'c_retorno');}},
  c_reposicionamento:{label:'Reposicionamento',enter(n){const A=n.ai,p=n.findFirePos();A.timer=3;A.run=true;if(p){A.path=null;n.goPath(p.x,p.y,true);}else A.timer=0;},
    update(n,dt){const A=n.ai;A.timer-=dt;if(A.path&&n.brain.follow(dt)){n.brain.set('c_perseguicao');return;}if(A.timer<=0||!n.target)n.brain.set(n.target?'c_perseguicao':'c_retorno');}},
  c_retorno:{label:'Retorno',enter(n){n.target=null;n.ai.run=false;const h=n.home,p=n.game.npcs.nav.randomWalkable(n.rng,h)||{x:h.x+h.w/2,y:h.y+h.h/2};n.ai.path=null;n.goPath(p.x,p.y,true);},
    update(n,dt){const cb=n.combat;cb.attrs.hp=Math.min(cb.attrs.get('hpMax'),cb.attrs.hp+dt*20);if(n.ai.path&&n.brain.follow(dt))n.brain.set('c_patrulha');}},
  c_derrota:{label:'Derrota',enter(n){n.ai.mode=null;n.ai.timer=0;n.target=null;},update(n,dt){const A=n.ai;A.timer+=dt;if(A.timer>6)n.alpha=Math.max(0,1-(A.timer-6)/1.5);if(A.timer>7.5)n.removeMe=true;}},
});
class EnemyBrain extends Brain{
  next(){this.set(this.n.target?'c_perseguicao':'c_patrulha');}
  intent(n){const A=n.ai,cb=n.combat;let mx=0,my=0;
    if(A.mode==='path'&&A.path&&A.path.length){const wp=A.path[0];mx=wp.x-n.x;my=wp.y-n.y;}
    else if(A.mode==='direct'&&A.goal){mx=A.goal.x-n.x;my=A.goal.y-n.y;if(Math.hypot(mx,my)<(A.stop||4)){mx=0;my=0;}}
    else if(A.mode==='vec'){mx=A.vx;my=A.vy;}
    if(mx||my){const l=Math.hypot(mx,my);mx/=l;my/=l;let sx=0,sy=0;for(const o of n.game.combat.enemies){if(o===n||!o.combat.alive)continue;const dx=n.x-o.x,dy=n.y-o.y,d2=dx*dx+dy*dy+1;if(d2>900)continue;sx+=dx/d2*40;sy+=dy/d2*40;}mx+=sx;my+=sy;}
    const act=cb.action;let aim;
    if(act&&act.kind!=='dodge')aim=act.aim;else if(n.target&&this.stateName!=='c_patrulha'&&this.stateName!=='c_retorno')aim=Math.atan2(n.target.y-n.y,n.target.x-n.x);else if(mx||my)aim=Math.atan2(my,mx);else aim=A.aim??n.chestYaw;
    return{mx,my,run:!!A.run&&!!(mx||my),aim};}
}
let ENEMY_SEQ=0;
class Enemy extends NPC{
  constructor(game,typeKey,x,y,home){
    const T=ENEMY_TYPES[typeKey],seq=++ENEMY_SEQ,r=new RNG(9000+seq*37),base=CHARACTER_DEFS.provisorio,body={};
    for(const[k,v]of Object.entries(base.body))body[k]=v*T.scale;body.shoulder*=T.build;body.hip*=T.build;
    const lk=T.look(r),skin=r.pick(ENEMY_SKINS),look=Object.assign({skin,skinShade:shade(skin,-.18),eyes:'#2a1d1a',brows:'#2a1d1a'},lk);look.hair.light=look.hair.light||shade(look.hair.color,.2);
    const def={id:'inimigo-'+seq,name:T.label,body,look,posture:{stance:2.5*T.build,armOut:0.9,shoulderRaise:0.3,idleSway:0.5,lean:1.2},
      motion:Object.assign({},base.motion,{walkSpeed:T.walk,runSpeed:T.run,accel:12,decel:14,turnHead:16,turnChest:10,turnHips:7}),forms:{base:{}},animations:{}};
    super(game,{def,category:'seguranca',x,y,name:`${T.label} ${seq}`,seed:9100+seq*13,traits:{bravery:1,curiosity:0.3,sociability:0,nervousness:0,willpower:0.6},perception:{sight:T.sight,fov:T.fov,hearing:T.hearing},mass:T.mass});
    this.kind='enemy';this.npc=false;this.enemy=true;this.typeKey=typeKey;this.type=T;this.category='inimigo';this.cat={label:T.short,brave:true};this.inventory=[];
    this.home=home;this.leash=expand(home,T.leash);this.radius=T.radius;this.mass=T.mass;this.target=null;this.lastSeenT=-99;this.guardT=0;this.alpha=1;this.removeMe=false;
    this.brain=new EnemyBrain(this);this.controller=this.brain;this.routine=n=>n.brain.next();
    this.combat=new Combatant(this,game,{team:'hostil',attrs:Object.assign({hpMax:T.hp,enRegen:10},T.attrs),noDown:T.noDown});
    this.props.category='Inimigo de teste · '+T.short;this.props.mass=T.mass;
  }
  get inspect(){return{k:`Inimigo de teste · ${this.type.short}`,t:this.name,d:this.describe()};} set inspect(v){}
  describe(){const cb=this.combat;return`${(NPC_STATES[this.brain.stateName]||{}).label||this.brain.stateName} · vida ${Math.ceil(cb.attrs.hp)}/${cb.attrs.get('hpMax')} · ${cb.stateLabel().toLowerCase()}.`;}
  update(dt,world){if(this.removeMe)return;super.update(dt,world);}
  goPath(x,y,force){const A=this.ai,g=this.game;A.mode='path';if(force||g.combat.time>(A.repathT||0)){A.repathT=g.combat.time+0.6;A.dest={x,y};g.npcs.queuePath(this,x,y);}}
  newPatrol(){const h=this.home,p=this.game.npcs.nav.randomWalkable(this.rng,h)||{x:h.x+h.w/2,y:h.y+h.h/2};this.ai.path=null;this.goPath(p.x,p.y,true);}
  clearTo(x,y,r){const W=this.game.world,n=Math.ceil(Math.hypot(x-this.x,y-this.y)/6);for(let i=1;i<n;i++){const t=i/n;if(W.blocked(lerp(this.x,x,t),lerp(this.y,y,t),r,0))return false;}return true;}
  findFirePos(){const t=this.target;if(!t)return null;const g=this.game,nav=g.npcs.nav,[k0,k1]=this.type.keep,d=(k0+k1)/2;let best=null,bd=1e9;
    for(let i=0;i<12;i++){const a=i/12*TAU,x=t.x+Math.cos(a)*d,y=t.y+Math.sin(a)*d;if(!inRect(this.leash,x,y)||!nav.ok(nav.k(x,y))||g.combat.segBlocked(x,y,t.x,t.y,13))continue;const dd=Math.hypot(x-this.x,y-this.y);if(dd<bd){bd=dd;best={x,y};}}return best;}
  attack(){const t=this.target,AT=this.type.attack,cb=this.combat;this.ai.mode=null;if(!t){this.brain.set('c_retorno');return;}const aim=Math.atan2(t.y-this.y,t.x-this.x);this.ai.aim=aim;
    if(AT.kind==='melee')cb.startMelee(AT,aim);else{const pk=AT.alt&&this.rng.chance(AT.alt.chance)?AT.alt.proj:AT.proj;cb.startCast(AT,aim,pk,()=>this.leadAim(PROJECTILE_TYPES[pk]));}}
  leadAim(D){const t=this.target||this.game.player,d=Math.hypot(t.x-this.x,t.y-this.y),tt=d/D.speed,pr=this.combat.attrs.get('precisao');
    return Math.atan2(t.y+(t.vy||0)*tt*pr-this.y,t.x+(t.vx||0)*tt*pr-this.x)+(this.rng.next()-0.5)*(1-pr)*0.5;}
  chase(dt){const g=this.game,cs=g.combat,t=this.target,A=this.ai,T=this.type,cb=this.combat,AT=T.attack;if(!t){this.brain.set('c_retorno');return;}
    const d=Math.hypot(t.x-this.x,t.y-this.y);
    if(AT.kind==='melee'){
      if(d<=AT.range+t.radius+1&&cb.cd.melee<=0&&cb.can('act')){this.brain.set('c_ataque');return;}
      A.run=d>46;A.stop=AT.range*0.6;
      if(this.clearTo(t.x,t.y,this.radius-1)){A.mode='direct';A.goal={x:t.x,y:t.y};}else{this.goPath(t.x,t.y);if(A.path)this.brain.follow(dt);}
    }else{const[k0,k1]=T.keep,sight=!cs.segBlocked(this.x,this.y,t.x,t.y,13);
      if(sight&&d>=k0*0.7&&d<=k1*1.1&&cb.cd.shoot<=0&&cb.can('act')){this.brain.set('c_ataque');return;}
      if(d<k0){const a=Math.atan2(this.y-t.y,this.x-t.x)+Math.sin(cs.time*1.3+this.id)*0.6;A.mode='vec';A.vx=Math.cos(a);A.vy=Math.sin(a);A.run=d<k0*0.6;}
      else if(d>k1||!sight){A.run=d>k1*1.4;if(sight&&this.clearTo(t.x,t.y,this.radius-1)){A.mode='direct';A.goal={x:t.x,y:t.y};A.stop=k1*0.85;}else{this.goPath(t.x,t.y);if(A.path)this.brain.follow(dt);}}
      else{if(cs.time>(A.strafeT||0)){A.strafeT=cs.time+this.rng.range(0.9,1.8);A.strafeS=this.rng.chance(0.5)?1:-1;}const a=Math.atan2(t.y-this.y,t.x-this.x)+(A.strafeS||1)*Math.PI/2;A.mode='vec';A.vx=Math.cos(a);A.vy=Math.sin(a);A.run=false;}
      if(cs.time>(A.reposT||0)){A.reposT=cs.time+this.rng.range(3,5);if(!sight||this.rng.chance(0.35)){this.brain.set('c_reposicionamento');return;}}}
    if(!inRect(this.leash,this.x,this.y)){this.target=null;this.brain.set('c_retorno');}}
  // Percepção de combate: visão (distância, campo de visão, linha de visada) e audição dos eventos registrados
  think(dt){const g=this.game,cs=g.combat,cb=this.combat;if(!cb.alive)return;this.thinkT-=dt;if(this.thinkT>0)return;this.thinkT=0.1;
    const pl=g.player,pa=pl.combat.alive,dx=pl.x-this.x,dy=pl.y-this.y,d=Math.hypot(dx,dy),P=this.perception;let seen=false;
    if(pa&&d<P.sight&&inRect(this.leash,pl.x,pl.y)){const inFov=Math.abs(angDiff(this.headYaw,Math.atan2(dy,dx)))<P.fov/2;if((inFov||d<70||this.target)&&!cs.segBlocked(this.x,this.y,pl.x,pl.y,20))seen=true;}
    this.perceived.player=seen;
    if(seen){if(!this.target){this.target=pl;cs.alertAround(this);}this.lastSeenT=cs.time;}
    else if(!this.target&&pa){for(const ev of g.npcs.log.recent(3)){if(this.seen.has(ev.id))continue;this.seen.add(ev.id);if(ev.by!==pl)continue;
      if(Math.hypot(ev.x-this.x,ev.y-this.y)<P.hearing*ev.intensity&&inRect(this.leash,ev.x,ev.y)){this.target=pl;this.lastSeenT=cs.time;this.remember('combate','Ouvi um confronto e fui verificar',ev,0.6);break;}}if(this.seen.size>80)this.seen.clear();}
    const s=this.brain.stateName;
    if(this.target&&(!pa||(!inRect(this.leash,pl.x,pl.y)&&d>60)||cs.time-this.lastSeenT>6)){this.target=null;if(s!=='c_derrota')this.brain.set('c_retorno');return;}
    if(this.target&&(s==='c_patrulha'||s==='c_retorno'||s==='idle'))this.brain.set('c_perseguicao');
    if(this.target&&!cb.action&&cb.can('defend')&&cs.time>this.guardT&&(s==='c_perseguicao'||s==='c_recuperacao')&&cs.threatTo(this)){this.guardT=cs.time+2;if(this.rng.chance(this.type.guard))this.brain.set('c_defesa');}}
  onCombatStatus(key,on,s){if(!on)return;if(key==='derrotado'){this.target=null;this.brain.set('c_derrota');}else if((key==='atordoado'||key==='derrubado')&&this.brain.stateName!=='c_derrota')this.brain.set('c_recuperacao',{dur:s.dur+0.15});}
  onHurt(rec){const src=rec.h.source,g=this.game;if(src===g.player&&this.combat.alive){if(!this.target)g.combat.alertAround(this);this.target=src;this.lastSeenT=g.combat.time;const s=this.brain.stateName;if(s==='c_patrulha'||s==='c_retorno')this.brain.set('c_perseguicao');}}
  draw(c,t,alpha){if(this.alpha<0.99){c.globalAlpha=this.alpha;super.draw(c,t,alpha);c.globalAlpha=1;}else super.draw(c,t,alpha);}
}
// Reação de civis ao serem atingidos (sem derrota: a vida de civis nunca chega a zero nesta etapa)
NPC.prototype.onHurt=function(rec){const g=this.game,src=rec.h.source,byP=src===g.player;if(rec.final<=0&&!rec.blocked)return;
  if(byP)this.emotion.irritation=Math.min(1,this.emotion.irritation+0.35);
  this.react({id:-1,type:'agressao',x:src?src.x:this.x,y:src?src.y:this.y,intensity:1,danger:0.95,interest:0.2,text:byP?'Fui atingido(a) pelo personagem':'Fui atingido(a) no meio de uma briga',by:byP?g.player:null},1);};

// 8C.12 Sistema de combate: integra jogador, inimigos, civis, física, objetos, efeitos, som e área de treinamento
class CombatSystem{
  constructor(game){
    this.g=game;game.combat=this;this.time=0;this.enemies=[];this._actors=[];this.fx=new FxSystem();this.sfx=game.sfx;this.damage=new DamageSystem(this);this.projectiles=new ProjectileSystem(this);
    this.log=[];this.notes=[];this.hitboxes=[];this.shields=[];this.zones=[];this.pairT=new Map();this.noiseT=new Map();this.stats={ms:0,hits:0,defeats:0};
    const P=game.player;P.combat=new Combatant(P,game,PLAYER_PROFILE);this.spawnPoint={x:P.x,y:P.y};
    const ab=game.world.blocks.find(b=>b.plan.t==='abandoned');this.zone=ab.inner;this.arena=expand(ab.inner,-16);
    game.world.regions.unshift({...ab.inner,name:'Zona de Treinamento · Região Abandonada',kind:'training'});
    game.physics.addSensor(new Sensor({name:'Zona de treinamento',rect:ab.inner,filter:o=>o===game.player,onEnter:()=>game.hud.toast('Zona de treinamento','Inimigos de teste ativos. Opções em Esc → Modo de treinamento.')}));
    game.bus.on('object:state',({e,state})=>{if(state==='destruido')this.sfx.play('break',e);});
    game.bus.on('combat:lowEnergy',({a})=>{if(a!==game.player||this.time-(this._lowT||-9)<0.6)return;this._lowT=this.time;this.fx.text(a.x,a.y,44,'energia insuficiente','#ff8a9e',10);this.sfx.play('noEnergy');game.hud.flashEnergy();});
    game.bus.on('combat:defeat',({a,h})=>{this.stats.defeats++;this.fx.burst('defeat',a.x,a.y,2);this.sfx.play('defeat',a);this.noise(a.x,a.y,h&&h.source,0.8,`${a.name} caiu derrotado(a)`);
      this.note(`${a.name} foi derrotado(a)`);if(a===game.player)this.onPlayerDefeat();});
    this.resetArena(true);
  }
  note(t){this.notes.push(`[${this.time.toFixed(1)}s] ${t}`);if(this.notes.length>6)this.notes.shift();}
  record(rec){this.stats.hits++;const h=rec.h,src=h.source,tn=rec.t.name||rec.t.kind,T=DAMAGE_TYPES[rec.type]||{label:rec.type};let s;
    if(rec.object)s=`${h.label||'Ataque'} → ${tn}: ${rec.final.toFixed(1)} de integridade (${(MATERIALS[rec.t.props.material]||{}).label||''})`;
    else if(rec.immune)s=`${h.label||'Ataque'} → ${tn}: imune`;
    else s=`${h.label||'Ataque'} → ${tn}: ${rec.base.toFixed(1)} ${T.label.toLowerCase()} × dist ${rec.dm.toFixed(2)} × res ${(1-rec.res).toFixed(2)} × estados ${rec.stMul.toFixed(2)}${rec.blocked?' × defesa '+DEFENSE.blockMul:''} − def ${rec.def} = ${rec.final}${rec.guardBreak?' (guarda quebrada)':''}`;
    this.log.push((src===this.g.player?'▸ ':'◂ ')+s);if(this.log.length>8)this.log.shift();
    if(!rec.object&&rec.final>0)this.noise(rec.t.x,rec.t.y,src,0.7,'Uma briga violenta por perto');}
  // Ruído de combate para a percepção dos NPCs (limitado por região e tempo: só quem está perto reage)
  noise(x,y,src,intensity,text){const k=((x/160)|0)*100+((y/160)|0),t=this.noiseT.get(k)||-9;if(this.time-t<0.8)return;this.noiseT.set(k,this.time);
    const pl=this.g.player;this.g.npcs.log.emit({type:'combate',x,y,intensity,danger:intensity*0.9,interest:0.5,text,by:src===pl?pl:null});}
  allActors(){return[this.g.player].concat(this.enemies,this.g.npcs.list);}
  actorsNear(x,y,r){const out=[];for(const a of this._actors)if(Math.abs(a.x-x)<r+(a._big||0)&&Math.abs(a.y-y)<r+(a._big||0))out.push(a);return out;}
  segBlocked(x0,y0,x1,y1,z=10){const W=this.g.world,n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/7));for(let i=1;i<n;i++){const t=i/n;if(W.blocked(lerp(x0,x1,t),lerp(y0,y1,t),0.8,z))return true;}return false;}
  alertAround(e){for(const o of this.enemies)if(o!==e&&!o.target&&o.combat.alive&&Math.hypot(o.x-e.x,o.y-e.y)<180){o.target=this.g.player;o.lastSeenT=this.time;}}
  threatTo(e){const p=this.g.player,A=p.combat.action,d=Math.hypot(p.x-e.x,p.y-e.y);
    if(A&&A.kind==='melee'&&A.phase!=='recover'&&d<42&&Math.abs(angDiff(A.aim,Math.atan2(e.y-p.y,e.x-p.x)))<1.2)return true;
    for(const q of this.projectiles.list){if(q.team==='hostil')continue;const dx=e.x-q.x,dy=e.y-q.y,ahead=dx*q.dx+dy*q.dy;if(ahead<0||ahead>110)continue;if(Math.abs(dx*-q.dy+dy*q.dx)<14)return true;}return false;}
  // Mira do jogador compensada pela altura do projétil (o cursor aponta onde o disparo aparece na tela)
  playerAim(){const g=this.g,p=g.player;if(!g.input.mouse.moved)return p.chestYaw;const w=g.mouseWorld;return Math.atan2(w.y+13-p.y,w.x-p.x);}
  snapAim(p,a){p.chestYaw=a;p.headYaw=a;p.facing=a;}
  playerAttack(){const g=this.g,p=g.player,cb=p.combat;if(!cb.can('act'))return;
    if(p.carrying){this.fx.text(p.x,p.y,44,'solte o objeto (F) para atacar','#ffd27a',10);return;}if(cb.defending)return;if(p.abilities&&p.abilities.runBusy('maos'))return;const A=cb.action;
    if(A){if(A.kind==='melee'&&A.def.combo+cb.bufN<3){cb.bufN++;cb.buffer=0.45;}return;} // fila de até 2 golpes durante a sequência
    if(cb.cd.melee>0){cb.bufN=1;cb.buffer=0.2;return;}
    const next=(this.time-cb.comboEndT<0.5&&cb.combo>0&&cb.combo<3)?cb.combo+1:1,aim=this.playerAim();this.snapAim(p,aim);cb.startMelee(PLAYER_MELEE[next-1],aim);}
  playerShoot(hold){const g=this.g,p=g.player,cb=p.combat;if(!cb.can('act'))return;if(p.carrying){if(!hold)this.fx.text(p.x,p.y,44,'solte o objeto (F) para atacar','#ffd27a',10);return;}
    if(cb.defending||cb.action||cb.cd.shoot>0)return;if(!cb.spend(PLAYER_CAST.cost)){cb.cd.shoot=0.35;return;}
    const aim=this.playerAim();this.snapAim(p,aim);cb.startCast(PLAYER_CAST,aim,'energia',()=>this.playerAim());}
  playerDodge(){const g=this.g,p=g.player,cb=p.combat,I=g.input;if(!cb.can('dodge')||cb.cd.dodge>0||(cb.action&&cb.action.kind==='dodge'))return;
    const mx=(I.isDown('moveRight')?1:0)-(I.isDown('moveLeft')?1:0),my=(I.isDown('moveDown')?1:0)-(I.isDown('moveUp')?1:0),ang=mx||my?Math.atan2(my,mx):this.playerAim();
    if(!cb.spend(DODGE.cost))return;cb.startDodge(ang,DODGE);}
  playerControl(dt){const g=this.g,p=g.player,cb=p.combat,I=g.input;this.sfx.listener.x=p.x;this.sfx.listener.y=p.y;if(g.state!=='playing'||!cb.alive)return;
    const want=I.isDown('defend')&&!p.carrying;
    if(want&&!cb.defending&&cb.can('defend')&&cb.cd.defend<=0&&!(cb.action&&cb.action.kind==='dodge')){if(cb.action)cb.interrupt('defesa');cb.setDefend(true);}
    else if(!want&&cb.defending){cb.setDefend(false);cb.cd.defend=0.15;}
    if(cb.buffer>0){cb.buffer-=dt;if(!cb.action&&cb.cd.melee<=0){const n=cb.bufN;cb.buffer=0;cb.bufN=0;this.playerAttack();if(n>1&&cb.action){cb.bufN=n-1;cb.buffer=0.45;}}}else cb.bufN=0;}
  // Detecção de golpes corpo a corpo durante a janela ativa: atores, corpos físicos e objetos estáticos no arco
  meleeSweep(a,A){const D=A.def,g=this.g,ax=a.x,ay=a.y,half=D.arc/2,fx=Math.cos(A.aim),fy=Math.sin(A.aim),team=a.combat.team,force=a.combat.attrs.get('forca');
    if(g.training.showHitboxes)this.hitboxes.push({x:ax,y:ay,r:D.range,a:A.aim,half,t:0.12,col:team==='jogador'?'120,220,255':'255,110,90'});
    const inArc=(x,y,extra)=>{const dx=x-ax,dy=y-ay,d=Math.hypot(dx,dy);if(d>D.range+extra)return false;if(d<extra+2)return true;return Math.abs(angDiff(A.aim,Math.atan2(dy,dx)))<=half;};
    for(const t of this.actorsNear(ax,ay,D.range+14)){if(t===a||A.hit.has(t))continue;const cb=t.combat;if(!cb||!cb.alive||cb.team===team||!inArc(t.x,t.y,t.radius)||this.segBlocked(ax,ay,t.x,t.y,10))continue;
      A.hit.add(t);this.damage.apply(t,{type:D.dtype,amount:D.damage*force,source:a,origin:{x:ax,y:ay},dir:norm(t.x-ax,t.y-ay),knock:D.knock,stagger:D.stagger,down:D.down,label:D.name,heavy:D.finisher});}
    for(const b of g.physics.bodies){if(b.carried||A.hit.has(b)||b.z>18||b.state==='destruido')continue;const br=b.r||Math.max(b.hw,b.hd);if(Math.abs(b.x-ax)>D.range+br+2||Math.abs(b.y-ay)>D.range+br+2||!inArc(b.x,b.y,br))continue;
      A.hit.add(b);const d=norm(b.x-ax,b.y-ay);this.damage.apply(b,{type:D.dtype,amount:D.damage*force,source:a,dir:norm(d.x+fx,d.y+fy),objForce:D.objForce*force,lift:D.finisher?0.6:0.15,label:D.name});
      this.fx.burst('hitPhysical',b.x,b.y,(b.z||0)+b.h*0.6);this.sfx.play('thud',b);}
    const q=[];g.world.colHash.query({x:ax-D.range-4,y:ay-D.range-4,w:D.range*2+8,h:D.range*2+8},q);
    for(const o of q){if(A.hit.has(o)||!o.props||!o.props.destructible||o.kind==='building'||o._removed||o.state==='destruido')continue;const dc=distToCollider(o.collider,ax,ay);if(dc>D.range)continue;
      const C=o.collider,cx=C.type==='rect'?C.x+C.w/2:C.x,cy=C.type==='rect'?C.y+C.h/2:C.y;if(dc>4&&Math.abs(angDiff(A.aim,Math.atan2(cy-ay,cx-ax)))>half+0.3)continue;
      A.hit.add(o);this.damage.apply(o,{type:D.dtype,amount:D.damage*force,source:a,label:D.name});this.fx.burst('spark',ax+fx*Math.min(dc+a.radius,D.range),ay+fy*Math.min(dc+a.radius,D.range),10);this.sfx.play('thud',o);}}
  // Objetos lançados por impactos atingem atores (dano por impacto proporcional à massa e velocidade)
  bodyImpacts(){const g=this.g;for(const b of g.physics.bodies){if(b.sleeping||b.carried||b.type!=='dynamic'||b.z>26)continue;const sp=Math.hypot(b.vx,b.vy);if(sp<140)continue;const br=b.r||Math.max(b.hw,b.hd);
    for(const a of this.actorsNear(b.x,b.y,br+12)){const cb=a.combat;if(!cb||!cb.alive)continue;if(b.lastHitBy===a&&this.time-b.lastHitT<0.35)continue;const key=b.id*4096+a.id;if((this.pairT.get(key)||0)>this.time)continue;
      if(Math.hypot(a.x-b.x,a.y-b.y)>br+a.radius+1)continue;const dmg=clamp(b.mass*sp/380,0,45);if(dmg<2)continue;this.pairT.set(key,this.time+0.5);
      this.damage.apply(a,{type:'impacto',amount:dmg,source:b.lastHitBy||null,origin:{x:b.x,y:b.y},dir:{x:b.vx/sp,y:b.vy/sp},knock:Math.min(380,b.mass*sp/60),stagger:clamp(dmg/40,0.1,0.5),down:dmg>25,label:`${b.name} arremessado(a)`});
      const keep=clamp((a.mass||75)/((a.mass||75)+b.mass),0.2,0.8);b.vx*=1-keep;b.vy*=1-keep;}}}
  separate(){const pl=this.g.player,E=this.enemies,N=this.g.npcs.list;
    const push=(a,b,wa)=>{const dx=b.x-a.x,dy=b.y-a.y,m=a.radius+b.radius;if(Math.abs(dx)>m||Math.abs(dy)>m)return;const d=Math.hypot(dx,dy)||0.01;if(d>=m)return;const p=m-d,nx=dx/d,ny=dy/d;a.x-=nx*p*wa;a.y-=ny*p*wa;b.x+=nx*p*(1-wa);b.y+=ny*p*(1-wa);};
    for(let i=0;i<E.length;i++){const a=E[i];if(!a.combat.alive)continue;if(pl.combat.alive)push(a,pl,0.5);for(let j=i+1;j<E.length;j++)if(E[j].combat.alive)push(a,E[j],0.5);for(const n of N)if(!n.seat)push(a,n,0.3);}}
  update(dt){const t0=performance.now(),g=this.g;this.time+=dt;this._actors=[g.player].concat(this.enemies,g.npcs.list);
    for(const a of this._actors)if(a.combat)a.combat.update(dt);
    if(g.abilities)g.abilities.update(dt);updateZones(this,dt);
    this.playerControl(dt);this.projectiles.update(dt);this.bodyImpacts();this.separate();
    for(const e of this.enemies.slice())if(e.removeMe)this.removeEnemy(e);
    this.fx.update(dt);for(let i=this.hitboxes.length-1;i>=0;i--){this.hitboxes[i].t-=dt;if(this.hitboxes[i].t<=0)this.hitboxes.splice(i,1);}
    if(this.pairT.size>300)for(const[k,v]of this.pairT)if(v<this.time)this.pairT.delete(k);
    this.stats.ms=performance.now()-t0;}
  // Área de treinamento e ferramentas de teste
  spawnEnemy(type,x,y,home){const W=this.g.world,f=W.findFree(x,y,10),e=new Enemy(this.g,type,f.x,f.y,home||this.arena);this.enemies.push(e);W.addDynamic(e);e.brain.set('c_patrulha');return e;}
  removeEnemy(e){const W=this.g.world;for(const arr of[this.enemies,W.dynamic,W.inspectables]){const i=arr.indexOf(e);if(i>=0)arr.splice(i,1);}this.g.npcs.queue=this.g.npcs.queue.filter(q=>q.n!==e);}
  removeAll(){const n=this.enemies.length;for(const e of this.enemies.slice())this.removeEnemy(e);return n;}
  spawnNearPlayer(type){const p=this.g.player,a=p.facing,x=p.x+Math.cos(a)*70,y=p.y+Math.sin(a)*70,inZone=inRect(this.zone,p.x,p.y);
    return this.spawnEnemy(type,x,y,inZone?this.arena:{x:x-130,y:y-130,w:260,h:260});}
  resetArena(initial){this.removeAll();this.projectiles.clear();this.zones.length=0;const nav=this.g.npcs.nav,r=new RNG(5150),A=this.arena;
    for(const[t,fx,fy]of[['brawler',0.3,0.3],['brawler',0.6,0.55],['shooter',0.25,0.7],['shooter',0.7,0.25],['tank',0.45,0.45]]){const k=nav.nearest(A.x+A.w*fx,A.y+A.h*fy),c=k>=0?nav.center(k):{x:A.x+A.w*fx,y:A.y+A.h*fy};this.spawnEnemy(t,c.x,c.y,A);}
    if(!initial)return this.g.objects.restoreRegion(this.zone);return 0;}
  onPlayerDefeat(){const g=this.g,p=g.player;if(p.carrying){const b=p.carrying;b.carried=false;b.sleeping=false;b.z=b.pz=2;p.carrying=null;}if(p.combat.defending)p.combat.setDefend(false);g.defeatT=g.t+1.3;
    for(const e of this.enemies)if(e.target===p){e.target=null;if(e.combat.alive)e.brain.set('c_retorno');}}
  respawnPlayer(){const g=this.g,p=g.player,cb=p.combat,W=g.world,inZone=inRect(expand(this.zone,80),p.x,p.y);
    const sp=inZone?W.findFree(this.zone.x-14,this.zone.y+this.zone.h/2,p.radius+1):W.findFree(this.spawnPoint.x,this.spawnPoint.y,p.radius+1);
    p.x=p.px=sp.x;p.y=p.py=sp.y;p.vx=p.vy=0;cb.reset();cb.status.add('invulneravel',{dur:2,source:'reaparecimento'});g.camera.snap(p.x,p.y-16,W);this.note('Personagem reapareceu');}
  restorePlayer(){const cb=this.g.player.combat;if(!cb.alive)return;for(const k of['atordoado','derrubado','imobilizado','vulneravel'])cb.status.remove(k);cb.attrs.hp=cb.attrs.get('hpMax');cb.attrs.en=cb.attrs.get('enMax');}
  // Desenho no mundo: sinais de ataque inimigo, projéteis, efeitos e (opcional) áreas de impacto
  drawWorld(c,v,cam){const g=this.g,vv=expand(v,60);
    for(const e of this.enemies){const A=e.combat.action;if(!A||A.phase!=='windup'||!inRect(vv,e.x,e.y))continue;const D=A.def,u=clamp(A.t/D.windup,0,1);
      if(A.kind==='melee'){c.fillStyle=`rgba(255,70,60,${0.05+u*0.17})`;c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,D.range+6,A.aim-D.arc/2,A.aim+D.arc/2);c.closePath();c.fill();
        c.strokeStyle=`rgba(255,120,100,${0.15+u*0.35})`;c.lineWidth=1/cam.zoom*1.2;c.beginPath();c.arc(e.x,e.y,(D.range+6)*u,A.aim-D.arc/2,A.aim+D.arc/2);c.stroke();}
      else{c.strokeStyle=`rgba(255,120,90,${0.1+u*0.3})`;c.lineWidth=1/cam.zoom;c.setLineDash([3/cam.zoom,3/cam.zoom]);c.beginPath();c.moveTo(e.x,e.y-13);c.lineTo(e.x+Math.cos(A.aim)*70,e.y-13+Math.sin(A.aim)*70);c.stroke();c.setLineDash([]);}}
    this.projectiles.draw(c,v);this.fx.draw(c,v);
    if(!g.training.showHitboxes)return;const lw=1/cam.zoom;c.lineWidth=lw;
    c.strokeStyle='rgba(255,170,90,.6)';c.setLineDash([6*lw,4*lw]);c.strokeRect(this.zone.x,this.zone.y,this.zone.w,this.zone.h);c.setLineDash([]);
    for(const a of this._actors){if(!a.combat||!inRect(vv,a.x,a.y))continue;const tm=a.combat.team;c.strokeStyle=tm==='jogador'?'rgba(120,220,255,.9)':tm==='hostil'?'rgba(255,110,90,.9)':'rgba(220,220,220,.5)';c.beginPath();c.arc(a.x,a.y,a.radius,0,TAU);c.stroke();
      if(a.enemy&&a.combat.alive){c.strokeStyle='rgba(255,110,90,.18)';c.beginPath();c.arc(a.x,a.y,a.perception.sight,0,TAU);c.stroke();const AT=a.type.attack;if(AT.range){c.strokeStyle='rgba(255,110,90,.45)';c.beginPath();c.arc(a.x,a.y,AT.range,0,TAU);c.stroke();}}}
    for(const p of this.projectiles.list){c.strokeStyle='rgba(255,255,120,.9)';c.beginPath();c.arc(p.x,p.y,p.hitRadius,0,TAU);c.stroke();}
    for(const h of this.hitboxes){c.fillStyle=`rgba(${h.col},.22)`;c.strokeStyle=`rgba(${h.col},.9)`;c.beginPath();c.moveTo(h.x,h.y);c.arc(h.x,h.y,h.r,h.a-h.half,h.a+h.half);c.closePath();c.fill();c.stroke();}}
  // Em espaço de tela: barras de vida e estados dos inimigos, números de dano
  drawScreen(c,cam,v){const vv=expand(v,40);c.textAlign='center';c.textBaseline='middle';
    for(const e of this.enemies){const cb=e.combat;if(e._big||!inRect(vv,e.x,e.y)||e.alpha<0.05)continue;const hp=cb.attrs.hp,mx=cb.attrs.get('hpMax');if(cb.alive&&hp>=mx&&this.time-cb.engagedT>4&&!e.target)continue;
      const sp=cam.toScreen(e.x,e.y-46*e.type.scale*(1-0.72*cb.down)),w=34,x=sp.x-w/2,y=sp.y;c.globalAlpha=e.alpha;c.fillStyle='rgba(10,8,14,.72)';rrect(c,x-1,y-1,w+2,6,3);c.fill();
      c.fillStyle=cb.alive?'#e2425c':'#6a6470';rrect(c,x,y,Math.max(0,w*hp/mx),4,2);c.fill();
      let ix=sp.x-((cb.status.list.size-1)*9)/2;c.font='9px "Segoe UI",system-ui,sans-serif';for(const k of cb.status.list.keys()){const D=STATUS_DEFS[k];c.fillStyle=D.color;c.fillText(D.icon,ix,y-6);ix+=9;}c.globalAlpha=1;}
    this.fx.drawTexts(c,cam);}
  debugPanel(){const g=this.g,p=g.player,pc=p.combat,f=v=>(v*100).toFixed(0)+'%';
    const attrs=cb=>{const a=cb.attrs;return`  vida ${a.hp.toFixed(0)}/${a.get('hpMax')} · energia ${a.en.toFixed(0)}/${a.get('enMax')}\n  res física ${f(a.get('resFisica'))} · mágica ${f(a.get('resMagica'))} · cósmica ${f(a.get('resCosmica'))}\n  res mental ${f(a.get('resMental'))}* · psíquica ${f(a.get('resPsiquica'))}*\n  defesa ${a.get('defesa')} · força ${a.get('forca')} · concentração ${a.get('concentracao')} · precisão ${a.get('precisao')}\n  estados: ${[...cb.status.list.values()].map(s=>STATUS_DEFS[s.key].label+(s.dur===Infinity?'':' '+(s.dur-s.t).toFixed(1)+'s')).join(', ')||'—'}`;};
    const near=this.enemies.filter(e=>e.combat.alive).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    let t=`DANO E RESISTÊNCIAS\nJogador · ${pc.stateLabel()}\n${attrs(pc)}\n`;
    if(near)t+=`\nInimigo mais próximo: ${near.name} (${near.type.short})\n  estado: ${(NPC_STATES[near.brain.stateName]||{}).label} · distância ${Math.round(Math.hypot(near.x-p.x,near.y-p.y))} px\n${attrs(near.combat)}\n`;
    t+=`\nÚltimos danos (▸ causado · ◂ recebido):\n${this.log.map(s=>' '+s).join('\n')||' —'}\n\nEventos:\n${this.notes.map(s=>' '+s).join('\n')||' —'}\n\n* preparadas para etapas futuras`;return t;}
}

