/* ---------- 10. RENDERIZAÇÃO ---------- */
class Renderer{
  constructor(canvas,world){this.cv=canvas;this.c=canvas.getContext('2d',{alpha:false});this.world=world;this.dpr=1;this.chunks=[];this.vis=[];this.stats={entities:0,chunks:0};}
  resize(){this.dpr=Math.min(devicePixelRatio||1,CONFIG.render.maxDpr);const w=innerWidth,h=innerHeight;this.cv.width=Math.floor(w*this.dpr);this.cv.height=Math.floor(h*this.dpr);this.buildAmbient(w,h);return{w,h};}
  // Iluminação ambiente: luz quente vinda do noroeste e vinheta suave (pré-renderizada)
  buildAmbient(w,h){const W=320,H=Math.max(1,Math.round(320*h/w)),cv=makeCanvas(W,H),c=cv.getContext('2d');
    let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,200,130,.10)');g.addColorStop(0.5,'rgba(255,220,180,0)');g.addColorStop(1,'rgba(40,60,110,.10)');c.fillStyle=g;c.fillRect(0,0,W,H);
    g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.hypot(W,H)*0.6);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,6,18,.38)');c.fillStyle=g;c.fillRect(0,0,W,H);this.ambient=cv;}
  // a mesma luz já no tamanho da tela: copiar 1:1 custa bem menos do que ampliar a cada quadro
  ambientFull(){const W=this.cv.width,H=this.cv.height;let a=this._amb;if(!a||a.src!==this.ambient||a.width!==W||a.height!==H){a=this._amb=makeCanvas(W,H);a.src=this.ambient;a.getContext('2d').drawImage(this.ambient,0,0,W,H);}return a;}
  // Imagens já na escala da tela (ScaleCache): com o zoom parado, chão e construções são copiados 1:1 em vez de redimensionados a
  // cada quadro. No máximo 2 imagens novas por quadro (sem engasgos) e um limite de memória; com o zoom em movimento, desenha direto.
  scaleBegin(s){const Z=this._sc||(this._sc={s:0,still:0,px:0,frame:0,map:new Map()});Z.frame++;Z.budget=2;
    if(Math.abs(s-Z.s)>s*1.5e-4){Z.s=s;Z.still=0;for(const K of Z.map.values())K.old=true;}else Z.still++;Z.on=Z.still>8&&Math.abs(s-CONFIG.render.groundScale)>0;return Z;}
  scaled(src,w,h,opaque){const Z=this._sc;if(!Z.on)return null;let K=Z.map.get(src);if(K&&!K.old){K.f=Z.frame;return K.cv;}if(Z.budget<=0)return null;
    const W=Math.max(1,Math.round(w*Z.s)),H=Math.max(1,Math.round(h*Z.s));if(W*H<900||W*H>4e6)return null;Z.budget--;
    if(K){Z.px-=K.cv.width*K.cv.height;Z.map.delete(src);}
    const lim=Math.max(1.6e7,this.cv.width*this.cv.height*4);if(Z.px+W*H>lim)for(const[k,q]of Z.map)if(q.f<Z.frame-60||q.old){Z.px-=q.cv.width*q.cv.height;q.cv.width=q.cv.height=0;Z.map.delete(k);if(Z.px+W*H<=lim*0.8)break;}
    if(Z.px+W*H>lim)return null;
    const cv=makeCanvas(W,H),c=cv.getContext('2d',{alpha:!opaque});c.imageSmoothingEnabled=true;c.drawImage(src,0,0,W,H);Z.map.set(src,{cv,f:Z.frame,old:false});Z.px+=W*H;return cv;}
  // imagem de um elemento fixo do cenário, 1:1; false = quem chamou desenha do jeito normal (zoom mudando, sem espaço ou contexto transformado)
  blit(e,img){const c=this.c,T=this._T,K=this.scaled(img||e.sprite.canvas,e.sprite.w,e.sprite.h);if(!K)return false;const m=c.getTransform();if(m.a!==T.s||m.b||m.e!==T.tx||m.f!==T.ty)return false;
    c.setTransform(1,0,0,1,0,0);c.drawImage(K,Math.round(e.sx*T.s+T.tx),Math.round(e.sy*T.s+T.ty));c.setTransform(T.s,0,0,T.s,T.tx,T.ty);return true;}
  // Atmosfera das ruínas: névoa em movimento, tonalidade própria e partículas suspensas
  drawAtmos(c,a,t){
    if(!a.fog){const fw=Math.ceil(a.w/2),fh=Math.ceil(a.h/2);a.fog=makeCanvas(fw,fh);a.mask=makeCanvas(fw,fh);const m=a.mask.getContext('2d');
      const g=m.createRadialGradient(fw/2,fh/2,Math.min(fw,fh)*0.2,fw/2,fh/2,Math.max(fw,fh)*0.56);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(0.75,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(0,0,fw,fh);
      a.tex=makeCanvas(128,128);const tc=a.tex.getContext('2d'),r=new RNG(77);for(let i=0;i<26;i++){const x=r.range(0,128),y=r.range(0,128),rr=r.range(14,34);for(const ox of[-128,0,128])for(const oy of[-128,0,128]){const gg=tc.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,rr);gg.addColorStop(0,'rgba(215,205,235,.22)');gg.addColorStop(1,'rgba(215,205,235,0)');tc.fillStyle=gg;tc.fillRect(x+ox-rr,y+oy-rr,rr*2,rr*2);}}}
    const f=a.fog.getContext('2d'),fw=a.fog.width,fh=a.fog.height;f.globalCompositeOperation='source-over';f.clearRect(0,0,fw,fh);
    f.fillStyle='rgba(60,30,80,.22)';f.fillRect(0,0,fw,fh);
    for(const[sp,sc,al]of[[5,1,0.9],[-3.5,1.6,0.7]]){const o=(t*sp)%(128*sc);f.globalAlpha=al;for(let y=-128*sc;y<fh+128*sc;y+=128*sc)for(let x=-128*sc+o;x<fw+128*sc;x+=128*sc)f.drawImage(a.tex,x,y+(o*0.3)%(128*sc),128*sc,128*sc);}
    f.globalAlpha=1;f.globalCompositeOperation='destination-in';f.drawImage(a.mask,0,0);
    c.drawImage(a.fog,a.x,a.y,a.w,a.h);
    const I=a.core;c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<46;i++){const fx=fract(i*0.6180339+t*0.004*(1+i%3)),fy=((i*0.3819+0.5-t*0.006*(1+i%2))%1+1)%1,x=I.x+fx*I.w+Math.sin(t*0.7+i)*6,y=I.y+fy*I.h,al=0.25+0.25*Math.sin(t*1.6+i*1.3);
      c.fillStyle=i%3===0?`rgba(255,80,120,${al})`:i%3===1?`rgba(190,120,255,${al})`:`rgba(255,200,120,${al*0.8})`;c.beginPath();c.arc(x,y,1.3,0,TAU);c.fill();c.globalAlpha=0.35;c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill();c.globalAlpha=1;}
    c.restore();
  }
  bakeGround(){
    const W=this.world,C=CONFIG.render.chunk,S=CONFIG.render.groundScale,SZ=C+2;
    const ops=W.groundOps.slice().sort((a,b)=>a.layer-b.layer||a.i-b.i);
    const shCv=makeCanvas(SZ*S,SZ*S),sc=shCv.getContext('2d');
    const casters=W.entities.filter(e=>e.castShadow!==Entity.prototype.castShadow&&e.shadowType!=='none');
    const aoCasters=W.entities.filter(e=>e.fp&&['building','container','ruinWall','kiosk','busStop','planter','booth'].includes(e.kind));
    for(let y0=0;y0<W.height;y0+=C)for(let x0=0;x0<W.width;x0+=C){
      const cv=makeCanvas(SZ*S,SZ*S),c=cv.getContext('2d',{alpha:false}),clip={x:x0-1,y:y0-1,w:SZ,h:SZ};
      c.setTransform(S,0,0,S,-(x0-1)*S,-(y0-1)*S);
      c.fillStyle=PAL.terrain;c.fillRect(clip.x,clip.y,SZ,SZ);
      for(const op of ops)if(overlap(op.b,clip))op.fn(c,clip);
      c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=5;for(const e of aoCasters)if(overlap(expand(e.fp,6),clip))c.strokeRect(e.fp.x-1.5,e.fp.y-1.5,e.fp.w+3,e.fp.h+3);
      const g=new RNG(x0*7+y0*13+1);
      c.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<2200;i++)c.fillRect(clip.x+g.next()*SZ,clip.y+g.next()*SZ,1,1);
      c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<1600;i++)c.fillRect(clip.x+g.next()*SZ,clip.y+g.next()*SZ,1,1);
      sc.setTransform(1,0,0,1,0,0);sc.clearRect(0,0,shCv.width,shCv.height);sc.setTransform(S,0,0,S,-(x0-1)*S,-(y0-1)*S);
      sc.fillStyle='#000';sc.strokeStyle='#000';const reach=expand(clip,260);
      for(const e of casters)if(inRect(reach,e.x,e.y))e.castShadow(sc);
      c.setTransform(1,0,0,1,0,0);c.globalAlpha=0.32;c.drawImage(shCv,0,0);c.globalAlpha=1;
      this.chunks.push({x:x0-1,y:y0-1,size:SZ,canvas:cv});
    }
  }
  render(g,alpha,t){
    const c=this.c,cam=g.camera,W=this.world,d=this.dpr,T=cam._t,v=cam.view();
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.shadowBlur=0;c.setLineDash([]); // estado limpo a cada quadro (14.1C: evita tela lavada e rastros se algum efeito vazar)
    c.fillStyle=g.cave&&g.cave.inside?'#070409':'#14121a';if(v.x<0||v.y<0||v.x+v.w>W.width||v.y+v.h>W.height||!this.chunks.length||g.cave&&g.cave.inside)c.fillRect(0,0,this.cv.width,this.cv.height); // dentro da cidade o chão cobre a tela inteira
    c.setTransform(T.s,0,0,T.s,T.tx,T.ty);
    c.imageSmoothingEnabled=true;
    this._T=T;this.scaleBegin(T.s);let nch=0;const inC=!!(g.cave&&g.cave.inside);for(const ch of this.chunks)if((!inC||ch.cave)&&ch.x<v.x+v.w&&ch.x+ch.size>v.x&&ch.y<v.y+v.h&&ch.y+ch.size>v.y){const K=this.scaled(ch.canvas,ch.size,ch.size,true);if(K){c.setTransform(1,0,0,1,0,0);c.drawImage(K,Math.round(ch.x*T.s+T.tx),Math.round(ch.y*T.s+T.ty));c.setTransform(T.s,0,0,T.s,T.tx,T.ty);}else c.drawImage(ch.canvas,ch.x,ch.y,ch.size,ch.size);nch++;}
    for(const fx of W.groundFx)if(overlap(fx.b,v))fx.draw(c,t);
    g.objects.drawGround(c,v);
    for(const a of W.dynamic)if(a===g.player||overlap(a.bounds,v))a.drawShadow(c,alpha);
    const vis=this.vis;vis.length=0;W.renderHash.query(expand(v,8),vis);
    for(const a of W.dynamic)if(a===g.player||overlap(a.bounds,v))vis.push(a);
    const lt=g.cave&&g.cave.luta;if(lt&&lt.rk>0)for(const f of lt.punhos)vis.push(f);
    vis.sort((a,b)=>a.sortY-b.sortY);
    const pl=g.player,pb=pl.boundsAt(alpha),pp=pl.pos(alpha),dt=g.frameDt;
    this._world=c;
    for(const e of vis){
      if(e.isStatic){
        if(e.occludes){const tgt=(pp.y<e.sortY&&overlap(pb,e.bounds))?0.4:1;e.fade=damp(e.fade,tgt,10,dt);}
        if(e.fade<0.99){c.globalAlpha=e.fade;e.draw(c,t);c.globalAlpha=1;}else e.draw(c,t);
      } else e.draw(c,t,alpha);
    }
    this._world=null;
    // destaque do objeto inspecionável
    const tg=g.inspectTarget;
    if(tg&&g.state==='playing'){const k=0.55+0.35*Math.sin(t*5);c.strokeStyle=`rgba(255,214,122,${k})`;c.lineWidth=1.4/cam.zoom*1.4;c.setLineDash([4,3]);
      if(tg.outline){tg.outline(c);c.setLineDash([]);}else{const cl=tg.collider;if(cl.type==='rect')c.strokeRect(cl.x-3,cl.y-3,cl.w+6,cl.h+6);else{c.beginPath();c.arc(cl.x,cl.y,cl.r+4,0,TAU);c.stroke();}c.setLineDash([]);}}
    g.objects.drawFragments(c,v);
    g.combat.drawWorld(c,v,cam);AbilityFx.draw(c,g,v,cam,t);
    if(g.npcs.debug)g.npcs.drawDebug(c,v,cam);
    const hv=g.selection.hover;if(hv&&hv!==tg){const r=g.selection.pickRect(hv);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1/cam.zoom;c.setLineDash([3/cam.zoom,3/cam.zoom]);c.strokeRect(r.x-1.5,r.y-1.5,r.w+3,r.h+3);c.setLineDash([]);}
    for(const a of W.atmos)if(overlap(a,v))this.drawAtmos(c,a,t);
    this.stats.entities=vis.length;this.stats.chunks=nch;
    c.setTransform(1,0,0,1,0,0);if(!(g.life&&g.life.drawSky(c,this,t))&&this.ambient)c.drawImage(this.ambientFull(),0,0);c.setTransform(1,0,0,1,0,0);
    // rótulo de inspeção em espaço de tela
    if(g.prompt&&g.state==='playing'&&!g.hud.inspectOpen&&!Platform.cel&&!(g.abilities&&g.abilities._abs&&(g.abilities._abs.pre||g.abilities._abs.bm))){const sp=cam.toScreen(pp.x,pp.y-46);c.setTransform(d,0,0,d,0,0);
      const txt=`F  ${g.prompt}`;c.font='600 12px "Segoe UI",system-ui,sans-serif';const w=c.measureText(txt).width+18;
      c.fillStyle='rgba(17,15,24,.85)';rrect(c,sp.x-w/2,sp.y-12,w,22,11);c.fill();c.strokeStyle='rgba(255,214,122,.6)';c.lineWidth=1;c.stroke();
      c.fillStyle='#ffd27a';c.textAlign='left';c.textBaseline='middle';c.fillText('F',sp.x-w/2+9,sp.y-0.5);c.fillStyle='#efedf5';c.fillText(txt.slice(1),sp.x-w/2+9+c.measureText('F').width,sp.y-0.5);
      if(g.promptHint){c.font='11px "Segoe UI",system-ui,sans-serif';c.fillStyle='rgba(239,237,245,.6)';c.textAlign='center';c.fillText(g.promptHint,sp.x,sp.y+18);}}
    c.setTransform(d,0,0,d,0,0);c.font='11px "Segoe UI",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(const n of g.npcs.list){const showB=n.bubble&&g.t<n.bubble.until,showD=g.npcs.debug;if(!showB&&!showD)continue;if(!overlap(n.bounds,v))continue;const sp=cam.toScreen(n.x,n.y-44);
      if(showB&&Math.hypot(n.x-pp.x,n.y-pp.y)<520){const w=Math.min(200,c.measureText(n.bubble.text).width+14);c.fillStyle='rgba(250,248,244,.94)';rrect(c,sp.x-w/2,sp.y-20,w,18,8);c.fill();c.beginPath();c.moveTo(sp.x-4,sp.y-2.5);c.lineTo(sp.x+4,sp.y-2.5);c.lineTo(sp.x,sp.y+3);c.fill();c.fillStyle='#24202c';c.fillText(n.bubble.text,sp.x,sp.y-11,190);}
      if(showD){const tx=`${(NPC_STATES[n.brain.stateName]||{}).label} · ${EMOTIONS[n.emotionKey]}`;c.fillStyle='rgba(17,15,24,.75)';const w=c.measureText(tx).width+10;rrect(c,sp.x-w/2,sp.y+(showB?-38:-14),w,14,6);c.fill();c.fillStyle='#ffd27a';c.fillText(tx,sp.x,sp.y+(showB?-31:-7));}}
    c.setTransform(d,0,0,d,0,0);g.combat.drawScreen(c,cam,v);
    if(hv&&g.state==='playing'&&hv!==tg){const ms=g.input.mouse;c.setTransform(d,0,0,d,0,0);c.font='11px "Segoe UI",system-ui,sans-serif';c.textAlign='left';c.textBaseline='middle';const tx=hv.enemy?`${hv.name} · ${hv.type.short} · ${Math.ceil(hv.combat.attrs.hp)} de vida`:hv.npc?`${hv.name} · ${hv.cat.label}`:hv.name+(OBJECT_STATES[hv.state]&&hv.state!=='intacto'?` · ${OBJECT_STATES[hv.state].label.toLowerCase()}`:''),w=c.measureText(tx).width+12;c.fillStyle='rgba(17,15,24,.7)';rrect(c,ms.x+14,ms.y+10,w,18,9);c.fill();c.fillStyle='#d8d5e2';c.fillText(tx,ms.x+20,ms.y+19.5);}
  }
}
