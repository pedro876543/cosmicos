/* ---------- 8Z. OPÇÕES DE EFEITOS, CONTROLES DE PODER DO SANDBOX E IDENTIDADE VISUAL DO CAOS ABSOLUTO (ETAPA 15D) ----------
   - Configurações (menu e pausa): menos partículas, tremores de câmera reduzidos e flashes intensos reduzidos (FXOPT).
   - Sandbox (pausa, modo de treinamento): alcance, duração, consumo, recarga, resistência mágica dos alvos, quantidade de alvos,
     danos ambientais e amplificação da manifestação; botão de energia infinita com domínio máximo e treino da Liberação Suprema.
     Valem só para a personagem jogável; os limites estruturais do mapa não mudam.
   - Durante o Caos Absoluto, a barra de energia e o Grimório ganham a identidade visual da manifestação (o círculo já a tem, 8RB). */
const FXOPT={particles:1,shake:1,flash:1};
function fxoptApply(s){FXOPT.particles=s.fxPart?0.5:1;FXOPT.shake=s.fxShake?0.35:1;FXOPT.flash=s.fxFlash?0.35:1;}
{const TU=VFX.tune;VFX.tune=function(){const r=TU.apply(this,arguments);if(FXOPT.particles<1&&this.lockQ==null)this.q=Math.min(this.q,0.5);return r;};
 const BU=FxSystem.prototype.burst;FxSystem.prototype.burst=function(name,x,y,z,o={}){if(FXOPT.particles<1)o=Object.assign({},o,{scale:(o.scale||1)*FXOPT.particles});return BU.call(this,name,x,y,z,o);};
 const TR=Camera.prototype.addTrauma;Camera.prototype.addTrauma=function(a){return TR.call(this,a*FXOPT.shake);};
 const GL=VFX.glow;VFX.glow=function(c,x,y,r,col,a,...rest){if(FXOPT.flash<1&&a>0.45)a=0.45+(a-0.45)*FXOPT.flash;return GL.call(this,c,x,y,r,col,a,...rest);};
 const AC=AbsoluteManager.prototype.activate;AbsoluteManager.prototype.activate=function(...a){const r=AC.apply(this,a);this.flashT*=FXOPT.flash;if(this.o===this.g.player)document.body.classList.add('abs-on');return r;};
 const DA=AbsoluteManager.prototype.deactivate;AbsoluteManager.prototype.deactivate=function(...a){const r=DA.apply(this,a);if(this.o===this.g.player&&!this.active)document.body.classList.remove('abs-on');return r;};}
const FXOPT_IDS=[['fxPart','optFxPart','chkFxPart'],['fxShake','optFxShake','chkFxShake'],['fxFlash','optFxFlash','chkFxFlash']];
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a),s=this.settings,$=id=>document.getElementById(id);
   for(const[k,...ids]of FXOPT_IDS){if(s[k]===undefined)s[k]=false;for(const id of ids){const el=$(id);if(el)el.onchange=e=>{s[k]=e.target.checked;this.applySettings();};}}fxoptApply(s);sbxBind(this);return r;};}
{const A=Game.prototype.applySettings;Game.prototype.applySettings=function(){const r=A.call(this),s=this.settings;fxoptApply(s);for(const[k,...ids]of FXOPT_IDS)for(const id of ids){const el=document.getElementById(id);if(el)el.checked=!!s[k];}return r;};}
{const BM=Game.prototype.bindMenu;Game.prototype.bindMenu=function(...a){const r=BM.apply(this,a),s=this.settings;for(const[k,id]of FXOPT_IDS){const el=document.getElementById(id);if(el){el.checked=!!s[k];el.onchange=e=>{s[k]=e.target.checked;fxoptApply(s);};}}return r;};}
// troca de personagem/derrota: a identidade visual acompanha o estado real
{const F=Game.prototype.frame;Game.prototype.frame=function(...a){const M=this.abilities,on=!!(M&&M._abs&&M._abs.active);if(on!==document.body.classList.contains('abs-on'))document.body.classList.toggle('abs-on',on);return F.apply(this,a);};}

// Controles de poder do sandbox
const SBX_DEF={rangeMul:1,durMul:1,costMul:1,cdMul:1,resMag:0,alvosAdd:0,envMul:1,absMul:1};
const SBX_UI=[['rangeMul','sbxRange','Alcance ×',0.5,2,0.1],['durMul','sbxDur','Duração ×',0.5,2,0.1],['costMul','sbxCost','Consumo ×',0,2,0.1],['cdMul','sbxCd','Recarga ×',0,2,0.1],
  ['resMag','sbxRes','Resistência mágica dos alvos +',0,0.9,0.1],['alvosAdd','sbxAlvos','Alvos +',0,4,1],['envMul','sbxEnv','Danos ambientais ×',0,3,0.25],['absMul','sbxAbs','Amplificação da manifestação ×',0.5,2,0.1]];
