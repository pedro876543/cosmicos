/* ---------- 8RI. MANIPULAÇÃO TEMPORAL — ETAPA 16A (V0.16A) ----------
   Núcleo temporal (Chrono, em g._chrono): campos de tempo (parado/lento), fluxo próprio por entidade (acelerado), ciclos e âncora.
   O tempo é escalado por entidade, nunca pela velocidade global do jogo: atores (atualização e combate), corpos físicos,
   projéteis, partículas e zonas de efeito leem o fator de tempo do lugar onde estão (Chrono.k). A pausa dos menus continua
   independente (o jogo só avança no estado 'playing').
   Registro seletivo: só entidades perto da Mira, só quando algo muda (posição, vida, estados, integridade, aparência), por
   12 s, com limite de entidades e de registros por entidade. Objetos guardam o estado anterior no instante do dano.
   Habilidades 01–07: Paralisação, Desaceleração, Aceleração, Reversão individual, Reversão territorial, Âncora e Ciclo temporal. */

ABILITY_CATEGORIES.tempo={label:'Manipulação temporal',color:'#f7c780'};
Object.assign(STATUS_DEFS,{
  paralisiaTemporal:{label:'Paralisia temporal',icon:'⧗',color:'#f7c780',blocks:{move:true,act:true,defend:true,dodge:true},stack:'max',cancelOn:['derrotado']},
  cicloTemporal:{label:'Ciclo temporal',icon:'↻',color:'#f7c780',blocks:{move:true,act:true,defend:true,dodge:true},stack:'max',cancelOn:['derrotado']},
  tempoAcelerado:{label:'Tempo acelerado',icon:'»',color:'#ffd27a',stack:'refresh',cancelOn:['derrotado']},
  tempoLento:{label:'Tempo lento',icon:'«',color:'#c9b38a',stack:'refresh',cancelOn:['derrotado']},
});
const T_KEYS=new Set(['paralisiaTemporal','cicloTemporal','tempoAcelerado','tempoLento','derrotado']);
const TLIM={hist:12,snapDt:0.5,fineDt:0.1,fineN:40,maxTrack:180,R:560,fineR:380,maxFields:6,perEnt:30,anchorLife:90,anchorN:60,loopN:10,maxImp:420};
const TGOLD='247,199,128',TSC='237,37,78',TPALE='255,236,220';
let TSEQ=0;const tid=e=>e._tid||(e._tid=++TSEQ);
const tResume=e=>{if(e.ai)e.ai.path=null;if(e.npc&&!e.enemy&&e.brain&&e.brain.set){try{e.brain.set('idle',{dur:0.4});}catch(err){}}};
const chronoOf=g=>g._chrono||(g._chrono=new Chrono(g));

