// Mọi màn hình trên mọi cỡ iPhone: không tràn ngang, không có nút quá nhỏ. Màu bản đóng gói phải khớp bản gốc.
// Dùng: node test/manHinh.js [thư mục ảnh]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'../docs/igel'),OUT=process.argv[2],PORT=8455,T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json'};
const srv=http.createServer((q,r)=>{let p=decodeURI(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(D,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const SIZES=[['SE phóng to',320,568],['8, SE',375,667],['mini, X, 11 Pro',375,812],['12 đến 16e',390,844],['17',402,874],['Plus, 11',414,896],['Pro Max',440,956],['nằm ngang nhỏ',568,320],['nằm ngang',874,402],['Duo gập',466,678],['Duo mở',669,951]];
let fail=0;const ok=(c,m)=>{console.log(c?'ĐẠT ':'HỎNG',m);if(!c)fail++};
const routes=()=>{const R=['hoc','tap','viet','cd','lt','tv','gt','nghe','doc','np','so','lich','on','sua','thi','td','choi','choi-ghep','choi-dat','choi-cau','choi-nghe','choi-cao','bando','bando-0-ghep','bando-101-ghep','bando-201-ghep',...C.exams.map(x=>'thi-'+x.id)];
 for(const u of C.units)for(const k of['','-x0','-x1','-w','-g0','-g1','-l','-r','-s','-wr','-t'])R.push('bai-'+u.id+k);return R};
const open=async(br,o)=>{const c=await br.newContext({isMobile:true,hasTouch:true,serviceWorkers:'block',...o}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:'+PORT+'/');await p.waitForSelector('.prog');await p.evaluate('window.routes='+routes);return{p,errs}};
(async()=>{await new Promise(r=>srv.listen(PORT,r));const br=await chromium.launch({channel:'chrome'});
 const size=async([name,width,height])=>{const{p,errs}=await open(br,{viewport:{width,height}});
  const bad=await p.evaluate(()=>{const bad=[],main=document.getElementById('main'),R=routes();for(const r of R){location.hash=r;render();
    if(main.scrollWidth>main.clientWidth+1)bad.push(r+' tràn ngang');
    for(const b of main.querySelectorAll('button:not(.lk)')){const s=b.getBoundingClientRect();if(s.width&&(s.width<32||s.height<32))bad.push(r+' nút '+b.className+' '+Math.round(s.width)+'x'+Math.round(s.height))}
    for(const h of main.querySelectorAll('h1'))if(h.scrollWidth>h.clientWidth+1)bad.push(r+' tiêu đề bị cắt')}
   for(const a of document.querySelectorAll('nav a'))if(a.scrollWidth>a.clientWidth+1)bad.push('thanh dưới: '+a.textContent);return R.length<400?['thiếu màn hình']:bad});
  ok(!bad.length&&!errs.length,`${name} ${width}x${height} ${[...new Set(bad)].slice(0,5).join('; ')} ${errs.slice(0,2)}`);
  if(OUT)for(const s of['hoc','bando','choi','choi-ghep','choi-cau','bai-201','bai-103-l','lich','thi']){await p.evaluate(s=>{location.hash=s;render()},s);await p.waitForTimeout(80);await p.screenshot({path:`${OUT}/${width}-${s}.png`})}};
 // Bản gốc dùng light-dark(), bản đóng gói thì không: hai bản phải cho cùng màu
 const colour=async scheme=>{const{p}=await open(br,{viewport:{width:402,height:874},colorScheme:scheme});const src=fs.readFileSync(path.join(__dirname,'../src/web/style.css'),'utf8');
  const n=await p.evaluate(async src=>{const st=document.createElement('style');st.textContent='*{transition:none!important;animation:none!important}';document.head.append(st);
   const link=document.querySelector('link[rel=stylesheet]'),old=document.createElement('style');old.textContent=src.replace(/@font-face\{[^}]*\}/g,'');old.media='not all';link.after(old);
   const P=['color','backgroundColor','borderTopColor','borderBottomColor','outlineColor','fill','stroke','boxShadow','textDecorationColor','backgroundImage'];
   const snap=()=>[...document.querySelectorAll('body,body *')].map(e=>{const c=getComputedStyle(e);return e.tagName+'.'+(e.className.baseVal??e.className)+' '+P.map(k=>c[k]).join('|')});
   let bad=[],n=0;for(const th of['rung','ho','nho','thu','dau'])for(const mode of['','light','dark']){mode?document.documentElement.dataset.theme=mode:delete document.documentElement.dataset.theme;
    for(const r of['hoc','tap','cd','choi','bando','lt','tv','lich','td','thi','bai-101','bai-101-g0','bai-101-w','bai-101-l','bai-101-r','bai-101-wr','sua','gt']){location.hash=r;render();document.documentElement.dataset.c=th;
     link.media='';old.media='not all';const a=snap();link.media='not all';old.media='all';const b=snap();link.media='';old.media='not all';n+=a.length;a.forEach((x,i)=>x!==b[i]&&bad.push(r+' '+th+' '+mode+' '+x+' <> '+b[i]))}}
   delete document.documentElement.dataset.theme;return{n,bg:getComputedStyle(document.body).backgroundColor,bad:bad.length,ex:bad.slice(0,3)}},src);
  ok(n.n>5000&&!n.bad&&n.bg===(scheme==='dark'?'rgb(17, 22, 26)':'rgb(243, 246, 248)'),`màu khớp bản gốc, máy ở chế độ ${scheme==='dark'?'tối':'sáng'}: ${n.n} phần tử ${n.bad?JSON.stringify(n.ex):''}`)};
 await Promise.all([...SIZES.map(size),colour('light'),colour('dark')]);
 ok(!fs.readFileSync(D+'/style.css','utf8').includes('light-dark('),'bản đóng gói không cần Safari 17.5');
 await br.close();srv.close();console.log(fail?fail+' HỎNG':'Tất cả đều đạt');process.exit(fail?1:0)})();
