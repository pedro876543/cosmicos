/* ---------- 8RJ. RAJADA CARREGADA NO BOTÃO ESQUERDO (pedido do usuário, 20/12/2026) ----------
   Clique rápido: os disparos carmesins de sempre (sequência de 3). Segurar o botão esquerdo: depois do primeiro disparo, a Mira junta
   energia entre as mãos e a rajada cresce enquanto o botão fica pressionado (até 2,6 s). Só enquanto cresce, a energia vai sendo
   gasta (até 36 no total). Ao soltar, a rajada sai maior, mais forte, mais longe e explode no impacto conforme a carga.
   Segurar não dispara mais em sequência automática: o botão segurado passou a ser a carga. */
const RCJ={hold:0.24,full:2.6,drain:14,min:0.08};
function rcPal(o){const M=o.abilities;return M&&M._abs&&M._abs.active?VFX_PAL.absoluto:miraPal(o);}
function rcCan(g,p){const cb=p.combat,M=p.abilities,d=M&&M.dim;if(g.state!=='playing'||!cb.alive||!cb.can('act')||cb.defending||p.carrying)return false;
  if(M&&(M.targeting||M.runBusy('maos')||(M.tk&&M.tk.grip&&M.tk.grip.length)))return false;if(d&&(d.placing||d.possess||d.astral))return false;if(M&&M.hexm&&M.hexm.placing)return false;
  try{if(CtxMenu.isOpen)return false;}catch(e){}return true;}
{const PA=CombatSystem.prototype.playerAttack;CombatSystem.prototype.playerAttack=function(){const p=this.g.player,cb=p.combat,had=cb.holdFire;PA.call(this);
  if(p.def&&p.def.basico==='disparos'&&cb.holdFire&&!had&&!cb._rc)cb._lmb={t0:this.time};};}
{const PC=CombatSystem.prototype.playerControl;CombatSystem.prototype.playerControl=function(dt){const g=this.g,p=g.player,cb=p.combat,isM=p.def&&p.def.basico==='disparos';
  if(isM)cb.holdFire=false; // segurar carrega em vez de repetir os disparos
  PC.call(this,dt);if(!isM)return;const down=g.input.mouse.buttons[0];
  if(cb._rc){const R=cb._rc;if(!rcCan(g,p)||(cb.action&&cb.action.kind!=='bolt')){this.rcCancel(p);return;}
    if(!down){this.rcRelease(p);return;}this.rcTick(p,dt);return;}
  if(!down){cb._lmb=null;return;}
  if(cb._lmb&&this.time-cb._lmb.t0>=RCJ.hold&&!cb.action&&rcCan(g,p)){cb._lmb=null;cb._rc={c:0,t:0,acc:0,stage:0};this.sfx.play('rcStart',p,0.7);}};}
CombatSystem.prototype.rcTick=function(p,dt){const cb=p.combat,R=cb._rc,M=p.abilities,g=this.g,fx=this.fx;R.t+=dt;
  if(R.c<1){
    if(cb.spend(RCJ.drain*dt)){R.c=Math.min(1,R.c+dt/RCJ.full);R.starve=0;}
    else if(!R.starve){R.starve=1;this.fx.text(p.x,p.y,46,'sem energia para crescer','#ffd27a',10,1);}}
  const st=R.c>=1?3:R.c>=0.5?2:R.c>=0.15?1:0;if(st>R.stage){R.stage=st;const q=orbPoint(p);fx.burst('cOrbStage',q.x,q.y,q.z,{scale:0.5+st*0.35});this.sfx.play('orbStage',p,0.8);}
  R.acc+=dt;if(R.acc>0.05){R.acc=0;const q=orbPoint(p),pal=rcPal(p);fxConverge(fx,q.x,q.y,q.z,8+R.c*26,1+Math.round(R.c*3),[pal.mid,pal.core||pal.mid],{dur:0.24,size:0.9});
    if(R.c>0.6&&Math.random()<0.4)VFX.embers(fx,q.x,q.y,q.z,pal,1,{spd:30,up:20,grav:-10});}
  if(R.c>=1&&p===g.player)g.camera.addTrauma(0.0015);};
