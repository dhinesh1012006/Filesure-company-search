const KEY='recent',MAX=10;
export function addSearch(list,query){
  const q=query.trim().slice(0,100);
  if(!q)return list;
  return [q,...list.filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,MAX);
}
export function readHistory(){
  try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()).slice(0,MAX):[]}catch{return []}
}
export function writeHistory(list){
  try{localStorage.setItem(KEY,JSON.stringify(list))}catch{/* storage blocked or full */}
}
