/* Original report-desk practice. Deterministic, fictional training evidence. */
(() => {
  const data = window.SQLPD_DATA;
  const districts = ['Harbor', 'Central', 'East', 'North'];
  const categories = ['Theft', 'Damage', 'Delivery', 'Fraud'];
  const statuses = ['Open', 'Review', 'Closed', 'Pending'];
  const objects = ['wallet', 'bicycle', 'parcel', 'device'];
  const places = ['station', 'market', 'library', 'canal', 'depot', 'arcade', 'park', 'terminal'];
  const officers = ['Ada North', 'Ben Vale', 'Clara Reed', 'Dante Moss', 'Asha Pike', 'Bea Stone', 'Cora Lane', 'Drew Bell'];
  const losses = [0, 20, 50, 75, 100, 150, 200, 250, 300, 400, 600, 800, 1000, 1200, 1600, 2400];
  const notes = ['Camera recovered', 'Receipt logged', 'Witness called', 'Location checked'];
  const pad = value => String(value).padStart(2, '0');
  data.tables.training_reports = {
    columns: [
      {name:'ReportID',type:'INTEGER'}, {name:'Title',type:'TEXT'},
      {name:'District',type:'TEXT'}, {name:'Category',type:'TEXT'},
      {name:'ReportedAt',type:'TEXT'}, {name:'Severity',type:'INTEGER'},
      {name:'Status',type:'TEXT'}, {name:'LossAmount',type:'INTEGER'},
      {name:'AssignedOfficer',type:'TEXT'}, {name:'Notes',type:'TEXT'}
    ],
    rows: Array.from({length:64}, (_, i) => [
      i + 1,
      `Missing ${objects[i % 4]} near the ${places[(i * 5 + Math.floor(i / 4)) % 8]}`,
      districts[Math.floor(i / 4) % 4], categories[i % 4],
      `2026-${pad(7 + Math.floor(i / 16))}-${pad((i * 5) % 28 + 1)} ${pad((i * 7) % 24)}:${pad((i * 11) % 60)}`,
      (i * 3 + Math.floor(i / 8)) % 8 + 1,
      statuses[(i * 3 + Math.floor(i / 5)) % 4],
      losses[(i * 7 + Math.floor(i / 4)) % losses.length] === 0 ? 0 : losses[(i * 7 + Math.floor(i / 4)) % losses.length] + (Math.floor(i / 4) % 4) * 15,
      i % 7 === 0 ? null : officers[(i * 3 + Math.floor(i / 8)) % officers.length],
      i % 4 === 0 || i % 9 === 0 ? null : notes[i % notes.length]
    ])
  };
  const table = 'training_reports';
  function add(family, variant, item) {
    data.cases.push({id:37 + family * 4 + variant, table, ordered:true,
      chapter: family < 8 ? 'Report desk basics' : family < 14 || family >= 17 && family <= 19 ? 'Text, dates and missing clues' : 'Sorting and summary practice',
      difficulty:family >= 17 || family === 11 || family === 21 ? 'Intermediate' : 'Beginner', ...item});
  }
  districts.forEach((district, v) => add(0,v,{
    title:`${district} report register`, topic:'Column selection and equality',
    brief:`The ${district} desk needs its own register. From training_reports return ReportID, Title and Status for District '${district}', in that column order. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, Title, Status FROM training_reports WHERE District = '${district}' ORDER BY ReportID;`,
    hint:'Select the three requested columns, filter District with =, and order by ReportID.'
  }));
  [2,4,6,8].forEach((threshold,v)=>add(1,v,{
    title:`Severity ${threshold} response queue`, topic:'Greater than or equal',
    brief:`Review the higher-severity reports. From training_reports return ReportID and Severity for severity ${threshold} or higher. Sort Severity descending, then ReportID ascending.`,
    answerSql:`SELECT ReportID, Severity FROM training_reports WHERE Severity >= ${threshold} ORDER BY Severity DESC, ReportID;`,
    hint:`Use Severity >= ${threshold}. The second ORDER BY column breaks severity ties.`
  }));
  statuses.forEach((status,v)=>add(2,v,{
    title:`Set aside ${status.toLowerCase()} files`, topic:'Not equal',
    brief:`The '${status}' files are being handled separately. From training_reports return ReportID, District and Status for every other status. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, District, Status FROM training_reports WHERE Status != '${status}' ORDER BY ReportID;`,
    hint:'Use != or <> to exclude one exact status. Keep text values in single quotes.'
  }));
  [[0,100],[100,400],[400,1000],[1000,2400]].forEach(([low,high],v)=>add(3,v,{
    title:`Loss band ${low} to ${high}`, topic:'Inclusive numeric ranges',
    brief:`From training_reports retrieve ReportID and LossAmount for losses from ${low} through ${high}, including both endpoints. Sort LossAmount ascending, then ReportID ascending.`,
    answerSql:`SELECT ReportID, LossAmount FROM training_reports WHERE LossAmount BETWEEN ${low} AND ${high} ORDER BY LossAmount, ReportID;`,
    hint:'BETWEEN includes both limits. Add ReportID after LossAmount for a deterministic order.'
  }));
  [['Theft','Damage'],['Damage','Delivery'],['Delivery','Fraud'],['Fraud','Theft']].forEach(([first,second],v)=>add(4,v,{
    title:`${first} and ${second.toLowerCase()} intake`, topic:'IN lists',
    brief:`Two teams are sharing a queue. From training_reports return ReportID, Category and Title for Category '${first}' or '${second}'. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, Category, Title FROM training_reports WHERE Category IN ('${first}', '${second}') ORDER BY ReportID;`,
    hint:'IN accepts a parenthesized list of quoted category values.'
  }));
  districts.forEach((district,v)=>add(5,v,{
    title:`Urgent calls in ${district}`, topic:'Combining conditions with AND',
    brief:`From training_reports return ReportID, Severity and LossAmount for District '${district}' where Severity is at least 4 and LossAmount is greater than 0. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, Severity, LossAmount FROM training_reports WHERE District = '${district}' AND Severity >= 4 AND LossAmount > 0 ORDER BY ReportID;`,
    hint:'All three requirements must hold, so join them with AND.'
  }));
  districts.forEach((district,v)=>add(6,v,{
    title:`Two warning signs in ${district}`, topic:'Parentheses with AND and OR',
    brief:`In training_reports, select District '${district}' reports that are either Status 'Open' or Severity at least 7. Return ReportID, Status and Severity. Sort ReportID ascending. The district requirement must apply to both alternatives.`,
    answerSql:`SELECT ReportID, Status, Severity FROM training_reports WHERE District = '${district}' AND (Status = 'Open' OR Severity >= 7) ORDER BY ReportID;`,
    hint:'Put the two alternatives inside parentheses after the district condition.'
  }));
  [['Open','Review'],['Review','Closed'],['Closed','Pending'],['Pending','Open']].forEach(([first,second],v)=>add(7,v,{
    title:`Exclude ${first.toLowerCase()} and ${second.toLowerCase()}`, topic:'NOT IN lists',
    brief:`From training_reports return ReportID and Status, excluding statuses '${first}' and '${second}'. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, Status FROM training_reports WHERE Status NOT IN ('${first}', '${second}') ORDER BY ReportID;`,
    hint:'NOT IN keeps rows whose Status is not any value in the list.'
  }));
  objects.forEach((object,v)=>add(8,v,{
    title:`Find the ${object} reports`, topic:'LIKE wildcard patterns',
    brief:`A note mentions a ${object}. From training_reports return ReportID and Title for titles containing '${object}' anywhere. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, Title FROM training_reports WHERE Title LIKE '%${object}%' ORDER BY ReportID;`,
    hint:'Place % on both sides of the word to match it anywhere within a title.'
  }));
  ['A','B','C','D'].forEach((letter,v)=>add(9,v,{
    title:`Officer initial ${letter}`, topic:'Case-sensitive GLOB patterns',
    brief:`From training_reports return ReportID and AssignedOfficer where AssignedOfficer begins with uppercase '${letter}'. Use a case-sensitive match. Sort AssignedOfficer alphabetically, then ReportID ascending. Missing officers should not match.`,
    answerSql:`SELECT ReportID, AssignedOfficer FROM training_reports WHERE AssignedOfficer GLOB '${letter}*' ORDER BY AssignedOfficer, ReportID;`,
    hint:'SQLite GLOB is case-sensitive and uses * for any following characters.'
  }));
  [['Notes',true],['Notes',false],['AssignedOfficer',true],['AssignedOfficer',false]].forEach(([column,missing],v)=>add(10,v,{
    title:`${missing?'Missing':'Recorded'} ${column==='Notes'?'case notes':'officer assignments'}`, topic:missing?'IS NULL':'IS NOT NULL',
    brief:`From training_reports return ReportID, Title and ${column} for reports whose ${column} ${missing?'is missing (NULL)':'is present (not NULL)'}. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, Title, ${column} FROM training_reports WHERE ${column} IS ${missing?'':'NOT '}NULL ORDER BY ReportID;`,
    hint:`Test missing values using IS ${missing?'':'NOT '}NULL; do not compare them with = NULL.`
  }));
  [3,4,6,8].forEach((threshold,v)=>add(11,v,{
    title:`Priority threshold ${threshold}`, topic:'CASE expressions',
    brief:`From training_reports return ReportID, Severity and a computed DispatchClass. Set DispatchClass to 'Priority' when Severity is at least ${threshold}, otherwise 'Routine'. Return every report, sorted by ReportID ascending.`,
    answerSql:`SELECT ReportID, Severity, CASE WHEN Severity >= ${threshold} THEN 'Priority' ELSE 'Routine' END AS DispatchClass FROM training_reports ORDER BY ReportID;`,
    hint:'Use CASE WHEN ... THEN ... ELSE ... END AS DispatchClass. CASE computes a column; it does not filter rows.'
  }));
  districts.forEach((district,v)=>add(12,v,{
    title:`Complete the ${district} note sheet`, topic:'COALESCE fallbacks',
    brief:`From training_reports return ReportID and Notes as NoteText for District '${district}', replacing NULL Notes with 'No note recorded'. Preserve existing notes. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, COALESCE(Notes, 'No note recorded') AS NoteText FROM training_reports WHERE District = '${district}' ORDER BY ReportID;`,
    hint:'COALESCE returns Notes when it is non-NULL, and the fallback text otherwise.'
  }));
  statuses.forEach((status,v)=>add(13,v,{
    title:`Unique routes for ${status.toLowerCase()} work`, topic:'DISTINCT column combinations',
    brief:`From training_reports return distinct District and Category combinations among Status '${status}' reports. Return each combination once. Sort District alphabetically, then Category alphabetically.`,
    answerSql:`SELECT DISTINCT District, Category FROM training_reports WHERE Status = '${status}' ORDER BY District, Category;`,
    hint:'DISTINCT applies to the whole selected combination, not to each column separately.'
  }));
  [3,5,7,10].forEach((limit,v)=>add(14,v,{
    title:`The ${limit} most pressing files`, topic:'Multi-column sorting and LIMIT',
    brief:`From training_reports return ReportID, Severity and LossAmount for the top ${limit} reports. Higher Severity comes first, followed by higher LossAmount. For a remaining tie, the smaller ReportID comes first.`,
    answerSql:`SELECT ReportID, Severity, LossAmount FROM training_reports ORDER BY Severity DESC, LossAmount DESC, ReportID ASC LIMIT ${limit};`,
    hint:'Specify DESC for both priority measures and ASC for the final ID tie-breaker, then LIMIT the result.'
  }));
  [0,5,10,15].forEach((offset,v)=>add(15,v,{
    title:`Archive page ${v+1}`, topic:'LIMIT with OFFSET',
    brief:`Display page ${v+1} of the training_reports archive with 5 reports per page, using ReportID ascending. Return ReportID, Title and ReportedAt. Skip the first ${offset} records before taking 5.`,
    answerSql:`SELECT ReportID, Title, ReportedAt FROM training_reports ORDER BY ReportID LIMIT 5 OFFSET ${offset};`,
    hint:'OFFSET is the number of rows skipped, not the page number. Always use ORDER BY when paging.'
  }));
  [10,25,50,75].forEach((percent,v)=>add(16,v,{
    title:`A ${percent} percent recovery estimate`, topic:'Arithmetic and rounding',
    brief:`From training_reports return ReportID, LossAmount and EstimatedRecovery for every report with a positive loss. EstimatedRecovery is ${percent}% of LossAmount rounded to two decimal places. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, LossAmount, ROUND(LossAmount * ${percent}.0 / 100, 2) AS EstimatedRecovery FROM training_reports WHERE LossAmount > 0 ORDER BY ReportID;`,
    hint:'Use a decimal multiplier or divisor to avoid integer division. ROUND(expression, 2) rounds the amount.'
  }));
  districts.forEach((district,v)=>add(17,v,{
    title:`Normalize the ${district} export`, topic:'LOWER and LENGTH',
    brief:`From training_reports return ReportID, lowercase AssignedOfficer as OfficerKey, and the number of characters in Title as TitleLength for District '${district}'. Preserve NULL officer values as NULL. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, LOWER(AssignedOfficer) AS OfficerKey, LENGTH(Title) AS TitleLength FROM training_reports WHERE District = '${district}' ORDER BY ReportID;`,
    hint:'LOWER(NULL) remains NULL. LENGTH(Title) counts the characters in each title.'
  }));
  ['2026-07','2026-08','2026-09','2026-10'].forEach((month,v)=>add(18,v,{
    title:`The ${month} report ledger`, topic:'SUBSTR and date prefixes',
    brief:`From training_reports return ReportID and the YYYY-MM portion of ReportedAt as ReportMonth for reports recorded during ${month}. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, SUBSTR(ReportedAt, 1, 7) AS ReportMonth FROM training_reports WHERE SUBSTR(ReportedAt, 1, 7) = '${month}' ORDER BY ReportID;`,
    hint:'SQLite SUBSTR starts counting at 1. The first 7 characters of these timestamps are YYYY-MM.'
  }));
  [1,3,7,14].forEach((days,v)=>add(19,v,{
    title:`The ${days}-day follow-up desk`, topic:'DATE modifiers',
    brief:`For all reports in training_reports, return ReportID and a FollowUpDate that is ${days} calendar day${days===1?'':'s'} after ReportedAt. Return the date only in YYYY-MM-DD form, without the time. Sort ReportID ascending.`,
    answerSql:`SELECT ReportID, DATE(ReportedAt, '+${days} days') AS FollowUpDate FROM training_reports ORDER BY ReportID;`,
    hint:'DATE(timestamp, modifier) returns a date without the time. Calendar-day arithmetic handles month boundaries.'
  }));
  districts.forEach((district,v)=>add(20,v,{
    title:`The ${district} loss overview`, topic:'COUNT, SUM and AVG',
    brief:`Summarize District '${district}' from training_reports in one row. Return ReportCount (all reports), TotalLoss (sum of LossAmount), and AverageLoss (average LossAmount rounded to two decimals), in that order. Include zero-loss reports in the average.`,
    answerSql:`SELECT COUNT(*) AS ReportCount, SUM(LossAmount) AS TotalLoss, ROUND(AVG(LossAmount), 2) AS AverageLoss FROM training_reports WHERE District = '${district}';`,ordered:false,
    hint:'Apply the district WHERE filter, then compute all three aggregates in the same SELECT. Do not exclude zeros.'
  }));
  [1500,1900,2500,3500].forEach((minimum,v)=>add(21,v,{
    title:`Clusters totaling ${minimum}+`, topic:'GROUP BY with aggregate HAVING',
    brief:`Group training_reports by District and Category. Keep groups with combined LossAmount of at least ${minimum}. Return District, Category, COUNT(*) as ReportCount, and SUM(LossAmount) as TotalLoss. Sort TotalLoss descending, then District and Category alphabetically.`,
    answerSql:`SELECT District, Category, COUNT(*) AS ReportCount, SUM(LossAmount) AS TotalLoss FROM training_reports GROUP BY District, Category HAVING SUM(LossAmount) >= ${minimum} ORDER BY TotalLoss DESC, District, Category;`,
    hint:'HAVING filters aggregate groups. WHERE would filter individual reports before their losses were added.'
  }));
  data.guide.push(
    {title:'Case-sensitive matching with GLOB',body:'SQLite GLOB matches text case-sensitively. An asterisk matches any sequence of characters, and a question mark matches one character. Its patterns differ from LIKE, which uses percent and underscore.',sql:"SELECT ReportID, AssignedOfficer FROM training_reports WHERE AssignedOfficer GLOB 'A*' ORDER BY ReportID;"},
    {title:'Page through sorted results',body:'LIMIT chooses a page size. OFFSET skips a number of rows before that page starts. Use a stable ORDER BY ending in a unique key, so equal values cannot move unpredictably between pages.',sql:'SELECT ReportID, Title FROM training_reports ORDER BY ReportID LIMIT 5 OFFSET 5;'},
    {title:'Compute percentages without integer division',body:'SQLite divides two integers using integer arithmetic. Include a decimal operand when computing a fractional amount, then use ROUND to control decimal places.',sql:'SELECT ReportID, ROUND(LossAmount * 25.0 / 100, 2) AS EstimatedRecovery FROM training_reports ORDER BY ReportID;'},
    {title:'Normalize and measure text',body:'LOWER and UPPER change letter case in the returned value. LENGTH counts text characters. SUBSTR(text, start, length) extracts a piece of text; the first character is at position 1. These expressions do not alter stored records.',sql:'SELECT ReportID, LOWER(AssignedOfficer) AS OfficerKey, LENGTH(Title) AS TitleLength FROM training_reports ORDER BY ReportID;'},
    {title:'Move dates by calendar days',body:'DATE reads an ISO timestamp and returns YYYY-MM-DD. A modifier such as +7 days shifts the calendar date and correctly crosses month and year boundaries. The timestamp in the evidence remains unchanged.',sql:"SELECT ReportID, DATE(ReportedAt, '+7 days') AS FollowUpDate FROM training_reports ORDER BY ReportID;"}
  );
})();
