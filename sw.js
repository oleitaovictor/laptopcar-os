/* LAPTOPCAR - funciona sem internet. Troque o número da versão ao mudar este arquivo. */
const V='laptopcar-v3';
const ARQ=['./','./index.html','./logo-branca.png','./logo-branca.svg','./jspdf.umd.min.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all(ARQ.map(a=>c.add(a).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
const guardar=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(V).then(ch=>ch.put(req,c))}return res};

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;                        /* envios à nuvem (POST) passam direto */
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;              /* Apps Script e outros: não mexe */
  if(r.mode==='navigate'){                           /* página: sempre tenta a versão nova primeiro */
    e.respondWith(fetch(r).then(x=>guardar('./index.html',x)).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(c=>{
    const rede=fetch(r).then(x=>guardar(r,x)).catch(()=>c);
    return c||rede;
  }));
});
