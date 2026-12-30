// game.js: các trò chơi ngắn 2 đến 3 phút. Dùng chính từ, câu và lỗi trong bài; kết quả vào lịch ôn, sổ lỗi và XP
Object.assign(P,{game:'M8 7h8a5 5 0 0 1 5 5v1a4 4 0 0 1-7 2.700h-4A4 4 0 0 1 3 13v-1a5 5 0 0 1 5-5zM8 10v3M6.500 11.500h3M15.500 11.500h.1M17.500 13h.1',heart:'M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z',link:'M4 7h6M14 7h6M4 17h6M14 17h6M10 7l4 10M10 17l4-10',tri:'M12 4v5M12 9l-7 7M12 9l7 7M3 20h4M17 20h4M10 4h4',stone:'M2 19c3-2 5 2 8 0s5 2 8 0 3 0 4 0M4 13h5M12 10h4M17 6h4'});
/* Cáo Fuchs, đối thủ. down: đã thua */
const fox=down=>`<svg class="fox" width="64" viewBox="0 0 120 116" aria-hidden="true"><path d="M16 8 20 58 54 34zM104 8 100 58 66 34z" fill="#d9641c"/><path d="M24 24l2 24 16-12zM96 24l-2 24-16-12z" fill="#5a2a12"/><path d="M60 26C34 26 14 46 12 66c10 4 22 16 30 30 6 10 12 14 18 14s12-4 18-14c8-14 20-26 30-30-2-20-22-40-48-40z" fill="#ef7d2c"/><path d="M12 66c14-4 32 2 40 18 3 6 5 8 8 8s5-2 8-8c8-16 26-22 40-18-10 4-22 16-30 30-6 10-12 14-18 14s-12-4-18-14C34 82 22 70 12 66z" fill="#fff3e4"/>${down?'<path d="M34 60l12 8M46 60l-12 8M74 60l12 8M86 60l-12 8" stroke="#2c1f1a" stroke-width="4.500" stroke-linecap="round"/>':'<path d="M32 58l16 6M88 58l-16 6" stroke="#2c1f1a" stroke-width="4" stroke-linecap="round"/><ellipse cx="41" cy="68" rx="5" ry="6" fill="#2c1f1a"/><ellipse cx="79" cy="68" rx="5" ry="6" fill="#2c1f1a"/>'}<ellipse cx="60" cy="97" rx="8" ry="6" fill="#2c1f1a"/></svg>`;

const GAMES={ghep:['Ghép cặp','Nối từ tiếng Đức với nghĩa tiếng Việt','90 giây','link','a','cặp',()=>pairs()],
 dat:['Der, die hay das','Chọn mạo từ, kèm mẹo nhớ khi sai','60 giây','tri','e','từ',()=>arts()],
 cau:['Qua suối','Đặt từng từ đúng thứ tự để nhím qua suối','5 câu','stone','c','câu không sai',()=>bridge()],
 nghe:['Tai thính','Nghe rồi chọn hoặc viết đúng từ','10 lượt','ear','b','lượt đúng',()=>ears()],
 cao:['Đấu với Cáo','Đánh bại Cáo bằng những câu bạn từng sai','10 câu','redo','d','tim còn lại',()=>boss()]};
