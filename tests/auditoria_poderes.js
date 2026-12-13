// Auditoria 14.1E: aplica cada habilidade a um alvo (civil ou inimigo) pelo caminho real (seleção, botão direito, confirmação)
// e mede: motivo de falha, efeito no alvo e permanência do efeito 2 s depois (a IA não pode desfazer).
async (args) => { const {ABILITY_DEFS,Targeting,CtxMenu}=window.SWP_REG;
  const g = SWP, M = g.abilities, p = g.player, T = g.training14;
  const frames = n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const aim = e => { const s = g.camera.toScreen(e.x, e.y - (e.z || 0) - (e.combat ? 14 : 6)); g.input.mouse.x = s.x; g.input.mouse.y = s.y; g.mouseWorld = g.camera.toWorld(s.x, s.y); };
  const out = [];
  g.training.infiniteEnergy = true; g.training.invulnerable = true;
  if (args.arena) { const A = g.combat.arena, f = g.world.findFree(A.x + A.w * 0.35, A.y + A.h * 0.5, 10); p.x = p.px = f.x; p.y = p.py = f.y; g.camera.snap(p.x, p.y - 16, g.world); await frames(5); }
  const home = args.arena ? null : undefined;
  for (const id of args.ids) {
    const D = ABILITY_DEFS[id]; const R = { id, nome: D.nome, alvo: D.alvo, ativ: D.ativacao, kind: args.kind };
    try {
      // limpa o anterior
      for (const r of [...M.runs]) try { M.cancel(r, 'auditoria'); } catch (e) {}
      if (M.dim && M.dim.possess) M.dim.possessEnd('auditoria');
      try { CtxMenu.close(); } catch (e) {} M.targeting = null; if (M.hexm) M.hexm.placing = null; M.restoreCooldowns(); M.lastFail = '';
      if (!p.combat.alive) g.respawn();
      for (const e of window._aud || []) { try { if (e.enemy) g.combat.removeEnemy(e); else { const L = g.npcs.list, i = L.indexOf(e); if (i >= 0) L.splice(i, 1); for (const A of [g.world.dynamic, g.world.inspectables]) { const j = A.indexOf(e); if (j >= 0) A.splice(j, 1); } } } catch (e) {} }
      await frames(3);
      // alvo novo a 70 px à direita
      const f = g.world.findFree(p.x + 70, p.y, 10);
      const e = args.kind === 'caixa' ? g.objects.spawn('testCrate', f.x, f.y, { sleeping: false }) : args.kind === 'inimigo' ? g.combat.spawnEnemy(args.etype || 'brawler', f.x, f.y) : g.npcs.spawn('civil', { x: f.x, y: f.y }, null, true);
      window._aud = [e];
      if (args.kind === 'inimigo' && e.brain) { e.combat.attrs.hp = e.combat.attrs.hp; }
      await frames(2);
      if (D.proibido && !(M.dk && M.dk.active)) { M.dk.press(); for (let i = 0; i < 400 && !M.dk.active; i++) await frames(1); }
      if ((id === 'mira_vinculo' || id === 'mira_expulsao') && !(M.hexm && M.hexm.hex)) { aim(p); M.hexm.press(); await frames(2); M.hexm.confirm(); for (let i = 0; i < 400 && !M.hexm.hex; i++) await frames(1); }
      // seleciona a habilidade pela barra (como o jogador)
      let si = -1, k = -1; M.sets.forEach((s, i) => { const j = s.slots.indexOf(id); if (j >= 0 && si < 0) { si = i; k = j; } });
      if (si < 0) { R.res = 'sem espaço na barra'; out.push(R); continue; }
      M.selectSet(si); M.selectSlot(k); aim(e); await frames(2); aim(e);
      R.pick = D.ativacao === 'selecaoAlvo' ? (Targeting.pick(g, g.mouseWorld.x, g.mouseWorld.y, D.alvo) === e) : null;
      const s0 = T.sig(e), x0 = e.x, y0 = e.y; const hp0 = e.combat ? e.combat.attrs.hp : null;
      let menu = null; const notes = []; const N0 = M.note; M.note = function (t) { notes.push(String(t).slice(0, 90)); return N0.apply(this, arguments); };
      g.input.mouse.buttons[2] = true; M.press(); await frames(2);
      if (['segurar', 'canalizacao', 'carregamento', 'liberacao'].includes(D.ativacao)) { for (let i = 0; i < 70; i++) { aim(e); await frames(1); } }
      g.input.mouse.buttons[2] = false; M.release(); await frames(2);
      if (M.targeting) { aim(e); await frames(1); aim(e); M.confirm(); await frames(3); }
      for (let i = 0; i < 120 && !CtxMenu.el && M.runs.some(r => r.def.id === id && r.phase === 'preparacao'); i++) await frames(1);
      await frames(2);
      if (CtxMenu.el) { menu = [...CtxMenu.el.querySelectorAll('button')].map(b => b.textContent); const pick = args.menu && args.menu[id] != null ? args.menu[id] : menu.findIndex(t => !/info|ler|↩|ver /i.test(t)); CtxMenu.pick(Math.max(0, pick)); await frames(3); if (CtxMenu.el) { const m2 = [...CtxMenu.el.querySelectorAll('button')].map(b => b.textContent); menu.push('>>' + m2.join('|')); CtxMenu.pick(0); await frames(3); } }
      for (let i = 0; i < 40; i++) { if (M.runs.some(r => r.def.id === id) && ['alternancia'].includes(D.ativacao)) break; await frames(1); }
      const s1 = T.sig(e);
      const diff = []; for (const key of ['hp', 'st', 'z', 'm', 'grip', 'ench', 'it', 'def', 'bs']) if (JSON.stringify(s0[key]) !== JSON.stringify(s1[key])) diff.push(key + ':' + JSON.stringify(s0[key]).slice(0, 40) + '>' + JSON.stringify(s1[key]).slice(0, 60));
      M.note = N0; R.notes = notes; R.fail = M.lastFail; R.dist = Math.round(Math.hypot(e.x - p.x, e.y - p.y)); R.menu = menu; R.diff = diff; R.mind = e.brain ? e.brain.stateName : (e.ai && e.ai.state); R.moved = Math.round(Math.hypot(e.x - x0, e.y - y0));
      // permanência: 2 s depois
      const xa = e.x, ya = e.y; await wait(2000);
      const s2 = T.sig(e); R.st2 = s2.st; R.m2 = s2.m; R.z2 = Math.round(s2.z); R.move2 = Math.round(Math.hypot(e.x - xa, e.y - ya)); R.mind2 = e.brain ? e.brain.stateName : (e.ai && e.ai.state);
      R.alive = e.combat ? e.combat.alive : null; R.hpLoss = hp0 != null && e.combat ? Math.round(hp0 - e.combat.attrs.hp) : null;
      R.d0 = Math.round(Math.hypot(x0 - p.x, y0 - p.y)); R.d1 = Math.round(Math.hypot(xa - p.x, ya - p.y)); R.res = diff.length || R.hpLoss > 0 ? 'efeito' : (R.fail ? 'falha: ' + R.fail : 'SEM EFEITO E SEM AVISO');
    } catch (err) { R.res = 'ERRO ' + err.message; R.stack = String(err.stack).slice(0, 300); }
    out.push(R);
  }
  for (const r of [...M.runs]) try { M.cancel(r, 'auditoria'); } catch (e) {}
  try { CtxMenu.close(); } catch (e) {}
  return out;
}
