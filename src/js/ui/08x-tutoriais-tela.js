/* ---------- 8X. TUTORIAIS: TELA E TREINAMENTO PRÁTICO (ETAPA 14.1D) ----------
   A tela de tutoriais abre pelo menu inicial, pela pausa e pelo Grimório/Arquivo Psíquico. Cada ficha é montada na hora a partir
   do cadastro central (ABILITY_DEFS + CATEGORY_DEFS + conjuntos atuais), então controles, custos e recargas nunca ficam
   desatualizados. "Praticar" leva à Zona de Treinamento, cria os alvos necessários e confirma cada passo pelo efeito real. */

// 8X.1 Montagem da ficha
const TUT_SHORTCUT={mira_telecinese:'Q',nara_telecinese:'Q',mira_escudo:'E',mira_barreira:'X',mira_voo:'G',mira_percepcao:'Z',mira_hex:'T',mira_darkhold:'V',mira_absoluto:'V',mira_astral:'C'};
const TUT_COMO={
  toque:'Aperte o botão direito uma vez.',segurar:'Segure o botão direito (ou a tecla do atalho); soltar encerra.',
  carregamento:'Segure o botão direito para carregar e solte para usar: quanto mais tempo, maior a intensidade.',liberacao:'Segure e solte o botão direito: o efeito sai ao soltar.',
  alternancia:'Aperte o botão direito para ligar e de novo para desligar.',canalizacao:'Segure o botão direito: o efeito dura enquanto segurar e gasta energia por segundo.',
  selecaoAlvo:'Botão direito abre a mira; clique esquerdo sobre o alvo confirma; botão direito cancela.',selecaoArea:'Botão direito abre a seleção; clique esquerdo no ponto confirma; botão direito cancela.',
  passiva:'Não precisa apertar nada: funciona sozinha enquanto a categoria em que está equipada estiver selecionada.',multiplasEtapas:'Cada acionamento do botão direito avança uma etapa.',condicional:'Dispara sozinha quando a condição acontece.'};
function tutOwner(id){for(const cid of PLAYABLE)if((CATEGORY_DEFS[cid]||[]).some(C=>!C.futuro&&C.sets.some(si=>(CHARACTER_DEFS[cid].abilities.sets[si]||[]).includes(id))))return cid;return id.startsWith('nara_')?'nara':'mira';}
function tutPlace(id,cid,g){const sets=g&&g.ready&&g.charId===cid?g.abilities.sets.map(s=>s.slots):CHARACTER_DEFS[cid].abilities.sets;
  for(const C of CATEGORY_DEFS[cid]||[]){if(C.futuro)continue;for(let p=0;p<C.sets.length;p++){const k=(sets[C.sets[p]]||[]).indexOf(id);if(k>=0)return{C,page:p,slot:k};}}return null;}
function tutorialOf(id,cid,g){const d=ABILITY_DEFS[id],T=d.tutorial||{},A=ACTIVATIONS[d.ativacao]||{label:d.ativacao},P=tutPlace(id,cid,g),key=TUT_SHORTCUT[id];
  const cmd=key?`Tecla ${key} (atalho direto)${P?` · ou H → ${P.C.nome} → tecla ${(P.slot+1)%10} → botão direito`:''}`:P?`H → ${P.C.nome}${P.C.sets.length>1?` (página ${P.page+1})`:''} → tecla ${(P.slot+1)%10} → botão direito`:'Equipe pelo Grimório (Tab) para usar';
  const custo=d.custo!=null&&d.custo!==''?d.custo:d.custoMin!=null?d.custoMin:d.escala&&d.escala.custo?d.escala.custo.join('–'):0,rec=d.recarga||(d.escala&&d.escala.recarga?d.escala.recarga.join('–'):0);
  const alc=d.alcance>0?`${d.alcance} px${d.area?` · área de raio ${d.area}`:''}`:d.area?`Ao redor da heroína (raio ${d.area})`:'Própria heroína';
  const dur=d.duracao?`${d.duracao} s`:{alternancia:'Enquanto estiver ligada',canalizacao:'Enquanto segurar',segurar:'Enquanto segurar',passiva:'Permanente (com a categoria selecionada)'}[d.ativacao]||'Instantânea';
  const req=[];if(d.proibido)req.push('Manifestação Sombria ativa (tecla V)');if(T.r)req.push(T.r);if(!req.length)req.push('Nenhum além de energia suficiente.');
  const fal=[...(T.e||[])];if(custo)fal.push('Energia insuficiente: espere a barra de energia encher.');if(rec)fal.push('Habilidade em recarga: espere o espaço na barra clarear.');
  if(d.ativacao==='selecaoAlvo')fal.push('Alvo inválido ou fora do alcance: confirme com o cursor sobre um alvo válido.');else if(d.alcance>0&&d.alvo!=='proprio')fal.push('Alvo fora do alcance.');
  fal.push('Estados que impedem ações (atordoada, derrubada, presa) bloqueiam o uso.');
  return{id,cid,nome:d.nome,desc:d.desc||'',f:T.f||'',cat:P?P.C.nome:'Telecinese',ativ:A.label,como:TUT_COMO[d.ativacao]||A.desc||'',cmd,alvos:T.a||'',alc,dur,
    consumo:custo||d.custoPorSeg?`${custo?custo+' de energia':''}${custo&&d.custoPorSeg?' + ':''}${d.custoPorSeg?d.custoPorSeg+' por segundo':''}`:'Sem custo',rec:rec?`${rec} s`:'Sem recarga',req,fal,
    ex:T.x||[],comb:T.c||[],dom:d.dominio?`Domínio em ${d.dominio.max||7} níveis: ${d.evolucao||'melhora com o uso.'}`:(d.evolucao||'—'),origem:d.origem&&d.origem.tipo||'Adaptação original do jogo'};}

