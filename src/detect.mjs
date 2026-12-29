/** Detection is heuristic; never proof that an image contains no sensitive data. */
export const TYPES = {
 email:{label:'Email address',color:'#6d56d8'}, phone:{label:'Phone number',color:'#167d73'}, card:{label:'Payment card',color:'#cc5d39'},
 bank:{label:'Bank account',color:'#a0652b'}, nic:{label:'Sri Lankan NIC',color:'#6955c9'}, token:{label:'API key / secret',color:'#c64065'},
 passport:{label:'Passport number',color:'#9455ad'}, face:{label:'Face',color:'#1b8b8b'}, manual:{label:'Manual region',color:'#4175bc'}
};
export function luhn(s){const a=s.replace(/\D/g,'');if(a.length<13||a.length>19||/^(\d)\1+$/.test(a))return false;let sum=0,alt=false;for(let i=a.length-1;i>=0;i--){let n=+a[i];if(alt&&(n*=2)>9)n-=9;sum+=n;alt=!alt}return sum%10===0}
export function validNic(s){const n=s.toUpperCase().replace(/\s/g,'');if(!/^(\d{9}[VX]|\d{12})$/.test(n))return false;const modern=n.length===12;const year=modern?+n.slice(0,4):1900 + +n.slice(0,2);const day=+n.slice(modern?4:2,modern?7:5);return year>=1900&&year<=new Date().getFullYear()&&((day>=1&&day<=366)||(day>=501&&day<=866))}
export function detectText(text){
 const matches=[];
 const push=(type,pattern,validate=()=>true,group=0)=>{
  for(const m of text.matchAll(pattern)){const val=m[group];if(!val||!validate(val))continue;const start=m.index+(group?m[0].lastIndexOf(val):0);matches.push({type,start,end:start+val.length})}
 };
 push('email',/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi);
 push('token',/\b(?:sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{30,}|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b/g);
 push('token',/\b(?:ap[i1|][_ -]?key|access[_ -]?token|secret|password|passwd)\s*[:=]\s*["']?([^\s"',;]{6,})/gi,()=>true,1);
 push('card',/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g,luhn);
 push('nic',/\b(?:\d{9}[VX]|\d{12})\b/gi,validNic);
 push('nic',/\b(?:NIC|national identity(?: card)?)\s*(?:no\.?|number)?\s*[:#-]?\s*(\d{9}[VX]|\d{12})\b/gi,()=>true,1);
 push('bank',/\b(?:(?:bank\s+)?(?:account|a\/c|acct)(?:\s*(?:no\.?|number|#))?|IBAN)\s*[:#-]?\s*([A-Z]{2}\d{2}[A-Z\d ]{10,30}|\d(?:[ -]?\d){5,19})(?!\d)/gi,()=>true,1);
 push('passport',/\bpassport\s*(?:no\.?|number|#)?\s*[:#-]?\s*([A-Z]{1,3}\d{5,10})\b/gi,()=>true,1);
 push('phone',/(?<![\d\w])(?:\+94[ -]?|0094[ -]?|0)(?:7[01245678]|[1-689]\d)[ -]?\d{3}[ -]?\d{4}(?!\d)/g);
 push('phone',/\b(?:phone|mobile|tel(?:ephone)?|contact)\s*[:#-]?\s*(\+?\d(?:[ ()-]?\d){6,14})(?!\d)/gi,v=>v.replace(/\D/g,'').length>=7,1);
 // Stronger matches win overlaps (avoid duplicate card/account or token detections).
 const priority={token:0,email:1,card:2,nic:3,bank:4,passport:5,phone:6};
 return matches.sort((a,b)=>priority[a.type]-priority[b.type]||(b.end-b.start)-(a.end-a.start)).reduce((acc,m)=>{if(!acc.some(x=>m.start<x.end&&m.end>x.start))acc.push(m);return acc},[]).sort((a,b)=>a.start-b.start)
}
export function rectFromPoints(a,b,w,h){const x=Math.max(0,Math.min(w,a.x,b.x)),y=Math.max(0,Math.min(h,a.y,b.y)),right=Math.min(w,Math.max(0,a.x,b.x)),bottom=Math.min(h,Math.max(0,a.y,b.y));return {x,y,w:right-x,h:bottom-y}}
export function clampRect(r,w,h,pad=0){return rectFromPoints({x:r.x-pad,y:r.y-pad},{x:r.x+r.w+pad,y:r.y+r.h+pad},w,h)}
/** Convert OCR word bounding boxes to regions. Matches a complete line rather than isolated words. */
export function regionsFromLines(lines,width,height,scale=1){
 const result=[];
 for(const line of lines){let text='';const words=[];for(const word of line.words||[]){if(!word.text||!word.bbox)continue;if(text)text+=' ';const start=text.length;text+=word.text;words.push({...word,start,end:text.length})}
 for(const m of detectText(text)){const selected=words.filter(w=>w.start<m.end&&w.end>m.start);if(!selected.length)continue;const x=Math.min(...selected.map(w=>w.bbox.x0))/scale,y=Math.min(...selected.map(w=>w.bbox.y0))/scale,right=Math.max(...selected.map(w=>w.bbox.x1))/scale,bottom=Math.max(...selected.map(w=>w.bbox.y1))/scale;const r=clampRect({x,y,w:right-x,h:bottom-y},width,height,4);if(r.w>0&&r.h>0)result.push({...r,type:m.type,mode:'solid',enabled:true,id:'ocr-'+result.length})}
 }return result
}
export function uncovered(regions){return regions.filter(r=>!r.enabled||r.mode!=='solid').length}
