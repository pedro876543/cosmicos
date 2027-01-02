/* ---------- 1B. PLATAFORMA: COMPUTADOR OU CELULAR (V0.16.2) ----------
   A escolha é feita no menu inicial, antes de a cidade ser criada, e fica guardada no navegador. O jogo é o mesmo; o modo celular troca os
   controles (ui/08zc-celular-toque.js), usa menos poderes (ui/08zd-celular-jogo.js), menos moradores e começa na qualidade Baixa.
   Quem precisa saber o modo consulta Platform.cel. Progresso e qualidade gráfica são guardados separadamente em cada modo. */
const Platform={
  KEY:'swp_plataforma',mode:'pc',hooks:[],
  get cel(){return this.mode==='cel';},
  // aparelho com toque como entrada principal
  suggest(){try{return matchMedia('(pointer:coarse)').matches&&(navigator.maxTouchPoints||0)>0?'cel':'pc';}catch(e){return'pc';}},
  saved(){try{const v=localStorage.getItem(this.KEY);return v==='pc'||v==='cel'?v:null;}catch(e){return null;}},
  set(m,keep){this.mode=m==='cel'?'cel':'pc';if(keep)try{localStorage.setItem(this.KEY,this.mode);}catch(e){}for(const f of this.hooks)f(this.mode);},
  key(k){return this.cel?k+'_cel':k;}, // chave de armazenamento própria do modo
  npcs(n){return this.cel?Math.max(1,Math.round(n*0.5)):n;},
};
// Tela deitada automática (V0.19): nenhum site pode girar a tela do iPhone, então, com o celular em pé, a página inteira é desenhada girada
// 90°. Para o resto do jogo nada muda: innerWidth/innerHeight, a posição dos toques e a dos elementos já chegam na orientação deitada.
// Se o próprio aparelho girar, volta ao normal sozinho.
const Gira={on:false,ok:false,
  init(){try{const w=Object.getOwnPropertyDescriptor(window,'innerWidth'),h=Object.getOwnPropertyDescriptor(window,'innerHeight'),me=MouseEvent.prototype,cx=Object.getOwnPropertyDescriptor(me,'clientX'),cy=Object.getOwnPropertyDescriptor(me,'clientY'),br=Element.prototype.getBoundingClientRect;if(!w||!w.get||!w.configurable||!cx||!cx.get||!cx.configurable)return;
      this.W=()=>w.get.call(window);this.H=()=>h.get.call(window);const G=this;
      Object.defineProperty(window,'innerWidth',{configurable:true,enumerable:true,get(){return G.on?G.H():G.W();},set(v){}});Object.defineProperty(window,'innerHeight',{configurable:true,enumerable:true,get(){return G.on?G.W():G.H();},set(v){}});
      Object.defineProperty(me,'clientX',{configurable:true,enumerable:true,get(){return G.on?cy.get.call(this):cx.get.call(this);}});Object.defineProperty(me,'clientY',{configurable:true,enumerable:true,get(){return G.on?G.W()-cx.get.call(this):cy.get.call(this);}});
      Element.prototype.getBoundingClientRect=function(){const r=br.call(this);return G.on?new DOMRect(r.top,G.W()-r.right,r.height,r.width):r;};
      this.ok=true;for(const e of['resize','orientationchange'])addEventListener(e,()=>this.check());Platform.hooks.push(()=>{if(this.check())dispatchEvent(new Event('resize'));});}catch(e){}},
  check(){if(!this.ok||!document.body)return false;const w=this.W(),h=this.H(),on=Platform.cel&&h>w*1.05,B=document.body,S=B.style,ch=on!==this.on;this.on=on;B.classList.toggle('gira',on);if(on){S.width=h+'px';S.height=w+'px';S.transform=`translateX(${w}px) rotate(90deg)`;S.setProperty('--vw',h/100+'px');S.setProperty('--vh',w/100+'px');}else if(ch){S.width=S.height=S.transform='';S.removeProperty('--vw');S.removeProperty('--vh');}return ch;}};
Gira.init();
