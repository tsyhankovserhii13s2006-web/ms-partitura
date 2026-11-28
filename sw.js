const C="partitura-v35";
const CORE=["./","index.html","tracker.js","engine.js","app.js","icons.js","instruments.js","omr.js","align.js","vendor/tf.min.js","vendor/pdf.min.mjs","vendor/pdf.worker.min.mjs","vendor/yamnet/model.json","vendor/yamnet/group1-shard1of4.bin","vendor/yamnet/group1-shard2of4.bin","vendor/yamnet/group1-shard3of4.bin","vendor/yamnet/group1-shard4of4.bin","logo-ms.png","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
