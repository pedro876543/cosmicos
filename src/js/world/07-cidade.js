/* ---------- 7. MUNDO E GERADOR DA CIDADE ---------- */
class World{
  constructor(w,h){
    this.width=w;this.height=h;this.roads=[];this.intersections=[];this.blocks=[];this.groundOps=[];
    this.entities=[];this.byId=new Map();this.dynamic=[];this.regions=[];this.clear=[];this.groundFx=[];this.atmos=[];
    this.renderHash=new SpatialHash(CONFIG.render.cell,'_qr');this.colHash=new SpatialHash(CONFIG.render.cell,'_qc');
    this.stats={collisionChecks:0};this._tmp=[];this._tmpB=[];this.inspectables=[];this.physics=null;this.spawns=[];this.gates=[];this.devices={};
  }
  ground(layer,b,fn){this.groundOps.push({layer,b,fn,i:this.groundOps.length});}
  add(e){this.entities.push(e);this.byId.set(e.id,e);this.renderHash.insert(e,e.bounds);if(e.collider)this.colHash.insert(e,colAABB(e.collider));return e;}
  addDynamic(e){this.dynamic.push(e);return e;}
  regionAt(x,y){for(const r of this.regions)if(inRect(r,x,y))return r;return null;}
  isFree(rect,margin=0){
    const q=this.colHash.query(expand(rect,margin+1),[]);const r2=expand(rect,margin);
    for(const o of q)if(overlap(r2,colAABB(o.collider)))return false;
    for(const c of this.clear)if(overlap(r2,c))return false;
    return true;
  }
  blocked(x,y,r,z=0){const q=this._tmpB;q.length=0;this.colHash.queryXY(x-r,y-r,x+r,y+r,q);for(const o of q){if((o.collider.top||999)<=z)continue;if(distToCollider(o.collider,x,y)<r)return true;}return false;}
  collideCircle(a){
    const r=a.radius,q=this._tmp;q.length=0;this.colHash.queryXY(a.x-r-2,a.y-r-2,a.x+r+2,a.y+r+2,q);
    this.stats.collisionChecks+=q.length;const normals=[];
    const z=a.z||0;for(let it=0;it<4;it++){let hit=false;for(const o of q){if((o.collider.top||999)<=z)continue;const n=pushCircle(a,o.collider);if(n){hit=true;normals.push(n);}}if(!hit)break;}
    return normals;
  }
  nearestInspectable(x,y,range,fx,fy){
    const q=this.colHash.query({x:x-range-60,y:y-range-60,w:range*2+120,h:range*2+120},[]);
    let best=null,bs=1e9;
    for(const b of this.inspectables)if(Math.abs(b.x-x)<range+60&&Math.abs(b.y-y)<range+60)q.push(b);
    for(const o of q){if(!o.inspect||!o.collider||o.carried||o._removed)continue;const d=distToCollider(o.collider,x,y);if(d>range+(o.action?8:0))continue;
      const dx=o.x-x,dy=o.y-y,l=Math.hypot(dx,dy)||1,s=d-((dx/l)*fx+(dy/l)*fy)*6-(o.action?12:o.pickable?6:0);if(s<bs){bs=s;best=o;}}
    return best;
  }
  findFree(x,y,r){
    for(let rad=0;rad<240;rad+=6)for(let a=0;a<TAU;a+=Math.PI/8){const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;if(!this.blocked(px,py,r+1))return{x:px,y:py};if(rad===0)break;}
    return{x,y};
  }
}

const SW=26; // largura da calçada
const ROADS=[
  {id:'avCentral',name:'Avenida Central',short:'Av. Central',x:0,y:974,w:2400,h:132,kind:'avenue',dir:'h'},
  {id:'rAcacias',name:'Rua das Acácias',short:'R. das Acácias',x:0,y:374,w:2400,h:92,kind:'street',dir:'h'},
  {id:'rIpes',name:'Rua dos Ipês',short:'R. dos Ipês',x:0,y:1634,w:2400,h:92,kind:'street',dir:'h'},
  {id:'avNS',name:'Avenida Norte-Sul',short:'Av. Norte-Sul',x:1134,y:0,w:132,h:2200,kind:'avenue',dir:'v'},
  {id:'rMercado',name:'Rua do Mercado',short:'R. do Mercado',x:414,y:0,w:92,h:2200,kind:'street',dir:'v'},
  {id:'rEstacao',name:'Rua da Estação',short:'R. da Estação',x:1874,y:0,w:92,h:2200,kind:'street',dir:'v'},
];
const COLS=[[0,414],[506,1134],[1266,1874],[1966,2400]];
const ROWS=[[0,374],[466,974],[1106,1634],[1726,2200]];
const BLOCK_PLAN=[
  [{t:'houses',n:'Bairro Residencial'},{t:'shopsLot',n:'Centro Comercial'},{t:'downtown',n:'Centro Comercial'},{t:'park',n:'Parque Arborizado'}],
  [{t:'aptHouses',n:'Bairro Residencial'},{t:'plaza',n:'Praça Central'},{t:'shopsLot',n:'Centro Comercial'},{t:'parkPond',n:'Parque Arborizado'}],
  [{t:'market',n:'Mercado Municipal'},{t:'towers',n:'Centro Financeiro'},{t:'industrial',n:'Área Industrial'},{t:'abandoned',n:'Região Abandonada'}],
  [{t:'houses',n:'Bairro Residencial'},{t:'parking',n:'Estacionamento Municipal'},{t:'factory',n:'Área Industrial'},{t:'magicRuins',n:'Ruínas Antigas'}],
];