// 8X.2 Tela
class TutorialUI{
  constructor(g){this.g=g;this.tab='geral';this.sel=null;const el=document.createElement('div');el.id='tutScr';el.className='overlay hidden';el.innerHTML='<div class="tut-card"><div class="tut-head"></div><div class="tut-body"><div class="tut-nav"></div><div class="tut-det"></div></div></div>';document.body.appendChild(el);this.el=el;
    el.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t,v=b.dataset.v;
      if(a==='tab'){this.tab=v;this.sel=null;}else if(a==='ab')this.sel=v;else if(a==='sec')this.sel=v;else if(a==='close')return this.close();else if(a==='train')return this.practice(this.sel,this.tab);this.render();});}
  get isOpen(){return!this.el.classList.contains('hidden');}
  open(tab,id){if(tab)this.tab=tab;this.sel=id||null;if(id&&!tab)this.tab=tutOwner(id);this.render();this.el.classList.remove('hidden');}
  close(){this.el.classList.add('hidden');const g=this.g;if(g.ready&&g.state==='playing')g.canvas.focus();}
  render(){const g=this.g,tabs=[['geral','Geral'],['mira',CHARACTER_DEFS.mira.name],['nara',CHARACTER_DEFS.nara.name]];
    this.el.querySelector('.tut-head').innerHTML=`<h2>Tutoriais</h2><div class="tut-tabs">${tabs.map(([k,n])=>`<button class="btn sm${this.tab===k?' on':''}" data-t="tab" data-v="${k}">${n}</button>`).join('')}<span style="flex:1"></span><button class="btn sm" data-t="close">Fechar (Esc)</button></div>`;
    const nav=this.el.querySelector('.tut-nav'),det=this.el.querySelector('.tut-det');
    if(this.tab==='geral'){const L=TUTORIAL_GERAL;if(this.sel==null)this.sel='0';nav.innerHTML=L.map(([t],i)=>`<button class="tut-it${String(i)===this.sel?' on':''}" data-t="sec" data-v="${i}">${t}</button>`).join('');
      const[t,txt]=L[+this.sel]||L[0];det.innerHTML=`<h3>${t}</h3><p>${txt}</p>`;return;}
    const cid=this.tab,ids=[];let html='';
    const addCat=(nome,list)=>{if(!list.length)return;html+=`<div class="tut-cat">${nome}</div>`+list.map(id=>`<button class="tut-it${id===this.sel?' on':''}" data-t="ab" data-v="${id}"><img src="${iconURL(id)}" alt="">${ABILITY_DEFS[id].nome}</button>`).join('');ids.push(...list);};
    addCat('Telecinese livre (Q)',[cid+'_telecinese'].filter(id=>ABILITY_DEFS[id]));
    for(const C of CATEGORY_DEFS[cid]||[]){if(C.futuro)continue;const list=[];for(const si of C.sets)for(const id of CHARACTER_DEFS[cid].abilities.sets[si]||[])if(id&&ABILITY_DEFS[id]&&!ABILITY_DEFS[id].oculta&&!list.includes(id)&&!ids.includes(id))list.push(id);addCat(C.nome,list);}
    const fut=(CATEGORY_DEFS[cid]||[]).filter(C=>C.futuro||!C.sets.some(si=>(CHARACTER_DEFS[cid].abilities.sets[si]||[]).some(Boolean)));if(fut.length)html+=`<div class="tut-cat">Em breve</div><div class="tut-soon">${fut.map(C=>C.nome).join(' · ')}</div>`;
    nav.innerHTML=html;if(!this.sel||!ids.includes(this.sel))this.sel=ids[0];const R=tutorialOf(this.sel,cid,g),row=(k,v)=>`<div class="tut-row"><b>${k}</b><span>${v}</span></div>`,ul=L=>`<ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>`;
    det.innerHTML=`<div class="tut-top"><img src="${iconURL(R.id)}" alt=""><div><h3>${R.nome}</h3><div class="tut-sub">${R.cat} · ${R.ativ}</div></div><span style="flex:1"></span><button class="btn primary sm" data-t="train">Praticar no treinamento</button></div>
      <p class="tut-f">${R.f}</p><p>${R.desc}</p>
      <div class="tut-grid">${row('Como usar',R.cmd)}${row('Ativação',R.como)}${row('Alvos válidos',R.alvos)}${row('Alcance',R.alc)}${row('Duração',R.dur)}${row('Consumo de energia',R.consumo)}${row('Recarga',R.rec)}${row('Requisitos',R.req.join(' '))}${row('Evolução',R.dom)}${row('Origem',R.origem)}</div>
      <h4>Por que pode falhar</h4>${ul(R.fal)}<h4>Exemplos práticos</h4>${ul(R.ex)}<h4>Combinações</h4>${ul(R.comb)}`;}
  practice(id,cid){const g=this.g;if(!id||cid==='geral')return;this.close();
    const go=()=>g.training14.start(id,cid);
    if(!g.ready){g.sfx.init();g.beginLoad(cid,()=>{g.chooseChar(cid);setTimeout(go,0);});return;}
    if(g.state==='catalog')g.toggleCatalog(false);if(g.state==='paused')g.setPaused(false);
    if(g.charId!==cid){const why=CharFlow.canSwitch(g);if(why){g.hud.toast('Treinamento',`Troque para ${CHARACTER_DEFS[cid].name} primeiro: ${why}.`);return;}g.chooseChar(cid);}
    go();}
}

