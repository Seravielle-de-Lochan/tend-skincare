// Shelf catalogue. The key also links each record to a source and its searchable ingredient index.
const shelfSet=[
 ['wash','Dr Sam’s Flawless Cleanser','Flawless cleanser','Cleanse','both','A rinse-off gel with aloe and allantoin.','Use at the wash step. Choose one regular cleanser per wash.'],
 ['moist','Dr Sam’s Flawless Moisturiser','Flawless moisturiser','Moisturise','both','Shea butter, glycerin and niacinamide in a moisturising base.','Use after serums and before morning sunscreen.'],
 ['spf','Haruharu Wonder Black Rice Moisture Airyfit Daily Sunscreen SPF50+ PA++++','Haruharu SPF','SPF','am','The yellow Airyfit tube contains UV filters, ceramide NP and niacinamide.','Last morning skincare step. Follow the tube for application and reapplication.'],
 ['oil','Beauty of Joseon Ginseng Cleansing Oil','Ginseng oil','Remove makeup','pm','Soybean oil and emulsifiers help lift makeup and sunscreen.','Optional first cleanse. Massage onto dry skin, emulsify with water and rinse.'],
 ['milk','TIRTIR Ceramic Milk Ampoule','Milk ampoule','Face serum','pm','An emollient serum with a blend of ceramides.','After toner and before cream. Shares the serum step so you can choose one.'],
 ['cica','Dr.Jart+ Cicapair Intensive Soothing Repair Cream','Cica cream','Moisturise','both','Moisturising cream with Centella, shea butter, glycerin and niacinamide.','An alternative to your other moisturiser. Keep SPF last in the morning.'],
 ['foam','Dr.Jart+ Cicapair Foaming Cleanser','Cica cleanser','Cleanse','both','A foaming wash with glycerin, Centella and cleansing agents.','Use as your regular wash or after cleansing oil. Choose one regular cleanser.'],
 ['oral','Polished London Professional Teeth Whitening Kit · PAP Pro','Whitening kit','Oral care','shelf','Oral care only. The linked gel is a possible match for the 3 × 5 ml kit.','Kept off the face routine. Check the gel and instructions inside your own kit.']
].map(([id,name,alias,zone,when,aim,use])=>({id,name,alias,zone,when,aim,use,caution:'Formulas can change. The pack is the final reference.',sources:[['Ingredient source',formulaSources[id]]]}))
for(let p of profiles){
 p.when='pm'
}
profiles.push(...shelfSet,{
 id:'erborian25',name:'Erborian CC Red Correct SPF 25',alias:'Red correct',zone:tint,when:'am',
 aim:'Green pigments for visible redness. The SPF 25 reference lists Centella, glycerin and fragrance.',
 use:'Optional morning colour correction after your usual sunscreen. No extra check-in.',
 caution:'Check your pack. The newer SPF 30 version has a different ingredient list.',
 sources:[['SPF 25 reference',formulaSources.erborian25]]
})
for(let p of profiles)p.ingredients=inci[p.id].join(', ')

