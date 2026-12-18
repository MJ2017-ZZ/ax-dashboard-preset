'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  plus:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6L6 18',
  down:'M6 9l6 6 6-6', check:'M4 12l5 5L20 6', arrow:'M4 12h16m-6-6 6 6-6 6',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  db:'M3 6c0-5 18-5 18 0S3 11 3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2c-1 .8-2 .9-2 2.8m0 3h.01',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  save:'M5 3h11l5 5v11q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M8 3v6h8V3M7 21v-8h10v8',
  stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  more:'M5 12h.01M12 12h.01M19 12h.01',
  tune:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  edit:'M3 21l1-5L17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20zM14 6l4 4',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  AG:'M2 13h5l3-9 4 16 3-10 2 3h3',
  ECMA:'M3 17v-5m6 5V6m6 11V9m6 8V4',
  ERD:'M2 17h3c4 0 3-11 7-11s3 11 7 11h3',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7h.01',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
  step:'M2 18h6v-6h7V6h7'
};
const icon = (id,size=17) => id ? `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${id==='more'?3.7:1.85}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>` : '';
const btn = (act,label,symbol='',cls='btn',attrs='') => `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${icon(symbol)}${label}</button>`;
const ib = (act,label,symbol,cls='plain') => btn(act,'',symbol,cls,`aria-label="${label}" title="${label}"`);
const kinds = ['AG','ECMA','ERD'];
const fields = ['PRC','model','eqp','ch'];
const captions = ['PRC','모델','설비','챔버'];
const findCat = r => catalog.find(c=>c.PRC===r.PRC);
const chambers = r => findCat(r).chambers.filter(c=>c.eqp===r.eqp);
function available(r,k,scope=''){
  const src = chambers(r).filter(c=>scope ? c.ch===scope : r.ch.includes(c.ch));
  const key = k==='ERD' ? 'erdsensors':'sensors';
  const lists = src.map(c=>(c[key] ?? findCat(r)[key] ?? []).map(s=>s.name??s));
  return (lists[0]||[]).filter(n=>lists.every(l=>l.includes(n)));
}
const empty = () => ({sensors:[],steps:{},days:7});
function makeRow(p=0,m=0,e=0,chs=[0],counts=[0,0,0]){
  const cat=catalog[p], model=Object.keys(cat.models)[m], eqp=cat.models[model][e];
  const r = {PRC:cat.PRC,model,eqp,ch:[]};
  r.ch=chs.map(i=>chambers(r)[i].ch);
  kinds.forEach((k,i)=>{
    const sensors=available(r,k).slice(0,counts[i]);
    r[k]={...empty(),sensors,bycahmber:{}};
    if(sensors.length) r[k].steps={Stabilize:1,[p===0?'Main Etch':'Process']:2};
  });
  return r;
}
function samples(){
  const rows=[
    makeRow(0,0,0,[0,1],[4,3,2]), makeRow(0,0,1,[2],[3,2,0]),
    makeRow(0,1,0,[0,2,3],[5,0,3]), makeRow(1,0,0,[0,1],[2,4,0]),
    makeRow(1,1,0,[2],[0,3,2]), makeRow(2,0,0,[0,1],[4,2,1]),
    makeRow(2,1,1,[3],[3,0,2]), makeRow(3,0,0,[0,2],[2,3,0])
  ];
  return [{name:'기본 모니터링',rows},{name:'ETCH 집중 분석',rows:structuredClone(rows.slice(0,3))},
    {name:'증착 공정',rows:structuredClone(rows.slice(3))}];
}
const key='ax-preset.editor.v1';
let saved;
try {saved=JSON.parse(localStorage.getItem(key));}catch{}
let presets=saved?.presets??samples(), index=saved?.index??0;
let row=0, kind='AG', scope='', dirty=false, query='', page='home';
const active=()=>presets[index], rows=()=>active().rows, current=()=>rows()[row];
const cell=()=>current()[kind];
const config=()=>scope ? cell().bycahmber[scope]??cell() : cell();
function writable(){
  if(!scope) return cell();
  const {sensors,steps,days}=cell();
  return cell().bycahmber[scope]??=structuredClone({sensors,steps,days});
}
function count(r,k){
  return new Set(r.ch.flatMap(ch=>(r[k].bycahmber[ch]??r[k]).sensors)).size;
}
const pop=$('#popup'), modal=$('#modal'), editor=$('#editor');
let timer;
function notify(message){
  const t=$('#toast');
  t.textContent=message;
  t.showPopover();
  clearTimeout(timer);
  timer=setTimeout(()=>t.hidePopover(),2600);
}
function save(){
  try{
    localStorage.setItem(key,JSON.stringify({presets,index}));
    dirty=false;
    renderTools();
    notify('이 브라우저에 프리셋을 저장했습니다.');
  }catch{notify('저장할 수 없습니다. JSON을 다운로드해 주세요.');}
}
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true;}});
function openMenu(el,html){
  pop.innerHTML=html;
  pop.showPopover();
  const r=el.getBoundingClientRect();
  const left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-10));
  const top=r.bottom+5+pop.offsetHeight<innerHeight?r.bottom+5:Math.max(8,r.top-pop.offsetHeight-5);
  Object.assign(pop.style,{left:left+'px',top:top+'px'});
  pop.querySelector('button')?.focus({preventScroll:true});
}
function dialog(title,body,footer=''){
  modal.innerHTML=`<div class="dialog-title"><h2 id="dialogTitle">${title}</h2>${ib('close','닫기','x')}</div>${body}${footer?`<div class="foot">${footer}</div>`:''}`;
  modal.showModal();
}
function renderTools(){
  $('#tools').innerHTML=`<div class="presetName">${icon('stack',21)}
    ${btn('presets',esc(active().name)+icon('down'),'', 'name')}
    ${dirty?'<i class="unsaved" title="저장하지 않은 변경 사항"></i>':''}
    ${ib('manage','프리셋 관리','more')}</div>${btn('add','행 추가','plus','btn small')}`;
}
function renderTable(){
  $('tbody').innerHTML=rows().map((r,i)=>`<tr class="${row===i?'active':''}">
    <td class="number">${String(i+1).padStart(2,'0')}</td>
    ${fields.map((f,j)=>`<td><button class="field" data-act="pick:${i}:${f}" aria-label="${i+1}행 ${captions[j]} ${esc(r[f])}"><span>${esc(j===3?r.ch[0]:r[f])}</span>${j===3&&r.ch.length>1?`<small>+${r.ch.length-1}</small>`:''}${icon('down',13)}</button></td>`).join('')}
    ${kinds.map(k=>{
      const n=count(r,k);
      return `<td><button class="metric ${k} ${n?'':'empty'}" aria-pressed="${row===i&&k===kind}" data-act="cell:${i}:${k}" aria-label="${i+1}행 ${k} 센서 ${n}개">${n?icon(k,18)+n:icon('plus',16)}</button></td>`;
    }).join('')}
    <td>${ib('row:'+i,(i+1)+'행 관리','more')}</td></tr>`).join('')||'<tr><td colspan="9" class="blank">행 추가를 눌러 설비를 선택하세요.</td></tr>';
  const eqps=new Set(rows().map(r=>r.eqp)).size;
  const chs=new Set(rows().flatMap(r=>r.ch.map(c=>r.eqp+'/'+c))).size;
  $('#summary').innerHTML=`<span>총 <b>${rows().length}</b>행<span class="sep"></span>설비 <b>${eqps}</b>대<span class="sep"></span>챔버 <b>${chs}</b>개</span><span>${icon('info',15)}셀 숫자는 센서 수입니다</span>`;
}
function renderSensors(){
  const list=$('#sensor-list'), top=list.scrollTop;
  const sensors=available(current(),kind,scope), selected=config().sensors;
  $('#sensor-count').textContent=selected.length;
  const shown=sensors.filter(s=>s.toLowerCase().includes(query.trim().toLowerCase()));
  list.innerHTML=shown.map(s=>`<label><input type="checkbox" data-sensor="${esc(s)}" ${selected.includes(s)?'checked':''}><span>${esc(s)}</span></label>`).join('')||'<div class="blank">선택 가능한 센서가 없습니다.</div>';
  list.scrollTop=top;
  const all=$('[data-act="all"]');
  all.textContent=shown.length&&shown.every(s=>selected.includes(s))?'선택 해제':'전체 선택';
  all.disabled=!shown.length;
}
function renderEditor(){
  editor.className='card '+kind;
  if(!current()){
    editor.innerHTML='<div class="blank">설비를 추가하면 셀을 설정할 수 있습니다.</div>';return;
  }
  const c=config(), ch=current().ch;
  const steps=Object.entries(c.steps);
  const days=[1,3,7,14,30];
  editor.innerHTML=`<div class="panel-title"><div>${icon('tune',20)}<h2>셀 설정</h2></div>${ib('reset','셀 초기화','reset')}</div>
    <div class="editor-body">
      <div class="context"><strong>${icon(kind)}${kind}</strong><span>${esc(current().eqp)}</span><span class="muted">/</span>${ch.length}개 챔버</div>
      <div class="switch">${['',...ch].map((s,i)=>btn('scope:'+i,esc(s||'공통')+(cell().bycahmber[s]?'<i></i>':''),'','',`aria-pressed="${s===scope}"`)).join('')}</div>
      ${scope?`<div class="inherit">${cell().bycahmber[scope]?'챔버 개별 설정':'공통 설정 사용 중'}${cell().bycahmber[scope]?btn('inherit','공통 설정으로 복원','','link'):''}</div>`:''}
      <div class="section-title"><h3>센서 <b id="sensor-count"></b></h3>${btn('all','전체 선택','','link')}</div>
      <div class="sensor-box"><label class="search">${icon('search')}<input type="search" id="filter" value="${esc(query)}" placeholder="센서 검색" aria-label="센서 검색"></label><div id="sensor-list"></div></div>
      <div class="section-title"><h3>스텝</h3>${btn('step','추가','plus','link')}</div>
      <div class="steps">${steps.map(([s,val],i)=>`<div>${btn('step:'+i,`<b>${val}</b>${esc(s)}`,'','step')}${ib('removeStep:'+i,'스텝 삭제','x')}</div>`).join('')||'<span class="muted">전체 스텝</span>'}</div>
      <div class="section-title"><h3>조회 기간</h3>${btn('days',days.includes(c.days)?'직접 입력':c.days+'일','','link')}</div>
      <div class="days">${days.map(d=>btn('day:'+d,d+'일','','',`aria-pressed="${d===c.days}"`)).join('')}</div>
    </div>`;
  renderSensors();
}
function render(){
  renderTools();renderTable();renderEditor();
}
function changed(){
  dirty=true;
  const y=$('#sensor-list')?.scrollTop||0;
  render();
  if($('#sensor-list')) $('#sensor-list').scrollTop=y;
}
function selectCell(i,k,scroll=true){
  row=i;kind=k;scope='';query='';renderTable();renderEditor();
  if(scroll&&innerWidth<=1050) editor.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
}

