// app.js: các màn hình và điều hướng
let C=null;const M=$('#main');const U=n=>C.units.find(u=>u.id===n);
/* Trình độ: chỉ hiện nội dung đã có trong course.json */
const LV={A2:'Sơ cấp 2',B1:'Trung cấp 1',B2:'Trung cấp 2'};
const unitsOf=l=>C.units.filter(u=>u.lv===l),examsOf=l=>C.exams.filter(x=>x.lv===l),hasLv=l=>C.units.some(u=>u.lv===l);
const lvNow=()=>{const l=C&&conf('lv');return l&&hasLv(l)?l:'A2'};
const no=u=>u.id%100;
/* Các phần nhỏ của một bài. Khóa điểm giữ nguyên từ bản trước để không mất tiến độ */
const STEPS=u=>[['w','Từ vựng',u.w.length+' từ, có câu ví dụ'],['x0','Lý thuyết 1',u.g[0].t],['x1','Lý thuyết 2',u.g[1].t],['g0','Bài tập ngữ pháp 1',u.g[0].t],['g1','Bài tập ngữ pháp 2',u.g[1].t],['l','Nghe',u.l.t],['r','Đọc',u.r.t],['s','Nói','Nhắc lại, trả lời, hội thoại'],['wr','Viết','Bài viết '+u.wr.min+' đến '+u.wr.max+' từ, có sửa lỗi'],['t','Kiểm tra cuối bài','22 câu, đạt từ 80%']];
/* 6 chặng trên đường mòn */
const STG=[['Lý thuyết',['w','x0','x1']],['Luyện tập 1',['g0','g1']],['Luyện tập 2',['l','r']],['Giao tiếp',['s']],['Viết',['wr']],['Kiểm tra',['t']]];
const wordP=u=>Math.round(100*u.w.filter(w=>(S.w[w.id]?.b||0)>0).length/u.w.length);
const stepP=(u,k)=>k==='w'?(u.w.some(w=>S.w[w.id])?wordP(u):null):k[0]==='x'?(score(u.id+'.'+k)??(score(u.id+'.g'+k[1])!=null?100:null)):score(u.id+'.'+k);
const need=k=>k==='s'||k==='wr'||k==='w'?60:80;
const stepOk=(u,k)=>(stepP(u,k)??-1)>=need(k);
const stgOk=(u,i)=>STG[i][1].every(k=>stepOk(u,k)),stgN=u=>STG.filter((_,i)=>stgOk(u,i)).length;
const passed=u=>(score(u.id+'.t')||0)>=80;
const nowUnit=(l=lvNow())=>{const a=unitsOf(l);return a.find(u=>!passed(u))||a[a.length-1]};
const nextStep=u=>STEPS(u).find(([k])=>!stepOk(u,k))||STEPS(u)[9];
const stgNow=u=>{const k=nextStep(u)[0];return STG.findIndex(s=>s[1].includes(k))};
const head=(title,sub,back,label,lv)=>`<div class="top"><div class="in">${back?`<a class="back" href="${back}">${I.back}${esc(label||'Quay lại')}</a>`:''}<div class="tt"><h1>${esc(title)}</h1>${lv?lvPick():''}</div>${sub?`<p class="vi" style="margin:6px 0 0">${esc(sub)}</p>`:''}</div></div>`;
const pc=p=>p==null?'<span class="pc"></span>':`<span class="pc ${p>=80?'ok':''}">${p}%</span>`;
const lvPick=()=>`<label class="lvp"><select id="lvp" aria-label="Trình độ">${Object.keys(LV).filter(hasLv).map(l=>`<option ${l===lvNow()?'selected':''}>${l}</option>`).join('')}</select>${ic(P.down)}</label>`;
const bindLv=()=>{const e=$('#lvp');if(e)e.onchange=()=>{conf('lv',e.value);render()}};
/* Một dòng dẫn tới trang khác: biểu tượng màu, tên, mô tả ngắn */
const go2=(h,i,c,t,d='')=>`<a class="go2 q-${c}" href="${h}"><span>${i[0]==='<'?i:ic(P[i])}</span><span><strong>${t}</strong>${d?`<span class="vi">${d}</span>`:''}</span>${ic(P.next)}</a>`;
const markBtn=id=>`<button type="button" class="mk ${S.b[id]?.on?'on':''}" data-mk="${id}" aria-pressed="${!!S.b[id]?.on}" aria-label="Lưu vào Sổ từ">${ic(P.mark)}</button>`;

/* ===== Số liệu: chuỗi ngày, XP, thời gian học ===== */
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
const streak=()=>{let n=0;for(let i=0;;i++){if(S.d[day(ago(i))])n++;else if(i)return n}};
const bestStreak=()=>{let b=0,n=0,p=null;for(const k of Object.keys(S.d).filter(k=>S.d[k]).sort()){const[y,m,d]=k.split('-').map(Number),t=Date.UTC(y,m-1,d)/864e5;n=p!=null&&t-p===1?n+1:1;p=t;b=Math.max(b,n)}return b};
const xp=()=>Object.values(S.d).reduce((a,b)=>a+b,0)*2+C.units.reduce((a,u)=>a+stgN(u)*10+(passed(u)?50:0),0);
const mins=(k=day())=>Math.floor((S.m[k]||0)/60),goal=()=>conf('goal')||20;
let lastAct=0;['pointerdown','keydown','scroll'].forEach(e=>addEventListener(e,()=>lastAct=Date.now(),{capture:true,passive:true}));
setInterval(()=>{if(document.hidden||(Date.now()-lastAct>6e4&&!$('.say.on,.pair.now')))return;const k=day();S.m[k]=(S.m[k]||0)+15;store.save()},15e3);
const records=()=>{const bd=Math.max(0,...Object.values(S.d)),tm=Math.floor(Object.values(S.m).reduce((a,b)=>a+b,0)/60);return`<h2>Kỷ lục của bạn</h2><div class="recs">${[[bestStreak(),'ngày liên tiếp dài nhất'],[bd,'câu trong một ngày'],[tm,'phút học tổng cộng'],[xp(),'XP']].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}</div>`};
/* Màu giao diện */
const THEMES=[['rung','Rừng'],['ho','Hồ'],['nho','Nho'],['thu','Mùa thu'],['dau','Dâu']];
function theme(){const t=conf('theme')||'rung';document.documentElement.dataset.c=t;const m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--p').trim()}

/* ===== Hôm nay ===== */
const WD=['CN','T2','T3','T4','T5','T6','T7'];
const nWords=()=>Object.values(S.w).filter(w=>w.b>0).length;
function wordOfDay(){const W=unitsOf(lvNow()).flatMap(u=>u.w),d=new Date();return W[(Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)*37)%W.length]}
function home(){const u=nowUnit(),st=nextStep(u),L=unitsOf(lvNow()),np=L.filter(passed).length,n=due().filter(byId).length,e=openErr().length,w=wordOfDay(),m=mins(),g=goal(),all=np===L.length,stg=stgN(u),T=tasks(day());
 M.innerHTML=`<div class="top hero"><div class="in"><div class="hbar"><span class="logo">Igel Deutsch</span><span class="chip" aria-label="Chuỗi ${streak()} ngày">${ic(P.fire,'f')}${streak()}</span>${lvPick()}</div>
 <div class="hgo"><div><p class="vi">${all?`Bạn đã học hết ${lvNow()}`:`Bài ${no(u)}`}</p><h1 lang="de">${esc(u.de)}</h1><p class="vi">${esc(u.vi)}</p></div>${igo('wave')}</div>
 <div class="prog" role="progressbar" aria-label="Chặng đã xong" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${stg}">${STG.map((_,i)=>`<i class="${stgOk(u,i)?'on':''}"></i>`).join('')}</div>
 <a class="btn w" href="#bai-${u.id}-${st[0]}">${ic(P.play,'f')}Học tiếp: ${esc(st[1])}</a></div></div>
 <div class="in up"><div class="offl home"></div>
 <a class="card goal" href="#td"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33"/><circle cx="40" cy="40" r="33" pathLength="100" stroke-dasharray="${Math.min(100,100*m/g)} 100"/></svg><span class="gn"><b>${m}</b></span><span><strong>${m>=g?'Đã đủ mục tiêu hôm nay':`Đã học ${m} trên ${g} phút`}</strong><span class="vi">${np}/${L.length} bài ${lvNow()} đã đạt</span></span>${ic(P.next)}</a>
 <h2>Nên làm hôm nay</h2><div class="list">${n+e?go2('#on','redo','e','Ôn tập',[n&&n+' từ đến hạn',e&&e+' câu từng sai'].filter(Boolean).join(', ')):''}${go2('#choi','game','a','Chơi 3 phút','Nhớ từ bằng trò chơi ngắn')}${go2('#tap','tune','c','Luyện thêm','Nghe, nói, đọc, viết, ngữ pháp')}</div>
 ${T.length?`<div class="h2"><h2>Lịch hôm nay</h2><a href="#lich">Xem lịch</a></div><div class="card" id="plan">${planHtml(day())}</div>`:''}
 <h2>Từ trong ngày</h2><div class="card wod"><div class="word"><p class="de ${artCls(w.de)}" lang="de">${esc(bare(w.de))}</p><span class="two">${markBtn(w.id)}${sayBtn(bare(w.de))}</span><p class="vi" style="margin:0">${esc(w.vi)}</p><div class="ex"><p class="de" lang="de">${esc(w.ex)}</p><p class="vi" style="margin:0">${esc(w.ev)}</p></div>${sayBtn(w.ex)}</div></div></div>`;
 off.paint();bindLv();if(T.length)bindPlan(day())}

/* ===== Luyện tập ===== mọi phần luyện tự do nằm ở một trang */
function practice(){const lv=lvNow(),L=unitsOf(lv),n=due().filter(byId).length,e=openErr().length,s=saves().length;
 M.innerHTML=head('Luyện tập','','','',1)+`<div class="in">${n+e?`<a class="btn y" href="#on">${ic(P.redo)}Ôn ${[n&&n+' từ',e&&e+' câu sai'].filter(Boolean).join(' và ')}</a>`:''}
 <h2 ${n+e?'':'style="margin-top:8px"'}>Bốn kỹ năng</h2><div class="four">${[['nghe','H','ear','Nghe'],['gt','P','mic','Nói'],['doc','L','text','Đọc'],['viet','S','pen','Viết']].map(([h,c,i,t])=>`<a class="sk-${c}" href="#${h}">${ic(P[i])}<b>${t}</b></a>`).join('')}</div>
 <h2>Từ và ngữ pháp</h2><div class="list">${go2('#tv','book','a','Từ vựng',L.reduce((a,u)=>a+u.w.length,0)+' từ '+lv)}${go2('#np','gram','d','Ngữ pháp',L.length*2+' điểm ngữ pháp '+lv)}${go2('#sua','pen','c','Sửa lỗi','Viết một câu, app sửa và giải thích')}${go2('#so','mark','b','Sổ từ',s?s+' từ đã lưu':'Những từ bạn đánh dấu')}</div>
 <h2>Trò chơi</h2><div class="list">${go2('#choi','game','a','Trò chơi ngắn','5 trò, mỗi trò 2 đến 3 phút')}${go2('#bando','path','e','Bản đồ phiêu lưu',`Đã thắng ${L.filter(cleared).length}/${L.length} trùm`)}</div></div>`;bindLv()}

