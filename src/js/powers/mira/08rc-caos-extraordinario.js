/* ---------- 8RC. CAOS ABSOLUTO — ENERGIA EXTRAORDINÁRIA E DOMÍNIO MÁGICO (ETAPA 15B) ----------
   Habilidades 01–16 da Etapa 15. Só funcionam com o Caos Absoluto ativo (def.reqAbs). Reaproveitam o motor de habilidades
   (zonas, explosões, dano, impulsos), a defesa da Mira (gancho de projéteis do Ward), a feitiçaria (dissipação, encantamentos,
   selos), as runas, as ilusões e o motor de efeitos (VFX) com a paleta do Caos Absoluto.
   Fontes (resumo; cada habilidade guarda a sua em "origem"):
   - Naturais/amplificadas: explosões e ondas de magia do caos (quadrinhos em geral, WandaVision, Multiverso da Loucura), absorção e
     redirecionamento de energia (quadrinhos, em momentos de poder ampliado), dissipação e ruptura de feitiços (Scarlet Witch 2015–2017,
     The Children's Crusade), supressão de poderes (o "no more mutants" de House of M é a referência extrema; aqui é local e parcial).
   - Adaptações originais do jogo: Tempestade, Singularidade, Colunas, Chuva, Vórtice e Convergência do Caos como formas jogáveis,
     a conversão da energia absorvida e a amplificação arcana com teto. */

// 8RC.1 Base comum, exigência do Caos Absoluto e utilitários
const XPAL=VFX_PAL.absoluto,XSC='255,60,90',XGOLD='247,199,128',XWHITE='255,241,221';
const X_ORIG=(tipo,canon)=>({canonico:!!canon,tipo,ref:'quadrinhos da Feiticeira Escarlate, WandaVision, Doutor Estranho no Multiverso da Loucura; nomes e visuais originais'});
const XBASE=Object.assign({},MIRA_BASE,{reqAbs:true,dominio:{max:7},efic:true,canais:['maos'],maos:'ambas',cancelaEm:['estado','esquiva','derrota'],compat:['barreira'],intensidade:{fonte:'dominio'}});
{const CK=AbilityManager.prototype.check;AbilityManager.prototype.check=function(def){const w=CK.call(this,def);if(w)return w;if(def&&def.reqAbs&&!(this._abs&&this._abs.active))return'requer o Caos Absoluto (V → 3)';return null;};}
function xFoes(g,o,x,y,r){return Targeting.query(g,{type:'circle',x,y,r},{exclude:[o],kinds:['actor']}).actors.filter(a=>a.combat&&a.combat.alive&&a.combat.team!==o.combat.team);}
function xAll(g,o,x,y,r){return Targeting.query(g,{type:'circle',x,y,r},{exclude:[o]});}
function xEnergy(m,amt){const o=m.o,cb=o.combat,W=wardOf(m),toEn=amt*0.5,toPool=amt*0.5;Mech.energy(m.g,o,toEn);W.stored=Math.min(W.maxStore(),W.stored+toPool);W.storedT=0;return amt;}
function xLift(a,z){if(!a)return;a.z=Math.max(a.z||0,z);a.vz=0;}
function xNote(m,t){m.note(t);}
// pontos para efeitos temporizados próprios (relâmpagos, drenagens, avisos de queda)
VFX.TIMED_DRAW.xbolt=function(c,e,u,t){const k=1-u,P=e.pts;c.strokeStyle=`rgba(${XSC},${0.55*k})`;c.lineWidth=2.4;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
  c.strokeStyle=`rgba(${XWHITE},${0.95*k})`;c.lineWidth=0.7;c.stroke();VFX.glow(c,P[P.length-1][0],P[P.length-1][1],10*k+4,XSC,0.7*k);};
VFX.TIMED_DRAW.xdrain=function(c,e,u,t){const k=1-u,ex=e.to.x,ey=e.to.y-(e.to.z||0)-14;for(let j=0;j<2;j++)VFX.filament(c,e.x,e.y-e.z,ex,ey,{t,seed:e.seed+j*2,amp:5,col:e.col||XSC,core:XWHITE,a:0.7*k,w:0.5});
  const q=smooth01(u);VFX.glow(c,lerp(e.x,ex,q),lerp(e.y-e.z,ey,q),3,XGOLD,0.9*k);};
function xBolt(fx,x0,y0,x1,y1,dur=0.22){const n=7,pts=[];for(let i=0;i<=n;i++){const u=i/n,j=i&&i<n?(Math.random()-0.5)*9:0;pts.push([lerp(x0,x1,u)+j,lerp(y0,y1,u)+j*0.3]);}VFX.timed(fx,'xbolt',{x:x1,y:y1,z:0,pts,dur});}

