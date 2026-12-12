/* ---------- 8P. DARKHOLD — LIVRO, MANIFESTAÇÃO SOMBRIA, CORRUPÇÃO E FEITIÇOS PROIBIDOS (ETAPA 13C) ----------
   O Darkhold é uma seção própria do Grimório (capa escura, páginas envelhecidas, inscrições luminosas, abertura e fechamento animados).
   V ativa/desativa a Manifestação Sombria: ritual de 2 s com símbolos ao redor do corpo, energia crescente e o livro flutuando à frente;
   depois o traje, a coroa, as mãos, o cabelo e a aura mudam (forma 'darkhold' da Mira, com camadas próprias e 16 orientações pelo mesmo
   esqueleto direcional). Desenho original do jogo: não reproduz o traje dos filmes.
   Corrupção (0–100): sobe com a manifestação e os feitiços proibidos; desce com repouso, purificação ou encerrando a manifestação.
   Afeta potência, aura, consumo de energia, instabilidade, NPCs, efeitos visuais e resistências — as consequências negativas podem ser
   desligadas no painel de testes, e a personagem nunca perde o controle contra a vontade do jogador.
   Feitiços proibidos não dimensionais: Invocação sombria, Correntes do Darkhold, Maldição de corrupção, Ritual de amplificação e
   Selo do Abismo Antigo (adaptação do jogo inspirada nas histórias de Chthon). Os dimensionais ficam para a 13D. */

// 8P.1 Forma visual (traje sombrio, coroa escarlate, dedos enegrecidos, cabelo mais volumoso, postura mais imponente)
{const B=CHARACTER_DEFS.mira.look;
 CHARACTER_DEFS.mira.formas.darkhold={
  look:{eyes:'#ff3a48',brows:'#3a120e',lips:'#7a1626',
    hair:Object.assign({},B.hair,{color:'#6a1d15',light:'#a8402e',dark:'#3e120c',len:19,strands:10,wave:2.2,width:1.22,float:0.55}),
    outfit:{style:'darkrobe',robe:'#1b0a10',robeDark:'#0d0508',robeLight:'#3a1220',under:'#2c0912',trim:'#b3142e',plate:'#231016',plateLight:'#4a1a26',rune:'255,40,70',
      top:'#2c0912',topDark:'#160509',armUpper:'#1b0a10',armLower:'#2a0c14',glove:'#120406',gloveFingers:true,
      pants:'#140810',pantsDark:'#0b0408',pantsLight:'#24101a',boots:'#170a0e',bootsLight:'#3a1820',belt:'#7a0e22',buckle:'#ff3a4a',shoes:'#140809',soles:'#060203'},
    accessory:'darkCrown',accColor:'#ff2a44'},
  posture:{stance:2.6,armOut:1.45,shoulderRaise:-0.6,idleSway:0.35,lean:0.2}};
 Object.assign(MANIFESTATIONS.mira.darkhold,{impl:true,nota:'Visual original do jogo (sem reproduzir o traje dos filmes). Ativação pela tecla V.'});}
const _cpDk=Character.prototype.computePose;Character.prototype.computePose=function(a,t){const F=this.form!=='base'&&this.def.forms&&this.def.forms[this.form];if(!F||!F.posture)return _cpDk.call(this,a,t);
  const P0=this.def.posture;this.def.posture=F.posture;try{return _cpDk.call(this,a,t);}finally{this.def.posture=P0;}};