class CityGenerator{
  constructor(world,seed){this.w=world;this.rng=new RNG(seed);this.seedN=seed*7919;this.houseNo=10;}
  seed(){return(this.seedN=(this.seedN+104729)>>>0);}
  build(){
    this.layout();this.paintRoads();this.medians();
    for(const b of this.w.blocks)this[b.plan.t](b);
    this.intersectionFurniture();this.streetFurniture();this.curbParking();this.scatterObjects();this.makeRegions();
    return this.w;
  }
  /* --- traçado --- */
  layout(){
    const W=this.w;W.roads=ROADS.map(r=>({...r}));
    for(const h of W.roads.filter(r=>r.dir==='h'))for(const v of W.roads.filter(r=>r.dir==='v'))
      W.intersections.push({x:v.x,y:h.y,w:v.w,h:h.h,hr:h,vr:v,name:`Cruzamento ${h.short} × ${v.short}`});
    ROWS.forEach(([y0,y1],ri)=>COLS.forEach(([x0,x1],ci)=>{
      const b={x:x0,y:y0,w:x1-x0,h:y1-y0,row:ri,col:ci,plan:BLOCK_PLAN[ri][ci]};
      b.sides={n:y0>0,s:y1<W.height,w:x0>0,e:x1<W.width};
      const E=CONFIG.world.edge,l=b.sides.w?SW:E,t=b.sides.n?SW:E,rr=b.sides.e?SW:E,bb=b.sides.s?SW:E;
      b.inner={x:x0+l,y:y0+t,w:b.w-l-rr,h:b.h-t-bb};
      W.blocks.push(b);this.paintBlock(b);
    }));
  }
  paintBlock(b){
    const style=['shopsLot','downtown','towers','market'].includes(b.plan.t)?'slab':'grid',tile=style==='slab'?14:12;
    const col=b.plan.t==='magicRuins'||b.plan.t==='abandoned'?'#938d82':PAL.sidewalk;
    this.w.ground(1,b,c=>{
      c.fillStyle=col;c.fillRect(b.x,b.y,b.w,b.h);
      c.fillStyle='rgba(60,55,48,.17)';
      if(style==='grid'){for(let x=b.x;x<b.x+b.w;x+=tile)c.fillRect(x,b.y,1,b.h);for(let y=b.y;y<b.y+b.h;y+=tile)c.fillRect(b.x,y,b.w,1);}
      else{for(let y=b.y,r=0;y<b.y+b.h;y+=tile,r++){c.fillRect(b.x,y,b.w,1);for(let x=b.x+(r%2)*tile;x<b.x+b.w;x+=tile*2)c.fillRect(x,y,1,tile);}}
      const s=b.sides;c.fillStyle=PAL.curb;const k=3.5;
      if(s.n)c.fillRect(b.x,b.y,b.w,k);if(s.s)c.fillRect(b.x,b.y+b.h-k,b.w,k);if(s.w)c.fillRect(b.x,b.y,k,b.h);if(s.e)c.fillRect(b.x+b.w-k,b.y,k,b.h);
      c.fillStyle='rgba(255,255,255,.25)';if(s.n)c.fillRect(b.x,b.y,b.w,1);if(s.w)c.fillRect(b.x,b.y,1,b.h);
      c.fillStyle='rgba(0,0,0,.3)';if(s.n)c.fillRect(b.x,b.y-1.5,b.w,1.5);if(s.s)c.fillRect(b.x,b.y+b.h,b.w,2);if(s.w)c.fillRect(b.x-1.5,b.y,1.5,b.h);if(s.e)c.fillRect(b.x+b.w,b.y,2,b.h);
      const e=CONFIG.world.edge;c.fillStyle='#4d4842';
      if(!s.n)c.fillRect(b.x,b.y,b.w,e);if(!s.s)c.fillRect(b.x,b.y+b.h-e,b.w,e);if(!s.w)c.fillRect(b.x,b.y,e,b.h);if(!s.e)c.fillRect(b.x+b.w-e,b.y,e,b.h);
      c.fillStyle='rgba(255,255,255,.12)';if(!s.n)c.fillRect(b.x,b.y+e-1.5,b.w,1.5);if(!s.w)c.fillRect(b.x+e-1.5,b.y,1.5,b.h);
    });
  }
  paintRoads(){
    const W=this.w;
    for(const r of W.roads){const sd=this.seed();
      W.ground(3,r,c=>{Ground.asphalt(c,r,sd);c.fillStyle='rgba(0,0,0,.22)';if(r.dir==='h'){c.fillRect(r.x,r.y,r.w,4);c.fillRect(r.x,r.y+r.h-4,r.w,4);}else{c.fillRect(r.x,r.y,4,r.h);c.fillRect(r.x+r.w-4,r.y,4,r.h);}
        const g=new RNG(sd+3),len=r.dir==='h'?r.w:r.h;
        for(let t=60;t<len;t+=g.range(150,260)){const x=r.dir==='h'?t:r.x+r.w/2+g.range(-30,30),y=r.dir==='h'?r.y+r.h/2+g.range(-30,30):t;c.fillStyle='#2a2b2f';c.beginPath();c.arc(x,y,6,0,TAU);c.fill();c.strokeStyle='#55575c';c.lineWidth=1;c.beginPath();c.arc(x,y,5,0,TAU);c.stroke();c.fillStyle='#4a4c51';for(let k=-3;k<=3;k+=2)c.fillRect(x+k-0.4,y-3.6,0.8,7.2);}
        for(let t=40;t<len;t+=120){for(const side of[0,1]){const x=r.dir==='h'?t:(side?r.x+r.w-7:r.x+3),y=r.dir==='h'?(side?r.y+r.h-7:r.y+3):t;c.fillStyle='#1b1c1f';c.fillRect(x,y,r.dir==='h'?14:4,r.dir==='h'?4:14);c.fillStyle='#55575c';if(r.dir==='h')for(let k=1;k<14;k+=2.5)c.fillRect(x+k,y,0.8,4);else for(let k=1;k<14;k+=2.5)c.fillRect(x,y+k,4,0.8);}}
      });
      const ints=W.intersections.filter(i=>r.dir==='h'?i.hr===r:i.vr===r).map(i=>r.dir==='h'?[i.x,i.x+i.w]:[i.y,i.y+i.h]).sort((a,b)=>a[0]-b[0]);
      const len=r.dir==='h'?W.width:W.height,segs=[];let s=0;
      for(const[a,b]of ints){if(a>s)segs.push([s,a]);s=b;}if(s<len)segs.push([s,len]);
      r.segs=segs;const T=36;
      W.ground(5,r,c=>{
        for(let[a,b]of segs){const a0=a,b0=b;if(a>0)a+=T;if(b<len)b-=T;if(b<=a)continue;
          const dash=(off,dl,gap,col)=>{c.fillStyle=col;for(let p=a;p<b;p+=dl+gap){const l=Math.min(dl,b-p);if(r.dir==='h')c.fillRect(p,off,l,2);else c.fillRect(off,p,2,l);}};
          const cc=r.dir==='h'?r.y+r.h/2:r.x+r.w/2,o0=r.dir==='h'?r.y:r.x;
          if(r.kind==='avenue'){dash(o0+30,24,18,PAL.mark);dash(o0+r.w*0+(r.dir==='h'?r.h:r.w)-32,24,18,PAL.mark);
            c.fillStyle=PAL.mark;const arrow=(p,dirSign,lane)=>{const L=14;c.beginPath();if(r.dir==='h'){const y=lane;c.moveTo(p,y-1.2);c.lineTo(p+dirSign*L*0.6,y-1.2);c.lineTo(p+dirSign*L*0.6,y-4);c.lineTo(p+dirSign*L,y);c.lineTo(p+dirSign*L*0.6,y+4);c.lineTo(p+dirSign*L*0.6,y+1.2);c.lineTo(p,y+1.2);}
              else{const x=lane;c.moveTo(x-1.2,p);c.lineTo(x-1.2,p+dirSign*L*0.6);c.lineTo(x-4,p+dirSign*L*0.6);c.lineTo(x,p+dirSign*L);c.lineTo(x+4,p+dirSign*L*0.6);c.lineTo(x+1.2,p+dirSign*L*0.6);c.lineTo(x+1.2,p);}c.closePath();c.fill();};
            const W2=r.dir==='h'?r.h:r.w;
            const rh=r.dir==='h';// mão direita: leste/sul usam o lado sul (h) ou oeste (v)
            if(b0<len){arrow(b-34,1,rh?o0+W2-16:o0+16);arrow(b-34,1,rh?o0+W2-46:o0+46);}
            if(a0>0){arrow(a+34,-1,rh?o0+16:o0+W2-16);arrow(a+34,-1,rh?o0+46:o0+W2-46);}
          }
          else{dash(cc-1,18,14,PAL.yellow);c.fillStyle='rgba(240,236,226,.55)';for(let p=a;p<b;p+=46){if(r.dir==='h'){c.fillRect(p,o0+22,1.2,4);c.fillRect(p,o0+r.h-26,1.2,4);}else{c.fillRect(o0+22,p,4,1.2);c.fillRect(o0+r.w-26,p,4,1.2);}}}
        }
      });
    }
    for(const I of W.intersections){const{hr,vr}=I;
      W.ground(5,expand(I,40),c=>{
        c.fillStyle=PAL.mark;
        const legs=[];
        if(I.y>vr.y){for(let x=I.x+8;x<=I.x+I.w-13;x+=10)c.fillRect(x,I.y-22,5,16);c.fillRect(I.x+5,I.y-30,I.w/2-6,2.5);legs.push(['n']);}
        if(I.y+I.h<vr.y+vr.h){for(let x=I.x+8;x<=I.x+I.w-13;x+=10)c.fillRect(x,I.y+I.h+6,5,16);c.fillRect(I.x+I.w/2+1,I.y+I.h+28,I.w/2-6,2.5);}
        if(I.x>hr.x){for(let y=I.y+8;y<=I.y+I.h-13;y+=10)c.fillRect(I.x-22,y,16,5);c.fillRect(I.x-30,I.y+I.h/2+1,2.5,I.h/2-6);}
        if(I.x+I.w<hr.x+hr.w){for(let y=I.y+8;y<=I.y+I.h-13;y+=10)c.fillRect(I.x+I.w+6,y,16,5);c.fillRect(I.x+I.w+28,I.y+5,2.5,I.h/2-6);}
        // rampas e piso tátil nas esquinas
        const ramp=(x,y,w,h)=>{c.fillStyle='#bdb7ac';c.fillRect(x,y,w,h);c.fillStyle='#e0b23a';const dw=w>h;for(let i=1;i<(dw?w:h)-1;i+=2.4)for(let j=1;j<(dw?h:w)-1;j+=2.4)c.fillRect(dw?x+i:x+j,dw?y+j:y+i,1.1,1.1);c.fillStyle=PAL.mark;};
        ramp(I.x+6,I.y-SW+0.5,I.w-12,6);ramp(I.x+6,I.y+I.h+SW-6.5,I.w-12,6);ramp(I.x-SW+0.5,I.y+6,6,I.h-12);ramp(I.x+I.w+SW-6.5,I.y+6,6,I.h-12);
        c.fillStyle='rgba(0,0,0,.18)';c.fillRect(I.x+6,I.y-1,I.w-12,1);c.fillRect(I.x+6,I.y+I.h,I.w-12,1);
      });
    }
  }
  medians(){
    const W=this.w;
    for(const r of W.roads){if(r.kind!=='avenue')continue;const len=r.dir==='h'?W.width:W.height;
      for(let[a,b]of r.segs){if(a>0)a+=44;if(b<len)b-=44;if(b-a<40)continue;
        const m=r.dir==='h'?{x:a,y:r.y+r.h/2-6,w:b-a,h:12}:{x:r.x+r.w/2-6,y:a,w:12,h:b-a},sd=this.seed();
        W.ground(6,m,(c,clip)=>{c.fillStyle='#d0cabe';c.fillRect(m.x,m.y,m.w,m.h);const gr={x:m.x+2,y:m.y+2,w:m.w-4,h:m.h-4};Ground.grass(c,gr,sd,clip,'#557f40',false);c.fillStyle='rgba(0,0,0,.3)';if(r.dir==='h')c.fillRect(m.x,m.y+m.h,m.w,1.5);else c.fillRect(m.x+m.w,m.y,1.5,m.h);});
        for(let t=a+30;t<b-20;t+=90){const x=r.dir==='h'?t:r.x+r.w/2,y=r.dir==='h'?r.y+r.h/2+2:t;this.tree(x,y,{r:this.rng.range(11,14),trunk:2.5,type:this.rng.pick(TREE_TYPES)});}
      }
    }
  }
  /* --- pintura de zonas --- */
  grass(r,base){const s=this.seed();this.w.ground(2,r,(c,clip)=>Ground.grass(c,r,s,clip,base));}
  paving(r,tile=16,color,layer=2,style='grid'){const s=this.seed();this.w.ground(layer,r,c=>Ground.paving(c,r,s,tile,color,style));}
  dirt(r,base,layer=2){const s=this.seed();this.w.ground(layer,r,c=>Ground.dirt(c,r,s,base));}
  concrete(r,layer=2){const s=this.seed();this.w.ground(layer,r,c=>Ground.concrete(c,r,s));}
  walkway(x,y0,y1,w=12){const r={x:Math.round(x-w/2),y:y0,w,h:y1-y0};this.paving(r,6,'#c6bca9',6);this.w.clear.push(r);}
  trail(pts,width=26,col='#c9b88f'){
    const W=this.w,sd=this.seed(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),b={x:Math.min(...xs)-width,y:Math.min(...ys)-width,w:Math.max(...xs)-Math.min(...xs)+width*2,h:Math.max(...ys)-Math.min(...ys)+width*2};
    const path=c=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;c.quadraticCurveTo(pts[i][0],pts[i][1],mx,my);}c.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);};
    W.ground(4,b,c=>{c.lineCap='round';c.lineJoin='round';path(c);c.strokeStyle='rgba(60,50,30,.35)';c.lineWidth=width+3;c.stroke();path(c);c.strokeStyle=col;c.lineWidth=width;c.stroke();
      const g=new RNG(sd);c.save();path(c);c.lineWidth=width-2;c.strokeStyle='rgba(0,0,0,0)';c.stroke();c.restore();
      for(let i=1;i<pts.length;i++){const[x0,y0]=pts[i-1],[x1,y1]=pts[i],l=Math.hypot(x1-x0,y1-y0);for(let t=0;t<l;t+=3){const x=lerp(x0,x1,t/l)+g.range(-width*0.4,width*0.4),y=lerp(y0,y1,t/l)+g.range(-width*0.4,width*0.4);c.fillStyle=g.chance(.5)?'rgba(90,75,50,.35)':'rgba(255,245,220,.25)';c.fillRect(x,y,1.6,1.6);}}});
    for(let i=1;i<pts.length;i++){const[x0,y0]=pts[i-1],[x1,y1]=pts[i],l=Math.hypot(x1-x0,y1-y0);for(let t=0;t<=l;t+=10)W.clear.push({x:lerp(x0,x1,t/l)-width/2-4,y:lerp(y0,y1,t/l)-width/2-4,w:width+8,h:width+8});}
  }
  /* --- construções --- */
  building(o){
    const r=this.rng,b=Object.assign({},o);b.seed=this.seed();const P=PALETTES[o.style]||PALETTES.apartment;
    const area=(o.w*o.d)/196;
    if(o.style==='house'){const wall=r.pick(P.walls),roof=r.pick(P.roofs);b.pal={wall,wallHex:wall,roof,roofHex:roof,door:r.pick(P.doors),trim:r.pick(P.trims),curtain:r.pick(P.curtains),glass:'#56708a'};
      b.floors=o.h>52?2:1;b.name=b.floors>1?'Sobrado':'Casa';b.number=(this.houseNo+=r.int(2,12));b.material='alvenaria';b.mass=area*b.floors*1100;
      b.roofType=r.pick(['gable','gable','hip','hip','flat']);b.siding=r.chance(.3);b.shutters=r.chance(.5);b.flowerBox=r.chance(.45);b.porch=r.chance(.5);b.skylight=b.roofType!=='flat'&&r.chance(.25);
      b.garage=o.w>=86&&r.chance(.6)?{x:r.chance(.5)?6:o.w-34,w:28}:null;
      const gx=b.garage?b.garage.x+14:-99;let dr=o.w*r.pick([0.5,0.4,0.6]);if(b.garage&&Math.abs(dr-gx)<30)dr=gx<o.w/2?o.w-22:22;b.doorX=Math.round(o.x+dr);
      const ws=[o.w*0.2,o.w*0.8,o.w*0.5].filter(x=>Math.abs(x-dr)>18&&!(b.garage&&x>b.garage.x-10&&x<b.garage.x+b.garage.w+10));b.lowerWin=ws.slice(0,2);b.upperWin=[o.w*0.25,o.w*0.75].concat(o.w>90?[o.w*0.5]:[]);
      b.chimney=b.roofType!=='flat'&&r.chance(.55)?r.range(8,o.w-20):null;
      b.inspect={k:'Construção · Residencial',t:`${b.name} nº ${b.number}`,d:`Residência de ${b.floors} pavimento${b.floors>1?'s':''}${b.garage?' com garagem':''}. Portas trancadas.`};}
    else if(o.style==='apartment'){const wall=r.pick(P.walls),roof=r.pick(P.roofs);b.pal={wall,wallHex:wall,roof,roofHex:roof,glass:r.pick(P.glass),accent:r.pick(P.accents)};
      b.variant=r.int(0,3);b.roofVar=r.int(0,3);b.floors=Math.max(1,Math.floor((o.h-34)/26))+1;b.name=o.name||'Edifício '+r.pick(APT_NAMES);b.material='concreto';b.mass=area*b.floors*1000;
      b.inspect={k:o.derelict?'Construção · Abandonada':'Construção · Residencial',t:b.name,d:o.derelict?'Prédio desocupado há anos. Janelas quebradas e estrutura comprometida.':`Prédio de apartamentos com ${b.floors} andares. Portaria fechada.`};}
    else if(o.style==='commercial'){const wall=r.pick(P.walls),roof=r.pick(P.roofs);b.pal={wall,wallHex:wall,roof,roofHex:roof,awning:r.pick(P.awnings),sign:r.pick(P.signs),glass:r.pick(P.glass)};
      b.variant=r.int(0,2);b.roofVar=r.pick([0,0,1,3]);b.billboard=r.chance(.18)?r.pick(['#c0392b','#2c5aa0','#7a3e9d','#2e7d6b']):null;
      b.name=o.name||r.pick(SHOP_NAMES);b.floors=Math.max(0,Math.floor((o.h-44)/24))+1;b.material='alvenaria';b.mass=area*b.floors*1000;
      b.inspect={k:o.derelict?'Construção · Abandonada':'Construção · Comercial',t:o.derelict?'Loja fechada':b.name,d:o.derelict?'Comércio fechado com portas de aço enferrujadas.':`Loja no térreo${b.floors>1?` e ${b.floors-1} andar${b.floors>2?'es':''} de salas comerciais`:''}.`};}
    else if(o.style==='tower'){const gl=r.pick(P.glass),wall=r.pick(P.walls),roof=r.pick(P.roofs);b.pal={glass:gl,glassHex:gl,wall,wallHex:wall,roof,roofHex:roof};b.variant=r.int(0,2);b.roofVar=r.pick([0,3]);
      b.floors=Math.floor((o.h-30)/12)+1;b.name=o.name||'Torre';b.material='vidro';b.mass=area*b.floors*900;
      b.inspect={k:'Construção · Corporativo',t:b.name,d:`Torre de escritórios com ${b.floors} andares e fachada de vidro.`};}
    else if(o.style==='market'){b.pal={wall:'#a8553d',roof:'#7c8b95',roofHex:'#7c8b95'};b.name='Mercado Municipal';b.floors=1;b.material='alvenaria';b.mass=area*1500;
      b.inspect={k:'Construção · Comercial',t:'Mercado Municipal',d:'Mercado coberto com bancas de hortifrúti. Fechado no momento.'};}
    else if(o.style==='warehouse'){const wall=r.pick(P.walls);b.pal={wall,wallHex:wall,roof:r.pick(P.roofs),roofHex:r.pick(P.roofs),accent:r.pick(P.accents),sign:'#22313f'};b.name=o.name||r.pick(IND_NAMES);b.doors=o.doors||Math.max(1,Math.floor(o.w/70));b.floors=1;b.material='metal';b.mass=area*700;
      b.inspect={k:o.derelict?'Construção · Abandonada':'Construção · Industrial',t:o.derelict?'Galpão abandonado':'Galpão '+b.name,d:o.derelict?'Galpão com o telhado desabado em vários pontos.':'Armazém com docas de carga e portões de enrolar.'};}
    else if(o.style==='factory'){b.pal={wall:'#9a5a44',roof:'#8b7f72',roofHex:'#8b7f72'};b.name=o.name||'Fábrica';b.floors=2;b.material='alvenaria';b.mass=area*1600;
      b.inspect={k:'Construção · Industrial',t:b.name,d:'Fábrica com telhado em shed e janelas de aço. Máquinas paradas no momento.'};}
    else if(o.style==='garage'){b.pal={wall:'#b8b2a6',roof:'#5a5c61',roofHex:'#5a5c61'};b.name='Edifício-garagem';b.floors=Math.floor(o.h/24)+1;b.material='concreto';b.mass=area*b.floors*1300;
      b.inspect={k:'Construção · Estacionamento',t:'Edifício-garagem municipal',d:`Estacionamento vertical com ${b.floors} níveis e terraço.`};}
    if(o.derelict){b.resMul=0.45;b.material=b.style==='warehouse'?'ferrugem':'entulho';}
    return this.w.add(new Building(b));
  }
  row(b,o){
    const r=this.rng,out=[];let x=o.x0+r.range(0,o.gap[0]*0.4);
    while(x<o.x1-o.w[0]*0.8){
      let w=Math.round(r.range(o.w[0],o.w[1]));if(x+w>o.x1){w=Math.round(o.x1-x);if(w<o.w[0]*0.8)break;}
      const d=Math.round(r.range(o.d[0],o.d[1]));let h=Math.round(r.range(o.h[0],o.h[1]));
      const y=Math.round(o.yBottom!=null?o.yBottom-d:o.yTop);
      if(o.maxRoofTop!=null)h=Math.min(h,y-o.maxRoofTop);if(y-h<4)h=y-4;
      out.push(this.building({x:Math.round(x),y,w,d,h,style:o.style,derelict:o.derelict}));
      x+=w+r.range(o.gap[0],o.gap[1]);
    }
    return out;
  }
  /* --- objetos --- */
  obj(o){return this.w.add(new WorldObject(o));}
  tree(x,y,opts={}){
    const r=this.rng,type=opts.type||r.pick(TREE_TYPES),rad=Math.round(opts.r||r.range(14,22)),variant=r.int(0,2),trunk=type.big?16:12;
    const H=rad*2+8+trunk,key=`tree:${type.name}:${rad}:${variant}`;
    const spr=cached(key,()=>makeSprite(rad*2+8,H,c=>Art.tree(c,{r:rad,H,seed:rad*97+variant*13+type.name.length,...type})));
    const mass=type.kind==='dead'?300:Math.round(rad*rad*3.2);
    return this.obj({kind:'tree',x,y,r:opts.trunk||(type.big?5:3.5),h:rad+trunk,shadow:type.kind==='dead'?'pole':'tree',shadowR:2,canopy:{r:rad*0.95,y:rad+trunk},occludes:true,sprite:spr,sx:x-spr.w/2,sy:y-(H-2),
      name:type.name,material:'vegetacao',mass,mobility:'ancorado',inspect:{k:'Vegetação',t:type.name,d:opts.desc||(type.kind==='dead'?'Árvore morta, de galhos secos e retorcidos.':type.big?'Árvore muito antiga, coberta de musgo e trepadeiras.':'Árvore de copa densa plantada pela prefeitura.')}});
  }
  bush(x,y,opts={}){const r=this.rng,t=opts.type||r.pick(BUSHES),rad=Math.round(opts.r||r.range(7,10)),v=r.int(0,1),key=`bush:${BUSHES.indexOf(t)}:${rad}:${v}`;
    const spr=cached(key,()=>makeSprite(rad*2+4,rad*2+4,c=>Art.bush(c,{r:rad,seed:rad*31+v,...t})));
    return this.obj({kind:'bush',x,y,r:rad*0.7,h:rad,shadow:'bush',sprite:spr,sx:x-rad-2,sy:y-rad*1.6-2,name:'Arbusto',material:'vegetacao',mass:rad*8,mobility:'ancorado',inspect:{k:'Vegetação',t:t.flower?'Arbusto florido':'Arbusto',d:'Arbusto ornamental bem cuidado.'}});}
  lamp(x,y,park){const spr=cached(park?'lampP':'lamp',()=>makeSprite(14,park?48:66,c=>Art.lamp(c,park)));
    return this.obj({kind:'lamp',x,y,r:2.5,h:park?44:60,shadow:'pole',shadowR:1.2,sprite:spr,sx:x-7,sy:y-(park?46:63),name:park?'Lampião':'Poste',material:'metal',mass:park?120:240,mobility:'ancorado',inspect:{k:'Mobiliário urbano',t:park?'Lampião do parque':'Poste de iluminação',d:park?'Lampião de ferro fundido com luz amarelada.':'Poste de LED da iluminação pública.'}});}
  bench(x,y,modern){const spr=cached(modern?'benchM':'bench',()=>makeSprite(30,26,c=>Art.bench(c,modern)));const rect={x:x-14,y:y-3.5,w:28,h:7};
    return this.obj({kind:'bench',rect,h:9,sprite:spr,sx:rect.x-1,sy:rect.y-9-8,name:'Banco',material:modern?'concreto':'madeira',mass:modern?320:60,mobility:modern?'pesado':'movel',inspect:{k:'Mobiliário urbano',t:modern?'Banco de concreto':'Banco de praça',d:modern?'Banco de concreto com assento de madeira.':'Banco de madeira com estrutura metálica.'}});}
  spawn(k,x,y,o){this.w.spawns.push({k,x,y,o});const r=(ARCHETYPES[k].r||ARCHETYPES[k].hw||4)+2;this.w.clear.push({x:x-r,y:y-r,w:r*2,h:r*2});}
  bin(x,y){this.spawn('bin',x,y);}
  hydrant(x,y){const spr=cached('hydrant',()=>makeSprite(10,17,c=>Art.hydrant(c)));
    return this.obj({kind:'hydrant',x,y,r:3.5,h:10,shadow:'round',sprite:spr,sx:x-5,sy:y-15,name:'Hidrante',material:'metal',mass:90,mobility:'ancorado',inspect:{k:'Mobiliário urbano',t:'Hidrante',d:'Hidrante do corpo de bombeiros.'}});}
  busStop(x,y){const spr=cached('bus',()=>makeSprite(68,50,c=>Art.busStop(c)));const rect={x,y,w:64,h:12};
    return this.obj({kind:'busStop',rect,h:34,occludes:true,sprite:spr,sx:x-2,sy:y-34-2,name:'Ponto de ônibus',material:'vidro',mass:450,mobility:'ancorado',inspect:{k:'Mobiliário urbano',t:'Ponto de ônibus',d:'Abrigo com banco e painel de horários. Nenhum ônibus circulando por enquanto.'}});}
  hedge(x,y,w,d=10){w=Math.round(w);d=Math.round(d);const spr=cached(`hedge:${w}:${d}`,()=>makeSprite(w,d+13,c=>Art.hedge(c,w,d)));const rect={x,y,w,h:d};
    return this.obj({kind:'hedge',rect,h:12,sprite:spr,sx:x,sy:y-12,name:'Cerca viva',material:'vegetacao',mass:w*d*0.6,mobility:'ancorado',inspect:{k:'Vegetação',t:'Cerca viva',d:'Arbustos podados em fileira.'}});}
  sign(x,y,type,text,info){const key=`sign:${type}:${text||''}`;const spr=cached(key,()=>makeSprite(type==='street'?28:16,36,c=>Art.sign(c,type,text)));
    return this.obj({kind:'sign',x,y,r:1.8,h:32,shadow:'pole',shadowR:1,sprite:spr,sx:x-spr.w/2,sy:y-35,name:'Placa',material:'metal',mass:30,mobility:'ancorado',inspect:info});}
  trafficLight(x,y,axis){const spr=cached('tl',()=>makeSprite(12,64,c=>Art.trafficLight(c)));
    return this.w.add(new TrafficLight({kind:'trafficLight',x,y,r:2.5,h:60,shadow:'pole',shadowR:1.4,sprite:spr,sx:x-6,sy:y-62,axis,name:'Semáforo',material:'metal',mass:220,mobility:'ancorado',
      inspect:{k:'Sinalização',t:'Semáforo',d:`Semáforo do eixo ${axis==='ns'?'norte-sul':'leste-oeste'}. Ciclo de 12 segundos.`}}));}
  vehicle(cx,cy,dir,model,opts={}){
    const r=this.rng,m=CAR_MODELS[model||r.pick(['sedan','sedan','hatch','hatch','suv','pickup','van','taxi'])],mk=Object.keys(CAR_MODELS).find(k=>CAR_MODELS[k]===m);
    const[col,cname]=m.color||(m.wreck?r.pick([['#7a6a5a','desbotado'],['#6a4a3a','enferrujado'],['#5a6a6a','desbotado']]):r.pick(CAR_COLORS));
    const vert=dir==='up'||dir==='down',w=vert?m.Wd:m.L,d=vert?m.L:m.Wd,v=m.wreck?r.int(0,3):0;
    const spr=cached(`car:${mk}:${col}:${dir}:${v}`,()=>Art.vehicle(m,col,dir,v*17+3));
    const rect={x:Math.round(cx-w/2),y:Math.round(cy-d/2),w,h:d};
    return this.obj({kind:'car',rect,h:m.h,sprite:spr,sx:rect.x-1,sy:rect.y-m.h-1,occludes:m.box,name:m.name,material:m.wreck?'ferrugem':'metal',mass:m.mass,mobility:'pesado',
      inspect:{k:'Veículo',t:m.wreck?m.name:`${m.name} ${cname}`,d:m.wreck?'Carcaça enferrujada, sem rodas e sem motor.':model==='truck'?'Caminhão estacionado na doca.':'Veículo estacionado e trancado.'}});
  }
  scatter(rect,n,place,size=8,margin=10){
    const r=this.rng;let placed=0;
    for(let a=0;a<n*10&&placed<n;a++){const x=r.range(rect.x,rect.x+rect.w),y=r.range(rect.y,rect.y+rect.h);
      if(this.w.isFree({x:x-size/2,y:y-size/2,w:size,h:size},margin)){place(x,y);placed++;}}
    return placed;
  }
  scatterTrees(rect,n,margin=10,opts){return this.scatter(rect,n,(x,y)=>this.tree(x,y,(opts&&opts())||{}),8,margin);}
  lot(rect,name='Estacionamento'){
    const W=this.w,r=this.rng,S=28,D=50,AISLE=44,rows=[];
    let y=rect.y+6,i=0;while(y+D<=rect.y+rect.h-4){rows.push({y,face:i%2===0?'down':'up'});y+=D+(i%2===0?AISLE:0);i++;}
    const nst=Math.floor((rect.w-12)/S),x0=rect.x+(rect.w-nst*S)/2,sd=this.seed();
    W.ground(3,rect,c=>{
      Ground.asphalt(c,rect,sd,'#3e4046',0.6);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(rect.x,rect.y,rect.w,2);
      c.fillStyle=PAL.mark;
      for(const rw of rows){for(let k=0;k<=nst;k++)c.fillRect(x0+k*S-0.75,rw.y,1.5,D);
        c.fillRect(x0,rw.face==='down'?rw.y:rw.y+D-1.5,nst*S,1.5);
        c.fillStyle='#a49e93';for(let k=0;k<nst;k++)c.fillRect(x0+k*S+7,rw.face==='down'?rw.y+4:rw.y+D-7,14,3);c.fillStyle=PAL.mark;}
      const g=new RNG(sd);for(let i=0;i<rect.w*rect.h/9000;i++){c.fillStyle='rgba(10,10,12,.25)';ell(c,rect.x+g.next()*rect.w,rect.y+g.next()*rect.h,g.range(3,8),g.range(2,5));c.fill();}
      if(rows.length>1){const ay=rows[0].y+D+AISLE/2;c.fillStyle='rgba(240,236,226,.7)';for(let x=rect.x+30;x<rect.x+rect.w-30;x+=120){c.beginPath();c.moveTo(x,ay-1.5);c.lineTo(x+12,ay-1.5);c.lineTo(x+12,ay-5);c.lineTo(x+20,ay);c.lineTo(x+12,ay+5);c.lineTo(x+12,ay+1.5);c.lineTo(x,ay+1.5);c.closePath();c.fill();}}
    });
    for(const rw of rows)for(let k=0;k<nst;k++)if(r.chance(.6))this.vehicle(x0+k*S+S/2,rw.y+D/2,r.chance(.5)?'up':'down');
    W.clear.push(rect);
    W.regions.push({...rect,name,kind:'lot'});
    return rows;
  }
  /* --- tipos de quadra --- */
  frontGarden(h,I){
    const yb=h.fy+h.d,r=this.rng;this.walkway(h.doorX,yb,I.y+I.h,12);
    if(h.garage){const gx=h.fx+h.garage.x+h.garage.w/2;this.walkway(gx,yb,I.y+I.h,26);if(r.chance(.55))this.vehicle(gx,yb+24,r.chance(.5)?'up':'down',r.pick(['sedan','hatch','suv']));}
    const bed=(x0,x1)=>{if(x1-x0<14)return;const rect={x:x0,y:yb+3,w:x1-x0,h:7},sd=this.seed();this.w.ground(6,rect,c=>{c.fillStyle='#5a4130';c.fillRect(rect.x,rect.y,rect.w,rect.h);const g=new RNG(sd);for(let i=0;i<rect.w*1.2;i++){c.fillStyle=g.chance(.4)?'#4f8a3e':g.pick(['#e2425c','#f2c33c','#f4f0e6','#b05ad0']);c.fillRect(rect.x+g.next()*rect.w,rect.y+g.next()*rect.h,2,2);}});};
    const xs=[h.fx+2,h.doorX-9];if(h.garage){xs.push(h.fx+h.garage.x-2);xs.push(h.fx+h.garage.x+h.garage.w+2);}xs.push(h.doorX+9,h.fx+h.w-2);
    const sorted=[h.fx+2,h.fx+h.w-2];for(const cut of[[h.doorX-9,h.doorX+9]].concat(h.garage?[[h.fx+h.garage.x-2,h.fx+h.garage.x+h.garage.w+2]]:[])){sorted.splice(1,0,...cut);}sorted.sort((a,b)=>a-b);
    for(let i=0;i+1<sorted.length;i+=2)bed(sorted[i],sorted[i+1]);
    if(r.chance(.6))this.bush(h.fx+(r.chance(.5)?8:h.w-8),yb+20,{r:7});
    const mb=cached('mailbox',()=>makeSprite(8,16,c=>{c.fillStyle='#55595f';c.fillRect(3,6,2,10);c.fillStyle='#2c5aa0';rrect(c,0,0,8,7,2);c.fill();c.fillStyle='#c0392b';c.fillRect(6.5,1,1,3);}));
    this.obj({kind:'mailbox',x:h.doorX+10,y:I.y+I.h-3,r:2,h:14,shadow:'pole',shadowR:1.5,sprite:mb,sx:h.doorX+6,sy:I.y+I.h-17,name:'Caixa de correio',material:'metal',mass:12,mobility:'ancorado',inspect:{k:'Mobiliário',t:'Caixa de correio',d:`Caixa de correio da casa nº ${h.number}.`}});
  }
  houses(b){
    const I=b.inner;this.grass(I);
    const south=this.row(b,{style:'house',yBottom:I.y+I.h-46,x0:I.x+8,x1:I.x+I.w-8,w:[70,104],d:[52,62],h:[40,60],gap:[32,46]});
    for(const h of south)this.frontGarden(h,I);
    const top=Math.max(I.y+16,66);
    const north=this.row(b,{style:'house',yTop:top,x0:I.x+8,x1:I.x+I.w-8,w:[70,100],d:[50,58],h:[40,58],gap:[32,46]});
    const y0=Math.max(...north.map(h=>h.fy+h.d))+12,y1=Math.min(...south.map(h=>h.fy))-8;
    const yard={x:I.x+10,y:y0,w:I.w-20,h:Math.max(4,y1-y0)};
    this.scatterTrees(yard,Math.round(I.w/60));this.scatter(yard,Math.round(I.w/70),(x,y)=>this.bush(x,y),10,6);
    // quintais: piscinas e varais
    for(const h of north){if(!this.rng.chance(.35))continue;const px=h.fx+h.w/2-16,py=h.fy+h.d+16,rect={x:px,y:py,w:32,h:18};if(!this.w.isFree(rect,4))continue;
      this.w.ground(6,rect,c=>{c.fillStyle='#e8e2d4';c.fillRect(px-3,py-3,38,24);c.fillStyle='#3f9fc7';c.fillRect(px,py,32,18);c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<4;i++)c.fillRect(px+3+i*7,py+3+(i%2)*6,5,1.2);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(px,py,32,3);});
      this.obj({kind:'pool',rect,h:0,shadow:'none',solid:true,name:'Piscina',material:'agua',mass:12000,mobility:'liquido',inspect:{k:'Quintal',t:'Piscina',d:'Piscina de fundo de quintal com água limpa.'}});}
  }
  aptHouses(b){
    const I=b.inner;this.grass(I);this.paving({x:I.x,y:I.y+I.h-18,w:I.w,h:18},10);
    const north=this.row(b,{style:'house',yTop:I.y+18,x0:I.x+10,x1:I.x+I.w-10,w:[70,98],d:[48,56],h:[40,56],gap:[34,48]});
    const nb=Math.max(...north.map(h=>h.fy+h.d));
    const s=this.row(b,{style:'apartment',yBottom:I.y+I.h-14,x0:I.x+12,x1:I.x+I.w-12,w:[124,180],d:[82,100],h:[100,150],gap:[42,58],maxRoofTop:nb+40});
    const top=Math.min(...s.map(h=>h.fy))-10,yard={x:I.x+10,y:nb+14,w:I.w-20,h:Math.max(4,top-nb-14)};
    this.scatterTrees(yard,Math.round(I.w/80));this.scatter(yard,4,(x,y)=>this.bench(x,y),30,8);this.scatter(yard,6,(x,y)=>this.bush(x,y),10,6);
    for(const a of s){if(this.rng.chance(.7))this.bush(a.fx+10,a.fy+a.d+8,{r:7});if(this.rng.chance(.7))this.bush(a.fx+a.w-10,a.fy+a.d+8,{r:7});}
  }
  shopsLot(b){
    const I=b.inner;this.paving(I,14,'#bcb3a3',2,'slab');
    const lotH=b.row===0?130:206,lot={x:I.x+8,y:I.y+8,w:I.w-16,h:lotH};
    this.lot(lot,'Estacionamento do Centro');
    this.sign(lot.x+lot.w-10,lot.y+lot.h+10,'parking','',{k:'Sinalização',t:'Estacionamento',d:'Estacionamento rotativo do centro comercial.'});
    const shops=this.row(b,{style:'commercial',yBottom:I.y+I.h-20,x0:I.x+8,x1:I.x+I.w-8,w:[96,150],d:[72,94],h:[64,118],gap:[30,40],maxRoofTop:lot.y+lot.h+10});
    for(const s of shops){if(/Café|Pizzaria|Sorveteria|Lanchonete|Restaurante|Doceria|Padaria/.test(s.name))for(let x=s.fx+16;x<s.fx+s.w-14;x+=30)this.umbrella(x,I.y+I.h-9,s.pal.awning);
      else if(this.rng.chance(.5))this.bush(s.fx+8,I.y+I.h-9,{r:7,type:BUSHES[1]});}
  }
  umbrella(x,y,col){this.spawn('table',x,y-2,{colors:{umbrella:col}});this.spawn('chair',x-11,y-2);this.spawn('chair',x+11,y-2);}
  kiosk(x,y){const spr=cached('kiosk',()=>makeSprite(40,52,c=>Art.kiosk(c)));const rect={x,y,w:34,h:22};
    return this.obj({kind:'kiosk',rect,h:24,occludes:true,sprite:spr,sx:x-3,sy:y-24-3,name:'Banca de jornal',material:'metal',mass:900,mobility:'pesado',inspect:{k:'Comércio',t:'Banca de jornal',d:'Banca com revistas, jornais e figurinhas.'}});}
  downtown(b){
    const I=b.inner;this.paving(I,14,'#bfb6a6',2,'slab');
    const s=this.row(b,{style:'commercial',yBottom:I.y+I.h-14,x0:I.x+8,x1:I.x+I.w-8,w:[110,170],d:[80,100],h:[96,156],gap:[30,42]});
    const top=Math.min(...s.map(h=>h.fy-h.h)),pl={x:I.x+8,y:I.y+8,w:I.w-16,h:Math.max(30,top-I.y-18)};
    this.paving(pl,10,'#cfc4ad',3,'mosaic');
    this.kiosk(pl.x+pl.w/2-17,pl.y+pl.h/2-11);
    for(let x=pl.x+30;x<pl.x+pl.w-20;x+=90){this.treePit(x,pl.y+18);}
    this.bench(pl.x+pl.w/2-70,pl.y+pl.h/2,true);this.bench(pl.x+pl.w/2+70,pl.y+pl.h/2,true);this.bin(pl.x+pl.w/2+40,pl.y+pl.h/2+16);
    for(const a of s)if(this.rng.chance(.4))this.bush(a.fx+a.w/2,I.y+I.h-6,{r:6,type:BUSHES[2]});
  }
  treePit(x,y,opts){this.w.ground(6,{x:x-8,y:y-8,w:16,h:16},c=>{c.fillStyle='#8a8478';c.fillRect(x-8,y-8,16,16);c.fillStyle='#4a3828';c.fillRect(x-6.5,y-6.5,13,13);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x-6.5,y-6.5,13,1.5);});return this.tree(x,y,Object.assign({r:this.rng.range(13,17),trunk:3},opts));}
  lotApt(b){this.shopsLot(b);}
  market(b){
    const I=b.inner;this.paving(I,14,'#c0b5a1',2,'slab');
    this.building({x:I.x+20,y:I.y+112,w:I.w-40,d:120,h:66,style:'market'});
    const lot={x:I.x+8,y:I.y+270,w:I.w-16,h:I.y+I.h-6-(I.y+270)};this.lot(lot,'Estacionamento do Mercado');
    this.sign(lot.x+12,lot.y-8,'parking','',{k:'Sinalização',t:'Estacionamento do Mercado',d:'Vagas para clientes do mercado.'});
    for(let x=I.x+40;x<I.x+I.w-30;x+=90)this.treePit(x,I.y+40);
    this.bench(I.x+80,I.y+252,true);this.bench(I.x+I.w-80,I.y+252,true);this.bin(I.x+I.w/2-50,I.y+254);
    this.vehicle(I.x+I.w/2+60,I.y+252,'right','van');
  }
  towers(b){
    const I=b.inner;this.paving(I,20,'#c2b9a9',2,'slab');
    this.building({x:I.x+24,y:I.y+I.h-8-134,w:206,d:134,h:236,style:'tower',name:'Torre Meridiano'});
    this.building({x:I.x+I.w-24-196,y:I.y+I.h-8-124,w:196,d:124,h:204,style:'tower',name:'Torre Atlas'});
    const pl=cached('planter',()=>makeSprite(24,36,c=>{c.translate(1,12);c.fillStyle='#8c867c';c.fillRect(0,22,22,10);c.fillStyle='#b8b1a4';c.fillRect(0,0,22,22);c.fillStyle='#5a4532';c.fillRect(2.5,2.5,17,17);
      c.fillStyle='#3e7a36';c.beginPath();c.arc(11,4,10,0,TAU);c.fill();c.fillStyle='#5c9a4a';c.beginPath();c.arc(8,1,5,0,TAU);c.fill();c.fillStyle='#e2425c';for(let i=0;i<6;i++)c.fillRect(4+i*2.6,2+(i%2)*3,1.6,1.6);c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.arc(14,7,5,0,TAU);c.fill();}));
    for(let x=I.x+60;x<I.x+I.w-40;x+=110){const rect={x,y:I.y+44,w:22,h:22};
      this.obj({kind:'planter',rect,h:10,sprite:pl,sx:x-1,sy:rect.y-10-12,name:'Floreira',material:'concreto',mass:1400,mobility:'pesado',inspect:{k:'Mobiliário urbano',t:'Floreira',d:'Floreira de concreto com arbustos e flores.'}});}
    for(let x=I.x+110;x<I.x+I.w-60;x+=110)this.bench(x,I.y+94,true);
    this.busStop(I.x+I.w/2-32,I.y-2);
    this.sign(I.x+I.w/2+50,I.y+2,'noParking','',{k:'Sinalização',t:'Proibido estacionar',d:'Faixa reservada para ônibus.'});
  }
  plaza(b){
    const I=b.inner,cx=I.x+I.w/2,cy=I.y+I.h/2,P=20,W=this.w;this.grass(I);
    const ph={x:I.x,y:cy-P,w:I.w,h:P*2},pv={x:cx-P,y:I.y,w:P*2,h:I.h},sd=this.seed();
    W.ground(3,I,c=>{
      for(const r of[ph,pv])Ground.paving(c,r,sd,10,'#d2c7b0','mosaic');
      c.fillStyle='#cdc2ab';c.beginPath();c.arc(cx,cy,112,0,TAU);c.fill();
      c.strokeStyle='rgba(90,70,50,.18)';c.lineWidth=1;for(let r=60;r<112;r+=10){c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();}
      for(let a=0;a<TAU;a+=TAU/24){c.beginPath();c.moveTo(cx+Math.cos(a)*50,cy+Math.sin(a)*50);c.lineTo(cx+Math.cos(a)*112,cy+Math.sin(a)*112);c.stroke();}
      c.strokeStyle='#a99d86';c.lineWidth=2.5;c.beginPath();c.arc(cx,cy,112,0,TAU);c.stroke();
      c.fillStyle='#a99d86';c.fillRect(ph.x,ph.y-1,ph.w,1.5);c.fillRect(ph.x,ph.y+ph.h,ph.w,1.5);c.fillRect(pv.x-1,pv.y,1.5,pv.h);c.fillRect(pv.x+pv.w,pv.y,1.5,pv.h);
    });
    W.clear.push(ph,pv,{x:cx-118,y:cy-118,w:236,h:236});
    W.add(new Fountain(cx,cy,44));
    for(const a of[0.785,2.356,3.927,5.498])this.bench(cx+Math.cos(a)*96,cy+Math.sin(a)*96);
    const qs=[[I.x,I.y,cx-P-I.x,cy-P-I.y],[cx+P,I.y,I.x+I.w-cx-P,cy-P-I.y],[I.x,cy+P,cx-P-I.x,I.y+I.h-cy-P],[cx+P,cy+P,I.x+I.w-cx-P,I.y+I.h-cy-P]];
    qs.forEach(([x,y,w,h],qi)=>{
      const fx=x+w*(qi%2?0.62:0.38),fy=y+h*(qi<2?0.42:0.58),rx=46,ry=26,fs=this.seed();
      W.ground(6,{x:fx-rx-4,y:fy-ry-4,w:rx*2+8,h:ry*2+8},c=>{c.fillStyle='#8f8676';ell(c,fx,fy,rx+3,ry+3);c.fill();c.fillStyle='#5a4130';ell(c,fx,fy,rx,ry);c.fill();
        const g=new RNG(fs),cols=['#e2425c','#f2c33c','#f4f0e6','#b05ad0','#ff8a3d'];for(let i=0;i<200;i++){const a=g.next()*TAU,d=Math.sqrt(g.next());c.fillStyle=i%3?'#4f8a3e':cols[(g.next()*5)|0];c.fillRect(fx+Math.cos(a)*d*(rx-4),fy+Math.sin(a)*d*(ry-3),2.2,2.2);}});
      W.clear.push({x:fx-rx,y:fy-ry,w:rx*2,h:ry*2});
      this.scatterTrees({x:x+16,y:y+22,w:w-32,h:h-34},5,8);
      this.scatter({x:x+16,y:y+22,w:w-32,h:h-34},3,(px,py)=>this.bush(px,py),10,6);
    });
    const hs=(x0,x1,y)=>{for(let x=x0;x<x1-20;x+=110){const w=Math.min(104,x1-x);if(w>20)this.hedge(x,y,w);}};
    hs(I.x+6,cx-P-14,I.y+6);hs(cx+P+14,I.x+I.w-6,I.y+6);
    hs(I.x+6,cx-P-14,I.y+I.h-18);hs(cx+P+110,I.x+I.w-6,I.y+I.h-18);
    for(const x of[I.x+6,I.x+I.w-16])for(const[y0,y1]of[[I.y+30,cy-P-12],[cy+P+12,I.y+I.h-30]])
      for(let y=y0;y<y1-16;y+=46)this.hedge(x,y,10,Math.min(40,y1-y));
    for(const d of[160,250]){this.lamp(cx-d,cy-P-4,true);this.lamp(cx+d,cy+P+4,true);this.lamp(cx-P-4,cy+d*0.8,true);this.lamp(cx+P+4,cy-d*0.8,true);}
    this.busStop(cx+P+30,I.y+I.h-10);
    this.kiosk(cx-P-70,cy+P+16);
    this.bin(cx+P+12,cy+130);this.bin(cx-P-12,cy-130);
  }
  park(b,pond){
    const I=b.inner,W=this.w,r=this.rng;this.grass(I,'#55853f');
    const cx=I.x+I.w/2,cy=I.y+I.h/2;
    let trails;
    if(pond){const px=cx+10,py=cy+6,rx=108,ry=66;
      trails=[[[I.x,cy-40],[I.x+60,cy-60],[px-rx-30,py-20],[px-rx-20,py+50],[px-40,py+ry+34],[px+60,py+ry+30],[px+rx+28,py+10],[px+rx-10,py-ry-30],[px,py-ry-34],[px-rx+10,py-ry-20],[I.x+60,cy-60]],
        [[cx,I.y],[cx-6,I.y+40],[px,py-ry-34]],[[cx-20,I.y+I.h],[cx-30,I.y+I.h-40],[px-40,py+ry+34]]];
      const sd=this.seed();
      W.ground(4,{x:px-rx-12,y:py-ry-12,w:rx*2+24,h:ry*2+24},c=>{c.fillStyle='#8f8676';ell(c,px,py,rx+6,ry+6);c.fill();c.fillStyle='#a69c8a';ell(c,px,py,rx+3,ry+3);c.fill();
        const g=c.createRadialGradient(px-30,py-20,10,px,py,rx);g.addColorStop(0,'#4f93ad');g.addColorStop(1,'#2a5f78');c.fillStyle=g;ell(c,px,py,rx,ry);c.fill();
        const rg=new RNG(sd);c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<30;i++){c.fillRect(px+rg.range(-rx,rx)*0.8,py+rg.range(-ry,ry)*0.7,rg.range(6,16),1);}
        for(let i=0;i<14;i++){const a=rg.next()*TAU,x=px+Math.cos(a)*rx*rg.range(.5,.85),y=py+Math.sin(a)*ry*rg.range(.5,.85);c.fillStyle='#3f7a3a';c.beginPath();c.arc(x,y,4,0.3,TAU-0.2);c.lineTo(x,y);c.fill();if(rg.chance(.4)){c.fillStyle='#f4c8d8';c.beginPath();c.arc(x+1,y-1,1.4,0,TAU);c.fill();}}
        c.strokeStyle='#4a7a38';c.lineWidth=1;for(let i=0;i<60;i++){const a=rg.next()*TAU,x=px+Math.cos(a)*(rx-2),y=py+Math.sin(a)*(ry-2);c.beginPath();c.moveTo(x,y);c.lineTo(x+rg.range(-2,2),y-rg.range(4,9));c.stroke();}});
      W.groundFx.push({b:{x:px-rx,y:py-ry,w:rx*2,h:ry*2},draw:(c,t)=>{c.strokeStyle='rgba(220,240,250,.22)';c.lineWidth=1;for(let i=0;i<3;i++){const k=fract(t*0.25+i/3);ell(c,px-30+i*30,py-10+i*12,8+k*20,4+k*10);c.globalAlpha=1-k;c.stroke();}c.globalAlpha=1;}});
      for(let t=-0.82;t<=0.821;t+=0.16){const rr=ry*Math.sqrt(1-t*t)*0.96;this.obj({kind:'water',x:px+t*rx,y:py,r:Math.max(10,rr),h:0,shadow:'none',name:'Lago',material:'agua',mass:0,mobility:'liquido',destructible:false,inspect:{k:'Parque Arborizado',t:'Lago do Parque',d:'Lago raso com vitórias-régias e peixes ornamentais.'}});}
      W.clear.push({x:px-rx-10,y:py-ry-10,w:rx*2+20,h:ry*2+20});
      for(const a of[0.6,2.4,3.9,5.4]){const bx=px+Math.cos(a)*(rx+58),by=py+Math.sin(a)*(ry+52);if(W.isFree({x:bx-14,y:by-4,w:28,h:8},2))this.bench(bx,by);}
    }else{
      trails=[[[I.x,cy+40],[I.x+90,cy+70],[cx-40,cy+10],[cx+40,cy-50],[I.x+I.w-60,cy-30],[I.x+I.w-50,I.y+I.h]],[[cx-40,cy+10],[cx-20,cy+90],[cx,I.y+I.h]],[[cx+40,cy-50],[cx+110,cy-96],[cx+150,cy-112]]];this.bench(cx+150,cy-90);
      const pr={x:cx-80,y:cy+60,w:60,h:40};this.picnic(pr.x,pr.y);this.picnic(pr.x+40,pr.y+30);
      const fb=this.seed(),fx=cx+110,fy=cy+50;W.ground(6,{x:fx-40,y:fy-24,w:80,h:48},c=>{c.fillStyle='#5a4130';ell(c,fx,fy,36,20);c.fill();const g=new RNG(fb);for(let i=0;i<160;i++){const a=g.next()*TAU,d=Math.sqrt(g.next());c.fillStyle=i%3?'#4f8a3e':g.pick(['#e2425c','#f2c33c','#b05ad0']);c.fillRect(fx+Math.cos(a)*d*32,fy+Math.sin(a)*d*17,2.2,2.2);}});W.clear.push({x:fx-36,y:fy-20,w:72,h:40});
    }
    for(const t of trails)this.trail(t,24);
    for(const t of trails)for(let i=1;i<t.length;i+=2){const[x0,y0]=t[i-1],[x1,y1]=t[i];const mx=(x0+x1)/2,my=(y0+y1)/2,l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l,ny=(x1-x0)/l;
      const lx=mx+nx*20,ly=my+ny*20;if(inRect(I,lx,ly)&&!W.blocked(lx,ly,6))this.lamp(lx,ly,true);}
    const trees=()=>r.chance(.25)?{type:PINE}:null;
    this.scatterTrees({x:I.x+14,y:I.y+20,w:I.w-28,h:I.h-30},Math.round(I.w*I.h/3400),14,trees);
    this.scatter({x:I.x+10,y:I.y+16,w:I.w-20,h:I.h-24},Math.round(I.w*I.h/7000),(x,y)=>this.bush(x,y),10,6);
    this.scatter({x:I.x+20,y:I.y+30,w:I.w-40,h:I.h-50},3,(x,y)=>this.bin(x,y),10,14);
    this.sign(I.x+14,I.y+16,'warning','♣',{k:'Sinalização',t:'Parque Arborizado',d:'Aberto diariamente. Preserve a vegetação.'});
  }
  parkPond(b){this.park(b,true);}
  picnic(x,y){const spr=cached('picnic',()=>makeSprite(30,26,c=>Art.picnic(c)));const rect={x,y,w:28,h:18};
    return this.obj({kind:'picnicTable',rect,h:6,sprite:spr,sx:x-1,sy:y-6,name:'Mesa de piquenique',material:'madeira',mass:90,mobility:'movel',inspect:{k:'Parque',t:'Mesa de piquenique',d:'Mesa de madeira com bancos acoplados.'}});}
  container(x,y,vert,stack){const r=this.rng,cols=['#b3392b','#2c5aa0','#2e7d6b','#d68a1c','#6a6f75','#7a3e9d'],col=r.pick(cols),st=stack?r.pick(cols):null,w=vert?18:42,d=vert?42:18,h=18;
    const spr=cached(`cont:${col}:${st}:${vert}`,()=>makeSprite(w,d+h*(st?2:1),c=>Art.container(c,w,d,h,col,st)));const rect={x,y,w,h:d},hh=st?h*2:h;
    return this.obj({kind:'container',rect,h:hh,occludes:true,sprite:spr,sx:x,sy:y-hh,name:'Contêiner',material:'metal',mass:st?7600:3800,mobility:'pesado',inspect:{k:'Industrial',t:st?'Contêineres empilhados':'Contêiner de carga',d:'Contêiner metálico de 40 pés, lacrado.'}});}
  barrel(x,y,col){this.spawn('drum',x,y,{colors:{body:col}});}
  pallets(x,y){const spr=cached('pallets',()=>makeSprite(20,28,c=>Art.pallets(c)));const rect={x,y,w:18,h:16};
    return this.obj({kind:'pallets',rect,h:10,sprite:spr,sx:x-1,sy:y-11,name:'Paletes',material:'madeira',mass:160,mobility:'movel',inspect:{k:'Industrial',t:'Paletes com carga',d:'Paletes de madeira com caixas embaladas.'}});}
  cylinderObj(x,y,r,h,kind,col,opts,info,Cls=WorldObject){const key=`cyl:${kind}:${r}:${h}:${col}`;const spr=cached(key,()=>makeSprite(r*2,h+r*2,c=>Art.cylinder(c,r,h,col,opts)));
    return this.w.add(new Cls({kind,x,y,r,h,shadow:'round',occludes:true,sprite:spr,sx:x-r,sy:y-h-r,name:info.t,material:info.mat,mass:info.mass,mobility:'fixo',inspect:info}));}
  fenceRun(x0,y,x1,opts={}){for(let x=x0;x<x1;x+=100){const w=Math.min(100,x1-x);if(w<10)continue;const fallen=opts.fallen&&this.rng.chance(.4);
    const spr=cached(`fenceH:${Math.round(w)}:${fallen}`,()=>makeSprite(Math.round(w),27,c=>Art.fenceH(c,Math.round(w),fallen)));
    this.obj({kind:'fence',rect:{x,y,w:Math.round(w),h:3},h:fallen?6:24,solid:!fallen,shadow:'box',sprite:spr,sx:x,sy:y-24,name:'Alambrado',material:'metal',mass:w*1.5,mobility:'ancorado',inspect:{k:'Obstáculo',t:fallen?'Alambrado caído':'Alambrado',d:fallen?'Trecho de cerca derrubado e enferrujado.':'Cerca de tela metálica.'}});}}
  industrial(b){
    const I=b.inner,r=this.rng,W=this.w;this.concrete(I);
    const sd=this.seed();W.ground(6,I,c=>{c.fillStyle='rgba(226,176,58,.8)';const g=new RNG(sd);for(let y=I.y+250;y<I.y+I.h-20;y+=90)c.fillRect(I.x+10,y,I.w-20,2.5);for(let i=0;i<8;i++){const x=I.x+g.range(20,I.w-40),y=I.y+g.range(20,I.h-20);c.fillStyle='rgba(226,176,58,.8)';for(let k=0;k<6;k++){c.beginPath();c.moveTo(x+k*8,y);c.lineTo(x+k*8+4,y);c.lineTo(x+k*8+8,y+5);c.lineTo(x+k*8+4,y+5);c.closePath();c.fill();}}});
    const wh=this.building({x:I.x+20,y:I.y+60,w:330,d:128,h:74,style:'warehouse',doors:4,name:'Logística Norte'});
    for(let i=0;i<4;i++){const dx=wh.fx+wh.w/(5)*(i+1);if(r.chance(.55))this.vehicle(dx,wh.fy+wh.d+44,'down','truck');else if(r.chance(.5))this.pallets(dx-9,wh.fy+wh.d+22);}
    const wh2=this.building({x:I.x+I.w-170,y:I.y+I.h-14-104,w:160,d:104,h:60,style:'warehouse',doors:2});
    for(let y=I.y+300;y<I.y+I.h-40;y+=50)for(let x=I.x+30;x<I.x+260;x+=52){if(r.chance(.75))this.container(x,y,false,r.chance(.4));}
    for(let i=0;i<10;i++)this.scatter({x:I.x+260,y:I.y+230,w:150,h:I.h-260},1,(x,y)=>this.barrel(x,y,r.pick(['#2c5aa0','#b3392b','#5a6a3a'])),12,6);
    this.cylinderObj(I.x+I.w-50,I.y+60,16,90,'silo','#c9ccd0',{ladder:true,bands:[{y:20,h:2,col:'rgba(0,0,0,.15)'},{y:60,h:2,col:'rgba(0,0,0,.15)'}]},{k:'Industrial',t:'Silo de armazenagem',d:'Silo metálico de grãos.',mat:'metal',mass:42000});
    this.cylinderObj(I.x+I.w-90,I.y+90,14,74,'silo','#b9bec3',{ladder:true},{k:'Industrial',t:'Silo de armazenagem',d:'Silo metálico de grãos.',mat:'metal',mass:30000});
    this.fenceRun(I.x+6,I.y+6,I.x+I.w/2-24);this.fenceRun(I.x+I.w/2+24,I.y+6,I.x+I.w-110);this.w.gates.push(this.w.add(new Gate({x:I.x+I.w/2-24,y:I.y+6,len:48,axis:'h',swing:1,name:'Portão da área industrial'})));
    this.sign(I.x+I.w/2,I.y+14,'warning','!',{k:'Sinalização',t:'Área Industrial',d:'Atenção: circulação de caminhões e empilhadeiras.'});
  }
  factory(b){
    const I=b.inner,r=this.rng,W=this.w;this.concrete(I);
    const f=this.building({x:I.x+20,y:I.y+I.h-14-150,w:330,d:150,h:66,style:'factory',name:'Metalúrgica Faísca'});
    this.cylinderObj(I.x+60,I.y+120,12,170,'chimney','#9a4a3a',{bricks:true,hole:true,bands:[{y:10,h:8,col:'#e8e2d4'},{y:26,h:8,col:'#c0392b'}]},{k:'Industrial',t:'Chaminé da metalúrgica',d:'Chaminé de tijolos de 40 metros. Ainda solta fumaça.',mat:'alvenaria',mass:180000},Chimney);
    this.cylinderObj(I.x+130,I.y+100,20,64,'tank','#d6d2c8',{ladder:true},{k:'Industrial',t:'Tanque de armazenamento',d:'Tanque de água industrial.',mat:'metal',mass:25000});
    this.cylinderObj(I.x+184,I.y+108,20,64,'tank','#d6d2c8',{ladder:true},{k:'Industrial',t:'Tanque de armazenamento',d:'Tanque de água industrial.',mat:'metal',mass:25000});
    const pw=120,px=I.x+230,py=I.y+150,ps=cached('pipes:'+pw,()=>makeSprite(pw,34,c=>Art.pipes(c,pw)));
    this.obj({kind:'pipes',rect:{x:px,y:py,w:pw,h:8},h:26,sprite:ps,sx:px,sy:py-26,occludes:true,name:'Tubulação',material:'metal',mass:3000,mobility:'fixo',inspect:{k:'Industrial',t:'Tubulação aérea',d:'Tubos de vapor, água e gás sobre suportes.'}});
    const lot={x:I.x+I.w-190,y:I.y+20,w:180,h:150};this.lot(lot,'Pátio de caminhões');
    for(let y=I.y+I.h-190;y<I.y+I.h-40;y+=48)this.container(I.x+I.w-120,y,false,r.chance(.5));
    this.vehicle(I.x+I.w-150,I.y+200,'right','truck');
    for(let i=0;i<6;i++)this.scatter({x:I.x+240,y:I.y+190,w:100,h:90},1,(x,y)=>r.chance(.5)?this.barrel(x,y,'#7a6a3a'):this.pallets(x-9,y-8),20,6);
  }
  parking(b){
    const I=b.inner;this.concrete(I);
    const g=this.building({x:I.x+12,y:I.y+I.h-12-170,w:210,d:170,h:72,style:'garage'});
    const lot={x:I.x+250,y:I.y+10,w:I.w-260,h:200};this.lot(lot,'Estacionamento Municipal');
    this.testArea({x:I.x+250,y:I.y+222,w:I.w-260,h:I.h-228});
    const bs=cached('booth',()=>makeSprite(48,40,c=>Art.booth(c)));
    this.obj({kind:'booth',rect:{x:lot.x-24,y:I.y+30,w:16,h:14},h:24,sprite:bs,sx:lot.x-25,sy:I.y+30-26,name:'Cabine',material:'metal',mass:600,mobility:'pesado',inspect:{k:'Estacionamento',t:'Cabine de cobrança',d:'Cabine de atendimento com cancela.'}});
    this.sign(lot.x-20,I.y+70,'parking','',{k:'Sinalização',t:'Estacionamento Municipal',d:'Vagas rotativas e edifício-garagem.'});
    for(let y=I.y+30;y<I.y+I.h-200;y+=60)this.treePit(I.x+40,y,{type:TREE_TYPES[1]});
    this.bench(I.x+120,I.y+60,true);this.bin(I.x+150,I.y+60);
  }
  testArea(R){
    const W=this.w,sd=this.seed();W.testArea=R;
    W.ground(4,R,c=>{Ground.concrete(c,R,sd,'#b3aea4');c.fillStyle='rgba(255,255,255,.18)';for(let x=R.x;x<R.x+R.w;x+=20)c.fillRect(x,R.y,0.8,R.h);for(let y=R.y;y<R.y+R.h;y+=20)c.fillRect(R.x,y,R.w,0.8);
      c.fillStyle='rgba(40,40,45,.45)';c.font='bold 11px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ÁREA DE TESTES FÍSICOS',R.x+R.w/2,R.y+R.h/2-38);
      for(let x=R.x+R.w*0.3;x<R.x+R.w*0.7;x+=10){c.fillStyle='#e0b23a';c.fillRect(x,R.y+R.h/2-28,5,2);}});
    const wallS=(w,h)=>cached(`twall:${w}:${h}`,()=>makeSprite(w,h+8,c=>{c.fillStyle='#9a958b';c.fillRect(0,h,w,8);for(let x=0;x<w+h;x+=8){c.fillStyle='#e0b23a';c.beginPath();c.moveTo(x,h);c.lineTo(x+4,h);c.lineTo(x+4-6,h+8);c.lineTo(x-6,h+8);c.closePath();c.fill();}
      c.fillStyle='#c9c4b8';c.fillRect(0,0,w,h);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(0,h-1,w,1);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(0,0,w,1);}));
    const wall=(x,y,w,h)=>{w=Math.round(w);h=Math.round(h);if(w<4||h<4)return;this.obj({kind:'testWall',rect:{x,y,w,h},h:8,sprite:wallS(w,h),sx:x,sy:y-8,name:'Mureta',material:'concreto',mass:w*h*20,mobility:'fixo',inspect:{k:'Física · Estático',t:'Mureta de concreto',d:'Obstáculo fixo baixo: corpos dinâmicos ricocheteiam nela.'}});};
    const gx=R.x+R.w/2,gy=R.y+R.h/2,G=26;
    wall(R.x,R.y,gx-G-R.x,6);wall(gx+G,R.y,R.x+R.w-gx-G,6);wall(R.x,R.y+R.h-6,R.w,6);
    wall(R.x,R.y+6,6,gy-G-R.y-6);wall(R.x,gy+G,6,R.y+R.h-6-gy-G);W.gates.push(W.add(new Gate({x:R.x+1,y:gy-G,len:G*2,axis:'v',swing:1,name:'Portão da área de testes'})));wall(R.x+R.w-6,R.y+6,6,R.h-12);
    const blk=cached('tblock',()=>makeSprite(26,40,c=>{c.fillStyle='#8f8a80';c.fillRect(0,18,26,22);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(20,18,6,22);c.fillStyle='#b7b1a5';c.fillRect(0,0,26,18);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(0,8,26,1);}));
    for(const[x,y]of[[R.x+128,R.y+28],[R.x+236,R.y+140]])this.obj({kind:'concreteBlock',rect:{x,y,w:26,h:18},h:22,sprite:blk,sx:x,sy:y-22,name:'Bloco de concreto',material:'concreto',mass:4000,mobility:'fixo',inspect:{k:'Física · Estático',t:'Bloco de concreto',d:'Obstáculo fixo: não se move com impactos.'}});
    const bol=cached('bollard',()=>makeSprite(12,24,c=>Art.cylinder(c,5,16,'#e0b23a',{bands:[{y:4,h:3,col:'#1d1d1f'},{y:10,h:3,col:'#1d1d1f'}]})));
    for(const[x,y]of[[R.x+30,R.y+150],[R.x+R.w-30,R.y+150],[R.x+200,R.y+30]])this.obj({kind:'bollard',x,y,r:5,h:16,shadow:'round',sprite:bol,sx:x-6,sy:y-21,name:'Balizador',material:'metal',mass:80,mobility:'fixo',inspect:{k:'Física · Estático',t:'Balizador',d:'Poste baixo fixado no piso.'}});
    const pnl=cached('tpanel',()=>makeSprite(20,36,c=>{c.fillStyle='#3a3f46';c.fillRect(8,20,4,16);c.fillStyle='#2a2f35';rrect(c,0,0,20,22,2);c.fill();c.fillStyle='#1e5aa8';c.fillRect(2,2,16,10);c.fillStyle='#9fe2b8';for(let i=0;i<3;i++)c.fillRect(4,4+i*2.6,8+i*2,1.2);c.fillStyle='#c0392b';c.beginPath();c.arc(6,16,2.2,0,TAU);c.fill();c.fillStyle='#46f08a';c.beginPath();c.arc(14,16,2.2,0,TAU);c.fill();}));
    W.devices.panel=this.obj({kind:'testPanel',rect:{x:R.x+14,y:R.y+30,w:18,h:8},h:30,sprite:pnl,sx:R.x+13,sy:R.y+30-28,name:'Painel de testes',material:'metal',mass:150,mobility:'fixo',destructible:false,inspect:{k:'Interação · Painel',t:'Painel da área de testes',d:'Restaura o cenário inteiro ao estado original.'}});
    const lev=cached('lever',()=>makeSprite(12,26,c=>{c.fillStyle='#3a3f46';c.fillRect(1,14,10,10);c.fillStyle='#55595f';c.fillRect(1,14,10,3);c.strokeStyle='#c0392b';c.lineWidth=1.6;c.beginPath();c.moveTo(6,16);c.lineTo(9,3);c.stroke();c.fillStyle='#e0472f';c.beginPath();c.arc(9,3,2.2,0,TAU);c.fill();}));
    W.devices.lever=this.obj({kind:'lever',rect:{x:R.x+14,y:R.y+62,w:10,h:6},h:14,sprite:lev,sx:R.x+13,sy:R.y+62-16,name:'Alavanca',material:'metal',mass:40,mobility:'fixo',destructible:false,inspect:{k:'Interação · Acionador',t:'Alavanca de queda',d:'Ergue os objetos da área de testes e os solta do alto.'}});
    const swc=cached('switch',()=>makeSprite(12,24,c=>{c.fillStyle='#3a3f46';c.fillRect(5,10,2,14);c.fillStyle='#e0b23a';rrect(c,0,0,12,11,2);c.fill();c.fillStyle='#1d1d1f';c.fillRect(3,3,6,5);c.fillStyle='#46f08a';c.fillRect(4,4,4,3);}));
    W.devices.sw=this.obj({kind:'switch',rect:{x:R.x+14,y:R.y+172,w:10,h:6},h:20,sprite:swc,sx:R.x+13,sy:R.y+172-18,name:'Interruptor',material:'metal',mass:20,mobility:'fixo',destructible:false,inspect:{k:'Interação · Acionador',t:'Interruptor da barreira',d:'Liga e desliga a barreira cinemática.'}});
    this.sign(R.x+R.w/2+44,R.y-6,'warning','!',{k:'Sinalização',t:'Área de testes físicos',d:'Caixas leves e pesadas, barris, objetos metálicos, bolas elásticas, sensor de pressão e barreira móvel.'});
    W.regions.push({...R,name:'Área de Testes Físicos',kind:'test'});
  }
  abandoned(b){
    const I=b.inner,r=this.rng,W=this.w,sd=this.seed();
    W.ground(2,I,(c,clip)=>{Ground.asphalt(c,I,sd,'#46484a',3);c.save();c.beginPath();c.rect(I.x,I.y,I.w,I.h);c.clip();const g=new RNG(sd+1);
      for(let i=0;i<26;i++){const x=I.x+g.next()*I.w,y=I.y+g.next()*I.h,rr=g.range(14,46);c.fillStyle='rgba(110,92,70,.55)';ell(c,x,y,rr,rr*0.7);c.fill();}
      for(let i=0;i<I.w*I.h/40;i++){const x=I.x+g.next()*I.w,y=I.y+g.next()*I.h;if(!Ground.inClip(clip,x,y))continue;if(g.chance(.5)){c.fillStyle=g.pick(['#4f7a3a','#5f8a42','#3f6a31','#7a8a3a']);c.fillRect(x,y,1,2.5);}}
      c.restore();});
    this.building({x:I.x+20,y:I.y+I.h-14-100,w:170,d:100,h:132,style:'apartment',derelict:true,name:'Edifício Esperança'});
    this.building({x:I.x+I.w-176,y:I.y+60,w:160,d:110,h:62,style:'warehouse',derelict:true,doors:2,name:'Têxtil Aurora'});
    this.building({x:I.x+I.w-150,y:I.y+I.h-14-80,w:130,d:80,h:70,style:'commercial',derelict:true});
    for(let i=0;i<3;i++)this.scatter({x:I.x+30,y:I.y+30,w:I.w-60,h:I.h-160},1,(x,y)=>this.vehicle(x,y,r.pick(['left','right','up']),'wreck'),48,10);
    for(let i=0;i<7;i++){this.scatter({x:I.x+20,y:I.y+20,w:I.w-40,h:I.h-40},1,(x,y)=>{const v=r.int(0,2),rad=r.range(12,16),spr=cached('rubble:'+v,()=>makeSprite(40,32,c=>Art.rubble(c,v*71+5)));
      this.obj({kind:'rubble',x,y,r:rad,h:8,shadow:'round',sprite:spr,sx:x-20,sy:y-22,name:'Entulho',material:'entulho',mass:rad*40,mobility:'pesado',inspect:{k:'Destroços',t:'Entulho',d:'Restos de concreto e ferragens retorcidas.'}});},30,8);}
    for(let i=0;i<5;i++)this.scatter({x:I.x+30,y:I.y+30,w:I.w*0.5,h:I.h*0.45},1,(x,y)=>{const h=Math.round(r.range(26,52)),spr=makeSprite(16,h+24,c=>{c.translate(0,8);Art.pillar(c,h,i*31+7);});
      this.obj({kind:'pillar',rect:{x:x-8,y:y-8,w:16,h:16},h,occludes:true,sprite:spr,sx:x-8,sy:y-8-h-8,name:'Pilar',material:'concreto',mass:h*90,mobility:'fixo',inspect:{k:'Destroços',t:'Pilar partido',d:'Coluna de concreto de uma obra nunca terminada.'}});},18,14);
    this.scatterTrees({x:I.x+16,y:I.y+16,w:I.w-32,h:I.h-32},6,12,()=>({type:r.chance(.6)?DEAD:TREE_TYPES[4]}));
    this.scatter({x:I.x+10,y:I.y+10,w:I.w-20,h:I.h-20},14,(x,y)=>this.bush(x,y,{type:BUSHES[0],r:r.range(6,10)}),10,4);
    this.fenceRun(I.x+6,I.y+6,I.x+I.w-6,{fallen:true});
    const sg=cached('signInterd',()=>makeSprite(28,30,c=>Art.plaque(c,'PERIGO')));
    this.obj({kind:'sign',x:I.x+12,y:I.y+I.h/2,r:2,h:28,shadow:'pole',shadowR:1,sprite:sg,sx:I.x-2,sy:I.y+I.h/2-30,name:'Placa',material:'metal',mass:20,mobility:'ancorado',inspect:{k:'Sinalização',t:'Placa de perigo',d:'“Perigo: risco de desabamento.” A tinta está quase apagada.'}});
  }
  magicRuins(b){
    const I=b.inner,r=this.rng,W=this.w,sd=this.seed(),cx=I.x+I.w/2+6,cy=I.y+I.h/2+14,R=70;
    W.ground(2,I,(c,clip)=>Ground.forest(c,I,sd,clip));
    this.trail([[cx-6,I.y],[cx-14,I.y+50],[cx+6,cy-R-40],[cx,cy-R+4]],22,'#8f8670');
    this.trail([[I.x,cy+30],[I.x+60,cy+40],[cx-R-50,cy+10],[cx-R+4,cy]],22,'#8f8670');
    const ps=this.seed();
    W.ground(5,{x:cx-R-30,y:cy-R-30,w:R*2+60,h:R*2+60},c=>{
      const g=new RNG(ps);
      for(let i=0;i<70;i++){const a=g.next()*TAU,d=R+g.range(4,26);const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*0.95;c.fillStyle=g.pick(['#9a9381','#8a8372','#a8a18e']);c.save();c.translate(x,y);c.rotate(g.next());c.fillRect(-5,-4,g.range(7,12),g.range(6,9));c.restore();}
      c.fillStyle='#6f6a5c';c.beginPath();c.arc(cx,cy+3,R+4,0,TAU);c.fill();
      c.fillStyle='#a39c89';c.beginPath();c.arc(cx,cy,R+2,0,TAU);c.fill();c.fillStyle='#b7b09c';c.beginPath();c.arc(cx,cy-2,R-6,0,TAU);c.fill();
      c.strokeStyle='rgba(60,55,45,.35)';c.lineWidth=1;for(let k=0;k<24;k++){const a=k/24*TAU;c.beginPath();c.moveTo(cx+Math.cos(a)*(R-24),cy-2+Math.sin(a)*(R-24));c.lineTo(cx+Math.cos(a)*(R-6),cy-2+Math.sin(a)*(R-6));c.stroke();}
      for(const rr of[R-6,R-24,R-44]){if(rr<=2)continue;c.beginPath();c.arc(cx,cy-2,rr,0,TAU);c.stroke();}
      c.strokeStyle='rgba(70,40,50,.55)';c.lineWidth=1.4;c.beginPath();for(let k=0;k<=7;k++){const a=-Math.PI/2+k*3/7*TAU;const x=cx+Math.cos(a)*(R-26),y=cy-2+Math.sin(a)*(R-26);k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
      c.strokeStyle='rgba(70,40,50,.6)';c.lineWidth=0.9;for(let k=0;k<18;k++){const a=k/18*TAU;glyph(c,cx+Math.cos(a)*(R-15),cy-2+Math.sin(a)*(R-15),6,ps+k);}
      c.strokeStyle='rgba(40,30,25,.5)';c.lineWidth=1.2;for(let i=0;i<7;i++){let a=g.next()*TAU,x=cx+Math.cos(a)*g.range(5,R*0.6),y=cy+Math.sin(a)*g.range(5,R*0.6);c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++){a+=g.range(-.6,.6);x+=Math.cos(a)*9;y+=Math.sin(a)*9;c.lineTo(x,y);}c.stroke();}
      for(let i=0;i<90;i++){const a=g.next()*TAU,d=Math.sqrt(g.next())*R;c.fillStyle=g.chance(.7)?'rgba(76,110,52,.55)':'rgba(96,132,60,.5)';c.beginPath();c.arc(cx+Math.cos(a)*d,cy-2+Math.sin(a)*d,g.range(1,4),0,TAU);c.fill();}
      c.fillStyle='#7a735f';c.fillRect(cx-16,cy-R-8,32,10);c.fillStyle='#968f7a';c.fillRect(cx-16,cy-R-8,32,3);
    });
    W.groundFx.push({b:{x:cx-R,y:cy-R,w:R*2,h:R*2},draw:(c,t)=>{const p=0.5+0.5*Math.sin(t*0.9);c.save();c.globalCompositeOperation='lighter';
      c.strokeStyle=`rgba(255,60,110,${0.08+0.1*p})`;c.lineWidth=2;c.beginPath();c.arc(cx,cy-2,R-15,0,TAU);c.stroke();
      c.strokeStyle=`rgba(170,90,255,${0.06+0.08*(1-p)})`;c.lineWidth=1.4;c.beginPath();for(let k=0;k<=7;k++){const a=-Math.PI/2+k*3/7*TAU+t*0.02;const x=cx+Math.cos(a)*(R-26),y=cy-2+Math.sin(a)*(R-26);k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
      const g=c.createRadialGradient(cx,cy-2,0,cx,cy-2,R);g.addColorStop(0,`rgba(255,70,120,${0.07*p})`);g.addColorStop(1,'rgba(255,70,120,0)');c.fillStyle=g;c.beginPath();c.arc(cx,cy-2,R,0,TAU);c.fill();c.restore();}});
    W.clear.push({x:cx-R-10,y:cy-R-14,w:R*2+20,h:R*2+24});
    W.regions.push({x:cx-R,y:cy-R,w:R*2,h:R*2,name:'Plataforma Circular · Ruínas Antigas',kind:'platform'});
    // anel de colunas
    for(let k=0;k<8;k++){const a=(k*45+22.5)*Math.PI/180,x=cx+Math.cos(a)*(R+28),y=cy+Math.sin(a)*(R+22);
      if(k===2||k===5){const ds=cached('drum'+k,()=>makeSprite(34,22,c=>Art.drum(c,k*13)));this.obj({kind:'columnDrum',rect:{x:x-15,y:y-6,w:30,h:14},h:12,sprite:ds,sx:x-15,sy:y-16,name:'Tambor de coluna',material:'pedra',mass:2600,mobility:'pesado',inspect:{k:'Ruínas Antigas',t:'Tambor de coluna caído',d:'Segmento de coluna tombado, coberto de musgo.'}});continue;}
            const broken=r.chance(.55),h=broken?Math.round(r.range(22,46)):Math.round(r.range(58,70)),rr=8,runes=r.chance(.4);
      const spr=makeSprite(rr*2+6,h+14,c=>Art.column(c,{r:rr,h,broken,runes,seed:k*37+11}));
      this.obj({kind:'column',x,y,r:rr,h,shadow:'round',occludes:true,sprite:spr,sx:x-rr-3,sy:y-h-10,name:'Coluna antiga',material:'pedra',mass:h*80,mobility:'fixo',
        inspect:{k:'Ruínas Antigas',t:broken?'Coluna partida':'Coluna antiga',d:runes?'Coluna de pedra com inscrições que parecem brilhar levemente.':'Coluna de pedra de origem desconhecida, envolta por trepadeiras.'}});
    }
    const wall=(x,y,w,h,seed)=>{const spr=makeSprite(w,h+14,c=>Art.ruinWall(c,w,h,seed));this.obj({kind:'ruinWall',rect:{x,y,w,h:12},h,occludes:true,sprite:spr,sx:x,sy:y-h,name:'Muralha antiga',material:'pedra',mass:w*h*6,mobility:'fixo',inspect:{k:'Ruínas Antigas',t:'Muralha em ruínas',d:'Restos de uma muralha de pedra com símbolos gravados.'}});};
    wall(I.x+40,I.y+70,96,40,5);wall(I.x+I.w-150,I.y+60,110,46,9);wall(I.x+50,I.y+I.h-70,120,34,13);wall(I.x+I.w-140,I.y+I.h-80,96,30,17);
    const ob=(x,y,h,s)=>{const spr=makeSprite(16,h+16,c=>Art.obelisk(c,h,s));this.obj({kind:'obelisk',rect:{x:x-7,y:y-4,w:14,h:8},h:h+10,occludes:true,sprite:spr,sx:x-8,sy:y-h-12,name:'Pedra rúnica',material:'pedra',mass:5000,mobility:'fixo',inspect:{k:'Ruínas Antigas',t:'Pedra rúnica',d:'Monólito com inscrições místicas. Os símbolos não pertencem a nenhum idioma conhecido.'}});};
    ob(cx-R-70,cy-R-10,46,3);ob(cx+R+76,cy+R-4,52,7);
    this.scatter({x:I.x+20,y:I.y+30,w:I.w-40,h:I.h-50},4,(x,y)=>{const v=r.int(0,2),spr=cached('ruinRubble'+v,()=>makeSprite(40,32,c=>Art.rubble(c,v*29+101)));this.obj({kind:'rubble',x,y,r:12,h:8,shadow:'round',sprite:spr,sx:x-20,sy:y-22,name:'Pedras',material:'pedra',mass:900,mobility:'pesado',inspect:{k:'Ruínas Antigas',t:'Pedras talhadas',d:'Blocos de pedra antigos espalhados pela vegetação.'}});},26,8);
    // floresta ao redor
    const ring=()=>({type:r.chance(.45)?ANCIENT:r.chance(.5)?PINE:TREE_TYPES[1],r:r.range(18,26)});
    this.scatterTrees({x:I.x+10,y:I.y+16,w:I.w-20,h:I.h-24},26,10,ring);
    this.scatter({x:I.x+10,y:I.y+10,w:I.w-20,h:I.h-20},26,(x,y)=>this.bush(x,y,{type:r.pick([BUSHES[0],BUSHES[3]]),r:r.range(7,11)}),10,4);
    const fs=this.seed();W.ground(6,I,c=>{const g=new RNG(fs);for(let i=0;i<70;i++){const x=I.x+g.next()*I.w,y=I.y+g.next()*I.h;c.strokeStyle='rgba(70,120,60,.8)';c.lineWidth=1;for(let k=0;k<5;k++){const a=-Math.PI/2+(k-2)*0.45;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*4,y+Math.sin(a)*4,x+Math.cos(a)*8,y+Math.sin(a)*6);c.stroke();}}
      for(let i=0;i<40;i++){const x=I.x+g.next()*I.w,y=I.y+g.next()*I.h;c.fillStyle='#d8cfc0';c.fillRect(x,y,1.2,2.5);c.fillStyle=g.chance(.5)?'#c0392b':'#b49be0';ell(c,x+0.6,y,2.2,1.3);c.fill();}});
    W.atmos.push({x:I.x-30,y:I.y-30,w:I.w+60,h:I.h+60,core:I,kind:'ruins',cx,cy});
    this.sign(cx+22,I.y+10,'warning','?',{k:'Sinalização',t:'Placa antiga',d:'“Ruínas Antigas — acesso por conta e risco.” Reservado para rituais e feitiçaria futuros.'});
  }
  /* --- objetos leves, médios, pesados e naturais distribuídos pela cidade --- */
  heavyStatic(kind,x,y){
    if(kind==='dumpster'){const spr=cached('dumpster',()=>makeSprite(44,42,c=>{c.translate(2,2);c.fillStyle='#2f6b4f';c.fillRect(0,18,40,20);c.fillStyle='rgba(0,0,0,.18)';for(let x=3;x<40;x+=5)c.fillRect(x,18,1.2,20);c.fillStyle='#24543e';c.fillRect(0,34,40,4);
      c.fillStyle='#3a7a5a';c.fillRect(0,0,40,18);c.fillStyle='#2a2d31';c.fillRect(2,2,36,14);c.fillStyle='#6a5a4a';for(let i=0;i<10;i++)c.fillRect(4+(i*7)%32,3+(i*5)%10,5,3);c.fillStyle='#e0b23a';c.fillRect(0,22,40,2);c.fillStyle='#1d1d1f';c.fillRect(2,37,5,3);c.fillRect(33,37,5,3);}));
      const rect={x:x-20,y:y-9,w:40,h:18};return this.obj({kind:'dumpster',rect,h:20,occludes:true,sprite:spr,sx:rect.x-2,sy:rect.y-20-2,name:'Caçamba',material:'metal',mass:1400,mobility:'pesado',inspect:{k:'Objeto pesado · Metal',t:'Caçamba de entulho',d:'Caçamba metálica de 1,4 t com restos de obra.'}});}
    if(kind==='rock'){const v=this.rng.int(0,2),r=[10,13,9][v],spr=cached('rock'+v,()=>makeSprite(r*2+6,r*2+4,c=>{const g=new RNG(v*17+3);c.fillStyle='#7e786a';c.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,rr=r*g.range(0.8,1.05);c.lineTo(r+3+Math.cos(a)*rr,r+2+Math.sin(a)*rr*0.85);}c.closePath();c.fill();
      c.fillStyle='#9a9384';c.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU,rr=r*g.range(0.5,0.7);c.lineTo(r+1+Math.cos(a)*rr,r-1+Math.sin(a)*rr*0.7);}c.closePath();c.fill();c.fillStyle='rgba(76,110,52,.7)';for(let i=0;i<8;i++){c.beginPath();c.arc(r+3+g.range(-r,r)*0.7,r+2+g.range(-r,r)*0.5,g.range(1,2.5),0,TAU);c.fill();}}));
      return this.obj({kind:'rock',x,y,r:r*0.8,h:r,shadow:'round',sprite:spr,sx:x-r-3,sy:y-r*1.6-2,name:'Rocha',material:'pedra',mass:r*r*r*2.6,mobility:'pesado',inspect:{k:'Elemento natural · Pedra',t:'Rocha',d:'Rocha grande e coberta de musgo.'}});}
    if(kind==='stoneBlock'){const spr=cached('sblock',()=>makeSprite(28,40,c=>{c.fillStyle='#8a8372';c.fillRect(0,18,28,20);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(22,18,6,20);c.fillStyle='#aaa391';c.fillRect(0,0,28,18);c.strokeStyle='rgba(60,55,45,.4)';c.lineWidth=0.8;c.strokeRect(2,2,24,14);
      c.strokeStyle=rgba(RUNE_GLOW,.45);glyph(c,14,9,7,99);c.fillStyle='rgba(76,110,52,.7)';for(let i=0;i<10;i++)c.fillRect((i*7)%26,30+(i%3)*2,3,2);}));
      const rect={x:x-14,y:y-9,w:28,h:18};return this.obj({kind:'stoneBlock',rect,h:18,sprite:spr,sx:rect.x,sy:rect.y-18,name:'Bloco de pedra',material:'pedra',mass:9000,mobility:'pesado',inspect:{k:'Objeto pesado · Pedra',t:'Grande bloco de pedra',d:'Bloco talhado de 9 t, com um símbolo gravado.'}});}
  }
  scatterObjects(){
    const r=this.rng,W=this.w,put=(rect,n,k,o,margin=6)=>this.scatter(rect,n,(x,y)=>this.spawn(k,x,y,typeof o==='function'?o():o),10,margin);
    const bottle=()=>({colors:{body:r.pick(['#3f8a5a','#7a4a1f','#4a7aa0','#2f6b4f'])}});
    for(const b of W.blocks){const I=b.inner,t=b.plan.t;
      if(t==='houses'||t==='aptHouses'){for(const e of W.entities)if(e.kind==='building'&&e.style==='house'&&e.doorX&&inRect(I,e.x,e.y)&&r.chance(.55)){const x=e.doorX+(r.chance(.5)?-14:14),y=e.fy+e.d+7;if(W.isFree({x:x-4,y:y-4,w:8,h:8},2))this.spawn('vase',x,y);}
        put(I,2,'bottle',bottle);put(I,2,'stone');}
      else if(t==='shopsLot'||t==='downtown'){put({x:I.x+10,y:I.y+10,w:I.w-20,h:I.h-20},4,'cardboard');put({x:I.x+10,y:I.y+10,w:I.w-20,h:I.h-20},3,'cone');put(I,2,'bottle',bottle);
        if(t==='shopsLot')this.scatter({x:I.x+20,y:I.y+I.h*0.45,w:I.w-40,h:30},1,(x,y)=>this.heavyStatic('dumpster',x,y),46,8);}
      else if(t==='market'){put({x:I.x+20,y:I.y+232,w:I.w-40,h:30},5,'crate');put({x:I.x+20,y:I.y+60,w:I.w-40,h:40},4,'cardboard');}
      else if(t==='towers'){put(I,3,'cardboard');put(I,2,'bottle',bottle);}
      else if(t==='plaza'){put(I,4,'bottle',bottle);put(I,3,'vase');}
      else if(t==='industrial'){put(I,5,'crate');put(I,5,'cone');put(I,5,'brick');this.scatter({x:I.x+260,y:I.y+200,w:150,h:60},1,(x,y)=>this.heavyStatic('dumpster',x,y),46,8);}
      else if(t==='factory'){put(I,5,'brick');put(I,3,'cone');put(I,3,'crate');}
      else if(t==='parking'){put({x:I.x+250,y:I.y+10,w:I.w-260,h:200},4,'cone');put(I,2,'cardboard');}
      else if(t==='abandoned'){put(I,7,'bottle',bottle);put(I,7,'brick');put(I,5,'stone');put(I,3,'cardboard');put(I,2,'crate');for(let i=0;i<2;i++)this.scatter({x:I.x+30,y:I.y+40,w:I.w-60,h:I.h-80},1,(x,y)=>this.heavyStatic('dumpster',x,y),46,10);}
      else if(t==='park'||t==='parkPond'){put(I,5,'stone');this.scatter({x:I.x+20,y:I.y+20,w:I.w-40,h:I.h-40},3,(x,y)=>this.heavyStatic('rock',x,y),28,10);put(I,2,'bottle',bottle);}
      else if(t==='magicRuins'){put(I,7,'stone');this.scatter({x:I.x+20,y:I.y+30,w:I.w-40,h:I.h-50},3,(x,y)=>this.heavyStatic('stoneBlock',x,y),30,10);this.scatter({x:I.x+20,y:I.y+30,w:I.w-40,h:I.h-50},3,(x,y)=>this.heavyStatic('rock',x,y),28,10);}
    }
  }
  /* --- mobiliário das calçadas e cruzamentos --- */
  intersectionFurniture(){
    for(const I of this.w.intersections){
      const o=7,pts=[[I.x-o,I.y-o,'ns'],[I.x+I.w+o,I.y-o,'ew'],[I.x+I.w+o,I.y+I.h+o,'ns'],[I.x-o,I.y+I.h+o,'ew']];
      for(const[x,y,ax]of pts)this.trafficLight(x,y,ax);
      this.sign(I.x+I.w+o+20,I.y-o,'street',I.hr.short,{k:'Sinalização',t:I.hr.name,d:`Placa de rua no cruzamento com ${I.vr.name}.`});
      this.sign(I.x-o-20,I.y+I.h+o,'street',I.vr.short,{k:'Sinalização',t:I.vr.name,d:`Placa de rua no cruzamento com ${I.hr.name}.`});
    }
  }
  streetFurniture(){
    const r=this.rng;
    for(const b of this.w.blocks){
      const green=['houses','aptHouses','plaza','park','parkPond','magicRuins'].includes(b.plan.t),comm=['shopsLot','downtown','towers','market'].includes(b.plan.t);
      const sides=[['n',b.x,b.y+5,1,0],['s',b.x,b.y+b.h-5,1,0],['w',b.x+5,b.y,0,1],['e',b.x+b.w-5,b.y,0,1]];
      for(const[s,x0,y0,dx,dy]of sides){if(!b.sides[s])continue;
        const len=dx?b.w:b.h;
        for(let t=56;t<len-46;t+=150){const jt=t+r.range(-8,8),x=x0+dx*jt,y=y0+dy*jt;
          if(this.w.isFree({x:x-3,y:y-3,w:6,h:6},3))this.lamp(x,y);
          const t2=jt+75;if(t2>len-46)continue;const x2=x0+dx*t2,y2=y0+dy*t2;
          if((green||comm)&&r.chance(.8)){if(this.w.isFree({x:x2-4,y:y2-4,w:8,h:8},3)){this.w.ground(6,{x:x2-7,y:y2-7,w:14,h:14},c=>{c.fillStyle='#4a3828';c.fillRect(x2-6,y2-6,12,12);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x2-6,y2-6,12,1.4);});this.tree(x2,y2,{r:r.range(13,17),trunk:3});}}
          else if(r.chance(.45)&&this.w.isFree({x:x2-5,y:y2-5,w:10,h:10},2))this.bin(x2,y2,comm&&r.chance(.5)?'#2c5aa0':undefined);
        }
        if(s==='s'||s==='e'){const x=x0+dx*40,y=y0+dy*40;if(this.w.isFree({x:x-4,y:y-4,w:8,h:8},2))this.hydrant(x,y);}
        const road=this.w.roads.find(rd=>rd.kind==='avenue'&&(s==='s'?rd.dir==='h'&&rd.y===b.y+b.h:s==='n'?rd.dir==='h'&&rd.y+rd.h===b.y:s==='e'?rd.dir==='v'&&rd.x===b.x+b.w:rd.dir==='v'&&rd.x+rd.w===b.x));
        if(road){const t=len*0.5+20,x=x0+dx*t,y=y0+dy*t;if(this.w.isFree({x:x-3,y:y-3,w:6,h:6},3))this.sign(x,y,'speed','50',{k:'Sinalização',t:'Velocidade máxima 50 km/h',d:`Limite de velocidade da ${road.name}.`});}
      }
    }
  }
  curbParking(){
    const r=this.rng,W=this.w;
    for(const road of W.roads){if(road.kind!=='street')continue;
      const zones=W.intersections.filter(i=>i.hr===road||i.vr===road).map(i=>expand(i,58));
      const len=road.dir==='h'?W.width:W.height;
      for(let t=34;t<len-34;t+=58){if(!r.chance(.45))continue;
        for(const side of[0,1]){if(!r.chance(.55))continue;
          let cx,cy;const vert=road.dir==='v';
          if(road.dir==='h'){cx=t;cy=side?road.y+road.h-12:road.y+12;}else{cy=t;cx=side?road.x+road.w-12:road.x+12;}
          const rect=vert?{x:cx-11,y:cy-26,w:22,h:52}:{x:cx-26,y:cy-11,w:52,h:22};
          if(zones.some(z=>overlap(z,rect)))continue;
          const blk=W.blocks.find(bk=>overlap(expand(bk,30),rect)&&['industrial','factory'].includes(bk.plan.t));
          this.vehicle(cx,cy,vert?(side?'up':'down'):(side?'left':'right'),blk&&r.chance(.4)?'van':undefined);
        }
      }
    }
  }
  makeRegions(){
    const W=this.w,special=W.regions.slice();W.regions.length=0;
    for(const s of special.filter(s=>s.kind==='platform'||s.kind==='test'))W.regions.push(s);
    for(const i of W.intersections)W.regions.push({x:i.x,y:i.y,w:i.w,h:i.h,name:i.name,kind:'intersection'});
    for(const l of special.filter(s=>s.kind==='lot'))W.regions.push(l);
    for(const b of W.blocks)W.regions.push({x:b.x,y:b.y,w:b.w,h:b.h,name:b.plan.n,kind:b.plan.t});
    for(const r of W.roads)W.regions.push({x:r.x,y:r.y,w:r.w,h:r.h,name:r.name,kind:'road'});
  }
}
