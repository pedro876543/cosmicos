# Robô que joga a luta do colosso como uma pessoa: demora a reagir, deixa de ver alguns avisos e erra um pouco a mira.
# Serve para medir se a dificuldade está justa. Relógio simulado e com a tela minúscula (roda bem mais rápido que o tempo real).
# Uso: npm run build && python tests/luta_colosso.py <tranquilo|normal|dificil> <novato|medio|bom> <sementes, ex. 1-6> [nara] [ecos=N: N melhorias ao acaso]
import os,sys,json
from estresse_poderes_base import boot,HTML
from playwright.sync_api import sync_playwright
PERFIL={'novato':dict(reac=.52,cego=.34,erro=26,pausa=.45),'medio':dict(reac=.36,cego=.16,erro=16,pausa=.25),'bom':dict(reac=.24,cego=.05,erro=8,pausa=.1)}
SIM="""async ([seed,dif,P,tent,ne])=>{const g=SWP,p=g.player,M=g.abilities,I=g.input;__seed(seed*7919+3);const fr=async k=>{for(let i=0;i<(k||1);i++)await new Promise(r=>requestAnimationFrame(r));};
 g.training.infiniteEnergy=false;g.training.invulnerable=false;const RD=g.renderer.render;let nr=0;g.renderer.render=function(...a){if(nr++%3===0)return RD.apply(this,a);};// desenha 1 em 3 quadros: a posição das mãos vem do desenho

 const sel=document.querySelector('[data-go="dif"]');sel.value=dif;sel.dispatchEvent(new Event('change',{bubbles:true}));
 const out={tent:[],dano:{},venceu:false};const TA=g.combat.damage.toActor;g.combat.damage.toActor=function(t,h){const a=t===p?p.combat.attrs.hp:0,r=TA.call(this,t,h);if(t===p){const d=a-p.combat.attrs.hp;if(d>0)out.dano[h.label||'?']=+((out.dano[h.label||'?']||0)+d).toFixed(1);}return r;};
 await __run(async()=>{g.cave.load().forEach(f=>f());g.cave.arrive();await fr(30);const V=g.cave,L=V.luta;V.s.porta=true;V.s.viu=true;if(ne){const E=g.ecos,K=E.sorteia.bind(E);for(let i=0;i<ne;i++){E.s.of=null;const o=K(),id=o[(Math.random()*o.length)|0];E.s.r[id]=(E.s.r[id]||0)+1;}E.s.of=null;out.ecos=E.s.r;}
  const keys={moveRight:'KeyD',moveLeft:'KeyA',moveUp:'KeyW',moveDown:'KeyS'},set=(a,b)=>b?I.down.add(keys[a]):I.down.delete(keys[a]);
  const visto=new WeakMap(),ver=o=>{let v=visto.get(o);if(!v||v.m!==(o.m||0)){v={t:g.t,m:o.m||0,cego:Math.random()<P.cego,ex:(Math.random()-.5)*P.erro,ey:(Math.random()-.5)*P.erro};visto.set(o,v);}return !v.cego&&g.t-v.t>=P.reac?v:null;};
  const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u);};
  for(let k=0;k<tent;k++){
   if(!p.combat.alive){g.respawn();await fr(20);}p.x=p.px=1510;p.y=p.py=3040;p.combat.attrs.hp=p.combat.attrs.get('hpMax');p.combat.attrs.en=p.combat.attrs.get('enMax');L.start();await fr(40);if(g.cena){g.cena.pula();await fr(3);}if(!L.on)throw new Error('nao comecou');
   const t0=g.t,f0=L.ph,R={de:f0,t:0,fases:[],vida:0};let ph=L.ph,tp=g.t,dec=0,mv=[0,0],shootT=0,pw=0,queue=null;
   for(let n=0;n<60*420;n++){await fr(1);if(!L.on)break;if(!p.combat.alive)break;if(L.ph!==ph){R.fases.push([ph,+(g.t-tp).toFixed(0),+p.combat.attrs.hp.toFixed(0)]);ph=L.ph;tp=g.t;}
    if(L.fim){if(g.cena)g.cena.pula();continue;}
    // mira no cristal, com tremor de mão
    const alvo=L.cria.find(e=>e.combat.alive&&Math.hypot(e.x-p.x,e.y-p.y)<80)||{x:L.core.x,y:L.core.y-4};const s=g.camera.toScreen(alvo.x+Math.sin(g.t*1.7)*P.erro*.5,alvo.y-14+Math.cos(g.t*2.3)*P.erro*.3);I.mouse.x=s.x;I.mouse.y=s.y;I.mouse.inside=true;I.mouse.moved=true;
    dec-=1/60;if(dec<=0){dec=.1;const H=[];
     for(const f of L.punhos){if(f.m==='mira'){const v=ver(f);if(v)H.push((x,y)=>Math.hypot(x-f.tx-v.ex*.5,(y-f.ty-v.ey*.5)*1.2)<(f.o.tremor?46:62)?8:0);}if(f.m==='arma'||f.m==='varre'){if(ver(f))H.push((x,y)=>Math.abs(y-f.ty)<46?8:0);}}
     for(const q of V.live.rocks)if(ver(q))H.push((x,y)=>Math.hypot(x-q.x,(y-q.y)*1.25)<q.r+9?5:0);
     for(const T of L.caminhos)if(ver(T))H.push((x,y)=>{let d=1e9;for(let i=1;i<T.P.length;i++)d=Math.min(d,seg(x,y,T.P[i-1],T.P[i]));return d<32?7:0;});
     for(const f of L.fendas)if(ver(f))H.push((x,y)=>{let d=1e9;for(let i=1;i<f.P.length;i++)d=Math.min(d,seg(x,y,f.P[i-1],f.P[i]));return d<20?5:0;});
     H.push((x,y)=>L.brasas.some(b=>!b.so&&Math.hypot(x-b.x,y-b.y)<18)?3:0);
     for(const q of g.combat.projectiles.list)if(q.team==='hostil'&&Math.hypot(q.x-p.x,q.y-p.y)<120&&ver(q))H.push((x,y)=>{const a=(x-q.x)*q.dx+(y-q.y)*q.dy,b=Math.abs((x-q.x)*-q.dy+(y-q.y)*q.dx);return a>-6&&a<110&&b<15?4:0;});
     for(const e of L.cria)if(e.combat.alive)H.push((x,y)=>Math.hypot(x-e.x,y-e.y)<46?2:0);
     let best=1e9,bm=[0,0];const bx=L.core.x,by=L.core.y;for(let i=-1;i<16;i++){const a=i/16*Math.PI*2,m=i<0?[0,0]:[Math.cos(a),Math.sin(a)];let c=0;for(const d of[14,40,70]){const x=p.x+m[0]*d,y=p.y+m[1]*d;for(const h of H)c+=h(x,y)*(d===40?1:.6);const q=L.dentro(x,y);if(Math.hypot(q.x-x,q.y-y)>2)c+=3;const D=Math.hypot(x-bx,y-by);c+=Math.abs(D-175)/130;c+=Math.abs(x-bx)/500;}if(i<0)c-=.12;c+=Math.random()*.1;if(c<best){best=c;bm=m;}}
     mv=bm;let here=0;for(const h of H)here+=h(p.x,p.y);I.down[here>0||L.punhos.some(f=>f.m==='mira')?'add':'delete']('ShiftLeft');
     set('moveRight',mv[0]>.38);set('moveLeft',mv[0]<-.38);set('moveDown',mv[1]>.38);set('moveUp',mv[1]<-.38);
     // esquiva: onda chegando, ou golpe quase caindo em cima
     let perigo=false;for(const o of L.ondas){const v=ver(o);const d=Math.hypot(p.x-o.x,(p.y-o.y)*1.25);if(v&&!o.hit&&d>o.r&&d-o.r<30)perigo=true;}
     for(const f of L.punhos)if(f.m==='mira'&&ver(f)&&f.t/f.dur>.86&&Math.hypot(p.x-f.tx,(p.y-f.ty)*1.2)<56)perigo=true;else if(f.m==='varre'&&ver(f)&&Math.abs(p.y-f.ty)<40&&Math.abs(p.x-f.x)<90)perigo=true;
     if(perigo)I.queue.push({action:'dodge'});
     if(!I.mouse.buttons[0]&&(shootT-=.1)<=0){ // segura a carga só quando há energia de sobra para a esquiva
      I.mouse.buttons[0]=true;I.queue.push({action:'attack',mouse:true});shootT=p.combat.attrs.en>60?1.1:.15;}else if(I.mouse.buttons[0]&&(shootT-=.1)<=0){I.mouse.buttons[0]=false;shootT=P.pausa;}
     // poderes do primeiro conjunto, com parcimônia
     if((pw-=.1)<=0&&p.combat.attrs.en>58&&p.combat.can('act')&&!M.targeting){pw=1.6+P.pausa*3;M.selectSet(0);M.selectSlot(Math.random()<.6?0:1);M.press();setTimeout(()=>M.release(),500);}}
   }
   for(const k of['moveRight','moveLeft','moveUp','moveDown'])set(k,false);I.down.delete('ShiftLeft');I.mouse.buttons[0]=false;
   R.t=+(g.t-t0).toFixed(0);R.ate=ph;R.chefe=L.on&&L.core?+(L.core.combat.attrs.hp/L.max).toFixed(2):0;R.vida=+p.combat.attrs.hp.toFixed(0);out.tent.push(R);await fr(200);if(V.s.venceu){out.venceu=true;break;}}
 });
 out.falhas=(g.faults||[]).map(F=>F.where+' '+F.k+' '+F.stack.slice(0,300));return out;}"""
if __name__=='__main__':
    dif,perf,seeds=sys.argv[1],sys.argv[2],range(*[int(v)+i for i,v in enumerate(sys.argv[3].split('-'))]);char='nara' if 'nara' in sys.argv else 'mira';ne=next((int(a[5:]) for a in sys.argv if a.startswith('ecos=')),0)
    with sync_playwright() as pw:
        for s in seeds:
            b,pg,errs=boot(pw,HTML,char);r=pg.evaluate(SIM,[s,dif,PERFIL[perf],6,ne]);b.close()
            print(json.dumps(dict(dif=dif,perfil=perf,s=s,**r,erros=errs[:3]),ensure_ascii=False),flush=True)