Object.assign(OutfitStyles,{
  darkrobe:{torso(c,o){const O=o.O,{Hp,S,C,cf,front,back,a}=o,hy=(Hp[0].y+Hp[1].y)/2,L=21,hm=o.hemX,sp=a?Math.min(1,Math.hypot(a.vx,a.vy)/200):0,flx=a?-a.vx*0.025:0,fly=sp*2,t=o.t;
      // saia longa em painéis com barra rasgada (pontas irregulares que balançam)
      const pan=(x0,x1,o0,o1,col,len)=>{const n=7;c.fillStyle=col;c.beginPath();c.moveTo(x0,hy-1);c.lineTo(x1,hy-1);
        for(let k=0;k<=n;k++){const u=k/n,x=lerp(x1+o1,x0+o0,u)+hm*1.5+flx*(0.7+0.3*Math.sin(u*3+t)),y=hy+len-fly+Math.sin(t*2.6+u*7+x1)*0.6+(k%2?-2.4-Math.sin(k*1.7)*0.6:0);c.lineTo(x,y);}c.closePath();c.fill();
        c.strokeStyle=O.trim;c.lineWidth=0.45;c.globalAlpha=0.7;c.beginPath();c.moveTo(x0+o0*0.6+hm,hy+len*0.55);c.lineTo(x1+o1*0.6+hm,hy+len*0.55);c.stroke();c.globalAlpha=1;};
      const xl=Hp[0].x-2.2,xr=Hp[1].x+2.2,mid=(Hp[0].x+Hp[1].x)/2+cf.x*1.4;
      if(back>0.3)pan(xl-0.6,xr+0.6,-4.2,4.2,O.robeDark,L+4); // cauda mais longa atrás
      if(front>0.25){pan(mid-1.4,mid+1.4,-0.8,0.8,O.under,L-3);pan(xl,mid-1.1,-3.6,-0.4,O.robe,L);pan(mid+1.1,xr,0.4,3.6,O.robe,L);
        c.strokeStyle=`rgba(${O.rune},${0.45+0.25*Math.sin(t*3)})`;c.lineWidth=0.5;c.beginPath();c.moveTo(mid,hy);c.lineTo(mid+hm*1.2+flx,hy+L-5);c.stroke();}
      else pan(xl,xr,-3.6,3.6,back>0.2?O.robe:O.robeDark,L);
      // gola alta atrás da cabeça
      const top=Math.min(S[0].y,S[1].y);c.fillStyle=O.robeDark;c.beginPath();c.moveTo(S[0].x+0.6,top+0.4);c.lineTo(C.x-cf.x*1.5-3.4,top-6.5);c.lineTo(C.x-cf.x*1.5,top-4.6);c.lineTo(C.x-cf.x*1.5+3.4,top-6.5);c.lineTo(S[1].x-0.6,top+0.4);c.closePath();c.fill();
      c.strokeStyle=O.trim;c.lineWidth=0.4;c.stroke();
      const T=torsoBase(c,o,O.robe);
      if(front>0.15){const w=0.8+front*1.2;c.fillStyle=O.top;c.beginPath();c.moveTo(T.fx-w-1.4,T.top+0.2);c.lineTo(T.fx+w+1.4,T.top+0.2);c.lineTo(T.fx,T.bot);c.closePath();c.fill();
        c.strokeStyle=O.trim;c.lineWidth=0.5;c.beginPath();c.moveTo(T.fx-w-1.6,T.top);c.lineTo(T.fx,T.bot+0.4);c.lineTo(T.fx+w+1.6,T.top);c.stroke();
        // sigilo no peito e linhas rúnicas
        const g=0.55+0.35*Math.sin(t*3.4),y=T.top+4.6;c.fillStyle=`rgba(${O.rune},${g})`;c.beginPath();c.moveTo(T.fx,y-1.5);c.lineTo(T.fx+1.1,y);c.lineTo(T.fx,y+1.5);c.lineTo(T.fx-1.1,y);c.closePath();c.fill();
        c.strokeStyle=`rgba(${O.rune},${g*0.6})`;c.lineWidth=0.35;for(const s of[-1,1]){c.beginPath();c.moveTo(T.fx+s*1.6,y+1.4);c.lineTo(T.fx+s*2.6,T.bot-0.6);c.stroke();}}
      if(back>0.3){c.strokeStyle=`rgba(${O.rune},.45)`;c.lineWidth=0.45;c.beginPath();for(let k=0;k<7;k++){const an=k*TAU/7*3-Math.PI/2,x=C.x+Math.cos(an)*1.9,y=T.top+5.5+Math.sin(an)*1.9;k?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.stroke();}
      // cinto em faixa
      beltLine(c,o,O.belt,1.6);if(front>0.3){c.fillStyle=O.buckle;c.beginPath();c.arc(T.fx,T.bot+2.2,0.8,0,TAU);c.fill();}
      // ombreiras angulosas
      for(let k=0;k<2;k++){const s=S[k],dx=s.x-C.x,sg=dx>=0?1:-1;c.fillStyle=O.plate;c.beginPath();c.moveTo(s.x-sg*1.6,s.y+0.8);c.lineTo(s.x+sg*3.4,s.y-3.2);c.lineTo(s.x+sg*2.4,s.y-0.6);c.lineTo(s.x+sg*3.8,s.y+0.6);c.lineTo(s.x+sg*1.2,s.y+2.2);c.closePath();c.fill();
        c.strokeStyle=O.trim;c.lineWidth=0.4;c.stroke();c.fillStyle=O.plateLight;c.beginPath();c.moveTo(s.x-sg*0.8,s.y+0.6);c.lineTo(s.x+sg*2.6,s.y-2.4);c.lineTo(s.x+sg*1.8,s.y-0.2);c.closePath();c.fill();}}},
});
Object.assign(Accessories,{
  // coroa escarlate alta (pontas irregulares ao redor da cabeça, a central maior); acompanha a orientação da cabeça
  darkCrown(c,o){const{h,hd,r}=o,t=performance.now()/1000,yaw=Math.atan2(hd.y,hd.x),cy=h.y-r*0.62,sp=[];
    for(let k=-4;k<=4;k++){const az=yaw+k*0.37,dy=Math.sin(az);sp.push({k,x:h.x+Math.cos(az)*r*0.92,y:cy+dy*r*0.3,d:dy,hg:[7.6,5.2,3.8,2.6,2][Math.abs(k)]});}
    for(let k=0;k<5;k++){const az=yaw+Math.PI+(k-2)*0.45,dy=Math.sin(az);sp.push({k:9,x:h.x+Math.cos(az)*r*0.92,y:cy+dy*r*0.3,d:dy,hg:1.8});}
    sp.sort((p,q)=>p.d-q.d);c.strokeStyle='#4a0812';c.lineWidth=0.9;c.beginPath();c.ellipse(h.x,cy,r*0.92,r*0.3,0,0,TAU);c.stroke();
    for(const s of sp){const w=s.k===0?1.25:0.9,fr=s.d>-0.15,lean=s.k===9?0:s.k*0.32;c.fillStyle=fr?'#c3142e':'#5e0a18';c.beginPath();c.moveTo(s.x-w,s.y);c.quadraticCurveTo(s.x+lean*0.3-w*0.2,s.y-s.hg*0.6,s.x+lean,s.y-s.hg);c.quadraticCurveTo(s.x+lean*0.3+w*0.2,s.y-s.hg*0.6,s.x+w,s.y);c.closePath();c.fill();
      if(fr){c.strokeStyle='rgba(255,120,130,.55)';c.lineWidth=0.25;c.beginPath();c.moveTo(s.x-w*0.3,s.y-0.3);c.lineTo(s.x+lean*0.9,s.y-s.hg*0.9);c.stroke();}}
    const c0=sp.find(s=>s.k===0);if(c0&&c0.d>-0.15){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.55+0.25*Math.sin(t*3);c.drawImage(glowSprite('255,40,70'),c0.x-4,c0.y-c0.hg-1,8,8);c.restore();}},
});
const _hsDk=Character.prototype.handSpreadFor;Character.prototype.handSpreadFor=function(){const U=this.anim.layers.upper,n=U&&U.name;if(n==='dkCast'||n==='dkRise')return[0.72,0.72];if(!n&&this.form==='darkhold')return[0.55,0.55];return _hsDk.call(this);};
// 8P.2 Animações de conjuração próprias: braços erguidos (manifestação e rituais) e mãos em garra à frente (feitiços proibidos)
MIRA_POSES.dkRise=function(ch,i,S,C,cf,cr,shZ,L){const k=smooth01(clamp(L.u??0.6,0,1)),tr=Math.sin(ch.time*13+i)*0.25*k;return V3(S.x+cr.x*i*(3.5+k*2.6)+cf.x*(1.5-k),S.y+cr.y*i*(3.5+k*2.6)+cf.y*(1.5-k),shZ+3+k*6+tr);};
MIRA_POSES.dkCast=function(ch,i,S,C,cf,cr,shZ,L){const u=clamp(L.u??0.5,0,1),k=u<0.6?smooth01(u/0.6):1,tr=Math.sin(ch.time*9+i*2)*0.35;return V3(C.x+cf.x*(4+k*4)+cr.x*i*(3.8+tr),C.y+cf.y*(4+k*4)+cr.y*i*(3.8+tr),shZ-1.5+k*1.2+Math.sin(ch.time*7+i)*0.4);};

// 8P.3 Estados e criaturas sombrias
Object.assign(STATUS_DEFS,{
  acorrentado:{label:'Correntes do Darkhold',icon:'⛓',color:'#c8203a',blocks:{move:true,dodge:true,defend:true},stack:'max',cancelOn:['derrotado'],magic:true,neg:true},
  corrompido:{label:'Maldição de corrupção',icon:'✷',color:'#8a1a4a',stack:'refresh',cancelOn:['derrotado'],magic:true,neg:true},
});
const darkLook=b=>crimsonLook(b,'#24080f');
ENEMY_TYPES.sombra=Object.assign({},ENEMY_TYPES.espirito,{label:'Sombra rastejante',short:'Criatura sombria',hp:60,walk:120,run:220,look:darkLook(ENEMY_TYPES.brawler.look),dark:true,
  attack:Object.assign({},ENEMY_TYPES.espirito.attack,{name:'Garra sombria',damage:8})});
ENEMY_TYPES.espectro=Object.assign({},ENEMY_TYPES.shooter,{label:'Espectro do Darkhold',short:'Criatura sombria',hp:55,look:darkLook(ENEMY_TYPES.shooter.look),dark:true,summon:true});
ENEMY_TYPES.colosso=Object.assign({},ENEMY_TYPES.brawler,{label:'Colosso sombrio',short:'Criatura sombria',hp:170,scale:1.25,build:1.3,walk:80,run:150,radius:7,look:darkLook(ENEMY_TYPES.brawler.look),dark:true,summon:true,
  attack:Object.assign({},ENEMY_TYPES.brawler.attack,{name:'Golpe do colosso',damage:16,range:20})});

// 8P.4 Gerenciador do Darkhold (manifestação, corrupção, selos, correntes, maldições e amplificação)
const DK_TIERS=[[0,'Contida'],[30,'Inquieta'],[50,'Sombria'],[75,'Dominante']];
class DarkholdManager{
  constructor(M){this.M=M;this.g=M.g;this.o=M.o;this.active=false;this.corr=0;this.cons=true;this.ampT=0;this.ampMax=1;this.seals=[];this.chains=[];this.cursed=new Set();this.bookK=0;this.flashT=0;this.fadeT=0;this.acc=0;this.hudT=0;}
  lv(){return this.M.lv('mira_darkhold');}
  tier(){let n=DK_TIERS[0][1];for(const[v,s]of DK_TIERS)if(this.corr>=v)n=s;return n;}
  press(){if(this.active){this.deactivate();return;}if(this.M.find('mira_dk_ativar'))return;const r=this.M.start(this.M.def('mira_dk_ativar'),{});if(r)this.M.note('Darkhold: iniciando a manifestação...');}
  activate(){const r=this.o.setManifestation('darkhold');if(r){this.M.note(r);return false;}this.active=true;this.flashT=1;const o=this.o,cs=this.g.combat;this.g.camera.addTrauma(0.3);
    cs.fx.burst('cOrbStage',o.x,o.y,18,{scale:1.4});cs.fx.burst('cWisps',o.x,o.y,20,{scale:1.2});cs.fx.burst('cSmoke',o.x,o.y,10,{scale:0.8});cs.sfx.play('flyUp',o,1.3);this.M.note('Manifestação Sombria ativa (V desativa)');this.M.emit('darkhold:ativo',{});return true;}
  deactivate(quiet){if(!this.active)return;this.active=false;this.o.setManifestation('base');this.fadeT=0.8;if(!quiet){this.g.combat.fx.burst('cSmoke',this.o.x,this.o.y,16,{scale:0.7});this.M.note('Manifestação Sombria encerrada');}this.M.emit('darkhold:inativo',{});}
  corrupt(n){this.corr=clamp(this.corr+n*(1-0.07*(this.lv()-1)),0,100);}
  purify(n){this.corr=Math.max(0,this.corr-n);}
  mul(){let m=1;if(this.active)m*=1.15+0.03*(this.lv()-1)+this.corr*0.003;if(this.ampT>0)m*=1.35;return m;}
  costMul(){return this.cons&&this.corr>30?1+(this.corr-30)/140:1;}
  inSeal(x,y){return this.seals.some(S=>Math.hypot(x-S.x,(y-S.y)/0.6)<S.R);}
  onForbidden(r){const D=r.def,o=this.o;this.bookK=Math.max(this.bookK,0.9);if(D.corrupcao)this.corrupt(D.corrupcao);
    if(this.cons&&this.corr>60&&Math.random()<(this.corr-60)/120){const cs=this.g.combat;cs.damage.apply(o,{type:'magico',amount:4+this.corr*0.08,source:o,label:'Instabilidade do Darkhold'});cs.fx.burst('cSmoke',o.x,o.y,18,{scale:0.6});this.M.note(`${D.nome}: instabilidade — o feitiço reagiu contra a Mira`);}}
  update(dt){const o=this.o,g=this.g,cs=g.combat,A=o.combat.attrs;
    if(this.active)this.corrupt(0.35*dt);else{const rest=o.speed<6&&!this.M.runs.length;this.corr=Math.max(0,this.corr-(1.2+(rest?2.5:0))*dt);}
    if(this.ampT>0)this.ampT=Math.max(0,this.ampT-dt);if(this.flashT>0)this.flashT=Math.max(0,this.flashT-dt*1.2);if(this.fadeT>0)this.fadeT=Math.max(0,this.fadeT-dt);
    const casting=this.M.runs.some(r=>r.def.proibido||r.id==='mira_dk_ativar'||r.id==='mira_dk_ritual');this.bookK=damp(this.bookK,casting?1:0,casting?6:2.5,dt);
    if(this.cons&&this.corr>50){const k=(this.corr-50)/50;A.addMod({id:'dkres',key:'resMental',add:-0.15*k});A.addMod({id:'dkresM',key:'resMagica',add:-0.12*k});}else{A.removeMod('dkres');A.removeMod('dkresM');}
    this.acc+=dt;if(this.acc>=0.5){this.acc=0;if(this.active&&this.corr>40)cs.noise(o.x,o.y,o,0.5,'Uma presença sombria e inquietante');
      for(const e of[...this.cursed]){const s=e.combat&&e.combat.status.list.get('corrompido');if(!s||!e.combat.alive){this.uncurse(e);continue;}s.k=Math.min(1,(s.k||0)+0.5/8);const k=s.k,Ae=e.combat.attrs;
        Ae.addMod({id:'dkc_f',key:'forca',mul:1-0.4*k});Ae.addMod({id:'dkc_v',key:'velocidade',mul:1-0.35*k});Ae.addMod({id:'dkc_r',key:'resMagica',add:-0.3*k});Ae.addMod({id:'dkc_p',key:'resFisica',add:-0.2*k});
        cs.damage.apply(e,{type:'magico',amount:(1+2*k)*(s.power||1),source:o,label:'Maldição de corrupção'});if(k>0.6&&e.combat.action&&Math.random()<0.25){e.combat.interrupt&&e.combat.interrupt('corrupção');cs.fx.text(e.x,e.y,40,'hesitou','#d080a0',9);}}}
    for(const S of this.seals.slice()){S.t+=dt;if(S.t>=S.dur){this.seals.splice(this.seals.indexOf(S),1);continue;}const inn=a=>Math.hypot(a.x-S.x,(a.y-S.y)/0.6)<S.R;
      for(const e of cs.enemies){if(!e.combat.alive||e._summoned||!inn(e))continue;const T=ENEMY_TYPES[e.typeKey];if(T&&T.magic){const s=e.combat.status.add('suprimido',{dur:0.3,source:o});if(s)s.power=5;}}
      for(const p of cs.projectiles.list)if(!p.dead&&p.team!==o.combat.team&&inn(p)&&(p.dtype==='magico'||p.dtype==='energetico'||p.dtype==='psiquico')){cs.fx.burst('cSmoke',p.x,p.y,6,{scale:0.4});cs.projectiles.end(p,'selo');}}
    for(const C of this.chains.slice()){C.t+=dt;if(!C.e.combat.alive||!C.e.combat.status.has('acorrentado')){this.chains.splice(this.chains.indexOf(C),1);continue;}if(C.magic){const s=C.e.combat.status.add('suprimido',{dur:0.3,source:o});if(s)s.power=5;}}
    this.hudT-=dt;if(this.hudT<=0){this.hudT=0.12;this.hud();}}
  uncurse(e){this.cursed.delete(e);if(!e.combat)return;for(const k of['dkc_f','dkc_v','dkc_r','dkc_p'])e.combat.attrs.removeMod(k);}
  hud(){const b=document.getElementById('dkBar');if(!b)return;const show=this.o===this.g.player;b.style.display=show?'':'none';if(!show)return;const f=document.getElementById('dkFill'),tx=document.getElementById('dkTxt');
    f.style.width=this.corr.toFixed(1)+'%';tx.textContent=`${Math.round(this.corr)} · ${this.tier()}${this.cons?'':' (sem consequências)'}${this.active?' · ativo':''}`;
    let v=document.getElementById('dkVignette');if(!v){v=document.createElement('div');v.id='dkVignette';v.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(70,0,18,.9) 100%);opacity:0;transition:opacity .4s';document.body.appendChild(v);}
    v.style.opacity=this.corr>40?Math.min(0.6,(this.corr-40)/100).toFixed(2):'0';}
  clear(){this.deactivate(true);this.seals.length=0;this.chains.length=0;for(const e of[...this.cursed])this.uncurse(e);this.ampT=0;this.bookK=0;const b=document.getElementById('dkBar');if(b)b.style.display='none';const v=document.getElementById('dkVignette');if(v)v.style.opacity='0';}
}
// integração com o gerenciador de habilidades: requisitos, potência, custo, corrupção e o selo
{const CK=AbilityManager.prototype.check;AbilityManager.prototype.check=function(def){const w=CK.call(this,def);if(w)return w;const dk=this.dk;
   if(def.proibido&&!(dk&&dk.active))return'requer a Manifestação Sombria (V)';
   if(dk&&dk.seals.length&&(def.custo||0)>=30&&dk.inSeal(this.o.x,this.o.y))return'manifestação intensa contida pelo Selo';return null;};
 const PW=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){return PW.call(this)*(this.dk?this.dk.mul():1);};
 const CO=AbilityManager.prototype.cost;AbilityManager.prototype.cost=function(def){const c=CO.call(this,def);return this.dk?Math.round(c*this.dk.costMul()*10)/10:c;};
 const EX=AbilityManager.prototype.execute;AbilityManager.prototype.execute=function(r){if(r.def.proibido&&this.dk)this.dk.onForbidden(r);return EX.call(this,r);};
 const UP=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){UP.call(this,dt);if(this.dk)this.dk.update(dt);};
 const RP=Runes.prototype.power;Runes.prototype.power=function(r){return RP.call(this,r)+(this.M.dk&&this.M.dk.ampT>0?1:0);};}
