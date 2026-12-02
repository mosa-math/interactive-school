// يُولَّد تلقائيًا من tools/sw.template.js — لا تعدّله يدويًا. شغّل: node tools/build-sw.mjs
// يحفظ ملفات الموقع على الجهاز ليعمل داخل الفصل بدون إنترنت. بيانات المعلم (الكشوف والدرجات والكتب) محفوظة أصلًا على الجهاز.
const VERSION='__VERSION__';
const CORE=__CORE__;
const CACHE='minasati-'+VERSION,RUNTIME='minasati-runtime';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('minasati-')&&k!==CACHE&&k!==RUNTIME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();if(e.data==='version')e.source?.postMessage({version:VERSION});});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(caches.match('./index.html',{cacheName:CACHE,ignoreSearch:true}).then(m=>m||fetch(r)));return;}
  e.respondWith((async()=>{const m=await caches.match(r,{cacheName:CACHE,ignoreSearch:true})||await caches.match(r,{cacheName:RUNTIME});if(m)return m;
    const res=await fetch(r);if(res.ok&&res.type==='basic'){const c=await caches.open(RUNTIME);c.put(r,res.clone());}return res;})());});
