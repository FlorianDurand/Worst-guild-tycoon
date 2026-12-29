// Service worker : tout le jeu est copié sur le téléphone à l'installation, puis servi hors ligne.
// Une nouvelle version (version.js) est téléchargée en arrière-plan et s'affiche au lancement suivant.
importScripts('./version.js');
const CACHE='wgt-'+self.WGT_VERSION;
const FILES=['./','./index.html','./style.css','./version.js','./pwa.js','./engine.js','./content.js','./stage.js','./ui.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
const FONTS='https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@700&family=Work+Sans:wght@400;600;700&display=swap';
// les polices sont un plus : si elles manquent, le jeu marche avec celles du téléphone
async function fonts(c){
  const r=await fetch(FONTS);if(!r.ok)return;
  const css=await r.clone().text();await c.put(FONTS,r);
  const urls=[...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(m=>m[1]))];
  await Promise.allSettled(urls.map(u=>c.add(u)));
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
  await fonts(c).catch(()=>{});
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('wgt-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const own=new URL(e.request.url).origin===location.origin;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(e.request,{ignoreSearch:own,ignoreVary:true})||(e.request.mode==='navigate'&&await c.match('./index.html'));
    return hit||fetch(e.request);
  })());
});
