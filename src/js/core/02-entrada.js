/* ---------- 2. ENTRADA ---------- */
// Ações ativas nesta etapa
const BINDINGS = {
  moveUp:['KeyW'], moveDown:['KeyS'], moveLeft:['KeyA'], moveRight:['KeyD'],
  run:['ShiftLeft','ShiftRight'], inspect:['KeyF'], info:['Tab'], pause:['Escape'], perf:['F2'],
  defend:['KeyE'], dodge:['Space'], confirm:['Enter','NumpadEnter'], quick:['Backquote','Quote'], ringToggle:['KeyH'], special:['KeyR'], tk:['KeyQ'], precision:['KeyB'], barrier:['KeyX'], flight:['KeyG'], descend:['ControlLeft','ControlRight'], perception:['KeyZ'], reality:['KeyT'], transform:['KeyV'], astral:['KeyC'],
};
// Ações reservadas para acesso direto a habilidades (etapas futuras): Q R T G Z X C V (E é a defesa desde a etapa 07)
const RESERVED_BINDINGS = {

};
for(let i=1;i<=10;i++) BINDINGS['slot'+(i%10)]=['Digit'+(i%10)]; // etapa 08: 1–0 selecionam espaços; Alt + 1–0 trocam o conjunto

class Input{
  constructor(canvas){
    this.canvas=canvas; this.down=new Set(); this.queue=[]; this.codeMap=new Map(); this.actionCodes={};
    this.mouse={x:0,y:0,inside:false,moved:false,buttons:[false,false,false]};
    this.wheel=0; this.lastReserved=null; this.stick=null; // direcional por toque: {x,y,run}
    this.bind(BINDINGS,false); this.bind(RESERVED_BINDINGS,true);
    const prevent=new Set(['Tab','F2','AltLeft','AltRight','Space']);
    addEventListener('keydown',e=>{
      const act=this.codeMap.get(e.code);
      if(act||prevent.has(e.code)||(e.altKey&&/^(Digit|Key)/.test(e.code))) e.preventDefault();
      if(e.repeat) return;
      this.down.add(e.code);
      if(act){const ev={action:act.name,reserved:act.reserved,alt:e.altKey,ctrl:e.ctrlKey,shift:e.shiftKey,code:e.code};this.queue.push(ev);if(act.reserved)this.lastReserved=ev;}
    },{capture:true});
    addEventListener('keyup',e=>{this.down.delete(e.code);if(e.code.startsWith('Alt'))e.preventDefault();},{capture:true});
    addEventListener('blur',()=>{this.down.clear();this.mouse.buttons.fill(false);if(this.onBlur)this.onBlur('perda de foco da janela');});
    document.addEventListener('visibilitychange',()=>{this.down.clear();this.mouse.buttons.fill(false);if(this.onBlur)this.onBlur('janela oculta');});
    addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();this.mouse.x=e.clientX-r.left;this.mouse.y=e.clientY-r.top;this.mouse.moved=true;this.mouse.inside=true;});
    canvas.addEventListener('mouseleave',()=>this.mouse.inside=false);
    canvas.addEventListener('mousedown',e=>{this.mouse.buttons[e.button]=true;canvas.focus();if(e.button===0||e.button===2)this.queue.push({action:e.button===0?'attack':'shoot',mouse:true});if(this.onGesture)this.onGesture();});
    addEventListener('mouseup',e=>{const was=this.mouse.buttons[e.button];this.mouse.buttons[e.button]=false;if(e.button===2&&was)this.queue.push({action:'abilityUp',mouse:true});});
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('wheel',e=>{e.preventDefault();this.wheel+=e.deltaY*(e.deltaMode===1?16:1);this.wheelMod=e.shiftKey?'shift':null;},{passive:false});
  }
  bind(map,reserved){for(const[name,codes]of Object.entries(map)){this.actionCodes[name]=codes;for(const c of codes)this.codeMap.set(c,{name,reserved});}}
  isDown(action){const c=this.actionCodes[action];if(!c)return false;for(const k of c)if(this.down.has(k))return true;return false;}
  drain(){const q=this.queue;this.queue=[];return q;}
  takeWheel(){const w=this.wheel;this.wheel=0;return w;}
}
