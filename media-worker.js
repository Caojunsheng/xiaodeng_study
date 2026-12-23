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
  if(/^(|index\.html|friends\.js|park\.(js|css)|stories\.js|pack\.json)(\?|$)/.test(path)){
    event.respondWith(onlineOrPack(request,path));
    return;
  }
  if(!/^(images\/.*\.webp|audio\/.*\.mp3)(\?|$)/.test(path))return;
  let write;
  const response=(async()=>{
    const cache=await caches.open(version).catch(()=>null);
    if(!cache)return onlineOrPack(request,path);
    const hit=await cache.match(request).catch(()=>null);
    if(hit)return hit;
    const fresh=await onlineOrPack(request,path);
    if(fresh.status===200&&/^(image|audio)\//.test(fresh.headers.get('content-type')))
      write=cache.put(request,fresh.clone()).catch(()=>{});
    return fresh;
  })();
  event.respondWith(response);
  event.waitUntil(response.then(()=>write,()=>{}));
});
// The current page always wins online. Only completed, explicitly requested
// packs can supply a response when the network is unavailable.
async function onlineOrPack(request,path){
 try{
   const response=await fetch(request);
   if(response.ok||response.status<500)return response;
   return await fromPack(path)||response;
 }catch(error){
   const saved=await fromPack(path);
   if(saved)return saved;
   throw error;
 }
}
async function fromPack(path){
 const scope=self.registration.scope;
 for(const key of (await caches.keys()).reverse()){
   if(!key.startsWith('dengdeng-play-'+scope))continue;
   const cache=await caches.open(key);
   if(!await cache.match(scope+'index.html'))continue;
   const hit=await cache.match(scope+(path.split('?')[0]?path:'index.html'));
   if(hit)return hit;
 }
}
