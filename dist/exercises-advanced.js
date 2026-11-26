/* Original advanced investigations. All evidence is fictional and deterministic. */
(() => {
  const data = window.SQLPD_DATA;
  const districts = ['Harbor', 'Central', 'North', 'East'];
  const names = ['Ari Moss','Bea Linden','Cai Wells','Dara Finch','Emil Shaw','Faye Reed','Gus Vale','Hana Cole','Ivo Hart','Jaya Marsh','Kian Snow','Lila Stone','Milo Ash','Nia Birch','Omar Frost','Pia Grove','Quin Lane','Rhea Park','Sami Bell','Tara Elm','Uma West','Vik Pine','Wren Lake','Xena Clay','Yuri Hale','Zara Bloom','Ansel Cove','Briar Ford','Cleo Oaks','Dev Rowan','Esme Brook','Finn Moss'];
  const accounts = [], transfers = [], events = [];
  const date = (day, hour = '09:00') => `2026-03-${String(day).padStart(2,'0')} ${hour}`;
  let transferId = 1, eventId = 1;
  districts.forEach((district, d) => {
    for(let a=1;a<=8;a++) {
      const accountId=1000+d*100+a;
      accounts.push([accountId,names[d*8+a-1],district,15+((a*13+d*7)%75)]);
      if(a<8) {
        const count=4+a%3;
        for(let j=0;j<count;j++) {
          const statusCode=(j+a%3+d)%5;
          transfers.push([transferId++,accountId,[20,60,40,100,60,120][j]+(a%3)*10+d*5,a===6&&j===0?null:statusCode===0?'Review':statusCode===1?'Pending':'Complete',date(1+[0,1,1,4,7,7][j]+a%2+d,['08:00','09:00','09:00','10:00','12:00','12:00'][j]),['Quay Books','Cedar Tools','Beacon Goods'][(j+a+d)%3]]);
        }
      }
      const types=a%3===0?['Access','Review','Alert']:['Access','Alert','Close'];
      for(let j=0;j<3;j++) events.push([eventId++,accountId,types[j],date(1+[0,1+a%2,5][j]+d,['08:00','09:00','10:00'][j])]);
      if(a%4===0) events.push([eventId++,accountId,'Alert',date(8+d,'20:00')]);
    }
  });
  Object.assign(data.tables,{
    intel_accounts:{columns:[{name:'AccountID',type:'INTEGER'},{name:'Name',type:'TEXT'},{name:'District',type:'TEXT'},{name:'RiskScore',type:'INTEGER'}],rows:accounts},
    intel_transfers:{columns:[{name:'TransferID',type:'INTEGER'},{name:'AccountID',type:'INTEGER'},{name:'Amount',type:'INTEGER'},{name:'Status',type:'TEXT'},{name:'RecordedAt',type:'TEXT'},{name:'Merchant',type:'TEXT'}],rows:transfers},
    intel_events:{columns:[{name:'EventID',type:'INTEGER'},{name:'AccountID',type:'INTEGER'},{name:'EventType',type:'TEXT'},{name:'OccurredAt',type:'TEXT'}],rows:events}
  });
  const families = [
    {
      title:'Above the district baseline',topic:'CTE summaries and scalar averages',chapter:'Analytical investigations',
      brief:d=>`In ${d}, total each account's Complete Amount in intel_transfers. Keep accounts whose total exceeds the average of those account totals (only accounts with Complete transfers enter the average). Return AccountID and TotalAmount, largest total first, then AccountID. Use intel_accounts.District and join on AccountID.`,
      sql:d=>`WITH totals AS (SELECT t.AccountID, SUM(t.Amount) AS TotalAmount FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' AND t.Status = 'Complete' GROUP BY t.AccountID) SELECT AccountID, TotalAmount FROM totals WHERE TotalAmount > (SELECT AVG(TotalAmount) FROM totals) ORDER BY TotalAmount DESC, AccountID;`,
      hint:'Build one row per account in a CTE before computing AVG(TotalAmount). Averaging raw transfers answers a different question.'
    },
    {
      title:'Separate money from movement',topic:'Pre-aggregate before joining',chapter:'Analytical investigations',
      brief:d=>`For ${d} accounts, combine each account's Complete transfer total with its number of Alert events. Return Name, TotalAmount and AlertCount. Include only accounts with both a Complete transfer and an Alert. Aggregate intel_transfers and intel_events separately before joining intel_accounts on AccountID. Sort Name alphabetically.`,
      sql:d=>`WITH money AS (SELECT AccountID, SUM(Amount) AS TotalAmount FROM intel_transfers WHERE Status = 'Complete' GROUP BY AccountID), alerts AS (SELECT AccountID, COUNT(*) AS AlertCount FROM intel_events WHERE EventType = 'Alert' GROUP BY AccountID) SELECT a.Name, m.TotalAmount, e.AlertCount FROM intel_accounts AS a JOIN money AS m ON m.AccountID = a.AccountID JOIN alerts AS e ON e.AccountID = a.AccountID WHERE a.District = '${d}' ORDER BY a.Name;`,
      hint:'Two summaries prevent a many-to-many join from multiplying transfer amounts by event counts.'
    },
    {
      title:'Unusual for this account',topic:'Correlated average comparison',chapter:'Analytical investigations',
      brief:d=>`Find transfers in ${d} whose Amount is greater than that same account's average Amount across all statuses. Join intel_transfers to intel_accounts on AccountID. Return TransferID, AccountID and Amount, ordered by TransferID.`,
      sql:d=>`SELECT t.TransferID, t.AccountID, t.Amount FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' AND t.Amount > (SELECT AVG(x.Amount) FROM intel_transfers AS x WHERE x.AccountID = t.AccountID) ORDER BY t.TransferID;`,
      hint:'Correlate the inner average with x.AccountID = t.AccountID, not with the whole district.'
    },
    {
      title:'An alert without a review transfer',topic:'EXISTS combined with NOT EXISTS',chapter:'Analytical investigations',
      brief:d=>`From intel_accounts in ${d}, find accounts with at least one Alert in intel_events and no Review-status row in intel_transfers. Accounts with no transfers qualify if they have an Alert. Join logically on AccountID. Return AccountID and Name, sorted by AccountID.`,
      sql:d=>`SELECT a.AccountID, a.Name FROM intel_accounts AS a WHERE a.District = '${d}' AND EXISTS (SELECT 1 FROM intel_events AS e WHERE e.AccountID = a.AccountID AND e.EventType = 'Alert') AND NOT EXISTS (SELECT 1 FROM intel_transfers AS t WHERE t.AccountID = a.AccountID AND t.Status = 'Review') ORDER BY a.AccountID;`,
      hint:'Use two correlated existence checks. Filtering a joined transfer row with Status != Review does not prove that no Review row exists.'
    },
    {
      title:'Latest evidence, one row each',topic:'ROW_NUMBER with deterministic ties',chapter:'Ranking and window functions',
      brief:d=>`For each ${d} account that has transfers, choose its latest intel_transfers row by RecordedAt; when timestamps tie, choose the greater TransferID. Return AccountID, TransferID, Amount and RecordedAt. Join intel_accounts on AccountID and sort the final result by AccountID.`,
      sql:d=>`WITH numbered AS (SELECT t.*, ROW_NUMBER() OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt DESC, t.TransferID DESC) AS Position FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}') SELECT AccountID, TransferID, Amount, RecordedAt FROM numbered WHERE Position = 1 ORDER BY AccountID;`,
      hint:'Number records within each AccountID. Include TransferID DESC in the window ordering to resolve identical timestamps.'
    },
    {
      title:'Rank the completed totals',topic:'RANK with ties and gaps',chapter:'Ranking and window functions',
      brief:d=>`Total Complete intel_transfers Amount for each account in ${d}. Return AccountID, TotalAmount and Standing using RANK over descending totals. Equal totals share a rank and later ranks have gaps. Join intel_accounts on AccountID; sort Standing ascending, then AccountID.`,
      sql:d=>`WITH totals AS (SELECT t.AccountID, SUM(t.Amount) AS TotalAmount FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' AND t.Status = 'Complete' GROUP BY t.AccountID) SELECT AccountID, TotalAmount, RANK() OVER (ORDER BY TotalAmount DESC) AS Standing FROM totals ORDER BY Standing, AccountID;`,
      hint:'Aggregate first. Put only TotalAmount in the rank ordering so accounts with equal totals remain tied.'
    },
    {
      title:'Dense ranks for review amounts',topic:'DENSE_RANK without gaps',chapter:'Ranking and window functions',
      brief:d=>`Take every transfer in ${d}, regardless of Status. Return TransferID, Amount and AmountRank, where DENSE_RANK ranks Amount highest first and equal amounts share a rank without gaps. Join intel_accounts on AccountID. Sort AmountRank, then TransferID.`,
      sql:d=>`SELECT t.TransferID, t.Amount, DENSE_RANK() OVER (ORDER BY t.Amount DESC) AS AmountRank FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' ORDER BY AmountRank, t.TransferID;`,
      hint:'DENSE_RANK advances once per distinct Amount. Keep TransferID only in the final sort, not inside the window.'
    },
    {
      title:'Balance the review queues',topic:'NTILE work allocation',chapter:'Ranking and window functions',
      brief:(d,i)=>`Divide all intel_accounts in ${d} into ${i+2} review queues using NTILE, ordered by RiskScore highest first and AccountID ascending for ties. Return AccountID, RiskScore and QueueNumber. Sort QueueNumber ascending, then RiskScore descending, then AccountID.`,
      sql:(d,i)=>`SELECT AccountID, RiskScore, NTILE(${i+2}) OVER (ORDER BY RiskScore DESC, AccountID) AS QueueNumber FROM intel_accounts WHERE District = '${d}' ORDER BY QueueNumber, RiskScore DESC, AccountID;`,
      hint:'NTILE divides the ordered rows into nearly equal buckets. Earlier buckets receive any extra rows.'
    },
    {
      title:'Compare with the previous transfer',topic:'LAG and change detection',chapter:'Ranking and window functions',
      brief:d=>`For every transfer belonging to ${d} accounts, return TransferID, AccountID, Amount and AmountChange from the immediately previous transfer of that account. Order each account's history by RecordedAt then TransferID, both ascending. Use zero as the previous amount for the first transfer. Join intel_accounts on AccountID; sort final rows by AccountID, RecordedAt, TransferID.`,
      sql:d=>`SELECT t.TransferID, t.AccountID, t.Amount, t.Amount - LAG(t.Amount, 1, 0) OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt, t.TransferID) AS AmountChange FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' ORDER BY t.AccountID, t.RecordedAt, t.TransferID;`,
      hint:'LAG(Amount, 1, 0) returns zero when there is no preceding row. Subtract that value from the current Amount.'
    },
    {
      title:'Find the next timestamp',topic:'LEAD with a NULL boundary',chapter:'Ranking and window functions',
      brief:d=>`For every transfer in ${d}, return TransferID, AccountID, RecordedAt and NextRecordedAt from the next transfer of that account. Order history by RecordedAt then TransferID ascending. The last transfer must have NULL for NextRecordedAt. Join intel_accounts on AccountID; sort final rows by AccountID, RecordedAt, TransferID.`,
      sql:d=>`SELECT t.TransferID, t.AccountID, t.RecordedAt, LEAD(t.RecordedAt) OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt, t.TransferID) AS NextRecordedAt FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' ORDER BY t.AccountID, t.RecordedAt, t.TransferID;`,
      hint:'LEAD uses a NULL default when no following row exists. Match the ordering inside and outside the window.'
    },
    {
      title:'Build the completed running balance',topic:'SUM with an explicit ROWS frame',chapter:'Time series and case synthesis',
      brief:d=>`Keep only Complete transfers for ${d} accounts. Return TransferID, AccountID, Amount and RunningAmount: the sum of completed amounts so far for that account, including the current row. Order by RecordedAt then TransferID. Join intel_accounts on AccountID; sort the final result by AccountID, RecordedAt, TransferID.`,
      sql:d=>`SELECT t.TransferID, t.AccountID, t.Amount, SUM(t.Amount) OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt, t.TransferID ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS RunningAmount FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' AND t.Status = 'Complete' ORDER BY t.AccountID, t.RecordedAt, t.TransferID;`,
      hint:'WHERE removes other statuses before window evaluation. Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.'
    },
    {
      title:'Smooth the transfer history',topic:'Moving average frames',chapter:'Time series and case synthesis',
      brief:(d,i)=>`For all transfers of ${d} accounts, compute a trailing average over the current row and up to ${i+1} preceding rows of the same account. Order history by RecordedAt then TransferID ascending. Return TransferID, AccountID and MovingAverage rounded to two decimals. Join intel_accounts on AccountID; sort final rows by AccountID, RecordedAt, TransferID.`,
      sql:(d,i)=>`SELECT t.TransferID, t.AccountID, ROUND(AVG(t.Amount) OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt, t.TransferID ROWS BETWEEN ${i+1} PRECEDING AND CURRENT ROW), 2) AS MovingAverage FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' ORDER BY t.AccountID, t.RecordedAt, t.TransferID;`,
      hint:'A ROWS frame counts records, not days. Near the beginning of a partition, average the available rows only.'
    },
    {
      title:'Measure each payment share',topic:'Window totals and percentages',chapter:'Analytical investigations',
      brief:d=>`For Complete transfers in ${d}, return TransferID, Amount and DistrictPercent: this transfer's percentage of all Complete Amount in that district, rounded to two decimals. Join intel_accounts on AccountID. Sort by TransferID.`,
      sql:d=>`SELECT t.TransferID, t.Amount, ROUND(100.0 * t.Amount / SUM(t.Amount) OVER (), 2) AS DistrictPercent FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' AND t.Status = 'Complete' ORDER BY t.TransferID;`,
      hint:'SUM(Amount) OVER () gives the total of the filtered rows. Use 100.0 so division is not truncated to an integer.'
    },
    {
      title:'Count the days between events',topic:'LAG with calendar-date arithmetic',chapter:'Time series and case synthesis',
      brief:d=>`For intel_events belonging to ${d} accounts, return EventID, AccountID and GapDays since the preceding event of that account. Compare only the calendar dates, ignoring times. Order by OccurredAt then EventID. The first event has NULL GapDays. Join intel_accounts on AccountID; sort AccountID, OccurredAt, EventID.`,
      sql:d=>`SELECT e.EventID, e.AccountID, CAST(julianday(date(e.OccurredAt)) - julianday(date(LAG(e.OccurredAt) OVER (PARTITION BY e.AccountID ORDER BY e.OccurredAt, e.EventID))) AS INTEGER) AS GapDays FROM intel_events AS e JOIN intel_accounts AS a ON a.AccountID = e.AccountID WHERE a.District = '${d}' ORDER BY e.AccountID, e.OccurredAt, e.EventID;`,
      hint:'Apply date() to both timestamps before julianday subtraction. LAG returns NULL for the first event.'
    },
    {
      title:'Bookends of each account history',topic:'FIRST_VALUE and LAST_VALUE frames',chapter:'Ranking and window functions',
      brief:d=>`For every transfer of ${d} accounts, show TransferID, AccountID, FirstAmount and LastAmount from that account's entire transfer history, across all statuses. Order history by RecordedAt then TransferID. Join intel_accounts on AccountID; sort final rows by AccountID, RecordedAt, TransferID.`,
      sql:d=>`SELECT t.TransferID, t.AccountID, FIRST_VALUE(t.Amount) OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt, t.TransferID ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS FirstAmount, LAST_VALUE(t.Amount) OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt, t.TransferID ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS LastAmount FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' ORDER BY t.AccountID, t.RecordedAt, t.TransferID;`,
      hint:'LAST_VALUE needs a frame ending at UNBOUNDED FOLLOWING to reach the final history row, rather than stop at the current row.'
    },
    {
      title:'Completion rates without losing quiet accounts',topic:'LEFT JOIN and conditional rates',chapter:'Analytical investigations',
      brief:d=>`For every intel_accounts account in ${d}, return AccountID, TransferCount, CompleteCount and CompletionPercent rounded to two decimals. Include accounts with no transfers, using zero for both counts and the percentage. Join intel_transfers on AccountID. Sort AccountID.`,
      sql:d=>`SELECT a.AccountID, COUNT(t.TransferID) AS TransferCount, SUM(CASE WHEN t.Status = 'Complete' THEN 1 ELSE 0 END) AS CompleteCount, COALESCE(ROUND(100.0 * SUM(CASE WHEN t.Status = 'Complete' THEN 1 ELSE 0 END) / NULLIF(COUNT(t.TransferID), 0), 2), 0) AS CompletionPercent FROM intel_accounts AS a LEFT JOIN intel_transfers AS t ON t.AccountID = a.AccountID WHERE a.District = '${d}' GROUP BY a.AccountID ORDER BY a.AccountID;`,
      hint:'COUNT(t.TransferID) ignores the empty LEFT JOIN row. NULLIF prevents division by zero; COALESCE supplies the requested zero.'
    },
    {
      title:'Longest silence in the transfer trail',topic:'Aggregate a window calculation',chapter:'Time series and case synthesis',
      brief:d=>`For each ${d} account with at least two transfers, find the largest gap in calendar days between consecutive transfers, ignoring times. Include all statuses and order history by RecordedAt then TransferID. Return AccountID and LongestGapDays, sorted by AccountID. Join intel_accounts on AccountID.`,
      sql:d=>`WITH gaps AS (SELECT t.AccountID, julianday(date(t.RecordedAt)) - julianday(date(LAG(t.RecordedAt) OVER (PARTITION BY t.AccountID ORDER BY t.RecordedAt, t.TransferID))) AS GapDays FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}') SELECT AccountID, CAST(MAX(GapDays) AS INTEGER) AS LongestGapDays FROM gaps GROUP BY AccountID HAVING COUNT(GapDays) > 0 ORDER BY AccountID;`,
      hint:'Compute LAG in a CTE, then aggregate its GapDays in the outer query. COUNT(GapDays) excludes the first NULL gap.'
    },
    {
      title:'Largest transfers per merchant',topic:'Top N per partition',chapter:'Ranking and window functions',
      brief:(d,i)=>`For each Merchant in ${d}, return its ${i+1} largest transfer records across all statuses (or all records if fewer). Order Amount descending and TransferID ascending to break ties. Join intel_accounts on AccountID. Return Merchant, TransferID and Amount; sort Merchant alphabetically, Amount descending, TransferID ascending.`,
      sql:(d,i)=>`WITH numbered AS (SELECT t.Merchant, t.TransferID, t.Amount, ROW_NUMBER() OVER (PARTITION BY t.Merchant ORDER BY t.Amount DESC, t.TransferID) AS Position FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}') SELECT Merchant, TransferID, Amount FROM numbered WHERE Position <= ${i+1} ORDER BY Merchant, Amount DESC, TransferID;`,
      hint:'ROW_NUMBER restarts for each Merchant. Filter its Position in the outer SELECT, not inside the same SELECT WHERE clause.'
    },
    {
      title:'Prove there is no newer record',topic:'Correlated anti-join with tie-breaking',chapter:'Analytical investigations',
      brief:d=>`Use the absence of a newer record to identify the latest transfer of each ${d} account. A record is newer when RecordedAt is greater, or when RecordedAt ties and TransferID is greater. Return TransferID, AccountID and Status. Join intel_accounts on AccountID; sort AccountID.`,
      sql:d=>`SELECT t.TransferID, t.AccountID, t.Status FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' AND NOT EXISTS (SELECT 1 FROM intel_transfers AS x WHERE x.AccountID = t.AccountID AND (x.RecordedAt > t.RecordedAt OR (x.RecordedAt = t.RecordedAt AND x.TransferID > t.TransferID))) ORDER BY t.AccountID;`,
      hint:'NOT EXISTS rules out any row that beats the candidate on the two-part ordering. Test both the timestamp and its tie-breaker.'
    },
    {
      title:'The leading merchant share',topic:'Chained summaries and ranking',chapter:'Time series and case synthesis',
      brief:d=>`For ${d}, total Complete Amount by Merchant, then find the merchant with the largest total. Break equal totals alphabetically by Merchant. Return Merchant, MerchantTotal and DistrictShare: that total's percentage of all district Complete Amount, rounded to two decimals. Join intel_accounts on AccountID. Return one row.`,
      sql:d=>`WITH merchant_totals AS (SELECT t.Merchant, SUM(t.Amount) AS MerchantTotal FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' AND t.Status = 'Complete' GROUP BY t.Merchant), scored AS (SELECT Merchant, MerchantTotal, ROUND(100.0 * MerchantTotal / SUM(MerchantTotal) OVER (), 2) AS DistrictShare, ROW_NUMBER() OVER (ORDER BY MerchantTotal DESC, Merchant) AS Position FROM merchant_totals) SELECT Merchant, MerchantTotal, DistrictShare FROM scored WHERE Position = 1;`,
      hint:'Calculate the district denominator before filtering to the leading merchant. Otherwise its share would incorrectly become 100%.'
    },
    {
      title:'An access immediately followed by an alert',topic:'Sequence detection with LEAD',chapter:'Time series and case synthesis',
      brief:d=>`In intel_events for ${d}, find Access events whose immediately next event for the same account is Alert. Order each account's events by OccurredAt then EventID. Return AccountID, EventID as AccessEventID, and the next EventID as AlertEventID. Join intel_accounts on AccountID; sort AccountID, AccessEventID.`,
      sql:d=>`WITH sequence AS (SELECT e.AccountID, e.EventID, e.EventType, LEAD(e.EventType) OVER (PARTITION BY e.AccountID ORDER BY e.OccurredAt, e.EventID) AS NextType, LEAD(e.EventID) OVER (PARTITION BY e.AccountID ORDER BY e.OccurredAt, e.EventID) AS NextEventID FROM intel_events AS e JOIN intel_accounts AS a ON a.AccountID = e.AccountID WHERE a.District = '${d}') SELECT AccountID, EventID AS AccessEventID, NextEventID AS AlertEventID FROM sequence WHERE EventType = 'Access' AND NextType = 'Alert' ORDER BY AccountID, AccessEventID;`,
      hint:'Compute LEAD over the full event sequence before filtering to Access. Filtering first would hide the intervening events.'
    },
    {
      title:'Fill the missing dates',topic:'Bounded recursive calendar CTE',chapter:'Time series and case synthesis',
      brief:(d,i)=>`Build a daily calendar from March 1 through March ${7+i}, 2026, inclusive. For ${d}, count all intel_transfers on each calendar date, including days with zero transfers. Join intel_accounts on AccountID. Return Day and TransferCount, sorted by Day. RecordedAt contains a timestamp; compare its date part.`,
      sql:(d,i)=>`WITH RECURSIVE calendar(Day) AS (SELECT '2026-03-01' UNION ALL SELECT date(Day, '+1 day') FROM calendar WHERE Day < '2026-03-${String(7+i).padStart(2,'0')}'), daily AS (SELECT date(t.RecordedAt) AS Day, COUNT(*) AS TransferCount FROM intel_transfers AS t JOIN intel_accounts AS a ON a.AccountID = t.AccountID WHERE a.District = '${d}' GROUP BY date(t.RecordedAt)) SELECT c.Day, COALESCE(d.TransferCount, 0) AS TransferCount FROM calendar AS c LEFT JOIN daily AS d ON d.Day = c.Day ORDER BY c.Day;`,
      hint:'The recursive term must stop at the final date. LEFT JOIN daily totals to the calendar and replace missing counts with zero.'
    }
  ];
  families.forEach((family,f)=>districts.forEach((district,d)=>data.cases.push({
    id:213+f*4+d,title:`${family.title} — ${district}`,table:family.topic.includes('event')||f===13||f===20?'intel_events':f===7?'intel_accounts':'intel_transfers',
    brief:family.brief(district,d),answerSql:family.sql(district,d),hint:family.hint,ordered:true,topic:family.topic,chapter:family.chapter,difficulty:'Advanced'
  })));
  data.guide.push(
    {title:'DENSE_RANK and equal values',body:'RANK leaves gaps after tied values, while DENSE_RANK assigns the next consecutive rank. Put only the values that define a tie inside the window ordering; add stable identifiers to the final result ordering.',sql:'SELECT TransferID, Amount, DENSE_RANK() OVER (ORDER BY Amount DESC) AS AmountRank FROM intel_transfers ORDER BY AmountRank, TransferID;'},
    {title:'NTILE for balanced queues',body:'NTILE(n) divides an ordered partition into n nearly equal groups. If rows do not divide evenly, earlier groups get one extra row. Include a stable tie-breaker when every row must receive a predictable group.',sql:"SELECT AccountID, RiskScore, NTILE(3) OVER (ORDER BY RiskScore DESC, AccountID) AS QueueNumber FROM intel_accounts WHERE District = 'Harbor' ORDER BY QueueNumber, RiskScore DESC, AccountID;"},
    {title:'LAG and LEAD look at neighboring rows',body:'LAG reads an earlier row and LEAD reads a later one within a partition. Their optional second argument is an offset; the third is a default used outside the partition. Calculate neighboring values before filtering out events that should still belong to the sequence.',sql:'SELECT TransferID, AccountID, Amount, LAG(Amount, 1, 0) OVER (PARTITION BY AccountID ORDER BY RecordedAt, TransferID) AS PreviousAmount FROM intel_transfers ORDER BY AccountID, RecordedAt, TransferID;'},
    {title:'ROWS frames: running totals and moving averages',body:'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW includes all earlier records and the current one. ROWS BETWEEN 2 PRECEDING AND CURRENT ROW includes up to three records. An explicit ROWS frame avoids the peer-group behavior of the default RANGE frame.',sql:'SELECT TransferID, AccountID, SUM(Amount) OVER (PARTITION BY AccountID ORDER BY RecordedAt, TransferID ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS RunningAmount FROM intel_transfers ORDER BY AccountID, RecordedAt, TransferID;'},
    {title:'LAST_VALUE needs the right frame',body:'LAST_VALUE returns the last value in its current window frame, which may be only the current row. To read the final record of the whole partition, explicitly end the frame at UNBOUNDED FOLLOWING.',sql:'SELECT TransferID, AccountID, LAST_VALUE(Amount) OVER (PARTITION BY AccountID ORDER BY RecordedAt, TransferID ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS LastAmount FROM intel_transfers ORDER BY AccountID, RecordedAt, TransferID;'},
    {title:'Safe rates with NULLIF and COALESCE',body:'Use a decimal numerator such as 100.0 to avoid integer division. NULLIF(denominator, 0) converts zero into NULL, and COALESCE can then supply an agreed fallback. ROUND controls decimal places in the returned value.',sql:"SELECT ROUND(100.0 * SUM(CASE WHEN Status = 'Complete' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 2) AS CompletionPercent FROM intel_transfers;"},
    {title:'Calendar dates and julianday differences',body:'SQLite date(timestamp) extracts a calendar date. Subtracting julianday values gives elapsed days. Apply date() first when the question asks for calendar-day gaps without partial days from the time of day.',sql:"SELECT CAST(julianday(date('2026-03-06 09:30')) - julianday(date('2026-03-02 18:00')) AS INTEGER) AS GapDays;"},
    {title:'Recursive CTEs with a stopping condition',body:'A recursive CTE contains an initial row and a repeated step joined with UNION ALL. Always include a bounded stopping condition. A generated calendar can be LEFT JOINed to observed activity so missing days appear with zero counts.',sql:"WITH RECURSIVE calendar(Day) AS (SELECT '2026-03-01' UNION ALL SELECT date(Day, '+1 day') FROM calendar WHERE Day < '2026-03-07') SELECT Day FROM calendar ORDER BY Day;"}
  );
})();
