/* ---------- 8S. NARA · TELECINESE FUNDAMENTAL (ETAPA 14A) ----------
   Impulso psíquico (ataque básico), telecinese livre (Q) e habilidades 01–10. Reaproveita o controlador telecinético (8G) numa
   subclasse própria: mais alvos, mais precisão, menor consumo e identidade rosa-violeta sem runas. A Mira não é alterada. */

// 8S.1 Evolução: mesma massa máxima desde o nível 1; diferencial em quantidade, velocidade, controle e eficiência
const PSI_LEVELS=[
  {mass:4000,n:3,range:190,throw:0.95,speed:7,res:0.1,eff:0.75},
  {mass:4500,n:4,range:205,throw:1.08,speed:7.6,res:0.2,eff:0.71},
  {mass:5000,n:5,range:220,throw:1.2,speed:8.2,res:0.3,eff:0.67},
  {mass:6000,n:6,range:235,throw:1.34,speed:8.8,res:0.42,eff:0.63},
  {mass:7000,n:7,range:250,throw:1.52,speed:9.4,res:0.55,eff:0.58},
  {mass:9000,n:8,range:270,throw:1.75,speed:10,res:0.68,eff:0.54},
  {mass:12000,n:10,range:300,throw:2.05,speed:10.5,res:0.82,eff:0.5}];
// Efeitos e sons genéricos da telecinese trocados pelos psíquicos enquanto o código da Nara está em execução
const PSI_FX={cOrbStage:'pOrb',cMuzzle:'pBlock',cMuzzleBig:'pBurst',cWisp:'pOrb',cWisps:'pMotes',cSmoke:'pMotes',cBurst:'pBurst',cBurstSmall:'pBlock',cHit:'pSpark',cHitBig:'pBurst',cGroundSpark:'pSpark',waveRing:'pWave'};
const PSI_SFX={tkGrab:'psiGrab',tkThrow:'psiThrow',tkPush:'psiPush',tkPull:'psiPull',tkBind:'psiBind',tkStorm:'psiStorm'};
let psiDepth=0;
const asPsi=fn=>{psiDepth++;try{return fn();}finally{psiDepth--;}};
{const B=FxSystem.prototype.burst;FxSystem.prototype.burst=function(n,x,y,z,o){return B.call(this,psiDepth&&PSI_FX[n]||n,x,y,z,o);};
 const P=SoundFX.prototype.play;SoundFX.prototype.play=function(n,p,v){return P.call(this,psiDepth&&PSI_SFX[n]||n,p,v);};}
Object.assign(SFX,{
  psiGrab:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:520,f1:780,dur:0.35,g:0.07*g,a:0.05});S.tone(o,t+0.04,{type:'sine',f0:780,f1:1170,dur:0.3,g:0.035*g,a:0.05});},
  psiThrow:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:900,f1:240,dur:0.2,g:0.08*g});S.hiss(o,t,{dur:0.18,g:0.07*g,type:'bandpass',f:900,f1:3200,q:1.4});},
  psiPull:(S,o,t,g)=>S.tone(o,t,{type:'sine',f0:420,f1:640,dur:0.12,g:0.035*g}),
  psiPush:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:300,f1:70,dur:0.35,g:0.24*g});S.tone(o,t,{type:'triangle',f0:900,f1:300,dur:0.22,g:0.05*g});},
  psiBind:(S,o,t,g)=>{for(const[i,f]of[[0,660],[1,880]])S.tone(o,t+i*0.07,{type:'sine',f0:f,dur:0.3,g:0.05*g});},
  psiStorm:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:180,f1:520,dur:1,g:0.08*g,a:0.2});S.hiss(o,t,{dur:1,g:0.06*g,type:'bandpass',f:900,f1:2400,q:1.2,a:0.2});},
  psiHit:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:240,f1:110,dur:0.14,g:0.14*g});S.hiss(o,t,{dur:0.07,g:0.04*g,f:2000,f1:600});},
});

// 8S.2 Controlador telecinético da Nara
class PsiTK extends Telekinesis{
  constructor(M){super(M);this.psi=true;}
  get L(){return clamp(this.M.lv('nara_telecinese'),1,7);}
  maxAlt(){return 34+this.L*11;}
  capture(e,mode,o2={}){return asPsi(()=>super.capture(e,mode,o2));}
  throwEntry(en,dir,o2={}){return asPsi(()=>super.throwEntry(en,dir,o2));}
  update(dt){return asPsi(()=>super.update(dt));}
  togglePrecision(){super.togglePrecision();}
  speedMul(){const free=this.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze');if(!free.length)return 1;let mass=0;for(const en of free)mass+=tkMass(en.e);return clamp(1-mass/this.lvl.mass*0.2,0.75,1);}
}
Object.defineProperty(PsiTK.prototype,'lvl',{configurable:true,get(){const L=PSI_LEVELS[this.L-1],x=(this.g.training&&this.g.training.tkExtra)||0;return x?Object.assign({},L,{n:L.n+x}):L;}});
{const G=AbilityManager.prototype.gainXp;AbilityManager.prototype.gainXp=function(id,n){if(id==='mira_telecinese'&&this.tk&&this.tk.psi)id='nara_telecinese';return G.call(this,id,n);};
 const C=AbilityManager.prototype.cost;AbilityManager.prototype.cost=function(def){if(this.g.training&&this.g.training.tkFree&&def.id.startsWith('nara_t'))return 0;return C.call(this,def);};
 const U=AbilityManager.prototype.upperAnim;AbilityManager.prototype.upperAnim=function(){const r=U.call(this);if(r&&this.tk&&this.tk.psi){if(r.name==='tkhold')r.name='psihold';else if(r.name==='tkorbit')r.name='psiorbit';}return r;};}

// 8S.3 Habilidades (dados)
const PSI_BASE=Object.assign({},ABILITY_DEFS.mira_tk_levitacao,{categoria:'controleFisico',sub:'Telecinese psíquica',canais:['telecinese'],maos:'dir',dominio:{max:7},dono:'Nara Vellis',
  origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'inspirada no tipo de telecinese das telepatas de quadrinhos, animações, filmes e jogos dos X-Men; mecânicas, nomes e visuais criados para o jogo'},
  sfx:'Tons psíquicos agudos',vfx:'Aura translúcida rosa-violeta, ondas concêntricas e partículas delicadas',cancelaEm:['estado','esquiva','derrota'],compat:['barreira']});
