# Arquitetura — Scarlet Witch & Phoenix

Versão: **V0.21 | Living City** (arquitetura modular desde a V0.14.2; a 15.5A foi feita antes da 15A). Fonte oficial: `src/`. Versão jogável: `dist/Scarlet_Phoenix.html` (gerada; não editar).

## Como o jogo é montado

O jogo é um único bloco de script (`{ 'use strict'; … }`). Cada arquivo de `src/js/` é um trecho de nível superior desse bloco, e
`src/manifest.json` define a **ordem de execução**. `tools/build.mjs` junta, nesta ordem:

1. `src/html/index.template.html`: cabeçalho, marcação da interface e os marcadores `/*@CSS@*/` e `/*@JS@*/`;
2. `src/styles/main.css` no lugar de `/*@CSS@*/`;
3. os módulos do manifesto, em sequência, no lugar de `/*@JS@*/`.

Todos os módulos compartilham o mesmo escopo, por isso não há `import`/`export`. Isso também elimina dependências circulares de
carregamento. O que vale é a ordem: um módulo só pode usar no carregamento o que foi definido em módulos anteriores. Funções
chamadas depois, durante o jogo, podem usar qualquer coisa.

**Regra de posição para módulos novos:** poderes, personagens e interfaces entram antes de `core/09-camera.js`. Quem altera a classe
`Game` (definida em `core/12-jogo.js`) entra depois dela, como `ui/08v-menu-carregamento.js`. O jogo só é criado em
`core/99-inicio.js`, o último módulo, então todo ajuste na classe `Game` já está aplicado quando ela é instanciada.

**Tutoriais:** toda habilidade visível precisa de texto em `src/js/tutorials/08w-tutoriais-dados.js` (`TT(id, finalidade, alvos,
falhas, exemplos, combinações, {r: requisitos, t: alvos do treino})`); o restante da ficha vem do cadastro.

## Mapa dos módulos

