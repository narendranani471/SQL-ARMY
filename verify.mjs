import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import expectedFoundations from './tests/expected-foundations.mjs';
import expectedInvestigations from './tests/expected-investigations.mjs';
import expectedAdvanced from './tests/expected-advanced.mjs';

// Run the deployed worker source against the actual bundled sql.js and WASM.
// Only the browser worker transport and asset loader are emulated.
const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const require = createRequire(import.meta.url);
const initSqlJs = require(path.join(dist, 'vendor', 'sql-wasm.js'));
const wasmBinary = fs.readFileSync(path.join(dist, 'vendor', 'sql-wasm.wasm'));
const dataContext = vm.createContext({ window: {} });
vm.runInContext(fs.readFileSync(path.join(dist, 'cases.js'), 'utf8'), dataContext);
for(const file of ['exercises-foundations.js','exercises-investigations.js','exercises-advanced.js']) vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),dataContext);
const data = JSON.parse(JSON.stringify(dataContext.window.SQLPD_DATA));
const mailbox = new Map();
const sandbox = {
  console,
  self: { postMessage(message) { mailbox.set(message.id, message); } },
  importScripts(asset) {
    assert.equal(asset, 'vendor/sql-wasm.js');
    sandbox.initSqlJs = options => initSqlJs({ ...options, wasmBinary });
  },
};
const workerContext = vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(dist, 'db-worker.js'), 'utf8'), workerContext);
let requestId = 0;
async function send(type, payload) {
  const id = ++requestId;
  await sandbox.self.onmessage({ data: { id, type, payload } });
  assert.ok(mailbox.has(id), 'Worker must reply using the request ID');
  const message = mailbox.get(id);
  mailbox.delete(id);
  return JSON.parse(JSON.stringify(message));
}
async function query(sql) {
  const message = await send('query', sql);
  assert.equal(message.error, undefined, `Unexpected SQL error for ${sql}: ${message.error}`);
  return message.result;
}
async function rejects(sql, expected = /.+/) {
  const message = await send('query', sql);
  assert.equal(typeof message.error, 'string', `Expected an error for ${sql}`);
  assert.match(message.error, expected);
  assert.equal(message.result, undefined, 'Errors must not also return a successful result');
  return message.error;
}
function sorted(rows) { return rows.map(row => JSON.stringify(row)).sort(); }
const rows = data.tables.subscribers.rows;
const columns = data.tables.subscribers.columns.map(c => c.name);
const project = (input, indexes) => input.map(row => indexes.map(i => row[i]));
const groups = new Map();
for (const row of rows) groups.set(row[5], (groups.get(row[5]) || 0) + 1);
const expectedCases = [
  [columns, rows],
  [['Name', 'MailingAddress'], project(rows, [1, 4])],
  [columns, rows.filter(row => row[0] === 'nora.vale')],
  [['Name', 'Purchases'], project(rows.filter(row => row[5] >= 35), [1, 5])],
  [['Name', 'SubscribedSince'], project(rows.filter(row => row[3] >= '2025-01-01' && row[3] < '2026-01-01'), [1, 3])],
  [['Name', 'MailingAddress'], project(rows.filter(row => row[4].includes('Harbor')), [1, 4])],
  [['Username', 'Name'], project(rows.filter(row => ['Ada Finch', 'Zoe Cole'].includes(row[1])), [0, 1])],
  [['Name', 'Purchases'], project(rows.filter(row => row[5] >= 10 && row[5] <= 20), [1, 5])],
  [['Username', 'Name', 'Purchases'], project(rows.filter(row => [0, 40, 50].includes(row[5])), [0, 1, 5])],
  [['Name', 'Purchases'], project([...rows].sort((a, b) => b[5] - a[5] || a[1].localeCompare(b[1])).slice(0, 5), [1, 5])],
  [['Purchases'], [...new Set(rows.map(row => row[5]))].sort((a, b) => a - b).map(value => [value])],
  [['Purchases', 'SubscriberCount'], [...groups].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1] || a[0] - b[0])],
];
// Compute expected evidence directly from fixture records, independently of SQL.
const tx = data.tables.transactions.rows;
const witnesses = data.tables.witnesses.rows;
const visits = data.tables.visits.rows;
const completed = tx.filter(row => row[3] === 'Complete');
const byName = (a, b) => a[1].localeCompare(b[1]);
const accountByUsername = new Map(rows.map(row => [row[0], row]));
function summarize(input, keyIndex, valueIndex) {
  const totals = new Map();
  for (const row of input) totals.set(row[keyIndex], (totals.get(row[keyIndex]) || 0) + (valueIndex === undefined ? 1 : row[valueIndex]));
  return totals;
}
const totalsByUsername = summarize(completed, 1, 2);
const visitsByUsername = summarize(visits, 1);
const transactionsByUsername = summarize(tx, 1);
const completeAmountSum = completed.reduce((total, row) => total + row[2], 0);
const aboveAverage = rows.reduce((total, row) => total + row[5], 0) / rows.length;
const highPaymentUsers = new Set(completed.filter(row => row[2] >= 150).map(row => row[1]));
const warehouseUsers = new Set(visits.filter(row => row[2] === 'Warehouse' && row[3] >= '2026-03-05').map(row => row[1]));
const latestTransaction = new Map();
for (const row of tx) {
  const prior = latestTransaction.get(row[1]);
  if (!prior || row[4] > prior[4] || row[4] === prior[4] && row[0] > prior[0]) latestTransaction.set(row[1], row);
}
const rankedTotals = [...totalsByUsername].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
expectedCases.push(
  [['Name', 'Purchases'], project(rows.filter(row => row[5] <= 10 && row[5] !== 0), [1, 5])],
  [['Username', 'Purchases'], project(rows.filter(row => ![0, 12, 18, 25].includes(row[5])), [0, 5])],
  [['Name', 'Purchases'], project(rows.filter(row => row[5] < 10 || row[5] > 30).sort((a, b) => a[5] - b[5] || byName(a, b)), [1, 5])],
  [['Name', 'Purchases'], project(rows.filter(row => [12, 18].includes(row[5]) && row[3] >= '2025-01-01'), [1, 5])],
  [['WitnessID', 'Name'], project(witnesses.filter(row => row[2] === null).sort((a, b) => a[0] - b[0]), [0, 1])],
  [['Name', 'ContactNumber'], [...witnesses].sort(byName).map(row => [row[1], row[2] ?? 'Not recorded'])],
  [['Name', 'ReviewTier'], [...rows].sort(byName).map(row => [row[1], row[5] >= 35 ? 'High' : row[5] >= 15 ? 'Medium' : 'Low'])],
  [['TotalAmount'], [[completeAmountSum]]],
  [['AverageAmount'], [[Math.round(completeAmountSum / completed.length * 100) / 100]]],
  [['SmallestAmount', 'LargestAmount'], [[Math.min(...completed.map(row => row[2])), Math.max(...completed.map(row => row[2]))]]],
  [['Status', 'TransactionCount', 'TotalAmount'], [...new Set(tx.map(row => row[3]))].sort().map(status => [status, tx.filter(row => row[3] === status).length, tx.filter(row => row[3] === status).reduce((sum, row) => sum + row[2], 0)])],
  [['Merchant', 'TotalAmount'], [...summarize(completed, 5, 2)].filter(([, total]) => total >= 300).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))],
  [['Name', 'TransactionID', 'Amount'], completed.filter(row => row[2] >= 100).sort((a, b) => a[0] - b[0]).map(row => [accountByUsername.get(row[1])[1], row[0], row[2]])],
  [['Name', 'TransactionCount'], [...rows].sort(byName).map(row => [row[1], transactionsByUsername.get(row[0]) || 0])],
  [['Name', 'TotalAmount'], [...totalsByUsername].filter(([, total]) => total >= 100).map(([username, total]) => [accountByUsername.get(username)[1], total]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))],
  [['Name', 'Purchases'], project(rows.filter(row => row[5] > aboveAverage).sort(byName), [1, 5])],
  [['Username', 'Name'], project(rows.filter(row => highPaymentUsers.has(row[0])).sort(byName), [0, 1])],
  [['Name'], rows.filter(row => warehouseUsers.has(row[0])).sort(byName).map(row => [row[1]])],
  [['Username', 'Name'], project(rows.filter(row => !totalsByUsername.has(row[0])).sort(byName), [0, 1])],
  [['Name'], [...new Set([...witnesses.filter(row => row[3] === 'Harbor').map(row => row[1]), ...rows.filter(row => row[5] === 0).map(row => row[1])])].sort().map(name => [name])],
  [['Username', 'TotalAmount'], [...totalsByUsername].filter(([, total]) => total > 150).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))],
  [['Username', 'TotalAmount', 'VisitCount'], [...totalsByUsername].filter(([username]) => visitsByUsername.get(username) >= 2).sort((a, b) => a[0].localeCompare(b[0])).map(([username, total]) => [username, total, visitsByUsername.get(username)])],
  [['Username', 'TransactionID', 'Amount', 'RecordedAt'], [...latestTransaction.values()].sort((a, b) => a[1].localeCompare(b[1])).map(row => [row[1], row[0], row[2], row[4]])],
  [['Username', 'TotalAmount', 'PaymentRank'], rankedTotals.map(([username, total]) => [username, total, rankedTotals.findIndex(([, value]) => value === total) + 1])]
);
const expectedById = new Map(expectedCases.map((item,index)=>[index+1,{columns:item[0],values:item[1]}]));
for(const factory of [expectedFoundations,expectedInvestigations,expectedAdvanced]) {
  for(const [id,result] of factory(data)) {
    assert.ok(!expectedById.has(id),`Duplicate expected exercise ID ${id}`);
    expectedById.set(id,result);
  }
}
let passed = 0;
let failed = 0;
async function test(name, run) {
  try { await run(); passed++; console.log(`PASS ${name}`); }
  catch (error) { failed++; console.error(`FAIL ${name}\n  ${error.message}`); }
}