const psiDef=(id,o)=>ABILITY_DEFS[id]=Object.assign({},PSI_BASE,{id,icone:id},o);
psiDef('nara_telecinese',{nome:'Telecinese Livre',nomeEn:'Free Telekinesis',ativacao:'segurar',alvo:'tk',alcance:190,custo:0,recarga:0.2,preparo:0,recuperacao:0.1,anim:null,moveMul:1,cancelaEm:['derrota'],compat:['*'],
  desc:'Segure Q com o cursor sobre um alvo. Ele sobe aos poucos e segue o mouse; a rolagem ajusta a altura; o botão esquerdo arremessa; soltar Q libera. Também funciona com o botão direito quando equipada.',
  ctrlTxt:'Segure Q (ou o botão direito) · rolagem = altura · esquerdo = arremessar · Shift+esquerdo = arremesso vertical · B = precisão',
  consumoTxt:'4 ao capturar + manutenção proporcional à massa (cerca de 25% menor que a base)',intensTxt:'pelo domínio telecinético',
  ambiente:'Pessoas, móveis, objetos urbanos, postes e veículos; arranca o que está preso ao chão; edifícios e pontes ficam de fora',evolucao:'Alvos simultâneos de 3 a 10, alcance, velocidade, força, resistência à interrupção e eficiência.'});
psiDef('nara_tk_suspensao',{nome:'Suspensão Telecinética',nomeEn:'Telekinetic Suspension',ativacao:'alternancia',alvo:'tk',alcance:190,custo:3,recarga:0.4,preparo:0,recuperacao:0.1,anim:null,moveMul:1,canais:[],cancelaEm:['derrota'],
  desc:'Liga e desliga a suspensão do alvo sob o cursor, com controle livre de posição e altura. Não causa dano. Ao desligar, ele desce suavemente.',ambiente:'Pessoas param de agir enquanto flutuam',evolucao:'Sustenta mais alvos por menos energia.'});
psiDef('nara_tk_atracao',{nome:'Atração Telecinética',nomeEn:'Telekinetic Pull',ativacao:'canalizacao',alvo:'cone',alcance:200,custo:2,custoPorSeg:5,recarga:0.7,preparo:0.08,recuperacao:0.15,anim:'psipull',maos:'ambas',canais:['telecinese','maos'],moveMul:0.7,cancelaEm:['estado','esquiva','derrota','energia'],
  desc:'Segure para atrair alvos à frente até a Nara. Com Shift, eles convergem para o ponto do cursor.',ambiente:'Arrasta objetos e pessoas, que colidem no caminho',evolucao:'Mais alvos, massa e força.'});
psiDef('nara_tk_repulsao',{nome:'Repulsão Telecinética',nomeEn:'Telekinetic Push',ativacao:'carregamento',alvo:'cone',alcance:180,carga:0.8,intensidade:{fonte:'carga',min:0.4,max:1},custo:6,custoMin:6,escala:{custo:[6,15],recarga:[0.5,1.4]},recuperacao:0.22,anim:'psipush',maos:'ambas',canais:['telecinese','maos'],moveMul:0.7,
  desc:'Segure para concentrar e solte para empurrar o alvo sob o cursor ou tudo no cone à frente.',ambiente:'Lança contra obstáculos e outros alvos (dano por impacto)',evolucao:'Força, alcance e massa.'});
psiDef('nara_tk_arremesso',{nome:'Arremesso Telecinético',nomeEn:'Telekinetic Throw',ativacao:'carregamento',alvo:'direcao',alcance:240,carga:0.7,intensidade:{fonte:'carga',min:0.6,max:1},custo:5,custoMin:5,escala:{custo:[5,11],recarga:[0.4,0.9]},recuperacao:0.2,anim:'psihurl',moveMul:0.8,
  desc:'Arremessa o que estiver capturado (ou agarra e lança o alvo sob o cursor). O dano vem só da massa e da velocidade. Com Shift, arremesso vertical. Em órbita, lança um objeto por vez.',ambiente:'Atinge objetos, inimigos e obstáculos',evolucao:'Força e velocidade do arremesso.'});
psiDef('nara_tk_imobilizacao',{nome:'Imobilização Telecinética',nomeEn:'Telekinetic Hold',ativacao:'selecaoAlvo',alvo:'tk',alcance:220,custo:11,recarga:3.5,duracao:3.5,preparo:0.12,recuperacao:0.18,anim:'psibind',moveMul:0.8,
  desc:'Prende um alvo no chão ou, se já estiver suspenso, congela no ar e libera o controle para outros. Inimigos pesados podem escapar.',ambiente:'Inimigos, pessoas e objetos',evolucao:'Duração maior e menos fugas.'});
psiDef('nara_tk_compressao',{nome:'Compressão Telecinética',nomeEn:'Telekinetic Compression',ativacao:'canalizacao',alvo:'tk',alcance:200,custo:4,custoPorSeg:8,recarga:1.8,preparo:0.12,recuperacao:0.2,anim:'psicrush',canais:['telecinese','maos'],maos:'ambas',moveMul:0.6,cancelaEm:['estado','esquiva','derrota','energia'],
  desc:'Segure sobre o alvo para aplicar pressão crescente: materiais deformam, veículos compactam e inimigos recebem dano proporcional.',ambiente:'Deforma e destrói objetos e veículos',evolucao:'Pressão cresce mais rápido.'});
psiDef('nara_tk_desarme',{nome:'Desarmamento Telecinético',nomeEn:'Telekinetic Disarm',ativacao:'selecaoAlvo',alvo:'inimigo',alcance:230,custo:9,recarga:4,duracao:9,preparo:0.12,recuperacao:0.18,anim:'psipull',moveMul:0.8,
  desc:'Tira a arma ou o equipamento das mãos do inimigo. O item fica suspenso e pode ser movido ou arremessado.',ambiente:'Cria o item como objeto físico',evolucao:'Desarme mais longo.'});
psiDef('nara_tk_coletiva',{nome:'Suspensão Coletiva',nomeEn:'Group Suspension',ativacao:'selecaoArea',alvo:'circulo',alcance:220,custo:13,recarga:4,area:55,preparo:0.25,recuperacao:0.22,anim:'psilift',maos:'ambas',moveMul:0.7,
  desc:'Ergue vários objetos e personagens de uma área. O grupo segue o cursor e a rolagem; o botão esquerdo arremessa todos; Q sem alvo solta.',ambiente:'Respeita a massa máxima do domínio',evolucao:'De 4 alvos no nível 1 a 16 no nível 7.'});
