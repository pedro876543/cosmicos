# Teste de regressão no navegador (opcional; requer Python + Playwright): menu sem mundo, carregamento real, jogo, voltar ao menu e continuar.
# Uso: npm run build && python tests/navegador_fluxo.py
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':800}); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e.stack)[:700])); pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:200]))
    pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','dist','Scarlet_Phoenix.html'))+''); pg.wait_for_timeout(1500)
    print('menu sem mundo:',pg.evaluate("()=>[SWP.state,!!SWP.world,!!SWP.npcs]"))
    pg.click('#btnCredits'); pg.wait_for_timeout(300); pg.screenshot(path=__import__('tempfile').gettempdir()+'/m_cred.png'); pg.click('#btnCredits')
    pg.click('#btnStart'); pg.wait_for_timeout(800); pg.screenshot(path=__import__('tempfile').gettempdir()+'/m_select.png')
    pg.evaluate("()=>{window._pc=[];const o=setInterval(()=>{const e=document.querySelector('#loadScr .ld-pct');if(e)_pc.push([e.textContent,document.querySelector('#loadScr .ld-step').textContent]);},16)}")
    pg.click('[data-pick="nara"]'); pg.wait_for_timeout(250); pg.screenshot(path=__import__('tempfile').gettempdir()+'/m_load.png')
    pg.wait_for_timeout(2500)
    pc=pg.evaluate("()=>_pc"); vals=[int(x[0][:-1]) for x in pc]; steps=[]
    for _,st in pc:
        if not steps or steps[-1]!=st: steps.append(st)
    print('porcentagens:',sorted(set(vals))[:6],'...',max(vals),'monotonica:',all(vals[i]<=vals[i+1] for i in range(len(vals)-1)),'amostras:',len(vals))
    print('etapas:',steps)
    print('jogo:',pg.evaluate("()=>[SWP.state,SWP.ready,SWP.charId,SWP.world.entities.length,SWP.world.spawns.length,SWP.npcs.list.length,SWP.renderer.chunks.length,SWP.physics.bodies.length]"))
    print('log (ms):',pg.evaluate("()=>{const L=SWP.loadLog;return[L.length,Math.max(...L.map(x=>x[1])),L.reduce((s,x)=>s+x[1],0).toFixed(0)]}"))
    pg.wait_for_timeout(800); pg.screenshot(path=__import__('tempfile').gettempdir()+'/m_game.png')
    print('fps',pg.evaluate("async()=>{let n=0,t0=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t0<2000?requestAnimationFrame(f):r()};f()});return Math.round(n/2)}"))
    # menu principal pela pausa
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400); pg.click('#btnToMenu'); pg.wait_for_timeout(2000)
    print('voltou ao menu:',pg.evaluate("()=>[SWP.state,!!SWP.world,getComputedStyle(document.getElementById('btnContinue')).display,document.getElementById('btnContinue').textContent]"))
    pg.click('#btnContinue'); pg.wait_for_timeout(3500)
    print('continuar:',pg.evaluate("()=>[SWP.state,SWP.charId,SWP.npcs.list.length,SWP.world.entities.length,SWP.renderer.chunks.length]"))
    pg.keyboard.press('KeyH'); pg.wait_for_timeout(300); print('circulo ok:',pg.evaluate("()=>SWP.state")); pg.keyboard.press('KeyH')
    print('erros',errs[:4]); b.close()