Object.assign(AbilityManager.prototype,{dkPress(){if(!this.dk){this.fail({nome:'Manifestação'},'disponível para a Mira');return;}this.dk.press();}});

// 8P.5 Habilidades do Darkhold
ABILITY_CATEGORIES.darkhold={label:'Darkhold',color:'#d0203a'};
const DK_BASE=Object.assign({},REAL_BASE,{categoria:'darkhold',sub:'Darkhold',proibido:true,anim:'dkCast',
  origem:{canonico:true,tipo:'Inspirada em feitiços associados ao Darkhold nos quadrinhos e no filme Doutor Estranho no Multiverso da Loucura; mecânica adaptada para o jogo',ref:'quadrinhos (Darkhold), filmes; nomes e visuais originais'}});
const DK_IDS=['mira_darkhold','mira_dk_invocacao','mira_dk_correntes','mira_dk_maldicao','mira_dk_ritual','mira_dk_selo','mira_purificacao'];
Object.assign(ABILITY_DEFS,{
  mira_darkhold:Object.assign({},REAL_BASE,{id:'mira_darkhold',nome:'Manifestação Sombria',nomeEn:'Darkhold Ascension',icone:'mira_darkhold',categoria:'darkhold',sub:'Darkhold',ativacao:'toque',alvo:'proprio',alcance:0,custo:0,recarga:1,preparo:0,recuperacao:0,anim:null,canais:[],
    desc:'V (ou esta habilidade): a Mira inicia o ritual — símbolos surgem ao redor do corpo, a energia cresce e o Darkhold flutua à sua frente — e assume a Manifestação Sombria: traje, coroa, mãos, cabelo e aura próprios. Amplia a Magia do Caos (×1,15 + corrupção) e libera os feitiços proibidos. V de novo encerra e volta à aparência original. Magia do Caos e Hex continuam funcionando sem o livro.',
    ctrlTxt:'V ou botão direito: ativar/desativar',vfx:'Glifos ascendentes, livro flutuante, aura escarlate com fumaça negra',sfx:'Coro grave crescente',evolucao:'Menos corrupção por uso (−7% por nível) e mais amplificação (+3% por nível).',
    origem:{canonico:true,tipo:'Manifestação excepcional inspirada no uso do Darkhold (Multiverso da Loucura); visual original do jogo',ref:'filme Doutor Estranho no Multiverso da Loucura; quadrinhos'}}),
  mira_dk_ativar:Object.assign({},REAL_BASE,{id:'mira_dk_ativar',nome:'Ritual da Manifestação Sombria',icone:'mira_darkhold',categoria:'darkhold',sub:'Darkhold',oculta:true,ativacao:'toque',alvo:'proprio',alcance:0,custo:20,recarga:1,preparo:2,recuperacao:0.4,anim:'dkRise',moveMul:0.25,canais:['maos','concentracao'],cancelaEm:['derrota'],desc:'Fase de ativação.',vfx:'',sfx:'',evolucao:''}),
  mira_purificacao:Object.assign({},REAL_BASE,{id:'mira_purificacao',nome:'Purificação',nomeEn:'Cleansing Rite',icone:'mira_purificacao',categoria:'darkhold',sub:'Darkhold',ativacao:'toque',alvo:'proprio',alcance:0,custo:15,recarga:12,preparo:2.2,recuperacao:0.3,anim:'ritual',moveMul:0.2,canais:['maos','concentracao'],cancelaEm:['dano','derrota'],
    desc:'Ritual de limpeza: reduz a corrupção (35 + 5 por nível). Pode ser usado com ou sem a manifestação.',vfx:'Círculo de luz rosada que dissolve a fumaça',sfx:'Sino suave',evolucao:'Remove mais corrupção.',origem:{canonico:false,tipo:'Adaptação original do jogo',ref:'mecânica de controle da corrupção'}}),
  mira_dk_invocacao:Object.assign({},DK_BASE,{id:'mira_dk_invocacao',nome:'Invocação Sombria',nomeEn:'Grim Summoning',icone:'mira_dk_invocacao',ativacao:'selecaoArea',alvo:'circulo',area:10,custo:26,recarga:8,corrupcao:6,
    desc:'Invoca criaturas sombrias temporárias com IA própria: Sombra rastejante (rápida), Espectro (ataca à distância) ou Colosso (resistente). Ordens: seguir a Mira, proteger a região ou atacar o inimigo mais próximo do ponto escolhido.',
    evolucao:'Mais criaturas (1 + 1 a cada 2 níveis) e duração (25 s + 5 s por nível).',vfx:'Fendas de fumaça negra de onde as criaturas emergem',sfx:'Rosnado distante'}),
  mira_dk_correntes:Object.assign({},DK_BASE,{id:'mira_dk_correntes',nome:'Correntes do Darkhold',nomeEn:'Damned Chains',icone:'mira_dk_correntes',alvo:'inimigo',custo:22,recarga:7,corrupcao:5,anim:'dkCast',
    desc:'Correntes saem do chão e prendem o alvo: não anda, não esquiva nem defende; conjuradores também ficam sem magia. A resistência mágica encurta o efeito. Em níveis altos prende inimigos próximos.',evolucao:'Duração (4 s + 0,5 s por nível) e alvos extras (1 a cada 3 níveis).',vfx:'Correntes escarlates ancoradas em selos no chão',sfx:'Metal arrastado'}),
  mira_dk_maldicao:Object.assign({},DK_BASE,{id:'mira_dk_maldicao',nome:'Maldição de Corrupção',nomeEn:'Blight Hex',icone:'mira_dk_maldicao',alvo:'inimigo',custo:18,recarga:6,corrupcao:4,
    desc:'Efeito progressivo: a cada segundo o alvo perde força, velocidade e resistências (mágica e física), sofre dano e, quando avançada, hesita e interrompe ações.',evolucao:'Duração (10 s + 1 s por nível) e dano.',vfx:'Veias escuras e fumaça arroxeada no alvo',sfx:'Sussurros'}),
  mira_dk_ritual:Object.assign({},DK_BASE,{id:'mira_dk_ritual',nome:'Ritual de Amplificação',nomeEn:'Dread Empowerment',icone:'mira_dk_ritual',ativacao:'toque',alvo:'proprio',alcance:0,custo:30,recarga:40,preparo:2.4,recuperacao:0.4,anim:'dkRise',moveMul:0,corrupcao:10,cancelaEm:['dano','derrota'],
    desc:'Ritual com o livro aberto: por um tempo, a potência dos poderes, runas, encantamentos e manifestações de energia da Mira aumenta (×1,35, runas +1 nível).',evolucao:'Duração (18 s + 2 s por nível).',vfx:'Círculo sombrio girando sob a Mira',sfx:'Batida grave'}),
  mira_dk_selo:Object.assign({},DK_BASE,{id:'mira_dk_selo',nome:'Selo do Abismo Antigo',nomeEn:'Elder Seal',icone:'mira_dk_selo',ativacao:'selecaoArea',alvo:'circulo',area:80,custo:28,recarga:20,preparo:0.8,corrupcao:8,
    desc:'Selo extraordinário que contém manifestações mágicas intensas: inimigos conjuradores dentro dele ficam sem magia, projéteis de energia inimigos se desfazem ao entrar e ninguém (nem a Mira) consegue iniciar manifestações de custo 30 ou mais lá dentro.',
    evolucao:'Duração (16 s + 2 s por nível).',vfx:'Heptagrama sombrio com anel de inscrições',sfx:'Selo fechando',
    origem:{canonico:false,tipo:'Adaptação original do jogo inspirada nas histórias de Chthon e do Darkhold (as mecânicas do selo são do jogo)',ref:'quadrinhos (Chthon, Darkhold)'}}),
});
const DK_SUMMONS=[['sombra','Sombra rastejante'],['espectro','Espectro do Darkhold'],['colosso','Colosso sombrio']];
Object.assign(ABILITY_BEHAVIORS,{
  mira_darkhold:{execute(m){m.dk.press();}},
  mira_dk_ativar:{prepTick(m,r){const o=m.o;if(Math.random()<0.6)fxConverge(m.g.combat.fx,o.x,o.y,(o.z||0)+16,40,1,['200,20,50','255,90,110'],{dur:0.5,dz:12});m.g.camera.addTrauma(0.002);},execute(m){m.dk.activate();m.gainXp('mira_darkhold',5);}},
  mira_purificacao:{execute(m){const n=35+5*(m.lv('mira_purificacao')-1);m.dk.purify(n);const o=m.o;m.g.combat.fx.burst('cOrbStage',o.x,o.y,10,{scale:1});m.note(`Purificação: corrupção −${n}`);m.gainXp('mira_purificacao',4);}},
  mira_dk_invocacao:{execute(m,r){const p=r.target,HM=m.hexm,L=m.lv('mira_dk_invocacao'),max=1+Math.floor((L-1)/2),life=25+5*(L-1);
    const go=(k,n,cmd)=>()=>{const dark=HM.summons.filter(s=>s._dark);if(dark.length>=max)HM.unsummon(dark[0]);let foe=null;
      if(cmd==='atacar'){let bd=90;for(const e of m.g.combat.enemies)if(e.combat.alive&&!e._summoned&&e.combat.team!==m.o.combat.team){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;foe=e;}}}
      const e=HM.summon(k,p.x,p.y,cmd==='guardar'?{k:'guardar',at:{x:p.x,y:p.y}}:{k:cmd},life,false);e._dark=true;if(foe)e.target=foe;m.g.combat.fx.burst('cSmoke',p.x,p.y,16,{scale:0.8});m.note(`${n} invocado(a)${foe?` contra ${foe.name}`:''}`);m.gainXp('mira_dk_invocacao',4);};
    CtxMenu.open(m.g,'Invocação sombria',[`${HM.summons.filter(s=>s._dark).length}/${max} criaturas · duram ${life} s`],DK_SUMMONS.map(([k,n])=>({label:n,fn:()=>CtxMenu.open(m.g,n,['Ordem inicial'],[
      {label:'Seguir a Mira',fn:go(k,n,'proteger')},{label:'Proteger esta região',fn:go(k,n,'guardar')},{label:'Atacar o inimigo selecionado',fn:go(k,n,'atacar')}],p)})),p);}},
  mira_dk_correntes:{execute(m,r){const t=r.target,g=m.g,o=m.o,L=m.lv('mira_dk_correntes');if(!t||!t.combat||!t.combat.alive||t===o){m.fail(r.def,'alvo inválido');return;}
    const list=[t];for(const e of g.combat.enemies)if(list.length<1+Math.floor((L-1)/3)&&e!==t&&e.combat.alive&&!e._summoned&&Math.hypot(e.x-t.x,e.y-t.y)<70)list.push(e);
    for(const e of list){const res=e.combat.attrs.get('resMagica'),dur=(4+0.5*(L-1))*(1-0.5*res),s=e.combat.status.add('acorrentado',{dur,source:o});if(s)s.power=spellPower(m,'mira_dk_correntes');e.combat.interrupt&&e.combat.interrupt('correntes');
      const T=ENEMY_TYPES[e.typeKey],an=[];for(let k=0;k<4;k++){const a=k*TAU/4+0.4;an.push({x:e.x+Math.cos(a)*16,y:e.y+Math.sin(a)*10});}m.dk.chains.push({e,an,t:0,magic:!!(T&&T.magic)});
      g.combat.fx.burst('cWisps',e.x,e.y,10,{scale:0.7});}g.combat.sfx.play('slam',t,0.5);m.note(`Correntes do Darkhold: ${list.length} alvo(s)`);m.gainXp('mira_dk_correntes',3);}},
  mira_dk_maldicao:{execute(m,r){const t=r.target,o=m.o;if(!t||!t.combat||!t.combat.alive||t===o){m.fail(r.def,'alvo inválido');return;}const s=t.combat.status.add('corrompido',{dur:10+(m.lv('mira_dk_maldicao')-1),source:o});
    if(s){s.power=spellPower(m,'mira_dk_maldicao');s.k=0;m.dk.cursed.add(t);}m.g.combat.fx.burst('cSmoke',t.x,t.y,12,{scale:0.6});m.note(`Maldição de corrupção em ${t.name}`);m.gainXp('mira_dk_maldicao',3);}},
  mira_dk_ritual:{prepTick(m){const o=m.o;if(Math.random()<0.5)fxConverge(m.g.combat.fx,o.x,o.y,6,36,1,['160,10,40','255,60,80'],{dur:0.6,dz:6});},
    execute(m){const d=18+2*(m.lv('mira_dk_ritual')-1);m.dk.ampT=d;m.dk.ampMax=d;m.g.camera.addTrauma(0.2);m.note(`Ritual de amplificação: poderes ampliados por ${d} s`);m.gainXp('mira_dk_ritual',5);}},
  mira_dk_selo:{execute(m,r){const p=r.target,R=m.areaOf(r.def),dk=m.dk;if(dk.seals.length>=2)dk.seals.shift();dk.seals.push({x:p.x,y:p.y,R,t:0,dur:16+2*(m.lv('mira_dk_selo')-1)});m.g.camera.addTrauma(0.15);m.g.combat.sfx.play('slam',p,0.7);m.note('Selo do Abismo Antigo inscrito');m.gainXp('mira_dk_selo',3);}},
});