class Chrono{
  constructor(g){this.g=g;this.T=0;this.fields=[];this.ent=new Map();this.loops=[];this.anchor=null;this.hist=new Map();this.sAcc=0;this.fAcc=0;
    this.frozenA=new Set();this.frozenB=new Map();this.mute=0;this.seq=0;}
  // ---- fator de tempo de uma entidade (0 = parada, <1 lenta, >1 acelerada) ----
  k(e){if(!e)return 1;if(e._tloop)return 0;let k=1;const g=this.g;
    if(e!==g.player&&!e.carried){for(const f of this.fields){if(f.ending)continue;const dx=e.x-f.x,dy=e.y-f.y;if(dx*dx+dy*dy>f.R*f.R)continue;k=Math.min(k,f.kind==='stop'?0:f.k);}
      if(k<1&&e.combat&&e.combat.attrs.get){let res=0;try{res=e.combat.attrs.get('resMagica')||0;}catch(err){}if(res>=0.5)k=Math.max(k,0.3);}}
    const o=this.ent.get(e);if(o)k*=o.k;return k;}
  kAt(x,y){let k=1;for(const f of this.fields){if(f.ending)continue;if(Math.hypot(x-f.x,y-f.y)<=f.R)k=Math.min(k,f.kind==='stop'?0:f.k);}return k;}
  busy(){return this.fields.length||this.ent.size||this.loops.length;}
  addField(o){if(this.fields.length>=TLIM.maxFields){const old=this.fields.shift();this.endField(old,true);}const f=Object.assign({id:++this.seq,t:0,ending:0,seed:Math.random()*99},o);this.fields.push(f);return f;}
  endField(f,quiet){const i=this.fields.indexOf(f);if(i>=0)this.fields.splice(i,1);const g=this.g;
    if(!quiet){g.combat.sfx.play(f.kind==='stop'?'tResume':'tSlowEnd',{x:f.x,y:f.y},0.8);VFX.timed(g.combat.fx,'tclockburst',{x:f.x,y:f.y,z:0,r:f.R,dur:0.6,seed:f.seed});}
    if(f.kind==='stop')g.abilities&&g.abilities.note&&!quiet&&g.abilities.note('Paralisação temporal encerrada: o tempo voltou a correr na região');}
  // ---- passo fixo (antes dos atores) ----
  update(dt){const g=this.g;this.T+=dt;
    for(const f of this.fields.slice()){f.t+=dt;if(f.t>=f.dur)this.endField(f);}
    for(const[e,o]of[...this.ent]){o.t+=dt;if(o.decay&&e.props&&e.state!=='destruido'&&!e._removed){g.objects.damage(e,(e.integrityMax||50)*o.decay*dt);}
      if(o.t>=o.dur||(e.combat&&!e.combat.alive)||(e.props&&(e.state==='destruido'))){this.ent.delete(e);if(e.combat)e.combat.status.remove(o.k>1?'tempoAcelerado':'tempoLento');}}
    this.updateLoops(dt);this.record(dt);
    if(this.anchor&&this.T-this.anchor.t>TLIM.anchorLife){this.anchor=null;g.abilities&&g.abilities.note('Âncora temporal desfeita: passou do limite de 90 s');}}
  // ---- atores parados: estado visível e posição guardada ----
  syncActors(){const g=this.g,now=new Set();for(const a of g.combat.allActors()){if(a===g.player||!a.combat)continue;if(this.k(a)===0&&!a._tloop&&a.combat.alive){now.add(a);if(!this.frozenA.has(a)){a.combat.status.add('paralisiaTemporal',{dur:Infinity,source:g.player});a._tfz={x:a.x,y:a.y,z:a.z||0,kv:{x:0,y:0}};}}}
    for(const a of this.frozenA)if(!now.has(a)){a.combat.status.remove('paralisiaTemporal');const F=a._tfz;a._tfz=null;if(F&&a.kv){const m=Math.hypot(a.kv.x,a.kv.y);if(m>TLIM.maxImp){a.kv.x*=TLIM.maxImp/m;a.kv.y*=TLIM.maxImp/m;}}tResume(a);}
    this.frozenA=now;}
  // ---- registro seletivo ----
  rec(e){let r=this.hist.get(e);if(!r){r={e,s:[],fine:[],sig:''};this.hist.set(e,r);tid(e);}return r;}
  snap(e){const g=this.g,T=this.T;
    if(e.combat){const c=e.combat,A=c.attrs;return{t:T,x:e.x,y:e.y,z:e.z||0,f:e.facing||0,hp:A.hp,en:A.en,alive:c.alive,st:[...c.status.list.values()].filter(s=>!T_KEYS.has(s.key)).map(s=>[s.key,s.dur===Infinity?Infinity:Math.max(0.1,s.dur-s.t),s.intensity])};}
    if(e instanceof PhysicsBody){const gone=e.state==='destruido'||!g.physics.bodies.includes(e);return{t:T,x:e.x,y:e.y,z:e.z||0,a:e.angle||0,gone,look:bodySnap(e),open:e.open};}
    return{t:T,static:true,state:e.state||'intacto',integ:e.integrity,gone:!!e._removed,open:e.open};}
  sig(e){if(e.combat){const c=e.combat;return`${(e.x/4)|0},${(e.y/4)|0},${c.attrs.hp|0},${c.alive},${[...c.status.list.keys()].filter(k=>!T_KEYS.has(k)).join('.')}`;}
    if(e instanceof PhysicsBody)return`${(e.x/4)|0},${(e.y/4)|0},${(e.z/4)|0},${e.state},${e.integrity|0},${e.material},${e._scl||1},${this.g.physics.bodies.includes(e)}`;
    return`${e.state},${e.integrity|0},${!!e._removed}`;}
  touch(e){if(this.mute||!e)return;const r=this.rec(e),s=this.sig(e);if(s===r.sig)return;r.sig=s;r.s.push(this.snap(e));this.trim(r);}
  trim(r){const lim=this.T-TLIM.hist;let i=0;while(i+1<r.s.length&&r.s[i+1].t<=lim)i++;if(i>0)r.s.splice(0,i);if(r.s.length>TLIM.perEnt)r.s.splice(1,r.s.length-TLIM.perEnt);}
  record(dt){const g=this.g,p=g.player;this.sAcc+=dt;this.fAcc+=dt;
    if(this.fAcc>=TLIM.fineDt){this.fAcc=0;const R2=TLIM.fineR*TLIM.fineR,T=this.T;
      const fine=e=>{if(e._tloop)return;const r=this.rec(e);r.fine.push([T,e.x,e.y,e.z||0,e.facing||e.angle||0]);if(r.fine.length>TLIM.fineN)r.fine.shift();};
      for(const a of g.combat.allActors())if(a!==p&&a.combat&&a.combat.alive&&(a.x-p.x)**2+(a.y-p.y)**2<R2)fine(a);
      for(const b of g.physics.bodies)if(!b.carried&&b.type==='dynamic'&&(b.x-p.x)**2+(b.y-p.y)**2<R2)fine(b);}
    if(this.sAcc<TLIM.snapDt)return;this.sAcc=0;const R2=TLIM.R*TLIM.R;
    for(const a of g.combat.allActors())if(a!==p&&a.combat&&(a.x-p.x)**2+(a.y-p.y)**2<R2)this.touch(a);
    for(const b of g.physics.bodies)if((b.x-p.x)**2+(b.y-p.y)**2<R2)this.touch(b);
    for(const r of this.hist.values()){const e=r.e;if(!e.combat&&!(e instanceof PhysicsBody))continue;if(e instanceof PhysicsBody&&!g.physics.bodies.includes(e))this.touch(e);this.trim(r);}
    if(this.hist.size>TLIM.maxTrack){const L=[...this.hist.values()].sort((a,b)=>Math.hypot(b.e.x-p.x,b.e.y-p.y)-Math.hypot(a.e.x-p.x,a.e.y-p.y));for(const r of L.slice(0,this.hist.size-TLIM.maxTrack)){if(r.e._tloop)continue;this.hist.delete(r.e);}}}
  stateAt(e,t){const r=this.hist.get(e);if(!r||!r.s.length)return null;let s=r.s[0];for(const q of r.s){if(q.t<=t)s=q;else break;}return s;}
  oldest(e){const r=this.hist.get(e);return r&&r.s.length?this.T-r.s[0].t:0;}
  stats(){let s=0,f=0;for(const r of this.hist.values()){s+=r.s.length;f+=r.fine.length;}return{entidades:this.hist.size,registros:s,posicoes:f,campos:this.fields.length,fluxos:this.ent.size,ciclos:this.loops.length,ancora:!!this.anchor};}
  // ---- aplicar um estado registrado (sem duplicar entidades) ----
  apply(e,s,o={}){const g=this.g,os=g.objects,RL=g.reality;if(!s)return'sem registro do estado anterior';this.mute++;try{
    if(e.combat){if(!e.combat.alive)return'derrotado: a reversão não traz alguém de volta';if(e._tloop)return'preso em um ciclo temporal';
      const f=g.world.findFree(s.x,s.y,(e.radius||6)+1),ok=Math.hypot(f.x-s.x,f.y-s.y)<40?f:{x:e.x,y:e.y};
      VFX.timed(g.combat.fx,'tghost',{x:e.x,y:e.y,z:0,to:{x:ok.x,y:ok.y},dur:0.6,h:(e.def&&e.def.body&&e.def.body.height)||30});
      e.x=e.px=ok.x;e.y=e.py=ok.y;e.z=s.z||0;e.vx=e.vy=0;if(e.kv){e.kv.x=e.kv.y=0;}e.facing=s.f;const A=e.combat.attrs;A.hp=Math.min(s.hp,A.get('hpMax'));if(s.en!=null)A.en=Math.min(s.en,A.get('enMax'));
      const want=new Map(s.st.map(q=>[q[0],q]));for(const k of[...e.combat.status.list.keys()])if(!T_KEYS.has(k)&&!want.has(k))e.combat.status.remove(k);
      for(const[k,d,i]of s.st)if(!e.combat.status.has(k))e.combat.status.add(k,{dur:d,intensity:i,source:null});
      if(RL&&RL.list)for(const E of RL.list.slice().reverse())if(E.target===e&&(E._ct||0)>s.t)RL.revert(E);
      tResume(e);if(e._tfz)e._tfz={x:e.x,y:e.y,z:e.z,kv:{x:0,y:0}};return null;}
    if(RL&&RL.list)for(const E of RL.list.slice().reverse())if(E.target===e&&(E._ct||0)>s.t)RL.revert(E);
    if(e instanceof PhysicsBody){const gone=e.state==='destruido'||!g.physics.bodies.includes(e);if(s.gone)return gone?null:'o registro é de quando já estava destruído';
      if(gone){if(xRebuildBlocked(g,e,g.player))return'lugar ocupado';os.restore(e);VFX.timed(g.combat.fx,'xrebuild',{x:s.x,y:s.y,z:0,dur:0.6,cols:(MATERIALS[s.look.material]||MATERIALS.concreto).debris||['#999'],seed:e.id});}
      if(e.carried)return'sendo carregado';bodyApply(e,s.look);e.x=e.px=s.x;e.y=e.py=s.y;e.z=e.pz=s.z;e.angle=e.pa=s.a;e.vx=e.vy=e.vz=e.av=0;e.sleeping=false;const F=this.frozenB.get(e);if(F){F.vx=F.vy=F.vz=F.av=0;F.ix=F.iy=0;}
      if(os._env&&os._env.fires)os._env.fires=os._env.fires.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)>14||(q._ct||0)<=s.t);return null;}
    // objeto do cenário
    if(e.props){const gone=!!e._removed||e.state==='destruido';if(s.gone)return null;
      if(gone&&xRebuildBlocked(g,e,g.player))return'lugar ocupado';
      if(gone||s.integ>e.integrity+0.5){os.restore(e);if(gone){const rr=os.reg.get(e.id);if(rr)VFX.timed(g.combat.fx,'xrebuild',{x:rr.orig.x,y:rr.orig.y,z:0,dur:0.6,cols:(MATERIALS[e.props.material]||MATERIALS.concreto).debris||['#999'],seed:e.id});}
        const lost=(e.integrityMax||0)-s.integ;if(lost>0.5)os.damage(e,lost);}
      if(e.setOpen&&s.open!=null&&e.open!==s.open)e.setOpen(s.open,true);return null;}
    return'alvo incompatível';}finally{this.mute--;}}
  // reverte uma região a t segundos atrás
  revertArea(x,y,R,t0,o={}){const g=this.g,p=g.player;let n=0,busy=0;const out=[];
    for(const r of[...this.hist.values()]){const e=r.e;if(e===p||e._summoned)continue;const s=this.stateAt(e,t0);if(!s)continue;
      const ex=e.props&&!(e instanceof PhysicsBody)?(g.objects.reg.get(e.id)||{orig:e}).orig.x:e.x,ey=e.props&&!(e instanceof PhysicsBody)?(g.objects.reg.get(e.id)||{orig:e}).orig.y:e.y;
      if(Math.hypot(ex-x,ey-y)>R&&!(s.x!=null&&Math.hypot(s.x-x,s.y-y)<=R))continue;if(this.sig(e)===r.s[r.s.length-1]&&false)continue;
      const before=this.sig(e);const why=this.apply(e,s);if(why==='lugar ocupado')busy++;else if(!why&&this.sig(e)!==before)n++;out.push(e);}
    // marcas e incêndios surgidos depois
    const E=g.objects._env;if(E){const inR=q=>Math.hypot(q.x-x,q.y-y)<=R&&(q._ct||0)>t0;const a=E.marks.length+E.fires.length;E.marks=E.marks.filter(q=>!inR(q));E.fires=E.fires.filter(q=>!inR(q));n+=a-(E.marks.length+E.fires.length)>0?1:0;}
    // alterações da realidade feitas depois (exceto as do Hex)
    const RL=g.reality;if(RL&&RL.list)for(const Ent of RL.list.slice().reverse()){const A=Ent.area;if(!A||Ent.hex||(Ent._ct||0)<=t0)continue;if(Math.hypot(A.x-x,A.y-y)<=R+(A.r||0)){RL.revert(Ent);n++;}}
    return{n,busy};}
  // ---- ciclos temporais ----
  startLoop(e,reps){const r=this.hist.get(e);if(!r||r.fine.length<10||e._tloop)return null;const P=r.fine.slice(-30),t0=P[0][0],D=P[P.length-1][0]-t0;if(D<0.8)return null;
    const L={e,P:P.map(q=>[q[0]-t0,q[1],q[2],q[3],q[4]]),D,reps,t:0};e._tloop=L;this.loops.push(L);if(e.combat)e.combat.status.add('cicloTemporal',{dur:Infinity,source:this.g.player});return L;}
  endLoop(L,why){const e=L.e,i=this.loops.indexOf(L);if(i>=0)this.loops.splice(i,1);e._tloop=null;const q=L.P[L.P.length-1];
    if(e.combat){e.combat.status.remove('cicloTemporal');tResume(e);}e.x=e.px=q[1];e.y=e.py=q[2];if(e instanceof PhysicsBody){e.z=e.pz=q[3];e.vx=e.vy=e.vz=0;e.sleeping=false;}}
  updateLoops(dt){for(const L of this.loops.slice()){const e=L.e;if((e.combat&&!e.combat.alive)||(e instanceof PhysicsBody&&(e.state==='destruido'||e.carried))){this.endLoop(L,'interrompido');continue;}
      L.t+=dt;if(L.t>=L.D*L.reps){this.endLoop(L,'fim');continue;}const u=L.t%L.D,P=L.P;let j=0;while(j+1<P.length&&P[j+1][0]<u)j++;const a=P[j],b=P[Math.min(j+1,P.length-1)],k=b[0]>a[0]?clamp((u-a[0])/(b[0]-a[0]),0,1):0;
      const nx=lerp(a[1],b[1],k),ny=lerp(a[2],b[2],k);if(u<0.12&&L.t>0.2){e.px=nx;e.py=ny;VFX.timed(this.g.combat.fx,'tclockburst',{x:nx,y:ny,z:0,r:14,dur:0.4,seed:1});}else{e.px=e.x;e.py=e.y;}
      e.x=nx;e.y=ny;if(e instanceof PhysicsBody){e.z=lerp(a[3],b[3],k);e.vx=e.vy=e.vz=0;}else{e.facing=a[4];e.vx=(b[1]-a[1])/Math.max(0.05,b[0]-a[0]);e.vy=(b[2]-a[2])/Math.max(0.05,b[0]-a[0]);}}}
}