// 8RC.2 Cadastro das habilidades 01–16
const XD=(id,o)=>Object.assign({},XBASE,{id,icone:id},o);
Object.assign(ABILITY_DEFS,{
  mira_x_liberacao:XD('mira_x_liberacao',{nome:'Liberação do Caos',nomeEn:'Chaos Unleashed',categoria:'ofensiva',sub:'Energia extraordinária',ativacao:'carregamento',alvo:'proprio',alcance:0,carga:2.4,
    intensidade:{fonte:'carga',min:0.4,max:1},tipoDano:'energetico',custoMin:30,niveis:[{dano:30,R:95,ondas:2,forca:420,custo:30},{dano:46,R:145,ondas:3,forca:640,custo:45},{dano:66,R:205,ondas:4,forca:920,custo:60}],
    escala:{recarga:[8,20]},consumoTxt:'30 / 45 / 60 conforme a intensidade',intensTxt:'três intensidades pelo tempo de carga (2,4 s até a máxima)',preparo:0,recuperacao:0.5,moveMul:0.15,anim:'absRise',canais:['maos','concentracao'],cancelaEm:['estado','derrota'],
    desc:'Segure para concentrar energia em três intensidades; ao soltar, ondas escarlates sucessivas partem em todas as direções. Cada onda vai mais longe, empurra veículos, objetos e pessoas e danifica o que for destrutível.',
    vfx:'Runas a cada intensidade, aura crescente, ondas douradas e escarlates em sequência, estilhaços e luz no chão',sfx:'Ressonância crescente e estrondos sucessivos',ambiente:'Empurra veículos e objetos, quebra objetos frágeis, NPCs fogem',
    evolucao:'Dano, raio e força crescem com o domínio.',origem:X_ORIG('Inspirada nas grandes explosões de magia do caos (WandaVision, Multiverso da Loucura); as três intensidades e as ondas sucessivas são adaptação do jogo',true)}),
  mira_x_tempestade:XD('mira_x_tempestade',{nome:'Tempestade do Caos',nomeEn:'Chaos Tempest',categoria:'ofensiva',sub:'Energia extraordinária',ativacao:'selecaoArea',alvo:'circulo',alcance:260,area:85,duracao:9,
    dano:14,tipoDano:'energetico',custo:40,recarga:18,preparo:0.6,recuperacao:0.3,anim:'conjure',moveMul:0.4,
    desc:'Escolha uma região: por 9 s ela vira um foco de atividade mágica. Descargas caem do alto sobre os alvos dentro dela (inimigos primeiro, depois objetos), saltam para até dois inimigos próximos e rajadas giram os objetos leves.',
    vfx:'Nuvem rúnica no alto, descargas em zigue-zague, anéis no chão',sfx:'Estalos e trovões',ambiente:'Objetos leves giram; descargas acertam objetos quando não há inimigos',
    evolucao:'Ritmo, dano e área crescem com o domínio.',origem:X_ORIG('Adaptação original do jogo a partir das descargas de energia da personagem')}),
  mira_x_singularidade:XD('mira_x_singularidade',{nome:'Singularidade Escarlate',nomeEn:'Scarlet Singularity',categoria:'ofensiva',sub:'Energia extraordinária',ativacao:'selecaoArea',alvo:'circulo',alcance:240,area:110,duracao:3,
    dano:60,tipoDano:'energetico',forca:700,custo:45,recarga:16,preparo:0.5,recuperacao:0.3,anim:'swirl',moveMul:0.4,
    desc:'Concentra energia num ponto: por 3 s objetos e inimigos são puxados em espiral para o centro; então tudo é liberado numa grande descarga que fere e arremessa para fora. É um núcleo de magia, não um buraco negro.',
    vfx:'Núcleo escarlate e dourado, anéis rúnicos se fechando, faixas em espiral; explosão com onda',sfx:'Zumbido grave que sobe até a explosão',ambiente:'Atrai e depois lança objetos e veículos leves',
    evolucao:'Raio de atração e dano crescem com o domínio.',origem:X_ORIG('Adaptação original do jogo')}),
  mira_x_colunas:XD('mira_x_colunas',{nome:'Colunas do Caos',nomeEn:'Chaos Pillars',categoria:'ofensiva',sub:'Energia extraordinária',ativacao:'segurar',alvo:'cursor',alcance:260,
    dano:36,tipoDano:'energetico',custo:6,custoMin:18,consumoTxt:'6 para começar + 12 por coluna marcada',recarga:10,preparo:0,recuperacao:0.3,anim:'conjure',moveMul:0.3,area:20,
    desc:'Segure e passe o cursor pelo chão para marcar pontos (3 + domínio/2, até 6). Ao soltar, colunas verticais de energia irrompem em sequência nos pontos marcados, ferindo e lançando para o alto quem estiver em cima.',
    vfx:'Runas numeradas no chão; colunas altas com núcleo branco e bordas douradas',sfx:'Pulso a cada marca e erupções',ambiente:'Lança objetos para o alto e danifica estruturas frágeis',
    evolucao:'O número de pontos cresce com o domínio.',origem:X_ORIG('Adaptação original do jogo')}),
  mira_x_aniquilacao:XD('mira_x_aniquilacao',{nome:'Onda de Aniquilação',nomeEn:'Annihilation Wave',categoria:'ofensiva',sub:'Energia extraordinária',ativacao:'toque',alvo:'direcao',alcance:360,
    dano:40,tipoDano:'energetico',forca:760,custo:40,recarga:12,preparo:0.7,recuperacao:0.4,anim:'push',moveMul:0.2,area:70,
    desc:'Libera uma parede de energia na direção do cursor. A frente para onde bate em paredes (danificando-as), empurra objetos e veículos, rompe barreiras e resguardos de outras equipes, destrói projéteis e fere os inimigos.',
    vfx:'Frente curva luminosa com runas, rastro de estilhaços',sfx:'Rugido crescente',ambiente:'Bloqueada por paredes; quebra objetos frágeis',
    evolucao:'Dano, largura e alcance crescem com o domínio.',origem:X_ORIG('Inspirada nas ondas de energia da personagem; a frente que para em obstáculos é adaptação do jogo',true)}),
  mira_x_chuva:XD('mira_x_chuva',{nome:'Chuva Escarlate',nomeEn:'Scarlet Rain',categoria:'ofensiva',sub:'Energia extraordinária',ativacao:'selecaoArea',alvo:'circulo',alcance:280,area:80,duracao:5,
    dano:18,tipoDano:'energetico',custo:38,recarga:15,preparo:0.5,recuperacao:0.3,anim:'conjure',moveMul:0.4,
    desc:'Escolha uma região: energia se materializa no alto e cai em impactos sucessivos por 5 s. Cada queda é avisada por um círculo no chão 0,6 s antes; metade delas mira os inimigos dentro da área.',
    vfx:'Círculos de aviso, lanças de energia descendo pelo eixo de altura, explosões',sfx:'Assobio de queda e impactos',ambiente:'Danifica objetos e estruturas frágeis',
    evolucao:'Ritmo, dano e área crescem com o domínio.',origem:X_ORIG('Adaptação original do jogo')}),
  mira_x_vortice:XD('mira_x_vortice',{nome:'Vórtice do Caos',nomeEn:'Chaos Vortex',categoria:'controleFisico',sub:'Energia extraordinária',ativacao:'canalizacao',alvo:'cursor',alcance:300,area:70,duracao:10,
    dano:6,tipoDano:'energetico',custo:20,custoPorSeg:6,recarga:12,preparo:0.3,recuperacao:0.4,anim:'swirl',moveMul:0.5,
    desc:'Segure para manter um redemoinho que segue o cursor: ergue, gira e desloca objetos (até 10) e personagens (até 6). A rolagem do mouse muda a intensidade; soltar encerra e lança tudo para fora. Dura até 10 s.',
    vfx:'Funil de anéis girando, braços em espiral, detritos em órbita',sfx:'Vento rodopiante',ambiente:'Suspende objetos e veículos leves; inimigos ficam suspensos',
    evolucao:'Raio, massa afetada e dano crescem com o domínio.',origem:X_ORIG('Amplia o Vórtice Carmesim: aqui a posição, a intensidade e a duração são controladas')}),
  mira_x_convergencia:XD('mira_x_convergencia',{nome:'Convergência Mágica',nomeEn:'Arcane Convergence',categoria:'ofensiva',sub:'Energia extraordinária',ativacao:'carregamento',alvo:'direcao',alcance:340,carga:2,
    intensidade:{fonte:'carga',min:0.35,max:1},tipoDano:'energetico',custoMin:20,escala:{dano:[34,90],area:[40,95],custo:[20,55],recarga:[5,11]},consumoTxt:'20 a 55 conforme a carga',intensTxt:'cresce durante 2 s de carga',
    preparo:0,recuperacao:0.35,moveMul:0.4,anim:'orb2',
    desc:'Segure para fundir energias numa esfera: a do caos, a energia absorvida guardada e projéteis inimigos de energia que passarem perto (puxados para dentro). A rolagem alterna o modo: projétil (explode no impacto) ou explosão ao redor da Mira.',
    vfx:'Esfera com três camadas de cor, fluxos convergindo, explosão ampla',sfx:'Acorde que se adensa e explosão',ambiente:'Explosão empurra e quebra objetos',
    evolucao:'Dano e área crescem com o domínio e a carga.',origem:X_ORIG('Adaptação original do jogo')}),
  mira_x_absorcao:XD('mira_x_absorcao',{nome:'Absorção Extraordinária',nomeEn:'Grand Absorption',categoria:'defensiva',sub:'Absorção e domínio',ativacao:'alternancia',alvo:'proprio',alcance:70,
    custo:10,custoPorSeg:3,recarga:3,preparo:0,recuperacao:0.1,anim:null,moveMul:0.9,canais:['concentracao'],cancelaEm:['derrota','energia'],compat:['*'],
    desc:'Liga um campo de 70 px que puxa e absorve ataques de energia de outras equipes. Energia: absorção total; magia: 85%; psíquica: 50%; ataques físicos não são absorvidos. Ataques muito fortes são absorvidos em parte e seguem enfraquecidos. Metade vira energia, metade fica guardada para a Conversão e a Convergência.',
    vfx:'Anel de captura, projéteis curvando para a Mira, filamentos dourados',sfx:'Sucção cristalina',ambiente:'—',
    evolucao:'Capacidade por segundo cresce com o domínio.',origem:X_ORIG('A personagem absorve energia em vários arcos dos quadrinhos; a compatibilidade por tipo é adaptação do jogo',true)}),
  mira_x_absmagia:XD('mira_x_absmagia',{nome:'Absorção de Magia',nomeEn:'Magic Drain',categoria:'absoluto',sub:'Absorção e domínio',ativacao:'selecaoArea',alvo:'circulo',alcance:220,area:60,
    custo:14,recarga:8,preparo:0.5,recuperacao:0.3,anim:'conjure',moveMul:0.4,
    desc:'Drena a magia numa área: feitiços de inimigos usuários de magia (interrompe a conjuração e os enfraquece), estados mágicos alheios, runas, encantamentos, selos, ilusões e projéteis arcanos. A energia drenada vem para a Mira (metade energia, metade guardada). Magias mais fortes que a Mira perdem só parte.',
    vfx:'Fios de energia saindo de cada fonte até a Mira',sfx:'Sopro invertido',ambiente:'Remove runas e ilusões na área (inclusive as da Mira)',
    evolucao:'Potência e área crescem com o domínio.',origem:X_ORIG('Inspirada na drenagem de magia de outros feiticeiros (quadrinhos)',true)}),
  mira_x_redirecionar:XD('mira_x_redirecionar',{nome:'Redirecionamento Mágico',nomeEn:'Arcane Redirection',categoria:'defensiva',sub:'Absorção e domínio',ativacao:'alternancia',alvo:'proprio',alcance:80,
    custo:12,custoPorSeg:3,recarga:4,preparo:0,recuperacao:0.1,anim:null,moveMul:0.85,canais:['concentracao'],cancelaEm:['derrota','energia'],compat:['*'],
    desc:'Liga um campo que captura ataques de energia e magia de outras equipes (até 4 + domínio/2). Os projéteis presos orbitam a Mira e são relançados, 25% mais fortes, contra inimigos diferentes, de preferência outros que não o atirador. Sem inimigos por perto, se desfazem em 4 s.',
    vfx:'Projéteis orbitando com anéis dourados, linhas até os alvos escolhidos',sfx:'Zumbido e disparos',ambiente:'—',
    evolucao:'Capacidade de captura cresce com o domínio.',origem:X_ORIG('Amplia a Interceptação: aqui a redistribuição entre alvos é automática',true)}),
  mira_x_supressao:XD('mira_x_supressao',{nome:'Supressão Extraordinária',nomeEn:'Grand Suppression',categoria:'controleMental',sub:'Absorção e domínio',ativacao:'toque',alvo:'proprio',alcance:120,area:120,duracao:9,
    custo:30,recarga:20,preparo:0.6,recuperacao:0.3,anim:'conjure',moveMul:0.5,
    desc:'Cria por 9 s um campo de 120 px que acompanha a Mira: inimigos dentro perdem força, precisão e velocidade e conjuradores podem ter o feitiço interrompido; ataques de energia e magia que entram perdem força. A intensidade depende da resistência mágica e do poder mágico de cada alvo: nada é anulado por completo.',
    vfx:'Domo de anéis rúnicos acinzentados e dourados, marcas ⊘ nos afetados',sfx:'Zumbido abafado',ambiente:'—',
    evolucao:'Intensidade e duração crescem com o domínio.',origem:X_ORIG('Referência distante ao "no more mutants" (House of M); aqui é local, temporária e parcial',true)}),
  mira_x_desencanto:XD('mira_x_desencanto',{nome:'Desencantamento Coletivo',nomeEn:'Mass Disenchantment',categoria:'absoluto',sub:'Absorção e domínio',ativacao:'selecaoArea',alvo:'circulo',alcance:240,area:130,
    custo:28,recarga:14,preparo:0.9,recuperacao:0.4,anim:'conjure',moveMul:0.3,
    desc:'Numa região grande, desfaz maldições e estados mágicos, encantamentos, selos, runas, ilusões e projéteis arcanos, com potência 40% maior que a da Mira. Proteções lançadas pela Mira em si mesma ficam. Efeitos ainda mais fortes perdem metade do tempo.',
    vfx:'Anel branco-dourado varrendo a área, runas se partindo',sfx:'Acorde límpido',ambiente:'Remove runas e ilusões na área (inclusive as da Mira)',
    evolucao:'Área e potência crescem com o domínio.',origem:X_ORIG('Inspirada na dissipação de feitiços da série Scarlet Witch (2015–2017)',true)}),
  mira_x_amplificar:XD('mira_x_amplificar',{nome:'Amplificação Arcana',nomeEn:'Arcane Amplification',categoria:'absoluto',sub:'Absorção e domínio',ativacao:'toque',alvo:'proprio',alcance:0,duracao:12,
    custo:22,recarga:25,preparo:0.4,recuperacao:0.3,anim:'absRise',moveMul:0.5,
    desc:'Por 12 s, a magia da Mira fica 35% mais forte e as áreas 15% maiores. Não acumula: usar de novo só renova o tempo. A potência total, somando todas as fontes (manifestação, Darkhold, energia absorvida, intensificação), tem teto de ×2,6.',
    vfx:'Runas douradas subindo pelos braços, aura mais intensa',sfx:'Acorde ascendente',ambiente:'—',
    evolucao:'A duração cresce com o domínio.',origem:X_ORIG('Adaptação original do jogo')}),
  mira_x_conversao:XD('mira_x_conversao',{nome:'Conversão Energética',nomeEn:'Energy Conversion',categoria:'absoluto',sub:'Absorção e domínio',ativacao:'toque',alvo:'proprio',alcance:0,
    custo:0,recarga:6,preparo:0.2,recuperacao:0.2,anim:'cast',moveMul:0.6,
    desc:'Escolha (1–4) em que converter a energia absorvida guardada: recuperação (vida), reserva mágica (energia), reforço de barreiras (resistência do escudo e proteção temporária) ou intensificação (os próximos 3 ataques mais fortes). Precisa de pelo menos 5 de energia guardada.',
    vfx:'Energia guardada saindo em espiral e se transformando na cor escolhida',sfx:'Pulso',ambiente:'—',
    evolucao:'A eficiência da conversão cresce com o domínio.',origem:X_ORIG('Adaptação original do jogo')}),
  mira_x_ruptura:XD('mira_x_ruptura',{nome:'Ruptura de Encantamentos',nomeEn:'Spellbreak',categoria:'absoluto',sub:'Absorção e domínio',ativacao:'selecaoAlvo',alvo:'qualquer',alcance:220,
    custo:20,recarga:9,preparo:0.8,recuperacao:0.3,anim:'conjure',moveMul:0.3,
    desc:'Escolha uma pessoa ou um objeto: rompe prisões, correntes, selos, contenções, banimentos, encantamentos, resguardos e barreiras mágicas dele, inclusive os mais complexos (até o dobro da potência da Mira), e desfaz runas e círculos presos a ele ou ao redor.',
    vfx:'Rachaduras de luz se espalhando pelo efeito até ele se partir',sfx:'Estalo cristalino',ambiente:'—',
    evolucao:'A potência cresce com o domínio.',origem:X_ORIG('Inspirada na quebra de feitiços e selos (The Children\'s Crusade, Scarlet Witch 2015)',true)}),
});
const X_IDS=['mira_x_liberacao','mira_x_tempestade','mira_x_singularidade','mira_x_colunas','mira_x_aniquilacao','mira_x_chuva','mira_x_vortice','mira_x_convergencia',
  'mira_x_absorcao','mira_x_absmagia','mira_x_redirecionar','mira_x_supressao','mira_x_desencanto','mira_x_amplificar','mira_x_conversao','mira_x_ruptura'];
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(X_IDS.filter(i=>!A.disponiveis.includes(i)));
 ABILITY_SETS.push({id:'energiaX',nome:'Energia extraordinária',slots:Array(10).fill(null)},{id:'dominioX',nome:'Absorção e domínio mágico',slots:Array(10).fill(null)});
 const n=ABILITY_SETS.length;A.sets[n-2]=X_IDS.slice(0,8);A.sets[n-1]=X_IDS.slice(8);}
