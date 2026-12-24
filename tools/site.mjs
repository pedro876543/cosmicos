// Prepara a pasta do site (Vercel): o jogo gerado + ícone, capa e manifesto de aplicativo. O código do jogo não muda.
// Uso: node tools/build.mjs && node tools/site.mjs <pasta do repositório jogodocaos> [endereço do site]
import fs from 'node:fs';import path from 'node:path';
const out=process.argv[2],url=(process.argv[3]||'https://jogo-do-caos-coral.vercel.app').replace(/\/$/,'');if(!out){console.error('Informe a pasta de destino');process.exit(1);}
const h=fs.readFileSync('dist/Scarlet_Phoenix.html','utf8'),k='</title>\n',i=h.indexOf(k);if(i<0||h.indexOf('rel="manifest"')>=0)throw new Error('dist inesperado');
const tags=`<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#07040b">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Jogo do Caos">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website">
<meta property="og:title" content="Scarlet Witch &amp; Phoenix">
<meta property="og:description" content="Duas heroínas, uma cidade e poderes de magia e mente.">
<meta property="og:url" content="${url}/">
<meta property="og:image" content="${url}/capa.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`;
fs.writeFileSync(path.join(out,'index.html'),h.slice(0,i+k.length)+tags+h.slice(i+k.length));for(const f of fs.readdirSync('src/site'))fs.copyFileSync(path.join('src/site',f),path.join(out,f));console.log('site pronto em',out);