// 8RI.1 Hooks do motor: combate, física, projéteis, partículas, zonas, objetos e registro da realidade
{const U=Combatant.prototype.update;Combatant.prototype.update=function(dt){const C=this.g._chrono;if(!C||!C.busy())return U.call(this,dt);const k=C.k(this.o);if(k===1)return U.call(this,dt);if(k<=0)return U.call(this,0);
  if(k>1){const n=Math.ceil(k);for(let i=0;i<n;i++)U.call(this,dt*k/n);return;}return U.call(this,dt*k);};}
{const ST=PhysicsWorld.prototype.step;PhysicsWorld.prototype.step=function(dt,actors){const g=window.SWP,C=g&&g._chrono;if(!C||!C.busy()&&!C.frozenB.size)return ST.call(this,dt,actors);
  const slow=[],now=new Set();
  for(const b of this.bodies){if(b.type!=='dynamic'||b.carried)continue;const k=C.k(b);
    if(k===0){now.add(b);let F=C.frozenB.get(b);if(!F){F={vx:b.vx,vy:b.vy,vz:b.vz,av:b.av,sl:b.sleeping,ix:0,iy:0};C.frozenB.set(b,F);}else{F.ix+=b.vx;F.iy+=b.vy;}F.im=b.invMass;F.ii=b.invI;b.invMass=0;b.invI=0;b.vx=b.vy=b.vz=b.av=0;b.sleeping=true;F.x=b.x;F.y=b.y;F.z=b.z;}
    else if(k<1)slow.push([b,k,b.vx,b.vy,b.vz,b.av,b.x,b.y,b.z,b.angle]);}
  const r=ST.call(this,dt,actors);
  for(const[b,F]of C.frozenB){if(now.has(b)){b.invMass=F.im;b.invI=F.ii;F.ix+=b.vx;F.iy+=b.vy;const m=Math.hypot(F.ix,F.iy);if(m>TLIM.maxImp){F.ix*=TLIM.maxImp/m;F.iy*=TLIM.maxImp/m;}b.vx=b.vy=b.vz=b.av=0;b.x=b.px=F.x;b.y=b.py=F.y;b.z=b.pz=F.z;b.sleeping=true;continue;}
    C.frozenB.delete(b);if(b.state==='destruido')continue;b.vx=F.vx+F.ix;b.vy=F.vy+F.iy;b.vz=F.vz;b.av=F.av;b.sleeping=false;}
  for(const[b,k,vx,vy,vz,av,x,y,z,a]of slow){b.x=x+(b.x-x)*k;b.y=y+(b.y-y)*k;b.z=Math.max(b.support||0,z+(b.z-z)*k);b.angle=a+(b.angle-a)*k;b.vx=vx+(b.vx-vx)*k;b.vy=vy+(b.vy-vy)*k;b.vz=vz+(b.vz-vz)*k;b.av=av+(b.av-av)*k;}
  return r;};}
{const PU=ProjectileSystem.prototype.update;ProjectileSystem.prototype.update=function(dt){const C=this.g._chrono;if(!C||!C.fields.length)return PU.call(this,dt);
  const groups=new Map(),all=this.list;for(const p of all){const k=C.kAt(p.x,p.y);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);}
  let out=[];for(const[k,L]of groups){if(k===0){for(const p of L)p._tstop=1;out=out.concat(L);continue;}for(const p of L)p._tstop=0;this.list=L;PU.call(this,dt*k);out=out.concat(this.list);}
  this.list=out.filter(p=>!p.dead);};}
{const FU=FxSystem.prototype.update;FxSystem.prototype.update=function(dt){const g=window.SWP,C=g&&g._chrono;if(!C||!C.fields.length)return FU.call(this,dt);
  const keep=[];for(const p of this.parts){const k=C.kAt(p.x,p.y);if(k<1)keep.push([p,k,p.x,p.y,p.z,p.age,p.vx,p.vy,p.vz]);}
  for(const q of keep){const p=q[0];p.age=-1e6;}FU.call(this,dt);
  for(const[p,k,x,y,z,age,vx,vy,vz]of keep){p.age=age+dt*k;p.x=x+(p.x-x)*k;p.y=y+(p.y-y)*k;p.z=z+(p.z-z)*k;if(k===0){p.vx=vx;p.vy=vy;p.vz=vz;}}};}
{const UZ=updateZones;updateZones=function(cs,dt){const C=cs.g._chrono;if(C&&(C.fields.length||cs.zones.some(z=>z._tk)))for(const z of cs.zones){if(z.custom==='xrestore'||z._tsys)continue;
    let k=z._tk&&z._tkUntil>C.T?z._tk:1;k*=C.kAt(z.x,z.y);if(k!==1){z.age+=dt*(k-1);z.acc+=dt*(k-1);}}
  return UZ(cs,dt);};}
{const OD=ObjectSystem.prototype.damage;ObjectSystem.prototype.damage=function(e,amt){const C=this.g._chrono;if(C&&e&&e.props&&!C.mute&&e.state!=='destruido')C.touch(e);return OD.call(this,e,amt);};}
{const RA=RealityLog.prototype.add;RealityLog.prototype.add=function(o){const E=RA.call(this,o);const C=this.g._chrono;if(E)E._ct=C?C.T:0;if(C&&E&&E.target&&!C.mute)C.touch(E.target);return E;};}
{const stamp=F=>function(...a){const r=F.apply(this,a);const C=a[0]&&a[0].g&&a[0].g._chrono;if(r&&r._ct==null)r._ct=C?C.T:0;return r;};envMark=stamp(envMark);envIgnite=stamp(envIgnite);}