// 8X.3 Treinamento prático
const TRAIN_MARKS=['_cmd','_phantom','_panT','_decoyRoll','memory','irritation','calm','stress','disarmedUntil','sealT','_diss','_removed','_bioOrig','_gone','_bioE','gravMul','_hexAmp','_dark','_phase','_frozen','_banished','_astral','_mindT','_possessed','integrityMax'];
const TRAIN_BLOCK=['mira_escudo','mira_cupula','mira_barreira','mira_intercepta','mira_reflexao','mira_absorcao','mira_instintiva','barreira','mira_x_absorcao','mira_x_redirecionar','mira_x_santuario','mira_x_barreira','mira_x_reflexao'];
const TRAIN_DEFAULT={proprio:[],objeto:['caixa'],tk:['caixa','agressor','veiculo'],mente:['agressor','npc'],qualquer:['agressor','caixa'],inimigo:['agressor'],npc:['npc']};
class Training14{
  constructor(g){this.g=g;this.cur=null;this.spawned=[];const p=document.createElement('div');p.id='trainPanel';p.className='hud panel';p.style.display='none';document.body.appendChild(p);this.el=p;
    p.addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(!b)return;if(b.dataset.tr==='end')this.end();else if(b.dataset.tr==='again')this.start(this.cur.id,this.cur.cid);});
  }
  // cada personagem tem o próprio gerenciador de habilidades: o gancho é instalado uma vez em cada um
  hook(M){if(M._tutHook)return;M._tutHook=true;const f=({run})=>{const c=this.cur;if(!c||!run||this.g.abilities!==M)return;const rid=run.def&&run.def.id;if(rid===c.id||rid===c.id+'_foco')this.executed();};
    M.bus.on('habilidade:executada',f);M.bus.on('habilidade:iniciada',f);
    // defesas: o efeito real é um ataque bloqueado, refletido, absorvido ou interceptado
    const blk=()=>{if(this.g.abilities===M)this.blockT=this.g.combat.time;};for(const ev of['barreira:absorveu','defesa:refletido','defesa:absorvido','defesa:instintiva','combo:redirecionado'])M.bus.on(ev,blk);
    // 15C: proteções contra efeitos dimensionais e alterações da realidade
    const grd=()=>{if(this.g.abilities===M)this.guardT=this.g.combat.time;};for(const ev of['defesa:dimensional','defesa:realidade'])M.bus.on(ev,grd);
    const N=M.note;M.note=function(t){if(typeof t==='string'&&/Interceptação: projétil suspenso/.test(t))blk();return N.apply(this,arguments);};
    const S=this.g.combat.sfx;if(S&&!S._tutHook){S._tutHook=true;const P=S.play;S.play=function(k){if(k==='shieldHit'||k==='absorb'||k==='reflect')blk();return P.apply(this,arguments);};}}
  pos(k,n){const p=this.g.player,a=-0.5+k*1/Math.max(1,n-1),d=70+(k%2)*35;return this.g.world.findFree(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,10);}
  spawn(kind,k,n){const g=this.g,f=this.pos(k,n);let e=null;
    if(kind==='agressor'||kind==='inimigo')e=g.combat.spawnEnemy('brawler',f.x,f.y);else if(kind==='atirador')e=g.combat.spawnEnemy('shooter',f.x+60,f.y);else if(kind==='feiticeiro')e=g.combat.spawnEnemy('sorcerer',f.x,f.y);
    else if(kind==='npc')e=g.npcs.spawn('civil',{x:f.x,y:f.y},null,true);else if(kind==='caixa')e=g.objects.spawn('testCrate',f.x,f.y,{sleeping:false});else if(kind==='veiculo')e=tkVehicleBody(g,f.x,f.y);
    if(e){e._train=kind;this.spawned.push(e);}return e;}
  // fecha menus de opções, mira de alvo e posicionamento do Hex que tenham ficado abertos
  resetModes(){const M=this.g.abilities;try{CtxMenu.close();}catch(e){}M.targeting=null;if(M.hexm)M.hexm.placing=null;}
  clear(){const g=this.g;for(const e of this.spawned){try{if(e.enemy||g.combat.enemies.includes(e))g.combat.removeEnemy(e);else if(e.npc){const L=g.npcs.list,i=L.indexOf(e);if(i>=0)L.splice(i,1);const W=g.world;for(const A of[W.dynamic,W.inspectables]){const j=A.indexOf(e);if(j>=0)A.splice(j,1);}}
      else{const B=g.physics.bodies,i=B.indexOf(e);if(i>=0)B.splice(i,1);if(g.abilities.tk)g.abilities.tk.releaseAll&&g.abilities.tk.grip.some(en=>en.e===e)&&g.abilities.tk.releaseAll('fim do treino');}}catch(err){}}this.spawned=[];}
  start(id,cid){const g=this.g,M=g.abilities,d=ABILITY_DEFS[id],T=d.tutorial||{};this.hook(M);this.resetModes();if(!this.cur)this.prev={inf:g.training.infiniteEnergy,inv:g.training.invulnerable};this.clear();
    g.training.infiniteEnergy=true;g.training.invulnerable=true;M.restoreCooldowns();if(!g.player.combat.alive)g.respawn();
    // leva a heroína para a Zona de Treinamento
    const A=g.combat.arena,p=g.player,f=g.world.findFree(A.x+A.w*0.35,A.y+A.h*0.5,CONFIG.player.radius+1);p.x=p.px=f.x;p.y=p.py=f.y;p.vx=p.vy=0;g.camera.snap(p.x,p.y-16,g.world);
    const kinds=T.t||TRAIN_DEFAULT[d.alvo]||['agressor'];kinds.forEach((k,i)=>this.spawn(k,i,kinds.length));
    if(['mira_tk_orbita','nara_tk_orbita','mira_encantar'].includes(id)||d.alvo==='tk')for(let i=0;i<3;i++)this.spawn('caixa',i,3);
    const R=tutorialOf(id,cid,g),steps=[];const tgt=kinds.length?`sobre ${{agressor:'o agressor',inimigo:'o agressor',atirador:'o atirador',feiticeiro:'o feiticeiro',npc:'o civil',caixa:'a caixa',veiculo:'o carro'}[kinds[0]]}`:'';
    if(id==='mira_telecinese'||id==='nara_telecinese'){const car=this.spawned.find(e=>e._train==='veiculo');let z0=null,x0=null;
      steps.push({t:'Posicione o cursor sobre o carro.',ok:()=>{const w=g.mouseWorld;return M.tk&&M.tk.pick(w.x,w.y)===car;}},
        {t:'Pressione e segure Q.',ok:()=>{const h=M.tk.grip.some(en=>en.e===car);if(h&&z0==null){z0=car.z||0;x0=[car.x,car.y];}return h;}},
        {t:'Use a rolagem do mouse para mudar a altura.',ok:()=>z0!=null&&Math.abs((car.z||0)-z0)>8},
        {t:'Movimente o cursor para levar o carro.',ok:()=>x0&&Math.hypot(car.x-x0[0],car.y-x0[1])>40},
        {t:'Clique para arremessar ou solte Q para liberar.',ok:()=>!M.tk.grip.some(en=>en.e===car)});}
    else{
      if(d.proibido)steps.push({t:'Ative a Manifestação Sombria: aperte V, escolha 2 (Darkhold) e espere o ritual.',ok:()=>!!(M.dk&&M.dk.active)});
      if(d.reqAbs)steps.push({t:'Ative o Caos Absoluto: aperte V, escolha 3 e espere a transformação.',ok:()=>!!(M.abs&&M.abs.active)});
      if(id==='mira_x_desencanto'||id==='mira_x_absmagia'){const npc=this.spawned.find(e=>e._train==='npc');if(npc&&npc.combat)npc.combat.status.add('amaldicoado',{dur:60,intensity:1,source:null});}
      if(id==='mira_x_ruptura'){const npc=this.spawned.find(e=>e._train==='npc');if(npc&&npc.combat){npc.combat.status.add('aprisionado',{dur:60,intensity:1,source:null});steps.push({t:'O civil está aprisionado. Mire nele para romper a prisão.',ok:()=>true});}}
      // 15C: preparação dos alvos (civil ferido ou amaldiçoado, caixa danificada ou destruída, Mira ferida)
      {const npc=this.spawned.find(e=>e._train==='npc'),box=this.spawned.find(e=>e._train==='caixa');
       if(id==='mira_x_regen')steps.push({t:'O treino deixa a Mira com metade da vida.',ok:()=>{const A=g.player.combat.attrs;if(A.hp>A.get('hpMax')*0.6)A.hp=A.get('hpMax')*0.5;return true;}});
       if(id==='mira_x_restaura'){if(npc&&npc.combat)npc.combat.attrs.hp=npc.combat.attrs.get('hpMax')*0.4;if(box)g.objects.damage(box,box.integrityMax*0.5);steps.push({t:'O civil está ferido e a caixa danificada. Cubra os dois com a área.',ok:()=>true});}
       if(id==='mira_x_purifica'&&npc&&npc.combat){npc.combat.status.add('amaldicoado',{dur:60,source:null});npc.combat.status.add('vulneravel',{dur:60,source:null});steps.push({t:'O civil está amaldiçoado e vulnerável. Cubra-o com a área.',ok:()=>true});}
       // 16A: preparação dos treinos de tempo (o registro do estado anterior é feito no instante do dano)
       if(id==='mira_t_reversao'&&box){g.objects.damage(box,box.integrityMax*0.5);box.applyImpulse&&box.applyImpulse(box.mass*120,box.mass*40,box.mass*30);steps.push({t:'A caixa foi danificada e empurrada. Reverta-a para antes disso (opção 6 s).',ok:()=>true});}
       if(id==='mira_t_territorial'){const bx=this.spawned.filter(e=>e._train==='caixa');if(bx[0])g.objects.damage(bx[0],1e6);if(bx[1])g.objects.damage(bx[1],bx[1].integrityMax*0.6);steps.push({t:'Uma caixa foi destruída e outra danificada. Escolha a área sobre as duas e volte 6 s.',ok:()=>true});}
       if(id==='mira_t_aceleracao'&&npc&&npc.combat){npc.combat.status.add('vulneravel',{dur:40,source:null});steps.push({t:'O civil está vulnerável por 40 s. Acelere o tempo dele e veja o estado acabar antes.',ok:()=>true});}
       if(id==='mira_x_restauracao_total'){const bx=this.spawned.filter(e=>e._train==='caixa');if(bx[0])g.objects.damage(bx[0],1e6);if(bx[1])g.objects.damage(bx[1],bx[1].integrityMax*0.5);steps.push({t:'Uma caixa foi destruída e outra danificada. A onda vai restaurar as duas.',ok:()=>true});}
       if(id==='mira_x_reconstroi'&&box){g.objects.damage(box,1e6);steps.push({t:'A caixa do treino foi destruída. Reconstrua-a com a área sobre os destroços.',ok:()=>true});}}
      if(id==='mira_x_conversao')steps.push({t:'Guarde energia absorvida: o treino deixa 30 guardados para você.',ok:()=>{const W=wardOf(M);if(W.stored<5){W.stored=30;W.storedT=0;}return true;}});
      if(id==='mira_purificar'){const npc=this.spawned.find(e=>e._train==='npc');if(npc&&npc.combat){npc.combat.status.add('amaldicoado',{dur:60,intensity:1,source:null});steps.push({t:'O civil está amaldiçoado (ícone ☍). Mire nele para purificá-lo.',ok:()=>true});}}
      if(id==='mira_impacto')steps.push({t:'Voe com G e suba com Espaço até passar de 20 de altitude.',ok:()=>!!(M.fly&&M.fly.active)&&g.player.z>20});
      if(id==='mira_vinculo'||id==='mira_expulsao')steps.push({t:'Crie um Hex: aperte T, ajuste com a rolagem e confirme com T ou clique.',ok:()=>!!(M.hexm&&M.hexm.hex)});
      if(!TUT_SHORTCUT[id]){const P=tutPlace(id,cid,g);steps.push({t:P?`Selecione: H → ${P.C.nome}${P.C.sets.length>1?` (página ${P.page+1})`:''} → tecla ${(P.slot+1)%10}.`:'Equipe a habilidade pelo Grimório (Tab).',ok:()=>M.selectedId()===id});}
      if(id==='mira_absoluto'){let was=false;steps.push({t:'Aperte V (o jogo pausa) e escolha 3 — Caos Absoluto. Espere a transformação.',ok:()=>{const A=M.abs;if(A&&A.active)was=true;return was;}},{t:'Aperte V e escolha 1 para voltar à forma normal.',ok:()=>was&&!(M.abs&&M.abs.active)&&!M.find('mira_abs_retorno')});}
      else if(id==='mira_darkhold'){steps.push({t:'Aperte V (o jogo pausa) e escolha 2 — Darkhold. Espere o ritual.',ok:()=>!!(M.dk&&M.dk.active)});}
      else if(id==='mira_hex'){steps.push({t:'Aperte T para começar a posicionar o Hex.',ok:()=>!!(M.hexm&&(M.hexm.placing||M.hexm.hex))},{t:'Ajuste o tamanho com a rolagem e confirme com clique ou T. Espere a concentração.',ok:()=>!!(M.hexm&&M.hexm.hex)});}
      else if(id==='mira_x_protdim'||id==='mira_x_resreal'){const t0={v:null},nm=id==='mira_x_protdim'?'um banimento':'uma alteração de gravidade';this.anomT=1.5;
        steps.push({t:`${R.como} O feiticeiro do treino tenta ${nm} de teste a cada 3 s: resista a um.`,ok:()=>{if(t0.v==null)t0.v=g.combat.time;return this.guardT!=null&&this.guardT>=t0.v;}});}
      else if(TRAIN_BLOCK.includes(id)){const t0={v:null};steps.push({t:`${TUT_SHORTCUT[id]?`Use com a tecla ${TUT_SHORTCUT[id]}. `:''}${d.ativacao==='passiva'?'Fique perto do agressor e deixe a Defesa selecionada: a proteção reage sozinha a um golpe forte.':R.como+' Fique de frente para o atirador e bloqueie um disparo.'}`,ok:()=>{if(t0.v==null)t0.v=g.combat.time;return this.blockT!=null&&this.blockT>=t0.v;}});}
      else steps.push({t:`${d.ativacao==='passiva'?'Fique perto do agressor: a defesa reage sozinha quando um golpe forte vai acertar.':TUT_SHORTCUT[id]?`Use com a tecla ${TUT_SHORTCUT[id]}. ${R.como}`:R.como} ${tgt&&d.ativacao!=='passiva'&&d.alvo!=='proprio'?'Use '+tgt+'.':''}`,ok:()=>this.cur.effect});
      if(d.ativacao==='passiva'){g.training.invulnerable=false;}}
    this.cur={id,cid,steps,i:0,effect:false,pend:null,t:0};this.el.style.display='block';this.render();g.hud.toast('Treinamento',`${d.nome}: siga os passos no alto da tela.`);}
  // a execução só conta quando o efeito aparece: num alvo (vida, estados, marcas de poder, captura, encantamento, altura, posição
  // de objetos) ou, para habilidades de área, numa mudança dos sistemas da heroína (runas, selos, Hex, objetos criados)
  sig(e){const M=this.g.abilities,c=e.combat,o={hp:c&&c.attrs?c.attrs.hp:null,st:c&&c.status?[...c.status.list.keys()].sort().join():'',z:e.z||0,x:e.x,y:e.y,
      ench:!!(M.sorc&&M.sorc.ench&&M.sorc.ench.has(e)),bs:typeof bodySnap==='function'&&e instanceof PhysicsBody?JSON.stringify(bodySnap(e)):'',grip:!!(M.tk&&M.tk.grip&&M.tk.grip.some(en=>en.e===e)),it:e.integrity,k:e.kind,def:e.def,m:''};
    for(const k of TRAIN_MARKS)if(e[k]!=null&&e[k]!==false)o.m+=k+'='+(typeof e[k]==='object'?1:e[k])+';';return o;}
  sysSig(){const g=this.g,M=g.abilities,n=[g.physics.bodies.length,g.world.dynamic.length,g.combat.zones.length];
    for(const S of Object.values(M))if(S&&typeof S==='object'&&S!==M.bus&&!Array.isArray(S)&&S.constructor!==Object&&!(S instanceof Map))for(const v of Object.values(S)){if(Array.isArray(v))n.push(v.length);else if(v instanceof Map||v instanceof Set)n.push(v.size);else if(v&&v.constructor===Object&&'x'in v&&'y'in v)n.push(1);}
    return n.join(',');}
  // alvos considerados: os criados pelo treino e tudo o que estiver perto da heroína (a arena tem inimigos e objetos próprios)
  near(){const g=this.g,p=g.player,S=new Set(this.spawned);for(const L of[g.combat.enemies,g.npcs.list,g.physics.bodies])for(const e of L)if(e!==p&&Math.hypot(e.x-p.x,e.y-p.y)<340)S.add(e);return[...S];}
  executed(){const c=this.cur;if(!c||c.effect)return;if(c.pend){c.pend.t=0;return;}// uma nova fase da mesma habilidade só prolonga a observação
    const d=ABILITY_DEFS[c.id];
    c.pend={t:0,snap:this.near().map(e=>({e,s:this.sig(e)})),sys:this.sysSig(),self:d.alvo==='proprio'||d.alvo==='cursor',area:d.alvo==='circulo'};}
  effectSeen(P){if(P.self)return true;if(P.area&&this.sysSig()!==P.sys)return true;
    for(const{e,s}of P.snap){const n=this.sig(e),ch=!!(e.ai||e.brain||e.npc||e.enemy);
      if(e._removed||e.hidden||(!this.g.world.dynamic.includes(e)&&!this.g.physics.bodies.includes(e)&&!this.g.combat.enemies.includes(e)&&!this.g.npcs.list.includes(e)))return true;
      if(s.hp!=null&&n.hp<s.hp-0.5)return true;if(n.st!==s.st||n.ench!==s.ench||n.grip||n.m!==s.m||n.it!==s.it||n.k!==s.k||n.def!==s.def||n.bs!==s.bs||Math.abs(n.z-s.z)>4)return true;
      if(!ch&&Math.hypot(n.x-s.x,n.y-s.y)>8)return true;}
    return false;}
  update(dt){const c=this.cur;if(!c)return;
    // 15C: pulso de teste do feiticeiro (banimento ou gravidade alterada) para treinar as proteções
    if((c.id==='mira_x_protdim'||c.id==='mira_x_resreal')&&c.i===c.steps.length-1){this.anomT=(this.anomT??3)-dt;if(this.anomT<=0){this.anomT=3;const g=this.g,p=g.player,s=this.spawned.find(e=>e._train==='feiticeiro'&&e.combat&&e.combat.alive);
      if(s){VFX.timed(g.combat.fx,'xdrain',{x:s.x,y:s.y,z:14,to:p,seed:Math.random()*9,dur:0.5,col:'120,230,190'});const st=XGuard.impose(g,s,p,c.id==='mira_x_protdim'?'banido':'hexFlutua',{dur:1.5,power:1});
        if(st)g.combat.fx.text(p.x,p.y,44,'pulso de teste: sem proteção','#ff9a9a',9,0.9);}}}let ch0=false;if(c.pend){c.pend.t+=dt;if(this.effectSeen(c.pend)){c.effect=true;c.pend=null;}else if(c.pend.t>3.5&&!this.g.abilities.runs.some(r=>r.def.id===c.id||r.def.id===c.id+'_foco'))c.pend=null;}
    if(ABILITY_DEFS[c.id].ativacao==='passiva'&&!c.effect){const r=this.g.abilities.runs.find(r=>r.def.id===c.id);if(r||this.g.abilities.st.get(c.id)&&this.g.abilities.st.get(c.id).cd>0)c.effect=true;}
    const mn=!!CtxMenu.el;if(mn!==c.menu){c.menu=mn;ch0=true;}let ch=ch0;while(c.i<c.steps.length&&c.steps[c.i].ok()){c.i++;ch=true;}if(ch){this.render();if(c.i>=c.steps.length){this.g.hud.toast('Treinamento concluído',`${ABILITY_DEFS[c.id].nome}: funcionou de verdade no alvo.`);}}}
  render(){const c=this.cur;if(!c)return;const d=ABILITY_DEFS[c.id],done=c.i>=c.steps.length;
    this.el.innerHTML=`<div class="tr-h"><img src="${iconURL(c.id)}" alt=""><b>Treinamento · ${d.nome}</b></div><ol>${c.steps.map((s,i)=>`<li class="${i<c.i?'ok':i===c.i?'cur':''}">${i<c.i?'✓ ':''}${s.t}</li>`).join('')}</ol>${c.menu&&!done?'<div class="tr-menu">Escolha uma opção no menu que apareceu (clique ou teclas 1–9).</div>':''}${done?'<div class="tr-done">Concluído! A habilidade funcionou no alvo.</div>':''}<div class="tr-b"><button class="btn sm" data-tr="again">Repetir</button><button class="btn sm" data-tr="end">Encerrar treino</button></div>`;}
  end(){const g=this.g;this.clear();this.resetModes();if(this.prev){g.training.infiniteEnergy=this.prev.inf;g.training.invulnerable=this.prev.inv;}this.prev=null;this.cur=null;this.el.style.display='none';if(g.state==='playing')g.canvas.focus();}
}