// 8P.6 Desenho: aura da manifestação, livro flutuante, transformação, selos, correntes, maldição, amplificação e criaturas
function drawDkAura(c,a,t,alpha){const p=a.pos(alpha),z=a.z||0,dk=a.abilities&&a.abilities.dk,corr=dk?dk.corr:0;c.save();c.globalCompositeOperation='lighter';
  const k=Math.min(1,0.5+0.25*Math.sin(t*3)+corr*0.004),s=24+corr*0.12;c.globalAlpha=k;c.drawImage(glowSprite('190,15,45'),p.x-s,p.y-z-20-s*1.1,s*2,s*2.2);c.restore();
  c.save();const n=6+Math.floor(corr/12);for(let j=0;j<n;j++){const u=fract(t*0.35+j*0.173),an=j*2.4+t*0.3,rr=7+u*6,x=p.x+Math.cos(an)*rr,y=p.y-z-u*38+Math.sin(an)*2;c.globalAlpha=0.38*(1-u)*(0.6+corr/250);c.fillStyle=j%3?'#130208':'#3c0612';ell(c,x,y,2.2+u*3,1.6+u*2.2);c.fill();}
  c.globalAlpha=0.5;c.strokeStyle='rgba(150,10,35,.7)';c.lineWidth=0.5;for(let j=0;j<5;j++){const an=j*TAU/5+t*0.2;c.beginPath();c.moveTo(p.x+Math.cos(an)*4,p.y+Math.sin(an)*2.4);c.lineTo(p.x+Math.cos(an+0.2)*12,p.y+Math.sin(an+0.2)*7);c.stroke();}c.restore();}