psiDef('nara_tk_orbita',{nome:'Órbita Telecinética',nomeEn:'Telekinetic Orbit',ativacao:'alternancia',alvo:'proprio',alcance:120,custo:8,recarga:1.6,preparo:0,recuperacao:0.1,anim:null,moveMul:1,canais:[],cancelaEm:['derrota'],compat:['*'],
  desc:'Objetos próximos e capturados giram ao redor da Nara e bloqueiam disparos. O Arremesso Telecinético lança um por vez.',ambiente:'O objeto recebe o dano do disparo',evolucao:'De 5 a 11 objetos.'});
psiDef('nara_tk_tempestade',{nome:'Tempestade Telecinética',nomeEn:'Telekinetic Storm',ativacao:'selecaoArea',alvo:'circulo',alcance:230,custo:24,recarga:9,area:65,duracao:4.5,preparo:0.3,recuperacao:0.28,anim:'psistorm',maos:'ambas',moveMul:0.5,
  desc:'Cria uma região de forças intensas: objetos giram, colidem e são arremessados; inimigos são erguidos e deslocados.',ambiente:'Até 12 objetos e 6 personagens (limite de desempenho)',evolucao:'Raio, duração e massa afetada.'});
const PSI_IDS=['nara_tk_suspensao','nara_tk_atracao','nara_tk_repulsao','nara_tk_arremesso','nara_tk_imobilizacao','nara_tk_compressao','nara_tk_desarme','nara_tk_coletiva','nara_tk_orbita','nara_tk_tempestade'];

// 8S.4 Mecânicas: as mesmas da base, com efeitos psíquicos; coletiva, arremesso e órbita têm regras próprias
function psiWrap(B,extra){const R={};for(const k of Object.keys(B))R[k]=typeof B[k]==='function'?function(m,a,b){return asPsi(()=>B[k].call(R,m,a,b));}:B[k];
  for(const k in extra||{})R[k]=function(m,a,b){return asPsi(()=>extra[k].call(R,m,a,b));};return R;}
{const A=ABILITY_BEHAVIORS;Object.assign(A,{
  nara_telecinese:psiWrap(A.mira_telecinese),
  nara_tk_suspensao:psiWrap(A.mira_tk_levitacao),
  nara_tk_atracao:psiWrap(A.mira_tk_atracao),
  nara_tk_repulsao:psiWrap(A.mira_tk_repulsao),
  nara_tk_imobilizacao:psiWrap(A.mira_tk_imobilizacao),
  nara_tk_compressao:psiWrap(A.mira_tk_esmagamento),
  nara_tk_desarme:psiWrap(A.mira_tk_desarme),
  nara_tk_arremesso:psiWrap({execute(m,r){const g=m.g,o=m.o,T=m.tk,D=r.def,I=lerp(0.6,1,r.charge),a=m.aim(),dir={x:Math.cos(a),y:Math.sin(a)},sh=g.input.isDown('run'),sp=470*(1+0.45*I)*m.dom(D.id,'forca');
    const free=T.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze'),orb=T.grip.filter(en=>en.mode==='orbit'),vert=en=>sh?((en.e.z||0)>=22?'down':'up'):null;
    if(free.length){for(const en of free)T.throwEntry(en,dir,{speed:sp,vertical:vert(en)});m.gainXp(D.id,2);return;}
    if(orb.length){const off=en=>Math.abs(angDiff(a,Math.atan2(en.e.y-o.y,en.e.x-o.x)));T.throwEntry(orb.sort((p,q)=>off(p)-off(q))[0],dir,{speed:sp});m.note('Órbita: um objeto lançado');m.gainXp(D.id,2);return;}
    const w=g.mouseWorld,e=T.pick(w.x,w.y),en=e&&T.capture(e,'sustain',{nome:D.nome,cost:0});if(!en){m.note('Arremesso: nada capturado');return;}en.e.z=Math.max(en.e.z||0,4);T.throwEntry(en,dir,{speed:sp,vertical:vert(en)});m.gainXp(D.id,2);}}),
  nara_tk_coletiva:psiWrap({execute(m,r){const g=m.g,o=m.o,T=m.tk,D=r.def,p=r.target,R=m.areaOf(D)*m.power(),lv=T.lvl,n=4+2*(T.L-1);
    const Q=Targeting.query(g,{type:'circle',x:p.x,y:p.y,r:R},{exclude:[o],kinds:['actor','body','static']});
    const cand=Q.actors.concat(Q.bodies,Q.statics.filter(tkLiftableStatic)).filter(e=>tkMass(e)<=lv.mass&&!e.carried).sort((a,b)=>Math.hypot(ctrOf(a).x-p.x,ctrOf(a).y-p.y)-Math.hypot(ctrOf(b).x-p.x,ctrOf(b).y-p.y)).slice(0,n);
    let k=0;for(const e of cand){const c=ctrOf(e);if(T.capture(e,'sustain',{nome:D.nome,cost:0,ignoreLimit:true,rangeMul:1.6,off:{x:(c.x-p.x)*0.75,y:(c.y-p.y)*0.75}}))k++;}
    g.combat.fx.burst('pWave',p.x,p.y,2,{scale:R/50});g.combat.sfx.play('psiGrab',p);m.note(`Suspensão coletiva: ${k} alvo(s) (limite ${n})`);m.gainXp(D.id,1+k);if(!k)m.fail(D,'nenhum alvo elegível na área');}}),
  nara_tk_orbita:psiWrap(A.mira_tk_orbita,{start(m,r){const g=m.g,o=m.o,T=m.tk,lv=T.lvl,max=4+T.L;for(const en of T.grip)if(en.mode!=='freeze')en.mode='orbit';
    const near=g.physics.bodies.filter(b=>!b.carried&&b.state!=='destruido'&&b.type==='dynamic'&&!T.held(b)&&b.mass<=Math.min(lv.mass,600)&&Math.hypot(b.x-o.x,b.y-o.y)<=r.def.alcance).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y));
    for(const b of near){if(T.grip.filter(e=>e.mode==='orbit').length>=max)break;T.capture(b,'orbit',{nome:r.def.nome,cost:1,ignoreLimit:true});}
    if(!T.grip.some(e=>e.mode==='orbit')){m.fail(r.def,'nenhum objeto leve por perto');m.finish(r,'sem objetos');return;}m.note(`Órbita: ${T.grip.filter(e=>e.mode==='orbit').length} objeto(s)`);}}),
  nara_tk_tempestade:psiWrap(A.mira_tk_turbilhao,{execute(m,r){const n=m.g.combat.zones.length;A.mira_tk_turbilhao.execute.call(this,m,r);const z=m.g.combat.zones[n];if(z)z.custom='psistorm';}}),
});}

