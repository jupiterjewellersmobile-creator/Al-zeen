const C='alzeen-v8',CDN='https://cdn.jsdelivr.net/npm/';
const FILES=['./','index.html','app.js','config.js','manifest.json','logo.png','bg1.jpg','bg2.jpg','bg3.jpg','bg4.jpg','bg5.jpg','bg6.jpg','bg7.jpg','icon-192.png','icon-512.png',
CDN+'react@18.3.1/umd/react.production.min.js',CDN+'react-dom@18.3.1/umd/react-dom.production.min.js',CDN+'htm@3.1.1/dist/htm.js',CDN+'@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>skipWaiting()));
self.onfetch=e=>{const u=new URL(e.request.url);
 // never cache gold prices or cloud data
 if(e.request.method!=='GET'||!(u.origin===location.origin||/jsdelivr|fonts\.g/.test(u.host)))return;
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request);const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});if(hit){net.catch(()=>{});return hit}return net}))};