/* MAP: đang chơi một màn trên bản đồ {u: bài, k: trò}; null khi chơi tự do */
let MAP=null;const GOAL=15,gback=()=>MAP?'#bando':'#choi';
const bestOf=k=>conf('ky.'+k+'.'+lvNow());
/* Nguồn từ: 'hoc' = từ đã học, 'lv' = cả trình độ, số = một bài */
const gsrc=()=>{if(MAP)return String(MAP.u.id);const v=conf('gsrc')||'hoc',u=U(+v);return v==='lv'||(u&&u.lv===lvNow())?v:'hoc'};
const lvWords=()=>unitsOf(lvNow()).flatMap(u=>u.w);
/* Từ đến hạn và từ yếu được ưu tiên; thiếu từ thì lấy thêm từ bài đang học rồi các bài kế */
function gwords(min,ok=()=>true){const s=gsrc(),L=unitsOf(lvNow()),pri=w=>{const x=S.w[w.id];return(x&&x.d<=day()?0:x&&x.b<2?.4:1)+Math.random()*1.5};
 let W=(s==='lv'?lvWords():U(+s)?U(+s).w:lvWords().filter(w=>S.w[w.id])).filter(ok);
 if(W.length<min){const i=L.indexOf(U(+s)||nowUnit());for(const u of[...L.slice(i),...L.slice(0,i).reverse()]){W=[...new Set([...W,...rnd(u.w.filter(ok))])];if(W.length>=min)break}}
 return W.map(w=>[pri(w),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
/* Trong trò chơi, đúng chỉ được tính vào lịch ôn khi từ đã đến hạn, để chơi nhiều lần không đẩy từ đi quá xa */
const gsrs=(id,ok)=>{const w=S.w[id];if(!ok)srs(id,false);else if(w&&w.d<=day())srs(id,true)};

/* Mẹo mạo từ: đuôi từ hoặc từ cuối của từ ghép. Chỉ nêu quy tắc khi đúng với từ đang hỏi */
const ENDS=[['schaft','die',1],['heit','die',1],['keit','die',1],['tion','die',1],['chen','das',1],['lein','das',1],['ment','das'],['ling','der'],['ung','die',1],['tät','die',1],['enz','die'],['anz','die'],['ik','die'],['ur','die'],['ei','die'],['ie','die'],['um','das'],['or','der'],['er','der'],['e','die']];
let NOUNS;
function artTip(w){const b=bare(w.de),a=b.slice(0,3),n=b.slice(4),end=ENDS.find(([e])=>n.length>=e.length+3&&n.endsWith(e));
 if(end&&end[1]===a&&end[2])return`Danh từ đuôi -${end[0]} hầu như luôn đi với ${a}.`;
 NOUNS=NOUNS||C.units.flatMap(u=>u.w).map(x=>bare(x.de)).filter(artCls);
 const c=NOUNS.find(x=>{const t=x.slice(4),pre=n.slice(0,n.length-t.length);return x!==b&&x.slice(0,3)===a&&t.length>=4&&pre.length>=3&&n.endsWith(t.toLowerCase())&&!/(ver|mit|aus|ein|gem|miss|ent|ab|an|um|auf|be|vor)$/i.test(pre)});
 if(c)return`Từ ghép lấy mạo từ của từ đứng cuối: ${c} nên ${b}.`;
 if(end&&end[1]===a)return`Danh từ đuôi -${end[0]} thường đi với ${a}.`;
 if(end&&end[0]==='e'&&!n.endsWith('ee'))return`Danh từ đuôi -e thường là die, nhưng từ này là ngoại lệ: ${b}.`;
 return`Từ này không có dấu hiệu ở đuôi. Hãy học luôn cả cụm ${b}.`}
/* Danh từ hóa từ tính từ dùng được cả der lẫn die nên không đem hỏi */
const oneArt=w=>artCls(w.de)&&!/\(Pl\.\)/.test(w.de)&&!/^der (Erwachsene|Bekannte|Verwandte|Vorgesetzte|Jugendliche|Angestellte|Angehörige|Arbeitslose|Single|Abgeordnete|Selbstständige)\b/.test(w.de);

/* ===== Trang chọn trò ===== */
function games(k){MAP=null;if(GAMES[k])return GAMES[k][6]();const e=openErr().length,s=gsrc(),lv=lvNow(),nl=lvWords().filter(w=>S.w[w.id]).length,ks=Object.keys(GAMES),pick=e>=5?'cao':ks[Math.floor(Date.now()/864e5)%4];
 M.innerHTML=head('Trò chơi','Mỗi trò 2 đến 3 phút, dùng chính từ và câu trong bài học','#hoc','Trang chủ')+`<div class="in">${lvSeg()}
 ${mapCard()}<h2>Trò ngắn</h2><div class="games">${[pick,...ks.filter(x=>x!==pick)].map(k=>{const[t,d,n,i,c,un]=GAMES[k],b=bestOf(k);return`<a class="gm q-${c} ${k===pick?'big':''}" href="#choi-${k}"><span>${ic(P[i])}</span><span class="tx"><strong>${t}</strong><small class="vi">${k==='cao'&&e?`Trong sổ đang có ${e} câu cần sửa`:d}</small><small class="vi">${n}${b?`, kỷ lục ${b} ${un}`:''}</small></span>${k===pick?`<em>${k==='cao'?'Nên chơi':'Hôm nay'}</em>${k==='cao'?fox():igo('wave')}`:''}</a>`}).join('')}</div>
 <h2>Cài đặt</h2><div class="card form"><label>Từ trong trò chơi<select id="gsrc"><option value="hoc">Từ bạn đã học${nl?` (${nl} từ)`:''}</option><option value="lv">Cả trình độ ${lv}</option>${unitsOf(lv).map(u=>`<option value="${u.id}">Bài ${no(u)}: ${esc(u.vi)}</option>`).join('')}</select></label>
 <label class="tog"><input type="checkbox" id="gfree" ${conf('gfree')?'checked':''}>Chơi không tính giờ</label></div>
 <p class="sm" style="margin-top:12px">Khi chưa đủ từ đã học, trò chơi lấy thêm từ bài đang học. Câu sai được lưu vào Sổ lỗi sai để ôn lại.</p></div>`;
 bindLv();$('#gsrc').value=s;$('#gsrc').onchange=e=>conf('gsrc',e.target.value);$('#gfree').onchange=e=>conf('gfree',e.target.checked?1:0)}

const hearts=(n,all)=>`<span class="hp" role="img" aria-label="Còn ${n} trên ${all} tim">${[...Array(all)].map((_,i)=>ic(P.heart,i<n?'f':'no')).join('')}</span>`;
const gtop=(t,hud)=>`<a class="back" href="${gback()}">${I.back}${t}</a><div class="hud">${hud}</div>`;
/* Kết quả: miss là mảng HTML của các mục cần xem lại */
function gend(k,n,{title,of,lose,miss=[],note='',err=0}={}){clearInterval(clk);if(MAP)return mapEnd(k,n,{of,lose,miss,err});document.body.classList.remove('focus');const[t,,,,,un]=GAMES[k],old=bestOf(k)||0,rec=n>old&&!lose&&!(TIMED[k]&&conf('gfree'));if(rec)conf('ky.'+k+'.'+lvNow(),n);store.save();
 M.innerHTML=`<div class="top gres"><div class="in"><a class="back" href="#choi">${I.back}Trò chơi</a><div class="hgo"><div><h1>${title||(rec?'Kỷ lục mới':'Xong rồi')}</h1><p class="score">${n}${of?'<small>/'+of+'</small>':''}</p><p>${un}${!rec&&old?`, kỷ lục của bạn là ${old}`:''}</p></div>${k==='cao'?fox(!lose):igo(lose?'read':'grad')}</div></div></div>
 <div class="in"><div class="stk"><button class="btn y" id="again" type="button">Chơi lại</button><a class="btn o" href="#choi">Chọn trò khác</a></div>${note?`<p class="note">${note}</p>`:''}${miss.length?`<h2>Xem lại ${miss.length} mục</h2><div class="card">${miss.join('')}</div>`:''}</div>`;
 M.scrollTop=0;$('#again').onclick=()=>{GAMES[k][6]();M.scrollTop=0}}
const TIMED={ghep:90,dat:60},FREE=20;
/* Đồng hồ: tự dừng khi app bị ẩn hoặc khi đang xem giải thích */
function gclock(k,fin){clearInterval(clk);const G={left:TIMED[k],free:!!conf('gfree'),stop:false,done:0,goal:MAP?GOAL:conf('gfree')?FREE:0};let t0=Date.now();const el=$('#gt'),box=$('#gz');
 G.paint=()=>{const f=G.free?G.done/G.goal:G.left/TIMED[k];$('i',el).style.width=100*Math.max(0,f)+'%';el.classList.toggle('low',!G.free&&G.left<=10);$('#gs').textContent=G.free?'Không tính giờ':Math.ceil(G.left)+' giây'};
 G.add=()=>{G.done++;G.paint();$('#gn').textContent=G.goal?G.done+'/'+G.goal:G.done;if(G.goal&&G.done>=G.goal){G.stop=true;clearInterval(clk);setTimeout(()=>box.isConnected&&fin(),450)}};
 clk=setInterval(()=>{if(!box.isConnected)return clearInterval(clk);const n=Date.now(),d=Math.min(400,n-t0);t0=n;if(G.free||G.stop||document.hidden)return;G.left-=d/1e3;G.paint();if(G.left<=0){clearInterval(clk);G.stop=true;fin()}},200);G.paint();if(G.goal)$('#gn').textContent='0/'+G.goal;return G}
const timeHud=un=>`<div class="bar" id="gt"><i></i></div><span id="gs"></span><b id="gn" aria-label="0 ${un}">0</b>`;
const missRow=(w,tip)=>wRow(w).replace(/<\/div>$/,`<div class="ex"><p class="de" lang="de">${esc(w.ex)}</p><p class="vi" style="margin:0">${esc(w.ev)}</p>${tip?`<p style="margin:6px 0 0">${esc(tip)}</p>`:''}</div></div>`);

/* ===== 1. Ghép cặp ===== */
function pairs(){document.body.classList.add('focus');const all=lvWords();let Q=gwords(24),n=0,run=0,bad=0,sel=null;const miss=new Map(),L=Array(5).fill(null),R=Array(5).fill(null);
 M.innerHTML=`<div class="in" id="gz">${gtop('Ghép cặp',timeHud('cặp'))}<p class="vi">Chạm một từ tiếng Đức rồi chạm nghĩa của từ đó.</p><div class="pairs"><div id="pl"></div><div id="pr"></div></div><p class="combo" id="gc" aria-live="polite"></p></div>`;
 const G=gclock('ghep',()=>gend('ghep',n,{err:bad,lose:MAP&&n<GOAL,miss:[...miss.values()].map(w=>missRow(w))})),box=$('#gz');
 const next=()=>{const on=L.filter(Boolean),fit=w=>!on.includes(w)&&!on.some(x=>near(x,w)||bare(x.de)===bare(w.de));let i=Q.findIndex(fit);if(i<0){Q=[...Q,...gwords(24)];i=Q.findIndex(fit)}if(i<0){Q=rnd(all);i=Q.findIndex(fit)}return Q.splice(i,1)[0]};
 const btn=(w,side,i)=>w?`<button type="button" class="pt" data-s="${side}" data-i="${i}" ${side==='l'?'lang="de"':''}>${esc(side==='l'?bare(w.de):w.vi)}</button>`:'<span class="pt gone"></span>';
 const paint=()=>{$('#pl').innerHTML=L.map((w,i)=>btn(w,'l',i)).join('');$('#pr').innerHTML=R.map((w,i)=>btn(w,'r',i)).join('');$$('.pt[data-s]',box).forEach(b=>b.onclick=()=>tap(b))};
 const fill=()=>{const a=[];L.forEach((w,i)=>{if(!w)a.push(L[i]=next())});const m=rnd(a);R.forEach((w,i)=>{if(!w)R[i]=m.pop()});sel=null;paint()};
 const tap=b=>{if(G.stop||b.classList.contains('hit'))return;if(sel===b){b.classList.remove('sel');sel=null;return}
  if(!sel||sel.dataset.s===b.dataset.s){sel?.classList.remove('sel');sel=b;b.classList.add('sel');return}
  const l=sel.dataset.s==='l'?sel:b,r=l===sel?b:sel,w=L[l.dataset.i],v=R[r.dataset.i];sel.classList.remove('sel');sel=null;tick();
  if(w===v){n++;run++;gsrs(w.id,true);[l,r].forEach(x=>{x.classList.add('hit');x.disabled=true});L[l.dataset.i]=R[r.dataset.i]=null;$('#gn').setAttribute('aria-label',n+' cặp');$('#gc').textContent=run>2?run+' cặp liền':'';snd.play([{key:bare(w.de)}]);G.add();
   if(!G.stop&&L.filter(Boolean).length<=2)setTimeout(()=>box.isConnected&&!G.stop&&fill(),380)}
  else{run=0;bad++;$('#gc').textContent='';if(!miss.has(w.id))logErr(vItem(w,'v1',all),v.vi);miss.set(w.id,w);[l,r].forEach(x=>{x.classList.add('no');setTimeout(()=>x.classList.remove('no'),420)})}
  store.save()};
 fill()}

/* ===== 2. Der, die hay das ===== */
function arts(){document.body.classList.add('focus');let Q=[],n=0,run=0,bad=0,w;const miss=new Map(),again=[];
 M.innerHTML=`<div class="in" id="gz">${gtop('Der, die hay das',timeHud('từ'))}<div class="noun" id="gw"></div><div class="arts">${['der','die','das'].map(a=>`<button type="button" class="ab b-${a}" data-a="${a}" lang="de">${a}</button>`).join('')}</div><div id="ge"></div><p class="combo" id="gc" aria-live="polite"></p></div>`;
 const G=gclock('dat',()=>gend('dat',n,{err:bad,lose:MAP&&n<GOAL,miss:[...miss.values()].map(w=>missRow(w,artTip(w)))})),box=$('#gz');let lock=false,k=0;
 /* Từ vừa sai quay lại sau vài lượt */
 const show=()=>{k++;const i=again.findIndex(x=>k-x[1]>=4);if(i>=0)w=again.splice(i,1)[0][0];else{if(!Q.length)Q=gwords(24,oneArt);w=Q.shift()}lock=false;$('#ge').innerHTML='';$('#gw').className='noun';$('#gw').innerHTML=`<p lang="de"><span class="ar">…</span> ${esc(bare(w.de).slice(4))}</p><p class="vi">${esc(w.vi)}</p>`;$$('.ab',box).forEach(b=>{b.disabled=false;b.classList.remove('no','yes')})};
 $$('.ab',box).forEach(b=>b.onclick=()=>{if(lock||G.stop)return;lock=true;const a=w.de.slice(0,3),ok=b.dataset.a===a;tick();$('.ar',box).textContent=a;$('.ar',box).classList.add(a);$$('.ab',box).forEach(x=>{x.disabled=true;x.classList.toggle('yes',x.dataset.a===a)});
  if(ok){n++;run++;$('#gn').setAttribute('aria-label',n+' từ');$('#gc').textContent=run>2?run+' từ liền':'';$('#gw').classList.add('ok');G.add();setTimeout(()=>box.isConnected&&!G.stop&&show(),420)}
  else{run=0;bad++;$('#gc').textContent='';b.classList.add('no');G.stop=true;if(!miss.has(w.id))logErr({...vItem(w,'v3',[]),w:artTip(w)},b.dataset.a);miss.set(w.id,w);again.push([w,k]);snd.play([{key:bare(w.de)}]);
   $('#ge').innerHTML=`<div class="fb" role="status"><h3>${esc(bare(w.de))}</h3><p style="margin:0">${esc(artTip(w))}</p></div><button class="btn" id="go" type="button" style="margin-top:12px">Tiếp tục</button>`;$('#go').onclick=()=>{G.stop=false;show()};$('#go').scrollIntoView({block:'nearest'})}
  store.save()});
 show()}

/* ===== 3. Qua suối ===== */
function bridge(){document.body.classList.add('focus');const L=unitsOf(lvNow()),s=gsrc(),o=u=>u.g.flatMap(g=>g.q.filter(q=>q.t==='o')),HP=5;
 const near1=u=>{const i=L.indexOf(u);return[...L.slice(0,i+1).reverse(),...L.slice(i+1)]};
 let Q;if(s==='lv')Q=rnd(L.flatMap(o));else if(U(+s))Q=near1(U(+s)).flatMap(u=>rnd(o(u)));else{const d=L.filter(u=>u===nowUnit()||u.w.some(w=>S.w[w.id]));Q=[...rnd(d.flatMap(o)),...near1(nowUnit()).filter(u=>!d.includes(u)).flatMap(o)]}
 Q=MAP?rnd(o(MAP.u)):Q.slice(0,5);let i=0,hp=HP,n=0;const miss=[];
 const show=()=>{const it=Q[i],T=words(it.a[0]),A=it.a.map(a=>words(a).map(x=>x.toLowerCase()));let got=[],bad=[];
  M.innerHTML=`<div class="in" id="gz">${gtop('Qua suối',`<span class="sm">Câu ${i+1}/${Q.length}</span>${hearts(hp,HP)}`)}<p class="ask">${esc(it.vi)}</p><div class="river" id="rv"></div><p class="vi" id="gm" role="status">Chạm từ đứng đầu câu.</p><div class="tiles" id="src">${rnd(T).map(w=>`<button type="button" class="tile" lang="de">${esc(w)}</button>`).join('')}</div><div id="ge"></div></div>`;
  const paint=()=>{$('#rv').innerHTML=`<span class="bank">${got.length?'':igo('wave')}</span>`+T.map((_,k)=>`<span class="sto ${k<got.length?'on':''}" lang="de">${k<got.length?esc(got[k]):''}${k===got.length-1?igo(got.length===T.length?'grad':'wave'):''}</span>`).join('')};paint();
  const over=()=>{const dead=hp<=0;$('#src').remove();$('#gm').remove();if(!bad.length&&!dead)n++;else{logErr(it,[...got,...(dead?[bad[bad.length-1]]:[])].join(' '));miss.push(`<div class="rev">${pair(it.a[0],it.vi)}<p style="margin:0">Bạn chọn nhầm: ${bad.map(esc).join(', ')}. ${esc(it.w)}</p></div>`)}
   tick();store.save();snd.play([{key:it.a[0]}]);
   $('#ge').innerHTML=`<div class="fb ${dead?'':'ok'}" role="status"><h3>${dead?'Hết tim':'Qua được rồi'}</h3>${pair(it.a[0],it.vi)}<p style="margin:0">${esc(it.w)}</p></div><button class="btn" id="go" type="button" style="margin-top:12px">${dead||i+1>=Q.length?'Xem kết quả':'Câu tiếp theo'}</button>`;
   $('#go').onclick=()=>{i++;if(dead||i>=Q.length)return gend('cau',n,{err:HP-hp,of:Q.length,lose:dead,title:dead?'Nhím rơi xuống suối':n===Q.length?'Qua suối trọn vẹn':'Đã qua suối',miss});show();M.scrollTop=0};$('#go').scrollIntoView({block:'nearest'})};
  $$('.tile').forEach(b=>b.onclick=()=>{const w=b.textContent,p=[...got,w].map(x=>x.toLowerCase());
   if(A.some(a=>p.every((x,k)=>a[k]===x))){got.push(w);b.remove();paint();$('#gm').textContent=got.length===1?'Đúng rồi. Từ nào đứng tiếp theo?':'';if(got.length===T.length)over();return}
   hp--;bad.push(w);$('.hp').outerHTML=hearts(hp,HP);b.classList.remove('no');void b.offsetWidth;b.classList.add('no');$('#gm').innerHTML=`<b>${esc(w)}</b> chưa đứng ở vị trí ${got.length+1}. Bạn mất một tim.`;if(hp<=0)over()})};
 show()}

/* ===== 4. Tai thính ===== nghe từ, chọn giữa các từ nghe gần giống, ba lượt cuối viết lại */
const ENDW=w=>'Ví dụ: „'+w.ex+'“ ('+w.ev+')';
function earItem(w,k,all){const b=bare(w.de);if(k==='d')return{t:'d',a:[b],vi:w.vi,q:'',w:ENDW(w),wid:w.id};
 const seen=new Set([plain(b)]),n=b.replace(/^(der|die|das) /,'').toLowerCase(),D=[];
 for(const x of all.map(x=>[lev(plain(bare(x.de).replace(/^(der|die|das) /,'')),plain(n))/Math.max(n.length,5)+(!artCls(x.de)===!artCls(w.de)?0:.6)+Math.random()*.12,x]).sort((p,q)=>p[0]-q[0])){const y=plain(bare(x[1].de));if(!seen.has(y)&&!near(x[1],w)){seen.add(y);D.push(x[1]);if(D.length===3)break}}
 return{t:'n',q:b,o:[b,...D.map(x=>bare(x.de))],vi:w.vi,ov:[w.vi,...D.map(x=>x.vi)],w:ENDW(w),wid:w.id}}
function ears(){const all=lvWords(),W=gwords(10,w=>bare(w.de).length<24).slice(0,10),HP=4;const lost=res=>res.filter(x=>!x.r.ok).length;
 quiz(M,W.map((w,i)=>earItem(w,i<7?'n':'d',all)),{title:'Tai thính',back:gback(),game:{hud:(res,i)=>`<span class="sm">Lượt ${Math.min(i+1,10)}/10</span>${hearts(HP-lost(res),HP)}`,over:res=>lost(res)>=HP,
  end:res=>{const n=res.length-lost(res),dead=lost(res)>=HP;gend('nghe',n,{err:lost(res),of:10,lose:dead,title:dead?'Hết tim':n===10?'Tai rất thính':'',miss:res.filter(x=>!x.r.ok).map(x=>missRow(byId(x.it.wid)))})}}})}

/* ===== 5. Đấu với Cáo ===== câu sai quay lại cuối hàng, thắng khi đúng đủ 10 câu */
function boss(){const HP=5,N=10,E=MAP?rnd(MAP.u.g.flatMap(g=>g.q).filter(q=>q.t!=='o')).slice(0,4):openErr().slice(0,7).map(x=>x.it),used=new Set(E.map(x=>x.wid)),W=gwords(16).filter(w=>!used.has(w.id)).slice(0,N-E.length);
 const items=[...rnd(E),...W.map(w=>vItem(w,(S.w[w.id]?.b||0)<1?'v1':rnd(['v2','v3','h'])[0],lvWords()))];
 const ok=r=>r.filter(x=>x.r.ok).length,hp=r=>HP-(r.length-ok(r));
 quiz(M,items,{title:'Đấu với Cáo',back:gback(),fixing:true,game:{retry:true,hud:res=>`<div class="duel">${hearts(hp(res),HP)}<div class="bar foe" role="img" aria-label="Cáo còn ${N-ok(res)} trên ${N}"><i style="width:${100*(N-ok(res))/N}%"></i></div><span class="${res.length?res[res.length-1].r.ok?'ouch':'grr':''}">${fox()}</span></div>`,over:res=>hp(res)<=0||ok(res)>=N,
  end:res=>{const win=ok(res)>=N;gend('cao',Math.max(0,hp(res)),{err:HP-hp(res),of:HP,lose:!win,title:win?'Bạn đã thắng Cáo':'Cáo thắng lượt này',note:win?'Câu bạn từng sai cần đúng hai lần mới ra khỏi sổ. Hôm sau hãy đấu lại.':'Đọc lại phần giải thích bên dưới rồi đấu lại. Các câu này vẫn nằm trong Sổ lỗi sai.',miss:[...new Map(res.filter(x=>!x.r.ok).map(x=>[x.it,x])).values()].map(x=>`<div class="rev">${feedback(x.it,x.r)}</div>`)})}}})}

/* ===== Bản đồ phiêu lưu ===== mỗi bài học là một chặng 5 màn, màn cuối là trùm Cáo. Sao lưu ở S.cf['bd.<bài>.<trò>'] */
const MK=Object.keys(GAMES),star=(u,k)=>conf(`bd.${u.id}.${k}`)||0,stars=u=>MK.reduce((a,k)=>a+star(u,k),0),cleared=u=>star(u,'cao')>0;
/* Sao theo số lần sai: [tối đa cho 3 sao, tối đa cho 2 sao] */
const LIM={ghep:[1,4],dat:[1,4],cau:[0,2],nghe:[0,1],cao:[1,3]};
/* Mở chặng: thắng trùm chặng trước, hoặc đã học tới bài đó. Màn trong chặng mở lần lượt */
const openU=u=>{const L=unitsOf(u.lv),i=L.indexOf(u);return i===0||i<=L.indexOf(nowUnit(u.lv))||cleared(L[i-1])};
const openM=(u,k)=>openU(u)&&MK.slice(0,MK.indexOf(k)).every(x=>star(u,x)>0);
const mapNow=(l=lvNow())=>{const L=unitsOf(l),u=L.find(u=>openU(u)&&!cleared(u));return u?{u,k:MK.find(k=>!star(u,k))}:null};
const sts=n=>`<span class="sts" role="img" aria-label="${n} trên 3 sao">${[0,1,2].map(i=>ic(P.star,i<n?'f':'no')).join('')}</span>`;
function mapCard(){const lv=lvNow(),L=unitsOf(lv),m=mapNow();return`<a class="card play" href="#bando" style="margin-top:14px">${fox(!m)}<span><strong>Bản đồ phiêu lưu ${lv}</strong><span class="vi">${m?`Đang ở chặng ${no(m.u)}, ${esc(m.u.vi)}`:'Bạn đã đi hết bản đồ này'}, đã thắng ${L.filter(cleared).length}/${L.length} trùm</span></span>${ic(P.next)}</a>`}
/* Cảnh nền thay nhau theo chặng: rừng, núi, hồ, phố */
const SCENE=['<path d="M8 80 22 40l14 40zM40 80l12-32 12 32zM292 80l16-44 16 44zM328 80l10-28 10 28zM180 80l9-24 9 24z"/>','<path d="M0 80 50 22l34 40 24-24 42 42zM220 80l46-52 30 32 20-18 44 38z"/>','<path d="M0 58q22-12 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0v22H0z"/><path d="M250 50h40l-8 10h-24zM268 20v28h16z"/>','<path d="M0 80V50h22V36l12-12 12 12v44zM56 80V54h26v26zM250 80V40h24v40zM280 80V52l14-14 14 14v28zM316 80V30h20v50z"/>'];
function advMap(id,k){const u=U(+id);MAP=null;if(u){conf('lv')!==u.lv&&conf('lv',u.lv);if(GAMES[k]&&openM(u,k)){MAP={u,k};return GAMES[k][6]()}}
 const lv=lvNow(),L=unitsOf(lv),m=mapNow(),X=[10,30,50,70,89],Y=[66,34,62,32,58];
 M.innerHTML=head('Bản đồ phiêu lưu',`${lv}, ${L.reduce((a,u)=>a+stars(u),0)}/${L.length*15} sao, đã thắng ${L.filter(cleared).length}/${L.length} trùm`,'#choi','Trò chơi')+`<div class="in">${lvSeg()}<p class="vi" style="margin-top:14px">Mỗi bài học là một chặng năm màn. Thắng Cáo ở màn cuối thì chặng sau mở ra.</p><div class="map">${L.map((u,i)=>{const op=openU(u),rev=i%2,x=j=>rev?100-X[j]:X[j];
  return`<section class="land s${i%4} ${op?'':'shut'}" id="land-${u.id}"><header><a href="#bai-${u.id}"><strong lang="de">${esc(u.de)}</strong><span class="vi">Chặng ${no(u)}: ${esc(u.vi)}</span></a><span class="cnt">${op?`${stars(u)}/15 ${ic(P.star,'f')}`:'Chưa mở'}</span></header>${op?`<div class="way2"><svg class="sc" viewBox="0 0 360 80" preserveAspectRatio="none" aria-hidden="true">${SCENE[i%4]}</svg><svg class="tr" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${x(0)} ${Y[0]}${[1,2,3,4].map(j=>{const c=(x(j-1)+x(j))/2;return`C${c} ${Y[j-1]} ${c} ${Y[j]} ${x(j)} ${Y[j]}`}).join('')}"/></svg>${MK.map((k,j)=>{const s=star(u,k),o=openM(u,k),now=m&&m.u===u&&m.k===k,t=GAMES[k][0];return`<${o?`a href="#bando-${u.id}-${k}"`:'span role="img"'} class="nd ${s?'won':''} ${now?'now':''} ${k==='cao'?'boss':''} ${o?'':'shut'}" style="left:${x(j)}%;top:${Y[j]}%" aria-label="${t}, ${s?s+' sao':o?'chưa thắng':'chưa mở'}">${now?igo('wave'):''}<i>${k==='cao'?fox(s>0):ic(P[GAMES[k][3]])}</i>${s?sts(s):''}</${o?'a':'span'}>`}).join('')}</div>`:`<p class="vi">Thắng Cáo ở chặng ${no(L[i-1])} hoặc học tới bài này để mở.</p>`}</section>`}).join('')}</div></div>`;
 bindLv();const at=u||m?.u;if(at)setTimeout(()=>{const e=$('#land-'+at.id);if(e&&at!==L[0])M.scrollTop=e.offsetTop-M.offsetTop-12})}
function mapEnd(k,n,{of,lose,miss,err}){document.body.classList.remove('focus');const u=MAP.u,s=lose?0:err<=LIM[k][0]?3:err<=LIM[k][1]?2:1,old=star(u,k),L=unitsOf(u.lv);if(s>old)conf(`bd.${u.id}.${k}`,s);store.save();
 const nx=MK[MK.indexOf(k)+1],nu=L[L.indexOf(u)+1],boss=k==='cao',go=s?(nx?[u,nx]:nu?[nu,MK.find(x=>!star(nu,x))||MK[0]]:null):null;
 M.innerHTML=`<div class="top gres"><div class="in"><a class="back" href="#bando-${u.id}">${I.back}Bản đồ</a><div class="hgo"><div><h1>${lose?(boss?'Cáo thắng lượt này':'Chưa qua màn'):boss?'Bạn đã thắng Cáo':'Qua màn'}</h1>${sts(s)}<p>${lose?(TIMED[k]?`Bạn được ${n}/${GOAL} trước khi hết giờ.`:'Bạn đã hết tim.'):err?`Sai ${err} lần. ${s<3?`Sai nhiều nhất ${LIM[k][0]} lần thì được 3 sao.`:''}`:'Không sai lần nào.'}</p></div>${boss?fox(!lose):igo(lose?'read':'grad')}</div></div></div>
 <div class="in">${boss&&s&&!old?`<p class="note" style="margin-top:0">${nu?`Chặng ${no(nu)}, ${esc(nu.vi)}, đã mở.`:`Đây là chặng cuối của ${u.lv}.`}</p>`:''}<div class="stk">${go?`<a class="btn y" href="#bando-${go[0].id}-${go[1]}">${nx?'Màn tiếp theo':'Sang chặng '+no(nu)}: ${GAMES[go[1]][0]}</a>`:''}<button class="btn ${go?'o':'y'}" id="again" type="button">Chơi lại màn này</button><a class="btn o" href="${lose?'#bai-'+u.id:'#bando-'+u.id}">${lose?'Học lại bài '+no(u):'Về bản đồ'}</a></div>${miss.length?`<h2>Xem lại ${miss.length} mục</h2><div class="card">${miss.join('')}</div>`:''}</div>`;
 M.scrollTop=0;$('#again').onclick=()=>{MAP={u,k};GAMES[k][6]();M.scrollTop=0}}
