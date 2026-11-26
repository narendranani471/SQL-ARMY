/* Original fictional casework exercises. Deterministic evidence, no real people or records. */
(() => {
  const data = window.SQLPD_DATA;
  const districts = ['Harbor','Central','North','East'];
  const categories = ['Theft','Fraud','Vandalism','Burglary'];
  const methods = ['Card','Cash','Transfer','Voucher'];
  const first = ['Ari','Blair','Cleo','Drew','Emery','Flynn','Gale','Harper','Indigo','Jules','Kit','Lane'];
  const last = ['Arden','Bennett','Cameron','Dalton'];
  const date = day => new Date(Date.UTC(2026,2,day)).toISOString().slice(0,10);
  const people = Array.from({length:48}, (_,n) => {
    const id=n+1;
    return [id,`${first[n%12]} ${last[Math.floor(n/12)]}`,districts[n%4],id<=40?'Resident':'Investigator',id%7===0?null:`person${id}@example.test`];
  });
  const incidents = Array.from({length:64},(_,n)=>{
    const id=n+1;
    return [id,id%13===0?null:(id*7)%40+1,categories[(id+Math.floor(id/4))%4],districts[n%4],date((id*3)%25+1),id%5+1,['Open','Review','Closed'][id%3]];
  });
  const assignments = Array.from({length:80},(_,n)=>{
    const id=n+1, incidentId=(id*7)%48+1;
    const occurredDay=Number(incidents[incidentId-1][4].slice(-2));
    return [id,incidentId,41+id%8,date(occurredDay+id%6+1),id%5===0?null:date(occurredDay+id%6+3)];
  });
  const payments = Array.from({length:76},(_,n)=>{
    const id=n+1, incidentId=id%9===0?null:(id*5)%64+1;
    const occurredDay=incidentId?Number(incidents[incidentId-1][4].slice(-2)):10;
    return [id,(id*11+Math.floor(id/7))%34+1,incidentId,25+(id*37)%250,methods[id%4],date(occurredDay+id%9-2),['Complete','Complete','Complete','Pending','Reversed','Complete','Pending'][id%7]];
  });
  const columns = names => names.map(([name,type])=>({name,type}));
  Object.assign(data.tables, {
    casework_people:{columns:columns([['PersonID','INTEGER'],['Name','TEXT'],['District','TEXT'],['Role','TEXT'],['Email','TEXT']]),rows:people},
    casework_incidents:{columns:columns([['IncidentID','INTEGER'],['ReporterID','INTEGER'],['Category','TEXT'],['District','TEXT'],['OccurredOn','TEXT'],['Severity','INTEGER'],['Status','TEXT']]),rows:incidents},
    casework_assignments:{columns:columns([['AssignmentID','INTEGER'],['IncidentID','INTEGER'],['InvestigatorID','INTEGER'],['AssignedOn','TEXT'],['CompletedOn','TEXT']]),rows:assignments},
    casework_payments:{columns:columns([['PaymentID','INTEGER'],['PersonID','INTEGER'],['IncidentID','INTEGER'],['Amount','INTEGER'],['Method','TEXT'],['PaidOn','TEXT'],['Status','TEXT']]),rows:payments}
  });
  let id=125;
  function add(title,brief,table,answerSql,hint,topic,chapter,difficulty='Intermediate') {
    data.cases.push({id:id++,title,brief,table,answerSql,hint,topic,chapter,difficulty,ordered:true});
  }
  for(const method of methods) add(
    `${method} payment identities`,
    `Connect casework_payments.PersonID to casework_people.PersonID. For payments with Method '${method}' and Status 'Complete', return PaymentID, Name and Amount in that column order. Sort by PaymentID ascending.`,
    'casework_payments',
    `SELECT p.PaymentID, r.Name, p.Amount FROM casework_payments AS p JOIN casework_people AS r ON r.PersonID = p.PersonID WHERE p.Method = '${method}' AND p.Status = 'Complete' ORDER BY p.PaymentID;`,
    'An INNER JOIN attaches the name to each matching payment. Apply both payment filters after connecting PersonID.',
    'INNER JOIN with two filters','Connections & Joins');
  for(const district of districts) add(
    `${district} residents, including zero reports`,
    `For every Resident in casework_people whose home District is '${district}', count their reported casework_incidents using ReporterID = PersonID. Include residents with no reports. Return Name and ReportCount, sorted by Name alphabetically.`,
    'casework_people',
    `SELECT p.Name, COUNT(i.IncidentID) AS ReportCount FROM casework_people AS p LEFT JOIN casework_incidents AS i ON i.ReporterID = p.PersonID WHERE p.Role = 'Resident' AND p.District = '${district}' GROUP BY p.PersonID, p.Name ORDER BY p.Name;`,
    'Use LEFT JOIN and COUNT(i.IncidentID), not COUNT(*), so a resident without a matching incident has zero reports.',
    'LEFT JOIN with zero-count groups','Connections & Joins');
  for(const district of districts) add(
    `${district} interview pairs`,
    `From casework_people, list every distinct pair of Residents living in District '${district}'. Return the smaller PersonID as FirstID and its Name as FirstName, then the greater PersonID as SecondID and its Name as SecondName. Do not pair anyone with themselves or repeat the reverse pair. Sort FirstID, then SecondID, ascending.`,
    'casework_people',
    `SELECT a.PersonID AS FirstID, a.Name AS FirstName, b.PersonID AS SecondID, b.Name AS SecondName FROM casework_people AS a JOIN casework_people AS b ON a.District = b.District AND a.PersonID < b.PersonID WHERE a.Role = 'Resident' AND b.Role = 'Resident' AND a.District = '${district}' ORDER BY FirstID, SecondID;`,
    'Give the people table two aliases. The a.PersonID < b.PersonID join condition removes self-pairs and reversed duplicates.',
    'Self join and unique pairs','Connections & Joins');
  for(const district of districts) add(
    `${district} category dashboard`,
    `Summarize casework_incidents occurring in District '${district}' by Category. Return Category, IncidentCount and average Severity rounded to two decimal places as AverageSeverity. Sort Category alphabetically.`,
    'casework_incidents',
    `SELECT Category, COUNT(*) AS IncidentCount, ROUND(AVG(Severity), 2) AS AverageSeverity FROM casework_incidents WHERE District = '${district}' GROUP BY Category ORDER BY Category;`,
    'Filter the incident district before GROUP BY Category. Calculate COUNT(*) and ROUND(AVG(Severity), 2) for each category.',
    'Grouped count and average','Summaries & Patterns');
  for(const severity of [2,3,4,5]) add(
    `Status totals at severity ${severity}+`,
    `From casework_incidents, keep Severity ${severity} or greater. Group by Status and return Status and IncidentCount. Sort IncidentCount descending, then Status alphabetically for ties.`,
    'casework_incidents',
    `SELECT Status, COUNT(*) AS IncidentCount FROM casework_incidents WHERE Severity >= ${severity} GROUP BY Status ORDER BY IncidentCount DESC, Status;`,
    'WHERE limits the records before COUNT(*). The second ORDER BY term makes equal counts deterministic.',
    'Filtering before aggregation','Summaries & Patterns','Beginner');
  for(const amount of [100,150,200,250]) add(
    `Completed payments totaling ${amount}+`,
    `Join casework_payments to casework_people on PersonID. Sum only Complete payments per person, and keep people whose sum is at least ${amount}. Return PersonID, Name and TotalAmount. Sort TotalAmount descending, then PersonID ascending.`,
    'casework_payments',
    `SELECT p.PersonID, r.Name, SUM(p.Amount) AS TotalAmount FROM casework_payments AS p JOIN casework_people AS r ON r.PersonID = p.PersonID WHERE p.Status = 'Complete' GROUP BY p.PersonID, r.Name HAVING SUM(p.Amount) >= ${amount} ORDER BY TotalAmount DESC, p.PersonID;`,
    'WHERE selects Complete payments; HAVING applies the threshold to each person’s SUM after grouping.',
    'JOIN, SUM and HAVING','Summaries & Patterns');
  for(const district of districts) add(
    `${district} payment-status audit`,
    `For payments belonging to people whose home District is '${district}', count Complete, Pending and Reversed payments separately. Join casework_payments.PersonID to casework_people.PersonID. Return exactly one row with CompleteCount, PendingCount and ReversedCount in that order.`,
    'casework_payments',
    `SELECT SUM(CASE WHEN p.Status = 'Complete' THEN 1 ELSE 0 END) AS CompleteCount, SUM(CASE WHEN p.Status = 'Pending' THEN 1 ELSE 0 END) AS PendingCount, SUM(CASE WHEN p.Status = 'Reversed' THEN 1 ELSE 0 END) AS ReversedCount FROM casework_payments AS p JOIN casework_people AS r ON r.PersonID = p.PersonID WHERE r.District = '${district}';`,
    'Each SUM(CASE WHEN ... THEN 1 ELSE 0 END) counts one condition without removing the other statuses.',
    'Conditional aggregation','Summaries & Patterns');
  for(const category of categories) add(
    `${category} reporters with assigned cases`,
    `Find people who reported an assigned '${category}' incident. Connect casework_people.PersonID to casework_incidents.ReporterID, and casework_incidents.IncidentID to casework_assignments.IncidentID. Return each PersonID and Name only once, even if several assignments match. Sort PersonID ascending.`,
    'casework_incidents',
    `SELECT DISTINCT p.PersonID, p.Name FROM casework_people AS p JOIN casework_incidents AS i ON i.ReporterID = p.PersonID JOIN casework_assignments AS a ON a.IncidentID = i.IncidentID WHERE i.Category = '${category}' ORDER BY p.PersonID;`,
    'Multiple assignments can duplicate the same reporter. DISTINCT applies to the PersonID, Name pair.',
    'DISTINCT across three joined tables','Connections & Joins');
  for(const method of methods) add(
    `The ${method.toLowerCase()} payer shortlist`,
    `From casework_people, return PersonID and Name for anyone who has at least one casework_payments record with Method '${method}', regardless of payment status. Connect PersonID and return each person once, sorted by PersonID ascending. Use an IN subquery to build the shortlist.`,
    'casework_people',
    `SELECT PersonID, Name FROM casework_people WHERE PersonID IN (SELECT PersonID FROM casework_payments WHERE Method = '${method}') ORDER BY PersonID;`,
    'The subquery returns PersonID values. IN tests membership without multiplying the outer person rows.',
    'IN with a subquery','Subqueries & Evidence');
  for(const cutoff of ['2026-03-08','2026-03-12','2026-03-16','2026-03-20']) add(
    `Assignments from ${cutoff}`, 
    `From casework_incidents, return IncidentID and Category for incidents with at least one casework_assignments record whose AssignedOn is on or after '${cutoff}'. Match IncidentID. Return each incident once and sort IncidentID ascending.`,
    'casework_incidents',
    `SELECT i.IncidentID, i.Category FROM casework_incidents AS i WHERE EXISTS (SELECT 1 FROM casework_assignments AS a WHERE a.IncidentID = i.IncidentID AND a.AssignedOn >= '${cutoff}') ORDER BY i.IncidentID;`,
    'EXISTS asks whether at least one assignment matches the outer incident and the date condition.',
    'Correlated EXISTS and dates','Subqueries & Evidence');
  for(const threshold of [50,100,150,200]) add(
    `Residents without a ${threshold}+ completed payment`,
    `Return PersonID and Name for Residents in casework_people with no Complete casework_payments record of Amount ${threshold} or more. Residents with no payments also qualify. Match PersonID and sort PersonID ascending.`,
    'casework_people',
    `SELECT r.PersonID, r.Name FROM casework_people AS r WHERE r.Role = 'Resident' AND NOT EXISTS (SELECT 1 FROM casework_payments AS p WHERE p.PersonID = r.PersonID AND p.Status = 'Complete' AND p.Amount >= ${threshold}) ORDER BY r.PersonID;`,
    'Place the status and amount requirements inside NOT EXISTS. A pending payment must not exclude the person.',
    'NOT EXISTS and missing qualifying records','Subqueries & Evidence');
  for(const method of methods) add(
    `${method} payments above their baseline`,
    `Among all casework_payments with Method '${method}', find records whose Amount is greater than the average Amount for that same method. Include all statuses in both the average and results. Return PaymentID and Amount, sorted by PaymentID ascending.`,
    'casework_payments',
    `SELECT PaymentID, Amount FROM casework_payments WHERE Method = '${method}' AND Amount > (SELECT AVG(Amount) FROM casework_payments WHERE Method = '${method}') ORDER BY PaymentID;`,
    'The inner SELECT returns a single average. Apply the same method filter in the outer query.',
    'Scalar aggregate subqueries','Subqueries & Evidence');
  for(const district of districts) add(
    `${district} incidents above category norms`,
    `Find casework_incidents in District '${district}' whose Severity is strictly above the average Severity for their Category across all districts. Return IncidentID, Category and Severity, sorted by IncidentID ascending.`,
    'casework_incidents',
    `SELECT i.IncidentID, i.Category, i.Severity FROM casework_incidents AS i WHERE i.District = '${district}' AND i.Severity > (SELECT AVG(j.Severity) FROM casework_incidents AS j WHERE j.Category = i.Category) ORDER BY i.IncidentID;`,
    'Correlate the inner query on Category, not District. The baseline is the category’s average across the whole evidence table.',
    'Correlated aggregate subquery','Subqueries & Evidence','Advanced');
  for(let n=0;n<4;n++) add(
    `${categories[n]} or ${methods[n].toLowerCase()} leads`,
    `Combine PersonID values for people who reported a '${categories[n]}' casework_incidents record with people who used Method '${methods[n]}' in casework_payments. Exclude missing ReporterID values and remove duplicates. Return one PersonID column sorted ascending.`,
    'casework_incidents',
    `SELECT ReporterID AS PersonID FROM casework_incidents WHERE Category = '${categories[n]}' AND ReporterID IS NOT NULL UNION SELECT PersonID FROM casework_payments WHERE Method = '${methods[n]}' ORDER BY PersonID;`,
    'UNION combines two compatible one-column result sets and removes duplicates. Ignore NULL reporters explicitly.',
    'UNION and duplicate removal','Combining Case Files');
  for(let n=0;n<4;n++) add(
    `${categories[n]} reporters with ${methods[n].toLowerCase()} payments`,
    `Find the overlap between people who reported '${categories[n]}' incidents and people with any '${methods[n]}' payment. Use casework_incidents.ReporterID and casework_payments.PersonID. Return distinct PersonID values in ascending order; ignore missing reporters.`,
    'casework_incidents',
    `SELECT ReporterID AS PersonID FROM casework_incidents WHERE Category = '${categories[n]}' AND ReporterID IS NOT NULL INTERSECT SELECT PersonID FROM casework_payments WHERE Method = '${methods[n]}' ORDER BY PersonID;`,
    'INTERSECT returns values present in both query results. It also removes repeated values.',
    'INTERSECT for overlapping evidence','Combining Case Files');
  for(const district of districts) add(
    `${district} residents absent from completed payments`,
    `Start with all Residents whose home District is '${district}' in casework_people, then remove any PersonID with a Complete casework_payments record. Return the remaining PersonID values sorted ascending. Use a set difference.`,
    'casework_people',
    `SELECT PersonID FROM casework_people WHERE Role = 'Resident' AND District = '${district}' EXCEPT SELECT PersonID FROM casework_payments WHERE Status = 'Complete' ORDER BY PersonID;`,
    'EXCEPT returns values from the first SELECT that are absent from the second SELECT.',
    'EXCEPT for set difference','Combining Case Files');
  for(const district of districts) add(
    `${district} incidents awaiting assignment`,
    `Use a LEFT JOIN to find casework_incidents in District '${district}' with no record in casework_assignments. Connect on IncidentID. Return IncidentID, Category and Status, sorted by IncidentID ascending.`,
    'casework_incidents',
    `SELECT i.IncidentID, i.Category, i.Status FROM casework_incidents AS i LEFT JOIN casework_assignments AS a ON a.IncidentID = i.IncidentID WHERE i.District = '${district}' AND a.AssignmentID IS NULL ORDER BY i.IncidentID;`,
    'After LEFT JOIN, an unmatched assignment has NULL in AssignmentID. Filtering that column identifies missing relationships.',
    'LEFT JOIN anti-join','Connections & Joins');
  for(const severity of [2,3,4,5]) add(
    `Post-incident payments for severity ${severity}+`,
    `Join casework_payments to casework_incidents using IncidentID. Keep incidents with Severity ${severity} or higher and payments whose PaidOn is strictly later than the incident OccurredOn date. Include every payment status. Return PaymentID, IncidentID, PaidOn and OccurredOn in that order, sorted by PaymentID ascending.`,
    'casework_payments',
    `SELECT p.PaymentID, i.IncidentID, p.PaidOn, i.OccurredOn FROM casework_payments AS p JOIN casework_incidents AS i ON i.IncidentID = p.IncidentID WHERE i.Severity >= ${severity} AND p.PaidOn > i.OccurredOn ORDER BY p.PaymentID;`,
    'Dates use YYYY-MM-DD, so comparison follows chronological order. A NULL IncidentID has no matching joined incident.',
    'JOIN with cross-table date comparison','Connections & Joins');
  for(const category of categories) add(
    `Who paid for ${category.toLowerCase()} cases?`,
    `For Complete payments linked to '${category}' incidents, connect casework_payments.PersonID to casework_people.PersonID and payments.IncidentID to casework_incidents.IncidentID. Return PaymentID, the payer Name, the incident District and Amount. The payer need not be the reporter. Sort PaymentID ascending.`,
    'casework_payments',
    `SELECT p.PaymentID, r.Name, i.District, p.Amount FROM casework_payments AS p JOIN casework_people AS r ON r.PersonID = p.PersonID JOIN casework_incidents AS i ON i.IncidentID = p.IncidentID WHERE p.Status = 'Complete' AND i.Category = '${category}' ORDER BY p.PaymentID;`,
    'Use two independent join keys from the payment record. Do not link payer PersonID to incident ReporterID.',
    'Three-table joins with separate relationships','Connections & Joins');
  for(const cutoff of ['2026-03-05','2026-03-10','2026-03-15','2026-03-20']) add(
    `Category extremes since ${cutoff}`, 
    `For casework_incidents occurring on or after '${cutoff}', group by Category. Return Category, minimum Severity as MinimumSeverity, maximum Severity as MaximumSeverity and number of records as IncidentCount. Sort Category alphabetically.`,
    'casework_incidents',
    `SELECT Category, MIN(Severity) AS MinimumSeverity, MAX(Severity) AS MaximumSeverity, COUNT(*) AS IncidentCount FROM casework_incidents WHERE OccurredOn >= '${cutoff}' GROUP BY Category ORDER BY Category;`,
    'Filter OccurredOn in WHERE, then compute MIN, MAX and COUNT for each category.',
    'MIN, MAX and COUNT after a date filter','Summaries & Patterns');
  for(const count of [3,5,7,10]) add(
    `Top ${count} people by payment activity`,
    `From casework_payments, group all statuses by PersonID and keep people with at least two records. Return PersonID, PaymentCount and sum of Amount as TotalAmount. Sort PaymentCount descending, then TotalAmount descending, then PersonID ascending. Return only the first ${count} people.`,
    'casework_payments',
    `SELECT PersonID, COUNT(*) AS PaymentCount, SUM(Amount) AS TotalAmount FROM casework_payments GROUP BY PersonID HAVING COUNT(*) >= 2 ORDER BY PaymentCount DESC, TotalAmount DESC, PersonID LIMIT ${count};`,
    'HAVING removes one-record groups before sorting. LIMIT selects the final shortlist; PersonID breaks remaining ties.',
    'Ranked grouped results with LIMIT','Summaries & Patterns');
  for(const district of districts) add(
    `${district} separate evidence summaries`,
    `For every Resident living in '${district}' in casework_people, show PersonID, Name, their reported incident count as ReportCount and their Complete payment sum as PaidTotal. Include zeros when either kind of evidence is missing. Incidents join by ReporterID, payments by PersonID. Summarize the tables separately to avoid multiplying rows. Sort PersonID ascending.`,
    'casework_people',
    `SELECT r.PersonID, r.Name, COALESCE(i.ReportCount, 0) AS ReportCount, COALESCE(p.PaidTotal, 0) AS PaidTotal FROM casework_people AS r LEFT JOIN (SELECT ReporterID, COUNT(*) AS ReportCount FROM casework_incidents GROUP BY ReporterID) AS i ON i.ReporterID = r.PersonID LEFT JOIN (SELECT PersonID, SUM(Amount) AS PaidTotal FROM casework_payments WHERE Status = 'Complete' GROUP BY PersonID) AS p ON p.PersonID = r.PersonID WHERE r.Role = 'Resident' AND r.District = '${district}' ORDER BY r.PersonID;`,
    'Aggregate incidents and payments in separate derived tables, then LEFT JOIN each one to residents. COALESCE turns missing summaries into zero.',
    'Joining independent aggregated subqueries','Combining Case Files','Advanced');

  data.guide.push(
    {title:'Self joins without reversed pairs',body:'A self join treats one table as two independent row sources. Give each copy an alias. When finding unordered pairs, join on a.PersonID < b.PersonID to exclude self-pairs and keep each pair only once.',sql:"SELECT a.PersonID AS FirstID, b.PersonID AS SecondID FROM casework_people AS a JOIN casework_people AS b ON a.District = b.District AND a.PersonID < b.PersonID WHERE a.District = 'Harbor' ORDER BY FirstID, SecondID;"},
    {title:'Count several conditions in one pass',body:'SUM(CASE WHEN condition THEN 1 ELSE 0 END) counts rows meeting one condition while keeping the other rows available for other aggregates. Use an ELSE 0 branch so unmatched rows contribute zero.',sql:"SELECT SUM(CASE WHEN Status = 'Complete' THEN 1 ELSE 0 END) AS CompleteCount, SUM(CASE WHEN Status = 'Pending' THEN 1 ELSE 0 END) AS PendingCount FROM casework_payments;"},
    {title:'Intersect and subtract evidence sets',body:'INTERSECT returns rows found in both SELECT results. EXCEPT returns rows from the first result that are absent from the second. Each side must return the same number of columns in compatible positions. Both operators remove duplicate rows.',sql:"SELECT PersonID FROM casework_people WHERE District = 'Harbor' EXCEPT SELECT PersonID FROM casework_payments WHERE Status = 'Complete' ORDER BY PersonID;"},
    {title:'Avoid multiplying independent detail rows',body:'Joining two detail tables directly can multiply their rows: three incidents and two payments produce six joined rows for one person. Aggregate each detail table first, then join those summaries to get correct independent counts and totals.',sql:"SELECT r.PersonID, COALESCE(p.TotalAmount, 0) AS TotalAmount FROM casework_people AS r LEFT JOIN (SELECT PersonID, SUM(Amount) AS TotalAmount FROM casework_payments GROUP BY PersonID) AS p ON p.PersonID = r.PersonID ORDER BY r.PersonID;"}
  );
})();
