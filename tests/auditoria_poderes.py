# Auditoria dos poderes sobre alvos (etapa 14.1E). Uso: npm run build && python tests/auditoria_poderes.py <mira|nara> <civil|inimigo|caixa> [ids,separados,por,vírgula]
# Aplica cada habilidade pelo caminho real (seleção, botão direito, confirmação, menu) e mostra efeito, falha e permanência após 2 s.
import sys,json
from playwright.sync_api import sync_playwright
CID=sys.argv[1]; KIND=sys.argv[2]; ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None; TAG=sys.argv[4] if len(sys.argv)>4 else ''
import os
HERE=os.path.dirname(os.path.abspath(__file__))
JS=open(os.path.join(HERE,'auditoria_poderes.js')).read()
with sync_playwright() as pw:
    b=pw.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:200]))
    pg.goto('file://'+os.path.join(HERE,'..','dist','Scarlet_Phoenix.html')); pg.wait_for_timeout(800)
    pg.click('#btnStart'); pg.wait_for_timeout(400); pg.click(f'[data-pick="{CID}"]')
    pg.wait_for_function('SWP.ready&&SWP.state==="playing"',timeout=30000); pg.wait_for_timeout(1200)
    ids=ONLY or pg.evaluate("""(cid)=>{const D=SWP_REG.ABILITY_DEFS,M=SWP.abilities,S=new Set();for(const s of M.sets)for(const id of s.slots)if(id&&D[id]&&!D[id].oculta&&!['proprio','cursor'].includes(D[id].alvo))S.add(id);return[...S]}""",CID)
    res=[]
    for i in range(0,len(ids),8):
        res+=pg.evaluate(JS,{'ids':ids[i:i+8],'kind':KIND,'arena':KIND=='inimigo'})
    json.dump(res,open(os.path.join(__import__('tempfile').gettempdir(),f'aud_{CID}_{KIND}{TAG}.json'),'w'),ensure_ascii=False,indent=1)
    for r in res: print(f"{r['id']:24s} {r['alvo']:9s} {r['ativ']:12s} pick={r.get('pick')} {r['res'][:70]} | dif={';'.join(r.get('diff',[]))[:90]} | 2s: st={r.get('st2','')} mv={r.get('move2')} mind={r.get('mind2')} | menu={str(r.get('menu'))[:40]} | dist={r.get('dist')} | notas={r.get('notes')}")
    print('erros',errs[:5]); b.close()
