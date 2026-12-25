// Cầu nối giữa app web và Android. Chỉ có trong bản APK.
// WebView không có SpeechRecognition, nên lớp này gọi bộ nhận giọng nói của điện thoại (MainActivity.java).
window.AndroidApp=true;
(()=>{const N=window.AndroidNative;let cur=null;
 if(N.micOk())window.SpeechRecognition=class{
  start(){if(cur)throw new Error('busy');cur=this;this.done=[];this.part='';N.micStart(this.lang||'de-DE')}
  stop(){if(cur===this)N.micStop()}
  _emit(){const t=[...this.done,this.part].filter(Boolean);this.onresult?.({results:t.map(x=>[{transcript:x}])})}};
 // Android gọi: p = chữ tạm, f = chữ chốt của một câu, e = lỗi, x = kết thúc
 window._mic=(k,v)=>{const r=cur;if(!r)return;
  if(k==='p'){r.part=v;r._emit()}
  else if(k==='f'){r.part='';if(v)r.done.push(v);r._emit()}
  else if(k==='e'){if(v==='no-speech'&&(r.done.length||r.part))return;r.onerror?.({error:v})}
  else if(k==='x'){cur=null;r.onend?.()}};
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>N.copy(t)}});
})();
