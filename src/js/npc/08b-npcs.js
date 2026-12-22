/* ---------- 8B. NPCs, NAVEGAÇÃO, PERCEPÇÃO, EMOÇÕES E MEMÓRIA ---------- */
// 8B.1 Grade de navegação: células caminháveis (colisores estáticos) com custo maior no leito das ruas, menor nas faixas de pedestres
class NavGrid{
  constructor(world,cell=12){
    this.w=world;this.c=cell;this.nx=Math.ceil(world.width/cell);this.ny=Math.ceil(world.height/cell);const N=this.nx*this.ny;
    this.walk=new Uint8Array(N);this.cost=new Float32Array(N);this.g=new Float32Array(N);this.from=new Int32Array(N);this.seen=new Uint32Array(N);this.closed=new Uint32Array(N);this.run=0;this.dyn=new Uint8Array(N);
    const cw=[];for(const I of world.intersections){const{hr,vr}=I;if(I.y>vr.y)cw.push({x:I.x,y:I.y-26,w:I.w,h:24});if(I.y+I.h<vr.y+vr.h)cw.push({x:I.x,y:I.y+I.h+2,w:I.w,h:24});if(I.x>hr.x)cw.push({x:I.x-26,y:I.y,w:24,h:I.h});if(I.x+I.w<hr.x+hr.w)cw.push({x:I.x+I.w+2,y:I.y,w:24,h:I.h});}
    this.crosswalks=cw;const e=CONFIG.world.edge+8;
    for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){const x=i*cell+cell/2,y=j*cell+cell/2,k=j*this.nx+i;
      if(x<e||y<e||x>world.width-e||y>world.height-e||world.blocked(x,y,8)){this.walk[k]=0;continue;}this.walk[k]=1;
      const road=world.roads.some(r=>inRect(r,x,y));this.cost[k]=road?(cw.some(r=>inRect(r,x,y))?1:4.5):1;}
  }
  k(x,y){return clamp(Math.floor(y/this.c),0,this.ny-1)*this.nx+clamp(Math.floor(x/this.c),0,this.nx-1);}
  center(k){return{x:(k%this.nx)*this.c+this.c/2,y:Math.floor(k/this.nx)*this.c+this.c/2};}
  ok(k){return this.walk[k]&&!this.dyn[k];}
  nearest(x,y){const k0=this.k(x,y);if(this.ok(k0))return k0;const i0=k0%this.nx,j0=Math.floor(k0/this.nx);
    for(let r=1;r<12;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const i=i0+di,j=j0+dj;if(i<0||j<0||i>=this.nx||j>=this.ny)continue;const k=j*this.nx+i;if(this.ok(k))return k;}return -1;}
  los(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/(this.c*0.45));for(let s=1;s<n;s++){const t=s/n,k=this.k(lerp(x0,x1,t),lerp(y0,y1,t));if(!this.ok(k)||this.cost[k]>2)return false;}return true;}
  sightLine(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/this.c);for(let s=1;s<n;s++){const t=s/n;if(!this.walk[this.k(lerp(x0,x1,t),lerp(y0,y1,t))]){const p=this.center(this.k(lerp(x0,x1,t),lerp(y0,y1,t)));if(this.w.blocked(p.x,p.y,2))return false;}}return true;}
  markDynamic(bodies,around,r){this.dyn.fill(0);for(const b of bodies){if(b.carried||Math.hypot(b.x-around.x,b.y-around.y)>r)continue;const a=shapeAABB(b.shape);
    for(let y=a.y-6;y<=a.y+a.h+6;y+=this.c)for(let x=a.x-6;x<=a.x+a.w+6;x+=this.c)this.dyn[this.k(x,y)]=1;}}
  find(sx,sy,tx,ty){
    const s=this.nearest(sx,sy),t=this.nearest(tx,ty);if(s<0||t<0)return null;if(s===t)return[{x:tx,y:ty}];
    const run=++this.run,nx=this.nx,heap=[],g=this.g,tc=this.center(t),H=k=>{const p=this.center(k),dx=Math.abs(p.x-tc.x),dy=Math.abs(p.y-tc.y);return(Math.max(dx,dy)+0.414*Math.min(dx,dy))/this.c;};
    const push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
    const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
    g[s]=0;this.seen[s]=run;this.from[s]=-1;push(s,H(s));let it=0,found=false;
    const N=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
    while(heap.length&&it++<30000){const[,k]=pop();if(this.closed[k]===run)continue;this.closed[k]=run;if(k===t){found=true;break;}
      const i=k%nx,j=(k/nx)|0;for(const[di,dj,dc]of N){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=this.ny)continue;const kk=b*nx+a;if(!this.ok(kk)||this.closed[kk]===run)continue;
        if(di&&dj&&(!this.ok(j*nx+a)||!this.ok(b*nx+i)))continue;const ng=g[k]+dc*(this.cost[kk]+this.cost[k])*0.5;if(this.seen[kk]!==run||ng<g[kk]){this.seen[kk]=run;g[kk]=ng;this.from[kk]=k;push(kk,ng+H(kk));}}}
    if(!found)return null;const raw=[];for(let k=t;k!==-1;k=this.from[k])raw.push(this.center(k));raw.reverse();raw[raw.length-1]={x:tx,y:ty};
    const out=[];let cur={x:sx,y:sy},i=0;while(i<raw.length){let j=raw.length-1;while(j>i&&!this.los(cur.x,cur.y,raw[j].x,raw[j].y))j--;out.push(raw[j]);cur=raw[j];i=j+1;}
    return out;
  }
  randomWalkable(rng,rect){for(let a=0;a<60;a++){const x=rng.range(rect.x,rect.x+rect.w),y=rng.range(rect.y,rect.y+rect.h),k=this.k(x,y);if(this.walk[k]&&this.cost[k]<2)return{x,y};}return null;}
}
// 8B.2 Registro de acontecimentos percebidos pelos NPCs (impactos, destruição, medo, objetos em movimento)
class EventLog{
  constructor(){this.list=[];this.seq=0;}
  emit(o){const ev=Object.assign({id:++this.seq,t:performance.now()/1000,intensity:0.5,danger:0,interest:0.5},o);this.list.push(ev);if(this.list.length>60)this.list.shift();return ev;}
  recent(sec=8){const now=performance.now()/1000;return this.list.filter(e=>now-e.t<sec);}
}
const EMOTIONS={neutro:'Neutralidade',tranquilo:'Tranquilidade',curioso:'Curiosidade',alerta:'Alerta',medo:'Medo',panico:'Pânico',irritado:'Irritação'};
const NPC_CATEGORIES={
  civil:{label:'Civil',outfits:['casual','tee','skirtTee'],acc:[null,null,'glasses','bag'],speed:[78,92]},
  pedestre:{label:'Pedestre',outfits:['tee','casual','tee'],acc:[null,'cap','backpack'],speed:[88,100]},
  comerciante:{label:'Comerciante',outfits:['apron'],acc:[null,'glasses'],speed:[72,84]},
  trabalhador:{label:'Trabalhador',outfits:['vest'],acc:['helmet'],speed:[78,90]},
  policial:{label:'Policial',outfits:['police'],acc:['policeCap'],speed:[84,96],brave:true},
  seguranca:{label:'Segurança',outfits:['security'],acc:[null,'glassesDark'],speed:[80,90],brave:true},
  pesquisador:{label:'Pesquisador',outfits:['coat'],acc:['glasses'],speed:[72,84]},
  visitante:{label:'Visitante das ruínas',outfits:['tee','casual'],acc:['hat','backpack','cap'],speed:[78,92]},
};
const FIRST_NAMES=['Ana','Bruno','Carla','Diego','Elisa','Fábio','Gabriela','Heitor','Isabela','João','Karina','Lucas','Marina','Nicolas','Olívia','Paulo','Quésia','Rafael','Sofia','Tiago','Úrsula','Vítor','Yasmin','Zeca','Beatriz','Caio','Débora','Eduardo','Flávia','Gustavo','Helena','Igor','Júlia','Leonardo','Mirela','Otávio','Priscila','Renata','Sérgio','Talita'];
const LAST_NAMES=['Silva','Souza','Oliveira','Costa','Pereira','Almeida','Ferreira','Ribeiro','Carvalho','Gomes','Martins','Rocha','Barbosa','Moreira','Teixeira','Lima','Araújo','Cardoso','Nunes','Freitas'];
const INVENTORY={civil:['celular','carteira','chaves'],pedestre:['celular','fones de ouvido','garrafa de água'],comerciante:['chaves da loja','bloco de pedidos','troco'],trabalhador:['luvas','rádio','trena'],
  policial:['rádio','distintivo','bloco de ocorrências'],seguranca:['rádio','lanterna','crachá'],pesquisador:['caderno de anotações','lupa','câmera'],visitante:['câmera','mapa turístico','garrafa de água']};
