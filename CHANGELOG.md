# Changelog

## V0.21 · Living City — Ecos do Caos, parte 2: combinações, raros e refazer (02/01/2027)
- **6 combinações (`08zn-ecos-combinados.js`), de nível único:** entram no sorteio (60% das ofertas) quando a Mira tem os dois ecos. Reação em Cadeia,
  Tempestade Contida, Passo do Eco, Fortaleza Carmesim, Órbita Arcana, Pacto de Sangue.
- **4 ecos raros do colosso:** Pele de Pedra, Punho do Colosso, Raio do Cristal, Passo de Gigante. Uma escolha na primeira vitória (vale para quem
  já tinha vencido) e uma em cada revanche, até ter os quatro. Cristal próprio, azul-esverdeado.
- **Refazer escolhas** em Pausa → Ecos do Caos: de graça, fora de luta, com confirmação. Todos os níveis voltam como escolhas.
- Com várias escolhas guardadas, a tela passa direto para a próxima.
- **Correção (defeito antigo, de `08da`):** a ondulação de cada explosão ou esquiva nunca era apagada. Os anéis ficavam no chão e se acumulavam.
  Com 150 acumulados, o desenho do quadro caiu de 4,1 para 2,6 ms no teste.
- **Testes:** `tests/ecos_do_caos.py` cobre combinações, raros, sorteio e refazer.

## V0.20 · Living City — Ecos do Caos: a evolução da Mira, parte 1 (02/01/2027)
- **Essência:** cada inimigo vencido vale 1, 2 (feiticeiros) ou 3 (pesados). Enche a linha dourada sob a energia. Custo do eco: de 4 a 8.
  Inimigos criados no treino, ou com vida/energia infinitas, não contam.
- **Cristal:** com a essência cheia e sem inimigos atacando, um cristal aparece perto da Mira. F ou o botão Absorver abre a escolha de 1 entre 3.
  As opções ficam guardadas: adiar ou recarregar o jogo não sorteia outras.
- **12 melhorias de 3 níveis (`ECOS`, em `08zm-ecos-do-caos.js`):** Ricochete, Marca Carmesim, Eco Arcano, Fragmentos Vivos, Concentração, Retaliação,
  Segundo Fôlego, Rastro de Caos, Reflexo Escarlate, Impacto Instável, Sede do Caos, Fúria Carmesim. Os efeitos passivos só atingem inimigos.
- **Ecos garantidos:** 1 na primeira conclusão de cada missão e 2 na primeira vitória contra o colosso (valem para quem já tinha vencido).
  Refazer missão dá 4 de essência; revanche com o colosso dá 8.
- **Pausa → Ecos do Caos:** lista com níveis e essência. Texto novo nos tutoriais gerais. Salvamento em `swp_ecos`. Só para a Mira.
- **Testes:** `tests/ecos_do_caos.py`; `luta_colosso.py … ecos=N`; `estresse_poderes.py … ecos`.

## V0.19.1 · Living City — Colosso mais justo e cenas da luta (02/01/2027)
- **Cena de abertura (`08zl-colosso-cenas.js`), só na primeira luta:** ela toca o cristal com a magia, o coração bate três vezes, os olhos
  acendem, ele se levanta e ruge. Nas outras tentativas a apresentação é curta (antes, a da fase 1 repetia inteira a cada derrota).
- **Cena de desfecho, só na primeira vitória:** o tempo desacelera no golpe final, a luz sai pelas rachaduras, ele desaba e o coração passa
  para a heroína. A vitória é salva no começo da cena.
- As duas podem ser puladas (botão Pular; Enter no computador) e pausadas. Comandos ficam travados até o fim.
- **Queda sem castigo duplo:** ao ser derrubada, ela não se fere no chão nem por 0,7 s depois de levantar. Antes, um punho levava aos
  seguintes e a vida inteira ia embora de uma vez.
- **Punhos:** param de seguir a heroína um tempo fixo antes do golpe (0,46 / 0,43 / 0,37 s). Na fase 3 sobravam 0,29 s, menos do que ela
  leva para correr para fora da área.
- **Sequência de punhos:** só o último solta onda de choque. Na fase 3 são 3 punhos (4 no Difícil).
- Tranquilo e Normal: pausas e ponto fraco aberto 10% mais longos, e menos pedras na fase 3. A vida do chefe não mudou. Números em `COLOSSO_DIF`.
- **Testes:** `tests/luta_colosso.py` (robô que joga como uma pessoa, para medir a dificuldade) e `tests/cenas_colosso.py`.

## V0.19 · Living City — A luta do colosso e tela deitada automática (02/01/2027)
- **Colosso de Pedra (`08zk-colosso-luta.js`):** F no salão desperta o chefe. Três fases (O despertar, Fúria, Desespero), todo ataque avisado
  no chão: punhos que se soltam dos braços, varrida, tremor com pedras, raio do cristal, fragmentos, fendas no chão, espiral de esferas.
- **Ponto fraco:** as placas do peito seguram o dano; quando ele cansa ou perde o equilíbrio, o cristal abre. Acertá-lo devolve vida e energia.
  Poderes de controle não o prendem: tiram equilíbrio. Nenhum poder consegue removê-lo, movê-lo ou convertê-lo.
- Derrota: a próxima tentativa começa na fase em que parou. Vitória: +30 de vida e +30 de energia máximas; dá para enfrentá-lo de novo.
- Vida do chefe conforme a dificuldade: 1500, 2000 ou 2500.
- **Músicas do chefe:** uma por fase (`chefe1`–`chefe3`), cada vez mais intensa, e o toque `triunfo`.
- **Tela deitada automática (`01b`, `Gira`):** com o celular em pé, a página inteira é desenhada girada, com os toques acompanhando.
  Medidas de tela no CSS passam a usar `--vw`/`--vh`.
