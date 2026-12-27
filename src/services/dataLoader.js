import Papa from 'papaparse';
export async function loadCompanies(){
  const r=await fetch(`${import.meta.env.BASE_URL}data/companies.csv`);
  if(!r.ok) throw new Error(`CSV request failed (${r.status})`);
  const {data}=Papa.parse(await r.text(),{header:true,skipEmptyLines:true});
  if(!data[0]?.company_number) throw new Error('CSV is missing the expected columns');
  return data;
}
