const $=id=>document.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),day=()=>new Date().toLocaleDateString('sv-SE'),hour=()=>Number(new Date().toLocaleString('en-GB',{hour:'2-digit'}))
let d={plans:{am:['Wash','Moisturise','SPF'],pm:['Remove makeup','Cleanse','Moisturise'],amLite:['Wash','Moisturise'],pmLite:['Cleanse','Moisturise']},book:{},draft:{}}
try{d=JSON.parse(localStorage.tendCareV1||'null')||d}catch{}
d.notes??={};d.shelf??=[];d.awards??={}
let date=day(),slot=hour()>=17||hour()<4?'pm':'am',lite=false
const key=()=>date+' '+slot,plan=()=>slot+(lite?'Lite':''),draft=()=>key()+lite,entry=()=>d.book[key()],steps=()=>entry()?.items||visibleSteps(slot,lite,date),done=()=>entry()?steps().map((_,i)=>i):d.draft[draft()]||[],notes=()=>entry()?.used||d.notes[draft()]||{},linked=i=>d.shelf.filter(p=>p.links?.[slot]===steps()[i]&&(entry()||available(p)))
function save(){try{localStorage.tendCareV1=JSON.stringify(d);$('warning').textContent='';return true}catch{$('warning').textContent=' Storage full or unavailable. Changes may be temporary.';return false}}
function popup(title,html){stop();$('title').textContent=title;$('body').innerHTML=html;$('dialog').showModal();$('dialog').scrollTop=0}
$('close').onclick=()=>$('dialog').close()
function page(id){stop();document.querySelectorAll('nav button').forEach(b=>{let active=id===b.dataset.page;b.setAttribute('aria-pressed',active);$(b.dataset.page).hidden=!active});draw();if(id==='shelf')shelf();if(id==='journal')journal()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>page(b.dataset.page))

