/* Original fictional training records. All people, addresses and hashes are invented. */
window.SQLPD_DATA = {
  "tables": {
    "subscribers": {
      "columns": [
        { "name": "Username", "type": "TEXT" },
        { "name": "Name", "type": "TEXT" },
        { "name": "HashedPassword", "type": "TEXT" },
        { "name": "SubscribedSince", "type": "TEXT" },
        { "name": "MailingAddress", "type": "TEXT" },
        { "name": "Purchases", "type": "INTEGER" }
      ],
      "rows": [
        ["avery.stone", "Avery Stone", "demo_a7f4b20e8c139d62", "2024-11-02", "14 Harbor Lane", 0],
        ["miles.chen", "Miles Chen", "demo_b801d43e9a725fc0", "2025-01-14", "32 Willow Road", 6],
        ["nora.vale", "Nora Vale", "demo_c9e21a45f870b3d6", "2025-03-09", "8 Cedar Crescent", 12],
        ["eli.brooks", "Eli Brooks", "demo_d57a810c3e49f26b", "2024-12-18", "71 Harbor Street", 18],
        ["maya.reed", "Maya Reed", "demo_e20b68d7f14a395c", "2025-07-21", "26 Maple Avenue", 25],
        ["owen.park", "Owen Park", "demo_f632a5c90b7e814d", "2026-02-11", "43 Finch Way", 40],
        ["iris.bell", "Iris Bell", "demo_104fc9e28b6a7d35", "2025-10-04", "5 River Mews", 35],
        ["leo.morgan", "Leo Morgan", "demo_2bd08f6a91e4c753", "2026-01-07", "19 Birch Close", 12],
        ["clara.west", "Clara West", "demo_38e74d1b09c6a2f5", "2025-04-15", "60 Orchard Lane", 18],
        ["felix.shaw", "Felix Shaw", "demo_41c9a0e7b52f68d3", "2026-06-03", "11 Station Road", 0],
        ["ada.finch", "Ada Finch", "demo_5fa803c7e91b26d4", "2024-09-27", "97 Harbor Lane", 50],
        ["theo.gray", "Theo Gray", "demo_672e1b8d0c94a3f5", "2025-11-19", "33 Market Street", 9],
        ["lena.hart", "Lena Hart", "demo_7d49c06f32e8a1b5", "2026-04-22", "2 Ash Terrace", 21],
        ["noah.quinn", "Noah Quinn", "demo_8a12f5e79c30d6b4", "2025-08-06", "45 Elm Grove", 30],
        ["june.wells", "June Wells", "demo_9c76b04d8a25e1f3", "2024-10-13", "17 Harbor Avenue", 40],
        ["arun.blake", "Arun Blake", "demo_a15d4f09c7e286b3", "2026-07-29", "84 Pine Park", 7],
        ["ruby.frost", "Ruby Frost", "demo_b26f0a7e4d91c835", "2025-02-02", "21 Lake Road", 14],
        ["jack.ellis", "Jack Ellis", "demo_c37e9b21a6f048d5", "2026-03-17", "36 Robin Close", 25],
        ["sara.lane", "Sara Lane", "demo_d48a2c7f09e631b5", "2025-05-30", "55 Oak Street", 36],
        ["oliver.king", "Oliver King", "demo_e59c1d30b8f247a6", "2024-08-23", "6 Mill Way", 18],
        ["zoe.cole", "Zoe Cole", "demo_f60e4a92c1b738d5", "2026-05-12", "28 Beacon Terrace", 50],
        ["ben.rivera", "Ben Rivera", "demo_017a5b3e8d29c6f4", "2025-06-08", "72 Harbor Road", 28],
        ["eva.ross", "Eva Ross", "demo_128c6d40a9e37b5f", "2026-08-24", "9 Sparrow Mews", 12],
        ["sam.mercer", "Sam Mercer", "demo_239e7f51b0a48c6d", "2025-09-16", "48 Bridge Street", 10],
        ["isla.fox", "Isla Fox", "demo_34af8062c1b59d7e", "2026-09-01", "15 Garden Grove", 5]
      ]
    }
  },
  "cases": [
    {
      "id": 1,
      "title": "The first lead",
      "brief": "An anonymous source has delivered a subscriber database from a suspicious online marketplace. The investigation team needs a complete copy of the records. Retrieve every column and every subscriber.",
      "table": "subscribers",
      "answerSql": "SELECT * FROM subscribers;",
      "hint": "SELECT chooses the columns. The * symbol means every column. Follow FROM with the table name, then end with a semicolon.",
      "topic": "SELECT and FROM"
    },
    {
      "id": 2,
      "title": "Knocking on doors",
      "brief": "Officers are preparing a list of addresses to visit. Retrieve only Name and MailingAddress, in that column order, for every subscriber. Leave out the other details.",
      "table": "subscribers",
      "answerSql": "SELECT Name, MailingAddress FROM subscribers;",
      "hint": "Replace * with the two column names separated by a comma: Name, MailingAddress.",
      "topic": "Choosing columns"
    },
    {
      "id": 3,
      "title": "A name in the notebook",
      "brief": "A recovered notebook mentions the username nora.vale. Find that subscriber and retrieve all of their details.",
      "table": "subscribers",
      "answerSql": "SELECT * FROM subscribers WHERE Username = 'nora.vale';",
      "hint": "Add WHERE Username = 'nora.vale'. Put text values inside single quotes.",
      "topic": "WHERE and text values"
    },
    {
      "id": 4,
      "title": "Frequent buyers",
      "brief": "The financial team wants to question subscribers who made at least 35 purchases. Retrieve Name and Purchases, in that order, for these subscribers.",
      "table": "subscribers",
      "answerSql": "SELECT Name, Purchases FROM subscribers WHERE Purchases >= 35;",
      "hint": "At least means greater than or equal to. Use Purchases >= 35 in your WHERE clause.",
      "topic": "Numeric comparisons"
    },
    {
      "id": 5,
      "title": "A year of activity",
      "brief": "The marketplace changed hands during 2025. Retrieve Name and SubscribedSince for everyone who subscribed on or after January 1, 2025, but before January 1, 2026.",
      "table": "subscribers",
      "answerSql": "SELECT Name, SubscribedSince FROM subscribers WHERE SubscribedSince >= '2025-01-01' AND SubscribedSince < '2026-01-01';",
      "hint": "Join two conditions with AND. Dates use YYYY-MM-DD and go inside single quotes.",
      "topic": "AND and date ranges"
    },
    {
      "id": 6,
      "title": "The harbor connection",
      "brief": "A delivery van was seen making stops around the harbor. Retrieve Name and MailingAddress for every subscriber whose address contains the word Harbor.",
      "table": "subscribers",
      "answerSql": "SELECT Name, MailingAddress FROM subscribers WHERE MailingAddress LIKE '%Harbor%';",
      "hint": "LIKE searches for a pattern. A % matches any number of characters, so '%Harbor%' finds Harbor anywhere in an address.",
      "topic": "LIKE and patterns"
    },
    {
      "id": 7,
      "title": "Two possible witnesses",
      "brief": "Investigators need the usernames of Ada Finch and Zoe Cole. Retrieve Username and Name for either of these two people.",
      "table": "subscribers",
      "answerSql": "SELECT Username, Name FROM subscribers WHERE Name = 'Ada Finch' OR Name = 'Zoe Cole';",
      "hint": "Use OR between the two name comparisons. A row is included when either condition is true.",
      "topic": "OR conditions"
    },
    {
      "id": 8,
      "title": "The middle of the ledger",
      "brief": "A seized ledger points to subscribers with between 10 and 20 purchases, including both limits. Retrieve Name and Purchases for everyone in that range.",
      "table": "subscribers",
      "answerSql": "SELECT Name, Purchases FROM subscribers WHERE Purchases BETWEEN 10 AND 20;",
      "hint": "BETWEEN includes both endpoints. Use Purchases BETWEEN 10 AND 20.",
      "topic": "BETWEEN"
    },
    {
      "id": 9,
      "title": "Numbers that repeat",
      "brief": "Three purchase totals appear in a coded message: 0, 40 and 50. Retrieve Username, Name and Purchases for subscribers with any of those exact totals.",
      "table": "subscribers",
      "answerSql": "SELECT Username, Name, Purchases FROM subscribers WHERE Purchases IN (0, 40, 50);",
      "hint": "IN checks a list of possible values. Write the list in parentheses and separate the numbers with commas.",
      "topic": "IN lists"
    },
    {
      "id": 10,
      "title": "The top five",
      "brief": "The chief wants the five most active subscribers. Retrieve Name and Purchases, sorted by Purchases from highest to lowest. When totals are equal, sort Name alphabetically. Return only five rows.",
      "table": "subscribers",
      "answerSql": "SELECT Name, Purchases FROM subscribers ORDER BY Purchases DESC, Name ASC LIMIT 5;",
      "hint": "Use ORDER BY Purchases DESC, Name ASC to make the order precise, then LIMIT 5.",
      "ordered": true,
      "topic": "ORDER BY and LIMIT"
    },
    {
      "id": 11,
      "title": "A clean inventory",
      "brief": "Analysts need a list of the different purchase totals in the database. Retrieve Purchases without duplicates, sorted from the smallest total to the largest.",
      "table": "subscribers",
      "answerSql": "SELECT DISTINCT Purchases FROM subscribers ORDER BY Purchases ASC;",
      "hint": "Put DISTINCT immediately after SELECT to remove duplicate values. Use ORDER BY Purchases ASC.",
      "ordered": true,
      "topic": "DISTINCT"
    },
    {
      "id": 12,
      "title": "The final pattern",
      "brief": "Find purchase totals shared by more than one subscriber. Return Purchases and the number of subscribers as SubscriberCount. Sort the largest groups first; for equal group sizes, sort Purchases from smallest to largest.",
      "table": "subscribers",
      "answerSql": "SELECT Purchases, COUNT(*) AS SubscriberCount FROM subscribers GROUP BY Purchases HAVING COUNT(*) > 1 ORDER BY SubscriberCount DESC, Purchases ASC;",
      "hint": "GROUP BY Purchases makes one group per total. COUNT(*) counts each group. HAVING COUNT(*) > 1 removes groups with only one subscriber.",
      "ordered": true,
      "topic": "GROUP BY and HAVING"
    }
  ],
  "guide": [
    {
      "title": "What is SQL?",
      "body": "SQL is a language for working with tables of data. Columns describe the fields, and each row is one record. In these cases, a row represents a fictional subscriber. A SELECT query retrieves information without changing the records.",
      "sql": "SELECT * FROM subscribers;"
    },
    {
      "title": "Structure of an SQL statement",
      "body": "Write clauses in this order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. Most queries need only a few of them. Finish the statement with a semicolon. Keywords are not case-sensitive; text values may be.",
      "sql": "SELECT Name\nFROM subscribers\nWHERE Purchases > 10\nORDER BY Name\nLIMIT 5;"
    },
    {
      "title": "SELECT all data in a table",
      "body": "SELECT says which columns you want. An asterisk selects every column. FROM identifies the table. With no filter, the query returns every row.",
      "sql": "SELECT *\nFROM subscribers;"
    },
    {
      "title": "SELECT specific columns",
      "body": "List the columns you need, separated by commas. The results display them in the order you write them.",
      "sql": "SELECT Username, Name\nFROM subscribers;"
    },
    {
      "title": "SELECT without duplicate rows",
      "body": "DISTINCT removes duplicate result rows. If you select several columns, the combination of their values must be identical for a row to count as a duplicate.",
      "sql": "SELECT DISTINCT Purchases\nFROM subscribers;"
    },
    {
      "title": "Sort rows",
      "body": "ORDER BY sorts the result. ASC means ascending and is the default. DESC means descending. Add another column after a comma to break ties.",
      "sql": "SELECT Name, Purchases\nFROM subscribers\nORDER BY Purchases DESC, Name ASC;"
    },
    {
      "title": "LIMIT the number of rows",
      "body": "LIMIT caps the number of returned rows. Combine it with ORDER BY when you need the first, last, highest or lowest results.",
      "sql": "SELECT Name, Purchases\nFROM subscribers\nORDER BY Purchases DESC, Name ASC\nLIMIT 3;"
    },
    {
      "title": "Filter rows",
      "body": "WHERE keeps only rows that satisfy a condition. Enclose text in single quotes. Numbers do not need quotes.",
      "sql": "SELECT *\nFROM subscribers\nWHERE Username = 'miles.chen';"
    },
    {
      "title": "Conditions: numeric comparison",
      "body": "Use = for equal, != or <> for not equal, > for greater than and < for less than. Add = to either inequality to include the boundary: >= or <=.",
      "sql": "SELECT Name, Purchases\nFROM subscribers\nWHERE Purchases <= 10;"
    },
    {
      "title": "Conditions: text and dates",
      "body": "Text uses single quotes. A single quote inside a value is written twice. Dates stored as YYYY-MM-DD can be compared in chronological order using ordinary comparison operators.",
      "sql": "SELECT Name, SubscribedSince\nFROM subscribers\nWHERE SubscribedSince >= '2026-01-01';"
    },
    {
      "title": "Conditions: list possible values",
      "body": "IN matches any value in a parenthesized list. NOT IN excludes those values. This is often shorter than writing several equality checks with OR.",
      "sql": "SELECT Name, Purchases\nFROM subscribers\nWHERE Purchases IN (5, 10, 25);"
    },
    {
      "title": "Conditions: inclusive ranges",
      "body": "BETWEEN checks a range and includes both boundaries. NOT BETWEEN finds values outside that range.",
      "sql": "SELECT Name, Purchases\nFROM subscribers\nWHERE Purchases BETWEEN 5 AND 15;"
    },
    {
      "title": "Conditions: combining with AND",
      "body": "AND requires both conditions to be true. Use it to narrow a search or describe an interval with two comparisons.",
      "sql": "SELECT Name, Purchases\nFROM subscribers\nWHERE Purchases > 10\nAND Purchases < 30;"
    },
    {
      "title": "Conditions: combining with OR",
      "body": "OR includes a row when at least one condition is true. Repeat the column name in each condition.",
      "sql": "SELECT Name, Purchases\nFROM subscribers\nWHERE Purchases = 0\nOR Purchases = 50;"
    },
    {
      "title": "Conditions: mixing AND and OR",
      "body": "AND is evaluated before OR. Use parentheses whenever you want to group alternatives before applying another condition.",
      "sql": "SELECT Name\nFROM subscribers\nWHERE (Purchases = 12 OR Purchases = 18)\nAND SubscribedSince >= '2025-01-01';"
    },
    {
      "title": "Conditions: matching patterns",
      "body": "LIKE matches a text pattern. The % wildcard matches any sequence of characters, while _ matches exactly one character. Place wildcards before, after, or around the text you seek.",
      "sql": "SELECT Name\nFROM subscribers\nWHERE Name LIKE 'A%';"
    },
    {
      "title": "Count records and name a result",
      "body": "COUNT(*) counts matching rows. AS gives a column a readable name in the results. SUM, AVG, MIN and MAX calculate other summaries of numeric columns.",
      "sql": "SELECT COUNT(*) AS SubscriberCount\nFROM subscribers\nWHERE Purchases > 20;"
    },
    {
      "title": "Group records and filter groups",
      "body": "GROUP BY combines rows with the same value into groups. An aggregate such as COUNT(*) summarizes each group. WHERE filters individual rows before grouping; HAVING filters the groups afterward.",
      "sql": "SELECT Purchases, COUNT(*) AS SubscriberCount\nFROM subscribers\nGROUP BY Purchases\nHAVING COUNT(*) >= 2\nORDER BY SubscriberCount DESC;"
    }
  ]
};

