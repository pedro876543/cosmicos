/* ---------- 8D. MOTOR UNIVERSAL DE HABILIDADES (ETAPA 08) ----------
   Cadastro em dados (ABILITY_DEFS) separado das mecânicas (ABILITY_BEHAVIORS) · formas de ativação · ciclo de execução em fases
   seleção de alvos e filtros · mecânicas compartilhadas · intensidade · canais para habilidades simultâneas · recargas e energia
   As seis habilidades desta etapa são experimentais e não representam o repertório de Wanda ou Jean. */
const ABILITY_CATEGORIES={
  ofensiva:{label:'Ofensiva',color:'#ff6b84'},defensiva:{label:'Defensiva',color:'#7fe0c4'},controleFisico:{label:'Controle físico',color:'#ffc46b'},
  controleMental:{label:'Controle mental',color:'#c89bff'},extraordinaria:{label:'Extraordinária',color:'#ffe9a8'},
};
const ACTIVATIONS={
  toque:{label:'Toque simples',impl:true,desc:'Executa imediatamente (após o preparo, se houver).'},
  segurar:{label:'Pressionar e segurar',impl:true,desc:'Mantém o efeito enquanto o botão estiver pressionado.'},
  carregamento:{label:'Carregamento',impl:true,desc:'A intensidade cresce enquanto o botão é mantido; executa ao soltar.'},
  liberacao:{label:'Liberação',impl:true,desc:'Executa ao soltar o botão.'},
  alternancia:{label:'Alternância',impl:true,desc:'Liga e desliga a cada acionamento.'},
  canalizacao:{label:'Canalização',impl:true,desc:'Mantém o efeito com consumo contínuo de energia enquanto pressionado.'},
  selecaoAlvo:{label:'Seleção de alvo',impl:true,desc:'Botão direito abre a seleção; botão esquerdo confirma o alvo sob o cursor; botão direito cancela.'},
  selecaoArea:{label:'Seleção de área',impl:true,desc:'Botão direito abre a seleção; botão esquerdo confirma a área no cursor; botão direito cancela.'},
  multiplasEtapas:{label:'Múltiplas etapas',impl:true,desc:'Cada acionamento avança para a etapa seguinte.'},
  passiva:{label:'Passiva',impl:true,desc:'Aplica seus efeitos enquanto estiver equipada no conjunto ativo.'},
  condicional:{label:'Condicional',impl:true,desc:'Dispara sozinha quando a condição é satisfeita.'},
  ritual:{label:'Ritual',impl:false,desc:'Preparado para etapas futuras.'},manifestacao:{label:'Manifestação extraordinária',impl:false,desc:'Preparado para etapas futuras.'},
};
const TARGET_MODES={proprio:'Próprio personagem',npc:'NPC individual',inimigo:'Inimigo individual',objeto:'Objeto individual',multiplos:'Múltiplos alvos',cursor:'Posição do cursor',
  circulo:'Área circular',retangulo:'Área retangular',cone:'Área cônica',linha:'Linha direcionada',proximos:'Entidades próximas',alturas:'Alvos em diferentes alturas',direcao:'Direção do cursor'};
// Canais de execução: habilidades com canais diferentes podem rodar juntas (ex.: barreira na aura + disparo nas mãos)
const ABILITY_CHANNELS={maos:'Mãos e braços',aura:'Aura',concentracao:'Concentração',mente:'Mente (futuro)',corpo:'Corpo e movimento (voo, futuro)',forma:'Forma (transformações, futuro)'};
const PHASES={selecao:'Seleção',requisitos:'Verificação de requisitos',preparacao:'Preparação',carregamento:'Carregamento',execucao:'Execução',manutencao:'Manutenção',encerramento:'Encerramento',recuperacao:'Recuperação',recarga:'Recarga'};

// 8D.1 Cadastro central (dados). intensidade.fonte: 'carga' | 'dominio' | 'fixa'. escala: [mín, máx] interpolados pela intensidade (só onde declarado)
const ABILITY_DEFS={
  projetil:{id:'projetil',nome:'Projétil energético',desc:'Disparo rápido de energia na direção do cursor. Causa dano e empurra o alvo.',dono:'Teste (personagem provisório)',
    categoria:'ofensiva',sub:'Projéteis',ativacao:'toque',alvo:'direcao',alcance:340,intensidade:{fonte:'dominio'},dano:12,tipoDano:'energetico',custo:9,custoPorSeg:0,
    recarga:0.3,grupoRecarga:'disparo',recargaGrupo:0.15,preparo:0.07,recuperacao:0.12,duracao:0,area:0,maxAlvos:1,canais:['maos'],anim:'cast',moveMul:0.85,
    vfx:'Halo violeta, rastro luminoso e faíscas no impacto',sfx:'Disparo curto e estalo energético',dominio:{max:5},desbloqueio:null,cancelaEm:['estado','esquiva','derrota'],
    compat:['barreira'],ambiente:'Desloca e danifica objetos; bloqueado por estruturas; reflete na Onda de repulsão',origem:{canonico:false,ref:'Mecânica experimental do jogo (validação do motor)'},icone:'projetil'},
  esfera:{id:'esfera',nome:'Esfera carregada',desc:'Segure para concentrar energia e solte para disparar. Quanto maior a carga, maior a esfera, o dano, a explosão e o custo. Carga máxima deixa um campo residual.',dono:'Teste (personagem provisório)',
    categoria:'ofensiva',sub:'Projéteis carregados',ativacao:'carregamento',alvo:'direcao',alcance:380,carga:1.4,intensidade:{fonte:'carga',min:0.2,max:1},tipoDano:'energetico',
    escala:{dano:[10,36],alcance:[220,380],raio:[3.4,8],custo:[8,30],recarga:[0.6,2.2],area:[0,44],vel:[240,320],forca:[160,420]},custoMin:8,
    grupoRecarga:'disparo',recargaGrupo:0.15,preparo:0,recuperacao:0.15,duracao:0,maxAlvos:1,canais:['maos'],anim:'charge',moveMul:0.7,
    vfx:'Orbe azul crescente nas mãos; explosão em anéis e campo residual',sfx:'Zumbido crescente e explosão',dominio:{max:5},desbloqueio:null,cancelaEm:['estado','esquiva','foco','derrota'],
    compat:['barreira'],ambiente:'Explosão empurra e quebra objetos; reage ao Feixe contínuo (detona com mais força)',origem:{canonico:false,ref:'Mecânica experimental do jogo'},icone:'esfera'},
  barreira:{id:'barreira',nome:'Barreira energética',desc:'Liga e desliga um campo protetor ao redor do personagem. Bloqueia projéteis hostis (gastando energia), reduz golpes à metade e afasta objetos.',dono:'Teste (personagem provisório)',
    categoria:'defensiva',sub:'Barreiras',ativacao:'alternancia',alvo:'proprio',alcance:0,intensidade:{fonte:'fixa'},custo:5,custoPorSeg:7,recarga:1.2,preparo:0,recuperacao:0,duracao:0,area:17,maxAlvos:0,
    canais:['aura'],anim:null,moveMul:1,absorcao:0.5,reducao:0.5,
    vfx:'Cúpula translúcida verde-água que pulsa e brilha ao absorver',sfx:'Zumbido ao ligar e ao absorver',dominio:{max:5},desbloqueio:null,cancelaEm:['energia','derrota'],
    compat:['projetil','esfera','feixe','onda','recuperacao'],ambiente:'Empurra objetos e pessoas que encostam; absorve disparos',origem:{canonico:false,ref:'Mecânica experimental do jogo'},icone:'barreira'},
  feixe:{id:'feixe',nome:'Feixe contínuo',desc:'Enquanto o botão estiver pressionado, projeta um feixe guiado pelo mouse que causa dano periódico. Consome energia continuamente e se interrompe com golpes fortes.',dono:'Teste (personagem provisório)',
    categoria:'ofensiva',sub:'Feixes',ativacao:'canalizacao',alvo:'linha',alcance:170,intensidade:{fonte:'dominio'},dano:34,tipoDano:'energetico',custo:4,custoPorSeg:15,recarga:0.5,preparo:0.12,recuperacao:0.15,
    duracao:0,area:0,maxAlvos:1,canais:['maos'],anim:'beam',moveMul:0.55,giro:7,intervalo:0.1,
    vfx:'Feixe âmbar com núcleo branco, cintilação e faíscas na ponta',sfx:'Zumbido contínuo pulsante',dominio:{max:5},desbloqueio:null,cancelaEm:['estado','concentracao','esquiva','foco','energia','derrota'],
    compat:['barreira'],ambiente:'Bloqueado por estruturas; aquece e empurra objetos; detona esferas no caminho',origem:{canonico:false,ref:'Mecânica experimental do jogo'},icone:'feixe'},
  onda:{id:'onda',nome:'Onda de repulsão',desc:'Escolha uma área com o cursor (botão direito abre, esquerdo confirma). Uma onda empurra inimigos, pessoas, objetos e devolve projéteis hostis.',dono:'Teste (personagem provisório)',
    categoria:'controleFisico',sub:'Forças',ativacao:'selecaoArea',alvo:'circulo',alcance:150,intensidade:{fonte:'dominio'},dano:6,tipoDano:'impacto',forca:420,custo:22,recarga:3.5,preparo:0.22,recuperacao:0.25,
    duracao:0,area:48,maxAlvos:12,canais:['maos'],anim:'push',moveMul:0.5,filtros:{visivel:true},
    vfx:'Anéis de choque, distorção e poeira',sfx:'Pancada grave',dominio:{max:5},desbloqueio:null,cancelaEm:['estado','esquiva','derrota'],
    compat:['barreira'],ambiente:'Empurra objetos móveis (limitado pela massa) e reverte projéteis hostis',origem:{canonico:false,ref:'Mecânica experimental do jogo'},icone:'onda'},
  recuperacao:{id:'recuperacao',nome:'Recuperação',desc:'Concentra-se por um instante para restaurar vida e acelerar a regeneração por alguns segundos. Ser atingido durante o preparo cancela.',dono:'Teste (personagem provisório)',
    categoria:'defensiva',sub:'Restauração',ativacao:'toque',alvo:'proprio',alcance:0,intensidade:{fonte:'dominio'},cura:30,custo:28,recarga:12,preparo:0.8,recuperacao:0.2,duracao:4,area:0,maxAlvos:1,
    canais:['maos','concentracao'],anim:'concentrate',moveMul:0.4,regen:6,
    vfx:'Aura dourada-esverdeada que sobe do chão',sfx:'Acorde suave',dominio:{max:5},desbloqueio:null,cancelaEm:['dano','estado','esquiva','foco','derrota'],
    compat:['barreira'],ambiente:'—',origem:{canonico:false,ref:'Mecânica experimental do jogo'},icone:'recuperacao'},
};
// Conjuntos iniciais (dez espaços cada). Controle mental e Extraordinário ficam vazios até existirem habilidades.
const ABILITY_SETS=[
  {id:'ofensivo',nome:'Ofensivo',slots:['projetil','esfera','feixe','onda',null,null,null,null,null,null]},
  {id:'defensivo',nome:'Defensivo',slots:['barreira','recuperacao',null,null,null,null,null,null,null,null]},
  {id:'controleFisico',nome:'Controle físico',slots:['onda',null,null,null,null,null,null,null,null,null]},
  {id:'controleMental',nome:'Controle mental',slots:[null,null,null,null,null,null,null,null,null,null]},
  {id:'extraordinario',nome:'Extraordinário',slots:[null,null,null,null,null,null,null,null,null,null]},
];

