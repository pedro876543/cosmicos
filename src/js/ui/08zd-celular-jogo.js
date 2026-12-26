/* ---------- 8ZD. VERSÃO CELULAR: MENU, PODERES E DESEMPENHO (V0.16.3) ----------
   Seletor Computador/Celular no menu inicial, seleção reduzida de poderes (50 da Mira, 10 da Nara), telas adaptadas e opções leves.
   As habilidades são as mesmas da versão de computador: aqui só se escolhe quais aparecem e em que categoria. */
const CEL_CATS={
  mira:[
    {id:'caos',nome:'Magia do Caos',icone:'mira_projetil',ids:['mira_projetil','mira_esfera','mira_torrente','mira_onda','mira_eclosao','mira_vortice','mira_enxame','mira_erupcao'],mais:[['mira_lacos','mira_tempestade','mira_aprisionar','mira_maldicao','mira_encantar','mira_selar','mira_dissipar','mira_anular']],descs:['Disparos, ondas e explosões.','Laços, maldições, selos e anulação.']},
    {id:'tk',nome:'Telecinese',icone:'mira_tk_levitacao',ids:['mira_tk_levitacao','mira_tk_arremesso','mira_tk_repulsao','mira_tk_coletiva','mira_tk_esmagamento','mira_tk_orbita','mira_tk_turbilhao','mira_tk_atracao'],mais:[['mira_tk_imobilizacao','mira_tk_desarme','mira_intercepta']],descs:['Erguer, arremessar, girar e esmagar.','Imobilizar, desarmar e interceptar.']},
    {id:'defesa',nome:'Defesa e movimento',rotulo:'Defesa e voo',icone:'mira_escudo',ids:['mira_escudo','mira_cupula','mira_voo','mira_impulso','mira_s_teleporte','mira_barreira','mira_impacto','mira_ascensao'],mais:[['mira_protecao','mira_absorcao','mira_reflexao','mira_purificar','mira_faseamento']],descs:['Escudo, cúpula, voo e teletransporte.','Proteger, absorver, refletir e curar.']},
    {id:'mente',nome:'Mente',icone:'mira_controle',ids:['mira_controle','mira_sono','mira_pesadelo','mira_hipnose','mira_confusao','mira_emocao','mira_paralisia','mira_ilusao'],mais:[['mira_invisibilidade','mira_duplicacao','mira_ilusao_ambiental','mira_controle_coletivo','mira_memoria']],descs:['Controlar, adormecer e assustar.','Invisibilidade, cópias e lembranças.']},
    {id:'realidade',nome:'Realidade',icone:'mira_reescrita',ids:['mira_hex','mira_reescrita','mira_transmutar','mira_r_travessia','mira_criar','mira_r_ruptura','mira_reescrita_amb','mira_entidades'],mais:[['mira_remodelar','mira_propriedades','mira_desmaterializar','mira_duplicar_mat','mira_restaurar_mat','mira_bio','mira_r_identidade','mira_r_renascimento']],descs:['Hex, reescrita e outras realidades.','Mudar a matéria, a vida e as pessoas.']},
    {id:'tempo',nome:'Tempo e espaço',icone:'mira_t_paralisacao',ids:['mira_t_paralisacao','mira_t_reversao','mira_t_aceleracao','mira_s_prisao','mira_t_desaceleracao','mira_t_ciclo','mira_t_territorial','mira_t_ancora'],mais:[['mira_portal','mira_s_fenda','mira_s_dobra','mira_s_distorcao','mira_s_coletivo','mira_s_bolso']],descs:['Parar, voltar e mudar o tempo.','Portais, fendas e dimensões.']},
    {id:'runas',nome:'Runas',icone:'mira_runa_explosiva',ids:['mira_runa_explosiva','mira_runa_prisao','mira_runa_protecao','mira_runa_restauracao','mira_runa_enfraquecer','mira_runa_supressao','mira_runa_deteccao','mira_circulo'],desc:'Armadilhas e proteções no chão.'},
    {id:'sorte',nome:'Sorte e azar',icone:'mira_p_sorte',ids:['mira_p_sorte','mira_p_azar','mira_p_resultado','mira_p_causa','mira_probabilidade'],desc:'Mudar o acaso e as consequências.'},
    {id:'darkhold',nome:'Darkhold',icone:'mira_dk_correntes',ids:['mira_darkhold','mira_dk_correntes','mira_dk_invocacao','mira_dk_maldicao','mira_dk_selo','mira_dk_ritual','mira_purificacao','mira_banimento'],desc:'Magia proibida: exige a Manifestação Sombria.'},
    {id:'absoluto',nome:'Caos Absoluto',icone:'mira_x_singularidade',ids:['mira_x_tempestade','mira_x_singularidade','mira_x_aniquilacao','mira_x_julgamento','mira_x_restauracao_total','mira_x_chuva','mira_x_vortice','mira_x_avatar'],mais:[
      ['mira_x_liberacao','mira_x_colunas','mira_x_convergencia','mira_x_santuario','mira_x_reflexao','mira_x_supressao','mira_x_dominio','mira_x_suprema'],
      ['mira_x_absorcao','mira_x_redirecionar','mira_x_amplificar','mira_x_probabilidade','mira_x_regen','mira_x_restaura','mira_x_reconstroi','mira_x_desencanto']],descs:['Destruir e restaurar em grande escala.','Colunas, santuário e domínio.','Absorver, amplificar e reconstruir.']},
  ],
  nara:[
    {id:'forca',nome:'Força telecinética',icone:'nara_tk_repulsao',ids:['nara_tk_repulsao','nara_tk_arremesso','nara_tk_atracao','nara_tk_tempestade','nara_tk_orbita'],desc:'Empurrar, arremessar, puxar e a tempestade.'},
    {id:'controle',nome:'Controle telecinético',icone:'nara_tk_suspensao',ids:['nara_tk_suspensao','nara_tk_imobilizacao','nara_tk_compressao','nara_tk_coletiva','nara_tk_desarme'],desc:'Suspender, prender e comprimir.'},
  ]};
