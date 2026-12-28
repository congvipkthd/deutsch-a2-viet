// Service worker: giữ toàn bộ app trong máy để chạy khi không có mạng.
// __VER__ và __FILES__ do src/build.js điền khi đóng gói.
const VER='app-__VER__',FILES=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(VER).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('app-')&&n!==VER).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\/(cai-app|igel)\//.test(u.pathname))return;
 if(e.request.mode==='navigate')return e.respondWith(caches.match('index.html',{cacheName:VER}).then(r=>r||fetch(e.request)));
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