// 8D.2 Seleção de alvos: formas, modos e filtros (distância, material, massa, categoria, resistência, estado, visibilidade, altura)
// raio de tolerância do clique sobre personagens (era 14 px; a partir do peito do alvo)
const TARGET_PICK_R=22;
const Targeting={
  contains(s,x,y,r=0){if(s.type==='circle')return Math.hypot(x-s.x,y-s.y)<=s.r+r;
    if(s.type==='rect')return x+r>=s.x&&x-r<=s.x+s.w&&y+r>=s.y&&y-r<=s.y+s.h;
    if(s.type==='cone'){const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy);if(d>s.r+r)return false;return d<r+2||Math.abs(angDiff(s.a,Math.atan2(dy,dx)))<=s.half;}
    if(s.type==='line'){const dx=x-s.x,dy=y-s.y,c=Math.cos(s.a),sn=Math.sin(s.a),along=dx*c+dy*sn,lat=Math.abs(-dx*sn+dy*c);return along>=-r&&along<=s.len+r&&lat<=s.w/2+r;}return false;},
  bounds(s){if(s.type==='circle')return{x:s.x-s.r,y:s.y-s.r,w:s.r*2,h:s.r*2};if(s.type==='rect')return s;const R=s.r||s.len;return{x:s.x-R,y:s.y-R,w:R*2,h:R*2};},
  // Retorna {actors, bodies, statics} dentro da forma, já filtrados
  query(g,s,f={}){const out={actors:[],bodies:[],statics:[]},b=expand(this.bounds(s),12),kinds=f.kinds||['actor','body','static'];
    if(kinds.includes('actor'))for(const a of g.combat.allActors()){if(!a._big&&!inRect(b,a.x,a.y)||!this.contains(s,a.x,a.y,a.radius))continue;if(this.pass(g,a,f))out.actors.push(a);}
    if(kinds.includes('body'))for(const o of g.physics.bodies){if(o.carried||o.state==='destruido'||!inRect(b,o.x,o.y))continue;if(!this.contains(s,o.x,o.y,o.r||Math.max(o.hw,o.hd)))continue;if(this.pass(g,o,f))out.bodies.push(o);}
    if(kinds.includes('static')){const q=g.world.colHash.query(b,[]);for(const o of q){if(!o.props||o._removed||o.kind==='building')continue;const C=o.collider,cx=C.type==='rect'?C.x+C.w/2:C.x,cy=C.type==='rect'?C.y+C.h/2:C.y;if(this.contains(s,cx,cy,C.r||Math.min(C.w||0,C.h||0)/2)&&this.pass(g,o,f))out.statics.push(o);}}
    if(f.max){const all=out.actors.concat(out.bodies,out.statics).sort((p,q)=>Math.hypot(p.x-s.x,p.y-s.y)-Math.hypot(q.x-s.x,q.y-s.y)).slice(0,f.max);for(const k in out)out[k]=out[k].filter(e=>all.includes(e));}
    return out;},
  pass(g,e,f){const o=f.origin;if(f.exclude&&f.exclude.includes(e))return false;
    if(e.combat){if(f.teams&&!f.teams.includes(e.combat.team))return false;if(f.alive!==false&&!e.combat.alive)return false;if(f.notTeam&&e.combat.team===f.notTeam)return false;}
    if(f.maxDist!=null&&o&&Math.hypot(e.x-o.x,e.y-o.y)>f.maxDist)return false;
    const P=e.props;if(f.material&&(!P||P.material!==f.material))return false;const m=e.mass??(P&&P.mass)??0;if(f.maxMass!=null&&m>f.maxMass)return false;if(f.minMass!=null&&m<f.minMass)return false;
    if(f.category&&(!P||P.category!==f.category))return false;if(f.maxRes!=null&&P&&P.resistance>f.maxRes)return false;
    if(f.state&&(e.state||'intacto')!==f.state)return false;const z=e.z||0;if(f.zMin!=null&&z<f.zMin)return false;if(f.zMax!=null&&z>f.zMax)return false;
    if(f.visible&&o&&g.combat.segBlocked(o.x,o.y,e.x,e.y,14))return false;return true;},
  // Alvo individual sob o cursor por categoria: 'npc' | 'inimigo' | 'objeto' | qualquer
  // Motivo específico quando o clique não encontra um alvo do tipo pedido (14.1E)
  // aliados: invocações e criaturas da mesma equipe da heroína (ficam na lista de inimigos, mas não são hostis)
  ally(g,a){return!!(a&&a.combat&&g.player&&g.player.combat&&a.combat.team===g.player.combat.team);},
  why(g,x,y,mode){let a=null,bd=TARGET_PICK_R;for(const c of g.combat.allActors()){if(c===g.player||!c.combat||!c.combat.alive)continue;const d=Math.hypot(c.x-x,c.y-(c.z||0)-14-y);if(d<bd){bd=d;a=c;}}
    if(a){if(mode==='inimigo'&&a.enemy&&Targeting.ally(g,a))return'é uma entidade aliada (invocada pela heroína)';if(mode==='npc')return'esta habilidade só afeta NPCs (civis), não inimigos';if(mode==='inimigo')return'esta habilidade só afeta inimigos';if(mode==='objeto')return'escolha um objeto, não uma pessoa';}
    const o=g.selection.at(x,y);if(o&&(mode==='npc'||mode==='inimigo'||mode==='mente'))return'escolha uma pessoa, não um objeto';return'nenhum alvo sob o cursor: coloque o cursor sobre o alvo e clique';},
  pick(g,x,y,mode){let best=null,bd=TARGET_PICK_R;for(const a of g.combat.allActors()){if(a===g.player||!a.combat||!a.combat.alive)continue;if(mode==='npc'&&!a.npc)continue;if(mode==='inimigo'&&(!a.enemy||Targeting.ally(g,a)))continue;if(mode==='objeto')continue;
      const d=Math.hypot(a.x-x,a.y-(a.z||0)-14-y);if(d<bd){bd=d;best=a;}}if(best||mode==='npc'||mode==='inimigo')return best;
    const o=g.selection.at(x,y);return o&&!o.npc&&!o.enemy?o:null;},
};

// 8D.3 Mecânicas reutilizáveis (as habilidades combinam estas funções; pontos de extensão para telepatia, telecinese, realidade, magia, cosmos e transformações)
const Mech={
  damage(g,src,t,h){return g.combat.damage.apply(t,Object.assign({source:src},h));},
  heal(g,t,n){const a=t.combat.attrs,v=Math.max(0,Math.min(n,a.get('hpMax')-a.hp));a.hp+=v;if(v>0)g.combat.fx.text(t.x,t.y,40,`+${Math.round(v)}`,'#9fe2b8',11);return v;},
  energy(g,t,n){const a=t.combat.attrs,v=Math.max(-a.en,Math.min(n,a.get('enMax')-a.en));a.en+=v;return v;},
  impulse(t,jx,jy,jz=0){if(t instanceof PhysicsBody){if(t.type==='dynamic'){const k=Math.min(1,t.mass*350/Math.max(1,Math.hypot(jx,jy)));t.applyImpulse(jx*k,jy*k,jz);}return;}
    if(t.kv){const m=75/(t.mass||75);t.kv.x+=jx*m;t.kv.y+=jy*m;}},
  // Atração (força negativa) e repulsão (positiva) radiais sobre atores, corpos e projéteis
  radial(g,src,x,y,r,force,o={}){const Q=Targeting.query(g,{type:'circle',x,y,r},Object.assign({exclude:[src]},o.filters||{}));const hit=[];
    for(const a of Q.actors){const d=norm(a.x-x,a.y-y),k=1-Math.min(1,Math.hypot(a.x-x,a.y-y)/r)*0.5;hit.push(a);
      if(o.damage||o.stagger)Mech.damage(g,src,a,{type:o.type||'impacto',amount:o.damage||0,dir:d,knock:force*k,stagger:o.stagger,origin:{x,y},label:o.label});else this.impulse(a,d.x*force*k,d.y*force*k);}
    for(const b of Q.bodies){const d=norm(b.x-x,b.y-y),k=1-Math.min(1,Math.hypot(b.x-x,b.y-y)/r)*0.5;hit.push(b);Mech.damage(g,src,b,{type:o.type||'impacto',amount:o.damage||0,dir:d,objForce:force*12*k,lift:0.35,label:o.label});}
    return hit;},
  projectile(g,owner,key,ang,o){return g.combat.projectiles.fire(owner,key,ang,o||{});},
  explosion(g,src,x,y,r,dmg,o={}){const C=g.combat,Q=Targeting.query(g,{type:'circle',x,y,r},{exclude:o.exclude||[],teams:o.teams});
    for(const t of Q.actors.concat(Q.bodies,Q.statics)){const d=Math.hypot(t.x-x,t.y-y),k=clamp(1-d/(r+1),0.35,1),dir=norm(t.x-x,t.y-y);
      Mech.damage(g,src,t,{type:o.type||'energetico',amount:dmg*k,dir,knock:(o.force||200)*k,objForce:(o.force||200)*10*k,lift:0.5,stagger:o.stagger||0.2,origin:{x,y},label:o.label||'Explosão'});}
    C.fx.burst(o.fx||'sphereBurst',x,y,o.z||8,{scale:Math.max(0.6,r/26)});C.fx.distort(x,y,r*1.1,0.4);C.sfx.play('slam',{x,y},0.7);C.noise(x,y,src,0.85,'Uma explosão de energia por perto');if(Math.hypot(g.player.x-x,g.player.y-y)<180)g.camera.addTrauma(Math.min(0.35,r/120));return Q;},
  status(t,key,o){return t.combat?t.combat.status.add(key,o||{}):null;},
  modAttr(t,m){return t.combat?t.combat.attrs.addMod(m):null;},
  immobilize(t,dur,src){return this.status(t,'imobilizado',{dur,source:src});},
  // Barreira: escudo associado ao portador (bloqueia projéteis de outras equipes e reduz golpes); preparada para absorção e reflexão
  barrier(g,owner,o){const sh=Object.assign({o:owner,team:owner.combat.team,r:16,mul:0.5,reflect:false,flash:0,age:0},o);owner.combat.shield=sh;g.combat.shields.push(sh);return sh;},
  removeBarrier(g,sh){const L=g.combat.shields,i=L.indexOf(sh);if(i>=0)L.splice(i,1);if(sh.o.combat.shield===sh)sh.o.combat.shield=null;},
  summon:Object.assign(function(){return null;},{impl:false,label:'Invocação de entidades temporárias (preparada para etapas futuras)'}),
  alterObject(g,e,props){if(!e.props)return false;g.objects.register(e);Object.assign(e.props,props);return true;},
  // Zona com efeito contínuo (aplicado a cada intervalo enquanto durar)
  zone(g,o){const z=Object.assign({age:0,acc:0,interval:0.25,dur:2,r:30,col:'130,200,255'},o);g.combat.zones.push(z);return z;},
};
// Extensões declaradas para as próximas etapas (sem efeito nesta)
const MECH_EXTENSIONS={telepatia:null,telecinese:null,realidade:null,magia:null,cosmico:null,transformacao:null};