- **Teste:** `tests/estresse_poderes.py <sementes> chefe`.

## V0.18.1 · Living City — caverna viva e trilha ampliada (26/12/2026)
- **Cristais úteis:** o rubro explode nos inimigos por perto (e puxa os vizinhos); o das águas devolve energia e vida. Voltam a cada entrada.
- **Pedras do teto (`rockFall`):** três pontos cedem quando ela passa, com sombra de aviso; também ferem os guardiões. Golpes muito fortes
  soltam pedras sobre eles.
- **Porta com 7 selos:** um se apaga por guardião vencido; no fim a câmera mostra a porta abrindo.
- **Apresentação do colosso** na primeira entrada no salão: ele abre os olhos por um instante. Ele respira, e as veias pulsam até ele.
- Água que ondula, morcegos, névoa, feixe de luz na saída e luz própria da heroína.
- **Trilha:** tema de luta da caverna, toques de vitória, do colosso e de derrota, parte nova na cidade com o tema da heroína, solistas menos
  mecânicos e trocas no compasso. As faixas compostas ficam guardadas no aparelho (`swp-musica`, IndexedDB).

## V0.18 · Living City — Caverna do Colosso e trilha sonora (26/12/2026)
- **Caverna do Colosso (`07a-caverna.js`, `08zi-caverna-jogo.js`):** o Selo das Ruínas abre com magia (F) e leva a uma caverna com
  entrada, duas salas e o salão. Sete guardiões de quatro tipos; vencidos, a porta selada se abre e fica aberta (progresso salvo).
  Escuridão com luz da heroína, dos cristais e dos poderes; minimapa, painel e sons próprios. O colosso ainda dorme.
- Derrotada lá dentro, a heroína reaparece na entrada ou, com a porta aberta, na frente do salão.
- A cidade fica suspensa enquanto ela está na caverna. Oito poderes que mexem com a cidade ou criam lugares não funcionam lá dentro.
- **Trilha sonora original (`08zh-musica.js`):** cidade de dia, cidade à noite, luta, caverna e Caos Absoluto, compostas e sintetizadas
  pelo próprio jogo. Barra "Música" no menu e na pausa. Os temas do chefe entram com ele.
- **Correção:** a barra de volume tinha 16 px de largura.

## V0.17.4 · Living City — Voo do Caos (26/12/2026)
- **Voo próprio no Caos Absoluto (`08rp-voo-do-caos.js`), no computador e no celular:** decolagem que racha o chão, runas e pedras em
  órbita, raios escarlates e negros saindo do corpo, rastro elétrico com pedaços de realidade, estouro nas curvas fechadas, onda no
  pouso e som próprio. Começa e termina junto com a forma, mesmo no ar.
- **Raios que caem embaixo dela:** 2 de dano, só em inimigos; não atingem pessoas nem objetos. Mais frequentes em alta velocidade.
- Versão leve com FPS baixo ou partículas reduzidas; "Reduzir flashes" suaviza os raios. O voo comum e o do Darkhold não mudaram.

## V0.17.3 · Living City — todos os poderes no círculo do celular (26/12/2026)
- **Celular:** saiu o botão Página. Cada grupo de poderes é uma opção do círculo (Telecinese 1, Telecinese 2, Caos Absoluto 1 a 3),
  18 no total, com ícone e descrição próprios.
- O círculo ocupa quase toda a altura da tela no celular, e tocar no nome também escolhe. No computador nada mudou.

## V0.17.2 · Living City — imagem nítida no celular (26/12/2026)
- **Celular, resolução:** era 1,2 ponto por ponto e podia cair a 0,55. Agora Baixa 1,5 · Média 2 · Alta 2,5, com mínimo de 1,5, e o
  chão é pintado com mais detalhe. O padrão passa a Alta no iPhone 11 em diante (e telas de 3 pontos) e Média nos outros.
- **Tela preta corrigida:** mudar a resolução apagava a imagem depois de desenhada; a troca agora acontece no começo do quadro.
- **Ajuste automático:** ignora engasgos isolados e não baixa a qualidade quando o aparelho está travado em 30 FPS.
- **Celular:** ícones de todas as páginas são preparados logo depois de entrar no jogo.

## V0.17.1 · Living City — mais poderes da Mira no celular (26/12/2026)
- **Celular:** a Mira passa de 50 para 128 poderes. Cada categoria pode ter páginas de até 8 poderes (`paginas` em `CEL_CATS`) e
  um botão novo, Página, ao lado da categoria. Categorias novas: Runas; Sorte e azar.
- **iPhone 11 a 18:** com o recorte da câmera, a barra de poderes cobria o botão de Poder; agora ela para antes dele.
- **iPhone:** o botão Cancelar saiu da área de mira (ficava onde se toca no alvo) e foi para cima do Voo.
- Nome corrigido: Runa Explosiva. O modo Computador não mudou fora isso.

## V0.17 · Living City — lutas mais leves, missões e cidade viva (25/12/2026)
- **Desempenho (`08ze-desempenho-automatico.js`):** cinco níveis automáticos (resolução, partículas, personagens guardados em imagem)
  que mudam conforme o FPS. Pode ser desligado no menu e na pausa.
- **Dificuldade:** Tranquilo (padrão, metade do dano recebido), Normal e Difícil. Com FPS abaixo de 28 o dano cai mais 30%.
- **Missões (`08zg-missoes.js`):** Assalto no Mercado, As páginas perdidas e Resgate na fábrica, com diálogo, painel, seta, marcas no
  mapa, recompensa permanente, desistência e nova tentativa. Quem dá missão tem prioridade no F.