const X_SET_IDX=[ABILITY_SETS.length-2,ABILITY_SETS.length-1];

// 8RC.3 Estado de supressão (intensidade s: força, precisão e velocidade menores)
STATUS_DEFS.supCaos={label:'Suprimido pelo Caos',icon:'⊘',color:'#d8c08a',stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true};
{const OS=Combatant.prototype.onStatus;Combatant.prototype.onStatus=function(key,on,s){OS.call(this,key,on,s);if(key!=='supCaos')return;const A=this.attrs;
  if(on){const k=clamp(s.intensity||0.5,0.1,0.9);A.addMod({id:'supc_f',key:'forca',mul:1-0.5*k});A.addMod({id:'supc_p',key:'precisao',mul:1-0.35*k});A.addMod({id:'supc_v',key:'velocidade',mul:1-0.2*k});}
  else{A.removeMod('supc_f');A.removeMod('supc_p');A.removeMod('supc_v');}};}
function supStrength(m,a){const T=ENEMY_TYPES[a.typeKey]||{},res=a.combat.attrs.get('resMagica')||0,mg=T.magic||0,P=m.power();return clamp(P/(P+res*3+mg*0.4),0.15,0.85);}

// 8RC.4 Comportamentos
const XB={};
// 01 Liberação do Caos
XB.mira_x_liberacao={
  stage(r){return r.charge>=0.8?3:r.charge>=0.4?2:1;},
  chargeTick(m,r,dt){const o=m.o,g=m.g,fx=g.combat.fx,st=this.stage(r);r.acc=(r.acc||0)+dt;
    if(r.acc>0.05){r.acc=0;fxConverge(fx,o.x,o.y,(o.z||0)+14,40+st*20,1+st,[XSC,XGOLD,XWHITE],{dur:0.4,dz:12});}
    if(st!==r.stage){r.stage=st;VFX.impact(fx,o.x,o.y,(o.z||0)+14,{pal:'absoluto',r:6+st*4,embers:4+st*2,frag:2,smoke:1,dist:false},1);g.combat.sfx.play('chaosShot2',o,0.6+st*0.2);m.note(`Liberação do Caos: intensidade ${st}`);}
    if(st===3&&Math.random()<0.25)for(const b of g.physics.bodies){const d=Math.hypot(b.x-o.x,b.y-o.y);if(d<80&&b.mass<900&&b.z<=0.5){b.sleeping=false;b.vz=Math.max(b.vz||0,14);}}
    if(o===g.player)g.camera.addTrauma(dt*0.08*st);},
  costAt(m,r){return this.levelOf(m,r).custo;},
  levelOf(m,r){return r.def.niveis[this.stage(r)-1];},
  execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,cs=g.combat,N=this.levelOf(m,r),pw=m.power(),R=N.R*m.dom(id,'tamanho'),st=this.stage(r);
    const rings=[];for(let k=0;k<N.ondas;k++)rings.push({t0:k*0.28,R:R*(0.55+0.45*(k+1)/N.ondas),dmg:N.dano*pw*m.dom(id,'dano')*Math.pow(0.78,k),f:N.forca*pw*Math.pow(0.85,k),hit:new Set(),r:0,done:false});
    Mech.zone(g,{x:o.x,y:o.y,r:R,dur:N.ondas*0.28+0.9,interval:0,src:o,custom:'xwave',rings,last:0,st,label:D.nome,tick:z=>this.tick(m,z)});
    VFX.impact(cs.fx,o.x,o.y,(o.z||0)+12,{pal:'absoluto',r:14+st*6,smoke:4+st*2,embers:10,frag:8,rem:true,w:2.2,dist:true},1);cs.sfx.play('xRelease',o);
    cs.noise(o.x,o.y,o,1,'Uma explosão enorme de energia escarlate');if(o===g.player)g.camera.addTrauma(0.25+st*0.1);m.note(`Liberação do Caos (intensidade ${st})`);m.gainXp(id,4+st);},
  tick(m,z){const g=m.g,dt=Math.max(0,z.age-z.last);z.last=z.age;for(const W of z.rings){if(z.age<W.t0||W.done)continue;const sp=W.R/0.55;W.r=Math.min(W.R,W.r+sp*dt);
    const Q=xAll(g,z.src,z.x,z.y,W.r+6);for(const t of Q.actors.concat(Q.bodies,Q.statics)){if(W.hit.has(t))continue;const d=Math.hypot(t.x-z.x,t.y-z.y);if(d<W.r-18||d>W.r+6)continue;W.hit.add(t);
      if(t.combat&&t.combat.team===z.src.combat.team&&!t.npc)continue;const dir=norm(t.x-z.x,t.y-z.y),k=1-0.4*d/W.R;
      Mech.damage(g,z.src,t,{type:'energetico',amount:W.dmg*k*(t.npc?0.5:1),dir,knock:W.f*k,objForce:W.f*14*k,lift:0.5,stagger:0.35,origin:{x:z.x,y:z.y},label:'Liberação do Caos'});}
    if(W.r>=W.R)W.done=true;}}};
// 02 Tempestade do Caos
XB.mira_x_tempestade={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),dur=D.duracao*m.dom(id,'duracao');
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur,interval:0,src:o,custom:'xstorm',last:0,next:0.3,gust:1,spin:0,def:D,label:D.nome,tick:z=>this.tick(m,z)});g.combat.sfx.play('storm',p);
    g.combat.noise(p.x,p.y,o,0.9,'Descargas escarlates caindo do céu');m.note(`Tempestade do Caos por ${dur.toFixed(1)} s`);},
  tick(m,z){const g=m.g,cs=g.combat,D=z.def,id=D.id,dt=Math.max(0,z.age-z.last);z.last=z.age;z.spin+=dt;const fade=Math.min(1,(z.dur-z.age)/0.6);z.fade=fade;if(fade<0.3)return;const pw=m.power();
    z.next-=dt;if(z.next<=0){z.next=0.38/Math.sqrt(m.dom(id,'duracao'));const foes=xFoes(g,z.src,z.x,z.y,z.r),Q=foes.length?null:xAll(g,z.src,z.x,z.y,z.r);let t=foes.length?foes[(Math.random()*foes.length)|0]:null,px,py;
      if(!t&&Q&&Q.bodies.length&&Math.random()<0.6)t=Q.bodies[(Math.random()*Q.bodies.length)|0];
      if(t){px=t.x;py=t.y;}else{const a=Math.random()*TAU,d=Math.sqrt(Math.random())*z.r*0.9;px=z.x+Math.cos(a)*d;py=z.y+Math.sin(a)*d*0.8;}
      xBolt(cs.fx,px+(Math.random()-0.5)*20,py-95,px,py-(t&&t.z||0)-(t&&t.combat?10:2));VFX.impact(cs.fx,px,py,2,{pal:'absoluto',r:5,embers:3,frag:1,dist:false,smoke:0.5},1);cs.sfx.play('xBolt',{x:px,y:py},0.8);
      if(t){Mech.damage(g,z.src,t,{type:'energetico',amount:D.dano*pw*m.dom(id,'dano'),dir:norm(t.x-z.x,t.y-z.y),knock:90,objForce:1800,lift:0.4,stagger:0.25,label:'Descarga da tempestade'});
        if(t.combat){let prev=t;const hit=new Set([t]);for(let j=0;j<2;j++){const nb=xFoes(g,z.src,prev.x,prev.y,70).filter(a=>!hit.has(a))[0];if(!nb)break;hit.add(nb);
          xBolt(cs.fx,prev.x,prev.y-12,nb.x,nb.y-12,0.18);Mech.damage(g,z.src,nb,{type:'energetico',amount:D.dano*0.6*pw,dir:norm(nb.x-prev.x,nb.y-prev.y),stagger:0.2,label:'Descarga em cadeia'});prev=nb;}}}}
    z.gust-=dt;if(z.gust<=0){z.gust=1.2;for(const b of xAll(g,z.src,z.x,z.y,z.r).bodies){if(b.mass>700)continue;const dx=b.x-z.x,dy=b.y-z.y,d=Math.hypot(dx,dy)||1;Mech.impulse(b,(-dy/d*160-dx/d*40),(dx/d*160-dy/d*40)*0.8,60);}}}};
// 03 Singularidade Escarlate
XB.mira_x_singularidade={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),dur=D.duracao;
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur:dur+0.6,interval:0,src:o,custom:'xsing',last:0,boom:false,T:dur,def:D,label:D.nome,tick:z=>this.tick(m,z)});g.combat.sfx.play('xSing',p);m.note('Singularidade Escarlate: atraindo');},
  tick(m,z){const g=m.g,cs=g.combat,D=z.def,id=D.id,dt=Math.max(0,z.age-z.last);z.last=z.age;
    if(z.age<z.T){const k=0.35+0.65*z.age/z.T,Q=xAll(g,z.src,z.x,z.y,z.r);
      for(const a of Q.actors){if(!a.combat||a.combat.team===z.src.combat.team&&!a.npc)continue;const dx=z.x-a.x,dy=z.y-a.y,d=Math.hypot(dx,dy)||1;if(d<8)continue;const f=420*k*dt*(a.npc?0.6:1);Mech.impulse(a,(dx/d+(-dy/d)*0.6)*f,(dy/d+(dx/d)*0.6)*f);}
      for(const b of Q.bodies){const dx=z.x-b.x,dy=z.y-b.y,d=Math.hypot(dx,dy)||1;if(d<6)continue;b.sleeping=false;const f=Math.min(1,900/Math.max(80,b.mass))*k*dt*2600;Mech.impulse(b,(dx/d+(-dy/d)*0.7)*f,(dy/d+(dx/d)*0.7)*f,b.z<12?f*0.15:0);}
      for(const p of cs.projectiles.list){if(p.dead||p.team===z.src.combat.team)continue;const d=Math.hypot(p.x-z.x,p.y-z.y);if(d<z.r&&d>4){const a=Math.atan2(z.y-p.y,z.x-p.x),b=Math.atan2(p.dy,p.dx);const n=b+angDiff(a,b)*Math.min(1,dt*4);p.dx=Math.cos(n);p.dy=Math.sin(n);}if(d<8)cs.projectiles.end(p,'fizzle');}
      if(z.src===g.player&&Math.hypot(g.player.x-z.x,g.player.y-z.y)<260)g.camera.addTrauma(dt*0.06);}
    else if(!z.boom){z.boom=true;const pw=m.power();Mech.explosion(g,z.src,z.x,z.y,z.r*0.65,D.dano*pw*m.dom(id,'dano'),{exclude:[z.src],force:D.forca*pw,fx:'cBloom',z:8,label:'Descarga da singularidade'});
      VFX.impact(cs.fx,z.x,z.y,10,{pal:'absoluto',r:24,smoke:6,embers:14,frag:12,rem:true,w:2.6,dist:true},1.2);cs.sfx.play('unleash',z);m.gainXp(id,4);}}};
