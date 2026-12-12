/* ---------- 9. CÂMERA ---------- */
/* Seguimento suave com antecipação (velocidade + mira), zoom progressivo com limites, adaptação à resolução
   e conversão exata tela ↔ mundo (a mesma transformação usada no desenho).
   API preparada para etapas futuras: tremor (addTrauma), aproximação/afastamento (pushZoom/popZoom),
   acompanhamento de alvos (setFocus), transições dimensionais (startTransition) e voo (setAltitude). */
class Camera{
  constructor(){
    const C=CONFIG.camera;this.x=0;this.y=0;this.rx=0;this.ry=0;this.userZoom=this.targetZoom=C.zoom;this.zoom=C.zoom;this.resScale=1;this.vw=1;this.vh=1;this.dpr=1;
    this.look={x:0,y:0};this.trauma=0;this.shake={x:0,y:0};this.zoomMods=new Map();this.focus=null;this.altitude=0;this.transition=null;this.t=0;this._t={s:1,tx:0,ty:0,dpr:1};
  }
  resize(w,h){this.vw=w;this.vh=h;this.resScale=clamp(Math.sqrt(h/800),0.8,1.45);this.zoom=this.userZoom*this.resScale;this.computeTransform();}
  addTrauma(a){this.trauma=clamp(this.trauma+a,0,1);}
  pushZoom(id,factor,dur=0){this.zoomMods.set(id,{factor,cur:1,dur,t:0,release:false});}
  popZoom(id){const m=this.zoomMods.get(id);if(m)m.release=true;}
  setFocus(target,weight=0.5){this.focus={target,weight};}
  clearFocus(){this.focus=null;}
  setAltitude(z){this.altitude=Math.max(0,z);}
  startTransition(kind,dur=1){this.transition={kind,t:0,dur};}
  addZoom(delta){if(!delta)return;const C=CONFIG.camera;this.targetZoom=clamp(this.targetZoom*Math.exp(-delta*C.zoomRate),C.zoomMin,C.zoomMax);}
  modsFactor(dt){let f=1;for(const[id,m]of this.zoomMods){m.t+=dt;if(m.dur&&m.t>m.dur)m.release=true;m.cur=damp(m.cur,m.release?1:m.factor,6,dt);if(m.release&&Math.abs(m.cur-1)<0.005){this.zoomMods.delete(id);continue;}f*=m.cur;}return f;}
  halfW(){return this.vw/(2*this.zoom);} halfH(){return this.vh/(2*this.zoom);}
  clampPoint(x,y,world){const hw=this.halfW(),hh=this.halfH();
    return{x:hw*2>=world.width?world.width/2:clamp(x,hw,world.width-hw),y:hh*2>=world.height?world.height/2:clamp(y,hh,world.height-hh)};}
  snap(x,y,world){const p=this.clampPoint(x,y,world);this.x=this.rx=p.x;this.y=this.ry=p.y;this.computeTransform();}
  update(dt,tg,world){
    const C=CONFIG.camera;this.t+=dt;
    this.userZoom=Math.exp(damp(Math.log(this.userZoom),Math.log(this.targetZoom),C.zoomSmooth,dt));
    this.zoom=this.userZoom*this.resScale*this.modsFactor(dt)/(1+this.altitude/400);
    const lx=clamp((tg.vx||0)*0.16+Math.cos(tg.facing||0)*10,-40,40),ly=clamp((tg.vy||0)*0.16+Math.sin(tg.facing||0)*8,-36,36);
    this.look.x=damp(this.look.x,lx,3.2,dt);this.look.y=damp(this.look.y,ly,3.2,dt);
    let tx=tg.x+this.look.x,ty=tg.y+this.look.y;
    if(this.focus&&this.focus.target){tx=lerp(tx,this.focus.target.x,this.focus.weight);ty=lerp(ty,this.focus.target.y,this.focus.weight);}
    const p=this.clampPoint(tx,ty,world);this.x=damp(this.x,p.x,C.follow,dt);this.y=damp(this.y,p.y,C.follow,dt);
    const q=this.clampPoint(this.x,this.y,world);this.x=q.x;this.y=q.y;
    this.trauma=Math.max(0,this.trauma-dt*1.4);const s=this.trauma*this.trauma*8;
    this.shake.x=s*(Math.sin(this.t*47.3)+0.5*Math.sin(this.t*31.7));this.shake.y=s*(Math.sin(this.t*39.1+1)+0.5*Math.sin(this.t*23.3));
    if(this.transition){this.transition.t+=dt;if(this.transition.t>=this.transition.dur)this.transition=null;}
    this.rx=this.x+this.shake.x;this.ry=this.y+this.shake.y;this.computeTransform();
  }
  computeTransform(){const d=this.dpr||1,s=this.zoom*d;this._t={s,tx:Math.round((this.vw/2-this.rx*this.zoom)*d),ty:Math.round((this.vh/2-this.ry*this.zoom)*d),dpr:d};}
  view(){const t=this._t;return{x:-t.tx/t.s,y:-t.ty/t.s,w:this.vw*t.dpr/t.s,h:this.vh*t.dpr/t.s};}
  toWorld(sx,sy){const t=this._t;return{x:(sx*t.dpr-t.tx)/t.s,y:(sy*t.dpr-t.ty)/t.s};}
  toScreen(wx,wy){const t=this._t;return{x:(wx*t.s+t.tx)/t.dpr,y:(wy*t.s+t.ty)/t.dpr};}
}
