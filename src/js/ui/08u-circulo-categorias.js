/* ---------- 8U. CÍRCULO DE CATEGORIAS E INTERFACE MÍNIMA (ETAPA 14.1B) ----------
   H abre um círculo centralizado que seleciona CATEGORIAS (não habilidades) e pausa toda a simulação (estado 'circle'). Cada categoria
   agrupa um ou mais conjuntos do AbilityManager, que viram as suas páginas; as teclas 1–0 continuam selecionando os espaços da página
   atual, então a personalização do Grimório segue valendo. A barra e o círculo permanentes deram lugar a um painel compacto. */

// 8U.1 Categorias (sets = índices dos conjuntos, na ordem das páginas). Categorias de etapas futuras aparecem bloqueadas.
const CATEGORY_DEFS={
  mira:[
    {id:'caos',nome:'Magia do Caos',icone:'mira_projetil',sets:[0,1],desc:'Disparos, ondas, vórtices e as manifestações avançadas de energia do caos.'},
    {id:'tk',nome:'Telecinese',icone:'mira_tk_levitacao',sets:[3],desc:'Erguer, atrair, repelir, arremessar e esmagar pessoas, objetos e veículos.'},
    {id:'defesa',nome:'Defesa',icone:'mira_escudo',sets:[4,2],desc:'Escudo, cúpula, barreiras, interceptação, reflexão e absorção.'},
    {id:'mob',nome:'Voo e mobilidade',icone:'mira_voo',sets:[5],desc:'Voo livre, impulsos, ascensão e descida de impacto.'},
    {id:'feit',nome:'Feitiçaria',icone:'mira_aprisionar',sets:[6],desc:'Aprisionamento, maldições, encantamentos, dissipação e anulação.'},
    {id:'runas',nome:'Runas e rituais',icone:'mira_runa_protecao',sets:[7],desc:'Runas no chão e em objetos, círculo mágico, rituais e percepção.'},
    {id:'mente',nome:'Manipulação mental',icone:'mira_hipnose',sets:[8],desc:'Hipnose, controle, emoções, sono, paralisia e memórias.'},
    {id:'ilusao',nome:'Ilusões',icone:'mira_ilusao',sets:[9],desc:'Ilusões, cópias, invisibilidade perceptiva, pesadelos e confusão.'},
    {id:'materia',nome:'Manipulação da matéria',icone:'mira_transmutar',sets:[10],desc:'Transmutar, criar, desmaterializar, duplicar e remodelar matéria.'},
    {id:'realidade',nome:'Realidade e Hex',icone:'mira_reescrita',sets:[11,12],desc:'Reescrita, supressão de poderes, probabilidade e o Hex territorial.'},
    {id:'darkhold',nome:'Darkhold',icone:'mira_dk_correntes',sets:[13],desc:'Feitiçaria proibida: exige a Manifestação Sombria (V) e gera corrupção.'},
    {id:'dim',nome:'Poderes dimensionais',icone:'mira_portal',sets:[14],desc:'Projeção astral, dreamwalking, espelhos, portais e banimento.'},
    {id:'extra',nome:'Manifestações extraordinárias',icone:'mira_suprema',sets:[15],desc:'A Reescrita da Realidade suprema.'},
  ],
  nara:[
    {id:'combate',nome:'Ataques telecinéticos',icone:'nara_tk_repulsao',sets:[2],etapa:'14B',desc:'Projéteis, esferas, ondas, lanças e explosões de força telecinética.'},
    {id:'tk',nome:'Telecinese',icone:'nara_tk_suspensao',sets:[0],desc:'Suspensão, atração, repulsão, arremesso, compressão, órbita e tempestade.'},
    {id:'controle',nome:'Controle físico avançado',icone:'nara_tk_imobilizacao',sets:[1],etapa:'14B',desc:'Precisão, controle individual múltiplo, campos, prisões e interceptação.'},
    {id:'psi',nome:'Ataques psíquicos',icone:'nara_telecinese',sets:[3],etapa:'14C',desc:'Pulsos, projéteis e sobrecargas contra a mente dos alvos.'},
    {id:'exp',nome:'Experimentais',icone:'projetil',sets:[4],desc:'Habilidades provisórias anteriores, que serão substituídas pelas definitivas na etapa 14C.'},
    {id:'telepatia',nome:'Telepatia',futuro:true},{id:'mente',nome:'Manipulação mental',futuro:true},{id:'defpsi',nome:'Defesa psíquica',futuro:true},{id:'astral',nome:'Plano astral',futuro:true},
    {id:'mob',nome:'Voo e mobilidade',futuro:true},{id:'fenix',nome:'Força Fênix',futuro:true},{id:'negra',nome:'Fênix Negra',futuro:true},{id:'branca',nome:'Fênix Branca da Coroa',futuro:true},
  ]};