// 04 Colunas do Caos
XB.mira_x_colunas={max(m){return Math.min(6,3+Math.floor(m.lv('mira_x_colunas')/2));},
  start(m,r){r.data.pts=[];r.data.acc=0;},
  tick(m,r,dt){const o=m.o,w=m.g.mouseWorld,D=r.def,P=r.data.pts,last=P[P.length-1];if(P.length>=this.max(m))return;if(Math.hypot(w.x-o.x,w.y-o.y)>m.reach(D))return;
    if(last&&Math.hypot(w.x-last.x,w.y-last.y)<30)return;if(!m.pay(12)){if(!r.data.warned){r.data.warned=1;m.fail(D,'energia insuficiente para outra coluna');}return;}
    P.push({x:w.x,y:w.y,t:0});m.g.combat.sfx.play('arc',w,0.5);VFX.impact(m.g.combat.fx,w.x,w.y,1,{pal:'absoluto',r:4,embers:2,dist:false},1);},
  end(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,P=r.data.pts||[];if(!P.length){m.note('Colunas do Caos: nenhum ponto marcado');return;}const pw=m.power();
    P.forEach((p,i)=>Mech.zone(g,{x:p.x,y:p.y,r:D.area*m.dom(id,'tamanho'),dur:0.18*i+1.2,interval:0,src:o,custom:'xcol',t0:0.18*i,fired:false,idx:i,def:D,label:D.nome,tick:z=>{
      if(!z.fired&&z.age>=z.t0){z.fired=true;const Q=xAll(g,o,z.x,z.y,z.r);for(const t of Q.actors.concat(Q.bodies,Q.statics)){if(t.combat&&t.combat.team===o.combat.team&&!t.npc)continue;
        Mech.damage(g,o,t,{type:'energetico',amount:D.dano*pw*m.dom(id,'dano')*(t.npc?0.5:1),dir:norm(t.x-z.x,t.y-z.y),knock:120,objForce:1600,lift:1.4,stagger:0.4,label:'Coluna do Caos'});if(t.combat)xLift(t,10);else if(t instanceof PhysicsBody)Mech.impulse(t,0,0,260);}
        VFX.impact(g.combat.fx,z.x,z.y,4,{pal:'absoluto',r:10,smoke:2,embers:8,frag:5,dist:false},1);g.combat.sfx.play('xPillar',z,0.8);if(z.idx===0&&o===g.player)g.camera.addTrauma(0.18);}}}));
    m.note(`Colunas do Caos: ${P.length} coluna(s)`);m.gainXp(id,P.length);}};
// 05 Onda de Aniquilação
XB.mira_x_aniquilacao={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,a=m.aim(),W=D.area*m.dom(id,'tamanho'),n=11,segs=[];
    for(let i=0;i<n;i++){const u=i/(n-1)-0.5;segs.push({off:u*W,d:12-Math.abs(u)*10,stop:false,hit:new Set()});}
    Mech.zone(g,{x:o.x,y:o.y,r:m.reach(D),dur:1.6,interval:0,src:o,custom:'xann',ang:a,segs,last:0,L:m.reach(D),pw:m.power(),def:D,label:D.nome,tick:z=>this.tick(m,z)});
    g.combat.sfx.play('unleash',o,0.8);if(o===g.player)g.camera.addTrauma(0.2);m.note('Onda de Aniquilação');},
  tick(m,z){const g=m.g,cs=g.combat,D=z.def,id=D.id,dt=Math.max(0,z.age-z.last);z.last=z.age;const dx=Math.cos(z.ang),dy=Math.sin(z.ang),nx=-dy,ny=dx,q=[],sp=300;
    for(const S of z.segs){if(S.stop||S.d>=z.L)continue;S.d=Math.min(z.L,S.d+sp*dt);const x=z.x+dx*S.d+nx*S.off,y=z.y+dy*S.d+ny*S.off;q.length=0;g.world.colHash.query({x:x-4,y:y-4,w:8,h:8},q);
      // mesma regra de parede dos projéteis: colisor sólido acima da altura da frente
      const wall=q.find(e=>!e._removed&&!(e instanceof PhysicsBody)&&e.collider&&(e.collider.top||999)>8&&!(e.passTeam&&e.passTeam===z.src.combat.team)&&distToCollider(e.collider,x,y)<4);
      // obstáculos baixos (carros, muretas: até a altura das mãos) levam o dano, mas a onda passa por cima, como um disparo comum
      if(wall&&(wall.collider.top||999)<=12){if(!z.low)z.low=new Set();if(!z.low.has(wall)){z.low.add(wall);if(wall.props)cs.damage.apply(wall,{type:'energetico',amount:D.dano*z.pw,source:z.src,dir:{x:dx,y:dy},label:D.nome});}}
      else if(wall){S.stop=true;if(!S.hitWall){S.hitWall=1;if(wall.props)cs.damage.apply(wall,{type:'energetico',amount:D.dano*z.pw,source:z.src,dir:{x:dx,y:dy},label:D.nome});VFX.impact(cs.fx,x,y,8,{pal:'absoluto',r:6,frag:4,embers:3,dist:false,smoke:1},1);}continue;}
      const Q=xAll(g,z.src,x,y,10);for(const t of Q.actors.concat(Q.bodies)){if(S.hit.has(t)||z.segs.some(o=>o!==S&&o.hit.has(t)))continue;S.hit.add(t);if(t.combat&&t.combat.team===z.src.combat.team&&!t.npc)continue;
        Mech.damage(g,z.src,t,{type:'energetico',amount:D.dano*z.pw*m.dom(id,'dano')*(t.npc?0.5:1),dir:{x:dx,y:dy},knock:D.forca*z.pw*0.6,objForce:D.forca*16,lift:0.45,stagger:0.45,label:D.nome});
        if(t.combat){for(const k of['protegido','resguardoArcano'])if(t.combat.status.has(k))t.combat.status.remove(k);const sh=t.combat.shield;if(sh&&sh.team!==z.src.combat.team){Mech.removeBarrier(g,sh);m.note('Onda de Aniquilação: barreira rompida');}}}
      for(const p of cs.projectiles.list)if(!p.dead&&p.team!==z.src.combat.team&&Math.hypot(p.x-x,p.y-y)<12)cs.projectiles.end(p,'fizzle');}}};
// 06 Chuva Escarlate
XB.mira_x_chuva={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,p=r.target,R=m.areaOf(D),dur=D.duracao*m.dom(id,'duracao');
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur:dur+0.8,interval:0,src:o,custom:'xrain',last:0,next:0,drops:[],T:dur,def:D,label:D.nome,tick:z=>this.tick(m,z)});g.combat.sfx.play('storm',p,0.7);m.note(`Chuva Escarlate por ${dur.toFixed(1)} s`);},
  tick(m,z){const g=m.g,cs=g.combat,D=z.def,id=D.id,dt=Math.max(0,z.age-z.last);z.last=z.age;const pw=m.power();
    if(z.age<z.T){z.next-=dt;if(z.next<=0){z.next=0.22;let x,y;const foes=Math.random()<0.5?xFoes(g,z.src,z.x,z.y,z.r):[];
      if(foes.length){const f=foes[(Math.random()*foes.length)|0];x=f.x+(Math.random()-0.5)*10;y=f.y+(Math.random()-0.5)*6;}else{const a=Math.random()*TAU,d=Math.sqrt(Math.random())*z.r*0.92;x=z.x+Math.cos(a)*d;y=z.y+Math.sin(a)*d*0.8;}
      z.drops.push({x,y,t:0,T:0.6,hit:false});}}
    for(const d of z.drops){d.t+=dt;if(!d.hit&&d.t>=d.T){d.hit=true;Mech.explosion(g,z.src,d.x,d.y,22,D.dano*pw*m.dom(id,'dano'),{exclude:[z.src],force:180,fx:'cHitBig',z:2,label:'Impacto da chuva'});cs.sfx.play('xRain',d,0.6);}}
    z.drops=z.drops.filter(d=>d.t<d.T+0.25);}};
// 07 Vórtice do Caos
XB.mira_x_vortice={start(m,r){const g=m.g,o=m.o,D=r.def,w=cursorPoint(m,m.reach(D));r.data.k=1;r.data.z=Mech.zone(g,{x:w.x,y:w.y,r:D.area,dur:1e9,interval:0,src:o,custom:'xvort',k:1,last:0,spin:0,held:new Set(),def:D,label:D.nome,tick:()=>{}});
    g.combat.sfx.play('vortex',w);m.note('Vórtice do Caos: role o mouse para mudar a intensidade');},
  tick(m,r,dt){const g=m.g,o=m.o,D=r.def,id=D.id,z=r.data.z,cs=g.combat;if(!z)return;if(r.t>D.duracao*m.dom(id,'duracao')){m.finish(r,'duração máxima');return;}
    const w=cursorPoint(m,m.reach(D)),dx=w.x-z.x,dy=w.y-z.y,d=Math.hypot(dx,dy),sp=Math.min(d,110*dt);if(d>0.5){z.x+=dx/d*sp;z.y+=dy/d*sp;}
    z.k=r.data.k;z.r=D.area*m.dom(id,'tamanho')*Math.sqrt(z.k);z.spin+=dt*(2+z.k*2);const Q=xAll(g,o,z.x,z.y,z.r),pw=m.power();let nb=0,na=0;
    for(const b of Q.bodies){if(nb>=10||b.mass>1400*z.k)continue;nb++;b.sleeping=false;const ox=b.x-z.x,oy=b.y-z.y,dd=Math.hypot(ox,oy)||1,tx=-oy/dd,ty=ox/dd,want=z.r*0.55;
      b.vx=lerp(b.vx,tx*140*z.k+(-ox/dd)*(dd-want)*2,Math.min(1,dt*4));b.vy=lerp(b.vy,ty*140*z.k*0.8+(-oy/dd)*(dd-want)*2,Math.min(1,dt*4));const zt=10+18*z.k;b.vz=(zt-b.z)*4;}
    for(const a of Q.actors){if(na>=6||!a.combat||a.combat.team===o.combat.team&&!a.npc)continue;na++;const ox=a.x-z.x,oy=a.y-z.y,dd=Math.hypot(ox,oy)||1;Mech.impulse(a,(-oy/dd*220*z.k-ox/dd*60)*dt*4,(ox/dd*220*z.k-oy/dd*60)*dt*4);
      xLift(a,6+6*z.k);a.combat.status.add('contido',{dur:0.3,source:o});if(!a.npc){r.data.acc=(r.data.acc||0)+dt;}}
    r.data.dmgT=(r.data.dmgT||0)+dt;if(r.data.dmgT>=0.5){r.data.dmgT=0;for(const a of Q.actors)if(a.combat&&a.combat.team!==o.combat.team&&!a.npc)Mech.damage(g,o,a,{type:'energetico',amount:D.dano*0.5*pw*z.k,dir:norm(a.x-z.x,a.y-z.y),stagger:0.1,label:D.nome});}},
  end(m,r){const g=m.g,z=r.data.z;if(!z)return;const Q=xAll(g,m.o,z.x,z.y,z.r);for(const b of Q.bodies)Mech.impulse(b,(b.x-z.x)*12,(b.y-z.y)*12,120);
    for(const a of Q.actors)if(a.combat&&a.combat.team!==m.o.combat.team)Mech.impulse(a,(a.x-z.x)*6,(a.y-z.y)*6);z.dur=z.age+0.5;z.ending=true;VFX.impact(g.combat.fx,z.x,z.y,10,{pal:'absoluto',r:12,smoke:3,embers:6,frag:4,dist:false},1);r.data.z=null;}};
