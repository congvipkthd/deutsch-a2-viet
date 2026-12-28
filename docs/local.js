// local.js: bộ sửa lỗi tiếng Đức chạy ngay trên máy, không cần mạng.
// Chỉ bắt những lỗi A2 mà quy tắc nhận ra chắc chắn; không thay được giáo viên.
const LX={};
function localInit(){const N=LX.n={},W=LX.w=new Set(),G=LX.g={};
 const skip=new Set(['leben','essen','morgen','abend','arm','weg','alter','glück','regen','junge','laut','ziel','fest','angebot','kosten','paar','dose','salat','reis','bekannte','erwachsene','verwandte','hilfe','spiel','plan','fach','feier','einladung','wind','rock','kleid','bitte','gericht','schule']);
 for(const u of C.units)for(const w of u.w){const b=bare(w.de),m=b.match(/^(der|die|das) (\S+)$/);G[(m?m[2]:b).toLowerCase()]=w.vi;
  if(m){const pl=/Pl\./.test(w.de),s=m[2],e=(w.de.split(', ')[1]||'').trim();let p='';if(pl)p=s;else if(e==='-')p=s;else if(/^"?-/.test(e)){const um=e[0]==='"',x=e.replace(/^"?-/,'');p=s;if(um)p=/au(?!.*au)/.test(p)&&!/[ou](?=[^aeiouäöü]*(e[lnr]?)?$)/.test(p.replace(/au/g,'_'))?p.replace(/au(?!.*au)/,'äu'):p.replace(/([aou])(?!.*[aou])/,c=>({a:'ä',o:'ö',u:'ü'}[c]));p+=x}else p=e;
   N[s.toLowerCase()]={w:s,g:pl?'pl':m[1],p,low:!skip.has(s.toLowerCase())}}}
 const more={monat:'der',türkei:'die',schweiz:'die',klavier:'das',gitarre:'die',auto:'das',hund:'der',katze:'die',bruder:'der',schwester:'die',vater:'der',mutter:'die',kaffee:'der',tee:'der',bus:'der',zug:'der',film:'der',arzt:'der',kurs:'der',tisch:'der',stuhl:'der',tasche:'die',jacke:'die',arbeit:'die',zeit:'die',hunger:'der',apfel:'der',garten:'der',park:'der',supermarkt:'der',lehrer:'der',lehrerin:'die',restaurant:'das',hotel:'das',kino:'das',bett:'das',fahrrad:'das',wasser:'das',brot:'das',bier:'das',foto:'das',straße:'die',freundin:'die',musik:'die',party:'die',oma:'die',opa:'der',baby:'das',bad:'das',zimmer:'das',bild:'das',problem:'das',schwimmkurs:'der',sommer:'der',winter:'der',café:'das',tür:'die',post:'die',milch:'die',student:'der',studentin:'die',wochenende:'das'};
 for(const k in more)if(!N[k])N[k]={w:k[0].toUpperCase()+k.slice(1),g:more[k],p:'',low:k!=='bad'};
 const add=s=>words(s).forEach(x=>{W.add(x);W.add(x.toLowerCase())});
 for(const u of C.units){u.w.forEach(w=>{add(w.de);add(w.ex)});u.g.forEach(g=>{g.x.forEach(l=>{if(l[0]==='>')add(l.slice(2).split(' | ')[0])});g.q.forEach(q=>{if(q.t!=='g')add(full(q))})});u.l.d.forEach(l=>add(l[1]));u.r.d.forEach(l=>add(l[0]));u.s.rep.forEach(l=>add(l[0]));u.s.q.forEach(q=>{add(q.q);add(q.a)});add(u.wr.s)}
 delete N.alter;delete N.paar;Object.values(N).forEach(n=>{add(n.w);n.p&&add(n.p)});
 /* Chia động từ hiện tại: dạng -> {inf, ngôi} */
 const V=LX.v={},irr={fahren:'fähr',schlafen:'schläf',lesen:'lies',sprechen:'sprich',essen:'iss',sehen:'sieh',nehmen:'nimm',geben:'gib',treffen:'triff',laufen:'läuf',tragen:'träg',waschen:'wäsch',helfen:'hilf',vergessen:'vergiss',gefallen:'gefäll'};
 const put=(f,inf,p)=>{const k=f.toLowerCase();((V[k]??={})[inf]??=new Set()).add(p)};
 const fix={sein:['bin','bist','ist','sind','seid','sind'],haben:['habe','hast','hat','haben','habt','haben'],werden:['werde','wirst','wird','werden','werdet','werden'],können:['kann','kannst','kann','können','könnt','können'],müssen:['muss','musst','muss','müssen','müsst','müssen'],wollen:['will','willst','will','wollen','wollt','wollen'],dürfen:['darf','darfst','darf','dürfen','dürft','dürfen'],sollen:['soll','sollst','soll','sollen','sollt','sollen'],möchten:['möchte','möchtest','möchte','möchten','möchtet','möchten'],wissen:['weiß','weißt','weiß','wissen','wisst','wissen']};
 LX.c={...fix};
 /* quá khứ của sein, haben và động từ khuyết thiếu */
 const past={sein:'war',haben:'hatte',können:'konnte',müssen:'musste',wollen:'wollte',dürfen:'durfte',sollen:'sollte'};LX.past=new Set();
 for(const k in past){const b=past[k];LX.c[k+'°']=b==='war'?['war','warst','war','waren','wart','waren']:[b,b+'st',b,b+'n',b+'t',b+'n'];LX.past.add(k+'°')}LX.modal=new Set(['können','müssen','wollen','dürfen','sollen','möchten','können°','müssen°','wollen°','dürfen°','sollen°']);
 'wohnen arbeiten lernen kommen gehen kaufen machen spielen trinken kochen brauchen suchen finden heißen leben fahren schlafen lesen sprechen essen sehen nehmen geben treffen laufen tragen waschen helfen vergessen gefallen lieben mögen_ besuchen schreiben hören fragen sagen verstehen bekommen bezahlen bestellen reisen schwimmen singen tanzen feiern warten mieten studieren telefonieren rauchen denken glauben hoffen bringen bleiben stehen liegen sitzen stellen legen putzen duschen frühstücken heiraten verdienen verkaufen reparieren schenken zeigen danken antworten schicken benutzen kosten probieren wandern erzählen kennen schmecken gehören gratulieren interessieren freuen ärgern beeilen fühlen'.split(' ').forEach(v=>{if(v.endsWith('_'))return;const s=v.replace(/e?n$/,''),t=/[td]$/.test(s)?'e':'',i=irr[v],sz=/[sßz]$/;
  LX.c[v]=[v==='wandern'?'wandere':/rn$/.test(v)?s+'e':s+'e',i?(sz.test(i)?i+'t':i+'st'):sz.test(s)?s+'t':s+t+'st',i?i+'t':s+t+'t',v,s+t+'t',v]});
 for(const inf in LX.c)LX.c[inf].forEach((f,p)=>put(f,inf,p));
 LX.bad={};for(const v in irr){const s=v.replace(/en$/,''),t=/[td]$/.test(s)?'e':'';for(const[f,p]of[[s+t+'st',1],[s+t+'t',2]])if(LX.c[v]&&LX.c[v][p]!==f)LX.bad[f]=[LX.c[v][p],p]}
 LX.as=new Set('groß klein neu alt jung gut schlecht schön nett teuer billig rot blau grün schwarz weiß braun grau gelb warm kalt heiß kühl frisch lecker süß scharf modern elegant bequem interessant langweilig spannend wichtig freundlich lustig ruhig laut hell gemütlich günstig kurz lang gesund krank stark toll schwer leicht'.split(' '));
 LX.adj={groß:'größer',alt:'älter',jung:'jünger',warm:'wärmer',kalt:'kälter',schön:'schöner',klein:'kleiner',billig:'billiger',teuer:'teurer',schnell:'schneller',gut:'besser',kurz:'kürzer',lang:'länger',interessant:'interessanter',einfach:'einfacher',schwer:'schwerer',wichtig:'wichtiger',bequem:'bequemer',ruhig:'ruhiger',laut:'lauter',gesund:'gesünder',langsam:'langsamer'}}
const SUBJ={ich:0,du:1,er:2,es:2,wir:3,ihr:4,man:2};
const isV=(w,p)=>{const f=LX.v[w?.toLowerCase()];if(!f)return null;for(const i in f)if(p==null||f[i].has(p))return i;return null};
const DEFD={der:'dem',die:'der',das:'dem',pl:'den'},DEFA={der:'den',die:'die',das:'das',pl:'die'};
const EIND={der:'em',die:'er',das:'em',pl:'en'},EINA={der:'en',die:'e',das:'',pl:'e'},EINN={der:'',die:'e',das:'',pl:'e'};
const EIN=/^(?:(ein|kein|mein|dein|sein|ihr|unser|euer|eur)(e|en|em|er|es)?|(dies)(e|en|em|er|es))$/i,DEF=/^(der|die|das|den|dem)$/i;
const TRANS=new Set(['haben','kaufen','brauchen','suchen','sehen','nehmen','essen','trinken','lesen','möchten','finden','besuchen','bestellen','schreiben','treffen','bekommen','mieten','tragen','lieben','verkaufen','reparieren']);
const SEIN=new Set('gegangen gekommen gefahren geflogen aufgestanden geblieben gewesen umgezogen angekommen eingeschlafen gelaufen gereist passiert gewandert geschwommen ausgestiegen eingestiegen umgestiegen gestorben abgefahren zurückgefahren mitgekommen'.split(' '));
const HABEN=new Set('gemacht gegessen getrunken gekauft gearbeitet gelernt gesehen gelesen geschrieben gespielt gekocht besucht eingekauft geschlafen gesprochen telefoniert vergessen verloren gefunden gewohnt gehört geputzt aufgeräumt gefeiert geheiratet bekommen genommen getroffen geholfen'.split(' '));
const TIME=new Set('heute gestern morgen jetzt dann danach zuerst leider manchmal früher abends morgens oft deshalb trotzdem damals später meistens'.split(' '));
const low=w=>w&&w[0].toLowerCase()+w.slice(1),cap=w=>w&&w[0].toUpperCase()+w.slice(1);
/* Đuôi đúng của mạo từ theo giống và cách */
function artFor(a,g,k){const m=a.match(EIN);if(DEF.test(a))return k==='d'?DEFD[g]:k==='a'?DEFA[g]:g==='pl'?'die':g;if(m[3])return'dies'+(k==='d'?EIND:k==='a'?{der:'en',die:'e',das:'es',pl:'e'}:{der:'er',die:'e',das:'es',pl:'e'})[g];let s=m[1].toLowerCase();const e=(k==='d'?EIND:k==='a'?EINA:EINN)[g];if(/^eue?r$/.test(s))s=e?'eur':'euer';return s+e}
function nounAt(t,i){for(let j=i;j<=i+1&&j<t.length;j++){const k=t[j].toLowerCase(),n=LX.n[k];if(n)return{j,g:n.g,n};for(const x in LX.n){const p=LX.n[x].p.toLowerCase();if(p&&p!==x&&(p===k||p+'n'===k))return{j,g:'pl',n:LX.n[x],pw:LX.n[x].p}}if(j===i&&!/(e|en|er|es|em)$/.test(t[j]))return null}return null}
function localSentence(s){const end=(s.match(/[.!?]+$/)||[''])[0],E=[];const raw=s.replace(/[.!?]+$/,'').trim();
 let t=raw.split(/\s+/).filter(Boolean);const cm=t.map(w=>/,$/.test(w));t=t.map(w=>w.replace(/[„“”"(),;:]/g,'')).map(w=>w||'–');
 const L=i=>(t[i]||'').toLowerCase(),say=(why,how)=>E.push({why,how});const mv=(from,to)=>{const f=[...cm],w=t.splice(from,1)[0];t.splice(to,0,w);cm.length=0;cm.push(...f)};/* dấu phẩy giữ nguyên vị trí */
 const clEnd=i=>{let j=i;while(j<t.length-1&&!cm[j])j++;return j};
 /* chính tả: dấu ä ö ü ß */
 t=t.map((w,i)=>{if(w.length<3||LX.w.has(w)||LX.w.has(low(w)))return w;if(!LX.pm){LX.pm={};for(const x of LX.w)if(/[äöüß]/.test(x))LX.pm[plain(x)]=x;}const alt=[plain(w),plain(w.replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u'))].map(k=>LX.pm[k]).find(Boolean);
  if(alt&&!/[äöüß]/.test(w)){const f=/^[A-ZÄÖÜ]/.test(w)?cap(alt):low(alt);if(uml(w)!==f)say(`„${w}“ thiếu dấu, phải viết là „${f}“.`,'Dùng hàng phím ä ö ü ß ngay dưới ô nhập.');return f}return w});
 /* danh từ viết hoa */
 t=t.map((w,i)=>{const n=LX.n[w];if(n&&(n.low||DEF.test(t[i-1]||'')||EIN.test(t[i-1]||''))&&!LX.v[w]){say(`Danh từ „${n.w}“ phải viết hoa.`,'Trong tiếng Đức mọi danh từ đều viết hoa chữ đầu, kể cả giữa câu.');return n.w}return w});
 /* so sánh */
 for(let i=0;i<t.length;i++){if(L(i)==='mehr'&&LX.adj[L(i+1)]){const a=L(i+1);t.splice(i,2,LX.adj[a]);cm.splice(i,1);say(`Không nói „mehr ${a}“, phải nói „${LX.adj[a]}“.`,'So sánh hơn thêm đuôi -er vào tính từ. Tính từ ngắn thường thêm Umlaut.')}
  if(Object.values(LX.adj).includes(L(i))&&L(i+1)==='wie'){t[i+1]='als';say('Sau so sánh hơn dùng „als“, không dùng „wie“.','„wie“ chỉ đi với so … wie (bằng nhau).')}}
 /* chủ ngữ và động từ */
 const sub=/^(weil|dass|wenn|ob|obwohl|als|damit)$/;
 for(let i=0;i<t.length;i++){const p=SUBJ[L(i)];if(p==null||(L(i)==='ihr'&&LX.n[L(i+1)]))continue;let c=i;while(c>0&&!cm[c-1])c--;const inSub=sub.test(L(c))&&(L(c)!=='als'||SUBJ[L(c+1)]!=null)||c>0&&/^(wo|wann|wie|warum|was|wer|woher|wohin|der|die|das|den)$/.test(L(c));if(L(i)==='es'&&i-1>c)continue;
  const chk=j=>{const inf=isV(t[j]);if(inf&&!isV(t[j],p)){const f=LX.c[inf][p];say(`Chia động từ sai: „${t[i]}“ đi với „${f}“, không phải „${t[j]}“.`,`Học thuộc: ich ${LX.c[inf][0]}, du ${LX.c[inf][1]}, er ${LX.c[inf][2]}, wir ${LX.c[inf][3]}.`);t[j]=/^[A-ZÄÖÜ]/.test(t[j])?cap(f):f}};
  const bd=LX.bad[L(i+1)]&&LX.bad[L(i+1)][1]===p?i+1:LX.bad[L(i-1)]&&LX.bad[L(i-1)][1]===p?i-1:-1;if(bd>=0){const f=LX.bad[L(bd)][0];say(`Động từ đổi nguyên âm: „${t[bd]}“ phải là „${f}“.`,'Ở ngôi du và er/sie/es, nhiều động từ mạnh đổi e thành i/ie, a thành ä.');t[bd]=/^[A-Z]/.test(t[bd])?cap(f):f;continue}
  if(!inSub){if(i>c&&isV(t[i-1])&&!SUBJ.hasOwnProperty(L(i-2))&&L(i-2)!=='sie')chk(i-1);else if(i<t.length-1&&!cm[i])chk(i+1)}else if(sub.test(L(c))){const e=clEnd(i);if(e>i&&isV(t[e])&&!LX.c[L(e)]&&!/^(be|ge|ver|er)/.test(L(e)))chk(e)}}
 /* động từ ở vị trí 2 sau trạng từ đầu câu */
 for(let c=0;c<t.length;c++){if(c&&!(cm[c-1]&&/^(deshalb|trotzdem|dann|danach)$/.test(L(c))))continue;
  if(TIME.has(L(c))&&!cm[c]&&(SUBJ[L(c+1)]!=null||L(c+1)==='sie')&&(isV(t[c+2],SUBJ[L(c+1)]))){const v=t[c+2],e=clEnd(c);
   if(isV(t[e])&&e>c+2&&LX.modal.has(isV(t[e])))continue;mv(c+2,c+1);if(/^(Ich|Du|Er|Wir|Es)$/.test(t[c+2]))t[c+2]=low(t[c+2]);say(`Động từ „${v}“ phải đứng ở vị trí số 2, ngay sau „${t[c]}“.`,'Khi câu bắt đầu bằng từ khác chủ ngữ, chủ ngữ ra sau động từ: Heute gehe ich …, deshalb gehe ich …')}}
 /* das thay cho dass */
 for(let i=2;i<t.length-1;i++)if(cm[i-1]&&L(i)==='das'&&SUBJ[L(i+1)]!=null&&isV(t[clEnd(i)])&&t.slice(0,i).some(w=>/^(glauben|denken|hoffen|sagen|wissen|finden)$/.test(isV(w)||''))&&!LX.n[L(i-1)]){t[i]='dass';say('Nghĩa là „rằng“ thì viết „dass“ với hai chữ s.','das: mạo từ hoặc cái đó. dass: rằng, mở câu phụ.')}
 /* denn giữ trật tự câu chính */
 for(let i=0;i<t.length-3;i++)if(L(i)==='denn'&&SUBJ[L(i+1)]!=null&&!isV(t[i+2])){const e=clEnd(i);if(e>i+2&&isV(t[e],SUBJ[L(i+1)])&&!LX.modal.has(isV(t[e]))){mv(e,i+2);say('Sau „denn“ động từ vẫn ở vị trí số 2.','denn: câu thường. weil: động từ xuống cuối.')}}
 /* câu hỏi gián tiếp */
 for(let i=1;i<t.length-2;i++)if(cm[i-1]&&/^(wo|wann|wie|warum|was|woher|wohin)$/.test(L(i))&&isV(t[i+1])&&SUBJ[L(i+2)]!=null&&isV(t[i+1],SUBJ[L(i+2)])&&t.slice(0,i).some(w=>/^(wissen|sagen|fragen|verstehen|zeigen|erzählen)$/.test(isV(w)||''))){const v=t[i+1],e=clEnd(i);mv(i+1,e);say(`Trong câu hỏi gián tiếp, „${v}“ phải đứng cuối câu.`,'Wo wohnt er? nhưng: Ich weiß nicht, wo er wohnt.')}
 /* câu quan hệ */
 for(let i=1;i<t.length-2;i++)if(cm[i-1]&&/^(der|die|das|den)$/.test(L(i))&&LX.n[L(i-1)]){const e=clEnd(i),g=LX.n[L(i-1)].g;
  if(isV(t[i+1])==='haben'&&e>i+1&&!isV(t[e])&&g===L(i)){const v=t[i+1];mv(i+1,e);say(`Trong câu quan hệ, „${v}“ phải đứng cuối.`,'Đại từ quan hệ mở câu phụ nên động từ đã chia xuống cuối.')}
  else if(g==='der'&&L(i)==='der'&&SUBJ[L(i+1)]!=null&&isV(t[e])&&(TRANS.has(isV(t[e]))||isV(t[e])==='kennen')){t[i]='den';say('Đại từ quan hệ là tân ngữ nên phải ở Akkusativ: „den“.','Trong câu phụ đã có chủ ngữ khác (ich, du, wir …) thì dùng den.')}}
 /* câu phụ: động từ ở cuối */
 for(let i=0;i<t.length;i++)if(sub.test(L(i))&&(i===0||cm[i-1]||L(i)!=='als')&&(SUBJ[L(i+1)]!=null||L(i+1)==='sie')){const e=clEnd(i+1),p=SUBJ[L(i+1)];if(e>i+2&&isV(t[i+2],p)&&!(isV(t[e])&&(p==null||isV(t[e],p)))&&(p!=null||isV(t[i+2],2)||isV(t[i+2],3))){const v=t[i+2],pre=/^(an|auf|aus|ein|ab|mit|vor|zu|zurück)$/.test(L(e))?e:-1;if(pre>0){t.splice(e,1,L(e)+v.toLowerCase());t.splice(i+2,1);cm.splice(i+2,1)}else mv(i+2,e);say(`Sau „${low(t[i])}“, động từ „${v}“ phải đứng cuối câu phụ.`,'weil, dass, wenn, ob, als, damit luôn đẩy động từ đã chia xuống cuối.')}}
 /* động từ khuyết thiếu + nguyên mẫu ở cuối */
 for(let i=0;i<t.length-2;i++){const m=isV(t[i]);if(!m||!(LX.modal.has(m)||m==='werden'))continue;const z=clEnd(i);if(m!=='werden'&&z>i+1&&L(z-1)==='zu'&&LX.c[L(z)]){t.splice(z-1,1);cm.splice(z-1,1);say(`Sau động từ khuyết thiếu không có „zu“.`,'Ich kann kommen. Nhưng: Ich versuche zu kommen.');continue}let k=i+1;if(SUBJ[L(k)]!=null||L(k)==='sie')k++;const inf=isV(t[k]),e=clEnd(i);if(inf&&!LX.modal.has(inf)&&inf!=='sein'&&k<e&&!cm[k]&&!isV(t[e])&&!/^(und|oder|zu)$/.test(L(k+1))&&isV(t[i],SUBJ[L(i-1)]??SUBJ[L(i+1)]??undefined)){t[k]=inf;mv(k,e);say(`Sau „${t[i]}“, động từ „${inf}“ phải ở nguyên mẫu và đứng cuối câu.`,'Khuôn: Ich kann … sprechen. Ich muss … arbeiten.')}else if(inf&&e>i&&isV(t[e])&&!LX.c[L(e)]&&e!==i&&!LX.modal.has(isV(t[e]))&&!/^(be|ge|ver|er)/.test(L(e))&&isV(t[e])!=='sein'&&isV(t[e])!=='haben'&&isV(t[e])!=='werden'){const f=isV(t[e]);say(`Sau động từ khuyết thiếu dùng nguyên mẫu „${f}“.`,'Chỉ động từ khuyết thiếu được chia.');t[e]=f}}
 /* Perfekt: haben hay sein */
 for(let i=0;i<t.length;i++){const a=isV(t[i]);if(a!=='haben'&&a!=='sein')continue;const e=clEnd(i),pp=L(e);if(e<=i)continue;const pi=[...LX.v[L(i)][a]][0];
  if(a==='haben'&&SEIN.has(pp)&&!(pp==='gefahren'&&t.some(x=>/auto|taxi/i.test(x)))){const f=LX.c.sein[pi];say(`„${pp}“ đi với sein: „${f} … ${pp}“.`,'Động từ di chuyển hoặc đổi trạng thái, và bleiben, dùng sein trong Perfekt.');t[i]=/^[A-Z]/.test(t[i])?cap(f):f}
  if(a==='sein'&&HABEN.has(pp)){const f=LX.c.haben[pi];say(`„${pp}“ đi với haben: „${f} … ${pp}“.`,'Phần lớn động từ dùng haben. Chỉ di chuyển hoặc đổi trạng thái mới dùng sein.');t[i]=/^[A-Z]/.test(t[i])?cap(f):f}
  if((SEIN.has(L(i+1))||HABEN.has(L(i+1)))&&i+1<e&&!cm[i+1]&&!SEIN.has(pp)&&!HABEN.has(pp)&&!/^(und|oder)$/.test(L(i+2))){const w=t[i+1];mv(i+1,e);say(`Phân từ „${w}“ phải đứng cuối câu.`,'Khuôn Perfekt: haben hoặc sein ở vị trí 2, phân từ ở cuối.')}}
 for(let i=0;i<t.length;i++)if(/^ge((be|ver|er|ent).+(t|en)|.+iert)$/.test(L(i))&&!LX.w.has(L(i))){const f=L(i).slice(2);say(`Phân từ „${t[i]}“ phải là „${f}“.`,'Động từ có be-, ver-, er-, ent- hoặc đuôi -ieren không thêm ge-.');t[i]=f}
 /* giới từ và cách */
 const setA=(i,g,k,why,how)=>{const f=artFor(t[i],g,k);if(f.toLowerCase()!==L(i)){say(`${why} „${t[i]}“ phải là „${f}“.`,how);t[i]=/^[A-Z]/.test(t[i])?cap(f):f;return true}};
 for(let i=0;i<t.length;i++){if(!DEF.test(t[i])&&!EIN.test(t[i]))continue;const n=nounAt(t,i+1);if(!n||cm[i])continue;const same=n.n.p===n.n.w&&n.g!=='pl';const pr=L(i-1),vb=t.map(w=>isV(w)).find(Boolean);if(/^(Jungen|Nachbarn|Kollegen|Kunden|Bekannten|Verwandten|Erwachsenen|Studenten|Herrn)$/.test(t[n.j])&&/(en|em)$|^de[nm]$/.test(L(i)))continue;
  if(/^(mit|bei|von|zu|nach|aus|seit)$/.test(pr)){if(same&&/^(den|\w+en)$/.test(L(i)))continue;setA(i,n.g,'d',`Sau „${pr}“ dùng Dativ:`,'mit, bei, von, zu, nach, aus, seit luôn đi với Dativ: dem, der, dem, den.')}
  else if(/^(für|durch|ohne|gegen)$/.test(pr)){if(same&&/^(die|\w+e)$/.test(L(i)))continue;setA(i,n.g,'a',`Sau „${pr}“ dùng Akkusativ:`,'für, durch, ohne, gegen luôn đi với Akkusativ: den, die, das, die.')}
  else if(/^(vor|in)$/.test(pr)&&/^(tag|woche|monat|jahr|stunde|minute)$/.test(L(n.j))&&EIN.test(t[i]))setA(i,n.g,'d',`Chỉ thời gian với „${pr}“ dùng Dativ:`,'vor einem Monat: cách đây một tháng. in einer Woche: một tuần nữa.')
  else if(/^(in|auf|vor|unter|an|neben|hinter|über|zwischen)$/.test(pr)&&/^(stehen|liegen|sitzen|wohnen)$/.test(vb||'')&&n.g!=='pl')setA(i,n.g,'d',`„${vb}“ chỉ vị trí (Wo?), dùng Dativ:`,'Đứng yên thì Dativ, di chuyển tới thì Akkusativ.')
  else if(pr==='in'&&vb==='gehen'&&/^(dem|der)$/.test(L(i))&&!/spazieren/.test(raw))setA(i,n.g,'a','„gehen in“ chỉ hướng (Wohin?), dùng Akkusativ:','Di chuyển tới nơi nào thì Akkusativ: in die Küche, in den Garten.')
  else{const a=L(i),g=n.g,m=a.match(EIN),e=m?(m[2]||m[4]||''):a;const ok=m?{'':['der','das'],e:['die','pl'],en:['der','pl'],em:['der','das'],er:m[3]?['der','die','pl']:['die','pl'],es:['das']}[e]:{der:['der','die','pl'],die:['die','pl'],das:['das'],den:['der','pl'],dem:['der','das']}[e];
   const verb=[i-1,i-2].map(j=>isV(t[j])).find(Boolean),adj=SUBJ[L(i-1)]!=null||isV(t[i-1])&&(SUBJ[L(i-2)]!=null&&L(i-2)!=='es');
   if(!ok.includes(g)&&!(same&&ok.includes('pl')))setA(i,g,verb&&TRANS.has(verb)&&adj?'a':'n',`Danh từ „${t[n.j]}“ là „${g==='pl'?'die (số nhiều)':g}“:`,'Luôn học danh từ kèm mạo từ.');
   else if(g==='der'&&verb&&TRANS.has(verb)&&adj&&(a==='der'||(m&&e==='')))setA(i,'der','a','Tân ngữ giống đực ở Akkusativ:','Sau haben, kaufen, sehen, brauchen … der đổi thành den, ein thành einen.')}}
 /* đuôi tính từ sau mạo từ */
 for(let i=0;i<t.length-2;i++){const m=t[i].match(EIN),d=DEF.test(t[i]);if(!m&&!d)continue;const n=nounAt(t,i+2);if(!n||n.j!==i+2)continue;let a=L(i+1),st=[a,a.replace(/(e|en|er|es|em)$/,'')].find(x=>LX.as.has(x));if(!st&&/^teur/.test(a))st='teur';if(!st||t[i+1]!==a)continue;
  const e=m?(m[2]||m[4]||''):L(i),g=n.g,same=n.n.p===n.n.w;let x;if(same&&g!=='pl'&&/^(die|e|den|en)$/.test(e))continue;
  if(d||m[3])x=(/^(den|dem|en|em)$/.test(e)||g==='pl'||(/^(der|er)$/.test(e)&&g==='die'))?'en':'e';else x=e===''?(g==='das'?'es':'er'):e==='e'?(g==='pl'?'en':'e'):'en';
  const f=st+x;if(f!==a){say(`Đuôi tính từ sai: „${t[i]} ${a} ${t[n.j]}“ phải là „${t[i]} ${f} ${t[n.j]}“.`,'Sau der/die/das chỉ có đuôi -e hoặc -en. Sau ein không đuôi: giống đực -er, giống trung -es.');t[i+1]=f}}
 /* nicht -> kein */
 for(let i=1;i<t.length-1;i++)if(L(i)==='nicht'&&isV(t[i-1])==='haben'&&LX.n[L(i+1)]){const g=LX.n[L(i+1)].g,f=artFor('kein',g,'a');say(`Danh từ không có mạo từ được phủ định bằng „${f}“, không dùng „nicht“.`,'kein + danh từ. nicht dùng cho động từ và tính từ.');t[i]=f}
 /* động từ + Dativ, giới từ cố định, về nhà */
 for(let i=0;i<t.length;i++){const v=isV(t[i]);for(const d of[-1,1,2]){if(/^(helfen|danken|antworten|gefallen|schmecken|gehören|gratulieren)$/.test(v||'')&&/^(mich|dich)$/.test(L(i+d))){const f=L(i+d)==='mich'?'mir':'dir';say(`„${v}“ đi với Dativ: „${f}“, không phải „${t[i+d]}“.`,'helfen, danken, gefallen, antworten, gehören, schmecken luôn đi với Dativ.');t[i+d]=f}}
  if(/^(interessieren|freuen|ärgern|beeilen)$/.test(v||'')){const c=clEnd(i),p=SUBJ[L(i-1)]!=null?SUBJ[L(i-1)]:SUBJ[L(i+1)];if(p!=null&&isV(t[i],p)&&L(i-1)!=='es'&&!t.slice(0,c+1).some(w=>/^(mich|dich|sich|uns|euch|ihn)$/i.test(w))){const f=['mich','dich','sich','uns','euch','sich'][p],at=SUBJ[L(i-1)]!=null?i+1:i+2;t.splice(at,0,f);cm.splice(at,0,false);say(`„${v}“ cần đại từ phản thân „${f}“.`,'sich interessieren für, sich freuen auf/über, sich ärgern über, sich beeilen.')}}
  if(L(i)==='sich'){const p=[SUBJ[L(i-1)],SUBJ[L(i-2)]].find(x=>x!=null),f=p===0?'mich':p===1?'dich':p===3?'uns':p===4?'euch':null;if(f&&!cm[i-1]){t[i]=f;say(`Đại từ phản thân phải theo chủ ngữ: „${f}“, không phải „sich“.`,'ich mich, du dich, er/sie/es sich, wir uns, ihr euch, sie/Sie sich.')}}
  if(L(i)==='nach'&&/^(die|der)$/.test(L(i+1))&&/^(türkei|schweiz|usa|slowakei|ukraine)$/.test(L(i+2))){t[i]='in';t[i+1]='die';say('Nước có mạo từ dùng „in die“, không dùng „nach“.','in die Schweiz, in die Türkei, in die USA. nach dùng với nước không có mạo từ.')}
  if(/^(flasche|kilo|tasse|glas|stück|packung|liter|dose)$/.test(L(i))&&L(i+1)==='von'&&/^[A-ZÄÖÜ]/.test(t[i+2]||'')){t.splice(i+1,1);cm.splice(i+1,1);say('Nói lượng thì không dùng „von“.','eine Flasche Wasser, ein Kilo Tomaten.')}
  if(L(i)==='denken'||v==='denken'&&L(i+1)==='von'){if(L(i+1)==='von'){t[i+1]='an';say('„denken“ đi với „an“ + Akkusativ.','Ich denke an dich: tôi nghĩ đến bạn.');if(EIN.test(t[i+2]||'')){const n=nounAt(t,i+3);if(n)t[i+2]=artFor(t[i+2],n.g,'a')}}}
  if(v==='warten'&&L(i+1)==='für'){t[i+1]='auf';say('„warten“ đi với „auf“, không dùng „für“.','Học cả cụm: warten auf + Akkusativ.')}
  if(v==='gehen'&&t.slice(i,i+5).join(' ').match(/\bzu Hause\b/i)&&i<=1){const j=t.findIndex((w,z)=>z>i&&w.toLowerCase()==='zu'&&L(z+1)==='hause');if(j>0){t[j]='nach';say('Đi về nhà là „nach Hause“.','zu Hause: đang ở nhà. nach Hause: đi về nhà.')}}}
 if(t[0]&&/^[a-zäöü]/.test(t[0]))t[0]=cap(t[0]);
 const inner=raw.split(/\s+/)[0]||'';if(/^[a-zäöü]/.test(inner))say('Chữ đầu câu phải viết hoa.','Mỗi câu mới bắt đầu bằng chữ hoa.');
 for(let i=1;i<t.length;i++)if(/^(ich|du|er|wir|und|weil|aber|nicht)$/i.test(t[i])&&/^[A-Z]/.test(t[i]))t[i]=low(t[i]);
 const out=t.map((w,i)=>w+(cm[i]&&i<t.length-1?',':'')).join(' ')+(end||'.');return{out,E}}
/* Trả về cùng dạng với kết quả AI để dùng chung thẻ hiển thị */
function localCheck(text,opt={}){if(!LX.n)localInit();const errs=[],fixed=[];
 for(const line of text.split('\n')){const L=line.trim();if(!L){fixed.push('');continue}
  if(HI.test(L)&&words(L).length<=5||BYE.test(L)&&words(L).length<=5||words(L).length<=2){fixed.push(L);continue}
  let start=0;const parts=L.split(/(?<=(?<!\d)[.!?])\s+/);const outs=parts.map((p,i)=>{p=p.trim();if(!p)return'';if(/^\d+$/.test(p))return p;const r=localSentence(p);
   /* sau dòng chào có dấu phẩy, chữ đầu dòng được viết thường */
   if(fixed.length===1&&/,\s*$/.test(text.split('\n')[0])&&i===0&&/^[a-zäöü]/.test(p)){r.E=r.E.filter(e=>!/đầu câu/.test(e.why));if(!LX.n[r.out.split(' ')[0].toLowerCase()])r.out=low(r.out)}
   if(r.E.length)errs.push({wrong:p,right:r.out,vi:'',why:r.E.map(e=>e.why).join(' '),how:[...new Set(r.E.map(e=>e.how))].join(' '),n:r.E.length});return r.E.length?r.out:p});fixed.push(outs.filter(Boolean).join(' '))}
 const n=words(text).length,k=errs.reduce((a,e)=>a+e.n,0),un=[...new Set(words(text).filter(w=>w.length>6&&!/\d/.test(w)&&!LX.w.has(w)&&!LX.w.has(w.toLowerCase())))];
 const sp=[];for(const w of un){const c=[...LX.w].filter(x=>Math.abs(x.length-w.length)<=1&&x[0].toLowerCase()===w[0].toLowerCase()&&lev(x.toLowerCase(),w.toLowerCase())===1&&!/^(.*)(e|n|s|t|r|m)$/.test(x.length>w.length?x.slice(w.length-1)+'':''));if(c.length&&!c.some(x=>x.toLowerCase().startsWith(w.toLowerCase())||w.toLowerCase().startsWith(x.toLowerCase())))sp.push([w,c[0]])}
 const gl=[...new Set(words(fixed.join(' ')).map(w=>w.toLowerCase()))].map(w=>[w,LX.g[w]||LX.g[isV(w)||'']]).filter(x=>x[1]).slice(0,14).map(([w,v])=>[LX.n[w]?.w||w,v]);
 let q=Math.max(0,100-Math.round(k*100/Math.max(8,n)*1.6));return{local:true,score:Math.min(95,q),errors:errs,fixed:fixed.join('\n'),spell:sp.slice(0,5),gloss:gl,n}}