const catsOf=M=>CATEGORY_DEFS[M.o.def.id]||[];
const catCount=(M,C)=>C.futuro?0:C.sets.reduce((n,i)=>n+(M.sets[i]?M.sets[i].slots.filter(Boolean).length:0),0);
const catUsable=(M,C)=>!C.futuro&&catCount(M,C)>0;
function catOfSet(M,si){const L=catsOf(M);for(let i=0;i<L.length;i++)if(!L[i].futuro&&L[i].sets.includes(si))return i;return -1;}
function catLockText(M,C){return C.futuro?'Disponível numa etapa futura':C.etapa&&!catCount(M,C)?`Disponível na etapa ${C.etapa}`:'Sem habilidades equipadas (equipe pelo Grimório)';}
// Seleciona uma categoria (e página); devolve o motivo quando não é possível
function selectCategory(g,ci,page){const M=g.abilities,C=catsOf(M)[ci];if(!C)return'Categoria inexistente';if(!catUsable(M,C))return catLockText(M,C);
  const cur=catOfSet(M,M.setIdx),p=page!=null?page:cur===ci?C.sets.indexOf(M.setIdx):0;M.selectSet(C.sets[clamp(p,0,C.sets.length-1)]);return null;}

// 8U.2 Círculo de categorias (H)
class CategoryRing{
  constructor(g){this.g=g;this.open=false;this.hover=-1;this.page=-1;this.k=0;this.msg=null;
    const cv=document.createElement('canvas');cv.id='catRing';document.body.appendChild(cv);this.cv=cv;this.c=cv.getContext('2d');
    // a camada recebe o clique inteiro (pressionar e soltar): nada chega ao jogo, então não há disparo acidental
    cv.addEventListener('mousedown',e=>{e.preventDefault();this.downOn=this.hit(e);});
    cv.addEventListener('mouseup',e=>{e.preventDefault();if(e.button!==0){return;}const h=this.hit(e);if(this.downOn&&h.i===this.downOn.i)this.pick(h.i,h.page);this.downOn=null;});
    cv.addEventListener('mousemove',e=>{const h=this.hit(e);this.hover=h.i;this.page=h.page;});
    cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
    addEventListener('resize',()=>this.open&&this.resize());}
  resize(){const d=Math.min(devicePixelRatio||1,2);this.d=d;this.cv.width=innerWidth*d;this.cv.height=innerHeight*d;this.lab=[];const cs=getComputedStyle(document.body),px=v=>parseFloat(cs.getPropertyValue(v))||0;this.sl=px('--sl');this.sb=px('--sb');}
  // no celular o círculo usa quase toda a altura: são até 18 opções e cada fatia precisa caber no dedo
  geo(){const W=innerWidth,H=innerHeight;if(Platform.cel){const h=H-(this.sb||0)*0.6,outer=Math.min(200,h/2-29,W*0.26);return{W,H,R:outer/0.93,cx:W/2,cy:h/2+4,inner:outer*0.55,outer};}
    const R=Math.min(230,H*0.34,W*0.3);return{W,H,R,cx:W/2,cy:H/2+10,inner:R*0.52,outer:R*0.93};}
  hit(e){const G=this.geo(),dx=e.clientX-G.cx,dy=e.clientY-G.cy,r=Math.hypot(dx,dy),L=catsOf(this.g.abilities),n=L.length;if(!n)return{i:-1,page:-1};
    if(Platform.cel){const q=(this.lab||[]).findIndex(b=>b&&e.clientX>=b[0]&&e.clientX<=b[1]&&e.clientY>=b[2]&&e.clientY<=b[3]);if(q>=0&&r>G.outer)return{i:q,page:-1};} // tocar no nome também vale
    const step=TAU/n,a=(Math.atan2(dy,dx)+Math.PI/2+step/2+TAU*2)%TAU,i=Math.floor(a/step)%n;
    if(r>=G.inner&&r<=G.outer+14)return{i,page:-1};
    // anel interno de páginas da categoria sob o mouse
    const C=L[i];if(C&&!C.futuro&&C.sets.length>1&&r>=G.inner*0.66&&r<G.inner){const f=(a-i*step)/step;return{i,page:clamp(Math.floor(f*C.sets.length),0,C.sets.length-1)};}
    return{i:-1,page:-1};}
  toggle(){this.open?this.close():this.openRing();}
  openRing(){const g=this.g;if(g.state!=='playing'||!g.player.combat.alive)return;const M=g.abilities;
    if(M.targeting)M.targeting=null;for(const r of M.runs.slice())if(r.phase==='carregamento'||r.phase==='preparo')M.cancel(r,'círculo de categorias');
    this.open=true;this.t0=g.t;this.k=0;this.msg=null;this.hover=catOfSet(M,M.setIdx);this.page=-1;g.state='circle';g.input.mouse.buttons.fill(false);if(g.abilityHud.quick)g.abilityHud.closeQuick(false);
    this.resize();this.cv.style.display='block';document.body.classList.add('catOpen');}
  close(){if(!this.open)return;const g=this.g;this.open=false;this.cv.style.display='none';document.body.classList.remove('catOpen');if(g.state==='circle')g.state='playing';
    g.input.mouse.buttons.fill(false);g.input.queue=g.input.queue.filter(a=>!a.mouse);g.acc=0;g.canvas.focus();}
  pick(i,page){const g=this.g,M=g.abilities,L=catsOf(M),C=L[i];if(!C)return;const why=selectCategory(g,i,page>=0?page:null);
    if(why){this.msg={i,txt:why,t:0};return;}this.close();g.miniHud.flash(true);}
  update(dt,t){if(!this.open)return;if(this.g.state!=='circle'){this.open=false;this.cv.style.display='none';document.body.classList.remove('catOpen');return;}this.k=Math.min(1,this.k+dt*6);if(this.msg)this.msg.t+=dt;this.draw(t);}
  draw(t){const g=this.g,M=g.abilities,c=this.c,d=this.d,G=this.geo(),{W,H,R,cx,cy,inner,outer}=G,L=catsOf(M),n=L.length,T=ringTheme(M),c1=T.c1,c2=T.c2,k=smooth01(this.k),cur=catOfSet(M,M.setIdx);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);c.setTransform(d,0,0,d,0,0);
    c.fillStyle=`rgba(5,3,9,${0.62*k})`;c.fillRect(0,0,W,H);const vg=c.createRadialGradient(cx,cy,R*0.5,cx,cy,Math.max(W,H)*0.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${0.45*k})`);c.fillStyle=vg;c.fillRect(0,0,W,H);
    c.save();c.globalAlpha=k;c.translate(cx,cy);c.scale(0.92+0.08*k,0.92+0.08*k);
    const bg=c.createRadialGradient(0,0,R*0.2,0,0,R*1.1);bg.addColorStop(0,`rgba(${T.bg},.92)`);bg.addColorStop(0.8,`rgba(${T.bg},.75)`);bg.addColorStop(1,`rgba(${T.bg},0)`);c.fillStyle=bg;c.beginPath();c.arc(0,0,R*1.1,0,TAU);c.fill();
    catDecor(c,T,R,inner,outer,t);
    const step=TAU/n,a0=-Math.PI/2-step/2;
    for(let i=0;i<n;i++){const C=L[i],ok=catUsable(M,C),hv=i===this.hover,s0=a0+i*step+0.018,s1=s0+step-0.036,mid=(s0+s1)/2;
      c.beginPath();c.arc(0,0,outer,s0,s1);c.arc(0,0,inner,s1,s0,true);c.closePath();
      c.fillStyle=hv?`rgba(${ok?c1:'120,120,135'},${ok?0.3:0.16})`:ok?`rgba(${T.bg},.6)`:'rgba(30,28,38,.55)';c.fill();
      c.strokeStyle=i===cur?`rgba(${c2},.95)`:hv?`rgba(${c2},.75)`:`rgba(${c1},${ok?0.32:0.12})`;c.lineWidth=i===cur?2.2:hv?1.6:1;c.stroke();
      if(i===cur){c.strokeStyle=`rgba(${c2},${0.5+0.3*Math.sin(t*3)})`;c.lineWidth=3;c.beginPath();c.arc(0,0,outer+4,s0+0.04,s1-0.04);c.stroke();}
      const ir=(inner+outer)/2,ix=Math.cos(mid)*ir,iy=Math.sin(mid)*ir-5,sz=Math.min(34,step*ir*0.62);
      c.globalAlpha=k*(ok?1:0.3);if(C.icone&&!C.futuro)c.drawImage(abilityIcon(C.icone,64),ix-sz/2,iy-sz/2,sz,sz);else catGlyph(c,ix,iy,sz*0.42,i,c1);c.globalAlpha=k;
      if(!ok)catLock(c,ix+sz*0.32,iy+sz*0.3,`rgba(${c2},.8)`);
      const cnt=catCount(M,C);c.font='600 10px "Segoe UI",system-ui,sans-serif';c.textAlign='center';c.fillStyle=ok?`rgba(${c2},.95)`:'rgba(200,200,215,.45)';c.fillText(C.futuro?'—':String(cnt),ix,iy+sz/2+10);
      // nome do lado de fora do anel
      const lr=outer+16,lx=Math.cos(mid)*lr,ly=Math.sin(mid)*lr,right=Math.cos(mid)>0.15,left=Math.cos(mid)<-0.15;c.textAlign=right?'left':left?'right':'center';
      c.font=`${hv?'700':'500'} ${hv?12:11}px "Segoe UI",system-ui,sans-serif`;c.fillStyle=hv?'#fff':ok?'rgba(240,236,248,.85)':'rgba(200,198,212,.4)';const ty=ly+(Math.sin(mid)>0.5?8:Math.sin(mid)<-0.5?-2:4),nm=C.rotulo||C.nome;c.fillText(nm,lx,ty);
      if(Platform.cel){const w=c.measureText(nm).width,x0=cx+(right?lx:left?lx-w:lx-w/2);this.lab[i]=[x0-6,x0+w+10,cy+ty-14,cy+ty+7];}}
    // páginas da categoria sob o mouse (anel interno)
    const hc=L[this.hover];if(hc&&!hc.futuro&&hc.sets.length>1){const s0=a0+this.hover*step+0.03,span=step-0.06,np=hc.sets.length,pi=hc.sets.indexOf(M.setIdx);
      for(let p=0;p<np;p++){const b0=s0+p*span/np+0.01,b1=b0+span/np-0.02,on=p===this.page,mid=(b0+b1)/2;c.beginPath();c.arc(0,0,inner*0.98,b0,b1);c.arc(0,0,inner*0.68,b1,b0,true);c.closePath();
        c.fillStyle=on?`rgba(${c1},.42)`:`rgba(${T.bg},.85)`;c.fill();c.strokeStyle=p===pi?`rgba(${c2},.95)`:`rgba(${c1},.45)`;c.lineWidth=1.2;c.stroke();
        c.fillStyle='#fff';c.font='600 10px "Segoe UI",system-ui,sans-serif';c.textAlign='center';c.fillText(String(p+1),Math.cos(mid)*inner*0.83,Math.sin(mid)*inner*0.83+3.5);}}
    // centro: categoria sob o mouse (ou a atual)
    const ci=this.hover>=0?this.hover:cur,C=L[ci];c.textAlign='center';
    if(C){const ok=catUsable(M,C),cnt=catCount(M,C),cr=inner*(hc&&hc.sets&&hc.sets.length>1?0.62:0.9);
      c.fillStyle='#fff';c.font='700 15px "Segoe UI",system-ui,sans-serif';const two=Platform.cel?c.measureText(C.nome).width>cr*1.7:C.nome.length>18;wrapText(c,C.nome,0,-cr*0.42,cr*1.7,16,2);
      c.font='500 10.5px "Segoe UI",system-ui,sans-serif';c.fillStyle=this.msg&&this.msg.i===ci&&this.msg.t<1.2?'#ffb0b0':`rgba(${c2},.95)`;c.fillText(C.futuro?'Etapa futura':ok?Platform.cel?`${cnt} poderes`:`${cnt} habilidade${cnt>1?'s':''}${C.sets.length>1?` · ${C.sets.length} páginas`:''}`:catLockText(M,C),0,-cr*0.42+(two?36:20));
      if(C.desc){c.fillStyle='rgba(225,220,235,.78)';c.font='10px "Segoe UI",system-ui,sans-serif';wrapText(c,C.desc,0,Platform.cel?-cr*0.42+(two?51:36):cr*0.05,cr*1.65,12.5,3);}
      if(this.msg&&this.msg.i===ci&&this.msg.t<2.2&&this.msg.txt!==catLockText(M,C)){c.fillStyle=`rgba(255,190,190,${1-Math.max(0,this.msg.t-1.6)/0.6})`;c.font='600 10.5px "Segoe UI",system-ui,sans-serif';c.fillText(this.msg.txt,0,cr*0.72);}}
    c.restore();
    if(Platform.cel){const x=(this.sl||0)+18;c.globalAlpha=k;c.textAlign='left';c.fillStyle='#fff';c.font='600 15px "Segoe UI",system-ui,sans-serif';const y=H-(this.sb||0)-52;c.fillText('Poderes',x,y);
      c.fillStyle='rgba(225,220,235,.72)';c.font='12px "Segoe UI",system-ui,sans-serif';c.fillText('Toque para escolher',x,y+18);c.fillText('Toque fora para fechar',x,y+34);c.globalAlpha=1;return;}
    c.globalAlpha=k;c.textAlign='center';c.fillStyle='#fff';c.font='600 17px "Segoe UI",system-ui,sans-serif';c.fillText(`${g.player.def.name||g.player.def.nome||''} · Categorias de poder`,cx,cy-R*1.1-26);
    c.fillStyle='rgba(225,220,235,.72)';c.font='12px "Segoe UI",system-ui,sans-serif';c.fillText('Clique numa categoria (no anel interno, escolha a página) · H ou Esc fecha · jogo pausado',cx,cy+R*1.1+30);c.globalAlpha=1;}
}
function wrapText(c,txt,x,y,w,lh,max){const words=txt.split(' ');let line='',n=0;for(let i=0;i<words.length;i++){const tst=line?line+' '+words[i]:words[i];if(c.measureText(tst).width>w&&line){c.fillText(n===max-1&&i<words.length?line+'…':line,x,y);n++;y+=lh;line=words[i];if(n>=max)return;}else line=tst;}if(line)c.fillText(line,x,y);}
function catLock(c,x,y,col){c.save();c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.3;c.beginPath();c.arc(x,y-3,2.6,Math.PI,0);c.stroke();c.fillRect(x-3.6,y-3,7.2,5.6);c.restore();}
function catGlyph(c,x,y,r,i,col){c.save();c.strokeStyle=`rgba(${col},.8)`;c.lineWidth=1.2;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.beginPath();for(let k=0;k<3+(i%4);k++){const a=k/(3+(i%4))*TAU-Math.PI/2;c.lineTo(x+Math.cos(a)*r*0.62,y+Math.sin(a)*r*0.62);}c.closePath();c.stroke();c.restore();}
// Decoração do círculo: selo rúnico da Mira, inscrições do Darkhold (temas existentes) e geometria psíquica própria da Nara
function catDecor(c,T,R,inner,outer,t){if(T.style!=='psi')return drawRingDecor(c,T,R,inner,outer,t);const c1=T.c1,c2=T.c2;c.save();
  for(let j=0;j<4;j++){const u=fract(t*0.25+j/4);c.strokeStyle=`rgba(${c1},${0.35*(1-u)})`;c.lineWidth=1.2;c.beginPath();c.arc(0,0,inner*0.5+u*R*0.62,0,TAU);c.stroke();}
  c.rotate(t*0.05);c.strokeStyle=`rgba(${c2},.3)`;c.lineWidth=0.8;for(const m of[3,4]){c.beginPath();for(let k=0;k<=m;k++){const a=k/m*TAU;c.lineTo(Math.cos(a)*inner*0.62,Math.sin(a)*inner*0.62);}c.stroke();c.rotate(Math.PI/m);}
  c.rotate(-t*0.12);for(let k=0;k<24;k++){const a=k/24*TAU,r1=R*0.965,r0=r1-(k%3?3:7);c.strokeStyle=`rgba(${c1},${k%3?0.35:0.7})`;c.beginPath();c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);c.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);c.stroke();}c.restore();
  c.strokeStyle=`rgba(${c1},${0.35+0.25*Math.sin(t*2.6)})`;c.lineWidth=1.4;c.beginPath();c.arc(0,0,R*0.99,0,TAU);c.stroke();}

// 8U.3 Interface mínima: categoria atual, poder selecionado (ícone e nome), recarga e dica de ativação; nome em destaque ao trocar
class MiniHud{
  constructor(g){this.g=g;this.sig='';this.ft=0;const el=document.createElement('div');el.id='abMini';el.className='hud panel';
    el.innerHTML='<div class="ic"><img alt=""><i></i><b></b></div><div class="tx"><div class="ct"></div><div class="nm"></div><div class="ht"></div></div>';
    document.body.appendChild(el);this.el=el;this.img=el.querySelector('img');this.cd=el.querySelector('.ic i');this.key=el.querySelector('.ic b');this.ct=el.querySelector('.ct');this.nm=el.querySelector('.nm');this.ht=el.querySelector('.ht');
    this.setEl=document.getElementById('abSet');
    const f=document.createElement('div');f.id='abFlash';document.body.appendChild(f);this.fl=f;}
  flash(force){const M=this.g.abilities,id=M.selectedId(),C=catsOf(M)[catOfSet(M,M.setIdx)];this.fl.innerHTML=`<small>${C?C.nome:M.set.nome}</small>${id?ABILITY_DEFS[id].nome:`Espaço ${(M.sel+1)%10} vazio`}`;
    this.fl.classList.remove('on');void this.fl.offsetWidth;this.fl.classList.add('on');}
  update(){const g=this.g,M=g.abilities;if(!M||!M.set)return;const id=M.selectedId(),ci=catOfSet(M,M.setIdx),C=catsOf(M)[ci],sig=M.setIdx+':'+M.sel+':'+id+':'+g.charId;
    if(sig!==this.sig){const first=!this.sig||this.sig.split(':')[3]!==g.charId;this.sig=sig;
      const pg=C&&C.sets.length>1?` · página ${C.sets.indexOf(M.setIdx)+1}/${C.sets.length}`:'';this.ct.textContent=(C?C.nome:M.set.nome)+pg;
      if(id){const D=ABILITY_DEFS[id];this.img.src=iconURL(id);this.img.style.display='block';this.nm.textContent=D.nome;this.el.classList.remove('empty');}
      else{this.img.style.display='none';this.nm.textContent='Espaço vazio';this.el.classList.add('empty');}
      this.key.textContent=String((M.sel+1)%10);if(!first&&g.state==='playing')this.flash();}
    const I=id?M.slotInfo(id):null,h=I?(I.cdFrac*100).toFixed(0)+'%':'0%';if(h!==this._h){this.cd.style.height=h;this._h=h;}
    let ht='';if(id){const D=ABILITY_DEFS[id],A=ACTIVATIONS[D.ativacao];ht=I&&I.cd>0.05?`Recarga ${I.cd.toFixed(1)} s`:I&&I.noEnergy&&!I.active?`Energia insuficiente (${I.cost})`:I&&!I.available&&!I.noEnergy?(I.reason||'Indisponível agora'):`Botão direito · ${A?A.label.toLowerCase():D.ativacao}${I&&I.cost?` · ${I.cost} de energia`:''}`;if(I&&I.active)ht='Ativa · botão direito encerra';}
    else ht='H: categorias · 1–0: habilidades';if(ht!==this._ht){this.ht.textContent=ht;this._ht=ht;}
    const hd=`<em>${this.ct.textContent}${C&&C.sets.length>1?' (Alt+'+(ci<10?(ci+1)%10:'Shift+'+(ci-9))+' troca)':''} — </em><b>${this.nm.textContent}</b><em> · ${ht}</em>`;if(this.setEl&&this.setEl.innerHTML!==hd)this.setEl.innerHTML=hd;
    this.el.classList.toggle('on',!!(I&&I.active));this.el.classList.toggle('cd',!!(I&&I.cd>0.05));}
}

// 8U.4 Integração
(function(){const css=document.createElement('style');css.textContent=`
#catRing{position:fixed;inset:0;width:calc(100*var(--vw));height:calc(100*var(--vh));z-index:30;display:none;cursor:pointer}
body.catOpen #hint,body.catOpen #abMini,body.catOpen #toast,body.catOpen #inspect{opacity:.15}
#abRing{display:none!important}#abMini{display:none!important}
#hint{top:244px!important;bottom:auto!important;right:10px!important}
#abSet{font-size:11px;color:var(--ink);max-width:470px;margin:0 auto 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#abSet em{font-style:normal;color:var(--muted)}#abSet b{font-weight:650}
#abMini{left:50%;bottom:14px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:7px 14px 7px 8px;min-width:250px;max-width:420px;pointer-events:none}
#abMini .ic{position:relative;width:44px;height:44px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid var(--line);overflow:hidden;flex:none}
#abMini .ic img{position:absolute;inset:5px;width:32px;height:32px}
#abMini .ic i{position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(6,4,10,.68)}
#abMini .ic b{position:absolute;left:3px;top:1px;font-size:10px;color:var(--muted);font-weight:600}
#abMini.on .ic{box-shadow:0 0 0 1.5px rgba(255,210,140,.85)}#abMini.empty .nm{color:var(--muted)}
#abMini .ct{font-size:10.5px;color:var(--muted);letter-spacing:.02em}#abMini .nm{font-size:14px;font-weight:650;color:var(--ink);line-height:1.2}
#abMini .ht{font-size:10.5px;color:var(--muted);opacity:.85}#abMini.cd .ht{color:#9ec3ff}
#abMini #abChargeW{position:absolute;left:8px;right:8px;bottom:3px;height:3px}
#abFlash{position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:4;pointer-events:none;text-align:center;font-size:20px;font-weight:700;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.8);opacity:0}
#abFlash small{display:block;font-size:11px;font-weight:500;color:rgba(235,230,245,.8);letter-spacing:.04em}
#abFlash.on{animation:abFl 1.5s ease-out forwards}@keyframes abFl{0%{opacity:0;transform:translate(-50%,6px)}12%{opacity:1;transform:translate(-50%,0)}70%{opacity:1}100%{opacity:0}}`;document.head.appendChild(css);
  const lab=document.getElementById('uiMode');if(lab&&lab.parentNode)lab.parentNode.style.display='none';
  const hint=document.getElementById('hint');if(hint)hint.innerHTML='<kbd>Esc</kbd> pausa · <kbd>H</kbd> categorias · <kbd>1–0</kbd> habilidades · <kbd>Tab</kbd> painel · <kbd>F2</kbd> desempenho';
  })();
AbilityHUD.prototype.setMode=function(m){this.mode='linear';};
{const U=AbilityHUD.prototype.update;AbilityHUD.prototype.update=function(dt,t){U.call(this,dt,t);const g=this.g;if(!g.catRing){g.catRing=new CategoryRing(g);g.miniHud=new MiniHud(g);}g.catRing.update(dt,t);if(g.state!=='start'&&g.state!=='select')g.miniHud.update();};}
window.CATEGORY_DEFS=CATEGORY_DEFS;window.selectCategory=selectCategory;