// Additional original case files. These evidence records are entirely fictional.
Object.assign(window.SQLPD_DATA.tables, {
  transactions: {
    columns: [
      {name:'TransactionID',type:'INTEGER'}, {name:'Username',type:'TEXT'},
      {name:'Amount',type:'INTEGER'}, {name:'Status',type:'TEXT'},
      {name:'RecordedAt',type:'TEXT'}, {name:'Merchant',type:'TEXT'}
    ],
    rows: [
      [1,'nora.vale',120,'Complete','2026-03-01 09:00','North Star'],
      [2,'nora.vale',80,'Complete','2026-03-04 11:30','Harbor Supply'],
      [3,'nora.vale',50,'Reversed','2026-03-05 15:00','North Star'],
      [4,'ada.finch',250,'Complete','2026-03-02 10:15','Harbor Supply'],
      [5,'ada.finch',100,'Pending','2026-03-06 16:00','North Star'],
      [6,'zoe.cole',200,'Complete','2026-03-02 12:00','North Star'],
      [7,'zoe.cole',50,'Complete','2026-03-07 12:00','Harbor Supply'],
      [8,'owen.park',175,'Complete','2026-03-03 08:45','North Star'],
      [9,'owen.park',25,'Pending','2026-03-09 14:00','Cedar Exchange'],
      [10,'maya.reed',95,'Complete','2026-03-01 17:00','Cedar Exchange'],
      [11,'iris.bell',110,'Complete','2026-03-04 10:00','Harbor Supply'],
      [12,'iris.bell',40,'Reversed','2026-03-08 10:00','Cedar Exchange'],
      [13,'ben.rivera',70,'Complete','2026-03-01 11:00','Cedar Exchange'],
      [14,'ben.rivera',45,'Reversed','2026-03-05 11:00','Harbor Supply'],
      [15,'theo.gray',60,'Pending','2026-03-06 09:00','North Star'],
      [16,'jack.ellis',130,'Pending','2026-03-06 13:00','Cedar Exchange'],
      [17,'sam.mercer',90,'Reversed','2026-03-07 15:00','Harbor Supply'],
      [18,'sara.lane',70,'Complete','2026-03-08 09:30','Cedar Exchange'],
      [19,'miles.chen',30,'Complete','2026-03-09 16:00','Cedar Exchange'],
      [20,'eli.brooks',20,'Complete','2026-03-09 16:00','Harbor Supply'],
      [21,'nora.vale',30,'Pending','2026-03-05 15:00','Cedar Exchange']
    ]
  },
  witnesses: {
    columns: [{name:'WitnessID',type:'INTEGER'},{name:'Name',type:'TEXT'},{name:'Phone',type:'TEXT'},{name:'District',type:'TEXT'}],
    rows: [
      [1,'Ada Finch',null,'Harbor'],[2,'Maya Reed','555-0101','Central'],
      [3,'Avery Stone',null,'Harbor'],[4,'Nora Vale','555-0102','East'],
      [5,'Rowan Ellis','555-0103','Harbor'],[6,'Eli Brooks',null,'Central'],
      [7,'Zoe Cole','555-0104','North'],[8,'Tessa Lane',null,'North']
    ]
  },
  visits: {
    columns: [{name:'VisitID',type:'INTEGER'},{name:'Username',type:'TEXT'},{name:'Location',type:'TEXT'},{name:'VisitedAt',type:'TEXT'}],
    rows: [
      [1,'nora.vale','Warehouse','2026-03-01 08:00'],[2,'nora.vale','Station','2026-03-04 10:00'],
      [3,'ada.finch','Warehouse','2026-03-02 09:00'],[4,'ada.finch','Warehouse','2026-03-06 15:00'],
      [5,'zoe.cole','Warehouse','2026-03-07 11:00'],[6,'zoe.cole','Terminal','2026-03-08 12:00'],
      [7,'maya.reed','Clinic','2026-03-01 16:00'],[8,'owen.park','Warehouse','2026-03-03 07:30'],
      [9,'ben.rivera','Warehouse','2026-03-05 10:00'],[10,'iris.bell','Market','2026-03-04 09:00'],
      [11,'eli.brooks','Warehouse','2026-03-09 15:00'],[12,'miles.chen','Station','2026-03-09 15:30'],
      [13,'nora.vale','Market','2026-03-09 11:00'],[14,'ada.finch','Terminal','2026-03-09 16:00']
    ]
  }
});