/* ===== Lịch học ===== */
const KD={w:['Từ vựng','book',u=>'bai-'+u.id+'-w'],g:['Ngữ pháp','gram',u=>'bai-'+u.id+'-g0'],l:['Luyện nghe','ear',u=>'bai-'+u.id+'-l'],r:['Luyện đọc','text',u=>'bai-'+u.id+'-r'],s:['Luyện nói','mic',u=>'bai-'+u.id+'-s'],wr:['Luyện viết','pen',u=>'bai-'+u.id+'-wr'],on:['Ôn tập','redo',()=>'on'],choi:['Trò chơi','game',()=>'choi'],thi:['Thi thử','cap',()=>'thi']};
const tasks=d=>Object.entries(S.p).filter(([,t])=>t.d===d&&!t.del&&KD[t.k]).sort((a,b)=>a[1].tm<b[1].tm?-1:1);
const addTask=(d,k,tm,min,i=0)=>{S.p[Date.now().toString(36)+i+Math.random().toString(36).slice(2,5)]={d,k,tm,min,ok:0,t:Date.now()}};
const planHtml=(d,edit)=>{const T=tasks(d),u=nowUnit();return T.length?T.map(([id,t])=>`<div class="tk ${t.ok?'ok':''}"><time>${esc(t.tm)}</time><a href="#${KD[t.k][2](u)}">${ic(P[KD[t.k][1]])}<span>${KD[t.k][0]}<small>${+t.min} phút</small></span></a>${edit?`<button type="button" class="ib" data-del="${id}" aria-label="Xóa ${KD[t.k][0]}">${ic(P.bin)}</button>`:''}<button type="button" class="ck" data-ok="${id}" aria-pressed="${!!t.ok}" aria-label="Đánh dấu xong ${KD[t.k][0]}">${ic(P.ok)}</button></div>`).join(''):`<p style="margin:4px 0 10px">Chưa có việc nào. Để app xếp sẵn 4 việc, tổng cộng ${goal()} phút.</p><button type="button" class="btn o" data-sug>Xếp lịch giúp tôi</button>`};
function bindPlan(d,re=()=>{$('#plan').innerHTML=planHtml(d);bindPlan(d)}){$$('[data-ok]').forEach(b=>b.onclick=()=>{const t=S.p[b.dataset.ok];S.p[b.dataset.ok]={...t,ok:t.ok?0:1,t:Date.now()};store.save();re()});
 $$('[data-del]').forEach(b=>b.onclick=()=>{S.p[b.dataset.del]={...S.p[b.dataset.del],del:1,t:Date.now()};store.save();re()});
 const s=$('[data-sug]');if(s)s.onclick=()=>{const q=Math.max(5,Math.round(goal()/4/5)*5);[['w','07:30'],['l','12:15'],[new Date(d).getDay()%2?'s':'wr','19:00'],['on','20:30']].forEach(([k,t],i)=>addTask(d,k,t,q,i));store.save();re()}}
let calD=null;
function planner(){const d=calD=calD||day(),[y,m,z]=d.split('-').map(Number),D=new Date(y,m-1,z),mon=new Date(y,m-1,z-(D.getDay()+6)%7),W=[...Array(7)].map((_,i)=>new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i)),T=tasks(d),sh=n=>{calD=day(new Date(y,m-1,z+n));render(true)};
 M.innerHTML=head('Lịch của tôi',`${['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][D.getDay()]}, ${z} tháng ${m}`,'#td','Tiến độ')+`<div class="in"><div class="wk"><button type="button" class="ib" id="pw" aria-label="Tuần trước">${ic(P.prev)}</button>${W.map(x=>{const k=day(x);return`<button type="button" data-d="${k}" class="${k===d?'sel':''} ${k===day()?'now':''}" aria-label="${x.getDate()} tháng ${x.getMonth()+1}"><small>${WD[x.getDay()]}</small>${x.getDate()}<i class="${tasks(k).length?'on':''}"></i></button>`}).join('')}<button type="button" class="ib" id="nw" aria-label="Tuần sau">${ic(P.next)}</button></div>
 <div class="card" id="plan">${planHtml(d,1)}</div>${T.length?`<p class="sm" style="margin-top:10px">Đã xong ${T.filter(t=>t[1].ok).length}/${T.length} việc</p>`:''}
 <h2>Thêm việc</h2><div class="card form"><label>Việc cần làm<select id="tk">${Object.entries(KD).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label><div class="row"><label>Giờ<input type="time" id="tt" value="19:00"></label><label>Thời lượng<select id="tm">${[5,10,15,20,30,45,60].map(n=>`<option value="${n}" ${n===15?'selected':''}>${n} phút</option>`).join('')}</select></label></div><label class="tog"><input type="checkbox" id="t7">Lặp lại trong 7 ngày</label><button type="button" class="btn y" id="ta">Thêm vào lịch</button></div>
 <p class="sm" style="margin-top:14px">App chưa gửi thông báo nhắc giờ. Nếu cần nhắc, hãy đặt thêm báo thức trên iPhone.</p></div>`;
 bindPlan(d,()=>render(true));$$('[data-d]').forEach(b=>b.onclick=()=>{calD=b.dataset.d;render(true)});$('#pw').onclick=()=>sh(-7);$('#nw').onclick=()=>sh(7);
 $('#ta').onclick=()=>{const tm=$('#tt').value;if(!tm)return toast('Hãy chọn giờ.');for(let i=0;i<($('#t7').checked?7:1);i++)addTask(day(new Date(y,m-1,z+i)),$('#tk').value,tm,+$('#tm').value,i);store.save();render(true);toast('Đã thêm vào lịch.')}}

/* ===== Bài học ===== */
/* Đường mòn 6 chặng; nhím đứng ở chặng đang học */
function trail(u){const n=stgNow(u),all=stgN(u)===6;return`<div class="trail"><svg class="way" viewBox="0 0 360 300" preserveAspectRatio="none" aria-hidden="true"><path d="M60 72H300Q352 72 352 146T300 220H60"/></svg>${STG.map(([t],i)=>{const o=stgOk(u,i),c=i===n&&!all;return`<button type="button" class="st ${o?'ok':''} ${c?'cur':''}" data-stg="${i}" style="grid-area:${i<3?1:2}/${i<3?i+1:6-i}"><span class="stone"><svg viewBox="0 0 64 64" aria-hidden="true">${STONE[i]}</svg>${o?`<em>${ic(P.ok)}</em>`:''}${c?igo('wave'):''}</span><b>${t}</b><small>${o?'Đã xong':c?'Đang học':''}</small></button>`}).join('')}</div><div class="card" id="sub"></div>`}
function bindTrail(u){const show=i=>{$$('[data-stg]').forEach(b=>{b.classList.toggle('sel',+b.dataset.stg===i);b.setAttribute('aria-pressed',+b.dataset.stg===i)});const K=STG[i][1];
  $('#sub').innerHTML=`<h3 style="margin-top:0">Chặng ${i+1}: ${STG[i][0]}</h3>`+STEPS(u).filter(([k])=>K.includes(k)).map(([k,t,s])=>`<a class="li ${stepOk(u,k)?'on':''}" href="#bai-${u.id}-${k}"><span class="n">${stepOk(u,k)?ic(P.ok):ic(P.play,'f')}</span><span><strong>${t}</strong><span class="vi">${esc(s)}</span></span>${pc(stepP(u,k))}</a>`).join('')};
 $$('[data-stg]').forEach(b=>b.onclick=()=>show(+b.dataset.stg));show(stgNow(u))}
function roadmap(){const lv=lvNow(),u=nowUnit(),L=unitsOf(lv),st=nextStep(u),n=stgN(u);snd.warm('u'+u.id);
 M.innerHTML=head('Bài học',`Đã đạt ${L.filter(passed).length}/${L.length} bài ${lv}`,'','',1)+`<div class="in"><div class="card nowu"><a href="#bai-${u.id}"><span class="vi">Đang học bài ${no(u)}</span><strong lang="de">${esc(u.de)}</strong><span class="vi">${esc(u.vi)}</span><span class="prog" role="img" aria-label="${n} trên 6 chặng">${STG.map((_,i)=>`<i class="${stgOk(u,i)?'on':''}"></i>`).join('')}</span></a><a class="btn y" href="#bai-${u.id}-${st[0]}">${ic(P.play,'f')}Học tiếp: ${esc(st[1])}</a></div>
 <h2>Tất cả bài</h2><div class="list">${L.map(x=>{const k=stgN(x),p=passed(x);return`<a class="li ${p?'on':''} ${x===u?'cur':''}" href="#bai-${x.id}"><span class="n" ${p?'role="img" aria-label="Đã đạt"':''}>${p?ic(P.ok):no(x)}</span><span><strong lang="de">${esc(x.de)}</strong><span class="vi">${esc(x.vi)}</span></span><span class="pc">${!p&&k?k+'/6':''}</span></a>`}).join('')}</div>
 <p class="sm" style="margin-top:14px">Bài có dấu tích là bài kiểm tra đã đạt từ 80%. Bạn mở bài nào trước cũng được.</p></div>`;bindLv()}
function unit(u){snd.warm('u'+u.id);M.innerHTML=head(u.de,u.vi,'#lt','Bài học')+`<div class="in">${trail(u)}</div>`;bindTrail(u)}

/* ===== Các trang luyện theo kỹ năng ===== */
const hub=(title,k,row)=>{M.innerHTML=head(title,'','#tap','Luyện tập',1)+`<div class="in"><div class="list">${unitsOf(lvNow()).map(u=>{const[a,b]=row(u);return`<a class="li ${stepOk(u,k)?'on':''}" href="#bai-${u.id}-${k}"><span class="n">${no(u)}</span><span><strong lang="de">${esc(a)}</strong><span class="vi">${esc(b)}</span></span>${pc(stepP(u,k))}</a>`}).join('')}</div></div>`;bindLv()};
const listenHub=()=>hub('Luyện nghe','l',u=>[u.l.t,u.vi]),readHub=()=>hub('Luyện đọc','r',u=>[u.r.t,u.vi]),speakHub=()=>hub('Luyện nói','s',u=>[u.l.t,u.vi]),writeHub=()=>hub('Luyện viết','wr',u=>[u.de,`${u.vi}, ${u.wr.min} đến ${u.wr.max} từ`]);
function gramHub(){const lv=lvNow();M.innerHTML=head('Ngữ pháp','','#tap','Luyện tập',1)+`<div class="in"><input type="search" id="gs" placeholder="Tìm: Dativ, weil, Perfekt …" aria-label="Tìm điểm ngữ pháp"><div class="list" id="gl" style="margin-top:14px"></div></div>`;
 const f=()=>{const q=plain($('#gs').value.trim()),L=unitsOf(lv).flatMap(u=>u.g.map((g,k)=>({u,g,k}))).filter(({g})=>!q||plain(g.t+' '+g.x.join(' ')).includes(q));$('#gl').innerHTML=L.map(({u,g,k})=>`<a class="li ${stepOk(u,'g'+k)?'on':''}" href="#bai-${u.id}-g${k}"><span class="n">${no(u)}</span><span><strong>${esc(g.t)}</strong><span class="vi">Bài ${no(u)}: ${esc(u.vi)}</span></span>${pc(stepP(u,'g'+k))}</a>`).join('')||'<p style="padding:14px 0;margin:0">Không tìm thấy. Thử một từ khóa ngắn hơn.</p>'};$('#gs').oninput=f;f();bindLv()}
const wRow=w=>`<div class="word"><p class="de ${artCls(w.de)}" lang="de">${esc(bare(w.de))}<span class="pl">${esc(w.de.slice(bare(w.de).length))}</span></p><span class="two">${markBtn(w.id)}${sayBtn(bare(w.de))}</span><p class="vi" style="margin:0">${esc(w.vi)}</p></div>`;
function vocabHub(){const lv=lvNow(),L=unitsOf(lv),s=saves().length;M.innerHTML=head('Từ vựng','','#tap','Luyện tập',1)+`<div class="in">
 <input type="search" id="vs" lang="de" autocapitalize="off" autocorrect="off" placeholder="Tìm từ tiếng Đức hoặc tiếng Việt" aria-label="Tìm từ">${s?`<div class="list" style="margin-top:14px">${go2('#so','mark','b','Sổ từ',s+' từ đã lưu')}</div>`:''}<div id="vl"></div></div>`;
 const f=()=>{const q=$('#vs').value.trim().toLowerCase();if(!q){$('#vl').innerHTML=`<div class="list" style="margin-top:14px">${L.map(u=>{const p=stepP(u,'w');return`<a class="li ${p>=60?'on':''}" href="#bai-${u.id}-w"><span class="n">${no(u)}</span><span><strong lang="de">${esc(u.de)}</strong><span class="vi">${esc(u.vi)}, ${u.w.length} từ</span></span>${pc(p)}</a>`}).join('')}</div>`;return}
  const R=C.units.flatMap(u=>u.w).filter(w=>plain(w.de).includes(plain(q))||w.vi.toLowerCase().includes(q)).slice(0,40);$('#vl').innerHTML=`<div class="card" style="margin-top:14px">${R.map(wRow).join('')||'<p style="margin:0">Không có từ này trong app.</p>'}</div>`};
 $('#vs').oninput=f;f();bindLv()}
const saves=()=>Object.keys(S.b).filter(i=>S.b[i].on&&byId(i)).sort((a,b)=>S.b[b].t-S.b[a].t);
function notebook(){const ids=saves(),W=ids.map(byId);M.innerHTML=head('Sổ từ','Những từ bạn đã lưu','#tap','Luyện tập')+`<div class="in">${W.length?`<button class="btn y" id="go">Ôn ${Math.min(20,W.length)} từ đã lưu</button><div class="card" style="margin-top:14px">${W.map(wRow).join('')}</div>`:`<div class="empty">${igo('read')}<p>Sổ đang trống. Bấm dấu trang cạnh một từ để lưu vào đây.</p><a class="btn" href="#tv">Mở Từ vựng</a></div>`}</div>`;
 if(W.length)$('#go').onclick=()=>quiz(M,rnd(ids).slice(0,20).map(id=>vItem(byId(id),rnd(['v1','v2','h'])[0],U(+id.split('.')[0]).w)),{title:'Sổ từ',back:'#so'})}
