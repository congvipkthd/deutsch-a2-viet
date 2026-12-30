// Chạy thử toàn app trong Chrome với khung iPhone 17 (402x874). Dùng: node test/chayThu.js [thư mục ảnh]. Phần chung và A2 ở đây, từng cấp độ B1/B2 ở test/capDo.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'../docs/igel'),OUT=process.argv[2],T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json'};
const srv=http.createServer((q,r)=>{let p=decodeURI(q.url.split('?')[0]).replace('/deutsch-a2-viet','');if(p.endsWith('/'))p+='index.html';const f=path.join(D,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
let fail=0;const ok=(c,m)=>{console.log(c?'ĐẠT ':'HỎNG',m);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(8123,r));const B='http://localhost:8123/deutsch-a2-viet/';
 const br=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 const ctx=await br.newContext({viewport:{width:402,height:874},deviceScaleFactor:2,hasTouch:true,isMobile:true,permissions:['microphone']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 const shot=n=>OUT&&p.screenshot({path:OUT+'/'+n+'.png'});
 const go=async h=>{await p.evaluate(h=>{if(location.hash==='#'+h)render();else location.hash=h},h);await p.waitForTimeout(40)};
 await p.goto(B);await p.waitForSelector('.prog');await shot('home');
 /* 1. mọi màn hình: không lỗi, không tràn ngang, mọi câu Đức có dịch ngay dưới */
 const routes=['hoc','tap','viet','cd','lt','tv','gt','nghe','doc','np','so','lich','on','sua','thi','td','thi-1','thi-2'];for(let u=0;u<13;u++)for(const k of['','-x0','-x1','-w','-g0','-g1','-l','-r','-s','-wr','-t'])routes.push('bai-'+u+k);
 let wide=[],nov=[];for(const r of routes){await go(r);const x=await p.evaluate(()=>{const M=document.getElementById('main');const lone=[...M.querySelectorAll('.de')].filter(e=>!e.closest('details:not([open])')&&!e.querySelector('del')).filter(e=>{let n=e.nextElementSibling;while(n&&(n.matches('button,br,.two')))n=n.nextElementSibling;return!(n&&n.matches('.vi'))});return{w:M.scrollWidth>M.clientWidth+1,n:lone.map(e=>e.textContent.slice(0,50))}});if(x.w)wide.push(r);if(x.n.length)nov.push(r+': '+x.n[0])}
 const td=await p.evaluate(()=>C.units.flatMap(u=>u.g).flatMap(g=>g.x).filter(l=>l[0]===':'&&/[a-zäöü]{3,} [a-zäöü]/i.test(l)).length);await go('bai-3-g0');ok(await p.$$eval('td .vi',e=>e.some(x=>x.textContent==='Quyển sách nằm trên bàn.')),'ví dụ trong bảng có bản dịch ('+td+' hàng)');
 ok(!wide.length,routes.length+' màn hình không tràn ngang '+wide.slice(0,5));ok(!nov.length,'mọi câu Đức có bản dịch ngay dưới '+nov.slice(0,4).join(' / '));
 for(const[h,n]of[['bai-3','unit'],['bai-4-g0','bang1'],['bai-8-g0','bang2'],['bai-3-w','vocab'],['bai-3-g0','grammar'],['bai-3-r','read'],['bai-3-s','speak'],['lt','path'],['tv','words'],['thi','exams']]){await go(h);await shot(n)}
 /* máy tự trả lời */
 const solve=async(right=()=>true,stop)=>{for(let n=0;n<60;n++){const s=await p.evaluate(r=>{const it=quiz.cur;const go=document.querySelector('#go');if(!go||document.querySelector('.score'))return'end';
   if(document.querySelector('#main').dataset.lock){go.click();return'next'}
   if(it.t==='o'){const src=document.querySelector('#src');const W=words(it.a[0]);if(!r)W.reverse();for(const w of W)[...src.children].find(b=>b.textContent===w).click()}
   else if(it.t==='t'||it.o){const v=it.t==='t'?(r?it.a:it.a==='R'?'F':'R'):r?it.o[0]:it.o[1];[...document.querySelectorAll('.opt')].find(b=>b.dataset.v===v).click()}
   else{const a=document.querySelector('#ans');a.value=r?it.a[0]:'Ich falsch';a.dispatchEvent(new Event('input'))}
   if(go.disabled)return'DISABLED '+JSON.stringify(it);go.click();return'ok'},right(n));if(s==='end')return true;if(s.startsWith('DIS')){console.log(s);return false}if(stop&&n===stop){return true}}return false};
 /* 2. bài tập: đúng hết, rồi sai hết */
 let all=true;for(let u=0;u<13;u++)for(const k of['g0','g1','l','r']){await go('bai-'+u+'-'+k);await p.click('#go');if(!await solve()||await p.evaluate(i=>score(i),u+'.'+k)!==100){all=false;console.log('  lỗi ở',u,k)}}ok(all,'52 bộ bài tập làm đúng hết đều được 100%');
 ok(await p.evaluate(()=>openErr().length)===0,'làm đúng thì sổ lỗi trống');
 await go('bai-1-g1');await p.click('#go');await solve(()=>false,0);await shot('wrong');await solve(()=>false);await shot('result');const e0=await p.evaluate(()=>openErr().length);ok(e0===9,'làm sai 9 câu thì 9 lỗi vào sổ: '+e0);
 ok(await p.evaluate(()=>score('1.g1'))===100,'điểm cao nhất được giữ');
 await go('on');await shot('review');await p.click('#re');await solve();await go('on');await p.click('#re');await solve();ok(await p.evaluate(()=>openErr().length)===0,'sửa đúng 2 lần thì lỗi ra khỏi sổ');
 /* 3. từ vựng */
 await go('bai-1-w');await p.click('#go');await solve();ok(await p.evaluate(()=>Object.keys(S.w).length)===12,'luyện 12 từ, 12 từ vào lịch ôn');
 await p.evaluate(()=>{for(const k in S.w)S.w[k].d='2020-01-01'});await go('on');await p.click('#rw');await solve();ok(await p.evaluate(()=>due().length)===0,'ôn xong thì hết từ đến hạn');
 /* 4. kiểm tra cuối bài */
 await go('bai-2-t');await p.click('#go');await solve(n=>n%2===0);const half=await p.evaluate(()=>score('2.t'));ok(half<80&&!(await p.evaluate(()=>passed(C.units[2]))),'làm sai một nửa thì không đạt: '+half+'%');
 for(let u=0;u<13;u++){await go('bai-'+u+'-t');await p.click('#go');await solve()}ok(await p.evaluate(()=>unitsOf('A2').every(passed)),'13 bài kiểm tra làm đúng đều đạt');await go('hoc');await shot('done');await p.evaluate(()=>{for(const k in S.w)S.w[k].d='2099-01-01'});
 /* 4b. màn hình mới */
 await go('hoc');ok(await p.$$eval('.prog i',e=>e.length)===6&&!!await p.$('.wod .vi'),'trang chủ có 6 chặng và từ trong ngày');
 await go('lich');await p.click('[data-sug]');await go('hoc');ok(await p.$$eval('.tk',e=>e.length)===4,'xếp lịch tạo 4 việc');await p.click('.ck');ok(await p.$$eval('.tk.ok',e=>e.length)===1,'đánh dấu xong một việc');
 await go('lich');await p.click('#t7');await p.selectOption('#tk','thi');await p.click('#ta');ok(await p.evaluate(()=>tasks(day()).length===5&&tasks(day(ago(-6))).length===1),'thêm việc lặp 7 ngày');await p.click('[data-del]');ok(await p.evaluate(()=>tasks(day()).length)===4,'xóa một việc');await shot('calendar');
 await go('bai-1-w');await p.click('[data-mk="1.0"]');await go('so');ok(await p.$$eval('.word',e=>e.length)===1,'từ đã lưu nằm trong Sổ từ');await p.click('#go');await solve();ok(!!await p.$('.score'),'ôn được Sổ từ');
 await go('tv');await p.fill('#vs','nachbar');ok(/Nachbar/.test(await p.textContent('#vl')),'tìm từ vựng');await go('np');await p.fill('#gs','weil');ok(await p.$$eval('#gl .li',e=>e.length)>0,'tìm ngữ pháp');
 await go('bai-3-r');const lk=await p.evaluate(()=>{const b=$$('[data-lk]');return[b.length,b.filter(x=>meaning(x.dataset.lk)).length]});await p.click('[data-lk]');ok(lk[1]/lk[0]>.85,'tra từ trong bài đọc: có nghĩa '+lk[1]+'/'+lk[0]+' từ');
 await go('bai-0');ok(await p.$$eval('.st.ok',e=>e.length)>0,'lộ trình đánh dấu chặng đã xong');await p.click('[data-stg="3"]');ok(/Nói/.test(await p.textContent('#sub')),'bấm chặng thì hiện phần bên trong');
 await go('cd');await p.click('[data-th="ho"]');ok(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--p').trim())==='#3264c4','đổi màu giao diện');
 ok(await p.evaluate(()=>{const o=S,old={w:{'1.0':{b:2,d:'2099-01-01',t:1}},u:{'1.t':{p:90,t:1}},e:{},x:{},dr:{},d:{'2026-12-24':30},cur:null};S=merge(blank(),old);const v=passed(U(1))&&xp()>0&&stepOk(U(1),'t');S=o;return v}),'tiến độ từ bản cũ đọc được');
 /* 5. âm thanh */
 const aud=await p.evaluate(async()=>{await snd.index();const bad=[];let n=0;const ck=(k)=>{n++;if(!snd.find(k))bad.push(k)};for(const u of C.units){u.w.forEach(w=>{ck(bare(w.de));ck(w.ex)});u.l.d.forEach(l=>ck(l[0]+':'+l[1]));u.r.d.forEach(l=>ck(l[0]));u.g.forEach(g=>g.q.forEach(q=>ck(full(q))));u.s.rep.forEach(r=>ck(r[0]));u.s.q.forEach(q=>{ck(q.q);ck(q.a)})}for(const x of C.exams)x.H.forEach(h=>h.a.forEach(a=>a.forEach(l=>ck(l[0]+':'+l[1]))));return{n,bad:bad.slice(0,5),b:bad.length}});ok(!aud.b,aud.n+' mục âm thanh đều có tệp '+aud.bad);
 const pl=await p.evaluate(async()=>{let used=0;const o=snd.tts;snd.tts=async()=>{used++};const t=Date.now(),l=C.units[1].l.d.slice(0,2);const r=await snd.play(l.map(x=>({key:x[0]+':'+x[1]})),'u1');snd.tts=o;return{r,used,ms:Date.now()-t}});ok(pl.r&&!pl.used&&pl.ms>2500,'phát 2 câu hội thoại từ tệp thật, '+pl.ms+' ms');
 /* 6. viết, sửa lỗi, nói */
 await go('bai-7-wr');await p.fill('#tx','Sehr geehrter Herr Schneider,\nvielen Dank für die Einladung. Ich komme gern, weil ich habe Zeit am Freitag. Heute ich habe mit mein Chef gesprochen. Wo ist das Restaurant?\nViele Grüße\nLan');await p.click('#go');await p.waitForSelector('.fb');const wt=await p.textContent('#out');ok(/weil ich Zeit am Freitag habe/.test(wt)&&/mit meinem Chef/.test(wt)&&/Heute habe ich/.test(wt),'bài viết: tìm đúng 3 lỗi và giải thích');
 for(const c of await p.$$('#out input'))await c.check();await p.click('#out .btn.y');ok(await p.evaluate(()=>score('7.wr'))>50,'bài viết được tính điểm '+await p.evaluate(()=>score('7.wr')));await p.evaluate(()=>document.querySelector('#out').scrollIntoView());await shot('write');
 await go('hoc');await go('bai-7-wr');ok((await p.inputValue('#tx')).includes('Schneider'),'bản nháp được giữ');
 await go('sua');await p.fill('#tx','Ich habe nach Berlin gefahren. Ich habe ein Bruder.');await p.click('#go');ok(/bin nach Berlin gefahren/.test(await p.textContent('#out'))&&/einen Bruder/.test(await p.textContent('#out')),'trang Sửa lỗi sửa đúng 2 lỗi');await shot('fix');
 await go('bai-3-s');await p.fill('#rp0','Ich suche eine Wohnung mit zwei Zimmer');await p.click('[data-rp="0"]');ok(/Khớp 8\d%/.test(await p.textContent('#ro0')),'nói lại: '+(await p.textContent('#ro0')).slice(0,10));
 await p.fill('#sq0','Ich wohne in einer kleinen Wohnung. Sie hat zwei Zimmer und einen Balkon. Die Küche ist hell.');await p.click('[data-sq="0"]');ok(await p.evaluate(()=>score('3.sq0'))>=75,'trả lời câu hỏi nói được chấm');
 await p.click('[data-rec="rr0"]');await p.waitForTimeout(700);await p.click('[data-rec="rr0"]');ok(!!await p.waitForSelector('#rr0 audio',{timeout:3000}).catch(()=>0),'thu âm và nghe lại');
 await p.evaluate(()=>{snd.play=async()=>true});await p.click('[data-role="M"]');let t=0;while(await p.waitForSelector('#ri,#rc .note',{timeout:3000}).then(e=>e.evaluate(x=>x.id==='ri'))){await p.fill('#ri','Guten Tag');await p.click('#rk');t++;await p.waitForTimeout(30);if(t>12)break}ok(t===6,'đóng vai đủ '+t+' lượt');
 /* 7. thi thử */
 await p.reload();await p.waitForSelector('#main .in');for(const id of[1,2])for(const k of['L','H','S','P']){await go('thi-'+id);await p.click(`[data-go="${k}"]`);await p.waitForSelector('#ck');if(id===1)await shot('exam'+k);
  if(k==='L'||k==='H')await p.evaluate(([id,k])=>{const x=C.exams[id-1];secQ(x,k).forEach(({q,id},n)=>{const v=q.t==='c'?q.o[0]:q.a;const s=document.querySelector(`select[data-q="${id}"]`);if(s){s.value=n===19?'':v;s.dispatchEvent(new Event('change'))}else[...document.querySelectorAll(`.opt[data-q="${id}"]`)].find(b=>b.dataset.v===v).click()})},[id,k]);
  else await p.evaluate(([id,k])=>{C.exams[id-1][k].forEach((w,i)=>{const t=document.querySelector('#w'+i);t.value=w.s;t.dispatchEvent(new Event('input'))})},[id,k]);
  if(k==='H'&&id===1){const b=await p.$('[data-pl="1.0"]');await p.evaluate(()=>{snd.play=async()=>true});await b.click();await p.waitForTimeout(50);ok(await b.isDisabled(),'Hören phần 2 chỉ nghe được một lần')}
  await p.click('#sub');if(await p.$('#sub')){await p.waitForTimeout(30);if(await p.$('#cf .note'))await p.click('#sub')}await p.waitForTimeout(80);
  if(k==='S'||k==='P'){for(let c=0;c<5;c++)await p.click(`[data-c="${c}"] button:nth-child(3)`);await p.click('#ss')}if(id===1)await shot('rev'+k)}
 const rs=await p.evaluate(()=>[1,2].map(i=>[pts(att(i),C.exams[i-1]),passX(att(i),C.exams[i-1])]));console.log('  ',JSON.stringify(rs));ok(rs.every(r=>r[1]),'hai đề thi thử chấm đủ 4 phần và đỗ');
 await go('thi-1');await shot('examhome');await go('td');await shot('progress');
 await p.evaluate(()=>{S.cur={id:2,sec:'L',ans:{},pl:{},end:Date.now()+1500,t:Date.now()};runSec(C.exams[1])});await p.waitForTimeout(3200);ok(/#thi-2-L/.test(p.url()),'hết giờ thì tự nộp bài');
 /* 8. lưu tiến độ và sao lưu */
 const code=await p.evaluate(()=>backup.out()),n1=await p.evaluate(()=>Object.keys(S.u).length);await p.reload();await p.waitForSelector('#main .in');ok(await p.evaluate(()=>Object.keys(S.u).length)===n1,'mở lại app vẫn còn '+n1+' điểm số');
 await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.waitForSelector('#main .in');await go('cd');await p.click('#bi');await p.fill('#bt',code);await p.click('#bg');ok(await p.evaluate(()=>Object.keys(S.u).length)===n1,'khôi phục từ mã sao lưu');
 /* 9. tắt mạng */
 await p.waitForFunction(()=>off.st==='ok',null,{timeout:60000});srv.closeAllConnections();srv.close();await ctx.setOffline(true);await p.close();const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(B);await q.waitForSelector('.prog',{timeout:8000});ok(true,'mở app khi tắt mạng và tắt máy chủ');
 const of=await q.evaluate(async()=>{let miss=0,n=0;const I=await snd.index();for(const k in I._f){n++;try{const b=await snd.pack(k);if(b.byteLength<1e5)miss++}catch(e){miss++}}let u=0;snd.tts=async()=>{u++};const r=await snd.play([{key:'der Nachbar'}],'u1');return{n,miss,u,r,font:document.fonts.check('700 16px "Be Vietnam Pro"')}});ok(!of.miss&&!of.u&&of.r,of.n+' gói âm thanh dùng được khi tắt mạng');
 await q.evaluate(()=>location.hash='bai-5-g0');await q.waitForTimeout(100);await q.click('#go');ok(!!await q.$('.q'),'làm bài tập khi tắt mạng');
 ok(!errs.length,'không có lỗi JavaScript '+errs.slice(0,3).join(' | '));
 /* 10. giao diện tối */
 if(OUT){await q.emulateMedia({colorScheme:'dark'});await q.evaluate(()=>location.hash='hoc');await q.waitForTimeout(150);await q.screenshot({path:OUT+'/dark.png'})}
 await br.close();console.log(fail?fail+' mục hỏng':'Tất cả đều đạt');process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
