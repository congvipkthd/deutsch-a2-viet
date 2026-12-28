// light-dark() chỉ có từ Safari 17.5. iPhone 8 và X dừng ở iOS 16, nên khi đóng gói đổi mỗi quy tắc có light-dark()
// thành bản sáng, kèm ngay sau đó bản tối. :where() không tăng độ ưu tiên, nên thứ tự các quy tắc giữ nguyên.
const PAIR=/light-dark\(([^(),]+),([^(),]+)\)/g;
module.exports=css=>{const out=css.replace(/([^{}]+)\{([^{}]*light-dark\([^{}]*)\}/g,(m,sel,body)=>{
  const lead=sel.match(/^(?:\s|\/\*[\s\S]*?\*\/)*/)[0],names=sel.slice(lead.length).split(',').map(s=>s.trim());
  const dark=body.split(';').filter(d=>d.includes('light-dark(')).map(d=>d.trim().replace(PAIR,'$2')).join(';');
  const under=root=>names.flatMap(s=>s.startsWith(':root')?[s+`:where(${root})`]:s.startsWith('[data-c')?[s+`:where(${root})`,`:where(:root${root}) ${s}`]:[`:where(:root${root}) ${s}`]).join(',');
  return`${lead}${names.join(',')}{${body.replace(PAIR,'$1')}}\n@media(prefers-color-scheme:dark){${under(':not([data-theme=light])')}{${dark}}}\n${under('[data-theme=dark]')}{${dark}}`});
 if(out.includes('light-dark('))throw Error('style.css còn light-dark() chưa đổi được');return out};