/* Tra từ ngay trong bài đọc */
const lookable=s=>s.split(/(\s+)/).map(t=>/[A-Za-zÄÖÜäöüß]/.test(t)?`<span class="nb">${t.split(/([A-Za-zÄÖÜäöüß]+)/).map((x,i)=>i%2?`<button type="button" class="lk" data-lk="${x}">${x}</button>`:esc(x)).join('')}</span>`:esc(t)).join('');
function meaning(w){if(!LX.n)localInit();const k=w.toLowerCase(),n=Object.values(LX.n).find(n=>n.p?.toLowerCase()===k||n.w.toLowerCase()===k);const b=n?n.w.toLowerCase():LX.g[k]?k:Object.keys(LX.v[k]||{}).find(i=>LX.g[i])||k.replace(/(e|en|er|es|em)$/,'');const v=LX.g[b]||FN[k];if(!v&&C.dic[k])return[w,C.dic[k]];
 return v?[n?(n.g==='pl'?'die ':n.g+' ')+n.w:LX.g[b]?b:k,v]:null}
const FN={ich:'tôi',du:'bạn',er:'anh ấy, nó',sie:'cô ấy, họ',es:'nó',wir:'chúng tôi',ihr:'các bạn, của cô ấy',mich:'tôi (Akkusativ)',mir:'tôi (Dativ)',dich:'bạn (Akkusativ)',dir:'bạn (Dativ)',uns:'chúng tôi (Akkusativ, Dativ)',und:'và',oder:'hoặc',aber:'nhưng',nicht:'không',kein:'không (trước danh từ)',keine:'không (trước danh từ)',keinen:'không (trước danh từ)',in:'trong, vào',im:'trong (in dem)',ins:'vào (in das)',an:'ở, bên',am:'ở, vào (an dem)',auf:'trên',aus:'từ, ra khỏi',bei:'ở chỗ, gần',beim:'ở chỗ (bei dem)',mit:'với',nach:'đến, sau',von:'từ, của',vom:'từ, của (von dem)',zu:'đến, quá',zum:'đến (zu dem)',zur:'đến (zu der)',für:'cho',um:'vào lúc, quanh',vor:'trước',seit:'từ khi',bis:'đến khi',ohne:'không có',gegen:'chống lại, khoảng',durch:'xuyên qua, nhờ',über:'phía trên, về',unter:'dưới',der:'mạo từ giống đực',die:'mạo từ giống cái hoặc số nhiều',das:'mạo từ giống trung, điều đó',den:'mạo từ (Akkusativ đực, Dativ số nhiều)',dem:'mạo từ (Dativ đực, trung)',ein:'một',eine:'một',einen:'một (Akkusativ đực)',einem:'một (Dativ đực, trung)',einer:'một (Dativ cái)',mein:'của tôi',meine:'của tôi',ist:'là, thì (sein)',sind:'là, thì (sein)',bin:'là, thì (sein)',war:'đã là (sein)',hat:'có (haben)',habe:'có (haben)',haben:'có',hatte:'đã có (haben)',kann:'có thể (können)',können:'có thể',muss:'phải (müssen)',müssen:'phải',will:'muốn (wollen)',möchte:'muốn',wird:'trở nên, sẽ (werden)',auch:'cũng',sehr:'rất',so:'như vậy',noch:'còn',schon:'đã, rồi',nur:'chỉ',dann:'sau đó',wenn:'khi, nếu',weil:'bởi vì',dass:'rằng',als:'khi, hơn',wie:'như, như thế nào',was:'cái gì',wo:'ở đâu',man:'người ta',alle:'tất cả',viel:'nhiều',viele:'nhiều',hier:'ở đây',dort:'ở đó',heute:'hôm nay',morgen:'ngày mai',gestern:'hôm qua',immer:'luôn luôn',jetzt:'bây giờ',mehr:'nhiều hơn',etwas:'một chút, điều gì đó',nichts:'không gì cả'};
const bindLook=()=>$$('[data-lk]').forEach(b=>b.onclick=()=>{const m=meaning(b.dataset.lk);$$('.lk.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');toast(m?`${m[0]}: ${m[1]}`:`„${b.dataset.lk}“ chưa có trong từ điển của app. Xem bản dịch cả câu bên dưới.`)});

function vocab(u){const back='#bai-'+u.id;snd.warm('u'+u.id);const fresh=u.w.filter(w=>!S.w[w.id]).length;
 M.innerHTML=head('Từ vựng',u.w.length+' từ của bài '+no(u),back,u.de)+`<div class="in"><button class="btn y" id="go">${fresh?'Luyện 12 từ':'Ôn 12 từ'}</button>
 <p class="sm" style="margin-top:12px">Màu mạo từ: <b class="der">der</b> (giống đực), <b class="die">die</b> (giống cái), <b class="das">das</b> (giống trung). Phần sau dấu phẩy là số nhiều.</p>
 <div class="card">${u.w.map(w=>{const b=bare(w.de),pl=w.de.slice(b.length);return`<div class="word"><p class="de ${/Pl\./.test(pl)?'':artCls(b)}" lang="de">${esc(b)}<span class="pl">${esc(pl)}</span></p><span class="two">${markBtn(w.id)}${sayBtn(b)}</span><p class="vi" style="margin:0">${esc(w.vi)}</p><div class="ex"><p class="de" lang="de">${esc(w.ex)}</p><p class="vi" style="margin:0">${esc(w.ev)}</p></div>${sayBtn(w.ex).replace('span 2','')}</div>`}).join('')}</div></div>`;
 $('#go').onclick=()=>{const pick=[...rnd(u.w.filter(w=>!S.w[w.id])),...rnd(u.w.filter(w=>S.w[w.id])).sort((a,b)=>S.w[a.id].b-S.w[b.id].b)].slice(0,12);
  quiz(M,pick.map(w=>{const b=S.w[w.id]?.b||0;return vItem(w,b===0?rnd(['v1','v1','v3'])[0]:b<2?rnd(['v3','h','v2'])[0]:'v2',u.w)}),{title:'Từ vựng',back:back+'-w',pack:'u'+u.id})}}

