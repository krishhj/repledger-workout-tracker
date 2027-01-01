'use strict';
const icons = {
  mark:'<g fill="#ffffff" stroke="none" transform="rotate(-35 12 12)"><rect x="4" y="10.5" width="16" height="3"/><rect x="5" y="7" width="3" height="10" rx="0.6"/><rect x="2.5" y="9" width="2.5" height="6" rx="0.5"/><rect x="16" y="7" width="3" height="10" rx="0.6"/><rect x="19" y="9" width="2.5" height="6" rx="0.5"/></g>',
  log:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3m-10 3h3"/>',
  history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4-2v6l4 2"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  left:'<path d="m15 5-7 7 7 7"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  clipboard:'<rect x="5" y="5" width="14" height="16" rx="1"/><path d="M9 5V3h6v2M8 10h8m-8 4h8m-8 4h5"/>',
  edit:'<path d="m4 16 12-12 4 4L8 20H4zM13 7l4 4"/>'
};
function icon(name,size=22){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">'+icons[name]+'</svg>'}
const escapeHTML = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='repledger-data-v1';
function activityType(e){return e.type==='cardio'||e.type==='running'?e.type:'strength'}
function validEntry(e){
  if(!e || typeof e.id!=='string' || typeof e.name!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date))return false;
  if(activityType(e)!=='strength')return Number.isFinite(e.durationSec)&&e.durationSec>0 &&
    (e.distance==null || (Number.isFinite(e.distance)&&e.distance>0&&['km','mi'].includes(e.distanceUnit)));
  return ['lb','kg'].includes(e.unit) && Array.isArray(e.sets) && e.sets.length &&
    e.sets.every(s=>Number.isFinite(s.reps)&&s.reps>0&&Number.isFinite(s.weight)&&s.weight>=0);
}
function readData(){
  try {
    const data=JSON.parse(localStorage.getItem(storageKey)||'{}');
    return {
      unit:data.unit==='kg'?'kg':'lb',
      distanceUnit:data.distanceUnit==='mi'?'mi':'km',
      entries:Array.isArray(data.entries)?data.entries.filter(validEntry):[]
    };
  } catch {return {unit:'lb',distanceUnit:'km',entries:[]}}
}
let data=readData();
function save(){
  try {localStorage.setItem(storageKey,JSON.stringify(data));queueExcelSync();return true}
  catch {notify('Storage is unavailable. Export to keep your entries.');return false}
}
function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parseDate(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)}
function addDays(d,n){const next=new Date(d);next.setDate(next.getDate()+n);return next}
function monday(d){return addDays(d,-((d.getDay()+6)%7))}
function today(){return dateKey(new Date())}
function format(d,options){return new Intl.DateTimeFormat('en-US',options).format(d)}
function weekLabel(start){
  const end=addDays(start,6);
  return format(start,{month:'short',day:'numeric'})+' – '+(start.getMonth()!==end.getMonth()?format(end,{month:'short',day:'numeric'}):String(end.getDate()))+', '+end.getFullYear();
}
let selected=today(), weekStart=monday(parseDate(selected)), view=location.hash==='#plan'?'plan':'daily';
const app=document.getElementById('app'), dialog=document.getElementById('entry-dialog');
function weightIn(weight,from,to){return from===to?weight:Math.round((to==='kg'?weight/2.2046226218:weight*2.2046226218)*100)/100}
function entriesOn(date){return data.entries.filter(e=>e.date===date)}
function unitControls(){return '<div class="units" aria-label="Weight unit">'+['lb','kg'].map(u=>'<button data-unit="'+u+'" class="'+(data.unit===u?'selected':'')+'" aria-pressed="'+(data.unit===u)+'">'+(u==='lb'?'lb':'kg')+'</button>').join('')+'</div>'}
function exportButton(){return '<button class="export-btn" data-action="export">'+icon('download',18)+' Export Excel</button>'}
function art(){return `<svg viewBox="0 0 280 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#171715"/></pattern></defs>
<path d="M0 0h280v230H0z" fill="#c8b9ff"/><path d="M190 0h90v230H86z" fill="url(#dots)" opacity=".5"/>
<circle cx="141" cy="115" r="83" fill="#f8e34a" stroke="#171715" stroke-width="3"/>
<g fill="none" stroke="#171715" stroke-width="3"><path d="m21 155 29-15m-20 28 32-17m-18 28 26-14M212 61l28-16m-20 26 34-19m-20 29 26-14"/></g>
<g transform="translate(140 115) rotate(-31)" stroke="#171715" stroke-width="4" stroke-linejoin="round">
<path d="M-84 -9H84V9H-84z" fill="#fffefa"/><path d="M-41 -9h82v18h-82z" fill="#ffffff"/>
<path d="M-76 -29h16v58h-16zM60 -29h16v58H60z" fill="#fffefa"/>
<path d="M-61 -39h20v78h-20zM41 -39h20v78H41z" fill="#ffffff"/>
<path d="M-57 -35v70m104-70v70" fill="none" stroke-width="2"/>
<path d="M-89 -5h13v10h-13zM76 -5h13v10H76z" fill="#171715"/>
</g><path d="m22 25 4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#fffefa" stroke="#171715" stroke-width="2"/>
</svg>`}
function render(){
  const start=weekStart, days=Array.from({length:7},(_,i)=>dateKey(addDays(start,i)));
  const weekEntries=data.entries.filter(e=>days.includes(e.date));
  const daysLogged=new Set(weekEntries.map(e=>e.date)).size;
  const sets=weekEntries.reduce((n,e)=>n+(activityType(e)==='strength'?e.sets.length:0),0);
  const cardioMinutes=weekEntries.reduce((n,e)=>n+(activityType(e)==='strength'?0:e.durationSec/60),0);
  const nav=[['daily','log','Daily log'],['weekly','calendar','Weekly view'],['history','history','History'],['plan','clipboard','Plan']];
  const titles={daily:['Workout log','Track strength, cardio, and running as you train.'],weekly:['Weekly view','Review your training one day at a time.'],history:['Workout history','Review past sessions and export your workout log.'],plan:['Training plan','Reference your weekly Push–Pull–Legs programme.']};
  const [title,subtitle]=titles[view];
  app.innerHTML=`<div class="shell"><aside class="sidebar">
    <div class="brand"><span class="brand-mark">${icon('mark',28)}</span>RepLedger</div>
    <div class="nav-wrap"><div class="side-label nav-label">Workspace</div><nav class="nav" aria-label="Main navigation">${nav.map(([id,ic,label])=>'<button data-view="'+id+'" class="'+(view===id?'active':'')+'" '+(view===id?'aria-current="page"':'')+'>'+icon(ic,21)+label+'</button>').join('')}</nav></div>
    <div class="side-bottom"><div><div class="side-label">Weight unit</div>${unitControls()}</div><div><div class="side-label">Your data</div>${exportButton()}<div class="sync-controls"></div><p class="privacy" style="margin-top:10px">Saved on this device. Export a copy for your records.</p></div></div>
  </aside><main class="main"><div class="content">
    <header class="top"><div><h1>${title}</h1><p class="subtitle">${subtitle}</p></div><div class="date-chip">${icon('calendar',17)}${format(new Date(),{weekday:'short',month:'short',day:'numeric'})}</div></header>
    ${(view==='daily'||view==='weekly')?`<section class="hero ${cardioMinutes?'has-cardio':''}" aria-label="Weekly summary"><div class="hero-copy"><span class="eyebrow">Training overview</span><h2>Week at a glance</h2><div class="metrics"><div class="metric"><strong>${daysLogged}/7</strong><span>Days logged</span></div><div class="metric"><strong>${weekEntries.length}</strong><span>Activities</span></div><div class="metric"><strong>${sets}</strong><span>Sets</span></div>${cardioMinutes?'<div class="metric"><strong>'+Math.round(cardioMinutes*10)/10+'</strong><span>Cardio min</span></div>':''}</div></div><div class="hero-art">${art()}</div></section>
    <section><div class="section-head"><div><h2 style="font-size:clamp(24px,2.3vw,34px);font-weight:900;letter-spacing:-.055em">Training week</h2><p class="section-kicker">${weekLabel(start)}</p></div><div class="arrow-group"><button class="square" data-action="prev" aria-label="Previous week">${icon('left',18)}</button><button class="square" data-action="next" aria-label="Next week">${icon('right',18)}</button></div></div>
    <div class="week-grid">${days.map((d,i)=>'<button class="day '+(d===selected?'selected ':'')+(d===today()?'today ':'')+(entriesOn(d).length?'logged':'')+'" data-date="'+d+'" aria-label="'+format(parseDate(d),{weekday:'long',month:'long',day:'numeric'})+(entriesOn(d).length?', logged':'')+'" aria-pressed="'+(d===selected)+'"><span class="weekday">'+format(parseDate(d),{weekday:'short'})+'</span><span class="number">'+parseDate(d).getDate()+'</span><span class="dot"></span></button>').join('')}</div></section>` : ''}
    ${view==='daily'?dailySection():view==='weekly'?weeklySection(days):view==='plan'?planSection():historySection()}
    ${view==='daily'?'<button class="primary mobile-log" data-action="add">'+icon('plus',20)+' Log activity</button>':''}
    <div class="mobile-tools"><div>${unitControls()}</div>${exportButton()}</div><div class="mobile-sync sync-controls"></div>
  </div></main></div>`;
  renderSyncControls();
}
function dailySection(){
  const list=entriesOn(selected);
  return `<section class="section"><div class="section-head"><div><h2>${selected===today()?"Today's log":format(parseDate(selected),{weekday:'long'})+"'s log"}</h2><p class="section-kicker">${format(parseDate(selected),{month:'long',day:'numeric',year:'numeric'})}</p></div><button class="primary" data-action="add">${icon('plus',19)} Log activity</button></div>
  <div class="log-card">${list.length?list.map(entryHTML).join(''):`<div class="empty"><div class="empty-icon">${icon('clipboard',31)}</div><div class="empty-copy"><h3>No activities logged</h3><p>Tap “Log activity” to add your first activity.</p></div></div>`}</div></section>`;
}
function durationLabel(seconds){
  const total=Math.round(seconds), h=Math.floor(total/3600), m=Math.floor(total%3600/60), s=total%60;
  return (h?h+'h ':'')+(m||h?m+'m ':'')+s+'s';
}
function paceLabel(seconds,distance,unit){
  const per=Math.round(seconds/distance);
  return Math.floor(per/60)+':'+String(per%60).padStart(2,'0')+' /'+unit;
}
function entryHTML(e,i){
  const type=activityType(e);
  let summary,details;
  if(type==='strength'){
    const reps=e.sets.reduce((n,s)=>n+s.reps,0);
    summary=e.sets.length+' '+(e.sets.length===1?'set':'sets')+' · '+reps+' reps total';
    details=e.sets.map(s=>s.reps+' × '+weightIn(s.weight,e.unit,data.unit)+' '+data.unit).join(' · ');
  }else{
    summary=durationLabel(e.durationSec)+(e.distance?' · '+e.distance+' '+e.distanceUnit:'');
    details=e.distance?'Pace '+paceLabel(e.durationSec,e.distance,e.distanceUnit):'';
  }
  return '<article class="entry"><div class="entry-index">'+(i+1)+'</div><div class="entry-main"><h3>'+escapeHTML(e.name)+'</h3><span class="activity-tag '+type+'">'+type+'</span><p>'+summary+'</p>'+(details?'<p>'+details+'</p>':'')+'</div><button class="text-btn" data-edit="'+escapeHTML(e.id)+'" aria-label="Edit '+escapeHTML(e.name)+'">'+icon('edit',17)+'</button></article>';
}
function weeklySection(days){
  return `<section class="section"><div class="section-head"><h2>Daily breakdown</h2></div><div class="week-rows">${days.map(d=>{const list=entriesOn(d);return `<button class="week-row" data-open-date="${d}"><span>${format(parseDate(d),{weekday:'long',month:'short',day:'numeric'})}</span><span style="display:flex;align-items:center;gap:10px">${list.length} activities ${icon('right',17)}</span></button>`}).join('')}</div></section>`;
}
function historySection(){
  const dates=[...new Set(data.entries.map(e=>e.date))].sort().reverse();
  return `<section class="section"><div class="section-head"><div><h2>Past workouts</h2><p class="section-kicker">${dates.length} days logged</p></div><button class="primary" data-action="export">${icon('download',18)} Export Excel</button></div>
  ${dates.length?`<div class="history-list">${dates.map(d=>`<div class="history-day"><h3>${format(parseDate(d),{weekday:'long',month:'short',day:'numeric',year:'numeric'})}</h3>${entriesOn(d).map(entryHTML).join('')}</div>`).join('')}</div>`:`<div class="log-card empty"><div class="empty-icon">${icon('history',30)}</div><div class="empty-copy"><h3>No workout history yet</h3><p>Your logged activities will appear here.</p></div></div>`}</section>`;
}
let editingId=null, draftSets=[], draftType='strength', draftEndurance={}, lastFormUnit='lb', lastDistanceUnit='km';
function openEntry(id=null){
  const e=data.entries.find(item=>item.id===id);
  editingId=e?e.id:null;
  draftType=e?activityType(e):'strength';
  lastFormUnit=data.unit;
  draftSets=e&&draftType==='strength'?e.sets.map(s=>({reps:s.reps,weight:weightIn(s.weight,e.unit,data.unit)})):[{reps:10,weight:0}];
  const duration=e&&draftType!=='strength'?e.durationSec:0;
  draftEndurance={minutes:duration?Math.floor(duration/60):20,seconds:duration?duration%60:0,
    distance:e&&draftType!=='strength'&&e.distance?e.distance:'',distanceUnit:e&&e.distanceUnit?e.distanceUnit:data.distanceUnit};
  const names=[...new Set(data.entries.map(item=>item.name))].sort();
  dialog.innerHTML='<form id="entry-form"><div class="dialog-head"><h2 id="dialog-title">'+(e?'Edit activity':'Log activity')+'</h2><button type="button" class="square" data-dialog="close" aria-label="Close">'+icon('close',18)+'</button></div>'+
    '<fieldset class="type-picker"><legend>Activity type</legend><div class="type-options">'+
    [['strength','Strength'],['cardio','Cardio'],['running','Running']].map(([type,label])=>'<label><input type="radio" name="activityType" value="'+type+'" '+(draftType===type?'checked':'')+'><span>'+label+'</span></label>').join('')+'</div></fieldset>'+
    '<div class="field"><label for="exercise-name">Activity name</label><input id="exercise-name" name="name" maxlength="100" required placeholder="e.g. Bench press" list="exercise-names" value="'+escapeHTML(e?e.name:'')+'"><datalist id="exercise-names">'+names.map(n=>'<option value="'+escapeHTML(n)+'"></option>').join('')+'</datalist></div>'+
    '<div class="field"><label for="entry-date">Date</label><input type="date" id="entry-date" name="date" required value="'+(e?e.date:selected)+'"></div>'+
    '<div id="activity-fields"></div><div class="dialog-actions">'+(e?'<button type="button" class="text-btn danger" data-dialog="delete">Delete</button>':'')+
    '<button type="submit" class="primary">'+(e?'Save changes':'Save activity')+'</button></div></form>';
  renderActivityFields();dialog.showModal();document.getElementById('exercise-name').focus();
}
function renderActivityFields(){
  const fields=document.getElementById('activity-fields');
  const name=document.getElementById('exercise-name');
  name.placeholder=draftType==='strength'?'e.g. Bench press':draftType==='running'?'e.g. Morning run':'e.g. Cycling or elliptical';
  if(draftType==='strength'){
    fields.innerHTML='<div class="field"><label for="entry-unit">Weight unit</label><select id="entry-unit" name="unit"><option value="lb" '+(lastFormUnit==='lb'?'selected':'')+'>Pounds (lb)</option><option value="kg" '+(lastFormUnit==='kg'?'selected':'')+'>Kilograms (kg)</option></select></div>'+
      '<div class="set-header"><span>Set</span><span>Reps</span><span>Weight</span><span></span></div><div id="set-fields"></div>'+
      '<button type="button" class="add-set" data-dialog="add-set">+ Add set</button><p class="hint">Use 0 weight for bodyweight activities.</p>';
    renderSets();
  }else{
    const d=draftEndurance;
    lastDistanceUnit=d.distanceUnit;
    fields.innerHTML='<div class="field"><span class="form-label">Duration</span><div class="paired-fields">'+
      '<label>Minutes<input name="minutes" type="number" inputmode="numeric" min="0" max="100000" step="1" required value="'+escapeHTML(d.minutes)+'"></label>'+
      '<label>Seconds<input name="seconds" type="number" inputmode="numeric" min="0" max="59" step="1" required value="'+escapeHTML(d.seconds)+'"></label></div></div>'+
      '<div class="field"><label for="distance">Distance (optional)</label><div class="paired-fields distance-fields">'+
      '<input id="distance" name="distance" type="number" inputmode="decimal" min="0.001" max="100000" step="any" placeholder="e.g. 5" value="'+escapeHTML(d.distance)+'">'+
      '<select name="distanceUnit" aria-label="Distance unit"><option value="km" '+(d.distanceUnit==='km'?'selected':'')+'>Kilometers (km)</option><option value="mi" '+(d.distanceUnit==='mi'?'selected':'')+'>Miles (mi)</option></select></div></div>'+
      '<p class="hint" id="pace-preview" aria-live="polite">Add distance to see your average pace.</p>';
    updatePacePreview();
  }
}
function updatePacePreview(){
  const preview=document.getElementById('pace-preview');
  if(!preview)return;
  const form=document.getElementById('entry-form'), f=new FormData(form);
  const seconds=Number(f.get('minutes'))*60+Number(f.get('seconds')), distance=Number(f.get('distance'));
  preview.textContent=seconds>0&&distance>0?'Average pace: '+paceLabel(seconds,distance,String(f.get('distanceUnit'))):'Add distance to see your average pace.';
}
function captureActivityFields(){
  if(draftType==='strength'){
    draftSets=readSets();
    lastFormUnit=document.getElementById('entry-unit').value;
  }else{
    const f=new FormData(document.getElementById('entry-form'));
    draftEndurance={minutes:f.get('minutes'),seconds:f.get('seconds'),distance:f.get('distance'),distanceUnit:f.get('distanceUnit')};
  }
}
function renderSets(){
  document.getElementById('set-fields').innerHTML=draftSets.map((s,i)=>'<div class="set-row"><span>'+(i+1)+'</span>'+
    '<input aria-label="Set '+(i+1)+' reps" name="reps" type="number" inputmode="numeric" min="1" max="10000" step="1" required value="'+escapeHTML(s.reps)+'">'+
    '<input aria-label="Set '+(i+1)+' weight" name="weight" type="number" inputmode="decimal" min="0" max="100000" step="any" required value="'+escapeHTML(s.weight)+'">'+
    '<button type="button" class="remove-set" data-remove="'+i+'" aria-label="Remove set '+(i+1)+'" '+(draftSets.length===1?'disabled':'')+'>'+icon('close',15)+'</button></div>').join('');
}
function readSets(){return [...dialog.querySelectorAll('.set-row')].map(row=>({reps:row.querySelector('[name=reps]').value,weight:row.querySelector('[name=weight]').value}))}
function notify(message){const t=document.getElementById('toast');t.textContent=message;t.className='show';clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.className='',3200)}
function exportExcel(){
  if(!data.entries.length){notify('Log an exercise before exporting.');return}
  const blob=createWorkoutWorkbook(data.entries), url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download='RepLedger-workouts-'+today()+'.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);notify('Excel export ready.');
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  if(b.dataset.planDay!==undefined){updatePlanDay(Number(b.dataset.planDay));return}
  if(b.dataset.sync){handleExcelSync(b.dataset.sync);return}
  if(b.dataset.view){view=b.dataset.view;history.replaceState(null,'',location.pathname+location.search+(view==='plan'?'#plan':''));render();window.scrollTo(0,0);return}
  if(b.dataset.unit){data.unit=b.dataset.unit;save();render();return}
  if(b.dataset.date){selected=b.dataset.date;if(view==='weekly')view='daily';render();return}
  if(b.dataset.openDate){selected=b.dataset.openDate;weekStart=monday(parseDate(selected));view='daily';render();return}
  if(b.dataset.edit){openEntry(b.dataset.edit);lastFormUnit=data.unit;return}
  if(b.dataset.action==='add'){openEntry();lastFormUnit=data.unit;return}
  if(b.dataset.action==='export'){exportExcel();return}
  if(b.dataset.action==='prev'||b.dataset.action==='next'){
    weekStart=addDays(weekStart,b.dataset.action==='prev'?-7:7);
    const current=today();selected=dateKey(weekStart)<=current&&current<=dateKey(addDays(weekStart,6))?current:dateKey(weekStart);render();return
  }
  if(b.dataset.dialog==='close'){dialog.close();return}
  if(b.dataset.dialog==='add-set'){draftSets=readSets();draftSets.push({...draftSets[draftSets.length-1]});renderSets();return}
  if(b.dataset.remove!==undefined){draftSets=readSets();if(draftSets.length>1)draftSets.splice(Number(b.dataset.remove),1);renderSets();return}
  if(b.dataset.dialog==='delete'){
    if(!confirm('Delete this activity from your workout log?'))return;
    const previous=data.entries;data.entries=data.entries.filter(e=>e.id!==editingId);
    if(!save()){data.entries=previous;return}
    dialog.close();render();notify('Activity deleted.');
  }
});
dialog.addEventListener('change',event=>{
  const target=event.target;
  if(target.name==='activityType'){
    captureActivityFields();
    const name=document.getElementById('exercise-name');
    if(draftType==='running' && name.value==='Running')name.value='';
    draftType=target.value;
    if(draftType==='running' && !name.value.trim())name.value='Running';
    renderActivityFields();
  }else if(target.id==='entry-unit'){
    const unit=target.value;
    draftSets=readSets().map(s=>({...s,weight:s.weight===''?'':weightIn(Number(s.weight),lastFormUnit,unit)}));
    lastFormUnit=unit;renderSets();
  }else if(target.name==='distanceUnit'){
    const input=document.getElementById('distance'), unit=target.value;
    if(input.value!=='' && unit!==lastDistanceUnit){
      const converted=unit==='km'?Number(input.value)*1.609344:Number(input.value)/1.609344;
      input.value=String(Math.round(converted*1000)/1000);
    }
    lastDistanceUnit=unit;updatePacePreview();
  }
});
dialog.addEventListener('input',updatePacePreview);
dialog.addEventListener('submit',event=>{
  event.preventDefault();
  const f=new FormData(event.target), name=String(f.get('name')).trim(), type=String(f.get('activityType'));
  if(!name){document.getElementById('exercise-name').focus();return}
  const entry={id:editingId||((globalThis.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now()+'-'+Math.random()),
    name,date:String(f.get('date')),type};
  if(type==='strength'){
    const sets=readSets().map(s=>({reps:Number(s.reps),weight:Number(s.weight)}));
    if(sets.some(s=>!Number.isInteger(s.reps)||s.reps<1||!Number.isFinite(s.weight)||s.weight<0))return;
    entry.unit=String(f.get('unit'));entry.sets=sets;
  }else{
    entry.durationSec=Number(f.get('minutes'))*60+Number(f.get('seconds'));
    if(entry.durationSec<=0){notify('Enter a duration greater than zero.');event.target.elements.minutes.focus();return}
    entry.distance=f.get('distance')===''?null:Number(f.get('distance'));
    entry.distanceUnit=String(f.get('distanceUnit'));
  }
  const previous=data.entries, previousUnit=data.unit, previousDistanceUnit=data.distanceUnit;
  if(type==='strength')data.unit=entry.unit;
  else data.distanceUnit=entry.distanceUnit;
  data.entries=editingId?data.entries.map(e=>e.id===editingId?entry:e):[...data.entries,entry];
  if(!save()){data.entries=previous;data.unit=previousUnit;data.distanceUnit=previousDistanceUnit;return}
  selected=entry.date;weekStart=monday(parseDate(selected));view='daily';dialog.close();render();notify('Activity saved.');
});
// Optional local Excel file sync on browsers with the File System Access API.
const canSyncExcel=typeof window.showSaveFilePicker==='function' && 'indexedDB' in window;
let excelHandle=null, excelPermission='none', syncChain=Promise.resolve();
function handleStore(mode, value){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('repledger-files',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('files');
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result, tx=db.transaction('files',mode==='get'?'readonly':'readwrite'), store=tx.objectStore('files');
      const op=mode==='get'?store.get('excel'):mode==='put'?store.put(value,'excel'):store.delete('excel');
      tx.oncomplete=()=>{db.close();resolve(op.result)};
      tx.onerror=()=>{db.close();reject(tx.error)};
    };
  });
}
function renderSyncControls(){
  document.querySelectorAll('.sync-controls').forEach(el=>{
    if(!canSyncExcel){el.innerHTML='';return}
    el.innerHTML=excelHandle
      ? (excelPermission==='granted'?'<p class="hint">Excel file connected</p>':'<button class="text-btn" data-sync="connect">Reconnect Excel file</button>')+'<button class="sync-link" data-sync="disconnect">Disconnect</button>'
      : '<button class="text-btn" data-sync="connect">Sync Excel file</button>';
  });
}
async function writeExcelFile(handle,blob){
  const writable=await handle.createWritable();
  await writable.write(blob);await writable.close();
}
function queueExcelSync(){
  if(!excelHandle || excelPermission!=='granted')return;
  const handle=excelHandle, blob=createWorkoutWorkbook(data.entries);
  syncChain=syncChain.then(()=>writeExcelFile(handle,blob)).catch(()=>{
    excelPermission='prompt';renderSyncControls();notify('Excel sync paused. Reconnect to resume.');
  });
}
async function handleExcelSync(action){
  if(!canSyncExcel)return;
  if(action==='disconnect'){
    await syncChain;excelHandle=null;excelPermission='none';
    try{await handleStore('delete')}catch{}
    renderSyncControls();notify('Excel file disconnected.');return;
  }
  try{
    let handle=excelHandle;
    if(handle){
      const permission=await handle.requestPermission({mode:'readwrite'});
      if(permission!=='granted'){notify('Excel file permission was not granted.');return}
    }else{
      handle=await window.showSaveFilePicker({suggestedName:'RepLedger-workouts.xlsx',types:[{description:'Excel workbook',accept:{'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx']}}]});
    }
    await writeExcelFile(handle,createWorkoutWorkbook(data.entries));
    excelHandle=handle;excelPermission='granted';
    try{await handleStore('put',handle)}catch{notify('File connected for this visit only.');renderSyncControls();return}
    renderSyncControls();notify('Excel file connected.');
  }catch(error){if(error.name!=='AbortError')notify('Could not connect the Excel file.');}
}
async function restoreExcelHandle(){
  if(!canSyncExcel)return;
  try{
    excelHandle=await handleStore('get')||null;
    if(excelHandle)excelPermission=await excelHandle.queryPermission({mode:'readwrite'});
    renderSyncControls();
  }catch{}
}
render();
restoreExcelHandle();
if('serviceWorker' in navigator && location.protocol!=='file:') window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