let onSubmit;
function form(title,body,action,callback){
  onSubmit=callback;
  dialog(title,`<form id="edit">${body}<p id="error" role="alert"></p></form>`,
    btn('close','취소')+`<button class="btn primary" form="edit">${action}</button>`);
  modal.querySelector('input')?.focus();
}
modal.addEventListener('submit',e=>{
  e.preventDefault();
  const error=onSubmit(new FormData(e.target));
  if(error) $('#error').textContent=error;
  else modal.close();
});
function nameForm(mode){
  const old=active().name, title={new:'새 프리셋',rename:'이름 변경',duplicate:'프리셋 복제'}[mode];
  const value=mode==='new'?'':mode==='rename'?old:old+' 복사본';
  form(title,`<label>프리셋 이름<input name="name" required maxlength="36" value="${esc(value)}"></label>`,'확인',data=>{
    const name=data.get('name').trim();
    if(!name||presets.some((p,i)=>p.name===name&&(mode!=='rename'||i!==index)))return '중복되지 않는 이름을 입력하세요.';
    if(mode==='rename')active().name=name;
    else{
      presets.push({name,rows:mode==='new'?[]:structuredClone(rows())});
      index=presets.length-1;
      selectCell(0,'AG',false);
    }
    changed();
  });
}
function stepForm(id){
  const [old='',value='']=Object.entries(config().steps)[id]||[];
  form(old?'스텝 수정':'스텝 추가',`<label>이름<input required maxlength="40" name="name" value="${esc(old)}"></label><label>스텝 번호<input name="value" required type="number" min="0" max="9999" value="${value}"></label>`,'확인',data=>{
    const name=data.get('name').trim();
    if(!name||(old!==name&&Object.hasOwn(config().steps,name)))return '중복되지 않는 이름을 입력하세요.';
    const pairs=Object.entries(config().steps);
    pairs[old?id:pairs.length]=[name,Number(data.get('value'))];
    writable().steps=Object.fromEntries(pairs);
    changed();
  });
}
function pick(el,i,f){
  const r=rows()[i],cat=findCat(r);
  if(f==='ch'){
    form('챔버 선택',`<p>${esc(r.eqp)}</p>${chambers(r).map(c=>`<label class="option"><input type="checkbox" name="ch" value="${esc(c.ch)}" ${r.ch.includes(c.ch)?'checked':''}>${esc(c.ch)}</label>`).join('')}
      <p class="muted">선택을 해제하면 해당 챔버의 개별 설정도 삭제됩니다.</p>`,'선택 완료',data=>{
      const ch=data.getAll('ch');
      if(!ch.length)return '챔버를 하나 이상 선택하세요.';
      r.ch=ch;
      kinds.forEach(k=>{
        Object.keys(r[k].bycahmber).forEach(s=>{if(!ch.includes(s))delete r[k].bycahmber[s];});
        r[k].sensors=r[k].sensors.filter(s=>available(r,k).includes(s));
      });
      selectCell(i,kind,false);changed();
    });
    return;
  }
  const options={PRC:catalog.map(c=>c.PRC),model:Object.keys(cat.models),eqp:cat.models[r.model]}[f];
  openMenu(el,options.map((s,j)=>btn('set:'+i+':'+f+':'+j,esc(s),s===r[f]?'check':'',s===r[f]?'chosen':'')).join(''));
}
function setField(i,f,j){
  const r=rows()[i];
  const p=f==='PRC'?j:catalog.indexOf(findCat(r));
  const m=f==='PRC'?0:f==='model'?j:Object.keys(findCat(r).models).indexOf(r.model);
  const next=makeRow(p,m,f==='eqp'?j:0);
  if(next[f]===r[f])return;
  next.ch=r.ch.filter(s=>chambers(next).some(c=>c.ch===s));
  if(!next.ch.length)next.ch=[chambers(next)[0].ch];
  let removed=false;
  for(const k of kinds){
    next[k]=structuredClone(r[k]);
    for(const s of Object.keys(next[k].bycahmber)){
      if(!next.ch.includes(s)){delete next[k].bycahmber[s];removed=true;}
    }
    for(const [s,c] of [['',next[k]],...Object.entries(next[k].bycahmber)]){
      const before=c.sensors.length;
      c.sensors=c.sensors.filter(n=>available(next,k,s).includes(n));
      if(c.sensors.length!==before)removed=true;
    }
  }
  const update=()=>{rows()[i]=next;selectCell(i,kind,false);changed();};
  if(removed)form('설비 변경','<p>새 설비에서 사용할 수 없는 센서나 챔버 설정이 삭제됩니다. 변경할까요?</p>','변경',update);
  else update();
}
function showPage(next){
  page=next;
  $('h1').textContent=page==='home'?'대시보드 프리셋':'설비 카탈로그';
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-current',b.dataset.act===page?'page':'false');
  $('#workspace').hidden=page!=='home';
  $('#library').hidden=page==='home';
  $('#actions').innerHTML=page==='home'?btn('json','JSON 보기','code')+btn('save','저장','save')+btn('apply','대시보드 적용'+icon('arrow'),'','btn primary'):btn('home','프리셋으로 돌아가기','grid');
  if(page==='home')render();
  else{
    $('#library').innerHTML=`<div class="tools"><label class="search">${icon('search')}<input type="search" aria-label="카탈로그 검색" placeholder="공정, 모델, 설비, 챔버, 센서 검색" id="lookup"></label><span id="matches"></span></div><div class="scroller"><table><thead><tr>${[...captions,'Sample','센서','ERD 센서',''].map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody id="results"></tbody></table></div>`;
    searchCatalog();
  }
  window.scrollTo(0,0);
}
const entries=catalog.flatMap((c,p)=>Object.entries(c.models).flatMap(([model,eqps],m)=>eqps.flatMap((eqp,e)=>
  c.chambers.filter(x=>x.eqp===eqp).map((x,j)=>({p,m,e,j,PRC:c.PRC,model,eqp,...x})))));