function gText(x){let h='',tb=[];const fl=()=>{if(tb.length){h+='<div class="scroll"><table>'+tb.map((r,i)=>'<tr>'+r.map((c,j)=>{const v=(i&&j?'':C.gl['^'+c])||C.gl[c];return`<${i?'td':'th'}>${esc(c)}${v?`<span class="vi">${esc(v)}</span>`:''}</${i?'td':'th'}>`}).join('')+'</tr>').join('')+'</table></div>';tb=[]}};
 for(const l of x){if(l[0]===':'){tb.push(l.slice(1).split('|').map(s=>s.trim()));continue}fl();
  if(l[0]==='>'){const[a,b]=l.slice(2).split(' | ');h+=pair(a,b)}else h+='<p>'+esc(l).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')+'</p>'}
 fl();return h}
function grammar(u,k,only){const g=u.g[k],back='#bai-'+u.id;snd.warm('u'+u.id);
 M.innerHTML=head(g.t,'Ngữ pháp '+(k+1)+' của bài '+no(u),back,u.de)+`<div class="in">${gText(g.x)}<div class="stk"><button class="btn y" id="go">${only?'Đã hiểu':`Làm ${g.q.length} bài tập`}</button></div></div>`;
 if(only)return $('#go').onclick=()=>{setScore(u.id+'.x'+k,100);const n=nextStep(u);toast('Đã xong phần lý thuyết này.');location.hash=n[0]==='x1'&&k===0?'bai-'+u.id+'-x1':'bai-'+u.id};
 $('#go').onclick=()=>quiz(M,rnd(g.q),{title:'Ngữ pháp '+(k+1),back:back+'-g'+k,pack:'u'+u.id,onDone:p=>setScore(u.id+'.g'+k,p)})}

/* Trình phát hội thoại dùng chung cho phần nghe */
function lines(d,hint,sel){return d.map((l,i)=>({key:l[0]+':'+l[1],text:l[1],on:()=>{$$('.pair.now').forEach(x=>x.classList.remove('now'));const e=$(`${sel} [data-l="${i}"]`);if(e&&!e.closest('[hidden]')){e.classList.add('now');e.scrollIntoView({block:'nearest',behavior:'smooth'})}}}))}
function listen(u){const back='#bai-'+u.id,P='u'+u.id;snd.warm(P);
 M.innerHTML=head(u.l.t,'Nghe',back,u.de)+`<div class="in"><p>Nghe hai lần trước khi mở lời thoại. Sau đó trả lời câu hỏi.</p>
 <div class="bigplay"><button class="btn y" id="p1">${I.say.replace('<svg','<svg class="ic"')} Nghe</button><button class="btn o" id="p2">Nghe chậm</button></div><button class="btn o" id="ps">Dừng</button>
 <div class="stk"><button class="btn" id="go">Trả lời ${u.l.q.length} câu hỏi</button><button class="btn o" id="tx" aria-expanded="false">Hiện lời thoại và bản dịch</button></div>
 <div id="scr" hidden style="margin-top:14px">${u.l.d.map(([v,a,b],i)=>`<div class="pair" data-l="${i}"><p class="de" lang="de">${esc(a)}</p>${sayBtn(v+':'+a,a)}<p class="vi">${esc(b)}</p></div>`).join('')}</div></div>`;
 $('#p1').onclick=()=>snd.play(lines(u.l.d,P,'#scr'),P);$('#p2').onclick=()=>snd.play(lines(u.l.d,P,'#scr'),P,.78);$('#ps').onclick=()=>snd.stop();
 $('#tx').onclick=e=>{const s=$('#scr');s.hidden=!s.hidden;e.target.textContent=s.hidden?'Hiện lời thoại và bản dịch':'Ẩn lời thoại';e.target.setAttribute('aria-expanded',!s.hidden)};
 $('#go').onclick=()=>quiz(M,u.l.q,{title:'Nghe',back:back+'-l',pack:P,onDone:p=>setScore(u.id+'.l',p)})}
function read(u){const back='#bai-'+u.id,P='u'+u.id;snd.warm(P);
 M.innerHTML=head(u.r.t,'Đọc',back,u.de)+`<div class="in"><label class="tog"><input type="checkbox" id="hv" checked>Hiện bản dịch dưới mỗi câu</label>
 <p class="sm">Chạm vào một từ tiếng Đức để xem nghĩa.</p><div id="txt" class="card">${u.r.d.map(([a,b])=>`<div class="pair"><p class="de" lang="de">${lookable(a)}</p>${sayBtn(a)}<p class="vi">${esc(b)}</p></div>`).join('')}</div><div class="stk"><button class="btn y" id="go">Trả lời ${u.r.q.length} câu hỏi</button></div></div>`;
 bindLook();$('#hv').onchange=e=>$$('#txt .vi').forEach(x=>x.hidden=!e.target.checked);
 $('#go').onclick=()=>quiz(M,u.r.q,{title:'Đọc',back:back+'-r',pack:P,onDone:p=>setScore(u.id+'.r',p)})}

/* Ô nói: micro trong app nếu trình duyệt cho phép, nếu không thì dùng phím micro của bàn phím */
const micHelp='Chạm vào ô, đổi bàn phím sang <b>Deutsch</b> rồi bấm phím micro của iPhone để nói. Chữ hiện ra là điều máy nghe được từ bạn. Thêm bàn phím tại Cài đặt, Cài đặt chung, Bàn phím.';
const micBtn=id=>mic.off?'':`<button type="button" class="btn o" data-mic="${id}">${I.mic} Bấm để nói</button>`;
const recBtn=id=>rec.ok?`<button type="button" class="btn o" data-rec="${id}">Thu âm và nghe lại</button>`:'';
function bindMic(root=M){$$('[data-rec]',root).forEach(b=>b.onclick=()=>rec.toggle(b,document.getElementById(b.dataset.rec)));$$('[data-mic]',root).forEach(b=>b.onclick=()=>{const t=document.getElementById(b.dataset.mic),was=t.value;snd.stop();b.innerHTML=mic.rec?b.innerHTML:I.mic+' Đang nghe. Bấm để dừng';
 mic.start(s=>{t.value=(was&&t.dataset.add?was+' ':'')+s;t.dispatchEvent(new Event('input',{bubbles:true}))},()=>{b.innerHTML=I.mic+' Bấm để nói';if(mic.off)b.remove();t.dispatchEvent(new Event('change',{bubbles:true}))})})}
function aiCard(r,key){return`<div class="fb ${r.score>=60?'ok':''}"><h3>${Math.round(r.score)}/100 điểm</h3>${r.good?`<p>${esc(r.good)}</p>`:''}<dl>
 <div><dt>Bài đã sửa</dt><dd><p class="de" lang="de" style="white-space:pre-line">${esc(r.fixed)}</p><p class="vi" style="white-space:pre-line">${esc(r.fixed_vi)}</p></dd></div>
 ${(r.errors||[]).map((e,i)=>`<div><dt>Lỗi ${i+1}</dt><dd><p class="de" lang="de"><del>${esc(e.wrong)}</del></p><p class="de" lang="de"><ins>${esc(e.right)}</ins></p><p class="vi">${esc(e.vi)}</p><p><b>Vì sao sai:</b> ${esc(e.why)}</p><p style="margin:0"><b>Cách sửa:</b> ${esc(e.how)}</p></dd></div>`).join('')||'<div><dt>Không tìm thấy lỗi</dt></div>'}
 ${r.tip?`<div><dt>Luyện tiếp</dt><dd>${esc(r.tip)}</dd></div>`:''}</dl></div>`}
const okAi=r=>{if(!r||typeof r!=='object'||!isFinite(r.score))throw{code:'bad'};r.score=Math.max(0,Math.min(100,+r.score));r.errors=Array.isArray(r.errors)?r.errors.filter(e=>e&&e.wrong&&e.right).slice(0,8):[];return r};
const keepAi=r=>{for(const e of r.errors)if(words(String(e.right)).length>1&&words(String(e.right)).length<16)logErr({t:'f',q:String(e.wrong),a:[String(e.right)],vi:String(e.vi||''),w:String(e.why||'')+' '+String(e.how||'')},e.wrong);store.save()};
/* Thẻ kết quả của bộ sửa lỗi chạy trên máy */
function localCard(r,title){return`<div class="fb ${r.errors.length?'':'ok'}"><h3>${title||(r.errors.length?`Tìm thấy lỗi ở ${r.errors.length} câu`:'Không thấy lỗi theo các quy tắc trong máy')}</h3><dl>
 ${r.errors.map((e,i)=>`<div><dt>Câu ${i+1}</dt><dd><p class="de" lang="de"><del>${esc(e.wrong)}</del></p><p class="de" lang="de"><ins>${esc(e.right)}</ins></p><p><b>Vì sao sai:</b> ${esc(e.why)}</p><p style="margin:0"><b>Cách sửa:</b> ${esc(e.how)}</p></dd></div>`).join('')}
 ${r.spell.length?`<div><dt>Xem lại chính tả</dt><dd>${r.spell.map(([a,b])=>`„${esc(a)}“, có thể là „${esc(b)}“`).join('; ')}</dd></div>`:''}
 ${r.gloss.length?`<div><dt>Nghĩa các từ trong bài</dt><dd>${r.gloss.map(([a,b])=>`<b lang="de">${esc(a)}</b>: ${esc(b)}`).join('<br>')}</dd></div>`:''}</dl>
 <p class="sm" style="margin:10px 0 0">Bộ sửa lỗi này chạy ngay trên máy và bắt các lỗi ngữ pháp người Việt hay gặp. Nó có thể bỏ sót lỗi, nên hãy so thêm với bài mẫu.</p></div>`}
const keepLocal=r=>{for(const e of r.errors)if(words(e.right).length<16)logErr({t:'f',q:e.wrong,a:[e.right],vi:'câu của bạn, sửa cho đúng',w:e.why+' '+e.how},e.wrong);store.save()};
async function askAi(btn,out,prompt,cb,text){if(!ai.fn&&ai.state!=='wait'){const r=localCheck(text);keepLocal(r);tick();store.save();out.innerHTML=localCard(r);cb?.(null,r);out.scrollIntoView({block:'nearest'});return}const lab=btn.textContent;btn.disabled=true;btn.textContent='Đang chấm …';
 try{const r=okAi(await ai.json(prompt));keepAi(r);tick();out.innerHTML=aiCard(r);cb?.(r)}catch(e){const r=localCheck(text);keepLocal(r);out.innerHTML=`<div class="note r">${esc(ai.why(e))} Dưới đây là kết quả của bộ sửa lỗi trên máy.</div>`+localCard(r);cb?.(null,r)}
 btn.disabled=false;btn.textContent=lab;out.scrollIntoView({block:'nearest'})}

const NEED={A2:14,B1:25,B2:40};
function speak(u){const back='#bai-'+u.id,P='u'+u.id,K=u.id+'.s';snd.warm(P);
 M.innerHTML=head('Nói',u.can,back,u.de)+`<div class="in"><div class="note">${mic.off?micHelp:'Bấm nút micro để nói. Nếu nút không chạy: '+micHelp}</div>
 <h2>Nghe và nhắc lại</h2>${u.s.rep.map(([a,b],i)=>`<div class="rev">${pair(a,b)}<input type="text" id="rp${i}" ${FIELD} aria-label="Bạn nói câu ${i+1}" placeholder="Nói lại câu trên"><div class="stk">${micBtn('rp'+i)}<button class="btn" data-rp="${i}">So với câu mẫu</button>${recBtn('rr'+i)}</div><div id="rr${i}"></div><div id="ro${i}"></div></div>`).join('')}
 <h2>Trả lời câu hỏi</h2>${u.s.q.map((q,i)=>`<div class="rev">${pair(q.q,q.qv)}<textarea id="sq${i}" data-add="1" ${FIELD} aria-label="Câu trả lời ${i+1}" placeholder="Nói hoặc viết 2 đến 4 câu">${esc(draft(K+i))}</textarea>${UML}<div class="stk">${micBtn('sq'+i)}<button class="btn" data-sq="${i}">Chấm và sửa lỗi</button><button class="btn o" data-ex="${i}">Xem câu trả lời mẫu</button>${recBtn('qr'+i)}</div><div id="qr${i}"></div><div id="so${i}"></div><div id="se${i}" hidden>${pair(q.a,q.av)}</div></div>`).join('')}
 <h2>Đóng vai trong hội thoại</h2><p>Dùng hội thoại „${esc(u.l.t)}“ của phần Nghe. App đọc vai kia, bạn nói vai của mình theo gợi ý tiếng Việt.</p><div class="seg">${[...new Set(u.l.d.map(l=>l[0]))].map(v=>`<button type="button" data-role="${v}">Bạn là ${v==='F'?'người nữ':'người nam'}</button>`).join('')}</div><div class="chat" id="rl"></div><div id="rc"></div>
 <div id="aic" hidden><h2>Trò chuyện tự do với AI</h2><p>${esc(u.s.role)}</p><div class="chat" id="chat"></div><textarea id="ct" ${FIELD} data-add="1" aria-label="Tin của bạn" placeholder="Bắt đầu bằng một câu tiếng Đức"></textarea>${UML}<div class="stk">${micBtn('ct')}<button class="btn" id="cs">Gửi</button></div><div id="ce"></div></div></div>`;
 ai.p?.then(()=>{if(ai.fn&&$('#aic'))$('#aic').hidden=false});
 $$('[data-role]').forEach(b=>b.onclick=()=>{$$('[data-role]').forEach(x=>x.classList.toggle('sel',x===b));roleplay(u,b.dataset.role,P)});
 bindMic();const part=()=>{const a=u.s.rep.map((_,i)=>S.u[K+'r'+i]?.p||0),b=u.s.q.map((_,i)=>S.u[K+'q'+i]?.p||0);setScore(K,(a.reduce((x,y)=>x+y,0)/a.length+b.reduce((x,y)=>x+y,0)/b.length)/2)};
 $$('[data-rp]').forEach(b=>b.onclick=()=>{const i=b.dataset.rp,v=$('#rp'+i).value;if(!v.trim())return toast('Hãy nói hoặc gõ câu trước.');const r=spoken(v,u.s.rep[i][0]);tick();setScore(K+'r'+i,r.p);part();
  $('#ro'+i).innerHTML=`<div class="fb ${r.p>=80?'ok':''}"><h3>Khớp ${r.p}%</h3><p class="de" lang="de">${r.html}</p><p class="vi">${esc(u.s.rep[i][1])}</p><p style="margin:0">${r.p>=80?'Phát âm đủ rõ để máy hiểu.':'Từ gạch chân là từ máy chưa nghe đúng. Nghe lại câu mẫu, đọc chậm từng từ đó rồi thử lại.'}</p></div>`});
 $$('[id^=sq]').forEach(t=>t.addEventListener('input',()=>draft(K+t.id.slice(2),t.value)));
 $$('[data-ex]').forEach(b=>b.onclick=()=>{const e=$('#se'+b.dataset.ex);e.hidden=!e.hidden});
 $$('[data-sq]').forEach(b=>b.onclick=()=>{const i=b.dataset.sq,v=$('#sq'+i).value.trim();if(words(v).length<3)return toast('Hãy trả lời ít nhất một câu.');
  askAi(b,$('#so'+i),correctPrompt(v,'Phần nói. Trả lời câu hỏi: '+u.s.q[i].q+' Chữ được nhận từ giọng nói nên bỏ qua lỗi dấu câu và viết hoa.'),(r,l)=>{if(r)setScore(K+'q'+i,r.score);else{const n=words(v).length,need=NEED[u.lv];$('#se'+i).hidden=false;setScore(K+'q'+i,Math.min(n<need*.6?55:n<need?75:90,l.score));$('#so'+i).insertAdjacentHTML('beforeend',`<p class="sm" style="margin-top:10px">${n} từ. ${n<need?`Câu trả lời tốt ở ${u.lv} nên có khoảng ${need} từ trở lên.`:`Độ dài tốt cho ${u.lv}.`} So với câu mẫu bên dưới.</p>`)}part()},v)});
 const hist=[];const chat=$('#chat');
 $('#cs').onclick=async e=>{const v=$('#ct').value.trim();if(!v)return;const b=e.target;hist.push('Người học: '+v);chat.insertAdjacentHTML('beforeend',`<div class="msg me"><p class="de" lang="de">${esc(v)}</p></div>`);$('#ct').value='';b.disabled=true;b.textContent='Đang trả lời …';$('#ce').innerHTML='';
  try{const r=await ai.json(`Bạn đóng vai người Đức trong một hội thoại luyện nói trình độ ${u.lv} với người Việt. ${LANG}
Tình huống: ${u.s.role}
<bai>${hist.slice(-12).join('\n')}</bai>
Trả lời lượt tiếp theo của người Đức: 1 đến 2 câu ngắn mức ${u.lv}, kết thúc bằng một câu hỏi. Trả về JSON: {"de":"lời của bạn","vi":"bản dịch tiếng Việt","fix":"câu cuối của người học đã sửa bằng tiếng Đức, hoặc rỗng nếu không có lỗi","fix_vi":"nghĩa tiếng Việt của câu đã sửa","why":"giải thích lỗi bằng tiếng Việt, hoặc rỗng"}`);
   if(!r?.de)throw{};tick();hist.push('Người Đức: '+r.de);
   if(r.fix)chat.insertAdjacentHTML('beforeend',`<div class="fb"><p class="de" lang="de"><ins>${esc(r.fix)}</ins></p><p class="vi">${esc(r.fix_vi)}</p><p style="margin:0">${esc(r.why)}</p></div>`);
   chat.insertAdjacentHTML('beforeend',`<div class="msg">${pair(r.de,r.vi)}</div>`);store.save();snd.play([{key:r.de}],P)}
  catch(x){hist.pop();$('#ct').value=v;chat.lastElementChild.remove();$('#ce').innerHTML=`<div class="note r">${esc(ai.why(x))}</div>`}
  b.disabled=false;b.textContent='Gửi'}}
/* Đóng vai ngoại tuyến: app đọc vai kia, người học nói vai còn lại */
function roleplay(u,me,P){const L=u.l.d;let i=0;const rl=$('#rl'),rc=$('#rc');rl.innerHTML='';const ps=[];
 const step=async()=>{if(!document.contains(rl))return;rc.innerHTML='';
  while(i<L.length&&L[i][0]!==me){const[v,a,b]=L[i++];rl.insertAdjacentHTML('beforeend',`<div class="msg">${pair(a,b,v+':'+a)}</div>`);rl.lastElementChild.scrollIntoView({block:'nearest'});await snd.play([{key:v+':'+a,text:a}],P);if(!document.contains(rl))return}
  if(i>=L.length){rc.innerHTML=`<div class="note"><b>Hết hội thoại.</b> Bạn nói khớp trung bình ${Math.round(ps.reduce((x,y)=>x+y,0)/Math.max(1,ps.length))}% lời thoại.</div>`;store.save();return}
  const[v,a,b]=L[i];rc.innerHTML=`<p class="kind">Lượt của bạn. Hãy nói bằng tiếng Đức:</p><p class="ask">${esc(b)}</p><textarea id="ri" ${FIELD} aria-label="Lời của bạn"></textarea>${UML}<div class="stk">${micBtn('ri')}${recBtn('rrr')}<button class="btn" id="rk">Kiểm tra</button><button class="btn o" id="rs">Nghe câu mẫu</button></div><div id="rrr"></div>`;bindMic(rc);
  $('#rs').onclick=()=>snd.play([{key:v+':'+a,text:a}],P);
  $('#rk').onclick=()=>{const g=$('#ri').value,r=spoken(g,a);ps.push(r.p);tick();i++;rl.insertAdjacentHTML('beforeend',`<div class="msg me">${pair(a,b,v+':'+a)}<p class="sm">${g.trim()?`Bạn nói: ${esc(g)}. Khớp ${r.p}%.`:'Bạn chưa nhập lời nào.'}</p></div>`);step()}};step()}
/* Kiểm tra bài viết không cần AI: độ dài, lời chào, lời kết, chữ hoa đầu câu */
const HI=/^\s*(liebe[rs]?|hallo|hi|sehr geehrte[r]?|guten (tag|morgen|abend))\b/i,BYE=/(grüße|gruß|grüßen|bis (bald|gleich|später|dann|morgen)|tschüs)/i;
function basics(v,min,max,model){const n=words(v).length,forum=model&&!HI.test(model),c=[[n>=min&&n<=max+15,`${n} từ, đề yêu cầu khoảng ${min} đến ${max} từ.`],...(forum?[[/\b(meiner Meinung|meiner Ansicht|meines Erachtens|ich (finde|fände|denke|glaube|meine)|(finde|fände|denke|glaube) ich|(ich bin|bin ich) (davon )?(überzeugt|dafür|dagegen)|(klare|andere) Meinung|bin der (Meinung|Ansicht)|aus meiner Sicht|halte ich)/i.test(v),'Có nêu ý kiến rõ ràng (Meiner Meinung nach …, Ich finde, dass …).'],[/\b(weil|denn|deshalb|deswegen|daher|da|außerdem|zum Beispiel|trotzdem|einerseits|andererseits|zwar|nämlich|obwohl|damit|wenn|erstens|zweitens|folglich|dadurch)\b/i.test(v),'Có từ nối để nêu lý do, ví dụ (weil, deshalb, zum Beispiel).']]:[[HI.test(v),'Có lời chào mở đầu (Hallo …, Liebe …, Sehr geehrte …).'],[BYE.test(v),'Có lời kết (Viele Grüße, Mit freundlichen Grüßen).']]),[!/[.!?]\s+[a-zäöü]/.test(v),'Đầu câu viết hoa.']];
 return{c,html:c.map(([o,t])=>`<div class="chk ${o?'ok':''}"><i>${o?'✓':'!'}</i><span>${t}</span></div>`).join('')}}
function write(u){const back='#bai-'+u.id,w=u.wr,K=u.id+'.wr';
 M.innerHTML=head('Viết',w.t,back,u.de)+`<div class="in"><p><b>Bài viết cần có:</b></p><ul>${w.pt.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p class="sm">Viết khoảng ${w.min} đến ${w.max} từ bằng tiếng Đức.</p>
 <textarea id="tx" rows="9" lang="de" aria-label="Bài viết" placeholder="${HI.test(w.s)?'Hallo …':'Meiner Meinung nach …'}">${esc(draft(K))}</textarea>${UML}<p class="sm" id="n" style="margin-top:8px"></p>
 <div class="stk"><button class="btn y" id="go">Chấm và sửa lỗi</button><button class="btn o" id="sm">Xem bài mẫu</button></div><div id="bs" style="margin-top:12px"></div><div id="out"></div><div id="sa" hidden><h3>Bài mẫu</h3>${letter(w.s,w.sv)}</div></div>`;
 const t=$('#tx'),n=()=>$('#n').textContent=words(t.value).length+' từ';n();t.oninput=()=>{draft(K,t.value);n()};
 $('#sm').onclick=()=>$('#sa').hidden=!$('#sa').hidden;
 $('#go').onclick=e=>{const v=t.value.trim();if(words(v).length<5)return toast('Hãy viết ít nhất một câu.');$('#bs').innerHTML=basics(v,w.min,w.max,w.s).html;
  askAi(e.target,$('#out'),correctPrompt(v,w.t+' Các ý cần có: '+w.pt.join('; ')+`. Độ dài ${w.min} đến ${w.max} từ.`),(r,l)=>{if(r)return setScore(K,r.score);$('#sa').hidden=false;const bs=basics(v,w.min,w.max,w.s).c.filter(x=>x[0]).length/4;ticks($('#out'),w.pt,f=>{const p=Math.round(40*f+20*bs+.4*l.score);setScore(K,p);return p+'/100 điểm'})},v)}}
/* Người học tự đánh dấu ý đã viết; điểm = ý đủ 40, hình thức 20, độ đúng 40 */
function ticks(box,pts,fn){const d=document.createElement('div');d.innerHTML=`<p style="margin:16px 0 4px"><b>Bạn đã viết đủ ý nào?</b> Đánh dấu để tính điểm.</p>${pts.map((p,i)=>`<label class="tog"><input type="checkbox" id="pt${i}">${esc(p)}</label>`).join('')}<button class="btn y" type="button">Tính điểm</button><p class="score" style="font-size:32px"></p>`;box.append(d);$('button',d).onclick=()=>{$('.score',d).textContent=fn($$('input',d).filter(x=>x.checked).length/pts.length)}}
/* Ghép từng dòng thư mẫu với bản dịch */
const letter=(a,b)=>{const x=a.split('\n'),y=b.split('\n');return x.map((l,i)=>`<div style="padding:6px 0">${dv(l,y[i]||'')}</div>`).join('')};

function utest(u){const back='#bai-'+u.id,P='u'+u.id;snd.warm(P);const best=score(u.id+'.t');
 M.innerHTML=head('Kiểm tra cuối bài',u.vi,back,u.de)+`<div class="in"><p>22 câu lấy ngẫu nhiên từ bài này: từ vựng, ngữ pháp, nghe hiểu, nghe chép và sửa lỗi. Đáp án và giải thích từng lỗi hiện ra khi nộp bài.</p><p>Cần <b>80%</b> để đạt.${best!=null?` Điểm cao nhất của bạn: <b>${best}%</b>.`:''}</p><button class="btn y" id="go">Bắt đầu kiểm tra</button></div>`;
 $('#go').onclick=()=>{const w=rnd(u.w),g=rnd([...u.g[0].q.map(q=>q),...u.g[1].q]),nf=g.filter(q=>q.t!=='f').slice(0,8),f=g.filter(q=>q.t==='f').slice(0,3);
  const it=[...w.slice(0,3).map(x=>vItem(x,'v1',u.w)),...w.slice(3,6).map(x=>vItem(x,'v2',u.w)),...nf,...w.slice(6,9).map(x=>vItem(x,'h',u.w)),...w.slice(9,11).map(dItem),...f];
  quiz(M,it,{mode:'test',title:'Kiểm tra bài '+no(u),back,pack:P,onDone:p=>setScore(u.id+'.t',p)})}}

/* ===== Ôn tập ===== */
const byId=id=>{const[a,b]=id.split('.');return U(+a)?.w[+b]};
function review(){const d=due().filter(byId),e=openErr();
 M.innerHTML=head('Ôn tập','','#tap','Luyện tập')+`<div class="in"><h2 style="margin-top:8px">Từ vựng</h2><p>${d.length?`<b>${d.length}</b> từ đến hạn. Từ bạn nhớ sẽ quay lại sau 1, 3, 7, 14 rồi 30 ngày. Từ bạn quên quay lại ngay.`:'Hôm nay không còn từ nào cần ôn. Học từ mới trong các bài để thêm vào đây.'}</p>${d.length?`<button class="btn y" id="rw">Ôn ${Math.min(20,d.length)} từ</button>`:''}
 <h2>Sổ lỗi sai</h2><p>${e.length?`<b>${e.length}</b> câu cần sửa. Làm đúng một câu hai lần thì câu đó ra khỏi sổ.`:'Sổ đang trống. Câu nào bạn làm sai sẽ tự lưu vào đây kèm giải thích.'}</p>${e.length?`<button class="btn o" id="re">Sửa ${Math.min(10,e.length)} lỗi</button>`:''}
 ${e.length?'<div class="card" style="margin-top:14px">':''}${e.slice(0,40).map(x=>`<details><summary>${esc((x.it.t==='v2'||x.it.t==='o'||x.it.t==='d'?x.it.vi:x.it.q).slice(0,70))}${x.it.vi&&!['v2','o','d'].includes(x.it.t)?`<span class="vi">${esc(x.it.vi)}</span>`:''}</summary>${feedback(x.it,x.it.o||x.it.t==='t'?{ok:false,given:x.given}:{...check(x.given,x.it.a),given:x.given,ok:false})}<p class="sm" style="margin-top:8px">Đã sửa đúng ${x.r}/2 lần</p></details>`).join('')}${e.length?'</div>':''}</div>`;
 const a=$('#rw'),b=$('#re');
 if(a)a.onclick=()=>quiz(M,rnd(d).slice(0,20).map(id=>{const w=byId(id),k=S.w[id].b;return vItem(w,k<1?'v1':k<2?rnd(['v3','h'])[0]:'v2',U(+id.split('.')[0]).w)}),{title:'Ôn từ',back:'#on'});
 if(b)b.onclick=()=>quiz(M,e.slice(0,10).map(x=>x.it),{title:'Sổ lỗi sai',back:'#on',fixing:true})}

/* ===== Sửa lỗi ===== */
function fixer(){const FU=unitsOf(lvNow()),all=FU.flatMap(u=>u.g.flatMap(g=>g.q.filter(q=>q.t==='f').map(q=>({q,u}))));
 M.innerHTML=head('Sửa lỗi','Viết hoặc nói tiếng Đức, app sửa và giải thích','#tap','Luyện tập',1)+`<div class="in"><textarea id="tx" rows="6" lang="de" data-add="1" aria-label="Văn bản tiếng Đức" placeholder="Ich habe gestern …">${esc(draft('fix'))}</textarea>${UML}<div class="stk">${micBtn('tx')}<button class="btn y" id="go">Sửa lỗi cho tôi</button></div><div id="out"></div>
 <h2>Lỗi người Việt hay mắc</h2><p>${all.length} lỗi theo từng bài học ${lvNow()}. Luyện sửa để nhớ lâu hơn.</p><button class="btn o" id="pr">Luyện sửa 10 lỗi</button>
 <div class="card" style="margin-top:14px">${FU.map(u=>`<details><summary><span lang="de">${no(u)}. ${esc(u.de)}</span></summary>${all.filter(x=>x.u===u).map(({q})=>`<div class="rev"><p class="de" lang="de"><del>${esc(q.q)}</del></p>${pair(q.a[0],q.vi)}<p style="margin:0">${esc(q.w)}</p></div>`).join('')}</details>`).join('')}</div></div>`;
 const t=$('#tx');t.oninput=()=>draft('fix',t.value);bindMic();bindLv();
 $('#go').onclick=e=>{const v=t.value.trim();if(words(v).length<2)return toast('Hãy viết ít nhất một câu.');if(v.length>2000)return toast('Đoạn này quá dài. Hãy chia nhỏ dưới 2.000 ký tự.');askAi(e.target,$('#out'),correctPrompt(v,'Viết tự do, không có đề. Chỉ chấm độ đúng của tiếng Đức.'),null,v)};
 $('#pr').onclick=()=>quiz(M,rnd(all).slice(0,10).map(x=>x.q),{title:'Luyện sửa lỗi',back:'#sua'})}

/* ===== Thi thử ===== */
const SECS={A2:{L:['Lesen','Đọc','30 phút, 20 câu',30],H:['Hören','Nghe','30 phút, 20 câu',30],S:['Schreiben','Viết','30 phút, 2 bài',30],P:['Sprechen','Nói','15 phút, 3 phần',15]},
 B1:{L:['Lesen','Đọc','65 phút, 30 câu',65],H:['Hören','Nghe','40 phút, 30 câu',40],S:['Schreiben','Viết','60 phút, 3 bài',60],P:['Sprechen','Nói','15 phút, 3 phần',15]},
 B2:{L:['Lesen','Đọc','65 phút, 30 câu',65],H:['Hören','Nghe','40 phút, 30 câu',40],S:['Schreiben','Viết','75 phút, 2 bài',75],P:['Sprechen','Nói','15 phút, 2 phần',15]}};
/* A2: mỗi phần 25 điểm, cộng lại 100. B1, B2: mỗi phần tính riêng trên 100, phần nào cũng phải từ 60 */
const secOf=x=>SECS[x.lv],mx=x=>x.lv==='A2'?25:100,r1=n=>Math.round(n*10)/10;
const att=id=>S.x['x'+id]||{s:{}};const pts=(a,x)=>{const s=a.s,g=k=>s[k]?.p??0,t=g('L')+g('H')+g('S')+g('P');return{all:['L','H','S','P'].every(k=>s[k]),sum:Math.round(x.lv==='A2'?t:t/4),wr:g('L')+g('H')+g('S'),sp:g('P'),low:['L','H','S','P'].filter(k=>s[k]&&s[k].p<60)}};
const passX=(a,x)=>{const p=pts(a,x);return p.all&&(x.lv==='A2'?p.sum>=60&&p.wr>=45&&p.sp>=15:!p.low.length)};
const RULE={A2:'Đỗ khi đạt từ <b>60/100</b>, trong đó ba phần đọc, nghe, viết cộng lại từ 45/75 và phần nói từ 15/25. Đây là quy định của kỳ thi Goethe-Zertifikat A2.',B:l=>`Mỗi phần tính riêng trên 100 điểm. Bạn đỗ một phần khi đạt từ <b>60/100</b>, và cần đỗ cả bốn phần để có trọn chứng chỉ. Khi thi Goethe-Zertifikat ${l}, bạn có thể thi lại riêng phần chưa đạt.`};
const note=n=>n>=90?'sehr gut (rất tốt)':n>=80?'gut (tốt)':n>=70?'befriedigend (khá)':n>=60?'ausreichend (đạt)':'nicht bestanden (chưa đạt)';
/* Biểu đồ năng lực từ điểm các phần đã làm */
function radar(lv){const L=unitsOf(lv),av=ks=>{const v=L.flatMap(u=>ks.map(k=>stepP(u,k))).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):0};
 const D=[['Từ vựng',av(['w'])],['Ngữ pháp',av(['g0','g1'])],['Nghe',av(['l'])],['Nói',av(['s'])],['Viết',av(['wr'])],['Đọc',av(['r'])]],pt=(i,r)=>{const a=-Math.PI/2+i*Math.PI/3;return[160+r*Math.cos(a),118+r*Math.sin(a)]},poly=r=>D.map((d,i)=>pt(i,typeof r==='function'?r(d):r).map(n=>n.toFixed(1)).join()).join(' ');
 return`<svg class="radar" viewBox="0 0 320 236" role="img" aria-label="${D.map(d=>d[0]+' '+d[1]+'%').join(', ')}">${[20,40,60,80].map(r=>`<polygon points="${poly(r)}"/>`).join('')}${D.map((_,i)=>{const p=pt(i,80);return`<path d="M160 118L${p[0].toFixed(1)} ${p[1].toFixed(1)}"/>`}).join('')}<polygon class="v" points="${poly(d=>Math.max(2,d[1]*.8))}"/>${D.map((d,i)=>{const[x,y]=pt(i,92),a=i===0||i===3?'middle':i<3?'start':'end';return`<text x="${x.toFixed(0)}" y="${(i===0?y-6:i===3?y+8:y-2).toFixed(0)}" text-anchor="${a}">${d[0]}<tspan x="${x.toFixed(0)}" dy="14" class="b">${d[1]}%</tspan></text>`}).join('')}</svg>`}
