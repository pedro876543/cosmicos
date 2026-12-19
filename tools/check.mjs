// Validação do projeto (sem dependências: só Node). Uso: node tools/check.mjs
// 1. Manifesto: todo módulo listado existe e nenhum arquivo .js de src/js fica fora dele.
// 2. Sintaxe de cada módulo, apontando arquivo e linha.
// 3. Executa os módulos num ambiente simulado (sem navegador) e valida o cadastro de habilidades, personagens,
//    categorias do círculo, ícones, comportamentos, tutoriais e teclas.
// Sai com código 1 se houver erro; avisos não bloqueiam.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const rd = p => readFileSync(join(ROOT, p), 'utf8');
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);

// 1. Manifesto
const man = JSON.parse(rd('src/manifest.json'));
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const onDisk = walk(join(ROOT, 'src/js')).filter(p => p.endsWith('.js')).map(p => relative(ROOT, p).split('\\').join('/'));
for (const f of man.js) if (!existsSync(join(ROOT, f))) err(`manifesto: módulo inexistente ${f}`);
for (const f of onDisk) if (!man.js.includes(f)) err(`manifesto: ${f} existe mas não está em src/manifest.json (não entraria no jogo)`);
if (new Set(man.js).size !== man.js.length) err('manifesto: módulo repetido');
if (man.js[man.js.length - 1] !== 'src/js/core/99-inicio.js') err('manifesto: src/js/core/99-inicio.js (cria o jogo) precisa ser o último módulo');

// 2. Sintaxe por módulo (cada módulo é um trecho de nível superior do bloco do jogo)
for (const f of man.js) {
  if (!existsSync(join(ROOT, f))) continue;
  try { new vm.Script(`{'use strict';\n${rd(f)}\n}`, { filename: f, lineOffset: -1 }); }
  catch (e) { const m = (e.stack || '').split('\n')[0].match(/:(\d+)$/); err(`sintaxe: ${f}${m ? ' linha ' + m[1] : ''}: ${e.message}`); }
}

// 3. Execução em ambiente simulado
const stub = () => {
  const fn = function () { return P; };
  const P = new Proxy(fn, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'length' || k === 'width' || k === 'height') return 0;
      if (k === 'then') return undefined;
      return P;
    },
    set() { return true; }, apply() { return P; }, construct() { return P; }, has() { return true; },
  });
  return P;
};
let REG = null;
if (!errors.length) {
  const js = man.js.map(rd).join('\n').replace('window.SWP=new Game();', 'globalThis.__REG={ABILITY_DEFS,ABILITY_BEHAVIORS,CHARACTER_DEFS,CATEGORY_DEFS,ICON_DRAW,ACTIVATIONS,ABILITY_CATEGORIES,BINDINGS,RESERVED_BINDINGS,PLAYABLE,ABILITY_SETS};');
  const S = stub(), store = {};
  const ctx = { console, Math, JSON, Date, Map, Set, WeakMap, WeakSet, Array, Object, Number, String, Boolean, Symbol, Promise, Proxy, Reflect, Error, TypeError,
    Float32Array, Uint8Array, Uint8ClampedArray, Int32Array, ArrayBuffer, parseInt, parseFloat, isNaN, isFinite, Infinity, NaN, structuredClone,
    document: S, navigator: S, location: S, performance: { now: () => 0 }, devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800,
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    sessionStorage: S, addEventListener() {}, removeEventListener() {}, requestAnimationFrame() {}, cancelAnimationFrame() {}, setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {},
    Image: S, AudioContext: S, OffscreenCanvas: S, HTMLCanvasElement: S, getComputedStyle: () => S, matchMedia: () => S, CSS: S, btoa: s => s, atob: s => s };
  // classes do navegador usadas no carregamento (ex.: proteções em CanvasRenderingContext2D.prototype)
  for (const k of ['CanvasRenderingContext2D', 'Path2D', 'DOMMatrix', 'HTMLElement', 'Event', 'KeyboardEvent', 'MouseEvent', 'ResizeObserver', 'MutationObserver', 'Blob', 'URL'])
    ctx[k] = class { constructor() { return stub(); } };
  ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
  try { vm.runInNewContext(`{'use strict';\n${js}\n}`, ctx, { filename: 'Scarlet_Phoenix.js', timeout: 20000 }); REG = ctx.__REG; }
  catch (e) { err(`execução simulada: ${e.message} (${(e.stack || '').split('\n').find(l => l.includes('Scarlet_Phoenix.js')) || ''})`); }
}

