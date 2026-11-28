// Seeti - sw.js - v14 - FINAL - Repo Safe Cache - Har Repo Ka Alag Cache
const REPO = (self.registration.scope.split('/').filter(Boolean).pop() || 'root').replace(/[^a-zA-Z0-9_-]/g,'_');
const CACHE='seeti-v14-final__'+REPO;
console.log('[Seeti SW] Repo Cache:', CACHE);
const FILES=[
  './','./index.html','./manifest.json','./icon.svg',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/lib/codemirror.min.css',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/theme/material-darker.min.css',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/lib/codemirror.min.js',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/mode/htmlmixed/htmlmixed.js',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/mode/xml/xml.js',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/mode/javascript/javascript.js',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/mode/css/css.js',
  'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/addon/edit/closebrackets.js'
];
self.addEventListener('install',e=>{
  console.log('[Seeti SW] Install ho raha hai...', CACHE);
  e.waitUntil(
    caches.open(CACHE).then(async (cache)=>{
      for(let url of FILES){
        try{ let res=await fetch(url); if(res.ok){ await cache.put(url,res); console.log('[Seeti SW] Cached:',url); } }
        catch(err){ console.log('[Seeti SW] Cache FAIL - Skip kiya:',url); }
      }
    }).then(()=>self.skipWaiting())
  );
});
self.addEventListener('activate',e=>{
  console.log('[Seeti SW] Activate ho gaya', CACHE);
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
  );
});
self.addEventListener('message',e=>{
  if(e.data && e.data.type==='SKIP_WAITING'){ self.skipWaiting(); }
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if(cached) return cached;
      return fetch(e.request).then(res=>{
        if(res.ok){
          let copy=res.clone();
          caches.open(CACHE).then(c=>c.put(e.request,copy));
        }
        return res;
      }).catch(()=>{
        if(e.request.mode==='navigate'){ return caches.match('./index.html'); }
        return caches.match(e.request);
      });
    })
  );
});
