const key='estelat-ribes-v4-01',files=["./", "./192.png", "./512.png", "./art/cotton_jersey_diff.webp", "./art/cotton_jersey_nor_gl.webp", "./art/cotton_jersey_rough.webp", "./art/grey_plaster_diff.webp", "./art/grey_plaster_nor_gl.webp", "./art/grey_plaster_rough.webp", "./art/light.hdr", "./art/rectangular_paving_diff.webp", "./art/rectangular_paving_nor_gl.webp", "./art/rectangular_paving_rough.webp", "./art/sandstone_blocks_04_diff.webp", "./art/sandstone_blocks_04_nor_gl.webp", "./art/sandstone_blocks_04_rough.webp", "./art/sky.webp", "./art/white_sandstone_bricks_diff.webp", "./art/white_sandstone_bricks_nor_gl.webp", "./index.html", "./install.js", "./joc.js", "./manifest.webmanifest", "./rgb.js", "./three.min.js"]
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('estelat-ribes-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(key).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})