const _chDrawDk=Character.prototype.draw;Character.prototype.draw=function(c,t,alpha){if(this.form==='darkhold')drawDkAura(c,this,t,alpha);return _chDrawDk.call(this,c,t,alpha);};
function drawDkBook(c,o,k,t,open){const aim=o.chestYaw,away=Math.sin(aim)<-0.2,bx=o.x+Math.cos(aim)*10,by=o.y+Math.sin(aim)*6,z=(o.z||0)+22+Math.sin(t*2)*1.5,y=by-z;c.save();c.globalAlpha=k*(away?0.55:1);
  c.fillStyle='rgba(0,0,0,.25)';ell(c,bx,by+1,6,2);c.fill();c.globalCompositeOperation='lighter';c.drawImage(glowSprite('200,20,50'),bx-12,y-10,24,20);c.globalCompositeOperation='source-over';
  if(open){for(const s of[-1,1]){c.fillStyle=s<0?'#8a7658':'#9a8664';c.beginPath();c.moveTo(bx,y+3);c.lineTo(bx+s*7,y+1.6);c.lineTo(bx+s*7.4,y-4.4);c.lineTo(bx,y-3);c.closePath();c.fill();
      c.strokeStyle=`rgba(255,40,70,${0.6+0.3*Math.sin(t*5+s)})`;c.lineWidth=0.3;for(let l=0;l<4;l++){c.beginPath();c.moveTo(bx+s*1.2,y-1.8+l*1.2);c.lineTo(bx+s*6,y-2.6+l*1.2);c.stroke();}}
    c.fillStyle='#24080e';c.fillRect(bx-0.4,y-3.2,0.8,6.4);const f=fract(t*0.7),s=f<0.5?-1:1;c.fillStyle='rgba(200,180,150,.6)';c.beginPath();c.moveTo(bx,y+3);c.lineTo(bx+s*7*Math.abs(Math.cos(f*Math.PI)),y+1.6-Math.sin(f*Math.PI)*3);c.lineTo(bx+s*7.4*Math.abs(Math.cos(f*Math.PI)),y-4.4-Math.sin(f*Math.PI)*3);c.lineTo(bx,y-3);c.closePath();c.fill();}
  else{c.fillStyle='#2a0a10';c.beginPath();c.moveTo(bx-5,y-4);c.lineTo(bx+5,y-4.6);c.lineTo(bx+5.4,y+3);c.lineTo(bx-4.6,y+3.6);c.closePath();c.fill();c.strokeStyle='#6a1422';c.lineWidth=0.5;c.stroke();
    c.strokeStyle=`rgba(255,50,80,${0.6+0.3*Math.sin(t*4)})`;c.lineWidth=0.4;c.beginPath();for(let q=0;q<7;q++){const an=q*TAU/7*3-Math.PI/2;const x=bx+Math.cos(an)*2.2,yy=y-0.4+Math.sin(an)*2.2;q?c.lineTo(x,yy):c.moveTo(x,yy);}c.closePath();c.stroke();}
  c.restore();}
