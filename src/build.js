// Gộp nội dung nguồn (noidung/*.js + bản dịch) thành web/course.json
const fs=require('fs'),D=__dirname+'/noidung/';global.U=[];global.X=[];
for(const f of fs.readdirSync(D).filter(f=>/^(u\d+|x\d+)\.js$/.test(f)))eval(fs.readFileSync(D+f,'utf8'));
U.sort((a,b)=>a.id-b.id);
const tr={};let k;for(const f of ['tr1.txt','tr2.txt'])for(const l of fs.readFileSync(D+f,'utf8').trim().split('\n')){if(l[0]=='#')tr[k=+l.slice(1)]=[];else tr[k].push(l)}
const lines=s=>s.trim().split('\n');let err=0;const E=(...a)=>{err++;console.log('ERR',...a)};
const sent=s=>s.replace(/\n/g,' ¶ ').split(/(?<=[.!?:“”"]) (?=¶|[A-ZÄÖÜĐ„"“\dÀ-Ỹ])/).map(x=>x.trim()).filter(Boolean);
function q(l,next){const p=l.split('|'),[t]=p;
 if(t=='o'){if(p.length!=4)E('len',l);return{t,vi:p[1],a:p[2].split(' = '),w:p[3]}}
 if(p.length!=4)E('len',l);
 const v=next();
 if(t=='c'){const o=p[2].split(';');const[a,b]=v.split('|');if(b&&b.split(';').length!=o.length)E('opt',l,v);if(o.length!=3)E('n',l);return{t,q:p[1],o,vi:a,ov:b?b.split(';'):null,w:p[3]}}
 if(t=='g')return{t,q:p[1],a:p[2].split(';'),vi:v,w:p[3]};
 if(t=='f')return{t,q:p[1],a:[p[2]],vi:v,w:p[3]};
 if(t=='t'){if(!/^[RF]$/.test(p[2]))E('tf',l);return{t,q:p[1],a:p[2],vi:v,w:p[3]}}
 E('type',l)}
const units=U.map(u=>{let i=0;const nx=()=>{const v=tr[u.id][i++];if(v===undefined)E('no tr',u.id,i);return v||''};
 const o={id:u.id,lv:u.lv||'A2',de:u.de,vi:u.vi,can:u.can};
 o.w=lines(u.w).map((l,j)=>{const p=l.split('|');if(p.length!=4)E('w',l);return{id:u.id+'.'+j,de:p[0],vi:p[1],ex:p[2],ev:p[3]}});
 o.g=u.g.map(g=>({t:g.t,x:lines(g.x),q:lines(g.q).map(l=>q(l,nx))}));
 const comp=x=>lines(x.q).map(l=>q(l,nx));
 o.l={t:u.l.t,d:lines(u.l.d).map(l=>{const m=l.match(/^([FMN]): (.*)\|(.*)$/);if(!m)E('d',l);return m.slice(1)}),q:comp(u.l)};
 const a=u.r.p.trim(),b=u.r.v.trim();
 o.r={t:u.r.t,p:a,v:b,q:comp(u.r)};
 o.s={rep:lines(u.s.rep).map(l=>l.split('|')),role:u.s.role,q:lines(u.s.q).map(l=>{const[x,y]=l.split('|'),[c,d]=nx().split('|');if(!d)E('sq',l);return{q:x,a:y,qv:c,av:d}})};
 o.wr={...u.wr,sv:nx().replace(/\\n/g,'\n')};
 if(i!=tr[u.id].length)E('tr count',u.id,i,tr[u.id].length);
 const n=u.wr.s.split(/\s+/).length;if(n<u.wr.min)E('words',u.id,n);
 return o});
