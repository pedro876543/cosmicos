/* ---------- 1. UTILITÁRIOS ---------- */
const fract=x=>x-Math.floor(x);
// Rede de segurança do desenho: um raio negativo em arc/ellipse não pode travar o jogo; o primeiro caso é registrado no console para diagnóstico
{const P=CanvasRenderingContext2D.prototype,A=P.arc,El=P.ellipse;let warned=false;const w=(r)=>{if(!warned){warned=true;console.warn('Raio negativo corrigido no desenho:',r,new Error().stack);}};
  P.arc=function(x,y,r,a0,a1,ccw){if(r<0){w(r);r=0;}return A.call(this,x,y,r,a0,a1,ccw);};P.ellipse=function(x,y,rx,ry,rot,a0,a1,ccw){if(rx<0||ry<0){w(Math.min(rx,ry));rx=Math.max(0,rx);ry=Math.max(0,ry);}return El.call(this,x,y,rx,ry,rot,a0,a1,ccw);};} // parte fracionária sempre entre 0 e 1 (evita raios negativos com tempo negativo)
const TAU = Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const inRect=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const expand=(r,m)=>({x:r.x-m,y:r.y-m,w:r.w+2*m,h:r.h+2*m});
class RNG{
  constructor(s){this.s=(s>>>0)||1;}
  next(){let t=this.s=(this.s+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
  range(a,b){return a+(b-a)*this.next();}
  int(a,b){return Math.floor(this.range(a,b+1));}
  pick(a){return a[Math.floor(this.next()*a.length)];}
  chance(p){return this.next()<p;}
}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function hexRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255];}
function shade(hex,t){const[r,g,b]=hexRgb(hex),f=t<0?0:255,k=Math.abs(t);return`rgb(${Math.round(r+(f-r)*k)},${Math.round(g+(f-g)*k)},${Math.round(b+(f-b)*k)})`;}
function rgba(hex,a){const[r,g,b]=hexRgb(hex);return`rgba(${r},${g},${b},${a})`;}
function rrect(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function ell(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);}
class EventBus{constructor(){this.h={};}on(e,f){(this.h[e]||(this.h[e]=[])).push(f);}emit(e,d){const a=this.h[e];if(a)for(const f of a)f(d);}}