- **Mundo vivo (`08zf-mundo-vivo.js`):** dia de 14 minutos com noite, postes e janelas acesas; chuva com guarda-chuvas, som e
  trovões; reputação de Temida a Heroína da cidade, que muda como as pessoas reagem. Opção "Dia, noite e chuva" para desligar.
- **Nara:** continua como personagem básica; não haverá mais poderes novos para ela.

## Site — modo offline (24/12/2026)
- `src/site/sw.js`: o site guarda o jogo no aparelho na primeira visita e abre sem internet; com internet, usa sempre a versão mais nova. O jogo (V0.16.4) não mudou.

## Site — ícone e modo aplicativo (23/12/2026)
- `tools/site.mjs` e `src/site/`: ícone, capa do link e manifesto para o site no Vercel. O jogo (V0.16.4) não mudou.

## V0.16.4 · Mobile — do Darkhold direto para o Caos Absoluto (23/12/2026)
- Escolher Caos Absoluto com o Darkhold ativo não volta mais à forma normal (Computador e Celular). Sequência própria em
  `08ro-darkhold-para-caos.js`: as correntes do livro se partem, as páginas queimam, um eclipse a engole e a explosão solta uma
  onda negra e páginas em chamas.
- Sem energia para a transformação, a Mira continua no Darkhold (antes ele era desligado mesmo assim).

## V0.16.3 · Mobile — joystick de ataque, telecinese no joystick e nova transformação (23/12/2026)
- **Celular, joystick de ataque:** puxar atira sem parar na direção; tocar dá um tiro; segurar parado carrega a rajada.
- **Celular, telecinese:** com algo erguido, o joystick move o alvo (velocidade conforme o quanto puxa). Soltar o joystick
  não arremessa; o botão de poder vira Arremessar e o de Telecinese vira Soltar.
- **Celular, sensibilidade (`TSTICK`):** direcional gradual (devagar a correndo), mira dos poderes com curso maior e
  suavizada, alvo da telecinese sem saltos.
- **Celular, zoom fixo (`CEL_VIEW`):** mesma distância em qualquer aparelho; dois dedos não mudam mais o zoom.
- **Celular, poderes:** de 32 para 50 da Mira e de 8 para 10 da Nara.
- **Caos Absoluto, transformação (Computador e Celular, `08rn-caos-absoluto-explosao.js`):** câmera aproxima, mundo
  escurece, chão racha, raios, implosão, clarão, coluna de luz, três ondas de choque, mandala, câmera lenta e sons novos. O
  empurrão ficou maior e atordoa inimigos próximos por 1,4 s, sem dano. Preparo de 2,8 para 3,6 s.
- **Correção:** mancha preta opaca no chão no fim da concentração do Caos Absoluto.

## V0.16.2 · Mobile — versão para celular, parte 1 de 2 (23/12/2026)
O modo Computador não mudou.
- **Menu inicial:** escolha entre Computador e Celular (`core/01b-plataforma.js`). O jogo sugere conforme o aparelho e
  lembra a escolha; cada modo tem salvamento e qualidade gráfica próprios.
- **Toque (`ui/08zc-celular-toque.js`):** direcional, Ataque (segurar carrega a rajada), Poder, Esquiva, Defesa,
  Telecinese, Voo/Subir/Descer, interação, pinça para zoom, X para cancelar. Tocar mira sozinho; arrastar o botão mira.
- **Poderes (`ui/08zd-celular-jogo.js`):** 32 da Mira em 8 categorias e 8 da Nara em 2, no botão Poderes; botão
  Manifestação (normal, Darkhold, Caos Absoluto), que já abre a categoria correspondente.
- **Leveza:** metade das pessoas, qualidade Baixa por padrão, 60 passos por segundo.
- Pausa e salva ao sair do jogo; pede para virar o celular quando está em pé.
- `tests/celular_toque.py`. Parte 2 (pendente): menus grandes, tutoriais adaptados e acabamento.

## V0.16.1 · Beyond Reality — revisão geral: FPS, travamentos e correções (22/12/2026)
Nenhum poder, controle ou visual novo.
- **FPS (simulação).** Em computadores mais lentos, cada quadro atrasado pedia mais passos de simulação (até 12), que
  atrasavam o quadro seguinte: o jogo caía para 5–10 FPS e não saía de lá. Agora `Game.tunePace` passa de 120 para 60
  passos por segundo quando os quadros atrasam (e volta quando há folga); há um limite de tempo de simulação por quadro.
  Os corpos físicos continuam integrados a 1/120.
- **FPS (custo de cada passo).** Grade física incremental (`gridPut`/`gridDrop`), vizinhança pela grade em
  `resolveActor` e no desvio dos NPCs (`nearList`), consultas espaciais sem objetos temporários (`queryXY`), aparência e
  movimento sem cópias, NPCs fora da tela a 40 Hz.
- **FPS (desenho).** `Renderer.scaled`/`blit`: chão, construções e árvores ficam guardados já na escala da tela e são
  copiados 1:1; objetos em repouso (`PhysicsBody.drawCached`) idem; luz ambiente pré-ampliada; minimapa a 30 Hz.
- **Congelamento definitivo.** Um erro em qualquer poder, inimigo ou efeito impedia o agendamento do próximo quadro e o
  jogo parava para sempre. O próximo quadro agora é sempre agendado (`Game.loop`) e o erro é isolado (`Game.fault`,
  registrado em `SWP.faults` e no console).
- **Restauração Total:** sair do Caos Absoluto durante a onda deixava a Mira parada para sempre.
- **Ruptura da Realidade:** duas rupturas sobrepostas deixavam objetos leves e flutuando para sempre.
- **Gravidade e massa dos objetos:** Hex, realidades, rupturas, transmutação e reversão temporal registram sempre os
  valores próprios do objeto (`baseGrav`, `baseMass`), não os temporários.