// Bài đọc căn dòng tay ghi đè lên cách tách câu tự động
const rd={};let rk;for(const l of fs.readFileSync(D+'read.txt','utf8').trim().split('\n')){if(l[0]=='#')rd[rk=+l.slice(1)]=[];else{const p=l.split('|');if(p.length!=2)E('read',l);rd[rk].push(p)}}
for(const u of units){if(rd[u.id])u.r.d=rd[u.id];else{const a=sent(u.r.p),b=sent(u.r.v);if(a.length!=b.length)E('align',u.id);u.r.d=[];let pre=null;a.forEach((x,i)=>{x=x.replace(/¶ ?/g,'').trim();u.r.d.push([x,b[i].replace(/¶ ?/g,'').trim()])})}u.r.d=u.r.d.reduce((z,[a,b])=>{const l=z[z.length-1];if(l&&/^\d+\.$/.test(l[0]))z[z.length-1]=[l[0]+' '+a,l[1]+' '+b];else z.push([a,b]);return z},[]);delete u.r.p;delete u.r.v}
// Bài B1/B2: mỗi tệp noidung/b*/NNN.txt là một bài, bản dịch nằm ngay cuối dòng
function q2(l){const p=l.split('|'),t=p[0],bad=()=>E('q2',l),n=p.length;if(p.some(x=>!x.trim()))bad();
 if(t=='c'){const o=p[2].split(';'),ov=p[5]?p[5].split(';'):null;if(n<5||n>6||o.length!=3||new Set(o).size!=3||(ov&&ov.length!=3))bad();return{t,q:p[1],o,vi:p[4],ov,w:p[3]}}
 if(t=='o'){if(n!=4)bad();return{t,vi:p[1],a:p[2].split(' = '),w:p[3]}}
 if(n!=5)bad();if(t=='g')return{t,q:p[1],a:p[2].split(';'),vi:p[4],w:p[3]};
 if(t=='f'){if(p[1]==p[2])bad();return{t,q:p[1],a:[p[2]],vi:p[4],w:p[3]}}
 if(t=='t'){if(!/^[RF]$/.test(p[2]))bad();return{t,q:p[1],a:p[2],vi:p[4],w:p[3]}}bad()}
function unit2(txt,lv,f){const [h,...r]=txt.trim().split('\n'),[id,de,vi,can]=h.slice(1).split('|'),S=[];if(!can||f!=id+'.txt')E('head',f);
 for(const l of r){if(l[0]=='@'){const i=l.indexOf(' ');S.push({k:i<0?l.slice(1):l.slice(1,i),t:i<0?'':l.slice(i+1),x:[]})}else S[S.length-1].x.push(l)}
 if(S.map(s=>s.k).join()!='w,g,q,g,q,l,q,r,q,s,sq,wr')E('sections',f,S.map(s=>s.k).join());
 const P=(s,n)=>s.x.map(l=>{const p=l.split('|');if(p.length!=n||p.some(x=>!x.trim()))E('cols',f,n,l);return p}),Q=s=>s.x.map(q2),[w,g0,q0,g1,q1,l,lq,rr,rq,s,sq,wr]=S;
 const o={id:+id,lv,de,vi,can};o.w=P(w,4).map((p,j)=>({id:id+'.'+j,de:p[0],vi:p[1],ex:p[2],ev:p[3]}));if(o.w.length<30)E('words',f,o.w.length);
 if(new Set(o.w.map(x=>x.de)).size!=o.w.length)E('dup',f);
 o.g=[[g0,q0],[g1,q1]].map(([g,q])=>({t:g.t,x:g.x,q:Q(q)}));for(const g of o.g)if(g.q.length<9||g.q.filter(x=>x.t=='f').length<2)E('gq',f,g.t,g.q.length);
 o.l={t:l.t,d:l.x.map(x=>dl(x)),q:Q(lq)};o.r={t:rr.t,q:Q(rq),d:P(rr,2)};if(o.l.q.length!=5||o.r.q.length!=5)E('comp',f);
 for(const x of[...o.l.q,...o.r.q])if(x.t=='c'&&!x.ov)E('ov',f,x.q);
 o.s={rep:P(s,2),role:s.t,q:P(sq,4).map(([q,a,qv,av])=>({q,a,qv,av}))};if(o.s.rep.length!=4||o.s.q.length!=3)E('speak',f);
 const [t,pt,min,max]=wr.t.split('|'),d=P(wr,2);o.wr={t,pt:pt.split(';'),min:+min,max:+max,s:d.map(p=>p[0]).join('\n'),sv:d.map(p=>p[1]).join('\n')};
 const n=o.wr.s.split(/\s+/).length;if(!(n>=o.wr.min&&n<=o.wr.max*1.35))E('sample',f,n);return o}