window.SQLPD_DATA.cases.push(
  {
    id:13,title:'Small but not silent',table:'subscribers',topic:'<= and !=',
    brief:'Some small accounts may have been overlooked. From subscribers, return Name and Purchases for people with no more than 10 purchases, excluding those with zero purchases. No row sorting is required.',
    answerSql:'SELECT Name, Purchases FROM subscribers WHERE Purchases <= 10 AND Purchases != 0;',
    hint:'Combine Purchases <= 10 with Purchases != 0 using AND.'
  },
  {
    id:14,title:'Outside the cleared list',table:'subscribers',topic:'NOT IN',
    brief:'Four purchase totals have already been checked: 0, 12, 18 and 25. Return Username and Purchases from subscribers for every account whose total is not in that list.',
    answerSql:'SELECT Username, Purchases FROM subscribers WHERE Purchases NOT IN (0, 12, 18, 25);',
    hint:'Use NOT IN with a comma-separated list inside parentheses.'
  },
  {
    id:15,title:'Beyond the usual range',table:'subscribers',topic:'NOT BETWEEN',
    brief:'Typical accounts have 10 to 30 purchases, inclusive. Return Name and Purchases from subscribers for accounts outside that range, sorted by Purchases ascending and then Name alphabetically.',
    answerSql:'SELECT Name, Purchases FROM subscribers WHERE Purchases NOT BETWEEN 10 AND 30 ORDER BY Purchases, Name;',ordered:true,
    hint:'NOT BETWEEN 10 AND 30 means less than 10 or greater than 30. Break equal-total ties with Name.'
  },
  {
    id:16,title:'Two signals, one shortlist',table:'subscribers',topic:'Parentheses and NOT',
    brief:'Return Name and Purchases from subscribers for accounts with either 12 or 18 purchases, but exclude accounts that subscribed before January 1, 2025. Keep the two purchase alternatives together in your condition.',
    answerSql:"SELECT Name, Purchases FROM subscribers WHERE (Purchases = 12 OR Purchases = 18) AND NOT (SubscribedSince < '2025-01-01');",
    hint:'Wrap the OR alternatives in parentheses, then add AND NOT (SubscribedSince < ...).'
  },
  {
    id:17,title:'Missing callback numbers',table:'witnesses',topic:'IS NULL',
    brief:'The witnesses table records contact details. Return WitnessID and Name for witnesses whose Phone is missing (NULL), sorted by WitnessID ascending.',
    answerSql:'SELECT WitnessID, Name FROM witnesses WHERE Phone IS NULL ORDER BY WitnessID;',ordered:true,
    hint:'A missing value is NULL, not an empty string. Check it with IS NULL rather than = NULL.'
  },
  {
    id:18,title:'A usable contact sheet',table:'witnesses',topic:'COALESCE',
    brief:"Prepare a contact sheet from witnesses. Return Name and Phone as ContactNumber, replacing any NULL phone with the text 'Not recorded'. Sort names alphabetically.",
    answerSql:"SELECT Name, COALESCE(Phone, 'Not recorded') AS ContactNumber FROM witnesses ORDER BY Name;",ordered:true,
    hint:'COALESCE(Phone, fallback) returns Phone when present and the fallback otherwise.'
  },
  {
    id:19,title:'Triage the accounts',table:'subscribers',topic:'CASE expressions',
    brief:"Return Name and a computed ReviewTier from subscribers. Use 'High' for 35 or more purchases, 'Medium' for 15 through 34, and 'Low' for fewer than 15. Sort by Name alphabetically.",
    answerSql:"SELECT Name, CASE WHEN Purchases >= 35 THEN 'High' WHEN Purchases >= 15 THEN 'Medium' ELSE 'Low' END AS ReviewTier FROM subscribers ORDER BY Name;",ordered:true,
    hint:'CASE checks WHEN branches from top to bottom. Put the highest threshold first and finish with ELSE and END.'
  },
  {
    id:20,title:'Follow the money',table:'transactions',topic:'SUM',
    brief:"The transactions table is a recovered sample of payments, not the lifetime purchase totals. Return one value, TotalAmount: the sum of Amount for transactions whose Status is 'Complete'.",
    answerSql:"SELECT SUM(Amount) AS TotalAmount FROM transactions WHERE Status = 'Complete';",
    hint:'Filter to Complete rows with WHERE, then use SUM(Amount) AS TotalAmount.'
  },
  {
    id:21,title:'The typical payment',table:'transactions',topic:'AVG and ROUND',
    brief:"From transactions, calculate the average Amount of payments with Status 'Complete'. Return it as AverageAmount rounded to two decimal places.",
    answerSql:"SELECT ROUND(AVG(Amount), 2) AS AverageAmount FROM transactions WHERE Status = 'Complete';",
    hint:'Nest AVG(Amount) inside ROUND(..., 2). Apply the Complete filter before calculating the average.'
  },
  {
    id:22,title:'The smallest and the largest',table:'transactions',topic:'MIN and MAX',
    brief:"Return one row from transactions containing SmallestAmount and LargestAmount, in that order, for payments whose Status is 'Complete'.",
    answerSql:"SELECT MIN(Amount) AS SmallestAmount, MAX(Amount) AS LargestAmount FROM transactions WHERE Status = 'Complete';",
    hint:'Put MIN(Amount) and MAX(Amount) in the same SELECT list and give each result its requested alias.'
  },
  {
    id:23,title:'Reconcile the ledger',table:'transactions',topic:'Multiple aggregates per group',
    brief:'Summarize transactions by Status. Return Status, the number of records as TransactionCount, and the sum of Amount as TotalAmount. Sort Status alphabetically.',
    answerSql:'SELECT Status, COUNT(*) AS TransactionCount, SUM(Amount) AS TotalAmount FROM transactions GROUP BY Status ORDER BY Status;',ordered:true,
    hint:'GROUP BY Status creates one row per status. COUNT(*) and SUM(Amount) summarize each group.'
  },
  {
    id:24,title:'Merchants worth a visit',table:'transactions',topic:'WHERE with HAVING',
    brief:"Find merchants with at least 300 in completed payments in transactions. Return Merchant and the completed sum as TotalAmount. Sort TotalAmount highest first, then Merchant alphabetically for ties.",
    answerSql:"SELECT Merchant, SUM(Amount) AS TotalAmount FROM transactions WHERE Status = 'Complete' GROUP BY Merchant HAVING SUM(Amount) >= 300 ORDER BY TotalAmount DESC, Merchant;",ordered:true,
    hint:'WHERE selects Complete payments before grouping. HAVING SUM(Amount) >= 300 filters the resulting merchant groups.'
  },
  {
    id:25,title:'Put names to payments',table:'transactions',topic:'INNER JOIN',
    brief:"Join transactions to subscribers using their shared Username. For Complete payments of at least 100, return the subscriber Name, TransactionID and Amount. Sort by TransactionID ascending.",
    answerSql:"SELECT s.Name, t.TransactionID, t.Amount FROM transactions AS t JOIN subscribers AS s ON s.Username = t.Username WHERE t.Status = 'Complete' AND t.Amount >= 100 ORDER BY t.TransactionID;",ordered:true,
    hint:'Use aliases t and s. JOIN subscribers AS s ON s.Username = t.Username connects a payment to its subscriber.'
  },
  {
    id:26,title:'Leave nobody out',table:'subscribers',topic:'LEFT JOIN and COUNT',
    brief:'For every subscriber, show Name and the number of their records in transactions as TransactionCount, including zero when there are none. Join on Username. Sort Name alphabetically.',
    answerSql:'SELECT s.Name, COUNT(t.TransactionID) AS TransactionCount FROM subscribers AS s LEFT JOIN transactions AS t ON t.Username = s.Username GROUP BY s.Username, s.Name ORDER BY s.Name;',ordered:true,
    hint:'LEFT JOIN keeps all subscribers. COUNT(t.TransactionID) ignores the NULL placeholders for subscribers without transactions; COUNT(*) would not.'
  },
  {
    id:27,title:'A named financial shortlist',table:'transactions',topic:'JOIN with GROUP BY and HAVING',
    brief:"Join transactions and subscribers on Username. Return Name and the sum of Complete payment Amount as TotalAmount for subscribers whose completed sum is at least 100. Sort TotalAmount descending, then Name alphabetically.",
    answerSql:"SELECT s.Name, SUM(t.Amount) AS TotalAmount FROM transactions AS t JOIN subscribers AS s ON s.Username = t.Username WHERE t.Status = 'Complete' GROUP BY s.Username, s.Name HAVING SUM(t.Amount) >= 100 ORDER BY TotalAmount DESC, s.Name;",ordered:true,
    hint:'Join first, filter to Complete payments, group by subscriber, and use HAVING to filter the sum.'
  },
  {
    id:28,title:'Above the baseline',table:'subscribers',topic:'Scalar subqueries',
    brief:'From subscribers, return Name and Purchases for accounts whose Purchases exceeds the average Purchases of all subscribers. Sort Name alphabetically.',
    answerSql:'SELECT Name, Purchases FROM subscribers WHERE Purchases > (SELECT AVG(Purchases) FROM subscribers) ORDER BY Name;',ordered:true,
    hint:'A subquery that returns a single value can be used in a comparison. Calculate AVG(Purchases) inside parentheses.'
  },
  {
    id:29,title:'Names from a second file',table:'subscribers',topic:'IN with a subquery',
    brief:"Return Username and Name from subscribers for anyone with at least one Complete transaction of Amount 150 or more. Use Username to connect the tables and return each subscriber once. Sort Name alphabetically.",
    answerSql:"SELECT Username, Name FROM subscribers WHERE Username IN (SELECT Username FROM transactions WHERE Status = 'Complete' AND Amount >= 150) ORDER BY Name;",ordered:true,
    hint:'An IN subquery can return the qualifying usernames from transactions. The outer query selects subscribers with those usernames.'
  },
  {
    id:30,title:'At the warehouse',table:'visits',topic:'Correlated EXISTS',
    brief:"Find subscribers with a record in visits at Location 'Warehouse' on or after March 5, 2026. Connect the two tables using Username. Return each matching Name once, alphabetically.",
    answerSql:"SELECT s.Name FROM subscribers AS s WHERE EXISTS (SELECT 1 FROM visits AS v WHERE v.Username = s.Username AND v.Location = 'Warehouse' AND v.VisitedAt >= '2026-03-05') ORDER BY s.Name;",ordered:true,
    hint:'EXISTS tests whether at least one matching visit exists. Link v.Username to s.Username inside the subquery.'
  },
  {
    id:31,title:'No completed trail',table:'subscribers',topic:'NOT EXISTS',
    brief:"Return Username and Name for subscribers with no transactions whose Status is 'Complete'. Accounts with only Pending or Reversed payments also qualify. Connect on Username and sort Name alphabetically.",
    answerSql:"SELECT s.Username, s.Name FROM subscribers AS s WHERE NOT EXISTS (SELECT 1 FROM transactions AS t WHERE t.Username = s.Username AND t.Status = 'Complete') ORDER BY s.Name;",ordered:true,
    hint:'NOT EXISTS keeps a subscriber only when the correlated subquery finds no Complete transaction for that Username.'
  },
  {
    id:32,title:'Combine the interview lists',table:'witnesses',topic:'UNION',
    brief:"Build one interview list containing witnesses in District 'Harbor' and subscribers with zero Purchases. Return a single Name column, remove duplicate names, and sort alphabetically.",
    answerSql:"SELECT Name FROM witnesses WHERE District = 'Harbor' UNION SELECT Name FROM subscribers WHERE Purchases = 0 ORDER BY Name;",ordered:true,
    hint:'UNION stacks compatible SELECT results and removes duplicates. Both SELECT statements must return the same number of columns.'
  },
  {
    id:33,title:'A reusable payment summary',table:'transactions',topic:'Common table expressions',
    brief:"Create a summary of Complete transactions by Username. Return Username and the completed sum as TotalAmount for sums greater than 150. Sort TotalAmount descending, then Username alphabetically. A WITH clause can name the summary.",
    answerSql:"WITH totals AS (SELECT Username, SUM(Amount) AS TotalAmount FROM transactions WHERE Status = 'Complete' GROUP BY Username) SELECT Username, TotalAmount FROM totals WHERE TotalAmount > 150 ORDER BY TotalAmount DESC, Username;",ordered:true,
    hint:'WITH totals AS (...) names an intermediate result. The outer SELECT can filter and sort its TotalAmount column.'
  },
  {
    id:34,title:'Money and movement',table:'transactions',topic:'Joining aggregated CTEs',
    brief:"For usernames with at least two visit records, combine the sum of their Complete transaction Amount with their total visit count. Return Username, TotalAmount and VisitCount. Include only usernames with at least one Complete payment. Connect the summaries using Username; sort Username alphabetically.",
    answerSql:"WITH payments AS (SELECT Username, SUM(Amount) AS TotalAmount FROM transactions WHERE Status = 'Complete' GROUP BY Username), movement AS (SELECT Username, COUNT(*) AS VisitCount FROM visits GROUP BY Username HAVING COUNT(*) >= 2) SELECT p.Username, p.TotalAmount, m.VisitCount FROM payments AS p JOIN movement AS m ON m.Username = p.Username ORDER BY p.Username;",ordered:true,
    hint:'Aggregate transactions and visits separately in two CTEs, then join the summaries. Joining raw records first would multiply payments across visits.'
  },
  {
    id:35,title:'The latest entry per account',table:'transactions',topic:'ROW_NUMBER window function',
    brief:'From transactions, find the newest record for each Username, regardless of status. Newer RecordedAt wins; if timestamps tie, the greater TransactionID wins. Return Username, TransactionID, Amount and RecordedAt, sorted by Username alphabetically.',
    answerSql:'WITH recent AS (SELECT Username, TransactionID, Amount, RecordedAt, ROW_NUMBER() OVER (PARTITION BY Username ORDER BY RecordedAt DESC, TransactionID DESC) AS RowNum FROM transactions) SELECT Username, TransactionID, Amount, RecordedAt FROM recent WHERE RowNum = 1 ORDER BY Username;',ordered:true,
    hint:'ROW_NUMBER() OVER (PARTITION BY Username ORDER BY RecordedAt DESC, TransactionID DESC) numbers each account’s records newest first. Filter RowNum = 1 in an outer SELECT.'
  },
  {
    id:36,title:'Rank the complete picture',table:'transactions',topic:'RANK window function',
    brief:"Total Complete transaction Amount by Username, then rank those totals highest first. Equal totals share a rank and leave gaps afterward (1, 1, 3). Return Username, TotalAmount and PaymentRank. Sort PaymentRank ascending, then Username alphabetically.",
    answerSql:"WITH totals AS (SELECT Username, SUM(Amount) AS TotalAmount FROM transactions WHERE Status = 'Complete' GROUP BY Username) SELECT Username, TotalAmount, RANK() OVER (ORDER BY TotalAmount DESC) AS PaymentRank FROM totals ORDER BY PaymentRank, Username;",ordered:true,
    hint:'Aggregate in a CTE, then use RANK() OVER (ORDER BY TotalAmount DESC). Keep Username out of the window’s ORDER BY so equal totals remain tied; use it only in the final sort.'
  }
);

