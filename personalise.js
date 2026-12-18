// Preferences and voice clips are scoped to this installation's browser storage.
const themes = [
 ['grove','Olive grove','#526944','#e4e7c4'],
 ['lilac','Wild lilac','#725598','#e3d3fc'],
 ['coast','Sea mist','#285e85','#c1e2f8'],
 ['clay','Apricot','#99462f','#ffcea7'],
 ['midnight','Midnight iris','#c4b9fa','#312c55']
]
function initPreferences(){
 for(const key of ['name','amGuide','pmGuide'])d[key]??=''
 d.clips??={}
 if(!projects.some(p=>p.id===d.project))d.project=projects[0].id
 if(!themes.some(t=>t[0]===d.theme))d.theme=themes[0][0]
 $('catalogue').onclick=()=>pickMatches(profiles,'','Tap a product to add it.',false)
 $('settings').onclick=settingsPane
 $('change').onclick=chooseProject
 $('palette').onclick=settingsPane
 $('companion').onclick=()=>voicePane(slot)
 paintTheme()
}
function paintTheme(){
 document.documentElement.dataset.theme=d.theme
 for(const el of [$('colours'),$('palettes')].filter(Boolean)){
  el.innerHTML=themes.map(([id,label,a,b])=>'<button data-theme-id="'+id+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+(id===d.theme)+'"><i style="background:linear-gradient(135deg,'+a+' 50%,'+b+' 50%)"></i>'+(el.id==='palettes'?label:'')+'</button>').join('')
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   d.theme=b.dataset.themeId;save();paintTheme()
   el.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  })
 }
}
function settingsPane(){
 popup('Personalise',`<label>Your name<input id="userName" maxlength="36" placeholder="Optional"></label>
 <h3>Colour theme</h3><div id="palettes"></div>
 <h3>Companions</h3><p>Leave a name blank to use the default guide. Each routine can have its own recordings.</p>
 <label>Morning guide<input id="morningName" maxlength="26" placeholder="Morning guide"></label>
 <label>Evening guide<input id="eveningName" maxlength="26" placeholder="Evening guide"></label>
 <div class="actions"><button id="audioSetup">Voice lines</button><button id="buildSetup">Restoration project</button><button class="primary" id="finished">Done</button></div>`)
 for(const [id,key] of [['userName','name'],['morningName','amGuide'],['eveningName','pmGuide']]){
  $(id).value=d[key];$(id).oninput=()=>{d[key]=$(id).value.trim();save();draw()}
 }
 paintTheme()
 $('finished').onclick=()=>$('dialog').close()
 $('audioSetup').onclick=()=>voicePane(slot)
 $('buildSetup').onclick=chooseProject
}
const guideName=s=>d[s+'Guide']||(s==='am'?'Morning guide':'Evening guide')
const lineKey=(s,step)=>JSON.stringify([s,step])
const noteField=s=>s==='am'?'audio':'pmAudio'
const hasAudio=(p,s='am')=>!!p[noteField(s)]
function noteEditor(p,s=p.links.pm&&!p.links.am?'pm':'am'){voicePane(s,p)}
function closeEditor(){
 if(editorURL)URL.revokeObjectURL(editorURL)
 editorURL=null
}
let editorURL
function voicePane(s,p=null){
 closeEditor()
 popup('Voice lines',`<div class="seg"><button id="lineAM" aria-pressed="${s==='am'}">Morning</button><button id="linePM" aria-pressed="${s==='pm'}">Evening</button></div>
 <h3>${esc(guideName(s))}</h3>
 <p>The device voice reads any missing lines. Choose an audio file you have permission to use. It stays in this browser.</p>
 <label>${p?'Product':'Line'}<select id="line"></select></label>
 <div id="playerSpace"></div>
 <label class="upload">Add or replace a recording<input type="file" id="voiceFile" accept="audio/*"></label>
 <p id="fileStatus" role="status"></p><div class="actions"><button id="removeLine">Remove recording</button><button id="stepLibrary">${p?'Routine lines':'Personalise'}</button><button class="primary" id="lineDone">Done</button></div>`)
 $('lineAM').onclick=()=>voicePane('am',p)
 $('linePM').onclick=()=>voicePane('pm',p)
 $('lineDone').onclick=()=>$('dialog').close()
 $('stepLibrary').onclick=()=>p?voicePane(s):settingsPane()
 const list=p?[p.name]:[...new Set([...d.plans[s],...d.plans[s+'Lite']]),null]
 const el=$('line'),status=$('fileStatus'),space=$('playerSpace')
 const obj=p||d.clips
 const prop=i=>p?noteField(s):lineKey(s,list[i])
 const labels=()=>list.forEach((v,i)=>el.options[i].text=(v??'Routine complete')+(obj[prop(i)]?' · Recorded':' · Device'))
 for(const item of list)el.add(new Option(''))
 let revision=0
 async function refresh(){
  const rev=++revision
  labels();closeEditor()
  const id=obj[prop(el.selectedIndex)]
  $('removeLine').hidden=!id
  space.innerHTML=''
  if(!id){
   const btn=document.createElement('button')
   btn.textContent='Preview device voice'
   btn.onclick=()=>{stop();running=true;say(list[el.selectedIndex]??finishText(),()=>stop())}
   space.append(btn);return
  }
  const blob=await audioDB(id).catch(()=>null)
  if(rev!==revision||el!==$('line'))return
  if(!blob){status.textContent='Missing audio. Add a replacement or remove this line.';return}
  const a=new Audio();a.controls=true;a.src=editorURL=URL.createObjectURL(blob);space.append(a)
 }
 el.onchange=()=>{stop();status.textContent='';refresh()}
 async function change(file){
  const key=prop(el.selectedIndex),old=obj[key]
  try{
   const id=file?crypto.randomUUID():null
   if(file){
    if(!file.type.startsWith('audio/')||file.size>12000000||!file.size)throw Error('Choose an audio file up to 12 MB.')
    const test=new Audio(),url=URL.createObjectURL(file)
    try{await new Promise((ok,no)=>{test.onloadedmetadata=ok;test.onerror=no;test.preload='metadata';test.src=url})}
    catch{throw Error('This browser cannot play that file. Try an MP3.')}
    finally{URL.revokeObjectURL(url)}
    if(el!==$('line'))return
    await audioDB(id,file)
   }
   if(id)obj[key]=id;else delete obj[key]
   if(!save()){
    if(old)obj[key]=old;else delete obj[key]
    if(id)await audioDB(id,null)
    throw Error('Check browser storage space.')
   }
   if(old)audioDB(old,null).catch(()=>{})
   if(el!==$('line'))return
   status.textContent=id?'Recording saved.':'Device voice restored.'
   draw();if(p)shelf();refresh()
  }catch(e){status.textContent=e.message||'Could not save the line in this browser.'}
 }
 $('voiceFile').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)change(file)}
 $('removeLine').onclick=()=>change(null)
 refresh()
}
const player=new Audio()
let playingURL
function releaseAudio(){
 player.onended=player.onerror=null
 player.pause()
 if(playingURL)URL.revokeObjectURL(playingURL)
 playingURL=null
}
function stop(msg=''){
 run++;running=false;releaseAudio()
 recognizer?.abort();recognizer=null;synth?.cancel()
 $('heard').textContent=msg;voiceButton()
}
function voiceButton(){
 $('readOnly').hidden=!SR||!!entry()
 const custom=d[slot+'Guide']
 $('voice').innerHTML=mic+'<span>'+esc(running?'Stop guide':entry()?'Read back routine':custom?'Start with '+custom:SR?'Start voice guide':'Read steps aloud')+'</span>'
 $('voice').classList.toggle('on',running)
}
function next(){return steps().findIndex((_,i)=>!done().includes(i)&&!skipped.includes(i))}
function say(text,then){
 const id=run
 $('heard').textContent=text
 if(!synth)return stop('The device voice is unavailable. Tap a step to log it.')
 const voice=new SpeechSynthesisUtterance(text)
 voice.rate=.94
 let once=false
 voice.onend=voice.onerror=()=>{if(!once&&running&&run===id){once=true;setTimeout(()=>{if(run===id)then()},240)}}
 synth.speak(voice)
}
function finishText(){return 'All done'+(d.name?', '+d.name:'')+'.'}
function lineFor(i){
 if(i===-1)return [d.clips[lineKey(slot,null)],finishText()]
 const selected=linked(i),step=steps()[i]
 const clip=selected.length===1&&selected[0][noteField(slot)]||d.clips[lineKey(slot,step)]
 return [clip,[step,notes()[i]||selected.map(p=>p.alias||p.name).join(' or ')].filter(Boolean).join('. ')]
}
async function playlist(lines,then,id=run){
 if(!running||id!==run)return
 if(!lines.length)return then()
 const [clip,text]=lines.shift(),advance=()=>playlist(lines,then,id)
 if(!clip)return say(text,advance)
 const blob=await audioDB(clip).catch(()=>null)
 if(run!==id)return
 if(!blob)return say(text,advance)
 $('heard').textContent=text
 player.src=playingURL=URL.createObjectURL(blob)
 const url=playingURL
 function settle(error){
  if(id!==run||url!==playingURL)return
  releaseAudio()
  if(error)say(text,advance);else advance()
 }
 player.onended=()=>settle(false);player.onerror=()=>settle(true)
 player.play().catch(()=>settle(true))
}
function playStep(i){return lineFor(i)[0]?'<button data-listen="'+i+'" aria-label="Play recording">▶</button>':''}
function guide(prefix=''){
 const i=next()
 if(i>=0&&prefix==='purpose')return say(purpose(i),listen)
 if(i>=0&&prefix==='preview')return say(previewNext(i),listen)
 if(entry())return playlist([lineFor(-1)],()=>stop())
 if(i<0)return say('Skipped steps are still open.',()=>stop())
 const lines=[]
 if(prefix&&!prefix.startsWith('Logged '))lines.push([null,prefix])
 lines.push(lineFor(i))
 for(const p of linked(i))if(introText(p))lines.push([null,introText(p)])
 playlist(lines,listen)
}
function startGuide(readOnly=false){
 if(running)return stop()
 skipped=[];quiet=0;running=true;voiceButton()
 if(entry()||!SR||readOnly){
  const lines=steps().flatMap((_,i)=>[lineFor(i),...linked(i).filter(p=>introText(p)).map(p=>[null,introText(p)])])
  if(entry())lines.push(lineFor(-1))
  else if(d.name)lines.unshift([null,'Hello, '+d.name+'.'])
  return playlist(lines,()=>stop(entry()?'':'Tap each step to log it.'))
 }
 guide(d.name?'Hello, '+d.name+'. ':'')
}
