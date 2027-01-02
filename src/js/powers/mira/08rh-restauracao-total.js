/* ---------- 8RH. RESTAURAÇÃO TOTAL E IMUNIDADE NAS TRANSFORMAÇÕES (pedido do usuário, 20/12/2026) ----------
   - Restauração Total (Caos Absoluto, manifestações supremas): a Mira gasta toda a energia, concentra uma esfera escarlate que cresce
     entre as mãos e depois a solta aos poucos numa onda LENTA que percorre a cidade inteira restaurando cada objeto registrado
     (destruídos, danificados, deslocados e carcaças), fachadas, marcas no chão, incêndios e alterações da realidade. Durante tudo isso
     a Mira fica parada, não usa outros poderes e é imune a ataques. Nada é duplicado: só volta o que tem registro de estado original,
     e lugares ocupados por alguém ficam para a próxima passagem da onda.
   - Imunidade nas transformações: durante a transformação (Caos Absoluto, Darkhold e o retorno à forma normal) e por 4 s depois,
     a Mira não recebe dano. */

// 8RH.1 Imunidade nas transformações
const TRANS_IDS=['mira_dk_ativar','mira_abs_ativar','mira_abs_retorno'];
const TRANS_IMMUNE=4;
{const IV=Combatant.prototype.invulnerable;Combatant.prototype.invulnerable=function(){if(IV.call(this))return true;const o=this.o,M=o&&o.abilities;if(!M||!M.runs)return false;
  if(M._xrest||(o._transImmune||0)>this.g.combat.time)return true;return M.runs.some(r=>TRANS_IDS.includes(r.id)||r.id==='mira_x_restauracao_total');};
 const mark=o=>{if(o&&o.combat&&o.combat.alive)o._transImmune=o.combat.g.combat.time+TRANS_IMMUNE;};
 const AA=AbsoluteManager.prototype.activate;AbsoluteManager.prototype.activate=function(...a){const r=AA.apply(this,a);if(this.active)mark(this.o);return r;};
 const AD=AbsoluteManager.prototype.deactivate;AbsoluteManager.prototype.deactivate=function(...a){const was=this.active,r=AD.apply(this,a);if(was&&!this.active&&this.o.combat.alive)mark(this.o);return r;};
 const DA=DarkholdManager.prototype.activate;DarkholdManager.prototype.activate=function(...a){const r=DA.apply(this,a);if(this.active)mark(this.o);return r;};
 const DD=DarkholdManager.prototype.deactivate;DarkholdManager.prototype.deactivate=function(...a){const was=this.active,r=DD.apply(this,a);if(was&&!this.active&&this.o.combat.alive)mark(this.o);return r;};}

// 8RH.2 Restauração Total
Object.assign(ABILITY_DEFS,{
  mira_x_restauracao_total:XD('mira_x_restauracao_total',{nome:'Restauração Total',nomeEn:'Total Restoration',categoria:'absoluto',sub:'Manifestações supremas',ativacao:'toque',alvo:'proprio',alcance:0,
    custo:0,recarga:120,preparo:3.5,recuperacao:0.6,anim:'charge',moveMul:0,canais:['maos','concentracao'],cancelaEm:['derrota'],consumoTxt:'toda a energia (precisa de pelo menos metade)',
    desc:'A Mira gasta toda a energia e concentra uma esfera escarlate brilhante que cresce entre as mãos. Depois a solta aos poucos: uma onda lenta percorre a cidade inteira e restaura cada objeto destruído, danificado ou deslocado, as carcaças, as fachadas, as marcas no chão, os incêndios e as alterações da realidade. Enquanto a onda avança, a Mira fica parada, não usa outros poderes e é imune a ataques.',
    vfx:'Esfera escarlate crescendo entre as mãos, fluxo contínuo de energia até a frente da onda, destroços voltando ao lugar',sfx:'Acorde grave crescente e pulsos a cada objeto restaurado',ambiente:'Restaura tudo o que tem registro do estado original; nada é duplicado',
    evolucao:'—',origem:X_ORIG('Pedido do usuário; inspirada na restauração de Westview (WandaVision)',false)}),
});
{const A=CHARACTER_DEFS.mira.abilities;if(!A.disponiveis.includes('mira_x_restauracao_total'))A.disponiveis.push('mira_x_restauracao_total');const S=A.sets[XS_SET_IDX];if(S&&!S.includes('mira_x_restauracao_total'))S.push('mira_x_restauracao_total');}
{const CK=AbilityManager.prototype.check;AbilityManager.prototype.check=function(def){if(this._xrest&&def&&def.id!=='mira_absoluto')return'concentrada na Restauração Total';const w=CK.call(this,def);if(w)return w;
  if(def&&def.id==='mira_x_restauracao_total'&&!this.infinite()){const A=this.o.combat.attrs;if(A.en<A.get('enMax')*0.5)return'energia insuficiente (precisa de pelo menos metade)';}return null;};}
