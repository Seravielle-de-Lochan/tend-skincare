// Local calendar dates as day numbers. Differences stay integral over DST.
const numberDay=s=>Date.parse(s+'T00:00:00Z')/86400000
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(numberDay(s))&&new Date(s).toISOString().slice(0,10)===s
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const weekday=s=>(numberDay(s)+3+7*1000000)%7
function due(rule,on){
 if(!rule)return true
 const age=numberDay(on)-numberDay(rule.start)
 if(rule.start&&age<0)return false
 if(rule.mode==='alternate')return age%2===0
 if(rule.mode==='days')return rule.days.includes(weekday(on))
 return true
}
function available(p,on=date){
 return (!p.introduced||p.introduced<=on)&&due(p.schedule,on)
}
function introText(p,on=date){
 const age=numberDay(on)-numberDay(p.introduced)
 return age>=0&&age<14&&p.introNote?'Week '+(age<7?1:2)+' · '+p.introNote:''
}
function clash(p,index){
 return p.introduced&&d.shelf.find((other,j)=>index!==j&&other.introduced&&Math.abs(numberDay(p.introduced)-numberDay(other.introduced))<7)
}
function summaryRule(r){
 return !r||r.mode==='daily'?'Every day':r.mode==='alternate'?'Alternate days from '+r.start:r.days.map(i=>days[i]).join(', ')
}
function visibleSteps(s,short,on){
 const list=d.plans[s+(short?'Lite':'')]
 if(short)return list
 return list.filter(v=>{
  if(!due(d.schedule?.[s]?.find(x=>x.step===v),on))return false
  const products=d.shelf.filter(p=>p.links[s]===v)
  return !products.length||products.some(p=>available(p,on))
 })
}
// Match draft checks to actual step names when a schedule or product changes.
function alignDraft(){
 const k=draft(),now=visibleSteps(slot,lite,date),was=d.visible?.[k]||d.plans[plan()]
 if(d.draft[k]&&JSON.stringify(now)!==JSON.stringify(was)){
  const map=i=>now.indexOf(was[i])
  d.draft[k]=d.draft[k].map(map).filter(i=>i>=0)
  d.notes[k]=Object.fromEntries(Object.entries(d.notes[k]||{}).filter(([i])=>map(i)>=0).map(([i,v])=>[map(i),v]))
 }
 if(d.draft[k]) (d.visible??={})[k]=[...now]
}
function initPlans(){ d.schedule??={am:[],pm:[]} }
function ruleEditor(id,r){
 return '<div class="rule" id="'+id+'"><label>Repeat<select id="'+id+'mode"><option value=daily>Every day</option><option value=alternate>Every other day</option><option value=days>Selected weekdays</option></select></label>'+
 '<label id="'+id+'from">First day on<input type=date id="'+id+'start" value="'+esc(r?.start||day())+'"></label>'+
 '<fieldset id="'+id+'week"><legend>Days on</legend>'+days.map((v,i)=>'<label><input type=checkbox value="'+i+'" '+(r?.days?.includes(i)?'checked':'')+'>'+v+'</label>').join('')+'</fieldset></div>'
}
function initRule(id,r){
 const mode=$(id+'mode')
 mode.value=r?.mode||'daily'
 mode.onchange=()=>{$(id+'from').hidden=mode.value!=='alternate';$(id+'week').hidden=mode.value!=='days'}
 mode.onchange()
}
function readRule(id){
 const mode=$(id+'mode').value
 if(mode==='daily')return null
 if(mode==='alternate'){
  const start=$(id+'start').value
  if(!validDate(start))throw Error('Pick the first day for the alternate schedule.')
  return {mode,start}
 }
 const selected=[...$(id+'week').querySelectorAll('input:checked')].map(el=>Number(el.value))
 if(!selected.length)throw Error('Pick at least one weekday.')
 return {mode,days:selected}
}
function openSchedule(){
 const s=slot,list=d.plans[s],rules=d.schedule[s]
 popup((s==='pm'?'Evening':'Morning')+' schedule','<p>Choose when each step appears. Low energy has its own short list. Product schedules can narrow these days further.</p>'+list.map((name,i)=>{
  const r=rules.find(v=>v.step===name)
  return '<details class=timing><summary>'+esc(name)+'<small>'+esc(summaryRule(r))+'</small></summary>'+ruleEditor('rule'+i,r)+'</details>'
 }).join('')+'<p id=ruleError role=alert></p><button class=primary id=saveTimes>Save schedule</button>')
 list.forEach((name,i)=>initRule('rule'+i,rules.find(v=>v.step===name)))
 $('saveTimes').onclick=()=>{
  const next=[]
  for(let [i,step] of list.entries()){
   try{let r=readRule('rule'+i);if(r)next.push({step,...r})}
   catch(e){$('rule'+i).parentElement.open=true;$('ruleError').textContent=step+' · '+e.message;return}
  }
  d.schedule[s]=next
  alignDraft()
  if(!save()){d.schedule[s]=rules;return}
  $('dialog').close();draw()
 }
}
function timingForm(p){
 return '<details class=timing id=timing><summary>Schedule & introduction<small>'+esc(summaryRule(p.schedule))+(p.introduced?' · From '+esc(p.introduced):'')+'</small></summary>'+
 '<label>Introduced on · optional<input id=introduced type=date value="'+esc(p.introduced||'')+'"></label><p>Leave blank for established products. New starts must be at least seven days apart. A future start keeps the product out of both routines until then.</p>'+
 '<label>Reminder for the first 14 days<textarea id=introNote rows=2 maxlength=400 placeholder="Your own instructions or reminders">'+esc(p.introNote||'')+'</textarea></label>'+ruleEditor('frequency',p.schedule)+
 '<p>Applies to this product in both routines. The whole step also needs to be scheduled that day.</p></details>'
}
function timingSetup(p){
 initRule('frequency',p.schedule)
 $('introduced').onchange=()=>{
  if($('introduced').value)$('frequencystart').value=$('introduced').value
 }
}
function setTiming(a,i){
 a.introduced=$('introduced').value
 a.introNote=$('introNote').value.trim()
 if(a.introduced&&!validDate(a.introduced))throw Error('Choose a valid introduction date.')
 if(!a.introduced&&a.introNote)throw Error('Set an introduction date to show your reminder.')
 const other=clash(a,i)
 if(other)throw Error(other.name+' starts on '+other.introduced+'. Choose dates at least seven days apart.')
 a.schedule=readRule('frequency')
 if(a.schedule?.start&&a.introduced&&a.schedule.start<a.introduced)throw Error('The first day on must be on or after the introduction date.')
}
function stepNotes(i){
 return linked(i).map(p=>introText(p)?'<small class=introNote>'+esc((p.alias||p.name)+' · '+introText(p))+'</small>':'').join('')
}
function timingBadge(p){
 let x=[p.introduced?'Introduced on '+p.introduced:'',p.schedule?summaryRule(p.schedule):''].filter(Boolean)
 return x.length?'<small class=timingBadge>'+esc(x.join(' · '))+'</small>':''
}
