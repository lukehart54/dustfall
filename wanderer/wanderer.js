(function(D){
'use strict'
const {Journey,chapters,tools,Painting,onPlate}=D.Wander
const $=id=>document.getElementById(id),icon=D.icon
const field=$('field'),panel=$('panel'),art=new Painting(field)
const romans=['I','II','III','IV','V']
const key='dustfall.wanderer.1.'
function load(k){try{return JSON.parse(localStorage.getItem(key+k))}catch{return null}}
function store(k,data){
 try{if(data===null)localStorage.removeItem(key+k);else localStorage.setItem(key+k,JSON.stringify(data))}
 catch{if(!noStorage){noStorage=true;notify('Progress will last for this session.')}}
}
const log=load('progress')||{current:0,stars:{},sound:true}
let q,tool,kit,drag,hover,pin,paused=false,clock=0,last=0,elapsed=0,winTimer,toastTimer,saveTimer,noStorage=false,dirty=false
let ac,band,nowPlaying=-1
const name=id=>chapters[id].title
const pad=n=>String(n).padStart(2,'0')
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
function mix(){
 const audible=log.sound&&!document.hidden
 if(ac){
   if(audible&&!band)band=D.soundtrack(ac,()=>{})
   band?.set(q.l.track,true,audible?.44:0)
   nowPlaying=q.l.track
 }
 $('music').innerHTML=icon(log.sound?'sound':'mute',19)
 $('music').setAttribute('aria-label',log.sound?'Mute audio':'Enable audio')
}
function audio(){
 if(!log.sound||document.hidden)return
 try{
   if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();mix()}
   if(ac.state!=='running')ac.resume().catch(()=>{})
 }catch{}
}
function chime(notes){
 if(!ac||!log.sound||document.hidden)return
 notes.forEach((f,i)=>{
   const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+.092*i
   o.frequency.value=f
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.049,at+.012)
   g.gain.exponentialRampToValueAtTime(.0001,at+.51)
   o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+.54)
 })
}
function notify(msg){
 clearTimeout(toastTimer);$('toast').textContent=msg
 $('toast').classList.toggle('on',!!msg)
 if(msg)toastTimer=setTimeout(()=>notify(''),2250)
}
function save(){
 clearTimeout(saveTimer)
 if(!q||!dirty)return
 store('room'+q.id,q.s.won?null:q.serialize());dirty=false
}
function queue(){
 dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,430)
}
function emit(type,x,y,msg){
 if(type==='stop'){if(msg)notify(msg);queue();return}
 art.burst(type,x,y)
 const tones={wisp:[880,1174,1568],bell:[523,784,1046],wet:[392,587],bloom:[493,587,740,988],won:[392,494,587,784,988,1175],
   stone:[262,330],ember:[296,196],turn:[740],boots:[220],anchor:[165],spore:[659,880],frost:[659,988,1318]}
 chime(tones[type]||[])
 if(type==='wisp')notify('A wisp joins your journey')
 if(type==='wet')notify('The roots are ready for a spore')
 if(type==='bloom')notify('A path through the canopy')
 if(type==='won'){
   notify('')
   const old=log.stars[q.id]
   log.stars[q.id]={best:Math.min(old?.best??Infinity,q.s.casts),wisp:!!(q.s.wisp||old?.wisp)}
   store('progress',log);store('room'+q.id,null)
   clearTimeout(winTimer);winTimer=setTimeout(results,950)
 }else queue()
}
function guidance(){
 const {id,s}=q
 if(pin)return 'Tap the other end of your <strong>Stone</strong> path. Tap the same point to cancel.'
 if(paused)return '<strong>Time paused</strong> · Plan your moves, then press play.'
 if(s.won)return 'The lantern burns brighter.'
 if(id===1&&s.frozen&&!q.ready)return s.freezeTime?'Watch the frost spread through the water.':'Use <strong>Undo</strong>. Thaw every seal before freezing the center of the tunnel.'
 if(tool==='walk'){
   if(id===0&&s.lines.length<2)return 'Select <strong>Stone</strong> and drag between the gold diamonds.'
   if(id===3){
     if(!s.lead)return 'Tap to swim. Wear <strong>Iron boots</strong> to sink below the pillars.'
     if(q.pressure&&s.anchor===null)return 'Drop the <strong>Anchor</strong> here to hold the plate down.'
     if(s.anchor!==null)return 'Tap to walk underwater. Remove the boots in an open shaft to rise.'
     return 'Walk along the bottom to the <strong>gold plate</strong>.'
   }
   if(id===2&&s.tree===1&&s.y>95)return 'Tap the <strong>treetop</strong> to climb. Look left for a wisp.'
   if(id===4&&!s.sun&&q.rays.lit[0])return 'Tap the <strong>center island</strong> to power the gold ray.'
   return 'Tap a destination to <strong>walk</strong>. The golden arch leads onward.'
 }
 if(tool==='stone'){
   if(id===0)return 'Drag between gold diamonds or <strong>tap both ends</strong>. Then walk across.'
   if(id===2&&!s.wet)return 'Draw a <strong>downhill ramp</strong> through the falling water toward the stump.'
   if(id===2&&s.wet&&!s.tree)return s.planted?'Select <strong>Turn</strong> and tap the mirror.':'Select <strong>Spore</strong> and tap the roots.'
 }
 if(id===4&&tool==='turn')return 'Turn a mirror and <strong>both neighbors</strong> in number order. Hold to preview.'
 if(id===1&&tool==='frost')return 'Frost has limited reach. Choose a spot that can reach <strong>both shores</strong>.'
 return tools[tool][2]
}
function update(force=false){
 const {s,id,l}=q
 const state=[id,tool,s.casts,s.lead,s.won,s.wisp,s.light,s.sun,s.wet,s.planted,s.tree===1,s.y>95,s.anchor,q.pressure,
    s.bells.join(),s.frozen,!!s.freezeTime,s.dest!==null,s.climb,s.thawed.join(),q.ready,paused,q.history.length].join('/')
 if(!force&&update.prev===state)return
 update.prev=state
 $('goal').textContent=q.goal
 $('casts').textContent=s.casts+' · Par '+l.par
 $('wisp').innerHTML='<i aria-hidden="true"></i>'+(s.wisp?'1':'0')+'/1'
 $('coach').innerHTML=guidance()
 $('undo').disabled=!pin&&q.history.length===0
 $('pause').innerHTML=paused?'▶':icon('pause',16)
 $('pause').setAttribute('aria-label',paused?'Resume':'Pause')
 $('rest').hidden=!paused
 for(const b of $('tools').children){
   const k=b.dataset.tool,n=q.remaining(k),on=k==='boots'?s.lead:k==='anchor'?s.anchor!==null:tool===k
   b.setAttribute('aria-pressed',on)
   b.classList.toggle('active',on&&k!==tool)
   b.disabled=n<=0
   if(b.querySelector('b'))b.querySelector('b').textContent=n
   if(k==='boots'||k==='anchor')b.querySelector('span').textContent=k==='boots'?s.lead?'Float':'Iron boots':s.anchor!==null?'Recall':'Anchor'
 }
}
function choose(k){
 if(!kit.includes(k)||q.remaining(k)<=0||q.s.won)return
 if(k==='boots'||k==='anchor'){perform(k);return}
 tool=k;pin=drag=hover=null;notify('');chime([330+kit.indexOf(k)*62]);update(true)
}
function perform(k,...p){
 notify('')
 const err=q.act(k,...p)
 if(err){notify(err);return}
 if(k==='walk')chime([392])
 if(k==='stone'&&q.id===0&&q.s.lines.some(([a,,b])=>a<232&&b>=307)&&q.s.lines.some(([a,,b])=>a<=87&&b>=163))tool='walk'
 if(k==='ember'&&q.remaining(k)===0)tool=q.remaining('frost')?'frost':'walk'
 else if(k==='turn'&&q.id===4&&q.rays.lit[0]&&(!q.s.sun||q.ready))tool='walk'
 else if(k==='spore'&&q.s.planted)tool=q.s.light?'walk':'turn'
 else if(k==='turn'&&q.id===2&&q.s.light&&q.s.planted)tool='walk'
 else if(k!=='walk'&&q.remaining(k)===0)tool='walk'
 update(true);queue()
}
function init(id,fresh=false){
 save();clearTimeout(winTimer);panel.close();notify('');pin=drag=hover=null;paused=false;elapsed=0
 q=new Journey(id,emit)
 if(fresh)store('room'+id,null)
 const data=load('room'+id)
 if(data&&data.id===id&&!data.s.won)q.restore(data)
 log.current=id;store('progress',log)
 kit=['walk',...Object.keys(q.l.kit)]
 tool=data?'walk':['stone','ember','stone','walk','turn'][id]
 $('scenery').style.backgroundImage='url("'+q.l.bg+'")'
 $('number').textContent='Chapter '+romans[id]+' / V'
 $('title').textContent=q.l.title
 $('tools').innerHTML=kit.map((k,i)=>{
   const [title,img,desc]=tools[k]
   return '<button data-tool="'+k+'" title="'+desc+' ('+(i+1)+')"><kbd>'+(i+1)+'</kbd>'+icon(img,31)+'<span>'+title+'</span>'+(isFinite(q.remaining(k))?'<b></b>':'')+'</button>'
 }).join('')
 for(const b of $('tools').children)b.onclick=()=>choose(b.dataset.tool)
 art.set(q);art.scarf=total()===15;art.render(clock,0,tool);update(true)
 if(nowPlaying!==q.l.track)mix()
}
function dialog(label,title,body,actions=[],dismiss=true,style=''){
 drag=hover=null
 panel.className=style
 $('content').innerHTML=(dismiss?'<button id="close" aria-label="Close">'+icon('close',17)+'</button>':'')+
   '<small>'+label+'</small><h2 id="panelTitle">'+title+'</h2>'+body+
   (actions.length?'<div class="actions">'+actions.map(([text],i)=>'<button id="act'+i+'" class="action '+(i===actions.length-1?'primary':'')+'">'+text+'</button>').join('')+'</div>':'')
 if(dismiss)$('close').onclick=close
 actions.forEach(([,fn],i)=>$('act'+i).onclick=fn)
 panel.oncancel=e=>{e.preventDefault();if(dismiss)close()}
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function close(){panel.close();if(q.s.won)results()}
const medal=(lit,size)=>'<span class="'+(lit?'':'dim')+'">'+icon('star',size)+'</span>'
function medals(i){
 const rec=log.stars[i]
 return [!!rec,rec?.best<=chapters[i].par,rec?.wisp]
}
const total=()=>chapters.flatMap((_,i)=>medals(i)).filter(Boolean).length
function map(){
 const places=chapters.map((l,i)=>{
   const record=log.stars[i],current=i===q.id
   const label=record?'Best '+record.best+' casts':current&&!q.s.won?'Here':load('room'+i)?'Resume':'Explore'
   return '<button data-chapter="'+i+'" class="place '+(current?'current':'')+'" style="--art:url('+l.bg+')"><span>'+romans[i]+'</span><span><small>'+label+'</small>'+l.title+'</span><span class="medals">'+medals(i).map(b=>medal(b,21)).join('')+'</span></button>'
 }).join('')
 dialog('Dustfall · '+total()+' / 15 stars','The Wanderer','<div class="road">'+places+'</div><a href="../">Return to Dustfall</a>',[['Field guide',guide],['Back',close]],true,'map')
 for(const b of panel.querySelectorAll('[data-chapter]'))b.onclick=()=>{
   const id=Number(b.dataset.chapter)
   if(id===q.id&&!q.s.won)close()
   else init(id)
 }
}
function achievements(){
 const {s,l}=q
 return '<div class="achieve">'+[['Reach the arch',s.won,s.won?'Done':''],['Use '+l.par+' casts or fewer',s.casts<=l.par&&s.won,s.casts+' casts'],['Find the blue wisp',s.wisp,s.wisp?'Found':'0 / 1']].map(([text,lit,score])=>'<div>'+medal(lit,20)+text+'<em>'+score+'</em></div>').join('')+'</div>'
}
function results(){
 const {s,l,id}=q,final=id===4
 const all=Object.keys(log.stars).length===5
 dialog('Chapter '+romans[id]+' · '+total()+' / 15 stars',final&&all?'The sky remembers':'Passage complete',
   '<div class="medals big">'+[true,s.casts<=l.par,s.wisp].map(b=>medal(b,37)).join('')+'</div><p>'+l.memory+'</p>'+
   (total()===15?'<p>Starlight scarf unlocked. Wear it on your next journey.</p>':'')+achievements(),
   [['Replay',()=>init(id,true)],['Map',map],...(final?all?[]:[['Keep exploring',()=>init(chapters.findIndex((_,i)=>!log.stars[i]))]]:[['Next chapter',()=>init(id+1)]])],false)
}
function guide(){
 dialog('Field guide','Lantern keeper',
   '<p>Choose Walk, then tap where you want to go. You stop at gaps. Select a power to change the landscape.</p>'+
   '<p>Walking is free. Each stroke, spell or gear change counts as a cast. Stars carry over across replays. Collect all 15 for a starlight scarf.</p>'+
   '<p>Try 1–4 for tools, Space to pause, Z to undo, H for hints and M for the map.</p>'+achievements(),[['Chapters',map],['Back',close]])
}
function hint(n=0){
 dialog(q.l.title,'Hint '+(n+1)+' of 3','<p>'+q.l.hints[n]+'</p>',
   [[n<2?'Next hint':'First hint',()=>hint((n+1)%3)],['Back to play',close]])
}
function undo(){
 if(pin){pin=drag=null;update(true);return}
 if(!q.undo())return
 notify('');drag=null;art.particles=[]
 if(q.id===0&&q.s.lines.length<2)tool='stone'
 if(q.id===1&&q.s.frozen===false)tool=q.s.thawed.every(Boolean)?'frost':'ember'
 if(q.id===4)tool='turn'
 update(true);queue()
}
function reset(){
 dialog('Chapter '+romans[q.id],'Restart chapter?','<p>Rewind this room to the beginning. Stars and other rooms stay saved.</p>',
   [['Cancel',close],['Restart',()=>init(q.id,true)]])
}
function pause(){paused=!paused;update()}
$('crest').innerHTML=icon('hour',44)
$('map').innerHTML=icon('map',20)+'<span>Map</span>'
for(const [id,label,img] of [['hint','Hint','bulb'],['undo','Undo','undo'],['reset','Restart','reset']])$(id).innerHTML=icon(img,20)+label
for(const [id,fn] of Object.entries({brand:guide,chapter:map,map,score:guide,hint:()=>hint(),undo,reset,pause,music:()=>{
 log.sound=!log.sound;store('progress',log);audio();mix()
}}))$(id).onclick=()=>{if(!q.s.won)fn()}
function point(e){
 const b=field.getBoundingClientRect()
 return {x:(e.clientX-b.x)*400/b.width,y:(e.clientY-b.y)*180/b.height}
}
field.onpointerdown=e=>{
 if(drag||e.button!==0||q.s.won||panel.open)return
 e.preventDefault();field.setPointerCapture(e.pointerId)
 const {x,y}=point(e)
 drag={x:pin?.x??x,y:pin?.y??y,u:x,v:y,id:e.pointerId};hover={x,y}
}
field.onpointermove=e=>{
 const p=point(e)
 if(drag?.id===e.pointerId){drag.u=p.x;drag.v=p.y}
 else if(e.pointerType==='mouse')hover=p
}
field.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const {x,y}=drag,{x:u,y:v}=point(e)
 drag=hover=null
 if(tool==='stone'){
   if(Math.hypot(x-u,y-v)<7){
     pin=pin?null:{x,y}
     notify('');update(true);return
   }
   pin=null
 }
 if(tool==='turn'&&Math.hypot(x-u,y-v)>17)return
 perform(tool,x,y,u,v)
}
field.onpointercancel=field.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
field.onpointerleave=()=>{hover=null}
// Suppress the synthetic click sequence after drawing. Otherwise Chrome can
// swallow the next toolbar tap when the stroke ends over another element.
field.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
field.oncontextmenu=e=>e.preventDefault()
document.addEventListener('pointerdown',audio,{passive:true})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.repeat||panel.open||q.s.won)return
 audio()
 const k=e.key.toLowerCase(),fn=({' ':pause,h:()=>hint(),m:map,z:undo,r:reset,escape:guide})[k]
 if(fn){e.preventDefault();fn()}
 else if(kit[+k-1])choose(kit[+k-1])
})
function suspend(){
 drag=hover=null;last=0
 if(!q.s.won&&q.s.casts+q.history.length)dirty=true
 save()
}
window.addEventListener('pagehide',()=>{suspend();band?.stop()})
window.addEventListener('pageshow',()=>{if(ac)mix()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspend()
 else {last=0;if(ac)audio()}
 mix()
})
function frame(now){
 const dt=last?Math.min((now-last)/1000,.09):0;last=now
 if(!document.hidden&&!panel.open){
   if(!paused&&!drag&&!q.s.won){
     elapsed+=dt
     const wasMoving=q.s.dest||q.s.climb
     while(elapsed>=1/60){q.tick();elapsed-=1/60}
     if(wasMoving&&!q.s.dest&&!q.s.climb)queue()
     update()
   }
   if(!paused)clock+=dt
   art.render(motion?clock:0,paused?0:dt,tool,drag,hover,pin)
 }
 requestAnimationFrame(frame)
}
init(chapters[log.current]?log.current:0)
requestAnimationFrame(frame)
})(globalThis.Dust)