| Pasta | Módulo | Responsabilidade |
|---|---|---|
| core | 00-config | VERSION, CONFIG (mundo, câmera, física, renderização) |
| core | 01-utilitarios | Matemática, RNG, retângulos, canvas auxiliares |
| core | 01b-plataforma | `Platform`: modo Computador/Celular (`cel`, `set`, `hooks`, `key` para salvamentos separados, `npcs`) |
| core | 02-entrada | BINDINGS (teclas), classe Input |
| core | 03-espaco-colisao | Grade espacial e colisão de formas |
| world | 04-entidades | Entity e propriedades físicas dos objetos (materiais, massa, mobilidade) |
| world | 05-sprites | Arte pré-renderizada: prédios, árvores, veículos, mobiliário urbano |
| world | 06-chao | Pintura do chão |
| world | 07-cidade | World e CityGenerator (traçado, quarteirões, regiões, ruínas, área de testes) |
| physics | 07b-fisica | Física 2D com altura (eixo Z), corpos, colisões |
| physics | 07c-objetos | Estados, destruição, seleção e restauração de objetos |
| characters | 08-personagem-animacao | Character: esqueleto 2.5D, IK, locomoção, camadas, CharacterRenderer, HairStyles |
| npc | 08b-npcs | NPCs: navegação A*, percepção, emoções, memória, rotinas, diálogos |
| combat | 08c-combate | Atributos, dano, estados, projéteis, efeitos, inimigos, zona de treino |
| powers/engine | 08d-motor-habilidades | **Motor universal**: ABILITY_DEFS, ABILITY_BEHAVIORS, ativações, alvos, AbilityManager, ícones, catálogo |
| powers/engine | 08da-motor-efeitos | **Motor de efeitos (VFX)**: paletas, partículas reaproveitadas (fumaça, brasas, fragmentos), rastros, filamentos, hélices, contornos, ondas, distorção, luz no chão, impactos, dissipação, ancoragem nas mãos, orçamento automático |
| physics | 08db-destruicao-avancada | Etapa 15C: fragmentos e efeitos por material, carcaças, restos por tipo, marcas no chão, fachadas, incêndios; envolve `burst`, `update`, `damage`, `destroy`, `staticVisual`, `drawGround`, `drawFragments` e a restauração do `ObjectSystem` |
| characters | 08e-personagens-jogaveis | CHARACTER_DEFS (Mira e Nara), seleção, sessões, salvamento |
| powers/mira | 08f … 08r | Poderes da Mira (Wanda): Magia do Caos, Telecinese, Defesa, Voo, Feitiçaria, Runas, Mente e Ilusões, Matéria, Hex e Realidade, Darkhold, Dimensionais, telecinese ampliada |
| characters | 08k-orientacao-16-direcoes | ORIENT16, modelo direcional, MANIFESTATIONS (formas) |
| powers/mira | 08ra-atmosfera-mistica | Etapa 15.5A: energia nas mãos, projéteis, impactos, torrente, esfera e telecinese da Mira sobre o motor de efeitos (só visual) |
| powers/mira | 08rb-caos-absoluto | Etapa 15A: manifestação Caos Absoluto (forma, roupa `chaosregalia`, coroa `chaosCrown`, cabelo `hair16`/`hairStates`, `AbsoluteManager` em `M.abs`, amplificação, transformação, `ManifestSelector`) |
| powers/mira | 08rc-caos-extraordinario | Etapa 15B: habilidades 01–16 do Caos Absoluto (`reqAbs`), conjuntos `energiaX`/`dominioX`, estado `supCaos`, ganchos no `Ward.projCheck`, teto de potência |
| powers/mira | 08rd-caos-defesa-restauracao | Etapa 15C: habilidades 17–25 (defesa e restauração), `XGuard` (proteção dimensional e contra alteração da realidade), Santuário nos projéteis e no dano a objetos, Barreira do Caos com segmentos de colisão, conjuntos `defesaX`/`restauraX` |
| powers/mira | 08re-caos-supremo | Etapa 15D: habilidades 26–30 (Avatar, Julgamento, Domínio, Probabilidade Extrema, Liberação Suprema); ganchos em `execute`, `ProjectileSystem.fire`, `Mech.explosion`, `power`, `areaOf`, `Runes.power`, `DamageSystem.apply`; conjunto `supremasX` |
| powers/mira | 08rf-atmosfera-sobrenatural | Etapa 15.5B (só visual): kit `ARC`/`ARC_RITUALS`/`drawRitual`; envolve `drawSorcery`, `drawRuneGlyph`, `drawRunes`, `drawMind`, `Mind.pop`, `drawMatter`, `drawHexWall`, `drawHex`, `drawDkBook`, `drawDim` |
| powers/mira | 08rg-acabamento-visual | Etapa 15.5C: `XLIGHT` (luz, sombras, escurecimento), voo (`drawFlight`), escudos e barreiras (`drawWard`), sons de manifestação (`mf*`, `am*`) |
| powers/mira | 08rh-restauracao-total | V0.15.5.2: Restauração Total (onda lenta pela cidade, zona `xrestore`, `M._xrest`) e imunidade nas transformações (`TRANS_IDS`, `o._transImmune`, embrulho de `Combatant.invulnerable`) |
| powers/mira | 08rj-rajada-carregada | V0.15.5.4: rajada carregada no botão esquerdo (`cb._rc`, `rcTick`/`rcRelease`/`rcCancel` em `CombatSystem`, embrulhos de `playerAttack`/`playerControl`) |
| powers/mira | 08ri-manipulacao-temporal | Etapa 16A: núcleo temporal `Chrono` (`chronoOf(g)` → `g._chrono`: campos, fluxos por entidade, ciclos, âncora, registro seletivo `hist`, `apply`/`revertArea`), habilidades `mira_t_*`, ganchos em `Combatant.update`, `PhysicsWorld.step`, `ProjectileSystem.update`, `FxSystem.update`, `updateZones`, `ObjectSystem.damage`, `RealityLog.add`, `envMark`/`envIgnite`, `AbilityManager.confirm` (alvo próprio/destroços/ponto) |
| powers/mira | 08rk-manipulacao-espacial | Etapa 16B: `SpaceManager` (`spaceOf(g)` → `g._space`: `fields` de distorção, `passages` (fendas), `place` (segundo ponto), `pocket` (dimensão de bolso a leste do mapa, `e._pocket`)), habilidades `mira_s_*`; ganchos em `PhysicsWorld.step` (passo separado para corpos da dimensão), `Character.update` (mundo próprio da dimensão), `ProjectileSystem.update`/`fire`, `World.regionAt`, `Input.drain`, `AbilityManager.check` (poderes permitidos na dimensão) e `confirm` (libertar presos) |
| powers/mira | 08rl-probabilidade-causalidade | Etapa 16C: `ProbManager` (`probOf(g)` → `g._prob`: `zones` de azar, `rules` de causalidade (`CAUSAL_RULES`), reconstruções e temporizadores), habilidades `mira_p_*`, estados `sorteExtra`/`infortunioColetivo`/`armaFalha`/`falhaProxima`; ganchos em `DamageSystem.apply`, `Mech.explosion`, `ObjectSystem.damage`, `CombatSystem.noise`/`alertAround`, `Enemy.attack`, `ProjectileSystem.update`, `AbilityManager.cost`/`confirm`; Hex ampliado (`HexManager.update`/`undo`/`editor`: `rules.chrono`, `prob`, `resPeople`, `powers`, `erase`, configurações salvas `swp_hex_presets`) |
| powers/mira | 08rm-realidades-alternativas | Etapa 16D: `RealityManager` (`realmOf(g)` → `g._realm`: `REALITY_DEFS` + `customs`, `cur`, `layers` (realidade ativa + camada da Reescrita Suprema com `region`/`props`), `states` por realidade, aplicação preguiçosa (materiais, gravidade, população escondida `_rHid`, roupas, velocidade), ecos, rupturas, supressões, reconstruções, derrotados recentes `fallen`); habilidades `mira_r_*`; ganchos em `Chrono.k`/`busy` (tempo da realidade), `Entity.draw` (construções e vegetação tingidas com cache), `Character.draw`, `CombatSystem.removeEnemy`, `DimManager.dreamStart`/`dreamEnd`, `SpaceManager.update` e Fenda (passagem para outra realidade), `Enemy.update` (amigo/esquecido) |
| powers/nara | 08s-telecinese | Telecinese da Nara (Jean): PsiTK, habilidades 01–10, impulso psíquico, visual rosa-violeta |
| characters | 08t-cabelos | HairRig: cabelos ancorados em 3D, HAIR16 (16 vistas), HAIR_STATE_P (estados) |
| ui | 08y-seletor-manifestacao | Cria o seletor de manifestações (V), teclas no estado 'manif' e a opção "Animações longas de transformação" (depois de 12-jogo) |
| ui | 08z-opcoes-sandbox | Etapa 15D: opções de efeitos (`FXOPT`: partículas, tremores, flashes), controles de poder do sandbox (`g.training.sbx`), tema `body.abs-on`, categoria `supremasX` |
| ui | 08za-qualidade-galeria | Etapa 15.5C: `GFX`/`GFX_PRESETS`/`gfxApply` (qualidade e resolução, guardadas em `localStorage.swp_gfx`), `PowerGallery` (`g.gallery`) |
| ui | 08zb-tempo-jogo | Etapa 16: integra o `Chrono` ao passo fixo (`Game.fixedUpdate`: atualização escalada por ator, atores parados presos no lugar) , atualiza o `SpaceManager`, suspende pessoas levadas à dimensão de bolso, libera a câmera lá dentro , atualiza o `ProbManager` e o `RealityManager` (rupturas, reconstruções, supressões), suspende NPCs escondidos pela realidade e cria as categorias `tempo`, `espaco`, `prob`, `realidades` e `supremaR` no círculo |
| powers/mira | 08rn-caos-absoluto-explosao | Transformação do Caos Absoluto (`ABX`): concentração, implosão, explosão, câmera lenta e rachaduras (`AbxScar`); versão leve com FPS < 42. Fica depois de 12-jogo porque envolve `Game.fixedUpdate` |
| powers/mira | 08ro-darkhold-para-caos | Passagem direta do Darkhold para o Caos Absoluto (`ABD`): correntes, páginas, eclipse e onda negra; a corrida `mira_abs_ativar` leva `data.dk` |
| powers/mira | 08rp-voo-do-caos | Voo no Caos Absoluto: `CFLY` (ajustes), `Flight.cf` (estado), `chaosBolt` (raio no chão, só inimigos), `drawChaosFlight` |
| ui | 08zc-celular-toque | Modo celular: `TouchControls` (`g.touch`): direcional, joystick de ataque (que vira o da telecinese), botões, mira automática e por arraste; sensibilidade em `TSTICK`, zoom fixo em `CEL_VIEW`. Traduz o toque em teclas/mouse de `Input`; só age com `Platform.cel` |
| ui | 08zd-celular-jogo | Modo celular: `CEL_CATS` (128 poderes da Mira em 18 grupos de até 8, 10 da Nara; conjuntos a partir de `ABILITY_SETS.length`), seletor no menu, textos, tela cheia, pausa ao sair. Estilos em `src/styles/celular.css` (sempre sob `body.cel`) |
| ui | 08ze-desempenho-automatico | `GAMEOPT` (opções do jogo), `DIFICULDADES`, `APERF` (nível automático 0 a 4). Fica depois de `core/12-jogo` |
| ui | 08zg-missoes | `QUESTS` (dados das missões) e `QuestSystem` (`g.quests`): quem dá a missão, diálogo (estado `quest`), passos, painel, setas e prêmio; progresso em `swp_missoes` |
| world | 08zf-mundo-vivo | `WorldLife` (`g.life`): relógio, luz da noite (mapa 1/8 da tela; cor lisa no nível 4), chuva e reputação (`repAdd(g,valor,motivo)`); estado em `swp_mundo` |
| world | 07a-caverna | Traçado e arte da caverna ao sul da cidade (`CAVE`, coordenadas locais; `caveW` converte): rocha, cristais, porta (`CaveGate`), selo (`CaveDoor`), colosso adormecido e pintura do chão (`caveBakeJobs`) |
| ui | 08zi-caverna-jogo | `CaveSystem` (`g.cave`): passagem (estado `cave`), cidade suspensa, guardiões `cv*`, porta, reaparecimento, escuridão (`drawLight`), minimapa; `CAVE_OFF` = poderes bloqueados; progresso em `swp_caverna`. A cidade mede `CONFIG.world`; `world.height` inclui a caverna |
| ui | 08zj-caverna-viva | `CaveLive` (`g.cave.live`): cristais, `rockFall(x,y,o)` (pedra com aviso, reutilizável), água, morcegos, veias, selos da porta, `look()` (câmera de apresentação) |
| ui | 08zk-colosso-luta | `ColossusFight` (`g.cave.luta`): roteiro em geradores (`a_*`), `ColossusCore` (alvo dos poderes, `_big`), `ColossusFist`, desenho em peças (`drawBody`, `floor`, `over`), barra `#chefe`. Números em `COLOSSO` e, por dificuldade, `COLOSSO_DIF` |
| ui | 08zl-colosso-cenas | `Cena` (`g.cena`): trava de comandos, câmera, título, câmera lenta (`lento`) e pular, reutilizável por qualquer cena; `abertura` e `desfecho` do colosso |
| ui | 08zm-ecos-do-caos | Evolução da Mira: `ECOS` (dados das melhorias), `EcoSystem` (`g.ecos`): essência, cristal (`orb`), escolha (estado `eco`), lista na pausa e efeitos. `r(id)` = nível, `val(id)` = valor do nível, `area()` fere só inimigos. Dano causado por eco leva `h.eco` para não disparar outro; disparos extras usam `ability:'eco'` |
| ui | 08zn-ecos-combinados | Combinações (`dupla:[a,b]`) e ecos raros (`raro`) em `ECOS`, com nível único (`max:1`); efeitos em `EcoSystem.extras(dt)` e desenho em `extrasChao`. Os ganchos no combate ficam em 08zm |
| core | 01b-plataforma (`Gira`) | Tela deitada com o celular em pé. No CSS use `calc(N*var(--vw))`, nunca `Nvw`/`Nvh`; toques e medidas já chegam convertidos |
| audio | 08zh-musica | `TRACKS` (partituras), `Orchestra` (instrumentos), `Music` (compõe em blocos num OfflineAudioContext, guarda em laço e troca conforme a situação); volume em `swp_musica`; `Tape` guarda as gravações (mudar uma partitura exige trocar `MUS_VER`); `Music.sting(id)` toca as faixas `once` |
| ui | 08u-circulo-categorias | CATEGORY_DEFS, círculo de categorias (H), barra da categoria, nome em destaque |
| core | 09-camera | Câmera |
| core | 10-renderizacao | Renderer (chão em blocos, ordenação, desenho do mundo; `scaled`/`blit`: imagens guardadas na escala da tela — quem repintar um `sprite.canvas` já exibido precisa criar outro canvas) |
| ui | 11-hud | HUD, minimapa, inspeção, CONTROLS |
| core | 12-jogo | Classe Game: laço (`loop`, protegido por `fault`), ritmo da simulação (`tunePace`: 120 ou 60 passos por segundo; use sempre `dt`, nunca um valor fixo por passo), estados, ações, pausa, seleção, salvamento |
| tutorials | 08w-tutoriais-dados | Textos dos tutoriais (TUTORIAL_TEXT, TUTORIAL_GERAL), copiados para `ABILITY_DEFS[id].tutorial` |
| ui | 08v-menu-carregamento | Menu inicial, LoadScreen, Game.loadJobs (carregamento real em etapas), voltar ao menu |
| ui | 08x-tutoriais-tela | Tela de tutoriais, ficha montada do cadastro (`tutorialOf`) e treinamento prático (`Training14`) |
| core | 99-inicio | `window.SWP=new Game()` e `window.SWP_REG` (cadastro para testes): sempre o último módulo |