// 8RI.2 Cadastro das habilidades 01–07
const T_ORIG=(ref,c=false)=>({canonico:c,tipo:c?'Canônico, adaptado para o jogo':'Adaptação original do jogo',ref});
const TEMPO_BASE=Object.assign({},SP_BASE,{categoria:'tempo',sub:'Manipulação temporal',anim:'weave',moveMul:0.7,preparo:0.35,recuperacao:0.25,intensidade:{fonte:'dominio'},
  cancelaEm:['estado','derrota'],compat:['barreira'],canais:['maos'],maos:'ambas',duracao:0,area:0,
  origem:T_ORIG('A Feiticeira Escarlate altera a realidade e, em histórias como The Children\'s Crusade e House of M, o curso dos acontecimentos; a manipulação direta do tempo aqui é uma mecânica criada para o jogo')});
Object.assign(ABILITY_DEFS,{
  mira_t_paralisacao:Object.assign({},TEMPO_BASE,{id:'mira_t_paralisacao',nome:'Paralisação Temporal',nomeEn:'Time Stop',icone:'mira_t_paralisacao',ativacao:'selecaoArea',alvo:'circulo',alcance:260,area:62,custo:30,recarga:16,duracao:6,
    desc:'Interrompe o fluxo do tempo numa região. Pessoas e inimigos ficam imóveis, projéteis ficam suspensos no ar, objetos param e partículas e efeitos ficam congelados. A Mira continua livre. Ao fim, ou ao usar de novo dentro da região, tudo retoma de onde parou.',
    vfx:'Domo dourado com relógio arcano de ponteiros parados, poeira suspensa e brilho escarlate nas bordas',sfx:'Batida grave e tique-taque que para',ambiente:'Golpes em objetos parados ficam guardados (com limite) e voltam quando o tempo retoma',
    evolucao:'Área cresce com o domínio; no Caos Absoluto dura 10 s.',origem:T_ORIG('Mecânica do jogo; inspirada em cenas em que a Feiticeira Escarlate congela pessoas e objetos (WandaVision, quadrinhos)',false)}),
  mira_t_desaceleracao:Object.assign({},TEMPO_BASE,{id:'mira_t_desaceleracao',nome:'Desaceleração Temporal',nomeEn:'Time Slow',icone:'mira_t_desaceleracao',ativacao:'selecaoArea',alvo:'circulo',alcance:280,area:80,custo:20,recarga:9,duracao:10,
    desc:'Deixa o tempo a 30% numa região, sem afetar a Mira. Pessoas, objetos, projéteis e efeitos ficam lentos; objetos seguros pela telecinese continuam livres. Use de novo dentro da região para desviar os projéteis lentos para o cursor, devolvê-los a quem atirou ou encerrar o campo.',
    vfx:'Ondas concêntricas lentas, relógio arcano girando devagar e imagens residuais',sfx:'Zumbido grave que se arrasta',ambiente:'Projéteis podem ser desviados durante a desaceleração',evolucao:'Área e duração crescem com o domínio.'}),
  mira_t_aceleracao:Object.assign({},TEMPO_BASE,{id:'mira_t_aceleracao',nome:'Aceleração Temporal',nomeEn:'Time Hasten',icone:'mira_t_aceleracao',ativacao:'selecaoAlvo',alvo:'qualquer',alcance:220,custo:16,recarga:7,duracao:6,tempoAlvo:true,
    desc:'Acelera o tempo próprio de um alvo por 6 s (2,5×). Numa pessoa, na Mira (clique nela) ou num inimigo: movimento, recuperação e expiração de estados temporários ficam mais rápidos. Num objeto: ele envelhece e se desgasta. Num ponto do chão: zonas e incêndios ali expiram mais depressa.',
    vfx:'Rastro de imagens residuais, ponteiros girando rápido',sfx:'Tique-taque acelerado',ambiente:'Desgaste de objetos, fim mais rápido de zonas e incêndios',evolucao:'Fator maior no Caos Absoluto (3,5×).'}),
  mira_t_reversao:Object.assign({},TEMPO_BASE,{id:'mira_t_reversao',nome:'Reversão Temporal',nomeEn:'Rewind',icone:'mira_t_reversao',ativacao:'selecaoAlvo',alvo:'qualquer',alcance:240,custo:18,recarga:6,tempoAlvo:true,
    desc:'Devolve uma pessoa, um inimigo ou um objeto a um estado registrado de 3, 6 ou 10 s atrás: posição, integridade, aparência, vida, estado físico, propriedades e estados temporários. Clique nos destroços para refazer um objeto destruído.',
    vfx:'Imagem residual voltando pelo caminho e relógio girando ao contrário',sfx:'Som invertido',ambiente:'Não traz de volta quem foi derrotado; lugar ocupado impede refazer objetos',evolucao:'—'}),
  mira_t_territorial:Object.assign({},TEMPO_BASE,{id:'mira_t_territorial',nome:'Reversão Territorial',nomeEn:'Local Rewind',icone:'mira_t_territorial',ativacao:'selecaoArea',alvo:'circulo',alcance:240,area:90,custo:32,recarga:16,preparo:0.6,
    desc:'Devolve uma pequena região ao estado de 3, 6 ou 10 s atrás: objetos destruídos voltam (sem duplicar), pessoas e inimigos recuperam posição, vida e estados, marcas e incêndios novos somem e alterações da realidade feitas depois são desfeitas. Nunca reverte a Mira nem o progresso do jogo.',
    vfx:'Relógio gigante girando ao contrário e fragmentos voltando ao lugar',sfx:'Rebobinar grave',ambiente:'Lugares ocupados ficam sem refazer',evolucao:'Área cresce com o domínio.'}),
  mira_t_ancora:Object.assign({},TEMPO_BASE,{id:'mira_t_ancora',nome:'Âncora Temporal',nomeEn:'Time Anchor',icone:'mira_t_ancora',ativacao:'toque',alvo:'proprio',alcance:0,area:220,custo:14,recarga:3,preparo:0.4,
    desc:'Registra este momento num relógio arcano no chão (a Mira e o que está a 220 px). Use de novo para voltar àquele estado (posição, vida e estados da Mira e o estado dos objetos e pessoas registrados) ou para cancelar a âncora. Dura até 90 s. A energia gasta não volta.',
    vfx:'Relógio arcano dourado no chão, com fio de luz até a Mira',sfx:'Sino suave ao registrar; rebobinar ao voltar',ambiente:'Objetos destruídos depois são refeitos; nada é duplicado',evolucao:'—'}),
  mira_t_ciclo:Object.assign({},TEMPO_BASE,{id:'mira_t_ciclo',nome:'Ciclo Temporal',nomeEn:'Time Loop',icone:'mira_t_ciclo',ativacao:'selecaoArea',alvo:'circulo',alcance:240,area:60,custo:24,recarga:14,
    desc:'Pessoas, inimigos e objetos na área repetem os últimos 3 s do que fizeram, 3 vezes (4 no Caos Absoluto), até 10 alvos. Presos no ciclo, não atacam nem agem. No fim, voltam ao presente e retomam a rotina.',
    vfx:'Rastro dourado do caminho repetido e relógio piscando a cada volta',sfx:'Eco repetido',ambiente:'Quem não se mexeu nos últimos segundos fica parado no lugar durante o ciclo',evolucao:'—'}),
});
const T_IDS=['mira_t_paralisacao','mira_t_desaceleracao','mira_t_aceleracao','mira_t_reversao','mira_t_territorial','mira_t_ancora','mira_t_ciclo'];
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(T_IDS.filter(i=>!A.disponiveis.includes(i)));
 ABILITY_SETS.push({id:'tempo',nome:'Manipulação temporal',slots:Array(10).fill(null)});A.sets[ABILITY_SETS.length-1]=T_IDS.slice();}