function exams(){const lv=lvNow(),X=examsOf(lv);M.innerHTML=head('Thi thử Goethe','','','',1)+`<div class="in">
 ${X.map(x=>{const a=att(x.id),p=pts(a,x),n=Object.keys(a.s).length;return`<div class="card ex-c"><a class="ex-h" href="#thi-${x.id}"><strong>${esc(x.t)}</strong><span class="pc ${passX(a,x)?'ok':''}">${p.all?`${p.sum}/100, ${passX(a,x)?'đỗ':'chưa đỗ'}`:n?`Đã làm ${n}/4 phần`:'Chưa làm'}</span></a><div class="ex-s">${[['H','ear'],['L','text'],['S','pen'],['P','mic']].map(([k,i])=>`<a class="sk-${k}" href="#thi-${x.id}" data-xg="${x.id},${k}">${ic(P[i])}<span><b>${secOf(x)[k][1]}</b>${a.s[k]&&!a.s[k].wait?r1(a.s[k].p)+'/'+mx(x)+' điểm':secOf(x)[k][2]}</span></a>`).join('')}</div></div>`}).join('')}
 <details class="card" style="margin-top:14px"><summary>Cách tính điểm</summary><p>${lv==='A2'?RULE.A2:RULE.B(lv)}</p><p class="sm">Đề do app tự soạn theo cấu trúc và thời gian của kỳ thi, không phải đề của Viện Goethe.${lv==='A2'?' Khi thi thật, Hören phần 2 và 3 dùng tranh, còn ở đây dùng chữ.':''}</p></details></div>`;
 bindLv();$$('[data-xg]').forEach(b=>b.addEventListener('click',()=>{const[i,k]=b.dataset.xg.split(',');conf('xgo',[+i,k])}))}