$('replay').onclick=()=>garden(true)
const mic='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v4"/></svg>'
function optional(i){return linked(i).length>0&&(d.inserted?.[slot]?.includes(steps()[i])||linked(i).some(p=>p.id==='oil'))}
function draw(play=false){
if(entry())lite=entry().lite;else alignDraft()
let am=slot==='am'
$('date').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
$('greet').textContent=(entry()?'All done':am?'Good morning':'Good evening')+(d.name?', '+d.name:'')+'.'
$('heading').textContent=am?'Morning routine':'Evening routine'
$('meter').max=steps().length||1
$('meter').value=done().length
$('personalise').textContent=d.name||'Personalise'
for(let s of ['am','pm'])$(s).setAttribute('aria-pressed',slot===s)
$('lite').checked=lite;$('lite').disabled=!!entry();$('count').textContent=done().length+' of '+steps().length+' steps'
$('steps').innerHTML=steps().map((v,i)=>'<div class="step '+(done().includes(i)?'yes':'')+'"><button aria-pressed="'+done().includes(i)+'" data-i="'+i+'"><b class=circle aria-hidden=true>'+(done().includes(i)?'✓':'')+'</b><span>'+esc(v)+'<small>'+esc(notes()[i]||(!done().includes(i)?(linked(i).length>1?'Choose one · ':'')+linked(i).map(p=>p.alias||p.name).join(' / '):''))+'</small>'+stepNotes(i)+'</span></button><div class="stepTools">'+playStep(i)+(optional(i)&&!done().includes(i)?'<button data-omit="'+i+'">Leave out</button>':'')+'<button data-p="'+i+'">'+(notes()[i]?'Edit':'+ Product')+'</button></div></div>').join('')
if(!steps().length)$('steps').textContent='Nothing scheduled today.'
for(const id of ['voice','all','type'])$(id).disabled=!steps().length
const extras=d.shelf.filter(p=>p.links[slot]===tint&&available(p)).map(p=>p.alias||p.name)
$('extras').hidden=!extras.length||lite
$('extras').textContent=extras.length?'Optional after SPF · '+extras.join(' / '):''

$('steps').querySelectorAll('[data-omit]').forEach(b=>b.onclick=()=>{stop();toggle(+b.dataset.omit,'Left out',true)})
$('steps').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{stop();let i=+b.dataset.i;if(!done().includes(i)&&linked(i).length>1)chooseOne(i);else toggle(i)})
$('steps').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>attach(+b.dataset.p))
$('all').textContent=entry()?'Undo completion':'Complete all';voiceButton();garden(play)
}
function current(){if(day()===date)return true;stop();date=day();lite=false;draw();return false}
function record(arr,used){
if(!current())return
let before=!!entry(),items=steps()
if(!items.length)return
if(arr.length===items.length){d.book[key()]={lite,items:[...items],used:{...used}};for(let x of [true,false]){delete d.draft[key()+x];delete d.notes[key()+x];if(d.visible)delete d.visible[key()+x]}}
else{delete d.book[key()];d.draft[draft()]=arr;d.notes[draft()]=used;(d.visible??={})[draft()]=[...items]}
const earned=!before&&!!entry()&&!d.awards[key()]
if(earned)d.awards[key()]=d.project
save();draw(earned)}
function toggle(i,p='',force=false){if(!force&&!p&&linked(i).length===1)p=linked(i)[0].name;let a=[...done()],u={...notes()};if(a.includes(i)&&!force){a=a.filter(j=>j!==i);delete u[i]}else{if(!a.includes(i))a.push(i);if(p)u[i]=p;else if(force)delete u[i]}record(a,u)}
$('all').onclick=()=>{stop();if(entry()){delete d.book[key()];save();draw()}else record(steps().map((_,i)=>i),notes())}
for(let s of ['am','pm'])$(s).onclick=()=>{stop();slot=s;lite=false;draw()}
$('lite').onchange=()=>{stop();lite=$('lite').checked;draw()}
$('calendar').onclick=openSchedule
$('edit').onclick=()=>{popup('Edit '+(slot==='am'?'morning':'evening'),'<p>One step per line. Changing a list clears unfinished checks for that list. Reassign products if you rename a step.</p><label>Usual routine<textarea id=usual rows=5></textarea></label><label>Low energy<textarea id=short rows=2></textarea></label><button id=apply class=primary>Save routine</button><p id=error></p>')
$('usual').value=d.plans[slot].join('\n');$('short').value=d.plans[slot+'Lite'].join('\n')
$('apply').onclick=()=>{let sets=['usual','short'].map(id=>$(id).value.split('\n').map(v=>v.trim()).filter(Boolean));if(sets.some(a=>!a.length||new Set(a).size!==a.length))return $('error').textContent='Use distinct steps and at least one step per list.'
sets.forEach((a,i)=>{let k=slot+(i?'Lite':'');if(a.join()!==d.plans[k].join()){delete d.draft[key()+!!i];delete d.notes[key()+!!i];d.plans[k]=a}});d.schedule[slot]=d.schedule[slot].filter(r=>sets[0].includes(r.step));save();$('dialog').close();draw()}}
function chooseOne(i){
 popup('Which one?','<div id=one></div>')
 for(let p of linked(i)){
  const b=document.createElement('button')
  b.textContent=p.name
  b.onclick=()=>{toggle(i,p.name,true);$('dialog').close()}
  $('one').append(b)
 }
}
function attach(i){popup(steps()[i],'<label>Product used<input id=used maxlength=150 placeholder="Name or nickname"></label><div id=choices></div><button class=primary id=log>Log step</button>')
$('used').value=notes()[i]||'';for(let p of d.shelf.filter(p=>available(p)&&(!p.links[slot]||steps().includes(p.links[slot])))){let b=document.createElement('button');b.textContent=p.name;b.onclick=()=>{$('used').value=p.name};$('choices').append(b)}
$('log').onclick=()=>{toggle(i,$('used').value.trim(),true);$('dialog').close()}}
function journal(){$('logs').innerHTML=Object.keys(d.book).sort().reverse().map(k=>{let e=d.book[k];return '<div class=item><div><small>'+esc(k.slice(0,10))+' · '+(k.endsWith('am')?'Morning':'Evening')+(e.lite?' · Low energy':'')+'</small><p>'+e.items.map((v,i)=>esc(v)+(e.used?.[i]?' — '+esc(e.used[i]):'')).join(' · ')+'</p></div></div>'}).join('')||'Your first completed routine will appear here.'}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition, synth=window.speechSynthesis
let running=false,recognizer,run=0,skipped=[],last=[],quiet=0

function purpose(i){
 const lines=linked(i).map(p=>{
  const ref=profile(p)
  return [p.alias||p.name,ref?ref.aim:'',introText(p)].filter(Boolean).join('. ')
 })
 const brief=({
  'Remove makeup':'This first cleanse lifts makeup and sunscreen.',
  Cleanse:'This washes away surface oil and residue.',
  Moisturise:'This step helps keep moisture in your skin.',
  SPF:'This is your sun protection step.',
  Toner:'This is the toner step, after washing.',
  'Face serum':'This is the serum step, before moisturiser.',
  'Scalp care':'This product belongs on the scalp.',
  'Azelaic acid':'This is your separate scheduled step. Check the directions for your specific serum.',
  Treatment:'This is your scheduled treatment. Check the label for its purpose and directions.'
 })[classify(steps()[i])]
 if(lines.length&&linked(i).some(profile))return lines.join('. Or, ')
 return [lines.join(' or '),brief||'I have no verified purpose for this step yet.'].filter(Boolean).join('. ')
}

