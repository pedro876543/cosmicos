# Changelog

## V0.15.5A · Mystic Atmosphere — etapa 15.5A, identidade visual e motor de efeitos (18/12/2026)
- **Motor de efeitos compartilhado** (`powers/engine/08da-motor-efeitos.js`): paletas por manifestação (Magia do Caos, Darkhold,
  Caos Absoluto e uma psíquica reservada para a Nara), partículas próprias reaproveitadas (fumaça, brasas, fragmentos), rastros,
  filamentos orgânicos, hélices e contornos que envolvem alvos, bolhas de energia, ondas expansivas, distorção localizada, luz
  colorida no chão, impactos completos, dissipação gradual e ancoragem nas mãos (punho, cotovelo e antebraço nas 16 orientações).
- **Energia nas mãos da Mira:** filamentos nos dedos, energia circulando pelo punho, pequenas esferas instáveis, rastro do gesto,
  conexão entre as mãos e brasas; a intensidade acompanha o poder em uso; a energia fica mais fraca quando a mão está atrás do corpo.
- **Projéteis da Magia do Caos:** núcleo, camadas translúcidas com borda irregular, filamentos girando, faíscas, rastro irregular,
  fumaça residual, fragmentos e luz no chão. No fim do alcance o projétil se desfaz aos poucos; o rastro esmaece em todos os finais.
- **Impactos** (acertos, explosões e torrente): clarão, onda com anel saturado, luz no chão, fumaça, brasas e fragmentos; nas
  explosões maiores, uma distorção em anel.
- **Esfera em carga e torrente:** filamentos das mãos até a esfera, distorção leve, luz no chão e fumaça na ponta da torrente.
- **Telecinese da Mira:** a energia envolve o alvo aos poucos (hélice em pessoas, contorno vivo em objetos); o brilho acompanha o
  peso e o movimento; aura discreta sem preencher o alvo; partículas atrasam com o movimento; rastro no arremesso; dissipação ao soltar.
  Cada alvo da manipulação coletiva tem a própria manifestação.
- Com a Manifestação Sombria ativa, a energia da Mira usa a paleta do Darkhold (vinho e fumaça escura).
- **Desempenho:** a atualização das partículas deixou de remover itens um a um (menos da metade do tempo de lógica com muitos
  efeitos); densidade automática dos efeitos (`VFX.q`) abaixo de ~40 quadros por segundo, que também desliga a distorção.
- Nada muda em dano, alcance, custo, recarga, controles, física, IA ou nos poderes da Nara.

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