await test('database initialization loads all 25 fictional rows', async () => {
  assert.deepEqual(await send('init', data.tables), { id: requestId, result: true });
  assert.deepEqual(await query('SELECT COUNT(*) AS total FROM subscribers;'), { columns: ['total'], values: [[25]] });
});
await test('all 300 free cases have unique definitions, difficulty levels and evidence references', async () => {
  assert.equal(data.cases.length, 300);
  assert.equal(expectedCases.length, 36);
  assert.equal(expectedById.size,300);
  assert.deepEqual(data.cases.map(item => item.id), Array.from({length:300}, (_, i) => i + 1));
  assert.equal(new Set(data.cases.map(c=>c.title.toLowerCase())).size,300,'Case titles must be distinct');
  assert.equal(new Set(data.cases.map(c=>c.answerSql.trim().replace(/\s+/g,' ').toLowerCase())).size,300,'SQL solutions must be distinct');
  for (const item of data.cases) {
    if(item.id<=36)assert.equal(item.chapter, item.id <= 12 ? 'Fundamentals' : item.id <= 24 ? 'Investigation' : 'Advanced');
    assert.ok(item.chapter);
    assert.ok(['Beginner','Intermediate','Advanced'].includes(item.difficulty));
    assert.ok(data.tables[item.table], `Unknown primary table in case ${item.id}`);
    assert.ok(item.brief && item.hint && item.answerSql && item.topic);
  }
  for (const row of [...tx, ...visits]) assert.ok(accountByUsername.has(row[1]), 'Every transaction and visit must refer to a known subscriber');
  assert.equal(new Set(tx.map(row => row[0])).size, tx.length);
  assert.equal(new Set(visits.map(row => row[0])).size, visits.length);
});
for (const [index, item] of data.cases.entries()) {
  await test(`case ${item.id}: ${item.topic}`, async () => {
    const actual = await query(item.answerSql);
    const {columns:names,values} = expectedById.get(item.id);
    assert.deepEqual(actual.columns, names, 'Projection column order must match the brief');
    assert.deepEqual(item.ordered ? actual.values : sorted(actual.values), item.ordered ? values : sorted(values));
    assert.ok(actual.values.length > 0, 'The case must have a non-empty answer');
  });
}
await test('all guide examples execute with the bundled SQLite engine', async () => {
  for (const item of data.guide) if (item.sql) await query(item.sql);
});
await test('invalid syntax and unknown evidence produce errors', async () => {
  await rejects('SELECT FROM subscribers;', /syntax/i);
  await rejects('SELECT MissingColumn FROM subscribers;', /no such column/i);
  await rejects('SELECT * FROM missing_table;', /no such table/i);
});
await test('multiple statements are rejected without returning the first result', async () => {
  await rejects('SELECT Name FROM subscribers; SELECT Purchases FROM subscribers;', /one SELECT/i);
  await rejects('SELECT 1; DELETE FROM subscribers;', /one SELECT|readonly/i);
  await rejects('SELECT 1; PRAGMA query_only = OFF;', /one SELECT/i);
  await rejects('WITH clue AS (SELECT 1) DELETE FROM subscribers;', /readonly|SELECT|read.only/i);
  assert.deepEqual((await query('SELECT COUNT(*) FROM subscribers;')).values, [[25]]);
});
await test('semicolons inside strings and comments remain valid single statements', async () => {
  assert.deepEqual((await query("SELECT 'clue; detail' AS Note; -- another ; is a comment\n")).values, [['clue; detail']]);
  assert.deepEqual((await query('/* SELECT 2; */ SELECT 1 AS value;')).values, [[1]]);
});
await test('zero matching rows preserve the requested schema', async () => {
  assert.deepEqual(await query('SELECT Username, Purchases FROM subscribers WHERE Purchases < 0;'), { columns: ['Username', 'Purchases'], values: [] });
});
await test('empty statements produce a useful retrieval error', async () => {
  await rejects('  ; -- no query\n', /SELECT/i);
});
await test('read-only mode blocks INSERT, UPDATE, DELETE, and DROP', async () => {
  await rejects("INSERT INTO subscribers (Username) VALUES ('intruder');", /readonly|SELECT|read.only/i);
  await rejects('UPDATE subscribers SET Purchases = 999;', /readonly|SELECT|read.only/i);
  await rejects('DELETE FROM subscribers;', /readonly|SELECT|read.only/i);
  await rejects('DROP TABLE subscribers;', /readonly|SELECT|read.only/i);
  await rejects('WITH clue AS (SELECT 1) UPDATE subscribers SET Purchases = 999;', /readonly|SELECT|read.only/i);
  assert.deepEqual(await query('SELECT * FROM subscribers;'), { columns, values: rows });
});
await test('exactly 1000 result rows are allowed', async () => {
  const result = await query('WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x + 1 FROM n WHERE x < 1000) SELECT x FROM n;');
  assert.equal(result.values.length, 1000);
  assert.deepEqual(result.values[999], [1000]);
});
await test('results over 1000 rows fail cleanly and the next query still works', async () => {
  await rejects('WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x + 1 FROM n WHERE x < 1001) SELECT x FROM n;', /1000/);
  assert.deepEqual((await query('SELECT 42 AS answer;')).values, [[42]]);
});
await test('stored null, integer, real, Unicode and quoted text roundtrip faithfully', async () => {
  const sample = [[null, -42, 3.125, "O'Neil; café — 🕵️", '00123']];
  await send('init', { types: { columns: [{ name: 'Absent', type: 'TEXT' }, { name: 'IntegerValue', type: 'INTEGER' }, { name: 'RealValue', type: 'REAL' }, { name: 'Note', type: 'TEXT' }, { name: 'Code', type: 'TEXT' }], rows: sample } });
  assert.deepEqual((await query('SELECT * FROM types;')).values, sample);
  await send('init', data.tables);
  await rejects('SELECT * FROM types;', /no such table/i);
  assert.deepEqual((await query('SELECT COUNT(*) FROM subscribers;')).values, [[25]]);
});
await test('a PRAGMA cannot disable read-only protection through the worker API', async () => {
  await rejects('PRAGMA query_only = OFF;', /SELECT|read.only/i);
  await rejects('UPDATE subscribers SET Purchases = 999;', /readonly|SELECT|read.only/i);
  assert.deepEqual((await query('SELECT * FROM subscribers;')).values, rows);
});
await send('init', data.tables);

