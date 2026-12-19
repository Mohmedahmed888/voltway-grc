// Read-only integration. Spreadsheet ID is stored only in Vercel's environment.
const STATUS = ['Compliant','In Progress','Non-Compliant','Excluded'];
const cell = c => String(c?.f ?? c?.v ?? '').trim().replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,'[email hidden]');
const value = c => c?.v == null ? '' : c.v;
const num = c => { const n=Number(value(c)); return Number.isFinite(n) ? n : 0; };
async function readRange(id, sheet, range, headers) {
  const url = new URL('https://docs.google.com/spreadsheets/d/' + encodeURIComponent(id) + '/gviz/tq');
  url.search = new URLSearchParams({sheet,range,headers:String(headers),tqx:'out:json;responseHandler:voltwayData',tq:'select *'});
  const response = await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(8000)});
  if (!response.ok) throw new Error('Sheet unavailable');
  const raw=await response.text(), prefix='voltwayData(', start=raw.indexOf(prefix), end=raw.lastIndexOf(')');
  if (start<0 || end<start) throw new Error('Unexpected response');
  const body=JSON.parse(raw.slice(start+prefix.length,end));
  if(body.status!=='ok'||!body.table?.rows) throw new Error('Invalid sheet response');
  return { columns:body.table.cols.map((c,i)=>c.label||c.id||String(i+1)), rows:body.table.rows.map(r=>r.c||[]) };
}
async function loadState(id) {
  const [soa,register,figures]=await Promise.all([
    readRange(id,'SoA','A10:O',1),
    readRange(id,'Risk Register','A5:X',1),
    readRange(id,'Compliance Dashboard','C5:C11',0)
  ]);
  const controls=soa.rows.filter(r=>/^\d+\.\d+(?:\s|$)/.test(cell(r[1])));
  const risks=register.rows.filter(r=>/^R-\d+/i.test(cell(r[0])));
  if(!controls.length||!risks.length||figures.rows.length<7) throw new Error('Workbook layout changed');
  const f=figures.rows;
  const table=(source, rows)=>({columns:source.columns,rows:rows.map(r=>source.columns.map((_,i)=>cell(r[i])))});
  return {ok:true,updatedAt:new Date().toISOString(),controls:table(soa,controls),risks:table(register,risks),
    dashboard:{applicable:num(f[0][0]),compliant:num(f[1][0]),inProgress:num(f[2][0]),nonCompliant:num(f[3][0]),excluded:num(f[4][0]),share:num(f[6][0])},
    riskSummary:{high:risks.filter(r=>cell(r[7]).toLowerCase()==='high').length,medium:risks.filter(r=>cell(r[7]).toLowerCase()==='medium').length,low:risks.filter(r=>cell(r[7]).toLowerCase()==='low').length,overdue:risks.filter(r=>cell(r[22]).startsWith('OVERDUE')).length}};
}
let pending=null, cached=null, fetchedAt=0;
module.exports=async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({ok:false,error:'Read-only endpoint'});}
  const id=process.env.VOLTWAY_SHEET_ID;
  if(!id||!/^[a-zA-Z0-9_-]+$/.test(id))return res.status(503).json({ok:false,error:'Sheet connection not configured'});
  try{
    if(cached&&Date.now()-fetchedAt<850)return res.status(200).json(cached);
    if(!pending)pending=loadState(id).then(data=>{cached=data;fetchedAt=Date.now();return data;}).finally(()=>{pending=null;});
    return res.status(200).json(await pending);
  }catch(_){return res.status(502).json({ok:false,error:'Could not read the workbook. Check access and layout.'});}
};