function typeOfProduct(name,ingredients=''){
 let t=norm(name)
 if(/\b(teeth|dental|toothpaste|mouthwash|whitening kit|toothbrush)\b/.test(t))return {zone:'Oral care',when:'shelf'}
 let zone=classify(name),when=zone===tint||zone==='SPF'||/\bday cream\b/.test(t)?'am':/\bnight|overnight|evening/.test(t)?'pm':['Cleanse','Moisturise'].includes(zone)?'both':'pm'
 if(!zone||/\b(retin[oa]\w*|peel\w*|exfolia\w*|adapalene|tretinoin|benzoyl|salicylic|glycolic|[abp]ha|medicated|prescription|hydroquinone|azelaic)\b/i.test(name+' '+ingredients))when='shelf'
 return {zone:zone||'Other',when}
}
function placement(zone,when){
 let out={am:'',pm:''}
 for(let s of ['am','pm']){
  if(!zone||!(s===when||when==='both'))continue
  out[s]=d.plans[s].find(v=>classify(v)===zone)||zone
 }
 return out
}
function describeLinks(p){
 if(p.links.am===tint)return 'AM · Optional after sunscreen · no extra check-in'
 return [p.links.am&&'AM · '+p.links.am,p.links.pm&&'PM · '+p.links.pm].filter(Boolean).join('   /   ')||'Shelf only'
}
function existingProduct(p){return d.shelf.find(q=>p.id&&q.id===p.id||p.code&&q.code===p.code||norm(p.name)===norm(q.name))}
function addBottle(q,pic=''){
 const prev=existingProduct(q)
 if(prev)return prev
 const p={name:q.name,alias:q.alias||'',category:q.zone,ingredients:q.ingredients||'',links:placement(q.zone,q.when),pic}
 if(q.id)p.id=q.id
 if(q.code)p.code=q.code
 if(d.shelf.some(v=>norm(v.alias)===norm(p.alias)))p.alias=''
 d.shelf.push(p);place(p)
 return p
}
function quickAdd(bottles,pic=''){
 let before=structuredClone(d),added=[],items=[]
 for(let q of bottles){
  if(!existingProduct(q))added.push(q)
  items.push(addBottle(q,bottles.length===1?pic:''))
 }
 if(!save()){
  for(let p of items)if(added.some(q=>q.name===p.name))p.pic=''
  if(!save()){d=before;return popup('Storage full','<p>No changes saved. Free some browser storage and try again.</p>')}
 }
 shelf();draw()
 let multi=items.length>1
 popup(added.length?(multi?'Added '+added.length+' products':'Added to your shelf'):'Already on your shelf',
  '<div id="addedList"></div><div class="actions"><button class=primary id=doneScan>Done</button><button id=moreScan>Scan another</button>'+(added.length?'<button id=undoScan>Undo</button>':'')+'</div>')
 for(let p of items){
  let other=['am','pm'].some(s=>p.links[s]&&d.shelf.some(v=>v!==p&&v.links[s]===p.links[s]))
  let row=document.createElement('div')
  row.className='resultRow'
  row.innerHTML='<small>'+esc(p.category||profile(p)?.zone||'Saved')+'</small><h3>'+esc(p.name)+'</h3><p>'+esc(describeLinks(p))+'</p>'+(other?'<p>Shares a step · choose one when you log.</p>':'')+
    (p.ingredients?'<details><summary>Ingredients & source</summary>'+formulaDetail(p)+'</details>':'<p>No listed ingredients.</p>')+'<button>Change</button>'
  row.querySelector('button').onclick=()=>product(d.shelf.indexOf(p))
  $('addedList').append(row)
 }
 $('doneScan').onclick=()=>$('dialog').close()
 $('moreScan').onclick=()=>{$('dialog').close();camera(scanFront)}
 if(added.length)$('undoScan').onclick=()=>{d=before;save();shelf();draw();$('dialog').close()}
}
function formulaDetail(p){
 const q=profile(p)
 const url=q?formulaSources[q.id]:obfLink(p)
 const original=q&&p.ingredients===q.ingredients
 const source=original?'Saved reference from '+new URL(url).hostname+' · alphabetical, not concentration order':
  p.labelSource==='personal'||q?'Your label or edits · not independently verified':
  url?'Open Beauty Facts · community record':'Your own entry · no external formula checked'
 return '<p><b>'+esc(source)+'</b></p>'+(q?.id==='oral'?'<p>Possible gel match only. Check the gel in your kit.</p>':'')+
  '<p>'+esc(p.ingredients)+'</p><p>Check the pack for changes. Ingredient names alone cannot confirm how well the finished product works.</p>'+
  (url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+(q?'Published reference':'Open Beauty Facts · community entry')+' ↗</a>':'')
}

