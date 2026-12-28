// Đo bộ sửa lỗi ngoại tuyến: báo nhầm trên câu đúng, bắt đúng trên câu sai
const fs=require('fs'),vm=require('vm'),W=__dirname+'/../src/web/';
const el=()=>({classList:{add(){},remove(){}}});const ctx={document:{querySelector:el,querySelectorAll:()=>[],documentElement:{}},window:{},localStorage:{getItem(){},setItem(){}},Audio:function(){},navigator:{},console,setTimeout,clearTimeout,URL,Blob};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(W+'lib.js','utf8')+fs.readFileSync(W+'local.js','utf8')+';const HI=/^\\s*(liebe[rs]?|hallo|hi|sehr geehrte[r]?)\\b/i,BYE=/(grüße|gruß|grüßen|bis (bald|gleich|später|dann|morgen))/i;let C='+fs.readFileSync(W+'course.json','utf8')+';globalThis.L=localCheck;globalThis.C=C;globalThis.same=same;globalThis.full=full',ctx);
const {L,C,same,full}=ctx,ok=new Set(),bad=[];
for(const u of C.units){u.w.forEach(w=>ok.add(w.ex));u.g.forEach(g=>g.q.forEach(q=>{ok.add(full(q));if(q.t==='f')bad.push([q.q,q.a[0]])}));u.l.d.forEach(l=>ok.add(l[1]));u.r.d.forEach(l=>ok.add(l[0]));u.s.rep.forEach(l=>ok.add(l[0]));u.s.q.forEach(q=>ok.add(q.a));ok.add(u.wr.s)}
for(const x of C.exams){x.H.forEach(h=>h.a.forEach(a=>a.forEach(l=>ok.add(l[1]))));x.L.forEach(l=>l.p.forEach(p=>ok.add(p[0])));x.S.forEach(s=>ok.add(s.s));x.P.forEach(p=>ok.add(p.s))}
let fp=0;for(const s of ok){if(/www\./.test(s))continue;const r=L(s);r.errors=r.errors.filter(e=>!(/^[a-zäöü]/.test(e.wrong)&&e.n===1&&/đầu câu/.test(e.why)));if(r.errors.length){fp++;if(process.argv[2])for(const e of r.errors)console.log('NHẦM',e.wrong,'=>',e.right,'|',e.why)}if(process.argv[2]&&r.spell.length)console.log('CT',JSON.stringify(r.spell))}
let hit=0,det=0;for(const[w,a]of bad){const r=L(w);if(r.errors.length)det++;if(same(r.fixed,a))hit++;else if(process.argv[2])console.log('SÓT',w,'=>',r.fixed,'| đúng:',a)}
console.log(`Câu đúng: ${ok.size}, báo nhầm ${fp}. Câu sai: ${bad.length}, phát hiện ${det}, sửa khớp ${hit}`);
if(fp>ok.size*.01)process.exit(1);