function examHome(x){const a=att(x.id),SEC=secOf(x),p=pts(a,x),on=S.cur&&S.cur.id===x.id?S.cur:null;snd.warm('x'+x.id);
 M.innerHTML=head(x.t,p.all?(x.lv==='A2'?`Tổng ${p.sum}/100: ${note(p.sum)}`:`Trung bình ${p.sum}/100`):'Bạn có thể nghỉ giữa các phần','#thi','Thi thử')+`<div class="in">${p.all?`<div class="note ${passX(a,x)?'':'r'}"><b>${passX(a,x)?'Bạn đỗ đề thi thử này.':'Bạn chưa đỗ.'}</b> ${x.lv==='A2'?`Đọc, nghe, viết: ${Math.round(p.wr)}/75. Nói: ${Math.round(p.sp)}/25.`:p.low.length?`Phần cần luyện thêm: ${p.low.map(k=>SEC[k][1].toLowerCase()).join(', ')}.`:'Cả bốn phần đều từ 60 điểm.'}</div>`:''}
 ${on?`<div class="note">Bạn đang làm dở phần ${SEC[on.sec][0]}.<div class="stk"><button class="btn" id="res">Làm tiếp</button></div></div>`:''}
 <div class="list">${Object.entries(SEC).map(([k,[d,v,t]])=>`<div class="li ex-l ${a.s[k]?'on':''}"><span class="n">${ic(P[{L:'text',H:'ear',S:'pen',P:'mic'}[k]])}</span><span><strong lang="de">${d}</strong><span class="vi">${v}, ${t}</span>${a.s[k]?`<a href="#thi-${x.id}-${k}">${r1(a.s[k].p)}/${mx(x)} điểm. Xem lại</a>`:''}</span><button class="btn ${a.s[k]?'o':'y'}" data-go="${k}">${a.s[k]?'Làm lại':'Bắt đầu'}</button></div>`).join('')}</div>
 <label class="tog" style="margin-top:14px"><input type="checkbox" id="tv">Hiện bản dịch khi làm bài</label><p class="sm">Khi thi thật chỉ có tiếng Đức. Bản dịch luôn hiện khi xem lại bài.</p></div>`;
 if(on)$('#res').onclick=()=>runSec(x);
 $$('[data-go]').forEach(b=>b.onclick=()=>{const k=b.dataset.go;S.cur={id:x.id,sec:k,ans:{},pl:{},tr:$('#tv').checked,end:Date.now()+SEC[k][3]*6e4,t:Date.now()};store.save();snd.unlock();runSec(x)});
 const au=conf('xgo');if(au&&au[0]===x.id){conf('xgo',null);const b=$(`[data-go="${au[1]}"]`);b?.closest('.li').classList.add('pick');b?.scrollIntoView({block:'center'})}}
let clk;
const seedOrd=(it,n)=>{const k=it.o.map((o,i)=>i).sort((a,b)=>/^ander/.test(it.o[a])-/^ander/.test(it.o[b])||((parseInt(hash(it.o[a]+n),36)%97)-(parseInt(hash(it.o[b]+n),36)%97)));return k};
const vv=(s,tr)=>tr&&s?`<span class="vi">${esc(s)}</span>`:'';
const TF=(it,t)=>it.t==='j'?[['R','Ja','Có'],['F','Nein','Không']]:t.b?[['R','Richtig','Đúng'],['F','Falsch','Sai']]:[['R','Ja','Đúng'],['F','Nein','Sai']];
function xqHtml(it,id,n,t,tr,ans,rev){const cls=v=>!rev?(ans===v?'sel':''):v===(it.t==='c'?it.o[0]:it.a)?'good':ans===v?'bad':'';const num=`<p class="kind">Aufgabe ${n} <span class="vi">(Câu ${n})</span></p>`;
 let h=num+`<p class="de" lang="de">${esc(it.q)}</p>${tr?`<p class="vi">${esc(it.vi)}</p>`:''}`;
 if(it.t==='c')h+=`<div class="opts" style="margin-top:10px">${seedOrd(it,n).map((k,i)=>`<button type="button" class="opt ${cls(it.o[k])}" data-q="${id}" data-v="${esc(it.o[k])}" ${rev?'disabled':''}><span lang="de">${'abc'[i]}) ${esc(it.o[k])}</span>${vv(it.ov[k],tr)}</button>`).join('')}</div>`;
 if(it.t==='t'||it.t==='j')h+=`<div class="row" style="margin-top:10px">${TF(it,t).map(([v,d,x])=>`<button type="button" class="opt ${cls(v)}" data-q="${id}" data-v="${v}" ${rev?'disabled':''}><span lang="de">${d}</span>${vv(x,tr)}</button>`).join('')}</div>`;
 if(it.t==='m'){const L=t.opt?t.opt.map((o,i)=>['abcdefghi'[i],'abcdefghi'[i]+') '+o[0]+(tr?' – '+o[1]:'')]):[...t.let||'abcdefX'].map(c=>/[X0]/.test(c)?[c,c+', keine Anzeige'+(tr?' – không có tin phù hợp':'')]:[c,(t.nm||['Anzeige','Tin'])[0]+' '+c+(tr?' – '+(t.nm||['Anzeige','Tin'])[1]+' '+c:'')]);
  h+=rev?'':`<select data-q="${id}" aria-label="Câu ${n}" style="margin-top:10px"><option value="">Bitte wählen (chọn)</option>${L.map(([v,s])=>`<option value="${v}" ${ans===v?'selected':''}>${esc(s)}</option>`).join('')}</select>`}
 if(rev){const ok=ans===(it.t==='c'?it.o[0]:it.a),nm=v=>!v?'chưa trả lời':it.t==='t'||it.t==='j'?(z=>z[1]+' ('+z[2]+')')(TF(it,t).find(z=>z[0]===v)):it.t==='m'?(t.opt?(()=>{const o=t.opt['abcdefghi'.indexOf(v)];return v+') '+o[0]+' ('+o[1]+')'})():v):v+' ('+it.ov[it.o.indexOf(v)]+')';
  h+=`<div class="fb ${ok?'ok':''}"><h3>${ok?'Đúng':'Sai'}</h3>${ok?'':`<p>Bạn chọn: ${esc(nm(ans))}</p><p>Đáp án: <b>${esc(nm(it.t==='c'?it.o[0]:it.a))}</b></p>`}<p style="margin:0"><b>Vì sao:</b> ${esc(it.w)}</p></div>`}
 return`<div class="rev">${h}</div>`}
