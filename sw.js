const prefix='trinkwasser:'+self.registration.scope+':';
const version=prefix+'2.2.0';
const assets=['./print.js','./index.html','./manifest.json','./icon.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const path=req.url.split('?')[0];
 const asset=path===self.registration.scope?'./index.html':assets.find(a=>new URL(a,self.registration.scope).href===path);
 if(asset)event.respondWith(caches.open(version).then(async cache=>(await cache.match(asset))||fetch(req)));
});
