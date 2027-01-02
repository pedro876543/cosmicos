# Cenas do colosso: abertura e desfecho completos, pulados em vários momentos, pausados, com comandos apertados e com o jogo recarregado no meio.
# Uso: npm run build && python tests/cenas_colosso.py [mira|nara]
import sys
from estresse_poderes_base import boot,HTML
from playwright.sync_api import sync_playwright
char=sys.argv[1] if len(sys.argv)>1 else 'mira'
JS="""async ()=>{const g=SWP,p=g.player,I=g.input,M=g.abilities,R=[];const ok=(n,c,x)=>R.push((c?'ok ':'XX ')+n+(c?'':' '+JSON.stringify(x)));const fr=async k=>{for(let i=0;i<(k||1);i++)await new Promise(r=>requestAnimationFrame(r));};
 g.training.invulnerable=false;g.training.infiniteEnergy=false;
 await __run(async()=>{g.cave.load().forEach(f=>f());g.cave.arrive();await fr(30);const V=g.cave,L=V.luta,C=g.cena,A=p.combat.attrs;V.s.porta=V.s.viu=true;const pos=()=>{p.x=p.px=1470;p.y=p.py=2960;};
  const livre=()=>!C.on&&!document.body.classList.contains('cena')&&!document.body.classList.contains('cena-trava')&&!V.live.el.classList.contains('on')&&!g.camera.zoomMods.get('cena')||(g.camera.zoomMods.get('cena')||{}).release;
  const mata=async()=>{L.ph=3;L.trans=false;L._set=true;L.core.combat.attrs.hp=0;L._set=false;await fr(1);};
  // abertura inteira, com todos os comandos apertados
  pos();L.start();await fr(5);ok('abertura começou',C.on&&L.trans);const en=A.en;let t=0;for(const k of['KeyA','KeyS','ShiftLeft'])I.down.add(k);I.mouse.buttons[0]=true;
  while(C.on&&t<1200){if(t%7===0)for(const a of['dodge','attack','shoot','flight','info','ringToggle','inspect','transform','tk'])I.queue.push({action:a});await fr(1);t++;}I.down.clear();I.mouse.buttons[0]=false;
  ok('abertura terminou sozinha em 8 a 14 s',t>480&&t<840,t/60);ok('nenhum comando passou',g.state==='playing'&&A.en>=en-1&&!M.runs.length,[g.state,A.en,en]);ok('controle voltou',livre()&&!L.trans&&L.rk===1,[C.on,L.trans]);
  let m=0;const x0=p.x;I.down.add('KeyA');await fr(25);I.down.clear();ok('ela anda depois da cena',Math.abs(p.x-x0)>8,p.x-x0);ok('a luta ataca',await(async()=>{for(let i=0;i<240;i++){await fr(1);if(L.punhos.some(f=>!f.livre))return true;}return false;})());
  // derrota: na volta vem a apresentação curta
  p.combat.status.remove('invulneravel');A.hp=0;p.combat.defeat&&p.combat.alive&&p.combat.defeat({source:L.core});await fr(120);g.respawn();await fr(10);ok('derrota encerra a luta',!L.on&&!C.on,[L.on,C.on]);pos();L.start();await fr(5);ok('segunda vez sem cena longa',!C.on&&L.on,C.on);t=0;while(L.trans&&t<400){await fr(1);t++;}ok('apresentação curta < 3 s',t<180,t/60);L.desiste();
  // pular a abertura em vários momentos
  for(const q of[30,120,260,420,560]){V.s.abriu=false;pos();L.start();await fr(q);const on=C.on;I.queue.push({action:'confirm'});await fr(3);ok('pular abertura em '+(q/60).toFixed(1)+' s',on&&livre()&&!L.trans&&L.on&&L.rk===1&&L.olho>0&&!L.calada,[on,C.on,L.trans,L.rk]);await fr(70);ok('  punhos no lugar ou atacando',L.punhos.every(f=>Number.isFinite(f.x)));L.desiste();await fr(5);}
  // pausa no meio
  V.s.abriu=false;pos();L.start();await fr(100);I.queue.push({action:'pause'});await fr(3);const st=g.state,t1=C.t;await fr(30);ok('pausa congela a cena',st==='paused'&&C.t===t1,[st]);C.pula();ok('pular não age na pausa',!C.pulou);I.queue.push({action:'pause'});await fr(3);ok('volta da pausa na cena',g.state==='playing'&&C.on);C.pula();await fr(3);
  // desfecho pulado em vários momentos e inteiro
  const h0=A.get('hpMax');for(const q of[30,140,250,330,420,560,0]){V.s.venceu=false;L.premio();if(!L.on){V.s.abriu=true;CAVE_MORTO(false);pos();L.start();await fr(200);}A.hp=40;await mata();await fr(2);const on=C.on,salvo=V.s.venceu;if(q){await fr(q);C.pula();await fr(3);t=q;}else{t=0;while(C.on&&t<1500){await fr(1);t++;}}
   ok(q?'pular desfecho em '+(q/60).toFixed(1)+' s':'desfecho inteiro em 9 a 15 s',on&&salvo&&livre()&&!L.on&&(q||t>540&&t<900)&&A.get('hpMax')===h0+30&&A.hp===h0+30,[on,salvo,C.on,L.on,t/60,A.get('hpMax'),A.hp]);ok('  restos no lugar, sem inimigos',!g.combat.enemies.some(e=>!e._cave)&&L.rk===0&&!p._frozen,[g.combat.enemies.length,L.rk]);await fr(30);}
  ok('câmera e tempo normais',C.lento===1&&g.camera.focus&&g.camera.focus.target===V.foc);
  // revanche: apresentação e morte curtas
  pos();L.start();await fr(300);await mata();await fr(3);ok('revanche sem cena longa',!C.on&&L.on);await fr(620);ok('revanche termina',!L.on&&!document.body.classList.contains('cena')&&A.get('hpMax')===h0+30,[L.on,A.get('hpMax')]);
  // com o Caos Absoluto ligado
  if(M.abs||M._abs){V.s.venceu=false;L.premio();M.abs;pos();M._abs.activate();await fr(260);L.start();await fr(200);await mata();t=0;while(C.on&&t<1500){await fr(1);t++;}ok('desfecho no Caos Absoluto',!C.on&&!L.on&&t>500,[C.on,t]);}
  // voando
  if(M.flightPress){V.s.venceu=false;L.premio();pos();L.start();await fr(200);M.flightPress();await fr(60);await mata();t=0;while(C.on&&t<1500){await fr(1);t++;}ok('desfecho começando no ar',!L.on&&(p.z||0)<3,[L.on,p.z]);}
 });for(const F of g.faults||[])R.push('XX FALHA '+F.where+' '+F.k+' '+F.stack.slice(0,400));return R;}""".replace("CAVE_MORTO(false);","")
with sync_playwright() as pw:
    b,pg,errs=boot(pw,HTML,char);r=pg.evaluate(JS);print('\n'.join(r));print('erros de página',errs[:4]);print(sum(x.startswith('XX') for x in r),'falhas em',len(r));b.close()
