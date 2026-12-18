// Portable backups can include sensitive label thumbnails. No network requests.
function backupData(){
 const data=structuredClone(d)
 delete data.clips
 for(const p of data.shelf){
  delete p.audio;delete p.pmAudio;delete p.retiredAudio
  const q=profile(p)
  p.references=q?[...q.sources,['Formula',formulaSources[q.id]]]:obfLink(p)?[['Open Beauty Facts',obfLink(p)]]:[]
  if(q)p.referenceNote=q.aim
 }
 return {format:'tend-skincare',version:1,saved:day(),data}
}
function validRule(r){
 return !r||r.mode==='alternate'&&validDate(r.start)||r.mode==='days'&&Array.isArray(r.days)&&r.days.length>0&&r.days.every(i=>Number.isInteger(i)&&i>=0&&i<7)
}
function parseBackup(text){
 const raw=JSON.parse(text,(key,v)=>{
  if(['__proto__','constructor','prototype'].includes(key))throw Error()
  return v
 })
 if(raw.format!=='tend-skincare'||raw.version!==1)throw Error()
 const x=raw.format?raw.data:raw
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
 const str=v=>typeof v==='string'
 const list=v=>Array.isArray(v)&&v.length>0&&v.every(n=>str(n)&&n.trim())&&new Set(v).size===v.length
 if(![x,x.plans,x.book,x.draft,x.notes].every(object)||!Array.isArray(x.shelf))throw Error()
 x.schedule??={am:[],pm:[]}
 for(const s of ['am','pm']){
  if(!list(x.plans[s])||!list(x.plans[s+'Lite'])||!Array.isArray(x.schedule[s])||!x.schedule[s].every(r=>r&&str(r.step)&&validRule(r)))throw Error()
 }
 for(let p of x.shelf){
  if(!p||!str(p.name)||!str(p.links?.am)||!str(p.links?.pm)||!validRule(p.schedule)||p.introduced&&!validDate(p.introduced))throw Error()
  if(p.pic&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.pic))throw Error()
  for(const k of ['script','pmScript','name','id','alias','ingredients','introNote','code','category','pic'])if(p[k]!=null&&!str(p[k]))throw Error()
  delete p.audio;delete p.pmAudio;delete p.retiredAudio;delete p.references;delete p.referenceNote
 }
 if(x.shelf.some((p,i)=>p.introduced&&x.shelf.slice(0,i).some(v=>v.introduced&&Math.abs(numberDay(p.introduced)-numberDay(v.introduced))<7)))throw Error()
 for(let [k,v] of Object.entries(x.book))if(!/^\d{4}-\d\d-\d\d (am|pm)$/.test(k)||!list(v.items)||typeof v.lite!=='boolean'||v.used&&!object(v.used))throw Error()
 for(let a of Object.values(x.draft))if(!Array.isArray(a)||!a.every(i=>Number.isInteger(i)&&i>=0))throw Error()
 if(x.visible&&(!object(x.visible)||!Object.values(x.visible).every(list)))throw Error()
 if(x.inserted&&(!object(x.inserted)||!Object.values(x.inserted).every(a=>Array.isArray(a)&&a.every(str))))throw Error()
 if(!Object.values(x.notes).every(object))throw Error()
 if(!object(x.awards)||Object.entries(x.awards).some(([k,v])=>!/^\d{4}-\d\d-\d\d (am|pm)$/.test(k)||!projects.some(p=>p.id===v)))throw Error()
 if(!str(x.name)||!str(x.amGuide)||!str(x.pmGuide))throw Error()
 x.online=false
 delete x.clips
 return x
}
function setupBackups(){
 $('backupLink').onclick=()=>page('journal')
 $('download').onclick=()=>{
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(backupData(),null,2)],{type:'application/json'}))
  a.href=url;a.download='Tend-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 $('restore').onclick=()=>$('backupFile').click()
 $('backupFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  try{
   if(f.size>20000000)throw Error()
   const x=parseBackup(await f.text())
   popup('Restore this backup?','<p>'+x.shelf.length+' products · '+Object.keys(x.book).length+' routines</p><p>This replaces this browser’s shelf, routines and journal. Export your current data first if you want to keep it. Custom recordings are not included.</p><div class=actions><button id=cancelRestore>Cancel</button><button id=confirmRestore class=primary>Replace and restore</button></div>')
   $('cancelRestore').onclick=()=>$('dialog').close()
   $('confirmRestore').onclick=()=>{
    const old=d
    d=x;initPlans();initPreferences()
    if(!save()){d=old;popup('Not enough space','<p>Your existing data is unchanged.</p>');return}
    location.reload()
   }
  }catch{popup('Couldn’t read that backup','<p>Choose a Tend JSON export. Your existing data is unchanged.</p>')}
 }
}