// A barra mostra até 8 poderes: cada grupo de `mais` vira outra opção do círculo ("Telecinese 1", "Telecinese 2"), com ícone e texto próprios
for(const k in CEL_CATS)CEL_CATS[k]=CEL_CATS[k].flatMap(C=>C.mais?[C.ids,...C.mais].map((ids,j)=>({id:C.id+(j?'_'+(j+1):''),nome:`${C.nome}\u00a0${j+1}`,rotulo:`${C.rotulo||C.nome}\u00a0${j+1}`,icone:j?ids[0]:C.icone,ids,desc:C.descs[j]})):[C]);
const PC_CATS={mira:CATEGORY_DEFS.mira.slice(),nara:CATEGORY_DEFS.nara.slice()},PC_CONTROLS=CONTROLS.slice(),PC_TIPS=LOAD_TIPS.slice();
const CEL_CONTROLS=[['Lado\u00a0esquerdo','Andar (puxe pouco: devagar · até o fim: correr)'],['Ataque','Joystick · puxar: atira sem parar · tocar: um tiro · segurar parado: carrega a rajada (Mira)'],['Poder','Tocar usa · arrastar mira · soltar lança'],['Alvo\u00a0ou\u00a0área','Arraste e solte, ou toque no botão e depois no lugar'],
  ['Barra\u00a0de\u00a0baixo','Escolher o poder'],['Poderes','Categorias (pausa o jogo)'],['Manifestação','Normal, Darkhold ou Caos Absoluto (Mira)'],['Telecinese','Erguer · o joystick move · o botão ao lado arremessa'],['Voo','Liga e desliga · Subir e Descer'],['Dois\u00a0dedos','Altura do que a telecinese segura']];
