const SHORT={pvt:'private',ltd:'limited',co:'company',corp:'corporation'};
export const norm=s=>(s||'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').map(w=>SHORT[w]||w).join(' ');
const core=s=>norm(s).replace(/\b(private|limited|llp)\b/g,'').replace(/\s+/g,' ').trim();
// Damerau-Levenshtein: a swap of neighbours costs 1
export function distance(a,b){
  const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);
  for(let j=0;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}
function scoreName(q,full,name){
  const n=core(name); if(!n)return null;
  if(norm(name)===full)return [100,'Exact match'];
  if(n===q)return [95,'Same name, different suffix'];
  if(n.replace(/ /g,'')===q.replace(/ /g,''))return [93,'Spacing variation'];
  const qs=q.split(' '),ns=n.split(' ');
  if(q.length>2&&qs.every(t=>ns.some(w=>w.startsWith(t))))return [n.startsWith(q)?85:75,'Partial match'];
  let cost=0;
  for(const t of qs){
    const max=t.length<4?0:t.length<7?1:2;
    const best=Math.min(...ns.map(w=>w.startsWith(t)?0:distance(t,w)));
    if(best>max)return null;
    cost+=best;
  }
  return [65-cost*5-Math.max(0,ns.length-qs.length),'Spelling correction'];
}
export function createEngine(rows,Fuse){
  const names=rows.map(c=>({c,name:core(c.name),old:core(c.old_name)}));
  const make=threshold=>Fuse&&new Fuse(names,{keys:['name','old'],threshold,includeScore:true});
  const strict=make(.25),loose=make(.5);
  return {
    search(raw){
      const text=raw.slice(0,100).trim(); if(!text)return [];
      const num=text.toUpperCase().replace(/[^A-Z0-9]/g,'');
      let out=[];
      if(/^[UL]\d{3}/.test(num)){
        for(const c of rows){
          const n=c.company_number;
          if(n===num)out.push({c,score:100,why:'Exact company number'});
          else if(num.length>=8&&n.startsWith(num))out.push({c,score:80,why:'Number starts with your input'});
          else if(num.length===n.length&&distance(num,n)===1)out.push({c,score:50,why:'Possible number typo, please verify'});
        }
        if(out[0]&&out.some(r=>r.score===100))out=out.filter(r=>r.score===100);
      }else{
        const q=core(text),full=norm(text); if(!q)return [];
        for(const c of rows){
          const a=scoreName(q,full,c.name),b=scoreName(q,full,c.old_name);
          if(b&&(!a||b[0]-2>a[0]))out.push({c,score:b[0]-2,why:`Former name: ${b[1].toLowerCase()}`});
          else if(a)out.push({c,score:a[0],why:a[1]});
        }
        if(!out.length&&strict&&q.length>3)out=strict.search(q).map(r=>({c:r.item.c,score:40-r.score*20,why:'Similar name'}));
      }
      return out.sort((a,b)=>b.score-a.score||a.c.name.localeCompare(b.c.name));
    },
    suggest(raw){
      const q=core(raw.slice(0,100));
      return loose&&q?[...new Set(loose.search(q).map(r=>r.item.c.name))].slice(0,3):[];
    }
  };
}
