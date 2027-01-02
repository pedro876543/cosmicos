# Teste de estresse: usa 22 poderes ao acaso pelos controles reais, encerra tudo, espera e confere se o mundo voltou ao normal
# (nada congelado, preso, flutuando, fora do mapa, com estado eterno ou erro contornado). Relógio simulado: roda mais rápido que o tempo real.
# Uso: npm run build && python tests/estresse_poderes.py 1-9 [abs] [nara]   (sementes 1 a 8; abs = com o Caos Absoluto; cav = dentro da caverna; chefe = durante a luta do colosso)
import os,sys,json
from playwright.sync_api import sync_playwright
SHIM="""()=>{ if(window.top!==window)return;
 let s=12345;window.__seed=v=>{s=v>>>0};Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
 const RAF=window.requestAnimationFrame.bind(window),ST=window.setTimeout.bind(window),CT=window.clearTimeout.bind(window),PN=performance.now.bind(performance);
 window.__pn=PN;window.__fake=false;performance.now=()=>window.__fake?now:PN();let Q=[],T=[],now=0,id=1e6;
 window.requestAnimationFrame=f=>{if(!window.__fake)return RAF(f);Q.push(f);return ++id;};
 window.setTimeout=(f,ms,...a)=>{if(!window.__fake)return ST(f,ms,...a);const k=++id;T.push({k,at:now+(ms||0),f,a});return k;};
 window.clearTimeout=k=>{const i=T.findIndex(x=>x.k===k);if(i>=0)T.splice(i,1);else CT(k);};
 window.setInterval=(o=>(f,ms,...a)=>{if(!window.__fake)return o(f,ms,...a);const k=++id;const go=()=>{T.push({k,at:now+Math.max(1,ms||0),f:()=>{go();f(...a);},a:[]});};go();return k;})(window.setInterval.bind(window));
 const CI=window.clearInterval.bind(window);window.clearInterval=k=>{for(let i=T.length-1;i>=0;i--)if(T[i].k===k)T.splice(i,1);CI(k);};
 window.__start=()=>{now=PN();window.__fake=true;};
 window.__pump=dt=>{now+=dt;const due=T.filter(x=>x.at<=now);T=T.filter(x=>x.at>now);const G=f=>{try{f();}catch(e){console.error('PUMP '+String(e.stack).slice(0,500));}};for(const x of due)G(()=>x.f(...x.a));const q=Q;Q=[];for(const f of q)G(()=>f(now));};
 const MC=new MessageChannel();let stop=false,res=null;
 MC.port1.onmessage=async()=>{if(stop)return;{const t=PN();while(PN()-t<400&&!stop){window.__pump(1000/60);for(let q=0;q<12;q++)await null;}}MC.port2.postMessage(0);};
 window.__run=async fn=>{stop=false;MC.port2.postMessage(0);try{return await fn();}finally{stop=true;}};
}"""
def boot(pw,html,char='mira',size=(1280,800)):
    b=pw.chromium.launch(args=['--js-flags=--expose-gc']); pg=b.new_page(viewport={'width':size[0],'height':size[1]}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e.stack)[:700])); pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.add_init_script('('+SHIM+')()')
    pg.goto('file://'+html); pg.wait_for_timeout(800)
    pg.click('#btnStart'); pg.wait_for_timeout(400); pg.click(f'[data-pick="{char}"]')
    pg.wait_for_function('()=>window.SWP&&SWP.ready&&SWP.state==="playing"',timeout=60000); pg.wait_for_timeout(500)
    pg.evaluate("""()=>{__start();window.G=SWP;SWP.training.infiniteEnergy=true;SWP.training.invulnerable=true;
     window.MS={f:[],r:[]};if(!window.__full){SWP.renderer.cv.width=96;SWP.renderer.cv.height=60;}const F=SWP.fixedUpdate,R=SWP.renderer.render;let acc=0;
     SWP.fixedUpdate=function(d){const t=__pn();F.call(this,d);acc+=__pn()-t;};
     SWP.renderer.render=function(...a){const t=__pn();R.apply(this,a);MS.r.push(__pn()-t);MS.f.push(acc);acc=0;};}""")
    pg.wait_for_timeout(150)
    pg.evaluate("()=>{for(let i=0;i<3;i++)__pump(1000/60)}")
    return b,pg,errs

