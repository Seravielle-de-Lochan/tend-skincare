// Curated profiles. The front label identifies the product, not its batch.
const profiles=[
 {id:'rice',name:"I’m From Rice Toner",alias:'Rice toner',extra:['rice','rice water toner'],zone:'Toner',x:'8%',ingredients:'Rice extract (77.78%), methylpropanediol, triethylhexanoin, niacinamide, rice bran extract, adenosine',
 aim:'A milky hydrating layer. The emollients soften skin. The percentage refers to rice extract, not a measured brightening effect.',
 use:'Shake to mix the layers. Press a little onto clean skin before serum or cream.',
 caution:'This already contains niacinamide. If both products are new, try this on its own before adding the 10% serum.',
 sources:[['Formula & directions','https://www.dailyhug.co.uk/p/i-m-from-rice-toner-e309/'],['Wishtrend','https://wishtrend.com/blogs/glam/rice-on-the-skin-the-1000-years-asian-beauty-secret']]},
 {id:'zinc',name:'The Ordinary Niacinamide 10% + Zinc 1%',alias:'Niacinamide',extra:['zinc','zinc serum','the frosted bottle','niacinamide and zinc'],zone:'Face serum',x:'55%',ingredients:'Water, niacinamide (10%), pentylene glycol, zinc PCA (1%), tamarind seed gum, xanthan gum',
 aim:'A water-based serum for visible shine and texture. A study found some oil-control benefits at 2% niacinamide. It does not establish that 10% works better.',
 use:'A few drops on the face after cleansing and any toner, before moisturiser.',
 caution:'Optional alongside Rice Toner. Leave this out if skin feels irritated. The brand advises using direct vitamin C in a different routine.',
 sources:[['The Ordinary','https://theordinary.com/en-gb/niacinamide-10-zinc-1-serum-100436.html'],['2% study','https://pubmed.ncbi.nlm.nih.gov/16766489/']]},
 {id:'scalp',name:'The Ordinary Multi-Peptide Serum for Hair Density',alias:'Hair serum',extra:['scalp serum','the brown bottle','hair density','hair density serum'],zone:'Scalp care',x:'91%',ingredients:'Caffeine, biotinoyl tripeptide-1, acetyl tetrapeptide-3, glycerin, red clover and pea extracts',
 aim:'A leave-in cosmetic for fuller-looking hair. Evidence for these blends is limited. Fuller appearance is different from proven regrowth.',
 use:'Once daily, ideally at bedtime. Massage a few drops into a clean, dry scalp. Leave in without rinsing.',
 caution:'For the scalp only. This step is independent of your face routine.',
 sources:[['The Ordinary','https://theordinary.com/en-gb/multi-peptide-serum-for-hair-density-hair-scalp-treatment-100434.html'],['Evidence review','https://pmc.ncbi.nlm.nih.gov/articles/PMC12251978/']]}
]
const tint='Colour corrector'
const ranks=['Remove makeup','Cleanse','Toner','Essence','Face serum','Treatment','Azelaic acid','Moisturise','Face oil','SPF',tint,'Scalp care']
function classify(str){
 const t=norm(str)
 if(/\bazelaic\b/.test(t))return 'Azelaic acid'
 if(/\b(scalp|hair density|hair serum)\b/.test(t))return 'Scalp care'
 if(/\b(hair|shampoo|conditioner|body|lash|brow|peel|mask|eye|scrub|lip|hand|foot|nail)\b/.test(t))return ''
 if(/\b((cc|bb) (cream|red correct|creme)|colou?r corrector|skin tint|tinted foundation)\b/.test(t))return tint
 if(/\b(spf[0-9]*|sunscreen|sun cream|sun protection)\b/.test(t))return 'SPF'
 if(/micellar|make ?up remover|cleansing (oil|balm)/.test(t))return 'Remove makeup'
 if(/cleans|face wash|^wash$/.test(t))return 'Cleanse'
 if(/toner|tonic/.test(t))return 'Toner'
 if(/essence/.test(t))return 'Essence'
 if(/face oil|facial oil/.test(t))return 'Face oil'
 if(/moisturi|cream|lotion/.test(t))return 'Moisturise'
 if(/ampoule|serum/.test(t))return 'Face serum'
 if(/treatment/.test(t))return 'Treatment'
 return ''
}
function ordered(s,step,list=d.plans[s]){
 let a=list.slice()
 if(!step||a.includes(step))return a
 let r=ranks.indexOf(step),j=a.findIndex(v=>ranks.indexOf(classify(v))>r)
 a.splice(j<0?a.length:j,0,step)
 return a
}
function setPlan(s,list){
 let old=d.plans[s]
 if(old.join('|')===list.join('|'))return
 for(let k of Object.keys(d.draft))if(k.endsWith(' '+s+'false')){
  ;(d.visible??={})[k]??=[...old]
 }
 d.plans[s]=list
}
function place(p){
 for(let s of ['am','pm']){
  let step=p.links[s]
  if(!step||step===tint||d.plans[s].includes(step)||d.plans[s+'Lite'].includes(step))continue
  d.inserted??={};(d.inserted[s]??=[]).push(step)
  setPlan(s,ordered(s,step))
 }
}
function prune(){
 for(let s of ['am','pm'])for(let v of [...(d.inserted?.[s]||[])]){
  if(d.shelf.some(p=>p.links[s]===v))continue
  d.inserted[s]=d.inserted[s].filter(x=>x!==v)
  setPlan(s,d.plans[s].filter(x=>x!==v))
 }
}

