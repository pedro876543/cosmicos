/* ---------- 8ZM. ECOS DO CAOS: A EVOLUÇÃO DA MIRA (V0.20 e V0.21) ----------
   Vencer lutas junta essência. Com a essência cheia e a luta terminada, um eco (cristal) aparece perto da Mira: F ou o botão de ação abre a
   escolha de 1 entre 3 melhorias. Cada melhoria tem 3 níveis, vale para sempre e fica em `swp_ecos` (separado por modo). Só para a Mira.
   ECOS: dados de cada melhoria; `t(v)` monta o texto, e `v(...)` mostra "antes → depois" quando é subida de nível.
   Combinações (`dupla`) e ecos raros (`raro`) têm nível único e ficam em 08zn; os raros têm fila própria (`s.pr`, `s.ofr`).
   EcoSystem (g.ecos): `r(id)` dá o nível (0 = não tem), `ganha(n)` soma essência, `oferta` guarda as 3 opções até a escolha (recarregar o jogo
   não sorteia de novo). Os efeitos passivos só atingem inimigos: `area()` não fere pessoas nem quebra objetos. */
const ECO_KEY='swp_ecos',ECO_MAX=3;
const ecoNeed=n=>Math.min(8,4+Math.floor(n/2));
const ECO_PESO={tank:3,cvGuarda:3,sorcerer:2,cvFeiticeiro:2};
const ECO_COR={Disparo:'255,122,132',Rajada:'255,158,94',Defesa:'143,208,255',Movimento:'150,236,196',Telecinese:'228,164,255',Essência:'255,214,122',Combinação:'255,206,150',Raro:'122,226,214'};
const ECOS={
  ricochete:{nome:'Ricochete',grupo:'Disparo',n:[1,2,3],t:v=>`O disparo que acerta salta para outro inimigo perto, com metade da força. Saltos: ${v([1,2,3])}.`,
    ic:'<path d="M3 18 9 8l5 9 4-11"/><path d="M14 5.5 18 6l.8 4"/><circle cx="3" cy="18" r="1.4"/>'},
  marca:{nome:'Marca Carmesim',grupo:'Disparo',n:[14,22,32],t:v=>`Cada disparo marca o inimigo. Na 5ª marca, ele explode e fere quem está em volta: ${v([14,22,32])} de dano.`,
    ic:'<circle cx="12" cy="12" r="7.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.6"/>'},
  eco:{nome:'Eco Arcano',grupo:'Disparo',n:[1.5,1.8,2.1],t:v=>`Usar um poder fortalece os 3 disparos seguintes: dano +${v([50,80,110])}%.`,
    ic:'<path d="M12 4v16"/><path d="M8 7.5a6 6 0 0 0 0 9M4.5 5a10 10 0 0 0 0 14M16 7.5a6 6 0 0 1 0 9M19.5 5a10 10 0 0 1 0 14"/>'},
  fragmentos:{nome:'Fragmentos Vivos',grupo:'Rajada',n:[4,5,6],t:v=>`A rajada bem carregada se parte ao acertar: ${v([4,5,6])} fragmentos perseguem os inimigos perto.`,
    ic:'<path d="m12 8 3.5 4-3.5 4-3.5-4z"/><path d="M12 5V2M12 22v-3M5 12H2M22 12h-3M6.5 6.5l-2-2M19.5 19.5l-2-2M17.5 6.5l2-2M4.5 19.5l2-2"/>'},
  concentracao:{nome:'Concentração',grupo:'Rajada',n:[1.3,1.55,1.8],t:v=>`Segurar o ataque carrega a rajada ${v([30,55,80])}% mais rápido, gastando a mesma energia no total.`,
    ic:'<circle cx="12" cy="12" r="3.2"/><path d="M3 5c4 0 5 2 6 4M21 5c-4 0-5 2-6 4M3 19c4 0 5-2 6-4M21 19c-4 0-5-2-6-4"/>'},
  retaliacao:{nome:'Retaliação',grupo:'Defesa',n:[10,16,24],t:v=>`Bloquear um golpe com o escudo solta uma onda que empurra os inimigos e causa ${v([10,16,24])} de dano.`,
    ic:'<path d="M9 4 3.5 6v6c0 4 2.5 6.5 5.5 8 3-1.5 5.5-4 5.5-8V6z"/><path d="M17.5 7.5c1.5 3 1.5 6 0 9M20.5 5.5c2 4.5 2 8.5 0 13"/>'},
  folego:{nome:'Segundo Fôlego',grupo:'Defesa',n:[150,110,70],t:v=>`Um golpe que derrotaria a Mira a deixa de pé, com ${v([25,35,45])}% da vida. Volta a funcionar após ${v([150,110,70])} s.`,
    ic:'<path d="M12 20S4 15 4 9.5A4.200 4.200 0 0 1 12 7.5a4.200 4.200 0 0 1 8 2C20 15 12 20 12 20z"/><path d="M12 15.5V10M9.5 12 12 9.5l2.5 2.5"/>'},
  rastro:{nome:'Rastro de Caos',grupo:'Movimento',n:[6,9,13],t:v=>`A esquiva deixa um rastro que queima os inimigos: ${v([6,9,13])} de dano a cada meio segundo.`,
    ic:'<path d="M3 17c3-1 3-4 6-4s3 3 6 2 3-5 6-6"/><path d="M7 9c0-2 1.5-2.5 1.5-4.5C10.5 6 11 7.5 10.5 9M14 9.5c0-1.5 1-2 1-3.5 1.5 1 2 2.200 1.5 3.5"/>'},
  reflexo:{nome:'Reflexo Escarlate',grupo:'Movimento',n:[1.5,2,2.5],t:v=>`Esquivar no instante do golpe deixa os inimigos perto lentos por ${v([1.5,2,2.5])} s e devolve ${v([12,18,24])} de energia.`,
    ic:'<circle cx="13" cy="13" r="7.5"/><path d="M13 9v4l2.5 2M2 8h4M1.5 12H4M2.5 16h2M11 3h4"/>'},
  impacto:{nome:'Impacto Instável',grupo:'Telecinese',n:[14,22,32],t:v=>`O que a telecinese arremessa estoura ao bater: ${v([14,22,32])} de dano nos inimigos em volta.`,
    ic:'<path d="m3.5 9 5-2.5 5 2.5v5.5l-5 2.5-5-2.5zM3.5 9l5 2.5 5-2.5M8.5 11.5V17"/><path d="m17 8 1-3M18.5 12H22M17 16l1.5 3"/>'},
  sede:{nome:'Sede do Caos',grupo:'Essência',n:[12,18,25],t:v=>`Derrotar um inimigo devolve ${v([12,18,25])} de energia e ${v([3,5,8])} de vida.`,
    ic:'<path d="M12 3c3.5 4.5 5.5 7 5.5 10.5a5.5 5.5 0 0 1-11 0C6.5 10 8.5 7.5 12 3z"/><path d="M12 11v5M9.5 13.5h5"/>'},
  furia:{nome:'Fúria Carmesim',grupo:'Essência',n:[1.2,1.35,1.5],t:v=>`Com a vida abaixo de 35%, todos os poderes ficam ${v([20,35,50])}% mais fortes.`,
    ic:'<path d="M12 21c-4 0-6.5-2.5-6.5-6 0-4 3-5 3.5-9 2.5 1 3.5 3 3.5 5 1-.5 1.5-1.5 1.5-3 2.5 2 4.5 4 4.5 7 0 3.5-2.5 6-6.5 6z"/>'},
};
const ecoMax=id=>ECOS[id].max||ECO_MAX;
const ecoIcon=(id,s)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ECOS[id].ic}</svg>`;
const ecoTxt=(id,lv,up)=>ECOS[id].t(L=>{const f=x=>String(x).replace('.',',');return`<b>${up&&lv>1?`${f(L[lv-2])} → `:''}${f(L[lv-1])}</b>`;});
const ecoPips=(lv,m=3)=>`<span class="ep">${[1,2,3].slice(0,m).map(i=>`<i${i<=lv?' class="on"':''}></i>`).join('')}</span>`;
Object.assign(SFX,{
  ecoNasce:(S,o,t,g)=>{for(const[f,d]of[[196,0],[294,0.14],[392,0.28],[587,0.42]])S.tone(o,t+d,{type:'triangle',f0:f,dur:0.9,g:0.08*g,a:0.03});S.hiss(o,t,{dur:0.7,g:0.03*g,type:'bandpass',f:900,f1:3200,q:2});},
  ecoPega:(S,o,t,g)=>{for(const[f,d]of[[262,0],[392,0.07],[523,0.14],[784,0.24],[1046,0.36]])S.tone(o,t+d,{type:'triangle',f0:f,dur:1,g:0.09*g,a:0.01});S.tone(o,t,{f0:70,f1:140,dur:0.7,g:0.2*g,a:0.05});},
  ecoMarca:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:520,f1:90,dur:0.28,g:0.09*g,lp:1800});S.tone(o,t,{f0:120,f1:45,dur:0.3,g:0.24*g});},
  ecoOnda:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:240,f1:80,dur:0.35,g:0.16*g});S.hiss(o,t,{dur:0.25,g:0.08*g,f:1400,f1:300});},
  ecoReflexo:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:1200,f1:300,dur:0.5,g:0.09*g});S.tone(o,t+0.05,{type:'triangle',f0:600,f1:150,dur:0.6,g:0.07*g});},
  ecoFolego:(S,o,t,g)=>{S.tone(o,t,{f0:60,f1:220,dur:0.6,g:0.26*g,a:0.02});for(const[f,d]of[[330,0.1],[494,0.22],[659,0.34]])S.tone(o,t+d,{type:'triangle',f0:f,dur:0.9,g:0.08*g,a:0.02});},
});

class EcoSystem{
  constructor(g){this.g=g;this.s={ess:0,n:0,pend:0,pr:0,r:{},of:null,ofr:null,src:{},dica:false};try{const d=JSON.parse(localStorage.getItem(Platform.key(ECO_KEY))||'null');if(d&&d.r)Object.assign(this.s,d);}catch(e){}
    for(const id in this.s.r)if(!ECOS[id])delete this.s.r[id];for(const k of['of','ofr'])if(this.s[k]&&!this.s[k].every(id=>this.pode(id)))this.s[k]=null;
    this.orb=null;this.calmo=0;this.t=0;this.trilha=[];this.cargas=0;this.cdOnda=this.cdRefl=this.cdFol=this._f=0;this.sel=0;this.build();
    g.bus.on('combat:defeat',({a})=>{if(a.enemy&&!a._big)this.derrotou(a);});}
  save(){try{localStorage.setItem(Platform.key(ECO_KEY),JSON.stringify(this.s));}catch(e){}}
  get on(){return this.g.charId==='mira';}
  r0(id){return this.s.r[id]||0;}
  r(id){return this.on?this.r0(id):0;}
  val(id){const k=this.r(id);return k?ECOS[id].n[k-1]:0;}
  // ids comuns (com as combinações) ou raros; níveis que a Mira tem e o máximo
  ids(raro){return Object.keys(ECOS).filter(id=>!!ECOS[id].raro===!!raro);}
  tem(raro){return this.ids(raro).reduce((n,id)=>n+this.r0(id),0);}
  teto(raro){return this.ids(raro).reduce((n,id)=>n+ecoMax(id),0);}
  get cheio(){return this.tem()+this.s.pend>=this.teto();}
  get espera(){return this.s.pend+this.s.pr;}
  pode(id){const D=ECOS[id];return!!D&&this.r0(id)<ecoMax(id)&&(!D.dupla||D.dupla.every(q=>this.r0(q)>0));}
  // ---- essência e ecos ----
  derrotou(a){const p=this.g.player;if(!this.on||!p.combat.alive||a.combat.team===p.combat.team)return;
    const k=this.r('sede');if(k){Mech.energy(this.g,p,[12,18,25][k-1]);Mech.heal(this.g,p,[3,5,8][k-1]);fxConverge(this.g.combat.fx,p.x,p.y,13,26,7,['255,80,100','255,214,122'],{dur:0.35,dz:8});}
    if(a._treino||this.g.training.invulnerable||this.g.training.infiniteEnergy)return;this.ganha(ECO_PESO[a.typeKey]||1,a);}
  ganha(n,a){if(!this.on||this.cheio)return;const S=this.s;S.ess+=n;let need;while(S.ess>=(need=ecoNeed(S.n))&&!this.cheio){S.ess-=need;S.n++;S.pend++;}if(this.cheio)S.ess=0;this.save();this.hud();
    if(a){const fx=this.g.combat.fx;VFX.embers(fx,a.x,a.y,12,VFX_PAL.absoluto,4+n*2,{spd:50,up:90});fx.text(a.x,a.y,30,'+essência','#ffd67a',10,1);}
    if(!S.dica){S.dica=true;this.save();this.g.hud.toast('Essência do Caos','Vencer lutas enche a linha dourada abaixo da energia. Quando ela encher, a Mira evolui.');}}
  // vitórias que dão um eco inteiro, uma vez só (valem também as que já estavam no salvamento)
  fontes(){const g=this.g,S=this.s;let n=0;const da=(k,q)=>{if(!S.src[k]){S.src[k]=1;n+=q;}};if(g.quests)for(const D of QUESTS)if(g.quests.done[D.id])da(D.id,1);if(g.cave&&g.cave.s.venceu){da('colosso',2);if(!S.src.raro){S.src.raro=1;this.ganhaRaro();}}
    if(!n)return;for(;n>0&&!this.cheio;n--)S.pend++;this.save();this.hud();}
  ganhaRaro(){const S=this.s;if(!this.on||this.tem(true)+S.pr>=this.teto(true))return false;S.pr++;this.save();this.hud();return true;}
  // 3 opções: uma que ela já tem (se houver), às vezes uma combinação liberada, e o resto de grupos diferentes
  sorteia(raro){const S=this.s,k=raro?'ofr':'of';if(S[k]&&S[k].length)return S[k];const pool=this.ids(raro).filter(id=>this.pode(id)),dup=pool.filter(id=>ECOS[id].dupla),com=pool.filter(id=>!ECOS[id].dupla),out=[];
    const tira=L=>{if(!L.length)return;const novos=L.filter(id=>!out.some(o=>ECOS[o].grupo===ECOS[id].grupo)),B=novos.length?novos:L;out.push(B[(Math.random()*B.length)|0]);};
    if(dup.length&&Math.random()<0.6)tira(dup);const tem=com.filter(id=>this.r0(id)>0);if(tem.length>=2)tira(tem);for(const L of[com,dup])while(out.length<3&&L.some(id=>!out.includes(id)))tira(L.filter(id=>!out.includes(id)));S[k]=out;this.save();return out;}
  // ---- passo fixo ----
  livre(){const g=this.g,p=g.player;if(!this.on||!p.combat.alive||p._pocket||(g.cena&&g.cena.on)||(g.cave&&(g.cave.busy||g.cave.luta&&g.cave.luta.on)))return false;const d=g.abilities&&g.abilities.dim;if(d&&(d.astral||d.possess))return false;
    return!g.combat.enemies.some(e=>e.combat.alive&&e.target===p&&Math.hypot(e.x-p.x,e.y-p.y)<420);}
  update(dt){const g=this.g,p=g.player;this.t+=dt;for(const k of['cdOnda','cdRefl','cdFol'])if(this[k]>0){this[k]-=dt;if(k==='cdFol'&&this[k]<=0&&this.r('folego')&&p.combat.alive)g.combat.fx.text(p.x,p.y,48,'Segundo Fôlego pronto','#8fd0ff',10,1.4);}
    if((this._s=(this._s||0)+dt)>0.5){this._s=0;if(this.on!==this._on){this._on=this.on;this.hud();if(!this.on)this.orb=null;}if(this.on&&this.livre())this.fontes();}
    this.calmo=this.livre()?this.calmo+dt:0;if(this.orb&&(!this.espera||Math.hypot(this.orb.x-p.x,this.orb.y-p.y)>360||!this.on))this.orb=null;
    if(!this.orb&&this.espera>0&&this.calmo>1.1)this.nasce();if(this.orb)this.orb.t+=dt;this.extras(dt);
    this.rastro(dt);this.caca(dt);}
  nasce(){const g=this.g,p=g.player,a=p.facing||0;let f=null;for(const d of[0,0.8,-0.8,1.6,-1.6,2.6]){const x=p.x+Math.cos(a+d)*46,y=p.y+Math.sin(a+d)*40,q=g.world.findFree(x,y,9);if(q&&Math.hypot(q.x-p.x,q.y-p.y)<80&&!g.combat.segBlocked(p.x,p.y,q.x,q.y,10)){f=q;break;}}if(!f)f={x:p.x,y:p.y};
    this.orb={ecoOrb:true,raro:this.s.pr>0,name:this.s.pr>0?'Eco do Colosso':'Eco do Caos',x:f.x,y:f.y,t:0,collider:{type:'circle',x:f.x,y:f.y,r:9},outline(){}};const C=g.combat;C.sfx.play('ecoNasce',this.orb,1);VFX.embers(C.fx,f.x,f.y,8,VFX_PAL.absoluto,14,{spd:60,up:100});
    g.hud.toast(this.orb.raro?'Um eco raro: o coração do colosso':'Um eco do caos apareceu',Platform.cel?'Chegue perto do cristal e toque em Absorver.':'Chegue perto do cristal e aperte F.');}
  // ---- efeitos ----
  inimigos(x,y,r){const p=this.g.player;return this.g.combat.enemies.filter(e=>e.combat.alive&&!e._rHid&&!e._pocket&&e.combat.team!==p.combat.team&&Math.hypot(e.x-x,e.y-y)<r+(e.radius||6));}
  area(x,y,r,dmg,o={}){const g=this.g,p=g.player,L=this.inimigos(x,y,r);for(const e of L){if(e===o.menos)continue;const d=Math.hypot(e.x-x,e.y-y),dir=d>1?norm(e.x-x,e.y-y):{x:0,y:1};g.combat.damage.apply(e,{type:'energetico',amount:dmg*(e._big?1:clamp(1.15-d/(r*2),0.6,1)),dir,knock:o.force||120,stagger:o.stagger||0.15,source:p,origin:{x,y},label:o.label,eco:true});}return L;}
  acertou(t,h,rec){const P=h.proj;if(!P||!t.enemy||rec.final<=0)return;const g=this.g,C=g.combat,bas=P.ability==='basico';if(!bas&&!P.marca)return;
    if(bas&&this.r('ricochete')&&P.tag!=='rajada')this.salta(t,P.damage*0.5,this.val('ricochete'),[t]);if(P.forte&&this.r('orbita'))this.estilhaca(t);
    const m=this.val('marca');if(m&&t.combat.alive){t._ecoM=(t._ecoM||0)+(P.tag==='rajada'?3:1);t._ecoT=this.t;if(t._ecoM>=5){t._ecoM=0;C.fx.burst('cBloom',t.x,t.y,14,{scale:0.75});C.sfx.play('ecoMarca',t,1);this.area(t.x,t.y,44,m,{label:'Marca Carmesim',force:170,stagger:0.25});if(this.r('cadeia'))this.cadeia(t);}}}
  // disparo extra que sai de um ponto qualquer, sem passar pela colisão no lugar da Mira
  solta(x,y,z,a,o){const g=this.g,Ps=g.combat.projectiles;let q=null;Ps.collide=()=>{};try{q=Ps.fire(g.player,'disparo_carmesim',a,Object.assign({ability:'eco'},o));}finally{delete Ps.collide;}if(!q)return null;q.x=x+Math.cos(a)*4;q.y=y+Math.sin(a)*4;q.z=z;q.origin={x,y};q.trail.length=0;return q;}
  salta(t,dmg,n,ja){if(n<=0)return;const L=this.inimigos(t.x,t.y,120).filter(e=>!ja.includes(e)&&!this.g.combat.segBlocked(t.x,t.y,e.x,e.y,12)).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y)),e=L[0];if(!e)return;
    const q=this.solta(t.x,t.y,12,Math.atan2(e.y-t.y,e.x-t.x),{damage:dmg,range:170,radius:1.8,hitRadius:4,force:40,onHit:(pr,a)=>this.salta(a,dmg,n-1,ja.concat(a))});if(q){q.marca=this.r('cadeia')>0;for(const x of ja)q.hitSet.add(x);q.eco={alvo:e,giro:9};}}
  // rajada carregada que acerta: fragmentos que perseguem
  parte(P){if(P.radius>=10.9&&this.r('punho'))this.cai(P.x,P.y);if(P.radius<7.9||!this.r('fragmentos'))return;if(this.r('tempestade'))this.puxa(P);else this.solta3(P,1);}
  solta3(P,k){const n=this.val('fragmentos');const dmg=P.damage*(0.07+0.01*this.r('fragmentos'))*k,a0=Math.random()*TAU,g=this.g;
    for(let i=0;i<n;i++){const q=this.solta(P.x-P.dx*6,P.y-P.dy*6,13,a0+i*TAU/n,{damage:dmg,range:260,radius:2.2,hitRadius:5,speed:300,force:50});if(q){q.life=1.4;q.eco={alvo:null,giro:11,espera:0.12};}}g.combat.fx.burst('cOrbStage',P.x,P.y,13,{scale:1.1});}
  caca(dt){for(const q of this.g.combat.projectiles.list){const E=q.eco;if(!E||q.dead)continue;if(E.espera>0){E.espera-=dt;continue;}
    if(!E.alvo||!E.alvo.combat.alive){let b=null,bd=150;for(const e of this.inimigos(q.x,q.y,150)){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d<bd&&!q.hitSet.has(e)){b=e;bd=d;}}E.alvo=b;if(!b)continue;}
    const a=Math.atan2(q.dy,q.dx),w=angDiff(a,Math.atan2(E.alvo.y-q.y,E.alvo.x-q.x)),n=a+clamp(w,-E.giro*dt,E.giro*dt);q.dx=Math.cos(n);q.dy=Math.sin(n);}}
  bloqueou(){const d=this.val('retaliacao');if(this.cdFol>0&&this.r('fortaleza'))this.cdFol=Math.max(0.01,this.cdFol-6);if(!d||this.cdOnda>0)return;this.cdOnda=1.2;const g=this.g,p=g.player;g.combat.fx.burst('waveRing',p.x,p.y,8,{scale:1.1});g.combat.fx.burst('cGround',p.x,p.y,4,{scale:0.8});g.combat.fx.distort(p.x,p.y,56,0.35);g.combat.sfx.play('ecoOnda',p,1);this.area(p.x,p.y,56,d,{label:'Retaliação',force:320,stagger:0.35});}
  esquivou(h){const k=this.r('reflexo');if(!k||this.cdRefl>0||!h.source||!h.source.enemy&&!h.source._big)return;this.cdRefl=1.5;const g=this.g,p=g.player,dur=[1.5,2,2.5][k-1],C=chronoOf(g);Mech.energy(g,p,[12,18,24][k-1]);
    for(const e of this.inimigos(p.x,p.y,150)){e.combat.status.add('tempoLento',{dur,source:p});if(!e._big&&!C.ent.has(e))C.ent.set(e,{t:0,k:0.35,dur});}
    g.combat.fx.text(p.x,p.y,48,'Reflexo!','#96ecc4',13,1);g.combat.fx.distort(p.x,p.y,110,0.5);g.combat.sfx.play('ecoReflexo',p,1);this.brilho=0.6;if(this.r('passo'))this.copia();}
  rastro(dt){const g=this.g,p=g.player,A=p.combat.action,d=this.val('rastro');if(d&&A&&A.kind==='dodge'){const u=this.trilha[this.trilha.length-1];if(!u||u.t>0.5||Math.hypot(u.x-p.x,u.y-p.y)>9)if((p.z||0)<20)this.trilha.push({x:p.x,y:p.y,t:0,s:Math.random()*9});}
    if(!this.trilha.length)return;for(const q of this.trilha)q.t+=dt;while(this.trilha.length&&this.trilha[0].t>1.7)this.trilha.shift();if(!d||!p.combat.alive)return;
    for(const e of g.combat.enemies){if(!e.combat.alive||e.combat.team===p.combat.team||(e.z||0)>14||this.t<(e._ecoR||0))continue;if(this.trilha.some(q=>Math.hypot(q.x-e.x,q.y-e.y)<12+(e.radius||6))){e._ecoR=this.t+0.5;g.combat.damage.apply(e,{type:'energetico',amount:d,source:p,dir:{x:0,y:1},knock:0,stagger:0.05,label:'Rastro de Caos',eco:true});}}}
  arremesso(e){const d=this.val('impacto');if(this.r('orbita'))this.cargas=3;if(!d)return;const r=30+5*this.r('impacto');this.g.combat.fx.burst('cBurst',e.x,e.y,(e.z||0)+5,{scale:0.9});this.g.combat.sfx.play('ecoMarca',e,0.9);this.area(e.x,e.y,r+(e.r||Math.max(e.hw||4,e.hd||4)),d,{label:'Impacto Instável',force:200,stagger:0.3,menos:e.combat?e:null});}
  fofo(){return this.r('folego')>0&&this.cdFol<=0;}
  renasce(){const g=this.g,p=g.player,k=this.r('folego'),A=p.combat.attrs;this.cdFol=ECOS.folego.n[k-1];A.hp=Math.max(A.hp,A.get('hpMax')*[0.25,0.35,0.45][k-1]);for(const s of['derrubado','atordoado'])p.combat.status.remove(s);p.combat.status.add('invulneravel',{dur:1.6,source:'eco'});g.hud._hw=null;
    g.combat.fx.burst('cBloom',p.x,p.y,14,{scale:1.3});g.combat.fx.distort(p.x,p.y,120,0.6);g.combat.fx.text(p.x,p.y,50,'Segundo Fôlego','#ffd67a',14,1.6);g.combat.sfx.play('ecoFolego',p,1);g.camera.addTrauma(0.4);this.area(p.x,p.y,80,8,{label:'Segundo Fôlego',force:420,stagger:this.r('fortaleza')?2:0.5});if(this.r('fortaleza')&&g.abilities.ward){const W=g.abilities.ward;W.broken=0;W.pool=W.shieldMax();}}
  get furia(){const k=this.r('furia');if(!k)return 1;const A=this.g.player.combat.attrs;return this.g.player.combat.alive&&A.hp<=A.get('hpMax')*(this.r('pacto')?0.6:0.35)?ECOS.furia.n[k-1]:1;}
  // ---- telas ----
  build(){const E=document.getElementById('enBar'),b=document.createElement('div');b.id='ecoBar';b.innerHTML='<i></i><b></b>';E.insertAdjacentElement('afterend',b);this.bar=b;
    const k=document.createElement('div');k.id='ecoDlg';k.className='overlay hidden';k.setAttribute('role','dialog');k.setAttribute('aria-label','Escolher um eco do caos');document.body.appendChild(k);this.dlg=k;
    k.addEventListener('click',e=>{const c=e.target.closest('[data-e]');if(!c)return;const v=c.dataset.e;if(v==='ok')this.escolhe();else if(v==='refaz')this.refaz(c);else if(v==='no')this.fecha();else if(v==='fim')this.fechaLista();else this.marca(+v);});
    addEventListener('keydown',e=>{const lista=this.lista,g=this.g;if(!lista&&g.state!=='eco')return;const c=e.code;let ok=true;if(lista){if(c==='Escape'||c==='Enter')this.fechaLista();else ok=c!=='Tab';}
      else if(e.repeat);else if(/^(Digit|Numpad)[123]$/.test(c))this.marca(+c.slice(-1)-1);else if(c==='ArrowLeft'||c==='KeyA')this.marca((this.sel+this.op.length-1)%this.op.length);else if(c==='ArrowRight'||c==='KeyD')this.marca((this.sel+1)%this.op.length);else if(c==='Enter'||c==='KeyF')this.escolhe();else if(c==='Escape')this.fecha();else ok=c!=='Tab';
      if(ok){e.preventDefault();e.stopImmediatePropagation();}},true);
    const t=document.getElementById('btnTutPause');if(t){const q=document.createElement('button');q.className='btn';q.id='btnEcos';q.textContent='Ecos do Caos';q.onclick=()=>this.abreLista();t.insertAdjacentElement('beforebegin',q);this.btn=q;}this.hud();}
  hud(){const S=this.s,on=this.on;this.bar.style.display=on?'':'none';if(this.btn)this.btn.style.display=on?'':'none';if(!on)return;this.bar.firstChild.style.width=(this.cheio||this.espera?100:S.ess/ecoNeed(S.n)*100)+'%';this.bar.classList.toggle('tem',this.espera>0);this.bar.lastChild.textContent=this.espera>1?this.espera:'';}
  abre(){const g=this.g;if(!this.espera||g.state!=='playing')return;this.prepara();if(g.touch)g.touch.release();g.input.down.clear();g.input.mouse.buttons.fill(false);g.abilities.focusLost('escolha de eco');g.state='eco';g.canvas.style.cursor='default';this.desenha();this.t0=performance.now();}
  get op(){return(this.rara?this.s.ofr:this.s.of)||[];}
  prepara(){this.rara=this.s.pr>0;this.sorteia(this.rara);this.sel=0;}
  carta(id,i){const lv=this.r0(id)+1,D=ECOS[id];return`<button type="button" class="ec${i===this.sel?' on':''}" data-e="${i}" aria-pressed="${i===this.sel}" style="--c:${ECO_COR[D.grupo]}"><span class="ei">${ecoIcon(id,34)}</span><span class="eg">${D.dupla?D.dupla.map(q=>ECOS[q].nome).join(' + '):D.raro?'Raro':D.grupo}</span><strong>${D.nome}</strong><span class="ed">${ecoTxt(id,lv,true)}</span><span class="el">${D.dupla?'Combinação':D.raro?'Poder do colosso':`${ecoPips(lv)}${lv>1?`Sobe para o nível ${lv}`:'Novo'}`}</span></button>`;}
  desenha(){const L=this.op,n=this.espera,R=this.rara;this.dlg.innerHTML=`<div class="ew"><h2>${R?'Eco do Colosso':'Eco do Caos'}</h2><p>${R?'O coração do colosso oferece um poder raro.':'Escolha uma melhoria para a Mira.'} ${n>1?`Você tem ${n} escolhas.`:'Ela vale para sempre.'}</p><div class="er">${L.map((id,i)=>this.carta(id,i)).join('')}</div><div class="row"><button class="btn primary" data-e="ok">Escolher ${ECOS[L[this.sel]].nome}</button><button class="btn" data-e="no">Decidir depois</button></div></div>`;this.dlg.classList.remove('hidden');}
  marca(i){const L=this.op;if(this.g.state!=='eco'||!L[i])return;this.sel=i;[...this.dlg.querySelectorAll('.ec')].forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i);});this.dlg.querySelector('[data-e="ok"]').textContent=`Escolher ${ECOS[L[i]].nome}`;}
  volta(){const g=this.g;this.dlg.classList.add('hidden');g.state='playing';g.input.queue.length=0;g.input.down.clear();g.last=performance.now();g.canvas.style.cursor='crosshair';if(!Platform.cel)g.canvas.focus();}
  fecha(){if(this.g.state==='eco')this.volta();}
  escolhe(){const g=this.g,S=this.s,id=this.op[this.sel];if(g.state!=='eco'||!id||performance.now()-this.t0<350)return;S.r[id]=this.r0(id)+1;if(this.rara){S.pr--;S.ofr=null;}else{S.pend--;S.of=null;}this.save();this.hud();if(this.espera>0){g.combat.sfx.play('ecoPega',g.player,0.7);this.prepara();this.desenha();this.t0=performance.now();return;}this.volta();const o=this.orb||g.player,p=g.player,C=g.combat;this.orb=null;this.calmo=-0.6;
    fxConverge(C.fx,p.x,p.y,14,40,16,['255,80,100','255,214,122','255,240,225'],{dur:0.5,dz:12,size:1.6});C.fx.burst('cBloom',o.x,o.y,14,{scale:0.9});C.sfx.play('ecoPega',p,1);p.interactT=0.6;this.brilho=1;g.hud.toast(ecoMax(id)>1?`${ECOS[id].nome} · nível ${S.r[id]}`:ECOS[id].nome,ecoTxt(id,S.r[id]).replace(/<[^>]+>/g,''));}
  abreLista(){this.lista=true;const S=this.s,tem=this.tem()+this.tem(true),esp=this.espera;
    const item=id=>{const lv=this.r0(id),D=ECOS[id],m=ecoMax(id),falta=D.dupla?D.dupla.filter(q=>!this.r0(q)).map(q=>ECOS[q].nome):[];return`<div class="ec${lv?' on':' no'}" style="--c:${ECO_COR[D.grupo]}"><span class="ei">${ecoIcon(id,26)}</span><strong>${D.nome}</strong><span class="ed">${ecoTxt(id,lv||1)}</span><span class="el">${ecoPips(lv,m)}${lv?m>1?`Nível ${lv}`:'Desperto':falta.length?`Falta ter ${falta.join(' e ')}`:D.dupla?'Liberada: pode aparecer':'Ainda não tem'}</span></div>`;},I=this.ids();
    this.dlg.innerHTML=`<div class="ew el2"><div class="eh"><h2>Ecos do Caos</h2><span class="row">${tem?'<button class="btn" data-e="refaz">Refazer escolhas</button>':''}<button class="btn" data-e="fim">Fechar</button></span></div><p class="em">${esp?`${esp>1?`Há ${esp} escolhas`:'Há 1 escolha'} esperando: volte ao jogo e chegue perto do cristal.`:this.cheio?'A Mira despertou todos os ecos comuns.':`Essência para o próximo eco: ${S.ess} de ${ecoNeed(S.n)}. Cada inimigo vencido vale de 1 a 3; os criados no treino não contam.`}</p><div class="eb">${I.filter(id=>!ECOS[id].dupla).map(item).join('')}<h3>Combinações<small>Aparecem entre as opções quando a Mira tem os dois ecos.</small></h3>${I.filter(id=>ECOS[id].dupla).map(item).join('')}<h3>Ecos raros<small>Cada vitória contra o colosso dá uma escolha.</small></h3>${this.ids(true).map(item).join('')}</div></div>`;this.dlg.classList.remove('hidden');}
  // devolve tudo como escolhas (de graça, fora de luta); o segundo toque confirma
  refaz(b){const g=this.g,S=this.s,n=this.tem(),m=this.tem(true);if(!this.livre()){this.dlg.querySelector('.em').textContent='Termine a luta antes de refazer as escolhas.';return;}
    if(!b.dataset.c){b.dataset.c=1;b.classList.add('primary');b.textContent=`Confirmar: refazer ${n+m}`;this.dlg.querySelector('.em').textContent='Todos os ecos voltam como escolhas e você escolhe de novo, com opções novas. Nada é perdido.';return;}
    S.pend+=n;S.pr+=m;S.r={};S.of=S.ofr=null;this.cargas=0;this.trilha.length=0;this.save();this.fechaLista();this.hud();g.setPaused(false);this.abre();}
  fechaLista(){this.lista=false;this.dlg.classList.add('hidden');}
  // ---- desenho ----
  chao(c,v,t){for(const q of this.trilha){if(!inRect(expand(v,20),q.x,q.y))continue;const k=Math.min(1,(1.7-q.t)*1.6)*Math.min(1,q.t*12),h=5+Math.sin(t*9+q.s)*2;c.save();c.globalCompositeOperation='lighter';c.translate(q.x,q.y);c.scale(1,0.6);VFX.glow(c,0,0,17,'255,45,70',0.55*k);c.restore();c.save();c.globalCompositeOperation='lighter';VFX.glow(c,q.x+Math.sin(t*5+q.s)*3,q.y-h,8,'255,120,90',0.7*k);c.restore();}
    for(const e of this.g.combat.enemies){const m=e._ecoM;if(!m||!e.combat.alive||e._big||!inRect(v,e.x,e.y))continue;if(this.t-e._ecoT>6){e._ecoM=0;continue;}const y=e.y-(e.z||0)-45*(e.type&&e.type.scale||1);for(let i=0;i<5;i++){const x=e.x+(i-2)*4.6;c.fillStyle=i<m?'#ff4a66':'rgba(20,8,14,.6)';c.beginPath();c.arc(x,y,i<m?1.7:1.2,0,TAU);c.fill();}}
    const p=this.g.player;if(this.furia>1||this.brilho>0){const b=Math.max(this.brilho||0,this.furia>1?0.35+0.15*Math.sin(t*7):0);c.save();c.globalCompositeOperation='lighter';VFX.glow(c,p.x,p.y-(p.z||0)-14,30,'255,50,70',b*0.55);c.restore();}if(this.cargas>0){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<this.cargas;i++){const a=t*3.2+i*TAU/3;VFX.glow(c,p.x+Math.cos(a)*13,p.y-(p.z||0)-13+Math.sin(a)*5,5,'255,214,122',0.9);}c.restore();}
    if(this.brilho>0)this.brilho-=this.g.frameDt||0.016;}
  cristal(c,v,t){const o=this.orb;if(!o||!inRect(expand(v,60),o.x,o.y))return;const k=smooth01(Math.min(1,o.t*1.6)),y=o.y-15-Math.sin(t*2.1)*2.5-(1-k)*26,s=8.5*k;c.save();c.globalCompositeOperation='lighter';c.save();c.translate(o.x,o.y);c.scale(1,0.55);VFX.glow(c,0,0,34*k,o.raro?'70,210,200':'255,70,90',0.5);c.strokeStyle=`rgba(255,214,122,${0.55*k})`;c.lineWidth=0.9;c.beginPath();c.arc(0,0,15*k,0,TAU);c.stroke();c.setLineDash([3,4]);c.beginPath();c.arc(0,0,19*k,t*0.8,t*0.8+TAU);c.stroke();c.restore();
    VFX.glow(c,o.x,y,30*k,o.raro?'60,200,190':'255,60,84',0.75);VFX.glow(c,o.x,y,13*k,'255,214,150',0.8);c.restore();
    c.save();c.globalAlpha=1;c.translate(o.x,y);const w=s*(0.62+0.16*Math.sin(t*1.7)),q=w*0.28*Math.sin(t*1.7+1);c.fillStyle=o.raro?'#0e5d66':'#8e1230';c.beginPath();c.moveTo(0,-s*1.45);c.lineTo(w,0);c.lineTo(0,s*1.45);c.lineTo(-w,0);c.closePath();c.fill();c.fillStyle=o.raro?'#4fd8cc':'#ff5a70';c.beginPath();c.moveTo(0,-s*1.45);c.lineTo(q,0);c.lineTo(0,s*1.45);c.lineTo(-w,0);c.closePath();c.fill();c.fillStyle=o.raro?'#e4fff6':'#ffd9c4';c.beginPath();c.moveTo(0,-s*1.45);c.lineTo(q,0);c.lineTo(-w,0);c.closePath();c.fill();
    c.strokeStyle='rgba(255,232,205,.9)';c.lineWidth=0.6;c.beginPath();c.moveTo(0,-s*1.45);c.lineTo(w,0);c.lineTo(0,s*1.45);c.lineTo(-w,0);c.closePath();c.stroke();c.restore();}
}

{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(!this.ecos){this.ecos=new EcoSystem(this);this.systems.push(this.ecos);}return r;};
 const UI=Game.prototype.updateInteraction;Game.prototype.updateInteraction=function(dt){const E=this.ecos,o=E&&E.orb,p=this.player;if(o&&this.state==='playing'&&!p.carrying&&o.t>0.5&&Math.hypot(o.x-p.x,o.y-p.y)<32)this.inspectTarget=o;const r=UI.call(this,dt);if(this.inspectTarget&&this.inspectTarget.ecoOrb)this.promptHint='';return r;};
 const AF=Game.prototype.actionFor;Game.prototype.actionFor=function(e){if(e&&e.ecoOrb&&!this.player.carrying&&this.player.combat.alive)return{label:`Absorver · ${e.name}`,run:()=>this.ecos.abre()};return AF.call(this,e);};
 const TI=Game.prototype.toggleInspect;Game.prototype.toggleInspect=function(e){if(e&&e.ecoOrb)return this.ecos.abre();return TI.call(this,e);};
 const SN=CombatSystem.prototype.spawnNearPlayer;CombatSystem.prototype.spawnNearPlayer=function(...a){const e=SN.apply(this,a);if(e)e._treino=true;return e;};
 const RA=CombatSystem.prototype.resetArena;CombatSystem.prototype.resetArena=function(ini){const r=RA.call(this,ini);if(!ini)for(const e of this.enemies)e._treino=true;return r;};
 const QW=QuestSystem.prototype.win;QuestSystem.prototype.win=function(){const id=this.cur.D.id,de=this.done[id];const r=QW.call(this);if(de&&this.g.ecos)this.g.ecos.ganha(4);return r;};
 const CM=ColossusFight.prototype.morre;ColossusFight.prototype.morre=function(){if(this.V.s.venceu&&this.g.ecos){this.g.ecos.ganha(8);this.g.ecos.ganhaRaro();}return CM.call(this);};
 // dano: acertos dos disparos, esquiva perfeita e o golpe que seria fatal
 const TA=DamageSystem.prototype.toActor;DamageSystem.prototype.toActor=function(t,h){const g=this.g,E=g.ecos;if(!E||!E.on)return TA.call(this,t,h);const p=g.player;
  if(t===p){if(E.pele(h))h=Object.assign({},h,{amount:0,knock:0,stagger:0,down:false,status:null});const cb=p.combat,q=cb.status.list.get('invulneravel'),dod=q&&q.source==='esquiva',sal=!cb.lethalGuard&&E.fofo();if(sal)cb.lethalGuard=true;let r;try{r=TA.call(this,t,h);}finally{if(sal)cb.lethalGuard=false;}
   if(r&&r.immune&&dod)E.esquivou(h);if(sal&&r&&!r.immune&&r.base>0&&cb.alive&&cb.attrs.hp<=1.05)E.renasce();return r;}
  const r=TA.call(this,t,h);if(r&&h.source===p&&r.final>0&&t.enemy){if(!h.eco)E.acertou(t,h,r);if(E.r('pacto')&&E.furia>1&&p.combat.alive){const A=p.combat.attrs;A.hp=Math.min(A.get('hpMax'),A.hp+r.final*0.06);}}return r;};
 const PE=ProjectileSystem.prototype.end;ProjectileSystem.prototype.end=function(q,why){const vivo=!q.dead;PE.call(this,q,why);const E=this.g.ecos;if(vivo&&E&&q.tag==='rajada'&&q.owner===this.g.player&&(why==='hit'||why==='wall'||why==='obj'))E.parte(q);};
 const RT=CombatSystem.prototype.rcTick;CombatSystem.prototype.rcTick=function(p,dt){const E=this.g.ecos;return RT.call(this,p,dt*(E&&p===this.g.player&&E.val('concentracao')||1));};
 const GB=Ward.prototype.guardBlock;Ward.prototype.guardBlock=function(h,b){const r=GB.call(this,h,b);if(r==='block'&&this.g.ecos&&this.o===this.g.player)this.g.ecos.bloqueou();return r;};
 const UT=Telekinesis.prototype.updateThrown;Telekinesis.prototype.updateThrown=function(dt){const E=this.g.ecos;if(!E||!E.r('impacto')||this.o!==this.g.player)return UT.call(this,dt);const L=this.thrown.filter(T=>!T.boom);UT.call(this,dt);for(const T of L)if(T.boom)E.arremesso(T.e);};
 const PW=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){const E=this.g.ecos;return PW.call(this)*(E&&this.o===this.g.player?E.furia:1);};
 const EX=AbilityManager.prototype.execute;AbilityManager.prototype.execute=function(r){const o=EX.call(this,r),E=this.g.ecos,D=r.def,c=D.custo||(D.escala&&D.escala.custo&&D.escala.custo[1])||D.custoPorSeg||0;if(E&&this.o===this.g.player&&c>=8&&E.r('eco'))E.cargas=3;return o;};
 const FB=fireBolt;fireBolt=function(g,o,D,a){const q=FB(g,o,D,a),E=g.ecos;if(q&&E&&o===g.player&&E.cargas>0&&E.r('eco')){E.cargas--;q.forte=true;q.damage*=E.val('eco');q.radius*=1.35;q.hitRadius*=1.2;}if(q&&E&&o===g.player&&D.hand===0&&E.r('raio'))E.raio(q,a);return q;};
 // o rastro e as marcas ficam no mundo; o cristal vem por cima da escuridão da caverna
 const DW=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){const E=g.ecos;if(E&&E.on){E.chao(c,v,t);E.extrasChao(c,v,t);}DW.call(this,c,g,v,cam,t);if(E&&!(g.cave&&g.cave.inside))E.cristal(c,v,t);};
 const AR=CaveLive.prototype.air;CaveLive.prototype.air=function(c,v,t){const E=this.g.ecos;if(E){c.globalCompositeOperation='source-over';E.cristal(c,v,t);}return AR.call(this,c,v,t);};}