html=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','Scarlet_Phoenix.html');html=os.path.abspath(html);seeds=range(*map(int,(sys.argv[1] if len(sys.argv)>1 else '1-4').split('-')));abs_='abs' in sys.argv;char='nara' if 'nara' in sys.argv else 'mira'
SIM="""async ([seed,n,abs,cav,chefe])=>{const g=SWP,M=g.abilities,D=SWP_REG.ABILITY_DEFS,p=g.player,Cx=SWP_REG.CtxMenu;__seed(seed*7919+3);const fr=async k=>{for(let i=0;i<(k||1);i++)await new Promise(r=>requestAnimationFrame(r));};
 const ids=[];for(const s of M.sets)for(const id of s.slots)if(id&&D[id]&&!D[id].oculta&&(abs||!D[id].reqAbs))ids.push(id);
 const used=[],bad=[];const chk=(t)=>{if(cav&&!p._pocket&&(p.x<320||p.x>1960||p.y<2560||p.y>3960)&&!bad.some(b=>b.includes('saiu')))bad.push(t+': MIRA saiu da caverna '+(p.x|0)+','+(p.y|0));const nan=a=>[a.x,a.y,a.z||0,a.vx||0,a.vy||0].some(v=>!Number.isFinite(v));for(const a of g.world.dynamic)if(nan(a)&&!a._nanR){a._nanR=1;bad.push(t+': NaN '+(a.name||a.kind));}};
 const base={ground:g.world.groundFx.length};
 await __run(async()=>{if(cav){g.cave.load().forEach(f=>f());g.cave.arrive();await fr(30);if(chefe){g.cave.s.porta=true;g.cave.s.viu=true;p.x=p.px=1510;p.y=p.py=3000;g.cave.luta.start();await fr(420);}}if(abs){M.abs;M._abs.activate();await fr(200);}
  for(let k=0;k<n;k++){const id=ids[(Math.random()*ids.length)|0],def=D[id];used.push(id);
   if(!p.combat.alive)g.respawn();if(g.combat.enemies.filter(e=>e.combat.alive).length<4)g.combat.spawnNearPlayer(['brawler','shooter','tank','sorcerer'][(Math.random()*4)|0]);
   const near=[...g.combat.enemies.filter(e=>e.combat.alive),...g.npcs.list,...g.physics.bodies.filter(b=>b.type==='dynamic')].filter(a=>Math.hypot(a.x-p.x,a.y-p.y)<200);const T=near[(Math.random()*near.length)|0]||{x:p.x+60,y:p.y};
   M.restoreCooldowns();const aim=()=>{const s=g.camera.toScreen(T.x,T.y-(T.z||0)-(T.combat?14:6));g.input.mouse.x=s.x;g.input.mouse.y=s.y;g.input.mouse.inside=true;g.mouseWorld=g.camera.toWorld(s.x,s.y);};aim();await fr(1);aim();
   let si=-1,sl=-1;M.sets.forEach((s,i)=>{const j=s.slots.indexOf(id);if(j>=0&&si<0){si=i;sl=j;}});M.selectSet(si);M.selectSlot(sl);const hold=/segurar|canaliza|carrega|libera/.test(def.ativacao);
   try{g.input.mouse.buttons[2]=true;M.press();await fr(2);for(let i=0;i<(hold?50:1);i++){aim();await fr(1);}g.input.mouse.buttons[2]=false;M.release();await fr(2);if(M.targeting){aim();M.confirm();await fr(2);}if(M.targeting)M.targeting=null;}catch(e){bad.push('uso '+id+': '+e.message+' '+String(e.stack).split('\\n')[1]);}
   for(let q=0;q<60&&!Cx.el&&M.runs.some(r=>r.def.id===id&&r.phase==='preparacao');q++)await fr(1);
   for(let q=0;q<12&&Cx.el;q++){const b=[...Cx.el.querySelectorAll('button')];try{Cx.pick((Math.random()*b.length)|0);}catch(e){bad.push('menu '+id+': '+e.message+' '+String(e.stack).split('\\n')[1]);}await fr(3);}try{Cx.close();}catch(e){}
   await fr(10+((Math.random()*60)|0));chk(id);}
  // encerra tudo
  for(const r of[...M.runs])try{M.cancel(r,'teste');}catch(e){bad.push('cancel '+r.id+': '+e.message);}
  const d=M.dim;if(d){if(d.possess)d.possessEnd('t');if(d.dream)d.dreamEnd('t');if(d.astral)try{(d.astralEnd||d.endAstral||(()=>0)).call(d,'t');}catch(e){}}
  if(M._abs&&M._abs.active)M._abs.deactivate(true);if(M.dk&&M.dk.active)M.dk.deactivate();
  if(M.hexm&&M.hexm.hex)try{M.hexm.undo?M.hexm.undo():0;}catch(e){bad.push('hex undo '+e.message);}
  if(g._space&&g._space.pocket){p._pocket?g._space.leavePocket('desfazer'):g._space.collapsePocketFromOutside();}
  if(g._realm){g._realm.supreme=null;g._realm.switchTo('original',{force:true});}
  if(g.reality&&g.reality.list)for(const E of g.reality.list.slice().reverse())try{g.reality.revert(E);}catch(e){bad.push('revert '+E.kind+' '+E.label+': '+e.message);}
  await fr(60*100);chk('fim');if(cav){if(!g.world.blocked(p.x,p.y,1))0;else bad.push('MIRA dentro da rocha '+(p.x-320|0)+','+(p.y-2560|0));g.cave.depart();await fr(120);if(g.npcs.list.some(n=>n.y>2300))bad.push('pessoa ficou na caverna');if(p.y>2200)bad.push('MIRA não voltou');}});
 const B=g.physics.bodies;for(const b of B){if(b.gravMul!=null&&b.gravMul!==1)bad.push('gravMul '+b.gravMul+' '+b.name);if(b.type==='dynamic'&&!b.carried&&b.z>40&&!b.sleeping)bad.push('flutuando z='+b.z.toFixed(0)+' '+b.name);if(b._banished||b._pocket)bad.push('corpo preso '+b.name);if(b.type==='dynamic'&&b.invMass===0)bad.push('invMass0 '+b.name);if(b.x<0||b.y<0||b.x>g.world.width||b.y>g.world.height)bad.push('fora do mapa '+b.name+' '+(b.x|0)+','+(b.y|0));}
 for(const a of[p,...g.npcs.list,...g.combat.enemies]){if(!a.combat)continue;const nm=(a===p?'MIRA':a.name);if(a._frozen)bad.push('congelado '+nm);if(a._banished||a._pocket||a._rHid||a._tfz||a._tloop)bad.push('preso '+nm);if(a.x<0||a.y<0||a.x>g.world.width||a.y>g.world.height)bad.push('fora '+nm+' '+(a.x|0));
   if(a.combat.alive){const st=[...a.combat.status.list.values()].filter(s=>!(s.dur-s.t<200&&s.dur-s.t>=0)).map(s=>s.key);if(st.length)bad.push('estado eterno '+nm+': '+st);const L=a.combat.attrs.mods||a.combat.attrs._mods;const ms=L?(L instanceof Map?[...L.values()]:L).map(m=>m.id):[];if(ms.length)bad.push('mods '+nm+': '+[...new Set(ms)]);if((a.z||0)>5&&!(M.fly&&M.fly.active))bad.push('altura '+nm+' '+a.z.toFixed(0));}}
 if(!p.combat.can('move')&&p.combat.alive)bad.push('MIRA não anda');if(p.form!=='base')bad.push('forma '+p.form);if(g.world.groundFx.length>base.ground+1)bad.push('groundFx '+base.ground+'>'+g.world.groundFx.length);if(g.combat.zones.length>3)bad.push('zonas '+g.combat.zones.map(z=>z.custom||z.label));if(M.runs.length)bad.push('runs '+M.runs.map(r=>r.id));
 for(const F of g.faults||[])bad.push('FALHA '+F.where+' ×'+F.n+' '+F.k+' '+F.stack.split('\\n').slice(1,4).join(' <'));
 return{used,bad:[...new Set(bad)]};}"""
with sync_playwright() as pw:
    for s in seeds:
        b,pg,errs=boot(pw,html,char)
        try:r=pg.evaluate(SIM,[s,40 if 'cav' in sys.argv or 'chefe' in sys.argv else 22,abs_,'cav' in sys.argv or 'chefe' in sys.argv,'chefe' in sys.argv])
        except Exception as x:r={'used':[],'bad':['EXC '+str(x)[:300]]}
        print('##',s,'usados',len(r['used']),len(r['bad']),'erros de página',len(errs));
        for q in r['bad'][:25]:print('   ',q[:230])
        for e in list(dict.fromkeys(x[:260] for x in errs))[:4]:print('    PG',e)
        if r['bad'] or errs:print('    usados:',' '.join(u.replace('mira_','') for u in r['used']))
        b.close()