// Exercise the actual pure comparison function without booting or mocking the UI.
const appSource = fs.readFileSync(path.join(dist, 'app.js'), 'utf8');
const matchSource = appSource.match(/function matchingResults\(actual,expected,ordered\)\s*\{[\s\S]*?\n  \}/)?.[0];
await test('answer comparison keeps projection order, aliases, row order and duplicates correct', async () => {
  assert.ok(matchSource, 'Find the real matchingResults function in app.js');
  const compare = vm.runInNewContext(`(${matchSource})`);
  const expected = await query(data.cases[1].answerSql);
  const reversed = await query('SELECT MailingAddress, Name FROM subscribers;');
  assert.equal(compare(reversed, expected, false), false, 'Reversed columns must not pass a brief that specifies column order');
  const aliases = await query('SELECT Name AS Person, MailingAddress AS Address FROM subscribers;');
  assert.equal(compare(aliases, expected, false), true, 'Equivalent aliases may pass');
  const reversedRows = { columns: expected.columns, values: [...expected.values].reverse() };
  assert.equal(compare(reversedRows, expected, false), true, 'Unordered briefs may accept reordered rows');
  assert.equal(compare(reversedRows, expected, true), false, 'Ordered briefs must reject reordered rows');
  const duplicate = { columns: expected.columns, values: [...expected.values.slice(1), expected.values[1]] };
  assert.equal(compare(duplicate, expected, false), false, 'Duplicate rows must not hide missing evidence');
});

console.log(`\n${passed} passed; ${failed} failed. sql.js ${require(path.join(dist, 'vendor', 'sql-wasm.js')) === initSqlJs ? 'bundled engine' : 'engine'} and real WASM exercised.`);
process.exitCode = failed ? 1 : 0;
