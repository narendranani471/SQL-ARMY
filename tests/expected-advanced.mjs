// Independently calculate advanced exercise answers from the evidence records.
// No SQL engine or reference-query evaluation is used here.
export default function expectedAdvanced(data) {
  const districts=['Harbor','Central','North','East'];
  const objects=table=>table.rows.map(row=>Object.fromEntries(table.columns.map((column,i)=>[column.name,row[i]])));
  const accounts=objects(data.tables.intel_accounts),transfers=objects(data.tables.intel_transfers),events=objects(data.tables.intel_events);
  const alpha=(a,b)=>a<b?-1:a>b?1:0;
  const round=value=>Math.round((value+Number.EPSILON)*100)/100;
  const sum=rows=>rows.reduce((n,r)=>n+r.Amount,0);
  const group=(rows,key)=>{const result=new Map();for(const row of rows){const value=row[key];if(!result.has(value))result.set(value,[]);result.get(value).push(row);}return result;};
  const history=(a,b)=>a.AccountID-b.AccountID||alpha(a.RecordedAt,b.RecordedAt)||a.TransferID-b.TransferID;
  const eventHistory=(a,b)=>a.AccountID-b.AccountID||alpha(a.OccurredAt,b.OccurredAt)||a.EventID-b.EventID;
  const days=(later,earlier)=>(Date.parse(later.slice(0,10)+'T00:00:00Z')-Date.parse(earlier.slice(0,10)+'T00:00:00Z'))/86400000;
  const expected=new Map();
  districts.forEach((district,d)=>{
    const aa=accounts.filter(a=>a.District===district).sort((a,b)=>a.AccountID-b.AccountID),ids=new Set(aa.map(a=>a.AccountID));
    const tt=transfers.filter(t=>ids.has(t.AccountID)),ee=events.filter(e=>ids.has(e.AccountID));
    const complete=tt.filter(t=>t.Status==='Complete');
    const histories=group([...tt].sort(history),'AccountID');
    const eventHistories=group([...ee].sort(eventHistory),'AccountID');
    const totals=[...group(complete,'AccountID')].map(([AccountID,rows])=>({AccountID,TotalAmount:sum(rows)}));
    const sortedTotals=[...totals].sort((a,b)=>b.TotalAmount-a.TotalAmount||a.AccountID-b.AccountID);
    const put=(family,columns,values)=>expected.set(213+family*4+d,{columns,values});
    const totalAverage=totals.reduce((n,t)=>n+t.TotalAmount,0)/totals.length;
    put(0,['AccountID','TotalAmount'],sortedTotals.filter(t=>t.TotalAmount>totalAverage).map(t=>[t.AccountID,t.TotalAmount]));
    put(1,['Name','TotalAmount','AlertCount'],aa.filter(a=>totals.some(t=>t.AccountID===a.AccountID)&&ee.some(e=>e.AccountID===a.AccountID&&e.EventType==='Alert')).sort((a,b)=>alpha(a.Name,b.Name)).map(a=>[a.Name,totals.find(t=>t.AccountID===a.AccountID).TotalAmount,ee.filter(e=>e.AccountID===a.AccountID&&e.EventType==='Alert').length]));
    put(2,['TransferID','AccountID','Amount'],tt.filter(t=>t.Amount>sum(histories.get(t.AccountID))/histories.get(t.AccountID).length).sort((a,b)=>a.TransferID-b.TransferID).map(t=>[t.TransferID,t.AccountID,t.Amount]));
    put(3,['AccountID','Name'],aa.filter(a=>ee.some(e=>e.AccountID===a.AccountID&&e.EventType==='Alert')&&!tt.some(t=>t.AccountID===a.AccountID&&t.Status==='Review')).map(a=>[a.AccountID,a.Name]));
    put(4,['AccountID','TransferID','Amount','RecordedAt'],[...histories.values()].map(rows=>rows.at(-1)).map(t=>[t.AccountID,t.TransferID,t.Amount,t.RecordedAt]));
    put(5,['AccountID','TotalAmount','Standing'],sortedTotals.map(t=>[t.AccountID,t.TotalAmount,sortedTotals.findIndex(x=>x.TotalAmount===t.TotalAmount)+1]));
    const amounts=[...new Set(tt.map(t=>t.Amount))].sort((a,b)=>b-a);
    put(6,['TransferID','Amount','AmountRank'],[...tt].sort((a,b)=>b.Amount-a.Amount||a.TransferID-b.TransferID).map(t=>[t.TransferID,t.Amount,amounts.indexOf(t.Amount)+1]));
    const queueOrder=[...aa].sort((a,b)=>b.RiskScore-a.RiskScore||a.AccountID-b.AccountID),bucketCount=d+2;
    const sizes=Array.from({length:bucketCount},(_,i)=>Math.floor(aa.length/bucketCount)+(i<aa.length%bucketCount?1:0));
    let position=0;const queued=[];sizes.forEach((size,i)=>{for(let j=0;j<size;j++){const a=queueOrder[position++];queued.push([a.AccountID,a.RiskScore,i+1]);}});
    put(7,['AccountID','RiskScore','QueueNumber'],queued);
    put(8,['TransferID','AccountID','Amount','AmountChange'],[...histories.values()].flatMap(rows=>rows.map((t,i)=>[t.TransferID,t.AccountID,t.Amount,t.Amount-(rows[i-1]?.Amount??0)])));
    put(9,['TransferID','AccountID','RecordedAt','NextRecordedAt'],[...histories.values()].flatMap(rows=>rows.map((t,i)=>[t.TransferID,t.AccountID,t.RecordedAt,rows[i+1]?.RecordedAt??null])));
    put(10,['TransferID','AccountID','Amount','RunningAmount'],[...group([...complete].sort(history),'AccountID').values()].flatMap(rows=>{let running=0;return rows.map(t=>[t.TransferID,t.AccountID,t.Amount,running+=t.Amount]);}));
    put(11,['TransferID','AccountID','MovingAverage'],[...histories.values()].flatMap(rows=>rows.map((t,i)=>{const frame=rows.slice(Math.max(0,i-d-1),i+1);return[t.TransferID,t.AccountID,round(sum(frame)/frame.length)];})));
    put(12,['TransferID','Amount','DistrictPercent'],[...complete].sort((a,b)=>a.TransferID-b.TransferID).map(t=>[t.TransferID,t.Amount,round(100*t.Amount/sum(complete))]));
    put(13,['EventID','AccountID','GapDays'],[...eventHistories.values()].flatMap(rows=>rows.map((e,i)=>[e.EventID,e.AccountID,i?days(e.OccurredAt,rows[i-1].OccurredAt):null])));
    put(14,['TransferID','AccountID','FirstAmount','LastAmount'],[...histories.values()].flatMap(rows=>rows.map(t=>[t.TransferID,t.AccountID,rows[0].Amount,rows.at(-1).Amount])));
    put(15,['AccountID','TransferCount','CompleteCount','CompletionPercent'],aa.map(a=>{const rows=histories.get(a.AccountID)||[],count=rows.filter(t=>t.Status==='Complete').length;return[a.AccountID,rows.length,count,rows.length?round(100*count/rows.length):0];}));
    put(16,['AccountID','LongestGapDays'],[...histories].filter(([,rows])=>rows.length>1).map(([id,rows])=>[id,Math.max(...rows.slice(1).map((t,i)=>days(t.RecordedAt,rows[i].RecordedAt)))]));
    put(17,['Merchant','TransferID','Amount'],[...group(tt,'Merchant')].sort((a,b)=>alpha(a[0],b[0])).flatMap(([merchant,rows])=>[...rows].sort((a,b)=>b.Amount-a.Amount||a.TransferID-b.TransferID).slice(0,d+1).map(t=>[merchant,t.TransferID,t.Amount])));
    put(18,['TransferID','AccountID','Status'],[...histories.values()].map(rows=>rows.at(-1)).map(t=>[t.TransferID,t.AccountID,t.Status]));
    const merchants=[...group(complete,'Merchant')].map(([name,rows])=>({name,total:sum(rows)})).sort((a,b)=>b.total-a.total||alpha(a.name,b.name));
    put(19,['Merchant','MerchantTotal','DistrictShare'],[[merchants[0].name,merchants[0].total,round(100*merchants[0].total/sum(complete))]]);
    put(20,['AccountID','AccessEventID','AlertEventID'],[...eventHistories.values()].flatMap(rows=>rows.flatMap((e,i)=>e.EventType==='Access'&&rows[i+1]?.EventType==='Alert'?[[e.AccountID,e.EventID,rows[i+1].EventID]]:[])));
    put(21,['Day','TransferCount'],Array.from({length:7+d},(_,i)=>{const day=`2026-03-${String(i+1).padStart(2,'0')}`;return[day,tt.filter(t=>t.RecordedAt.slice(0,10)===day).length];}));
  });
  return expected;
}
