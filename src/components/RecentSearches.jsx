import {useState} from 'react';
import {Clock,X} from 'lucide-react';
export default function RecentSearches({items,onPick,onRemove,onClear}){
  const [open,setOpen]=useState(false);
  return <aside className="history" aria-label="Recent searches">
    <button className="history-toggle" aria-expanded={open} onClick={()=>setOpen(!open)}><Clock size={16}/> Recent searches ({items.length})</button>
    <div className={'history-body'+(open?' show':'')}>
      <h3>Recent searches</h3>
      {!items.length&&<p>Your searches will appear here.</p>}
      <ul>{items.map(q=><li key={q}>
        <button className="pick" title={q} onClick={()=>{setOpen(false);onPick(q)}}><Clock size={14}/><span>{q}</span></button>
        <button className="del" aria-label={'Delete search '+q} onClick={()=>onRemove(q)}><X size={14}/></button></li>)}</ul>
      {items.length>0&&<button onClick={onClear}>Clear history</button>}
    </div>
  </aside>;
}