const T_SET_IDX=ABILITY_SETS.length-1;
const tAbs=m=>!!(m._abs&&m._abs.active);
// seleção de alvo: a própria Mira, destroços e pontos do chão também valem para Aceleração e Reversão
{const CF=AbilityManager.prototype.confirm;AbilityManager.prototype.confirm=function(){const T=this.targeting;if(!T||!T.def.tempoAlvo||T.mode!=='alvo')return CF.call(this);
  const g=this.g,w=g.mouseWorld,D=T.def,o=this.o;let e=Targeting.pick(g,w.x,w.y,'qualquer');
  if(!e&&Math.hypot(w.x-o.x,w.y-(o.z||0)-14-o.y)<20)e=o;
  if(!e){let bd=16;for(const{e:q,orig}of g.objects.reg.values()){if(!(q.state==='destruido'||q._removed))continue;const d=Math.hypot(orig.x-w.x,orig.y-w.y);if(d<bd){bd=d;e=q;}}}
  if(!e&&D.id==='mira_t_aceleracao')e={_point:true,x:w.x,y:w.y};
  if(!e){this.fail(D,'nenhum alvo sob o cursor');return true;}const ex=e.props&&e._removed?(g.objects.reg.get(e.id)||{orig:e}).orig.x:e.x,ey=e.props&&e._removed?(g.objects.reg.get(e.id)||{orig:e}).orig.y:e.y;
  if(Math.hypot(ex-o.x,ey-o.y)>this.reach(D)){this.fail(D,`alvo fora do alcance (máximo ${Math.round(this.reach(D))})`);return true;}
  if(this.start(D,{target:e}))this.targeting=null;return true;};}