const LTR='abcdefghi';
const xq=l=>{const p=l.split('|');
 if(p[0]=='c'){if(p.length!=6)E('xc',l);const o=p[3].split(';'),ov=p[4].split(';');if(o.length!=3||ov.length!=3)E('xo',l);return{t:'c',q:p[1],vi:p[2],o,ov,w:p[5]}}
 if(p.length!=5)E('xq',l);return{t:p[0],q:p[1],vi:p[2],a:p[3],w:p[4]}};
const pair=l=>{const p=l.split('|');if(p.length!=2)E('pair',l);return p};
const dl=l=>{const m=l.match(/^([FMN]): (.*)\|(.*)$/);if(!m)E('xd',l);return m.slice(1)};
for(const lv of ['B1','B2']){const d=D+lv.toLowerCase()+'/';if(fs.existsSync(d))for(const f of fs.readdirSync(d).filter(f=>/^\d+\.txt$/.test(f)).sort())units.push(unit2(fs.readFileSync(d+f,'utf8'),lv,f))}
const exams=X.map(x=>({lv:'A2',...x,L:x.L.map(t=>({...t,i:pair(t.i),p:lines(t.p).map(pair),q:lines(t.q).map(xq)})),H:x.H.map(t=>({...t,i:pair(t.i),opt:t.opt&&lines(t.opt).map(pair),a:t.a.map(a=>lines(a).map(dl)),q:lines(t.q).map(xq)}))}));
for(const x of exams)for(const t of[...x.L,...x.H])if(t.q.length!=5)E('q5',x.id,t.i);
// Đề B1/B2: noidung/b*/xNN.txt. Cờ sau dấu | thứ hai: sub = tiếp phần trước, let=… = các chữ cái được chọn
const FORM={B1:{L:[6,3,3,7,7,4],H:[10,5,7,8],S:3,P:3},B2:{L:[9,6,6,6,3],H:[10,6,6,8],S:2,P:2}};
const xq3=l=>{const q=xq(l);if(l.split('|').some(x=>!x.trim()))E('xempty',l);if((q.t=='t'||q.t=='j')&&!/^[RF]$/.test(q.a))E('xtf',l);return q};
function exam2(txt,lv,f){const[h,...r]=txt.trim().split('\n'),[id,t]=h.slice(1).split('|'),x={id:+id,t,lv,L:[],H:[],S:[],P:[]};let c,to;if(f!='x'+id+'.txt')E('xhead',f);
 for(const l of r){if(l[0]!='@'){to(l);continue}const m=l.match(/^@(\S+) ?(.*)$/),k=m[1],p=m[2].split('|');
  if(k=='L'){c={i:[p[0],p[1]],p:[],q:[]};if(p[2]=='sub')c.sub=1;else if(p[2])c.let=p[2].replace('let=','');x.L.push(c);const d=c;to=l=>d.p.push(pair(l))}
  else if(k=='H'){c={i:[p[0],p[1]],n:+p[2],a:[],q:[]};if(!c.n)E('xplays',l);x.H.push(c)}
  else if(k=='opt'){const d=c;d.opt=[];to=l=>d.opt.push(pair(l))}
  else if(k=='a'){const a=[];c.a.push(a);to=l=>a.push(dl(l))}
  else if(k=='q'){const d=c;to=l=>d.q.push(xq3(l))}
  else if(k=='S'){c={t:p[0],de:p[1],vi:p[2],min:+p[3],max:+p[4],pt:[],s:'',sv:''};if(!c.max)E('xS',l);x.S.push(c)}
  else if(k=='P'){c={t:p[0],vi:p[1],topic:[p[2],p[3]],cards:[],s:'',sv:''};if(!p[3])E('xP',l);x.P.push(c);const d=c;to=l=>d.cards.push(pair(l))}
  else if(k=='pt'){const d=c;to=l=>d.pt.push(pair(l))}
  else if(k=='s'){const d=c;to=l=>{const[a,b]=pair(l);d.s+=(d.s?'\n':'')+a;d.sv+=(d.sv?'\n':'')+b}}
  else E('xkey',l)}
 const F=FORM[lv],n=a=>a.map(t=>t.q.length).join();if(n(x.L)!=F.L.join()||n(x.H)!=F.H.join()||x.S.length!=F.S||x.P.length!=F.P)E('xform',f,n(x.L),n(x.H),x.S.length,x.P.length);
 for(const t of[...x.L,...x.H]){const L=t.opt?LTR.slice(0,t.opt.length):t.let||'';for(const q of t.q)if(q.t=='m'&&!L.includes(q.a))E('xm',f,q.q,q.a);if(t.a&&t.q.length%t.a.length)E('xper',f)}
 for(const w of x.S){const n=w.s.split(/\s+/).length;if(n<w.min||n>w.max*1.35)E('xsample',f,w.t,n)}
 return x}
