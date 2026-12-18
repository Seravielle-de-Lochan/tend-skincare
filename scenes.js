// Each illustration has a permanent foundation, then six independently revealed layers.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const path=(shape,fill='none',stroke='none',width=2)=>`<path d="${shape}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const disk=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const group=(tf,svg)=>`<g transform="${tf}">${svg}</g>`
const dark='var(--deep)',mid='var(--hill)',warm='#ffb578',paper='#fff1cd',shine='#fff7bc',red='#cc6550'
const line=(shape,c=dark,w=3)=>path(shape,'none',c,w)
const windowAt=(x,y,w=16,h=26)=>box(x-3,y-3,w+6,h+6,dark,3)+box(x,y,w,h,shine,2)+box(x+w/2-1,y,2,h,dark)+box(x,y+h*.5,w,2,dark)
const glow=(x,y)=>disk(x,y,85,'url(#halo)')
const blooms=(x,y)=>repeat(38,i=>{
 const a=i*7.1,s=(i*4%15)+1,u=x+Math.sin(a)*s*3,v=y+Math.cos(a)*s
 return disk(u,v,7+i%7,i%3?mid:dark)+(i%2?disk(u,v,4,i%3?paper:warm):'')
})
const projects=[
 {id:'house',name:'The glasshouse',steps:['glaze the west wing','fit the eastern panes','mend the arched doorway','crown the roof','plant the flower borders','light the lanterns'],layers:[
  box(141,254,318,13,dark,3)+box(149,250,302,7,paper)+path('M154 250V190L210 142H390L446 190V250Z',mid,dark,5)+path('M225 254V159L300 91L375 159V254Z',mid,dark,5)+line('M225 159H375M300 91V252M154 190H445',dark,4),
  path('M154 248V190L210 142H225V248Z','#cee3ce',dark,4)+line('M181 248V190L220 142M205 248V190L225 155M154 190H225M155 220H225')+path('M159 209l37-57 15-6-52 83Z','#ffffff66'),
  path('M375 248V142H390L446 190V248Z','#f3e2be',dark,4)+line('M395 248V190L375 155M420 248V190L380 142M375 190H446M375 220H446'),
  path('M225 250V159L300 91L375 159V250Z','#c5e3d7',dark,5)+line('M225 159H375M300 91V158M251 250V159L300 91L349 159V250M225 190H375M225 222H375')+path('M265 251V198A35 35 0 0 1 335 198V251Z',paper,dark,6)+line('M300 164V251M265 199H335M265 223H335')+disk(290,213,3,dark)+disk(310,213,3,dark),
  line('M219 160L300 86L381 160M149 189L209 137H242M358 137H391L451 189',dark,8)+disk(300,83,7,warm)+line('M300 81V59')+disk(300,59,4,dark)+disk(300,132,16,dark)+disk(300,132,12,paper)+line('M291 132H309M300 124V140',red,2),
  blooms(197,248)+blooms(402,248)+box(271,252,58,6,red),
  repeat(9,i=>{const x=164+i*34,y=176+14*Math.sin(Math.PI*i/4);return disk(x,y,27,'url(#halo)')+disk(x,y,5,shine)})+line('M164 176Q232 205 300 176T436 176',dark,1.4)+glow(300,208)
 ]},
 {id:'beacon',name:'The lighthouse',steps:['repaint the tower','repair the gallery','rebuild the lantern room','raise the copper cap','restore the keeper’s cottage','switch on the beacon'],layers:[
  path('M250 264L270 114H330L352 264Z',paper,dark,4)+path('M320 115L334 262H350L330 115Z','#5f35532e')+box(242,254,118,11,dark)+box(284,217,29,37,dark,9),
  path('M266 148L334 136L340 172L261 187ZM254 224L346 205L349 231L251 250Z',red)+windowAt(293,182,13,21),
  box(254,111,92,10,dark,3)+line('M256 110V93H344V110')+repeat(9,i=>box(258+i*10,95,2,16,dark)),
  box(270,68,60,42,dark,2)+box(275,74,50,33,paper)+line('M289 74V109M311 74V109'),
  path('M260 69L300 39L340 69Z',red,dark,4)+line('M300 39V25')+disk(300,25,4,warm),
  box(348,208,79,52,paper)+path('M337 210L386 170L439 210Z',red,dark,4)+windowAt(361,221)+windowAt(395,221)+blooms(200,249),
  path('M300 87L600 21V134Z','#fff9ba88')+glow(300,88)+disk(300,88,12,shine)
 ]},
 {id:'mill',name:'The windmill',steps:['restore the brickwork','open the windows','retile the roof','fit the crossbeam','stretch the canvas sails','plant a meadow'],layers:[
  path('M215 263L250 121H350L385 263Z',paper,dark,4)+path('M312 123L342 263H385L350 121Z','#864d3a33')+box(208,252,184,10,dark)+box(279,206,42,54,dark,18),
  repeat(9,i=>box(250+(i*33%102),150+i*10,16,5,'#b4654e88',2))+box(287,215,26,44,red,12),
  windowAt(254,177,15,23)+windowAt(332,177,15,23)+windowAt(292,146,16,23),
  path('M229 122Q245 66 300 49Q353 66 371 122Z',red,dark,5)+line('M245 114H355M258 89H342',warm),
  group('translate(300 117) rotate(31)',line('M-117 0H117M0-117V117',dark,9))+disk(300,117,14,dark),
  group('translate(300 117) rotate(31)',repeat(4,i=>group('rotate('+i*90+')',path('M0-118H31L20-33H0Z',paper,dark,3)+line('M0-93H27M0-70H24M0-48H21',red,2))))+disk(300,117,13,red)+disk(300,117,6,warm),
  blooms(208,255)+blooms(391,255)+repeat(24,i=>disk(156+(i*53)%290,266+i%7,3,i%3?shine:red))
 ]},
 {id:'stars',name:'The observatory',steps:['mend the masonry','restore the reading room','rebuild the dome','polish the copper ribs','install the telescope','chart the stars'],layers:[
  box(202,172,196,91,paper,4)+box(193,157,214,20,dark,5)+box(194,250,212,15,dark)+path('M329 177H398V250H356Z','#81563a33')+box(282,211,36,46,dark,12),
  repeat(6,i=>box(215+i*31,180,7,68,'#be8565'))+box(200,188,200,6,dark),
  windowAt(232,203,28,31)+windowAt(340,203,28,31)+windowAt(288,210,24,38),
  path('M202 158A98 98 0 0 1 398 158Z',mid,dark,5)+path('M208 153Q222 71 302 64Q254 97 258 153Z','#ffffff44'),
  line('M202 152H398M246 153Q250 68 300 61Q350 68 354 153M300 61V152',warm,5)+box(281,53,38,12,dark,4),
  group('rotate(-33 333 113)',box(311,95,117,35,dark,4)+box(319,100,105,23,'#b77956')+box(413,88,18,50,dark,4)+box(430,93,7,40,warm))+disk(323,118,16,dark)+disk(323,118,8,warm),
  line('M46 87L104 105L143 54L179 86L243 26',shine,1.8)+[[46,87],[104,105],[143,54],[179,86],[243,26]].map(([x,y])=>glow(x,y)+disk(x,y,5,shine)).join('')+glow(446,40)
 ]},
 {id:'sail',name:'The sailboat',steps:['seal the hull','raise the mast','sew the mainsail','rig the foresail','paint the cabin','hoist the pennant'],layers:[
  path('M160 243L440 235L399 281H200Z',dark)+line('M160 242L440 234',warm,8),
  path('M180 250L421 242L400 268H196Z',red)+repeat(6,i=>disk(224+i*29,257-i,5,shine)),
  line('M303 239V45M303 211L175 211',dark,7)+line('M162 242L303 51L439 235',dark,2),
  path('M296 63Q216 145 183 204H296Z',paper,dark,3)+path('M296 111L209 195H242Z','#ffc478')+line('M291 72V196H199',red,2),
  path('M311 63Q395 150 423 218L312 204Z',warm,dark,3)+path('M311 63L350 204L311 196Z',paper),
  box(241,211,121,27,dark,5)+repeat(5,i=>windowAt(250+i*22,216,13,13)),
  path('M304 46Q330 29 371 51L304 71Z',red)+disk(303,45,5,shine)+glow(303,45)+repeat(18,i=>line('M'+(150+(i*67)%295)+' '+(284+i%5*6)+'h18',shine,2))
 ]}
]
const progressFor=p=>Object.values(d.awards).filter(id=>id===p.id).length
function scene(p,n,play=false,thumb=false){
 const id=(thumb?'thumb':'scene')+p.id
 const tree=(x,y,k,c)=>group('translate('+x+' '+y+') scale('+k+')',path('M0 0V-30H-34L-13-69H-26L-11-99H-20L0-150L20-99H11L26-69H13L34-30H3V0Z',c))
 const water=p.id==='sail'||p.id==='beacon'
 const sky=`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset=".68" stop-color="var(--horizon)"/></linearGradient>
 <radialGradient id="${id}Halo"><stop stop-color="#ffefa1" stop-opacity=".8"/><stop offset="1" stop-color="#ffe391" stop-opacity="0"/></radialGradient></defs>`+
 box(0,0,600,360,'url(#'+id+')')+glow(456,98)+disk(456,98,41,'#fff4ce')+
 repeat(17,i=>disk((i*73)%600,16+(i*71)%89,1+i%2,'#fff9dfb0'))+
 path('M0 154Q72 100 182 164T391 157Q474 112 600 146V360H0Z','var(--mist)')+
 path('M0 133Q108 181 219 193T419 185Q535 166 600 110V360H0Z',mid)+
 repeat(45,i=>tree(i*14,222,0.18+(i*17%10)/57,mid))+
 repeat(5,i=>group('translate('+(75+i*27)+' '+(85+Math.sin(i*2)*15)+') scale('+(i%2?.65:1)+')',line('M-9-3Q-2-3 0 3Q2-4 10-5',dark,1.9)))+
 box(0,219,600,141,'var(--water)')+
 repeat(63,i=>line('M'+(i*193%600)+' '+(220+i*31%138)+'h'+(12+i%32),'#fff0c582',1.6))+
 repeat(28,i=>line('M'+(445+Math.sin(i*5)*(8+i))+' '+(221+i*4)+'h'+(12+i%17),shine,2))+
 (p.id==='sail'?'':path('M40 301Q157 213 320 243Q467 232 557 303Z',dark)+path('M71 287Q188 214 349 245Q464 238 531 286Z',mid))+
 (water?'':repeat(12,i=>tree(i<6?8+i*26:462+(i-6)*29,276,1.2-(i%6)*.135,dark)))
 const built=p.layers.map((layer,i)=>'<g class="'+(n===i&&play?'arrive':i>n?'future':'')+'">'+layer+'</g>').join('')
 const foreground=path('M0 261Q122 279 212 360H0ZM600 260Q447 299 409 360H600Z',dark)+
 repeat(2,i=>group(i?'translate(600 0) scale(-1 1)':'',repeat(26,j=>{
  const x=j*53%167,y=294+x*.32-(j*17%48)
  return line('M'+x+' '+y+'q12 29 7 91',mid,2)+group('translate('+x+' '+y+') rotate('+(j%3*25-20)+')',path('M0 0Q-18-2-16-20Q1-16 0 0Q0-24 15-26Q18-6 0 0',j%3?mid:'var(--mist)'))+(j%2?disk(x,y-3,3+j%5,j%3?warm:paper):'')
 })))
 const sparks=(play||n>=6)&&!thumb?repeat(28,i=>group('translate('+(78+i*67%440)+' '+(50+i*71%243)+')','<g class="spark '+(n<6?'brief':'')+'" style="animation-delay:'+i*.06+'s">'+path('M0-9L2-2L8 0L2 2L0 9L-2 2L-8 0L-2-2Z',shine)+'</g>')):''
 return ('<svg viewBox="0 0 600 360" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+sky+built+foreground+sparks+'</svg>').replaceAll('url(#halo)','url(#'+id+'Halo)')
}
function garden(play=false){
 const p=projects.find(p=>p.id===d.project),n=progressFor(p)
 $('art').innerHTML=scene(p,n,play)
 $('label').textContent=n>=6?'Restored  ✦':'Repair '+n+' / 6'
 $('reward').textContent=p.name
 $('parts').innerHTML=repeat(6,i=>'<i class="'+(i<n?'filled':'')+'"></i>')
 $('replay').hidden=!n
 $('replay').textContent=n>6?'↻ Replay sparkle':'↻ Replay repair'
 $('lore').textContent=n>=6?'Fully restored. Choose another project or keep adding starlight. '+(n>6?'✦ '+(n-6):''):'Finish a routine to '+p.steps[n]+'.'
 if(play&&matchMedia('(max-width:800px)').matches)$('scene').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function chooseProject(){
 popup('Choose a project','<p>One repair per morning and evening, including low-energy days. Switch whenever you like. Your progress stays with each project.</p><div class="gallery">'+projects.map(p=>{
  const n=progressFor(p)
  return '<button data-build="'+p.id+'" aria-pressed="'+(p.id===d.project)+'">'+scene(p,6,false,true)+'<strong>'+p.name+'</strong><span>'+(p.id===d.project?'✓ Current · ':'')+(n>=6?'Restored':n+' of 6')+'</span></button>'
 }).join('')+'</div>')
 $('body').querySelectorAll('[data-build]').forEach(el=>el.onclick=()=>{d.project=el.dataset.build;save();garden();$('dialog').close()})
}