// 8RI.3 Comportamentos
const tRefund=(m,D)=>{if(!m.infinite()){const A=m.o.combat.attrs;A.en=Math.min(A.get('enMax'),A.en+m.cost(D));}};
const tFieldAt=(C,kind,x,y)=>C.fields.find(f=>f.kind===kind&&f.src===C.g.player&&Math.hypot(x-f.x,y-f.y)<=f.R);
const tTargetName=e=>e===SWP_PLAYER()?'a Mira':e.name||(e.props&&e.props.name)||e.kind||'alvo';
function SWP_PLAYER(){return window.SWP&&SWP.player;}
function tSecondsMenu(m,title,fn,at,maxBack){const opts=[3,6,10].map(s=>({label:`Voltar ${s} s`,disabled:maxBack!=null&&maxBack<0.4,fn:()=>fn(s)}));CtxMenu.open(m.g,title,[maxBack!=null?`Registro disponível: até ${Math.min(10,maxBack).toFixed(1)} s atrás`:'Escolha quanto voltar'],opts,at);}
Object.assign(ABILITY_BEHAVIORS,{
  mira_t_paralisacao:{execute(m,r){const g=m.g,C=chronoOf(g),p=r.target,ex=tFieldAt(C,'stop',p.x,p.y);
      if(ex){tRefund(m,r.def);C.endField(ex);return;}
      const R=m.areaOf(r.def)*m.power(),dur=tAbs(m)?10:r.def.duracao+m.lv(r.def.id)*0.4;C.addField({kind:'stop',k:0,x:p.x,y:p.y,R,dur,src:g.player});
      g.combat.sfx.play('tStop',p,1);VFX.timed(g.combat.fx,'tclockburst',{x:p.x,y:p.y,z:0,r:R,dur:0.7,seed:1});g.camera.addTrauma(0.12);
      m.note(`Paralisação Temporal: ${dur.toFixed(0)} s — use de novo dentro da região para restaurar o tempo`);m.gainXp(r.def.id,3);}},
  mira_t_desaceleracao:{execute(m,r){const g=m.g,C=chronoOf(g),p=r.target,ex=tFieldAt(C,'slow',p.x,p.y);
      if(ex){tRefund(m,r.def);const PJ=()=>g.combat.projectiles.list.filter(q=>!q.dead&&Math.hypot(q.x-ex.x,q.y-ex.y)<=ex.R);
        CtxMenu.open(g,'Desaceleração Temporal',[`${PJ().length} projétil(eis) no campo`],[
          {label:'Desviar os projéteis para o cursor',fn:()=>{const w=g.mouseWorld;let n=0;for(const q of PJ()){const d=norm(w.x-q.x,w.y-q.y);q.dx=d.x;q.dy=d.y;q.team=g.player.combat.team;q.owner=g.player;q.hitSet.clear();q.traveled=Math.max(0,q.traveled-80);q.t=Math.min(q.t,0.2);n++;}m.note(`${n} projétil(eis) desviado(s)`);}},
          {label:'Devolver os projéteis a quem atirou',fn:()=>{let n=0;for(const q of PJ()){const o0=q.owner;q.dx=-q.dx;q.dy=-q.dy;q.team=g.player.combat.team;q.owner=g.player;q.hitSet.clear();q.traveled=0;q.t=0;n++;}m.note(`${n} projétil(eis) devolvido(s)`);}},
          {label:'Encerrar a desaceleração',fn:()=>C.endField(ex)}],p);return;}
      const R=m.areaOf(r.def)*m.power(),dur=r.def.duracao+m.lv(r.def.id)*0.6,k=tAbs(m)?0.18:0.3;C.addField({kind:'slow',k,x:p.x,y:p.y,R,dur,src:g.player});
      g.combat.sfx.play('tSlow',p,1);m.note(`Desaceleração Temporal: tempo a ${Math.round(k*100)}% por ${dur.toFixed(0)} s`);m.gainXp(r.def.id,3);}},
  mira_t_aceleracao:{execute(m,r){const g=m.g,C=chronoOf(g),e=r.target,k=tAbs(m)?3.5:2.5,dur=r.def.duracao;
      if(e._point){let n=0;for(const z of g.combat.zones)if(!z._tsys&&z.custom!=='xrestore'&&Math.hypot(z.x-e.x,z.y-e.y)<=(z.r||20)+30){z._tk=k*2;z._tkUntil=C.T+dur;n++;}
        const E=g.objects._env;if(E)for(const f of E.fires)if(Math.hypot(f.x-e.x,f.y-e.y)<40){f.dur=Math.max(f.t,f.t+(f.dur-f.t)/(k*2));n++;}
        if(!n){tRefund(m,r.def);m.fail(r.def,'nada temporário naquele ponto (zonas, incêndios)');return;}VFX.timed(g.combat.fx,'tclockburst',{x:e.x,y:e.y,z:0,r:30,dur:0.5,seed:3});m.note(`Aceleração Temporal: ${n} efeito(s) temporário(s) expirando mais depressa`);return;}
      if(e.props&&!e.combat){if(e.state==='destruido'||e._removed){tRefund(m,r.def);m.fail(r.def,'objeto já destruído');return;}C.ent.set(e,{k,t:0,dur,decay:tAbs(m)?0.16:0.1});C.touch(e);m.note(`Aceleração Temporal: ${tTargetName(e)} envelhece por ${dur} s`);}
      else if(e.combat){if(!e.combat.alive){tRefund(m,r.def);m.fail(r.def,'alvo derrotado');return;}C.ent.set(e,{k,t:0,dur});e.combat.status.add('tempoAcelerado',{dur,source:m.o});m.note(`Aceleração Temporal: ${tTargetName(e)} a ${k}× por ${dur} s`);}
      else{tRefund(m,r.def);m.fail(r.def,'alvo incompatível');return;}
      g.combat.sfx.play('tFast',e,1);m.gainXp(r.def.id,3);}},
  mira_t_reversao:{execute(m,r){const g=m.g,C=chronoOf(g),e=r.target;tRefund(m,r.def);
      if(e===m.o){m.fail(r.def,'a Mira não pode reverter a si mesma (use a Âncora Temporal)');return;}
      if(!C.hist.get(e)){m.fail(r.def,'sem registro: o alvo estava longe da Mira ou não mudou');return;}
      tSecondsMenu(m,`Reversão Temporal: ${tTargetName(e)}`,s=>{const D=r.def;if(!m.infinite()&&!m.o.combat.spend(m.cost(D))){m.fail(D,'energia insuficiente');return;}
        const why=C.apply(e,C.stateAt(e,C.T-s));if(why){tRefund(m,D);m.fail(D,why);return;}g.combat.sfx.play('tRewind',e,1);VFX.timed(g.combat.fx,'tclockburst',{x:e.x,y:e.y,z:0,r:22,dur:0.6,seed:5,rev:1});m.note(`Reversão Temporal: ${tTargetName(e)} voltou ${s} s`);m.gainXp(D.id,3);},e,C.oldest(e));}},
  mira_t_territorial:{execute(m,r){const g=m.g,C=chronoOf(g),p=r.target,R=m.areaOf(r.def)*m.power();tRefund(m,r.def);
      tSecondsMenu(m,'Reversão Territorial',s=>{const D=r.def;if(!m.infinite()&&!m.o.combat.spend(m.cost(D))){m.fail(D,'energia insuficiente');return;}
        const res=C.revertArea(p.x,p.y,R,C.T-s);g.combat.sfx.play('tRewind',p,1.2);VFX.timed(g.combat.fx,'tclockburst',{x:p.x,y:p.y,z:0,r:R,dur:0.9,seed:7,rev:1});g.camera.addTrauma(0.1);
        m.note(`Reversão Territorial (${s} s): ${res.n} alteração(ões) desfeita(s)${res.busy?` · ${res.busy} lugar(es) ocupado(s)`:''}`);m.gainXp(D.id,4);},p,null);}},
  mira_t_ancora:{execute(m,r){const g=m.g,C=chronoOf(g),o=m.o;
      const make=()=>{const R=r.def.area,ents=new Map();for(const a of g.combat.allActors())if(a!==o&&a.combat&&a.combat.alive&&Math.hypot(a.x-o.x,a.y-o.y)<=R&&ents.size<TLIM.anchorN)ents.set(a,C.snap(a));
          for(const b of g.physics.bodies)if(Math.hypot(b.x-o.x,b.y-o.y)<=R&&ents.size<TLIM.anchorN)ents.set(b,C.snap(b));
          for(const{e,orig}of g.objects.reg.values())if(!(e instanceof PhysicsBody)&&Math.hypot(orig.x-o.x,orig.y-o.y)<=R&&ents.size<TLIM.anchorN)ents.set(e,C.snap(e));
          C.anchor={t:C.T,x:o.x,y:o.y,R,me:C.snap(o),ents};g.combat.sfx.play('tAnchor',o,1);m.note(`Âncora Temporal registrada (${ents.size} entidade(s)) — use de novo para voltar ou cancelar`);m.gainXp(r.def.id,2);};
      if(!C.anchor){make();return;}tRefund(m,r.def);const A=C.anchor,ago=C.T-A.t;
      CtxMenu.open(g,'Âncora Temporal',[`Registrada há ${ago.toFixed(0)} s · ${A.ents.size} entidade(s)`],[
        {label:'Voltar à âncora (20 de energia)',fn:()=>{if(!m.infinite()&&!o.combat.spend(20)){m.fail(r.def,'energia insuficiente');return;}let n=0,busy=0;
          for(const[e,s]of A.ents){const b0=C.sig(e),why=C.apply(e,s);if(!why&&C.sig(e)!==b0)n++;else if(why==='lugar ocupado')busy++;}
          const s=A.me,f=g.world.findFree(s.x,s.y,(o.radius||6)+1);VFX.timed(g.combat.fx,'tghost',{x:o.x,y:o.y,z:0,to:{x:f.x,y:f.y},dur:0.6,h:30});o.x=o.px=f.x;o.y=o.py=f.y;o.vx=o.vy=0;
          const Aa=o.combat.attrs;Aa.hp=Math.max(Aa.hp,Math.min(s.hp,Aa.get('hpMax')));for(const[k]of[...o.combat.status.list])if(!T_KEYS.has(k)&&!s.st.some(q=>q[0]===k)&&STATUS_DEFS[k]&&(STATUS_DEFS[k].blocks||STATUS_DEFS[k].dmgTakenMul>1))o.combat.status.remove(k);
          g.camera.snap(o.x,o.y-16,g.world);g.combat.sfx.play('tRewind',o,1.2);VFX.timed(g.combat.fx,'tclockburst',{x:o.x,y:o.y,z:0,r:60,dur:0.8,seed:9,rev:1});C.anchor=null;
          m.note(`De volta à âncora: ${n} entidade(s) voltaram ao estado registrado${busy?` · ${busy} lugar(es) ocupado(s)`:''}`);}},
        {label:'Registrar uma nova âncora aqui',fn:()=>{if(!m.infinite()&&!o.combat.spend(m.cost(r.def))){m.fail(r.def,'energia insuficiente');return;}make();}},
        {label:'Cancelar a âncora',fn:()=>{C.anchor=null;m.note('Âncora Temporal cancelada');}}],{x:o.x,y:o.y});}},
  mira_t_ciclo:{execute(m,r){const g=m.g,C=chronoOf(g),p=r.target,R=m.areaOf(r.def)*m.power(),reps=tAbs(m)?4:3;let n=0,still=0;
      const cand=[];for(const a of g.combat.allActors())if(a!==m.o&&a.combat&&a.combat.alive&&Math.hypot(a.x-p.x,a.y-p.y)<=R)cand.push(a);
      for(const b of g.physics.bodies)if(b.type==='dynamic'&&!b.carried&&Math.hypot(b.x-p.x,b.y-p.y)<=R)cand.push(b);
      for(const e of cand.slice(0,TLIM.loopN)){const L=C.startLoop(e,reps);if(L)n++;else still++;}
      if(!n){tRefund(m,r.def);m.fail(r.def,'ninguém na área tem 1 s de movimento registrado');return;}
      g.combat.sfx.play('tLoop',p,1);VFX.timed(g.combat.fx,'tclockburst',{x:p.x,y:p.y,z:0,r:R,dur:0.6,seed:11});m.note(`Ciclo Temporal: ${n} alvo(s) repetem os últimos segundos ${reps} vezes`);m.gainXp(r.def.id,3);}},
});

