const CACHE='tonystudio-v1-0-19';
const ASSETS=['./','./index.html','./manifest.webmanifest','./escudo-tonyfulbo.webp','./tonyfulbo-192.png','./tonyfulbo-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(async cache=>{await Promise.allSettled(ASSETS.map(a=>cache.add(a).catch(()=>{})))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>(key.startsWith('tonystudio-')||key.startsWith('tonyfulbo-'))&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==location.origin)return;
 const path=url.pathname;
 const critical=event.request.mode==='navigate'||path.endsWith('/sw.js')||path.endsWith('/index.html')||path.endsWith('/manifest.webmanifest');
 if(critical){
  event.respondWith(fetch(event.request,{cache:'no-cache'}).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response}).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./index.html'))));
  return;
 }
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response}).catch(()=>caches.match('./index.html'))));
});