function xRestDist(g,x,y){const W=g.cave&&g.cave.inside?g.world:CONFIG.world;return Math.max(Math.hypot(x,y),Math.hypot(W.width-x,y),Math.hypot(x,W.height-y),Math.hypot(W.width-x,W.height-y));}
const XRT={prepTick(m,r){const o=m.o,u=clamp(r.t/r.def.preparo,0,1),fx=m.g.combat.fx;o._frozen=true;if(Math.random()<0.6)fxConverge(fx,o.x,o.y,(o.z||0)+18,50+70*u,2,[XSC,XGOLD,XWHITE],{dur:0.5,dz:10});
    m._xrestBall={u,t:(m._xrestBall?m._xrestBall.t:0)+1/60};if(!(m.fly&&m.fly.active)&&o.z<4+8*u){o.z=4+8*u;o.vz=0;}if(o===m.g.player)m.g.camera.addTrauma(0.002+0.004*u);},
  execute(m,r){const g=m.g,o=m.o,cs=g.combat,A=o.combat.attrs,en=A.en;if(!m.infinite())A.en=0;const R=xRestDist(g,o.x,o.y)+40;
    const z=Mech.zone(g,{x:o.x,y:o.y,r:R,dur:R/150+2,interval:0,src:o,custom:'xrestore',front:0,speed:150,done:new Set(),step:0,last:0,n:0,busy:new Set(),en,label:r.def.nome,tick:q=>this.tick(m,q)});
    m._xrest=z;m._xrestBall={u:1,t:0,rel:true};o._frozen=true;cs.sfx.play('xRestore',o,1);VFX.impact(cs.fx,o.x,o.y,(o.z||0)+18,{pal:'absoluto',r:20,embers:20,dist:true},1.2);
    m.note(`Restauração Total: a onda vai percorrer a cidade (${Math.round(R/150)} s); a Mira fica parada e imune`);m.gainXp('mira_x_restauracao_total',5);},
  tick(m,z){const g=m.g,o=m.o,cs=g.combat,os=g.objects,dt=Math.max(0,z.age-z.last);if(z.fin)return;z.last=z.age;z.front=Math.min(z.r,z.front+z.speed*dt);o._frozen=true;o.vx=o.vy=0;if(!m.infinite())o.combat.attrs.en=0;
    if(m._xrestBall)m._xrestBall.u=0.9+0.1*Math.sin(z.age*5);
    z.step+=dt;if(z.step>=0.1){z.step=0;const F=z.front;
      // objetos registrados: destruídos, carcaças, danificados e deslocados
      for(const{e,orig}of os.reg.values()){if(z.done.has(e))continue;if(Math.hypot(orig.x-z.x,orig.y-z.y)>F)continue;if(!os.isModified(e)){z.done.add(e);continue;}
        if((e.state==='destruido'||e._wreck)&&xRebuildBlocked(g,e,o)){z.busy.add(e);continue;}z.done.add(e);z.busy.delete(e);const was=e.state;os.restore(e);z.n++;
        if(was==='destruido'){const cols=(MATERIALS[e.props.material]||MATERIALS.concreto).debris||['#999'];VFX.timed(cs.fx,'xrebuild',{x:orig.x,y:orig.y,z:0,dur:0.6,cols,seed:e.id});}
        else if(Math.random()<0.5)VFX.embers(cs.fx,orig.x,orig.y,6,XPAL,2,{spd:20,up:40,grav:-20});}
      // marcas, incêndios e fachadas por onde a onda passa
      const E=os._env;if(E){const inF=(x,y)=>Math.hypot(x-z.x,y-z.y)<=F;E.marks=E.marks.filter(q=>!inF(q.x,q.y));E.fires=E.fires.filter(q=>!inF(q.x,q.y));
        E.fac=E.fac.filter(q=>{if(inF(q.m.x,q.m.y)){const L=q.b._fac,i=L?L.indexOf(q.m):-1;if(i>=0)L.splice(i,1);return false;}return true;});}
      // alterações da realidade (transmutações, criações, temas)
      const RL=g.reality;if(RL&&RL.list)for(const Ent of RL.list.slice()){const a=Ent.area;if(!a||Ent.hex)continue;if(Math.hypot(a.x-z.x,a.y-z.y)<=F){try{RL.revert(Ent);}catch(err){}}}
      // pulso contínuo saindo da esfera em direção à frente
      if(Math.random()<0.6){const an=Math.random()*TAU;VFX.timed(cs.fx,'xdrain',{x:o.x,y:o.y,z:(o.z||0)+18,to:{x:z.x+Math.cos(an)*Math.min(F,160),y:z.y+Math.sin(an)*Math.min(F,160)*0.6+14,z:0},seed:Math.random()*9,dur:0.6,col:XGOLD});}}
    if(z.front>=z.r&&!z.fin){z.fin=true;z.dur=Math.min(z.dur,z.age+1.2);m._xrest=null;m._xrestBall=null;o._frozen=false;o._transImmune=cs.time+1.5;
      m.note(`Restauração Total concluída: ${z.n} objeto(s) restaurado(s)${z.busy.size?` (${z.busy.size} lugar(es) ocupado(s) ficaram sem refazer ; use de novo quando estiverem livres)`:''}`);}}};