## Onde fica cada coisa

- **Cadastro de habilidades (dados):** `ABILITY_DEFS`, no módulo de cada categoria (por exemplo, `powers/mira/08p-darkhold.js`). Os campos estão
  descritos em `powers/engine/08d-motor-habilidades.js`. Grimório, Arquivo Psíquico, círculo, barra e tutoriais leem esse mesmo cadastro.
- **Comportamento das habilidades:** `ABILITY_BEHAVIORS[id]`, no mesmo módulo dos dados.
- **Categorias do círculo:** `CATEGORY_DEFS`, em `ui/08u-circulo-categorias.js`; cada categoria aponta para conjuntos (páginas) do personagem.
- **Conjuntos iniciais de cada personagem:** `CHARACTER_DEFS.<id>.abilities.sets`, definidos em `08e` e completados por cada módulo de poderes.
- **Modelos e animações:** `characters/08-personagem-animacao.js` (corpo), `08k` (16 direções e formas), poses de magia em `MIRA_POSES`
  (`08f` e seguintes), poses psíquicas em `08s`.
- **Cabelos:** `characters/08t-cabelos.js`. Toda manifestação nova precisa de `orient16` para usar o HairRig.
- **Tutoriais:** a criar na etapa 14.1D, no campo `tutorial` de cada habilidade. `npm run check` lista as habilidades sem tutorial.
- **Manifestações:** registre em `MANIFESTATIONS`, forma em `CHARACTER_DEFS.<id>.formas.<forma>` (look, posture, motion, hair16, hairStates). Modificadores de poder de uma forma entram por `power`, `cost`, `dom` e `reach` do `AbilityManager`.
- **Efeitos visuais:** use os componentes de `VFX` (`powers/engine/08da-motor-efeitos.js`) com a paleta da manifestação (`VFX_PAL`). Impacto completo numa predefinição: campo `vfx` em `FX_PRESETS`. Efeito temporizado novo: registre o desenho em `VFX.TIMED_DRAW`. A densidade cai sozinha (`VFX.q`) quando o jogo fica abaixo de ~40 quadros por segundo.
- **Estilos:** `src/styles/main.css`. Alguns módulos injetam o próprio CSS (como 08u e 08v).
- **Marcação da interface (menus, painéis):** `src/html/index.template.html`.

