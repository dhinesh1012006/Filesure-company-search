import {Copy,Eye,X} from 'lucide-react';
import {useEffect,useState} from 'react';
export const money=v=>v?'₹'+Number(v).toLocaleString('en-IN'):'Not available';
export const date=v=>v?new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'Not available';
export const FIELDS=[['Company number','company_number'],['Former name','old_name'],['State','state'],['Status','status'],['Incorporated','incorporated',date],['Paid-up capital','paid_up_capital_inr',money]];
export const show=(c,[,k,f])=>f?f(c[k]):c[k]||'None recorded';
const Badge=({s})=><span className={'badge '+(s==='Active'?'ok':s==='Strike Off'?'bad':'')}>{s||'Unknown'}</span>;
function CopyButton({value}){
  const [msg,set]=useState('');
  const copy=()=>navigator.clipboard.writeText(value).then(()=>set('Copied'),()=>set('Copy failed'));
  return <button className="icon" onClick={copy} aria-label={'Copy '+value}><Copy size={16}/><span aria-live="polite">{msg}</span></button>;
}
export function Table({items,picked,toggle,open}){
  return <table><thead><tr>{['Compare','Company','Number','State','Status','Incorporated','Paid-up capital','Actions'].map(h=><th key={h}>{h}</th>)}</tr></thead>
  <tbody>{items.map(({c,why})=>{const on=picked.includes(c);return <tr key={c.company_number}>
    <td data-l="Compare"><input type="checkbox" checked={on} disabled={!on&&picked.length>1} onChange={()=>toggle(c)} aria-label={`Compare ${c.name} ${c.company_number}`}/></td>
    <td data-l="Company"><b>{c.name}</b>{c.old_name&&<small>Formerly {c.old_name}</small>}{why&&<em>{why}</em>}</td>
    <td data-l="Number">{c.company_number}</td><td data-l="State">{c.state}</td><td data-l="Status"><Badge s={c.status}/></td>
    <td data-l="Incorporated">{date(c.incorporated)}</td><td data-l="Capital">{money(c.paid_up_capital_inr)}</td>
    <td data-l="Actions"><button className="icon" onClick={()=>open(c)} aria-label={'View '+c.name}><Eye size={16}/></button><CopyButton value={c.company_number}/></td>
  </tr>})}</tbody></table>;
}
export function Details({c,close}){
  useEffect(()=>{const k=e=>e.key==='Escape'&&close();addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[close]);
  return <aside className="panel" role="dialog" aria-label="Company details"><button className="icon" autoFocus onClick={close} aria-label="Close"><X/></button>
    <h2>{c.name}</h2><Badge s={c.status}/><dl>{FIELDS.map(f=><div key={f[1]}><dt>{f[0]}</dt><dd>{show(c,f)}</dd></div>)}</dl><CopyButton value={c.company_number}/></aside>;
}
