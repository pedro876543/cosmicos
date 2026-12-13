# Instruções para o Claude neste repositório

- **Fonte oficial:** `src/`. Nunca edite `dist/Scarlet_Phoenix.html` (gerado) nem `index.html` (só redireciona).
- **Leia primeiro `docs/ARQUITETURA.md`**: tem o mapa dos módulos e onde fica cada coisa. Abra só os módulos que a tarefa exige.
- **A ordem dos módulos importa:** eles são trechos de um mesmo bloco de script, na ordem de `src/manifest.json`. Poderes, personagens
  e interfaces novos entram antes de `src/js/core/09-camera.js`; o que altera a classe `Game` entra depois de `core/12-jogo.js`. `core/99-inicio.js` (cria o jogo) é sempre o último.
- **A cada mudança:**
  1. `node tools/check.mjs`;
  2. `node tools/build.mjs`;
  3. teste no navegador (Playwright) abrindo `dist/Scarlet_Phoenix.html`;
  4. atualize `VERSION` em `src/js/core/00-config.js` e o `<title>` em `src/html/index.template.html`;
  5. registre a mudança no `CHANGELOG.md`;
  6. commit e push.
- **Personagens:** no jogo, Wanda e Jean são representadas pelas heroínas originais **Mira Kastell** e **Nara Vellis** (decisão
  permanente). Nas especificações do usuário, "Wanda" = Mira e "Jean" = Nara.
- **Toda habilidade nova** precisa de dados em `ABILITY_DEFS`, comportamento em `ABILITY_BEHAVIORS`, ícone e tutorial, e tem de ser
  testada sobre os alvos válidos. Toda manifestação nova precisa de modelo e cabelo em 16 direções (`orient16`).
- **Especificações e progresso das etapas** ficam nos documentos do projeto "jogo do caos" no Claude.
