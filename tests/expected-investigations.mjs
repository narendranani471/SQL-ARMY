// Expected answers are derived from fixture records in JavaScript, independently of SQL.
export default function expectedInvestigations(data) {
  const people=data.tables.casework_people.rows;
  const incidents=data.tables.casework_incidents.rows;
  const assignments=data.tables.casework_assignments.rows;
  const payments=data.tables.casework_payments.rows;
  const districts=['Harbor','Central','North','East'];
  const categories=['Theft','Fraud','Vandalism','Burglary'];
  const methods=['Card','Cash','Transfer','Voucher'];
  const cmp=(a,b)=>a<b?-1:a>b?1:0;
  const personById=new Map(people.map(r=>[r[0],r]));
  const incidentById=new Map(incidents.map(r=>[r[0],r]));
  const result=new Map();let id=125;
  const add=(columns,values)=>result.set(id++,{columns,values});
  const sum=rows=>rows.reduce((s,r)=>s+r[3],0);
  const groups=(rows,key)=>{
    const map=new Map();for(const row of rows){const k=key(row);if(!map.has(k))map.set(k,[]);map.get(k).push(row);}return map;
  };
  for(const method of methods)add(['PaymentID','Name','Amount'],payments.filter(r=>r[4]===method&&r[6]==='Complete').sort((a,b)=>a[0]-b[0]).map(r=>[r[0],personById.get(r[1])[1],r[3]]));
  for(const district of districts)add(['Name','ReportCount'],people.filter(r=>r[2]===district&&r[3]==='Resident').sort((a,b)=>cmp(a[1],b[1])).map(r=>[r[1],incidents.filter(i=>i[1]===r[0]).length]));
  for(const district of districts){
    const residents=people.filter(r=>r[2]===district&&r[3]==='Resident');const rows=[];
    for(const a of residents)for(const b of residents)if(a[0]<b[0])rows.push([a[0],a[1],b[0],b[1]]);
    add(['FirstID','FirstName','SecondID','SecondName'],rows.sort((a,b)=>a[0]-b[0]||a[2]-b[2]));
  }
  for(const district of districts)add(['Category','IncidentCount','AverageSeverity'],[...groups(incidents.filter(r=>r[3]===district),r=>r[2])].sort((a,b)=>cmp(a[0],b[0])).map(([key,rs])=>[key,rs.length,Math.round(rs.reduce((s,r)=>s+r[5],0)/rs.length*100)/100]));
  for(const severity of [2,3,4,5])add(['Status','IncidentCount'],[...groups(incidents.filter(r=>r[5]>=severity),r=>r[6])].map(([key,rs])=>[key,rs.length]).sort((a,b)=>b[1]-a[1]||cmp(a[0],b[0])));
  for(const amount of [100,150,200,250])add(['PersonID','Name','TotalAmount'],[...groups(payments.filter(r=>r[6]==='Complete'),r=>r[1])].map(([key,rs])=>[key,personById.get(key)[1],sum(rs)]).filter(r=>r[2]>=amount).sort((a,b)=>b[2]-a[2]||a[0]-b[0]));
  for(const district of districts){const subset=payments.filter(r=>personById.get(r[1])[2]===district);add(['CompleteCount','PendingCount','ReversedCount'],[['Complete','Pending','Reversed'].map(status=>subset.filter(r=>r[6]===status).length)]);}
  for(const category of categories){
    const ids=new Set(incidents.filter(i=>i[2]===category&&i[1]!==null&&assignments.some(a=>a[1]===i[0])).map(i=>i[1]));
    add(['PersonID','Name'],[...ids].sort((a,b)=>a-b).map(n=>[n,personById.get(n)[1]]));
  }
  for(const method of methods){const ids=new Set(payments.filter(p=>p[4]===method).map(p=>p[1]));add(['PersonID','Name'],people.filter(p=>ids.has(p[0])).sort((a,b)=>a[0]-b[0]).map(p=>[p[0],p[1]]));}
  for(const cutoff of ['2026-03-08','2026-03-12','2026-03-16','2026-03-20'])add(['IncidentID','Category'],incidents.filter(i=>assignments.some(a=>a[1]===i[0]&&a[3]>=cutoff)).sort((a,b)=>a[0]-b[0]).map(i=>[i[0],i[2]]));
  for(const threshold of [50,100,150,200])add(['PersonID','Name'],people.filter(r=>r[3]==='Resident'&&!payments.some(p=>p[1]===r[0]&&p[6]==='Complete'&&p[3]>=threshold)).sort((a,b)=>a[0]-b[0]).map(r=>[r[0],r[1]]));
  for(const method of methods){const subset=payments.filter(r=>r[4]===method),average=sum(subset)/subset.length;add(['PaymentID','Amount'],subset.filter(r=>r[3]>average).sort((a,b)=>a[0]-b[0]).map(r=>[r[0],r[3]]));}
  for(const district of districts){
    const averages=new Map([...groups(incidents,r=>r[2])].map(([key,rs])=>[key,rs.reduce((s,r)=>s+r[5],0)/rs.length]));
    add(['IncidentID','Category','Severity'],incidents.filter(i=>i[3]===district&&i[5]>averages.get(i[2])).sort((a,b)=>a[0]-b[0]).map(i=>[i[0],i[2],i[5]]));
  }
  for(let n=0;n<4;n++)add(['PersonID'],[...new Set([...incidents.filter(i=>i[2]===categories[n]&&i[1]!==null).map(i=>i[1]),...payments.filter(p=>p[4]===methods[n]).map(p=>p[1])])].sort((a,b)=>a-b).map(n=>[n]));
  for(let n=0;n<4;n++){const payers=new Set(payments.filter(p=>p[4]===methods[n]).map(p=>p[1]));add(['PersonID'],[...new Set(incidents.filter(i=>i[2]===categories[n]&&i[1]!==null&&payers.has(i[1])).map(i=>i[1]))].sort((a,b)=>a-b).map(n=>[n]));}
  for(const district of districts){const payers=new Set(payments.filter(p=>p[6]==='Complete').map(p=>p[1]));add(['PersonID'],people.filter(p=>p[3]==='Resident'&&p[2]===district&&!payers.has(p[0])).sort((a,b)=>a[0]-b[0]).map(p=>[p[0]]));}
  for(const district of districts)add(['IncidentID','Category','Status'],incidents.filter(i=>i[3]===district&&!assignments.some(a=>a[1]===i[0])).sort((a,b)=>a[0]-b[0]).map(i=>[i[0],i[2],i[6]]));
  for(const severity of [2,3,4,5])add(['PaymentID','IncidentID','PaidOn','OccurredOn'],payments.filter(p=>{const i=incidentById.get(p[2]);return i&&i[5]>=severity&&p[5]>i[4];}).sort((a,b)=>a[0]-b[0]).map(p=>[p[0],p[2],p[5],incidentById.get(p[2])[4]]));
  for(const category of categories)add(['PaymentID','Name','District','Amount'],payments.filter(p=>p[6]==='Complete'&&incidentById.get(p[2])?.[2]===category).sort((a,b)=>a[0]-b[0]).map(p=>[p[0],personById.get(p[1])[1],incidentById.get(p[2])[3],p[3]]));
  for(const cutoff of ['2026-03-05','2026-03-10','2026-03-15','2026-03-20'])add(['Category','MinimumSeverity','MaximumSeverity','IncidentCount'],[...groups(incidents.filter(i=>i[4]>=cutoff),i=>i[2])].sort((a,b)=>cmp(a[0],b[0])).map(([key,rs])=>[key,Math.min(...rs.map(r=>r[5])),Math.max(...rs.map(r=>r[5])),rs.length]));
  for(const count of [3,5,7,10])add(['PersonID','PaymentCount','TotalAmount'],[...groups(payments,p=>p[1])].filter(([,rs])=>rs.length>=2).map(([key,rs])=>[key,rs.length,sum(rs)]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]||a[0]-b[0]).slice(0,count));
  for(const district of districts)add(['PersonID','Name','ReportCount','PaidTotal'],people.filter(p=>p[3]==='Resident'&&p[2]===district).sort((a,b)=>a[0]-b[0]).map(p=>[p[0],p[1],incidents.filter(i=>i[1]===p[0]).length,sum(payments.filter(r=>r[1]===p[0]&&r[6]==='Complete'))]));
  return result;
}
