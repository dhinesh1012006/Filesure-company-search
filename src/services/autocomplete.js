import {norm,distance} from './searchEngine.js';
const bare=s=>norm(s).replace(/\b(private|limited|llp)\b/g,'').replace(/\s+/g,' ').trim();
function tier(q,name){
  const n=norm(name); if(!n)return 0;
  if(n===q||bare(name)===q)return 4;
  if(n.startsWith(q))return 3;
  return q.length>1&&(n.includes(q)||q.split(' ').every(t=>n.split(' ').some(w=>w.startsWith(t))))?2:0;
}
export function autocomplete(rows,engine,raw,{state='',status=''}={}){
  const text=raw.slice(0,100).trim(),q=norm(text); if(!q)return [];
  const ok=c=>(!state||c.state===state)&&(!status||c.status===status);
  const num=text.toUpperCase().replace(/[^A-Z0-9]/g,'');
  let out=[];
  if(/^[UL]\d/.test(num)){
    out=rows.filter(c=>c.company_number.startsWith(num)).map(c=>({c,score:c.company_number===num?4:3,why:''}));
    if(!out.length)out=engine.search(text);
  }else{
    for(const c of rows){
      const a=tier(q,c.name),b=q.length>1?tier(q,c.old_name):0;
      if(a||b)out.push(b-.5>a?{c,score:b-.5,former:true,why:'Matched former name'}:{c,score:a,why:''});
    }
    // fuzzy matches always rank below literal ones (score < 1)
    if(q.length>2){
      const seen=new Set(out.map(r=>r.c));
      for(const r of engine.search(text))if(!seen.has(r.c))out.push({c:r.c,score:r.score/100,former:r.why.startsWith('Former'),why:r.why.startsWith('Former')?'Matched former name':'Similar spelling'});
    }
  }
  return out.filter(r=>ok(r.c)).sort((a,b)=>b.score-a.score||a.c.name.localeCompare(b.c.name));
}
// Returns [{text,hit}] pieces for highlighting
export function highlight(text,query){
  const low=text.toLowerCase(),q=query.slice(0,100).trim().toLowerCase(),hit=Array(text.length).fill(false);
  const at=q?low.indexOf(q):-1;
  if(at>=0)hit.fill(true,at,at+q.length);
  else for(const t of q.split(/[^a-z0-9]+/).filter(Boolean))for(const m of low.matchAll(/[a-z0-9]+/g)){
    const w=m[0];
    if(w.startsWith(t))hit.fill(true,m.index,m.index+t.length);
    else if(t.length>3&&distance(t,w)<=2){let j=0;for(let i=0;i<w.length;i++){const k=t.indexOf(w[i],j);if(k>=0){hit[m.index+i]=true;j=k+1}}}
  }
  const parts=[];
  [...text].forEach((ch,i)=>{const last=parts.at(-1);if(last&&last.hit===hit[i])last.text+=ch;else parts.push({text:ch,hit:hit[i]})});
  return parts;
}
export function nextIndex(key,i,n){
  if(!n)return -1;
  if(key==='ArrowDown')return (i+1)%n;
  if(key==='ArrowUp')return i<=0?n-1:i-1;
  return i;
}