// 8D.4 Mecânicas específicas das habilidades experimentais (funções personalizadas por habilidade; reaproveitam o combate da etapa 07)
function handPoint(o){const P=o.lastPose;if(!P)return{x:o.x,y:o.y,z:13};const h=P.sockets.handR;return{x:h.x,y:h.y,z:h.z,sy:P.root.y+(h.y-P.root.y)*FS-h.z};}
const ABILITY_BEHAVIORS={
  projetil:{
    execute(m,r){const a=m.aim();r.aim=a;Mech.projectile(m.g,m.o,m.style().proj,a,{intensity:r.intensity,ability:'projetil',onHit:()=>m.gainXp('projetil',2)});}},
  esfera:{
    chargeTick(m,r,dt){r.acc=(r.acc||0)+dt;if(r.acc>0.06){r.acc=0;const h=handPoint(m.o),k=r.charge;m.g.combat.fx.burst(m.style().orb,h.x,h.y,h.z,{scale:0.5+k*0.8});}},
    execute(m,r){const g=m.g,S=m.scaled(r.def,r.charge),a=m.aim();r.aim=a;
      Mech.projectile(g,m.o,m.style().sphere,a,{damage:S.dano,range:S.alcance,speed:S.vel,radius:S.raio,hitRadius:S.raio+1.5,force:S.forca,objForce:S.forca*10,tag:'esfera',ability:'esfera',
        data:{I:r.intensity,charge:r.charge,area:S.area,full:r.charge>=0.99},onHit:()=>m.gainXp('esfera',2),onEnd:(p,why)=>ABILITY_BEHAVIORS.esfera.burst(m,p,why)});},
    burst(m,p,why){const g=m.g,D=p.data;if(why==='block'||(why==='fizzle'&&D.charge<0.5))return;const A=D.area;
      if(A>4)Mech.explosion(g,p.owner,p.x,p.y,A,p.damage*0.45,{exclude:[p.owner],teams:null,force:p.force,fx:m.style().burst,z:p.z,label:'Explosão da esfera'});
      if(D.full)Mech.zone(g,{x:p.x,y:p.y,r:Math.max(20,A*0.7),dur:2,src:p.owner,col:m.style().col,label:'Campo residual',
        tick:z=>{for(const t of Targeting.query(g,{type:'circle',x:z.x,y:z.y,r:z.r},{exclude:[z.src],kinds:['actor']}).actors)Mech.damage(g,z.src,t,{type:'energetico',amount:3,dir:norm(t.x-z.x,t.y-z.y),label:'Campo residual'});}});},
    // Reação entre habilidades: o feixe contínuo que atravessa uma esfera em voo a detona com mais força
    reacts:{'feixe:tick'(m,ev){for(const p of m.g.combat.projectiles.list){if(p.dead||p.tag!=='esfera'||p.owner!==ev.owner)continue;
      const dx=ev.x1-ev.x0,dy=ev.y1-ev.y0,L2=dx*dx+dy*dy||1,t=clamp(((p.x-ev.x0)*dx+(p.y-ev.y0)*dy)/L2,0,1),d=Math.hypot(ev.x0+dx*t-p.x,ev.y0+dy*t-p.y);if(d>p.radius+3)continue;
      p.data.area=Math.max(p.data.area,24)*1.4;p.damage*=1.3;p.data.charge=1;m.note('Reação: o feixe detonou a esfera carregada');m.emit('esfera:reacao',{p});m.g.combat.projectiles.end(p,'hit');}}}},
  barreira:{
    start(m,r){const g=m.g,o=m.o,D=r.def;r.sh=Mech.barrier(g,o,{r:D.area,mul:D.reducao,ability:'barreira',style:m.style().barrier,
      onProjectile:p=>{if(!o.combat.spend(p.damage*D.absorcao)){m.note('Barreira sem energia para absorver');return false;}r.sh.flash=1;m.g.combat.fx.burst(m.style().block,p.x,p.y,p.z,{scale:0.8});m.g.combat.sfx.play('block',p,0.8);m.gainXp('barreira',2);m.emit('barreira:absorveu',{p});return true;},
      onHit:h=>{r.sh.flash=0.7;}});g.combat.sfx.play('shieldOn',o);},
    tick(m,r,dt){const g=m.g,o=m.o,R=r.def.area+2;r.sh.flash=Math.max(0,r.sh.flash-dt*3);
      for(const b of g.physics.bodies){if(b.carried||b.type!=='dynamic'||Math.abs(b.x-o.x)>R+12||Math.abs(b.y-o.y)>R+12)continue;const br=b.r||Math.max(b.hw,b.hd),d=Math.hypot(b.x-o.x,b.y-o.y);if(d>R+br)continue;const n=norm(b.x-o.x,b.y-o.y);b.applyImpulse(n.x*b.mass*260*dt,n.y*b.mass*260*dt);}
      for(const a of g.npcs.list){if(a.seat||Math.abs(a.x-o.x)>R+8||Math.abs(a.y-o.y)>R+8)continue;const d=Math.hypot(a.x-o.x,a.y-o.y);if(d<R+a.radius){const n=norm(a.x-o.x,a.y-o.y);a.kv.x+=n.x*200*dt;a.kv.y+=n.y*200*dt;}}},
    end(m,r){if(r.sh)Mech.removeBarrier(m.g,r.sh);r.sh=null;m.g.combat.sfx.play('shieldOff',m.o);}},
  feixe:{
    start(m,r){r.dir=m.aim();r.acc=0;r.beam=null;},
    tick(m,r,dt){const g=m.g,o=m.o,D=r.def;r.dir+=clamp(angDiff(r.dir,m.aim()),-D.giro*dt,D.giro*dt);
      const h=handPoint(o),x0=o.x+Math.cos(r.dir)*7,y0=o.y+Math.sin(r.dir)*7,hit=this.cast(g,o,x0,y0,r.dir,D.alcance);r.beam={x0,y0,x1:hit.x,y1:hit.y,z:h.z||13,hit};
      r.acc+=dt;if(r.acc<D.intervalo)return;r.acc-=D.intervalo;const amt=D.dano*D.intervalo*r.intensity,dir={x:Math.cos(r.dir),y:Math.sin(r.dir)};
      if(hit.t){Mech.damage(g,o,hit.t,{type:'energetico',amount:amt,dir,knock:hit.t.combat?30:0,objForce:260,stagger:0,label:'Feixe contínuo',origin:{x:x0,y:y0}});m.gainXp('feixe',0.5);}
      g.combat.fx.burst(m.style().spark,hit.x,hit.y,r.beam.z,{dir:r.dir+Math.PI});g.combat.sfx.play('beam',{x:hit.x,y:hit.y},0.6);g.combat.noise(hit.x,hit.y,o,0.5,'Um feixe de energia por perto');
      m.emit('feixe:tick',{owner:o,x0,y0,x1:hit.x,y1:hit.y});},
    // Raio do feixe: primeiro ator, corpo físico ou estrutura no caminho (equipe própria ignorada)
    cast(g,o,x0,y0,a,len){const W=g.world,dx=Math.cos(a),dy=Math.sin(a),box=expand({x:Math.min(x0,x0+dx*len),y:Math.min(y0,y0+dy*len),w:Math.abs(dx*len),h:Math.abs(dy*len)},14),team=o.combat.team;
      const bodies=g.physics.bodies.filter(b=>!b.carried&&b.state!=='destruido'&&inRect(box,b.x,b.y)&&b.z<=14&&b.z+b.h>=10),actors=g.combat._actors.filter(e=>e!==o&&e.combat&&e.combat.alive&&e.combat.team!==team&&inRect(box,e.x,e.y));
      for(let s=3;s<=len;s+=2.5){const x=x0+dx*s,y=y0+dy*s;
        for(const e of actors)if(Math.hypot(e.x-x,e.y-y)<e.radius)return{x,y,t:e};
        for(const b of bodies)if(circleVs(x,y,1.2,b.shape))return{x,y,t:b};
        if(W.blocked(x,y,1,12)){const q=W.colHash.query({x:x-3,y:y-3,w:6,h:6},[]);let st=null;for(const c of q)if(c.props&&!c._removed&&(c.collider.top||999)>12&&distToCollider(c.collider,x,y)<2.5){st=c;break;}return{x,y,t:st,wall:true};}}
      return{x:x0+dx*len,y:y0+dy*len,t:null};},
    end(m,r){r.beam=null;}},
  onda:{
    execute(m,r){const g=m.g,o=m.o,D=r.def,c=r.target,R=D.area,team=o.combat.team;
      const hit=Mech.radial(g,o,c.x,c.y,R,D.forca*r.intensity,{damage:D.dano*r.intensity,stagger:0.3,label:D.nome,type:D.tipoDano,filters:{visible:true,origin:{x:c.x,y:c.y},max:D.maxAlvos}});
      let refl=0;for(const p of g.combat.projectiles.list){if(p.dead||p.team===team||Math.hypot(p.x-c.x,p.y-c.y)>R)continue;const n=norm(p.x-c.x,p.y-c.y);p.dx=n.x;p.dy=n.y;p.team=team;p.owner=o;p.hitSet.clear();p.traveled=0;p.t=0;p.origin={x:p.x,y:p.y};refl++;}
      if(refl){m.note(`Onda devolveu ${refl} projétil(eis) hostil(is)`);m.emit('onda:refletiu',{n:refl});}
      const fx=g.combat.fx,SY=m.style();fx.burst(SY.wave,c.x,c.y,2);fx.burst(SY.waveExtra,c.x,c.y,1,{scale:1.6});if(SY.wave==='pWave')setTimeout(()=>fx.burst('pWave',c.x,c.y,2,{scale:0.7}),120);fx.distort(c.x,c.y,R*1.2,0.5);g.combat.sfx.play('wave',c);g.combat.noise(c.x,c.y,o,0.8,'Uma onda de força derrubou coisas por perto');
      if(Math.hypot(g.player.x-c.x,g.player.y-c.y)<200)g.camera.addTrauma(0.18);r.hits=hit.length;m.gainXp('onda',hit.length);}},
  recuperacao:{
    prepTick(m,r,dt){r.acc=(r.acc||0)+dt;if(r.acc>0.05){r.acc=0;m.g.combat.fx.burst(m.style().rise,m.o.x+(Math.random()-0.5)*14,m.o.y+(Math.random()-0.5)*6,1);}},
    execute(m,r){const g=m.g,o=m.o,D=r.def;const v=Mech.heal(g,o,D.cura*r.intensity);Mech.modAttr(o,{id:'recuperacao:regen',key:'hpRegen',add:D.regen,dur:D.duracao,source:'recuperacao'});o.combat.lastHurtT=-99;
      g.combat.fx.burst(m.style().heal,o.x,o.y,10);g.combat.sfx.play('heal',o);m.note(`Recuperação: +${Math.round(v)} de vida e regeneração +${D.regen}/s por ${D.duracao}s`);m.gainXp('recuperacao',5);}},
};
const MAINTAINED=new Set(['segurar','canalizacao','alternancia','multiplasEtapas']);