const CEL_TIPS=['Puxe o joystick de Ataque para atirar sem parar; segure parado para carregar uma rajada maior.','Arraste o botão do poder para mirar e solte para lançar.','O botão Poderes abre as categorias e pausa o jogo.','Com a Telecinese, o joystick leva o alvo; soltar o joystick não arremessa: use o botão Arremessar.',
  'O botão Manifestação muda a Mira para Darkhold ou Caos Absoluto.','Arraste o poder até o X para desistir.','No círculo, Telecinese 1 e Telecinese 2 têm poderes diferentes.','Se o jogo ficar pesado, use a qualidade Baixa e feche outros aplicativos.'];
// Conjuntos do celular: ficam depois dos de computador, que são esvaziados; assim os índices usados pelo resto do jogo não mudam
function celSets(M,id){const L=CEL_CATS[id];if(!L)return;const n=ABILITY_SETS.length;for(let i=0;i<n;i++)if(M.sets[i])M.sets[i].slots=Array(10).fill(null);M.sets.length=n;
  for(const C of L)M.sets.push({id:'cel_'+C.id,nome:C.nome,slots:C.ids.concat(Array(10).fill(null)).slice(0,10)});
  M.available=new Set(L.flatMap(C=>C.ids).concat(id==='nara'?['nara_telecinese']:['mira_telecinese']));M.setIdx=n;M.sel=0;M.specialId=null;M.refreshPassives();}
{const E=CharFlow.ensure;CharFlow.ensure=function(g,id){const novo=!(g.sessions&&g.sessions[id]),S=E.call(this,g,id);if(novo&&Platform.cel)celSets(S.abilities,id);return S;};}
{const L=loadSave;loadSave=function(g,d){const r=L.call(this,g,d);if(Platform.cel)for(const id in g.sessions||{})celSets(g.sessions[id].abilities,id);return r;};}

// Aplica o modo: categorias, textos, salvamento e qualidade próprios (antes de a cidade existir)
Platform.hooks.push(mode=>{const cel=mode==='cel',put=(A,B)=>{A.length=0;A.push(...B);};document.body.classList.toggle('cel',cel);
  for(const id of['mira','nara']){put(CATEGORY_DEFS[id],cel?CEL_CATS[id].map((C,i)=>Object.assign({},C,{sets:[ABILITY_SETS.length+i]})):PC_CATS[id]);
    CHARACTER_DEFS[id].categorias=CATEGORY_DEFS[id].filter(c=>!c.futuro&&c.id!=='exp').map(c=>c.nome);}
  put(CONTROLS,cel?CEL_CONTROLS:PC_CONTROLS);put(LOAD_TIPS,cel?CEL_TIPS:PC_TIPS);
  CONFIG.sim.step=cel?CONFIG.sim.eco:CONFIG.sim.fine;
  let q=null;try{q=JSON.parse(localStorage.getItem(Platform.key('swp_gfx'))||'null');}catch(e){}const pd=!cel?'alta':celIphone()||(devicePixelRatio||1)>=3?'alta':'media';if(cel&&q&&q.v!==2&&q.preset!=='custom')q=null; // a "Baixa" antiga do celular era gravada sozinha
  Object.assign(GFX,q&&q.preset?q:Object.assign({preset:pd},GFX_PRESETS[pd]),{v:2});CONFIG.render.groundScale=cel?((devicePixelRatio||1)>2?2.25:2):1.5;gfxSync();
  const $=id=>document.getElementById(id),html=CONTROLS.map(([k,v])=>`<div><span>${v}</span><span>${cel?`<b>${k}</b>`:k.split(' ').map(x=>`<kbd>${x}</kbd>`).join(' ')}</span></div>`).join('');for(const id of['ctlStart','ctlPause'])if($(id))$(id).innerHTML=html;
  for(const b of document.querySelectorAll('#platSel [data-plat]'))b.setAttribute('aria-pressed',String(b.dataset.plat===mode));
  const sv=readSave(),bc=$('btnContinue');if(bc){const ok=sv&&CHARACTER_DEFS[sv.char];bc.style.display=ok?'':'none';if(ok)bc.textContent=`Continuar com ${CHARACTER_DEFS[sv.char].name}`;}
  const h=document.querySelector('#select .sub');if(h)h.textContent=cel?'Toque na prévia para girar a personagem.':'Clique na prévia para girar a personagem. Ao confirmar, a cidade é carregada.';});