function listen(){if(!running)return;let id=run,got=false,rec=recognizer=new SR();rec.lang='en-GB';rec.continuous=false;rec.interimResults=false;$('heard').textContent='Listening · Say “next”, “skip”, “done” or “what’s this for?”'
rec.onresult=e=>{if(id!==run||got)return;got=true;quiet=0;rec.abort();let result=interpret(e.results[0][0].transcript);if(running)guide(result)}
rec.onerror=e=>{if(id!==run||got||e.error==='no-speech')return;stop('Microphone unavailable ('+e.error+'). Check browser permissions or type a check-in.')}
rec.onend=()=>{if(!got&&id===run&&running){if(++quiet>12)return stop('Paused after silence. Tap the guide to resume.');setTimeout(()=>{if(id===run)listen()},300)}}
try{rec.start()}catch{stop('Couldn’t start the microphone. Try a typed check-in.')}}

const norm=t=>t.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/s p f/g,'spf')
function kind(t){return /\b(wash\w*|cleans\w*)\b/.test(t)?1:/\b(moisturi\w*|hydrated)\b/.test(t)?2:/\b(spf|suncream|sunscreen|sun cream)\b/.test(t)?3:/make ?up/.test(t)?4:0}
function previewNext(i){
 const j=steps().findIndex((_,j)=>j>i&&!done().includes(j)&&!skipped.includes(j))
 return (j<0?'This is the last step. ':'Next is '+steps()[j]+'. ')+'You’re on '+steps()[i]+'.'
}
function interpret(raw){
if(!current())return 'A new day has started. '
let t=norm(raw),i=next(),list=steps()
if(!t)return 'I missed that. '
if(/^(please )?(stop|pause|cancel|end)( guide| listening)?$/.test(t)){stop('Guide stopped.');return 'Guide stopped.'}
if(i>=0&&/^(whats|what s|what is) (this|that|it|this step) for$/.test(t))return running?'purpose':purpose(i)
if(i>=0&&/^(next|what s next|whats next|what is next)$/.test(t))return running?'preview':previewNext(i)
if(/^(repeat|again)$/.test(t))return ''
if(/^undo( last)?$/.test(t)){let prev=last.pop(),j=prev?.i;if(prev?.key!==draft()||j===undefined||!done().includes(j))return 'Nothing to undo. ';toggle(j);return 'Undone. '}
if(entry())return 'Already complete. '
if(/^(skip|skip this|skip that)$/.test(t)){if(i>=0&&optional(i)){toggle(i,'Left out',true);last.push({i,key:draft()});return 'Left out. '}if(i>=0)skipped.push(i);return 'Left open. '}
if(/\b(no|not|havent|dont|didnt|never|forgot|going|later|cant|should|will|need|without|and|before|after|tomorrow|yet|wont|isnt|can|could)\b/.test(t))return 'Nothing logged. Say one finished step at a time. '
let match=d.shelf.filter(p=>[p.alias,p.name,...(profile(p)?.extra||[])].some(v=>v&&(' '+t+' ').includes(' '+norm(v)+' ')))
if(match.length>1){const aliases=match.filter(p=>p.alias&&(' '+t+' ').includes(' '+norm(p.alias)+' '));if(aliases.length===1)match=aliases}if(match.length>1)return 'More than one match. Use a short name. '
if(match[0]&&!available(match[0]))return 'That product is off today. '
let p=match[0],idx=list.findIndex(v=>p?.links?.[slot]===v),label=p?.name||'',direct=list.findIndex(v=>(' '+t+' ').includes(' '+norm(v)+' ')),k=kind(t)
if(direct<0&&k)direct=list.findIndex(v=>kind(norm(v))===k)
if(p?.links?.[slot]===tint)return 'Optional after sunscreen. No extra check-in needed. '
if(p&&idx<0)return 'That product is not assigned to this routine. ';if(idx>=0&&direct>=0&&direct!==idx&&p?.id!=='oil')return 'That product belongs to another step. '
if(idx<0)idx=direct
let detail=raw.match(/\b(?:with|using|used|applied|put on)\s+(.+)/i)
if(idx<0&&p&&p.links[slot]&&!linked(i).includes(p))return "Which step? Say the step with the product name. ";if(idx<0&&(p||/^(done|finished|next step done|thats done|all done|complete|done with .+)$/.test(t)||detail))idx=i
if(idx<0)return 'I couldn’t match that. Say “done” or a saved name. '
if(done().includes(idx))return 'Already checked. '
if(!label&&detail)label=detail[1].trim().slice(0,150)
if(!label&&linked(idx).length===1)label=linked(idx)[0].name;toggle(idx,label,true);last.push({i:idx,key:draft()});return 'Logged '+list[idx]+(label?' with '+label:'')+'. '}
$('type').onclick=()=>{popup('Check in','<form id=check><label>What did you use?<input id=words required placeholder="I washed with my gel"></label><button class=primary>Check in</button></form>');$('check').onsubmit=e=>{e.preventDefault();$('dialog').close();skipped=[];$('heard').textContent=interpret($('words').value)}}
const derm='https://dermnetnz.org/topics/emollients-and-moisturisers',aad='https://www.aad.org/public/diseases/acne/derm-treat/treat'
const refs=[
[/\bniacinamide\b/gi,'May help reduce shine. Evidence for a 2% formula does not predict the result for every serum.','https://pubmed.ncbi.nlm.nih.gov/16766489/'],
[/\b(?:caffeine|biotinoyl tripeptide-1|acetyl tetrapeptide-3)\b/gi,'Found in some scalp cosmetics. These names cannot establish hair regrowth.','https://pmc.ncbi.nlm.nih.gov/articles/PMC12251978/'],
[/\b(?:zinc pca)\b/gi,'Paired with niacinamide in an oil-control serum. The effect of zinc alone is unclear.','https://theordinary.com/en-gb/niacinamide-10-zinc-1-serum-100436.html'],
[/\b(glycerin|glycerine|glycerol|urea|sorbitol|hyaluronic acid|sodium hyaluronate)\b/gi,'Humectants can help the outer skin layer retain water.',derm],
[/\b(petrolatum|paraffin|dimethicone|mineral oil)\b/gi,'These can form a protective layer to reduce moisture loss.',derm],
[/\bceramide[s]?(?: (?:np|ap|eop|ns))?\b/gi,'Ceramides are lipids that support the skin barrier. Results depend on the blend.','https://dermnetnz.org/topics/barrier-function-in-atopic-dermatitis'],
[/\b(retinol|retinal|retinaldehyde)\b/gi,'Some retinoid formulations can improve texture and fine lines. Irritation is possible. Avoid retinoids during pregnancy.','https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/retinoid-retinol'],
[/\b(salicylic acid)\b/gi,'Used in acne treatments to help unclog pores. Its presence alone does not establish an acne treatment dose.',aad],
[/\b(glycolic acid|lactic acid)\b/gi,'Alpha hydroxy acids may moisturise or exfoliate depending on the formula. They can irritate sensitive skin.','https://dermnetnz.org/cme/dermatitis/emollients'],
[/\b(benzoyl peroxide)\b/gi,'An acne treatment ingredient that can also cause dryness and irritation.',aad]]
function review(){let t=$('ingredients').value,html=''
for(let [re,info,url] of refs){let hits=t.match(re);if(hits)html+='<p><b>'+esc([...new Set(hits)].join(', '))+'</b> · '+info+' <a rel=noopener target=_blank href="'+url+'">'+new URL(url).hostname+'</a></p>'}
$('evidence').innerHTML=(!t.trim()?'':(html||'<p>No matches in the small reference list. Other ingredients may still matter.</p>')+'<p>Check the scan against the label. These are ingredient roles only. Concentrations, formulation and your own response matter. A photo cannot establish efficacy or SPF.</p>')}
let ocr
$('add').onclick=()=>product()
$('pasteLabel').onclick=()=>pasteLabel()
$('camera').onclick=()=>camera(scanFront)
$('pick').onclick=()=>pickPhoto(scanFront)
$('dialog').addEventListener('close',()=>{if(running)stop();endCamera();closeEditor();$('body').replaceChildren()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&liveStream){endCamera();$('dialog').close()}})
$('online').checked=d.online===true
$('online').onchange=()=>{d.online=$('online').checked;save()}
$('voice').onclick=()=>startGuide()
$('readOnly').onclick=()=>startGuide(true)
$('steps').addEventListener('click',e=>{const b=e.target.closest('[data-listen]');if(b){stop();running=true;voiceButton();playlist([lineFor(+b.dataset.listen)],()=>stop())}})
initPlans()
initPreferences()
setupBackups()
setInterval(current,30000);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
page('today')