function drawHepta(c,x,y,R,rot){c.beginPath();for(let q=0;q<7;q++){const an=rot+q*TAU/7*3;const px=x+Math.cos(an)*R,py=y+Math.sin(an)*R*0.6;q?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.stroke();}
function drawDarkhold(c,g,t,lw){const M=g.abilities,dk=M&&M.dk,cs=g.combat;if(!dk)return;const o=M.o;
  for(const S of dk.seals){const k=Math.min(1,S.t/0.6)*Math.min(1,(S.dur-S.t)/1),R=S.R;c.save();c.fillStyle=`rgba(25,0,10,${0.3*k})`;ell(c,S.x,S.y,R,R*0.6);c.fill();c.globalCompositeOperation='lighter';
    c.strokeStyle=`rgba(200,20,50,${0.75*k})`;c.lineWidth=lw*1.6;ell(c,S.x,S.y,R,R*0.6);c.stroke();ell(c,S.x,S.y,R*0.88,R*0.88*0.6);c.stroke();c.lineWidth=lw;c.strokeStyle=`rgba(255,60,90,${(0.5+0.2*Math.sin(t*2))*k})`;drawHepta(c,S.x,S.y,R*0.85,t*0.15);
    c.lineWidth=0.6;c.strokeStyle=`rgba(255,90,110,${0.7*k})`;for(let j=0;j<21;j++){const an=j*TAU/21-t*0.25;drawGlyph(c,S.x+Math.cos(an)*R*0.94,S.y+Math.sin(an)*R*0.564,2,an,j+5);}c.restore();}
  for(const C of dk.chains){const e=C.e,ez=(e.z||0)+12,k=Math.min(1,C.t/0.3);c.save();for(const a of C.an){const ex=e.x,ey=e.y-ez,dx=ex-a.x,dy=ey-a.y,L=Math.hypot(dx,dy)*k,n=Math.max(3,Math.floor(L/2.6)),ux=dx/(Math.hypot(dx,dy)||1),uy=dy/(Math.hypot(dx,dy)||1);
      c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,40,70,.4)';c.lineWidth=lw*1.6;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(a.x+ux*L,a.y+uy*L);c.stroke();c.globalCompositeOperation='source-over';
      for(let j=0;j<n;j++){const u=j/n,x=a.x+ux*L*u,y=a.y+uy*L*u+Math.sin(t*6+j)*0.25;c.strokeStyle=j%2?'#5a1420':'#8a1a2c';c.lineWidth=0.6;c.beginPath();c.ellipse(x,y,1.2,0.7,Math.atan2(uy,ux)+(j%2?Math.PI/2:0),0,TAU);c.stroke();}
      c.strokeStyle='rgba(255,60,90,.8)';c.lineWidth=0.5;ell(c,a.x,a.y,2.6,1.6);c.stroke();}c.restore();}
  for(const e of dk.cursed){if(!e.combat||!e.combat.alive)continue;const s=e.combat.status.list.get('corrompido'),k=s?(s.k||0):0,z=e.z||0;c.save();for(let j=0;j<4+k*6;j++){const u=fract(t*0.5+j*0.21),x=e.x+Math.sin(j*2.1+t)*5,y=e.y-z-6-u*26;c.globalAlpha=0.5*(1-u);c.fillStyle=j%2?'#2a0420':'#4a0a3a';ell(c,x,y,1.6+u*2.4,1.2+u*1.8);c.fill();}
    c.globalAlpha=0.5+0.3*k;c.strokeStyle='#7a1a5a';c.lineWidth=0.5;for(let j=0;j<3;j++){const an=j*2.1+t*0.5;c.beginPath();c.moveTo(e.x,e.y-z-14);c.quadraticCurveTo(e.x+Math.cos(an)*6,e.y-z-10,e.x+Math.cos(an)*4,e.y-z-2);c.stroke();}c.restore();}
  for(const e of cs.enemies)if(e._dark&&e.combat.alive){c.save();c.globalAlpha=0.45;c.fillStyle='#14020a';ell(c,e.x,e.y+0.5,9,4);c.fill();for(let j=0;j<3;j++){const u=fract(t*0.4+j/3);c.globalAlpha=0.35*(1-u);ell(c,e.x+Math.sin(j*2+t)*4,e.y-u*22-(e.z||0),2+u*2,1.5+u*1.5);c.fill();}c.restore();}
  if(dk.ampT>0){const k=Math.min(1,dk.ampT/1.5),R=22+Math.sin(t*3)*1.2;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(200,20,50,${0.7*k})`;c.lineWidth=lw*1.3;ell(c,o.x,o.y,R,R*0.6);c.stroke();drawHepta(c,o.x,o.y,R*0.85,-t*0.6);
    c.lineWidth=0.5;for(let j=0;j<12;j++){const an=j*TAU/12+t*0.5;drawGlyph(c,o.x+Math.cos(an)*R*1.12,o.y+Math.sin(an)*R*0.67,1.6,an,j);}c.restore();}
  if(dk.flashT>0){const u=1-dk.flashT,R=10+u*70;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,40,70,${dk.flashT})`;c.lineWidth=lw*3;ell(c,o.x,o.y,R,R*0.6);c.stroke();c.lineWidth=0.7;for(let j=0;j<10;j++){const an=j*TAU/10+u*2;drawGlyph(c,o.x+Math.cos(an)*R*0.7,o.y-(o.z||0)-20-u*14+Math.sin(an)*R*0.25,2.4,an,j);}c.restore();}
  if(dk.fadeT>0){c.save();c.globalAlpha=dk.fadeT;c.fillStyle='#14020a';for(let j=0;j<8;j++){const u=1-dk.fadeT,an=j*TAU/8;ell(c,o.x+Math.cos(an)*u*18,o.y-(o.z||0)-14+Math.sin(an)*u*10,3,2);c.fill();}c.restore();}
  if(dk.bookK>0.03)drawDkBook(c,o,dk.bookK,t,dk.bookK>0.5);}
PREP_DRAW.mira_dk_ativar=function(c,M,r,t,lw){const o=M.o,u=clamp(r.t/r.def.preparo,0,1),z=o.z||0;c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<12;j++){const an=j*TAU/12+t*(1+u),h=u*34*((j%3)/3+0.5),R=14-u*3;c.strokeStyle=`rgba(255,${50+j*6},${70+j*4},${0.4+0.5*u})`;c.lineWidth=0.7;drawGlyph(c,o.x+Math.cos(an)*R,o.y-z-h+Math.sin(an)*R*0.4,2+u*1.2,an,j);}
  c.globalAlpha=0.3+0.6*u;const s=14+30*u;c.drawImage(glowSprite('200,15,45'),o.x-s,o.y-z-22-s,s*2,s*2);c.globalAlpha=1;c.strokeStyle=`rgba(200,20,50,${0.5*u})`;c.lineWidth=lw*1.4;ell(c,o.x,o.y,18+u*10,(18+u*10)*0.6);c.stroke();drawHepta(c,o.x,o.y,15+u*8,t*0.8);c.restore();};
PREP_DRAW.mira_dk_ritual=function(c,M,r,t,lw){const o=M.o,u=clamp(r.t/r.def.preparo,0,1),R=8+u*26;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(200,20,50,${0.3+0.6*u})`;c.lineWidth=lw*1.6;ell(c,o.x,o.y,R,R*0.6);c.stroke();drawHepta(c,o.x,o.y,R*0.85,t);c.restore();};
PREP_DRAW.mira_purificacao=function(c,M,r,t,lw){const o=M.o,u=clamp(r.t/r.def.preparo,0,1),R=10+u*22;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,200,220,${0.3+0.5*u})`;c.lineWidth=lw*1.4;ell(c,o.x,o.y,R,R*0.6);c.stroke();
  for(let j=0;j<6;j++){const an=j*TAU/6-t;c.globalAlpha=0.6;c.drawImage(glowSprite('255,210,230'),o.x+Math.cos(an)*R-2,o.y+Math.sin(an)*R*0.6-2-u*8,4,4);}c.restore();};
const _abDraw13c=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){_abDraw13c.call(this,c,g,v,cam,t);drawDarkhold(c,g,t,1/cam.zoom);};