// 8S.5 Ataque básico: impulsos de força alternando as mãos (sem custo de energia)
const NARA_BOLTS=[
  {name:'Impulso psíquico (mão direita)',combo:1,hand:1,windup:0.07,recover:0.14,cd:0,cost:0,damage:6,force:150,objForce:1500,speed:470,range:230,radius:2.8,proj:'impulso_psi',moveMul:0.95,anim:'psishot',muzzle:'pBlock'},
  {name:'Impulso psíquico (mão esquerda)',combo:2,hand:-1,windup:0.07,recover:0.14,cd:0,cost:0,damage:6,force:150,objForce:1500,speed:470,range:230,radius:2.8,proj:'impulso_psi',moveMul:0.95,anim:'psishot',muzzle:'pBlock'},
  {name:'Impulso duplo',combo:3,hand:0,windup:0.14,recover:0.24,cd:0.26,cost:0,damage:12,force:330,objForce:4200,speed:440,range:250,radius:4.6,proj:'impulso_psi_forte',moveMul:0.85,anim:'psishot',muzzle:'pBurst',blast:16,blastFx:'pBlock',blastLabel:'Pressão psíquica'},
];
Object.assign(PROJECTILE_TYPES,{
  impulso_psi:{label:'Impulso psíquico',behavior:'linear',speed:470,range:230,life:1,radius:2.8,hitRadius:4.4,z:11,damage:6,dtype:'impacto',force:150,objForce:1500,stagger:0.12,pierce:0,maxHits:1,energy:'psiquica',col:'240,120,225',core:'#ffe6fb',fx:{muzzle:'pBlock',hit:'pBlock'},sound:'psiPull',hitSound:'psiHit'},
  impulso_psi_forte:{label:'Impulso duplo',behavior:'linear',speed:440,range:250,life:1,radius:4.6,hitRadius:6.5,z:11,damage:12,dtype:'impacto',force:330,objForce:4200,stagger:0.3,pierce:0,maxHits:1,energy:'psiquica',col:'196,120,255',core:'#ffffff',fx:{muzzle:'pBurst',hit:'pBurst'},sound:'psiThrow',hitSound:'psiHit'},
});

// 8S.6 Animações próprias (camada 'upper'; pernas e orientação continuam independentes)
Object.assign(MIRA_POSES,{
  // Impulso: a mão ativa sai da têmpora e estende com a palma aberta
  psishot(ch,i,S,C,cf,cr,shZ,L){const u=L.u,w=L.w||0.3,k=u<w?smooth01(u/w):1-smooth01((u-w)/(1-w))*0.7,side=L.hand;
    if(side===0||i===side)return V3(S.x+cf.x*(1.5+k*9)-cr.x*i*k*(side===0?2:0.8),S.y+cf.y*(1.5+k*9)-cr.y*i*k*(side===0?2:0.8),shZ+2.5*(1-k));
    return V3(S.x+cf.x*0.8-cr.x*i*1.6,S.y+cf.y*0.8-cr.y*i*1.6,shZ+4.6);},
  // Controle: uma mão dirige o alvo com dedos delicados, a outra junto à têmpora (as duas estendidas com vários alvos)
  psihold(ch,i,S,C,cf,cr,shZ,L){if(i<0&&!L.two)return V3(S.x+cf.x*0.6-cr.x*i*2,S.y+cf.y*0.6-cr.y*i*2,shZ+5);
    const dx=L.tx-S.x,dy=L.ty-S.y,d=Math.hypot(dx,dy)||1,up=clamp((L.tz-shZ)/50,-0.3,0.9),reach=8.4*(1-Math.abs(up)*0.35),w=Math.sin(ch.time*4.5+i*1.7)*0.7,spread=L.two?2.2:0;
    return V3(S.x+dx/d*reach+cr.x*(i*spread+w*0.5),S.y+dy/d*reach+cr.y*(i*spread+w*0.5),shZ+up*8+Math.cos(ch.time*3+i)*0.5);},
  psiorbit(ch,i,S,C,cf,cr,shZ,L){const w=ch.time*2+(i>0?Math.PI:0);return V3(S.x+cr.x*i*(5+Math.sin(w))+cf.x*1.5,S.y+cr.y*i*(5+Math.sin(w))+cf.y*1.5,shZ-2.5+Math.cos(w)*1.4);},
  // Atração: braços estendidos recolhendo em direção ao peito
  psipull(ch,i,S,C,cf,cr,shZ,L){const k=L.ph==='prep'?smooth01(L.u):L.ph==='rec'?1-smooth01(L.u):1,p=fract(ch.time*1.8),r=9-p*5*k;return V3(S.x+cf.x*r-cr.x*i*(1+p*1.5),S.y+cf.y*r-cr.y*i*(1+p*1.5),shZ-0.5+p);},
  // Repulsão: dedos às têmporas na carga, palmas lançadas à frente na liberação
  psipush(ch,i,S,C,cf,cr,shZ,L){if(L.ph==='charge'||L.ph==='prep'){const q=smooth01(Math.min(1,L.u*2));return V3(S.x+cf.x*(1.5-q)-cr.x*i*(1+q*1.2),S.y+cf.y*(1.5-q)-cr.y*i*(1+q*1.2),shZ+q*5);}
    const k=L.ph==='rec'?(L.u<0.25?smooth01(L.u/0.25):1-smooth01((L.u-0.25)/0.75)*0.65):1;return V3(S.x+cf.x*(1+k*9.5)+cr.x*i*k*1.2,S.y+cf.y*(1+k*9.5)+cr.y*i*k*1.2,shZ+0.5);},
  psihurl(ch,i,S,C,cf,cr,shZ,L){if(i<0)return V3(S.x+cf.x*0.6+cr.x*2,S.y+cf.y*0.6+cr.y*2,shZ+5);if(L.ph==='charge'){const q=smooth01(Math.min(1,L.u*2));return V3(S.x-cf.x*q*3+cr.x*q*3,S.y-cf.y*q*3+cr.y*q*3,shZ+1+q*3);}
    const k=smooth01(Math.min(1,L.u*2.6));return V3(S.x+cf.x*(-3+k*12)+cr.x*(1-k)*3,S.y+cf.y*(-3+k*12)+cr.y*(1-k)*3,shZ+4-k*3.5);},
  psibind(ch,i,S,C,cf,cr,shZ,L){if(i<0)return V3(S.x+cf.x*0.6-cr.x*i*2,S.y+cf.y*0.6-cr.y*i*2,shZ+5);const k=L.ph==='prep'?smooth01(L.u):1;return V3(S.x+cf.x*(2+k*7.5),S.y+cf.y*(2+k*7.5),shZ+2);},
  // Compressão: mãos frente a frente se aproximando, com tremor
  psicrush(ch,i,S,C,cf,cr,shZ,L){const p=fract(ch.time*0.9),gap=4.6-p*2.8,sh=Math.sin(ch.time*40)*0.2;return V3(C.x+cf.x*7.5+cr.x*i*gap+sh,C.y+cf.y*7.5+cr.y*i*gap,shZ-1+sh);},
  // Manifestações coletivas: braços abertos que sobem
  psilift(ch,i,S,C,cf,cr,shZ,L){const k=L.ph==='prep'?smooth01(L.u):L.ph==='rec'?1-smooth01(L.u)*0.5:1;return V3(S.x+cf.x*(2+k*2)+cr.x*i*k*5.5,S.y+cf.y*(2+k*2)+cr.y*i*k*5.5,shZ-4+k*9);},
  psistorm(ch,i,S,C,cf,cr,shZ,L){const w=ch.time*7+(i>0?0:Math.PI),k=L.ph==='prep'?smooth01(L.u):1;return V3(S.x+cf.x*(2+k*5+Math.cos(w)*1.8)+cr.x*i*(2+k*2),S.y+cf.y*(2+k*5+Math.cos(w)*1.8)+cr.y*i*(2+k*2),shZ+1+k*2+Math.sin(w)*2);},
});
{const H=Character.prototype.handSpreadFor;Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper,n=U&&U.name;if(n&&n.startsWith('psi')){if(n==='psicrush')return[0.35,0.35];if(n==='psipush'&&(U.ph==='charge'||U.ph==='prep'))return[0.25,0.25];return[1,1];}return H.call(this);};}