## Procedimentos

**Executar:** abra `dist/Scarlet_Phoenix.html` no navegador. Não precisa de servidor, internet nem instalação.

**Alterar:**
1. edite os módulos em `src/`;
2. rode `npm run check` (validação);
3. rode `npm run build` (gera o HTML);
4. teste no navegador;
5. atualize `VERSION` em `core/00-config.js` e o `<title>` do modelo;
6. registre a mudança no `CHANGELOG.md`;
7. faça o commit.

`npm run dev` monta de novo a cada arquivo salvo.

**Novo módulo:** crie o arquivo em `src/js/<pasta>/`, inclua-o em `src/manifest.json` na posição certa e rode `npm run check`. O validador
acusa os arquivos que ficaram fora do manifesto.

## Validação (`npm run check`)

O validador não depende de nada além do Node e confere:
- o manifesto e a sintaxe de cada módulo, com arquivo e linha;
- o carregamento do jogo inteiro num ambiente simulado, sem navegador;
- habilidades: id único e igual à chave, nome, ativação, categoria, ícone e comportamento;
- conjuntos e categorias do círculo apontando para habilidades e conjuntos existentes;
- teclas ligadas a duas ações;
- habilidades sem tutorial (aviso).

## Limitações

- O Vite não é usado: a instalação de pacotes está bloqueada no ambiente do Claude, e a montagem por concatenação garante um HTML
  idêntico ao original. Adotar o Vite exigiria converter tudo para `import`/`export`, uma reescrita grande.
