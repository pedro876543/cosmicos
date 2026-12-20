/* ---------- 8ZB. INTEGRAÇÃO DO TEMPO NO LAÇO DO JOGO — ETAPA 16A ----------
   Cada passo fixo: o núcleo temporal avança (campos, fluxos, ciclos, registro). Atores com tempo próprio diferente de 1
   recebem uma atualização escalada só durante este passo (parados não se atualizam; lentos recebem dt×k; acelerados, k
   subpassos). Atores parados voltam à posição guardada depois da física e da separação da multidão. A pausa dos menus não
   passa por aqui (o jogo só avança no estado 'playing'). Também cria a categoria "Manipulação temporal" no círculo. */
{const F=Game.prototype.fixedUpdate;Game.prototype.fixedUpdate=function(dt){const C=chronoOf(this);C.update(dt);
  if(!C.busy()&&!C.frozenA.size)return F.call(this,dt);
  C.syncActors();const W=this.world,shadow=[],hold=[];
  for(const a of W.dynamic){if(!a.combat)continue;const k=C.k(a);if(k===1)continue;const U=Object.getPrototypeOf(a).update;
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
window.SWP_CHRONO=g=>chronoOf(g);