// 8S.7 Visual: envoltório translúcido, ondas concêntricas, pressão, partículas delicadas, brilho nas mãos, cabeça e olhos
const PSI_ROSE='255,120,215',PSI_VIOLET='186,120,255';
function psiHandsFx(c,o,t,lv){const hs=o.headScreen();for(const s of[1,-1]){const h=handSocket(o,s),r=4+lv*2.5+Math.sin(t*7+s)*0.6;c.globalAlpha=0.45;c.drawImage(glowSprite(PSI_ROSE),h.x-r,h.sy-r,r*2,r*2);c.globalAlpha=1;
    const u=fract(t*1.6+(s>0?0:0.5));c.strokeStyle=`rgba(${PSI_VIOLET},${0.6*(1-u)})`;c.lineWidth=0.5;c.beginPath();c.arc(h.x,h.sy,1+u*4,0,TAU);c.stroke();}
  for(let k=0;k<2;k++){const u=fract(t*0.8+k/2);c.strokeStyle=`rgba(${PSI_ROSE},${0.45*(1-u)*(0.5+lv*0.5)})`;c.lineWidth=0.6;c.beginPath();c.ellipse(hs.x,hs.y,5+u*8,3+u*5,0,0,TAU);c.stroke();}
  if(lv>0.6&&hs.hd.y>-0.35){const px=-hs.hd.y,py=hs.hd.x*0.3;for(const s of[1,-1]){const x=hs.x+hs.hd.x*2.6+px*s*1.5,y=hs.y+0.3+py*s*1.5;c.globalAlpha=0.85;c.drawImage(glowSprite('255,190,245'),x-2,y-2,4,4);c.globalAlpha=1;}}}
