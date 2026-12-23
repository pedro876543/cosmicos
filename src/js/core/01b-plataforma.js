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