const sbx=(M)=>{const g=M&&M.g;return g&&M.o===g.player&&g.training&&g.training.sbx||null;};
function sbxBind(g){const T=g.training;T.sbx=Object.assign({},SBX_DEF,T.sbx||{});const $=id=>document.getElementById(id);
  for(const[k,id]of SBX_UI){const el=$(id),lb=$(id+'V');if(!el)continue;el.value=T.sbx[k];if(lb)lb.textContent=(+T.sbx[k]).toFixed(k==='alvosAdd'?0:2);el.oninput=e=>{T.sbx[k]=+e.target.value;if(lb)lb.textContent=T.sbx[k].toFixed(k==='alvosAdd'?0:2);};}
  const rs=$('btnSbxReset');if(rs)rs.onclick=()=>{T.sbx=Object.assign({},SBX_DEF);sbxBind(g);g.hud.toast('Sandbox','Controles de poder no padrão.');};
  const mx=$('btnSbxMax');if(mx)mx.onclick=()=>{const M=g.abilities;T.infiniteEnergy=true;const c=$('chkInfEn');if(c)c.checked=true;for(const id of M.available||[])M.setLevel(id,7);if(g.fillDom)g.fillDom();g.save();g.hud.toast('Sandbox','Energia infinita e domínio máximo em todas as habilidades.');};
  const tr=$('btnSbxSup');if(tr)tr.onclick=()=>{if(g.charId!=='mira'){g.hud.toast('Treino','A Liberação Suprema é da Mira.');return;}if(g.state==='paused')g.setPaused(false);g.training14.start('mira_x_suprema','mira');};}
{const RC=AbilityManager.prototype.reach;AbilityManager.prototype.reach=function(def){const v=RC.call(this,def),S=sbx(this);return S?v*S.rangeMul:v;};
 const DM=AbilityManager.prototype.dom;AbilityManager.prototype.dom=function(id,key){const v=DM.call(this,id,key),S=sbx(this);if(!S)return v;if(key==='alcance')return v*S.rangeMul;if(key==='duracao')return v*S.durMul;if(key==='alvos')return v+S.alvosAdd;return v;};
 const CO=AbilityManager.prototype.cost;AbilityManager.prototype.cost=function(def){const v=CO.call(this,def),S=sbx(this);return S?Math.round(v*S.costMul*10)/10:v;};
 const FI=AbilityManager.prototype.finalize;AbilityManager.prototype.finalize=function(r){const out=FI.call(this,r),S=sbx(this);if(S&&S.cdMul!==1){const s=this.st.get(r.id);if(s)s.cd*=S.cdMul;}return out;};
 const PW=AbilityManager.prototype.power;AbilityManager.prototype.power=function(){const p=PW.call(this),S=sbx(this);if(!S||S.absMul===1||!(this._abs&&this._abs.active))return p;const base=(this.g.training.intMul)||1;return Math.min(X_POWER_CAP*base,p*Math.pow(ABS_MOD.power,S.absMul-1));};
 const SE=CombatSystem.prototype.spawnEnemy;CombatSystem.prototype.spawnEnemy=function(...a){const e=SE.apply(this,a);if(e&&e.combat)e.combat.attrs._hostile=true;return e;};
 const AG=Attributes.prototype.get;Attributes.prototype.get=function(k){const v=AG.call(this,k);if(k==='resMagica'&&this._hostile){const g=window.SWP,S=g&&g.training&&g.training.sbx;if(S&&S.resMag)return clamp(v+S.resMag,-1,0.95);}return v;};
 const TO=DamageSystem.prototype.toObject;DamageSystem.prototype.toObject=function(e,h){const g=this.g,S=g.training&&g.training.sbx;if(S&&S.envMul!==1&&h&&h.source===g.player)h=Object.assign({},h,{amount:(h.amount||0)*S.envMul,objForce:h.objForce!=null?h.objForce*S.envMul:h.objForce});return TO.call(this,e,h);};}
// categoria Manifestações supremas no círculo, depois de Restauração
{const L=CATEGORY_DEFS.mira,i=L.findIndex(c=>c.id==='restauraX');L.splice(i<0?L.length:i+1,0,
  {id:'supremasX',nome:'Manifestações supremas',icone:'mira_x_suprema',sets:[XS_SET_IDX],desc:'Caos Absoluto: avatar, julgamento, domínio, probabilidade extrema e Liberação Suprema.'});}