const PSI_WAVES=[];
function psiWave(g,o){o.t0=g.combat.time;PSI_WAVES.push(o);if(PSI_WAVES.length>24)PSI_WAVES.shift();}
const psiPA=a=>Math.atan2(Math.sin(a)/0.6,Math.cos(a)); // ângulo de tela → parâmetro da elipse do chão
function psiArc(c,x,y,r,a,half){const p=psiPA(a);c.beginPath();c.ellipse(x,y,r,r*0.6,0,p-half,p+half);c.stroke();}
function drawPsiTK(c,g,t,lw){const M=g.abilities,T=M.tk,o=M.o,cs=g.combat,now=cs.time;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  const channel=M.runs.some(r=>r.def.sub==='Telecinese psíquica'&&r.phase!=='recuperacao'),A=o.combat.action,bolt=A&&A.kind==='bolt';
  if(o.combat.alive&&(T.grip.length||channel||bolt))psiHandsFx(c,o,t,T.grip.length>2||channel?1:T.grip.length?0.7:0.35);
  // Trilha da órbita
  const orb=T.grip.filter(en=>en.mode==='orbit');if(orb.length){const rr=18+orb.length*2.5;c.setLineDash([2*lw,3*lw]);c.strokeStyle=`rgba(${PSI_VIOLET},.4)`;c.lineWidth=lw;ell(c,o.x,o.y-12,rr,rr*0.7);c.stroke();c.setLineDash([]);}
  // Controle simultâneo: rede ligando os alvos ao centro do grupo
  const pt=e=>({x:e.x,y:e.y-(e.z||0)-(e.combat?14:Math.max(8,e.h||8)*0.5)}),free=T.grip.filter(en=>en.mode!=='orbit'&&en.mode!=='freeze');
  if(free.length>1){const P=free.map(en=>pt(en.e)),gx=P.reduce((s,p)=>s+p.x,0)/P.length,gy=P.reduce((s,p)=>s+p.y,0)/P.length;c.globalAlpha=0.35;c.drawImage(glowSprite(PSI_VIOLET),gx-12,gy-12,24,24);c.globalAlpha=1;
    P.forEach((p,i)=>{const u=fract(t*0.8+i*0.21);c.strokeStyle=`rgba(${PSI_ROSE},.22)`;c.lineWidth=lw;c.beginPath();c.moveTo(gx,gy);c.lineTo(p.x,p.y);c.stroke();c.fillStyle='rgba(255,215,250,.85)';c.fillRect(lerp(gx,p.x,u)-0.5,lerp(gy,p.y,u)-0.5,1,1);});}
  T.grip.forEach((en,idx)=>{const e=en.e,z=e.z||0,hh=e.combat?26:Math.max(8,e.h||8),rx=e.combat?9:Math.max(6,(e.r||Math.max(e.hw||4,e.hd||4))+3),cx=e.x,cy=e.y-z-hh*0.5,ry=hh*0.5+3,fr=en.mode==='freeze',W=en.windup;
    const pulse=1+0.04*Math.sin(t*5+idx),sq=W?1-0.18*Math.min(1,W.t/0.11):1;
    c.globalAlpha=W?0.6:0.22;c.drawImage(glowSprite(W?'255,225,250':idx%2?PSI_VIOLET:PSI_ROSE),cx-rx*2,cy-ry*1.6,rx*4,ry*3.2);c.globalAlpha=1;
    // Casca translúcida com faixas de energia subindo (pressão sobre o alvo)
    c.globalCompositeOperation='source-over';c.fillStyle=`rgba(225,70,210,${fr?0.26:W?0.22:0.12})`;c.beginPath();c.ellipse(cx,cy,rx*pulse*1.1*sq,ry*pulse*sq,0,0,TAU);c.fill();
    c.strokeStyle=`rgba(232,80,215,${fr?0.95:0.7})`;c.lineWidth=lw*(fr?2.4:1.4);c.stroke();
    for(let k=0;k<2;k++){const u=fract(t*0.55+k/2+idx*0.13),yy=cy+ry*sq-u*ry*2*sq,q=(yy-cy)/(ry*sq),w=rx*1.05*sq*Math.sqrt(Math.max(0,1-q*q));c.strokeStyle=`rgba(245,120,235,${0.6*Math.sin(u*Math.PI)})`;c.lineWidth=lw*1.1;c.beginPath();c.ellipse(cx,yy,w,w*0.22,0,0,TAU);c.stroke();}
    for(let k=0;k<2;k++){const u=fract(t*0.9+k/2+idx*0.17);c.strokeStyle=`rgba(150,70,235,${0.8*(1-u)})`;c.lineWidth=lw*1.6;ell(c,e.x,e.y,rx*(0.7+u*1.1),rx*(0.45+u*0.7));c.stroke();}
    if(fr)for(let k=0;k<3;k++){c.strokeStyle='rgba(200,90,240,.75)';c.lineWidth=lw;c.beginPath();c.ellipse(cx,cy+(k-1)*hh*0.3,rx*1.15,rx*0.32,0,0,TAU);c.stroke();}
    // Captura: anel que se fecha em volta da base enquanto o alvo se desprende do chão
    if(en.t<0.45){const k=en.t/0.45;c.strokeStyle=`rgba(225,70,210,${0.9*(1-k)})`;c.lineWidth=lw*(0.6+2.4*(1-k));ell(c,e.x,e.y,rx*(2.6-1.8*k),rx*(1.6-1.1*k));c.stroke();}
    c.globalCompositeOperation='lighter';
    c.fillStyle='rgba(255,215,250,.9)';for(let k=0;k<4;k++){const u=fract(t*0.7+k*0.25+idx*0.11),a=k*1.7+t*1.3+idx;c.globalAlpha=Math.sin(u*Math.PI);c.fillRect(cx+Math.cos(a)*rx*1.15-0.4,cy+ry-u*ry*2-0.4,0.9,0.9);}c.globalAlpha=1;
    if(!fr&&en.mode!=='orbit'){const h=handSocket(o,idx%2?-1:1),dx=cx-h.x,dy=cy-h.sy,l=Math.hypot(dx,dy)||1,n=Math.min(7,Math.max(3,(l/26)|0));c.globalCompositeOperation='source-over';
      for(let k=0;k<n;k++){const u=fract(k/n+t*(W?2.5:0.9)),w=Math.sin(u*Math.PI)*Math.sin(t*3+idx)*6,x=h.x+dx*u-dy/l*w,y=h.sy+dy*u+dx/l*w,s=1+u*2.6;c.strokeStyle=`rgba(230,75,215,${0.85*Math.sin(u*Math.PI)})`;c.lineWidth=1;c.beginPath();c.arc(x,y,s,Math.atan2(dy,dx)-1.1,Math.atan2(dy,dx)+1.1);c.stroke();}c.globalCompositeOperation='lighter';}});
  for(const B of T.binds){const e=B.e;for(let k=0;k<3;k++){const u=fract(t*1.2+k/3),rr=(e.radius||6)+9-u*7;c.strokeStyle=`rgba(${PSI_ROSE},${0.75*u})`;c.lineWidth=lw*1.4;ell(c,e.x,e.y-4-k*5,rr,rr*0.45);c.stroke();}}
  // Rastro dos alvos arremessados
  for(const Th of T.thrown){const e=Th.e,tr=Th.tr||(Th.tr=[]),p=pt(e);tr.push(p.x,p.y);if(tr.length>20)tr.splice(0,2);if(Th.t>1.2)continue;
    for(let i=2;i<tr.length;i+=2){const k=i/tr.length;c.strokeStyle=`rgba(${i%4?PSI_VIOLET:PSI_ROSE},${k*0.45})`;c.lineWidth=lw*(1+k*5);c.beginPath();c.moveTo(tr[i-2],tr[i-1]);c.lineTo(tr[i],tr[i+1]);c.stroke();}
    if(!Th.boom){c.globalAlpha=0.4;c.drawImage(glowSprite(PSI_VIOLET),p.x-10,p.y-10,20,20);c.globalAlpha=1;}}
  // Ondas de força: repulsão (cone que se expande) e atração (arcos que se fecham até as mãos)
  for(let i=PSI_WAVES.length-1;i>=0;i--){const Wv=PSI_WAVES[i],u=(now-Wv.t0)/Wv.dur;if(u>=1||u<0){PSI_WAVES.splice(i,1);continue;}
    for(let k=0;k<4;k++){const q=clamp(u*1.5-k*0.14,0,1);if(q<=0)continue;c.strokeStyle=`rgba(${k%2?PSI_VIOLET:PSI_ROSE},${(1-q)*0.85})`;c.lineWidth=lw*(2.6-k*0.4);psiArc(c,Wv.x,Wv.y,lerp(10,Wv.R,smooth01(q)),Wv.a,Wv.half);}}
  for(const r of M.runs)if(r.id==='nara_tk_atracao'&&r.phase==='manutencao'){if(g.input.isDown('run')){const w=g.mouseWorld;for(let k=0;k<3;k++){const q=fract(t*1.4+k/3);c.strokeStyle=`rgba(${PSI_ROSE},${0.7*q})`;c.lineWidth=lw*(1+q*1.5);ell(c,w.x,w.y,8+70*(1-q),(8+70*(1-q))*0.6);c.stroke();}}
    else{const a=M.aim(),R=T.range();for(let k=0;k<4;k++){const q=fract(t*1.3+k/4);c.strokeStyle=`rgba(${k%2?PSI_VIOLET:PSI_ROSE},${0.6*q})`;c.lineWidth=lw*(1+q*1.5);psiArc(c,o.x,o.y,10+R*(1-q),a,0.45);}}}
  for(const r of M.runs)if(r.id==='nara_tk_compressao'&&r.e&&r.k){const e=r.e,cc=e.isStatic?ctrOf(e):e,R=(e.combat?15:Math.max(9,(e.r||Math.max(e.hw||4,e.hd||4))+5))*(1.6-r.k*0.6),y=cc.y-(e.z||0)-8;
    for(let k=0;k<8;k++){const a=k*TAU/8+t*0.4,p=fract(t*2+k*0.13),r1=R*(1.5-p*0.7),r0=r1-R*0.35;c.strokeStyle=`rgba(255,170,235,${(0.25+r.k*0.6)*p})`;c.lineWidth=lw*(1+r.k);c.beginPath();c.moveTo(cc.x+Math.cos(a)*r1,y+Math.sin(a)*r1*0.7);c.lineTo(cc.x+Math.cos(a)*r0,y+Math.sin(a)*r0*0.7);c.stroke();}
    c.strokeStyle=`rgba(${PSI_VIOLET},${0.35+r.k*0.5})`;c.lineWidth=lw*(1+r.k*2);ell(c,cc.x,y,R,R*0.75);c.stroke();}
  if(T.precision&&T.grip.length){c.globalCompositeOperation='source-over';c.setLineDash([3*lw,3*lw]);c.strokeStyle='rgba(255,220,250,.85)';c.lineWidth=lw;for(const en of T.grip){const e=en.e;ell(c,e.x,e.y,12,7);c.stroke();}c.setLineDash([]);}
  c.restore();}
{const D=drawTK;drawTK=function(c,g,t,lw){const M=g.abilities,T=M&&M.tk;if(!T||!T.psi)return D(c,g,t,lw);M.tk=null;try{D(c,g,t,lw);}finally{M.tk=T;}drawPsiTK(c,g,t,lw);};}
ZONE_DRAW.psistorm=function(c,z,t,lw){const k=z.k??1,R=z.r;c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(${PSI_VIOLET},${0.07*k})`;ell(c,z.x,z.y,R,R*0.6);c.fill();
  for(let j=0;j<5;j++){const u=fract(t*0.5+j/5),rr=R*(1-u*0.85);c.strokeStyle=`rgba(${j%2?PSI_VIOLET:PSI_ROSE},${0.45*k*u})`;c.lineWidth=lw*1.5;ell(c,z.x,z.y-u*18,rr,rr*0.6);c.stroke();}
  for(let j=0;j<18;j++){const a=z.spin*(1+(j%3)*0.25)+j*0.9,rr=R*(0.25+(j%5)*0.17);c.fillStyle=`rgba(255,205,245,${0.8*k})`;c.fillRect(z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6-6-(j%4)*5,1.3,1.3);}c.restore();};

// 8S.8 Ícones, círculo, conjuntos e painel
const psiIcon=fn=>function(c,s){c.strokeStyle='#ef9cf0';c.fillStyle='#ef9cf0';c.lineCap='round';c.lineWidth=s*0.045;fn(c,s);};
const pBx=(c,s,x,y,w)=>c.strokeRect(s*(x-w/2),s*(y-w/2),s*w,s*w),pRg=(c,s,x,y,rx,ry,a0=0,a1=TAU)=>{c.beginPath();c.ellipse(s*x,s*y,s*rx,s*(ry??rx),0,a0,a1);c.stroke();},pDt=(c,s,x,y,r)=>{c.beginPath();c.arc(s*x,s*y,s*r,0,TAU);c.fill();};
const pLn=(c,s,...p)=>{c.beginPath();c.moveTo(s*p[0],s*p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(s*p[i],s*p[i+1]);c.stroke();};
Object.assign(ICON_DRAW,{
  nara_telecinese:psiIcon((c,s)=>{pBx(c,s,0.5,0.5,0.2);pRg(c,s,0.5,0.5,0.26);c.globalAlpha=0.55;pRg(c,s,0.5,0.5,0.37);}),
  nara_tk_suspensao:psiIcon((c,s)=>{pBx(c,s,0.5,0.34,0.22);pRg(c,s,0.5,0.66,0.2,0.05);pRg(c,s,0.5,0.8,0.3,0.07);}),
  nara_tk_atracao:psiIcon((c,s)=>{pDt(c,s,0.26,0.5,0.08);for(let k=0;k<3;k++)pLn(c,s,0.55+k*0.13,0.32,0.45+k*0.13,0.5,0.55+k*0.13,0.68);}),
  nara_tk_repulsao:psiIcon((c,s)=>{pDt(c,s,0.22,0.5,0.08);for(let k=0;k<3;k++)pLn(c,s,0.4+k*0.15,0.3,0.52+k*0.15,0.5,0.4+k*0.15,0.7);}),
  nara_tk_arremesso:psiIcon((c,s)=>{pBx(c,s,0.7,0.3,0.2);c.setLineDash([s*0.06,s*0.05]);c.beginPath();c.moveTo(s*0.16,s*0.8);c.quadraticCurveTo(s*0.24,s*0.32,s*0.56,s*0.3);c.stroke();c.setLineDash([]);}),
  nara_tk_imobilizacao:psiIcon((c,s)=>{pDt(c,s,0.5,0.32,0.09);pLn(c,s,0.5,0.42,0.5,0.74);for(let k=0;k<3;k++)pRg(c,s,0.5,0.45+k*0.15,0.28,0.06);}),
  nara_tk_compressao:psiIcon((c,s)=>{pBx(c,s,0.5,0.5,0.18);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])pLn(c,s,0.5+x*0.38,0.5+y*0.38,0.5+x*0.2,0.5+y*0.2);pRg(c,s,0.5,0.5,0.4);}),
  nara_tk_desarme:psiIcon((c,s)=>{c.fillRect(s*0.46,s*0.24,s*0.32,s*0.09);c.fillRect(s*0.52,s*0.3,s*0.08,s*0.14);pRg(c,s,0.28,0.72,0.1);c.setLineDash([s*0.05,s*0.05]);pLn(c,s,0.34,0.62,0.5,0.46);c.setLineDash([]);}),
  nara_tk_coletiva:psiIcon((c,s)=>{for(const[x,y]of[[0.28,0.4],[0.52,0.24],[0.74,0.42],[0.48,0.52]])pBx(c,s,x,y,0.14);pRg(c,s,0.5,0.78,0.33,0.09);}),
  nara_tk_orbita:psiIcon((c,s)=>{pDt(c,s,0.5,0.5,0.09);pRg(c,s,0.5,0.52,0.36,0.17);for(const[x,y]of[[0.16,0.52],[0.8,0.44],[0.52,0.7]])pBx(c,s,x,y,0.1);}),
  nara_tk_tempestade:psiIcon((c,s)=>{for(let k=0;k<4;k++)pRg(c,s,0.5,0.72-k*0.14,0.36-k*0.07,0.08-k*0.012,0.4+k,5.6+k);pBx(c,s,0.74,0.24,0.1);}),
});
for(const id of['nara_telecinese'].concat(PSI_IDS))ICON_COLORS[id]='#ef9cf0';
{const D=CHARACTER_DEFS.nara,A=D.abilities;D.telecinese=true;D.basico='disparos';D.bolts=NARA_BOLTS;
  const prov=['projetil','esfera','feixe','onda','barreira','recuperacao'];A.disponiveis=['nara_telecinese'].concat(PSI_IDS,prov);
  A.sets=[PSI_IDS,[],[],[],prov];A.setNames=['Telecinese','Controle avançado','Combate telecinético','Ataques psíquicos','Provisórias'];}
// Sessão salva antes da 14A: descarta os conjuntos antigos da Nara para os novos aparecerem (domínio e especial são mantidos)
{const L=loadSave;loadSave=function(g,d){const C=d&&d.chars&&d.chars.nara;if(C&&C.sets&&!C.sets.some(s=>s&&s.some(x=>x&&x.startsWith('nara_')))){delete C.sets;C.setIdx=0;C.sel=0;}return L.call(this,g,d);};}
function initTraining14(g){const b=document.getElementById('btnTkLv');if(!b)return;const old=b.onclick;
  b.onclick=()=>{const M=g.abilities;if(!M.tk||!M.tk.psi)return old();const L=+document.getElementById('selTkLv').value;for(const id of['nara_telecinese'].concat(PSI_IDS))M.setLevel(id,L);g.fillDom&&g.fillDom();g.save();const lv=PSI_LEVELS[L-1];g.hud.toast('Domínio telecinético (Nara)',`Nível ${L}: até ${lv.mass} kg, ${lv.n} alvos, alcance ${lv.range}.`);};}
// 8S.9 Refinamento (V0.14a.1): impulsos em frente de onda, transições de captura e arremesso, manutenção prolongada mais econômica
// Impulso psíquico desenhado como frente de onda (crescente), não como esfera de energia
function drawPsiBolts(c,L,v){c.save();c.lineCap='round';for(const p of L){if(!inRect(v,p.x,p.y))continue;const a=Math.atan2(p.dy,p.dx),R=p.radius*2.3,sy=p.y-p.z,strong=p.key==='impulso_psi_forte';
    c.globalCompositeOperation='source-over';c.fillStyle='rgba(0,0,0,.14)';ell(c,p.x,p.y,R*0.7,R*0.3);c.fill();c.globalCompositeOperation='lighter';
    for(let k=3;k>=1;k--){const rr=R*(1+k*0.2),bx=p.x-p.dx*k*R*0.9-p.dx*rr*0.55,by=sy-p.dy*k*R*0.9-p.dy*rr*0.55;c.strokeStyle=`rgba(${PSI_VIOLET},${0.4/k})`;c.lineWidth=1.3;c.beginPath();c.arc(bx,by,rr,a-1,a+1);c.stroke();}
    c.globalAlpha=0.5;const s=R*2.2;c.drawImage(glowSprite(strong?PSI_VIOLET:PSI_ROSE),p.x-s,sy-s,s*2,s*2);c.globalAlpha=1;
    const cx=p.x-p.dx*R*0.55,cy=sy-p.dy*R*0.55;c.strokeStyle=`rgba(${PSI_ROSE},.95)`;c.lineWidth=strong?2.6:1.9;c.beginPath();c.arc(cx,cy,R,a-1.05,a+1.05);c.stroke();
    c.strokeStyle='rgba(255,240,252,.95)';c.lineWidth=strong?1.1:0.8;c.beginPath();c.arc(cx,cy,R,a-0.7,a+0.7);c.stroke();}c.restore();}
{const D=ProjectileSystem.prototype.draw;ProjectileSystem.prototype.draw=function(c,v){const all=this.list;if(!all.some(p=>p.def.energy==='psiquica'&&p.key.startsWith('impulso_psi')))return D.call(this,c,v);
  const psi=all.filter(p=>!p.dead&&p.key.startsWith('impulso_psi'));this.list=all.filter(p=>!p.key.startsWith('impulso_psi'));try{D.call(this,c,v);}finally{this.list=all;}drawPsiBolts(c,psi,expand(v,30));};}
// Arremesso com antecipação: o alvo recua por um instante, comprime a aura e só então é lançado
Object.assign(PsiTK.prototype,{
  throwEntry(en,dir,o2={}){if(en.windup)return;if(o2.now||!this.grip.includes(en))return asPsi(()=>Telekinesis.prototype.throwEntry.call(this,en,dir,o2));
    en.windup={dir,o2,t:0};en.mode='windup';this.g.combat.sfx.play('psiPull',en.e,0.7);},
  update(dt){asPsi(()=>Telekinesis.prototype.update.call(this,dt));
    for(const en of this.grip.slice()){const e=en.e,W=en.windup;
      if(W){W.t+=dt;const k=-110*(1-W.t/0.11);if(en.kind==='body'){e.vx=W.dir.x*k;e.vy=W.dir.y*k;}else{e.kv.x=W.dir.x*k;e.kv.y=W.dir.y*k;}
        if(W.t>=0.11){en.windup=null;asPsi(()=>Telekinesis.prototype.throwEntry.call(this,en,W.dir,W.o2));const p=W.dir;this.g.combat.fx.burst('pBlock',e.x,e.y,(e.z||0)+6,{dir:Math.atan2(p.y,p.x)});}continue;}
      // Ao se desprender do chão, o alvo estremece sob a pressão psíquica
      if(en.t<0.3&&en.kind==='body'&&en.mode!=='orbit'){e.vx+=(Math.random()-0.5)*30;e.vy+=(Math.random()-0.5)*30;}}},
});
// Manipulação prolongada (mais de 3 s com todos os alvos) gasta 20% menos energia
Object.defineProperty(PsiTK.prototype,'lvl',{configurable:true,get(){const L=PSI_LEVELS[this.L-1],x=(this.g.training&&this.g.training.tkExtra)||0,long=this.grip.length>0&&this.grip.every(en=>en.t>3);
  return x||long?Object.assign({},L,{n:L.n+x,eff:L.eff*(long?0.8:1)}):L;}});
// Repulsão: cone de ondas concêntricas a partir da Nara
{const B=ABILITY_BEHAVIORS.nara_tk_repulsao,E=B.execute;B.execute=function(m,r){E.call(this,m,r);psiWave(m.g,{x:m.o.x,y:m.o.y,a:m.aim(),half:0.42,R:m.tk.range()*0.85,dur:0.5});};}
window.initTraining14=initTraining14;window.PSI_LEVELS=PSI_LEVELS;