// 08 Convergência Mágica
XB.mira_x_convergencia={chargeTick(m,r,dt){const g=m.g,o=m.o,cs=g.combat,fx=cs.fx;r.data.mode=r.data.mode||'projetil';r.data.bonus=r.data.bonus||0;const p=orbPoint(o);
    r.acc=(r.acc||0)+dt;if(r.acc>0.05){r.acc=0;fxConverge(fx,p.x,p.y,p.z,26+r.charge*30,2,[XSC,XGOLD,XWHITE],{dur:0.3,dz:4});}
    // projéteis de energia de outras equipes passando perto são puxados para dentro da esfera
    for(const q of cs.projectiles.list){if(q.dead||q.team===o.combat.team||(q.dtype!=='energetico'&&q.dtype!=='magico'))continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d>90)continue;
      if(d<10){r.data.bonus=Math.min(0.6,r.data.bonus+q.damage*0.02);cs.projectiles.end(q,'block');VFX.impact(fx,p.x,p.y,p.z,{pal:'absoluto',r:4,embers:3,dist:false},1);continue;}const a=Math.atan2(p.y-q.y,p.x-q.x),b=Math.atan2(q.dy,q.dx),n=b+angDiff(a,b)*Math.min(1,dt*6);q.dx=Math.cos(n);q.dy=Math.sin(n);}},
  wheel(m,r){r.data.mode=r.data.mode==='explosao'?'projetil':'explosao';m.note(`Convergência: modo ${r.data.mode==='explosao'?'explosão ao redor':'projétil'}`);},
  execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,id=D.id,S=m.scaled(D,r.charge),W=wardOf(m),pw=m.power();let b=1+(r.data.bonus||0);if(W.stored>=1){b+=Math.min(0.5,W.stored/120);W.stored=0;}
    const dmg=S.dano*pw*m.dom(id,'dano')*b,R=S.area*m.dom(id,'tamanho');
    if(r.data.mode==='explosao'){Mech.explosion(g,o,o.x,o.y,R,dmg*0.8,{exclude:[o],force:520*pw,fx:'cBloom',z:12,label:D.nome});VFX.impact(cs.fx,o.x,o.y,14,{pal:'absoluto',r:R*0.3,smoke:5,embers:12,frag:10,rem:true,w:2.4,dist:true},1);m.note(`Convergência: explosão (×${b.toFixed(2)})`);return;}
    const p=cs.projectiles.fire(o,'esfera_instavel',m.aim(),{intensity:1});if(!p)return;p.damage=dmg*0.25;p.radius=6+r.charge*3;p.hitRadius=p.radius+2;p._xconv=true;
    p.onEnd=(q,why)=>{Mech.explosion(g,o,q.x,q.y,R,dmg,{exclude:[o],force:480*pw,fx:'cBloom',z:q.z,label:D.nome});VFX.impact(cs.fx,q.x,q.y,q.z,{pal:'absoluto',r:R*0.28,smoke:5,embers:12,frag:10,rem:true,w:2.4,dist:true},1);};
    m.note(`Convergência: projétil (×${b.toFixed(2)})`);m.gainXp(id,3);}};
// 09 Absorção Extraordinária / 11 Redirecionamento / 12 Supressão: ganchos no campo de projéteis da defesa
XB.mira_x_absorcao={start(m,r){wardOf(m).xabs={cap:0,t:0};m.note('Absorção Extraordinária ligada');},end(m,r){const W=wardOf(m);W.xabs=null;},tick(m,r,dt){const W=wardOf(m);if(W.xabs){W.xabs.t+=dt;W.xabs.cap=Math.max(0,W.xabs.cap-dt*(60+8*m.lv(r.id))*m.power());}}};
XB.mira_x_redirecionar={start(m,r){wardOf(m).xred={list:[],t:0,fire:0};m.note('Redirecionamento Mágico ligado');},
  end(m,r){const W=wardOf(m),R=W.xred;if(R)for(const c of R.list){c.p.frozen=false;m.g.combat.projectiles.end(c.p,'fizzle');}W.xred=null;},
  tick(m,r,dt){const g=m.g,o=m.o,W=wardOf(m),R=W.xred;if(!R)return;R.t+=dt;R.fire-=dt;
    R.list=R.list.filter(c=>!c.p.dead);for(const c of R.list){c.a+=dt*3;c.age+=dt;const p=c.p;p.x=o.x+Math.cos(c.a)*22;p.y=o.y+Math.sin(c.a)*22*0.6;p.z=(o.z||0)+16;if(c.age>4){p.frozen=false;g.combat.projectiles.end(p,'fizzle');}}
    if(R.fire<=0&&R.list.length){const foes=xFoes(g,o,o.x,o.y,280);if(foes.length){R.fire=0.35;const c=R.list.shift(),p=c.p;const others=foes.filter(f=>f!==c.from);const pool=others.length?others:foes;const t=pool[(R.k=(R.k||0)+1)%pool.length];
      const a=Math.atan2(t.y-o.y,t.x-o.x);p.frozen=false;p.team=o.combat.team;p.owner=o;p.dx=Math.cos(a);p.dy=Math.sin(a);p.traveled=0;p.damage*=1.25;p.hitSet=new Set();p.hits=0;p.t=0;p.trail.length=0;p.x=o.x+p.dx*20;p.y=o.y+p.dy*20;
      xBolt(g.combat.fx,o.x,o.y-16,t.x,t.y-14,0.15);g.combat.sfx.play('reflect',o,0.7);m.emit('combo:redirecionado',{n:1});m.gainXp(r.id,1);}}}};
XB.mira_x_supressao={execute(m,r){const g=m.g,o=m.o,D=r.def,id=D.id,dur=D.duracao*m.dom(id,'duracao');wardOf(m);
    Mech.zone(g,{x:o.x,y:o.y,r:D.area*m.dom(id,'tamanho'),dur,interval:0,src:o,custom:'xsup',last:0,acc:0,def:D,label:D.nome,tick:z=>this.tick(m,z)});m.o._xsup=g.combat.zones[g.combat.zones.length-1];
    g.combat.sfx.play('xSupp',o,0.8);m.note(`Supressão Extraordinária por ${dur.toFixed(1)} s`);},
  tick(m,z){const g=m.g,o=m.o,dt=Math.max(0,z.age-z.last);z.last=z.age;z.x=o.x;z.y=o.y;z.acc2=(z.acc2||0)+dt;if(z.acc2<0.25)return;z.acc2=0;
    for(const a of xFoes(g,o,z.x,z.y,z.r)){if(a.npc)continue;const s=supStrength(m,a),had=a.combat.status.has('supCaos');a.combat.status.add('supCaos',{dur:0.6,intensity:s,source:o});
      if(!had&&s<0.4)g.combat.fx.text(a.x,a.y,40,'resistiu em parte','#d8c08a',9,0.8);const A=a.combat.action,T=ENEMY_TYPES[a.typeKey]||{};
      if(T.magic&&A&&A.kind==='cast'&&Math.random()<s*0.6){a.combat.interrupt('supressão');g.combat.fx.text(a.x,a.y,44,'feitiço interrompido','#ffd27a',9,0.9);}}}};
{const PC=Ward.prototype.projCheck;Ward.prototype.projCheck=function(p){const o=this.o,M=this.M,g=this.g,cs=g.combat,d=Math.hypot(p.x-o.x,p.y-o.y);
  // Supressão: ataques de energia e magia que entram no campo perdem força uma vez
  const Z=o._xsup;if(Z&&Z.age<Z.dur&&!p._xsup&&d<Z.r&&(p.dtype==='energetico'||p.dtype==='magico')){p._xsup=1;const sh=p.owner&&p.owner.combat?supStrength(M,p.owner):0.5;p.damage*=1-0.6*sh;VFX.impact(cs.fx,p.x,p.y,p.z,{pal:'absoluto',r:3,embers:2,dist:false},1);}
  // Redirecionamento: captura e guarda em órbita
  const R=this.xred;if(R&&d<80&&(p.dtype==='energetico'||p.dtype==='magico')){const cap=4+Math.floor(M.lv('mira_x_redirecionar')/2);if(R.list.length<cap){p.frozen=true;R.list.push({p,a:Math.atan2(p.y-o.y,p.x-o.x),age:0,from:p.owner});cs.sfx.play('absorb',o,0.5);return true;}}
  // Absorção extraordinária: curva o projétil compatível para a Mira e absorve conforme o tipo, a força e a capacidade restante
  const X=this.xabs;if(X&&d<70){const comp=p.dtype==='energetico'?1:p.dtype==='magico'?0.85:p.dtype==='psiquico'?0.5:0;
    if(!comp){if(!p._xinc){p._xinc=1;cs.fx.text(p.x,p.y,24,'incompatível','#c8b8a0',8,0.6);}}
    else{if(d>52){const a=Math.atan2(o.y-p.y,o.x-p.x),b=Math.atan2(p.dy,p.dx),n=b+angDiff(a,b)*0.5;p.dx=Math.cos(n);p.dy=Math.sin(n);}
      else{const capMax=(30+6*M.lv('mira_x_absorcao'))*M.power(),room=Math.max(0,capMax-X.cap),amt=p.damage*(p.intensity??1)*comp;const took=Math.min(room,amt);X.cap+=took;
        if(took>0){xEnergy(M,took);VFX.timed(cs.fx,'xdrain',{x:p.x,y:p.y,z:p.z,to:o,seed:Math.random()*9,dur:0.35,col:XGOLD});M.emit('defesa:absorvido',{amt:took});M.gainXp('mira_x_absorcao',0.5);}
        if(took>=amt*0.999){cs.projectiles.end(p,'block');cs.sfx.play('absorb',o,0.7);return true;}
        p.damage*=1-took/amt;if(!p._xpart){p._xpart=1;cs.fx.text(o.x,o.y,48,'absorção parcial','#ffd27a',9,0.8);}}}}
  return PC.call(this,p);};}
