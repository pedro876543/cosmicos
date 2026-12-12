// Monta o jogo em um único HTML a partir dos módulos de src/ (sem dependências: só Node).
// Uso: node tools/build.mjs          → gera dist/Scarlet_Phoenix.html
//      node tools/build.mjs --watch  → gera de novo sempre que um arquivo de src/ mudar
import { readFileSync, writeFileSync, mkdirSync, watch } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist', 'Scarlet_Phoenix.html');
const rd = p => readFileSync(join(ROOT, p), 'utf8');

export function build() {
  const man = JSON.parse(rd('src/manifest.json'));
  const tpl = rd('src/html/index.template.html');
  const css = man.css.map(rd).join('\n');
  // os módulos são partes de um mesmo bloco de script: a ordem do manifesto é a ordem de execução
  const js = man.js.map(rd).join('\n');
  if (!tpl.includes('/*@CSS@*/') || !tpl.includes('/*@JS@*/')) throw new Error('modelo sem os marcadores /*@CSS@*/ e /*@JS@*/');
  const html = tpl.replace('/*@CSS@*/', () => css).replace('/*@JS@*/', () => js);
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, html);
  return { out: OUT, bytes: Buffer.byteLength(html), modules: man.js.length };
}

const run = () => { const t = Date.now(); const r = build(); console.log(`dist/Scarlet_Phoenix.html · ${(r.bytes / 1024).toFixed(0)} KB · ${r.modules} módulos · ${Date.now() - t} ms`); };
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  run();
  if (process.argv.includes('--watch')) {
    let tm = null;
    watch(join(ROOT, 'src'), { recursive: true }, () => { clearTimeout(tm); tm = setTimeout(() => { try { run(); } catch (e) { console.error('Erro:', e.message); } }, 120); });
    console.log('Observando src/ … (Ctrl+C para sair)');
  }
}