// 8D.5 Gerenciador de habilidades do personagem: seleção, requisitos, fases, canais, recargas, energia, cancelamentos, eventos e evolução
class AbilityManager{
  constructor(owner,game){this.o=owner;this.g=game;owner.abilities=this;this.bus=new EventBus();this.runs=[];this.groups={};this.targeting=null;this.pendingRelease=null;this.notes=[];this.spent=0;this.lastFail='';
    this.st=new Map();for(const id in ABILITY_DEFS)this.st.set(id,{cd:0,xp:0,level:1,uses:0,unlocked:true,upgrades:[],variant:null,spec:null,mods:[],combos:[]}); // estrutura pronta para evolução e combos
    this.sets=ABILITY_SETS.map(s=>({id:s.id,nome:s.nome,slots:s.slots.slice()}));this.setIdx=0;this.sel=0;this.passives=new Set();
    for(const B of Object.values(ABILITY_BEHAVIORS))if(B.reacts)for(const[ev,f]of Object.entries(B.reacts))this.bus.on(ev,d=>f.call(B,this,d));
    this.refreshPassives();}
  get cb(){return this.o.combat;}
  get set(){return this.sets[this.setIdx];}
  def(id){return ABILITY_DEFS[id]||null;}
  selectedId(){return this.set.slots[this.sel];}
  note(t){this.notes.push(`[${this.g.combat.time.toFixed(1)}s] ${t}`);if(this.notes.length>8)this.notes.shift();}
  emit(ev,d){this.bus.emit(ev,d);}
  aim(){return this.o===this.g.player?this.g.combat.playerAim():this.o.chestYaw;}
  scaled(def,k){const S={};for(const[n,[a,b]]of Object.entries(def.escala||{}))S[n]=lerp(a,b,clamp(k,0,1));return S;}
  intensityOf(def,charge){const I=def.intensidade||{};if(I.fonte==='carga')return lerp(I.min??0,I.max??1,charge);if(I.fonte==='dominio')return 1+0.05*(this.st.get(def.id).level-1);return 1;}
  gainXp(id,n){const s=this.st.get(id),D=this.def(id);if(!s)return;s.xp+=n;while(s.level<D.dominio.max&&s.xp>=s.level*100){s.xp-=s.level*100;s.level++;this.note(`${D.nome}: domínio nível ${s.level}`);this.emit('habilidade:dominio',{id,level:s.level});}}
  find(id){return this.runs.find(r=>r.id===id);}
  pay(n){if(n<=0)return true;if(!this.cb.spend(n))return false;this.spent+=n;return true;}
  infinite(){return this.o===this.g.player&&this.g.training.infiniteEnergy;}
  // Canais ocupados por habilidades ativas ou por ações de combate (golpes, defesa, esquiva, objeto carregado ocupam as mãos)
  runBusy(c){return this.runs.some(r=>r.phase!=='recuperacao'&&r.def.canais.includes(c));}
  busy(c,except){const cb=this.cb;if(c==='maos'&&(cb.action||cb.defending||this.o.carrying))return true;for(const r of this.runs)if(r!==except&&r.phase!=='recuperacao'&&r.def.canais.includes(c))return true;return false;}
  // Verificação de requisitos: devolve o motivo da indisponibilidade ou null
  check(def){const cb=this.cb,s=this.st.get(def.id);if(!cb.alive)return'derrotado';if(!s.unlocked)return'bloqueada';if(!ACTIVATIONS[def.ativacao].impl)return'forma de ativação indisponível';
    if(s.cd>0)return'em recarga';if(def.grupoRecarga&&(this.groups[def.grupoRecarga]||0)>0)return'recarga compartilhada';
    if(def.canais.includes('maos')&&!cb.can('act'))return'estado impede a ação';for(const c of def.canais)if(this.busy(c))return`canal ocupado (${ABILITY_CHANNELS[c].toLowerCase()})`;
    const need=def.custoMin??this.cost(def);if(!this.infinite()&&cb.attrs.en<need)return'energia insuficiente';return null;}
  fail(def,reason){this.lastFail=`${def.nome}: ${reason}`;if(reason==='energia insuficiente'){this.cb.lowEnT=this.g.combat.time;this.g.bus.emit('combat:lowEnergy',{a:this.o});}
    else if(this.o===this.g.player&&reason!=='em recarga'&&reason!=='recarga compartilhada')this.g.combat.fx.text(this.o.x,this.o.y,46,reason,'#ffd27a',10,0.9);}
  start(def,opts={}){const why=this.check(def);if(why){this.fail(def,why);return null;}
    if(!opts.charging&&!this.pay(this.cost(def))){this.fail(def,'energia insuficiente');return null;}
    const r={id:def.id,def,phase:opts.charging?'carregamento':def.preparo>0?'preparacao':'execucao',t:0,age:0,charge:0,intensity:this.intensityOf(def,0),holding:!!opts.holding,byKey:!!opts.byKey,target:opts.target||null,stage:opts.stage||0,data:{}};
    this.runs.push(r);this.emit('habilidade:iniciada',{run:r});if(r.phase==='execucao')this.execute(r);return r;}
  execute(r){const B=ABILITY_BEHAVIORS[r.id]||{},s=this.st.get(r.id);r.phase='execucao';r.t=0;if(r.def.intensidade.fonte!=='carga')r.intensity=this.intensityOf(r.def,0);
    if(B.execute)B.execute(this,r);s.uses++;this.gainXp(r.id,3);this.emit('habilidade:executada',{run:r});
    if(MAINTAINED.has(r.def.ativacao)){r.phase='manutencao';r.t=0;if(B.start)B.start(this,r);}else{r.phase='recuperacao';r.t=0;}}
  finish(r,reason){if(r.phase==='preparacao'||r.phase==='carregamento'){this.cancel(r,reason);return;}if(r.phase!=='manutencao')return;const B=ABILITY_BEHAVIORS[r.id]||{};if(B.end)B.end(this,r);r.phase='recuperacao';r.t=0;r.endReason=reason;}
  cancel(r,reason){const i=this.runs.indexOf(r);if(i<0)return;const B=ABILITY_BEHAVIORS[r.id]||{};if(r.phase==='manutencao'&&B.end)B.end(this,r);this.runs.splice(i,1);
    const s=this.st.get(r.id);s.cd=Math.max(s.cd,r.phase==='manutencao'?r.def.recarga:0.25);this.note(`${r.def.nome} cancelada: ${reason}`);this.emit('habilidade:cancelada',{run:r,reason});}
  finalize(r){const i=this.runs.indexOf(r);if(i>=0)this.runs.splice(i,1);const D=r.def,s=this.st.get(r.id);s.cd=D.escala&&D.escala.recarga?this.scaled(D,r.charge).recarga:D.recarga;
    if(D.grupoRecarga)this.groups[D.grupoRecarga]=Math.max(this.groups[D.grupoRecarga]||0,D.recargaGrupo||0);this.emit('habilidade:encerrada',{run:r});}
  // Entradas do jogador (botão direito executa a selecionada; o esquerdo confirma seleções de alvo/área)
  press(){if(this.targeting){this.targeting=null;this.note('Seleção cancelada');return;}const id=this.selectedId();if(!id){this.fail({nome:'Espaço vazio'},`espaço ${(this.sel+1)%10} vazio`);return;}this.pressId(id,false);}
  pressId(id,byKey){const D=this.def(id),A=D.ativacao,cur=this.find(id);if(!ACTIVATIONS[A].impl){this.fail(D,'forma de ativação indisponível');return;}
    if(A==='toque')this.start(D);else if(A==='segurar'||A==='canalizacao')this.start(D,{holding:true,byKey});else if(A==='carregamento')this.start(D,{holding:true,charging:true,byKey});
    else if(A==='liberacao'){const why=this.check(D);if(why)this.fail(D,why);else this.pendingRelease=id;}
    else if(A==='alternancia'){if(cur)this.finish(cur,'voluntário (desligada)');else this.start(D);}
    else if(A==='selecaoAlvo'||A==='selecaoArea'){const why=this.check(D);if(why)this.fail(D,why);else this.targeting={def:D,mode:A==='selecaoArea'?'area':'alvo'};}
    else if(A==='multiplasEtapas'){const n=(D.etapas||[]).length;if(cur&&cur.phase==='manutencao'){cur.stage++;cur.t=0;const B=ABILITY_BEHAVIORS[id]||{};if(B.stage)B.stage(this,cur);this.emit('habilidade:etapa',{run:cur});if(cur.stage>=n-1)this.finish(cur,'etapas concluídas');}else if(!cur)this.start(D,{stage:0});}
    else if(A==='passiva'||A==='condicional')this.fail(D,A==='passiva'?'habilidade passiva':'ativa-se sozinha');}
  release(){for(const r of this.runs.slice()){if(!r.holding||r.byKey)continue;r.holding=false;if(r.phase==='carregamento')this.releaseCharge(r);else if(r.phase==='manutencao'||r.phase==='preparacao')this.finish(r,'voluntário');}
    if(this.pendingRelease){const D=this.def(this.pendingRelease);this.pendingRelease=null;this.start(D);}}
  releaseCharge(r){const D=r.def,cost=D.costAt?D.costAt(this,r):(this.scaled(D,r.charge).custo??D.custo??0);if(!this.pay(cost)){this.cancel(r,'energia insuficiente');this.fail(D,'energia insuficiente');return;}r.intensity=this.intensityOf(D,r.charge);this.execute(r);}
  reach(def){return def.alcance||0;}
  targetPoint(){const T=this.targeting,w=this.g.mouseWorld,o=this.o,R=this.reach(T.def),d=Math.hypot(w.x-o.x,w.y-o.y),k=d>R?R/d:1;return{x:o.x+(w.x-o.x)*k,y:o.y+(w.y-o.y)*k};}
  confirm(){const T=this.targeting;if(!T)return false;const D=T.def;
    if(T.mode==='area'){const p=this.targetPoint();if(this.start(D,{target:p}))this.targeting=null;return true;}
    const w=this.g.mouseWorld,e=Targeting.pick(this.g,w.x,w.y,D.alvo);if(!e){this.fail(D,Targeting.why(this.g,w.x,w.y,D.alvo));return true;}const RR=this.reach(D);if(Math.hypot(e.x-this.o.x,e.y-this.o.y)>RR){this.fail(D,`alvo fora do alcance (máximo ${Math.round(RR)})`);return true;}if(this.start(D,{target:e}))this.targeting=null;return true;}
  // Interrupções
  focusLost(reason){if(this.targeting){this.targeting=null;}this.pendingRelease=null;for(const r of this.runs.slice())if(r.def.cancelaEm.includes('foco')&&(r.holding||r.phase==='carregamento'||r.phase==='preparacao'))this.cancel(r,reason);
    for(const r of this.runs)r.holding=false;}
  onHurt(rec){if(rec.final<=0)return;const conc=this.cb.attrs.get('concentracao');for(const r of this.runs.slice()){const C=r.def.cancelaEm;
    if(C.includes('dano')&&(r.phase==='preparacao'||r.phase==='carregamento'))this.cancel(r,'dano recebido');
    else if(C.includes('concentracao')&&r.phase==='manutencao'&&rec.final>=8*(1+conc))this.cancel(r,'perda de concentração');}}
  onStatus(key,on){if(!on)return;const D=STATUS_DEFS[key];if(key==='derrotado'){this.targeting=null;for(const r of this.runs.slice())this.cancel(r,'derrota');return;}
    if(D.blocks&&D.blocks.act){if(this.targeting){this.targeting=null;}for(const r of this.runs.slice())if(r.def.cancelaEm.includes('estado'))this.cancel(r,`estado: ${D.label.toLowerCase()}`);}}
  onDodge(){this.targeting=null;for(const r of this.runs.slice())if(r.def.cancelaEm.includes('esquiva')&&r.phase!=='recuperacao')this.cancel(r,'esquiva');}
  onDefend(){this.targeting=null;for(const r of this.runs.slice())if(r.def.canais.includes('maos')&&r.phase!=='recuperacao')this.cancel(r,'defesa');}
  // Conjuntos e espaços
  selectSlot(i){if(this.targeting)this.targeting=null;this.sel=i;this.emit('habilidade:selecionada',{slot:i,id:this.selectedId()});}
  selectSet(i){if(i<0||i>=this.sets.length)return;if(this.targeting)this.targeting=null;this.setIdx=i;this.refreshPassives();this.emit('conjunto:alterado',{set:i});}
  equip(si,slot,id){const D=this.def(id);if(!D||!this.st.get(id).unlocked)return false;this.sets[si].slots[slot]=id;if(si===this.setIdx)this.refreshPassives();return true;}
  unequip(si,slot){const id=this.sets[si].slots[slot];this.sets[si].slots[slot]=null;if(si===this.setIdx){const r=id&&this.find(id);if(r&&!this.set.slots.includes(id))this.cancel(r,'desequipada');this.refreshPassives();}}
  swap(si,a,b){const S=this.sets[si].slots;[S[a],S[b]]=[S[b],S[a]];}
  refreshPassives(){const now=new Set(this.set.slots.filter(id=>id&&ABILITY_DEFS[id].ativacao==='passiva'));for(const id of this.passives)if(!now.has(id)){const D=this.def(id);if(!D)continue;for(const m of D.mods||[])this.cb&&this.cb.attrs.removeMod(`passiva:${id}:${m.key}`);}
    for(const id of now)if(!this.passives.has(id)){const D=this.def(id);if(!D)continue;for(const m of D.mods||[])this.cb&&this.cb.attrs.addMod(Object.assign({},m,{id:`passiva:${id}:${m.key}`,source:id}));}this.passives=now;}
  restoreCooldowns(){for(const s of this.st.values())s.cd=0;this.groups={};}
  // Estado exibido pelas interfaces
  slotInfo(id){if(!id)return null;const D=this.def(id),s=this.st.get(id),r=this.find(id),gc=D.grupoRecarga?(this.groups[D.grupoRecarga]||0):0;const why=r&&D.ativacao==='alternancia'?null:this.check(D);
    const full=D.escala&&D.escala.recarga?D.escala.recarga[1]:D.recarga;return{D,s,active:!!r,run:r,cd:Math.max(s.cd,gc),cdFrac:clamp(Math.max(s.cd/Math.max(full,0.01),gc/Math.max(D.recargaGrupo||1,0.01)),0,1),
      cost:D.custoMin??this.cost(D),noEnergy:!this.infinite()&&this.cb.attrs.en<(D.custoMin??this.cost(D)),available:!why||(r&&D.ativacao==='alternancia'),why};}
  upperAnim(){for(const r of this.runs){const D=r.def;if(!D.anim)continue;
    if(r.phase==='preparacao')return{name:D.anim==='push'?'attack':D.anim,combo:3,u:D.anim==='push'?clamp(r.t/D.preparo,0,1)*0.4:clamp(r.t/Math.max(D.preparo,0.01),0,1)};
    if(r.phase==='carregamento')return{name:'charge',u:r.charge};if(r.phase==='manutencao')return{name:D.anim,u:0.5};
    if(r.phase==='recuperacao'&&r.t<(D.recuperacao||0.1))return D.anim==='push'?{name:'attack',combo:3,u:0.4+0.6*clamp(r.t/D.recuperacao,0,1)}:{name:D.anim==='charge'?'cast':D.anim,u:0.35+0.65*clamp(r.t/(D.recuperacao||0.1),0,1)};}return null;}
  speedMul(){let m=1;for(const r of this.runs)if(r.phase!=='recuperacao')m*=r.def.moveMul??1;return m;}
  update(dt){const cb=this.cb;for(const s of this.st.values())if(s.cd>0)s.cd=Math.max(0,s.cd-dt);for(const k in this.groups)this.groups[k]=Math.max(0,this.groups[k]-dt);
    for(const id of this.set.slots){if(!id)continue;const D=this.def(id);if(D.ativacao==='condicional'&&!this.find(id)&&D.condicao&&D.condicao(this)&&!this.check(D))this.start(D);}
    if(this.targeting&&(!cb.alive||this.check(this.targeting.def)))this.targeting=null;
    const pl=this.o===this.g.player,rmb=pl&&this.g.input.mouse.buttons[2];
    for(const r of this.runs.slice()){if(!this.runs.includes(r))continue;const D=r.def,B=ABILITY_BEHAVIORS[r.id]||{};r.t+=dt;r.age+=dt;if(pl&&r.holding&&!(r.byKey?this.g.input.isDown('special'):rmb)){if(r.byKey)this.releaseRun(r);else this.release();if(!this.runs.includes(r))continue;}
      if(r.phase==='preparacao'){if(B.prepTick)B.prepTick(this,r,dt);if(r.t>=D.preparo){if(r.holding||D.ativacao==='alternancia'||!MAINTAINED.has(D.ativacao))this.execute(r);else this.cancel(r,'voluntário');}}
      else if(r.phase==='carregamento'){r.charge=Math.min(1,r.charge+dt/D.carga);r.intensity=this.intensityOf(D,r.charge);if(B.chargeTick)B.chargeTick(this,r,dt);}
      else if(r.phase==='manutencao'){if(D.ativacao==='multiplasEtapas'&&r.t>(D.janela||3)){this.finish(r,'tempo entre etapas esgotado');continue;}if(D.custoPorSeg>0){const n=D.custoPorSeg*dt;if(!this.pay(n)){this.cancel(r,'energia insuficiente');continue;}}if(B.tick)B.tick.call(B,this,r,dt);}
      else if(r.phase==='recuperacao'){if(r.t>=(D.recuperacao||0))this.finalize(r);}}}
}