if (REG) {
  const { ABILITY_DEFS: D, ABILITY_BEHAVIORS: B, CHARACTER_DEFS: C, CATEGORY_DEFS: CAT, ICON_DRAW: I, ACTIVATIONS: A, ABILITY_CATEGORIES: AC, BINDINGS, RESERVED_BINDINGS, PLAYABLE } = REG;
  const ids = Object.keys(D);
  const semTutorial = [];
  for (const id of ids) {
    const d = D[id];
    if (d.id !== id) err(`habilidade ${id}: campo id diferente da chave (${d.id})`);
    if (!d.nome) err(`habilidade ${id}: sem nome`);
    if (!A[d.ativacao]) err(`habilidade ${id}: ativação inválida "${d.ativacao}"`);
    if (!AC[d.categoria]) err(`habilidade ${id}: categoria inválida "${d.categoria}"`);
    if (!I[d.icone || id]) err(`habilidade ${id}: ícone ausente "${d.icone || id}"`);
    if (!B[id] && d.ativacao !== 'passiva' && !d.passiva && id !== 'mira_instintiva') err(`habilidade ${id}: sem implementação em ABILITY_BEHAVIORS`);
    if (!d.oculta && !d.tutorial) semTutorial.push(id);
  }
  if (semTutorial.length) err(`tutoriais: ${semTutorial.length} habilidade(s) visível(is) sem tutorial (campo "tutorial", em src/js/tutorials/): ${semTutorial.join(', ')}`);
  for (const cid of PLAYABLE) {
    const ch = C[cid], ab = ch && ch.abilities;
    if (!ab) { err(`personagem ${cid}: sem cadastro de habilidades`); continue; }
    for (const id of ab.disponiveis || []) if (!D[id]) err(`personagem ${cid}: habilidade disponível inexistente ${id}`);
    (ab.sets || []).forEach((s, i) => (s || []).forEach(id => { if (id && !D[id]) err(`personagem ${cid}: conjunto ${i + 1} cita habilidade inexistente ${id}`); if (id && ab.disponiveis && !ab.disponiveis.includes(id)) warn(`personagem ${cid}: ${id} está no conjunto ${i + 1} mas não em "disponiveis"`); }));
    for (const cat of CAT[cid] || []) {
      if (cat.futuro) continue;
      for (const si of cat.sets) if (si < 0 || si >= (REG.ABILITY_SETS ? REG.ABILITY_SETS.length : 16)) err(`círculo ${cid}/${cat.id}: conjunto ${si} inválido`);
      if (cat.icone && !I[cat.icone]) err(`círculo ${cid}/${cat.id}: ícone ausente ${cat.icone}`);
      const n = cat.sets.reduce((k, si) => k + ((ab.sets[si] || []).filter(Boolean).length), 0);
      if (!n && !cat.etapa) warn(`círculo ${cid}/${cat.id}: categoria sem habilidades e sem etapa prevista`);
    }
  }
  const seen = new Map();
  for (const [map, res] of [[BINDINGS, false], [RESERVED_BINDINGS, true]]) for (const [act, codes] of Object.entries(map || {})) for (const c of codes) {
    if (seen.has(c) && seen.get(c) !== act) err(`teclas: ${c} ligada a "${seen.get(c)}" e a "${act}"`); else seen.set(c, act);
  }
  console.log(`Cadastro: ${ids.length} habilidades · ${PLAYABLE.length} personagens · ${Object.values(CAT).reduce((k, L) => k + L.length, 0)} categorias no círculo`);
}

console.log(`Módulos: ${man.js.length}`);
for (const w of warns) console.log('AVISO  ' + w);
for (const e of errors) console.log('ERRO   ' + e);
console.log(errors.length ? `\n${errors.length} erro(s).` : '\nValidação concluída sem erros.');
process.exit(errors.length ? 1 : 0);
