/* ---------- 5. ARTE: SPRITES PRÉ-RENDERIZADOS ---------- */
const SPR=CONFIG.render.spriteScale;
function makeSprite(w,h,paint){const cv=makeCanvas(w*SPR,h*SPR),c=cv.getContext('2d');c.scale(SPR,SPR);paint(c);return{canvas:cv,w,h};}
const SpriteCache=new Map();
function cached(key,fn){let s=SpriteCache.get(key);if(!s){s=fn();SpriteCache.set(key,s);}return s;}
const PAL={terrain:'#46553d',sidewalk:'#a19b91',curb:'#cfc9be',asphalt:'#3b3d43',grass:'#5b8944',paving:'#b8ad9b',dirt:'#6e5c49',concrete:'#9d9a93',forest:'#3d5a35',mark:'rgba(240,236,226,.9)',yellow:'#e2b03a'};
const PALETTES={
  house:{walls:['#ece0c8','#dfc8a6','#cddbc9','#ebcdc2','#d2dce6','#f1e6ca','#ddcbdc','#c9b79f'],roofs:['#a8553e','#934b3a','#6c707a','#7f5c48','#a04136','#5d6b78','#8a6a4a'],doors:['#6b4430','#3f4f63','#8a2f2f','#2f5a46','#5a3f6a','#f0ebe0'],trims:['#2f5a46','#7a2f2f','#3f4f63','#6b4430','#a77b3a','#f0ebe0'],curtains:['#e2d6bc','#c8d6e2','#e2c0c0',null]},
  apartment:{walls:['#ddd2c0','#c3baaf','#cbad91','#acbac3','#dac6a5','#bca69a','#e2ddd3','#9fb0a6'],accents:['#8a5a44','#4f6273','#a98a5a','#6e7b62','#b26a4f'],roofs:['#7a7772','#6d6b67','#85807a'],glass:['#5d7488','#4f6578','#667f8f','#566d7d']},
  commercial:{walls:['#dcd7cd','#c8bca9','#b9a996','#a3abb1','#d3c5b1','#e6dccb','#8f8a84'],awnings:['#c0392b','#2e7d6b','#2c5aa0','#d68a1c','#7a3e9d','#3a3a3a','#1f7a8c'],signs:['#22313f','#6b1f2a','#1f4d3c','#3a2a55','#7a4a12','#a8222f'],glass:['#40586b','#3a5163','#4a5f6e'],roofs:['#78756f','#6d6b66','#828079']},
  tower:{glass:['#3d5f78','#2f5168','#4b6f80','#3a4d6e','#5a5a4a','#2e5a5a'],walls:['#c9ccd0','#9da4ab','#d8d2c4'],roofs:['#6f7377','#64686c']},
  warehouse:{walls:['#a8b0b6','#b9b2a0','#8fa0ad','#c2c4c0','#9aa58f'],accents:['#c0392b','#2c5aa0','#d68a1c','#2e7d6b'],roofs:['#8a959c','#7d8a92']},
};
const SHOP_NAMES=['Café Aurora','Farmácia Vida','Padaria Trigo','Livraria Sol','Ótica Visão','Barbearia','Lavanderia','Floricultura','Pizzaria Forno','Papelaria','Academia','Doceria Mel','Pet Shop','Eletro Max','Banco Horizonte','Sorveteria','Mercadinho','Restaurante','Sapataria','Joalheria','Lanchonete','Moda Rio'];
const APT_NAMES=['Aurora','Bela Vista','Jardins','Horizonte','Primavera','Atlântico','Solar','Monte Verde','Ipanema','Itaúna','Copacabana','Mirante'];
const IND_NAMES=['Metalúrgica Faísca','Logística Norte','Transportes Rota','Armazém Central','Têxtil Aurora','Distribuidora Leste'];
const RUNE_GLOW='#ff3d6e';
function glyph(c,x,y,s,seed){
  const g=new RNG(seed);c.beginPath();
  const n=g.int(2,4);for(let i=0;i<n;i++){const t=g.int(0,3);
    if(t===0){c.moveTo(x+g.range(-s,s)*0.5,y-s*0.5);c.lineTo(x+g.range(-s,s)*0.5,y+s*0.5);}
    else if(t===1){c.moveTo(x-s*0.5,y+g.range(-s,s)*0.4);c.lineTo(x+s*0.5,y+g.range(-s,s)*0.4);}
    else if(t===2){c.moveTo(x+s*0.35,y);c.arc(x,y,s*0.35,0,Math.PI*g.range(0.8,1.8));}
    else{c.moveTo(x-s*0.4,y+s*0.4);c.lineTo(x,y-s*0.45);c.lineTo(x+s*0.4,y+s*0.4);}}
  c.stroke();
}
const Art={
  window(c,x,y,w,h,glass,o={}){
    c.fillStyle='rgba(242,238,228,.95)';c.fillRect(x-1.2,y-1.2,w+2.4,h+2.4);
    if(o.boarded){c.fillStyle='#3a2f26';c.fillRect(x,y,w,h);c.fillStyle='#8a6a48';c.save();c.translate(x+w/2,y+h/2);c.rotate(-0.4);c.fillRect(-w*0.7,-1.5,w*1.4,3);c.rotate(0.8);c.fillRect(-w*0.7,-1.5,w*1.4,3);c.restore();return;}
    c.fillStyle=glass;c.fillRect(x,y,w,h);
    if(o.curtain){c.fillStyle=o.curtain;c.fillRect(x,y,w*0.28,h);c.fillRect(x+w*0.72,y,w*0.28,h);}
    if(o.lit){c.fillStyle='rgba(255,212,140,.4)';c.fillRect(x,y+h*0.4,w,h*0.6);}
    if(o.broken){c.fillStyle='#121518';c.beginPath();c.moveTo(x+w*0.25,y);c.lineTo(x+w*0.75,y+h*0.45);c.lineTo(x+w*0.35,y+h);c.lineTo(x,y+h);c.lineTo(x,y);c.closePath();c.fill();}
    else{c.fillStyle='rgba(255,255,255,.24)';c.beginPath();c.moveTo(x,y);c.lineTo(x+w*0.55,y);c.lineTo(x,y+h*0.65);c.closePath();c.fill();}
    c.fillStyle='rgba(242,238,228,.85)';c.fillRect(x+w/2-0.5,y,1,h);if(h>12)c.fillRect(x,y+h*0.42,w,0.9);
    c.fillStyle='rgba(250,248,240,.95)';c.fillRect(x-1.8,y+h+0.8,w+3.6,1.4);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x-1.8,y+h+2.2,w+3.6,1.3);
  },
  shadeFacade(c,w,fy,h){
    const g=c.createLinearGradient(0,fy,0,fy+h);g.addColorStop(0,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(0,0,0,.24)');c.fillStyle=g;c.fillRect(0,fy,w,h);
    c.fillStyle='rgba(0,0,0,.16)';c.fillRect(w-4,fy,4,h);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(0,fy,2,h);
    c.fillStyle='rgba(0,0,0,.38)';c.fillRect(0,fy,w,2);
  },
  building(c,b){
    const rng=new RNG(b.seed);
    if(b.style==='house')return this.house(c,b,rng);
    const{w,d,h,pal}=b,fy=d;
    c.fillStyle=pal.wall;c.fillRect(0,fy,w,h);
    ({tower:'towerFacade',commercial:'shopFacade',market:'marketFacade',warehouse:'warehouseFacade',factory:'factoryFacade',garage:'garageFacade'})[b.style]?
      this[({tower:'towerFacade',commercial:'shopFacade',market:'marketFacade',warehouse:'warehouseFacade',factory:'factoryFacade',garage:'garageFacade'})[b.style]](c,b,rng):this.aptFacade(c,b,rng);
    if(b.derelict)this.decay(c,b,rng);
    this.shadeFacade(c,w,fy,h);
    if(b.style==='market'||b.style==='warehouse')this.metalRoof(c,b,rng);
    else if(b.style==='factory')this.sawRoof(c,b,rng);
    else if(b.style==='garage')this.deckRoof(c,b,rng);
    else this.flatRoof(c,b,rng);
    if(b.derelict)this.roofDecay(c,b,rng);
  },
  roofKit(c,rng,w,d,n){
    for(let i=0;i<n;i++){
      const t=rng.next(),ex=rng.range(9,Math.max(10,w-26)),ey=rng.range(9,Math.max(10,d-22));
      if(t<.45){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(ex+3,ey+3,14,10);c.fillStyle='#a3a8ad';c.fillRect(ex,ey,14,10);c.fillStyle='#c6cacd';c.fillRect(ex,ey,14,2.2);c.fillStyle='#3d4247';c.beginPath();c.arc(ex+7,ey+6,2.8,0,TAU);c.fill();c.strokeStyle='#5d6267';c.lineWidth=0.6;c.beginPath();c.moveTo(ex+4.2,ey+6);c.lineTo(ex+9.8,ey+6);c.moveTo(ex+7,ey+3.2);c.lineTo(ex+7,ey+8.8);c.stroke();}
      else if(t<.7){const r=rng.range(5,8);c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.arc(ex+r+3,ey+r+2,r,0,TAU);c.fill();c.fillStyle='#cbc5b8';c.beginPath();c.arc(ex+r,ey+r,r,0,TAU);c.fill();c.fillStyle='#e2ddd2';c.beginPath();c.arc(ex+r-1.5,ey+r-1.5,r*0.55,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=0.7;c.beginPath();c.arc(ex+r,ey+r,r*0.8,0,TAU);c.stroke();}
      else if(t<.85){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(ex+2,ey+2,10,10);c.fillStyle='#7f7b74';c.fillRect(ex,ey,10,10);c.strokeStyle='#5e5a54';c.lineWidth=1;c.strokeRect(ex+1.5,ey+1.5,7,7);}
      else{c.strokeStyle='#4a4f55';c.lineWidth=0.8;c.beginPath();c.moveTo(ex,ey+12);c.lineTo(ex,ey-4);c.moveTo(ex-4,ey-1);c.lineTo(ex+4,ey-1);c.moveTo(ex-3,ey+3);c.lineTo(ex+3,ey+3);c.stroke();}
    }
  },
  flatRoof(c,b,rng){
    const{w,d,pal}=b,v=b.roofVar||0;
    c.fillStyle=pal.roof;c.fillRect(0,0,w,d);
    c.fillStyle='rgba(0,0,0,.05)';for(let y=5;y<d-3;y+=7)c.fillRect(3,y,w-6,1);
    c.fillStyle='rgba(255,255,255,.05)';for(let x=9;x<w-3;x+=18)c.fillRect(x,3,1,d-6);
    for(let i=0;i<w*d/400;i++){c.fillStyle=rng.chance(.5)?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';c.fillRect(rng.range(3,w-6),rng.range(3,d-6),rng.range(2,6),rng.range(2,5));}
    c.strokeStyle=shade(pal.roofHex||'#77746f',.28);c.lineWidth=3;c.strokeRect(1.5,1.5,w-3,d-3);
    c.fillStyle='rgba(0,0,0,.2)';c.fillRect(3,3,w-6,3);c.fillRect(3,3,3,d-6);
    if(v===1&&w>60&&d>40){const pw=Math.min(w*0.5,80),ph=Math.min(d*0.5,36),px=w-pw-8,py=8;
      for(let y=py;y<py+ph;y+=9)for(let x=px;x<px+pw;x+=13){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+1.5,y+1.5,12,8);c.fillStyle='#2a3f63';c.fillRect(x,y,12,8);c.strokeStyle='rgba(160,190,230,.5)';c.lineWidth=0.5;c.strokeRect(x+0.3,y+0.3,11.4,7.4);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x,y,12,1.5);}}
    if(v===2&&w>60&&d>40){const gx=8,gy=8,gw=w*0.45,gh=d-16;c.fillStyle='#5b7f45';c.fillRect(gx,gy,gw,gh);c.fillStyle='#8a7a5a';c.fillRect(gx,gy+gh*0.45,gw,4);
      for(let i=0;i<gw*gh/80;i++){c.fillStyle=rng.pick(['#3f6a31','#6c9a4c','#e2425c','#f2c33c']);c.beginPath();c.arc(gx+rng.next()*gw,gy+rng.next()*gh,rng.range(1,3),0,TAU);c.fill();}}
    if(v===3&&w>50){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(14,10,30,24);c.fillStyle='#bdb6a8';c.fillRect(8,6,30,22);c.fillStyle='#d6d0c4';c.fillRect(8,6,30,4);c.fillStyle='#7d776d';c.fillRect(16,14,8,8);}
    if(b.billboard&&w>70){const bw=Math.min(70,w-20),bx=(w-bw)/2;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(bx+6,d*0.5+4,bw,4);c.fillStyle='#4a4f55';c.fillRect(bx+8,d*0.5-14,2,18);c.fillRect(bx+bw-10,d*0.5-14,2,18);
      c.fillStyle='#f4efe4';c.fillRect(bx,d*0.5-30,bw,20);c.fillStyle=b.billboard;c.fillRect(bx+2,d*0.5-28,bw-4,16);c.fillStyle='#fff';c.font='bold 7px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(rng.pick(['NOVO SABOR','LIQUIDAÇÃO','VISITE O PARQUE','RÁDIO 98.1','SUPER OFERTA']),bx+bw/2,d*0.5-20);}
    this.roofKit(c,rng,w,d,Math.max(1,Math.floor(w*d/4500)));
  },
  metalRoof(c,b,rng){
    const{w,d}=b,base=b.style==='market'?'#7c8b95':(b.pal.roofHex||'#8a959c');c.fillStyle=base;c.fillRect(0,0,w,d);
    for(let x=0;x<w;x+=6){c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x,0,2,d);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(x+3,0,1.5,d);}
    if(b.style==='warehouse'){for(let x=20;x<w-20;x+=46){c.fillStyle='rgba(200,230,240,.55)';c.fillRect(x,8,10,d-16);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x,8,3,d-16);}
      for(let i=0;i<w/50;i++){const x=rng.range(10,w-14),y=rng.range(8,d-12);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc(x+2,y+2,4,0,TAU);c.fill();c.fillStyle='#b9c0c5';c.beginPath();c.arc(x,y,4,0,TAU);c.fill();c.fillStyle='#6a7277';c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill();}}
    c.fillStyle='rgba(255,255,255,.18)';c.fillRect(0,d*0.45,w,3);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,d-3,w,3);
  },
  sawRoof(c,b){
    const{w,d}=b,n=Math.max(3,Math.floor(d/18)),tw=d/n;
    for(let i=0;i<n;i++){const y=i*tw;c.fillStyle='#8b7f72';c.fillRect(0,y,w,tw*0.62);c.fillStyle='rgba(0,0,0,.1)';for(let x=0;x<w;x+=5)c.fillRect(x,y,1,tw*0.62);
      c.fillStyle='#9fc2d2';c.fillRect(0,y+tw*0.62,w,tw*0.38);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(0,y+tw*0.62,w,1.2);c.fillStyle='rgba(30,40,50,.35)';for(let x=0;x<w;x+=9)c.fillRect(x,y+tw*0.62,0.8,tw*0.38);}
    c.strokeStyle='#5f564c';c.lineWidth=2;c.strokeRect(1,1,w-2,d-2);
  },
  deckRoof(c,b,rng){
    const{w,d}=b;c.fillStyle='#5a5c61';c.fillRect(0,0,w,d);c.strokeStyle='#bdb7aa';c.lineWidth=3;c.strokeRect(1.5,1.5,w-3,d-3);
    c.fillStyle=PAL.mark;for(let x=14;x<w-30;x+=26){c.fillRect(x,6,1.2,34);c.fillRect(x,d-40,1.2,34);}
    for(let x=14;x<w-40;x+=26){if(rng.chance(.5))this.miniCar(c,x+3,8,rng);if(rng.chance(.5))this.miniCar(c,x+3,d-38,rng);}
    c.fillStyle='#ece8de';c.beginPath();const ax=w/2,ay=d/2;c.moveTo(ax-14,ay-2);c.lineTo(ax+6,ay-2);c.lineTo(ax+6,ay-6);c.lineTo(ax+14,ay);c.lineTo(ax+6,ay+6);c.lineTo(ax+6,ay+2);c.lineTo(ax-14,ay+2);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.3)';c.fillRect(w-34,d-30,30,30);c.fillStyle='#a49d90';c.fillRect(w-36,d-34,28,28);c.fillStyle='#c0b9ac';c.fillRect(w-36,d-34,28,4);
  },
  miniCar(c,x,y,rng){const col=rng.pick(CAR_COLORS)[0];c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+2,y+2,18,32);c.fillStyle=col;rrect(c,x,y,18,32,4);c.fill();c.fillStyle='#24303c';rrect(c,x+2,y+8,14,15,2);c.fill();c.fillStyle=shade(col,.1);c.fillRect(x+3,y+11,12,8);},
  decay(c,b,rng){
    const{w,d,h}=b,fy=d;c.fillStyle='rgba(120,110,95,.28)';c.fillRect(0,fy,w,h);
    for(let i=0;i<w/8;i++){const x=rng.range(0,w),y=fy+rng.range(0,h*0.6),l=rng.range(10,h*0.5);const g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(40,35,30,.35)');g.addColorStop(1,'rgba(40,35,30,0)');c.fillStyle=g;c.fillRect(x,y,rng.range(1.5,4),l);}
    for(let i=0;i<w/14;i++){const x=rng.range(0,w),hh=rng.range(h*0.2,h*0.85);c.strokeStyle=rng.pick(['#3f6a31','#4f7a3a','#2f5a2a']);c.lineWidth=1.2;c.beginPath();let px=x,py=fy+h;c.moveTo(px,py);while(py>fy+h-hh){px+=rng.range(-3,3);py-=rng.range(3,6);c.lineTo(px,py);}c.stroke();
      c.fillStyle='#4f7f3c';for(let k=0;k<hh/5;k++)c.fillRect(x+rng.range(-5,5),fy+h-rng.range(0,hh),2.4,2);}
    c.strokeStyle='rgba(30,25,20,.6)';c.lineWidth=0.8;for(let i=0;i<4;i++){c.beginPath();let x=rng.range(4,w-4),y=fy+rng.range(4,h*0.5);c.moveTo(x,y);for(let k=0;k<5;k++){x+=rng.range(-6,6);y+=rng.range(3,8);c.lineTo(x,y);}c.stroke();}
    c.lineWidth=1.6;for(let i=0;i<2;i++){c.strokeStyle=rng.pick(['#c0392b','#2c5aa0','#e0b23a','#7a3e9d']);c.beginPath();const x=rng.range(8,w-40),y=fy+h-rng.range(8,16);c.moveTo(x,y);for(let k=0;k<6;k++)c.quadraticCurveTo(x+k*5+2,y-6+rng.range(-2,2),x+k*5+5,y+rng.range(-3,3));c.stroke();}
  },
  roofDecay(c,b,rng){
    const{w,d}=b;for(let i=0;i<2;i++){const x=rng.range(10,w-40),y=rng.range(8,d-26),hw=rng.range(14,30),hh=rng.range(10,18);
      c.fillStyle='#141210';c.beginPath();c.moveTo(x,y);for(let k=0;k<8;k++){const a=k/8*TAU;c.lineTo(x+hw/2+Math.cos(a)*hw/2*rng.range(.7,1.1),y+hh/2+Math.sin(a)*hh/2*rng.range(.7,1.1));}c.closePath();c.fill();
      c.fillStyle='#6b665e';for(let k=0;k<6;k++)c.fillRect(x+rng.range(-6,hw+4),y+rng.range(-4,hh+4),rng.range(2,5),rng.range(2,4));}
    for(let i=0;i<w*d/300;i++){c.fillStyle=rng.chance(.6)?'rgba(70,110,50,.45)':'rgba(40,60,30,.35)';c.beginPath();c.arc(rng.range(2,w-2),rng.range(2,d-2),rng.range(1,4),0,TAU);c.fill();}
  },
  aptFacade(c,b,rng){
    const{w,d,h,pal}=b,fy=d,gf=26,fh=26,v=b.variant||0;
    const floors=Math.max(1,Math.floor((h-gf-8)/fh)),cols=Math.max(2,Math.floor((w-10)/24)),cw=(w-10)/cols;
    if(v===1){c.fillStyle=pal.accent;for(let k=1;k<cols;k+=3)c.fillRect(5+k*cw,fy+5,cw,h-gf-5);}
    if(v===3){c.fillStyle=shade(pal.wallHex,-.12);for(let k=0;k<=cols;k++)c.fillRect(3+k*cw,fy+4,3,h-gf-4);}
    for(let f=0;f<floors;f++){const y=fy+8+f*fh;
      for(let k=0;k<cols;k++){const x=5+k*cw+(cw-13)/2;
        this.window(c,x,y+3,13,15,pal.glass,{lit:rng.chance(.1),curtain:rng.chance(.3)?rng.pick(['#d8c9a8','#b8c8d8','#d8b0b0']):null,broken:b.derelict&&rng.chance(.45),boarded:b.derelict&&rng.chance(.25)});
        if(v===0&&k%2===0){c.fillStyle=shade(pal.wallHex,.35);c.fillRect(x-4,y+19,21,3.5);c.fillStyle='rgba(30,32,38,.65)';c.fillRect(x-4,y+12,21,1.2);for(let i=0;i<=5;i++)c.fillRect(x-4+i*4.1,y+12,0.8,7);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-4,y+22.5,21,1.5);if(rng.chance(.4)){c.fillStyle=rng.pick(['#4f8a3e','#e2425c','#f2c33c']);c.beginPath();c.arc(x+rng.range(-2,14),y+17,2.2,0,TAU);c.fill();}}
        else if(v!==2&&rng.chance(.22)){c.fillStyle='#dcdde0';c.fillRect(x+14,y+12,6,5);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+14,y+16.5,6,1);}
      }
      if(v===2){c.fillStyle='rgba(170,205,225,.38)';c.fillRect(3,y+14,w-6,8);c.fillStyle='rgba(245,245,245,.75)';c.fillRect(3,y+14,w-6,1);c.fillStyle=shade(pal.wallHex,.3);c.fillRect(2,y+22,w-4,3);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(2,y+25,w-4,1.4);}
      c.fillStyle='rgba(0,0,0,.09)';c.fillRect(0,y+fh-1,w,1);
    }
    c.fillStyle=shade(pal.wallHex,.3);c.fillRect(0,fy+2,w,3);
    const gy=fy+h-gf;c.fillStyle=shade(pal.wallHex,-.2);c.fillRect(0,gy,w,gf);c.fillStyle='rgba(0,0,0,.08)';for(let y=gy+4;y<gy+gf;y+=5)c.fillRect(0,y,w,0.8);
    const dx=Math.round(w/2-11);c.fillStyle='#2e3a46';c.fillRect(dx,gy+4,22,gf-4);c.fillStyle='rgba(160,200,230,.38)';c.fillRect(dx+2,gy+6,8,gf-8);c.fillRect(dx+12,gy+6,8,gf-8);c.fillStyle='#c9c2b2';c.fillRect(dx+10,gy+14,0.8,6);c.fillRect(dx+11.6,gy+14,0.8,6);
    c.fillStyle=shade(pal.wallHex,-.5);c.fillRect(dx-8,gy+1,38,3.5);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(dx-7,gy+4.5,36,2);
    c.fillStyle='#e8e2d2';c.font='bold 4.5px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText((b.name||'').replace('Edifício ','').toUpperCase(),w/2,gy-2.5);
    for(let x=8;x<w-18;x+=26){if(Math.abs(x+6-w/2)<26)continue;this.window(c,x,gy+7,13,11,pal.glass,{broken:b.derelict&&rng.chance(.5),boarded:b.derelict&&rng.chance(.3)});}
  },
  shopFacade(c,b,rng){
    const{w,d,h,pal}=b,fy=d,gf=30,upper=h-gf,v=b.variant||0,fh=24,bands=Math.max(0,Math.floor((upper-14)/fh));
    for(let i=0;i<bands;i++){const y=fy+7+i*fh;
      if(v===1){const n=Math.max(2,Math.floor((w-10)/22)),cw=(w-10)/n;for(let k=0;k<n;k++)this.window(c,5+k*cw+(cw-12)/2,y+2,12,14,pal.glass,{lit:rng.chance(.15),broken:b.derelict&&rng.chance(.4)});}
      else{c.fillStyle='rgba(240,235,226,.88)';c.fillRect(5,y-1,w-10,16);c.fillStyle=pal.glass;c.fillRect(6,y,w-12,14);c.fillStyle='rgba(240,235,226,.8)';for(let x=20;x<w-8;x+=14)c.fillRect(x,y,1.2,14);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(6,y,w-12,3.5);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(5,y+15,w-10,1.5);}
    }
    c.fillStyle=shade(pal.wallHex,-.25);c.fillRect(0,fy,w,4);c.fillStyle=shade(pal.wallHex,.2);c.fillRect(0,fy+4,w,1.5);
    const ay=fy+h-gf;
    if(upper>=24){const sy=ay-15;c.fillStyle=pal.sign;rrect(c,8,sy,w-16,12,2);c.fill();c.fillStyle='rgba(255,255,255,.15)';c.fillRect(9,sy+1,w-18,2);c.fillStyle='#fff';let fs=8.5;c.font=`bold ${fs}px "Segoe UI",sans-serif`;
      const txt=b.name.toUpperCase();while(c.measureText(txt).width>w-24&&fs>5){fs-=0.5;c.font=`bold ${fs}px "Segoe UI",sans-serif`;}
      c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,sy+6.5);}
    if(v===2){c.fillStyle=pal.awning;c.fillRect(0,ay,w,7);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(0,ay,w,1.5);c.fillStyle='rgba(0,0,0,.25)';for(let x=0;x<w;x+=10){c.beginPath();c.moveTo(x,ay+7);c.lineTo(x+5,ay+9.5);c.lineTo(x+10,ay+7);c.fill();}}
    else if(v===1){c.fillStyle=shade(pal.wallHex,-.4);c.fillRect(0,ay,w,4);}
    else{for(let x=0;x<w;x+=8){c.fillStyle=(x/8)%2?'#f3efe6':pal.awning;c.fillRect(x,ay,8,7);c.beginPath();c.arc(x+4,ay+7,4,0,Math.PI);c.fill();}}
    c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,ay+9,w,2);
    c.fillStyle='#232d36';c.fillRect(3,ay+11,w-6,gf-11);
    c.fillStyle='rgba(170,210,235,.26)';for(let x=6;x<w-8;x+=17)c.fillRect(x,ay+13,13,gf-16);
    c.fillStyle='rgba(255,220,160,.12)';c.fillRect(3,ay+gf-12,w-6,10);
    for(let i=0;i<w/8;i++){c.fillStyle=rng.pick(['#e0b14a','#d45a4a','#5aa06a','#e8e2d6','#6a8ad0','#c86ac0']);c.fillRect(rng.range(6,w-8),ay+gf-rng.range(5,10),2.5,3);}
    const dx=Math.round(w*0.5-8);c.fillStyle='#161d24';c.fillRect(dx,ay+12,16,gf-12);c.fillStyle='rgba(170,210,235,.2)';c.fillRect(dx+2,ay+14,5,gf-16);c.fillRect(dx+9,ay+14,5,gf-16);c.fillStyle='#d8d0bf';c.fillRect(dx+7.4,ay+20,0.8,6);c.fillRect(dx+8.8,ay+20,0.8,6);
    c.fillStyle=shade(pal.wallHex,-.1);c.fillRect(0,ay+11,3,gf-11);c.fillRect(w-3,ay+11,3,gf-11);
    if(b.derelict){c.fillStyle='rgba(60,45,30,.8)';for(let x=4;x<w-6;x+=7)c.fillRect(x,ay+11,6,gf-11);c.fillStyle='rgba(0,0,0,.25)';for(let x=4;x<w-6;x+=7)c.fillRect(x+5,ay+11,1,gf-11);}
  },
  towerFacade(c,b,rng){
    const{w,d,h,pal}=b,fy=d,v=b.variant||0;
    const g=c.createLinearGradient(0,fy,w,fy+h);g.addColorStop(0,'#a7c4d4');g.addColorStop(0.45,pal.glass);g.addColorStop(1,shade(pal.glassHex,-.38));
    c.fillStyle=g;c.fillRect(0,fy+6,w,h-30);
    c.fillStyle='rgba(255,255,255,.13)';c.beginPath();c.moveTo(w*0.15,fy+6);c.lineTo(w*0.45,fy+6);c.lineTo(w*0.05,fy+h-24);c.lineTo(0,fy+h-24);c.lineTo(0,fy+h*0.5);c.closePath();c.fill();
    c.fillStyle='rgba(18,28,40,.45)';for(let y=fy+6;y<fy+h-24;y+=12)c.fillRect(0,y,w,v===1?3:1);
    c.fillStyle='rgba(220,235,245,.22)';for(let x=8;x<w;x+=v===2?24:14)c.fillRect(x,fy+6,v===2?2:1,h-30);
    for(let i=0;i<w*h/900;i++){c.fillStyle='rgba(255,222,155,.2)';c.fillRect(Math.floor(rng.range(0,w/14))*14+1,fy+7+Math.floor(rng.range(0,(h-32)/12))*12,13,11);}
    c.fillStyle=pal.wall;c.fillRect(0,fy,w,6);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,fy+6,w,1.5);
    if(v===2){c.fillStyle=pal.wall;c.fillRect(0,fy,5,h);c.fillRect(w-5,fy,5,h);}
    const gy=fy+h-24;c.fillStyle='#27313a';c.fillRect(0,gy,w,24);c.fillStyle='rgba(170,210,235,.3)';for(let x=4;x<w-6;x+=12)c.fillRect(x,gy+4,9,18);
    c.fillStyle=pal.wall;c.fillRect(w/2-26,gy-2,52,4);c.fillStyle='#111820';c.fillRect(w/2-11,gy+5,22,19);c.fillStyle='rgba(170,210,235,.25)';c.fillRect(w/2-9,gy+7,8,15);c.fillRect(w/2+1,gy+7,8,15);
    c.fillStyle='#e8e2d2';c.font='bold 5px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(b.name.toUpperCase(),w/2,gy-6);
  },
  marketFacade(c,b){
    const{w,d,h}=b,fy=d;
    c.fillStyle='#a8553d';c.fillRect(0,fy,w,h);
    c.fillStyle='rgba(0,0,0,.13)';for(let y=fy+2,r=0;y<fy+h;y+=5,r++){c.fillRect(0,y,w,0.8);for(let x=(r%2)*6;x<w;x+=12)c.fillRect(x,y,0.8,5);}
    c.fillStyle='#e8ddc8';c.fillRect(0,fy,w,5);c.fillRect(0,fy+h-5,w,5);
    for(let x=16;x<w-24;x+=40){if(Math.abs(x+10-w/2)<44)continue;c.fillStyle='#e9e1d0';rrect(c,x-1,fy+20,22,h-28,10);c.fill();c.fillStyle='#3b4a55';rrect(c,x+1,fy+22,18,h-32,9);c.fill();c.fillStyle='rgba(255,255,255,.15)';c.fillRect(x+4,fy+26,4,h-38);c.fillStyle='rgba(240,235,226,.6)';c.fillRect(x+9.5,fy+22,1,h-32);}
    const ax=w/2-28;c.fillStyle='#e9e1d0';rrect(c,ax-3,fy+16,62,h-16,28);c.fill();c.fillStyle='#2b2620';rrect(c,ax,fy+19,56,h-19,26);c.fill();
    c.fillStyle='rgba(255,210,140,.15)';c.fillRect(ax+4,fy+h-14,48,14);
    for(let i=0;i<5;i++){c.fillStyle=['#d45a4a','#e0b14a','#5aa06a','#e88a3a','#8a5ad0'][i];c.fillRect(ax+6+i*9,fy+h-9,7,5);}
    c.fillStyle='#e8ddc8';c.fillRect(w/2-64,fy+5,128,12);c.fillStyle='#5a2a1c';c.font='bold 8px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('MERCADO MUNICIPAL',w/2,fy+11.5);
  },
  warehouseFacade(c,b,rng){
    const{w,d,h,pal}=b,fy=d;
    for(let x=0;x<w;x+=4){c.fillStyle='rgba(255,255,255,.10)';c.fillRect(x,fy,1.4,h);c.fillStyle='rgba(0,0,0,.10)';c.fillRect(x+2,fy,1,h);}
    c.fillStyle=pal.accent;c.fillRect(0,fy+5,w,4);
    for(let x=12;x<w-30;x+=34){c.fillStyle='rgba(200,225,235,.6)';c.fillRect(x,fy+13,24,6);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x,fy+19,24,1);}
    const n=b.doors||2,sp=w/(n+1);
    for(let i=1;i<=n;i++){const dx=sp*i-14,dy=fy+h-32;c.fillStyle='#4a4f55';c.fillRect(dx-2,dy-2,32,34);c.fillStyle='#8e949a';c.fillRect(dx,dy,28,32);
      c.fillStyle='rgba(0,0,0,.18)';for(let y=dy+3;y<dy+32;y+=3.2)c.fillRect(dx,y,28,0.9);c.fillStyle='#1a1b1d';c.fillRect(dx-3,fy+h-6,4,6);c.fillRect(dx+27,fy+h-6,4,6);
      c.fillStyle='#e0b23a';c.fillRect(dx+10,dy-8,8,5);c.fillStyle='#222';c.font='bold 4px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(i),dx+14,dy-5.4);
      if(b.derelict&&rng.chance(.5)){c.fillStyle='#141210';c.beginPath();c.moveTo(dx,dy+32);c.lineTo(dx,dy+18);c.lineTo(dx+10,dy+22);c.lineTo(dx+20,dy+14);c.lineTo(dx+28,dy+20);c.lineTo(dx+28,dy+32);c.closePath();c.fill();}}
    if(b.name){c.fillStyle=pal.sign||'#22313f';const tw=Math.min(w-30,b.name.length*5.2+16);rrect(c,w/2-tw/2,fy+22,tw,11,2);c.fill();c.fillStyle='#fff';c.font='bold 6.5px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(b.name.toUpperCase(),w/2,fy+27.8);}
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,fy+h-3,w,3);
  },
  factoryFacade(c,b,rng){
    const{w,d,h}=b,fy=d;c.fillStyle='#9a5a44';c.fillRect(0,fy,w,h);
    c.fillStyle='rgba(0,0,0,.12)';for(let y=fy+2,r=0;y<fy+h;y+=5,r++){c.fillRect(0,y,w,0.8);for(let x=(r%2)*6;x<w;x+=12)c.fillRect(x,y,0.8,5);}
    for(let x=10;x<w-26;x+=30){if(Math.abs(x+10-w/2)<30)continue;c.fillStyle='#3a4148';c.fillRect(x,fy+12,20,h-24);c.fillStyle='rgba(170,200,215,.5)';for(let yy=fy+13;yy<fy+h-13;yy+=5)for(let xx=x+1;xx<x+19;xx+=5)c.fillRect(xx,yy,4,4);
      if(rng.chance(.15)){c.fillStyle='#121518';c.fillRect(x+6,fy+20,4,4);}}
    c.fillStyle='#4a4f55';c.fillRect(w/2-22,fy+h-36,44,36);c.fillStyle='#7e858c';c.fillRect(w/2-20,fy+h-34,40,34);c.fillStyle='rgba(0,0,0,.18)';for(let y=fy+h-31;y<fy+h;y+=3.2)c.fillRect(w/2-20,y,40,0.9);
    c.fillStyle='#e8ddc8';c.fillRect(w/2-50,fy+3,100,10);c.fillStyle='#3a1f15';c.font='bold 6.5px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText((b.name||'FÁBRICA').toUpperCase(),w/2,fy+8.5);
  },
  garageFacade(c,b,rng){
    const{w,d,h}=b,fy=d,lv=Math.max(2,Math.floor(h/24));c.fillStyle='#b8b2a6';c.fillRect(0,fy,w,h);
    for(let i=0;i<lv;i++){const y=fy+i*(h/lv);c.fillStyle='#cfc9bc';c.fillRect(0,y,w,5);c.fillStyle='#1d2024';c.fillRect(0,y+5,w,h/lv-7);
      for(let x=6;x<w-20;x+=24)if(rng.chance(.6)){const col=rng.pick(CAR_COLORS)[0];c.fillStyle=col;rrect(c,x,y+h/lv-12,18,8,3);c.fill();c.fillStyle='#24303c';c.fillRect(x+4,y+h/lv-12,10,3);}
      c.fillStyle='#a8a296';for(let x=0;x<w;x+=36)c.fillRect(x,y+5,4,h/lv-7);}
    c.fillStyle='#1e5aa8';rrect(c,w-30,fy+6,22,22,3);c.fill();c.fillStyle='#fff';c.font='bold 16px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('P',w-19,fy+17.5);
  },
  house(c,b,rng){
    const{w,d,h,pal}=b,fy=d,dx=b.doorX-b.fx;
    c.fillStyle=pal.wall;c.fillRect(0,fy,w,h);
    if(b.siding){c.fillStyle='rgba(0,0,0,.07)';for(let y=fy+3;y<fy+h;y+=3.5)c.fillRect(0,y,w,0.8);}
    else{for(let i=0;i<w*h/30;i++){c.fillStyle=rng.chance(.5)?'rgba(0,0,0,.04)':'rgba(255,255,255,.05)';c.fillRect(rng.range(0,w),fy+rng.range(0,h),1.5,1.5);}}
    c.fillStyle=shade(pal.wallHex,-.38);c.fillRect(0,fy+h-4,w,4);c.fillStyle='rgba(0,0,0,.12)';for(let x=0;x<w;x+=7)c.fillRect(x,fy+h-4,0.8,4);
    c.fillStyle=shade(pal.wallHex,.22);c.fillRect(0,fy,3,h);c.fillRect(w-3,fy,3,h);
    if(b.garage){const g=b.garage;c.fillStyle='#e4dfd3';c.fillRect(g.x-2,fy+h-25,g.w+4,25);c.fillStyle='#bdb6a8';c.fillRect(g.x,fy+h-23,g.w,23);c.fillStyle='rgba(0,0,0,.14)';for(let y=fy+h-20;y<fy+h;y+=4)c.fillRect(g.x,y,g.w,0.9);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(g.x,fy+h-23,g.w,2);}
    if(b.floors>1)for(const wx of b.upperWin)this.window(c,wx-7.5,fy+8,15,13,pal.glass,{curtain:pal.curtain});
    for(const wx of b.lowerWin){const y=fy+h-26;this.window(c,wx-7.5,y,15,14,pal.glass,{curtain:pal.curtain,lit:rng.chance(.12)});
      if(b.shutters){c.fillStyle=pal.trim;c.fillRect(wx-12.2,y-1,4,16);c.fillRect(wx+8.2,y-1,4,16);c.fillStyle='rgba(0,0,0,.18)';for(let k=y+1;k<y+15;k+=2.2){c.fillRect(wx-12.2,k,4,0.6);c.fillRect(wx+8.2,k,4,0.6);}}
      if(b.flowerBox){c.fillStyle='#6b4430';c.fillRect(wx-8.5,y+15.5,17,3.2);for(let k=0;k<7;k++){c.fillStyle=rng.pick(['#e2425c','#f2c33c','#f4f0e6','#b05ad0','#4f8a3e']);c.beginPath();c.arc(wx-7+k*2.4,y+15+rng.range(-1,0.5),1.3,0,TAU);c.fill();}}}
    c.fillStyle='#ece7db';c.fillRect(dx-8.5,fy+h-28,17,28);c.fillStyle=pal.door;c.fillRect(dx-6.5,fy+h-26,13,26);
    c.fillStyle='rgba(255,255,255,.13)';c.fillRect(dx-5,fy+h-24,4.5,10);c.fillRect(dx+0.5,fy+h-24,4.5,10);c.fillRect(dx-5,fy+h-12,4.5,10);c.fillRect(dx+0.5,fy+h-12,4.5,10);
    c.fillStyle='#e2c27a';c.beginPath();c.arc(dx+4,fy+h-13,0.9,0,TAU);c.fill();c.fillStyle='#a39b8e';c.fillRect(dx-10,fy+h-2.5,20,2.5);
    if(b.porch){c.fillStyle=shade(pal.roofHex,-.08);c.fillRect(dx-14,fy+h-34,28,5);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(dx-14,fy+h-34,28,1.2);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(dx-13,fy+h-29,26,2.5);c.fillStyle='#f0ebe0';c.fillRect(dx-13,fy+h-29,2,29);c.fillRect(dx+11,fy+h-29,2,29);}
    c.fillStyle='#f4f0e6';c.fillRect(dx+10,fy+h-22,5,3.5);c.fillStyle='#2b2b2b';c.font='bold 3px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(b.number||1),dx+12.5,fy+h-20.2);
    c.fillStyle=shade(pal.wallHex,-.25);c.fillRect(w-7,fy+3,2,h-6);
    if(rng.chance(.4)&&!b.garage){const ax=rng.chance(.5)?6:w-20;c.fillStyle='#dcdde0';c.fillRect(ax,fy+6,12,8);c.fillStyle='#9aa0a5';c.fillRect(ax+1,fy+8,10,0.8);c.fillRect(ax+1,fy+10,10,0.8);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(ax,fy+14,12,1.2);}
    const g2=c.createLinearGradient(0,fy,0,fy+h);g2.addColorStop(0,'rgba(0,0,0,.06)');g2.addColorStop(1,'rgba(0,0,0,.16)');c.fillStyle=g2;c.fillRect(0,fy,w,h);
    c.fillStyle='rgba(0,0,0,.16)';c.fillRect(w-3,fy,3,h);c.fillStyle='rgba(0,0,0,.32)';c.fillRect(0,fy,w,5);
    this.houseRoof(c,b,rng);
  },
  houseRoof(c,b,rng){
    const{w,d,pal}=b,o=5,rx=-o,ry=-o,rw=w+o*2,rh=d+o+4,base=pal.roofHex;
    if(b.roofType==='flat'){c.fillStyle=pal.roof;c.fillRect(-2,-2,w+4,d+5);c.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<w*d/12;i++)c.fillRect(rng.range(0,w),rng.range(0,d),1,1);
      c.strokeStyle=shade(base,.3);c.lineWidth=3;c.strokeRect(-0.5,-0.5,w+1,d+2);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(1,1,w-2,3);c.fillRect(1,1,3,d-1);
      c.fillStyle='#6a4a32';c.fillRect(-2,d+1,w+4,3);
      if(rng.chance(.6)){for(let x=8;x<w-20;x+=14){c.fillStyle='#2a3f63';c.fillRect(x,7,12,9);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(x,7,12,1.5);}}
      this.roofKit(c,rng,w,d,1);return;}
    const light=shade(base,.16),dark=shade(base,-.2),ridgeY=ry+rh*0.42;
    c.save();c.beginPath();c.rect(rx,ry,rw,rh);c.clip();
    if(b.roofType==='hip'){const inset=Math.min(rh*0.5,rw*0.32);
      c.fillStyle=light;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+rw,ry);c.lineTo(rx+rw-inset,ridgeY);c.lineTo(rx+inset,ridgeY);c.closePath();c.fill();
      c.fillStyle=base;c.beginPath();c.moveTo(rx+inset,ridgeY);c.lineTo(rx+rw-inset,ridgeY);c.lineTo(rx+rw,ry+rh);c.lineTo(rx,ry+rh);c.closePath();c.fill();
      c.fillStyle=shade(base,.06);c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+inset,ridgeY);c.lineTo(rx,ry+rh);c.closePath();c.fill();
      c.fillStyle=dark;c.beginPath();c.moveTo(rx+rw,ry);c.lineTo(rx+rw-inset,ridgeY);c.lineTo(rx+rw,ry+rh);c.closePath();c.fill();
      c.fillStyle='rgba(0,0,0,.1)';for(let y=ry+3;y<ry+rh-2;y+=4)c.fillRect(rx,y,rw,0.9);
      c.strokeStyle=shade(base,-.35);c.lineWidth=1.6;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+inset,ridgeY);c.lineTo(rx+rw-inset,ridgeY);c.lineTo(rx+rw,ry);c.moveTo(rx+inset,ridgeY);c.lineTo(rx,ry+rh);c.moveTo(rx+rw-inset,ridgeY);c.lineTo(rx+rw,ry+rh);c.stroke();
    }else{
      c.fillStyle=light;c.fillRect(rx,ry,rw,ridgeY-ry);c.fillStyle=base;c.fillRect(rx,ridgeY,rw,ry+rh-ridgeY);
      c.fillStyle='rgba(0,0,0,.13)';for(let y=ridgeY+4;y<ry+rh-2;y+=4)c.fillRect(rx,y,rw,1);
      c.fillStyle='rgba(0,0,0,.07)';for(let y=ridgeY+4,r=0;y<ry+rh-2;y+=4,r++)for(let x=rx+(r%2)*3;x<rx+rw;x+=6)c.fillRect(x,y,1,4);
      c.fillStyle='rgba(255,255,255,.08)';for(let y=ry+3;y<ridgeY-1;y+=3)c.fillRect(rx,y,rw,1);
      c.fillStyle=shade(base,-.32);c.fillRect(rx,ridgeY-1,rw,2.5);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(rx+rw-3,ry,3,rh);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(rx,ry,2,rh);
    }
    for(let i=0;i<rw*rh/60;i++){c.fillStyle=rng.chance(.5)?'rgba(0,0,0,.06)':'rgba(255,255,255,.05)';c.fillRect(rx+rng.next()*rw,ry+rng.next()*rh,2,1.5);}
    c.restore();
    c.fillStyle=shade(base,-.35);c.fillRect(rx,ry+rh-2.5,rw,2.5);
    if(b.chimney){const cx=b.chimney;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(cx+3,ridgeY-6,10,9);c.fillStyle='#8c5444';c.fillRect(cx,ridgeY-15,10,5);c.fillStyle='#6e3d31';c.fillRect(cx,ridgeY-10,10,7);c.fillStyle='rgba(0,0,0,.15)';c.fillRect(cx,ridgeY-7,10,0.8);c.fillStyle='#3a2a25';c.fillRect(cx+2,ridgeY-14,6,3);}
    if(b.skylight){const sx=rx+rw*0.65,sy=ridgeY+5;c.fillStyle='#e8e4da';c.fillRect(sx-1,sy-1,12,10);c.fillStyle='#5d7d96';c.fillRect(sx,sy,10,8);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(sx,sy,10,2);}
  },
  /* --- veículos --- */
  carTop(c,m,color,rng){
    const L=m.L,Wd=m.Wd;
    if(m.box){c.fillStyle='#ece9e2';rrect(c,0,0,L*0.73,Wd,2);c.fill();c.fillStyle='rgba(0,0,0,.08)';for(let x=4;x<L*0.73;x+=6)c.fillRect(x,1,1,Wd-2);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(1,1,L*0.73-2,2);
      c.fillStyle=color;rrect(c,L*0.75,1,L*0.25,Wd-2,4);c.fill();c.fillStyle='#24303c';c.fillRect(L*0.88,3,4,Wd-6);c.fillStyle=shade(color,.15);c.fillRect(L*0.77,3,L*0.1,Wd-6);
      c.fillStyle='#fff4c8';c.fillRect(L-2,2,2,4);c.fillRect(L-2,Wd-6,2,4);return;}
    c.fillStyle=color;rrect(c,0,0,L,Wd,Math.min(7,Wd*0.32));c.fill();
    c.fillStyle='rgba(255,255,255,.14)';c.fillRect(4,1.5,L-8,2);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(4,Wd-3.5,L-8,2);
    const c0=L*m.cab[0],c1=L*m.cab[1];
    if(m.bed){c.fillStyle='#26272b';rrect(c,2,2.5,c0-4,Wd-5,2);c.fill();c.fillStyle='rgba(255,255,255,.08)';for(let x=5;x<c0-4;x+=4)c.fillRect(x,3,0.8,Wd-6);}
    c.fillStyle='rgba(0,0,0,.14)';c.fillRect(c1+2,Wd*0.32,L-c1-6,0.8);c.fillRect(c1+2,Wd*0.68,L-c1-6,0.8);
    c.fillStyle='#212c37';rrect(c,c0,1.8,c1-c0,Wd-3.6,3);c.fill();
    const inset=m.tall?2:L*0.06;c.fillStyle=shade(color,m.wreck?-.1:.09);rrect(c,c0+inset,3.2,c1-c0-inset*1.6,Wd-6.4,2);c.fill();
    c.fillStyle='rgba(255,255,255,.26)';c.beginPath();c.moveTo(c1-1,3);c.lineTo(c1-4,3);c.lineTo(c1-7,Wd-3);c.lineTo(c1-4,Wd-3);c.closePath();c.fill();
    if(m.rack){c.fillStyle='#2d2f33';c.fillRect(c0+inset+2,3.5,c1-c0-inset*2-2,1.2);c.fillRect(c0+inset+2,Wd-4.7,c1-c0-inset*2-2,1.2);}
    if(m.taxi){c.fillStyle='#f4f0e6';c.fillRect((c0+c1)/2-3,Wd/2-4,6,8);c.fillStyle='#222';c.fillRect((c0+c1)/2-1.5,Wd/2-3,3,6);
      c.fillStyle='#222';for(let x=4;x<L-4;x+=6){c.fillRect(x,Wd/2-0.6,3,1.2);}}
    c.fillStyle=color;c.fillRect(c1-3,-1,3,2);c.fillRect(c1-3,Wd-1,3,2);
    c.fillStyle='#fff4c8';c.fillRect(L-2.2,2.5,2,4);c.fillRect(L-2.2,Wd-6.5,2,4);
    c.fillStyle='#c92a2a';c.fillRect(0.3,2.5,2,4);c.fillRect(0.3,Wd-6.5,2,4);
    if(m.wreck){for(let i=0;i<8;i++){c.fillStyle=rng.chance(.6)?'rgba(122,74,42,.75)':'rgba(70,45,30,.7)';c.beginPath();c.arc(rng.range(3,L-3),rng.range(2,Wd-2),rng.range(1.5,4),0,TAU);c.fill();}
      c.strokeStyle='rgba(230,240,250,.6)';c.lineWidth=0.5;c.beginPath();const sx=c1-5,sy=Wd/2;for(let k=0;k<5;k++){c.moveTo(sx,sy);c.lineTo(sx+rng.range(-5,3),sy+rng.range(-6,6));}c.stroke();}
  },
  carSide(c,m,color,L,h,rng){
    c.fillStyle=shade(color,-.3);rrect(c,1,-2,L-2,h+2,3);c.fill();
    if(m.box){c.fillStyle='#d6d2c9';c.fillRect(1,-2,L*0.73,h);c.fillStyle=m.logo||'#c0392b';c.fillRect(6,h*0.25,L*0.6,h*0.3);c.fillStyle='#fff';c.font='bold 5px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(m.label||'ENTREGAS',6+L*0.3,h*0.4);
      c.fillStyle='#24303c';c.fillRect(L*0.8,0,L*0.14,h*0.3);}
    else{c.fillStyle='rgba(28,36,46,.92)';c.fillRect(L*m.cab[0]+1,-1,L*(m.cab[1]-m.cab[0])-2,m.tall?h*0.4:3.5);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(L*0.52,1.5,0.8,h-5);}
    c.fillStyle='rgba(0,0,0,.3)';c.fillRect(1,h-3,L-2,1.4);
    const wh=m.box?[L*0.12,L*0.3,L*0.86]:[L*0.2,L*0.8];
    for(const wx of wh){c.fillStyle='#141518';c.beginPath();c.arc(wx,h-1,m.box?4.8:3.9,Math.PI,0);c.fill();c.fillStyle=m.wreck?'#6a5a4a':'#8d9096';c.beginPath();c.arc(wx,h-1,1.6,Math.PI,0);c.fill();}
  },
  carFront(c,m,color,Wd,h,rear){
    c.fillStyle=shade(color,-.3);rrect(c,1,-2,Wd-2,h+2,3);c.fill();
    c.fillStyle=rear?'#c8202c':'#fff3c4';c.fillRect(2.5,2,4,2.5);c.fillRect(Wd-6.5,2,4,2.5);
    c.fillStyle='#d9d4c6';c.fillRect(Wd/2-3.5,h*0.45,7,2.5);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(2,h-4,Wd-4,1.2);
    c.fillStyle='#141518';c.fillRect(1.5,h-3.5,4,3.5);c.fillRect(Wd-5.5,h-3.5,4,3.5);
    if(m.tall||m.box){c.fillStyle='rgba(28,36,46,.85)';c.fillRect(3,-1,Wd-6,h*0.3);}
  },
  vehicle(m,color,dir,seed){
    const rng=new RNG(seed),vert=dir==='up'||dir==='down',L=m.L,Wd=m.Wd,h=m.h;
    const top=makeSprite(L,Wd,c=>this.carTop(c,m,color,rng));
    if(!vert)return makeSprite(L+2,Wd+h+2,c=>{c.translate(1,1);if(dir==='left'){c.translate(L,0);c.scale(-1,1);}c.drawImage(top.canvas,0,0,L,Wd);c.save();c.translate(0,Wd);this.carSide(c,m,color,L,h,rng);c.restore();});
    return makeSprite(Wd+2,L+h+2,c=>{c.translate(1,1);c.save();c.translate(Wd/2,L/2);c.rotate(dir==='up'?-Math.PI/2:Math.PI/2);c.drawImage(top.canvas,-L/2,-Wd/2,L,Wd);c.restore();c.save();c.translate(0,L);this.carFront(c,m,color,Wd,h,dir==='up');c.restore();});
  },
  /* --- vegetação --- */
  tree(c,o){
    const rng=new RNG(o.seed),{r}=o,W=r*2+8,cx=W/2,cy=r+4,base=o.H-2;
    if(o.kind==='dead'){c.fillStyle='#5a4636';c.fillRect(cx-2.5,cy,5,base-cy);c.strokeStyle='#5a4636';c.lineCap='round';
      const br=(x,y,a,l,wd,dp)=>{if(dp>3)return;const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l*0.8;c.lineWidth=wd;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();for(let i=0;i<2;i++)br(x2,y2,a+rng.range(-0.8,0.8),l*0.65,wd*0.6,dp+1);};
      for(let i=0;i<5;i++)br(cx,cy,i/5*TAU+rng.next(),r*0.45,2.4,0);return;}
    c.fillStyle='#5a4030';c.fillRect(cx-(o.big?4:2.5),cy+r*0.3,o.big?8:5,base-(cy+r*0.3));c.fillStyle='rgba(0,0,0,.25)';c.fillRect(cx,cy+r*0.3,o.big?4:2.5,base-(cy+r*0.3));
    if(o.big){c.strokeStyle='#4a3426';c.lineWidth=2;for(const s of[-1,1]){c.beginPath();c.moveTo(cx+s*3,base-3);c.quadraticCurveTo(cx+s*8,base-1,cx+s*12,base+1);c.stroke();}}
    c.fillStyle='rgba(0,0,0,.18)';ell(c,cx,base,4,1.6);c.fill();
    if(o.kind==='conifer'){for(let L=0;L<4;L++){const rr=r*(1-L*0.21),n=9,rot=rng.next();c.fillStyle=[o.dark,o.mid,shade(o.mid,.08),o.light][L];c.beginPath();
        for(let i=0;i<=n*2;i++){const a=rot+i/(n*2)*TAU,q=i%2?rr*0.68:rr;c.lineTo(cx-L*0.8+Math.cos(a)*q,cy-L*1.2+Math.sin(a)*q);}c.closePath();c.fill();}
      c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.arc(cx+r*0.25,cy+r*0.25,r*0.55,0,TAU);c.fill();return;}
    c.fillStyle=o.dark;for(let i=0;i<9;i++){const a=i/9*TAU+rng.next()*0.5,dd=r*0.45;c.beginPath();c.arc(cx+Math.cos(a)*dd,cy+Math.sin(a)*dd*0.85,r*0.55,0,TAU);c.fill();}
    c.beginPath();c.arc(cx,cy,r*0.7,0,TAU);c.fill();
    c.fillStyle=o.mid;for(let i=0;i<8;i++){const a=rng.next()*TAU,dd=rng.range(0,r*0.4);c.beginPath();c.arc(cx-r*0.12+Math.cos(a)*dd,cy-r*0.15+Math.sin(a)*dd,r*rng.range(.32,.45),0,TAU);c.fill();}
    c.fillStyle=o.light;for(let i=0;i<7;i++){const a=rng.range(Math.PI*0.9,Math.PI*1.7),dd=rng.range(r*0.2,r*0.58);c.beginPath();c.arc(cx+Math.cos(a)*dd,cy+Math.sin(a)*dd,r*rng.range(.13,.24),0,TAU);c.fill();}
    c.fillStyle='rgba(0,0,0,.14)';c.beginPath();c.arc(cx+r*0.3,cy+r*0.3,r*0.5,0,TAU);c.fill();
    for(let i=0;i<r*3;i++){c.fillStyle=rng.chance(.5)?'rgba(255,255,255,.10)':'rgba(0,0,0,.12)';const a=rng.next()*TAU,dd=rng.next()*r*0.9;c.fillRect(cx+Math.cos(a)*dd,cy+Math.sin(a)*dd,1.4,1.4);}
    if(o.flower){c.fillStyle=o.flower;for(let i=0;i<r*2.2;i++){const a=rng.next()*TAU,dd=rng.next()*r*0.85;c.fillRect(cx+Math.cos(a)*dd,cy+Math.sin(a)*dd-1,1.8,1.8);}}
    if(o.vines){c.strokeStyle='rgba(60,95,50,.85)';c.lineWidth=0.9;for(let i=0;i<10;i++){const a=rng.range(0.2,Math.PI-0.2),x=cx+Math.cos(a)*r*0.85,y=cy+Math.sin(a)*r*0.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rng.range(-2,2),y+6,x+rng.range(-3,3),y+rng.range(8,15));c.stroke();}
      c.fillStyle='rgba(180,140,255,.5)';for(let i=0;i<6;i++){c.beginPath();c.arc(cx+rng.range(-r,r)*0.7,cy+rng.range(-r,r)*0.6,0.9,0,TAU);c.fill();}}
  },
  bush(c,o){const rng=new RNG(o.seed),r=o.r,cx=r+2,cy=r+2;
    c.fillStyle=o.dark;for(let i=0;i<6;i++){const a=i/6*TAU;c.beginPath();c.arc(cx+Math.cos(a)*r*0.4,cy+Math.sin(a)*r*0.35,r*0.6,0,TAU);c.fill();}
    c.fillStyle=o.mid;for(let i=0;i<5;i++){c.beginPath();c.arc(cx-r*0.2+rng.range(-r,r)*0.35,cy-r*0.25+rng.range(-r,r)*0.3,r*rng.range(.3,.45),0,TAU);c.fill();}
    c.fillStyle=o.light;for(let i=0;i<4;i++){c.beginPath();c.arc(cx-r*0.35+rng.range(-2,2),cy-r*0.4+rng.range(-2,2),r*0.18,0,TAU);c.fill();}
    if(o.flower){c.fillStyle=o.flower;for(let i=0;i<r*2;i++)c.fillRect(cx+rng.range(-r,r)*0.8,cy+rng.range(-r,r)*0.7,1.6,1.6);}
    c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.arc(cx+r*0.3,cy+r*0.3,r*0.45,0,TAU);c.fill();},
  /* --- mobiliário urbano --- */
  lamp(c,park){
    if(park){c.fillStyle='#202326';c.fillRect(4,44,6,4);c.fillRect(6,14,2,31);c.fillStyle='#2b2f33';c.fillRect(3,10,8,3);c.fillStyle='#ffe7a8';c.fillRect(4,4,6,6);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(6.6,4,0.8,6);c.fillStyle='#202326';c.beginPath();c.moveTo(2,4.5);c.lineTo(7,0);c.lineTo(12,4.5);c.closePath();c.fill();return;}
    c.fillStyle='#3c4046';c.fillRect(4,60,5,4);c.fillRect(5.5,10,2,51);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(5.5,10,0.7,51);
    c.fillStyle='#454a52';rrect(c,0.5,4,12,6,2.5);c.fill();c.fillStyle='#fff1c2';c.fillRect(1.5,9,10,1.6);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(1.5,5,10,1);c.fillStyle='#3c4046';c.fillRect(5.5,2,2,3);
  },
  trafficLight(c){
    c.fillStyle='rgba(0,0,0,.25)';ell(c,6,62,4,1.5);c.fill();c.fillStyle='#2d3035';c.fillRect(4,59,4,4);c.fillRect(5,18,2,42);
    c.fillStyle='#1c1e22';rrect(c,1.5,0,9,19,2);c.fill();c.fillStyle='#e0b23a';c.fillRect(1.5,0,9,1.2);
    for(const[y,col]of[[4,'#4a1c1c'],[9.5,'#4a3e1c'],[15,'#1c4a2a']]){c.fillStyle=col;c.beginPath();c.arc(6,y,2.1,0,TAU);c.fill();c.fillStyle='#0f1012';c.fillRect(3.4,y-3,5.2,1);}
  },
  sign(c,type,text){
    const pole=()=>{c.fillStyle='#5f6369';c.fillRect(7,14,2,22);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(7,14,0.6,22);};
    if(type==='street'){c.fillStyle='#5f6369';c.fillRect(13,6,2,30);c.fillStyle='#1f6a45';rrect(c,0,0,28,8,1.5);c.fill();c.strokeStyle='#e8efe8';c.lineWidth=0.6;c.strokeRect(0.8,0.8,26.4,6.4);
      c.fillStyle='#fff';let fs=4.4;c.font=`bold ${fs}px sans-serif`;while(c.measureText(text).width>25&&fs>2.6){fs-=0.2;c.font=`bold ${fs}px sans-serif`;}c.textAlign='center';c.textBaseline='middle';c.fillText(text,14,4.3);return;}
    pole();
    if(type==='speed'){c.fillStyle='#fff';c.beginPath();c.arc(8,7,6.5,0,TAU);c.fill();c.strokeStyle='#d0202c';c.lineWidth=1.8;c.beginPath();c.arc(8,7,5.6,0,TAU);c.stroke();c.fillStyle='#111';c.font='bold 5px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,8,7.3);}
    else if(type==='parking'){c.fillStyle='#1e5aa8';rrect(c,1.5,0.5,13,13,1.5);c.fill();c.fillStyle='#fff';c.font='bold 10px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('P',8,7.6);}
    else if(type==='noParking'){c.fillStyle='#1e5aa8';c.beginPath();c.arc(8,7,6.5,0,TAU);c.fill();c.strokeStyle='#d0202c';c.lineWidth=1.6;c.beginPath();c.arc(8,7,5.7,0,TAU);c.moveTo(4,3);c.lineTo(12,11);c.stroke();}
    else if(type==='warning'){c.fillStyle='#111';c.beginPath();c.moveTo(8,-0.5);c.lineTo(15.5,7);c.lineTo(8,14.5);c.lineTo(0.5,7);c.closePath();c.fill();c.fillStyle='#f0c331';c.beginPath();c.moveTo(8,1);c.lineTo(14,7);c.lineTo(8,13);c.lineTo(2,7);c.closePath();c.fill();c.fillStyle='#111';c.font='bold 7px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text||'!',8,7.5);}
  },
  bench(c,modern){
    c.translate(1,8);
    if(modern){c.fillStyle='#8f8a80';c.fillRect(0,7,28,8);c.fillStyle='#b5afa3';c.fillRect(0,0,28,7);c.fillStyle='#8a6a48';c.fillRect(1,0.8,26,2);c.fillRect(1,3.6,26,2);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,14,28,1);return;}
    c.fillStyle='#2f3136';c.fillRect(2,-7,2,9);c.fillRect(24,-7,2,9);
    c.fillStyle='#7d5532';c.fillRect(0,-7,28,4);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(0,-7,28,1);
    c.fillStyle='#9a6b3f';c.fillRect(0,0,28,7);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,2.3,28,0.7);c.fillRect(0,4.6,28,0.7);
    c.fillStyle='#6d4a2b';c.fillRect(0,7,28,2);c.fillStyle='#2c2e33';c.fillRect(2,9,2,7);c.fillRect(24,9,2,7);
  },
  bin(c,col='#2f4a3a'){
    c.fillStyle=col;c.fillRect(1,5,10,12);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(7,5,4,12);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(2,5,1.5,12);
    c.fillStyle=col;ell(c,6,17,5,2.2);c.fill();c.fillStyle=shade(col,.25);ell(c,6,5,5,2.3);c.fill();c.fillStyle='#1c2a22';ell(c,6,5,3.4,1.4);c.fill();
    c.fillStyle='rgba(255,255,255,.4)';c.fillRect(3,9,6,1.2);
  },
  hydrant(c){
    c.fillStyle='#b5241f';c.fillRect(2,5,6,10);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(5.5,5,2.5,10);
    c.fillStyle='#d0382f';ell(c,5,5,3.2,2);c.fill();c.fillStyle='#e7e2d6';c.fillRect(0,8,10,2);c.fillStyle='#8e1b17';c.fillRect(1,14,8,2);
  },
  busStop(c){
    c.translate(2,2);
    c.fillStyle='rgba(150,180,200,.55)';c.fillRect(0,0,64,12);c.strokeStyle='#4a5058';c.lineWidth=1.5;c.strokeRect(0.75,0.75,62.5,10.5);
    c.fillStyle='rgba(150,180,200,.35)';c.fillRect(2,12,60,30);
    c.fillStyle='#3a3f46';c.fillRect(0,12,3,34);c.fillRect(61,12,3,34);
    c.fillStyle='#e8dcc0';c.fillRect(46,18,13,20);c.fillStyle='#c8304f';c.fillRect(47.5,20,10,8);c.fillStyle='#3a6ea8';c.fillRect(47.5,29,10,7);
    c.fillStyle='#7d5532';c.fillRect(8,34,34,4);c.fillStyle='#34363b';c.fillRect(10,38,2,8);c.fillRect(38,38,2,8);
    c.fillStyle='#1e5aa8';c.fillRect(-1,13,12,7);c.fillStyle='#fff';c.font='bold 3.8px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ÔNIBUS',5,16.6);
  },
  hedge(c,w,d){
    c.fillStyle='#2f5a2a';c.fillRect(0,d,w,13);
    c.fillStyle='#3f7a36';rrect(c,0,0,w,d+1,4);c.fill();
    const rng=new RNG(w*31+d);for(let i=0;i<w*d*0.09;i++){c.fillStyle=rng.chance(.5)?'rgba(140,200,110,.35)':'rgba(10,40,10,.3)';c.beginPath();c.arc(rng.range(2,w-2),rng.range(1,d),rng.range(1,2.4),0,TAU);c.fill();}
    for(let i=0;i<w*0.7;i++){c.fillStyle='rgba(10,40,10,.35)';c.fillRect(rng.range(0,w),rng.range(d+1,d+12),1.5,1.5);}
    c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,d+11,w,2);
  },
  kiosk(c){
    c.translate(3,3);c.fillStyle='#2e6b4f';c.fillRect(0,22,34,24);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(28,22,6,24);
    c.fillStyle='#f0e6cf';c.fillRect(3,26,28,14);for(let i=0;i<12;i++){c.fillStyle=['#d45a4a','#3a6ea8','#e0b14a','#5aa06a','#c86ac0','#eee'][i%6];c.fillRect(4+(i%6)*4.6,27+Math.floor(i/6)*6.5,3.8,5.5);}
    c.fillStyle='#235a40';c.fillRect(-3,-3,40,26);c.fillStyle='#2e7a55';c.fillRect(-3,-3,40,4);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-3,21,40,2);
    c.fillStyle='#f0e6cf';c.font='bold 4.5px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('BANCA',17,10);
  },
  umbrellaTable(c,col){
    c.fillStyle='rgba(0,0,0,.2)';ell(c,14,30,10,3);c.fill();
    c.fillStyle='#7d5532';c.fillRect(2,24,5,5);c.fillRect(21,24,5,5);c.fillStyle='#d9d4c8';ell(c,14,26,6,3);c.fill();c.fillStyle='#55595f';c.fillRect(13.3,8,1.4,18);
    for(let i=0;i<8;i++){c.fillStyle=i%2?'#f3efe6':col;c.beginPath();c.moveTo(14,6);c.arc(14,6,13,i/8*TAU,(i+1)/8*TAU);c.closePath();c.fill();}
    c.fillStyle='rgba(0,0,0,.12)';c.beginPath();c.moveTo(14,6);c.arc(14,6,13,0,Math.PI);c.closePath();c.fill();
  },
  picnic(c){c.translate(1,6);c.fillStyle='#7d5532';c.fillRect(0,0,28,4);c.fillRect(0,14,28,4);c.fillStyle='#9a6b3f';c.fillRect(2,5,24,8);c.fillStyle='rgba(0,0,0,.2)';for(let x=6;x<26;x+=5)c.fillRect(x,5,0.8,8);c.fillStyle='#5e3e24';c.fillRect(2,13,24,3);},
  container(c,w,d,h,col,stack){
    const draw=(oy,cl)=>{c.fillStyle=shade(cl,-.15);c.fillRect(0,oy+d,w,h);for(let x=0;x<w;x+=3){c.fillStyle='rgba(0,0,0,.14)';c.fillRect(x,oy+d,1,h);}
      c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,oy+d+h-1.5,w,1.5);c.fillStyle=cl;c.fillRect(0,oy,w,d);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,oy,w,1.5);
      c.fillStyle='rgba(0,0,0,.1)';for(let x=4;x<w;x+=8)c.fillRect(x,oy+1,1,d-2);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=0.8;c.strokeRect(0.4,oy+0.4,w-0.8,d-0.8);};
    if(stack){draw(h,col);draw(0,stack);}else draw(0,col);
  },
  barrel(c,col){c.fillStyle=col;c.fillRect(1,5,10,12);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(7,5,4,12);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(1,8.5,10,1);c.fillRect(1,13,10,1);
    c.fillStyle=col;ell(c,6,17,5,2);c.fill();c.fillStyle=shade(col,.2);ell(c,6,5,5,2.2);c.fill();c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(7.5,5,1,0,TAU);c.fill();},
  pallets(c){c.translate(1,1);for(let k=0;k<2;k++){const y=10-k*5;c.fillStyle='#a07a4f';c.fillRect(0,y+16-10,18,4);c.fillStyle='#7d5a36';for(let x=0;x<18;x+=6)c.fillRect(x,y+16-6,3,2);}
    c.fillStyle='#b88e5e';c.fillRect(0,0,18,16);c.fillStyle='rgba(0,0,0,.15)';for(let y=3;y<16;y+=4)c.fillRect(0,y,18,1.2);c.fillStyle='#c9c4b8';c.fillRect(2,2,14,10);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(9,2,0.8,10);},
  cylinder(c,r,h,col,o={}){const W=r*2;
    const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,shade(col,.22));g.addColorStop(0.45,col);g.addColorStop(1,shade(col,-.4));c.fillStyle=g;c.fillRect(0,r,W,h);
    c.fillStyle=shade(col,-.4);ell(c,r,r+h,r,r*0.5);c.fill();c.fillStyle=g;ell(c,r,r+h-0.5,r,r*0.48);c.fill();
    if(o.bands)for(const b of o.bands){c.fillStyle=b.col;c.fillRect(0,r+b.y,W,b.h);}
    if(o.bricks){c.fillStyle='rgba(0,0,0,.15)';for(let y=r+2;y<r+h;y+=4)c.fillRect(0,y,W,0.7);}
    if(o.ladder){c.strokeStyle='rgba(40,40,40,.6)';c.lineWidth=0.7;c.beginPath();c.moveTo(r*1.4,r+4);c.lineTo(r*1.4,r+h);c.moveTo(r*1.4+4,r+4);c.lineTo(r*1.4+4,r+h);for(let y=r+6;y<r+h;y+=4){c.moveTo(r*1.4,y);c.lineTo(r*1.4+4,y);}c.stroke();}
    c.fillStyle=o.top||shade(col,.12);ell(c,r,r,r,r*0.5);c.fill();if(o.hole){c.fillStyle='#151313';ell(c,r,r,r*0.7,r*0.34);c.fill();}else{c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=0.8;ell(c,r,r,r*0.75,r*0.37);c.stroke();}},
  pipes(c,w){c.fillStyle='#4a4f55';for(let x=4;x<w;x+=Math.max(30,w/4)){c.fillRect(x,8,3,24);}
    for(const[y,col]of[[2,'#c0392b'],[7,'#7d8a92'],[12,'#d68a1c']]){c.fillStyle=col;c.fillRect(0,y,w,4.5);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,y,w,1.2);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,y+3.5,w,1);}},
  booth(c){c.translate(1,2);c.fillStyle='#d9d4c8';c.fillRect(0,14,16,22);c.fillStyle='#4a6a85';c.fillRect(2,18,12,8);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(2,18,4,8);c.fillStyle='#1e5aa8';c.fillRect(-1,0,18,15);c.fillStyle='#2a6ac0';c.fillRect(-1,0,18,3);c.fillStyle='#fff';c.font='bold 8px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('P',8,9);
    c.fillStyle='#e0b23a';c.fillRect(16,24,30,2.5);c.fillStyle='#c0392b';for(let x=19;x<46;x+=8)c.fillRect(x,24,4,2.5);},
  rubble(c,seed){
    const rng=new RNG(seed);
    for(let i=0;i<10;i++){const x=rng.range(6,34),y=rng.range(10,26),s=rng.range(4,9);c.fillStyle=rng.pick(['#8e8a82','#a29d93','#77736c','#b2ab9e']);c.beginPath();c.moveTo(x-s,y);c.lineTo(x-s*0.4,y-s*0.9);c.lineTo(x+s*0.7,y-s*0.6);c.lineTo(x+s,y+s*0.3);c.lineTo(x,y+s*0.5);c.closePath();c.fill();c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.moveTo(x,y+s*0.5);c.lineTo(x+s,y+s*0.3);c.lineTo(x+s*0.7,y-s*0.1);c.closePath();c.fill();}
    c.strokeStyle='#6b3f2a';c.lineWidth=0.9;for(let i=0;i<3;i++){c.beginPath();const x=rng.range(10,30),y=rng.range(8,22);c.moveTo(x,y);c.lineTo(x+rng.range(-8,8),y-rng.range(4,9));c.stroke();}
    for(let i=0;i<5;i++){c.fillStyle='#4f7a3a';c.fillRect(rng.range(4,36),rng.range(14,28),2,2);}
  },
  pillar(c,h,seed){
    const rng=new RNG(seed),w=16,d=16;
    c.fillStyle='#8d8980';c.fillRect(0,d,w,h);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(w-4,d,4,h);
    c.strokeStyle='rgba(40,35,30,.5)';c.lineWidth=0.8;c.beginPath();let x=rng.range(3,12),y=d+4;c.moveTo(x,y);for(let i=0;i<5;i++){x+=rng.range(-3,3);y+=rng.range(4,9);c.lineTo(x,y);}c.stroke();
    c.fillStyle='#a8a398';c.beginPath();c.moveTo(0,d);for(let i=0;i<=4;i++)c.lineTo(i*4,rng.range(-4,4)+(i%2?2:0));c.lineTo(w,d);c.closePath();c.fill();
    c.strokeStyle='#6b3f2a';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.moveTo(3+i*5,d*0.4);c.lineTo(3+i*5+rng.range(-2,2),-6-rng.range(0,5));c.stroke();}
  },
  fenceH(c,w,fallen){
    if(fallen){c.save();c.translate(0,8);c.transform(1,0,0,0.35,0,0);}
    c.fillStyle='rgba(170,175,180,.28)';c.fillRect(0,2,w,22);
    c.strokeStyle='rgba(205,210,215,.45)';c.lineWidth=0.6;c.beginPath();for(let x=-22;x<w;x+=5){c.moveTo(x,24);c.lineTo(x+22,2);c.moveTo(x,2);c.lineTo(x+22,24);}c.stroke();
    c.fillStyle='#6d7278';c.fillRect(0,1,w,1.6);for(let x=0;x<=w;x+=20)c.fillRect(Math.min(x,w-2),0,2,26);
    if(fallen)c.restore();else{c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,24,w,2);}
  },
  fenceV(c,d){c.fillStyle='rgba(170,175,180,.3)';c.fillRect(1,0,3,d+24);c.fillStyle='#6d7278';c.fillRect(1,0,1.6,d);for(let y=0;y<=d;y+=20)c.fillRect(0.5,Math.min(y,d-1),3,25);},
  plaque(c,text){
    c.fillStyle='#55595f';c.fillRect(13,12,2,18);
    c.fillStyle='#1d1d1f';c.fillRect(1,0,26,14);c.fillStyle='#f0c331';c.fillRect(2,1,24,12);
    c.fillStyle='#1d1d1f';for(let x=2;x<26;x+=5){c.beginPath();c.moveTo(x,13);c.lineTo(x+2.5,13);c.lineTo(x+5,10.5);c.lineTo(x+2.5,10.5);c.closePath();c.fill();}
    c.font='bold 3.7px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,14,5.8);
  },
  /* --- ruínas antigas --- */
  stone(c,x,y,w,h,rng){c.fillStyle=rng.pick(['#aaa391','#9f9886','#b3ac9a','#958e7d']);c.fillRect(x,y,w,h);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(x,y,w,1);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x,y+h-1,w,1);c.fillRect(x+w-1,y,1,h);},
  moss(c,x,y,w,h,rng,n){for(let i=0;i<n;i++){c.fillStyle=rng.pick(['rgba(76,110,52,.8)','rgba(96,132,60,.75)','rgba(58,88,44,.8)']);c.beginPath();c.arc(x+rng.next()*w,y+rng.next()*h,rng.range(1,3.2),0,TAU);c.fill();}},
  column(c,o){
    const rng=new RNG(o.seed),r=o.r,h=o.h,W=r*2+6,cx=W/2,top=8;
    c.fillStyle='#8c8574';c.fillRect(0,top+h-2,W,6);c.fillStyle='#b5ae9c';c.fillRect(0,top+h-6,W,4);
    const g=c.createLinearGradient(cx-r,0,cx+r,0);g.addColorStop(0,'#cfc8b6');g.addColorStop(0.45,'#b4ad9b');g.addColorStop(1,'#7e7869');c.fillStyle=g;c.fillRect(cx-r,top,r*2,h-6);
    c.fillStyle='rgba(0,0,0,.14)';for(let x=cx-r+2.5;x<cx+r-1;x+=3.2)c.fillRect(x,top,0.9,h-6);
    if(o.broken){c.fillStyle='#c9c2b0';c.beginPath();c.moveTo(cx-r,top+2);for(let i=0;i<=6;i++)c.lineTo(cx-r+i*r/3,top+rng.range(-5,5));c.lineTo(cx+r,top+3);c.lineTo(cx+r,top+6);c.lineTo(cx-r,top+6);c.closePath();c.fill();
      c.strokeStyle='rgba(60,50,40,.55)';c.lineWidth=0.8;c.beginPath();let x=cx+rng.range(-r/2,r/2),y=top+4;c.moveTo(x,y);for(let i=0;i<4;i++){x+=rng.range(-3,3);y+=rng.range(5,10);c.lineTo(x,y);}c.stroke();}
    else{c.fillStyle='#c4bdab';c.fillRect(0,top-6,W,6);c.fillStyle='#d8d1bf';c.fillRect(0,top-8,W,3);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,top-1,W,1.5);c.fillStyle='#9a937f';c.fillRect(cx-r-1,top,r*2+2,2);}
    this.moss(c,cx-r,top+h-22,r*2,18,rng,14);this.moss(c,cx-r,top-4,r*2,8,rng,o.broken?6:3);
    c.strokeStyle='rgba(56,92,48,.9)';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();let x=cx+rng.range(-r,r),y=top+h-4;c.moveTo(x,y);while(y>top+h*rng.range(0.1,0.5)){x+=rng.range(-2.5,2.5);y-=rng.range(3,5);c.lineTo(x,y);}c.stroke();}
    if(o.runes){c.strokeStyle=rgba(RUNE_GLOW,.55);c.lineWidth=0.8;for(let y=top+10;y<top+h-14;y+=9)glyph(c,cx,y,5,o.seed+y);}
  },
  drum(c,seed){const rng=new RNG(seed);
    const g=c.createLinearGradient(0,4,0,20);g.addColorStop(0,'#d0c9b7');g.addColorStop(1,'#827b6a');c.fillStyle=g;rrect(c,0,4,30,16,4);c.fill();
    c.fillStyle='rgba(0,0,0,.14)';for(let y=6;y<20;y+=3)c.fillRect(1,y,28,0.8);
    c.fillStyle='#bdb5a2';ell(c,29,12,4,8);c.fill();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=0.6;ell(c,29,12,2.5,5);c.stroke();this.moss(c,2,4,24,8,rng,10);},
  ruinWall(c,w,h,seed){
    const rng=new RNG(seed),d=12,prof=[];for(let x=0;x<=w;x+=6)prof.push(rng.range(0,h*0.55)*(x<w*0.2||x>w*0.8?1.3:0.7));
    c.save();c.beginPath();c.moveTo(0,d+h);prof.forEach((p,i)=>c.lineTo(Math.min(w,i*6),p));c.lineTo(w,d+h);c.closePath();c.clip();
    for(let y=0;y<d+h;y+=6)for(let x=-((y/6)%2)*6;x<w;x+=12)this.stone(c,x,y,12,6,rng);
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,d,w,h);c.restore();
    c.save();c.beginPath();prof.forEach((p,i)=>c.lineTo(Math.min(w,i*6),p));c.lineTo(w,prof[prof.length-1]+d);for(let i=prof.length-1;i>=0;i--)c.lineTo(Math.min(w,i*6),prof[i]+d);c.closePath();c.fillStyle='#c4bdab';c.fill();c.restore();
    for(let i=0;i<w/6;i++){const x=rng.range(0,w),p=prof[Math.min(prof.length-1,Math.round(x/6))];this.moss(c,x-3,p,6,d,rng,2);}
    c.strokeStyle='rgba(56,92,48,.9)';c.lineWidth=1;for(let i=0;i<w/18;i++){c.beginPath();let x=rng.range(2,w-2),y=d+h;c.moveTo(x,y);const top=h*rng.range(0.3,0.9);while(y>d+h-top){x+=rng.range(-2.5,2.5);y-=rng.range(3,5);c.lineTo(x,y);}c.stroke();}
    c.strokeStyle=rgba(RUNE_GLOW,.45);c.lineWidth=0.8;for(let x=8;x<w-8;x+=10)if(rng.chance(.5))glyph(c,x,d+h*0.6,5,seed+x);
  },
  obelisk(c,h,seed){
    const rng=new RNG(seed),W=16;c.fillStyle='#6f6a5c';c.beginPath();c.moveTo(1,h+14);c.lineTo(3,8);c.lineTo(8,2);c.lineTo(13,8);c.lineTo(15,h+14);c.closePath();c.fill();
    c.fillStyle='#8a8473';c.beginPath();c.moveTo(1,h+14);c.lineTo(3,8);c.lineTo(8,2);c.lineTo(8,h+14);c.closePath();c.fill();
    c.fillStyle='#a49d8a';c.fillRect(0,h+10,W,5);
    c.shadowColor=RUNE_GLOW;c.shadowBlur=4;c.strokeStyle=rgba(RUNE_GLOW,.85);c.lineWidth=0.8;for(let y=14;y<h+4;y+=8)glyph(c,8,y,4.5,seed+y);c.shadowBlur=0;
    this.moss(c,1,h,14,12,rng,10);
  },
};
const TREE_TYPES=[
  {name:'Sibipiruna',dark:'#2f5a2b',mid:'#3f7536',light:'#5f9a4a'},
  {name:'Oiti',dark:'#24502c',mid:'#33693a',light:'#4f8c4c'},
  {name:'Ipê-amarelo',dark:'#5e6a25',mid:'#8b8f2a',light:'#e2c640',flower:'#f4d34a'},
  {name:'Jacarandá',dark:'#3f3a5c',mid:'#5e4f86',light:'#8f78bf',flower:'#b49be0'},
  {name:'Figueira',dark:'#2a4a26',mid:'#3d6634',light:'#6a9a52'},
  {name:'Flamboyant',dark:'#5a2a20',mid:'#a2352a',light:'#e2573c',flower:'#ff7a4a'},
];
const PINE={name:'Pinheiro',kind:'conifer',dark:'#1f3d2a',mid:'#2b5236',light:'#3f6e45'};
const ANCIENT={name:'Árvore ancestral',big:true,vines:true,dark:'#1f3a30',mid:'#2b4f3c',light:'#4a7350'};
const DEAD={name:'Árvore seca',kind:'dead'};
const BUSHES=[{dark:'#2f5a2a',mid:'#3f7536',light:'#6aa055'},{dark:'#2f5a2a',mid:'#3f7536',light:'#6aa055',flower:'#e2425c'},{dark:'#2f5a2a',mid:'#41753a',light:'#6aa055',flower:'#f4f0e6'},{dark:'#2a4a33',mid:'#3a6044',light:'#5a8a5a',flower:'#b49be0'}];
const CAR_COLORS=[['#c0392b','vermelho'],['#2c5aa0','azul'],['#e8e6e1','branco'],['#24272c','preto'],['#9aa3ab','prata'],['#e0b23a','amarelo'],['#2f6b4f','verde'],['#7a3046','vinho'],['#5a6470','grafite'],['#d97a2b','laranja']];
const CAR_MODELS={
  sedan:{L:44,Wd:20,h:11,cab:[0.30,0.74],name:'Sedã',mass:1300},
  hatch:{L:37,Wd:19,h:12,cab:[0.30,0.86],name:'Hatch',mass:1050},
  suv:{L:46,Wd:22,h:15,cab:[0.26,0.86],name:'SUV',rack:true,mass:1900},
  pickup:{L:50,Wd:22,h:14,cab:[0.36,0.66],bed:true,name:'Picape',mass:2100},
  van:{L:50,Wd:22,h:19,cab:[0.10,0.95],name:'Van',tall:true,mass:2300},
  taxi:{L:44,Wd:20,h:11,cab:[0.30,0.74],name:'Táxi',taxi:true,mass:1300,color:['#f2c230','amarelo']},
  truck:{L:74,Wd:26,h:26,cab:[0.75,1],box:true,name:'Caminhão-baú',mass:8000},
  wreck:{L:44,Wd:20,h:9,cab:[0.30,0.74],name:'Carro abandonado',wreck:true,mass:950},
};