// 8D.6 Gerenciador de efeitos visuais: novas predefinições combináveis (cor, tamanho, velocidade, intensidade, duração, comportamento)
Object.assign(FX_PRESETS,{
  orbCharge:{n:2,spd:[8,30],up:[0,18],life:[0.15,0.3],size:[0.6,1.4],cols:['220,240,255','130,200,255'],glow:true,drag:6,grav:-30},
  sphereBurst:{n:16,spd:[50,180],up:[20,110],life:[0.2,0.45],size:[0.9,2.2],cols:['255,255,255','170,220,255','90,160,255'],glow:true,drag:4,grav:200,ring:{r:26,life:0.35,col:'150,210,255',w:2.4},light:{r:50,life:0.22,col:'120,190,255',a:0.6}},
  beamSpark:{n:3,spd:[40,140],up:[10,70],life:[0.1,0.22],size:[0.5,1.2],cols:['255,255,255','255,214,140','255,170,80'],glow:true,drag:4,grav:350},
  waveRing:{n:0,spd:[0,0],up:[0,0],life:[0.1,0.1],size:[1,1],cols:['255,255,255'],ring:{r:52,life:0.4,col:'230,220,255',w:3},light:{r:60,life:0.2,col:'220,210,255',a:0.35}},
  healRise:{n:1,spd:[2,8],up:[30,60],life:[0.5,0.9],size:[0.7,1.5],cols:['200,255,190','255,236,150'],glow:true,drag:2,grav:-20},
  heal:{n:16,spd:[20,60],up:[30,90],life:[0.4,0.8],size:[0.8,1.8],cols:['200,255,190','255,236,150','150,240,160'],glow:true,drag:3,grav:-30,ring:{r:18,life:0.45,col:'170,240,170',w:1.6},light:{r:34,life:0.3,col:'170,240,150',a:0.5}},
});
const FX_COMPOSITES={ // combinações reutilizáveis para identidades visuais futuras
  explosaoEnergia:[['burst','sphereBurst'],['distort',1.1],['light']],ondaChoque:[['burst','waveRing'],['burst','dust'],['distort',1.2]],
};
FxSystem.prototype.distort=function(x,y,r,dur){(this.dist||(this.dist=[])).push({x,y,r,age:0,dur});};
FxSystem.prototype.compose=function(name,x,y,z,o={}){for(const[k,a]of FX_COMPOSITES[name]||[]){if(k==='burst')this.burst(a,x,y,z,o);else if(k==='distort')this.distort(x,y,(o.r||30)*a,0.4);}};
const _fxUpd=FxSystem.prototype.update;FxSystem.prototype.update=function(dt){_fxUpd.call(this,dt);const D=this.dist||[];for(let i=D.length-1;i>=0;i--){D[i].age+=dt;if(D[i].age>=D[i].dur)D.splice(i,1);}};
// Distorção sutil: faixas concêntricas translúcidas que se expandem (sugere ondulação do ar sem custo de pós-processamento)
const _fxDraw=FxSystem.prototype.draw;FxSystem.prototype.draw=function(c,v){for(const d of this.dist||[]){if(!inRect(expand(v,d.r),d.x,d.y))continue;const u=d.age/d.dur,R=d.r*(0.3+0.7*smooth01(u));
  for(let k=0;k<3;k++){const rr=R*(1-k*0.12);c.strokeStyle=`rgba(255,255,255,${(1-u)*(0.16-k*0.04)})`;c.lineWidth=3-k;ell(c,d.x,d.y,rr,rr*0.6);c.stroke();c.strokeStyle=`rgba(0,0,0,${(1-u)*0.07})`;c.lineWidth=1;ell(c,d.x,d.y,rr+2,(rr+2)*0.6);c.stroke();}}_fxDraw.call(this,c,v);};
