/* The descent. Draw the little floating shelves at native pixel scale
   and use ordinary focusable buttons for every stop on the map. */
(function(D){
'use strict'
const {icon,roomFor}=D
const rowsY=[91,219,350,530,661,792,974,1106],height=1190
const pct=y=>y/height*100+'%'
const biomes=['grove','vault','forge']
const colors=['#74e794','#d49afa','#ff9961']
function shelf(c,n,mark){
 const ctx=c.getContext('2d'),rand=D.rng(4118+n.id*41431),realm=D.realm(n.d)
 ctx.imageSmoothingEnabled=false
 const tones=[['#143231','#26665a','#46ac72','#99e377','#fff4a0'],['#282448','#55407e','#8f67d3','#d6a4ff','#fdf3ff'],['#432237','#873844','#dd6342','#ffab50','#fff5a6']][realm]
 const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const integer=k=>Math.floor(k*rand())
 // Split columns of basalt with moss, chipped edges and dangling roots.
 for(let x=6;x<58;x+=2){
   const depth=Math.round(2+10*(1-Math.abs(x-32)/26)+integer(4))
   box(x,28,2,depth+2,'#060e21')
   box(x,28,2,depth,tones[0])
   box(x,29,1,integer(depth),tones[1])
   if(integer(6)===0)box(x,28,1,depth+integer(5),tones[1])
   if(integer(4)===0)box(x,31,1,integer(5),tones[2])
 }
 box(4,26,56,4,'#081222');box(5,25,54,3,tones[2]);box(6,25,52,1,tones[3])
 for(let i=0;i<65;i++){
   const x=6+integer(52)
   box(x,24+integer(6),1+integer(3),1,tones[integer(4)])
   if(i%3===0)box(x,24,1,1+integer(4),tones[3])
 }
 for(const s of [-1,1]){
   const x=32+s*19,h=7+integer(8)
   if(!realm){
     box(x,24-h,2,h,'#351e2a')
     for(let k=0;k<4;k++){
       const r=2+k,y=22-h+3*k
       box(x-r,y,r*2+2,3,tones[0]);box(x-r+1,y-2,r*2,3,tones[1]);box(x-r+2,y-2,r,1,tones[2])
     }
   }else{
     for(let j=0;j<3;j++){
       const peak=h-integer(6),u=x+4*(j-1)
       box(u-1,25-peak,4,peak,tones[1]);box(u,24-peak,2,peak,tones[2])
       box(u,23-peak,1,peak-4,tones[3]);box(u,23-peak,1,2,tones[4])
     }
   }
 }
 // Carved pillars and a copper arch. Orange roofs mark workshops.
 const roof=n.kind==='workshop',trial=n.kind==='trial'
 const trim=roof?'#ffb757':trial?'#f9a1ff':tones[3]
 box(19,10,26,16,'#060e21');box(22,6,20,7,'#0a1325')
 for(const s of [-1,1]){
   const x=s<0?18:41
   box(x,8,5,17,'#152238');box(x+1,8,3,16,'#546578');box(x+1,10,1,14,'#899e9e')
   for(const h of [9,21,24]){
     box(x-1,h,7,2,'#372538');box(x,h,5,1,trim)
   }
 }
 for(let h=0;h<5;h++){
   box(15+h*3,8-h*2,34-h*6,3,'#0b1223')
   box(16+h*3,8-h*2,32-h*6,2,roof?'#a54b3a':trial?'#6c3481':tones[1])
   box(17+h*3,8-h*2,30-h*6,1,trim)
 }
 for(let i=0;i<3;i++){
   box(23-i*2,24+2*i,18+4*i,2,'#2f3449')
   box(23-i*2,24+2*i,18+4*i,1,'#8494ae')
 }
 const badge=D.sheet[mark]||D.sheet.crystal
 ctx.drawImage(badge,25,9,14,14)
 box(30,3,4,2,'#fff4b9')
}
const yOf=n=>rowsY[n.d]+n.y*7
function road(a,b,state){
 const x=a.x*6,u=b.x*6,y=yOf(a),v=yOf(b),m=(y+v)/2
 return '<path class="'+state+'" data-start="'+a.id+'" data-end="'+b.id+'" d="M'+x+' '+y+' C'+x+' '+(m+24)+' '+u+' '+(m-24)+' '+u+' '+v+'"/>'
}
function scenery(){
 return '<div class="atlasSky">'+biomes.map((b,i)=>'<div class="mapRegion '+b+'" style="top:'+pct([0,370,815][i])+';height:'+pct([520,550,410][i])+'"></div>').join('')+'</div>'+
   D.realms.map((title,i)=>'<div class="mapRegionName" style="top:'+pct([24,440,884][i])+';--region:'+colors[i]+'"><i></i>'+title+'<i></i></div>').join('')
}
// Modes share a single map. Only travel and change can commit a new
// room. Previewing a node never mutates the run or a saved puzzle.
function atlas(run,mode,onTravel,onReturn,onChange,motion){
 const {nodes,byId}=D.expedition(run.seed)
 const travel=mode==='travel'||mode==='change',change=mode==='change'
 const here=byId.get(run.id),from=change?byId.get(run.path[run.depth-1]):here
 const past=n=>run.path[n.d]===n.id&&(n.d<run.depth||run.phase==='reward'||run.phase==='route'||run.phase==='end')
 const options=from.next.filter(id=>!change||id!==run.id)
 const available=n=>options.includes(n.id)&&(travel||mode==='scout')
 const selection=travel||mode==='scout'?options.find(id=>id<15)??options[0]:run.id
 const info=new Map(nodes.map(n=>[n.id,roomFor(n,run.inventory)]))
 const stage=n=>past(n)?'passed':n===here?'here':available(n)?'ready':'later'
 const paths=[],gold=[]
 for(const n of nodes){
   const next=n.next.slice()
   // Runs begun before the branching map can have crossings that would
   // no longer be offered. Draw those steps as traveled, not as shortcuts.
   const old=run.path[n.d+1]
   if(run.path[n.d]===n.id&&byId.has(old)&&!next.includes(old))next.push(old)
   for(const id of next){
     const k=byId.get(id)
     if(run.path[n.d]===n.id&&old===id)gold.push(road(n,k,'traveled'))
     else if(n===from&&options.includes(id))gold.push(road(n,k,travel?'openRoad':'nextRoad'))
     else paths.push(road(n,k,'road'))
   }
 }
 const places=nodes.map(n=>{
   const {title,type}=info.get(n.id)
   const tag=past(n)?'Cleared':n===here?'Current':available(n)?'Open':'Preview'
   const badge=past(n)?'check':n===here?'hour':n.spring?'heart':n.kind==='trial'?'trial':n.kind==='workshop'?'gear':null
   return '<button class="stop '+stage(n)+' '+n.kind+'" style="left:'+n.x+'%;top:'+pct(yOf(n))+';--region:'+colors[D.realm(n.d)]+'" id="path'+n.id+'" data-place="'+n.id+'" aria-label="'+(n.d+1)+'. '+title+'. '+type+'. '+tag+'">'+
     '<span class="island"><canvas class="pixel" width="64" height="47" aria-hidden="true"></canvas>'+(badge?'<i>'+icon(badge,14)+'</i>':'')+'</span>'+
     '<span class="stopName">'+title+'</span></button>'
 }).join('')
 const map='<div class="mapViewport" aria-label="Campaign paths"><div class="mapBoard">'+scenery()+
   '<svg class="trails" aria-hidden="true" viewBox="0 0 600 '+height+'" preserveAspectRatio="none">'+paths.join('')+gold.join('')+'</svg>'+places+'</div></div>'
 const action=mode==='scout'?'Back to draft':mode==='history'?'Back to results':mode==='begin'?'Begin descent':'Resume chamber'
 const secondary=change?'Keep building':mode==='begin'||mode==='travel'?'Main menu':onChange?'Change route':''
 const body='<div class="atlas'+(motion?' moving':'')+'">'+map+
   '<section class="itinerary"><div class="journeyStats">'+icon('heart',18)+run.hp+icon('star',18)+(run.shards||0)+'<button id="pack">'+icon('crystal',18)+'Pack</button></div>'+
   '<div id="placeInfo" aria-live="polite"></div><div class="journeyActions">'+
   (secondary?'<button class="action" id="act0">'+secondary+'</button>':'')+
   '<button class="action gold" id="enterRoom"></button></div></section></div>'
 function bind(){
   const $=id=>document.getElementById(id)
   const board=document.querySelector('.mapBoard'),view=board.parentElement
   const stops=board.querySelectorAll('.stop')
   let selected
   const center=n=>{
     const y=yOf(n)*board.clientHeight/height
     view.scrollTop=Math.max(0,y-view.clientHeight*(view.clientHeight>390?.40:.46))
   }
   const pan=n=>{
     const top=yOf(n)*board.clientHeight/height-view.scrollTop
     if(top<42||top>view.clientHeight-53)center(n)
   }
   function preview(id,move=false){
     selected=id
     const n=byId.get(id),{title,type,l,unknown}=info.get(id)
     if(move)pan(n)
     const exit=n.next.map(k=>info.get(k).title)
     for(const el of stops){
       const k=Number(el.dataset.place)
       el.setAttribute('aria-pressed',k===id)
       el.classList.toggle('ahead',n.next.includes(k))
     }
     for(const el of board.querySelectorAll('path')){
       el.classList.toggle('outgoing',+el.dataset.start===id)
       el.classList.toggle('incoming',+el.dataset.end===id&&+el.dataset.start===from.id)
     }
     const reachable=travel&&available(n)
     const label=past(n)?'Cleared':n===here?'You are here':reachable?'Open route':n.d<=run.depth?'Other path':'Scout ahead'
     const regular=l.goals.length+(l.goals.length===1?' altar':' altars')+' · '+l.stock[D.STONE]+' stone'+(l.traps.length?' · Thorns':'')+(l.portals.length?' · Portal':'')
     const details=l.machine?'Par '+l.par+' · '+l.theme:l.kit?D.themes[id-15]:regular
     const prize=l.machine?'1 shard · 2 at par':l.kit?'Loaned kit · 1 shard':n.spring?'Clear for +1 heart · Max 5':!n.d?'Carry water from the spring':n.d===7?'Complete the descent':'Side task · 1 shard'
     const note=change?'Changing paths discards the unfinished machine.':mode==='travel'?'Gold paths are open. Blue shows where your choice leads.':mode==='scout'?'Scout a path before you choose your reward.':mode==='begin'?'Start at the spring. Tap any stop to scout ahead.':'Select any stop to see where it leads.'
     $('placeInfo').innerHTML='<button id="viewRoom" class="placeHead '+biomes[D.realm(n.d)]+'"><small>0'+(n.d+1)+' / 08 · '+label+'</small><b>'+title+'</b><span>Preview '+icon('next',13)+'</span></button>'+
       '<div class="placeDetails"><div class="stopType">'+type+l.goals.map(g=>icon(unknown&&g.reagent?'crystal':g.t,20)).join('')+'</div>'+
       '<p>'+details+'</p><div class="placeReward">'+icon(n.spring?'heart':l.kit?'star':n.d?'crystal':D.WATER,16)+prize+'</div></div>'+
       '<div class="connections"><small>'+(exit.length?'Paths onward':'End of the trail')+'</small>'+
       n.next.map(k=>'<button data-look="'+k+'">'+icon(info.get(k).mark,16)+info.get(k).title+icon('next',13)+'</button>').join('')+'</div>'+
       '<p class="routeNote">'+note+'</p>'
     $('placeInfo').scrollTop=0
     const peek=$('viewRoom')
     const terrain=()=>{
       const canvas=D.miniature(l,run,n.d)
       peek.prepend(canvas)
       return canvas
     }
     if(!unknown&&matchMedia('(min-width:921px) and (min-height:760px)').matches)terrain()
     peek.onclick=()=>{
       const area=$('placeInfo')
       const snap=unknown?null:peek.querySelector('canvas')||terrain()
       area.innerHTML='<div class="survey"><h3>'+title+'</h3><div class="goals">'+l.goals.map(g=>{
         const flexible=unknown&&g.reagent
         return '<div>'+icon(flexible?'crystal':g.t,19)+(flexible?'Changes with your draft':l.machine?g.label+' · '+g.max+' / s':g.label)+'</div>'
       }).join('')+'</div>'+(unknown?'<p>Draft an element to reveal the basin.</p>':'')+'</div>'
       if(snap)area.querySelector('.survey').prepend(snap)
       $('enterRoom').textContent='Back to map'
       $('enterRoom').onclick=()=>preview(selected)
     }
     for(const el of $('placeInfo').querySelectorAll('[data-look]'))el.onclick=()=>preview(+el.dataset.look,true)
     const button=$('enterRoom')
     button.textContent=travel?(reachable?change?'Switch route':'Enter chamber':'Return to fork'):mode==='begin'&&n!==here?'Start at spring':action
     button.onclick=travel?(reachable?()=>onTravel(id):()=>{center(byId.get(selection));preview(selection)}):onReturn
   }
   // Paint every stop before the first scroll, without a separate PNG decode.
   for(const el of stops){
     const id=+el.dataset.place
     shelf(el.querySelector('canvas'),byId.get(id),info.get(id).mark)
     el.onclick=()=>preview(id,true)
   }
   if(secondary)$('act0').onclick=onChange||onReturn
   $('pack').onclick=()=>{
     const inventory=run.inventory.map(t=>'<span>'+icon(t,21)+D.names[t]+'</span>').join('')
     const powers=Object.entries(run.powers||{}).map(([k,n])=>'<span>'+icon(k,20)+D.powers[k].name+' × '+n+'</span>').join('')
     $('placeInfo').innerHTML='<div class="placeHead vault"><small>Run #'+run.seed+'</small><b>Your pack</b></div><div class="packContents">'+inventory+powers+'</div><p class="relicNames">'+(run.relics.join(' · ')||'No relics yet')+'</p><p class="routeNote">'+run.hints+' hints used</p>'
     $('enterRoom').textContent='Back to map'
     $('enterRoom').onclick=()=>preview(selected)
   }
   preview(selection)
   center(byId.get(selection))
 }
 return {body,bind}
}
D.atlas=atlas
})(globalThis.Dust)