- **Dimensão de bolso:** objetos que voltavam a existir depois de ela fechar ficavam fora do mapa; agora retornam.
- **Onda de Aniquilação:** era barrada por carros baixos; agora os danifica e passa, como um disparo comum.
- **Criação de Realidade:** ao passar de 6, a realidade em uso podia ser apagada; agora sai a mais antiga fora de uso.
- **Troca de realidade:** construções e árvores são tingidas aos poucos (8 imagens por quadro), sem engasgo.
- `tests/estresse_poderes.py`: usa poderes ao acaso com relógio simulado e confere se o mundo volta ao normal.

## V0.16 · Beyond Reality — etapa 16D, realidades alternativas e reescrita suprema; Etapa 16 concluída (21/12/2026)
- `powers/mira/08rm-realidades-alternativas.js`: `RealityManager` (`realmOf(g)` → `g._realm`).
  - As realidades são versões modificáveis da mesma cidade: uma camada de construções, materiais, vegetação, luz,
    população, roupas, rotinas, física, tempo e atmosfera. Só a realidade ativa é aplicada, e só perto da Mira (a cada
    0,5 s).
  - Cada realidade guarda o próprio estado dos objetos (destruídos, danificados, movidos), as marcas e os incêndios.
  - Prontas: original, retrô, mística, corrompida (com ecos hostis) e personalizada. Até 6 realidades criadas, guardadas
    no navegador.
  - Integração: Fenda Dimensional (opção "Para outra realidade"; atravessar muda a realidade, a outra ponta volta) e
    Dreamwalking (as realidades entram na lista; ao acordar, volta a realidade anterior).
- **Travessia de Realidades:** troca a realidade ativa da cidade.
- **19 Ruptura da Realidade:** 8 s (12 no Caos Absoluto, com dano). Objetos ficam leves e flutuam; inimigos ficam lentos,
  sem defesa e tremem de lugar; projéteis se espalham. Rachaduras luminosas e fragmentos.
- **20 Colapso Dimensional:** fecha dimensão de bolso, fendas, portal ou dobra, prisões e banimentos, Dreamwalking,
  realidade alternativa e Reescrita Suprema, ou tudo de uma vez, com retorno seguro.
- **21 Reconstrução da Realidade:** onda progressiva que devolve objetos ao estado registrado, desfaz transmutações e
  limpa marcas e incêndios na área. Não duplica nada; lugares ocupados ficam sem refazer.
- **22 Reescrita de Identidade:** nova identidade (nome e roupas); memória (esquecer a Mira, ou vê-la como amiga);
  comportamento pacífico; propriedades (vida, força, velocidade). Pode ser desfeita.
- **23 Supressão Coletiva de Poderes:** magia, golpes físicos, armas ou mobilidade numa área, por 12 s. A resistência
  mágica dá chance de resistir; não é vitória automática.
- **24 Renascimento pela Realidade** (adaptação de jogabilidade): traz de volta quem foi derrotado na área nos últimos
  30 s, se houver registro do estado anterior, inclusive inimigos já removidos do mapa.
- **25 Criação de Realidade:** 10 passos (construções, materiais, vegetação, iluminação, população, roupas, rotinas, física,
  tempo e atmosfera), ou uma realidade aleatória; também edita a personalizada.
- **26 Caos Absoluto: Reescrita Suprema:** concentração de 4 s (imune). Reescreve a região (raio 560) ou a cidade inteira
  como outra realidade, com escolha das propriedades. Inclui restaurar a realidade original.
- Círculo: categorias "Realidades alternativas" e "Reescrita suprema" (Caos Absoluto). As categorias de espaço e
  probabilidade usam rótulos curtos no anel (campo `rotulo` em `ui/08u`), para os nomes não se sobreporem.
- Tutoriais e treinos das 9 habilidades.

## V0.16C · Beyond Reality — etapa 16C, probabilidades, causalidade e Hex avançado (21/12/2026)
- `powers/mira/08rl-probabilidade-causalidade.js`: `ProbManager` (`probOf(g)` → `g._prob`) e categoria
  "Probabilidades e causalidade" no círculo. A Probabilidade Avançada (13B) e a Probabilidade Extrema (15D) continuam iguais.
- **15 Sorte Extraordinária** (12 s, 18 no Caos Absoluto):
  - 35% dos golpes contra a Mira erram;
  - perigos do ambiente ferem pela metade;
  - 25% dos golpes dela saem com 1,8× de força;
  - os disparos dela curvam para o inimigo à frente;
  - inimigos colados nela às vezes escorregam.
- **16 Azar Coletivo** (área, 10 s): os inimigos ficam com o estado Azar coletivo (+10% de dano recebido), 30% dos ataques
  falham (`Enemy.attack`), eles tropeçam ao correr e objetos leves se mexem sozinhos.
- **17 Alteração de Resultados:** menu conforme o alvo:
  - inimigo: o próximo ataque falha, ou a arma ou o golpe para de funcionar por 8 s;
  - objeto: um objeto frágil se quebra, ou qualquer objeto fica com integridade ×2 por 20 s;
  - ponto: os projéteis hostis próximos desviam, ou as barreiras da Mira ali recuperam a resistência e duram mais.
- **18 Manipulação de Causalidade** (área, 15 s; até 3 ao mesmo tempo; desfazer pelo menu):
  - golpe recebido → recuo do agressor;
  - explosão → cura para aliados;
  - objeto destruído → se refaz;
  - impacto → sem dano;
  - barulho de combate → calma.
  Cada troca mostra o texto da relação quando acontece.