// Tela cheia deitada (Android); no iPhone o navegador não permite, e o aviso de girar o aparelho continua valendo
const celIphone=()=>/iPhone/.test(navigator.userAgent)&&Math.max(screen.width,screen.height)>=812; // iPhone com recorte: 11 em diante
function celFull(){if(!Platform.cel||document.fullscreenElement)return;try{const r=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen({navigationUI:'hide'});if(r&&r.then)r.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{});}catch(e){}}

{const BM=Game.prototype.bindMenu;Game.prototype.bindMenu=function(...a){const r=BM.apply(this,a),$=id=>document.getElementById(id);
  if(!$('platSel')){const d=document.createElement('div');d.id='platSel';d.setAttribute('role','group');d.setAttribute('aria-label','Onde você vai jogar');
    d.innerHTML='<button type="button" data-plat="pc">Computador<small>teclado e mouse</small></button><button type="button" data-plat="cel">Celular<small>toque na tela</small></button>';$('btnStart').insertAdjacentElement('beforebegin',d);
    d.onclick=e=>{const b=e.target.closest('[data-plat]');if(b&&!this._loading&&!this.ready)Platform.set(b.dataset.plat,true);};
    const ro=document.createElement('div');ro.id='celGira';ro.innerHTML='<div><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="6" width="16" height="28" rx="3"/><path d="M8 30c0 7 6 11 14 11M22 41l-4-4M22 41l-4 4"/></svg><b>Vire o celular de lado</b><span>O jogo usa a tela deitada.</span></div>';document.body.appendChild(ro);
    for(const id of['btnStart','btnContinue','btnResume'])$(id).addEventListener('click',celFull);
    for(const[b,q]of[['btnSettings','setPanel'],['btnCredits','credPanel']])$(b).addEventListener('click',()=>{if(Platform.cel&&$(q).classList.contains('open'))$(q).scrollIntoView({block:'center'});});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&Platform.cel&&this.ready){this.save();if(this.state==='playing')this.setPaused(true);}});}
  Platform.set(Platform.saved()||Platform.suggest(),false);return r;};}
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(Platform.cel){if(!this.touch)this.touch=new TouchControls(this);document.getElementById('ctlPause').innerHTML=document.getElementById('ctlStart').innerHTML;}return r;};}
// Avisos feitos para teclado e mouse perdem a tecla no celular
const celTxt=t=>String(t).replace(/ Opções em Esc → Modo de treinamento\./,'').replace(/ · interface e .*adaptados\.$/,'').replace(/ ?\((?:tecla )?(?:Tab|Esc|[A-Z])(?: → \d)?\)/g,'').replace(/ ?\((?:tecla )?[A-Z] → \d\)/g,'').replace(/ ?\(clique\)/g,' (toque no lugar)').replace(/sob o cursor/g,'por perto').replace(/com o cursor /g,'');
{const T=HUD.prototype.toast;HUD.prototype.toast=function(t,d){return T.call(this,Platform.cel?celTxt(t):t,Platform.cel&&d?celTxt(d):d);};}
{const F=AbilityManager.prototype.fail;AbilityManager.prototype.fail=function(d,w){return F.call(this,d,Platform.cel?celTxt(w):w);};}
// Com o celular em pé o jogo espera; e a categoria acompanha a manifestação (Darkhold e Caos Absoluto)
const celPortrait=()=>innerHeight>innerWidth;
{const F=Game.prototype.frame;Game.prototype.frame=function(now){const T=this.touch;if(!Platform.cel||!T||!this.ready)return F.call(this,now);
  if(celPortrait()&&this.state==='playing')this.setPaused(true);
  const cm=this.camera;cm.targetZoom=cm.userZoom=clamp(innerHeight/CEL_VIEW,0.75,2)/cm.resScale; // distância fixa
  T.update(this.frameDt||0.016);const r=F.call(this,now);T.draw();
  const M=this.abilities,fm=this.manifSel&&M.abs?this.manifSel.cur():0;if(fm!==this._celF){const was=this._celF;this._celF=fm;if(was!=null){const L=catsOf(M),cur=L[catOfSet(M,M.setIdx)],go=k=>selectCategory(this,L.findIndex(c=>c.id===k),0);
    if(fm===2){go('absoluto');M.selectSlot(0);}else if(fm===1){go('darkhold');M.selectSlot(1);}else if(cur&&(cur.id==='absoluto'||cur.id==='darkhold')){go('caos');M.selectSlot(0);}}}
  return r;};}