for (const item of window.SQLPD_DATA.cases) {
  item.chapter = item.id <= 12 ? 'Fundamentals' : item.id <= 24 ? 'Investigation' : 'Advanced';
  item.difficulty = item.id <= 12 ? 'Beginner' : item.id <= 24 ? 'Intermediate' : 'Advanced';
}

window.SQLPD_DATA.guide.push(
  {title:'Missing values: NULL',body:'NULL represents an unknown or absent value. Ordinary equality cannot test for it. Use IS NULL or IS NOT NULL. COUNT(column) counts only non-NULL values, whereas COUNT(*) counts rows.',sql:'SELECT Name FROM witnesses WHERE Phone IS NULL;'},
  {title:'Replace missing values with COALESCE',body:'COALESCE returns its first non-NULL argument. It is useful for a readable fallback without changing the stored evidence.',sql:"SELECT Name, COALESCE(Phone, 'Not recorded') AS ContactNumber FROM witnesses;"},
  {title:'Choose labels with CASE',body:'A CASE expression returns the value from the first matching WHEN branch. ELSE provides a fallback. End the expression with END and optionally give it an alias.',sql:"SELECT Name, CASE WHEN Purchases >= 35 THEN 'High' ELSE 'Standard' END AS ReviewTier FROM subscribers;"},
  {title:'SUM, AVG, MIN, MAX and ROUND',body:'SUM adds values, AVG calculates their mean, and MIN and MAX find the extremes. These aggregates ignore NULL inputs. ROUND(value, places) limits decimal precision for display or a requested result.',sql:"SELECT SUM(Amount) AS TotalAmount, ROUND(AVG(Amount), 2) AS AverageAmount, MIN(Amount) AS SmallestAmount, MAX(Amount) AS LargestAmount FROM transactions WHERE Status = 'Complete';"},
  {title:'Connect evidence with JOIN',body:'An INNER JOIN keeps combinations that satisfy its ON condition. Here Username links a subscriber to a transaction. Aliases such as s and t make columns unambiguous. Multiple transactions can produce multiple rows for one subscriber.',sql:'SELECT s.Name, t.TransactionID, t.Amount FROM subscribers AS s JOIN transactions AS t ON t.Username = s.Username;'},
  {title:'Keep unmatched records with LEFT JOIN',body:'LEFT JOIN preserves every row from the left table. Missing matches produce NULL values on the right. To count actual matches, count a non-NULL key from the right table rather than COUNT(*).',sql:'SELECT s.Name, COUNT(t.TransactionID) AS TransactionCount FROM subscribers AS s LEFT JOIN transactions AS t ON t.Username = s.Username GROUP BY s.Username, s.Name;'},
  {title:'Use a scalar subquery',body:'A parenthesized SELECT can supply one value to another query, such as an average threshold. A scalar subquery should return one column and one row for a clearly defined result.',sql:'SELECT Name, Purchases FROM subscribers WHERE Purchases > (SELECT AVG(Purchases) FROM subscribers);'},
  {title:'Use a subquery with IN',body:'An IN subquery returns one column containing the allowed values. A subscriber appears once in the outer result even when several matching transactions exist. Be careful with NOT IN when the subquery could contain NULL; NOT EXISTS is often clearer.',sql:"SELECT Name FROM subscribers WHERE Username IN (SELECT Username FROM transactions WHERE Status = 'Complete');"},
  {title:'Test related evidence with EXISTS',body:'EXISTS is true when its subquery finds at least one row. A correlated subquery refers to the current outer row, such as s.Username. NOT EXISTS finds rows without any matching related evidence.',sql:"SELECT s.Name FROM subscribers AS s WHERE EXISTS (SELECT 1 FROM visits AS v WHERE v.Username = s.Username AND v.Location = 'Warehouse');"},
  {title:'Combine result sets with UNION',body:'UNION combines rows from two compatible SELECT statements and removes duplicates. UNION ALL keeps duplicates. Both sides must select the same number of columns, in a compatible order. Put the final ORDER BY after the combined query.',sql:"SELECT Name FROM witnesses WHERE District = 'Harbor' UNION SELECT Name FROM subscribers WHERE Purchases = 0 ORDER BY Name;"},
  {title:'Name an intermediate result with WITH',body:'A common table expression (CTE) names a query result for use in the following SELECT. Write WITH name AS (...). Several CTEs can be separated by commas. Summarizing each table before joining avoids multiplying totals across repeated matches.',sql:"WITH totals AS (SELECT Username, SUM(Amount) AS TotalAmount FROM transactions WHERE Status = 'Complete' GROUP BY Username) SELECT Username, TotalAmount FROM totals WHERE TotalAmount > 150;"},
  {title:'Number related rows with ROW_NUMBER',body:'A window function calculates across related rows without collapsing them. PARTITION BY starts numbering again for each group, while the window ORDER BY defines their sequence. Use a CTE to filter the computed row number. A final ORDER BY controls display order separately.',sql:'WITH numbered AS (SELECT Username, TransactionID, ROW_NUMBER() OVER (PARTITION BY Username ORDER BY RecordedAt DESC, TransactionID DESC) AS RowNum FROM transactions) SELECT Username, TransactionID FROM numbered WHERE RowNum = 1 ORDER BY Username;'},
  {title:'Rank totals and preserve ties',body:'RANK assigns equal values the same position and skips later positions after a tie: 1, 1, 3. DENSE_RANK would instead give 1, 1, 2. ROW_NUMBER gives each row a distinct number. Do not add a tie-breaking column inside the RANK window when equal totals should share a rank.',sql:"WITH totals AS (SELECT Username, SUM(Amount) AS TotalAmount FROM transactions WHERE Status = 'Complete' GROUP BY Username) SELECT Username, TotalAmount, RANK() OVER (ORDER BY TotalAmount DESC) AS PaymentRank FROM totals ORDER BY PaymentRank, Username;"}
);
