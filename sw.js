// Offline play: open instantly from the saved copy, and fetch any new version for next time.
const CACHE='squishy-pals-v1';
const FILES=['./','manifest.webmanifest','fredoka.woff2','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('squishy-pals-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin)return;
  const key=q.mode==='navigate'?'./':q;
  const fresh=fetch(q.mode==='navigate'?new Request('./',{cache:'no-cache'}):q).then(async r=>{
    if(r.ok&&!r.redirected&&r.status===200)await (await caches.open(CACHE)).put(key,r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.match(key,{ignoreSearch:true}).then(hit=>hit||fresh));
});
