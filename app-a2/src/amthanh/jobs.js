// Danh sách câu cần đọc -> ~/tts/jobs.json : [{pack,key,text,v,sp}]
const c=require('../web/course.json'),fs=require('fs'),J=[],seen=new Set();
const add=(pack,text,v,pre,sp)=>{text=text.trim();const key=(pre||'')+text;if(!text||seen.has(key))return;seen.add(key);J.push({pack,key,text,v,sp:sp||.9})};
const word=d=>d.replace(/,.*$/,'').replace(/\(.*?\)/g,'').trim();
for(const u of c.units){const P='u'+u.id;let n=0;const alt=()=>n++%2?'M':'F';
 u.w.forEach(w=>{const v=alt();add(P,word(w.de),'M','',.85);add(P,w.ex,v)});
 for(const g of u.g){for(const l of g.x)if(l[0]=='>')add(P,l.slice(2).split(' | ')[0],alt());
  for(const q of g.q){if(q.t=='o'||q.t=='f')add(P,q.a[0],alt());else add(P,q.q.replace(/\s*\((?!\d).*?\)/g,'').replace(/___( ___)?/,q.t=='c'?q.o[0]:q.a[0]),alt())}}
 u.l.d.forEach(([v,t])=>add(P,t,v,v+':'));u.r.d.forEach(([t])=>add(P,t,'F'));
 u.s.rep.forEach(([t])=>add(P,t,'M'));u.s.q.forEach(q=>{add(P,q.q,'F');add(P,q.a,'M')})}
for(const x of c.exams){const P='x'+x.id;for(const h of x.H)for(const a of h.a)for(const[v,t]of a)add(P,t,v,v+':',.95);for(const p of x.P)add(P,p.s,'F')}
fs.writeFileSync(process.env.HOME+'/tts/jobs.json',JSON.stringify(J));console.log(J.length,J.reduce((a,j)=>a+j.text.length,0))