// 8RI.4 Desenho: campos, relógios arcanos, imagens residuais, âncora e ciclos
function drawArcClock(c,x,y,R,t,spd,a,rev,seed){const ry=R*0.6;c.save();c.globalAlpha=a;c.strokeStyle=`rgba(${TGOLD},.85)`;c.lineWidth=Math.max(0.6,R*0.012);
  c.beginPath();c.ellipse(x,y,R,ry,0,0,TAU);c.stroke();c.beginPath();c.ellipse(x,y,R*0.84,ry*0.84,0,0,TAU);c.stroke();
  for(let i=0;i<12;i++){const an=i*TAU/12,l=i%3?0.08:0.15;c.beginPath();c.moveTo(x+Math.cos(an)*R*0.84,y+Math.sin(an)*ry*0.84);c.lineTo(x+Math.cos(an)*R*(0.84-l),y+Math.sin(an)*ry*(0.84-l));c.stroke();}
  for(let i=0;i<12;i++){const an=i*TAU/12+0.26;drawGlyph(c,x+Math.cos(an)*R*0.92,y+Math.sin(an)*ry*0.92-1,Math.max(1.4,R*0.035),an,(seed|0)+i);}
  const h1=(rev?-1:1)*t*spd*0.08+(seed||0),h2=(rev?-1:1)*t*spd+(seed||0)*2;c.strokeStyle=`rgba(${TSC},.9)`;c.lineWidth=Math.max(0.8,R*0.02);
  c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(h1)*R*0.45,y+Math.sin(h1)*ry*0.45);c.stroke();c.strokeStyle=`rgba(${TPALE},.9)`;c.lineWidth=Math.max(0.6,R*0.012);
  c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(h2)*R*0.7,y+Math.sin(h2)*ry*0.7);c.stroke();c.restore();}
VFX.TIMED_DRAW.tclockburst=function(c,e,u,t){const k=1-u,R=e.r*(0.6+0.4*smooth01(u));c.save();c.globalCompositeOperation='lighter';drawArcClock(c,e.x,e.y,R,t,e.rev?-9:9,k*0.9,e.rev,e.seed);VFX.glow(c,e.x,e.y,R*0.5,TGOLD,0.25*k);c.restore();};
VFX.TIMED_DRAW.tghost=function(c,e,u,t){const k=1-u,H=e.h||30;c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const q=i/4,x=lerp(e.x,e.to.x,q*u*1.5>1?1:q*u*1.5),y=lerp(e.y,e.to.y,q*u*1.5>1?1:q*u*1.5);
    c.fillStyle=`rgba(${TGOLD},${0.18*k*(1-q*0.5)})`;c.beginPath();c.ellipse(x,y-H*0.5,H*0.18,H*0.5,0,0,TAU);c.fill();}c.strokeStyle=`rgba(${TGOLD},${0.6*k})`;c.lineWidth=0.8;c.setLineDash([3,3]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.to.x,e.to.y);c.stroke();c.setLineDash([]);c.restore();};
