import {readFileSync} from 'node:fs';
import {createEngine} from '../src/services/searchEngine.js';
// Simple split is safe for this CSV. Fuse is not exercised here.
const [head,...lines]=readFileSync(new URL('../public/data/companies.csv',import.meta.url),'utf8').trim().split(/\r?\n/);
const rows=lines.map(l=>Object.fromEntries(l.split(',').map((v,i)=>[head.split(',')[i],v])));
const e=createEngine(rows);
for(const q of ['Chandika Textiles Private Limited','chandika textiles pvt. ltd','Chandika Textils','Chandkia Textiles','Everline Foods','U63241UP2023PTC100000','U63241UP2023PTC100001','Bluepek Infra','zzzz unrelated','', 'a'.repeat(5000)]){
  const r=e.search(q);
  console.log(JSON.stringify(q.slice(0,40)),r.length,r.slice(0,2).map(x=>`${x.c.name} [${x.why}]`).join(' | '));
}