ABILITY_BEHAVIORS.mira_x_restauracao_total=XRT;
// se a forma acabar ou a Mira cair, a concentração termina sem deixar a Mira presa
{const DA=AbsoluteManager.prototype.deactivate;AbsoluteManager.prototype.deactivate=function(...a){const M=this.M;if(M._xrest){M._xrest.fin=true;/* a zona ainda roda uma vez antes de sair: sem isto ela congelava a Mira de novo, para sempre */M._xrest.dur=M._xrest.age;M._xrest=null;M._xrestBall=null;this.o._frozen=false;}return DA.apply(this,a);};
 const UP=AbsoluteManager.prototype.update;AbsoluteManager.prototype.update=function(dt){const r=UP.call(this,dt);if(this.M._xrest)this.emptyT=0;return r;};
 const CA=AbilityManager.prototype.cancel;AbilityManager.prototype.cancel=function(r,why){if(r&&r.id==='mira_x_restauracao_total'&&r.phase==='preparacao'){this._xrestBall=null;if(!this._xrest)this.o._frozen=false;}return CA.call(this,r,why);};}
// desenho: esfera crescendo e depois diminuindo, e a onda lenta
Object.assign(ZONE_DRAW,{xrestore(c,z,t,lw){const F=z.front;if(F<2)return;const k=Math.max(0,Math.min(1,(z.dur-z.age)/1));c.save();c.globalCompositeOperation='lighter';
  for(const[w,col,a]of[[10,XSC,0.25],[4,XGOLD,0.5],[1.5,XWHITE,0.7]]){c.strokeStyle=`rgba(${col},${a*k})`;c.lineWidth=w*lw*2;c.beginPath();c.ellipse(z.x,z.y,F,F*0.6,0,0,TAU);c.stroke();}
  c.strokeStyle=`rgba(${XGOLD},${0.55*k})`;c.lineWidth=0.9;const n=Math.min(64,12+Math.floor(F/30));for(let j=0;j<n;j++){const a=j*TAU/n+t*0.05;drawGlyph(c,z.x+Math.cos(a)*F,z.y+Math.sin(a)*F*0.6-5,3,a,j+200);}c.restore();}});
{const D0=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){D0.call(this,c,g,v,cam,t);const M=g.abilities;if(!M)return;const B=M._xrestBall,o=M.o;
  if(B){const p=orbPoint(o),s=4+B.u*16+Math.sin(t*6)*1.2;c.save();c.globalCompositeOperation='lighter';VFX.glow(c,p.x,p.sy,s*3.2,XSC,0.75);VFX.glow(c,p.x,p.sy,s*1.6,XGOLD,0.6);VFX.glow(c,p.x,p.sy,s*0.7,XWHITE,0.95);
    for(let j=0;j<3;j++){c.strokeStyle=`rgba(${[XSC,XGOLD,XWHITE][j]},.6)`;c.lineWidth=0.7;c.beginPath();c.ellipse(p.x,p.sy,s*(1.3+j*0.35),s*(0.55+j*0.2),t*(1+j)*(j%2?-1:1),0,TAU*0.85);c.stroke();}c.restore();}
  // brilho protetor enquanto está imune (transformação ou restauração)
  const cs=g.combat;if(o&&o.combat&&(M._xrest||(o._transImmune||0)>cs.time||M.runs.some(r=>TRANS_IDS.includes(r.id)))){c.save();c.globalCompositeOperation='lighter';const z=o.z||0;c.strokeStyle=`rgba(255,235,200,${0.35+0.15*Math.sin(t*6)})`;c.lineWidth=1/cam.zoom*1.4;c.beginPath();c.ellipse(o.x,o.y-z-16,11,22,0,0,TAU);c.stroke();c.restore();}};}