function strip(s){return norm(s).replaceAll(' ','').replace(/0/g,'o').replace(/1/g,'i')}
// Minimum edit distance to a substring, so broken spaces and one or two missing glyphs are tolerated.
function distance(text,word){
 let best=word.length,v=Array.from({length:word.length+1},(_,i)=>i)
 for(let c of text){
  let last=0
  for(let i=1;i<=word.length;i++){
   const old=v[i]
   v[i]=Math.min(v[i]+1,v[i-1]+1,last+(c===word[i-1]?0:1))
   last=old
  }
  if(v[word.length]===0)return 0
  if(v[word.length]<best)best=v[word.length]
 }
 return best
}
function identify(raw){
 const t=strip(raw.slice(0,3000)),out=[],maybe=[]
 const has=(word,n=0)=>t.includes(word)||n>0&&distance(t,word)<=n
 const test=(id,primary,variant,exclude=false)=>{
  if(exclude||!primary)return
  const p=profiles.find(q=>q.id===id)
  ;(variant?out:maybe).push(p)
 }
 const factors=spfValues(raw)
 const red=has('ccredcorrect',1)
 test('erborian25',red||has('erborian',1)&&has('redcorrect',2),red&&has('erborian',1)&&factors.includes(25),factors.some(n=>n!==25))
 const sam=has('flawless',1)||has('bunting',1),cica=has('cicapair',2)
 if(!sam&&has('awless'))maybe.push(...shelfSet.slice(0,2))
 test('wash',sam,has('cleanser',2)||has('leans',1)&&has('2oom'),has('exfoliat')||has('oilcleanser'))
 test('moist',sam,has('moisturiser',2)||has('oisturise',1),has('light')||has('intense')||has('spf'))
 test('spf',has('airyfit',1)||has('haruharu',1),has('airyfit',1)&&(has('spf5o',1)||has('sunscreen',1))&&has('blackrice',1),has('mineral'))
 test('foam',cica,has('foaming',1)&&(has('cleanser',2)||has('moussant',1)||has('sensitive',1)))
 test('cica',cica,has('repaircream',2)&&(has('intensive',2)||has('soothing',1)||has('cica2')),has('gelcream')||has('gelcreme'))
 test('milk',has('tirtir',1),has('ceramic',1)&&has('ampoule',2))
 test('oil',has('ginseng',1)||has('joseon',1),has('ginseng',1)&&has('cleansingoil',2),has('toner')&&!has('joseon'))
 test('oral',has('whiteningkit',1),has('pap')&&has('london',1)&&has('professional',1))
 test('rice',has('yeoju',1)||has('imfrom')||/\bm from\b/i.test(raw),has('ricetoner',1),has('milkyricetoner'))
 test('zinc',has('niacinamide',2),has('niacinamideio',1)&&!/niacinamide\s*(?!10)\d+\s*%/i.test(raw)&&has('zinc',1)&&has('ordinary',2))
 test('scalp',has('multipeptide',2),has('hairdensity',2)&&has('ordinary',2))
 for(let q of d.shelf)if(!profile(q)&&strip(q.name).length>8&&has(strip(q.name)))out.push(q)
 return {out,maybe}
}

