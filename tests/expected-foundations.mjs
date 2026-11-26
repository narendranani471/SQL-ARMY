// Independent JavaScript expectations: no SQL is run or parsed here.
export default function expectedFoundations(data) {
  const records = data.tables.training_reports.rows.map(r => ({
    id:r[0],title:r[1],district:r[2],category:r[3],date:r[4],severity:r[5],
    status:r[6],loss:r[7],officer:r[8],notes:r[9]
  }));
  const districts=['Harbor','Central','East','North'];
  const statuses=['Open','Review','Closed','Pending'];
  const result=new Map();
  const text=(a,b)=>a<b?-1:a>b?1:0;
  const byId=(a,b)=>a.id-b.id;
  const set=(family,v,columns,values)=>result.set(37+family*4+v,{columns,values});
  districts.forEach((district,v)=>set(0,v,['ReportID','Title','Status'],records.filter(r=>r.district===district).sort(byId).map(r=>[r.id,r.title,r.status])));
  [2,4,6,8].forEach((threshold,v)=>set(1,v,['ReportID','Severity'],records.filter(r=>r.severity>=threshold).sort((a,b)=>b.severity-a.severity||byId(a,b)).map(r=>[r.id,r.severity])));
  statuses.forEach((status,v)=>set(2,v,['ReportID','District','Status'],records.filter(r=>r.status!==status).sort(byId).map(r=>[r.id,r.district,r.status])));
  [[0,100],[100,400],[400,1000],[1000,2400]].forEach(([low,high],v)=>set(3,v,['ReportID','LossAmount'],records.filter(r=>r.loss>=low&&r.loss<=high).sort((a,b)=>a.loss-b.loss||byId(a,b)).map(r=>[r.id,r.loss])));
  [['Theft','Damage'],['Damage','Delivery'],['Delivery','Fraud'],['Fraud','Theft']].forEach((categories,v)=>set(4,v,['ReportID','Category','Title'],records.filter(r=>categories.includes(r.category)).sort(byId).map(r=>[r.id,r.category,r.title])));
  districts.forEach((district,v)=>set(5,v,['ReportID','Severity','LossAmount'],records.filter(r=>r.district===district&&r.severity>=4&&r.loss>0).sort(byId).map(r=>[r.id,r.severity,r.loss])));
  districts.forEach((district,v)=>set(6,v,['ReportID','Status','Severity'],records.filter(r=>r.district===district&&(r.status==='Open'||r.severity>=7)).sort(byId).map(r=>[r.id,r.status,r.severity])));
  [['Open','Review'],['Review','Closed'],['Closed','Pending'],['Pending','Open']].forEach((excluded,v)=>set(7,v,['ReportID','Status'],records.filter(r=>!excluded.includes(r.status)).sort(byId).map(r=>[r.id,r.status])));
  ['wallet','bicycle','parcel','device'].forEach((word,v)=>set(8,v,['ReportID','Title'],records.filter(r=>r.title.includes(word)).sort(byId).map(r=>[r.id,r.title])));
  ['A','B','C','D'].forEach((letter,v)=>set(9,v,['ReportID','AssignedOfficer'],records.filter(r=>r.officer?.startsWith(letter)).sort((a,b)=>text(a.officer,b.officer)||byId(a,b)).map(r=>[r.id,r.officer])));
  [['Notes','notes',true],['Notes','notes',false],['AssignedOfficer','officer',true],['AssignedOfficer','officer',false]].forEach(([column,key,missing],v)=>set(10,v,['ReportID','Title',column],records.filter(r=>(r[key]===null)===missing).sort(byId).map(r=>[r.id,r.title,r[key]])));
  [3,4,6,8].forEach((threshold,v)=>set(11,v,['ReportID','Severity','DispatchClass'],[...records].sort(byId).map(r=>[r.id,r.severity,r.severity>=threshold?'Priority':'Routine'])));
  districts.forEach((district,v)=>set(12,v,['ReportID','NoteText'],records.filter(r=>r.district===district).sort(byId).map(r=>[r.id,r.notes??'No note recorded'])));
  statuses.forEach((status,v)=>{
    const unique=[...new Set(records.filter(r=>r.status===status).map(r=>JSON.stringify([r.district,r.category])))].map(JSON.parse).sort((a,b)=>text(a[0],b[0])||text(a[1],b[1]));
    set(13,v,['District','Category'],unique);
  });
  [3,5,7,10].forEach((limit,v)=>set(14,v,['ReportID','Severity','LossAmount'],[...records].sort((a,b)=>b.severity-a.severity||b.loss-a.loss||byId(a,b)).slice(0,limit).map(r=>[r.id,r.severity,r.loss])));
  [0,5,10,15].forEach((offset,v)=>set(15,v,['ReportID','Title','ReportedAt'],[...records].sort(byId).slice(offset,offset+5).map(r=>[r.id,r.title,r.date])));
  [10,25,50,75].forEach((percent,v)=>set(16,v,['ReportID','LossAmount','EstimatedRecovery'],records.filter(r=>r.loss>0).sort(byId).map(r=>[r.id,r.loss,Math.round(r.loss*percent)/100])));
  districts.forEach((district,v)=>set(17,v,['ReportID','OfficerKey','TitleLength'],records.filter(r=>r.district===district).sort(byId).map(r=>[r.id,r.officer?.toLowerCase()??null,r.title.length])));
  ['2026-07','2026-08','2026-09','2026-10'].forEach((month,v)=>set(18,v,['ReportID','ReportMonth'],records.filter(r=>r.date.slice(0,7)===month).sort(byId).map(r=>[r.id,r.date.slice(0,7)])));
  [1,3,7,14].forEach((days,v)=>set(19,v,['ReportID','FollowUpDate'],[...records].sort(byId).map(r=>{
    const date=new Date(r.date.slice(0,10)+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+days);return[r.id,date.toISOString().slice(0,10)];
  })));
  districts.forEach((district,v)=>{
    const subset=records.filter(r=>r.district===district),sum=subset.reduce((a,r)=>a+r.loss,0);
    set(20,v,['ReportCount','TotalLoss','AverageLoss'],[[subset.length,sum,Math.round(sum/subset.length*100)/100]]);
  });
  const grouped=new Map();
  for(const r of records){const key=JSON.stringify([r.district,r.category]);const g=grouped.get(key)??[r.district,r.category,0,0];g[2]++;g[3]+=r.loss;grouped.set(key,g);}
  [1500,1900,2500,3500].forEach((minimum,v)=>set(21,v,['District','Category','ReportCount','TotalLoss'],[...grouped.values()].filter(g=>g[3]>=minimum).sort((a,b)=>b[3]-a[3]||text(a[0],b[0])||text(a[1],b[1]))));
  return result;
}
