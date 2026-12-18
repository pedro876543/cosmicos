/* ---------- 8Y. SELETOR DE MANIFESTAÇÕES E AJUSTE DE ANIMAÇÕES LONGAS (ETAPA 15A) ----------
   Cria o seletor (classe em powers/mira/08rb-caos-absoluto.js), trata as teclas enquanto ele está aberto (estado 'manif', simulação
   pausada: 1–3 escolhem, V ou Esc fecham) e liga a opção "Animações longas de transformação" do menu e da pausa. */
{const IN=Game.prototype.bindUI;Game.prototype.bindUI=function(...a){const r=IN.apply(this,a);if(!this.manifSel)this.manifSel=new ManifestSelector(this);
   if(this.settings.animLongas===undefined)this.settings.animLongas=true;const $=id=>document.getElementById(id);
   for(const id of['optAnimLongas','chkAnimLongas']){const el=$(id);if(el)el.onchange=e=>{this.settings.animLongas=e.target.checked;this.applySettings();};}return r;};}
{const A=Game.prototype.applySettings;Game.prototype.applySettings=function(){const r=A.call(this);const v=this.settings.animLongas!==false;for(const id of['optAnimLongas','chkAnimLongas']){const el=document.getElementById(id);if(el)el.checked=v;}return r;};}
{const H=Game.prototype.handleActions;Game.prototype.handleActions=function(){if(this.state!=='manif'||!this.manifSel)return H.call(this);
   for(const a of this.input.drain()){if(a.action==='pause'||a.action==='transform'){this.manifSel.close();continue;}
     if(a.action&&a.action.startsWith('slot')&&!a.alt){const i=(+a.action.slice(4)+9)%10;if(i<3)this.manifSel.pick(i);}}};}
{const F=Game.prototype.frame;Game.prototype.frame=function(...a){if(this.manifSel)this.manifSel.update();return F.apply(this,a);};}
{const BM=Game.prototype.bindMenu;Game.prototype.bindMenu=function(...a){const r=BM.apply(this,a);const el=document.getElementById('optAnimLongas');if(el){el.checked=this.settings.animLongas!==false;el.onchange=e=>{this.settings.animLongas=e.target.checked;};}return r;};}
