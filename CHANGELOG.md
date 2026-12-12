# Changelog

## V0.14.2 · Modular Architecture (12/12/2026)
- O HTML único foi dividido em 36 módulos (`src/`) nos limites das seções originais, sem alterar o código.
- `tools/build.mjs` gera `dist/Scarlet_Phoenix.html`, idêntico ao original exceto pela versão.
- `tools/check.mjs` valida o manifesto, a sintaxe por módulo, o carregamento simulado, o cadastro de habilidades, as categorias do
  círculo, os ícones, os comportamentos, as teclas e as habilidades sem tutorial.
- Documentação: README, docs/ARQUITETURA.md e CLAUDE.md.

## V0.14.1c · Menu inicial e carregamento real
- Menu com cena própria, sem o mapa; o mundo é carregado só depois da escolha da personagem, em etapas reais com porcentagem.
- "Menu principal" na pausa. O estado do desenho é limpo a cada quadro (proteção contra a tela cinza com rastros).

## V0.14.1b · Círculo de categorias
- H abre o círculo de categorias e pausa o jogo; 1–0 escolhem as habilidades da categoria; a barra mostra a categoria atual.

## V0.14.1a · Cabelos
- Cabelos ancorados em 3D, com 16 vistas e 10 estados (Mira, Mira Darkhold e Nara).

## V0.14a / V0.14a.1 · Telecinese da Nara
- Telecinese livre (Q), impulso psíquico e habilidades 01–10, com identidade visual rosa-violeta.

Versões anteriores (V0.1 a V0.13.1): ver `docs/` do projeto no Claude (estado-do-desenvolvimento e progresso por etapa).