- **Hex ampliado** (o mesmo editor, T), com novos itens:
  - fluxo temporal real: campo do Chrono parado ou lento, ou fluxo próprio acelerado;
  - probabilidades: sorte, azar ou falhas de equipamento;
  - resistências das pessoas;
  - regras de poderes: custo pela metade, recarga rápida ou inimigos sem ataque;
  - existência dos objetos do cenário: apaga e devolve bancos, postes, placas e árvores;
  - configurações salvas: salvar, aplicar e apagar, guardadas no navegador.
  Desfazer o Hex devolve os objetos e encerra o campo de tempo.
- Tutoriais e treinos das 4 habilidades.

## V0.16B · Beyond Reality — etapa 16B, manipulação espacial e dimensional (21/12/2026)
- `powers/mira/08rk-manipulacao-espacial.js`: `SpaceManager` (`spaceOf(g)` → `g._space`) com distorções, fendas, escolha de
  um segundo ponto (`spacePlace`) e dimensão de bolso. Categoria "Manipulação espacial" no círculo, depois da temporal.
- **08 Teletransporte:** a Mira reaparece num ponto válido (alcance 300, ou 520 no Caos Absoluto), com fragmentos, fumaça e
  ondulação. Ponto inválido falha e devolve a energia.
- **09 Distorção Espacial:** região de 8 s com regra escolhida no menu: Espiral, Repulsão, Atração ou Inversão. Afeta
  projéteis (direção), objetos (velocidade) e pessoas (empurrão); a Mira não é afetada.
- **10 Dobra Espacial:** encosta dois pontos até 1200 px de distância por 16 s, reaproveitando o Portal Místico (mesma
  travessia), com vincos de luz entre as pontas.
- **11 Deslocamento Coletivo:** até 10 pessoas, inimigos e objetos móveis vão juntos para o destino, mantendo a formação,
  a velocidade e os estados, cada um na posição válida mais próxima.
- **12 Prisão Dimensional:** reaproveita o bolsão do Banimento, com prisma espelhado no lugar, até 40 s (90 no Caos
  Absoluto, menos com resistência mágica). Libertação voluntária pelo menu, clicando no prisma ou num lugar vazio.
- **13 Fenda Dimensional:** passagem real por 14 s para outro ponto da cidade ou para a dimensão de bolso (criada se
  preciso). Pessoas, objetos e projéteis atravessam; até 3 fendas.
- **14 Dimensão de Bolso:** pequeno mundo fora da área da cidade (a leste), com plataforma de runas, pilares de cristal,
  ilhas flutuantes e vazio estrelado. Tem física, colisões, projéteis e câmera próprios, e só ela é simulada lá. A Mira
  entra levando objetos leves (telecinese ou perto dela, até 900 de massa) e pode deixá-los guardados. Pessoas levadas pela
  fenda ficam suspensas até voltarem. Os inimigos perdem a Mira de vista. Lá dentro só funcionam poderes que não dependem
  da cidade. Ao desfazer a dimensão, tudo volta ao mundo principal em posições válidas.
- Ajuste em `08q`: o bolsão escuro do Banimento não é desenhado para os presos da Prisão Dimensional (eles têm o prisma).
- Tutoriais e treinos das 7 habilidades.

## V0.16A · Beyond Reality — etapa 16A, manipulação temporal (20/12/2026)
- **Núcleo temporal** (`powers/mira/08ri-manipulacao-temporal.js`, classe `Chrono` em `g._chrono`): campos de tempo
  (parado e lento), fluxo próprio por entidade (acelerado), ciclos e âncora. O tempo é escalado **por entidade**, nunca pela
  velocidade global: a atualização dos atores (`ui/08zb-tempo-jogo.js`, só no passo fixo), o combate (vida, energia, estados), os
  corpos físicos, os projéteis, as partículas e as zonas de efeito leem o fator de tempo do lugar. A pausa dos menus continua
  independente.
- **Estabilidade:** registro seletivo (só perto da Mira, a até 560 px, e só quando algo muda), 12 s de histórico, até 180
  entidades e 30 registros por entidade, posições finas a cada 0,1 s por 4 s, identificação única (`_tid`). Objetos guardam o
  estado anterior no instante do dano. Até 6 campos ao mesmo tempo. Golpes em objetos e pessoas parados ficam guardados com
  limite (420) e voltam ao retomar. A reversão valida a posição, refaz objetos sem duplicar (bloqueia lugar ocupado), limpa
  o caminho dos NPCs e devolve a rotina deles.
- **Habilidades 01–07** (categoria "Manipulação temporal" no círculo, depois de Realidade e Hex):
  1. **Paralisação Temporal:** pessoas, inimigos, objetos, projéteis, partículas e zonas param numa região. A Mira fica livre.
     Usar de novo dentro da região restaura o tempo.
  2. **Desaceleração Temporal:** tempo a 30% (18% no Caos Absoluto). Usar de novo abre o menu: desviar os projéteis para o
     cursor, devolvê-los a quem atirou ou encerrar.
  3. **Aceleração Temporal:** 2,5× (3,5× no Caos Absoluto) numa pessoa, num inimigo ou na própria Mira (movimento,
     recuperação e estados). Num objeto, desgaste. Num ponto do chão, zonas e incêndios expiram mais rápido.
  4. **Reversão Temporal:** volta uma entidade 3, 6 ou 10 s (posição, integridade, aparência, vida, estados e propriedades,
     inclusive desfazendo alterações da realidade feitas nela). Clicar nos destroços refaz um objeto. Não traz de volta quem
     foi derrotado.
  5. **Reversão Territorial:** volta uma região 3, 6 ou 10 s. Também remove marcas, incêndios e alterações da realidade
     (menos as do Hex) feitas depois. Nunca reverte a Mira nem o progresso.
  6. **Âncora Temporal:** registra a Mira e o que está a 220 px. Usar de novo permite voltar, registrar outra ou cancelar. Dura
     até 90 s.
  7. **Ciclo Temporal:** até 10 alvos repetem os últimos 3 s, 3 vezes (4 no Caos Absoluto), e depois voltam ao presente.
