// غيّر رقم النسخة عند كل تحديث للعبة
const CACHE='shadow-weaver-v20-village3';
const CORE=['./', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
const FONT=['https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@600&display=swap'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
  try{ // الخط اختياري: فشله لا يوقف التثبيت
    for(const u of FONT){
      const r=await fetch(u); const css=await r.clone().text(); await c.put(u,r);
      await c.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]));
    }
  }catch(err){}
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith('shadow-weaver-')&&k!==CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const nav=e.request.mode==='navigate';
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    if(nav){ // الصفحة: الشبكة أولاً ليظهر آخر إصدار فور النشر، والكاش عند انقطاع الإنترنت
      try{
        let r=await Promise.race([fetch(e.request,{cache:'no-store'}),new Promise((_,no)=>setTimeout(no,4000))]);
        if(r.ok){
          if(r.redirected)r=new Response(await r.blob(),{status:200,headers:r.headers});
          c.put('./',r.clone());
          return r;
        }
      }catch(err){}
      return (await c.match('./'))||fetch(e.request);
    }
    return (await c.match(e.request,{ignoreVary:true}))||fetch(e.request);
  })());
});