Object.assign(SFX,{
  shieldOn:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:220,f1:660,dur:0.3,g:0.1*g});S.tone(o,t,{type:'triangle',f0:330,f1:990,dur:0.3,g:0.05*g});},
  shieldOff:(S,o,t,g)=>S.tone(o,t,{type:'sine',f0:660,f1:200,dur:0.25,g:0.08*g}),
  beam:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:180+Math.random()*20,dur:0.11,g:0.04*g,lp:900});S.hiss(o,t,{dur:0.08,g:0.03*g,type:'bandpass',f:2400,q:2});},
  wave:(S,o,t,g)=>{S.tone(o,t,{f0:120,f1:40,dur:0.4,g:0.35*g});S.hiss(o,t,{dur:0.35,g:0.14*g,f:900,f1:200,a:0.02});},
  heal:(S,o,t,g)=>{for(const[i,f]of[[0,523],[1,659],[2,784]])S.tone(o,t+i*0.06,{type:'sine',f0:f,dur:0.5,g:0.06*g,a:0.03});},
  charge:(S,o,t,g)=>S.tone(o,t,{type:'triangle',f0:300,f1:600,dur:0.12,g:0.03*g}),
});
PROJECTILE_TYPES.esfera={label:'Esfera carregada',behavior:'linear',speed:280,range:300,life:2,radius:5,hitRadius:6.5,z:12,damage:20,dtype:'energetico',force:260,objForce:2600,stagger:0.3,pierce:0,maxHits:1,energy:'carregada',
  col:'130,200,255',core:'#ffffff',fx:{muzzle:'muzzleBind',hit:'sphereBurst'},sound:'shoot',hitSound:'hitEnergy'};
// Zonas com efeito contínuo (Mech.zone): atualização e desenho
function updateZones(cs,dt){for(let i=cs.zones.length-1;i>=0;i--){const z=cs.zones[i];z.age+=dt;z.acc+=dt;if(z.acc>=z.interval){z.acc-=z.interval;if(z.tick)z.tick(z);}if(z.age>=z.dur)cs.zones.splice(i,1);}}

