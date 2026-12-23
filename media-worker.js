// 只缓存本项目的静态媒体。替换同名资源时递增版本，不接管 HTML 和脚本。
const prefix='dengdeng-media-'+self.registration.scope+'-';
const version=prefix+'1';
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(
    keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k))
  ))]));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||request.headers.has('range')||
     !request.url.startsWith(self.registration.scope))return;
  const path=request.url.slice(self.registration.scope.length);
  if(!/^(images\/.*\.webp|audio\/.*\.mp3)(\?|$)/.test(path))return;
  let write;
  const response=(async()=>{
    const cache=await caches.open(version).catch(()=>null);
    if(!cache)return fetch(request);
    const hit=await cache.match(request).catch(()=>null);
    if(hit)return hit;
    const fresh=await fetch(request);
    if(fresh.status===200&&/^(image|audio)\//.test(fresh.headers.get('content-type')))
      write=cache.put(request,fresh.clone()).catch(()=>{});
    return fresh;
  })();
  event.respondWith(response);
  event.waitUntil(response.then(()=>write,()=>{}));
});
