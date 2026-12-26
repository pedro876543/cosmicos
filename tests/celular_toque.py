"""Poderes do modo celular por toque: python3 tests/celular_toque.py [mira|nara] [ids]"""
import sys
import json,time
from playwright.sync_api import sync_playwright
import os
HTML=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','dist','Scarlet_Phoenix.html'))
class Phone:
    def __init__(s,pw,w=844,h=390,dpr=3,ua='iPhone'):
        s.b=pw.chromium.launch();s.cx=s.b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True,is_mobile=True);s.pg=s.cx.new_page();s.errs=[]
        s.pg.on('pageerror',lambda e:s.errs.append(str(e.stack)[:400]));s.pg.on('console',lambda m:m.type=='error' and s.errs.append(m.text[:300]))
        s.pg.goto('file://'+HTML);s.pg.wait_for_timeout(700);s.cdp=s.cx.new_cdp_session(s.pg);s.t={}
    def ev(s,js,a=None):return s.pg.evaluate(js,a)
    def wait(s,ms):s.pg.wait_for_timeout(ms)
    def shot(s,n):None
    def _send(s,ty):s.cdp.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in s.t.items()]})
    def down(s,x,y,i=0):s.t[i]=(x,y);s._send('touchStart')
    def move(s,x,y,i=0,n=5):
        x0,y0=s.t[i]
        for k in range(1,n+1):s.t[i]=(x0+(x-x0)*k/n,y0+(y-y0)*k/n);s._send('touchMove');s.wait(16)
    def up(s,i=0):s.t.pop(i);s._send('touchEnd')
    def tap(s,x,y,ms=70,i=0):s.down(x,y,i);s.wait(ms);s.up(i)
    def c(s,sel):
        r=s.ev("q=>{const e=document.querySelector(q),r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]}",sel);return r[0],r[1]
    def tapel(s,sel,ms=70,i=0):s.tap(*s.c(sel),ms,i)
    def start(s,char='mira'):
        s.ev("()=>document.querySelector('#btnStart').click()");s.wait(500);s.ev("c=>document.querySelector(`[data-pick="+'"${c}"'+"]`).click()",char)
        s.pg.wait_for_function('()=>window.SWP&&SWP.ready&&SWP.state==="playing"',timeout=60000);s.wait(900)

char=sys.argv[1] if len(sys.argv)>1 else 'mira';only=sys.argv[2].split(',') if len(sys.argv)>2 else None
PREP="""a=>{const g=SWP,M=g.abilities,p=g.player,A=g.combat.arena;g.training.infiniteEnergy=true;g.training.invulnerable=true;g.combat.removeAll();M.restoreCooldowns();for(const r of M.runs.slice())M.cancel(r,'t');if(M.tk)M.tk.releaseAll('t');SWP_REG.CtxMenu.close();
 if(M.fly&&M.fly.active)M.fly.clear();M.targeting=null;if(g._chrono){}if(g._realm&&g._realm.cur!=='original')g._realm.switchTo('original',{force:true});
 const f=g.world.findFree(2120,1420,10);p.x=p.px=f.x;p.y=p.py=f.y;p.z=0;g.camera.snap(p.x,p.y-16,g.world);const q=g.world.findFree(p.x+75,p.y+4,9);const e=g.combat.spawnEnemy('brawler',q.x,q.y);window.E=e;e.combat.attrs.hp=e.combat.attrs.base?e.combat.attrs.hp:e.combat.attrs.hp;
 const L=SWP_REG.CATEGORY_DEFS[p.def.id];const ci=L.findIndex(c=>c.ids.includes(a.id));const pg=L[ci].paginas.findIndex(P=>P.includes(a.id));selectCategory(g,ci,pg);window.U0=M.st.get(a.id).uses;window.HP0=e.combat.attrs.hp;return{slot:L[ci].paginas[pg].indexOf(a.id),at:SWP_REG.ABILITY_DEFS[a.id].ativacao,abs:!!SWP_REG.ABILITY_DEFS[a.id].reqAbs}}"""