// Optical barcode fallback for a horizontal EAN-13 / UPC-A. Require checksum and two matching scanlines.
function validCode(s){
 return /^(?:\d{8}|\d{12,14})$/.test(s)&&[...s].reverse().reduce((v,c,i)=>v+Number(c)*(i%2?3:1),0)%10===0
}
function decodeBars(bits){
 const left=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011']
 const rev=left.map(x=>[...x].reverse().map(y=>1-y).join(''))
 const parity=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL']
 if(!/^101.{42}01010.{42}101$/.test(bits))return ''
 let a='',b='',pattern=''
 for(let i=0;i<6;i++){
  const x=bits.slice(3+i*7,10+i*7),y=bits.slice(50+i*7,57+i*7)
  let digit=left.indexOf(x)
  if(digit<0){digit=rev.indexOf(x);pattern+='G'}else pattern+='L'
  const other=rev.indexOf([...y].reverse().join(''))
  if(other<0||digit<0)return ''
  a+=digit;b+=other
 }
 let s=parity.indexOf(pattern)+a+b
 return validCode(s)?s:''
}
function barLines(c){
 const ctx=c.getContext('2d',{willReadFrequently:true}),seen=new Map()
 for(let j=2;j<39;j++){
  let x=ctx.getImageData(0,Math.floor(c.height*j/40),c.width,1).data
  let v=[],lo=255,hi=0
  for(let i=0;i<x.length;i+=4){let y=(x[i]+x[i+1]*2+x[i+2])/4;lo=Math.min(lo,y);hi=Math.max(hi,y);v.push(y)}
  if(hi-lo<60)continue
  let r=[],last=false
  for(let i=0;i<v.length;i++){let dark=v[i]<(hi+lo)/2;if(dark!==last){r.push(i);last=dark}}
  for(let a=0;a+59<r.length;a+=2){
   let w=(r[a+59]-r[a])/95
   if(w<1.25||Math.abs((r[a+3]-r[a])/3-w)>w*.55)continue
   let b=''
   for(let i=0;i<59;i++)b+=(i%2?'0':'1').repeat(Math.min(5,Math.round((r[a+i+1]-r[a+i])/w)))
   if(b.length!==95)continue
   let s=decodeBars(b)||decodeBars([...b].reverse().join(''))
   if(s){if(seen.has(s))return s;seen.set(s,true);break}
  }
 }
 return ''
}
async function barcode(canvas){
 if('BarcodeDetector' in window)try{
  const found=await new BarcodeDetector({formats:['ean_13','ean_8','upc_a']}).detect(canvas)
  let s=found.find(x=>validCode(x.rawValue))?.rawValue
  if(s)return s
 }catch{}
 return barLines(canvas)
}
function obfLink(p){return validCode(p.code||'')?'https://world.openbeautyfacts.org/product/'+p.code:''}
// Support a platform reader where the browser exposes it. It may throw even
// when present, e.g. on a phone without the required system service.
async function phoneText(canvas){
 if(typeof window.TextDetector!=='function')return ''
 let timer
 try{
  const found=await Promise.race([
   new window.TextDetector().detect(canvas),
   new Promise(resolve=>{timer=setTimeout(()=>resolve([]),2200)})
  ])
  return found.sort((a,b)=>(a.boundingBox?.y-b.boundingBox?.y)||(a.boundingBox?.x-b.boundingBox?.x))
   .map(line=>line.rawValue?.trim()).filter(Boolean).join('\n')
 }catch{return ''}
 finally{clearTimeout(timer)}
}
function spfValues(s){
 return [...s.matchAll(/s\s*p\s*f[\s.:_-]*([0-9o]{1,3})(?!\d)/gi)].map(m=>Number(m[1].replace(/o/ig,'0')))
}
function sameStrength(raw,name){
 const observed=spfValues(raw),listed=spfValues(name)
 return !listed.length||observed.every(n=>listed.includes(n))
}
// A label can consist entirely of a brand and range. Prefer words that
// survive more than one view and discard instructions, addresses and sizes.
function nameWords(raw){
 const generic=/^(the|and|for|with|www|made|net|how|from|ingredients|apply|directions|water|aqua|glycerin|warning|daily|face|skin|care|normal|sensitive|very|high|protection|gentle|free|fresh|light|fragrance|soap|professional|dermatologically|tested|fl|oz|spf|ml|formula|korean|therapy|soothing|effect|automatic|perfecteur|even|complexion|paris|london|packaging|use|only|eyes|external|contact|keep|away|avoid|contains|your|this|that|after|before)$/
 const votes=new Map()
 for(const pass of raw.split('\f')){
  const seen=new Set()
  for(const line of pass.split('\n')){
   if(/@|:\/\/|www\.|\d{5}|(?:^|\s)(?:directions|ingredients|warning|caution|address|email|telephone|avoid|keep out)\b/i.test(line)||line.length>100)continue
   const words=norm(line.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).split(' ')
   for(let w of words){
    if(generic.test(w)||!/^([a-z]{3,23}|cc|bb)$/.test(w))continue
    if(w!=='cc'&&w!=='bb'&&(!/[aeiouy]/.test(w)||/(.)\1\1/.test(w)))continue
    if(!votes.has(w))votes.set(w,0)
    if(!seen.has(w))votes.set(w,votes.get(w)+1)
    seen.add(w)
   }
  }
 }
 const pool=[...votes.keys()]
 const repeated=pool.filter(w=>votes.get(w)>1)
 return repeated.length>=2?repeated:pool
}
function wordsForSearch(raw){
 const pool=nameWords(raw)
 const feature=pool.find(w=>/^(cleanser|cleansing|serum|moisturiser|moisturizer|lotion|toner|cream|sunscreen|wash|ampoule|balm|essence|fluid|shampoo|gel|oil)$/.test(w))
 const rest=pool.filter(w=>w!==feature)
 if(feature&&rest.length)return [...rest.slice(0,2),feature].join(' ')
 if(rest.length<2||rest.length>10||!rest.some(w=>w.length>=4))return ''
 return rest.slice(0,4).join(' ')
}
function communityRecord(v){
 let name=(v.product_name_en||v.product_name||'').trim()
 if(!name||!validCode(String(v.code)))return null
 const brand=String(v.brands||'').split(',')[0].trim()
 if(brand&&!norm(name).includes(norm(brand)))name=brand+' '+name
 const ingredients=String(v.ingredients_text_en||v.ingredients_text||'').slice(0,7000)
 const {zone,when}=typeOfProduct(name,ingredients)
 return {name:name.slice(0,120),code:String(v.code),ingredients,zone,when,alias:'',quantity:String(v.quantity||'').slice(0,45)}
}
async function lookup(code,query){
 const base='https://world.openbeautyfacts.org',fields='code,brands,product_name,product_name_en,quantity,ingredients_text,ingredients_text_en'
 const url=code?base+'/api/v3/product/'+code+'.json?fields='+fields:base+'/cgi/search.pl?search_simple=1&action=process&json=1&page_size=8&fields='+fields+'&search_terms='+encodeURIComponent(query)
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8500)
 try{
  const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!r.ok)throw Error('lookup')
  const v=await r.json(),list=code?(v.product?[{...v.product,code}]:[]):v.products||[]
  return list.map(communityRecord).filter(Boolean).filter(p=>code||query.split(' ').filter(w=>norm(p.name).split(' ').includes(w)).length>=Math.min(2,query.split(' ').length)).sort((a,b)=>Number(!!b.ingredients)-Number(!!a.ingredients))
 }finally{clearTimeout(timer)}
}
// Re-read the same picture at a smaller scale and through a centre crop to reduce background noise.
function labelPass(c,mid=false){
 const a=document.createElement('canvas'),sw=Math.floor(c.width*(mid?.76:1)),sh=Math.floor(c.height*(mid?.6:1))
 const r=Math.min(1.5,(mid?920:840)/sw,(mid?950:1120)/sh)
 a.width=Math.round(sw*r);a.height=Math.round(sh*r)
 const ctx=a.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingQuality='high'
 ctx.drawImage(c,(c.width-sw)/2,(c.height-sh)/2,sw,sh,0,0,a.width,a.height)
 let im=ctx.getImageData(0,0,a.width,a.height),v=im.data,bins=new Uint32Array(256)
 for(let i=0;i<v.length;i+=4){v[i]=.2126*v[i]+.7152*v[i+1]+.0722*v[i+2];bins[v[i]]++}
 let lo=0,hi=255,n=v.length/4,low=n*(mid?.03:.02),high=n*(mid?.06:.05)
 while(lo<250&&low>bins[lo])low-=bins[lo++]
 while(hi>lo+1&&high>bins[hi])high-=bins[hi--]
 for(let i=0;i<v.length;i+=4)v[i]=v[i+1]=v[i+2]=(v[i]-lo)*255/(hi-lo)
 ctx.putImageData(im,0,0);return a
}
// Clipboard content is only read after a deliberate tap. The user sees and
// can change the label before any search. Photos never go into a request.
async function pasteLabel(pic=''){
 popup('Paste label','<p>In Samsung Gallery, open the photo and tap the yellow T. Copy the brand, product name and strength. You can also use text copied from another app.</p><label>Product name and strength<textarea id=labelText rows=3 maxlength=320 placeholder="Paste here"></textarea></label><p class=privacy id=labelHelp role=status></p><button id=findName class=primary>Find product</button>')
 const box=$('labelText'),help=$('labelHelp')
 help.textContent=$('online').checked?'Check the text first. For unknown products, only selected name words go to Open Beauty Facts.':'Online lookup is off. Checking your shelf and the built-in guide only.'
 $('findName').onclick=()=>{
  const raw=box.value.trim()
  if(!raw)return box.focus()
  if(/@|:\/\/|www\.|\d{6}/.test(raw)){
   help.textContent='Keep only the product name and strength. Remove links, email addresses or long numbers.'
   return
  }
  findLabelName(raw,pic)
 }
 try{
  const value=await navigator.clipboard.readText()
  if(box===$('labelText')&&!box.value&&value.length<=320&&!/@|:\/\/|\d{6}/.test(value))box.value=value.trim()
 }catch{}
 if(box===$('labelText')&&!box.value)box.focus()
}
function findLabelName(raw,pic){
 popup('Finding your product','<p id=progress role=status>Checking the name…</p>')
 return resolveFront(raw,'',pic,$('progress'),'',true)
}
function pickMatches(list,pic,message,canRetry=true,proposal='',raw=''){
 popup(list.length?'Which bottle?':'Check the name','<p id=pickMessage></p><div id=suggestions></div><div id=refine></div><div class=actions><button class=primary id=copyName>Paste label</button><button id=retryScan>Scan again</button><button id=pickFile>Choose photo</button><button id=browseSet>Browse shelf guide</button><button id=manualScan>Add by hand</button></div>')
 $('pickMessage').textContent=message
 for(let p of list){
  let b=document.createElement('button')
  b.innerHTML='<strong>'+esc(p.name)+'</strong><span>'+esc([p.quantity,p.zone,p.ingredients?'Ingredients available':'No ingredients listed',p.code?'Open Beauty Facts':''].filter(Boolean).join(' · '))+'</span>'
  b.onclick=()=>quickAdd([p],pic)
  $('suggestions').append(b)
 }
 if(proposal){
  let b=document.createElement('button')
  b.innerHTML='<strong>Use this name</strong><span>'+esc(proposal)+' · Review before saving</span>'
  b.onclick=()=>product(-1,{pic,name:proposal,category:typeOfProduct(proposal).zone})
  $('suggestions').append(b)
 }
 // Keep the original words available so a failed lookup needn't mean typing.
 const words=nameWords(raw).slice(0,16)
 if(words.length>=2){
  $('refine').innerHTML='<details><summary>Pick words from the label</summary><p>Tap the brand and name in order. Include the strength if shown.</p><div id=wordChoices class=actions></div><p id=chosen role=status></p><button disabled id=tryWords>Find product</button></details>'
  const picked=[]
  const choice=$('wordChoices'),go=$('tryWords'),chosen=$('chosen')
  for(const w of [...words,...new Set(spfValues(raw).map(n=>'SPF '+n))]){
   const b=document.createElement('button')
   b.textContent=w;b.setAttribute('aria-pressed',false)
   b.onclick=()=>{
    if(picked.includes(w))picked.splice(picked.indexOf(w),1)
    else picked.push(w)
    b.setAttribute('aria-pressed',picked.includes(w))
    chosen.textContent=picked.join(' ')
    go.disabled=!picked.length
   }
   choice.append(b)
  }
  go.onclick=()=>findLabelName(picked.join(' '),pic)
 }
 $('copyName').onclick=()=>pasteLabel(pic)
 $('retryScan').onclick=()=>camera(scanFront)
 $('pickFile').onclick=()=>pickPhoto(scanFront)
 $('browseSet').hidden=!canRetry
 $('browseSet').onclick=()=>pickMatches(profiles,pic,'Tap a product to add it.',false)
 $('manualScan').onclick=()=>product(-1,{pic})
}
async function scanFront(f){
 popup('Finding your product','<img id=display alt="Bottle photo"><p id=progress role=status>Checking the label on your device…</p>')
 const status=$('progress'),active=()=>status===$('progress')&&$('dialog').open
 let raw='',pic='',code='',error='',c
 try{
  c=await imageData(f,2200)
  pic=(await imageData(f,220)).toDataURL('image/jpeg',.72)
  if(!active())return
  $('display').src=pic
  code=await barcode(c)
  if(!active())return
  if(code){
   const saved=d.shelf.find(p=>p.code===code)
   if(saved)return quickAdd([saved])
  }else raw=await recognise(c,true,active)
 }catch{error='I couldn’t read this image. Try a closer photo or paste the name from your gallery.'}
 if(!active())return
 return resolveFront(raw,code,pic,status,error)
}
async function resolveFront(raw,code,pic,status,error='',pasted=false){
 const active=()=>status===$('progress')&&$('dialog').open
 const {out,maybe}=identify(raw)
 if(out.length===1)return quickAdd(out,pic)
 if(out.length>1)return pickMatches(out,'','Several matches. Tap the bottle you want to add.')
 const query=code?'':pasted?nameWords(raw).slice(0,6).join(' '):wordsForSearch(raw)
 if((code||query)&&$('online').checked){
  status.textContent='Looking up '+(code||query)+' in Open Beauty Facts…'
  try{
   let rows=(await lookup(code,query)).filter(p=>code||sameStrength(raw,p.name))
   if(!active())return
   if(rows.length===1){
    const p=rows[0],matched=identify(p.name).out
    if(code&&matched.length===1)return quickAdd([{...matched[0],code}],pic)
    // A name-only result must be present verbatim, including the brand.
    const exact=p.name.length>=12&&norm(raw).includes(norm(p.name))&&norm(p.name).split(' ').length>=3
    if(p.ingredients&&(code||exact&&sameStrength(p.name,raw)))return quickAdd(rows,pic)
   }
   if(rows.length)return pickMatches([...maybe,...rows],pic,'Tap the matching product. Community formulas can vary by country.',true,'',raw)
   error='No exact listing found.'
  }catch{error='The online catalogue couldn’t be reached.'}
 }
 if(!active())return
 if(code&&!$('online').checked)error='Online lookup is off. Scan the front instead.'
 const guess=pasted?raw.replace(/\s+/g,' ').slice(0,120):query&&nameWords(raw).length<=6?nameWords(raw).join(' '):''
 const proposal=guess&&!pasted&&spfValues(raw).length?guess+' SPF '+spfValues(raw)[0]:guess
 const tip=maybe.length?'Check the name and strength. Tap to add only if both match.':
  (error||'No clear match.')+' Try a closer front photo or paste the name from your gallery. A barcode is optional.'
 pickMatches(maybe,pic,tip,true,proposal,raw)
}
