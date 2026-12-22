/* ---------- 11. INTERFACE (HUD) ---------- */
const CONTROLS=[['W A S D','Mover'],['Shift','Correr'],['Mouse','Mirar / olhar'],['Mouse\u00a0esq.','Ataque básico (sequência de 3; Mira: disparos, segure para manter)'],['Mouse\u00a0dir.','Habilidade selecionada'],['R','Habilidade especial (definida no Grimório)'],['Q','Telecinese livre: segure sobre o alvo (Mira)'],['Rolagem\u00a0(com\u00a0alvo)','Altura do alvo · Shift: girar'],['B','Telecinese de precisão'],['X','Barreira Projetada (Mira)'],['E\u00a0(Mira)','Escudo Escarlate voltado para o cursor'],['G\u00a0(Mira)','Voo: liga/desliga · Espaço sobe · Ctrl desce · Shift acelera'],['Z\u00a0(Mira)','Percepção mágica (liga/desliga)'],['T\u00a0(Mira)','Hex: criar (rolagem = tamanho) ou abrir o editor de realidade'],['V\u00a0(Mira)','Seletor de manifestações: forma normal, Darkhold, Caos Absoluto'],['C\u00a0(Mira)','Projeção astral: sair do corpo / voltar'],['Espaço\u00a0(Mira)','Em terra: Impulso Escarlate (esquiva)'],['E','Defesa (segurar)'],['Espaço','Esquiva'],['F','Interagir (segure: inspecionar)'],['Rolagem','Zoom'],['Tab','Painel de informações'],['Esc','Pausa'],['F2','Desempenho']];
{const i=CONTROLS.findIndex(r=>r[0]==='Mouse dir.');CONTROLS.splice(i+1,0,['H','Círculo de categorias (pausa o jogo; clique para escolher)'],['1–0','Habilidade da categoria atual'],['Alt + 1–0','Categoria direta (Alt+Shift: 11 em diante) · repita para trocar de página']);}
class HUD{
  constructor(game){
    this.g=game;const $=id=>document.getElementById(id);this.$=$;
    this.el={hpGhost:$('hpGhost'),hpBar:$('hpBar'),enBar:$('enBar'),status:$('status'),cdMelee:$('cdMelee'),cdShoot:$('cdShoot'),cdDef:$('cdDef'),cdDodge:$('cdDodge'),combatDbg:$('combatDbg'),hp:$('hpFill'),en:$('enFill'),hpT:$('hpTxt'),enT:$('enTxt'),region:$('region'),coords:$('coords'),fps:$('fps'),perf:$('perf'),info:$('info'),infoKv:$('infoKv'),zoom:$('zoomTxt'),insp:$('inspect'),iK:$('inspK'),iT:$('inspT'),iD:$('inspD'),iP:$('inspP'),mm:$('minimap')};
    const ctl=CONTROLS.map(([k,v])=>`<div><span>${v}</span><span>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join(' ')}</span></div>`).join('');
    $('ctlStart').innerHTML=ctl;$('ctlPause').innerHTML=ctl;
    this.showFps=false;this.showPerf=false;this.showInfo=false;this.inspectOpen=null;this.lastRegion='';this.lastCoords='';this.acc=0;
    this.mmBase=null;this.mmC=this.el.mm.getContext('2d');
  }
  buildMinimap(world,chunks){
    const W=200,H=184,d=2,cv=makeCanvas(W*d,H*d),c=cv.getContext('2d'),s=W*d/world.width;
    c.fillStyle='#1b1a20';c.fillRect(0,0,cv.width,cv.height);c.imageSmoothingEnabled=true;
    for(const ch of chunks)c.drawImage(ch.canvas,ch.x*s,ch.y*s,ch.size*s,ch.size*s);
    c.fillStyle='rgba(15,14,20,.18)';c.fillRect(0,0,cv.width,cv.height);
    for(const e of world.entities){if(e.kind==='building'){c.fillStyle=e.pal.roofHex||e.pal.roof;c.fillRect(e.fx*s,e.fy*s,e.w*s,e.d*s);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1;c.strokeRect(e.fx*s,e.fy*s,e.w*s,e.d*s);}
      else if(e.kind==='car'){c.fillStyle='rgba(230,230,235,.55)';c.fillRect(e.fp.x*s,e.fp.y*s,e.fp.w*s,e.fp.h*s);}
      else if(e.kind==='tree'&&e.canopy){c.fillStyle='rgba(38,78,40,.75)';c.beginPath();c.arc(e.x*s,(e.y-e.canopy.y)*s,Math.max(1.5,e.canopy.r*s),0,TAU);c.fill();}
      else if(e.fp&&['container','ruinWall','kiosk'].includes(e.kind)){c.fillStyle='rgba(200,190,170,.8)';c.fillRect(e.fp.x*s,e.fp.y*s,e.fp.w*s,e.fp.h*s);}
      else if(['silo','tank','chimney','column'].includes(e.kind)){c.fillStyle='#d8d4cc';c.beginPath();c.arc(e.x*s,e.y*s,Math.max(1.5,e.r*s),0,TAU);c.fill();}}
    for(const[t,col]of[['magicRuins','rgba(200,90,255,.9)'],['abandoned','rgba(255,170,90,.75)']]){const z=world.blocks.find(b=>b.plan.t===t);if(z){c.strokeStyle=col;c.setLineDash([4,3]);c.lineWidth=1.5;c.strokeRect(z.inner.x*s,z.inner.y*s,z.inner.w*s,z.inner.h*s);c.setLineDash([]);}}
    this.mmBase=cv;this.mmS=s;this.el.mm.width=W*d;this.el.mm.height=H*d;
  }
  npcDebugPanel(){const g=this.g,N=g.npcs,p=g.player,st={},em={};for(const n of N.list){const s=(NPC_STATES[n.brain.stateName]||{}).label;st[s]=(st[s]||0)+1;em[EMOTIONS[n.emotionKey]]=(em[EMOTIONS[n.emotionKey]]||0)+1;}
    const near=N.list.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    let t=`DIAGNÓSTICO DE NPCs\nAtivos: ${N.list.length} (perto ${N.list.filter(n=>n.lod===0).length} · longe ${N.list.filter(n=>n.lod>0).length})\nCaminhos: ${N.stats.paths} calculados · fila ${N.queue.length} · grade ${N.navMs.toFixed(0)} ms\nEstados: ${Object.entries(st).map(([k,v])=>k+' '+v).join(', ')}\nEmoções: ${Object.entries(em).map(([k,v])=>k+' '+v).join(', ')}\nEventos recentes: ${N.log.recent(10).length}\n`;
    if(near){const e=near.emotion;t+=`\nMAIS PRÓXIMO: ${near.name} (${near.cat.label})\nEstado: ${(NPC_STATES[near.brain.stateName]||{}).label} · ${near.ai.activity||''}\nEmoção: ${EMOTIONS[near.emotionKey]} (tensão ${e.stress.toFixed(2)} · curiosidade ${e.curiosity.toFixed(2)} · irritação ${e.irritation.toFixed(2)})\nPercepção: visão ${near.perception.sight.toFixed(0)} px · campo ${(near.perception.fov*57.3).toFixed(0)}° · audição ${near.perception.hearing.toFixed(0)} px\nPercebe: jogador ${near.perceived.player?'sim':'não'} · NPCs ${near.perceived.npcs} · objetos em movimento ${near.perceived.objects}\nTraços: coragem ${near.traits.bravery.toFixed(2)} · curiosidade ${near.traits.curiosity.toFixed(2)} · nervosismo ${near.traits.nervousness.toFixed(2)}\nInventário: ${near.inventory.join(', ')}\nMemórias:\n${near.memory.slice(-5).map(m=>' · '+m.text+(m.by?' (jogador)':'')).join('\n')||' · nenhuma'}`;}
    this.$('npcDbg').textContent=t;}
  drawMinimap(){
    const c=this.mmC,g=this.g,s=this.mmS,p=g.player,v=g.camera.view();
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='copy';c.drawImage(this.mmBase,0,0);c.globalCompositeOperation='source-over';
    c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.5;c.strokeRect(v.x*s,v.y*s,v.w*s,v.h*s);
    for(const e of g.combat.enemies){if(!e.combat.alive)continue;c.fillStyle='#ff3b3b';c.fillRect(e.x*s-2,e.y*s-2,4,4);}
    for(const n of g.npcs.list){c.fillStyle=n.emotionKey==='medo'||n.emotionKey==='panico'?'#ff7070':'#f4efe8';c.fillRect(n.x*s-1.5,n.y*s-1.5,3,3);}
    c.save();c.translate(p.x*s,p.y*s);c.rotate(p.facing);c.fillStyle='#ff4f6e';c.strokeStyle='#fff';c.lineWidth=1.5;
    c.beginPath();c.moveTo(8,0);c.lineTo(-5,-5.5);c.lineTo(-2.5,0);c.lineTo(-5,5.5);c.closePath();c.fill();c.stroke();c.restore();
  }
  flashEnergy(){const b=this.el.enBar;b.classList.remove('warn');void b.offsetWidth;b.classList.add('warn');}
  // Interface de combate (todo quadro): barras com perda atrasada, estados temporários e recuperação das ações
  updateCombat(dt){const g=this.g,el=this.el,p=g.player,cb=p.combat,s=p.stats,hw=(s.hp/s.hpMax*100).toFixed(1)+'%',ew=(s.en/s.enMax*100).toFixed(1)+'%';
    if(hw!==this._hw){el.hp.style.width=hw;el.hpGhost.style.width=hw;el.hpT.textContent=`${Math.ceil(s.hp)} / ${s.hpMax}`;this._hw=hw;}
    if(ew!==this._ew){el.en.style.width=ew;el.enT.textContent=`${Math.round(s.en)} / ${s.enMax}`;this._ew=ew;}
    const sig=[...cb.status.list.keys()].join(',');if(sig!==this._sig){this._sig=sig;el.status.innerHTML=[...cb.status.list.keys()].filter(k=>k!=='derrotado').map(k=>{const D=STATUS_DEFS[k];return`<span style="color:${D.color}">${D.icon} ${D.label}</span>`;}).join('');}
    const A=cb.action,blocked=!cb.can('act'),inf=g.training.infiniteEnergy,en=s.en,set=(e,frac,on,no)=>{const h=(clamp(frac,0,1)*100).toFixed(0)+'%';if(e._h!==h){e.firstChild.style.height=h;e._h=h;}e.classList.toggle('on',!!on);e.classList.toggle('no',!!no);};
    const isB=A&&(A.kind==='melee'||A.kind==='bolt'),bn=p.def&&p.def.basico==='disparos'?'Disparo':'Golpe';set(el.cdMelee,blocked?1:isB?1-A.t/A.total:cb.cd.melee/0.35,isB,false);
    el.cdMelee.children[1].textContent=isB?`${bn} ${A.def.combo}`:bn;
    const SI=g.abilities.slotInfo(g.abilities.selectedId());set(el.cdShoot,!SI?1:SI.cdFrac,SI&&SI.active,SI&&SI.noEnergy&&!SI.active);
    set(el.cdDef,!cb.can('defend')?1:cb.cd.defend/0.15,cb.defending,!inf&&en<1);
    set(el.cdDodge,!cb.can('dodge')?1:cb.cd.dodge/DODGE.cd,A&&A.kind==='dodge',!inf&&en<DODGE.cost);
    if(g.training.showInfo&&((this.cdbAcc=(this.cdbAcc||0)+dt)>0.25)){this.cdbAcc=0;el.combatDbg.textContent=g.combat.debugPanel();}
    if(g.training.showAbility&&((this.abAcc=(this.abAcc||0)+dt)>0.2)){this.abAcc=0;this.$('abilityDbg').textContent=abilityDebugText(g);}}
  toggleInfo(){this.showInfo=!this.showInfo;this.el.info.style.display=this.showInfo?'block':'none';this.acc=1;}
  togglePerf(v){this.showPerf=v!=null?v:!this.showPerf;this.el.perf.style.display=this.showPerf?'block':'none';this.$('chkPerf').checked=this.showPerf;this.acc=1;}
  toggleFps(v){this.showFps=v;this.el.fps.style.display=v?'block':'none';}
  toast(t,d){const el=this.$('toast');this.$('toastT').textContent=t;this.$('toastD').textContent=d;el.style.display='block';clearTimeout(this._tt);this._tt=setTimeout(()=>el.style.display='none',4200);}
  openInspect(e){if(!e)return;this.inspectOpen={e,t:0};const i=e.inspect;const res=null;this.el.iK.textContent=i.k;this.el.iT.textContent=i.t;this.el.iD.textContent=res||i.d;const P=e.props;this.el.iP.textContent=e.enemy?`Vida ${Math.ceil(e.combat.attrs.hp)}/${e.combat.attrs.get('hpMax')} · res. física ${Math.round(e.combat.attrs.get('resFisica')*100)}% · defesa ${e.combat.attrs.get('defesa')} · estado: ${e.combat.stateLabel().toLowerCase()} · ID ${e.id}`:e.npc?`Emoção: ${EMOTIONS[e.emotionKey]} · atividade: ${e.ai.activity||(NPC_STATES[e.brain.stateName]||{}).label} · percepção ${Math.round(e.perception.sight)} px · memórias ${e.memory.length} · ID ${e.id}`:P?`${(MATERIALS[P.material]||{label:P.material}).label} · ${P.mass?fmtMass(P.mass):'—'} · ${P.category} · ${MOBILITY[P.mobility]||P.mobility} · ${P.temperature} °C · estado: ${(OBJECT_STATES[e.state||'intacto']||{}).label} · integridade ${Math.round(e.integrity??P.integrity)}/${Math.round(e.integrityMax??P.integrityMax)} · ID ${P.id}`:'';this.el.insp.style.display='block';}
  closeInspect(){this.inspectOpen=null;this.el.insp.style.display='none';}
  update(dt){
    const g=this.g,p=g.player,el=this.el;
    if(g.npcs.debug&&((this.dbgAcc=(this.dbgAcc||0)+dt)>0.25)){this.dbgAcc=0;this.npcDebugPanel();}
    if(this.inspectOpen){this.inspectOpen.t+=dt;const e=this.inspectOpen.e;if(this.inspectOpen.t>CONFIG.inspect.keepOpen||distToCollider(e.collider,p.x,p.y)>CONFIG.inspect.maxDist)this.closeInspect();}
    this.updateCombat(dt);
    const reg=g.region?g.region.name:'Limite da cidade';
    if(reg!==this.lastRegion){el.region.textContent=reg;el.region.classList.remove('flash');void el.region.offsetWidth;el.region.classList.add('flash');this.lastRegion=reg;}
    const co=`X ${Math.round(p.x)} · Y ${Math.round(p.y)}`;if(co!==this.lastCoords){el.coords.textContent=co;this.lastCoords=co;}
    if((this._mmT=(this._mmT||0)+dt)>=0.033){this._mmT=0;this.drawMinimap();}
    this.acc+=dt;if(this.acc<CONFIG.hud.refresh)return;this.acc=0;
    el.zoom.textContent=`Zoom ${g.camera.userZoom.toFixed(2)}×`;
    const pf=g.perf;if(this.showFps)el.fps.textContent=`${pf.fps.toFixed(0)} FPS`;
    if(this.showPerf){const r=g.renderer.stats,lr=g.input.lastReserved;
      el.perf.textContent=`DESEMPENHO\nFPS            ${pf.fps.toFixed(1)}\nQuadro médio   ${pf.avg.toFixed(2)} ms\nQuadro máximo  ${pf.max.toFixed(2)} ms\nPassos fixos   ${pf.steps}/quadro\nFísica         ${g.physics.stats.ms.toFixed(2)} ms\nCorpos/contat. ${g.physics.stats.bodies} / ${g.physics.stats.contacts}\nSubpassos      ${g.physics.stats.sub}\nCorpos ativos  ${g.physics.stats.awake}\nFragmentos     ${g.objects.fragments.length}\nCombate        ${g.combat.stats.ms.toFixed(2)} ms\nProjéteis      ${g.combat.projectiles.list.length}\nPartículas     ${g.combat.fx.parts.length}\nInimigos       ${g.combat.enemies.filter(e=>e.combat.alive).length} / ${g.combat.enemies.length}\nEntidades      ${r.entities} / ${g.world.entities.length}\nBlocos de chão ${r.chunks} / ${g.renderer.chunks.length}\nColisões teste ${pf.col}\nZoom           ${g.camera.zoom.toFixed(2)}×\nResolução      ${g.renderer.cv.width}×${g.renderer.cv.height}\nDPR            ${g.renderer.dpr}\nSprites cache  ${SpriteCache.size}\nTecla reservada ${lr?(lr.alt?'Alt+':'')+lr.code.replace('Key','').replace('Digit',''):'—'}`;}
    if(this.showInfo)el.infoKv.innerHTML=this.infoRows().map(([k,v])=>`<b>${k}</b><span>${v}</span>`).join('');
  }
  infoRows(){const g=this.g,p=g.player,reg=g.region?g.region.name:'Limite da cidade';{const st=(ANIMATIONS[p.state]||{label:p.state}).label;const deg=Math.round((p.facing*180/Math.PI+450)%360),mdeg=Math.round((p.moveYaw*180/Math.PI+450)%360);
      const rows=[['Personagem',p.name],['Estado',st],['Velocidade',`${Math.round(p.speed)} px/s`],['Mira',`${deg}°`],['Movimento',p.speed>6?`${mdeg}°`:'—'],['Altura (Z)',`${p.z.toFixed(1)}`],['Corpos físicos',`${g.physics.stats.bodies} (${g.physics.stats.awake} ativos)`],['Carregando',p.carrying?p.carrying.name:'—'],['Combate',p.combat.stateLabel()],['Estados',[...p.combat.status.list.keys()].map(k=>STATUS_DEFS[k].label).join(', ')||'—'],['Inimigos ativos',g.combat.enemies.filter(e=>e.combat.alive).length],['Objetos alterados',g.objects.modifiedCount()],['NPCs na cidade',g.npcs.list.length],['Posição',`${Math.round(p.x)}, ${Math.round(p.y)}`],['Região',reg],['Objetos próximos',g.nearbyCount],['Mapa',`${g.world.width} × ${g.world.height}`],['Versão',`${VERSION.label} · ${VERSION.stage}`]];
      return rows;}
  }
}
