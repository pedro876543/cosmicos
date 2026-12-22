/* ---------- 3. ESPAÇO E COLISÃO ---------- */
class SpatialHash{
  constructor(cell,tag){this.cell=cell;this.cells=new Map();this.tag=tag;this.stamp=0;}
  _keys(b,fn){const c=this.cell,x0=Math.floor(b.x/c),y0=Math.floor(b.y/c),x1=Math.floor((b.x+b.w)/c),y1=Math.floor((b.y+b.h)/c);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)fn((x+64)*4096+(y+64));}
  insert(o,b){o[this.tag]=0;this._keys(b,k=>{let a=this.cells.get(k);if(!a)this.cells.set(k,a=[]);a.push(o);});}
  remove(o,b){this._keys(b,k=>{const a=this.cells.get(k);if(a){const i=a.indexOf(o);if(i>=0)a.splice(i,1);}});}
  query(b,out){return this.queryXY(b.x,b.y,b.x+b.w,b.y+b.h,out);}
  // consulta direta por limites (caminho quente: chamada várias vezes por personagem a cada passo)
  queryXY(ax,ay,bx,by,out){const s=++this.stamp,t=this.tag,c=this.cell,x0=Math.floor(ax/c),y0=Math.floor(ay/c),x1=Math.floor(bx/c),y1=Math.floor(by/c);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const a=this.cells.get((x+64)*4096+(y+64));if(a)for(let i=0;i<a.length;i++){const o=a[i];if(o[t]!==s){o[t]=s;out.push(o);}}}return out;}
}
function colAABB(c){return c.type==='rect'?{x:c.x,y:c.y,w:c.w,h:c.h}:{x:c.x-c.r,y:c.y-c.r,w:c.r*2,h:c.r*2};}
function distToCollider(c,x,y){
  if(c.type==='obb'){const a=c.angle||0,cs=Math.cos(a),sn=Math.sin(a),dx=x-c.x,dy=y-c.y,lx=dx*cs+dy*sn,ly=-dx*sn+dy*cs;return Math.hypot(Math.max(Math.abs(lx)-c.hw,0),Math.max(Math.abs(ly)-c.hd,0));}
  if(c.type==='rect'){const dx=Math.max(c.x-x,0,x-(c.x+c.w)),dy=Math.max(c.y-y,0,y-(c.y+c.h));return Math.hypot(dx,dy);}
  return Math.max(0,Math.hypot(x-c.x,y-c.y)-c.r);
}
// Empurra um círculo (a.x,a.y,a.radius) para fora do colisor; devolve a normal ou null
function pushCircle(a,c){
  const r=a.radius;
  if(c.type==='circle'){const dx=a.x-c.x,dy=a.y-c.y,d=Math.hypot(dx,dy),m=r+c.r;if(d>=m)return null;const nx=d>1e-6?dx/d:0,ny=d>1e-6?dy/d:1;a.x=c.x+nx*m;a.y=c.y+ny*m;return[nx,ny];}
  const qx=clamp(a.x,c.x,c.x+c.w),qy=clamp(a.y,c.y,c.y+c.h),dx=a.x-qx,dy=a.y-qy,d2=dx*dx+dy*dy;
  if(d2>=r*r)return null;
  if(d2>1e-9){const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;a.x=qx+nx*r;a.y=qy+ny*r;return[nx,ny];}
  const l=a.x-c.x,rt=c.x+c.w-a.x,t=a.y-c.y,b=c.y+c.h-a.y,m=Math.min(l,rt,t,b);
  if(m===l){a.x=c.x-r;return[-1,0];}if(m===rt){a.x=c.x+c.w+r;return[1,0];}if(m===t){a.y=c.y-r;return[0,-1];}a.y=c.y+c.h+r;return[0,1];
}
