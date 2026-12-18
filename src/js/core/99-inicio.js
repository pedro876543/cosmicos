/* ---------- 99. INÍCIO ----------
   Cria o jogo depois que todos os módulos (inclusive os que alteram a classe Game) foram carregados. Deve ser sempre o último do manifesto.
   SWP_REG expõe o cadastro aos testes automatizados no navegador (tests/), sem efeito no jogo. */
window.SWP=new Game();
window.SWP_REG={VFX,ABILITY_DEFS,ABILITY_BEHAVIORS,CATEGORY_DEFS,STATUS_DEFS,Targeting,CtxMenu};