function searchCatalog(){
  const q=$('#lookup').value.trim().toLowerCase();
  let matches=0;
  $('#results').innerHTML=entries.map((x,i)=>{
    const {PRC,model,eqp,ch,sample,sensors,erdsensors}=x;
    if(![PRC,model,eqp,ch,...sensors,...erdsensors].join(' ').toLowerCase().includes(q))return '';
    matches++;
    return `<tr>${[PRC,model,eqp,ch,sample].map(v=>`<td>${esc(v)}</td>`).join('')}
      <td>${btn('list:'+i+':AG',sensors.length+'개','','link')}</td>
      <td>${btn('list:'+i+':ERD',erdsensors.length+'개','','link')}</td>
      <td>${btn('from:'+i,'행 추가','plus','btn small')}</td></tr>`;
  }).join('')||'<tr><td colspan="8" class="blank">검색 결과가 없습니다.</td></tr>';
  $('#matches').textContent=matches+'개 챔버';
}
function append(r){
  rows().push(r);
  row=rows().length-1;kind='AG';scope=query='';dirty=true;
  if(page!=='home')showPage('home');else render();
  $('tbody tr.active').scrollIntoView({block:'nearest'});
}
const json=()=>JSON.stringify(active(),null,2);
function preview(){
  const used=rows().filter(r=>kinds.some(k=>count(r,k)));
  if(!used.length)return notify('분석 셀에서 센서를 먼저 선택하세요.');
  dialog('대시보드 적용',`<p>${esc(active().name)} 프리셋을 이 브라우저에 적용합니다. 센서가 없는 행은 표시되지 않습니다.</p><div class="preview">${used.map(r=>`<div><b>${esc(r.eqp)}</b>${kinds.map(k=>`<span class="${k}">${k} ${count(r,k)}</span>`).join('')}</div>`).join('')}</div>`,btn('close','취소')+btn('confirm','적용','','btn primary'));
}
function handle(action,el){
  const [cmd,a,b,d]=action.split(':'),i=Number(a);
  switch(cmd){
    case 'home':case 'catalog':showPage(cmd);break;
    case 'help':dialog('사용 방법',`<article><h3>프리셋 선택</h3><p>표 위에서 이름을 눌러 프리셋을 바꾸거나 새로 만드세요. 점 세 개 메뉴에서 이름 변경과 복제가 가능합니다.</p>
    <h3>설비와 분석 셀</h3><p>PRC부터 챔버까지 차례로 고른 뒤 AG, ECMA, ERD 셀을 선택하세요. 숫자는 챔버 전체에서 중복을 뺀 센서 수입니다.</p>
    <h3>챔버별 설정</h3><p>공통 설정을 먼저 만든 뒤 특정 챔버에서 값을 변경하면 해당 챔버에 개별 설정이 생깁니다. 스텝을 누르면 이름과 번호를 바꿀 수 있습니다.</p>
    <h3>저장과 적용</h3><p>저장은 모든 프리셋을 이 브라우저에 보관합니다. 적용은 선택한 프리셋의 사본을 로컬에 기록합니다. 예시 데이터로 동작하며 실제 설비와 연결되지 않습니다.</p></article>`);break;
    case 'close':modal.close();break;
    case 'save':save();break;
    case 'apply':preview();break;
    case 'confirm':
      try{localStorage.setItem('ax-preset.active.v1',json());}
      catch{return notify('브라우저 저장소를 사용할 수 없습니다.');}
      window.dispatchEvent(new CustomEvent('ax:preset',{detail:structuredClone(active())}));
      modal.close();notify('현재 브라우저에 프리셋을 적용했습니다.');break;
    case 'json':dialog('프리셋 JSON',`<pre>${esc(json())}</pre>`,btn('copy','복사','copy')+btn('download','다운로드','download','btn primary'));break;
    case 'copy':navigator.clipboard?.writeText(json()).then(()=>notify('JSON을 복사했습니다.')).catch(()=>notify('복사할 수 없습니다. 다운로드를 이용하세요.'));break;
    case 'download':{
      const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([json()],{type:'application/json'}));
      link.download='dashboard-preset.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);break;
    }
    case 'presets':openMenu(el,presets.map((p,j)=>btn('choose:'+j,esc(p.name),j===index?'check':'stack',j===index?'chosen':'')).join('')+'<hr>'+btn('new','새 프리셋','plus',''));break;
    case 'choose':index=i;selectCell(0,'AG',false);renderTools();break;
    case 'manage':openMenu(el,btn('rename','이름 변경','edit','')+btn('duplicate','프리셋 복제','copy','')+(presets.length>1?btn('delete','프리셋 삭제','trash','danger'):''));break;
    case 'new':case 'duplicate':case 'rename':nameForm(cmd);break;
    case 'delete':form('프리셋 삭제',`<p>‘${esc(active().name)}’ 프리셋을 삭제할까요?</p>`,'삭제',()=>{presets.splice(index,1);index=0;selectCell(0,'AG',false);changed();});break;
    case 'add':append(makeRow());break;
    case 'row':openMenu(el,btn('clone:'+i,'행 복제','copy','')+btn('remove:'+i,'행 삭제','trash','danger'));break;
    case 'clone':append(structuredClone(rows()[i]));break;
    case 'remove':form('행 삭제',`<p>${i+1}행 ${esc(rows()[i].eqp)} 설정을 삭제할까요?</p>`,'삭제',()=>{rows().splice(i,1);selectCell(Math.max(0,Math.min(row-(i<row),rows().length-1)),kind,false);changed();});break;
    case 'pick':pick(el,i,b);break;
    case 'set':setField(i,b,Number(d));break;
    case 'cell':selectCell(i,b);break;
    case 'scope':scope=current().ch[i-1]||'';query='';renderEditor();break;
    case 'inherit':delete cell().bycahmber[scope];changed();break;
    case 'reset':form('셀 초기화',`<p>${esc(current().eqp)} ${kind}의 ${esc(scope||'공통 및 개별 챔버')} 설정을 초기화할까요?</p>`,'초기화',()=>{
      if(scope)delete cell().bycahmber[scope];else current()[kind]={...empty(),bycahmber:{}};
      query='';changed();
    });break;
    case 'all':{
      const boxes=[...document.querySelectorAll('[data-sensor]')],v=boxes.every(x=>x.checked);
      const set=new Set(config().sensors);
      boxes.forEach(x=>v?set.delete(x.dataset.sensor):set.add(x.dataset.sensor));
      writable().sensors=[...set];changed();break;
    }
    case 'step':stepForm(i);break;
    case 'removeStep':delete writable().steps[Object.keys(config().steps)[i]];changed();break;
    case 'day':writable().days=i;changed();break;
    case 'days':form('조회 기간',`<label>일수<input name="n" type="number" min="1" max="3650" required value="${config().days}"></label>`,'확인',data=>{writable().days=Number(data.get('n'));changed();});break;
    case 'from':{const {p,m,e,j}=entries[i];append(makeRow(p,m,e,[j]));notify('프리셋에 행을 추가했습니다.');break;}
    case 'list':{const x=entries[i];dialog(esc(x.eqp+' / '+x.ch)+(b==='ERD'?' ERD':'')+' 센서','<article>'+(b==='ERD'?x.erdsensors:x.sensors).map(s=>`<p>${esc(s)}</p>`).join('')+'</article>');break;}
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-act]');
  if(!el)return;
  if(pop.matches(':popover-open'))pop.hidePopover();
  handle(el.dataset.act,el);
});
document.addEventListener('input',e=>{
  if(e.target.id==='filter'){query=e.target.value;renderSensors();}
  if(e.target.id==='lookup')searchCatalog();
});
document.addEventListener('change',e=>{
  const name=e.target.dataset.sensor;
  if(name){
    const c=writable();
    c.sensors=e.target.checked?[...c.sensors,name]:c.sensors.filter(s=>s!==name);
    changed();
    [...document.querySelectorAll('[data-sensor]')].find(x=>x.dataset.sensor===name)?.focus({preventScroll:true});
  }
});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!modal.open){e.preventDefault();save();}
});
$('[data-act="help"]').innerHTML=icon('help',20);
$('[data-act="home"]').insertAdjacentHTML('afterbegin',icon('grid'));
$('[data-act="catalog"]').insertAdjacentHTML('afterbegin',icon('db'));
$('thead').innerHTML=`<tr><th>#</th>${captions.map(c=>`<th>${c}</th>`).join('')}${kinds.map(k=>`<th class="${k}"><i></i>${k}</th>`).join('')}<th aria-label="행 관리"></th></tr>`;
showPage('home');