- **Visual e som:** relógios arcanos com glifos, domo com poeira suspensa, ondas lentas, imagens residuais na reversão,
  rastro de imagens no acelerado, caminho tracejado no ciclo e sons próprios. Novos estados: Paralisia temporal, Ciclo
  temporal, Tempo acelerado e Tempo lento.
- Tutoriais e treinos práticos das 7 habilidades.

## V0.15.5.5 · rajada carregada sem limite de tamanho (20/12/2026)
- A rajada do botão esquerdo continua crescendo enquanto o botão estiver pressionado e só para quando a energia chega a zero
  (14 de energia por segundo; cada 36 de energia é um nível de carga). Dano 14 + 58 por nível; tamanho e explosão crescem
  mais devagar (potência 0,7) para a rajada continuar legível. Com a barra cheia (120), chega a cerca de 205 de dano e raio 21.
  No treino com energia infinita, ela para ao equivalente a uma barra cheia. Quanto maior, mais lento o passo da Mira.

## V0.15.5.4 · rajada carregada no botão esquerdo (20/12/2026)
- `powers/mira/08rj-rajada-carregada.js`: o clique rápido continua disparando a sequência de três. Segurar o botão esquerdo
  (depois de 0,24 s) carrega uma rajada entre as mãos, em pose de carga e com passo mais lento. Ela cresce por até 2,6 s
  e gasta energia só enquanto cresce (14 por segundo, até 36). Sem energia, para de crescer e avisa. Ao soltar, sai uma
  rajada de 14 a 72 de dano, raio 3,6 a 11 e alcance 320 a 440, com explosão no impacto (raio 16 a 72), marca no chão,
  tremor e recuo conforme a carga. Cores de cada forma (Caos, Darkhold, Caos Absoluto). Segurar o botão não repete mais
  os disparos automaticamente. Texto do tutorial geral (Combate) atualizado.

## V0.15.5.3 · ajustes da Restauração Total (20/12/2026)
- A onda da Restauração Total aparece no minimapa: área coberta e frente pulsando (`ui/08za`).
- Durante toda a onda, a Mira continua na pose de concentração, sustentando entre as mãos a esfera escarlate, que pulsa
  enquanto a energia segue até a frente. A carga usa a mesma pose, com a esfera crescendo.
- Treino: habilidades sobre a própria Mira não pedem mais para "usar sobre" um alvo.

## V0.15.5.2 · Restauração Total, imunidade nas transformações e correção da Reescrita (20/12/2026)
- **Reescrita da Realidade (correção):** as opções que só agem no fim da onda (Restaurar a região, Transformar o tema,
  Gravidade baixa e Nova configuração) nunca eram aplicadas, porque o encerramento da onda ficava dentro do trecho que só roda
  quando a onda tem efeito contínuo (`powers/mira/08o-hex-realidade.js`). Agora todas as 7 opções funcionam.
- **Restauração Total** (`powers/mira/08rh-restauracao-total.js`, Caos Absoluto → Manifestações supremas, tecla 6): precisa de pelo
  menos metade da energia e gasta toda ela. A Mira concentra uma esfera escarlate que cresce por 3,5 s e depois a solta aos poucos
  numa onda lenta (150 px/s) que percorre a cidade inteira restaurando objetos destruídos, danificados e deslocados, carcaças,
  fachadas, marcas no chão, incêndios e alterações da realidade. A Mira fica parada, sem usar outros poderes, e imune até a onda
  terminar. Lugares ocupados ficam sem refazer e são informados; nada é duplicado. Sair do Caos Absoluto encerra a onda. Ícone,
  som, tutorial e treino prático.
- **Imunidade nas transformações:** a Mira não recebe dano durante a transformação no Caos Absoluto, no Darkhold e no retorno à
  forma normal, e por mais 4 s depois de cada uma. Um contorno claro indica a imunidade.

## V0.15.5.1 · correção do Caos Absoluto (19/12/2026)
- A manutenção do Caos Absoluto (1,5 de energia por segundo) usava o mesmo gasto dos poderes, que pausa a regeneração natural:
  na forma, a energia só caía e qualquer poder levava a zero, encerrando a manifestação em segundos. Agora a manutenção desconta
  direto da energia sem pausar a regeneração, e a forma só termina se a energia ficar em zero por 3 s seguidos (com aviso).

## V0.15.5 · Mystic Atmosphere — etapa 15.5C, acabamento e fechamento da Mira (19/12/2026)
- **Qualidade gráfica** (`ui/08za-qualidade-galeria.js`): Baixa, Média, Alta e Ultra, com ajustes separados de partículas,
  brilho, iluminação, distorções, fumaça, rastros, tremores, flashes, efeitos ambientais e resolução de renderização, no menu e na
  pausa. A Baixa desenha com 60% dos pixels e sem a densidade extra da tela (ajuda em telas grandes ou de alta densidade). A
  escolha fica guardada no navegador.
- **Galeria de poderes** (pausa → modo de treinamento, e "Ver na galeria" no tutorial de cada habilidade da Mira): manifestação,
  categoria, habilidade e qualidade; executa a habilidade real sobre alvos de teste e repete.
- **Voo** (`powers/mira/08rg-acabamento-visual.js`): aura pela velocidade, partículas, faixas na aceleração, ondulação nas curvas
  bruscas e runa sob os pés ao pairar.
