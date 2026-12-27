import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {Building2,Search} from 'lucide-react';
import useDebounce from '../hooks/useDebounce.js';
import {highlight,nextIndex} from '../services/autocomplete.js';
const Mark=({text,q})=>highlight(text,q).map((p,i)=>p.hit?<mark key={i} className="bg-teal-100 text-teal-900">{p.text}</mark>:p.text);
export default function Autocomplete({value,onChange,getSuggestions,onSelect,onSubmit}){
  const [open,setOpen]=useState(false),[active,setActive]=useState(-1);
  const box=useRef(),id=useId(),q=useDebounce(value);
  const all=useMemo(()=>getSuggestions(q),[q,getSuggestions]);
  const items=all.slice(0,8),count=items.length?items.length+1:0;
  const shown=open&&value.trim()!==''&&q===value;
  useEffect(()=>setActive(-1),[q,getSuggestions]);
  useEffect(()=>{const out=e=>!box.current.contains(e.target)&&setOpen(false);document.addEventListener('pointerdown',out);return()=>document.removeEventListener('pointerdown',out)},[]);
  useEffect(()=>{document.getElementById(`${id}-${active}`)?.scrollIntoView({block:'nearest'})},[active,id]);
  const choose=i=>{setOpen(false);if(i>=0&&i<items.length)onSelect(items[i].c);else onSubmit(value)};
  const keys=e=>{
    if(e.key==='Escape'){e.preventDefault();setOpen(false);setActive(-1)}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setOpen(true);setActive(nextIndex(e.key,active,count))}
    else if(e.key==='Enter'){e.preventDefault();choose(shown?active:-1)}
    else if(e.key==='Tab')setOpen(false);
  };
  const row=i=>({id:`${id}-${i}`,role:'option','aria-selected':active===i,onMouseEnter:()=>setActive(i),onMouseDown:e=>e.preventDefault(),onClick:()=>choose(i)});
  return <div ref={box} className="relative">
    <form onSubmit={e=>{e.preventDefault();choose(-1)}}><Search/>
      <input value={value} maxLength={100} placeholder="Company name or number" role="combobox" aria-label="Search companies" aria-autocomplete="list" aria-expanded={shown} aria-controls={id} aria-activedescendant={shown&&active>=0?`${id}-${active}`:undefined} autoComplete="off"
        onChange={e=>{onChange(e.target.value);setOpen(true)}} onFocus={()=>setOpen(true)} onKeyDown={keys}/>
      {value&&<button type="button" onClick={()=>{onSubmit('');setOpen(false)}}>Clear</button>}<button className="primary">Search</button></form>
    {shown&&<div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left text-slate-700 shadow-xl animate-drop">
      <ul id={id} role="listbox" aria-label="Suggestions" className="m-0 max-h-[60vh] list-none overflow-y-auto p-1">
        {items.map(({c,why},i)=><li key={c.company_number} {...row(i)} className={`flex cursor-pointer gap-3 rounded-xl p-3 ${active===i?'bg-teal-50':''}`}>
          <Building2 className="shrink-0 text-teal-700" size={22}/>
          <div className="min-w-0"><div className="break-words font-semibold text-[#10254C]"><Mark text={c.name} q={q}/></div>
            <div className="text-xs"><Mark text={c.company_number} q={q}/> | {c.state} | {c.status}</div>
            {why&&<div className="text-xs text-teal-700">{why}{why==='Matched former name'&&<>: <Mark text={c.old_name} q={q}/></>}</div>}</div></li>)}
        {items.length>0&&<li {...row(items.length)} className={`cursor-pointer rounded-xl p-3 text-center font-semibold text-teal-700 ${active===items.length?'bg-teal-50':''}`}>View all {all.length} results</li>}
      </ul>
      {!items.length&&<p role="status" className="m-0 p-4">No matching companies. Check the spelling, try the company number or change the filters.</p>}
    </div>}
  </div>;
}