// 10 Absorção de Magia
XB.mira_x_absmagia={execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,p=r.target,R=m.areaOf(D),P=spellPower(m,D.id)+0.6,S=sorcOf(m),RN=m.runes,MI=m.mind;let gain=0,n=0,part=0;
    const pull=(x,y,z,amt,col)=>{gain+=amt;n++;VFX.timed(cs.fx,'xdrain',{x,y,z:z||0,to:o,seed:Math.random()*9,dur:0.6,col});};
    for(const a of cs.allActors()){if(a===o||Math.hypot(a.x-p.x,a.y-p.y)>R+(a.radius||6))continue;const T=ENEMY_TYPES[a.typeKey]||{};
      if(T.magic&&a.combat&&a.combat.team!==o.combat.team){const A=a.combat.action;if(A&&A.kind==='cast')a.combat.interrupt('magia drenada');a.combat.status.add('enfraquecido',{dur:5,source:o});pull(a.x,a.y,14,8*T.magic,'120,230,190');}
      for(const[k,s]of magicStatuses(a)){if(s.source===o)continue;if((s.power||1)<=P){a.combat.status.remove(k);pull(a.x,a.y,14,5,XSC);}else{s.dur=s.t+(s.dur-s.t)*0.5;part++;}}}
    if(RN)for(const q of RN.list.slice()){const ps=RN.pos(q);if(Math.hypot(ps.x-p.x,ps.y-p.y)>R+6)continue;RN.remove(q,'magia drenada');pull(ps.x,ps.y,ps.z,6,q.T.col);}
    if(S){for(const E of[...S.ench.values()]){const b=E.e._lifted||E.e;if(Math.hypot(b.x-p.x,b.y-p.y)>R+8)continue;if((E.power||1)<=P){S.unenchant(E.e,'magia drenada');pull(b.x,b.y,b.z||0,5,XGOLD);}else part++;}
      for(const Sl of S.seals.slice()){const sx=Sl.e?Sl.e.x:Sl.x,sy=Sl.e?Sl.e.y:Sl.y;if(Math.hypot(sx-p.x,sy-p.y)>R+8)continue;if((Sl.power||1)<=P){S.unseal(Sl,'magia drenada');pull(sx,sy,0,5,XGOLD);}else part++;}}
    if(MI){for(const d of MI.decoys.slice())if(Math.hypot(d.x-p.x,d.y-p.y)<R){MI.pop(d,'magia drenada');pull(d.x,d.y,10,3,XWHITE);}}
    for(const q of cs.projectiles.list){if(q.dead||q.dtype!=='magico'||Math.hypot(q.x-p.x,q.y-p.y)>R)continue;pull(q.x,q.y,q.z,q.damage*0.5,'120,230,190');cs.projectiles.end(q,'fizzle');}
    if(!n){m.note(part?'Absorção de Magia: a magia aqui é mais forte que a Mira (só enfraquecida)':'Absorção de Magia: nenhuma magia na área');return;}
    xEnergy(m,gain);cs.sfx.play('xDrain',o);m.note(`Absorção de Magia: ${n} fonte(s) drenada(s), +${Math.round(gain)} de energia${part?` (${part} resistiram em parte)`:''}`);m.gainXp(D.id,n);}};
// 13 Desencantamento Coletivo
XB.mira_x_desencanto={execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,p=r.target,R=m.areaOf(D),P=(spellPower(m,D.id))*1.4,res=sorcOf(m).dispel(p.x,p.y,R,P,{keepOwn:true});let extra=0;
    const RN=m.runes;if(RN)for(const q of RN.list.slice()){const ps=RN.pos(q);if(Math.hypot(ps.x-p.x,ps.y-p.y)<=R){RN.remove(q,'desencantamento');extra++;}}
    const MI=m.mind;if(MI){for(const d of MI.decoys.slice())if(Math.hypot(d.x-p.x,d.y-p.y)<R){MI.pop(d,'desencantamento');extra++;}if(MI.areas)for(const A of MI.areas.slice())if(Math.hypot(A.x-p.x,A.y-p.y)<R+(A.r||0)){A.dur=A.t??0;A.t=A.dur;extra++;}}
    Mech.zone(g,{x:p.x,y:p.y,r:R,dur:0.9,interval:0,src:o,custom:'xdis',label:D.nome});VFX.impact(cs.fx,p.x,p.y,6,{pal:'absoluto',r:12,embers:10,frag:6,dist:false,smoke:2},1);cs.sfx.play('dispel',p);
    const tot=res.removed+extra;m.note(tot||res.weakened?`Desencantamento: ${tot} efeito(s) desfeito(s)${res.weakened?`, ${res.weakened} enfraquecido(s)`:''}`:'Desencantamento: nada mágico na área');m.gainXp(D.id,1+tot);}};
// 14 Amplificação Arcana (com teto global de potência)
const X_POWER_CAP=2.6;
XB.mira_x_amplificar={execute(m,r){const D=r.def,dur=D.duracao*m.dom(D.id,'duracao'),had=m._xampT>0;m._xampT=dur;VFX.impact(m.g.combat.fx,m.o.x,m.o.y,16,{pal:'absoluto',r:10,embers:10,dist:false},1);
    m.g.combat.sfx.play('xAmp',m.o,0.7);m.note(had?`Amplificação Arcana renovada (${dur.toFixed(0)} s; não acumula)`:`Amplificação Arcana: magia ×1,35 por ${dur.toFixed(0)} s`);}};
{const PW=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){let p=PW.call(this);if(this._xampT>0)p*=1.35;if(this._xb)p*=this._xb;if(!this._abs)return p;const g=this.g,base=(this.o===g.player&&g.training&&g.training.intMul)||1;return Math.min(X_POWER_CAP*base,p);};
 const DM=AbilityManager.prototype.dom;AbilityManager.prototype.dom=function(id,key){const v=DM.call(this,id,key);return key==='tamanho'&&this._xampT>0?v*1.15:v;};
 const UP=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){UP.call(this,dt);if(this._xampT>0){this._xampT=Math.max(0,this._xampT-dt);if(!this._xampT)this.note('Amplificação Arcana terminou');}
   if(this._xampT>0&&!(this._abs&&this._abs.active)){this._xampT=0;}};
 // Intensificação (Conversão): os próximos ataques ofensivos ficam mais fortes
 const EX=AbilityManager.prototype.execute;AbilityManager.prototype.execute=function(r){const I=this._xint;if(I&&I.n>0&&r.def.categoria==='ofensiva'){this._xb=I.mul;I.n--;try{return EX.call(this,r);}finally{this._xb=0;if(I.n<=0){this._xint=null;this.note('Intensificação esgotada');}}}return EX.call(this,r);};}
// 15 Conversão Energética
XB.mira_x_conversao={execute(m,r){const g=m.g,o=m.o,W=wardOf(m),D=r.def;if(W.stored<5){m.fail(D,'pouca energia absorvida guardada (mínimo 5)');return;}const s=W.stored,ef=0.8+0.05*m.lv(D.id),cb=o.combat;
    const use=(lab,fn)=>()=>{fn(s*ef);W.stored=0;VFX.impact(g.combat.fx,o.x,o.y,14,{pal:'absoluto',r:8,embers:8,dist:false},1);g.combat.sfx.play('absorb',o);m.note(`Conversão: ${lab}`);m.gainXp(D.id,2);};
    CtxMenu.open(g,'Conversão Energética',[`Energia guardada: ${Math.round(s)}`],[
      {label:`Recuperação (+${Math.round(s*ef*0.6)} de vida)`,fn:use('recuperação',v=>Mech.heal(g,o,v*0.6))},
      {label:`Reserva mágica (+${Math.round(s*ef*0.8)} de energia)`,fn:use('reserva mágica',v=>Mech.energy(g,o,v*0.8))},
      {label:'Reforço de barreiras (escudo e proteção por 8 s)',fn:use('reforço de barreiras',v=>{W.pool=Math.min(W.shieldMax()*1.5,W.pool+v);cb.status.add('protegido',{dur:8,source:o});})},
      {label:`Intensificação (3 ataques ×${Math.min(1.8,1+s*ef/120).toFixed(2)})`,fn:use('intensificação',v=>{m._xint={n:3,mul:Math.min(1.8,1+v/120)};})},
    ],o);}};
// 16 Ruptura de Encantamentos
const X_BREAK=['aprisionado','acorrentado','selado','contido','banido','resguardoArcano','encantado','amaldicoado','corrompido','imobilizado','suspenso'];
XB.mira_x_ruptura={prepTick(m,r){const t=r.target;if(t&&Math.random()<0.4)VFX.frags(m.g.combat.fx,t.x,t.y,(t.z||0)+10,XPAL,1,{spd:30,up:20});},
  execute(m,r){const g=m.g,o=m.o,cs=g.combat,D=r.def,t=r.target,P=spellPower(m,D.id)*2,S=sorcOf(m),RN=m.runes,out=[];if(!t){m.fail(D,'alvo inválido');return;}
    if(t.combat){for(const k of X_BREAK){const s=t.combat.status.list.get(k);if(!s)continue;if(t===o&&s.source===o)continue;if((s.power||1)<=P){t.combat.status.remove(k);out.push(STATUS_DEFS[k].label.toLowerCase());}}
      const sh=t.combat.shield;if(sh&&sh.team!==o.combat.team){Mech.removeBarrier(g,sh);out.push('barreira');}}
    if(S){if(S.ench.has(t)){S.unenchant(t,'ruptura');out.push('encantamento');}for(const Sl of S.seals.slice())if(Sl.e===t||(!Sl.e&&Math.hypot(Sl.x-t.x,Sl.y-t.y)<24)){S.unseal(Sl,'ruptura');out.push('selo');}}
    if(RN){for(const q of RN.list.slice()){const ps=RN.pos(q);if(q.on===t||Math.hypot(ps.x-t.x,ps.y-t.y)<26){RN.remove(q,'ruptura');out.push('runa');}}for(const C of RN.circles.slice())if(Math.hypot(C.x-t.x,C.y-t.y)<(C.R||40)){RN.breakCircle(C,'ruptura');out.push('círculo');}}
    VFX.impact(cs.fx,t.x,t.y,(t.z||0)+12,{pal:'absoluto',r:9,frag:10,embers:6,dist:false},1);cs.sfx.play('xBreak',t);
    m.note(out.length?`Ruptura: ${[...new Set(out)].join(', ')} rompido(s)`:'Ruptura: nada para romper neste alvo');m.gainXp(D.id,out.length+1);}};
Object.assign(ABILITY_BEHAVIORS,XB);
// fluxo de execução das habilidades com custo por intensidade e rolagem durante a carga
{const RC=AbilityManager.prototype.releaseCharge;AbilityManager.prototype.releaseCharge=function(r){if(r.id==='mira_x_liberacao'){const c=XB.mira_x_liberacao.costAt(this,r);if(!this.pay(c)){this.cancel(r,'energia insuficiente');this.fail(r.def,'energia insuficiente');return;}r.intensity=this.intensityOf(r.def,r.charge);this.execute(r);return;}return RC.call(this,r);};}
{const W0=Telekinesis.prototype.wheel;Telekinesis.prototype.wheel=function(w,mod){const M=this.M;if(M&&M.o===M.g.player){const rv=M.find('mira_x_vortice');if(rv&&rv.phase==='manutencao'){rv.data.k=clamp((rv.data.k||1)*(w>0?0.88:1.14),0.5,1.6);M.note(`Vórtice: intensidade ${(rv.data.k*100).toFixed(0)}%`);return true;}
  const rc=M.find('mira_x_convergencia');if(rc&&rc.phase==='carregamento'){XB.mira_x_convergencia.wheel(M,rc);return true;}}return W0.call(this,w,mod);};}