OUT="""a=>{const g=SWP,M=g.abilities,s=M.st.get(a.id),C=SWP_REG.CtxMenu;const o={uso:s.uses-U0,hp:+(HP0-E.combat.attrs.hp).toFixed(1),st:[...E.combat.status.list.keys()].join('+'),menu:C.el?[...C.el.querySelectorAll('button')].length:0,runs:M.runs.map(r=>r.id.replace('mira_','')+':'+r.phase).join(),alvo:!!M.targeting,hex:!!(M.hexm&&(M.hexm.hex||M.hexm.placing)),fail:M.lastFail,tip:document.getElementById('tTip').textContent};M.lastFail='';return o}"""
with sync_playwright() as pw:
    p=Phone(pw);p.start(char)
    ids=only or p.ev("c=>SWP_REG.CATEGORY_DEFS[c].flatMap(x=>x.ids)",char);absOn=False;dk=False
    for i in ids:
        for modo in('toque','arrasta'):
            need=p.ev("i=>({a:!!SWP_REG.ABILITY_DEFS[i].reqAbs,d:/_dk_/.test(i)})",i)
            cur=p.ev("()=>SWP.manifSel&&SWP.abilities.abs?SWP.manifSel.cur():0");want=2 if need['a'] else 1 if need['d'] else 0
            if cur!=want and i!='mira_darkhold':
                p.ev("()=>{const M=SWP.abilities;for(const r of M.runs.slice())M.cancel(r,'t');M.restoreCooldowns();if(M.abs)M.abs.cd=0;}")
                p.tapel('#tForm');p.wait(300);p.tapel(f'[data-mf="{want}"]');p.wait(6500)
            r=p.ev(PREP,{'id':i});p.wait(250);x,y=p.c(f'.ab[data-i="{r["slot"]}"]');p.tap(x,y);p.wait(120)
            x,y=p.c('#tb-ab');hold=r['at'] in('segurar','canalizacao','carregamento')
            if modo=='toque':
                p.tap(x,y,900 if hold else 70);p.wait(200)
                if r['at'] in('selecaoArea','selecaoAlvo') or p.ev('()=>SWP.touch.placing()'):
                    s=p.ev("()=>{const s=SWP.camera.toScreen(E.x,E.y-12);return[s.x,s.y]}");p.tap(*s)
            else:
                p.down(x,y);d=p.ev("()=>{const a=Math.atan2(E.y-SWP.player.y,E.x-SWP.player.x),D=SWP_REG.ABILITY_DEFS[SWP.abilities.selectedId()],T=SWP.touch,c=['selecaoArea','selecaoAlvo'].includes(D.ativacao)||D.alvo==='cursor'||D.alvo==='tk',P=[...T.ptr.values()][0];P.dx=Math.cos(a);P.dy=Math.sin(a);const tr=Math.max(52,Math.min(108,T.room(P)-6)),f=Math.min(1,Math.hypot(E.x-SWP.player.x,E.y-SWP.player.y)/(SWP.abilities.reach(D)||200)),k=c?15+(tr-15)*Math.pow(f,1/1.35):60;return[Math.cos(a)*k,Math.sin(a)*k]}")
                p.move(x+d[0],y+d[1]);p.wait(800 if hold else 60);p.up()
                if p.ev('()=>SWP.touch.placing()'):p.wait(60);p.tapel('#tb-ab')
            p.wait(1100);o=p.ev(OUT,{'id':i});print(('ok ' if o['uso']>0 or o['menu'] else 'XX ')+i.replace('mira_',''),modo,r['at'],{k:v for k,v in o.items() if v},flush=True)
            if i==ids[0] or o['menu'] and modo=='toque':p.shot('p_'+i)
    print('erros',p.errs[:4],p.ev('()=>SWP.faults||[]'));p.b.close()
