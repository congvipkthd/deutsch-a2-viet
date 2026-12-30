// quiz.js: dựng và chấm từng câu hỏi
const I={say:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
 back:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
 mic:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4"/></svg>'};
/* Nút loa: data-k là khóa âm thanh, data-x là chữ đọc thay khi thiếu tệp */
const sayBtn=(key,text)=>`<button class="say" type="button" data-k="${esc(key)}" data-x="${esc(text||key)}" aria-label="Nghe: ${esc(text||key)}">${I.say}</button>`;
const pair=(de,vi,key)=>`<div class="pair"><p class="de" lang="de">${esc(de)}</p>${sayBtn(key||de,de)}<p class="vi">${esc(vi)}</p></div>`;
const dv=(de,vi)=>`<p class="de" lang="de">${esc(de)}</p><p class="vi">${esc(vi)}</p>`;
const artCls=d=>/^(der|die|das) /.test(d)?d.slice(0,3):'';
const UML='<div class="uml" aria-label="Chữ cái tiếng Đức">'+['ä','ö','ü','ß'].map(c=>`<button type="button" data-u="${c}">${c}</button>`).join('')+'</div>';
const KIND={c:'Chọn đáp án đúng',g:'Điền vào chỗ trống',o:'Xếp thành câu tiếng Đức',f:'Câu này có lỗi. Hãy sửa lại',t:'Đúng hay sai?',d:'Nghe và viết lại câu',v1:'Từ này nghĩa là gì?',v2:'Viết bằng tiếng Đức, kèm mạo từ nếu là danh từ',v3:'Chọn mạo từ đúng',h:'Nghe và chọn nghĩa đúng',n:'Nghe và chọn từ bạn nghe được'};
const FIELD='lang="de" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"';

/* Từ vựng -> câu hỏi */
/* Hai từ gần nghĩa không được cùng làm đáp án nhiễu; khi viết, từ khác mang trọn nghĩa đang hỏi cũng được tính đúng */
const senses=v=>v.split(/[,;]/).map(s=>s.replace(/\(.*?\)/g,'').trim()).filter(Boolean);
const near=(a,b)=>senses(a.vi).some(s=>senses(b.vi).includes(s));
const vItem=(w,kind,pool)=>{const b=bare(w.de);
 if(kind==='v3'&&!artCls(w.de))kind='v1';
 if(kind==='v1'||kind==='h'){const src=kind==='h'?[w.ev,...rnd(pool.filter(x=>x!==w&&x.ev!==w.ev)).slice(0,2).map(x=>x.ev)]:[w.vi,...rnd(pool.filter(x=>x!==w&&!near(x,w)&&!artCls(x.de)===!artCls(w.de))).slice(0,2).map(x=>x.vi)];
  return{t:kind,q:kind==='h'?w.ex:b,o:src,vi:kind==='h'?w.ev:w.vi,w:'„'+w.ex+'“ nghĩa là: '+w.ev,wid:w.id}}
 if(kind==='v3')return{t:'v3',q:b.slice(4),o:[w.de.slice(0,3),...['der','die','das'].filter(a=>a!==w.de.slice(0,3))],vi:w.vi,w:'Học luôn cả cụm: '+w.de+'. Mạo từ phải nhớ cùng với từ.',wid:w.id};
 const a=[b];if(/\(Pl\.\)/.test(w.de))a.push(b.slice(4));
 for(const x of pool)if(x!==w&&senses(w.vi).every(s=>senses(x.vi).includes(s))&&!artCls(x.de)===!artCls(w.de))a.push(bare(x.de));
 return{t:'v2',vi:w.vi,a,q:'',w:'Ví dụ: „'+w.ex+'“ ('+w.ev+')',wid:w.id}};
const dItem=w=>({t:'d',a:[w.ex],vi:w.ev,q:'',w:'Nghe lại câu, chú ý đuôi từ và chữ hoa của danh từ.'});

/* Phiếu phản hồi: đúng/sai, đáp án + bản dịch, vì sao sai, cách sửa */
function feedback(it,r){const ans=it.t==='t'?(it.a==='R'?'Đúng (Richtig)':'Sai (Falsch)'):null;
 const de=it.t==='t'?it.q:it.t==='v2'?it.a[0]:it.t==='v3'?it.o[0]+' '+it.q:it.t==='v1'||it.t==='h'?it.q:it.ov?it.o[0]:full(it);
 const vi=it.t==='t'?it.vi:it.ov?it.ov[0]:it.vi;
 return`<div class="fb ${r.ok?'ok':''}" role="status"><h3>${r.ok?'Đúng rồi':'Chưa đúng'}</h3><dl>
 ${!r.ok&&r.given?`<div><dt>Bạn trả lời</dt><dd>${esc(r.given)}</dd></div>`:''}
 ${!r.ok&&r.html?`<div><dt>Sửa lại</dt><dd class="de" lang="de">${r.html}</dd></div>`:''}
 <div><dt>${ans?'Đáp án: '+ans:'Đáp án đúng'}</dt><dd>${pair(de,vi,de)}</dd></div>
 ${r.notes?.length?`<div><dt>${r.ok?'Lưu ý':'Lỗi của bạn'}</dt><dd><ul>${r.notes.map(n=>'<li>'+n+'</li>').join('')}</ul></dd></div>`:''}
 <div><dt>${r.ok?'Ghi nhớ':'Vì sao và cách sửa'}</dt><dd>${esc(it.w)}</dd></div></dl></div>`}

/* Chấm một câu với câu trả lời thô */
function grade(it,v){if(it.t==='t')return{ok:v===it.a,given:v==='R'?'Đúng':v==='F'?'Sai':''};
 if(it.o){const ok=v===it.o[0];return{ok,given:v||'',notes:ok?[]:v?undefined:['Bạn chưa trả lời câu này.']}}
 const r=check(v,it.a);r.given=v||'';
 if(it.t==='v2'&&!r.ok&&artCls(it.a[0])&&same(v||'',it.a[0].slice(4)))r.notes=['Đúng từ nhưng <b>thiếu mạo từ</b>. Danh từ này là '+esc(it.a[0])+'.'];
 return r}

/* Chạy một bộ câu hỏi. mode 'learn': phản hồi ngay. mode 'test': phản hồi ở cuối. */
function quiz(box,items,{mode='learn',title,back,pack,onDone,fixing,game}={}){
 let i=0,val=null,res=[];document.body.classList.add('focus');
 const bar=()=>`<div class="in"><a class="back" href="${back}">${I.back}${esc(title)}</a>${game?`<div class="hud">${game.hud(res,i)}</div>`:`<div class="qh"><div class="bar"><i style="width:${100*i/items.length}%"></i></div><span class="sm">${i+1}/${items.length}</span></div>`}`;
 const show=()=>{const it=quiz.cur=items[i];val=null;let h='';const opts=it.o&&rnd(it.o.map((o,k)=>[o,it.ov?.[k]]));
  if(it.t==='c')h=`<p class="ask" lang="de">${esc(it.q)}</p>${mode==='test'&&!it.ov?'':`<p class="vi">${esc(it.vi)}</p>`}`;
  if(it.t==='g')h=`<p class="ask" lang="de">${esc(it.q).replace(/___( ___)?/,'<u>&nbsp;…&nbsp;</u>')}</p><p class="vi">${esc(it.vi)}</p><input type="text" id="ans" aria-label="Câu trả lời" ${FIELD}>${UML}`;
  if(it.t==='f')h=`<p class="ask" lang="de">${esc(it.q)}</p><p class="vi">Ý muốn nói: ${esc(it.vi)}</p><textarea id="ans" aria-label="Câu đã sửa" ${FIELD}>${esc(it.q)}</textarea>${UML}`;
  if(it.t==='o')h=`<p class="ask">${esc(it.vi)}</p><div class="tiles t" id="tg" aria-label="Câu của bạn"></div><div class="tiles" id="src">${rnd(words(it.a[0])).map(w=>`<button type="button" class="tile" lang="de">${esc(w)}</button>`).join('')}</div>`;
  if(it.t==='t')h=`<p class="ask" lang="de">${esc(it.q)}</p><p class="vi">${esc(it.vi)}</p><div class="opts"><button class="opt" data-v="R"><span lang="de">Richtig</span><span class="vi">Đúng</span></button><button class="opt" data-v="F"><span lang="de">Falsch</span><span class="vi">Sai</span></button></div>`;
  if(it.t==='d')h=`<div class="bigplay"><button class="btn y" type="button" data-k="${esc(it.a[0])}">${I.say.replace('<svg','<svg class="ic"')} Nghe</button><button class="btn o" type="button" data-k="${esc(it.a[0])}" data-r=".75">Nghe chậm</button></div>${mode==='learn'?`<p class="vi">${esc(it.vi)}</p>`:''}<textarea id="ans" aria-label="Viết câu bạn nghe được" ${FIELD}></textarea>${UML}`;
  if(it.t==='v1')h=`<div class="pair"><p class="ask ${artCls(it.q)}" lang="de">${esc(it.q)}</p>${sayBtn(it.q)}</div>`;
  if(it.t==='v3')h=`<p class="ask" lang="de">… ${esc(it.q)}</p><p class="vi">${esc(it.vi)}</p>`;
  if(it.t==='v2')h=`<p class="ask">${esc(it.vi)}</p><input type="text" id="ans" aria-label="Từ tiếng Đức" ${FIELD}>${UML}`;
  if(it.t==='h'||it.t==='n')h=`<div class="bigplay"><button class="btn y" type="button" data-k="${esc(it.q)}">${I.say.replace('<svg','<svg class="ic"')} Nghe</button><button class="btn o" type="button" data-k="${esc(it.q)}" data-r=".75">Nghe chậm</button></div>`;
  if(opts)h+=`<div class="opts">${(it.t==='v3'?['der','die','das'].map(x=>[x]):opts).map(([o,v])=>`<button type="button" class="opt" data-v="${esc(o)}"><span ${it.t==='v1'||it.t==='h'?'':'lang="de"'}>${esc(o)}</span>${v&&mode==='learn'?`<span class="vi">${esc(v)}</span>`:''}</button>`).join('')}</div>`;
  box.innerHTML=bar()+`<div class="q"><p class="kind">${it.t==='c'&&it.ov?'Chọn câu trả lời đúng':KIND[it.t]}</p>${h}<div id="fb"></div><div class="stk"><button class="btn" id="go" type="button" disabled>${mode==='test'?(i+1<items.length?'Câu tiếp theo':'Nộp bài'):'Kiểm tra'}</button>${it.o||it.t==='t'?'':'<button class="btn o" id="skip" type="button">Không biết</button>'}</div></div></div>`;
  box.scrollTop=0;const go=$('#go',box);
  $$('.opt',box).forEach(b=>b.onclick=()=>{if(box.dataset.lock)return;$$('.opt',box).forEach(x=>x.classList.toggle('sel',x===b));val=b.dataset.v;go.disabled=false});
  const inp=$('#ans',box);if(inp){inp.oninput=()=>{val=inp.value;go.disabled=!val.trim()||(it.t==='f'&&val.trim()===it.q)};inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(!go.disabled)go.click()}}}
  if(it.t==='o'){const tg=$('#tg',box),src=$('#src',box);const upd=()=>{val=$$('.tile',tg).map(x=>x.textContent).join(' ');go.disabled=$$('.tile',src).length>0};
   $$('.tile',box).forEach(b=>b.onclick=()=>{if(box.dataset.lock)return;(b.parentNode===src?tg:src).append(b);upd()})}
  delete box.dataset.lock;
  if(['h','n','d','v1'].includes(it.t)&&snd.un)snd.play([{key:it.q||it.a[0]}],pack);
  go.onclick=()=>done(val);const sk=$('#skip',box);if(sk)sk.onclick=()=>done('')};
 const done=v=>{const it=items[i],r=grade(it,v);res.push({it,r});tick();snd.stop();
  if(it.wid)(game?gsrs:srs)(it.wid,r.ok);if(!r.ok&&game?.retry)items.push(it);if(r.ok){if(fixing)fixErr(it)}else logErr(it,r.given);store.save();
  if(mode==='test'){i++;return i<items.length?show():end()}
  box.dataset.lock=1;const inp=$('#ans',box);if(inp){inp.readOnly=true;inp.blur()}$('.uml',box)?.remove();
  const right=it.t==='t'?it.a:it.o?.[0];$$('.opt',box).forEach(b=>{if(b.dataset.v===right)b.classList.add('good');else if(b.dataset.v===v)b.classList.add('bad')});
  $('#fb',box).innerHTML=feedback(it,r);$('#skip',box)?.remove();
  const last=i+1>=items.length||game?.over(res);if(game)$('.hud',box).innerHTML=game.hud(res,i);
  const go=$('#go',box);go.disabled=false;go.textContent=last?'Xem kết quả':'Tiếp tục';go.onclick=()=>{i++;delete box.dataset.lock;last?end():show()};
  $('#fb',box).scrollIntoView({block:'nearest'});go.scrollIntoView({block:'end'})};
 const end=()=>{const ok=res.filter(x=>x.r.ok).length,p=Math.round(100*ok/items.length);document.body.classList.remove('focus');if(game)return game.end(res);
  onDone?.(p,res);store.save();const bad=res.filter(x=>!x.r.ok);
  box.innerHTML=`<div class="top"><div class="in"><a class="back" href="${back}">${I.back}${esc(title)}</a><p class="score">${p}%</p><p><strong>${ok}/${items.length} câu đúng.</strong> ${mode==='test'?(p>=80?'Bạn đã đạt bài kiểm tra.':'Cần 80% để đạt. Xem lại lỗi rồi làm lại.'):p>=80?'Bạn đã nắm phần này.':'Xem lại lỗi rồi luyện thêm một lượt.'}</p></div></div>
  <div class="in"><div class="stk"><a class="btn" href="${back}" data-same>Xong</a><button class="btn o" id="again" type="button">Làm lại</button></div>
  ${bad.length?`<h2>Các câu cần sửa</h2><p class="vi">Đã lưu vào Sổ lỗi sai, xem ở Luyện tập rồi Ôn tập.</p>`+bad.map(x=>`<div class="rev"><p class="kind">${KIND[x.it.t]}</p>${x.it.t==='v2'?`<p class="de">${esc(x.it.vi)}</p>`:x.it.t==='o'?`<p class="de">${esc(x.it.vi)}</p>`:x.it.t==='d'?'':dv(x.it.q,x.it.vi)}${feedback(x.it,x.r)}</div>`).join(''):''}</div>`;
  box.scrollTop=0;$('#again',box).onclick=()=>{i=0;res=[];document.body.classList.add('focus');items=rnd(items);show()}};
 if(pack)snd.warm(pack);show()}