// 8P.7 Círculo de habilidades exclusivo durante a manifestação (inscrições escuras, espinhos, energia escarlate intensa, heptagrama)
const DK_RING={style:'darkhold',c1:'220,20,50',c2:'255,90,100',bg:'12,2,6'};
{const RT=ringTheme;ringTheme=function(M){return M.dk&&M.dk.active?DK_RING:RT(M);};
 const RD=drawRingDecor;drawRingDecor=function(c,T,R,inner,outer,t){if(T.style!=='darkhold')return RD(c,T,R,inner,outer,t);
   c.save();c.rotate(-t*0.06);c.fillStyle='rgba(120,8,28,.75)';for(let k=0;k<28;k++){const a=k/28*TAU,l=k%4===0?R*0.08:R*0.045;c.beginPath();c.moveTo(Math.cos(a-0.05)*R*0.99,Math.sin(a-0.05)*R*0.99);c.lineTo(Math.cos(a)*(R*0.99-l),Math.sin(a)*(R*0.99-l));c.lineTo(Math.cos(a+0.05)*R*0.99,Math.sin(a+0.05)*R*0.99);c.closePath();c.fill();}c.restore();
   c.save();c.rotate(t*0.09);c.strokeStyle='rgba(255,40,70,.7)';c.lineWidth=0.8;for(let k=0;k<21;k++){const a=k/21*TAU;drawGlyph(c,Math.cos(a)*R*0.9,Math.sin(a)*R*0.9,R*0.03,a+Math.PI/2,k+3);}c.restore();
   c.save();c.rotate(-t*0.04);c.strokeStyle='rgba(220,20,50,.35)';c.lineWidth=0.9;c.beginPath();for(let q=0;q<7;q++){const a=q*TAU/7*3-Math.PI/2;q?c.lineTo(Math.cos(a)*inner*0.88,Math.sin(a)*inner*0.88):c.moveTo(Math.cos(a)*inner*0.88,Math.sin(a)*inner*0.88);}c.closePath();c.stroke();c.restore();
   const g=0.5+0.35*Math.sin(t*3.2);c.strokeStyle=`rgba(255,30,60,${g})`;c.lineWidth=2;c.beginPath();c.arc(0,0,R*0.985,0,TAU);c.stroke();c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.25*g;c.drawImage(glowSprite('220,20,50'),-R,-R,R*2,R*2);c.restore();};}

// 8P.8 Ícones e conjunto
Object.assign(ICON_COLORS,{mira_darkhold:'#e0203c',mira_purificacao:'#ffc0d8',mira_dk_invocacao:'#c0203a',mira_dk_correntes:'#d84050',mira_dk_maldicao:'#a02a70',mira_dk_ritual:'#ff3050',mira_dk_selo:'#c01838'});
Object.assign(ICON_DRAW,{
  mira_darkhold:tkIcon((c,s)=>{c.beginPath();c.moveTo(s*0.25,s*0.3);c.lineTo(s*0.75,s*0.26);c.lineTo(s*0.78,s*0.76);c.lineTo(s*0.28,s*0.8);c.closePath();c.stroke();c.beginPath();for(let q=0;q<7;q++){const a=q*TAU/7*3-Math.PI/2;q?c.lineTo(s*0.52+Math.cos(a)*s*0.14,s*0.53+Math.sin(a)*s*0.14):c.moveTo(s*0.52+Math.cos(a)*s*0.14,s*0.53+Math.sin(a)*s*0.14);}c.closePath();c.stroke();}),
  mira_purificacao:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.3,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.25);c.lineTo(s*0.5,s*0.75);c.moveTo(s*0.25,s*0.5);c.lineTo(s*0.75,s*0.5);c.stroke();}),
  mira_dk_invocacao:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.78,s*0.3,s*0.1,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.35,s*0.75);c.quadraticCurveTo(s*0.4,s*0.3,s*0.5,s*0.22);c.quadraticCurveTo(s*0.6,s*0.3,s*0.65,s*0.75);c.stroke();c.beginPath();c.arc(s*0.45,s*0.4,s*0.03,0,TAU);c.arc(s*0.56,s*0.4,s*0.03,0,TAU);c.fill();}),
  mira_dk_correntes:tkIcon((c,s)=>{for(let k=0;k<4;k++){c.beginPath();c.ellipse(s*(0.25+k*0.17),s*(0.3+k*0.13),s*0.1,s*0.06,0.6+(k%2)*1.5,0,TAU);c.stroke();}}),
  mira_dk_maldicao:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.42,s*0.2,0,TAU);c.stroke();for(let k=0;k<3;k++){c.beginPath();c.moveTo(s*(0.38+k*0.12),s*0.6);c.quadraticCurveTo(s*(0.33+k*0.12),s*0.72,s*(0.4+k*0.12),s*0.85);c.stroke();}}),
  mira_dk_ritual:tkIcon((c,s)=>{c.beginPath();c.ellipse(s*0.5,s*0.65,s*0.36,s*0.18,0,0,TAU);c.stroke();c.beginPath();c.moveTo(s*0.5,s*0.15);c.lineTo(s*0.5,s*0.55);c.moveTo(s*0.32,s*0.32);c.lineTo(s*0.68,s*0.32);c.stroke();}),
  mira_dk_selo:tkIcon((c,s)=>{c.beginPath();c.arc(s*0.5,s*0.5,s*0.36,0,TAU);c.stroke();c.beginPath();for(let q=0;q<7;q++){const a=q*TAU/7*3-Math.PI/2;q?c.lineTo(s*0.5+Math.cos(a)*s*0.3,s*0.5+Math.sin(a)*s*0.3):c.moveTo(s*0.5+Math.cos(a)*s*0.3,s*0.5+Math.sin(a)*s*0.3);}c.closePath();c.stroke();}),
});
{const A=CHARACTER_DEFS.mira.abilities;A.disponiveis=A.disponiveis.concat(DK_IDS.filter(i=>!A.disponiveis.includes(i)),['mira_dk_ativar']);A.sets[13]=DK_IDS.slice();}
CHARACTER_DEFS.mira.darkholdBook=true;
for(const id of['mira_hex_foco','mira_suprema_foco'])if(ABILITY_DEFS[id])ABILITY_DEFS[id].oculta=true;

// 8P.9 Darkhold no Grimório: livro com capa escura, símbolos, páginas envelhecidas, inscrições luminosas, abertura e fechamento animados
{const st=document.createElement('style');st.textContent=`
.dk-wrap{perspective:1400px;display:flex;justify-content:center;margin-top:4px}
.dk-book{position:relative;width:min(900px,100%);min-height:430px;border-radius:10px;background:linear-gradient(90deg,#2a2016,#4a3a28 49.6%,#1a120c 50%,#4a3a28 50.4%,#2a2016);box-shadow:0 0 40px rgba(180,10,40,.35),inset 0 0 30px #000;padding:10px}
.dk-pages{display:grid;grid-template-columns:1fr 1fr;gap:20px;min-height:410px;padding:14px 18px;border-radius:6px;color:#2a1610;font:12px Georgia,serif;
  background:radial-gradient(ellipse at 20% 30%,rgba(90,50,20,.35),transparent 40%),radial-gradient(ellipse at 80% 70%,rgba(70,30,10,.3),transparent 45%),linear-gradient(90deg,#b9a27c,#cdb88f 48%,#8a7350 50%,#cdb88f 52%,#b9a27c)}
.dk-pages h3{font:600 17px Georgia,serif;color:#5a0a14;margin:0 0 6px;letter-spacing:.5px}
.dk-ins{color:#c4102c;text-shadow:0 0 6px rgba(255,30,60,.8),0 0 1px #ff6070;font-style:italic}
.dk-spell{border-top:1px solid rgba(90,20,20,.35);padding:5px 0}.dk-spell b{color:#3a0a0e}.dk-spell small{opacity:.8}
.dk-req{font-size:11px;color:#5a2a1a}.dk-cat{font:600 12px Georgia,serif;color:#8a0a1e;margin-top:8px;text-transform:uppercase;letter-spacing:1px}
.dk-meter{height:10px;border-radius:5px;background:#2a1a12;overflow:hidden;border:1px solid #5a2a1a}.dk-meter i{display:block;height:100%;background:linear-gradient(90deg,#6a0a20,#d0103a,#ff4060)}
.dk-cover{position:absolute;inset:0;border-radius:10px;transform-origin:left center;background:radial-gradient(circle at 50% 45%,#3a0a14,#14040a 60%,#070103);border:2px solid #4a0a16;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;z-index:3;pointer-events:none}
.dk-book.opening .dk-cover{animation:dkOpen 1s ease-in forwards}.dk-book.closing .dk-cover{animation:dkClose .55s ease-out forwards}
@keyframes dkOpen{0%{transform:rotateY(0)}100%{transform:rotateY(-178deg);opacity:0}}@keyframes dkClose{0%{transform:rotateY(-178deg);opacity:0}100%{transform:rotateY(0);opacity:1}}
.dk-book.opening .dk-pages{animation:dkGlow 1.2s ease-out}@keyframes dkGlow{0%{filter:brightness(.3)}100%{filter:none}}
.dk-btn{background:#3a0a14;color:#ffd0d6;border:1px solid #8a1a2e;border-radius:6px;padding:3px 8px;font:12px system-ui;cursor:pointer}.dk-btn:hover{background:#5a0e1e}
#dkBar #dkFill{background:linear-gradient(90deg,#5a0a1c,#d0103a,#ff4a66)}`;document.head.appendChild(st);}
function dkSigilSVG(sz,col){let d='';for(let q=0;q<7;q++){const a=q*TAU/7*3-Math.PI/2;d+=(q?'L':'M')+(50+Math.cos(a)*34).toFixed(1)+' '+(50+Math.sin(a)*34).toFixed(1);}
  let ticks='';for(let k=0;k<21;k++){const a=k/21*TAU;ticks+=`<line x1="${(50+Math.cos(a)*42).toFixed(1)}" y1="${(50+Math.sin(a)*42).toFixed(1)}" x2="${(50+Math.cos(a)*47).toFixed(1)}" y2="${(50+Math.sin(a)*47).toFixed(1)}"/>`;}
  return`<svg width="${sz}" height="${sz}" viewBox="0 0 100 100" fill="none" stroke="${col}" stroke-width="2"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="40"/><path d="${d}Z"/><circle cx="50" cy="50" r="8"/>${ticks}</svg>`;}