// 8D.7 Desenho das habilidades no mundo: barreiras, feixes, carga, zonas e indicadores de alvo/área antes da execução
const AbilityFx={
  draw(c,g,v,cam,t){const cs=g.combat,M=g.abilities,lw=1/cam.zoom;
    for(const z of cs.zones){if(!inRect(expand(v,z.r),z.x,z.y))continue;if(z.custom){const f=ZONE_DRAW[z.custom];if(f)f(c,z,t,lw);continue;}const u=z.age/z.dur,a=(1-u)*(0.35+0.15*Math.sin(t*12));c.fillStyle=`rgba(${z.col},${a*0.35})`;ell(c,z.x,z.y,z.r,z.r*0.6);c.fill();c.strokeStyle=`rgba(${z.col},${a})`;c.lineWidth=lw*1.5;c.stroke();}
    if(M){const T=M.targeting;
      if(T){const o=M.o,D=T.def,RR=M.reach(D);c.setLineDash([4*lw,4*lw]);c.strokeStyle='rgba(230,220,255,.35)';c.lineWidth=lw;ell(c,o.x,o.y,RR,RR*0.6);c.stroke();c.setLineDash([]);
        if(T.mode==='area'){const p=M.targetPoint(),R=M.areaOf(D)*M.power(),pulse=0.5+0.5*Math.sin(t*6);c.fillStyle=`rgba(230,220,255,${0.08+pulse*0.05})`;ell(c,p.x,p.y,R,R*0.6);c.fill();c.strokeStyle='rgba(240,232,255,.85)';c.lineWidth=lw*1.4;c.stroke();
          ell(c,p.x,p.y,R*0.55,R*0.33);c.strokeStyle='rgba(240,232,255,.35)';c.stroke();
          const Q=Targeting.query(g,{type:'circle',x:p.x,y:p.y,r:R},{exclude:[o],visible:true,origin:p,max:D.maxAlvos});for(const e of Q.actors.concat(Q.bodies)){c.strokeStyle=e.enemy?'rgba(255,120,110,.9)':'rgba(255,230,160,.9)';c.lineWidth=lw*1.2;ell(c,e.x,e.y,(e.radius||e.r||Math.max(e.hw||4,e.hd||4))+3,((e.radius||e.r||4)+3)*0.6);c.stroke();}
          for(const p2 of cs.projectiles.list)if(p2.team!==o.combat.team&&Math.hypot(p2.x-p.x,p2.y-p.y)<R){c.strokeStyle='rgba(255,230,160,.9)';c.beginPath();c.arc(p2.x,p2.y-p2.z,5,0,TAU);c.stroke();}}
        else{const w=g.mouseWorld,e=Targeting.pick(g,w.x,w.y,D.alvo);if(e){c.strokeStyle='rgba(255,230,160,.9)';c.lineWidth=lw*1.4;ell(c,e.x,e.y,(e.radius||6)+4,((e.radius||6)+4)*0.6);c.stroke();}}}
      for(const r of M.runs){const o=M.o;
        if(r.phase==='carregamento'){const h=handPoint(o),S=M.scaled(r.def,r.charge),rad=S.raio*(0.9+0.1*Math.sin(t*20)),sy=h.sy??h.y-h.z;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.55;const s=rad*4;c.drawImage(glowSprite('130,200,255'),h.x-s,sy-s,s*2,s*2);c.restore();
          c.fillStyle='rgb(130,200,255)';c.beginPath();c.arc(h.x,sy,rad,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(h.x-rad*0.2,sy-rad*0.2,rad*0.45,0,TAU);c.fill();
          const a=M.aim();c.setLineDash([3*lw,4*lw]);c.strokeStyle=`rgba(150,210,255,${0.25+0.35*r.charge})`;c.lineWidth=lw;c.beginPath();c.moveTo(o.x,o.y-12);c.lineTo(o.x+Math.cos(a)*S.alcance,o.y-12+Math.sin(a)*S.alcance);c.stroke();c.setLineDash([]);
          if(S.area>4){const ex=o.x+Math.cos(a)*S.alcance,ey=o.y+Math.sin(a)*S.alcance;c.strokeStyle='rgba(150,210,255,.3)';ell(c,ex,ey,S.area,S.area*0.6);c.stroke();}}
        if(r.phase==='preparacao'&&r.id==='recuperacao'){const u=r.t/r.def.preparo;c.strokeStyle=`rgba(170,240,170,${0.3+0.4*u})`;c.lineWidth=lw*2;c.beginPath();c.ellipse(o.x,o.y,12,7,0,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();}
        if(r.beam){const B=r.beam,z=B.z,fl=0.75+0.25*Math.sin(t*47)*Math.sin(t*31);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
          for(const[w,a,col]of[[6,0.18,'255,170,80'],[3.2,0.45,'255,200,120'],[1.3,0.95,'255,250,235']]){c.strokeStyle=`rgba(${col},${a*fl})`;c.lineWidth=w;c.beginPath();c.moveTo(B.x0,B.y0-z);
            const n=6;for(let k=1;k<=n;k++){const u=k/n,wob=k<n?Math.sin(t*30+k*1.7)*0.6:0;c.lineTo(lerp(B.x0,B.x1,u)-Math.sin(r.dir)*wob,lerp(B.y0,B.y1,u)-z+Math.cos(r.dir)*wob);}c.stroke();}
          const s=9*fl;c.globalAlpha=0.7;c.drawImage(glowSprite('255,190,110'),B.x1-s,B.y1-z-s,s*2,s*2);c.drawImage(glowSprite('255,190,110'),B.x0-s*0.6,B.y0-z-s*0.6,s*1.2,s*1.2);c.restore();}}}
    for(const sh of cs.shields){const o=sh.o;if(!inRect(expand(v,30),o.x,o.y))continue;const R=sh.r,pulse=0.5+0.5*Math.sin(t*3),f=sh.flash||0;
      c.fillStyle=`rgba(120,240,210,${0.06+f*0.12})`;c.beginPath();c.ellipse(o.x,o.y-R*0.55,R,R*1.05,0,0,TAU);c.fill();
      c.strokeStyle=`rgba(150,250,220,${0.35+pulse*0.15+f*0.4})`;c.lineWidth=lw*1.3;c.stroke();ell(c,o.x,o.y,R,R*0.6);c.strokeStyle=`rgba(150,250,220,${0.4+f*0.4})`;c.stroke();
      c.strokeStyle=`rgba(200,255,240,${0.18+f*0.3})`;c.lineWidth=lw;for(let k=1;k<3;k++){const yy=o.y-R*0.55-R*1.05*(k/3-0.5)*1.6,hw=R*Math.sqrt(Math.max(0,1-((k/3-0.5)*1.6)**2));c.beginPath();c.ellipse(o.x,yy,hw,hw*0.25,0,0,TAU);c.stroke();}
      for(let k=0;k<6;k++){const a=t*0.8+k*TAU/6,x=o.x+Math.cos(a)*R,y=o.y+Math.sin(a)*R*0.6;c.fillStyle=`rgba(200,255,240,${0.5+f*0.5})`;c.fillRect(x-0.7,y-0.7,1.4,1.4);}}}
};

// 8D.8 Ícones procedurais das habilidades (gerados uma vez e reaproveitados na barra, no círculo e no catálogo)
const ICON_COLORS={projetil:'#c39bff',esfera:'#82c8ff',barreira:'#7fe0c4',feixe:'#ffc46b',onda:'#e2d6ff',recuperacao:'#a8e89a'};
const ICON_DRAW={
  projetil(c,s,col){c.strokeStyle=col;c.lineCap='round';for(let k=0;k<3;k++){c.globalAlpha=0.35+k*0.25;c.lineWidth=s*0.06;c.beginPath();c.moveTo(s*0.18,s*(0.62+k*0.06-0.06));c.lineTo(s*0.56,s*(0.48+k*0.02-0.02));c.stroke();}c.globalAlpha=1;c.fillStyle=col;c.beginPath();c.arc(s*0.64,s*0.44,s*0.14,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(s*0.61,s*0.41,s*0.06,0,TAU);c.fill();},
  esfera(c,s,col){const g=c.createRadialGradient(s*0.45,s*0.42,s*0.02,s*0.5,s*0.5,s*0.3);g.addColorStop(0,'#fff');g.addColorStop(0.5,col);g.addColorStop(1,'rgba(40,80,160,.9)');c.fillStyle=g;c.beginPath();c.arc(s*0.5,s*0.5,s*0.27,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=s*0.03;c.globalAlpha=0.6;c.beginPath();c.arc(s*0.5,s*0.5,s*0.38,0,TAU);c.stroke();c.globalAlpha=1;},
  barreira(c,s,col){c.strokeStyle=col;c.lineWidth=s*0.06;c.beginPath();c.arc(s*0.5,s*0.66,s*0.32,Math.PI,0);c.stroke();c.lineWidth=s*0.035;c.globalAlpha=0.7;c.beginPath();c.arc(s*0.5,s*0.66,s*0.2,Math.PI,0);c.stroke();c.beginPath();c.moveTo(s*0.14,s*0.68);c.lineTo(s*0.86,s*0.68);c.stroke();c.globalAlpha=1;c.fillStyle=col;c.beginPath();c.arc(s*0.5,s*0.62,s*0.06,0,TAU);c.fill();},
  feixe(c,s,col){c.lineCap='round';c.strokeStyle=col;c.globalAlpha=0.4;c.lineWidth=s*0.16;c.beginPath();c.moveTo(s*0.22,s*0.5);c.lineTo(s*0.86,s*0.5);c.stroke();c.globalAlpha=1;c.lineWidth=s*0.06;c.strokeStyle='#fff';c.beginPath();c.moveTo(s*0.22,s*0.5);c.lineTo(s*0.86,s*0.5);c.stroke();c.fillStyle=col;c.beginPath();c.arc(s*0.2,s*0.5,s*0.11,0,TAU);c.fill();},
  onda(c,s,col){c.strokeStyle=col;c.lineCap='round';for(let k=0;k<3;k++){c.globalAlpha=1-k*0.28;c.lineWidth=s*(0.07-k*0.015);c.beginPath();c.arc(s*0.3,s*0.5,s*(0.18+k*0.16),-0.8,0.8);c.stroke();}c.globalAlpha=1;c.fillStyle=col;c.beginPath();c.arc(s*0.3,s*0.5,s*0.07,0,TAU);c.fill();},
  recuperacao(c,s,col){c.fillStyle=col;c.fillRect(s*0.42,s*0.24,s*0.16,s*0.52);c.fillRect(s*0.24,s*0.42,s*0.52,s*0.16);c.fillStyle='rgba(255,236,150,.9)';for(const[x,y,r]of[[0.22,0.28,0.04],[0.78,0.3,0.035],[0.74,0.76,0.03]]){c.beginPath();c.arc(s*x,s*y,s*r,0,TAU);c.fill();}},
};
const ICON_CACHE=new Map();
function abilityIcon(id,size=64){const k=id+':'+size;let cv=ICON_CACHE.get(k);if(cv)return cv;cv=makeCanvas(size,size);const c=cv.getContext('2d');(ICON_DRAW[id]||ICON_DRAW.projetil)(c,size,ICON_COLORS[id]||'#fff');ICON_CACHE.set(k,cv);return cv;}
const iconURL=id=>{const k='url:'+id;let u=ICON_CACHE.get(k);if(!u){u=abilityIcon(id,64).toDataURL();ICON_CACHE.set(k,u);}return u;};

// 8D.9 Interface de habilidades: barra linear, círculo rúnico (compacto) e menu rápido circular — mesma fonte de dados, formatos alternáveis
const UI_MODES={linear:'Barra linear',circular:'Círculo rúnico',ambos:'Barra e círculo'};
// Desenha o selo circular: anéis concêntricos, marcas rúnicas, dez setores (habilidade, recarga, energia, disponibilidade, categoria) e centro com a selecionada
// drawRuneRing: ver 8E.6 (versão com temas por personagem)
function ringSlotAt(cx,cy,R,x,y,dead){const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d<(dead??R*0.4)||d>R*1.05)return-1;const step=TAU/10,a=(Math.atan2(dy,dx)+Math.PI/2+step/2+TAU*2)%TAU;return Math.floor(a/step)%10;}

class AbilityHUD{
  constructor(game){this.g=game;this.M=game.abilities;this.mode='ambos';this.quick=null;this.sig='';const $=id=>document.getElementById(id);
    this.bar=$('abBar');this.slotsEl=$('abSlots');this.setEl=$('abSet');this.chargeEl=$('abCharge');this.ring=$('abRing');this.radial=$('abRadial');this.rc=this.ring.getContext('2d');this.qc=this.radial.getContext('2d');
    this.slotsEl.innerHTML=Array.from({length:10},(_,i)=>`<div class="ab" data-i="${i}"><img alt=""><i></i><b>${(i+1)%10}</b><small></small></div>`).join('');
    this.cells=[...this.slotsEl.children];for(const el of this.cells)el.onclick=()=>{this.M.selectSlot(+el.dataset.i);this.g.canvas.focus();};
    this.ring.addEventListener('mousedown',e=>{e.preventDefault();if(this.collapsed){this.toggleCollapse();this.g.canvas.focus();return;}const r=this.ring.getBoundingClientRect(),i=ringSlotAt(100,100,86,e.clientX-r.left,e.clientY-r.top,30);if(i>=0)this.M.selectSlot(i);this.g.canvas.focus();});
    this.ring.addEventListener('contextmenu',e=>e.preventDefault());this.resize();addEventListener('resize',()=>this.resize());this.setMode('ambos');}
  toggleCollapse(){this.collapsed=!this.collapsed;this.ring.classList.toggle('mini',this.collapsed);this.resize();}
  resize(){const d=Math.min(devicePixelRatio||1,2);this.dpr=d;this.ring.width=(this.collapsed?100:200)*d;this.ring.height=(this.collapsed?112:214)*d;this.radial.width=innerWidth*d;this.radial.height=innerHeight*d;}
  setMode(m){this.mode=m;this.bar.style.display=m!=='circular'?'block':'none';this.ring.style.display=m!=='linear'?'block':'none';}
  openQuick(){if(this.quick)return;this.quick={hover:this.M.sel};this.radial.style.display='block';}
  closeQuick(apply){if(!this.quick)return;if(apply&&this.quick.hover>=0)this.M.selectSlot(this.quick.hover);this.quick=null;this.radial.style.display='none';}
  update(dt,t){const M=this.M,slots=M.set.slots,sig=M.setIdx+':'+slots.join(',')+':'+M.specialId;
    if(sig!==this.sig){this.sig=sig;this.setEl.textContent=`${M.set.nome} · conjunto ${M.setIdx+1}/${M.sets.length} · ${M.sets.length>10?'Alt+1–0 · Alt+Shift+1–'+(M.sets.length-10):'Alt+1–'+M.sets.length}${M.specialId&&ABILITY_DEFS[M.specialId]?' · R: '+ABILITY_DEFS[M.specialId].nome:''}`;
      this.cells.forEach((el,i)=>{const id=slots[i],img=el.firstChild;if(id){img.src=iconURL(id);img.style.display='block';el.title=`${ABILITY_DEFS[id].nome} — ${ACTIVATIONS[ABILITY_DEFS[id].ativacao].label}`;el.style.setProperty('--cat',ABILITY_CATEGORIES[ABILITY_DEFS[id].categoria].color);}else{img.style.display='none';el.title='Espaço vazio';el.style.setProperty('--cat','transparent');}});}
    if(this.mode!=='circular')this.cells.forEach((el,i)=>{const I=M.slotInfo(slots[i]),h=I?(I.cdFrac*100).toFixed(0)+'%':'0%';if(el._h!==h){el.children[1].style.height=h;el._h=h;}
      el.classList.toggle('sel',i===M.sel);el.classList.toggle('on',!!(I&&I.active));el.classList.toggle('no',!!(I&&I.noEnergy&&!I.active));el.classList.toggle('off',!!(I&&!I.available&&!I.noEnergy));
      const txt=I?(I.cd>0.05?I.cd.toFixed(1):I.cost?String(I.cost):''):'';if(el._t!==txt){el.children[3].textContent=txt;el._t=txt;}});
    const run=M.runs.find(r=>r.phase==='carregamento'),cw=run?(run.charge*100).toFixed(0)+'%':'0%';if(cw!==this._cw){this.chargeEl.style.width=cw;this.chargeEl.parentNode.style.opacity=run?1:0;this._cw=cw;}
    if(this.mode!=='linear'){const c=this.rc,d=this.dpr;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.ring.width,this.ring.height);c.setTransform(d,0,0,d,0,0);if(this.collapsed)drawRuneRing(c,M,50,50,40,t,{mini:true});else drawRuneRing(c,M,100,100,86,t);}
    if(this.quick){const c=this.qc,d=this.dpr,W=innerWidth,H=innerHeight,R=Math.min(190,H*0.3),ms=this.g.input.mouse,h=ringSlotAt(W/2,H/2,R,ms.x,ms.y,R*0.45);if(h>=0)this.quick.hover=h;
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.radial.width,this.radial.height);c.setTransform(d,0,0,d,0,0);c.fillStyle='rgba(8,6,12,.35)';c.fillRect(0,0,W,H);drawRuneRing(c,M,W/2,H/2,R,t,{hover:this.quick.hover,big:true});
      c.fillStyle='rgba(239,237,245,.75)';c.font='12px "Segoe UI",system-ui,sans-serif';c.textAlign='center';c.fillText('Mova o mouse até um setor e solte a tecla para selecionar · números também funcionam',W/2,H/2+R+34);}}
}
// 8D.10 Catálogo provisório (Tab): consulta, equipar/desequipar, escolha de espaço e de conjunto. Base para o Grimório (Wanda) e o Arquivo Psíquico (Jean)
class AbilityCatalog{
  constructor(game){this.g=game;this.M=game.abilities;this.el=document.getElementById('catalog');this.sel='projetil';this.set=0;this.slot=null;this.tab='hab';
    this.el.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=b.dataset.v,M=this.M;
      if(a==='tab'){this.tab=v;if(v==='dk')this._dkAnim='opening';}else if(a==='ab')this.sel=v;else if(a==='set')this.set=+v,this.slot=null;else if(a==='close')return this.g.toggleCatalog(false);
      else if(a==='slot'){const i=+v;if(this.swapArmed&&this.slot!=null&&this.slot!==i){M.swap(this.set,this.slot,i);this.swapArmed=false;}this.slot=i;}
      else if(a==='equip'&&this.slot!=null){M.equip(this.set,this.slot,this.sel);}
      else if(a==='unequip'&&this.slot!=null){M.unequip(this.set,this.slot);}
      else if(a==='swap'&&this.slot!=null){this.swapArmed=!this.swapArmed;}
      else if(a==='use'){M.selectSet(this.set);if(this.slot!=null)M.selectSlot(this.slot);}
      else if(a==='special'){M.specialId=this.sel;this.g.save();}
      else if(a==='dk'){if(dkCatalogAct(this,v))return;}
      this.render();});}
  open(){this.set=this.M.setIdx;this.slot=this.M.sel;this.swapArmed=false;const id=this.M.selectedId();if(id)this.sel=id;if(this.M.available&&!this.M.available.has(this.sel))this.sel=[...this.M.available][0];this.render();this.el.classList.remove('hidden');}
  close(){this.el.classList.add('hidden');}
  render(){const M=this.M,D=ABILITY_DEFS[this.sel],S=M.st.get(this.sel),fmt=(v,u='')=>v?`${v}${u}`:'—',set=M.sets[this.set];
    const tabs=`<div class="cat-tabs"><button class="btn sm${this.tab==='hab'?' on':''}" data-act="tab" data-v="hab">Habilidades</button><button class="btn sm${this.tab==='info'?' on':''}" data-act="tab" data-v="info">Informações</button>${M.dk?`<button class="btn sm${this.tab==='dk'?' on':''}" data-act="tab" data-v="dk" style="border-color:#8a1a2e;color:#ff8a9a">Darkhold</button>`:''}<span style="flex:1"></span><button class="btn sm" data-act="close">Fechar (Tab)</button></div>`;
    if(this.tab==='dk'){this.el.firstElementChild.innerHTML=renderDarkholdBook(this,tabs);return;}
    if(this.tab==='info'){const rows=this.g.hud.infoRows();this.el.firstElementChild.innerHTML=`<h2>Informações</h2>${tabs}<div class="kv" style="max-width:420px">${rows.map(([k,v])=>`<b>${k}</b><span>${v}</span>`).join('')}</div>`;return;}
    const list=Object.entries(ABILITY_CATEGORIES).map(([ck,C])=>{const items=Object.values(ABILITY_DEFS).filter(d=>d.categoria===ck&&!d.oculta&&(!M.available||M.available.has(d.id)));return`<div class="cat-group"><div class="cat-h" style="color:${C.color}">${C.label}</div>${items.length?items.map(d=>`<button class="cat-item${d.id===this.sel?' on':''}" data-act="ab" data-v="${d.id}"><img src="${iconURL(d.id)}" alt=""><span>${d.nome}</span></button>`).join(''):'<div class="cat-empty">Nenhuma habilidade ainda</div>'}</div>`;}).join('');
    const ctrl=D.ctrlTxt||{toque:'Botão direito',segurar:'Segurar o botão direito',carregamento:'Segurar o botão direito e soltar',liberacao:'Soltar o botão direito',alternancia:'Botão direito liga/desliga',canalizacao:'Segurar o botão direito (mira pelo mouse)',selecaoArea:'Botão direito abre a área · esquerdo confirma · direito cancela',selecaoAlvo:'Botão direito abre · esquerdo confirma o alvo'}[D.ativacao]||'—';
    const sc=D.escala?Object.entries(D.escala).map(([k,[a,b]])=>`${k} ${+a.toFixed(1)}→${+b.toFixed(1)}`).join(' · '):'';
    const rows=[['Categoria',`${ABILITY_CATEGORIES[D.categoria].label} · ${D.sub}`],['Forma de ativação',ACTIVATIONS[D.ativacao].label],['Controles',ctrl+' (após selecionar com 1–0)'],['Alvo',TARGET_MODES[D.alvo]],
      ['Consumo de energia',D.consumoTxt?D.consumoTxt:D.escala&&D.escala.custo?`${D.escala.custo[0]}–${D.escala.custo[1]} (proporcional à carga)`:`${D.custo||0}${D.custoPorSeg?` + ${D.custoPorSeg}/s`:''}`],['Recarga',D.escala&&D.escala.recarga?`${D.escala.recarga[0]}–${D.escala.recarga[1]} s`:fmt(D.recarga,' s')],
      ['Preparo',fmt(D.preparo,' s')],['Alcance',D.escala&&D.escala.alcance?`${D.escala.alcance[0]}–${D.escala.alcance[1]} px`:fmt(D.alcance,' px')],['Duração',D.ativacao==='alternancia'||D.ativacao==='canalizacao'?'enquanto mantida':fmt(D.duracao,' s')],
      ['Área',D.escala&&D.escala.area?`até ${D.escala.area[1]} px`:fmt(D.area,' px')],['Intensidade',D.intensTxt?D.intensTxt:D.intensidade.fonte==='carga'?`pelo carregamento (${sc})`:D.intensidade.fonte==='dominio'?'pelo nível de domínio':'fixa'],
      ['Canais',D.canais.map(c=>ABILITY_CHANNELS[c]).join(', ')],['Simultânea com',D.compat.map(i=>ABILITY_DEFS[i]?ABILITY_DEFS[i].nome:i).join(', ')||'—'],['Interrompida por',D.cancelaEm.join(', ')],['Interações',D.ambiente],['Evolução',D.evolucao||'A experiência de uso eleva o nível de domínio'],
      ['Efeitos',`${D.vfx} · som: ${D.sfx}`],['Origem',D.origem.tipo?`${D.origem.tipo} — ${D.origem.ref}`:D.origem.canonico?D.origem.ref:`Não canônica — ${D.origem.ref}`]];
    const lvl=`Nível ${S.level}/${D.dominio.max}${D.dominio.max===7?' · '+DOMINIO_NIVEIS[S.level-1]:''} · ${Math.floor(S.xp)}/${S.level*100} de experiência · usos ${S.uses}`;
    const slots=set.slots.map((id,i)=>`<button class="cat-slot${i===this.slot?' on':''}${this.swapArmed&&i===this.slot?' arm':''}" data-act="slot" data-v="${i}" title="${id?ABILITY_DEFS[id].nome:'Espaço vazio'}">${id?`<img src="${iconURL(id)}" alt="">`:''}<b>${(i+1)%10}</b></button>`).join('');
    const U=M.o.def.ui||{};this.el.firstElementChild.innerHTML=`<h2>${U.catalogoDe||'Catálogo de habilidades'} <small class="sub">${U.catalogoSub||'provisório · aparência definitiva em etapa futura · habilidades experimentais'}</small></h2>${tabs}
      <div class="cat-body"><div class="cat-list">${list}</div><div class="cat-det"><div class="cat-top"><img src="${iconURL(D.id)}" alt=""><div><h3>${D.nome}${D.nomeEn?` <small style="opacity:.6;font-weight:400">· ${D.nomeEn}</small>`:''}</h3><div class="sub" style="margin:2px 0 0">${D.desc}</div><div class="cat-lvl">${lvl}<i style="width:${S.level>=D.dominio.max?100:Math.min(100,S.xp/(S.level*100)*100)}%"></i></div></div></div>
        <div class="kv">${rows.map(([k,v])=>`<b>${k}</b><span>${v}</span>`).join('')}</div></div></div>
      <div class="cat-eq"><div class="row" style="margin:0;gap:6px">${M.sets.map((s,i)=>`<button class="btn sm${i===this.set?' on':''}" data-act="set" data-v="${i}">${s.nome}${i===M.setIdx?' ●':''}</button>`).join('')}</div>
        <div class="cat-slots">${slots}</div>
        <div class="row" style="margin:6px 0 0;gap:6px"><button class="btn sm primary" data-act="equip">Equipar “${D.nome}” no espaço ${this.slot==null?'—':(this.slot+1)%10}</button><button class="btn sm" data-act="unequip">Esvaziar espaço</button><button class="btn sm${this.swapArmed?' on':''}" data-act="swap">${this.swapArmed?'Clique no espaço de destino…':'Trocar de posição'}</button><button class="btn sm" data-act="use">Usar este conjunto</button><button class="btn sm${M.specialId===D.id?' on':''}" data-act="special">${M.specialId===D.id?'Especial (R) ✓':'Definir como especial (R)'}</button></div>
        <div class="note" style="margin-top:6px">Especial (tecla R): ${M.specialId&&ABILITY_DEFS[M.specialId]?ABILITY_DEFS[M.specialId].nome:'nenhuma'}. Conjuntos vazios aguardam habilidades das próximas etapas. Q telecinese · B precisão · X barreira · G voo · Z percepção mágica · T Hex · V Darkhold · C projeção astral.</div></div>`;}
}
function abilityDebugText(g){const M=g.abilities,cs=g.combat,nm=id=>id?ABILITY_DEFS[id].nome:'—';
  const runs=M.runs.map(r=>`${r.def.nome} (${PHASES[r.phase]}${r.phase==='carregamento'?` ${(r.charge*100).toFixed(0)}%`:''}, ${r.age.toFixed(1)} s, intensidade ${r.intensity.toFixed(2)})`).join('\n  ')||'—';
  const cds=[...M.st].filter(([,s])=>s.cd>0).map(([id,s])=>`${ABILITY_DEFS[id].nome} ${s.cd.toFixed(1)} s`).concat(Object.entries(M.groups).filter(([,v])=>v>0).map(([k,v])=>`grupo ${k} ${v.toFixed(2)} s`)).join(' · ')||'—';
  let tg='—';if(M.targeting){const T=M.targeting;if(T.mode==='area'){const p=M.targetPoint(),Q=Targeting.query(g,{type:'circle',x:p.x,y:p.y,r:M.areaOf(T.def)*M.power()},{exclude:[M.o],visible:true,origin:p,max:T.def.maxAlvos});tg=`área ${Math.round(M.areaOf(T.def)*M.power())} px em (${p.x|0}, ${p.y|0}) · ${Q.actors.length} atores · ${Q.bodies.length} objetos`;}else tg='alvo individual sob o cursor';}
  const mods=g.player.combat.attrs.mods.filter(m=>m.dur!==Infinity).map(m=>`${m.key} ${m.add>=0?'+':''}${m.add} (${(m.dur-m.t).toFixed(1)} s)`).join(', ')||'—';
  return`HABILIDADES\nConjunto: ${M.set.nome} (${M.setIdx+1}/5) · selecionada: ${(M.sel+1)%10} ${nm(M.selectedId())}\nEquipadas: ${M.set.slots.map((id,i)=>id?`${(i+1)%10} ${ABILITY_DEFS[id].nome.split(' ')[0]}`:null).filter(Boolean).join(' · ')||'—'}\n`+
    `Em execução:\n  ${runs}\nSeleção de alvo: ${tg}\nRecargas: ${cds}\nEfeitos ativos: barreiras ${cs.shields.length} · zonas ${cs.zones.length} · modificadores ${mods}\nEnergia consumida: ${M.spent.toFixed(0)}\n`+
    `Projéteis ${cs.projectiles.list.length} · partículas ${cs.fx.parts.length}\nDomínio: ${[...M.st].map(([id,s])=>`${ABILITY_DEFS[id].nome.split(' ')[0]} n${s.level}`).join(' · ')}\nÚltimo aviso: ${M.lastFail||'—'}\nCancelamentos e eventos:\n${M.notes.map(s=>' '+s).join('\n')||' —'}`;}

