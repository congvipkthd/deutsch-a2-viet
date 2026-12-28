// Service worker: giữ toàn bộ app trong máy để chạy khi không có mạng.
// __VER__ và __FILES__ do src/build.js điền khi đóng gói.
const VER='app-6dfb8e5c',FILES=["app.js","art.js","audio.json","course.json","fonts/latin-400.woff2","fonts/latin-600.woff2","fonts/latin-700.woff2","fonts/latin-800.woff2","fonts/latin-ext-400.woff2","fonts/latin-ext-600.woff2","fonts/latin-ext-700.woff2","fonts/latin-ext-800.woff2","fonts/vietnamese-400.woff2","fonts/vietnamese-600.woff2","fonts/vietnamese-700.woff2","fonts/vietnamese-800.woff2","icon-180.png","icon-192.png","icon-512.png","index.html","lib.js","local.js","manifest.webmanifest","quiz.js","style.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VER).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('app-')&&n!==VER).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/cai-app/'))return;
 if(e.request.mode==='navigate')return e.respondWith(caches.match('index.html',{cacheName:VER}).then(r=>r||fetch(e.request)));
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