const DK_CATS=[['Manifestação',['mira_darkhold','mira_purificacao']],['Invocações',['mira_dk_invocacao']],['Aprisionamento e maldições',['mira_dk_correntes','mira_dk_maldicao']],['Rituais e selos',['mira_dk_ritual','mira_dk_selo']]];
function renderDarkholdBook(cat,tabs){const M=cat.M,dk=M.dk;if(!dk)return`<h2>Darkhold</h2>${tabs}<p>Disponível apenas para a Mira.</p>`;const anim=cat._dkAnim||'';cat._dkAnim='';
  const sp=id=>{const D=ABILITY_DEFS[id],S=M.st.get(id),req=[D.proibido?'Manifestação Sombria ativa':'sem requisito de manifestação',`energia ${M.cost(D)}`,D.recarga?`recarga ${D.recarga} s`:null,D.corrupcao?`corrupção +${D.corrupcao}`:null,`nível ${S?S.level:1}/7`].filter(Boolean).join(' · ');
    return`<div class="dk-spell"><b>${D.nome}</b> <small>· ${D.nomeEn||''}</small> <button class="dk-btn" data-act="dk" data-v="ab:${id}" style="float:right">Ver no Grimório</button><div>${D.desc}</div><div class="dk-req">Requisitos: ${req}</div></div>`;};
  const left=`<div><div style="display:flex;gap:10px;align-items:center">${dkSigilSVG(54,'#8a0a1e')}<div><h3>Darkhold</h3><div class="dk-ins">Liber Damnatorum — o livro dos condenados</div></div></div>
    <p>Cada página cobra um preço. O poder cresce com a corrupção — e a corrupção cresce com o poder.</p>
    <div class="dk-cat">Corrupção mágica</div><div class="dk-meter"><i style="width:${dk.corr.toFixed(0)}%"></i></div>
    <div class="dk-req">${Math.round(dk.corr)}/100 · estado: <b>${dk.tier()}</b> · consequências ${dk.cons?'ativas':'desligadas (modo de testes)'}</div>
    <div class="dk-req" style="margin-top:4px">Acima de 30: feitiços custam mais energia. Acima de 50: resistência mental e mágica menores. Acima de 40: NPCs se inquietam e a visão escurece. Acima de 60: feitiços proibidos podem ficar instáveis. A potência cresce com a corrupção. Reduza com repouso, Purificação ou encerrando a manifestação.</div>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="dk-btn" data-act="dk" data-v="toggle">${dk.active?'Encerrar manifestação (V)':'Manifestar (V)'}</button><button class="dk-btn" data-act="dk" data-v="cons">${dk.cons?'Desligar consequências (testes)':'Ligar consequências'}</button><button class="dk-btn" data-act="dk" data-v="close">Fechar o livro</button></div>
    <div class="dk-cat">Manifestação</div>${DK_CATS[0][1].map(sp).join('')}
    </div>`;
  const right=`<div>${DK_CATS.slice(1).map(([n,ids])=>`<div class="dk-cat">${n}</div>${ids.map(sp).join('')}`).join('')}<div class="dk-ins" style="margin-top:10px">“O que é escrito aqui não se apaga — apenas se esconde.”</div></div>`;
  return`<h2>Darkhold <small class="sub">seção proibida do Grimório</small></h2>${tabs}<div class="dk-wrap"><div class="dk-book ${anim}"><div class="dk-cover">${dkSigilSVG(160,'#c4102c')}</div><div class="dk-pages">${left}${right}</div></div></div>`;}
function dkCatalogAct(cat,v){const M=cat.M,dk=M.dk;if(!dk)return false;
  if(v==='toggle'){cat.g.toggleCatalog(false);dk.press();return true;}
  if(v==='cons'){dk.cons=!dk.cons;const c=document.getElementById('chkDkCons');if(c)c.checked=dk.cons;return false;}
  if(v==='close'){const b=cat.el.querySelector('.dk-book');if(b){b.classList.remove('opening');b.classList.add('closing');}setTimeout(()=>{cat.tab='hab';cat.render();},560);return true;}
  if(v.startsWith('ab:')){cat.sel=v.slice(3);cat.tab='hab';return false;}return false;}
window.renderDarkholdBook=renderDarkholdBook;window.ringTheme=ringTheme;

// 8P.10 Painel de testes e visualizador de orientações por forma
function initTraining13c(g){const $=id=>document.getElementById(id);if(!$('btnDkTest'))return;const DK=()=>g.abilities&&g.abilities.dk;
  $('btnDkTest').onclick=()=>{const d=DK();if(!d){g.hud.toast('Darkhold','Disponível para a Mira.');return;}if(d.active)d.deactivate();else d.activate();g.hud.toast('Manifestação Sombria',d.active?'Ativada (sem ritual, para testes).':'Desativada.');};
  $('chkDkCons').onchange=e=>{const d=DK();if(d)d.cons=e.target.checked;g.hud.toast('Corrupção',e.target.checked?'Consequências ativas.':'Consequências negativas desligadas.');};
  $('rngDkCorr').oninput=e=>{$('lblDkCorr').textContent=e.target.value;const d=DK();if(d)d.corr=+e.target.value;};
  $('btnDkZero').onclick=()=>{const d=DK();if(d){d.corr=0;$('rngDkCorr').value=0;$('lblDkCorr').textContent='0';}g.hud.toast('Corrupção','Zerada.');};}
window.initTraining13c=initTraining13c;
// instantâneos das 16 vistas de uma forma (usado pelo visualizador e pelos testes)
function orientSnapshots(id,form){const D=CHARACTER_DEFS[id],ch=new Character(D,5000,5000);if(form&&D.forms[form])ch.form=form;ch.controller={intent:()=>({mx:0,my:0,run:false,aim:Math.PI/2})};
  for(let i=0;i<40;i++){ch.update(1/60,STUB_WORLD);if(ch.updateHair)ch.updateHair(1/60);}const out=[];
  for(const V of ORIENT16){const cv=makeCanvas(90,110),c=cv.getContext('2d');ch.hipYaw=ch.chestYaw=ch.headYaw=V.yaw;ch._bodyYaw=V.yaw;
    if(ch.dir16){ch.dir16.idx={hipYaw:V.k,chestYaw:V.k,headYaw:V.k};ch.dir16.disp={hipYaw:V.yaw,chestYaw:V.yaw,headYaw:V.yaw};ch.dir16.awayK=V.away?1:0;ch._awayK=ch.dir16.awayK;}
    ch.hairSim=null;for(let i=0;i<90;i++){ch.computePose(1,i/60);if(ch.updateHair)ch.updateHair(1/60);}c.setTransform(2.2,0,0,2.2,45-5000*2.2,100-5000*2.2);ch.drawShadow(c,1);CharacterRenderer.draw(c,ch,ch.computePose(1,0.5),0.5);out.push(cv);}
  return out;}
window.orientSnapshots=orientSnapshots;