const profile=p=>profiles.find(q=>q.id===p?.id)
function detailsFor(p){
 return '<div class="botany"><small>'+esc(p.zone)+' · Formula guide</small><p>'+esc(p.aim)+'</p><p><b>'+esc(p.zone)+'</b> · '+esc(p.use)+'</p><p>'+esc(p.caution)+'</p>'+p.sources.map(([k,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+k+' ↗</a>').join('　')+'</div>'
}

async function recognise(file,front=false,active=()=>true){
 const native=await phoneText(file)
 if(!active())return ''
 if(front&&native&&identify(native).out.length)return native
 if(!front&&native.length>=80&&native.split(',').length>=7)return native
 try{return await localText(file,front,active,native)}
 catch(e){if(native)return native;throw e}
}
async function localText(file,front,active,native){
 if(!ocr)ocr=new Promise((ok,no)=>{let js=document.createElement('script');js.src='ocr/tesseract.min.js';js.onload=ok;js.onerror=no;document.head.append(js)})
 await ocr
 const base=new URL('ocr/',location.href).href
 let fail,worker,error=new Promise((_,reject)=>fail=reject)
 try{
  worker=await Promise.race([Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',workerBlobURL:false,corePath:base+'tesseract-core-lstm.wasm.js',langPath:base.slice(0,-1),gzip:false,errorHandler:e=>fail(e)}),error])
  let result=native
  for(let pass of front?['small','centre','original']:['back']){
   if(!active())return ''
   const c=pass==='small'||pass==='centre'?labelPass(file,pass==='centre'):file
   await worker.setParameters({tessedit_pageseg_mode:['back','centre'].includes(pass)?'6':'11'})
   result+='\f'+(await Promise.race([worker.recognize(c),error])).data.text
   if(front&&identify(result).out.length)break
  }
  return result.trim()
 }catch(e){ocr=null;throw e}finally{worker?.terminate()}
}
async function imageData(file,size){
 let bitmap=await createImageBitmap(file),c=document.createElement('canvas'),r=Math.min(1,size/Math.max(bitmap.width,bitmap.height))
 c.width=bitmap.width*r;c.height=bitmap.height*r;c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();return c
}
function pickPhoto(callback,camera){
 let input=document.createElement('input')
 input.type='file';input.accept='image/*'
 if(camera)input.setAttribute('capture','environment')
 input.onchange=()=>{if(input.files[0])callback(input.files[0])}
 input.click()
}
let liveStream
function endCamera(){liveStream?.getTracks().forEach(t=>t.stop());liveStream=null}
function camera(callback){
 if(!navigator.mediaDevices?.getUserMedia||/Android|iPhone|iPad|iPod/.test(navigator.userAgent))return pickPhoto(callback,true)
 const previous=[...$('body').childNodes],heading=$('title').textContent
 const restore=()=>{endCamera();$('body').replaceChildren(...previous);$('title').textContent=heading}
 popup('Photograph the label','<video id=lens autoplay muted playsinline></video><p id=hint>Allow camera access or choose a photo.</p><button id=shoot class=primary disabled>Take photo</button> <button id=choose>Choose photo</button> <button id=returnForm>Back</button>')
 const v=$('lens')
 $('returnForm').onclick=restore
 $('choose').onclick=()=>{restore();pickPhoto(callback,false)}
 $('shoot').onclick=()=>{
  let c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight
  c.getContext('2d').drawImage(v,0,0);restore();c.toBlob(file=>file&&callback(file),'image/jpeg',.97)
 }
 v.onloadedmetadata=()=>{if(v===$('lens'))$('shoot').disabled=false}
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2048}},audio:false}).then(s=>{
  if(v!==$('lens')||!$('dialog').open){s.getTracks().forEach(t=>t.stop());return}
  liveStream=s;v.srcObject=s
 }).catch(()=>{if(v===$('lens'))$('hint').textContent='Camera unavailable. Allow access in your browser or choose an existing photo.'})
}
function suggestForm(){
 const q=profiles.find(p=>norm(p.name)===norm($('name').value))||typeOfProduct($('name').value,$('ingredients').value)
 const links=placement(q.zone,q.when)
 for(let a of ['am','pm'])$(a+'link').value=links[a]
 $('proposal').textContent=q.when==='shelf'?'Saved off the daily plan. Check the product directions before scheduling.':'Suggested from the product type. Change either step below.'
}
function checkOverlap(){
 const t=$('ingredients').value+' '+$('name').value
 let msg=[]
 const same=d.shelf.filter(p=>norm(p.name)!==norm($('name').value)&&['am','pm'].some(s=>p.links[s]&&$(s+'link').value))
 for(let [re,ingredient] of [[/niacinamide/i,'niacinamide'],[/retinol|retinal/i,'retinoids'],[/salicylic acid/i,'salicylic acid'],[/glycolic acid/i,'glycolic acid'],[/benzoyl peroxide/i,'benzoyl peroxide']]){
  if(!re.test(t))continue
  let hits=same.filter(p=>re.test(p.name+' '+p.ingredients))
  if(hits.length)msg.push('Also contains '+ingredient+' — '+hits.map(p=>p.name).join(', ')+'. Check whether you need both.')
 }
 if(/\b(?:l-)?ascorbic acid\b/i.test(t)&&same.some(p=>p.id==='zinc'))msg.push('The Ordinary recommends separating direct vitamin C from its niacinamide serum.')
 if(!/scalp|hair density/i.test(t)&&/retino[lai]|salicylic acid|glycolic acid|benzoyl peroxide|adapalene|tretinoin/i.test(t))msg.push('Check frequency and compatibility before adding to a daily routine.')
 $('shared').textContent=msg.join(' ')
}
function previewOrder(){
 checkOverlap()
 $('outline').innerHTML=['am','pm'].map(s=>{
  let step=$(s+'link').value
  if(!step)return ''
  if(step===tint)return '<p><b>Morning</b><br>Optional after sunscreen · no extra check-in.</p>'
  let a=d.plans[s+'Lite'].includes(step)?d.plans[s+'Lite']:ordered(s,step)
  let also=d.shelf.some(q=>q.links[s]===step&&norm(q.name)!==norm($('name').value))
  return '<p><b>'+(s==='am'?'Morning':'Evening')+'</b><br>'+a.map(v=>v===step?'<strong>'+esc(v)+'</strong>':esc(v)).join(' → ')+(also?'<br>Another product shares this step. Choose one when logging.':'')+'</p>'
 }).join('')
}
// Audio is separate from the journal so exporting logs never exports audio or credentials.
function audioDB(key,value){
 return new Promise((resolve,reject)=>{
  let req=indexedDB.open('tendClipsV1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('notes')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   let db=req.result,tx=db.transaction('notes',value===undefined?'readonly':'readwrite'),s=tx.objectStore('notes')
   let op=value===undefined?s.get(key):value===null?s.delete(key):s.put(value,key)
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}

function shelf(){

 $('products').innerHTML=d.shelf.map((p,i)=>{
  let q=profile(p)
  return '<div class=item>'+(p.pic?'<img alt="" src="'+esc(p.pic)+'">':'<span aria-hidden=true class="bottle '+(q?.id||'')+'"></span>')+'<div><small>'+esc([p.links.am&&'Morning · '+p.links.am,p.links.pm&&'Evening · '+p.links.pm].filter(Boolean).join(' / ')||'Shelf only')+'</small><h3>'+esc(p.name)+'</h3>'+timingBadge(p)+'<p>'+esc(q?.use||p.category||p.alias)+'</p><div class=actions><button data-formula="'+i+'">Ingredients</button><button data-index="'+i+'">Review & edit</button><button data-note="'+i+'">'+(hasAudio(p)||hasAudio(p,'pm')?'Voice notes':'+ Voice note')+'</button></div></div></div>'
 }).join('')||'<h2>Start with one bottle</h2>'
 $('products').querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>product(+b.dataset.index))
 $('products').querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>noteEditor(d.shelf[+b.dataset.note]))
 $('products').querySelectorAll('[data-formula]').forEach(b=>b.onclick=()=>{
  const p=d.shelf[+b.dataset.formula]
  popup(p.name,(profile(p)?detailsFor(profile(p)):'')+'<h3>Ingredients</h3>'+(p.ingredients?formulaDetail(p):'<p>No ingredients listed for this product.</p>')+'<button id=adjust>Change routine</button>')
  $('adjust').onclick=()=>product(+b.dataset.formula)
 })
 
}
function product(i=-1,initial={},back){
 let p=d.shelf[i]||{name:'',alias:'',ingredients:'',links:{},...initial},pic=p.pic||'',q=profile(p)
 const fields=['am','pm'].map(s=>'<label>'+(s==='am'?'Morning':'Evening')+' step<select id="'+s+'link"><option value="">Not assigned</option>'+[...new Set([...d.plans[s],...d.plans[s+'Lite'],...ranks])].filter(v=>!(s==='pm'&&(v==='SPF'||v===tint))&&(q?.id!=='erborian25'||v===tint)&&!(s==='am'&&v==='Scalp care')&&(q?.id!=='scalp'||v==='Scalp care')&&q?.id!=='oral').map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label>').join('')
 popup(i<0?'Review bottle':'Review product',(back?'<button id=matches>‹ All matches</button>':'')+(initial.scan?'<p>Check the name and strength. For an unfamiliar bottle, scan the ingredients next.</p><details><summary>Front label text</summary><p>'+esc(initial.raw||'No legible text')+'</p></details>':'')+(pic?'<img id=photo alt="" src="'+esc(pic)+'">':'')+'<label>Product name<input id=name maxlength=120></label><label>Spoken nickname<input id=alias maxlength=80 placeholder="Night cream"></label>'+(q?detailsFor(q):'')+'<button id=planAz hidden>Plan a separate azelaic evening step</button>'+timingForm(p)+'<p>You can replace the reference list with a photo of your own label.</p><button id=backCamera>Photograph ingredients</button> <button id=backFile>Choose image</button><p id=scan role=status></p><label>Ingredient text<textarea id=ingredients rows=4></textarea></label><div id=evidence></div><button id=suggest>Suggest placement</button><p id=proposal></p>'+fields+'<p id=shared role=status></p><div id=outline></div><p id=error role=alert></p><button class=primary id=store>Save product</button> <button id=recordNext>Save & add voice note</button> '+(i>=0?'<button id=remove>Remove</button>':''))
 if(back)$('matches').onclick=back
 for(let f of ['name','alias','ingredients'])$(f).value=p[f]||''
 for(let s of ['am','pm']){let el=$(s+'link');el.value=p.links[s]||'';el.onchange=previewOrder}
 timingSetup(p)
 function showPlan(){
  $('planAz').hidden=!/\bazelaic\b/i.test($('name').value)
 }
 $('name').addEventListener('input',showPlan)
 showPlan()
 $('planAz').onclick=()=>{
  $('pmlink').value='Azelaic acid'
  $('amlink').value=''
  $('timing').open=true
  $('frequencymode').value='alternate'
  $('frequencymode').onchange()
  $('frequencystart').value=$('introduced').value||''
  $('introduced').focus()
  previewOrder()
 }
 const status=$('scan')
 async function readBack(f){
  status.textContent='Reading ingredients on this device…'
  let btns=['store','recordNext','backFile','backCamera'].map($)
  btns.forEach(b=>b.disabled=true)
  try{
   const text=await recognise(await imageData(f,2300))
   if(!text)throw Error()
   if($('scan')!==status)return
   $('ingredients').value=text;review()
   if(i<0&&!q)suggestForm()
   previewOrder();status.textContent='Check spelling and strength against the bottle before saving.'
  }catch{status.textContent='Try a closer, well-lit label or type the ingredients.'}
  finally{btns.forEach(b=>b.disabled=false)}
 }
 $('backCamera').onclick=()=>camera(readBack);$('backFile').onclick=()=>pickPhoto(readBack)
 $('ingredients').oninput=()=>{review();checkOverlap()}
 $('name').onchange=()=>{if(i<0&&!q)suggestForm();previewOrder()}
 $('suggest').onclick=()=>{suggestForm();previewOrder()}
 if(i<0&&!q)suggestForm()
 review();previewOrder()
 function commit(recordNext){
  let a={...p,pic,links:{am:$('amlink').value,pm:$('pmlink').value}}
  for(let f of ['name','alias','ingredients'])a[f]=$(f).value.trim()
  try{setTiming(a,i)}catch(e){$('timing').open=true;$('error').textContent=e.message;return}
  if(/\bazelaic\b/i.test(a.name)&&a.links.pm==='Face serum')a.links.pm='Azelaic acid'
  if(a.ingredients!==p.ingredients){a.labelSource='personal'}
  for(let f of ['scan','raw','zone','extra','use','aim','caution','sources','x'])delete a[f]
  if((a.links.am==='Azelaic acid'||a.links.pm==='Azelaic acid')&&!a.schedule){
   $('timing').open=true
   return $('error').textContent='Choose alternate days or weekdays for the azelaic step, or leave it unassigned.'
  }
  if(!norm(a.name))return $('error').textContent='Enter the product name.'
  if(d.shelf.some((v,j)=>j!==i&&(norm(a.name)===norm(v.name)||a.alias&&norm(a.alias)===norm(v.alias))))return $('error').textContent='Name or nickname already on the shelf. Review that entry or use a distinct name.'
  if(norm(a.name)!==norm(p.name)){delete a.id;delete a.code;delete a.script;delete a.audio;delete a.pmScript;delete a.pmAudio;a.category=classify(a.name)}
  let prev=structuredClone(d)
  d.shelf[i<0?d.shelf.length:i]=a;place(a);prune()
  if(!save()){d=prev;return $('error').textContent='Could not save. Check browser storage.'}
  shelf();draw()
  if(recordNext)noteEditor(a);else if(back)back();else $('dialog').close()
 }
 $('store').onclick=()=>commit(false);$('recordNext').onclick=()=>commit(true)
 if(i>=0)$('remove').onclick=()=>{if(confirm('Remove this product and its local note? Past logs will stay.')){
  let prev=structuredClone(d);d.shelf.splice(i,1);prune()
  if(!save()){d=prev;return}
  for(const id of [p.audio,p.pmAudio])if(id)audioDB(id,null).catch(()=>{})
  $('dialog').close();shelf();draw()
 }}
}
