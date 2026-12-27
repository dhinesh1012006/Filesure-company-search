import {useCallback,useEffect,useMemo,useState} from 'react';
import Fuse from 'fuse.js';
import {Building2,SlidersHorizontal} from 'lucide-react';
import {loadCompanies} from './services/dataLoader.js';
import {createEngine} from './services/searchEngine.js';
import RecentSearches from './components/RecentSearches.jsx';
import {addSearch,readHistory,writeHistory} from './services/history.js';
import Autocomplete from './components/Autocomplete.jsx';
import {autocomplete} from './services/autocomplete.js';
import {Table,Details,FIELDS,show} from './components/Results.jsx';
const SIZE=10;
export default function App(){
  const [rows,setRows]=useState(null),[error,setError]=useState(''),[view,setView]=useState('search');
  const [text,setText]=useState(''),[query,setQuery]=useState(''),[state,setState]=useState(''),[status,setStatus]=useState('');
  const [sort,setSort]=useState('relevance'),[page,setPage]=useState(1),[picked,setPicked]=useState([]),[open,setOpen]=useState(null);
  const [recent,setRecent]=useState(readHistory),[drawer,setDrawer]=useState(false);
  const load=()=>{setError('');loadCompanies().then(setRows,e=>setError(e.message))};
  useEffect(load,[]);
  const engine=useMemo(()=>rows&&createEngine(rows,Fuse),[rows]);
  const found=useMemo(()=>!engine?[]:query?autocomplete(rows,engine,query):rows.map(c=>({c})),[engine,query]);
  const getSuggestions=useCallback(q=>engine?autocomplete(rows,engine,q,{state,status}):[],[rows,engine,state,status]);
  const list=useMemo(()=>{
    const out=found.filter(({c})=>(!state||c.state===state)&&(!status||c.status===status));
    const by={name:(a,b)=>a.c.name.localeCompare(b.c.name),newest:(a,b)=>b.c.incorporated.localeCompare(a.c.incorporated),capital:(a,b)=>b.c.paid_up_capital_inr-a.c.paid_up_capital_inr}[sort];
    return by?[...out].sort(by):out;
  },[found,state,status,sort]);
  useEffect(()=>writeHistory(recent),[recent]);
  const remember=q=>setRecent(list=>addSearch(list,q));
  const run=value=>{
    const v=value.trim().slice(0,100);setText(v);setQuery(v);setPage(1);setView('search');remember(v);
  };
  const rerun=q=>{setState('');setStatus('');setDrawer(false);setOpen(null);run(q)};
  const toggle=c=>setPicked(p=>p.includes(c)?p.filter(x=>x!==c):[...p,c].slice(0,2));
  const select=(label,key,value,set)=><label>{label}<select value={value} onChange={e=>{set(e.target.value);setPage(1)}}><option value="">All</option>{[...new Set(rows.map(c=>c[key]))].sort().map(o=><option key={o}>{o}</option>)}</select></label>;
  if(error)return <main role="alert"><h2>Company data didn’t load</h2><p>{error}</p><button className="primary" onClick={load}>Try again</button></main>;
  if(!rows)return <main role="status">Loading companies…</main>;
  const pages=Math.max(1,Math.ceil(list.length/SIZE));
  return <>
    <nav><strong><Building2/> FileSure</strong>{[['search','Company search'],['compare',`Compare (${picked.length})`],['about','About']].map(([v,l])=><button key={v} aria-current={view===v?'page':undefined} onClick={()=>setView(v)}>{l}</button>)}</nav>
    <div className="shell">
    <RecentSearches items={recent} onPick={rerun} onRemove={q=>setRecent(l=>l.filter(x=>x!==q))} onClear={()=>setRecent([])}/>
    <div>
    {view==='search'&&<main>
      <header><h1>Find the right company.</h1><p>Search by registered name, former name or company number, even with a spelling mistake.</p>
        <Autocomplete value={text} onChange={setText} getSuggestions={getSuggestions} onSelect={c=>{remember(text);setOpen(c)}} onSubmit={run}/></header>
      <button className="toggle" aria-expanded={drawer} onClick={()=>setDrawer(!drawer)}><SlidersHorizontal size={16}/> Filters</button>
      <div className="layout">
        <aside className={'filters'+(drawer?' show':'')}><h3>Filters</h3>{select('Registered state','state',state,setState)}{select('Company status','status',status,setStatus)}
          <button onClick={()=>{setState('');setStatus('');setPage(1)}}>Clear all</button><button className="toggle" onClick={()=>setDrawer(false)}>Show results</button></aside>
        <section><div className="bar"><h2>{list.length} companies</h2><label>Sort <select value={sort} onChange={e=>{setSort(e.target.value);setPage(1)}}><option value="relevance">Relevance</option><option value="name">Name</option><option value="newest">Newest</option><option value="capital">Capital</option></select></label></div>
          {list.length?<><Table items={list.slice((page-1)*SIZE,page*SIZE)} {...{picked,toggle}} open={setOpen}/>
            <div className="bar"><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>Page {page} of {pages}<button disabled={page===pages} onClick={()=>setPage(page+1)}>Next</button></div></>
          :<div className="empty"><h3>No matching companies</h3><p>{found.length?'Your filters hide all matches. Clear the filters.':'Check the spelling, use a shorter name, or enter the full company number.'}</p>
            {!found.length&&engine.suggest(query).map(s=><button key={s} onClick={()=>run(s)}>{s}</button>)}</div>}
        </section></div></main>}
    {view==='compare'&&<main><h2>Compare companies</h2>{picked.length<2?<p>Tick two companies in the search results.</p>:
      <div className="scroll"><table className="cmp"><thead><tr><th>Details</th>{picked.map(c=><th key={c.company_number}>{c.name} <button onClick={()=>toggle(c)}>Remove</button></th>)}</tr></thead>
      <tbody>{FIELDS.map(f=><tr key={f[1]}><th>{f[0]}</th>{picked.map(c=><td key={c.company_number} className={picked[0][f[1]]!==picked[1][f[1]]?'diff':''}>{show(c,f)}</td>)}</tr>)}</tbody></table></div>}</main>}
    {view==='about'&&<main><h2>About FileSure</h2><p>A search tool over {rows.length} fictional companies, built for an assessment. Data is loaded in your browser.</p></main>}
    </div></div>
    {open&&<Details c={open} close={()=>setOpen(null)}/>}
  </>;
}
