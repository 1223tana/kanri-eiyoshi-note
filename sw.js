'use strict';
const CACHE='kanri-note-v2-20261218';
const ASSETS=['./index.html','./manifest.json'];

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE)
    .then(cache=>cache.addAll(ASSETS))
    .then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys
      .filter(k=>(k.startsWith('kanri-note-')
        ||k==='kn-v1'||k==='kanri-eiyoshi-v1')
        &&k!==CACHE)
      .map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||
    !req.url.startsWith(self.registration.scope))return;

  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE)
          .then(cache=>cache.put('./index.html',copy)));
      }
      return response;
    }).catch(()=>caches.match('./index.html')));
  }else if(ASSETS.some(p=>
    new URL(p,self.registration.scope).href===req.url)){
    event.respondWith(fetch(req).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE)
          .then(cache=>cache.put(req,copy)));
      }
      return response;
    }).catch(()=>caches.match(req)));
  }
});
