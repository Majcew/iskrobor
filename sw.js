const key='iskrobor-5',files=['./game.js','./visual.js','./journey.js','./locale.js','./index.html','./three.min.js','./forest.mp3','./manifest.webmanifest','./192.png','./512.png']
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request.mode==='navigate'?'./index.html':e.request)||Response.error()))}