- **Escudos e barreiras**: brilho correndo pelas bordas, rachaduras luminosas com pouca resistência, partículas nos impactos,
  dissipação gradual da cúpula e das barreiras.
- **Iluminação ambiental** (`XLIGHT`): manifestações intensas iluminam o entorno com a cor da forma e dão sombras temporárias às
  pessoas próximas; rituais e cargas importantes escurecem o ambiente de leve.
- **Sons**: camada de manifestação em cada habilidade (Magia do Caos, sussurros do Darkhold, cristais do Caos Absoluto, ruído
  dimensional) e atmosfera discreta do Darkhold e do Caos Absoluto.

## V0.15.5B · Mystic Atmosphere — etapa 15.5B, atmosfera sobrenatural (19/12/2026)
- Só visual (`powers/mira/08rf-atmosfera-sobrenatural.js`); nenhuma mecânica, dano, alcance ou controle mudou.
- Kit arcano reutilizável (`ARC`, `ARC_RITUALS`, `drawRitual`): anéis com rotação própria, inscrições, figuras estreladas que se
  completam aos poucos, partículas orbitais e pulsos, com uma composição por feitiço e por tipo de runa.
- Feitiçaria: círculos próprios para prisão, maldição (com fumaça sombria), encanto, selos de zona e conjuração inimiga; a
  dissipação solta fragmentos.
- Runas: cada tipo com composição própria surgindo aos poucos; círculos rúnicos com inscrição girando e orbitais.
- Mente: hipnose (espiral), controle (fios), emoções (halo com cor e ritmo próprios), sono (névoa), memória (fragmentos de
  quadros) e possessão (duplo sombrio e olhos acesos); ilusões com contorno instável, sombra incoerente, fumaça e silhueta residual
  ao serem desfeitas.
- Matéria: transmutação em etapas (envolver, rachaduras luminosas, fragmentos, reorganização, brilho final), criação por
  convergência e desmaterialização por fragmentação.
- Hex: faixas de interferência, energia escorrendo, pulsos, runas nos cantos, fragmentos da realidade e transição visual de quem
  atravessa a fronteira.
- Darkhold: inscrições subindo das páginas, fumaça, símbolos suspensos, sombra pulsando e dissolução do livro ao fechar.
- Dimensional: portais com profundidade e bordas vivas, fragmentos de espelho, fio da consciência no Dreamwalking, imagens residuais
  na projeção astral e no banimento.

## V0.15 · Absolute Chaos — etapa 15D, manifestações supremas e fechamento da Etapa 15 (19/12/2026)
- **5 habilidades supremas** (`powers/mira/08re-caos-supremo.js`), todas com o Caos Absoluto ativo, ícone, som, tutorial e treino:
  26 Avatar do Caos (figura de energia que acompanha as conjurações; projéteis +25% e explosões +15% de raio/+20% de dano),
  27 Julgamento Escarlate (runas gigantes, feixes convergentes, descargas e descarga final), 28 Domínio do Caos (região que amplia a
  magia da Mira, as runas e a regeneração de energia e interfere nas energias hostis; diferente do Hex), 29 Probabilidade Extrema
  (sorteios reais: golpes errados, armas travadas, desvios, escorregões, objetos tombando, postes caindo, golpes de sorte) e
  30 Caos Absoluto: Liberação Suprema (carga com levitação, runas, objetos vibrando, convergência, luz e câmera; onda progressiva
  pelo mapa que atinge inimigos, rompe barreiras, desfaz feitiços hostis, destrói projéteis, danifica o cenário e espalha civis).
- Categoria **Manifestações supremas** no círculo (H).
- **Configurações**: menos partículas, tremores de câmera reduzidos e flashes intensos reduzidos (menu e pausa).
- **Sandbox**: alcance, duração, consumo, recarga, resistência mágica dos alvos, alvos extras, danos ambientais e amplificação da
  manifestação; botão de energia infinita + domínio máximo e treino da Liberação Suprema.
- **Identidade visual do Caos Absoluto** na barra de energia e no Grimório.
- Avatar, Regeneração Mágica e Resistência à Alteração da Realidade não ocupam mais as mãos: dá para conjurar com elas ligadas.
- Destruição ambiental: sons de material limitados por intervalo, para não acumular em ondas grandes.

## V0.15C · Absolute Chaos — etapa 15C, defesa, restauração e destruição ambiental (19/12/2026)
- **9 habilidades novas** (`powers/mira/08rd-caos-defesa-restauracao.js`), todas exigindo o Caos Absoluto ativo, com ícone, som
  procedural, tutorial e treino prático:
  - Defesa extraordinária: 17 Santuário Escarlate (cúpula com resistência; barra disparos de fora, empurra inimigos, quem está dentro
    recebe 30% do dano e objetos 15%), 18 Barreira do Caos (arco com colisão real que reage visualmente a cada impacto: ondas,
    brilho, rachaduras, tremulação e estilhaços), 19 Reflexão Extraordinária (devolve vários ataques ao mesmo tempo; capacidade por
    ataque e reserva), 20 Proteção Dimensional (banimento, possessão; Mira e aliados próximos), 21 Resistência à Alteração da
    Realidade (âncora contínua contra estados do Hex, infortúnio, contenção, suspensão e captura telecinética; dano molecular e
    empurrão psíquico reduzidos).
  - Restauração: 22 Regeneração Mágica (vida por energia; golpes reduzem o ritmo), 23 Restauração Coletiva (cura aliados e civis,
    repara objetos danificados, fachadas, marcas e incêndios), 24 Purificação Extraordinária (efeitos negativos e controles mentais
    até a potência da Mira; inimigos não são afetados), 25 Reconstrução pelo Caos (refaz objetos destruídos pelo registro original,
    em sequência, sem duplicar e adiando lugares ocupados).
