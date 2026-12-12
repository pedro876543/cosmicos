# Scarlet Witch & Phoenix

RPG de ação 2.5D em Canvas 2D, com duas heroínas originais: Mira Kastell, a Tecelã Rúnica (magia do caos), e Nara Vellis, a Telepata
Prismática (energia psíquica).

## Jogar

Abra **`dist/Scarlet_Phoenix.html`** no navegador. É um arquivo único: não precisa instalar nada, nem de servidor ou internet.

## Desenvolver

O código-fonte oficial fica em `src/`, dividido em módulos por sistema. O HTML jogável é gerado a partir deles.

Requisito: [Node.js](https://nodejs.org) 18 ou mais novo. Não há dependências para instalar.

| Comando | O que faz |
|---|---|
| `npm run build` | Gera `dist/Scarlet_Phoenix.html` |
| `npm run dev` | Gera de novo sempre que um arquivo de `src/` muda |
| `npm run check` | Valida módulos, sintaxe, cadastro de habilidades, categorias, ícones e teclas |
| `npm test` | Validação e geração do HTML |

Sem o npm: `node tools/build.mjs` e `node tools/check.mjs`.

## Estrutura

```
src/
  manifest.json          ordem dos módulos
  html/                  marcação da página (menus, HUD, painéis)
  styles/                CSS
  js/core/               configuração, utilitários, entrada, câmera, renderização, laço do jogo
  js/world/              entidades, arte, chão, gerador da cidade
  js/physics/            física e objetos
  js/characters/         corpo, animações, 16 direções, cabelos, personagens jogáveis
  js/npc/                NPCs e IA
  js/combat/             combate
  js/powers/engine/      motor universal de habilidades
  js/powers/mira/        poderes da Mira (uma categoria por arquivo)
  js/powers/nara/        poderes da Nara
  js/ui/                 HUD, círculo de categorias, menu e carregamento
tools/                   build.mjs (montagem) e check.mjs (validação)
docs/ARQUITETURA.md      mapa dos módulos e procedimentos
dist/Scarlet_Phoenix.html  versão jogável (gerada)
```

Detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Histórico em [CHANGELOG.md](CHANGELOG.md).