// 8RC.5 Desenho das zonas e indicadores
Object.assign(ZONE_DRAW,{
  xwave(c,z,t,lw){c.save();c.globalCompositeOperation='lighter';for(const W of z.rings){if(z.age<W.t0||W.r<=0)continue;const k=1-W.r/W.R*0.7;
    c.strokeStyle=`rgba(${XGOLD},${0.75*k})`;c.lineWidth=lw*3;c.beginPath();c.ellipse(z.x,z.y,W.r,W.r*0.6,0,0,TAU);c.stroke();c.strokeStyle=`rgba(${XSC},${0.5*k})`;c.lineWidth=lw*7;c.beginPath();c.ellipse(z.x,z.y,W.r*0.94,W.r*0.94*0.6,0,0,TAU);c.stroke();
    c.strokeStyle=`rgba(${XWHITE},${0.6*k})`;c.lineWidth=0.6;for(let j=0;j<14;j++){const a=j*TAU/14+W.t0*3;drawGlyph(c,z.x+Math.cos(a)*W.r,z.y+Math.sin(a)*W.r*0.6,2,a,j+30);}}c.restore();},
  xstorm(c,z,t,lw){const f=z.fade??1,R=z.r;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XSC},${0.45*f})`;c.lineWidth=lw*1.5;c.setLineDash([6*lw,5*lw]);c.beginPath();c.ellipse(z.x,z.y,R,R*0.6,0,0,TAU);c.stroke();c.setLineDash([]);
    for(let j=0;j<7;j++){const a=z.spin*0.5+j*TAU/7,x=z.x+Math.cos(a)*R*0.55,y=z.y-92+Math.sin(a)*R*0.2;VFX.glow(c,x,y,R*0.35,XSC,0.22*f);VFX.glow(c,x,y,R*0.12,XGOLD,0.25*f);}
    c.strokeStyle=`rgba(${XGOLD},${0.4*f})`;c.lineWidth=0.7;for(let j=0;j<10;j++){const a=-z.spin+j*TAU/10;drawGlyph(c,z.x+Math.cos(a)*R*0.62,z.y-92+Math.sin(a)*R*0.22,2.4,a,j+30);}c.restore();},
  xsing(c,z,t,lw){const u=Math.min(1,z.age/z.T),boom=z.age>=z.T,k=boom?Math.max(0,1-(z.age-z.T)/0.6):1;c.save();c.globalCompositeOperation='lighter';
    for(let j=0;j<3;j++){const rr=z.r*(1-u*0.6)*(1-j*0.22);c.strokeStyle=`rgba(${j?XSC:XGOLD},${0.55*k})`;c.lineWidth=lw*(2-j*0.4);c.beginPath();c.ellipse(z.x,z.y,rr,rr*0.6,0,t*(j%2?-1:1)*(1+j),t*(j%2?-1:1)*(1+j)+TAU*0.85);c.stroke();}
    for(let j=0;j<8;j++){const a=t*2.5+j*TAU/8;c.strokeStyle=`rgba(${XSC},${0.4*k})`;c.lineWidth=lw*1.4;c.beginPath();for(let i=0;i<=10;i++){const q=i/10,rr=z.r*0.9*(1-q),aa=a+q*2.6;i?c.lineTo(z.x+Math.cos(aa)*rr,z.y-12+Math.sin(aa)*rr*0.6):c.moveTo(z.x+Math.cos(aa)*rr,z.y-12+Math.sin(aa)*rr*0.6);}c.stroke();}
    const s=8+u*10;VFX.glow(c,z.x,z.y-12,s*3,XSC,0.8*k);VFX.glow(c,z.x,z.y-12,s,XWHITE,0.9*k);c.restore();},
  xcol(c,z,t,lw){const a=z.age-z.t0;c.save();c.globalCompositeOperation='lighter';if(a<0){c.strokeStyle=`rgba(${XGOLD},.7)`;c.lineWidth=lw*1.5;c.beginPath();c.ellipse(z.x,z.y,z.r,z.r*0.6,0,0,TAU);c.stroke();c.restore();return;}
    const k=Math.max(0,1-a/1.2),h=130*Math.min(1,a/0.12),w=z.r*0.55*(0.6+0.4*k);c.fillStyle=`rgba(${XSC},${0.35*k})`;c.fillRect(z.x-w,z.y-h,w*2,h);c.fillStyle=`rgba(${XGOLD},${0.5*k})`;c.fillRect(z.x-w*0.45,z.y-h,w*0.9,h);
    c.fillStyle=`rgba(${XWHITE},${0.8*k})`;c.fillRect(z.x-w*0.15,z.y-h,w*0.3,h);VFX.glow(c,z.x,z.y,z.r*1.8,XSC,0.5*k);c.strokeStyle=`rgba(${XGOLD},${0.8*k})`;c.lineWidth=lw*2;c.beginPath();c.ellipse(z.x,z.y,z.r,z.r*0.6,0,0,TAU);c.stroke();c.restore();},
  xann(c,z,t,lw){const dx=Math.cos(z.ang),dy=Math.sin(z.ang),nx=-dy,ny=dx;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';const P=z.segs.filter(S=>!S.stop||S.d>14).map(S=>[z.x+dx*S.d+nx*S.off,z.y+dy*S.d+ny*S.off,S.stop]);if(P.length<2){c.restore();return;}
    const k=Math.max(0,1-z.age/1.6),H=30;
    // parede luminosa: faixa preenchida do chão até a altura H, com bordas e núcleo claros
    c.globalCompositeOperation='source-over';c.fillStyle=`rgba(${XSC},${0.32*k})`;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=P.length-1;i>=0;i--)c.lineTo(P[i][0]+dx*3,P[i][1]-H+dy*3);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';c.fillStyle=`rgba(${XGOLD},${0.18*k})`;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]-H*0.25):c.moveTo(p[0],p[1]-H*0.25));for(let i=P.length-1;i>=0;i--)c.lineTo(P[i][0],P[i][1]-H*0.75);c.closePath();c.fill();
    for(const[h,col,wd]of[[H,XGOLD,3],[H*0.5,XWHITE,1.6],[0,XSC,4]]){c.strokeStyle=`rgba(${col},${0.75*k})`;c.lineWidth=lw*wd;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]-h):c.moveTo(p[0],p[1]-h));c.stroke();}
    for(const p of P)if(p[2])VFX.glow(c,p[0],p[1]-8,10,XGOLD,0.5*k);c.strokeStyle=`rgba(${XWHITE},${0.6*k})`;c.lineWidth=0.6;P.forEach((p,i)=>{if(i%2)drawGlyph(c,p[0],p[1]-16,2.2,z.ang,i+30);});c.restore();},
  xrain(c,z,t,lw){c.save();for(const d of z.drops){const u=Math.min(1,d.t/d.T);if(!d.hit){c.strokeStyle=`rgba(${XGOLD},${0.3+0.5*u})`;c.lineWidth=lw*1.4;c.beginPath();c.ellipse(d.x,d.y,9*(1.2-u*0.4),9*0.6*(1.2-u*0.4),0,0,TAU);c.stroke();
      c.fillStyle=`rgba(${XSC},${0.12+0.2*u})`;c.beginPath();c.ellipse(d.x,d.y,9*u,9*0.6*u,0,0,TAU);c.fill();const zz=140*(1-u);c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XSC},.7)`;c.lineWidth=2.2;c.beginPath();c.moveTo(d.x+zz*0.08,d.y-zz-14);c.lineTo(d.x+zz*0.06,d.y-zz);c.stroke();
      c.strokeStyle=`rgba(${XWHITE},.9)`;c.lineWidth=0.7;c.stroke();VFX.glow(c,d.x+zz*0.06,d.y-zz,4,XGOLD,0.8);c.globalCompositeOperation='source-over';}}
    if(z.age<z.T){c.strokeStyle=`rgba(${XSC},.35)`;c.setLineDash([5*lw,5*lw]);c.lineWidth=lw;c.beginPath();c.ellipse(z.x,z.y,z.r,z.r*0.6,0,0,TAU);c.stroke();c.setLineDash([]);}c.restore();},
  xvort(c,z,t,lw){const k=z.ending?Math.max(0,1-(z.age-(z.dur-0.5))/0.5):1,R=z.r;c.save();c.globalCompositeOperation='lighter';
    for(let j=0;j<6;j++){const h=j*7,rr=R*(0.4+j*0.12);c.strokeStyle=`rgba(${j%2?XGOLD:XSC},${(0.5-j*0.05)*k})`;c.lineWidth=lw*(2-j*0.2);c.beginPath();c.ellipse(z.x,z.y-h,rr,rr*0.5,0,z.spin*(1+j*0.2),z.spin*(1+j*0.2)+TAU*0.7);c.stroke();}
    for(let j=0;j<4;j++){const a=z.spin*1.6+j*TAU/4;c.strokeStyle=`rgba(${XSC},${0.4*k})`;c.lineWidth=lw*1.6;c.beginPath();for(let i=0;i<=12;i++){const q=i/12,rr=R*(0.15+q*0.9),aa=a+q*3;i?c.lineTo(z.x+Math.cos(aa)*rr,z.y-q*30+Math.sin(aa)*rr*0.5):c.moveTo(z.x+Math.cos(aa)*rr,z.y-q*30+Math.sin(aa)*rr*0.5);}c.stroke();}
    VFX.glow(c,z.x,z.y-10,R*0.5,XSC,0.35*k);c.restore();},
  xsup(c,z,t,lw){const u=z.age/z.dur,k=Math.min(1,(z.dur-z.age)/0.5,z.age/0.3);c.save();c.strokeStyle=`rgba(216,192,138,${0.55*k})`;c.lineWidth=lw*1.6;c.beginPath();c.ellipse(z.x,z.y,z.r,z.r*0.6,0,0,TAU);c.stroke();
    c.fillStyle=`rgba(40,30,30,${0.12*k})`;c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XGOLD},${0.45*k})`;c.lineWidth=0.7;for(let j=0;j<18;j++){const a=j*TAU/18-t*0.3;drawGlyph(c,z.x+Math.cos(a)*z.r,z.y+Math.sin(a)*z.r*0.6,2.2,a,j+60);}
    for(let j=0;j<3;j++){const rr=z.r*fract(t*0.4+j/3);c.strokeStyle=`rgba(216,192,138,${0.3*k*(1-rr/z.r)})`;c.beginPath();c.ellipse(z.x,z.y,rr,rr*0.6,0,0,TAU);c.stroke();}c.restore();},
  xdis(c,z,t,lw){const u=z.age/z.dur,rr=z.r*smooth01(u);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${XWHITE},${0.8*(1-u)})`;c.lineWidth=lw*3;c.beginPath();c.ellipse(z.x,z.y,rr,rr*0.6,0,0,TAU);c.stroke();
    c.strokeStyle=`rgba(${XGOLD},${0.6*(1-u)})`;for(let j=0;j<20;j++){const a=j*TAU/20;drawGlyph(c,z.x+Math.cos(a)*rr,z.y+Math.sin(a)*rr*0.6,2.4*(1+u),a+u*2,j+30);}c.restore();},
});
// indicadores enquanto a habilidade está em uso: pontos das colunas, campos de absorção/redirecionamento, esfera da convergência, amplificação
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);const M=g.abilities;if(!M||!M._abs)return;const o=M.o,lw=1/cam.zoom,W=M.ward;c.save();c.globalCompositeOperation='lighter';
  const rc=M.find('mira_x_colunas');if(rc&&rc.data.pts){const w=g.mouseWorld,n=XB.mira_x_colunas.max(M);rc.data.pts.forEach((p,i)=>{c.strokeStyle=`rgba(${XGOLD},.8)`;c.lineWidth=lw*1.5;c.beginPath();c.ellipse(p.x,p.y,10,6,0,0,TAU);c.stroke();drawGlyph(c,p.x,p.y,3,0,i+30);});
    if(rc.data.pts.length<n){c.strokeStyle=`rgba(${XSC},.6)`;c.setLineDash([3*lw,3*lw]);c.beginPath();c.ellipse(w.x,w.y,10,6,0,0,TAU);c.stroke();c.setLineDash([]);}g.combat.fx.text&&0;}
  if(W&&W.xabs){const R=70,pu=0.5+0.3*Math.sin(t*5);c.strokeStyle=`rgba(${XGOLD},${0.35*pu})`;c.lineWidth=lw*1.4;c.beginPath();c.ellipse(o.x,o.y-8,R,R*0.6,0,0,TAU);c.stroke();for(let j=0;j<10;j++){const a=-t*1.2+j*TAU/10;drawGlyph(c,o.x+Math.cos(a)*R,o.y-8+Math.sin(a)*R*0.6,1.6,a,j+40);}}
  if(W&&W.xred){c.strokeStyle=`rgba(${XSC},.4)`;c.lineWidth=lw*1.2;c.setLineDash([4*lw,4*lw]);c.beginPath();c.ellipse(o.x,o.y-6,80,48,0,0,TAU);c.stroke();c.setLineDash([]);for(const q of W.xred.list){c.strokeStyle=`rgba(${XGOLD},.8)`;c.lineWidth=0.6;c.beginPath();c.arc(q.p.x,q.p.y-q.p.z,4,0,TAU);c.stroke();}}
  const rv=M.find('mira_x_convergencia');if(rv&&rv.phase==='carregamento'){const p=orbPoint(o),s=5+rv.charge*9;VFX.glow(c,p.x,p.sy,s*3,XSC,0.7);VFX.glow(c,p.x,p.sy,s*1.6,XGOLD,0.6);VFX.glow(c,p.x,p.sy,s*0.7,XWHITE,0.9);
    for(let j=0;j<3;j++){c.strokeStyle=`rgba(${[XSC,XGOLD,XWHITE][j]},.7)`;c.lineWidth=0.6;c.beginPath();c.ellipse(p.x,p.sy,s*(1.2+j*0.3),s*(0.6+j*0.2),t*(1+j)*(j%2?-1:1),0,TAU*0.8);c.stroke();}
    c.globalCompositeOperation='source-over';c.font=`${Math.max(6,9*lw*2)}px "Segoe UI",system-ui,sans-serif`;c.fillStyle='#ffe2a0';c.textAlign='center';c.fillText(rv.data.mode==='explosao'?'explosão (rolagem troca)':'projétil (rolagem troca)',p.x,p.sy-s-6);c.textAlign='left';}
  if(M._xampT>0){const P=o.lastPose;if(P){for(const s of[-1,1]){const h=VFX.anchor(o,s);if(!h)continue;c.strokeStyle=`rgba(${XGOLD},.7)`;c.lineWidth=0.5;drawGlyph(c,lerp(h.x,h.ex,0.5),lerp(h.y,h.ey,0.5)-fract(t)*3,1.4,t,s+70);}}}
  c.restore();};}
