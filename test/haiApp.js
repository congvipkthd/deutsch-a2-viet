// Hai app cùng tên miền không được đụng nhau. Dùng: node test/haiApp.js <thư mục docs của bản Igel từng chạy ở địa chỉ gốc>
// Kịch bản: máy đã nhận bản Igel ở địa chỉ gốc, sau đó địa chỉ gốc trở lại app A2 và Igel chuyển sang /igel/.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const OLD=process.argv[2],NEW=path.join(__dirname,'../docs'),T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json'};
let D=OLD,down=false,fail=0;const ok=(c,m)=>{console.log(c?'ĐẠT ':'HỎNG',m);if(!c)fail++};
const srv=http.createServer((q,r)=>{if(down)return q.socket.destroy();let p=decodeURI(q.url.split('?')[0]).replace(/^\/app/,'');if(p.endsWith('/'))p+='index.html';const f=path.join(D,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(8300,r));const U='http://localhost:8300/app/',dir=fs.mkdtempSync(os.tmpdir()+'/hai-');
 const ctx=await chromium.launchPersistentContext(dir,{channel:'chrome',viewport:{width:402,height:874}});const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 const wait=(f,a)=>p.waitForFunction(f,a,{timeout:60000}),title=()=>p.title();
 await p.goto(U);await p.waitForSelector('.prog');await wait(()=>off.st==='ok');
 await p.evaluate(()=>{setScore('3.g0',77);setScore('101.g0',66);srs('0.0',true);srs(U(101).w[0].id,true);S.w[U(101).w[0].id].d='2020-01-01';conf('theme','rung');S.m[day()]=120;store.save()});ok(await title()==='Igel Deutsch','máy đang có bản Igel ở địa chỉ gốc');
 D=NEW;await p.goto(U);await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await p.waitForTimeout(4000);await p.goto(U);await p.waitForSelector('main a');
 ok(await title()!=='Igel Deutsch'&&await p.evaluate(()=>C.units.length)===13,'địa chỉ gốc trở lại app A2: '+await title());
 ok(await p.evaluate(()=>score('3.g0'))===77,'tiến độ A2 còn nguyên');
 ok(await p.evaluate(()=>Object.keys(S.u).concat(Object.keys(S.w)).every(k=>+k.split('.')[0]<=12)),'app A2 không lẫn dữ liệu B1');
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('igel.v1')).u['101.g0'].p)===66,'phần B1 được cất cho Igel');
 for(const r of['hoc','on','sua','td','thi','bai-0','bai-3-g0']){await p.evaluate(r=>{location.hash=r},r);await p.waitForTimeout(60)}
 await wait(()=>off.st==='ok');const code=await p.evaluate(()=>backup.out());
 const q=await ctx.newPage();q.on('pageerror',e=>errs.push('igel '+e.message));await q.goto(U+'igel/');await q.waitForSelector('.prog');
 ok(await q.title()==='Igel Deutsch'&&await q.evaluate(()=>C.units.length)===37,'địa chỉ mới mở đúng Igel, 37 bài');
 ok(await q.evaluate(()=>score('3.g0')+'/'+score('101.g0')+'/'+S.m[day()])==='77/66/120','Igel nhận đủ tiến độ A2, B1');
 await q.waitForFunction(()=>off.st==='ok',null,{timeout:60000});
 await q.evaluate(()=>setScore('5.g0',90));await p.evaluate(()=>setScore('6.g0',80));
 await p.goto(U+'?1');await p.waitForSelector('main a');await q.goto(U+'igel/?1');await q.waitForSelector('.prog');
 ok(await p.evaluate(()=>score('5.g0'))===null&&await q.evaluate(()=>score('6.g0'))===null,'sau khi tách, tiến độ hai app độc lập');
 const ks=await p.evaluate(()=>caches.keys());ok(ks.filter(k=>k.startsWith('app-')).length===1&&ks.filter(k=>k.startsWith('igel-')).length===1&&ks.includes('amthanh')&&ks.includes('amthanh-igel'),'bộ nhớ riêng: '+ks.join(', '));
 const cnt=await p.evaluate(async()=>[(await(await caches.open('amthanh')).keys()).length,(await(await caches.open('amthanh-igel')).keys()).length].join());ok(cnt==='15,43','số tệp giọng đọc '+cnt);
 down=true;await p.goto(U);await p.waitForSelector('main a');await q.goto(U+'igel/');await q.waitForSelector('.prog');
 ok(await p.evaluate(()=>C.units.length)===13&&await q.evaluate(()=>C.units.length)===37,'mất mạng: mỗi địa chỉ vẫn mở đúng app của mình');
 ok(await q.evaluate(async()=>{const I=await snd.index();return(await snd.pack('u201')).byteLength>1e5})&&await p.evaluate(async()=>{await snd.index();return(await snd.pack('u3')).byteLength>1e5}),'mất mạng: cả hai đọc được âm thanh');down=false;
 const c2=await chromium.launch({channel:'chrome'}).then(b=>b.newContext()),z=await c2.newPage();await z.goto(U+'igel/');await z.waitForSelector('.prog');
 await z.evaluate(c=>backup.in(c),code);ok(await z.evaluate(()=>score('3.g0')+'/'+score('101.g0'))==='77/66','máy khác: mã sao lưu của app A2 chuyển được sang Igel');
 ok(!errs.length,'không có lỗi JavaScript '+errs.slice(0,3));console.log(fail?fail+' mục hỏng':'Tất cả đều đạt');process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
