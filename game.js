(function(D){
'use strict'
const {STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,VENT,COLD,OIL,ACID,MIST,SPORE,FROST,LAVA,W,H,icon,base,rares,colors,names,info}=D
const $=id=>document.getElementById(id),html=(id,value)=>{$(id).innerHTML=value}
const pad=x=>String(x).padStart(2,'0')
const field=$('field'),ctx=field.getContext('2d'),modal=$('modal')
const key='dustfall.1',load=(k,def)=>{try{return JSON.parse(localStorage.getItem(key+k))??def}catch{return def}}
const prefs=load('.prefs',{sound:true,motion:true}),records=load('.records',{won:0,best:0,seen:[],perfect:0})
const seed=()=>1+Math.floor(Math.random()*999999)
const fresh=(s=seed())=>({seed:s,depth:0,id:0,path:[0],hp:3,inventory:base.slice(),bonuses:{},relics:[],phase:'play',hints:0,strokes:0})
let run=load('',null)||fresh(),lab=false,backup,world,inventory,history=[],isPaused=false,speed=1,tool=STONE,radius=1
const sizes=[1,1.55,2.55,3.55,5.1]
let straight=false
let cursor=null,stroke=null,tipTimer,timer,winTimer,lastStage=0,saveTimer,canClose=true,moveTime=0,noSave=false
let ac
function audioStart(){
 if(!prefs.sound)return
 try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}
}
function tone(freq,duration=.14,delay=0,amp=.042,wave='sine'){
 if(!prefs.sound||!ac)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t)
 g.gain.exponentialRampToValueAtTime(amp,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+duration+.01)
}
function arp(notes,b=.11){notes.forEach((n,i)=>{tone(n,.62,b*i);tone(n*2,.27,b*i,.012,'triangle')})}
function notify(msg,duration=2600){
 clearTimeout(timer);$('notice').textContent=msg;$('notice').classList.add('on')
 timer=setTimeout(()=>$('notice').classList.remove('on'),duration)
}
function store(k,data){
 try{localStorage.setItem(key+k,JSON.stringify(data))}catch{if(!noSave)notify('Storage unavailable · This session will not save');noSave=true}
}
function pack(w){
 const s=w.snapshot(),data=[]
 for(let i=0;i<D.N;i++)if(s.a[i]>1)data.push(i,s.a[i],s.life[i],s.flow[i])
 delete s.a;delete s.life;delete s.flow
 return {...s,data}
}
function unpack(w,s){
 const {data,...state}=s
 for(let i=0;i<D.N;i++)if(w.a[i]!==1)w.a[i]=0
 for(let i=0;i<data.length;i+=4)w.set(...data.slice(i,i+4))
 Object.assign(w,state)
}
function save(){
 if(lab)return
 clearTimeout(saveTimer)
 store('',run)
 if(run.phase==='play')store('.board',{seed:run.seed,depth:run.depth,id:run.id,s:pack(world),isPaused,tool,radius})
}
function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,450)}
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden){finish();save()}})
function start(saved){
 clearTimeout(winTimer);clearTimeout(saveTimer);clearTimeout(timer);$('notice').classList.remove('on')
 hideTip();close();history=[];cursor=stroke=null
 inventory=lab?[...base,...rares,WOOD,ICE,VENT,COLD]:run.inventory
 const l=D.chamber(lab?14:run.id,inventory)
 world=new D.World(l,inventory,lab?{}:run.bonuses,run.seed+run.depth*181)
 D.terrain(world,lab?0:D.realm(run.depth))
 if(saved&&run.phase==='play'&&saved.seed===run.seed&&saved.depth===run.depth&&saved.id===run.id){
   unpack(world,saved.s);isPaused=saved.isPaused;tool=saved.tool;radius=saved.radius
 }else{
   for(let j=0;j<185;j++)world.step()
   isPaused=false;tool=STONE;radius=1
 }
 lastStage=world.stage
 $('game').classList.toggle('lab',lab)
 $('objective').classList.toggle('tight',l.sources.some(s=>s.x<100&&s.y<=54))
 $('scene').className=['grove','vault','forge'][lab?0:D.realm(run.depth)]
 $('title').textContent=l.title
 $('depth').textContent=lab?'Free play':'Chamber '+pad(run.depth+1)+' / 08'
 $('map').dataset.tip=lab?'Leave the lab':'Run map [M]'
 html('map',icon('map',23)+'<span>'+(lab?'Return':'Map')+'</span>')
 $('hearts').hidden=lab
 html('hearts',Array.from({length:Math.max(3,run.hp)},(_,i)=>'<span class="'+(i>=run.hp?'empty':'')+'">'+icon('heart',22)+'</span>').join(''))
 $('hearts').setAttribute('aria-label',run.hp+' hearts')
 $('hearts').dataset.tip=run.hp+' hearts left. Avoid red thorns.'
 html('hint',lab?icon('next',19)+'Return':icon('bulb',23)+'Hint')
 $('hint').dataset.tip=lab?'Return to run':'Chamber hint [H]'
 belt();hud();controls()
 ctx.imageSmoothingEnabled=false;D.draw(ctx,world,0,null)
 if(!lab){
   if(run.phase==='play'&&(world.lost||world.won))conclude()
   else if(run.phase!=='play')phase()
   save()
 }
}
function belt(){
 html('belt',Array.from({length:lab?inventory.length:7},(_,i)=>{
   const t=inventory[i]
   if(!t)return '<button class="slot locked" aria-label="Locked slot" data-lock="'+(i*2-7)+'" data-tip="Choose a new element after chamber '+(i*2-7)+'">'+icon('lock',27)+'</button>'
   return '<button class="slot" data-tool="'+t+'" data-tip="'+info[t]+'"><span class="key">'+(i+1)+'</span>'+icon(t,36)+'<span class="name">'+names[t]+'</span><span class="qty" id="stock'+t+'"></span></button>'
 }).join(''))
 for(const el of $('belt').children){
   const t=Number(el.dataset.tool)
   el.onclick=t?()=>select(t):()=>notify('Choose a new element after chamber '+el.dataset.lock)
 }
 select(tool,false)
}
function select(t,sound=true){
 tool=t
 for(const el of $('belt').children){
   const match=+el.dataset.tool===t
   el.classList.toggle('picked',match);el.setAttribute('aria-pressed',match)
 }
 $('erase').classList.toggle('picked',!t);$('erase').setAttribute('aria-pressed',!t)
 if(sound){tone(330+(inventory.indexOf(t)+1)*55,.16);queueSave()}
}
function hud(){
 const g=world.goals[world.stage]||world.goals.at(-1)
 if(lab){
   html('objLabel',icon('crystal',15)+'Experiment')
   html('goal','Unlimited elements');$('meter').hidden=true
 }else{
   html('objLabel',icon('target',15)+'Objective'+(world.goals.length>1?' '+Math.min(world.stage+1,world.goals.length)+' / '+world.goals.length:''))
   $('goal').textContent=world.won?'Chamber complete':g.label
   $('meter').hidden=false;html('symbol',icon(g.t,17));$('fill').style.backgroundColor=colors[g.t]
 }
 update()
}
function update(){
 const g=world.goals[world.stage]||world.goals.at(-1)
 if(g){
   $('amount').textContent=g.n+' / '+g.max
   $('fill').style.width=Math.floor(g.n/g.max*100)+'%'
 }
 for(const t of inventory){
   const k=$('stock'+t)
   if(k)k.textContent=lab?'∞':world.stock[t]
 }
 $('undo').disabled=!history.length
}
function controls(){
 html('pause',icon(isPaused?'play':'pause',19))
 $('pause').setAttribute('aria-label',isPaused?'Resume':'Pause')
 $('pause').dataset.tip=(isPaused?'Resume':'Pause')+' [Space]'
 $('step').hidden=!isPaused;html('step',icon('next',19))
 $('status').hidden=!isPaused
 $('speed').textContent=speed+'×'
 const d=6+radius*3
 html('size','<i style="width:'+d+'px;height:'+d+'px"></i>'+(radius+1))
 $('smaller').disabled=radius===0;$('larger').disabled=radius===sizes.length-1
 html('audio',icon(prefs.sound?'sound':'mute',21));$('audio').dataset.tip=prefs.sound?'Mute sound':'Enable sound'
}
function resize(d){radius=Math.max(0,Math.min(sizes.length-1,radius+d));tone(380+radius*70,.09);controls();queueSave()}
function pause(){isPaused=!isPaused;controls();queueSave()}
function cycle(){speed=({1:2,2:4,4:.5,.5:1})[speed];controls()}
function undo(){
 if(!history.length||world.lost||world.won)return
 finish();world.restore(history.pop());lastStage=world.stage;hud();tone(260);queueSave()
}
function reset(){
 if(world.won||world.lost)return
 if(lab||history.length||world.stage){
   const old=world.snapshot(),past=history,was=isPaused,t=tool,r=radius
   start();history=past.slice(-19);history.push(old);isPaused=was;radius=r;select(t,false);controls();update();queueSave()
 }else{start()}
 tone(240);notify(lab?'Lab cleared':'Chamber reset',1200)
}
function locationOf(e){
 const box=field.getBoundingClientRect()
 return {x:Math.max(0,Math.min(W-1,Math.floor((e.clientX-box.left)*W/box.width))),y:Math.max(0,Math.min(H-1,Math.floor((e.clientY-box.top)*H/box.height)))}
}
function paintTo(dest){
 const t=stroke.t,u=stroke.last||dest,r=stroke.r
 const n=Math.max(1,Math.abs(u.x-dest.x),Math.abs(u.y-dest.y))
 let amount=0
 for(let i=1;i<=n;i++)amount+=world.paint(Math.round(u.x+(dest.x-u.x)*i/n),Math.round(u.y+(dest.y-u.y)*i/n),t,r)
 stroke.last=dest
 if(amount){
   if(!stroke.changed){
     history.push(stroke.before);if(history.length>20)history.shift()
     if(!lab)run.strokes++
     stroke.changed=true;tone(172+35*inventory.indexOf(t),.09,0,.028,'triangle')
   }
   update()
 }
}
function finish(){
 if(stroke){
   if(stroke.changed)queueSave()
   stroke=null
 }
}
field.onpointerdown=e=>{
 if(stroke||modal.open||world.won||world.lost||e.button===1)return
 audioStart();field.setPointerCapture(e.pointerId);e.preventDefault();cursor=locationOf(e)
 const t=e.button===2||e.ctrlKey?0:tool
 if(t&&world.stock[t]<=0){notify('No '+names[t].toLowerCase()+' left · Undo or reset');return}
 if(world.ward[cursor.x+cursor.y*W])notify('Warded · Only moving particles can enter')
 stroke={id:e.pointerId,t,line:t===STONE&&(straight||e.shiftKey),anchor:cursor,r:t?sizes[radius]:Math.max(3,sizes[radius]),before:world.snapshot(),changed:false}
 if(stroke.line)stroke.last=cursor
 else paintTo(cursor)
}
field.onpointermove=e=>{
 const b=$('objective').getBoundingClientRect()
 $('objective').style.opacity=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom?'.15':''
 cursor=locationOf(e);if(stroke?.id===e.pointerId&&!stroke.line)paintTo(cursor)}
