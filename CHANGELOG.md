# Changelog

## V0.14.4 · Gameplay & Interface Refinement — etapa 14.1E, fecha a 14.1 (12/12/2026)
- Auditoria dos poderes das duas heroínas sobre civis, inimigos e objetos, pelo caminho real de uso
  (`tests/auditoria_poderes.py`).
- Seleção de alvo: tolerância do clique sobre personagens de 14 para 22 px; poderes só contra inimigos deixam de mirar
  criaturas invocadas pela própria heroína.
- Mensagens específicas ao confirmar um alvo, no lugar de "nenhum alvo válido": nenhum alvo sob o cursor, alvo fora do alcance
  (com o máximo), só afeta inimigos, só afeta NPCs, escolha um objeto, escolha uma pessoa, entidade aliada.
- `window.SWP_REG` expõe o cadastro aos testes no navegador.

## V0.14.3 · Tutorials & Training — etapa 14.1D (12/12/2026)
- Tela de **Tutoriais** no menu inicial, na pausa e no Grimório/Arquivo Psíquico ("Tutorial desta habilidade"), separada por
  personagem e categoria, com tutorial geral (movimento, combate, categorias, ativação, energia, recargas, atalhos, Grimório,
  transformações).
- Ficha individual das 115 habilidades visíveis: finalidade, alvos, comando completo (H → categoria → tecla), forma de ativação,
  alcance, duração, consumo, recarga, requisitos, motivos de falha, exemplos e combinações. Os números vêm do cadastro central.
- **Praticar no treinamento:** leva à Zona de Treinamento, cria os alvos certos e confirma cada passo pelo efeito real no alvo.
  A telecinese livre tem roteiro próprio (cursor no carro → Q → rolagem → mover → arremessar/soltar).
- Textos em `src/js/tutorials/`; `tools/check.mjs` agora dá **erro** para habilidade visível sem tutorial.
- O jogo passa a ser criado em `core/99-inicio.js`, sempre o último módulo.
- O treino conta o efeito real em qualquer alvo próximo (vida, estados, marcas de poder, captura, encantamento, matéria, altura,
  posição de objetos), um bloqueio/reflexão/absorção nas defesas e a mudança dos sistemas da heroína nos poderes de área.
  Passos extras quando o poder exige: Manifestação Sombria, Hex, voo acima de 20 (Descida de Impacto), alvo amaldiçoado (Purificação).
- Correções: a tela de carregamento deixava de aceitar cliques só 0,65 s depois de sumir (agora libera ao começar a sumir); o
  treino revive a heroína se ela tiver sido derrotada e fecha menus de opções e mira pendentes.
- "Concentração do ritual" (fase interna do Ritual) deixou de aparecer como habilidade escolhível.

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