// 8X.4 Integração: menu inicial, pausa, Grimório/Arquivo Psíquico, Esc, laço e retomada após o carregamento
(function(){const css=document.createElement('style');css.textContent=`
#tutScr{z-index:45;background:rgba(6,4,10,.86)}#tutScr .tut-card{width:min(1020px,calc(96*var(--vw)));height:min(720px,calc(92*var(--vh)));background:rgba(17,15,24,.97);border:1px solid var(--line);border-radius:14px;display:flex;flex-direction:column;padding:14px 16px}
#tutScr h2{margin:0 0 8px}#tutScr .tut-tabs{display:flex;gap:6px;align-items:center}#tutScr .btn.on{border-color:#ff8aa8;color:#fff}
#tutScr .tut-body{display:grid;grid-template-columns:260px minmax(0,1fr);gap:14px;flex:1;min-height:0;margin-top:10px}
#tutScr .tut-nav{overflow:auto;padding-right:6px;border-right:1px solid var(--line)}#tutScr .tut-det{overflow:auto;padding-right:6px}
#tutScr .tut-cat{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:10px 0 4px}
#tutScr .tut-it{display:flex;align-items:center;gap:7px;width:100%;text-align:left;background:none;border:1px solid transparent;border-radius:7px;color:var(--ink);font:inherit;font-size:12.5px;padding:4px 6px;cursor:pointer}
#tutScr .tut-it img{width:20px;height:20px}#tutScr .tut-it:hover{background:rgba(255,255,255,.05)}#tutScr .tut-it.on{border-color:rgba(255,140,170,.5);background:rgba(255,90,130,.08)}
#tutScr .tut-soon{font-size:11.5px;color:var(--muted)}#tutScr .tut-top{display:flex;align-items:center;gap:10px}#tutScr .tut-top img{width:44px;height:44px}#tutScr h3{margin:0}
#tutScr .tut-sub{font-size:12px;color:var(--muted)}#tutScr .tut-f{font-size:14px;color:#ffd3da;margin:10px 0 4px}#tutScr p{font-size:13px;line-height:1.5}
#tutScr .tut-grid{display:grid;gap:4px;margin:8px 0}#tutScr .tut-row{display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;font-size:12.5px;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.04)}#tutScr .tut-row b{color:var(--muted);font-weight:600}
#tutScr h4{margin:12px 0 4px;font-size:13px}#tutScr ul{margin:0;padding-left:18px;font-size:12.5px;line-height:1.5}
#trainPanel{left:14px;top:186px;width:min(400px,calc(40*var(--vw)));padding:10px 14px;pointer-events:auto;z-index:6}
#trainPanel .tr-h{display:flex;align-items:center;gap:8px;font-size:13.5px}#trainPanel .tr-h img{width:24px;height:24px}
#trainPanel ol{margin:8px 0;padding-left:20px;font-size:12.5px;line-height:1.6}#trainPanel li{color:var(--muted)}#trainPanel li.cur{color:#fff;font-weight:600}#trainPanel li.ok{color:#9fe0a8}
#trainPanel .tr-menu{font-size:12.5px;color:#ffd27a;margin-bottom:4px}#trainPanel .tr-done{font-size:13px;color:#9fe0a8;font-weight:650}#trainPanel .tr-b{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}`;document.head.appendChild(css);})();
{const D=Input.prototype.drain;Input.prototype.drain=function(){const q=D.call(this),g=window.SWP,U=g&&g.tutorialUI;if(!U||!U.isOpen)return q;if(q.some(a=>a.action==='pause'))U.close();return[];};}
{const B=Game.prototype.bindMenu;Game.prototype.bindMenu=function(){B.call(this);const $=k=>document.getElementById(k);this.tutorialUI=new TutorialUI(this);
  $('btnTutorials').onclick=()=>this.tutorialUI.open('geral');$('btnTutPause').onclick=()=>this.tutorialUI.open(this.charId||'geral');};}
{const U=Game.prototype.bindUI;Game.prototype.bindUI=function(){U.call(this);this.training14=new Training14(this);};}
{const F=Game.prototype.fixedUpdate;Game.prototype.fixedUpdate=function(dt){F.call(this,dt);if(this.training14)this.training14.update(dt);};}
{const R=AbilityCatalog.prototype.render;AbilityCatalog.prototype.render=function(){R.call(this);if(this.tab!=='hab')return;const bar=this.el.querySelector('.cat-tabs');if(!bar||bar.querySelector('[data-tut]'))return;
  const b=document.createElement('button');b.className='btn sm';b.dataset.tut='1';b.textContent='Tutorial desta habilidade';b.onclick=e=>{e.stopPropagation();this.g.tutorialUI.open(null,this.sel);};const sp=[...bar.children].find(x=>x.tagName==='SPAN');bar.insertBefore(b,sp||null);};}
window.tutorialOf=tutorialOf;