- **XGuard**: sistema genérico de proteção contra efeitos dimensionais e alterações da realidade impostos por outros (estados,
  banimento, possessão, telecinese), com potência comparada; pronto para confrontos futuros entre Mira e Nara.
- **Destruição ambiental avançada** (`physics/08db-destruicao-avancada.js`): fragmentos por material (vidro, concreto, metal,
  madeira, folhas, materiais leves), poeira e faíscas, amassados e trincas nos estados danificados, carcaças de veículos e estruturas
  metálicas pesadas, postes e semáforos caídos, tocos de árvore, marcas de impacto no chão, danos visuais nas fachadas dos prédios
  (janelas e reboco) e incêndios simulados curtos. Limites: 150 fragmentos, 40 marcas, 8 incêndios, 60 marcas de fachada. A
  estrutura do mapa não é removida; a restauração do cenário desfaz tudo.
- Duas categorias novas no círculo (H): **Defesa extraordinária** e **Restauração**.

## V0.15B · Absolute Chaos — etapa 15B, energia extraordinária e domínio mágico (18/12/2026)
- **16 habilidades novas** (`powers/mira/08rc-caos-extraordinario.js`), todas exigindo o Caos Absoluto ativo (`reqAbs`), com ícone,
  som procedural, tutorial e treino prático:
  - Energia extraordinária: 01 Liberação do Caos (carga em 3 intensidades, ondas sucessivas), 02 Tempestade do Caos (descargas que
    procuram alvos, em cadeia), 03 Singularidade Escarlate (atrai em espiral e explode), 04 Colunas do Caos (segure e passe o cursor
    para marcar até 6 pontos), 05 Onda de Aniquilação (frente que para em paredes, rompe barreiras e resguardos, destrói projéteis),
    06 Chuva Escarlate (quedas avisadas no chão, pelo eixo de altura), 07 Vórtice do Caos (segue o cursor; rolagem muda a
    intensidade), 08 Convergência Mágica (puxa projéteis inimigos para a esfera; rolagem alterna projétil/explosão).
  - Absorção e domínio mágico: 09 Absorção Extraordinária (campo por tipo de ataque e capacidade), 10 Absorção de Magia, 11
    Redirecionamento Mágico (relança contra outros inimigos), 12 Supressão Extraordinária (parcial, conforme a resistência), 13
    Desencantamento Coletivo, 14 Amplificação Arcana (não acumula; potência total com teto ×2,6), 15 Conversão Energética (menu 1–4),
    16 Ruptura de Encantamentos.
- Dois conjuntos e duas categorias novas no círculo (H): **Energia extraordinária** e **Absorção e domínio mágico**.
- Novo estado **Suprimido pelo Caos** (força, precisão e velocidade menores, proporcional à resistência).
- Ao sair do Caos Absoluto, campos contínuos, amplificação e intensificação se encerram.
- `tools/check.mjs` passa a aceitar mais de 16 conjuntos.

## V0.15A · Absolute Chaos — etapa 15A, manifestação Caos Absoluto (18/12/2026)
- **Terceira manifestação da Mira** (`powers/mira/08rb-caos-absoluto.js`): adaptação original do jogo, independente do Darkhold.
  Modelo próprio (não é recoloração): corpete escarlate com filigrana dourada e emblema luminoso, gola dourada, ombreiras curvas,
  saia em painéis assimétricos, capa longa em duas camadas com três pontas e runas na barra, coroa do caos (espira central, chifres
  laterais, fragmentos flutuando), olhos luminosos, aura com estrelas, fragmentos da realidade e runas em órbita, halo rúnico e
  círculo no chão. As 16 vistas vêm do esqueleto 3D; o cabelo tem tabela própria de 16 vistas e estados (mais volume, flutua).
  Postura e movimento próprios; animações de transformação (`absRise`) e de retorno (`absReturn`).
- **Seletor de manifestações (V)**: pausa a simulação; 1 forma normal, 2 Darkhold, 3 Caos Absoluto, com descrição curta; V ou Esc
  fecham. Só uma manifestação fica ativa: ativar uma encerra a outra. Possessão, sonho e forma astral continuam bloqueando.
  Na Nara, V segue como antes.
- **Transformação em 9 momentos** (2,8 s): energia nas mãos, objetos próximos vibram, runas surgem, energia converge, levitação
  (a altitude de voo é preservada), distorção e escurecimento discreto, onda que empurra o que está perto (sem dano), troca de traje,
  coroa e aura, poderes amplificados. Retorno à forma normal com animação própria (0,6 s).
- Nova opção **"Animações longas de transformação"** (configurações do menu e da pausa): desligada, a transformação leva 0,6 s.
- **Amplificação por modificadores** (sem cópias de habilidades): potência ×1,3; custo −20%; alcance de mira +20% (novo
  `AbilityManager.reach`); área (domínio "tamanho") +25%; duração +25%; força +20%; +1 alvo onde há limite; telecinese com +2 alvos,
  alcance e arremesso +20%, massa +25% (continua só com entidades manipuláveis); resistências mágica e mental +0,2, psíquica +0,1.
  Custos: 35 de energia para ativar, 1,5 por segundo para manter, 8 s de recarga ao sair. Os feitiços proibidos continuam exigindo o Darkhold.
- Energia (mãos, projéteis, telecinese) com a paleta do Caos Absoluto; círculo de categorias com identidade dourada e escarlate.
- Habilidade **Caos Absoluto** no Grimório (categoria própria), com tutorial e treino prático de 2 passos; tutoriais do Darkhold,
  texto geral de transformações e controles atualizados para o seletor.
- Cabelos (`08t`): cada forma pode trazer `hair16` e `hairStates` próprios.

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
