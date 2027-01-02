# Ecos do Caos (evolução da Mira): essência, cristal, escolha, salvamento e o efeito real de cada uma das 12 melhorias nos 3 níveis.
# Uso: npm run build && python tests/ecos_do_caos.py
from estresse_poderes_base import boot,HTML
from playwright.sync_api import sync_playwright
JS="""async ()=>{const g=SWP,p=g.player,I=g.input,M=g.abilities,E=g.ecos,C=g.combat,A=p.combat.attrs,R=[];const ok=(n,c,x)=>R.push((c?'ok ':'XX ')+n+(x===undefined?'':' '+JSON.stringify(x)));const fr=async k=>{for(let i=0;i<(k||1);i++)await new Promise(r=>requestAnimationFrame(r));};
 g.training.invulnerable=false;g.training.infiniteEnergy=false;
 await __run(async()=>{const Z={x:p.x,y:p.y};const zera=()=>{E.s.r={};E.s.of=null;};
  const limpa=async()=>{C.removeAll();C.projectiles.clear();E.trilha.length=0;E.cargas=0;E.cdOnda=E.cdRefl=E.cdFol=0;p.combat.reset();p.x=p.px=Z.x;p.y=p.py=Z.y;p.vx=p.vy=0;I.down.clear();I.mouse.buttons.fill(false);g.npcs.list.slice().forEach(n=>{if(Math.hypot(n.x-p.x,n.y-p.y)<260)n.x=n.px=p.x+900;});await fr(3);};
  const poe=(dx,dy,t='brawler',hp)=>{const e=C.spawnEnemy(t,Z.x+dx,Z.y+dy,{x:Z.x-300,y:Z.y-300,w:600,h:600});e.x=e.px=Z.x+dx;e.y=e.py=Z.y+dy;e.update=function(){this.px=this.x;this.py=this.y;};if(hp){e.combat.attrs.setBase('hpMax',hp);e.combat.attrs.hp=hp;}e.combat.attrs.setBase('hpRegen',0);return e;};
  const mira=e=>{const s=g.camera.toScreen(e.x,e.y-13);I.mouse.x=s.x;I.mouse.y=s.y;I.mouse.inside=I.mouse.moved=true;};const hp=e=>e.combat.attrs.hp;
  const bolt=(e,d=10,tag)=>{const a=Math.atan2(e.y-p.y,e.x-p.x);return C.projectiles.fire(p,'disparo_carmesim',a,{damage:d,ability:'basico',tag,radius:tag?11:2,hitRadius:tag?12.6:3.6});};
  // espaço aberto perto do início
  {const f=g.world.findFree(1180,960,40);Z.x=f.x;Z.y=f.y;}await limpa();await fr(40);
  // ---- essência → cristal → escolha ----
  zera();Object.assign(E.s,{ess:0,n:0,pend:0,src:{mercado:1,paginas:1,resgate:1,colosso:1}});for(let i=0;i<3;i++){const e=poe(60+i*20,0);e.combat.attrs.hp=1;C.damage.apply(e,{type:'fisico',amount:9,source:p});await fr(2);}
  ok('3 agressores = 3 de essência',E.s.ess===3&&E.s.pend===0,[E.s.ess,E.s.pend]);{const e=poe(60,0);e._treino=true;e.combat.attrs.hp=1;C.damage.apply(e,{type:'fisico',amount:9,source:p});ok('inimigo de treino não conta',E.s.ess===3);}
  {const e=poe(70,0,'tank');e.combat.attrs.hp=1;const v=poe(150,40);v.target=p;C.damage.apply(e,{type:'fisico',amount:40,source:p});await fr(120);ok('encheu, mas não aparece com inimigo atacando',E.s.pend===1&&E.s.ess===2&&!E.orb,[E.s.pend,E.s.ess,!!E.orb]);C.removeAll();await fr(110);ok('aparece quando acalma',!!E.orb&&Math.hypot(E.orb.x-p.x,E.orb.y-p.y)<80);}
  p.x=p.px=E.orb.x+10;p.y=p.py=E.orb.y+8;await fr(40);ok('ação oferecida',/Absorver/.test(g.prompt),g.prompt);I.queue.push({action:'inspect'});await fr(4);ok('tela aberta com 3 opções diferentes',g.state==='eco'&&new Set(E.s.of).size===3&&document.querySelectorAll('#ecoDlg .ec').length===3,E.s.of);
  const of=E.s.of.join();const tk=(c)=>window.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true,cancelable:true}));tk('Escape');await fr(3);ok('Esc adia e mantém as opções',g.state==='playing'&&E.s.pend===1&&E.s.of.join()===of);
  ok('salvo',JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('swp_ecos')))).of.join()===of);I.queue.push({action:'inspect'});await fr(4);await new Promise(r=>setTimeout(r,500));tk('ArrowRight');const id=E.s.of[E.sel];tk('Enter');await fr(3);ok('escolheu a 2ª',g.state==='playing'&&E.s.r[id]===1&&E.s.pend===0&&!E.orb,[id,E.s.r]);
  // ---- efeitos ----
  const casos={
   ricochete:async k=>{const a=poe(60,0,'brawler',500),b=poe(95,35,'brawler',500),c=poe(130,60,'brawler',500),d=poe(165,25,'brawler',500);const q=bolt(a,20);await fr(70);return[b,c,d].filter(e=>hp(e)<500).length;},
   marca:async k=>{const a=poe(60,0,'brawler',900),b=poe(60,26,'brawler',900);for(let i=0;i<5;i++){bolt(a,2);await fr(14);}await fr(10);return+(900-hp(b)).toFixed(1);},
   eco:async k=>{const a=poe(70,0,'brawler',900);mira(a);await fr(2);M.restoreCooldowns();M.start(M.def('mira_projetil'));await fr(60);const c=E.cargas,h0=hp(a);I.queue.push({action:'attack'});I.mouse.buttons[0]=true;await fr(2);I.mouse.buttons[0]=false;await fr(40);return[c,+(h0-hp(a)).toFixed(1)];},
   fragmentos:async k=>{const a=poe(60,0,'brawler',900),b=poe(85,50,'brawler',900),c=poe(90,-50,'brawler',900);bolt(a,70,'rajada');await fr(1);let m=0;for(let i=0;i<90;i++){await fr(1);m=Math.max(m,C.projectiles.list.filter(q=>q.eco).length);}return[m,+(900-hp(b)+900-hp(c)).toFixed(1)];},
   concentracao:async k=>{p.combat._rc={c:0,t:0,acc:0,stage:0};const e0=A.en;for(let i=0;i<30;i++)C.rcTick(p,1/60);const c=p.combat._rc.c,g0=e0-A.en;p.combat._rc=null;return[+c.toFixed(3),+(g0/c).toFixed(1)];},
   retaliacao:async k=>{const a=poe(30,0,'brawler',500);mira(a);I.down.add('KeyE');await fr(12);const d=p.combat.defending,h0=A.hp;C.damage.apply(p,{type:'fisico',amount:10,source:a,dir:{x:-1,y:0}});await fr(3);I.down.clear();return[d,+(500-hp(a)).toFixed(1)];},
   folego:async k=>{A.hp=20;const a=poe(60,0,'brawler',500);C.damage.apply(p,{type:'fisico',amount:400,source:a,dir:{x:-1,y:0}});const v=p.combat.alive,h=A.hp/A.get('hpMax');p.combat.status.remove('invulneravel');C.damage.apply(p,{type:'fisico',amount:900,source:a,dir:{x:-1,y:0}});return[v,+h.toFixed(2),p.combat.alive,+E.cdFol.toFixed(0)];},
   rastro:async k=>{const a=poe(40,4,'brawler',500);I.down.add('KeyD');C.playerDodge();await fr(20);I.down.clear();const n=E.trilha.length;await fr(60);return[n>3,+(500-hp(a)).toFixed(1)];},
   reflexo:async k=>{const a=poe(50,0,'brawler',500);I.down.add('KeyA');C.playerDodge();await fr(3);I.down.clear();const e0=A.en;C.damage.apply(p,{type:'fisico',amount:10,source:a,dir:{x:-1,y:0}});const ch=g._chrono.k(a);return[+(A.en-e0).toFixed(0),ch,A.hp===A.get('hpMax')];},
   impacto:async k=>{const a=poe(80,0,'brawler',500),b=g.objects.spawn('crate',Z.x+45,Z.y,{});b.z=b.pz=4;b.vx=420;b.sleeping=false;b.lastHitBy=p;M.tk.thrown.push({e:b,kind:'body',t:0,energized:false,ps:420,air:false,hit:new Set()});await fr(40);const d=500-hp(a);g.physics.remove(b);return+d.toFixed(1);},
   sede:async k=>{A.en=20;A.hp=50;const a=poe(60,0);a.combat.attrs.hp=1;C.damage.apply(a,{type:'fisico',amount:20,source:p});return[+(A.en-20).toFixed(0),+(A.hp-50).toFixed(0)];},
   furia:async k=>{const a=M.power();A.hp=A.get('hpMax')*0.3;const b=M.power();return+(b/a).toFixed(2);}};
  for(const id in casos){const out=[];for(const k of[0,1,2,3]){zera();await limpa();if(k)E.s.r[id]=k;out.push(await casos[id](k));await limpa();}const s=JSON.stringify(out),n=x=>Array.isArray(x)?x.filter(v=>typeof v==='number').join():x;const dif=new Set(out.map(x=>JSON.stringify(x))).size;ok(id,dif===4||(id==='fragmentos'&&dif>=3),out);}
  // ---- civis e objetos não são atingidos pelos efeitos passivos ----
  zera();E.s.r.marca=3;await limpa();{const a=poe(60,0,'brawler',900),n=g.npcs.list[0];n.update=function(){this.x=this.px=Z.x+60;this.y=this.py=Z.y+24;};await fr(2);const h=n.combat.attrs.hp;E.area(a.x,a.y,60,30,{});ok('civil não se fere com a área',n.combat.attrs.hp===h&&hp(a)<900);delete n.update;}
  // ---- limite, Nara e oferta no fim ----
  await limpa();zera();for(const id of Object.keys(casos))E.s.r[id]=3;E.s.pend=0;E.s.ess=0;E.ganha(50);ok('com tudo no máximo não sobra eco',E.s.pend===0&&E.s.ess===0);E.s.r.marca=2;E.ganha(50);ok('falta 1: só 1 eco',E.s.pend===1,E.s.pend);ok('oferta com 1 opção',E.sorteia().length===1,E.s.of);
  E.s.pend=0;E.s.of=null;CharX='nara';
 });for(const F of g.faults||[])R.push('XX FALHA '+F.where+' '+F.k+' '+F.stack.slice(0,500));return R;}""".replace("CharX='nara';","")
with sync_playwright() as pw:
    b,pg,errs=boot(pw,HTML,'mira');r=pg.evaluate(JS);print('\n'.join(r));print('erros de página',errs[:4]);print(sum(x.startswith('XX') for x in r),'falhas em',len(r));b.close()
    b,pg,errs=boot(pw,HTML,'nara');print('Nara:',pg.evaluate("""()=>{const E=SWP.ecos;E.s.r={marca:3,furia:3};SWP.player.combat.attrs.hp=10;E.ganha(20);return{barra:document.getElementById('ecoBar').style.display,botao:document.getElementById('btnEcos').style.display,essencia:E.s.ess,pend:E.s.pend,furia:E.furia,f:SWP.faults||[]}}"""),errs[:3]);b.close()