// Ícones de todas as categorias preparados aos poucos depois de entrar no jogo: trocar de categoria não engasga nem pisca
const celIcons=[];function celWarm(id){const L=CEL_CATS[id].flatMap(C=>C.ids).slice();const step=()=>{const k=L.shift();if(!k)return;const im=new Image();im.src=iconURL(k);celIcons.push(im);setTimeout(step,60);};setTimeout(step,1500);}
{const E=CharFlow.ensure,ja=new Set();CharFlow.ensure=function(g,id){const S=E.call(this,g,id);if(Platform.cel&&!ja.has(id)){ja.add(id);celWarm(id);}return S;};}
{const S=AbilityManager.prototype.selectSet;AbilityManager.prototype.selectSet=function(i){const r=S.call(this,i);if(Platform.cel&&!this.set.slots[this.sel])this.sel=0;return r;};}
// Barra só com os espaços usados
{const U=AbilityHUD.prototype.update;AbilityHUD.prototype.update=function(dt,t){const r=U.call(this,dt,t);if(Platform.cel){const s=this.M.set.slots.map(x=>x?1:0).join('');if(s!==this._cs){this._cs=s;this.cells.forEach((el,i)=>el.classList.toggle('vazio',!this.M.set.slots[i]));}}return r;};}
// Círculo de categorias: tocar fora fecha
{const P=CategoryRing.prototype.pick;CategoryRing.prototype.pick=function(i,page){if(i<0&&Platform.cel)return this.close();return P.call(this,i,page);};}
// Menus de escolha dentro da tela, com botão de cancelar
{const O=CtxMenu.open;CtxMenu.open=function(g,title,lines,opts,at){O.call(this,g,title,lines,opts,at);if(!Platform.cel||!this.el)return;const d=this.el,b=document.createElement('button');b.className='btn sm';b.style.cssText='display:block;width:100%;margin-top:8px;text-align:center';b.textContent='Cancelar';b.onclick=e=>{e.stopPropagation();this.close();};d.lastChild.replaceWith(b);
  d.classList.add('cel-ctx');d.style.left=d.style.top='';for(const x of d.querySelectorAll('button'))x.textContent=celTxt(x.textContent.replace(/^\d+\. /,''));};}
// linha de mira do arraste
{const D=AbilityFx.draw;AbilityFx.draw=function(c,g,v,cam,t){const T=g.touch;if(Platform.cel&&T&&T.line&&(T.thr||T.aim)){const p=g.player,w=T.point(T.thr||T.aim);if(w){const y0=p.y-13-(p.z||0),dx=w.x-p.x,dy=w.y-(p.y-13),l=Math.hypot(dx,dy)||1,L=Math.min(Math.max(l,60),110);c.save();c.strokeStyle='rgba(255,241,221,.6)';c.lineWidth=1.1;c.setLineDash([4,4]);c.lineDashOffset=-t*24;c.beginPath();c.moveTo(p.x+dx/l*14,y0+dy/l*14);c.lineTo(p.x+dx/l*L,y0+dy/l*L);c.stroke();c.restore();}}return D.call(this,c,g,v,cam,t);};}
