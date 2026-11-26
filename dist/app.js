(() => {
  'use strict';
  const {tables,cases,guide} = window.SQLPD_DATA;
  const $ = id => document.getElementById(id);
  // Keep the legacy storage key so the SQL Army redesign preserves saved progress.
  const storageKey = 'sqlpd-recreation-v1';
  let state = {current:0,solved:[],drafts:{}};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if(saved && typeof saved === 'object') {
      state.current = Number.isInteger(saved.current) && saved.current >= 0 && saved.current < cases.length ? saved.current : 0;
      state.solved = Array.isArray(saved.solved) ? [...new Set(saved.solved.filter(id => cases.some(c=>c.id===id)))] : [];
      state.drafts = saved.drafts && typeof saved.drafts === 'object' ? saved.drafts : {};
    }
  } catch {}
  let lastResult = null, executedQuery = '', currentTab = 'brief', fragmentTab = 'table', selectedTable = cases[state.current].table;
  let worker, nextRequest = 0, busy = false, modalOrigin;
  const pending = new Map();
  const currentCase = () => cases[state.current];
  function save() { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {} }
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if(text !== undefined) node.textContent = text;
    if(className) node.className = className;
    return node;
  }
  function button(text, action, className='outline-button') {
    const node = el('button',text,className); node.type='button'; node.addEventListener('click',action); return node;
  }
  function announce(text) { $('announcement').textContent=text; }
  function rpc(type,payload) {
    return new Promise((resolve,reject)=>{
      const id=++nextRequest;
      const timer=setTimeout(()=>{
        if(!pending.has(id)) return;
        const error = new Error('This query took too long. Simplify it and try again.');
        for(const p of pending.values()){clearTimeout(p.timer);p.reject(error);}
        pending.clear();
        worker.terminate();
        initializeDatabase();
      },12000);
      pending.set(id,{resolve,reject,timer});
      worker.postMessage({id,type,payload});
    });
  }
  let databaseReady;
  function initializeDatabase() {
    worker=new Worker('db-worker.js');
    worker.onmessage=({data})=>{
      const p=pending.get(data.id);if(!p)return;
      clearTimeout(p.timer);pending.delete(data.id);
      data.error?p.reject(new Error(data.error)):p.resolve(data.result);
    };
    worker.onerror=()=>{
      for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('The SQL engine could not load. Refresh the page and try again.'));}
      pending.clear();
    };
    databaseReady=rpc('init',tables);
    databaseReady.catch(()=>{});
  }
  initializeDatabase();
  function openModal(title, content) {
    if(!$('modal').open) modalOrigin=document.activeElement;
    $('modal-title').textContent=title;
    $('modal-content').replaceChildren(...(Array.isArray(content)?content:[content]));
    if(!$('modal').open) $('modal').showModal();
    $('close-modal').focus();
  }
  function closeModal() { $('modal').close(); }
  $('close-modal').addEventListener('click',closeModal);
  $('modal').addEventListener('close',()=>modalOrigin?.focus());
  function showTab(tab) {
    currentTab=tab;
    document.querySelectorAll('[data-tab]').forEach(node=>{
      const selected=node.dataset.tab===tab;
      node.setAttribute('aria-selected',selected);
      node.tabIndex=selected?0:-1;
    });
    document.querySelectorAll('.tab-panel').forEach(node=>node.hidden=node.id!==`${tab}-panel`);
    if(tab==='results') renderResults();
    if(tab==='profile') renderProfile();
    window.scrollTo(0,0);
  }
  function startGame() { $('landing').hidden=true;$('game').hidden=false;showTab('brief');$('brief-tab').focus(); }
  function updateCase(index) {
    if(busy) return;
    state.current=index;selectedTable=currentCase().table;lastResult=null;executedQuery='';
    $('mission-text').textContent=currentCase().brief;
    $('case-meta').textContent=`Mission ${state.current+1} of ${cases.length} · ${currentCase().difficulty} · ${currentCase().topic}`;
    if($('active-mission')) $('active-mission').textContent=currentCase().title;
    $('small-brief').textContent=currentCase().brief;
    $('case-hint').textContent=currentCase().hint;
    $('query-editor').value=typeof state.drafts[currentCase().id]==='string'?state.drafts[currentCase().id]:'';
    syncEditor();renderFragments();save();
  }
  function syncEditor() {
    $('editor-placeholder').hidden=!!$('query-editor').value;
    state.drafts[currentCase().id]=$('query-editor').value;
    save();
  }
  function insertFragment(value) {
    const editor=$('query-editor');
    const start=editor.selectionStart,end=editor.selectionEnd;
    let before=editor.value.slice(0,start), after=editor.value.slice(end), insert=value;
    const isClause=/^(FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT)$/i.test(value);
    if(isClause && before.trim()) insert='\n'+value+' ';
    else if(value===';'||value===','||value===')') {before=before.trimEnd();insert=value+(value===','?' ':'');}
    else insert=(before && !/[\s(]$/.test(before)?' ':'')+value+' ';
    editor.value=before+insert+after;
    const pos=before.length+insert.length;
    editor.focus();editor.setSelectionRange(pos,pos);syncEditor();
  }
  function fragmentButton(value,label) {
    const node=button(label||value,()=>insertFragment(value),'fragment-chip');return node;
  }
  function renderFragments() {
    document.querySelectorAll('[data-fragments]').forEach(n=>n.setAttribute('aria-selected',n.dataset.fragments===fragmentTab));
    const container=$('fragments-content');container.replaceChildren();
    if(fragmentTab==='table') {
      if(Object.keys(tables).length>1) {
        const select=el('select',undefined,'table-picker');select.setAttribute('aria-label','Database table');
        for(const name of Object.keys(tables)){const option=el('option',name);option.value=name;option.selected=name===selectedTable;select.append(option);}
        select.addEventListener('change',()=>{selectedTable=select.value;renderFragments();});container.append(select);
      }
      const schema=el('div',undefined,'schema'),header=el('div',undefined,'schema-head');
      const alias=selectedTable.split('_').at(-1).charAt(0).toUpperCase();
      header.append(button('*',()=>insertFragment('*'),''),button(selectedTable,()=>insertFragment(selectedTable),'table-name'),button(alias,()=>insertFragment(alias),''));
      schema.append(header);
      for(const column of tables[selectedTable].columns) schema.append(button(column.name,()=>insertFragment(column.name),'schema-column'));
      container.append(schema);
    } else {
      const grid=el('div',undefined,'fragments-grid');
      const fragments=fragmentTab==='keywords'?['DISTINCT','LIMIT','OFFSET','ASC','DESC','AS','COUNT','SUM','AVG','MIN','MAX','JOIN','LEFT JOIN','ON','WITH','UNION','INTERSECT','EXCEPT','EXISTS','CASE','WHEN','THEN','ELSE','END','COALESCE','ROW_NUMBER','RANK','DENSE_RANK','NTILE','LAG','LEAD','OVER','PARTITION BY','ROWS BETWEEN','UNBOUNDED PRECEDING','CURRENT ROW','ROUND','LENGTH','LOWER','UPPER','SUBSTR','DATE','STRFTIME','JULIANDAY',',','*']:['<','>','=','!=','<=','>=','NOT','IN','BETWEEN','LIKE','AND','OR','IS','NULL','+','-','/','%','||','(',')',"'",','];
      for(const value of fragments) grid.append(fragmentButton(value));
      container.append(grid);
      if(fragmentTab==='filters') {
        const group=el('form',undefined,'value-entry'),label=el('label','Insert a value');label.htmlFor='query-value';
        const input=el('input');input.id='query-value';input.placeholder='Text or number';input.autocomplete='off';input.required=true;
        const add=el('button','Add value','fragment-chip');add.type='submit';
        group.append(label,input,add);
        group.addEventListener('submit',e=>{e.preventDefault();let v=input.value.trim();if(!v)return;if(!/^-?\d+(\.\d+)?$/.test(v)&&!/^'.*'$/.test(v))v="'"+v.replaceAll("'","''")+"'";insertFragment(v);input.value='';});container.append(group);
      }
    }
  }
  async function executeQuery() {
    if(busy)return;
    const query=$('query-editor').value.trim();
    if(!query) return openModal('SQL Error',[el('p','Build or type a SELECT query first.'),button('Ok',closeModal)]);
    if(!query.endsWith(';')) return openModal('SQL Error',[el('p','SQL statements must end with a ; (semicolon).'),button('Ok',closeModal)]);
    if(!/^\s*(?:--[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*(SELECT|WITH)\b/i.test(query)) return openModal('SQL Error',[el('p','Use SELECT to retrieve the data. The training database is read-only.'),button('Ok',closeModal)]);
    busy=true;$('execute-button').disabled=true;
    const caseId=currentCase().id;
    announce('Executing query.');
    try {
      await databaseReady;
      const result=await rpc('query',query);
      if(currentCase().id!==caseId)return;
      lastResult=result;executedQuery=query;
      showTab('results');announce(`${lastResult.values.length} rows returned.`);
    } catch(error) {openModal('SQL Error',[el('p',error.message),button('Ok',closeModal)]);}
    finally {busy=false;$('execute-button').disabled=false;}
  }
  function renderResults() {
    const container=$('results-content');container.replaceChildren();
    if(!lastResult||!lastResult.values.length) {
      const empty=el('div',undefined,'empty-results');
      const text=!lastResult?'No query has been run yet,\nno results to show.':"The query didn't return any rows.\nPlease recheck the conditions.";
      const p=el('p',text);p.style.whiteSpace='pre-line';
      empty.append(p,button(!lastResult?'Enter a query':'Back to query',()=>{showTab('sql');$('query-editor').focus();}));container.append(empty);return;
    }
    const wrap=el('div',undefined,'results-wrap'),table=el('table',undefined,'results-table');table.setAttribute('aria-label','SQL query results');
    const head=el('thead'),tr=el('tr');for(const col of lastResult.columns){const th=el('th',col);th.scope='col';tr.append(th);}head.append(tr);table.append(head);
    const body=el('tbody');for(const row of lastResult.values){const r=el('tr');for(const value of row)r.append(el('td',value===null?'NULL':String(value)));body.append(r);}table.append(body);wrap.append(table);
    const actions=el('div',undefined,'result-actions');actions.append(button('Submit results',submitResults));
    const count=el('p',`${lastResult.values.length} rows returned`, 'result-count');container.append(wrap,actions,count);
  }
  function matchingResults(actual,expected,ordered) {
    if(actual.columns.length!==expected.columns.length||actual.values.length!==expected.values.length)return false;
    const normalize=rows=>rows.map(row=>JSON.stringify(row));
    const a=normalize(actual.values),b=normalize(expected.values);
    if(!ordered){a.sort();b.sort();}return a.every((v,i)=>v===b[i]);
  }
  async function submitResults() {
    if(busy||!lastResult)return;
    busy=true;
    const caseId=currentCase().id;
    const submitButton=$('results-content').querySelector('button');if(submitButton)submitButton.disabled=true;
    try {
      await databaseReady;
      const expected=await rpc('query',currentCase().answerSql);
      if(currentCase().id!==caseId)return;
      if(matchingResults(lastResult,expected,currentCase().ordered)) {
        const newlySolved=!state.solved.includes(currentCase().id);
        if(newlySolved) state.solved.push(currentCase().id);
        save();
        const stamp=el('div','COMPLETE','stamp'),p=el('p','Your query returned the right result. Ready for your next mission?');
        const next=state.current+1;
        const advance=button(next<cases.length?'Next mission':'Browse all exercises',()=>{closeModal();if(next<cases.length){updateCase(next);showTab('brief');}else showCaseList();});
        const parts=[stamp,p];
        if(state.solved.length===cases.length) parts.push(el('p',`All ${cases.length} missions are complete. You have earned the rank of SQL Commander!`));
        else if(newlySolved&&[12,24,36,100,200].includes(state.solved.length)) parts.push(el('p',`Promoted to ${rank()}!`));
        parts.push(advance);openModal('Mission complete',parts);announce('Mission complete.');
      } else {
        openModal('Review your query',[el('div','TRY AGAIN','stamp retry'),el('p','The returned table does not match the brief. Check the requested columns, conditions, and sorting.'),button('Return to mission',()=>{closeModal();showTab('sql');}),button('Show hint',()=>{closeModal();showTab('guide');document.querySelector('.case-hint').open=true;})]);
      }
    } catch(error){openModal('Could not check results',[el('p',error.message),button('Return to mission',closeModal)]);}
    finally{busy=false;if(submitButton)submitButton.disabled=false;}
  }
  function rank(){return state.solved.length>=cases.length?'SQL Commander':state.solved.length>=200?'SQL Strategist':state.solved.length>=100?'SQL Specialist':state.solved.length>=36?'SQL Analyst':state.solved.length>=24?'SQL Operator':state.solved.length>=12?'SQL Cadet':'SQL Recruit';}
  function renderProfile() {
    $('profile-rank').textContent=rank();
    $('progress-text').textContent=`${state.solved.length} of ${cases.length} missions complete`;
    $('case-progress').value=state.solved.length;$('case-progress').max=cases.length;
    $('difficulty-progress').replaceChildren();
    for(const level of ['Beginner','Intermediate','Advanced']) {
      const levelCases=cases.filter(c=>c.difficulty===level),done=levelCases.filter(c=>state.solved.includes(c.id)).length;
      const card=el('div');card.append(el('strong',`${done} / ${levelCases.length}`),el('span',level));$('difficulty-progress').append(card);
    }
  }
  function showCaseList() {
    if(busy)return openModal('Query in progress',[el('p','Wait for the current query to finish before changing missions.'),button('Return to query',closeModal)]);
    const content=el('div',undefined,'case-library');
    const note=el('p',`${cases.length} free exercises · Start anywhere · Progress saves on this device`,'muted');
    const filters=el('div',undefined,'case-filters'),search=el('input');search.type='search';search.placeholder='Search topics, titles, or mission numbers';search.setAttribute('aria-label','Search exercises');
    const chapter=el('select');chapter.setAttribute('aria-label','Filter by chapter');chapter.append(el('option','All chapters'));
    for(const name of [...new Set(cases.map(c=>c.chapter).filter(Boolean))])chapter.append(el('option',name));
    const difficulty=el('select');difficulty.setAttribute('aria-label','Filter by difficulty');
    for(const name of ['All difficulties','Beginner','Intermediate','Advanced'])difficulty.append(el('option',name));
    const status=el('select');status.setAttribute('aria-label','Filter by completion');
    for(const name of ['All exercises','Not solved','Solved'])status.append(el('option',name));
    const count=el('p',undefined,'case-count');count.setAttribute('aria-live','polite');
    const list=el('ol',undefined,'case-list');
    const topPages=el('nav',undefined,'case-pagination'),bottomPages=el('nav',undefined,'case-pagination');
    topPages.setAttribute('aria-label','Exercise pages');bottomPages.setAttribute('aria-label','Exercise pages bottom');
    let page=Math.floor(state.current/24);
    const render=()=>{
      list.replaceChildren();let lastChapter='';
      const term=search.value.trim().toLowerCase().replace(/^#/, '');
      const matches=cases.map((c,i)=>({c,i})).filter(({c})=>{
        if(term&&(/^\d+$/.test(term)?c.id!==Number(term):!`${c.title} ${c.topic} ${c.chapter}`.toLowerCase().includes(term)))return false;
        if(chapter.selectedIndex>0&&c.chapter!==chapter.value)return false;
        if(difficulty.selectedIndex>0&&c.difficulty!==difficulty.value)return false;
        if(status.value==='Not solved'&&state.solved.includes(c.id))return false;
        if(status.value==='Solved'&&!state.solved.includes(c.id))return false;
        return true;
      });
      const pageCount=Math.max(1,Math.ceil(matches.length/24));page=Math.min(page,pageCount-1);
      const start=page*24;
      matches.slice(start,start+24).forEach(({c,i})=>{
        if(c.chapter&&c.chapter!==lastChapter){const heading=el('li',c.chapter,'case-chapter');list.append(heading);lastChapter=c.chapter;}
        const item=el('li'),b=button('',()=>{closeModal();updateCase(i);startGame();},'');
        const title=el('span',undefined,'case-name');title.append(el('strong',c.title),el('small',`${c.difficulty} · ${c.topic}`));
        b.append(el('span',String(c.id).padStart(3,'0')),title,el('span',state.solved.includes(c.id)?'Solved ✓':i===state.current?'Current':'Open'));item.append(b);list.append(item);
      });
      count.textContent=matches.length?`Showing ${start+1}–${Math.min(start+24,matches.length)} of ${matches.length} matching exercises · ${cases.length} total`:`0 matching exercises · ${cases.length} total`;
      if(!matches.length)list.append(el('li','No exercises match. Try another topic or clear the filters.','no-cases'));
      for(const pagination of [topPages,bottomPages]) {
        pagination.replaceChildren();pagination.hidden=pageCount<=1;
        const changePage=offset=>{page+=offset;render();$('modal').scrollTo({top:0});const target=topPages.querySelector(offset>0?'button:last-child':'button:first-child');(target.disabled?topPages.querySelector('button:not(:disabled)'):target)?.focus();};
        const previous=button('Previous',()=>changePage(-1),'page-button'),next=button('Next',()=>changePage(1),'page-button');
        previous.disabled=page===0;next.disabled=page===pageCount-1;
        pagination.append(previous,el('span',`Page ${page+1} of ${pageCount}`),next);
      }
    };
    const refilter=()=>{page=0;render();};
    search.addEventListener('input',refilter);for(const select of [chapter,difficulty,status])select.addEventListener('change',refilter);
    const clear=button('Clear filters',()=>{search.value='';chapter.selectedIndex=0;difficulty.selectedIndex=0;status.selectedIndex=0;refilter();search.focus();},'text-link clear-filters');
    filters.append(search,chapter,difficulty,status);content.append(note,filters,clear,count,topPages,list,bottomPages);render();openModal('All exercises',content);
  }
  function showCredits() {
    const p=el('p','SQL Army is an independent SQL learning project with 300 original exercises and fictional training data. Every mission is free to practice.');
    const sql=el('p','Query execution uses SQLite through sql.js.');const license=el('a','sql.js license');license.href='vendor/sql.js-LICENSE.txt';license.target='_blank';license.rel='noopener';
    openModal('About SQL Army',[p,sql,license,el('br'),button('Return to training',closeModal)]);
  }
  function handleAction(action) {
    if(busy&&action==='reset')return;
    if(action==='continue')showTab('sql');
    if(action==='brief')showTab('brief');
    if(action==='home'){$('game').hidden=true;$('landing').hidden=false;$('start-button').textContent='Continue training';}
    if(action==='clear'){$('query-editor').value='';syncEditor();$('query-editor').focus();}
    if(action==='backspace') {
      const editor=$('query-editor');const start=editor.selectionStart,end=editor.selectionEnd;
      const before=editor.value.slice(0,start),after=editor.value.slice(end);
      const shortened=start===end?before.replace(/(?:\s+)?(?:'[^']*'|\S+)\s*$/,''):before;
      editor.value=shortened+after;editor.focus();editor.setSelectionRange(shortened.length,shortened.length);syncEditor();
    }
    if(action==='credits')showCredits();if(action==='case-list')showCaseList();
    if(action==='privacy')openModal('Privacy & saved progress',[el('p','Your queries and mission progress are stored only in this browser. SQL queries run on your device against fictional training data. No account or payment is needed.'),el('p','Use Reset progress to remove saved queries and completed missions on this device. Browser progress does not sync across devices.'),button('Return to training',closeModal)]);
    if(action==='reset')openModal('Reset progress?',[el('p','This will clear saved queries and completed missions on this device.'),button('Keep progress',closeModal),button('Reset progress',()=>{state={current:0,solved:[],drafts:{}};save();updateCase(0);renderProfile();$('start-button').textContent='Start training';closeModal();showTab('brief');})]);
  }
  document.querySelectorAll('[data-action]').forEach(n=>n.addEventListener('click',()=>handleAction(n.dataset.action)));
  document.querySelectorAll('[data-tab]').forEach(n=>n.addEventListener('click',()=>showTab(n.dataset.tab)));
  document.querySelectorAll('[data-insert]').forEach(n=>n.addEventListener('click',()=>insertFragment(n.dataset.insert)));
  document.querySelectorAll('[data-fragments]').forEach(n=>n.addEventListener('click',()=>{fragmentTab=n.dataset.fragments;renderFragments();}));
  const mobileTabs=window.matchMedia('(max-width:760px)');
  const syncTabOrientation=()=>document.querySelector('.main-tabs').setAttribute('aria-orientation',mobileTabs.matches?'horizontal':'vertical');
  mobileTabs.addEventListener('change',syncTabOrientation);syncTabOrientation();
  document.querySelector('.main-tabs').addEventListener('keydown',e=>{
    const tabNames=['brief','sql','results','guide','profile'];let i=tabNames.indexOf(currentTab);
    const nextKey=mobileTabs.matches?'ArrowRight':'ArrowDown',previousKey=mobileTabs.matches?'ArrowLeft':'ArrowUp';
    if(e.key===nextKey)i=(i+1)%5;else if(e.key===previousKey)i=(i+4)%5;else if(e.key==='Home')i=0;else if(e.key==='End')i=4;else return;
    e.preventDefault();showTab(tabNames[i]);$(`${tabNames[i]}-tab`).focus();
  });
  $('start-button').addEventListener('click',startGame);
  $('execute-button').addEventListener('click',executeQuery);
  $('query-editor').addEventListener('input',syncEditor);
  $('query-editor').addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();executeQuery();}
  });
  for(const topic of guide) {
    const details=el('details'),summary=el('summary',topic.title),p=el('p',topic.body);details.append(summary,p);
    if(topic.sql)details.append(el('pre',topic.sql));$('guide-topics').append(details);
  }
  const filterGuide=()=>{
    const term=$('guide-search').value.trim().toLowerCase();let visible=0;
    for(const details of $('guide-topics').children){details.hidden=!!term&&!details.textContent.toLowerCase().includes(term);if(!details.hidden)visible++;}
    $('guide-count').textContent=visible?`${visible} reference ${visible===1?'topic':'topics'}`:'No matching reference topics. Try another SQL keyword.';
  };
  $('guide-search').addEventListener('input',filterGuide);filterGuide();
  if(state.solved.length||Object.values(state.drafts).some(value=>typeof value==='string'&&value.trim()))$('start-button').textContent='Continue training';
  $('free-course-note').textContent=`${cases.length} free exercises · No account needed`;
  updateCase(state.current);
})();
