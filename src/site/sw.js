// Jogo offline: guarda o jogo no aparelho na primeira visita. Com internet, a página vem sempre da rede (versão mais nova) e a cópia
// guardada é renovada; sem internet, ou se a rede demorar mais de 4 s, abre a cópia. VERSAO é trocada por tools/site.mjs a cada geração.
const VERSAO='__VERSAO__',CACHE='jogo-do-caos-'+VERSAO;
const ARQUIVOS=['/','/manifest.webmanifest','/apple-touch-icon.png','/icone-192.png','/icone-512.png','/icone-recortavel-512.png','/favicon-48.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith('jogo-do-caos-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'){if(u.pathname!=='/'&&u.pathname!=='/index.html')return;
    const guardada=()=>caches.open(CACHE).then(c=>c.match('/')),rede=fetch(r).then(async x=>{if(x.ok&&!x.redirected){const copia=x.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put('/',copia)).catch(()=>{}));}return x;});
    e.respondWith((async()=>{const g=await guardada();if(!g)return rede;rede.catch(()=>{});
      const x=await Promise.race([rede.catch(()=>null),new Promise(k=>setTimeout(k,4000,null))]);return x&&x.ok?x:g;})());return;}
  e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(g=>g||fetch(r)));});