Object.assign(ICON_COLORS,{mira_x_restauracao_total:'#ffd27a'});
Object.assign(ICON_DRAW,{mira_x_restauracao_total:XI((c,s)=>{c.beginPath();c.arc(s/2,s*0.36,s*0.14,0,TAU);c.stroke();for(const r of[0.3,0.42]){c.beginPath();c.ellipse(s/2,s*0.72,s*r,s*r*0.4,0,0,TAU);c.stroke();}c.beginPath();c.moveTo(s/2,s*0.5);c.lineTo(s/2,s*0.66);c.stroke();})});
Object.assign(SFX,{xRestore:(S,o,t,g)=>{S.tone(o,t,{type:'sine',f0:65,f1:130,dur:2.4,g:0.12*g,a:0.6});for(const[f,d]of[[392,0],[494,0.25],[587,0.5],[784,0.75]])S.tone(o,t+d,{type:'sine',f0:f,f1:f,dur:1.6,g:0.03*g,a:0.2});}});
// segurança: se a onda sumir por outro motivo (reinício, limpeza do treino), a Mira não fica presa
{const UP=AbilityManager.prototype.update;AbilityManager.prototype.update=function(dt){const r=UP.call(this,dt);const z=this._xrest;if(z&&!this.g.combat.zones.includes(z)){this._xrest=null;this._xrestBall=null;this.o._frozen=false;}
  if(this.o._frozen&&!this._xrest&&!(this.dim&&this.dim.possess)&&!this.runs.some(q=>q.id==='mira_x_restauracao_total'))this.o._frozen=false;
  if(this._xrestBall&&!this._xrest&&!this.runs.some(q=>q.id==='mira_x_restauracao_total')){this._xrestBall=null;this.o._frozen=false;}return r;};}
// pose de concentração (mãos juntas sustentando a esfera) enquanto a onda percorre a cidade
{const UA=AbilityManager.prototype.upperAnim;AbilityManager.prototype.upperAnim=function(){if(this._xrest)return{name:'charge',u:1};return UA.call(this);};}
// desenho no minimapa (chamado pelo HUD; o envoltório fica em ui/08za, depois do HUD)
function xRestMini(c,g,s){const M=g.abilities,z=M&&M._xrest;if(!z||z.front<2)return;const t=g.t;c.save();
  c.fillStyle='rgba(255,60,90,.12)';c.beginPath();c.arc(z.x*s,z.y*s,z.front*s,0,TAU);c.fill();
  c.strokeStyle=`rgba(255,210,122,${0.75+0.25*Math.sin(t*6)})`;c.lineWidth=2;c.beginPath();c.arc(z.x*s,z.y*s,z.front*s,0,TAU);c.stroke();
  c.strokeStyle='rgba(255,60,90,.7)';c.lineWidth=4;c.globalAlpha=0.35;c.beginPath();c.arc(z.x*s,z.y*s,z.front*s,0,TAU);c.stroke();c.restore();}
