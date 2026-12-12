/* ---------- 6. PINTURA DO CHÃO ---------- */
const Ground={
  clipTo(c,r){c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();},
  inClip(clip,x,y,m=0){return x>clip.x-m&&x<clip.x+clip.w+m&&y>clip.y-m&&y<clip.y+clip.h+m;},
  grass(c,r,seed,clip,base=PAL.grass,flowers=true){
    c.fillStyle=base;c.fillRect(r.x,r.y,r.w,r.h);
    const g=new RNG(seed);this.clipTo(c,r);
    const n=Math.floor(r.w*r.h/1800);
    for(let i=0;i<n;i++){const x=r.x+g.next()*r.w,y=r.y+g.next()*r.h,rad=g.range(10,36),l=g.next()<.5;if(!this.inClip(clip,x,y,rad))continue;c.fillStyle=l?'rgba(150,200,95,.10)':'rgba(25,55,20,.12)';c.beginPath();c.arc(x,y,rad,0,TAU);c.fill();}
    const m=Math.floor(r.w*r.h/45),cols=['#4a7638','#6c9a4c','#80ae59','#3f6a31'];
    for(let i=0;i<m;i++){const x=r.x+g.next()*r.w,y=r.y+g.next()*r.h,k=(g.next()*4)|0;if(!this.inClip(clip,x,y))continue;c.fillStyle=cols[k];c.fillRect(x,y,1,2.2);}
    if(flowers){const f=Math.floor(r.w*r.h/1400),fc=['#f4f0e6','#f2c33c','#e2425c','#b49be0'];for(let i=0;i<f;i++){const x=r.x+g.next()*r.w,y=r.y+g.next()*r.h,k=(g.next()*4)|0;if(!this.inClip(clip,x,y))continue;c.fillStyle=fc[k];c.fillRect(x,y,1.5,1.5);}}
    c.restore();
  },
  paving(c,r,seed,tile=16,color=PAL.paving,style='grid'){
    c.fillStyle=color;c.fillRect(r.x,r.y,r.w,r.h);this.clipTo(c,r);
    const g=new RNG(seed);
    if(style==='mosaic'){c.fillStyle='rgba(60,52,44,.32)';for(let y=r.y-20;y<r.y+r.h+20;y+=22){c.beginPath();for(let x=r.x;x<=r.x+r.w;x+=4)c.lineTo(x,y+Math.sin((x)/18)*6);for(let x=r.x+r.w;x>=r.x;x-=4)c.lineTo(x,y+7+Math.sin((x)/18)*6);c.closePath();c.fill();}}
    else if(style==='slab'){c.fillStyle='rgba(60,52,42,.16)';for(let y=r.y,row=0;y<r.y+r.h;y+=tile,row++){c.fillRect(r.x,y,r.w,1);for(let x=r.x+(row%2)*tile;x<r.x+r.w;x+=tile*2)c.fillRect(x,y,1,tile);}}
    else{c.fillStyle='rgba(60,52,42,.14)';for(let x=r.x;x<r.x+r.w;x+=tile)c.fillRect(x,r.y,1,r.h);for(let y=r.y;y<r.y+r.h;y+=tile)c.fillRect(r.x,y,r.w,1);}
    for(let i=0;i<r.w*r.h/2600;i++){c.fillStyle=g.chance(.5)?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';c.fillRect(r.x+g.next()*r.w,r.y+g.next()*r.h,tile,tile);}
    c.restore();
  },
  dirt(c,r,seed,base=PAL.dirt){
    c.fillStyle=base;c.fillRect(r.x,r.y,r.w,r.h);this.clipTo(c,r);
    const g=new RNG(seed);for(let i=0;i<r.w*r.h/900;i++){c.fillStyle=g.pick(['rgba(0,0,0,.12)','rgba(255,240,210,.09)','rgba(90,70,50,.3)']);const s=g.range(1,3);c.fillRect(r.x+g.next()*r.w,r.y+g.next()*r.h,s,s);}
    for(let i=0;i<r.w*r.h/9000;i++){c.fillStyle='rgba(40,30,20,.12)';c.beginPath();c.arc(r.x+g.next()*r.w,r.y+g.next()*r.h,g.range(8,26),0,TAU);c.fill();}
    c.restore();
  },
  asphalt(c,r,seed,base=PAL.asphalt,wear=1){
    c.fillStyle=base;c.fillRect(r.x,r.y,r.w,r.h);this.clipTo(c,r);
    const g=new RNG(seed);
    for(let i=0;i<r.w*r.h/11000;i++){c.fillStyle=g.chance(.5)?'rgba(0,0,0,.08)':'rgba(255,255,255,.035)';c.fillRect(r.x+g.next()*r.w,r.y+g.next()*r.h,g.range(14,46),g.range(10,30));}
    c.strokeStyle='rgba(15,15,18,.45)';c.lineWidth=0.8;
    for(let i=0;i<r.w*r.h/26000*wear;i++){let x=r.x+g.next()*r.w,y=r.y+g.next()*r.h,a=g.next()*TAU;c.beginPath();c.moveTo(x,y);for(let k=0;k<5;k++){a+=g.range(-.9,.9);x+=Math.cos(a)*g.range(4,10);y+=Math.sin(a)*g.range(4,10);c.lineTo(x,y);}c.stroke();}
    for(let i=0;i<r.w*r.h/60000;i++){c.fillStyle='rgba(10,10,12,.22)';ell(c,r.x+g.next()*r.w,r.y+g.next()*r.h,g.range(4,10),g.range(3,6));c.fill();}
    c.restore();
  },
  concrete(c,r,seed,base=PAL.concrete){
    c.fillStyle=base;c.fillRect(r.x,r.y,r.w,r.h);this.clipTo(c,r);const g=new RNG(seed);
    c.fillStyle='rgba(40,38,34,.18)';for(let x=r.x;x<r.x+r.w;x+=48)c.fillRect(x,r.y,1.2,r.h);for(let y=r.y;y<r.y+r.h;y+=48)c.fillRect(r.x,y,r.w,1.2);
    for(let i=0;i<r.w*r.h/3000;i++){c.fillStyle=g.chance(.5)?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';c.fillRect(r.x+g.next()*r.w,r.y+g.next()*r.h,g.range(6,24),g.range(6,24));}
    for(let i=0;i<r.w*r.h/18000;i++){c.fillStyle='rgba(20,18,15,.25)';ell(c,r.x+g.next()*r.w,r.y+g.next()*r.h,g.range(3,9),g.range(2,6));c.fill();}
    c.restore();
  },
  forest(c,r,seed,clip){
    c.fillStyle=PAL.forest;c.fillRect(r.x,r.y,r.w,r.h);this.clipTo(c,r);const g=new RNG(seed);
    for(let i=0;i<r.w*r.h/1600;i++){const x=r.x+g.next()*r.w,y=r.y+g.next()*r.h,rad=g.range(8,30);if(!this.inClip(clip,x,y,rad))continue;c.fillStyle=g.pick(['rgba(20,40,20,.22)','rgba(90,120,60,.12)','rgba(80,60,35,.18)']);c.beginPath();c.arc(x,y,rad,0,TAU);c.fill();}
    for(let i=0;i<r.w*r.h/30;i++){const x=r.x+g.next()*r.w,y=r.y+g.next()*r.h,k=g.next();if(!this.inClip(clip,x,y))continue;c.fillStyle=k<.3?'#6a5a34':k<.55?'#2a4a26':k<.8?'#4a6e38':'#7a6a3a';c.fillRect(x,y,k<.3?2:1,k<.3?1.4:2.4);}
    c.restore();
  },
};