field.onpointerup=e=>{if(stroke?.id===e.pointerId){paintTo(locationOf(e));finish()}if(e.pointerType==='touch')cursor=null}
field.onpointerleave=()=>{cursor=null;$('objective').style.opacity=''}
field.onlostpointercapture=field.onpointercancel=finish
field.oncontextmenu=e=>e.preventDefault()
field.addEventListener('wheel',e=>{e.preventDefault();resize(e.deltaY<0?1:-1)},{passive:false})
window.addEventListener('blur',finish)
function tick(){
 if(world.won||world.lost)return
 if(stroke&&stroke.t!==STONE&&stroke.t&&cursor)paintTo(cursor)
 const g=world.goals[world.stage],n=g?.n
 world.step()
 if(world.won||world.lost){conclude();return}
 if(world.stage!==lastStage){
   lastStage=world.stage;arp([523,659,784]);hud();queueSave()
   notify('Seal '+world.stage+' opened · '+world.goals[world.stage].label)
 }else if(g&&g.n!==n)update()
}
let previous=0,elapsed=0
function frame(now){
 const dt=Math.max(0,Math.min(now-previous,90));previous=now
 if(!modal.open&&!document.hidden){
   if(!isPaused&&!stroke?.line){
     elapsed+=dt*speed
     while(elapsed>=1000/60){tick();elapsed-=1000/60}
   }
   if(prefs.motion)moveTime+=dt*.001
   D.draw(ctx,world,moveTime,cursor?{...cursor,anchor:stroke?.line?stroke.anchor:null,r:stroke?.r??sizes[radius],type:stroke?.t??tool}:null)
 }
 requestAnimationFrame(frame)
}
function hideTip(){clearTimeout(tipTimer);$('tip').hidden=true}
document.addEventListener('pointerover',e=>{
 const el=e.target.closest('[data-tip]')
 if(!el||e.pointerType==='touch'||modal.open)return
 hideTip()
 tipTimer=setTimeout(()=>{
   const p=$('tip'),b=el.getBoundingClientRect()
   p.textContent=el.dataset.tip;p.hidden=false;p.style.top='0'
   const n=p.getBoundingClientRect()
   p.style.left=Math.max(8+n.width/2,Math.min(innerWidth-8-n.width/2,(b.left+b.right)/2))+'px'
   p.style.top=(b.top>n.height+22?b.top-n.height-11:b.bottom+11)+'px'
 },340)
})
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]'))hideTip()})
document.addEventListener('pointerdown',()=>{audioStart();hideTip()})
function close(){modal.close();canClose=true;hideTip();cursor=null}
function show(label,title,body,actions=[],dismiss=true,wide=false){
 finish();hideTip();canClose=dismiss
 modal.classList.toggle('wide',wide)
 html('inside',(dismiss?'<button id="close" aria-label="Close">'+icon('close',17)+'</button>':'')+
 '<div class="eyebrow ornate">'+label+'</div><h2 id="modalTitle">'+title+'</h2>'+body+
 (actions.length?'<div class="buttons">'+actions.map(([s],i)=>'<button id="act'+i+'" class="action '+(i===actions.length-1?'gold':'')+'">'+s+'</button>').join('')+'</div>':''))
 actions.forEach(([,f],i)=>$('act'+i).onclick=f)
 if(dismiss)$('close').onclick=close
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.addEventListener('cancel',e=>{e.preventDefault();if(canClose)close()})
modal.addEventListener('click',e=>{if(e.target===modal&&canClose)close()})
function conclude(){
 finish();hud()
 if(world.lost){
   run.hp--;run.phase='lost';arp([330,247,196,130])
 }else{
   run.phase=[2,5,7].includes(run.depth)?'seal':'reward'
   arp([392,523,659,784,1046])
 }
 save();winTimer=setTimeout(phase,800)
}
function phase(){
 if(run.phase==='seal')openSeal()
 else if(run.phase==='reward')reward()
 else if(run.phase==='route')choosePath()
 else if(run.phase==='lost'){
   if(!run.hp)ending(false)
   else show('A heart lost','The thorns drank deep','<div class="bigIcon">'+icon('heart',38)+'</div><p>Water fed the red thorns. Keep the next stream above them. You have <strong>'+run.hp+' '+(run.hp===1?'heart':'hearts')+'</strong> remaining.</p>',[['Retry chamber',()=>{run.phase='play';start()}]],false)
 }else if(run.phase==='end')ending(true)
}
const relics=[
 {name:'Mason’s Ring',t:STONE,amount:360,desc:'Carry 360 more stone in every chamber.'},
 {name:'Amber Flask',t:FIRE,amount:145,desc:'Begin each chamber with 145 extra fire.'},
 {name:'Dune Pouch',t:SAND,amount:250,desc:'Carry 250 extra grains of sand.'},
 {name:'Briar Charm',t:'shield',amount:70,desc:'Red thorns need 70 more drops to take a heart.'},
 {name:'Dew Vial',t:WATER,amount:55,desc:'Bring 55 more drops of water per chamber.'},
 {name:'Ruby Heart',t:'heart',amount:1,desc:'Gain a heart for this run, up to five.'}
]
function reward(){
 records.best=Math.max(records.best,run.depth+1);store('.records',records)
 if(run.depth===7){
   run.phase='end';records.won++;if(!run.hints)records.perfect++
   store('.records',records);save();ending(true);return
 }
 const level=run.depth+1,element=[1,3,5].includes(level)
 const choices=element?D.draft(run.seed,run.depth,run.inventory).map(t=>({t,name:names[t],desc:info[t]})):
 D.shuffle(relics.filter(r=>r.t!=='heart'||run.hp<5),D.rng((run.seed*7321)^level)).slice(0,3)
 const body='<p>'+(element?'Add one element to your belt for the rest of this run.':'Choose a permanent bonus for this run. Matching bonuses stack.')+'</p><div class="choices">'+choices.map(({name,t,desc},i)=>
   '<button id="choice'+i+'" class="choice">'+icon(t==='shield'?'crystal':t,41)+name+'<small>'+desc+'</small></button>').join('')+'</div>'
 show('Chamber '+pad(level)+' cleared',element?'Choose an element':'Choose a relic',body,[],false,true)
 choices.forEach(({t,amount,name},i)=>$('choice'+i).onclick=()=>{
   if(element){
     run.inventory.push(t);records.seen=[...new Set([...records.seen,t])];store('.records',records)
   }else{
     if(t==='heart')run.hp++
     else run.bonuses[t]=(run.bonuses[t]||0)+amount
     run.relics.push(name)
   }
   arp([440,660,880]);run.phase='route';save();choosePath()
 })
}
function choosePath(){
 const d=run.depth+1,options=D.routes(run.seed,d)
 const next=id=>{
   run.depth=d;run.id=id;run.phase='play';run.path.push(id);speed=1
   start();arp([294,440])
 }
 const body='<p>'+D.realms[D.realm(d)]+([2,5,7].includes(d)?' · Rune seal':'')+'</p><div class="choices">'+options.map(id=>{
   const l=D.chamber(id,run.inventory)
   return '<button class="choice" id="path'+id+'"><span class="reward">'+l.goals.map(g=>icon(g.t,26)).join('')+'</span>'+l.title+'<small>'+l.goals.length+' objective'+(l.goals.length>1?'s':'')+' · '+l.stock[STONE]+' stone'+(l.traps.length?' · Thorns':'')+(l.portals.length?' · Portal':'')+'</small></button>'
 }).join('')+'</div>'
 show('Chamber '+pad(d+1)+' / 08',options.length===1?'The final descent':'Choose your path',body,[],false,true)
 for(const id of options)$('path'+id).onclick=()=>next(id)
}
function ending(won){
 show('Run #'+run.seed,won?'Dawn returns':'The grove falls silent','<div class="bigIcon">'+icon(won?16:'hour',46)+'</div><p>'+(won?'The sun stirs. Far above the forge, the first spring runs clear again.':'The last heart has fallen to the thorns. Another path awaits.')+'</p><div class="panel">'+(won?8:run.depth)+' chambers · '+run.strokes+' strokes · '+run.hints+' hints</div>',[['Replay seed',()=>newRun(run.seed)],['New run',()=>newRun()]],false)
}
function newRun(s){lab=false;backup=null;run=fresh(s);speed=1;start()}
function openSeal(){
 const {size,mod,cells,types,moves,stock}=D.seal(run.seed,run.depth,run.inventory)
 const undoList=[]
 for(const m of run.pulses||[]){
   undoList.push(m)
   stock[m.t]--
   for(const j of D.area(m.t,m.index,size))cells[j]=(cells[j]+mod-1)%mod
 }
 const chosen=()=>types.find(t=>stock[t])||types[0]
 let t=chosen(),hinted=-1
 function display(){
   run.pulses=undoList;save()
   const symbols=['✦','1','2']
   html('grid',cells.map((v,i)=>'<button data-cell="'+i+'" aria-label="Row '+(1+Math.floor(i/size))+' column '+(1+i%size)+', '+(v?v+' pulses remaining':'lit')+'" class="rune '+(!v?'lit':'')+'">'+symbols[v]+'</button>').join(''))
   $('grid').style.setProperty('--n',size)
   html('bar',types.map(x=>'<button data-t="'+x+'" class="sealTool '+(x===t?'picked':'')+'" '+(!stock[x]?'disabled':'')+' aria-label="'+names[x]+'">'+icon(x,22)+stock[x]+'</button>').join(''))
   for(const b of $('bar').children)b.onclick=()=>{t=+b.dataset.t;hinted=-1;display()}
   $('act0').disabled=$('act1').disabled=!undoList.length
   html('pattern',chosen()&&!types.some(x=>stock[x])?'Out of charges · Undo or reset':names[t]+' · '+D.patterns[t][0]+(hinted>=0?' · Use the marked tile':''))
   if(hinted>=0)$('grid').children[hinted].style.outline='3px solid #ffd67e'
   for(const b of $('grid').children){
     const i=+b.dataset.cell
     b.onpointerenter=()=>D.area(t,i,size).forEach(n=>$('grid').children[n].classList.add('preview'))
     b.onpointerleave=()=>{for(const v of $('grid').children)v.classList.remove('preview')}
     b.onclick=()=>{
       if(!stock[t])return
       undoList.push({t,index:i});stock[t]--;hinted=-1
       for(const j of D.area(t,i,size))cells[j]=(cells[j]+mod-1)%mod
       tone(330+i*22,.21)
       if(!cells.some(Boolean)){
         arp([523,659,784,1046]);delete run.pulses;run.phase='reward';save();reward();return
       }
       if(!stock[t])t=chosen()
       display()
     }
   }
 }
 function back(){
   if(!undoList.length)return
   const m=undoList.pop()
   stock[m.t]++
   for(const j of D.area(m.t,m.index,size))cells[j]=(cells[j]+1)%mod
   t=m.t;hinted=-1
 }
 function resetSeal(){while(undoList.length)back();display()}
 function clue(){
   const todo=moves.slice()
   for(const m of undoList){
     const at=todo.findIndex(a=>m.t===a.t&&String(D.area(a.t,a.index,size))===String(D.area(m.t,m.index,size)))
     if(at<0){
       html('pattern','Reset to follow a known solution. Other paths may work.')
       return
     }
     todo.splice(at,1)
   }
   if(!todo.length)return
   run.hints++;save();t=todo[0].t;hinted=todo[0].index;display()
 }
 show('Rune seal · '+pad(run.depth+1),'Light every rune','<p>Choose an element, then pulse a tile. Its whole pattern cycles <strong>'+(mod===2?'1 → ✦ → 1':'2 → 1 → ✦ → 2')+'</strong>. Get all stars at once before your charges run out.</p><div id="grid"></div><div class="sealbar" id="bar"></div><div id="pattern"></div>',
 [['Undo',()=>{back();display()}],['Reset',resetSeal],['Hint',clue]],false)
 display()
}
function hint(i=0){
 if(lab){toggleLab();return}
 const hints=world.level.hints[world.stage]
 if(!hints)return
 run.hints++;save()
 show('Hint '+(i+1)+' / 2',world.level.title,'<div class="bigIcon">'+icon('bulb',38)+'</div><p>'+hints[i]+'</p>',i?[['Try it',close]]:[['Another hint',()=>hint(1)],['Try it',close]])
}
function map(){
 if(lab){toggleLab();return}
 let body='<div class="panel">'
 for(let i=0;i<8;i++){
   const done=run.depth>i,here=run.depth===i
   body+='<div class="row '+(here?'current':'')+'"><b>'+pad(i+1)+'</b><span>'+(done||here?D.titles[run.path[i]]:D.realms[D.realm(i)])+'</span>'+
   (here?'<em>YOU ARE HERE</em>':done?icon('check',16):[2,5,7].includes(i)?icon('crystal',20):icon('lock',15))+'</div>'
 }
 body+='</div><p style="margin-top:18px">Rune seals at 3, 6 and 8 · '+run.hints+' hints used</p>'
 if(run.relics.length)body+='<p><strong>Relics</strong> · '+run.relics.join(' · ')+'</p>'
 show('Run #'+run.seed,'The descent',body,[['Back to chamber',close]])
}
const labIcons={12:'lock',17:SPORE,9:'crystal'}
function codex(tab=0){
 const text=(title,content,t)=>'<div class="row">'+(t?icon(t,27):'')+'<span><h3>'+title+'</h3><p>'+content+'</p></span></div>'
 let body='<div class="tabs">'+['How to play','Elements','Mechanisms'].map((x,i)=>'<button id="tab'+i+'" class="'+(i===tab?'selected':'')+'">'+x+'</button>').join('')+'</div><div class="fieldbook">'
 if(tab===0){
   body+=text('Follow the golden arrow','Feed the active altar with the element shown in the objective. The bar counts individual particles. Each completed offering opens the next gate.',16)+
   text('Draw in the cavern','Choose an element and drag. Stone stays in the air. Powders fall, liquids run and gases rise. Blue springs flow endlessly. A fine brush stretches supplies. Hold Shift when you start a stone stroke to preview a straight line. You can also turn this on in settings.',STONE)+
   text('Experiment freely','Space pauses the flow while you draw. Press period for one tick. Use Z to rewind, R to reset and E or right-click to reclaim stone. These actions are free.','hour')+
   text('Descend eight chambers','Draft three new elements and collect relics. At depths 3, 6 and 8, solve a rune seal using your discoveries. Lose all your hearts and the run ends.','heart')+
   text('Keyboard shortcuts','1–7 select elements. Scroll or use + and − for size. Tab cycles speed. H opens hints, M the map, C this guide and Esc settings.','book')
 }else if(tab===1){
   body+='<p>Numbers on the belt show grains remaining. Supplies refill in each new chamber.</p>'
   for(const t of [...base,...rares,STEAM,WOOD,ICE,9,17])body+=text(names[t]+(rares.includes(t)&&!run.inventory.includes(t)?' · Rare':''),info[t],labIcons[t]||t)
 }else{
   body+=text('Violet wards','The dashed border blocks your brush. Flow, fire and falling grains can pass through.','lock')+
    text('Thorns','Avoid spilling water on red thorns. If their bar fills, you lose a heart and restart the chamber. Reset before they fill to save the heart.','heart')+
    text('Portals','A cyan ring transports falling material to its pink twin. Keep the outlet clear.','crystal')+
    text('Vents and rime','Orange vents turn water into rising steam. Blue rime ceilings condense steam back into rain.',STEAM)+
    text('Gates',info[12]+' A padlock also marks inactive altars and springs.','lock')+
    text('Rune seals','Turn all the tiles to gold stars. A number tells you how many more pulses that tile needs. Pulsing a star makes it dark again. Hover to see your element’s pattern.','hour')
 }
 body+='</div>'
 show('Field guide','Codex',body,[[lab?'Return to run':'Open free play',toggleLab],['Done',close]],true)
 for(let j=0;j<3;j++)$('tab'+j).onclick=()=>codex(j)
}
function toggleLab(){
 if(!lab){
   save();backup={world,history,isPaused,tool,radius,speed};lab=true;speed=1;start()
 }else{
   lab=false;speed=backup.speed
   const s={seed:run.seed,depth:run.depth,id:run.id,s:pack(backup.world),isPaused:backup.isPaused,tool:backup.tool,radius:backup.radius}
   start(s);history=backup.history;backup=null;update()
 }
}
function settings(){
 const row=(label,id,value)=>'<div class="row"><span>'+label+'</span><button class="action" id="'+id+'">'+value+'</button></div>'
 show('Dustfall','Settings',row('Sound effects','sound',prefs.sound?'On':'Off')+
   row('Ambient motion','motion',prefs.motion?'On':'Off')+row('Straight stone lines','lineMode',straight?'On':'Off')+
   row('Fullscreen','screen',document.fullscreenElement?'Exit':'Enter')+
   row('Free play · unlimited supplies','sandbox',lab?'Return to run':'Open lab')+
   '<div class="panel"><p>Best depth '+records.best+' / 8 · '+records.won+' victories · '+records.perfect+' without hints</p><p>Elements discovered '+records.seen.length+' / 6</p></div>',
   [['New run',restart],['Resume',close]])
 $('sound').onclick=()=>{toggleSound();settings()}
 $('lineMode').onclick=()=>{straight=!straight;settings()}
 $('motion').onclick=()=>{prefs.motion=!prefs.motion;store('.prefs',prefs);settings()}
 $('sandbox').onclick=toggleLab
 $('screen').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();settings()}
   catch{$('screen').textContent='Unavailable'}
 }
}
function restart(){
 const d=new Date(),daily=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
 show('Run #'+run.seed,'Start over?','<p>This ends your current run. Discoveries and records carry over. The daily seed gives everyone the same choices today.</p>',
 [['Cancel',settings],['Daily seed',()=>newRun(daily)],['New run',()=>newRun()]])
}
function toggleSound(){
 prefs.sound=!prefs.sound;audioStart();tone(588);controls();store('.prefs',prefs)
}
function allow(fn){return ()=>{if(!modal.open&&!world.won&&!world.lost)fn()}}
const actions={pause,speed:cycle,step:()=>{isPaused=true;controls();tick();queueSave()},undo,reset,map,settings,audio:toggleSound,codex,erase:()=>select(tool?0:STONE),hint,larger:()=>resize(1),smaller:()=>resize(-1),size:()=>resize(radius===sizes.length-1?-radius:1)}
for(const [id,f] of Object.entries(actions))$(id).onclick=allow(f)
for(const [id,sprite,size] of [['undo','undo',21],['reset','reset',19],['smaller','minus',13],['larger','plus',13],['settings','settings',22]])html(id,icon(sprite,size))
html('erase',icon('eraser',18)+'Eraser')
html('codex',icon('book',22)+'Codex')
html('brand',icon('hour',42)+icon('logo',33))
html('guide','<span>'+icon('mouse',15)+'Drag to draw</span><i></i><span>'+icon('mouse',15).replace('aria-hidden','style="transform:scaleX(-1)" aria-hidden')+'Right-click to erase</span><i></i><span><kbd>Shift</kbd>Straight line</span><i></i><span><kbd>Space</kbd>Pause</span>')
const shortcuts={' ':'pause',tab:'speed','.':'step',z:'undo',r:'reset',m:'map',escape:'settings',c:'codex',e:'erase',h:'hint','+':'larger','=':'larger','-':'smaller','[':'smaller',']':'larger'}
document.addEventListener('keydown',e=>{
 if(modal.open||world.won||world.lost||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(e.ctrlKey&&k!=='z')return
 audioStart()
 if(shortcuts[k]){
   e.preventDefault()
   if(!e.repeat||k==='.')actions[shortcuts[k]]()
 }else if(+k>=1&&inventory[+k-1])select(inventory[+k-1])
})
start(load('.board',null))
requestAnimationFrame(frame)
})(globalThis.Dust)