function drawChrono(c,g,t,lw){const C=g._chrono;if(!C)return;c.save();
  for(const f of C.fields){const a=Math.min(1,f.t/0.35)*Math.min(1,(f.dur-f.t)/0.5),R=f.R,ry=R*0.6;
    if(f.kind==='stop'){c.fillStyle=`rgba(40,26,40,${0.16*a})`;c.beginPath();c.ellipse(f.x,f.y,R,ry,0,0,TAU);c.fill();c.globalCompositeOperation='lighter';
      c.strokeStyle=`rgba(${TGOLD},${0.55*a})`;c.lineWidth=1.4*lw;c.beginPath();c.ellipse(f.x,f.y,R,ry,0,0,TAU);c.stroke();c.strokeStyle=`rgba(${TSC},${0.35*a})`;c.lineWidth=4*lw;c.stroke();
      drawArcClock(c,f.x,f.y,R*0.55,0,0,0.55*a,0,f.seed);const r=new RNG((f.seed*997)|0),n=Math.round(6+12*arcQ());
      for(let i=0;i<n;i++){const an=r.next()*TAU,d=Math.sqrt(r.next())*R*0.95,z=r.range(4,40);VFX.glow(c,f.x+Math.cos(an)*d,f.y+Math.sin(an)*d*0.6-z,1.6,i%3?TGOLD:TPALE,0.7*a);}
      c.globalCompositeOperation='source-over';}
    else{c.globalCompositeOperation='lighter';for(let j=0;j<3;j++){const q=((t*0.12+j/3)%1),rr=R*(0.3+0.7*q);c.strokeStyle=`rgba(${TGOLD},${0.35*a*(1-q)})`;c.lineWidth=1.2*lw;c.beginPath();c.ellipse(f.x,f.y,rr,rr*0.6,0,0,TAU);c.stroke();}
      c.strokeStyle=`rgba(${TGOLD},${0.45*a})`;c.lineWidth=1*lw;c.setLineDash([6*lw,5*lw]);c.beginPath();c.ellipse(f.x,f.y,R,ry,0,0,TAU);c.stroke();c.setLineDash([]);
      drawArcClock(c,f.x,f.y,R*0.4,t,0.6,0.4*a,0,f.seed);c.globalCompositeOperation='source-over';}}
  // projéteis suspensos: halo dourado
  c.globalCompositeOperation='lighter';for(const p of g.combat.projectiles.list)if(p._tstop)VFX.glow(c,p.x,p.y-p.z,p.radius*3+2,TGOLD,0.35+0.15*Math.sin(t*4));
  // entidades paradas, aceleradas e em ciclo
  for(const a of C.frozenA){const H=30;c.strokeStyle=`rgba(${TGOLD},.55)`;c.lineWidth=0.8*lw;c.beginPath();c.ellipse(a.x,a.y-(a.z||0)-H*0.5,9,H*0.55,0,0,TAU);c.stroke();}
  for(const[e,o]of C.ent){if(o.k<=1)continue;const vx=e.vx||0,vy=e.vy||0,sp=Math.hypot(vx,vy);if(e.combat&&sp>10){for(let i=1;i<=3;i++){c.fillStyle=`rgba(${TGOLD},${0.16/i})`;c.beginPath();c.ellipse(e.x-vx*0.035*i,e.y-vy*0.035*i-15,6,15,0,0,TAU);c.fill();}}
    drawArcClock(c,e.x,e.y+2,10,t,14,0.6,0,e.id||1);}
  for(const L of C.loops){const P=L.P;c.strokeStyle=`rgba(${TGOLD},.45)`;c.lineWidth=1*lw;c.setLineDash([4*lw,3*lw]);c.beginPath();P.forEach((q,i)=>i?c.lineTo(q[1],q[2]):c.moveTo(q[1],q[2]));c.stroke();c.setLineDash([]);
    const e=L.e,u=(L.t%L.D)/L.D;VFX.glow(c,e.x,e.y-(e.combat?16:(e.z||0)+4),6+4*Math.sin(u*TAU),TGOLD,0.45);}
  // âncora
  const A=C.anchor;if(A){const a=0.55+0.15*Math.sin(t*3);drawArcClock(c,A.x,A.y,22,t,1.5,a,0,3);const p=g.player;c.strokeStyle=`rgba(${TGOLD},.25)`;c.lineWidth=0.8*lw;c.setLineDash([2*lw,4*lw]);c.beginPath();c.moveTo(A.x,A.y);c.lineTo(p.x,p.y);c.stroke();c.setLineDash([]);}
  c.restore();}
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);drawChrono(c,g,t,1/cam.zoom);};}
Object.assign(ICON_COLORS,{mira_t_paralisacao:'#f7c780',mira_t_desaceleracao:'#e0c79a',mira_t_aceleracao:'#ffd27a',mira_t_reversao:'#f2a07a',mira_t_territorial:'#f08a7a',mira_t_ancora:'#f7d9a0',mira_t_ciclo:'#f0b880'});
{const clock=(c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.32,0,TAU);c.stroke();};
 Object.assign(ICON_DRAW,{
  mira_t_paralisacao:tkIcon((c,s)=>{clock(c,s);c.beginPath();c.moveTo(s/2,s/2);c.lineTo(s/2,s*0.3);c.moveTo(s/2,s/2);c.lineTo(s*0.64,s/2);c.stroke();c.fillRect(s*0.78,s*0.12,s*0.05,s*0.16);c.fillRect(s*0.86,s*0.12,s*0.05,s*0.16);}),
  mira_t_desaceleracao:tkIcon((c,s)=>{clock(c,s);c.beginPath();c.moveTo(s/2,s/2);c.lineTo(s*0.62,s*0.34);c.stroke();c.beginPath();c.moveTo(s*0.2,s*0.86);c.lineTo(s*0.1,s*0.8);c.lineTo(s*0.2,s*0.74);c.stroke();}),
  mira_t_aceleracao:tkIcon((c,s)=>{clock(c,s);c.beginPath();c.moveTo(s/2,s/2);c.lineTo(s*0.7,s*0.42);c.stroke();for(const d of[0,0.1]){c.beginPath();c.moveTo(s*(0.76+d),s*0.76);c.lineTo(s*(0.86+d),s*0.84);c.lineTo(s*(0.76+d),s*0.92);c.stroke();}}),
  mira_t_reversao:tkIcon((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.32,Math.PI*0.6,Math.PI*2.4);c.stroke();c.beginPath();c.moveTo(s*0.3,s*0.86);c.lineTo(s*0.32,s*0.72);c.lineTo(s*0.2,s*0.74);c.stroke();c.beginPath();c.arc(s/2,s*0.45,s*0.07,0,TAU);c.fill();}),
  mira_t_territorial:tkIcon((c,s)=>{c.beginPath();c.ellipse(s/2,s*0.62,s*0.38,s*0.18,0,0,TAU);c.stroke();c.beginPath();c.arc(s/2,s*0.4,s*0.18,Math.PI*0.6,Math.PI*2.3);c.stroke();c.beginPath();c.moveTo(s*0.38,s*0.56);c.lineTo(s*0.36,s*0.46);c.lineTo(s*0.28,s*0.52);c.stroke();}),
  mira_t_ancora:tkIcon((c,s)=>{c.beginPath();c.moveTo(s/2,s*0.18);c.lineTo(s/2,s*0.82);c.moveTo(s*0.34,s*0.3);c.lineTo(s*0.66,s*0.3);c.stroke();c.beginPath();c.arc(s/2,s*0.6,s*0.24,0.2,Math.PI-0.2);c.stroke();c.beginPath();c.arc(s/2,s*0.18,s*0.06,0,TAU);c.stroke();}),
  mira_t_ciclo:tkIcon((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.3,0.3,TAU-0.3);c.stroke();c.beginPath();c.moveTo(s*0.8,s*0.4);c.lineTo(s*0.8,s*0.58);c.lineTo(s*0.66,s*0.52);c.stroke();c.beginPath();c.arc(s/2,s/2,s*0.12,0,TAU);c.stroke();}),
 });}
Object.assign(SFX,{
  tStop:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:220,f1:55,dur:0.7,g:0.14*g,a:0.005});for(let i=0;i<3;i++)S.tone(o,t+0.12+i*0.16*(1+i*0.4),{type:'square',f0:1800,f1:1700,dur:0.02,g:0.02*g,lp:2500});},
  tResume:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:60,f1:240,dur:0.5,g:0.1*g,a:0.02});},
  tSlow:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:180,f1:70,dur:1.2,g:0.09*g,a:0.05});},
  tSlowEnd:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:70,f1:180,dur:0.4,g:0.06*g,a:0.02});},
  tFast:(S,o,t,g)=>{for(let i=0;i<6;i++)S.tone(o,t+i*0.05,{type:'square',f0:1500,f1:1400,dur:0.015,g:0.02*g,lp:2600});S.tone(o,t,{type:'sine',f0:300,f1:900,dur:0.3,g:0.05*g});},
  tRewind:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:900,f1:200,dur:0.45,g:0.05*g,lp:1800,a:0.1});S.tone(o,t+0.05,{type:'sine',f0:400,f1:120,dur:0.5,g:0.08*g});},
  tAnchor:(S,o,t,g)=>{for(const[f,d]of[[784,0],[1046,0.12]])S.tone(o,t+d,{type:'sine',f0:f,f1:f,dur:0.9,g:0.05*g,a:0.01});},
  tLoop:(S,o,t,g)=>{for(let i=0;i<3;i++)S.tone(o,t+i*0.18,{type:'triangle',f0:520,f1:380,dur:0.16,g:0.05*g/(i+1)});},
});
