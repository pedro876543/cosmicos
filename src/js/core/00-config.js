/* =====================================================================
   SCARLET WITCH & PHOENIX — versão em VERSION (seção 0)
   Seções: 0 Config · 1 Utilitários · 2 Entrada · 3 Espaço/colisão
           4 Entidades · 5 Arte (sprites) · 6 Chão · 7 Gerador da cidade
           8 Personagem · 8B NPCs · 8C Combate · 8D Habilidades · 8E Personagens · 9 Câmera · 10 Renderização · 11 HUD · 12 Jogo
   ===================================================================== */

/* ---------- 0. VERSÃO E CONFIGURAÇÃO ---------- */
const VERSION = { id:'0.16.1', label:'V0.16.1', stage:'Beyond Reality' };
const CONFIG = {
  world:  { width:2400, height:2200, seed:1306, edge:8 },
  sim:    { step:1/120, maxSteps:12, fine:1/120, eco:1/60, budget:14 }, // step muda entre fine e eco (Game.tunePace); budget: ms de simulação por quadro
  player: { radius:7, walkSpeed:120, runSpeed:215, accel:11, decel:14, turn:18 },
  camera: { follow:7, zoom:1.6, zoomMin:0.75, zoomMax:2.6, zoomRate:0.0016, zoomSmooth:12 },
  render: { chunk:512, groundScale:1.5, spriteScale:2, maxDpr:2, cell:128 },
  inspect:{ range:22, keepOpen:6, maxDist:70 },
  hud:    { refresh:0.125 },
};
const LIGHT = { x:0.42, y:0.2 }; // luz do noroeste: sombras para sudeste
