# Navegador com relógio simulado, usado pelos testes que jogam sozinhos
import os
HTML=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","dist","Scarlet_Phoenix.html"))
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
