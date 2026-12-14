const V='dryden-visit-v1';
const CORE=['./','index.html','site-plan.jpg','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png','../../brand/turf-tek-logo-white.png','../../brand/turf-tek-logo-deep-spring.png','../../brand/fonts/Satoshi-Regular.woff2','../../brand/fonts/Satoshi-Medium.woff2','../../brand/fonts/Satoshi-Bold.woff2','../../brand/fonts/Satoshi-Black.woff2','../../brand/fonts/Giften.woff'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('dryden-visit-')&&k!==V)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
