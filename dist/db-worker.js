importScripts('vendor/sql-wasm.js');
let db;
const ready = initSqlJs({locateFile: file => `vendor/${file}`});
self.onmessage = async ({data}) => {
  const {id,type,payload} = data;
  try {
    const SQL = await ready;
    if(type === 'init') {
      if(db) db.close();
      db = new SQL.Database();
      for(const [name, table] of Object.entries(payload)) {
        db.run(`CREATE TABLE "${name}" (${table.columns.map(c => `"${c.name}" ${c.type}`).join(',')});`);
        const stmt = db.prepare(`INSERT INTO "${name}" VALUES (${table.columns.map(()=>'?').join(',')})`);
        for(const row of table.rows) stmt.run(row);
        stmt.free();
      }
      db.run('PRAGMA query_only = ON;');
      self.postMessage({id,result:true});
    } else {
      const syntax = payload.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\[[^\]]*\]|--[^\r\n]*|\/\*[\s\S]*?\*\//g, token => token.startsWith('--') || token.startsWith('/*') ? ' ' : '?');
      if(syntax.split(';').filter(part => part.trim()).length > 1) throw new Error('Run one SELECT statement at a time.');
      if(!/^\s*(?:--[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*(SELECT|WITH)\b/i.test(payload)) throw new Error('Only SELECT queries are allowed. The case database is read-only.');
      const statements = db.iterateStatements(payload);
      const values = [];
      let columns;
      let count = 0;
      try {
        for(const statement of statements) {
          count++;
          if(count > 1) throw new Error('Run one SELECT statement at a time.');
          columns = statement.getColumnNames();
          while(statement.step()) {
            values.push(statement.get());
            if(values.length > 1000) throw new Error('This result is too large. Add a LIMIT of 1000 or less.');
          }
        }
      } finally { try { while(!statements.next().done) {} } catch {} }
      if(!columns?.length) throw new Error('Use a SELECT query to retrieve evidence.');
      self.postMessage({id,result:{columns,values}});
    }
  } catch(error) { self.postMessage({id,error:error.message}); }
};