const DIALOG={
  base:{neutro:['Olá.','Pois não?','Tudo certo por aqui.'],tranquilo:['Que dia agradável, não?','Gosto de passear por essa parte da cidade.','Você viu o café novo no centro?'],
    curioso:['Ouviu aquele barulho? Parecia vir dali.','Aconteceu alguma coisa por aqui?','Estranho... alguém viu o que foi aquilo?'],
    alerta:['Tem algo estranho acontecendo.','Melhor ficar atento por aqui.','Não gostei daquele barulho.'],
    medo:['Fique longe! Isso não é seguro!','Eu vou sair daqui agora mesmo.','Por favor, não chegue perto.'],
    panico:['Socorro! Alguém chame a polícia!','Corre! Sai daqui!','Isso vai desabar!'],
    irritado:['Ei, olha por onde anda!','Pare de mexer nas coisas, por favor.','Você não tem nada melhor para fazer?']},
  policial:{neutro:['Circulando, por favor.','Tudo tranquilo nesta área.'],tranquilo:['Bom patrulhar com a cidade calma.'],alerta:['Mantenha distância, estou verificando a ocorrência.'],curioso:['Vou dar uma olhada no que aconteceu.']},
  seguranca:{neutro:['Área monitorada. Posso ajudar?'],tranquilo:['Por aqui está tudo sob controle.'],alerta:['Afaste-se, por favor. Estou de olho.']},
  trabalhador:{neutro:['Cuidado com os caminhões e as empilhadeiras.','Hoje o turno está puxado.'],tranquilo:['Quase hora do almoço.']},
  comerciante:{neutro:['Bem-vindo! Hoje tem promoção.','Precisa de alguma coisa?'],tranquilo:['O movimento está bom hoje.']},
  pesquisador:{neutro:['Essas inscrições não pertencem a nenhum idioma conhecido.','A plataforma é perfeitamente circular... intrigante.'],curioso:['Os símbolos parecem reagir à luz. Ou é impressão minha?']},
  visitante:{neutro:['Dizem que este lugar guarda segredos antigos.','Vim só tirar umas fotos das ruínas.'],tranquilo:['Que lugar bonito e misterioso.']},
};
// 8B.3 Máquina de estados comportamentais reutilizável. Novos comportamentos entram como novas chaves.
const NPC_STATES={
  idle:{label:'Repouso',enter(n,d){n.ai.timer=d.dur??n.rng.range(1.5,4);n.ai.lookT=0;},update(n,dt){const A=n.ai;A.timer-=dt;A.lookT-=dt;if(A.lookT<=0){A.lookT=n.rng.range(1,3);A.aim=n.chestYaw+n.rng.range(-1,1);}if(A.timer<=0)n.brain.next();}},
  travel:{label:'Caminhando',enter(n,d){n.ai.dest={x:d.x,y:d.y};n.ai.run=!!d.run;n.ai.then=d.then||null;n.ai.path=null;n.brain.requestPath(d.x,d.y);},
    update(n,dt){const A=n.ai;if(!A.path){A.waitPath=(A.waitPath||0)+dt;if(A.waitPath>4){A.waitPath=0;n.brain.next();}return;}
      if(n.brain.follow(dt)){const th=A.then;A.path=null;if(th)n.brain.set(th.state,th.data||{});else n.brain.set('idle',{});}}},
  stay:{label:'Aguardando',enter(n,d){n.ai.timer=d.dur??6;n.ai.face=d.face;n.ai.act=d.label||'Aguardando';},update(n,dt){const A=n.ai;A.timer-=dt;if(A.face!=null)A.aim=typeof A.face==='number'?A.face:Math.atan2(A.face.y-n.y,A.face.x-n.x);
    if(n.rng.chance(dt*0.3))A.aim+=n.rng.range(-0.6,0.6);if(A.timer<=0)n.brain.next();}},
  sit:{label:'Sentado',enter(n,d){n.sitOn(d.bench);n.ai.timer=d.dur??n.rng.range(8,16);n.emotion.calm=Math.min(1,n.emotion.calm+0.2);},update(n,dt){n.ai.timer-=dt;n.ai.aim=Math.PI/2+Math.sin(n.time*0.3+n.id)*0.5;if(n.ai.timer<=0){n.standUp();n.brain.next();}},exit(n){if(n.seat)n.standUp();}},
  talk:{label:'Conversando',enter(n,d){n.ai.partner=d.partner;n.ai.timer=d.dur??n.rng.range(6,11);n.ai.sayT=d.first?0.3:1.6;},update(n,dt){const A=n.ai,p=A.partner;
    if(!p||p.brain.stateName!=='talk'||p.ai.partner!==n){n.brain.next();return;}A.aim=Math.atan2(p.y-n.y,p.x-n.x);A.timer-=dt;A.sayT-=dt;
    if(A.sayT<=0){A.sayT=n.rng.range(2.6,3.6);n.say(n.rng.pick(['Pois é...','E a família, tudo bem?','Viu o jogo ontem?','O mercado aumentou tudo de novo.','Preciso ir ao banco mais tarde.','Dizem que vão reformar a praça.','Haha, verdade!']),2.2);}
    if(A.timer<=0){n.relate(p,0.15);n.brain.next();}},exit(n){n.ai.partner=null;}},
  observe:{label:'Observando',enter(n,d){n.ai.ev=d.ev;n.ai.timer=d.dur??n.rng.range(2,4);if(n.rng.chance(0.5))n.say(n.line('curioso'),2);},update(n,dt){const A=n.ai;A.aim=Math.atan2(A.ev.y-n.y,A.ev.x-n.x);A.timer-=dt;
    if(A.timer<=0){if(n.emotion.curiosity>0.45&&n.emotion.stress<0.5&&(n.traits.bravery>0.35||n.cat.brave))n.brain.set('investigate',{ev:A.ev});else n.brain.set('recover',{});}}},
  investigate:{label:'Investigando',enter(n,d){const ev=d.ev,a=Math.atan2(n.y-ev.y,n.x-ev.x);n.ai.ev=ev;n.brain.set('travel',{x:ev.x+Math.cos(a)*34,y:ev.y+Math.sin(a)*34,then:{state:'stay',data:{dur:3,face:{x:ev.x,y:ev.y},label:'Examinando'}}});}},
  flee:{label:'Fugindo',enter(n,d){const ev=d.ev,sp=n.game.npcs.shelterFrom(n,ev);n.ai.ev=ev;n.ai.upper='alarm';n.say(n.line(n.emotion.stress>0.85?'panico':'medo'),2.4);
    n.game.npcs.log.emit({type:'medo',x:n.x,y:n.y,intensity:0.45,danger:0.3,interest:0.3,text:`${n.name} demonstrou medo`,by:n});
    n.brain.set('travel',{x:sp.x,y:sp.y,run:true,then:{state:'shelter',data:{}}});}},
  shelter:{label:'Em local seguro',enter(n){n.ai.timer=n.rng.range(4,7);n.ai.upper=null;},update(n,dt){n.ai.timer-=dt;if(n.rng.chance(dt))n.ai.aim=n.chestYaw+n.rng.range(-1.2,1.2);if(n.ai.timer<=0&&n.emotion.stress<0.4)n.brain.set('recover',{});}},
  recover:{label:'Retomando atividades',enter(n){n.ai.timer=n.rng.range(1.2,2.4);n.ai.upper=null;if(n.emotion.stress>0.2&&n.rng.chance(0.5))n.say(n.rng.pick(['Ufa...','Acho que já passou.','Que susto.']),1.8);},update(n,dt){n.ai.timer-=dt;if(n.ai.timer<=0)n.brain.resume();}},
  patrol:{label:'Patrulhando',enter(n,d){const R=n.route;if(!R){n.brain.set('idle',{});return;}n.ai.ri=((n.ai.ri??-1)+1)%R.length;const p=R[n.ai.ri];n.brain.set('travel',{x:p.x,y:p.y,then:{state:'stay',data:{dur:n.rng.range(1,2.5),label:'Patrulhando'}}});}},
};
const NPC_NEAR=[];
class Brain{
  constructor(n){this.n=n;this.stateName='idle';this.def=NPC_STATES.idle;this.resumeTo=null;this.pathReq=null;this.stuckT=0;this.lastPos={x:n.x,y:n.y};this.fails=0;}
  set(name,data={}){const n=this.n;if(this.def.exit)this.def.exit(n);if(['flee','observe','investigate'].includes(name)&&!['flee','observe','investigate','shelter','recover','travel','stay'].includes(this.stateName))this.resumeTo=this.stateName;
    this.stateName=name;this.def=NPC_STATES[name];n.ai.state=name;if(this.def.enter)this.def.enter(n,data);}
  next(){const n=this.n;n.ai.activity=null;n.routine(n);}
  resume(){this.resumeTo=null;this.next();}
  requestPath(x,y){this.n.ai.path=null;this.n.game.npcs.queuePath(this.n,x,y);}
  follow(dt){const n=this.n,A=n.ai,P=A.path;if(!P||!P.length)return true;const wp=P[0],d=Math.hypot(wp.x-n.x,wp.y-n.y);
    if(d<(P.length>1?10:6)){P.shift();if(!P.length)return true;}
    const moved=Math.hypot(n.x-this.lastPos.x,n.y-this.lastPos.y);this.stuckT=moved<0.8*dt*30?this.stuckT+dt:Math.max(0,this.stuckT-dt*2);this.lastPos={x:n.x,y:n.y};
    if(this.stuckT>1.3){this.stuckT=0;this.fails++;if(this.fails>2){this.fails=0;A.path=null;this.set('idle',{dur:1});return false;}n.game.npcs.queuePath(n,A.dest.x,A.dest.y,true);}
    return false;}
  update(dt){const def=this.def;if(def.update)def.update(this.n,dt);}
  // Intenção de movimento (mesma interface do controlador do jogador): caminho + separação + desvio de objetos
  intent(n){const A=n.ai;let mx=0,my=0;
    if(this.stateName==='travel'&&A.path&&A.path.length){const wp=A.path[0];mx=wp.x-n.x;my=wp.y-n.y;const l=Math.hypot(mx,my)||1;mx/=l;my/=l;
      let sx=0,sy=0;for(const o of n.game.npcs.near(n,26)){const dx=n.x-o.x,dy=n.y-o.y,d2=dx*dx+dy*dy+1;sx+=dx/d2*60;sy+=dy/d2*60;}
      const pl=n.game.player,pdx=n.x-pl.x,pdy=n.y-pl.y,pd2=pdx*pdx+pdy*pdy+1;if(pd2<26*26){sx+=pdx/pd2*90;sy+=pdy/pd2*90;}
      for(const b of n.game.physics.nearList(n.x,n.y,36,NPC_NEAR)){if(b.carried)continue;const dx=b.x-n.x,dy=b.y-n.y,d=Math.hypot(dx,dy),ahead=(dx*mx+dy*my);if(d>34||ahead<0)continue;const rad=(b.r||Math.max(b.hw,b.hd))+9,lat=dx*-my+dy*mx;if(Math.abs(lat)<rad){const s=lat>0?-1:1;sx+=-my*s*1.2*(1-d/34);sy+=mx*s*1.2*(1-d/34);}}
      mx+=sx;my+=sy;const l2=Math.hypot(mx,my)||1;mx/=l2;my/=l2;A.aim=Math.atan2(my,mx);}
    const lookAt=A.lookAtPlayer&&this.stateName!=='travel'?Math.atan2(n.game.player.y-n.y,n.game.player.x-n.x):null;
    return{mx,my,run:!!A.run&&this.stateName==='travel',aim:lookAt??A.aim??n.chestYaw};}
}
let NPC_SEQ=0;
// na tela (com folga): estes atualizam a cada passo; os demais, em intervalos
const npcOnView=n=>{const g=n.game;if(g._vwT!==g.t||!g._vw){g._vwT=g.t;g._vw=g.camera.view();}const v=g._vw;return n.x>v.x-90&&n.x<v.x+v.w+90&&n.y>v.y-70&&n.y<v.y+v.h+110;};
class NPC extends Character{
  constructor(game,spec){
    super(spec.def,spec.x,spec.y);this.kind='npc';this.npc=true;this.game=game;this.npcId=++NPC_SEQ;this.isTest=!!spec.test;
    this.category=spec.category;this.cat=NPC_CATEGORIES[spec.category];this.name=spec.name;this.rng=new RNG(spec.seed);this.home={x:spec.x,y:spec.y};
    this.traits=spec.traits;this.perception=spec.perception;this.emotion={stress:0,curiosity:0,irritation:0,calm:this.rng.range(0.15,0.55)};this.memory=[];this.inventory=INVENTORY[spec.category].slice();
    this.relations=new Map();this.physical={health:100,fatigue:0,injured:false};this.post=spec.post||null;this.route=spec.route||null;this.shop=spec.shop||null;
    // Preparação para poderes futuros (dados apenas; nenhum efeito nesta etapa)
    this.resist={fisica:spec.resist??0.5,mental:this.traits.willpower,magica:0.1,psiquica:this.traits.willpower*0.8,cosmica:0};
    this.mind={willpower:this.traits.willpower,suggestibility:1-this.traits.willpower,thoughts:()=>this.thought(),memories:this.memory,emotion:this.emotion,identity:{name:this.name,role:this.cat.label}};
    this.status={controlled:null,hypnotized:false,illusion:null,asleep:false,paralyzed:false,possessed:null,suspended:false,transformed:null,powerSuppressed:false,identityAltered:false,realityAltered:false,telepathicLinks:[]};
    this.ai={state:'idle',path:null,aim:Math.PI/2,timer:0,activity:null};this.brain=new Brain(this);this.controller=this.brain;
    this.bubble=null;this.pending=[];this.seen=new Set();this.perceived={player:false,npcs:0,objects:0};this.thinkT=this.rng.range(0,0.3);this.lod=0;this.acc=0;this.greetT=0;this.bumpT=0;
    this.props={id:this.id,type:'npc',name:this.name,category:'NPC · '+this.cat.label,material:'organico',mass:Math.round(spec.mass),resistance:100,integrityMax:100,integrity:100,mobility:'movel',collision:true,position:{x:0,y:0,z:0},
      size:{w:14,d:14,h:34},rotation:0,temperature:36.5,state:'intacto',tk:'leve',destructible:false,transmutable:true,manipulable:true,pickable:false};
    this.radius=6.5;this.routine=ROUTINES[spec.category]||ROUTINES.civil;
  }
  get sortY(){return this.seat?this.seat.sortY+0.5:this.y;} set sortY(v){}
  get bounds(){return this.boundsAt(1);} set bounds(v){}
  get collider(){return{type:'circle',x:this.x,y:this.y,r:this.radius};} set collider(v){}
  get inspect(){return{k:`NPC · ${this.cat.label}`,t:this.name,d:this.describe()};} set inspect(v){}
  get emotionKey(){const e=this.emotion;return e.stress>0.85?'panico':e.stress>0.6?'medo':e.irritation>0.5?'irritado':e.stress>0.3?'alerta':e.curiosity>0.4?'curioso':e.calm>0.5?'tranquilo':'neutro';}
  describe(){return`${EMOTIONS[this.emotionKey]} · ${(NPC_STATES[this.brain.stateName]||{}).label||this.brain.stateName}${this.ai.act&&this.brain.stateName==='stay'?` (${this.ai.act.toLowerCase()})`:''}.`;}
  thought(){const m=this.memory[this.memory.length-1];return m?`Ainda pensando: ${m.text.toLowerCase()}.`:'Pensando na rotina do dia.';}
  line(key){const pool=(DIALOG[this.category]&&DIALOG[this.category][key])||DIALOG.base[key]||DIALOG.base.neutro;return this.rng.pick(pool);}
  say(text,dur=2.5){this.bubble={text,until:this.game.t+dur};}
  remember(type,text,ev,intensity=0.5){const last=this.memory[this.memory.length-1];if(last&&last.text===text&&this.game.t-last.t<6){last.t=this.game.t;last.intensity=Math.max(last.intensity,intensity);return;}if(this.memory.some(m=>m.text===text&&this.game.t-m.t<6))return;this.memory.push({type,text,t:this.game.t,x:ev?ev.x:this.x,y:ev?ev.y:this.y,intensity,by:ev&&ev.by===this.game.player?'jogador':null});if(this.memory.length>10)this.memory.shift();}
  relate(o,d){const r=this.relations.get(o.npcId)||{type:'conhecido',affinity:0};r.affinity=clamp(r.affinity+d,-1,1);if(r.affinity>0.3)r.type='amigo';this.relations.set(o.npcId,r);}
  sitOn(b){this.seat=b;b.occupant=this;this.x=this.px=b.x+(b.seatOff||0);this.y=this.py=b.fp.y+3.5;this.vx=this.vy=0;this.hipYaw=this.chestYaw=this.headYaw=Math.PI/2;this.anim.setBase('sit');}
  standUp(){const b=this.seat;if(!b)return;b.occupant=null;this.seat=null;const p=this.game.world.findFree(this.x,b.fp.y+b.fp.h+9,this.radius+1);this.x=this.px=p.x;this.y=this.py=p.y;}
  talkTo(){const pl=this.game.player,key=this.emotionKey;this.ai.lookAtPlayer=4;let txt;
    const recent=this.memory.slice().reverse().find(m=>this.game.t-m.t<40);
    if(recent&&recent.by==='jogador'&&(key==='alerta'||key==='medo'||key==='irritado'))txt=recent.type==='destruicao'?'Foi você que quebrou aquilo? Tome cuidado!':'Eu vi o que você fez agora há pouco.';
    else if(recent&&this.rng.chance(0.5)&&(key==='curioso'||key==='alerta'))txt=`Você viu? ${recent.text}.`;
    else txt=this.line(key);
    if(key==='medo'||key==='panico'){this.emotion.stress=Math.min(1,this.emotion.stress+0.05);}else this.emotion.calm=Math.min(1,this.emotion.calm+0.05);
    this.say(txt,3.2);return txt;}
  update(dt,world){
    const pl=this.game.player,d=Math.hypot(pl.x-this.x,pl.y-this.y);this.lod=d<700?0:d<1300?1:2;
    // intervalo por distância, em tempo (não em passos): fora da tela 40 Hz, longe 40 Hz, muito longe 20 Hz
    this.acc+=dt;const need=this.lod===2?0.0499:this.lod===1||!npcOnView(this)?0.0249:0;if(this.acc<need){this.px=this.x;this.py=this.y;return;}const h=Math.min(this.acc,1/30);this.acc=0;
    this.think(h);this.brain.update(h);
    if(this.ai.lookAtPlayer>0)this.ai.lookAtPlayer-=h;
    if(this.seat){this.px=this.x;this.py=this.y;this.time+=h;this.moveBlend=damp(this.moveBlend,0,10,h);this.runBlend=0;this.speed=0;const it=this.brain.intent(this);
      this.headYaw+=angDiff(this.headYaw,it.aim)*(1-Math.exp(-8*h));this.chestYaw=Math.PI/2;this.facing=this.chestYaw;this.state='sit';this.anim.setBase('sit');this.anim.update(h);return;}
    super.update(h,world);
    this.anim.layers.upper=(this.combat&&this.combat.upperAnim())||(this.ai.upper?{name:this.ai.upper}:this.brain.stateName==='talk'?{name:'talk'}:null);
  }
  // Percepção: jogador, NPCs próximos, objetos em movimento, impactos e destruição (distância, campo de visão, visibilidade e personalidade)
  think(dt){
    const e=this.emotion,T=this.traits,P=this.perception,g=this.game,nav=g.npcs.nav;
    e.stress=Math.max(0,e.stress-dt*(this.brain.stateName==='shelter'?0.09:0.045)*(1+T.bravery));e.curiosity=Math.max(0,e.curiosity-dt*0.07);e.irritation=Math.max(0,e.irritation-dt*0.035);e.calm=clamp(e.calm+dt*(e.stress>0.2?-0.05:this.seat||this.brain.stateName==='talk'?0.02:-0.004),0,1);
    this.thinkT-=dt;if(this.thinkT>0)return;this.thinkT=this.lod?0.6:this.rng.range(0.2,0.32);
    const pl=g.player,dx=pl.x-this.x,dy=pl.y-this.y,d=Math.hypot(dx,dy),fov=Math.abs(angDiff(this.headYaw,Math.atan2(dy,dx)))<P.fov/2;
    this.perceived.player=d<P.sight&&(fov||d<40)&&nav.sightLine(this.x,this.y,pl.x,pl.y);
    if(this.perceived.player&&d<42&&!['flee','shelter','talk'].includes(this.brain.stateName)){this.ai.lookAtPlayer=1.2;
      if(g.t>this.greetT&&e.stress<0.3&&e.irritation<0.4&&this.rng.chance(0.35)){this.greetT=g.t+25;this.say(this.rng.pick(['Olá!','Oi, tudo bem?','Com licença.','Bom te ver por aqui.']),1.8);}
      if(e.stress>0.55&&this.brain.stateName!=='flee'){const a=Math.atan2(-dy,-dx);this.brain.set('travel',{x:this.x+Math.cos(a)*60,y:this.y+Math.sin(a)*60,run:true,then:{state:'recover'}});}}
    this.perceived.npcs=g.npcs.near(this,P.sight*0.6).length;
    let objs=0;for(const b of g.physics.bodies){if(b.sleeping||b.carried)continue;const bd=Math.hypot(b.x-this.x,b.y-this.y);if(bd>P.sight)continue;const sp=Math.hypot(b.vx,b.vy)+Math.abs(b.vz);if(sp<70)continue;objs++;
      if(!this.seen.has('mov'+b.id)){this.seen.add('mov'+b.id);const k=clamp(b.mass*sp/9000,0,1);e.curiosity=Math.min(1,e.curiosity+0.3*T.curiosity);e.stress=Math.min(1,e.stress+k*0.25*(1-T.bravery*0.5));
        if(bd<P.sight*0.7)this.remember('objeto',`Um objeto (${b.name.toLowerCase()}) se moveu sozinho por perto`,{x:b.x,y:b.y},k);}}
    this.perceived.objects=objs;if(this.seen.size>80)this.seen.clear();
    for(const ev of g.npcs.log.recent(6)){if(this.seen.has(ev.id)||ev.by===this)continue;const ed=Math.hypot(ev.x-this.x,ev.y-this.y),heard=ed<P.hearing*ev.intensity,saw=ed<P.sight&&Math.abs(angDiff(this.headYaw,Math.atan2(ev.y-this.y,ev.x-this.x)))<P.fov/2&&nav.sightLine(this.x,this.y,ev.x,ev.y);
      this.seen.add(ev.id);if(!heard&&!saw)continue;this.pending.push({ev,at:g.t+this.rng.range(0.15,0.7)*(saw?0.6:1),fall:clamp(1-ed/(P.hearing*ev.intensity+1),0.15,1)});}
    for(let i=this.pending.length-1;i>=0;i--){const p=this.pending[i];if(g.t<p.at)continue;this.pending.splice(i,1);this.react(p.ev,p.fall);}
  }
  react(ev,fall){
    const e=this.emotion,T=this.traits,brave=this.cat.brave?0.5:0;
    e.stress=Math.min(1,e.stress+ev.danger*fall*(0.55+T.nervousness*0.9)*(1-T.bravery*0.5-brave));e.curiosity=Math.min(1,e.curiosity+ev.interest*fall*T.curiosity*1.3);
    if(ev.by===this.game.player&&ev.type==='destruicao')e.irritation=Math.min(1,e.irritation+0.2*fall);
    this.remember(ev.type,ev.text,ev,ev.danger*fall);
    const s=this.brain.stateName;if(s==='flee'||s==='shelter')return;
    if(e.stress>0.6&&!(this.cat.brave&&e.stress<0.9))this.brain.set('flee',{ev});
    else if(this.cat.brave&&ev.danger>0.2)this.brain.set('investigate',{ev});
    else if(e.stress>0.3||e.curiosity>0.35){if(s!=='observe'&&s!=='investigate')this.brain.set('observe',{ev});}
  }
}
// 8B.4 Rotinas por categoria: escolhem a próxima atividade conforme lugares de interesse (bancos, lojas, praças, postos, ruínas)
const ROUTINES={
  civil(n){const N=n.game.npcs,r=n.rng.next();if(r<0.22&&N.tryTalk(n))return;if(r<0.45){const b=N.freeBench(n);if(b){N.goSit(n,b);return;}}if(r<0.65){const s=n.rng.pick(N.spots.shops);N.goStay(n,s,n.rng.range(4,8),'Olhando a vitrine');return;}
    N.goStay(n,N.pickNear(n,N.spots.public,700),n.rng.range(2,6),'Passeando');},
  pedestre(n){const N=n.game.npcs,r=n.rng.next();if(r<0.12){const b=N.freeBench(n);if(b){N.goSit(n,b);return;}}if(r<0.25){N.goStay(n,n.rng.pick(N.spots.shops),n.rng.range(3,6),'Olhando a vitrine');return;}
    N.goStay(n,n.rng.pick(N.spots.sidewalk),n.rng.range(0.5,2),'Caminhando');},
  comerciante(n){const N=n.game.npcs;if(n.rng.chance(0.75)||!n.shop)N.goStay(n,n.shop||n.home,n.rng.range(10,18),'Atendendo na porta');else N.goStay(n,N.pickNear(n,N.spots.shops,400),n.rng.range(4,7),'Visitando o vizinho');},
  trabalhador(n){const N=n.game.npcs;N.goStay(n,N.pickNear(n,N.spots.work,420,n.home),n.rng.range(7,14),'Trabalhando');},
  policial(n){if(n.route)n.brain.set('patrol',{});else ROUTINES.civil(n);},
  seguranca(n){const N=n.game.npcs;if(n.rng.chance(0.65))N.goStay(n,n.post,n.rng.range(10,18),'Vigiando');else N.goStay(n,N.pickNear(n,N.spots.sidewalk,220,n.post),n.rng.range(2,4),'Ronda curta');},
  pesquisador(n){const N=n.game.npcs;N.goStay(n,n.rng.pick(N.spots.ruins),n.rng.range(8,16),'Estudando as inscrições');},
  visitante(n){const N=n.game.npcs;if(n.rng.chance(0.7))N.goStay(n,n.rng.pick(N.spots.ruins),n.rng.range(3,7),'Explorando as ruínas');else N.goStay(n,n.rng.pick(N.spots.park),n.rng.range(3,6),'Passeando no parque');},
};
// 8B.5 Sistema de NPCs: população, lugares, fila de caminhos (orçamento por quadro), multidão, eventos e diagnóstico
class NPCSystem{
  constructor(game){
    this.g=game;this.list=[];this.log=new EventLog();this.queue=[];this.rng=new RNG(777);this.debug=false;this.stats={paths:0,pathMs:0};
    const t0=performance.now();this.nav=new NavGrid(game.world);this.navMs=performance.now()-t0;
    this.buildSpots();this.hook();
  }
  buildSpots(){
    const W=this.g.world,r=this.rng,nav=this.nav,S={benches:[],shops:[],public:[],sidewalk:[],work:[],ruins:[],park:[],safe:[],posts:[]};
    for(const e of W.entities){if(e.kind==='bench'){S.benches.push(e);e.seatOff=0;}
      if(e.kind==='building'&&(e.style==='commercial'||e.style==='market'||e.style==='tower')&&!e.derelict){const p={x:e.x,y:e.fy+e.d+9,face:-Math.PI/2,b:e};const k=nav.nearest(p.x,p.y);if(k>=0){const c=nav.center(k);p.x=c.x;p.y=c.y;S.shops.push(p);S.safe.push(p);}}
      if(e.kind==='busStop')S.safe.push({x:e.x,y:e.y+10});}
    for(const b of W.blocks){const t=b.plan.t,I=b.inner,add=(arr,n,rect=I)=>{for(let i=0;i<n;i++){const p=nav.randomWalkable(r,rect);if(p)arr.push(p);}};
      if(['plaza','park','parkPond','downtown','towers'].includes(t))add(S.public,8);if(t==='park'||t==='parkPond')add(S.park,6);
      if(t==='industrial'||t==='factory')add(S.work,10);if(t==='magicRuins')add(S.ruins,10,{x:I.x+30,y:I.y+30,w:I.w-60,h:I.h-60});
      for(const side of[{x:b.x+4,y:b.y+4,w:b.w-8,h:SW-8},{x:b.x+4,y:b.y+b.h-SW+4,w:b.w-8,h:SW-8},{x:b.x+4,y:b.y+4,w:SW-8,h:b.h-8},{x:b.x+b.w-SW+4,y:b.y+4,w:SW-8,h:b.h-8}])add(S.sidewalk,1,side);}
    const towers=W.entities.filter(e=>e.kind==='building'&&e.style==='tower'),market=W.entities.find(e=>e.style==='market');
    for(const e of towers.concat(market?[market]:[])){const k=nav.nearest(e.x+30,e.fy+e.d+14);if(k>=0)S.posts.push(Object.assign(nav.center(k),{face:Math.PI/2}));}
    const gate=W.gates.find(g=>g.name.includes('industrial'));if(gate){const k=nav.nearest(gate.hx+60,gate.hy-14);if(k>=0)S.posts.push(nav.center(k));}
    this.routes=[[1,1],[2,1],[0,2]].map(([ri,ci])=>{const b=W.blocks.find(q=>q.row===ri&&q.col===ci);return[[b.x+13,b.y+13],[b.x+b.w-13,b.y+13],[b.x+b.w-13,b.y+b.h-13],[b.x+13,b.y+b.h-13]].map(([x,y])=>{const k=nav.nearest(x,y);return nav.center(k);});});
    this.spots=S;
  }
  hook(){const bus=this.g.bus,pl=()=>this.g.player;
    bus.on('impact',({body,v})=>{const k=body.mass*v;if(k<500)return;const near=Math.hypot(body.x-pl().x,body.y-pl().y)<160;this.log.emit({type:'impacto',x:body.x,y:body.y,intensity:clamp(k/9000,0.25,1),danger:clamp(k/30000,0.05,0.5),interest:0.6,text:`Algo pesado caiu (${body.name.toLowerCase()})`,by:near?pl():null});});
    bus.on('object:state',({e,state})=>{if(state!=='destruido'&&state!=='quebrado')return;const near=Math.hypot(e.x-pl().x,e.y-pl().y)<160,m=e.props.mass||5;
      this.log.emit({type:'destruicao',x:e.x,y:e.y,intensity:clamp(0.45+m/60,0.45,1),danger:clamp(0.25+m/120,0.25,0.9),interest:0.7,text:`${e.name} se despedaçou`,by:near?pl():null});});}
  spawnPopulation(){
    const plan=[['civil',8],['pedestre',6],['comerciante',4],['trabalhador',4],['policial',3],['seguranca',2],['pesquisador',2],['visitante',3]];let i=0;
    for(const[cat,n]of plan)for(let k=0;k<n;k++)this.spawn(cat,null,i++);
  }
  makeSpec(cat,pos,i,test){
    const r=new RNG(1000+i*97+(test?5000+this.list.length*13:0)),C=NPC_CATEGORIES[cat],S=this.spots,base=CHARACTER_DEFS.provisorio;
    const scale=r.range(0.9,1.08),build=r.range(0.88,1.15),body={};for(const[k,v]of Object.entries(base.body))body[k]=v*scale;body.shoulder*=build;body.hip*=build*r.range(0.9,1.1);body.headR=base.body.headR*r.range(0.95,1.05);
    const skin=r.pick(['#f1c7a8','#dba582','#c08a64','#9a6a4a','#6e4a34','#e8b896']),hairC=r.pick(['#2a1d1a','#3b2621','#5a3a2c','#8a5a3a','#c9a26a','#e0d0b0','#9a9a9a','#1a1a1a','#b04a2a']);
    const style=r.pick(C.outfits),O=OUTFIT_PRESETS[style](r),acc=r.pick(C.acc),hs=r.pick(['short','short','long','bun','ponytail','curly','bald']);
    const look={skin,skinShade:shade(skin,-.18),eyes:'#2a1d1a',brows:shade(hairC,-.1),hair:{style:hs,color:hairC,light:shade(hairC,.2)},outfit:O,accessory:acc,accColor:r.pick(['#c0392b','#2c5aa0','#2e7d6b','#e0b23a','#3a3a3a'])};
    const sp=r.range(...C.speed),def={id:'npc-'+i,name:'',body,look,posture:{stance:2.3*build,armOut:0.6,shoulderRaise:r.range(-0.4,0.3),idleSway:r.range(0.6,1.4),lean:r.range(0.6,1.2)},
      motion:Object.assign({},base.motion,{walkSpeed:sp,runSpeed:sp*2.05,accel:10,decel:12,turnHead:14,turnChest:8,turnHips:6}),forms:{base:{}},animations:{}};
    let p=pos;
    if(!p){const pool=cat==='comerciante'?S.shops:cat==='trabalhador'?S.work:cat==='seguranca'?S.posts:(cat==='pesquisador'||cat==='visitante')?S.ruins:cat==='policial'?this.routes[i%this.routes.length]:S.public.concat(S.sidewalk);p=r.pick(pool);}
    const traits={bravery:r.range(0.1,0.9),curiosity:r.range(0.2,1),sociability:r.range(0.2,1),nervousness:r.range(0.1,0.9),willpower:r.range(0.2,0.9)};
    if(C.brave){traits.bravery=r.range(0.7,1);traits.nervousness=r.range(0,0.3);}
    const perception={sight:r.range(150,240)*(cat==='policial'||cat==='seguranca'?1.2:1),fov:r.range(2.2,2.8),hearing:r.range(220,340)};
    return{def,category:cat,x:p.x,y:p.y,name:`${r.pick(FIRST_NAMES)} ${r.pick(LAST_NAMES)}`,seed:2000+i*31+(test?this.list.length*7:0),traits,perception,mass:r.range(55,92),test,
      shop:cat==='comerciante'?p:null,post:cat==='seguranca'?p:null,route:cat==='policial'?this.routes[i%this.routes.length]:null};
  }
  spawn(cat,pos,i,test){const sp=this.makeSpec(cat,pos,i??this.list.length,test),W=this.g.world,f=W.findFree(sp.x,sp.y,8);sp.x=f.x;sp.y=f.y;const n=new NPC(this.g,sp);
    n.combat=new Combatant(n,this.g,CIVIL_PROFILE);this.list.push(n);W.addDynamic(n);W.inspectables.push(n);n.brain.next();return n;}
  remove(n){for(const arr of[this.list,this.g.world.dynamic,this.g.world.inspectables]){const i=arr.indexOf(n);if(i>=0)arr.splice(i,1);}if(n.seat)n.standUp();}
  removeTests(){const t=this.list.filter(n=>n.isTest);t.forEach(n=>this.remove(n));return t.length;}
  restore(){for(const n of this.list){if(n.seat)n.standUp();n.emotion={stress:0,curiosity:0,irritation:0,calm:0.4};n.memory.length=0;n.mind.memories=n.memory;n.mind.emotion=n.emotion;n.pending.length=0;n.ai.upper=null;n.bubble=null;if(n.combat)n.combat.reset();
    const f=this.g.world.findFree(n.home.x,n.home.y,8);n.x=n.px=f.x;n.y=n.py=f.y;n.vx=n.vy=0;n.brain.resumeTo=null;n.brain.next();}return this.list.length;}
  near(n,r){const out=[];for(const o of this.list)if(o!==n&&Math.abs(o.x-n.x)<r&&Math.abs(o.y-n.y)<r&&Math.hypot(o.x-n.x,o.y-n.y)<r)out.push(o);return out;}
  queuePath(n,x,y,withDyn){if(!this.queue.some(q=>q.n===n))this.queue.push({n,x,y,withDyn});else{const q=this.queue.find(q=>q.n===n);Object.assign(q,{x,y,withDyn});}}
  processPaths(budget=3){const t0=performance.now();let done=0;while(this.queue.length&&done<budget&&performance.now()-t0<4){const q=this.queue.shift(),n=q.n;if(!this.list.includes(n)&&!(n.enemy&&!n.removeMe))continue;
    if(q.withDyn)this.nav.markDynamic(this.g.physics.bodies,n,160);const p=this.nav.find(n.x,n.y,q.x,q.y);if(q.withDyn)this.nav.dyn.fill(0);
    n.ai.path=p||[];if(!p)n.ai.path=[{x:n.x,y:n.y}];done++;this.stats.paths++;}this.stats.pathMs=performance.now()-t0;}
  pickNear(n,arr,maxD,from){const o=from||n,c=arr.filter(p=>p&&Math.hypot(p.x-o.x,p.y-o.y)<maxD);return(c.length?n.rng.pick(c):n.rng.pick(arr))||n.home;}
  goStay(n,p,dur,label){if(!p){n.brain.set('idle',{});return;}n.ai.activity=label;n.brain.set('travel',{x:p.x,y:p.y,then:{state:'stay',data:{dur,face:p.face,label}}});}
  freeBench(n){const c=this.spots.benches.filter(b=>!b.occupant&&!b._removed&&Math.hypot(b.x-n.x,b.y-n.y)<600);return c.length?n.rng.pick(c):null;}
  goSit(n,b){b.occupant=n;const k=this.nav.nearest(b.x,b.fp.y+b.fp.h+10),c=this.nav.center(k);n.ai.activity='Indo sentar';n.brain.set('travel',{x:c.x,y:c.y,then:{state:'sit',data:{bench:b}}});}
  tryTalk(n){if(n.traits.sociability<0.35)return false;const c=this.near(n,90).filter(o=>['idle','stay'].includes(o.brain.stateName)&&o.traits.sociability>0.3&&!o.seat&&o.emotion.stress<0.3);if(!c.length)return false;
    const o=n.rng.pick(c),a=Math.atan2(o.y-n.y,o.x-n.x),tx=o.x-Math.cos(a)*16,ty=o.y-Math.sin(a)*16;o.brain.set('talk',{partner:n,dur:10});n.brain.set('travel',{x:tx,y:ty,then:{state:'talk',data:{partner:o,dur:9,first:true}}});return true;}
  shelterFrom(n,ev){const c=this.spots.safe.filter(p=>Math.hypot(p.x-ev.x,p.y-ev.y)>260).sort((a,b)=>Math.hypot(a.x-n.x,a.y-n.y)-Math.hypot(b.x-n.x,b.y-n.y));
    if(c.length)return c[0];const a=Math.atan2(n.y-ev.y,n.x-ev.x);return{x:clamp(n.x+Math.cos(a)*260,40,this.g.world.width-40),y:clamp(n.y+Math.sin(a)*260,40,this.g.world.height-40)};}
  // Multidão: separação física entre NPCs e entre NPCs e o jogador (sem atravessar), esbarrões geram irritação
  crowd(){const L=this.list,pl=this.g.player;
    for(let i=0;i<L.length;i++){const a=L[i];if(a.seat)continue;
      for(let j=i+1;j<L.length;j++){const b=L[j];if(b.seat)continue;const dx=b.x-a.x,dy=b.y-a.y,m=a.radius+b.radius;if(Math.abs(dx)>m||Math.abs(dy)>m)continue;const d=Math.hypot(dx,dy)||0.01;if(d>=m)continue;const p=(m-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*p;a.y-=ny*p;b.x+=nx*p;b.y+=ny*p;}
      const dx=a.x-pl.x,dy=a.y-pl.y,m=a.radius+pl.radius,d=Math.hypot(dx,dy)||0.01;if(d<m){const p=m-d,nx=dx/d,ny=dy/d;a.x+=nx*p*0.85;a.y+=ny*p*0.85;pl.x-=nx*p*0.15;pl.y-=ny*p*0.15;
        if(pl.speed>60&&this.g.t>a.bumpT){a.bumpT=this.g.t+3;a.emotion.irritation=Math.min(1,a.emotion.irritation+0.3);a.remember('esbarrao','Alguém esbarrou em mim',null,0.3);a.say(a.line('irritado'),2);}}
      if(a._cbx===a.x&&a._cby===a.y&&(a._cbn=(a._cbn|0)+1)<24)continue;a._cbx=a.x;a._cby=a.y;a._cbn=0;/* parado: confere só de vez em quando */if(this.g.world.blocked(a.x,a.y,a.radius-1)){const f=this.g.world.findFree(a.x,a.y,a.radius);a.x=f.x;a.y=f.y;}}}
  simulateImpact(x,y){this.log.emit({type:'impacto',x,y,intensity:1,danger:0.75,interest:0.8,text:'Um estrondo forte ecoou por perto (evento de teste)',by:null});}
  drawDebug(c,v,cam){
    for(const n of this.list){if(!overlap(expand(v,240),n.bounds))continue;const P=n.perception,col=n.emotionKey==='panico'||n.emotionKey==='medo'?'255,90,90':n.emotionKey==='alerta'||n.emotionKey==='irritado'?'255,200,90':n.emotionKey==='curioso'?'120,200,255':'150,230,160';
      c.strokeStyle=`rgba(${col},.35)`;c.fillStyle=`rgba(${col},.06)`;c.lineWidth=1/cam.zoom;c.beginPath();c.moveTo(n.x,n.y);c.arc(n.x,n.y,P.sight,n.headYaw-P.fov/2,n.headYaw+P.fov/2);c.closePath();c.fill();c.stroke();
      c.setLineDash([4/cam.zoom,4/cam.zoom]);c.beginPath();c.arc(n.x,n.y,P.hearing*0.5,0,TAU);c.stroke();c.setLineDash([]);
      const p=n.ai.path;if(p&&p.length&&n.brain.stateName==='travel'){c.strokeStyle='rgba(255,255,255,.7)';c.beginPath();c.moveTo(n.x,n.y);for(const q of p)c.lineTo(q.x,q.y);c.stroke();c.fillStyle='#fff';for(const q of p){c.beginPath();c.arc(q.x,q.y,2/cam.zoom,0,TAU);c.fill();}}}
  }
}
// Predefinições de roupas por estilo (silhuetas diferentes, não apenas cores)
const OUTFIT_PRESETS={
  casual:r=>{const j=r.pick(['#3e4c6e','#6b3a3a','#3a5a46','#5a5a5a','#7a5a3a']);return{style:'casual',jacket:j,jacketDark:shade(j,-.3),jacketLight:shade(j,.25),shirt:r.pick(['#b8483f','#e6e0d3','#e0b23a','#3a6ea8']),shirtShade:'rgba(0,0,0,.2)',pants:r.pick(['#34435f','#2a2a2e','#5a4a3a','#6a6a72']),pantsDark:'#20242e',pantsLight:'#5a6478',belt:'#2a2420',buckle:'#cdb27a',shoes:r.pick(['#2b2627','#e8e2d6','#6a3a2a']),soles:'#e2ddd0'};},
  tee:r=>{const s=r.pick(['#c0392b','#2c5aa0','#2e7d6b','#e0b23a','#e8e2d6','#7a3e9d','#d97a2b','#3a3a3a']);return{style:'tee',shirt:s,shirtDark:shade(s,-.25),print:r.chance(.5)?r.pick(['#f4f0e6','#1d1d1f','#e0b23a']):null,armUpper:s,armLower:'skin',pants:r.pick(['#34435f','#2a2a2e','#5a4a3a','#8a7a5a','#3a5a46']),pantsDark:'#20242e',pantsLight:'#5a6478',belt:'#2a2420',buckle:'#cdb27a',shoes:r.pick(['#2b2627','#e8e2d6','#c0392b']),soles:'#e2ddd0'};},
  skirtTee:r=>{const o=OUTFIT_PRESETS.tee(r);o.style='skirtTee';o.skirt=r.pick(['#3a2a55','#7a3046','#2a2a2e','#c9a26a']);o.pants='legs';return o;},
  apron:r=>{const o=OUTFIT_PRESETS.tee(r);o.style='apron';o.apron=r.pick(['#2e7d6b','#c0392b','#3a3a3a','#e8e2d6']);o.armLower='skin';return o;},
  vest:r=>({style:'vest',shirt:'#4a5a6a',shirtDark:'#36424e',armUpper:'#4a5a6a',armLower:'#4a5a6a',vest:'#f06a1f',pants:'#2f3a4a',pantsDark:'#20262e',pantsLight:'#4a5a6a',belt:'#2a2420',buckle:'#888',shoes:'#5a3a22',soles:'#2a2420'}),
  police:r=>({style:'police',shirt:'#22385e',shirtDark:'#182844',armUpper:'#22385e',armLower:'#22385e',pants:'#1c2a44',pantsDark:'#141e30',pantsLight:'#2f4268',belt:'#111',buckle:'#d8c070',shoes:'#111',soles:'#222'}),
  security:r=>({style:'security',shirt:'#1f2226',shirtDark:'#141619',armUpper:'#1f2226',armLower:'#1f2226',pants:'#1f2226',pantsDark:'#141619',pantsLight:'#34383e',belt:'#111',buckle:'#888',shoes:'#111',soles:'#222'}),
  coat:r=>{const s=r.pick(['#8a5a3a','#3a5a7a','#5a5a5a']);return{style:'coat',shirt:s,shirtDark:shade(s,-.25),coat:'#eeeeea',coatDark:'#c8c8c4',armUpper:'#eeeeea',armLower:'#eeeeea',pants:'#3a3a40',pantsDark:'#26262a',pantsLight:'#55555e',belt:'#2a2420',buckle:'#aaa',shoes:'#3a2a22',soles:'#2a2420'};},
};