const secQ=(x,k)=>x[k].flatMap((t,i)=>t.q.map((q,j)=>({q,id:i+'.'+j})));
function secHtml(x,k,tr,ans,rev){let n=0,T=0;return x[k].map((t,i)=>{t.b=x.lv!=='A2';const per=k==='H'?t.q.length/t.a.length:1;let h=(t.sub?'':`<h2>Teil ${++T}</h2>`)+`<p class="de" lang="de">${esc(t.i[0])}</p><p class="vi">${esc(t.i[1])}</p>`;
  if(k==='L')h+=`<div class="note" style="background:var(--soft)">${t.p.map(([a,b])=>rev?pair(a,b):`<div style="padding:5px 0"><p style="margin:0" lang="de">${esc(a)}</p>${tr?`<p class="vi" style="margin:0">${esc(b)}</p>`:''}</div>`).join('')}</div>`;
  const pb=(j)=>`<button type="button" class="btn y" data-pl="${i}.${j}" style="margin-top:12px">${I.say.replace('<svg','<svg class="ic"')} <span>Nghe</span></button>`;
  const scr=(j)=>rev?`<details><summary>Lời thoại và bản dịch</summary>${t.a[j].map(([v,a,b])=>pair(a,b,v+':'+a)).join('')}</details>`:'';
  if(k==='H'&&t.a.length===1)h+=pb(0)+scr(0);if(t.opt&&(tr||rev))h+=`<div class="note" style="background:var(--soft)">${t.opt.map((o,z)=>`<div style="padding:4px 0">${dv('abcdefghi'[z]+') '+o[0],o[1])}</div>`).join('')}</div>`;
  return h+t.q.map((q,j)=>{n++;return(k==='H'&&t.a.length>1&&j%per===0?(per>1?`<h3 lang="de">Text ${j/per+1}</h3>`:'')+pb(j/per)+scr(j/per):'')+xqHtml(q,i+'.'+j,n,t,tr,ans[i+'.'+j],rev)}).join('')}).join('')}
function runSec(x){const c=S.cur,k=c.sec,SEC=secOf(x);document.body.classList.add('focus');clearInterval(clk);
 const body=k==='L'||k==='H'?secHtml(x,k,c.tr,c.ans,false):k==='S'?x.S.map((w,i)=>`<h2>Teil ${i+1}: ${w.t}</h2>${pair(w.de,w.vi)}<ul>${w.pt.map(p=>`<li><span class="de" lang="de">${esc(p[0])}</span><br><span class="vi">${esc(p[1])}</span></li>`).join('')}</ul><p><span lang="de">Schreiben Sie ${w.min}–${w.max} Wörter.</span> <span class="vi">Viết ${w.min} đến ${w.max} từ.</span></p><textarea rows="8" id="w${i}" data-q="${i}" ${FIELD} aria-label="Bài ${i+1}">${esc(c.ans[i]||'')}</textarea>${UML}<p class="sm" id="wn${i}" style="margin-top:8px"></p>`).join('')
 :`<div class="note">${mic.off?micHelp:'Bấm micro và nói liên tục. Nếu micro không chạy: '+micHelp}</div>`+x.P.map((w,i)=>`<h2 lang="de">${esc(w.t)}</h2><p>${esc(w.vi)}</p>${w.topic?pair(w.topic[0],w.topic[1]):''}<ul>${w.cards.map(p=>`<li><span class="de" lang="de">${esc(p[0])}</span><br><span class="vi">${esc(p[1])}</span></li>`).join('')}</ul><textarea rows="7" id="w${i}" data-add="1" data-q="${i}" ${FIELD} aria-label="Phần nói ${i+1}">${esc(c.ans[i]||'')}</textarea>${UML}<div class="stk">${micBtn('w'+i)}${recBtn('wr'+i)}</div><div id="wr${i}"></div>`).join('');
 M.innerHTML=`<div class="clock"><div><span lang="de">${SEC[k][0]}</span><span id="ck" role="timer"></span></div></div><div class="in">${body}<div class="stk"><button class="btn" id="sub">Nộp bài</button><button class="btn o" id="lv">Tạm rời, đồng hồ vẫn chạy</button></div><div id="cf"></div></div>`;M.scrollTop=0;
 const set=(q,v)=>{c.ans[q]=v;c.t=Date.now();store.save()};
 $$('.opt[data-q]').forEach(b=>b.onclick=()=>{$$(`.opt[data-q="${b.dataset.q}"]`).forEach(o=>o.classList.toggle('sel',o===b));set(b.dataset.q,b.dataset.v)});
 $$('select[data-q]').forEach(s=>s.onchange=()=>set(s.dataset.q,s.value));
 $$('textarea[data-q]').forEach(t=>{const f=()=>{const n=$('#wn'+t.dataset.q);if(n)n.textContent=words(t.value).length+' từ'};f();t.oninput=()=>{set(t.dataset.q,t.value);f()}});bindMic();
 const pl=b=>{const id=b.dataset.pl,[i]=id.split('.'),max=x.H[i].n,u=c.pl[id]||0;b.disabled=u>=max;$('span',b).textContent=u>=max?'Đã nghe hết lượt':`Nghe (còn ${max-u} lượt)`};
 $$('[data-pl]').forEach(b=>{pl(b);b.onclick=async()=>{if(snd.busy)return toast('Hãy nghe hết đoạn đang phát.');snd.busy=true;const[i,j]=b.dataset.pl.split('.');c.pl[b.dataset.pl]=(c.pl[b.dataset.pl]||0)+1;store.save();pl(b);b.disabled=true;$('span',b).textContent='Đang phát …';await snd.play(x.H[i].a[j].map(([v,a])=>({key:v+':'+a,text:a})),'x'+x.id);snd.busy=false;if(document.contains(b))pl(b)}});
 const fin=()=>{clearInterval(clk);snd.busy=false;snd.stop();mic.stop();k==='L'||k==='H'?endLH(x):endSP(x)};
 $('#sub').onclick=()=>{const tot=k==='L'||k==='H'?secQ(x,k).length:x[k].length,n=Object.values(c.ans).filter(v=>v&&v.trim()).length;if(n<tot&&!$('#cf').innerHTML){$('#cf').innerHTML=`<div class="note r">Còn ${tot-n} câu chưa làm. Bấm Nộp bài lần nữa để nộp luôn.</div>`;$('#cf').scrollIntoView({block:'end'});return}fin()};
 $('#lv').onclick=()=>{clearInterval(clk);snd.busy=false;snd.stop();document.body.classList.remove('focus');examHome(x);M.scrollTop=0};
 const tk=()=>{if(!$('#ck'))return clearInterval(clk);const s=Math.max(0,Math.round((c.end-Date.now())/1e3));$('#ck').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s){toast('Hết giờ. Bài đã được nộp.');fin()}};tk();if($('#ck'))clk=setInterval(tk,1e3)}
const saveSec=(x,k,o)=>{const a=att(x.id);S.x['x'+x.id]={s:{...a.s,[k]:{...o,t:Date.now()}},t:Date.now()};S.cur={t:Date.now(),id:-1,sec:'L'};store.save()};
function endLH(x){const c=S.cur,k=c.sec,Q=secQ(x,k);let ok=0;Q.forEach(({q,id})=>{const r=q.t==='c'?q.o[0]:q.a;if(c.ans[id]===r)ok++});for(let i=0;i<Q.length;i++)tick();
 saveSec(x,k,{p:x.lv==='A2'?ok*1.25:Math.round(ok/Q.length*100),n:ok,ans:c.ans});document.body.classList.remove('focus');location.hash='thi-'+x.id+'-'+k}
function endSP(x){const c=S.cur,k=c.sec;saveSec(x,k,{p:0,ans:c.ans,wait:true});document.body.classList.remove('focus');location.hash='thi-'+x.id+'-'+k}
async function gradeSP(x,k,b){const a=att(x.id).s[k],T=x[k];b.disabled=true;b.textContent='Đang chấm …';
 try{const r=await ai.json(`Bạn là giám khảo kỳ thi Goethe-Zertifikat ${x.lv}, phần ${k==='S'?'Schreiben':'Sprechen (chữ được nhận từ giọng nói, bỏ qua dấu câu và viết hoa, không chấm phát âm)'}. ${LANG}
Tiêu chí: hoàn thành các ý của đề, giao tiếp phù hợp, từ vựng và ngữ pháp mức ${x.lv}. Lỗi không cản trở việc hiểu chỉ trừ nhẹ. Bài trống hoặc không phải tiếng Đức được 0.
${T.map((w,i)=>`PHẦN ${i+1}. Đề: ${w.de||w.vi} ${w.topic?w.topic[0]:''} Ý cần có: ${(w.pt||w.cards).map(p=>p[0]).join('; ')}\n<bai>${a.ans[i]||''}</bai>`).join('\n')}
Trả về JSON: {"parts":[${T.map(()=>'{"score":0-100,"fixed":"bài đã sửa","fixed_vi":"bản dịch tiếng Việt","errors":[{"wrong":"","right":"","vi":"nghĩa tiếng Việt","why":"vì sao sai","how":"cách sửa"}],"good":"","tip":""}').join(',')}]}`);
  if(!Array.isArray(r?.parts)||r.parts.length<T.length)throw{};const ps=r.parts.slice(0,T.length).map(okAi);ps.forEach((p,i)=>{if(!(a.ans[i]||'').trim())p.score=0;keepAi(p)});
  const s=ps.reduce((q,p)=>q+p.score,0)/T.length;saveSec(x,k,{p:r1(s*mx(x)/100),ans:a.ans,ai:ps})}catch(e){b.disabled=false;b.textContent='Chấm bằng AI';$('#ge').innerHTML=`<div class="note r">${esc(ai.why(e))} Bạn có thể chấm theo bảng ở cuối trang.</div>`;return}
 if(location.hash==='#thi-'+x.id+'-'+k)render(true)}
function examRev(x,k){const a=att(x.id).s[k],[d,v]=secOf(x)[k];if(!a)return examHome(x);const back='#thi-'+x.id;
 if(k==='L'||k==='H'){M.innerHTML=head(`${d}: ${r1(a.p)}/${mx(x)}`,`${a.n}/${secQ(x,k).length} câu đúng. Xem lại từng câu bên dưới`,back,x.t)+`<div class="in">${secHtml(x,k,true,a.ans,true)}</div>`;
  $$('[data-pl]').forEach(b=>{const[i,j]=b.dataset.pl.split('.');b.onclick=()=>snd.play(x.H[i].a[j].map(([v,t])=>({key:v+':'+t,text:t})),'x'+x.id)});return}
 const T=x[k],CR=['Đủ các ý của đề','Người đọc hoặc nghe hiểu ngay','Ngữ pháp và trật tự từ','Từ vựng phù hợp','Chào hỏi, xưng hô đúng'];
 M.innerHTML=head(a.wait?`${d}: chờ chấm`:`${d}: ${r1(a.p)}/${mx(x)}`,v,back,x.t)+`<div class="in"><p id="nai">Lỗi trong bài đã được tìm sẵn bên dưới. So với bài mẫu rồi chấm điểm ở cuối trang.</p><button class="btn y" id="ga" hidden>${a.ai?'Chấm lại bằng AI':'Chấm bằng AI'}</button><div id="ge"></div>
 ${T.map((w,i)=>`<h2 lang="de">Teil ${i+1}</h2><p><b>Bài của bạn</b></p><p lang="de" style="white-space:pre-line">${esc(a.ans[i]||'(để trống)')}</p>${k==='S'&&a.ans[i]?basics(a.ans[i],w.min,w.max,w.s).html:''}${a.ai?aiCard(a.ai[i]):(a.ans[i]||'').trim()?localCard(localCheck(a.ans[i])):''}<details ${a.ai?'':'open'}><summary>Bài mẫu</summary>${k==='S'?letter(w.s,w.sv):pair(w.s,w.sv)}</details>`).join('')}
 <h2>Chấm điểm</h2><p class="sm">So bài của bạn với bài mẫu và các lỗi ở trên. Mỗi mục tối đa ${mx(x)/5} điểm. Chấm thật thì điểm mới có ích.</p>${CR.map((c,i)=>`<p style="margin:14px 0 0"><b>${c}</b></p><div class="seg" data-c="${i}">${[[0,'Chưa'],[2.5,'Một nửa'],[5,'Tốt']].map(([p,t])=>`<button type="button" data-p="${p}">${t}</button>`).join('')}</div>`).join('')}<div class="stk"><button class="btn" id="ss" disabled>Lưu điểm</button></div></div>`;
 const cr={};$$('[data-c] button').forEach(b=>b.onclick=()=>{const g=b.parentNode;$$('button',g).forEach(y=>y.classList.toggle('sel',y===b));cr[g.dataset.c]=+b.dataset.p;$('#ss').disabled=Object.keys(cr).length<5});
 $('#ss').onclick=()=>{saveSec(x,k,{p:Object.values(cr).reduce((p,q)=>p+q,0)*mx(x)/25,ans:a.ans,self:true});render(true)};
 $('#ga').onclick=e=>gradeSP(x,k,e.target);ai.p?.then(()=>{if(ai.fn&&$('#ga')){$('#ga').hidden=false;$('#nai').hidden=true}})}

