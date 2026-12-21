/* ---------- 8ZB. INTEGRAÇÃO DO TEMPO NO LAÇO DO JOGO — ETAPA 16A ----------
   Cada passo fixo: o núcleo temporal avança (campos, fluxos, ciclos, registro). Atores com tempo próprio diferente de 1
   recebem uma atualização escalada só durante este passo (parados não se atualizam; lentos recebem dt×k; acelerados, k
   subpassos). Atores parados voltam à posição guardada depois da física e da separação da multidão. A pausa dos menus não
   passa por aqui (o jogo só avança no estado 'playing'). Também cria a categoria "Manipulação temporal" no círculo. */
{const F=Game.prototype.fixedUpdate;Game.prototype.fixedUpdate=function(dt){const C=chronoOf(this);C.update(dt);if(this._space)this._space.update(dt);if(this._prob)this._prob.update(dt);if(this._realm){this._realm.update(dt);ruptureUpdate(this,dt);rebuildUpdate(this,dt);suppressUpdate(this,dt);}
  const pk=(this._space&&this._space.pocket)||(this._realm&&this._realm.hidden.size)?this.world.dynamic.filter(a=>(a._pocket||a._rHid)&&a.combat&&a!==this.player):[];
  if(!C.busy()&&!C.frozenA.size&&!pk.length)return F.call(this,dt);
  C.syncActors();const W=this.world,shadow=[],hold=[];
  for(const a of pk){shadow.push(a);a.update=function(){this.px=this.x;this.py=this.y;};} // pessoas levadas à dimensão de bolso ficam suspensas lá
  for(const a of W.dynamic){if(!a.combat||a.hasOwnProperty('update'))continue;const k=C.k(a);if(k===1)continue;const U=Object.getPrototypeOf(a).update;
    if(k<=0){shadow.push(a);a.update=function(){this.px=this.x;this.py=this.y;};if(!a._tloop&&a._tfz)hold.push(a);}
    else if(k<1){shadow.push(a);a.update=function(d,w){return U.call(this,d*k,w);};}
    else{const n=Math.ceil(k);shadow.push(a);a.update=function(d,w){for(let i=0;i<n;i++)U.call(this,d*k/n,w);};}}
  try{F.call(this,dt);}finally{for(const a of shadow)delete a.update;}
  for(const a of hold){const Z=a._tfz;if(a.kv){Z.kv.x+=a.kv.x;Z.kv.y+=a.kv.y;a.kv.x=a.kv.y=0;}a.x=a.px=Z.x;a.y=a.py=Z.y;a.vx=a.vy=0;}
};}
{const SA=Chrono.prototype.syncActors;Chrono.prototype.syncActors=function(){const before=new Set(this.frozenA),kept=new Map();for(const a of before)kept.set(a,a._tfz&&a._tfz.kv);SA.call(this);
  for(const a of before)if(!this.frozenA.has(a)){const kv=kept.get(a);if(kv&&a.kv){let x=kv.x,y=kv.y;const m=Math.hypot(x,y);if(m>TLIM.maxImp){x*=TLIM.maxImp/m;y*=TLIM.maxImp/m;}a.kv.x+=x;a.kv.y+=y;}}};}
// categoria no círculo, logo depois de Realidade
{const L=CATEGORY_DEFS.mira,i=L.findIndex(c=>c.id==='realidade');L.splice(i<0?L.length:i+1,0,
  {id:'tempo',nome:'Manipulação temporal',icone:'mira_t_paralisacao',sets:[T_SET_IDX],desc:'Paralisar, desacelerar e acelerar o tempo, reverter entidades e regiões, âncora e ciclo temporal.'});}
window.SWP_CHRONO=g=>chronoOf(g);window.SWP_SPACE=g=>spaceOf(g);
// 16B: categoria "Manipulação espacial" logo depois da temporal; câmera livre dentro da dimensão de bolso
{const L=CATEGORY_DEFS.mira,i=L.findIndex(c=>c.id==='tempo');L.splice(i<0?L.length:i+1,0,
  {id:'espaco',nome:'Manipulação espacial',rotulo:'Espaço',icone:'mira_s_teleporte',sets:[S_SET_IDX],desc:'Teletransporte, distorção e dobra do espaço, deslocamento coletivo, prisão e fenda dimensionais e dimensão de bolso.'});}
{const CP=Camera.prototype.clampPoint;Camera.prototype.clampPoint=function(x,y,world){const g=window.SWP;if(g&&g.player&&g.player._pocket)return{x,y};return CP.call(this,x,y,world);};}
// 16C: categoria "Probabilidades e causalidade" logo depois da espacial
{const L=CATEGORY_DEFS.mira,i=L.findIndex(c=>c.id==='espaco');L.splice(i<0?L.length:i+1,0,
  {id:'prob',nome:'Probabilidades e causalidade',rotulo:'Probabilidade',icone:'mira_p_sorte',sets:[P_SET_IDX],desc:'Sorte extraordinária, azar coletivo, alteração de resultados e manipulação de causalidade. O editor do Hex (T) ganhou fluxo temporal, probabilidades, resistências, regras de poderes, existência de objetos e configurações salvas.'});}
window.SWP_PROB=g=>probOf(g);window.SWP_MECH=Mech;
// 16D: categorias "Realidades alternativas" (depois de Probabilidades) e "Reescrita suprema" (Caos Absoluto, depois das Manifestações supremas)
{const L=CATEGORY_DEFS.mira;let i=L.findIndex(c=>c.id==='prob');L.splice(i<0?L.length:i+1,0,
  {id:'realidades',nome:'Realidades alternativas',icone:'mira_r_travessia',sets:[RALT_SET_IDX],desc:'Travessia e criação de realidades, ruptura, colapso dimensional, reconstrução, identidade, supressão coletiva e renascimento.'});
 i=L.findIndex(c=>c.id==='supremasX');L.splice(i<0?L.length:i+1,0,{id:'supremaR',nome:'Reescrita suprema',icone:'mira_r_suprema',sets:[RSUP_SET_IDX],desc:'Caos Absoluto: Reescrita Suprema — reescreve uma região ou a cidade inteira como outra realidade, ou restaura a original.'});}
window.SWP_REALM=g=>realmOf(g);