// a supressão acompanha a Mira; limpar referência quando o campo acaba
{const UP=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){UP.call(this,dt);const Z=this.o._xsup;if(Z&&Z.age>=Z.dur)this.o._xsup=null;};}
// ao sair do Caos Absoluto, campos contínuos e amplificação se encerram
{const DA=AbsoluteManager.prototype.deactivate;AbsoluteManager.prototype.deactivate=function(q){const M=this.M;if(this.active)for(const r of M.runs.slice())if(r.def.reqAbs)M.cancel(r,'fim do Caos Absoluto');M._xampT=0;M._xint=null;return DA.call(this,q);};}

// 8RC.6 Ícones
Object.assign(ICON_COLORS,Object.fromEntries(X_IDS.map((id,i)=>[id,i<8?'#ff6a7e':'#f0c46a'])));
const XI=f=>tkIcon(f);
Object.assign(ICON_DRAW,{
  mira_x_liberacao:XI((c,s)=>{for(const r of[0.14,0.26,0.38]){c.beginPath();c.arc(s/2,s/2,s*r,0,TAU);c.stroke();}for(let k=0;k<8;k++){const a=k*TAU/8;c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.4,s/2+Math.sin(a)*s*0.4);c.lineTo(s/2+Math.cos(a)*s*0.48,s/2+Math.sin(a)*s*0.48);c.stroke();}}),
  mira_x_tempestade:XI((c,s)=>{c.beginPath();c.ellipse(s/2,s*0.28,s*0.34,s*0.12,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.52,s*0.36);c.lineTo(s*0.4,s*0.58);c.lineTo(s*0.56,s*0.6);c.lineTo(s*0.44,s*0.86);c.stroke();}),
  mira_x_singularidade:XI((c,s)=>{for(let k=0;k<3;k++){c.beginPath();for(let i=0;i<=12;i++){const q=i/12,r=s*0.4*(1-q),a=k*TAU/3+q*3;i?c.lineTo(s/2+Math.cos(a)*r,s/2+Math.sin(a)*r):c.moveTo(s/2+Math.cos(a)*r,s/2+Math.sin(a)*r);}c.stroke();}c.beginPath();c.arc(s/2,s/2,s*0.07,0,TAU);c.stroke();}),
  mira_x_colunas:XI((c,s)=>{for(const x of[0.25,0.5,0.75]){const h=x===0.5?0.7:0.5;c.strokeRect(s*x-s*0.05,s*(0.85-h),s*0.1,s*h);}c.beginPath();c.moveTo(s*0.12,s*0.86);c.lineTo(s*0.88,s*0.86);c.stroke();}),
  mira_x_aniquilacao:XI((c,s)=>{c.beginPath();c.arc(s*0.2,s/2,s*0.5,-0.75,0.75);c.stroke();c.beginPath();c.arc(s*0.05,s/2,s*0.5,-0.6,0.6);c.stroke();c.beginPath();c.moveTo(s*0.12,s/2);c.lineTo(s*0.4,s/2);c.stroke();}),
  mira_x_chuva:XI((c,s)=>{for(const[x,y]of[[0.3,0.18],[0.55,0.3],[0.75,0.14]]){c.beginPath();c.moveTo(s*x,s*y);c.lineTo(s*(x-0.08),s*(y+0.36));c.stroke();}c.beginPath();c.ellipse(s/2,s*0.84,s*0.34,s*0.08,0,0,TAU);c.stroke();}),
  mira_x_vortice:XI((c,s)=>{for(let k=0;k<4;k++){c.beginPath();c.ellipse(s/2,s*(0.25+k*0.17),s*(0.38-k*0.07),s*0.07,0,0,TAU);c.stroke();}}),
  mira_x_convergencia:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.16,0,TAU);c.stroke();for(let k=0;k<6;k++){const a=k*TAU/6;c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.44,s/2+Math.sin(a)*s*0.44);c.lineTo(s/2+Math.cos(a)*s*0.24,s/2+Math.sin(a)*s*0.24);c.stroke();}}),
  mira_x_absorcao:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.38,0,TAU);c.stroke();for(let k=0;k<4;k++){const a=k*TAU/4+0.4;c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.36,s/2+Math.sin(a)*s*0.36);c.quadraticCurveTo(s/2+Math.cos(a+0.6)*s*0.2,s/2+Math.sin(a+0.6)*s*0.2,s/2,s/2);c.stroke();}}),
  mira_x_absmagia:XI((c,s)=>{c.beginPath();c.arc(s*0.3,s*0.3,s*0.12,0,TAU);c.stroke();c.beginPath();c.arc(s*0.72,s*0.32,s*0.1,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.36,s*0.4);c.quadraticCurveTo(s*0.4,s*0.7,s/2,s*0.84);c.moveTo(s*0.68,s*0.4);c.quadraticCurveTo(s*0.62,s*0.7,s/2,s*0.84);c.stroke();}),
  mira_x_redirecionar:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.2,0,TAU);c.stroke();for(const a of[-0.6,0.9,2.4]){c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.24,s/2+Math.sin(a)*s*0.24);c.lineTo(s/2+Math.cos(a)*s*0.46,s/2+Math.sin(a)*s*0.46);c.lineTo(s/2+Math.cos(a+0.25)*s*0.38,s/2+Math.sin(a+0.25)*s*0.38);c.stroke();}}),
  mira_x_supressao:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.34,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.26,s*0.74);c.lineTo(s*0.74,s*0.26);c.stroke();}),
  mira_x_desencanto:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.36,0,TAU);c.stroke();for(let k=0;k<5;k++){const a=k*TAU/5;c.beginPath();c.moveTo(s/2+Math.cos(a)*s*0.1,s/2+Math.sin(a)*s*0.1);c.lineTo(s/2+Math.cos(a+0.2)*s*0.3,s/2+Math.sin(a+0.2)*s*0.3);c.stroke();}}),
  mira_x_amplificar:XI((c,s)=>{c.beginPath();c.moveTo(s/2,s*0.12);c.lineTo(s*0.78,s*0.48);c.lineTo(s*0.6,s*0.48);c.lineTo(s*0.6,s*0.86);c.lineTo(s*0.4,s*0.86);c.lineTo(s*0.4,s*0.48);c.lineTo(s*0.22,s*0.48);c.closePath();c.stroke();}),
  mira_x_conversao:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.32,0.3,Math.PI-0.3);c.stroke();c.beginPath();c.arc(s/2,s/2,s*0.32,Math.PI+0.3,TAU-0.3);c.stroke();c.beginPath();c.moveTo(s*0.8,s*0.58);c.lineTo(s*0.82,s*0.44);c.lineTo(s*0.7,s*0.5);c.moveTo(s*0.2,s*0.42);c.lineTo(s*0.18,s*0.56);c.lineTo(s*0.3,s*0.5);c.stroke();}),
  mira_x_ruptura:XI((c,s)=>{c.beginPath();c.arc(s/2,s/2,s*0.34,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.16);c.lineTo(s*0.44,s*0.42);c.lineTo(s*0.58,s*0.54);c.lineTo(s*0.48,s*0.84);c.stroke();}),
});

// 8RC.7 Sons próprios (procedurais)
Object.assign(SFX,{
  xRelease:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:70,f1:30,dur:0.9,g:0.18*g,a:0.02});S.tone(o,t,{type:'sine',f0:900,f1:220,dur:0.6,g:0.06*g});S.hiss(o,t,{dur:0.8,g:0.12*g,f:600,f1:120});},
  xBolt:(S,o,t,g)=>{S.hiss(o,t,{dur:0.18,g:0.12*g,type:'highpass',f:1800});S.tone(o,t,{type:'square',f0:220,f1:60,dur:0.2,g:0.06*g});},
  xPillar:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:110,f1:420,dur:0.35,g:0.1*g});S.hiss(o,t,{dur:0.4,g:0.08*g,f:400,f1:2000});},
  xRain:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:1400,f1:300,dur:0.3,g:0.05*g});},
  xSing:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:40,f1:120,dur:2.8,g:0.16*g,a:0.6});S.tone(o,t,{type:'triangle',f0:300,f1:90,dur:2.8,g:0.04*g,a:0.6});},
  xDrain:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:200,f1:900,dur:0.4,g:0.07*g});S.hiss(o,t,{dur:0.35,g:0.05*g,type:'bandpass',f:1200});},
  xSupp:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:180,f1:120,dur:0.9,g:0.08*g,a:0.1});S.hiss(o,t,{dur:0.6,g:0.04*g,type:'lowpass',f:500});},
  xBreak:(S,o,t,g)=>{S.tone(o,t,{type:'triangle',f0:2400,f1:900,dur:0.18,g:0.06*g});S.hiss(o,t,{dur:0.3,g:0.07*g,type:'highpass',f:3000});},
  xAmp:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:330,f1:660,dur:0.6,g:0.07*g});S.tone(o,t,{type:'sine',f0:495,f1:990,dur:0.6,g:0.05*g});},
});
