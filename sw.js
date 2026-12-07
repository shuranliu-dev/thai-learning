const PREFIX='thai-everyday-628b9fa9-';const CACHE=PREFIX+'6607e661dbac';const BASE="/thai-learning/";const FILES=["/thai-learning/","/thai-learning/assets/index-CqSE0v1R.css","/thai-learning/assets/index-D8w_CAo7.js","/thai-learning/icon.svg","/thai-learning/manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(BASE)||u.search)return;
if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match(BASE)).then(r=>r||Response.error())));return;}
if(FILES.some(f=>new URL(f,self.location.origin).pathname===u.pathname))e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request,{ignoreVary:true}))||fetch(e.request)));
});