for(const lv of['B1','B2']){const d=D+lv.toLowerCase()+'/';if(fs.existsSync(d))for(const f of fs.readdirSync(d).filter(f=>/^x\d+\.txt$/.test(f)).sort())exams.push(exam2(fs.readFileSync(d+f,'utf8'),lv,f))}
module.exports={units,exams,sent,E};
if(require.main===module){for(const u of units){}
 fs.writeFileSync(__dirname+'/web/course.json',JSON.stringify({units,exams,gl:require('./noidung/bang.js'),dic:Object.fromEntries(fs.readFileSync(D+'tratu.txt','utf8').trim().split(/;(?! )|\n/).map(l=>{const i=l.indexOf('=');if(i<1)E('tratu',l);return[l.slice(0,i).toLowerCase(),l.slice(i+1)]}))}));console.log('errors',err)}
/* Đóng gói vào docs/ (thư mục GitHub Pages phục vụ) */
if(require.main===module){const path=require('path'),cr=require('crypto'),h=b=>cr.createHash('sha1').update(b).digest('hex').slice(0,8),W=__dirname+'/web/',A=__dirname+'/amthanh/',O=__dirname+'/../docs/';
 fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O+'audio',{recursive:true});fs.cpSync(W,O,{recursive:true});fs.writeFileSync(O+'.nojekyll','');
 // Trang xem video hướng dẫn cài: chỉ xem trên mạng, không nằm trong phần tải về của app
 fs.cpSync(__dirname+'/cai-app',O+'cai-app',{recursive:true});
 const I={_f:{}};for(const f of fs.readdirSync(A+'idx')){const p=f.replace('.json',''),b=fs.readFileSync(A+p+'.mp3'),n=p+'.'+h(b)+'.mp3';fs.writeFileSync(O+'audio/'+n,b);I._f[p]=n;I[p]=Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(A+'idx/'+f,'utf8'))).map(([k,v])=>[k,v.slice(0,2)]))}
 fs.writeFileSync(O+'audio.json',JSON.stringify(I));
 const L=[];(function w(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(fs.statSync(p).isDirectory()){if(f!=='audio'&&f!=='cai-app')w(p)}else if(!/^(sw\.js|\.nojekyll|OFL\.txt)$/.test(f))L.push(path.relative(O,p))}})(O);L.sort();
 const v=h(L.map(f=>f+h(fs.readFileSync(O+f))).join());fs.writeFileSync(O+'sw.js',fs.readFileSync(W+'sw.js','utf8').replace("'app-__VER__'",`'app-${v}'`).replace('FILES=__FILES__','FILES='+JSON.stringify(L)));
 console.log('docs/ phiên bản',v,L.length,'tệp,',Object.keys(I._f).length,'gói âm thanh');if(err)process.exit(1)}