CombatSystem.prototype.rcCancel=function(p){const cb=p.combat;if(!cb._rc)return;const q=orbPoint(p);VFX.dissipate(this.fx,q.x,q.y,q.z,3+cb._rc.c*6,rcPal(p));cb._rc=null;cb._lmb=null;};
CombatSystem.prototype.rcRelease=function(p){const cb=p.combat,R=cb._rc,g=this.g,M=p.abilities;cb._rc=null;cb._lmb=null;if(R.c<RCJ.min){const q=orbPoint(p);VFX.dissipate(this.fx,q.x,q.y,q.z,3,rcPal(p));return;}
  const c=R.c,pw=M?M.power():1,a=this.playerAim(),q0=orbPoint(p);this.snapAim(p,a);
  const dmg=lerp(14,72,c)*pw,rad=lerp(3.6,11,c),area=lerp(16,72,c)*Math.min(pw,1.6);
  const pr=this.projectiles.fire(p,'disparo_carmesim_forte',a,{damage:dmg,force:lerp(220,620,c),objForce:lerp(2600,9000,c),speed:lerp(520,450,c),range:lerp(320,440,c),radius:rad,hitRadius:rad+1.6,ability:'basico',tag:'rajada',
    onEnd:(qq,why)=>{if(why==='block')return;if(why==='fizzle'&&c<0.5)return;Mech.explosion(g,p,qq.x,qq.y,area,dmg*0.45,{exclude:[p],force:lerp(140,520,c),fx:c>0.5?'cBurst':'cBurstSmall',z:qq.z,label:'Rajada carmesim carregada',stagger:0.2+c*0.4});
      if(c>0.5){g.combat.fx.burst('cSmoke',qq.x,qq.y,qq.z,{scale:0.5+c*0.6});if(g.objects&&typeof envMark==='function')try{envMark(g.objects,qq.x,qq.y,area*0.35,0.6+c*0.4);}catch(e){}g.camera.addTrauma(0.15+c*0.25);}}});
  if(pr){pr.x=q0.x+Math.cos(a)*3;pr.y=q0.y+Math.sin(a)*3;pr.z=clamp(q0.z,9,14);pr.trail.length=0;}
  this.fx.burst('cMuzzleBig',q0.x,q0.y,q0.z,{dir:a,scale:0.7+c*0.9});this.sfx.play(c>0.5?'rcBig':'chaosShot2',p,0.6+c*0.5);
  if(c>0.5){p.vx-=Math.cos(a)*60*c;p.vy-=Math.sin(a)*60*c;g.camera.addTrauma(0.1+c*0.2);}
  cb.action={kind:'bolt',def:{name:'Rajada carregada',combo:3,hand:0,windup:0,recover:0.18+c*0.2,cd:0.25,cost:0,moveMul:0.6,proj:null},t:0,phase:'recover',aim:a,total:0.18+c*0.2};};
// pose de carga (mãos juntas) e passo mais lento enquanto carrega
{const UA=Combatant.prototype.upperAnim;Combatant.prototype.upperAnim=function(){if(this._rc)return{name:'charge',u:0.2+this._rc.c*0.8};return UA.call(this);};
 const SM=Combatant.prototype.speedMul;Combatant.prototype.speedMul=function(){return SM.call(this)*(this._rc?0.55:1);};
 const SL=Combatant.prototype.stateLabel;Combatant.prototype.stateLabel=function(){if(this.alive&&this._rc)return`Carregando rajada (${Math.round(this._rc.c*100)}%)`;return SL.call(this);};}
// esfera entre as mãos
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);const p=g.player,R=p&&p.combat&&p.combat._rc;if(!R)return;
  const q=orbPoint(p),pal=rcPal(p),s=2.5+R.c*9+Math.sin(t*(8+R.c*10))*(0.4+R.c*0.8);c.save();c.globalCompositeOperation='lighter';
  VFX.ground(c,p.x,p.y,s*6,pal.mid,0.25+R.c*0.2,q.z);VFX.glow(c,q.x,q.sy,s*3,pal.mid,0.55+R.c*0.25);VFX.glow(c,q.x,q.sy,s*1.4,pal.core||pal.mid,0.8);VFX.glow(c,q.x,q.sy,s*0.55,'255,245,235',0.95);
  if(R.c>0.3){c.strokeStyle=`rgba(${pal.mid},${0.35+R.c*0.3})`;c.lineWidth=0.7;for(let j=0;j<1+Math.round(R.c*2);j++){c.beginPath();c.ellipse(q.x,q.sy,s*(1.3+j*0.3),s*(0.5+j*0.15),t*(2+j)*(j%2?-1:1),0,TAU*0.8);c.stroke();}}
  c.restore();};}
Object.assign(SFX,{rcStart:(S,o,t,g)=>S.tone(o,t,{type:'sine',f0:180,f1:320,dur:0.5,g:0.05*g,a:0.1}),
  rcBig:(S,o,t,g)=>{S.tone(o,t,{type:'sawtooth',f0:220,f1:70,dur:0.45,g:0.09*g,a:0.01});S.tone(o,t,{type:'sine',f0:90,f1:45,dur:0.6,g:0.12*g,a:0.01});}});