/* ===== Tiến độ ===== */
function progress(){const lv=lvNow(),LU=unitsOf(lv),LX_=examsOf(lv),NU=LU.length,avg=k=>Math.round(LU.reduce((a,u)=>a+(score(u.id+'.'+k)||0),0)/NU),ids=new Set(LU.flatMap(u=>u.w.map(w=>w.id))),known=Object.keys(S.w).filter(i=>ids.has(i)&&S.w[i].b>=2).length,tot=LU.reduce((a,u)=>a+u.w.length,0);
 const ds=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return[['CN','T2','T3','T4','T5','T6','T7'][d.getDay()],S.d[day(d)]||0]}),mx=Math.max(20,...ds.map(d=>d[1]));
 const st=streak();
 const np=LU.filter(passed).length,sk={Nghe:avg('l'),Nói:avg('s'),Đọc:avg('r'),Viết:avg('wr')};
 const R=[[np===NU,`Đạt bài kiểm tra của cả ${NU} bài (${np}/${NU})`],[known>=tot*.8,`Nhớ chắc 80% từ vựng (${known}/${Math.ceil(tot*.8)} từ)`],...Object.entries(sk).map(([n,p])=>[p>=70,`Kỹ năng ${n.toLowerCase()} trung bình từ 70% (${p}%)`]),...LX_.map(x=>[passX(att(x.id),x),`Đỗ ${x.t.toLowerCase()}`])],ok=R.filter(r=>r[0]).length;
 M.innerHTML=head('Tiến độ','','','',1)+`<div class="in"><h2 style="margin-top:8px">7 ngày qua</h2><p>${st?`Bạn học <b>${st} ngày liên tiếp</b>.`:'Làm một bài tập hôm nay để bắt đầu chuỗi ngày học.'}</p><div class="days">${ds.map(([n,v])=>`<div><span>${v||''}</span><i style="height:${70*v/mx}%"></i>${n}</div>`).join('')}</div><p class="sm">Số câu bạn làm mỗi ngày.</p>
 <h2>Năng lực ${lv}</h2><div class="card rad">${radar(lv)}<p class="sm" style="margin:0">Trung bình các phần bạn đã làm.</p></div>
 <details class="card" style="margin-top:12px"><summary>${ok===R.length?`Bạn đã sẵn sàng thi ${lv}`:`Sẵn sàng thi ${lv}: ${ok}/${R.length} điều kiện`}</summary>${R.map(([o,t])=>`<div class="chk ${o?'ok':''}"><i>${o?'✓':''}</i><span>${t}</span></div>`).join('')}</details>
 ${records()}<h2>Khác</h2><div class="list">${go2('#lich','cal','a','Lịch học','Xếp giờ học trong tuần')}${go2('#cd','gear','b','Cài đặt và sao lưu',`Mục tiêu ${goal()} phút, màu giao diện`)}</div></div>`;bindLv()}
/* ===== Cài đặt ===== */
function settings(){M.innerHTML=head('Cài đặt','','#td','Tiến độ')+`<div class="in"><h2 style="margin-top:8px">Trình độ đang học</h2><div class="seg">${Object.keys(LV).filter(hasLv).map(l=>`<button type="button" data-lv="${l}" class="${l===lvNow()?'sel':''}" aria-pressed="${l===lvNow()}">${l}</button>`).join('')}</div>
 <h2>Mục tiêu mỗi ngày (phút)</h2><div class="seg">${[10,20,30,45,60].map(n=>`<button type="button" data-g="${n}" class="${goal()===n?'sel':''}" aria-pressed="${goal()===n}">${n}</button>`).join('')}</div>
 <h2>Màu giao diện</h2><div class="sw">${THEMES.map(([k,t])=>{const o=(conf('theme')||'rung')===k;return`<button type="button" data-th="${k}" class="${o?'sel':''}" aria-pressed="${o}"><i data-c="${k}"></i>${t}</button>`}).join('')}</div>
 <h2>Sao lưu tiến độ</h2><p id="sv"></p><div class="stk"><button class="btn o" id="bo">Sao chép mã sao lưu</button><button class="btn o" id="bi">Nhập mã sao lưu</button></div><div id="bx" style="margin-top:10px"></div>${off.on?'<h2>Dùng khi không có mạng</h2><div class="offl"></div>':''}</div>`;saved();off.paint();
 $$('[data-lv]').forEach(b=>b.onclick=()=>{conf('lv',b.dataset.lv);render(true)});$$('[data-g]').forEach(b=>b.onclick=()=>{conf('goal',+b.dataset.g);render(true)});$$('[data-th]').forEach(b=>b.onclick=()=>{conf('theme',b.dataset.th);theme();render(true)});
 $('#bo').onclick=async()=>{const c=backup.out();try{await navigator.clipboard.writeText(c);toast('Đã sao chép. Dán vào Ghi chú để giữ.')}catch(e){$('#bx').innerHTML=`<textarea readonly aria-label="Mã sao lưu" rows="4">${esc(c)}</textarea>`}};
 $('#bi').onclick=()=>{$('#bx').innerHTML='<textarea id="bt" rows="4" aria-label="Dán mã sao lưu" placeholder="Dán mã bắt đầu bằng IG. hoặc A2."></textarea><button class="btn" id="bg" style="margin-top:8px">Khôi phục</button>';$('#bg').onclick=()=>{try{backup.in($('#bt').value);toast('Đã khôi phục tiến độ.');render()}catch(e){toast('Mã không đúng. Hãy dán lại toàn bộ mã.')}}}}
const saved=()=>{const e=$('#sv');if(e)e.textContent=store.mode==='cloud'?'Tiến độ được lưu vào tài khoản của bạn, mở máy nào cũng thấy.':store.nolocal?'Trình duyệt đang chặn lưu trữ. Tắt chế độ duyệt web riêng tư rồi mở lại app.':'Tiến độ tự lưu trên máy này sau mỗi câu. Nếu bạn xóa app, tiến độ sẽ mất, nên thỉnh thoảng hãy sao lưu.'};

/* ===== Ngoại tuyến ===== tải toàn bộ âm thanh vào máy, hiện tiến độ */
const off={on:!window.claude?.use&&'serviceWorker'in navigator&&'caches'in window&&location.protocol!=='file:',st:'',n:0,all:14,app:matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,
 ios:/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
 async init(){if(!this.on)return;try{const had=!!navigator.serviceWorker.controller;await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
   navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('Đã có bản mới. Mở lại app để dùng.')});navigator.storage?.persist?.();if(this.ios&&!this.app)this.st='wait';else await this.pull()}catch(e){this.st='err'}this.paint()},
 async pull(){if(this.busy)return;this.busy=true;this.st='run';this.paint();try{const I=await snd.index(),c=await caches.open('amthanh-igel'),F=Object.values(I._f).map(f=>new URL('audio/'+f,location.href).href);this.all=F.length;this.n=0;
   for(const u of F){if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}this.n++;this.paint()}
   for(const k of await c.keys())if(!F.includes(k.url))await c.delete(k);this.st='ok'}catch(e){this.st='err'}this.busy=false;this.paint()},
 paint(){$$('.offl').forEach(e=>{const home=e.classList.contains('home');if(!this.on){e.innerHTML='';return}
  const ins=!this.app&&this.ios?'<p style="margin:0 0 8px"><b>Cài app lên iPhone:</b> mở trang này bằng Safari, bấm nút menu cạnh thanh địa chỉ, chọn Chia sẻ, rồi „Thêm vào Màn hình chính“. Sau đó mở app từ màn hình chính một lần khi còn mạng.</p>':'';
  const s=this.st==='wait'?'':this.st==='ok'?(home?'':'<p style="margin:0"><b>Đã sẵn sàng.</b> Bài học, âm thanh, bài tập, sửa lỗi và thi thử đều chạy khi tắt mạng.</p>'):this.st==='err'?'<p>Chưa tải xong âm thanh. Kết nối mạng rồi tải tiếp.</p><button class="btn" data-pull>Tải tiếp</button>':`<p style="margin:0 0 8px">Đang tải bài nghe vào máy: ${this.n}/${this.all}. Giữ app mở đến khi xong.</p><div class="bar"><i style="width:${100*this.n/this.all}%"></i></div>`;
  e.innerHTML=ins||s?`<div class="note" style="margin-top:0">${ins}${s}</div>`:'';const b=$('[data-pull]',e);if(b)b.onclick=()=>this.pull()})}};

/* ===== Điều hướng ===== */
const TABS=[['hoc','Hôm nay','home'],['lt','Bài học','book'],['tap','Luyện tập','tune'],['thi','Thi thử','cap'],['td','Tiến độ','chart']];
function nav(on){$('#nav').innerHTML=TABS.map(([k,t,d])=>`<a href="#${k}" class="${k===on?'on':''}" ${k===on?'aria-current="page"':''}>${ic(P[d])}${t}</a>`).join('')}
function render(keep){if(!C)return;clearInterval(clk);const y=M.scrollTop;snd.busy=false;snd.stop();mic.stop();rec.stop();document.body.classList.remove('focus');delete M.dataset.lock;
 const h=location.hash.slice(1)||'hoc',p=h.split('-');let tab=p[0];
 if(p[0]==='bai'&&U(+p[1])){tab='lt';const u=U(+p[1]);conf('lv')!==u.lv&&conf('lv',u.lv);({x0:()=>grammar(u,0,1),x1:()=>grammar(u,1,1),w:()=>vocab(u),g0:()=>grammar(u,0),g1:()=>grammar(u,1),l:()=>listen(u),r:()=>read(u),s:()=>speak(u),wr:()=>write(u),t:()=>utest(u)}[p[2]]||(()=>unit(u)))()}
 else if(p[0]==='thi'){const x=C.exams.find(x=>x.id==p[1]);x?(SECS.A2[p[2]]?examRev(x,p[2]):examHome(x)):exams()}
 else{const f={on:review,sua:fixer,td:progress,lt:roadmap,tv:vocabHub,gt:speakHub,nghe:listenHub,doc:readHub,np:gramHub,so:notebook,lich:planner,tap:practice,viet:writeHub,cd:settings,choi:()=>games(p[1]),bando:()=>advMap(p[1],p[2])}[p[0]];tab=['hoc','lt','td'].includes(p[0])?p[0]:['lich','cd'].includes(p[0])?'td':f?'tap':'hoc';(f||home)()}
 nav(tab);M.scrollTop=keep===true?y:0}
window.render=render;addEventListener('hashchange',()=>render());
document.addEventListener('click',e=>{const s=e.target.closest('[data-same]');if(s&&s.getAttribute('href')===location.hash){e.preventDefault();render()}
 const b=e.target.closest('a.back');if(b&&b.getAttribute('href')===location.hash){e.preventDefault();render()}
 const k=e.target.closest('[data-k]');if(k){const on=k.classList.contains('on');if(on)return snd.stop();const u=location.hash.match(/bai-(\d+)/),x=location.hash.match(/thi-(\d+)/);snd.play([{key:k.dataset.k,text:k.dataset.x||k.dataset.k,on:()=>k.classList.contains('say')&&k.classList.add('on')}],u?'u'+u[1]:x?'x'+x[1]:null,+k.dataset.r||1)}
 const mk=e.target.closest('[data-mk]');if(mk){const id=mk.dataset.mk,on=!S.b[id]?.on;S.b[id]={on,t:Date.now()};store.save();mk.classList.toggle('on',on);mk.setAttribute('aria-pressed',on);toast(on?'Đã lưu vào Sổ từ.':'Đã bỏ khỏi Sổ từ.')}
 const c=e.target.closest('[data-u]');if(c){const t=c.parentNode.previousElementSibling;if(t&&!t.readOnly){const a=t.selectionStart,z=t.selectionEnd;t.setRangeText(c.dataset.u,a,z,'end');t.focus();t.dispatchEvent(new Event('input',{bubbles:true}))}}});
document.addEventListener('pointerdown',()=>snd.unlock(),{once:true});
addEventListener('visibilitychange',()=>{if(document.hidden&&store.cloud&&store.ready){clearTimeout(store.t);store.push()}});
(async()=>{store.load();theme();
 try{C=await(await fetch('course.json')).json()}catch(e){M.innerHTML='<p class="boot">Không tải được bài học. Kiểm tra mạng rồi mở lại app.</p>';return}
 render();snd.index().catch(()=>{});
 if(window.claude?.use){ai.p=ai.init();store.connect()}else{ai.state='off';off.init()}})();
