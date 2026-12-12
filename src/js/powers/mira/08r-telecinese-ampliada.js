/* ---------- 8R. PS V0.13.1 — AMPLIAÇÃO DA CAPACIDADE TELECINÉTICA ----------
   Desde o domínio 1 a Mira ergue pessoas, NPCs, inimigos, objetos urbanos, pedras, blocos de concreto, placas, semáforos, postes e
   veículos de porte de carro/caminhonete; elementos presos ao chão são arrancados. Edifícios, casas, pontes, grandes estruturas e
   elementos do mapa continuam fora (TK_FIXED, limite de tamanho). O domínio melhora alvos simultâneos, alcance, precisão, velocidade,
   arremesso e eficiência. Objetos pesados têm mais inércia sem ficarem lentos. Sandbox: telecinese sem consumo e alvos extras. */
TK_LEVELS.splice(0,TK_LEVELS.length,
  {mass:4000,n:2,range:190,throw:1,speed:6,res:0,eff:1,label:'pessoas, objetos urbanos e veículos'},
  {mass:4500,n:3,range:205,throw:1.12,speed:6.5,res:0.1,eff:0.94,label:'3 alvos'},
  {mass:5000,n:3,range:220,throw:1.25,speed:7,res:0.2,eff:0.88,label:'mais alcance e força'},
  {mass:6000,n:4,range:235,throw:1.4,speed:7.5,res:0.3,eff:0.83,label:'4 alvos'},
  {mass:7000,n:5,range:250,throw:1.6,speed:8,res:0.45,eff:0.78,label:'5 alvos'},
  {mass:9000,n:6,range:270,throw:1.85,speed:8.5,res:0.6,eff:0.73,label:'6 alvos, cargas pesadas'},
  {mass:12000,n:8,range:300,throw:2.2,speed:9,res:0.75,eff:0.68,label:'domínio coletivo em grande escala'});
const TK_UPROOT=new Set(['rock','concreteBlock','bollard','lamp','trafficLight','sign','hydrant','mailbox']),TK_MAX_SIZE=70;
tkLiftableStatic=function(e){if(!(e&&e.isStatic&&e.props&&!e._removed&&e.state!=='destruido'&&e.props.mass>0&&e.sprite&&e.collider))return false;if(TK_FIXED.has(e.kind)&&!TK_UPROOT.has(e.kind))return false;
  const C=e.collider,w=C.type==='rect'?Math.max(C.w,C.h):C.r*2;if(w>TK_MAX_SIZE)return false;return TK_UPROOT.has(e.kind)||['pesado','ancorado','movel'].includes(e.props.mobility);};
// alvos extras do Sandbox
Object.defineProperty(Telekinesis.prototype,'lvl',{configurable:true,get(){const L=TK_LEVELS[this.L-1],x=(this.g.training&&this.g.training.tkExtra)||0;return x?Object.assign({},L,{n:L.n+x}):L;}});
// arrancar elementos presos ao chão (efeito e aviso)
{const CP=Telekinesis.prototype.capture;Telekinesis.prototype.capture=function(e,mode,o2={}){const up=e&&e.isStatic&&e.props&&['ancorado','fixo'].includes(e.props.mobility)&&!e._lifted;this.M._tkFree=true;
   let r;try{r=CP.call(this,e,mode,o2);}finally{this.M._tkFree=false;}
   if(r&&up){const b=r.e,cs=this.g.combat;cs.fx.burst('dust',b.x,b.y,1,{scale:1.2});cs.fx.burst('cSmoke',b.x,b.y,8,{scale:0.5});cs.sfx.play('slam',b,0.4);this.g.camera.addTrauma(0.06);cs.fx.text(b.x,b.y,30,'arrancado','#ffd27a',9);this.M.note(`Telecinese: ${e.name||e.kind} arrancado(a) do chão`);}return r;};
 const UP=Telekinesis.prototype.update;Telekinesis.prototype.update=function(dt){this.M._tkFree=true;try{return UP.call(this,dt);}finally{this.M._tkFree=false;}};
 const PY=AbilityManager.prototype.pay;AbilityManager.prototype.pay=function(n){if(this._tkFree&&this.g.training&&this.g.training.tkFree)return true;return PY.call(this,n);};
 const CO=AbilityManager.prototype.cost;AbilityManager.prototype.cost=function(def){if(this.g.training&&this.g.training.tkFree&&(def.id==='mira_telecinese'||def.id.startsWith('mira_tk_')))return 0;return CO.call(this,def);};}
function initTraining131(g){const $=id=>document.getElementById(id),T=g.training;if(!$('chkTkFree'))return;T.tkFree=false;T.tkExtra=0;
  $('chkTkFree').onchange=e=>{T.tkFree=e.target.checked;g.hud.toast('Telecinese',T.tkFree?'Sem consumo de energia.':'Consumo normal.');};
  $('rngTkX').oninput=e=>{T.tkExtra=+e.target.value;$('rngTkXV').textContent=T.tkExtra;};
  const s=$('selTkLv');if(s)s.innerHTML=TK_LEVELS.map((L,i)=>`<option value="${i+1}">${i+1} · ${DOMINIO_NIVEIS[i]} (${L.n} alvos · ${L.label})</option>`).join('');}
window.initTraining131=initTraining131;window.__tkLift=tkLiftableStatic;
