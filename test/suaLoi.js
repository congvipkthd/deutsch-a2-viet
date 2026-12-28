// Đo bộ sửa lỗi ngoại tuyến: báo nhầm trên câu đúng, bắt đúng trên câu sai
const fs=require('fs'),vm=require('vm'),W=__dirname+'/../src/web/';
const el=()=>({classList:{add(){},remove(){}}});const ctx={document:{querySelector:el,querySelectorAll:()=>[],documentElement:{}},window:{},localStorage:{getItem(){},setItem(){}},Audio:function(){},navigator:{},console,setTimeout,clearTimeout,URL,Blob};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(W+'lib.js','utf8')+fs.readFileSync(W+'local.js','utf8')+';const HI=/^\\s*(liebe[rs]?|hallo|hi|sehr geehrte[r]?)\\b/i,BYE=/(grüße|gruß|grüßen|bis (bald|gleich|später|dann|morgen))/i;let C='+fs.readFileSync(W+'course.json','utf8')+';globalThis.L=localCheck;globalThis.C=C;globalThis.same=same;globalThis.full=full',ctx);
const {L,C,same,full}=ctx,ok=new Set(),bad=[];
for(const u of C.units){u.w.forEach(w=>ok.add(w.ex));u.g.forEach(g=>g.q.forEach(q=>{ok.add(full(q));if(q.t==='f')bad.push([q.q,q.a[0]])}));u.l.d.forEach(l=>ok.add(l[1]));u.r.d.forEach(l=>ok.add(l[0]));u.s.rep.forEach(l=>ok.add(l[0]));u.s.q.forEach(q=>ok.add(q.a));ok.add(u.wr.s)}
for(const x of C.exams){x.H.forEach(h=>h.a.forEach(a=>a.forEach(l=>ok.add(l[1]))));x.L.forEach(l=>l.p.forEach(p=>ok.add(p[0])));x.S.forEach(s=>ok.add(s.s));x.P.forEach(p=>ok.add(p.s))}
// Câu đúng mức B1 và B2 không nằm trong bài học, để bộ sửa lỗi không chỉ khớp với bài
for(const l of `Der Kuchen ist mir leider nicht gelungen.
Das Haus, dessen Fenster offen stehen, gehört meinem Onkel.
Er macht heute keine großen Pläne.
Sie ist mit dreißig Jahren sehr berühmt geworden.
Der Chef hat die Aufgabe übernommen, ohne zu zögern.
Um acht Uhr war niemand mehr im Büro.
Ich bin umgezogen, um näher bei meinen Eltern zu sein.
Wir haben lange überlegt, um das Problem zu verstehen.
Er sagte, er habe den Schlüssel im Auto vergessen.
Sie meinte, ihr Mann sei schon nach Hause gegangen.
Das Kind lässt sich nicht beruhigen.
Meine Eltern lassen mich nicht allein reisen.
Die Straße ist seit gestern gesperrt.
Der Laden ist bis Montag geschlossen.
Er hätte gestern gern länger geschlafen.
Wenn du mich gefragt hättest, wäre ich mitgekommen.
Mal ehrlich, wer räumt schon gern auf?
Denn wer viel arbeitet, braucht auch Pausen.
Man sollte Konflikte nicht umgehen, sondern ansprechen.
Der Zug muss schon abgefahren sein.
Sie wird ihre Tasche im Bus vergessen haben.
Das ist etwas, was ich nie verstehen werde.
Das Ergebnis, das uns überrascht, steht auf Seite zwei.
Das Wetter ist besser geworden.
Mir hat der Film gefallen, meinem Bruder dagegen nicht.
Es sieht so aus, als hätte niemand geputzt.
Sofern nichts dazwischenkommt, sehen wir uns am Freitag.
Indem man regelmäßig liest, erweitert man seinen Wortschatz.
Er arbeitet viel, dennoch bleibt ihm Zeit für seine Kinder.
Dem Fahrer ist nichts passiert.
Die Kinder wurden von der Oma abgeholt.
Der Nachbarin wurde das Fahrrad gestohlen.
Aufgrund der hohen Preise kaufen viele weniger.
Mithilfe des Computers geht es schneller.
Während der Pause habe ich mit ihr gesprochen.
Alles, was du brauchst, liegt auf dem Tisch.
Ich weiß nicht, ob es ihm gut geht.
Hat dir das Essen geschmeckt?
Wir müssen heute noch einkaufen.
Sollte es regnen, bleiben wir zu Hause.
Hätten wir das gewusst, wären wir früher gekommen.
Meine Schwester hat sich für ein Studium in Wien entschieden.
Er soll sehr viel Geld verloren haben.
Je länger ich hier wohne, desto wohler fühle ich mich.`.split('\n'))ok.add(l);
let fp=0;for(const s of ok){if(/www\./.test(s))continue;const r=L(s);r.errors=r.errors.filter(e=>!(/^[a-zäöü]/.test(e.wrong)&&e.n===1&&/đầu câu/.test(e.why)));if(r.errors.length){fp++;if(process.argv[2])for(const e of r.errors)console.log('NHẦM',e.wrong,'=>',e.right,'|',e.why)}if(process.argv[2]&&r.spell.length)console.log('CT',JSON.stringify(r.spell))}
let hit=0,det=0;for(const[w,a]of bad){const r=L(w);if(r.errors.length)det++;if(same(r.fixed,a))hit++;else if(process.argv[2])console.log('SÓT',w,'=>',r.fixed,'| đúng:',a)}
console.log(`Câu đúng: ${ok.size}, báo nhầm ${fp}. Câu sai: ${bad.length}, phát hiện ${det}, sửa khớp ${hit}`);
if(fp>ok.size*.01)process.exit(1);