- Os testes de navegador (Playwright) existem só no ambiente do Claude. O `npm run check` cobre o que dá para validar sem navegador.
- Os módulos usam o escopo compartilhado e se estendem por "envoltórios" (`const F=X.prototype.m; X.prototype.m=function(){…F.call(this)…}`),
  de modo que a ordem do manifesto importa.

## Histórico da migração

- **V0.14.2 (12/12/2026):** o HTML único da V0.14.1c foi dividido em 36 módulos nos limites das seções originais (0 a 12, 7B, 7C e 8B a 8V),
  sem alterar uma linha de código. A montagem gera um arquivo idêntico byte a byte ao original, mudando só a versão. Os testes de
  regressão no navegador (menu, carregamento, círculo, poderes da Nara, cabelos e as 95 habilidades da Mira) passaram.


## Testes no navegador (opcionais, Python + Playwright)

- `tests/celular_toque.py [mira|nara]`: celular simulado (844×390); usa por toque cada poder do modo celular, tocando e arrastando.
- Site (Vercel, repositório `jogodocaos`): `node tools/site.mjs <pasta>` copia o jogo gerado e acrescenta ícone, capa, manifesto e modo offline (`src/site/`, `sw.js`).
- `tests/navegador_fluxo.py`: menu, carregamento, jogo, retorno ao menu.
- `tests/auditoria_poderes.py <mira|nara> <civil|inimigo|caixa> [ids]`: aplica cada poder a um alvo pelo caminho real e mostra efeito, motivo de falha e permanência após 2 s. Inimigos são testados na Zona de Treinamento (fora dela entram em modo de retorno e se recuperam).
